'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const {regressions}=require('../objects/score.cjs');
const {fixed,probes}=require('./scenes.cjs');
const [trial,best]=process.argv.slice(2);
const dir=id=>'build/v012/'+id+'/';
const read=(t,f)=>JSON.parse(fs.readFileSync(dir(t)+f));
const out=[],issues=[];
const row=a=>out.push('| '+a.join(' | ')+' |');
const fmt=x=>typeof x==='number'?+x.toFixed(5):x;
for(const [title,ids,file] of [
 ['Five freehand drawings',Object.keys(fixed),'ink-chromium/metrics.json'],
 ['Additional geometry checks',Object.keys(probes),'ink-chromium/metrics.json'],
 ['0.11 stroke controls',null,'strokes-chromium/metrics.json']]){
 const [current,base,prev]=[trial,'00',best].map(t=>read(t,file));
 assert.equal(Object.keys(current).length,ids?11:12);
 out.push('### '+title,'');
 const fields=['mae','maeBlack','alpha','ssim8','ssimBlack','steps','nodes','shapes','bytes','ms'];
 const header=['Drawing','MAE W','MAE B','Alpha','SSIM W','SSIM B','Steps','Points','Shapes','Bytes','ms','Δ bytes 00 / best','Δ points 00 / best'];
 row(header);row(header.map(()=>'---'));
 for(const k of ids||Object.keys(current)){
  const r=current[k];
  const delta=f=>[base,prev].map(s=>r[f]-s[k][f]).join(' / ');
  assert.ok(fields.every(f=>Number.isFinite(r[f])));
  row([k,...fields.map(f=>fmt(r[f])),delta('bytes'),delta('nodes')]);
  for(const s of [base,prev])issues.push(...regressions(k,r,s[k]));
 }
 out.push('');
}
fs.writeFileSync(dir(trial)+'freehand.md',out.join('\n'));
console.log(out.slice(0,9).join('\n'));
assert.deepEqual(issues,[]);
