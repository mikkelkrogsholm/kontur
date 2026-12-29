'use strict';
// Trace with the corner constraint removed and again after restoring it.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {pathToFileURL}=require('node:url');
const [engine,dir,mode]=process.argv.slice(2);
const inputs=['objects/art/pearlight','objects/art/slides','gradients/art/nova'];
(async()=>{
 const browser=await require('playwright-core')[engine].launch();
 try{
  const page=await browser.newPage({acceptDownloads:true});
  await page.route(/^https?:/,r=>r.abort());
  await page.goto(pathToFileURL(path.resolve(dir,'Kontur.html')).href);
  const ready=name=>page.waitForFunction(n=>!document.querySelector('#save').disabled&&
   (!n||document.querySelector('#filename').textContent===n),name);
  await ready();
  async function save(){
   const [file]=await Promise.all([page.waitForEvent('download'),page.click('#save')]);
   return fs.readFileSync(await file.path(),'utf8');
  }
  for(const id of inputs){
   const name=path.basename(id)+'.png';
   await page.setInputFiles('#file','tests/'+id+'.png');
   await ready(name);
   const original=await save();
   await page.uncheck('#corners');await ready(name);
   const relaxed=await save();
   await page.check('#corners');await ready(name);
   assert.ok(original===await save(),id+' failed to restore');
   const native=s=>(s.match(/<(circle|ellipse|rect) /g)||[]).length;
   console.log(id,original.length,relaxed.length,native(original),native(relaxed));
   if(mode==='verify'){
    assert.equal(native(relaxed),native(original));
    assert.ok(native(relaxed)>0 && relaxed.length<1.3*original.length);
    assert.equal((relaxed.match(/<radialGradient /g)||[]).length,(original.match(/<radialGradient /g)||[]).length);
   }
  }
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
