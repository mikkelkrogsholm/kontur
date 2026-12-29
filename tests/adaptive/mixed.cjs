'use strict';
// Fixture definitions stay outside the app. Each scene is flattened to a PNG before upload.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const {trace}=require('../../experiments/precision/bench.cjs');
const [engine='chromium',folder='build/0.11',mode='baseline']=process.argv.slice(2);
const dir=path.resolve(folder,'mixed-'+engine);
fs.mkdirSync(dir,{recursive:true});
const circle='<circle cx="78" cy="82" r="52"/>';
const flag='<path d="M170 26H297L260 78L297 132H191L170 150Z"/>';
const ring='<path fill-rule="evenodd" d="M290 80a55 55 0 1 1-110 0a55 55 0 1 1 110 0M255 80a20 20 0 1 0-40 0a20 20 0 1 0 40 0"/>';
const cases={
 pennant:[circle+flag,'circle'],
 badge:['<ellipse cx="70" cy="84" rx="56" ry="37"/>'+ring,'ellipse'],
 arrow:['<rect x="14" y="33" width="118" height="100" rx="18"/>'+flag.replace('path','path fill="#d95239"'),'rect'],
 cuts:[flag+'<path d="M118 91A48 48 0 1 1 118 69H90V91Z"/>',null]
};
(async()=>{
 const b=await require('playwright-core')[engine].launch();
 const rows={};
 try{
  for(const [id,[body,kind]] of Object.entries(cases)){
   const input=path.join(dir,id+'.png');
   const scene='<svg xmlns="http://www.w3.org/2000/svg" width="320" height="176" fill="#184e85">'+body+'</svg>';
   fs.writeFileSync(input,execFileSync('rsvg-convert',[],{input:scene}));
   rows[id]=await trace(b,path.resolve(folder,'Kontur.html'),dir,{input,id});
   const svg=fs.readFileSync(path.join(dir,id+'.svg'),'utf8');
   console.log(id,svg.match(/<(circle|ellipse|rect|path)\b/g));
   if(mode==='verify'){
    assert.equal(rows[id].primitives,kind?1:0,id);
    if(kind)assert.ok(svg.includes('<'+kind+' '),id);
    assert.ok(svg.includes('<path '));
    if(id==='badge')assert.equal(rows[id].loops,3);
   }
  }
 }finally{await b.close();fs.writeFileSync(path.join(dir,'metrics.json'),JSON.stringify(rows,null,2))}
})().catch(err=>{console.error(err);process.exitCode=1});
