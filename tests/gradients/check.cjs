'use strict';
// This suite uses the same offline download and raster comparison as the
// standard controls. No vector source or expected palette reaches the app.
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const {controls}=require('../../experiments/precision/shape-check.cjs');
const reference=require('./reference.json');
const digest=file=>createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const total=(rows,key)=>rows.reduce((sum,row)=>sum+row[key],0);

async function check(page,item,svg,metrics){
  metrics.regional8=await page.evaluate(()=>!!result.precision && result.precision.bits===8);
  if(!metrics.regional8)return;
  for(const [text] of svg.matchAll(/<(linear|radial)Gradient\b[^>]*>.*?<\/\1Gradient>/gs)){
    const offsets=Array.from(text.matchAll(/<stop\b([^>]*)\/>/g),
      ([,attrs])=>Number(attrs.match(/offset="([^"]+)"/)?.[1]??0));
    assert.equal(offsets[0],0);
    assert.equal(offsets.at(-1),1);
    assert.ok(offsets.slice(1).every((v,i)=>v>offsets[i]));
  }
  await controls(page,item,svg,/8-bit/);
  const ready=()=>page.waitForFunction(()=>!document.getElementById('save').disabled);
  const [limit,groups]=await page.evaluate(()=>[+document.getElementById('limit').value,result.groups.length]);
  assert.ok(groups<=limit,'The automatic profile must cover its paint groups');
  await page.selectOption('#profile','logo');
  await ready();
  assert.doesNotMatch(await page.innerText('#stats'),/8-bit/);
  assert.ok(await page.evaluate(()=>result.groups.length<=4));
  await page.click('#reset');
  await ready();
  assert.equal(await page.evaluate(()=>svg),svg,item.id+' profile reset');
}

module.exports=async function measure(browser,app,dir,trace,standard,probes,engine){
  const folder=path.join(dir,'art');
  fs.mkdirSync(folder,{recursive:true});
  const images={...standard};
  for(const [id,pair] of Object.entries(probes))images[id]=pair.after;
  assert.equal(Object.keys(images).length,10);
  const items=fs.readFileSync(path.join(__dirname,'art.sha256'),'utf8').trim().split('\n');
  const art=[];
  for(const line of items){
    const [sha,input]=line.split(/\s+/);
    const id=path.basename(input,'.png');
    assert.equal(digest(input),sha,id+' no longer matches the frozen input');
    assert.equal(fs.readFileSync(input)[24],8);
    const row=await trace(browser,app,folder,{input,id,check});
    images[id]=row;
    art.push(row);
  }
  assert.equal(Object.keys(images).length,15);
  for(const [id,row] of Object.entries(images)){
    const source=standard[id]?'standard':probes[id]?'trial':'art';
    const file=path.join(dir,source,id+'.svg');
    row.hash=digest(file);
    assert.equal(row.bytes,fs.statSync(file).size);
  }
  const metrics={browser:browser.version(),build:digest(app),images};
  fs.writeFileSync(path.join(dir,'fifteen.json'),JSON.stringify(metrics,null,2)+'\n');
  const old=Object.values(reference.images).slice(10);
  for(const key of ['bytes','nodes','steps'])console.log(key,total(old,key),'→',total(art,key));
  await require('./probes.cjs')(browser,app,dir,trace,check);
  // Chromium is the frozen measurement engine. The other browsers compare
  // their own decoded pixels and exercise the controls on actual downloads.
  if(engine!=='chromium')return;
  for(const [id,row] of Object.entries(images)){
    const ref=reference.images[id];
    if(standard[id]||probes[id]){
      assert.equal(row.hash,ref.hash,id+' control changed');
      continue;
    }
    for(const key of ['mae','maeBlack','alpha'])
      assert.ok(row[key]<=ref[key]+0.25,id+' increased '+key);
    for(const key of ['ssim8','ssimBlack'])
      assert.ok(row[key]>=ref[key]-0.003,id+' reduced '+key);
  }
  assert.ok(art.some(row=>row.regional8),'No 8-bit gradient was recovered');
  assert.ok(total(art,'bytes')<=total(old,'bytes')*0.70,'SVG size target');
  assert.ok(total(art,'nodes')<=total(old,'nodes')*0.60,'Point target');
  assert.ok(total(art,'steps')<total(old,'steps'),'Banding target');
};
module.exports.checkEditor=check;
