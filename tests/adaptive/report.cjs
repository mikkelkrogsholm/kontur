'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const {regressions}=require('../objects/score.cjs');
const [trial,best='00']=process.argv.slice(2);
const dir=t=>'build/'+(process.env.PANEL_DIR||'v010')+'/'+t+'/';
const read=(t,file)=>JSON.parse(fs.readFileSync(dir(t)+file));
const out=['## '+trial+' compared with 00 and '+best,''];
const row=vals=>out.push('| '+vals.join(' | ')+' |');
const table=cols=>{row(cols);row(cols.map(()=> '---'))};
const fmt=v=>typeof v==='number'?+v.toFixed(5):v;
const failures=[];
for(const [file,n] of [['twenty.json',20],['mixed-chromium/metrics.json',4]]){
 const get=t=>{const r=read(t,file);return r.images??r};
 const data=get(trial),base=get('00'),prev=get(best);
 assert.equal(Object.keys(data).length,n);
 table(['Input','MAE W','MAE B','Alpha','SSIM W','SSIM B','Steps','Points','Shapes','Native','Gradients','Bytes','ms','Δ bytes 00 / best','Δ points 00 / best']);
 for(const [id,r] of Object.entries(data)){
  const delta=k=>[base,prev].map(b=>r[k]-b[id][k]).join(' / ');
  row([id,...['mae','maeBlack','alpha','ssim8','ssimBlack','steps','nodes','shapes','primitives','gradients','bytes','ms'].map(k=>fmt(r[k])),delta('bytes'),delta('nodes')]);
  for(const ref of [base,prev])failures.push(...regressions(id,r,ref[id]));
 }
 out.push('');
}
const fonts=read(trial,'fonts/measure.json');
assert.equal(fonts.length,5);
table(['Design','Source %','Hidden %','Extra %','TTF match %','Points','SVG bytes','TTF bytes','ms','Identical to 00 / best']);
for(const f of fonts){
 const checks=['00',best].map(t=>['ttf','svg'].every(ext=>{
   const name='fonts/'+f.name+'.'+ext;
   return fs.readFileSync(dir(t)+name).equals(fs.readFileSync(dir(trial)+name));
 }));
 if(!checks.every(Boolean))failures.push(f.name);
 row([f.name,f.traced,f.hidden,f.extra,f.match,f.points,f.svgBytes,f.bytes,f.ms,checks.join(' / ')]);
}
for(const file of ['compare.png','extras.png'])assert.ok(fs.readFileSync(dir('00')+'fonts/'+file).equals(fs.readFileSync(dir(trial)+'fonts/'+file)));
out.push('',failures.length?'Review required for '+[...new Set(failures)].join(', '):'Appearance and font checks passed.','');
fs.writeFileSync(dir(trial)+'report.md',out.join('\n'));
console.log(out.join('\n'));
if(failures.length)process.exitCode=1;
