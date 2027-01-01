'use strict';
const fs=require('node:fs'),path=require('node:path');
const assert=require('node:assert/strict');
const pw=require('playwright-core');
const load=require('./metrics.cjs');
const {pathToFileURL}=require('node:url');
const [engine,root,target='500000']=process.argv.slice(2);
const samples=require('./panel-inputs.cjs')(root);
const maxBytes=Number(target);
(async()=>{
 const b=await pw[engine].launch();
 try{
  const page=await b.newPage();
  const host=await b.newPage();
  const errors=[];
  for(const p of [page,host]){
   p.on('pageerror',e=>errors.push(String(e)));
   await p.route(/^https?:/,r=>{errors.push(r.request().url());return r.abort()});
  }
  await host.setContent('<input type=file>');
  await host.evaluate(async code=>{
   const url=URL.createObjectURL(new Blob([code],{type:'text/javascript'}));
   try{window.trace=(await import(url)).trace}finally{URL.revokeObjectURL(url)}
  },fs.readFileSync('build/kontur.mjs','utf8'));
  const dest=path.join(root,'fit-'+engine+'-'+target);
  fs.mkdirSync(dest,{recursive:true});
  await page.goto(pathToFileURL(path.resolve(root,'Kontur.html')).href);
  await page.waitForFunction(()=>!document.querySelector('#save').disabled);
  const rows={};
  for(const [id,input] of samples){
   const start=performance.now();
   await host.setInputFiles('input',input);
   const {svg,profile,stats,budget}=await host.evaluate(maxBytes=>trace(document.querySelector('input').files[0],{maxBytes}),maxBytes);
   const ms=Math.round(performance.now()-start);
   const bytes=Buffer.byteLength(svg);
   assert.equal(bytes,stats.bytes);
   assert.equal(budget.met,bytes<=maxBytes);
   assert.equal(budget.overBytes,Math.max(0,bytes-maxBytes));
   assert(budget.attempts.length<=5);
   const valid=budget.attempts.filter(a=>a.bytes);
   assert.equal(bytes,Math.min(...valid.map(a=>a.bytes)));
   assert(valid.slice(0,-1).every(a=>a.bytes>maxBytes));
   await load(host,input);
   const metrics=await host.evaluate(text=>window.analyze(text),svg);
   await page.setInputFiles('#file',input);
   await page.waitForFunction(n=>document.querySelector('#filename').textContent===n&&!document.querySelector('#save').disabled,path.basename(input),{timeout:120000});
   const before=await page.evaluate(()=>svg);
   await page.fill('#targetKB',String(maxBytes/1000));
   await page.click('#fitSize');
   await page.waitForFunction(()=>document.querySelector('#fitStatus').dataset.fit,{},{timeout:120000});
   const res=await page.evaluate(()=>({text:svg,nodes:result.nodes,shapes:result.shapes,met:document.querySelector('#fitStatus').dataset.fit}));
   assert(res.text===svg,'App/module output mismatch for '+id);
   assert.equal(res.met,budget.met?'yes':'no');
   assert.equal(res.nodes,stats.nodes);
   assert.equal(res.shapes,stats.shapes);
   if(await page.isVisible('#undoFit'))await page.click('#undoFit');else assert(before===svg,'Missing undo for '+id);
   assert(await page.evaluate(()=>svg)===before,'Undo failed for '+id);
   rows[id]={profile,...stats,...metrics,ms,budget,originalBytes:Buffer.byteLength(before)};
   fs.writeFileSync(path.join(dest,id.replaceAll('/','-')+'.svg'),svg);
   fs.writeFileSync(path.join(dest,'metrics.json'),JSON.stringify(rows,null,2)+'\n');
   console.log(id,stats.bytes,stats.nodes,metrics.mae,profile,budget.attempts.length,budget.met);
  }
  assert.equal(Object.keys(rows).length,40);
  assert.deepEqual(errors,[]);
 }finally{await b.close()}
})().catch(err=>{console.error(err.message);process.exitCode=1});
