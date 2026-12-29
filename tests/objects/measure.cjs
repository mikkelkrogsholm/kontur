'use strict';
// Reuse the browser, file input, download and appearance checks from 0.8.
const fs=require('node:fs'),path=require('node:path');
const assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const pw=require('playwright-core');
const {trace}=require('../../experiments/precision/bench.cjs');
const {checkEditor}=require('../gradients/check.cjs');
const hash=file=>createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const args=process.argv.slice(2);
const [engine='chromium',app='build/0.10/Kontur.html',folder='build/precision/'+engine+'/objects',custom]=args.filter(v=>!v.startsWith('--'));
const manifest=custom?(args.includes('--validation')?'validation.sha256':'holdout.sha256'):'art.sha256';
const lines=fs.readFileSync(path.join(__dirname,manifest),'utf8').trim().split('\n');

async function run(){
  const browser=await pw[engine].launch({headless:true});
  const dir=path.resolve(folder),images={};
  fs.mkdirSync(dir,{recursive:true});
  try{
    for(const line of lines){
      const [sha,file]=line.split(/\s+/);
      const input=custom?path.resolve(custom,file):path.resolve(file);
      const id=path.basename(file,'.png');
      assert.equal(hash(input),sha,id+' changed PNG');
      const row=await trace(browser,path.resolve(app),dir,{input,id,check:async(page,item,svg,metrics)=>{
        if(args.includes('--editor'))await checkEditor(page,item,svg,metrics);
        else metrics.regional8=await page.evaluate(()=>result.precision?.bits===8);
      }});
      images[id]={...row,hash:hash(path.join(dir,id+'.svg'))};
    }
    assert.equal(Object.keys(images).length,5);
    const measurements={browser:browser.version(),build:hash(app),images};
    fs.writeFileSync(path.join(dir,'result.json'),JSON.stringify(measurements,null,2)+'\n');
  }finally{await browser.close()}
}
run().catch(err=>{console.error(err);process.exitCode=1});
