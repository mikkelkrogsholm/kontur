'use strict';
// Exercise downloads from both real offline apps. Keep 16-bit source error
// separate from browser appearance, which tests/metrics.cjs measures in RGBA8.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const {createHash}=require('node:crypto');
const pw=require('playwright-core');
const {fixtures}=require('./fixtures.cjs');
const accuracy=require('./accuracy.cjs');
const {checkScene,measureShapes}=require('./shape-check.cjs');
const load=require('../../tests/metrics.cjs');
const standard=require('../../tests/billeder.json');

process.chdir(path.join(__dirname,'../..'));
const root=path.resolve('build/precision');
const engine=process.argv[2]||'chromium';
const gradients=process.argv.includes('--gradients');
if(require.main===module)assert.ok(['chromium','firefox','webkit'].includes(engine));
const app=path.join(root,'Kontur-16.html');
const write=(file,data)=>fs.writeFileSync(file,JSON.stringify(data,null,2)+'\n');

async function checkControls(page,original){
  assert.match(await page.innerText('#stats'),/16-bit/);
  const swatches=page.locator('#swatches input');
  assert.equal(await swatches.count(),2);
  await swatches.first().evaluate(input=>{
    input.value='#3366cc';
    input.dispatchEvent(new Event('input',{bubbles:true}));
  });
  const edited=await page.evaluate(()=>svg);
  assert.notEqual(edited,original);
  assert.equal(edited.split('<stop')[2],original.split('<stop')[2]);
  assert.deepEqual(edited.match(/stop-opacity="[^"]+"/g),original.match(/stop-opacity="[^"]+"/g));
  await page.fill('#mm','81.25');
  assert.match(await page.evaluate(()=>svg),/width="81.25mm"/);
  await page.click('#nodes');
  await page.waitForSelector('#knots');
  await page.click('#reset');
  await page.waitForFunction(()=>!document.getElementById('save').disabled);
  assert.equal(await page.evaluate(()=>svg),original);
  await page.uncheck('#simplify');
  await page.waitForFunction(()=>!document.getElementById('save').disabled);
  assert.doesNotMatch(await page.innerText('#stats'),/16-bit/);
}

async function trace(browser,html,dir,item){
  const {input,id}=item;
  const page=await browser.newPage({acceptDownloads:true});
  const errors=[];
  page.on('pageerror',err=>errors.push(err.message));
  page.on('request',req=>{if(/^https?:/.test(req.url()))errors.push(req.url())});
  try{
    // Playwright's offline mode also blocks file navigation on WebKit.
    if(engine==='webkit')await page.route(/^https?:/,request=>request.abort());
    else await page.context().setOffline(true);
    page.setDefaultTimeout(45000);
    await page.goto(pathToFileURL(html).href+'#puffin');
    await page.waitForFunction(()=>!document.getElementById('save').disabled);
    const started=performance.now();
    await page.setInputFiles('#file',input);
    await page.waitForFunction(name=>document.getElementById('filename').textContent===name&&
      (!document.getElementById('save').disabled||document.getElementById('stats').textContent==='No SVG'),path.basename(input));
    const ms=Math.round(performance.now()-started);
    assert.ok(!await page.isDisabled('#save'),id+' '+await page.textContent('#notice'));
    const info=await page.evaluate(()=>({
      profile:document.getElementById('profile').value,
      nodes:result.nodes,shapes:result.shapes,loops:result.loops,vertices:result.vertices.length
    }));
    assert.equal(info.vertices,info.nodes);
    const [download]=await Promise.all([page.waitForEvent('download'),page.click('#save')]);
    const svg=fs.readFileSync(await download.path(),'utf8');
    assert.doesNotMatch(svg,/<(?:image|script|foreignObject)\b|data:|NaN|Infinity|id="knots"/i);
    const primitives=(svg.match(/<(?:circle|ellipse|rect)\s/g)||[]).length;
    assert.equal(info.shapes,(svg.match(/<path\s/g)||[]).length+primitives);
    assert.equal(info.loops,(svg.match(/Z/g)||[]).length+primitives);
    fs.writeFileSync(path.join(dir,id+'.svg'),svg);
    await load(page,input);
    const metrics=await page.evaluate(text=>window.analyze(text),svg);
    if(item.owners)metrics.samples=await checkScene(page,item,svg);
    if(item.check)await item.check(page,item,svg,metrics);
    if(html===app && id==='haze')await checkControls(page,svg);
    assert.deepEqual(errors,[]);
    const gradients=(svg.match(/<(?:linear|radial)Gradient\s/g)||[]).length;
    const stops=(svg.match(/<stop\b/g)||[]).length;
    const radial=(svg.match(/<radialGradient\s/g)||[]).length;
    const row={...info,...metrics,bytes:Buffer.byteLength(svg),gradients,stops,ms,primitives,radial};
    console.log(id,info.nodes,info.shapes,gradients,stops,row.bytes,metrics.mae.toFixed(5),
      metrics.maeBlack.toFixed(5),metrics.alpha.toFixed(5),metrics.steps,ms);
    return row;
  }finally{await page.close()}
}

async function run(){
  const controls=fixtures(path.join(root,'holdouts'));
  const browser=await pw[engine].launch({headless:true});
  const dir=path.join(root,engine);
  const old=path.join(dir,'stock'),trial=path.join(dir,'trial');
  const results={browser:browser.version(),images:{}};
  for(const name of [old,trial])fs.mkdirSync(name,{recursive:true});
  try{
    console.log('Image nodes shapes gradients stops bytes white-MAE black-MAE alpha-MAE steps ms');
    for(const item of controls){
      const {id,input}=item;
      const before=await trace(browser,path.join(root,'standard.html'),old,item);
      const after=await trace(browser,app,trial,item);
      const filename=id+'.svg';
      const original=path.join(old,filename),candidate=path.join(trial,filename);
      const samples=accuracy(input,id,original,candidate);
      results.images[id]={before,after,samples};
      if(id==='inset'){
        assert.deepEqual(fs.readFileSync(original),fs.readFileSync(candidate),'Expected fallback');
      }else{
        assert.deepEqual([after.shapes,after.nodes,after.gradients,after.stops],[1,4,1,2]);
        assert.ok(samples.trial.max<=4.1,'Serialized SVG left the sample error budget on '+id);
      }
    }
    write(path.join(dir,'samples.json'),results);
    if(engine==='chromium'||gradients){
      const fixed=path.join(dir,'standard');
      fs.mkdirSync(fixed,{recursive:true});
      const run={browser:browser.version(),images:{}};
      for(const item of standard){
        const {id,input,sha256}=item;
        assert.equal(createHash('sha256').update(fs.readFileSync(input)).digest('hex'),sha256);
        run.images[id]=await trace(browser,app,fixed,item);
        const file=id+'.svg';
        if(engine==='chromium')assert.deepEqual(fs.readFileSync(path.join(fixed,file)),
          fs.readFileSync(path.join('build/maalinger/standard',file)),id+' changed');
      }
      write(path.join(fixed,'resultat.json'),run);
      if(engine==='chromium')await require('../../tests/overview.cjs')(browser,fixed,standard,run);
      if(gradients)await require('../../tests/gradients/check.cjs')(
        browser,app,dir,trace,run.images,results.images,engine
      );
    }
    await measureShapes(browser,app,dir,trace);
  }finally{await browser.close()}
}
module.exports={trace};
if(require.main===module)run().catch(error=>{console.error(error);process.exitCode=1;});
