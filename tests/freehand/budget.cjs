const {line,svg}=require('./scenes.cjs');
const fs=require('node:fs'),path=require('node:path');
const {execFileSync}=require('node:child_process');
const {trace}=require('../../experiments/precision/bench.cjs');
const assert=require('node:assert/strict');
const [engine,folder]=process.argv.slice(2);
const dir=path.resolve(folder,'curves');
const cases={
 two:'M22 110C47 85 71 85 96 110S145 135 170 110S219 85 244 110S293 135 318 110',
 longer:'M22 100C71 40 121 160 170 100C219 40 269 160 318 100',
 soft:'M22 118Q152 36 310 96',
 fall:'M52 175C105 74 188 214 291 45'
};
(async()=>{
 fs.mkdirSync(dir,{recursive:true});
 const b=await require('playwright-core')[engine].launch();
 try{
  for(const [id,d] of Object.entries(cases)){
   const input=path.join(dir,id+'.png');
   fs.writeFileSync(input,execFileSync('rsvg-convert',[],{input:svg(line(d,8))}));
   const result=await trace(b,path.resolve(folder,'Kontur.html'),dir,{input,id});
   if(id==='two'||id==='longer'){
    assert.ok(result.nodes>=2&&result.nodes<=5);
    assert.equal(result.loops,0);
    assert.match(fs.readFileSync(path.join(dir,id+'.svg'),'utf8'),/stroke-width=/);
   }
  }
 }finally{await b.close()}
})();
