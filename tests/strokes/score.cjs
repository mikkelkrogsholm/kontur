'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const {regressions}=require('../objects/score.cjs');
const [trial,best='00']=process.argv.slice(2);
const read=id=>JSON.parse(fs.readFileSync('build/v011/'+id+'/strokes-chromium/metrics.json'));
const rows=read(trial),base=read('00'),prev=read(best),issues=[];
const out=['| Drawing | Widths px | Ink after edit % | Mirror | MAE W | MAE B | Alpha | SSIM W | SSIM B | Steps | Nodes | Shapes | Bytes | ms | Δ bytes 00 / best |',
 '|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|'];
assert.equal(Object.keys(rows).length,12);
for(const [id,r] of Object.entries(rows)){
 for(const ref of [base,prev])issues.push(...regressions(id,r,ref[id]));
 const fields=['mae','maeBlack','alpha','ssim8','ssimBlack','steps','nodes','shapes','bytes','ms'];
 out.push('| '+[id,r.widths.map(x=>+x.toFixed(3)).join(', ')||'—',r.ratio?(100*r.ratio).toFixed(2):'—',r.mirror,...fields.map(k=>+r[k].toFixed(5)),[base,prev].map(s=>r.bytes-s[id].bytes).join(' / ')].join(' | ')+' |');
}
fs.writeFileSync('build/v011/'+trial+'/stroke-table.md',out.join('\n')+'\n');
console.log(out.join('\n'));
assert.deepEqual(issues,[]);
