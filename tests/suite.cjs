'use strict';
// A single run always exercises every fixture. Use the packaged application
// so default profile selection, worker transfers and the actual downloads count.
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright-core');
const load=require('./metrics.cjs');
const report=require('./report.cjs');

process.chdir(path.join(__dirname,'..'));
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const trial=process.argv.slice(2);
const [option,amount]=trial;
// Both spellings share the existing report directories and run labels.
const aliases={compact:'kompakt',classic:'uden',extra:'ekstra',holdout:'slutproeve'};
const setting=Object.hasOwn(aliases,option)?aliases[option]:option;
const holdout=setting==='slutproeve';
const cases=require(holdout?'./slutproeve-0.7.json':'./billeder.json');
const releases={'0.5':'build/release07/05/Kontur.html','0.6':'build/07/base/Kontur.html'};
const prior=(holdout || setting==='reference') && Object.hasOwn(releases,amount);
const app=prior?releases[amount]:'Kontur.html', appHash=hash(fs.readFileSync(app));
const extra=setting==='ekstra' && trial.length===1;
const manual=(setting==='smooth' || setting==='noise') && trial.length===2 &&
    /^(?:[1-9][0-9]?|100)$/.test(amount);
const classic=setting==='uden' && trial.length===1;
const compact=setting==='kompakt' && trial.length===1;
if(holdout && trial.length!==(prior?2:1))throw Error('Run node tests/suite.cjs holdout [0.5|0.6]');
if(trial.length && ![classic,compact,extra,holdout,manual,prior && trial.length===2].some(Boolean)){
  throw Error('Run node tests/suite.cjs [classic | compact | extra | reference 0.5|0.6 | holdout [0.5|0.6] | smooth|noise <positive increment>]');
}
if(prior && amount==='0.5')assert.equal(appHash,require('./reference-0.5.json').appHash,'Expected the locked 0.5 application');
const label=trial.length?[setting,...trial.slice(1)].join('-'):'standard';
const dir=path.join('build','maalinger',label);
fs.mkdirSync(dir,{recursive:true});
const reference=holdout ? {images:Object.fromEntries(cases.map(item=>[item.id,item]))}:require('./reference-0.2.json');
assert.deepEqual(cases.map(item=>item.id).sort(),Object.keys(reference.images).sort(),'Reference and fixture lists differ');
assert.equal(new Set(cases.map(item=>item.id)).size,5,'Expected five distinct cases');
assert.equal(new Set(cases.map(item=>item.sha256)).size,5,'Expected five distinct originals');

