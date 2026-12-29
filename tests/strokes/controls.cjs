'use strict';
// Exercise the ordinary controls and parse a real download after recoloring.
const {pathToFileURL}=require('node:url'),path=require('node:path');
const assert=require('node:assert/strict'),fs=require('node:fs');
const [engine,folder]=process.argv.slice(2);
(async()=>{
 const b=await require('playwright-core')[engine].launch();
 try{
  const p=await b.newPage({acceptDownloads:true});
  await p.route(/^https?:/,r=>r.abort());
  await p.goto(pathToFileURL(path.resolve(folder,'Kontur.html')).href);
  await p.waitForFunction(()=>!document.querySelector('#save').disabled);
  await p.setInputFiles('#file',path.resolve(folder,'strokes-'+engine,'slash.png'));
  await p.waitForFunction(()=>document.querySelector('#filename').textContent==='slash.png'&&!document.querySelector('#save').disabled);
  const save=async()=>{
   const [dl]=await Promise.all([p.waitForEvent('download'),p.click('#save')]);
   return fs.readFileSync(await dl.path(),'utf8');
  };
  const initial=await save();
  assert.match(initial,/stroke-width=/);
  await p.click('#nodes');
  await p.locator('#knots').waitFor();
  await p.locator('#swatches input').first().evaluate(s=>{s.value='#bb2266';s.dispatchEvent(new Event('input',{bubbles:true}))});
  await p.fill('#mm','80');
  const xml=await save();
  assert.match(xml,/width="80mm"/);
  assert.match(xml,/stroke="#bb2266"/i);
  assert.doesNotMatch(xml,/knots|NaN|Infinity|<image/);
  await p.click('#reset');
  await p.waitForFunction(()=>!document.querySelector('#save').disabled);
  assert.equal(await save(),initial);
  console.log(engine,'node overlay, recolor, dimension and reset passed');
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
