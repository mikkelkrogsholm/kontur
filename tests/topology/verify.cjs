'use strict';
// Run separately so historical failures remain measurable.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const cases = require('./fixtures.cjs');
const rows = JSON.parse(fs.readFileSync(path.join(process.argv[2], 'topology/metrics.json')));
assert.deepEqual(Object.keys(rows).sort(), Object.keys(cases).sort());
const totals = [0, 0, 0, 0];
for (const [id, row] of Object.entries(rows)) {
  const {components, holes, junctions, editability} = row.topology;
  for (const [name, regions] of Object.entries({components, holes})) {
    assert.equal(regions.matched, regions.input, id + ' missing ' + name);
    assert.equal(regions.output, regions.input, id + ' extra ' + name);
  }
  const count = cases[id].junctions.length;
  assert.equal(junctions.input, count, id + ' source junctions');
  assert.equal(junctions.output, count, id + ' exported junctions');
  const arms = cases[id].junctions.reduce((sum, item) => sum + item.arms.length, 0);
  assert.equal(editability.individuallyRemovableArms, arms, id + ' editable arms');
  [components.input, holes.input, count, arms].forEach((value,i) => totals[i] += value);
}
assert.deepEqual(totals, [50, 18, 8, 24]);
console.log('All 50 components, 18 holes, 8 junctions and 24 editable arms preserved.');