async function measure(browser,item){
  const {id,input,sha256}=item;
  assert.equal(reference.images[id].sha256,sha256,'Fixture changed since the reference run');
  const png=fs.readFileSync(input);
  assert.equal(hash(png),sha256,'Input differs from manifest');
  const page=await browser.newPage({acceptDownloads:true});
  try {
    page.setDefaultTimeout(45000);
    await page.context().setOffline(true);
    const errors=[];
    page.on('pageerror',err=>errors.push(err.message));
    page.on('request',req=>{if(/^https?:/.test(req.url()))errors.push(req.url())});
    await page.goto(pathToFileURL(app).href+(prior?'#lunde':'#puffin'));
    await page.waitForFunction(()=>!document.getElementById('save').disabled);
    const filename='test-'+id+'.png';
    const wait=async()=>{
      await page.waitForFunction(({filename,noSvg})=>document.getElementById('filename').textContent===filename &&
        (!document.getElementById('save').disabled || document.getElementById('stats').textContent===noSvg),
      {filename,noSvg:prior?'Ingen SVG':'No SVG'});
      if(await page.isDisabled('#save'))throw Error(await page.textContent('#notice'));
    };
    const start=performance.now();
    await page.setInputFiles('#file',{name:filename,mimeType:'image/png',buffer:png});
    await wait();
    let t=start;
    if(compact){
      t=performance.now();
      await page.selectOption('#profile','compact');
      await wait();
    }
    if(extra && await page.isVisible('#extraSimplify')){
      await page.check('#extraSimplify');
      await wait();
    }
    const profile=await page.inputValue('#profile');
    // The historical tests change exactly one setting relative to 0.2.
    if((classic || manual) && await page.isVisible('#simplify')){
      t=performance.now();
      await page.uncheck('#simplify');
      await wait();
    }
    if((classic || manual) && await page.isVisible('#transparency')){
      await page.uncheck('#transparency');
      await wait();
    }
    if(manual){
      t=performance.now();
      await page.evaluate(({setting,amount})=>{
        const el=document.getElementById(setting);
        el.value=Number(el.value)+Number(amount);
        el.dispatchEvent(new Event('input',{bubbles:true}));
      },{setting,amount});
      await wait();
    }
    const ms=Math.round(performance.now()-t);
    const stats=await page.evaluate(()=>({
      shapes:result.shapes, nodes:result.nodes, paths:result.groups.reduce((n,g)=>n+g.paths.length,result.clip?2:(result.mask?.paths.length||0)),
      groups:result.groups.length, loops:result.loops,
      smooth:Number(document.getElementById('smooth').value), noise:Number(document.getElementById('noise').value)
    }));
    assert.ok(await page.evaluate(()=>result.nodes===result.vertices.length),'Node overlay disagrees with geometry');
    const [download]=await Promise.all([page.waitForEvent('download'),page.click('#save')]);
    const file=path.join(dir,id+'.svg');
    const svg=fs.readFileSync(await download.path(),'utf8');
    assert.doesNotMatch(svg,/<(?:image|script|foreignObject)\b|data:|NaN|Infinity|id="knots"/i);
    assert.ok(stats.nodes>0 && stats.shapes>0,'No geometry');
    assert.equal((svg.match(/<path\s/g)||[]).length,stats.shapes);
    assert.equal(stats.shapes,stats.paths);
    assert.equal(stats.loops,(svg.match(/Z/g)||[]).length);
    const gradients=new Set(Array.from(svg.matchAll(/id="((?:tone-|g)[a-z0-9]+)"/g),m=>m[1]));
    for(const [,id] of svg.matchAll(/url\(#((?:tone-|g)[a-z0-9]+)\)/g))assert.ok(gradients.has(id),'Undefined gradient');
    stats.gradients=gradients.size;
    stats.stops=(svg.match(/<stop\b/g)||[]).length;
    assert.equal(stats.gradients,(svg.match(/<(?:linear|radial)Gradient\s/g)||[]).length);
    await load(page,input);
    const metrics=await page.evaluate(text=>window.analyze(text),svg);
    assert.equal(metrics.width,png.readUInt32BE(16));
    assert.equal(metrics.height,png.readUInt32BE(20));
    assert.ok(Object.values(metrics).every(Number.isFinite));
    assert.deepEqual(errors,[]);
    // Inspect the exported geometry in source pixels, including cases
    // whose viewBox is scaled by ten for compact relative coordinates.
    const short=await page.evaluate(text=>{
      const root=new DOMParser().parseFromString(text,'image/svg+xml').documentElement;
      if(root.localName!=='svg')throw Error('Invalid SVG document');
      root.style.cssText='position:fixed;left:0;top:0;visibility:hidden;pointer-events:none';
      document.body.appendChild(root);
      try {
        const sx=data.width/root.viewBox.baseVal.width,sy=data.height/root.viewBox.baseVal.height;
        let small=0;
        for(const el of root.querySelectorAll('path')){
          const box=el.getBBox();
          if(box.width*sx<=3.001 && box.height*sy<=3.001)small++;
        }
        return small;
      }finally{root.remove()}
    },svg);
    stats.small=short;
    fs.writeFileSync(file,svg);
    return {profile,...stats,...metrics,bytes:Buffer.byteLength(svg),ms};
  }finally{await page.close()}
}

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||undefined,headless:true});
  const run={date:new Date().toISOString(),appHash,precise:true,chromium:browser.version(),label,images:{}};
  try{
    for(const item of cases){
      const {id,name,sha256}=item;
      try{
        const result=await measure(browser,item);
        run.images[id]={sha256,...result};
        console.log(name,report.profileName(result.profile),'MAE',result.mae,'SSIM8',result.ssim8,'alpha',result.alpha,
          'nodes',result.nodes,'shapes',result.shapes,'bytes',result.bytes,'ms',result.ms);
      }catch(err){
        run.images[id]={sha256,error:err.message};
        console.error(name,err.message);
        process.exitCode=1;
      }
    }
    if(!Object.values(run.images).some(r=>r.error)){
      await require('./overview.cjs')(browser,dir,cases,run);
    }
  }finally{await browser.close()}
  assert.equal(hash(fs.readFileSync(app)),appHash,'Kontur.html changed during the run, please repeat');
  if(holdout){
    fs.writeFileSync(path.join(dir,'resultat.json'),JSON.stringify(run,null,2)+'\n');
  }else report(dir,cases,run,reference);
})().catch(err=>{console.error(err);process.exitCode=1});
