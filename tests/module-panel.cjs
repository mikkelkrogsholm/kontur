'use strict';
// Run after the 40-image panel. Each comparison is within one browser engine.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const {pathToFileURL} = require('node:url');
const {createHash} = require('node:crypto');
const [engine, root] = process.argv.slice(2);
assert(root, 'Supply a browser and an evidence directory');
const samples = require('./billeder.json').map(({id,input})=>[id,input]);
for (const dir of ['build/precision/holdouts','tests/gradients/art','tests/objects/art',
  path.join(root,'ink-chromium'),path.join(root,'topology'),'tests/details/art']) {
  const names = dir.endsWith('ink-chromium') ? Object.keys(require('./freehand/scenes.cjs').fixed)
    : dir.endsWith('topology') ? Object.keys(require('./topology/fixtures.cjs'))
    : dir.endsWith('details/art') ? Object.keys(require(path.resolve(root,'extra/metrics.json')))
    : fs.readdirSync(dir).filter(n=>n.endsWith('.png')).map(n=>n.slice(0,-4));
  for (const id of names) samples.push([path.basename(dir)+'/'+id,path.join(dir,id+'.png')]);
}
assert.equal(samples.length,40);
const digest = value=>createHash('sha256').update(value).digest('hex');
async function run(){
  const browser = await require('playwright-core')[engine].launch();
  try {
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror',error=>errors.push(String(error)));
    page.on('request',req=>{ if (/^https?:/.test(req.url())) errors.push(req.url()); });
    await page.goto(pathToFileURL(path.resolve(root,'Kontur.html')).href);
    await page.waitForFunction(()=>!document.querySelector('#save').disabled);
    const host = await browser.newPage();
    await host.setContent('<input type="file">');
    host.on('pageerror',error=>errors.push(String(error)));
    host.on('request',req=>{ if (/^https?:/.test(req.url())) errors.push(req.url()); });
    await host.evaluate(async code=>{
      const url = URL.createObjectURL(new Blob([code],{type:'text/javascript'}));
      try { window.moduleTrace = (await import(url)).trace; }
      finally { URL.revokeObjectURL(url); }
    },fs.readFileSync('build/kontur.mjs','utf8'));
    const rows = {};
    for(const [id,input] of samples) {
      await page.setInputFiles('#file',input);
      await page.waitForFunction(name=>document.querySelector('#filename').textContent===name &&
        !document.querySelector('#save').disabled,path.basename(input),{timeout:120000});
      await host.setInputFiles('input',input);
      const fromModule = await host.evaluate(()=>window.moduleTrace(document.querySelector('input').files[0]));
      const pair = await page.evaluate(()=>{
        return {app:svg,profile:document.querySelector('#profile').value,
          nodes:result.nodes,shapes:result.shapes};
      });
      const {svg,profile,stats} = fromModule;
      const hash = digest(svg);
      assert.equal(hash,digest(pair.app),id+' SVG');
      assert.equal(profile,pair.profile,id+' profile');
      assert.equal(stats.nodes,pair.nodes,id+' nodes');
      assert.equal(stats.shapes,pair.shapes,id+' shapes');
      assert.equal(stats.bytes,Buffer.byteLength(svg),id+' bytes');
      rows[id] = {profile,hash,...stats};
      console.log(engine,id,stats.nodes,stats.bytes);
    }
    assert.deepEqual(errors,[]);
    fs.writeFileSync(path.join(root,'module-'+engine+'.json'),JSON.stringify(rows,null,2)+'\n');
  } finally {await browser.close();}
}
run().catch(error=>{console.error(error);process.exitCode=1;});
