'use strict';
// Five held-out drawings with different construction, ordering and dimensions.
const fs=require('node:fs'),path=require('node:path');
const assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const {trace}=require('../../experiments/precision/bench.cjs');
const {regressions}=require('../objects/score.cjs');
const [engine,baseline,trial]=process.argv.slice(2);
const cases={
 ticket:'<path d="M37 24H107L122 74 119 141 76 126 37 140Z"/><circle cx="221" cy="104" r="44" fill="#aa3167"/>',
 comet:'<ellipse cx="225" cy="124" rx="86" ry="31"/><path d="M17 25L81 55 107 12 96 114 60 100Z"/>',
 switchboard:'<circle cx="65" cy="106" r="38"/><rect x="141" y="23" width="72" height="152" rx="23"/><path d="M273 17L348 115 272 182Z"/>',
 window:'<path fill-rule="evenodd" d="M21 21H172V175H21ZM31 31H162V165H31Z"/><path d="M203 74L305 105 205 138Z"/>',
 markers:'<path fill="#257935" d="M24 28L112 104 22 161Z"/><rect fill="#faaf1a" x="170" y="61" width="145" height="74" rx="14"/>'
};
(async()=>{
 const browser=await require('playwright-core')[engine].launch();
 const rows={},errors=[];
 try{
  for(const [id,body] of Object.entries(cases)){
   const source='<svg xmlns="http://www.w3.org/2000/svg" width="366" height="210" fill="#5a3780">'+body+'</svg>';
   rows[id]=[];
   for(const folder of [baseline,trial]){
    const dir=path.resolve(folder,'fresh-'+engine);
    fs.mkdirSync(dir,{recursive:true});
    const input=path.join(dir,id+'.png');
    fs.writeFileSync(input,execFileSync('rsvg-convert',[],{input:source}));
    rows[id].push(await trace(browser,path.resolve(folder,'Kontur.html'),dir,{input,id}));
   }
   const [a,b]=rows[id];
   console.log(id,a.primitives,'to',b.primitives);
   errors.push(...regressions(id,b,a));
   assert.equal(b.primitives,id==="window"?0:id==="switchboard"?2:1,id);
  }
  fs.writeFileSync(path.join(trial,'fresh-'+engine,'results.json'),JSON.stringify(rows,null,2));
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
