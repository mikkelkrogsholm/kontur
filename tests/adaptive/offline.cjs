'use strict';
// Export from a single offline session to exercise switching documents.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {execFileSync}=require('node:child_process');
const [engine,folder]=process.argv.slice(2);
const inputs=require('../billeder.json').map(v=>[v.id,v.input]);
for(const dir of ['build/precision/holdouts','tests/gradients/art','tests/objects/art']){
 for(const file of fs.readdirSync(dir).filter(n=>n.endsWith('.png')).sort())
  inputs.push([file.slice(0,-4),path.join(dir,file)]);
}
assert.equal(inputs.length,20);
if(process.argv[4]==='freehand'){
 for(const id of Object.keys(require('../freehand/scenes.cjs').fixed))inputs.push([id,path.join(folder,'ink-'+engine,id+'.png')]);
 assert.equal(inputs.length,25);
}
(async()=>{
 const b=await require('playwright-core')[engine].launch();
 try{
  const p=await b.newPage({acceptDownloads:true});
  p.setDefaultTimeout(90000);
  const errors=[];
  p.on('pageerror',err=>errors.push(err.message));
  await p.route(/^https?:/,r=>{errors.push(r.request().url());return r.abort()});
  const file=path.resolve(folder,'offline-'+engine+'.html');
  fs.writeFileSync(file,execFileSync('unzip',['-p','Kontur.zip','Kontur.html'],{maxBuffer:12*1024*1024}));
  assert.ok(fs.readFileSync(file).equals(fs.readFileSync(path.join(folder,'Kontur.html'))));
  await p.goto(pathToFileURL(file).href);
  await p.waitForFunction(()=>!document.querySelector('#save').disabled);
  let nextDownload=0;
  for(const [id,input] of inputs){
   await p.setInputFiles('#file',input);
   await p.waitForFunction(n=>document.querySelector('#filename').textContent===n&&!document.querySelector('#save').disabled,path.basename(input));
   // Chromium can discard the eleventh download in a one-second burst.
   // Pace synthetic clicks only. Every file still needs a real download.
   const remaining=nextDownload-performance.now();
   if(remaining>0)await new Promise(resolve=>setTimeout(resolve,remaining));
   const [dl]=await Promise.all([p.waitForEvent('download'),p.click('#save')]);
   if(engine==='chromium')nextDownload=performance.now()+125;
   assert.equal(dl.suggestedFilename(),path.parse(input).name+'.svg');
   const svg=fs.readFileSync(await dl.path(),'utf8');
   assert.ok(svg.startsWith('<svg') && !/<image\b|NaN|Infinity/.test(svg));
   const info=await p.evaluate(()=>[result.nodes,result.shapes]);
   console.log(engine,id,Buffer.byteLength(svg),...info);
  }
  assert.deepEqual(errors,[]);
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
