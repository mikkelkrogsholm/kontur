'use strict';
const fs=require('node:fs'),path=require('node:path');
const {execFileSync}=require('node:child_process');
const {trace}=require('../../experiments/precision/bench.cjs');
const {fixed,probes}=require('./scenes.cjs');
const [engine,folder,mode]=process.argv.slice(2);
const dir=path.resolve(folder,'ink-'+engine);
(async()=>{
 fs.mkdirSync(dir,{recursive:true});
 const b=await require('playwright-core')[engine].launch();
 try{
  const rows={};
  for(const [id,xml] of Object.entries(mode==='fresh'?require('./fresh.cjs'):{...fixed,...probes})){
   const input=path.join(dir,id+'.png');
   fs.writeFileSync(input,execFileSync('rsvg-convert',[],{input:xml}));
   rows[id]=await trace(b,path.resolve(folder,'Kontur.html'),dir,{input,id});
  }
  fs.writeFileSync(path.join(dir,mode==='fresh'?'fresh.json':'metrics.json'),JSON.stringify(rows,null,2));
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
