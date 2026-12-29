'use strict';
// Pair a 15-image run with five downloaded object drawings from the same app.
const fs=require('node:fs'),path=require('node:path');
const assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const hash=file=>createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const metrics=['mae','maeBlack','alpha','ssim8','ssimBlack','steps','large','nodes','primitives','shapes','gradients','radial','stops','bytes','ms'];
function read(first,extra){
  const one=JSON.parse(fs.readFileSync(path.join(first,'fifteen.json')));
  const two=JSON.parse(fs.readFileSync(path.join(extra,'result.json')));
  assert.equal(one.browser,two.browser);
  assert.equal(one.build,two.build);
  const items={...one.images,...two.images};
  assert.equal(Object.keys(items).length,20);
  const images={};
  for(const [i,[id,row]] of Object.entries(items).entries()){
    const src=i<5?'standard':i<10?'trial':'art';
    const file=path.join(i>=15?extra:path.join(first,src),id+'.svg');
    assert.equal(hash(file),row.hash,id+' hash');
    const svg=fs.readFileSync(file,'utf8');
    assert.equal(Buffer.byteLength(svg),row.bytes);
    const primitives=(svg.match(/<(?:circle|ellipse|rect)\s/g)||[]).length;
    const radial=(svg.match(/<radialGradient\s/g)||[]).length;
    const r={...row,primitives,radial};
    for(const k of metrics)assert(Number.isFinite(r[k]),id+' missing '+k);
    images[id]={...Object.fromEntries(metrics.map(k=>[k,r[k]])),hash:row.hash};
  }
  return {browser:one.browser,build:one.build,images};
}
const totals=rows=>Object.fromEntries(metrics.map(k=>[k,rows.reduce((s,r)=>s+r[k],0)/(['mae','maeBlack','alpha','ssim8','ssimBlack','large'].includes(k)?rows.length:1)]));
function regressions(id,b,a){
  const fails=[];
  for(const k of ['mae','maeBlack','alpha'])if(b[k]>a[k]+0.25)fails.push(id+' '+k);
  for(const k of ['ssim8','ssimBlack'])if(b[k]<a[k]-0.003)fails.push(id+' '+k);
  return fails;
}
function check(rows,base){
  const fresh=r=>totals(Object.values(r).slice(15)),a=fresh(base),b=fresh(rows);
  const failures=Object.entries(rows).flatMap(([id,r])=>regressions(id,r,base[id]));
  assert.deepEqual(failures,[],'Check for appearance regressions');
  assert.ok(b.bytes<=a.bytes*0.70,'Object SVG bytes');
  assert.ok(b.nodes<=a.nodes*0.60,'Object path points');
  assert.ok(b.steps<a.steps,'Banding in new artwork');
  assert.ok(rows.nova.steps<base.nova.steps && rows.nova.alpha<base.nova.alpha,'Nova');
}
module.exports={read,totals,metrics,regressions};
if(require.main===module){
  const [engine='chromium',first='build/precision/'+engine,extra=path.join(first,'objects')]=process.argv.slice(2);
  const data=read(first,extra);
  fs.writeFileSync(path.join(first,'twenty.json'),JSON.stringify(data,null,2)+'\n');
  if(engine==='chromium')check(data.images,require('./reference.json').images);
}
