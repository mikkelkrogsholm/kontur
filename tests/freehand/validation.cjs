'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {regressions}=require('../objects/score.cjs');
const [engine,folder]=process.argv.slice(2);
const read=d=>JSON.parse(fs.readFileSync(path.join(d,'ink-'+engine,'fresh.json')));
const base=read('build/v012/00'),rows=read(folder);
const issues=[];
assert.equal(Object.keys(rows).length,6);
for(const [id,r] of Object.entries(rows)){
 issues.push(...regressions(id,r,base[id]));
 if(['gap','window'].includes(id))assert.equal(r.shapes,base[id].shapes,id);
}
assert.deepEqual(issues,[]);

assert.equal(rows.branch.shapes,3);
