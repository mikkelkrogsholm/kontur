'use strict';
// Additional variation in orientation, tips and opacity.
const {svg,line}=require('./scenes.cjs');
const fs=require('node:fs'),path=require('node:path');
const {execFileSync}=require('node:child_process');
const {trace}=require('../../experiments/precision/bench.cjs');
const assert=require('node:assert/strict');
const [engine,folder]=process.argv.slice(2);
const dir=path.resolve(folder,'extra-'+engine);
const cases={
 up:svg('<path fill="#435159" d="M75 26Q47 152 75 277Q103 152 75 26Z"/>',150,310),
 cross:svg(line('M54 31L225 152M38 145L285 44',7)),
 fading:svg('<g opacity=".55">'+line('M50 54L269 179M50 179L269 54',8)+'</g>'),
 clipped:svg(line('M-30 47L277 173M63 173L277 47',9)),
 nib:svg('<path d="M20 97L307 67L308 103L20 106Z" fill="#435159"/>')
};
(async()=>{
 fs.mkdirSync(dir,{recursive:true});
 const b=await require('playwright-core')[engine].launch();
 try{
  for(const [id,xml] of Object.entries(cases)){
   const input=path.join(dir,id+'.png');
   fs.writeFileSync(input,execFileSync('rsvg-convert',[],{input:xml}));
   const row=await trace(b,path.resolve(folder,'Kontur.html'),dir,{input,id});
   const content=fs.readFileSync(path.join(dir,id+'.svg'),'utf8');
   if(id==='up')assert.match(content,/data-width-axis="x"/);
   if(id==='clipped'||id==='nib')assert.doesNotMatch(content,/data-widths=|stroke-width=/);
   if(id==='fading')assert.ok(row.alpha<2&&row.shapes===1);
  }
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
