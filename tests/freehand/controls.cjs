'use strict';
// Exercise the ordinary editor on a drawing containing two kinds of path.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const [engine,folder]=process.argv.slice(2);
(async()=>{
 const b=await require('playwright-core')[engine].launch();
 try{
  const p=await b.newPage({acceptDownloads:true});
  await p.route(/^https?:/,r=>r.abort());
  await p.goto(require('node:url').pathToFileURL(path.resolve(folder,'Kontur.html')).href);
  await p.waitForFunction(()=>!document.querySelector('#save').disabled);
  await p.setInputFiles('#file',path.resolve(folder,'ink-'+engine,'brush.png'));
  await p.waitForFunction(()=>document.querySelector('#filename').textContent==='brush.png'&&!document.querySelector('#save').disabled);
  const save=async()=>{
   const [download]=await Promise.all([p.waitForEvent('download'),p.click('#save')]);
   return fs.readFileSync(await download.path(),'utf8');
  };
  const initial=await save();
  assert.match(initial,/data-widths=/);assert.match(initial,/stroke-width=/);
  await p.click('#nodes');
  await p.locator('#knots').waitFor();
  assert.equal(await p.locator('#swatches input').count(),2);
  await p.locator('#swatches input').first().evaluate(s=>{s.value='#bb2266';s.dispatchEvent(new Event('input',{bubbles:true}))});
  await p.fill('#mm','93');
  const xml=await save();
  assert.match(xml,/width="93mm"/);
  assert.match(xml,/(?:fill|stroke)="#bb2266"/i);
  assert.doesNotMatch(xml,/knots|NaN|Infinity|<image/);
  const geometry=s=>s.match(/ (?:d|data-centerline|data-widths|data-width-axis|stroke-width)="[^"]+"/g);
  assert.deepEqual(geometry(xml),geometry(initial));
  await p.click('#reset');
  await p.waitForFunction(()=>!document.querySelector('#save').disabled);
  assert.equal(await save(),initial);
  console.log(engine,'brush overlay, recolor, dimension and reset passed');
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
