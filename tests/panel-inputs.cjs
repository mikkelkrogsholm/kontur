'use strict';
const fs=require('node:fs'),path=require('node:path');
const assert=require('node:assert/strict');
module.exports=function panelInputs(root){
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
return samples;
};
