'use strict';
const fs=require('node:fs');
const path=require('node:path');
const {createHash}=require('node:crypto');
const assert=require('node:assert/strict');
const nativeCheck=require('./verify-shapes.cjs');
const {scenes,probes}=require('./shape-fixtures.cjs');

async function controls(page,item,original,bitDepth=/16-bit/){
  const n=await page.locator('#swatches input').count();
  const colors=s=>s.match(/(?:stop-color|fill|stroke)="(?!url|none)[^"]+"/g);
  // Gradient definitions precede the paths. Disconnected fragments of a
  // solid region share one swatch and serialize its color on every path.
  const owners=await page.evaluate(()=>[
    ...result.groups.filter(g=>g.axis||g.radial).flatMap(g=>g.paint),
    ...result.groups.filter(g=>!g.axis&&!g.radial).flatMap(g=>g.paths.map(()=>g.paint[0]))
  ]);
  assert.equal(new Set(owners).size,n);
  assert.equal(colors(original).length,owners.length);
  assert.match(await page.innerText('#stats'),bitDepth);
  const get=()=>page.evaluate(()=>svg);
  const ready=()=>page.waitForFunction(()=>!document.getElementById('save').disabled);
  for(const k of new Set([0,Math.floor(n/2),n-1])){
    const before=await get();
    await page.locator('#swatches input').nth(k).evaluate((el,index)=>{
      el.value=index?'#112233':'#fedcba';
      el.dispatchEvent(new Event('input',{bubbles:true}));
    },k);
    const after=await get(),changed=colors(after);
    assert.deepEqual(after.match(/d="M[^"]+"/g),original.match(/d="M[^"]+"/g));
    const opacity=/(?:stop|fill|stroke)-opacity="[^"]+"/g;
    assert.deepEqual(after.match(opacity),original.match(opacity));
    assert.deepEqual(colors(before).map((color,i)=>color!==changed[i]),owners.map(ink=>ink===k));
  }
  await page.fill('#mm','75.5');
  assert.match(await get(),/width="75.5mm"/);
  await page.click('#nodes');
  await page.waitForSelector('#knots');
  const [file]=await Promise.all([page.waitForEvent('download'),page.click('#save')]);
  assert.equal(fs.readFileSync(await file.path(),'utf8'),await get());
  await page.click('#reset');
  await ready();
  assert.equal(await get(),original,item.id+' changed after reset');
  await page.uncheck('#simplify');
  await ready();
  assert.doesNotMatch(await page.innerText('#stats'),bitDepth);
  await page.check('#simplify');
  await ready();
  assert.equal(await get(),original,item.id+' changed after restoring Local simplification');
}

async function checkScene(page,item,svg){
  const samples=await nativeCheck(page,item,svg);
  if(item.id==='stripe'){
    // This stripe is narrower than the interior sampling window. Check
    // the visible topmost paint, including the two adjacent columns.
    const labels=await page.evaluate(text=>{
      const xml=new DOMParser().parseFromString(text,'image/svg+xml');
      const ctx=document.createElement('canvas').getContext('2d');
      const paths=[...xml.querySelectorAll('path')].reverse().map(path=>({
        d:new Path2D(path.getAttribute('d')),fill:path.getAttribute('fill')
      }));
      const units=Number(xml.documentElement.getAttribute('viewBox').split(' ')[2])/287;
      return [24,108,193].map(y=>[150,151,152].map(x=>
        paths.find(p=>ctx.isPointInPath(p.d,(x+.5)*units,(y+.5)*units,'evenodd'))?.fill
      ));
    },svg);
    for(const [a,b,c] of labels){
      assert.ok(a?.startsWith('url(')&&c?.startsWith('url(')&&a!==c);
      assert.ok(b&&!b.startsWith('url('));
    }
    assert.equal(samples.wrong,0);
    assert.ok(samples.max<=4.1);
    return samples;
  }
  const expected=new Set(item.owners);
  expected.delete(0);
  assert.equal(samples.wrong,0,item.id+' has missing or split interior pixels');
  assert.equal(samples.owners,expected.size,item.id+' lost a region');
  assert.equal(samples.paths,expected.size,item.id+' merged separate regions');
  assert.ok(samples.max<=4.1,item.id+' exceeded the native channel error limit');
  if(['orbit','veil','facets','stipple'].includes(item.id))await controls(page,item,svg);
  return samples;
}

async function measureShapes(browser,app,dir,trace){
  const folder=path.join(dir,'shapes');
  fs.mkdirSync(folder,{recursive:true});
  const build=createHash('sha256').update(fs.readFileSync(app)).digest('hex');
  const rows={browser:browser.version(),build,images:{}};
  const reference=path.resolve(dir,'../chromium/shapes');
  const previous=path.join(reference,'resultat.json');
  const compare=folder!==reference && fs.existsSync(previous) &&
    JSON.parse(fs.readFileSync(previous,'utf8')).build===build;
  for(const item of scenes(path.join(dir,'inputs'))){
    const row=await trace(browser,app,folder,item);
    assert.equal(row.shapes,row.samples.owners);
    assert.equal(row.stops,2*row.gradients);
    assert.ok(row.gradients>1);
    if(compare){
      // A purely native fit must be independent of browser PNG decoding.
      const svg=item.id+'.svg';
      assert.deepEqual(fs.readFileSync(path.join(folder,svg)),
        fs.readFileSync(path.join(reference,svg)),item.id+' differs from Chromium');
    }
    rows.images[item.id]=row;
  }
  const spot=path.join(dir,'probes');
  fs.mkdirSync(spot,{recursive:true});
  const extra={};
  for(const item of probes(path.join(dir,'inputs'))){
    if(item.id==='stipple')item.ordinaryOwner=2;
    const row=await trace(browser,app,spot,item);
    assert.equal(row.gradients,item.id==='stipple'?1:2);
    assert.equal(row.shapes,item.id==='stripe'?3:2);
    if(item.id==='glass')assert.ok(row.nodes<100,'A separated ring reverted to pixel stairs');
    extra[item.id]=row;
  }
  assert.notEqual(fs.readFileSync(path.join(spot,'north.svg'),'utf8'),fs.readFileSync(path.join(spot,'south.svg'),'utf8'));
  fs.writeFileSync(path.join(spot,'resultat.json'),JSON.stringify(extra,null,2)+'\n');
  fs.writeFileSync(path.join(folder,'resultat.json'),JSON.stringify(rows,null,2)+'\n');
}
module.exports={checkScene,measureShapes,controls};
