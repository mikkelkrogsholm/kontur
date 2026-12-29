'use strict';
// Additional drawings, separate from the development set.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {execFileSync}=require('node:child_process');
const {trace}=require('../../experiments/precision/bench.cjs');
const {regressions}=require('../objects/score.cjs');
const [engine,folder]=process.argv.slice(2);
const line=(d,w)=>'<path d="'+d+'" stroke="#8c3561" stroke-width="'+w+'" stroke-linecap="round" fill="none"/>';
const fresh={
 incline:[line('M88 27L147 215',11.5),11.5],
 sweep:[line('M50 80A103 103 0 0 0 153 183',8),8],
 reflection:[line('M66 31L183 95M66 229L183 165',13),13,true],
 offset:[line('M66 31L183 95M66 229L180 165',13),13,false],
 cutout:['<path fill="#8c3561" d="M37 121H291a9 9 0 0 1 0 18H37a9 9 0 0 1 0-18ZM142 128v4h5v-4Z" fill-rule="evenodd"/>',0]
};
(async()=>{
 const b=await require('playwright-core')[engine].launch();
 const rows={},fails=[];
 try{
  for(const [id,[body,width,mirror]] of Object.entries(fresh)){
   rows[id]=[];
   const xml='<svg xmlns="http://www.w3.org/2000/svg" width="370" height="260">'+body+'</svg>';
   for(const base of ['build/v011/00',folder]){
    const dir=path.resolve(base,'validation-'+engine);
    fs.mkdirSync(dir,{recursive:true});
    const input=path.join(dir,id+'.png');
    fs.writeFileSync(input,execFileSync('rsvg-convert',[],{input:xml}));
    const row=await trace(b,path.resolve(base,'Kontur.html'),dir,{input,id,check:async(page,item,svg,m)=>{
     m.widths=await page.evaluate(xml=>{
      const root=new DOMParser().parseFromString(xml,'image/svg+xml').documentElement;
      return [...root.querySelectorAll('path[stroke-width]')].map(p=>Number(p.getAttribute('stroke-width'))*370/root.viewBox.baseVal.width);
     },svg);
     m.mirror=svg.includes('data-symmetry');
     if(mirror&&base===folder)require('./reflection.cjs')(svg,'y',130);
    }});
    rows[id].push(row);
   }
   const [a,c]=rows[id];
   fails.push(...regressions(id,c,a));
   if(c.widths.length!==(mirror===undefined?(width?1:0):2)||c.widths.some(v=>!Number.isFinite(v)||Math.abs(v-width)>.5)||!!mirror!==c.mirror)fails.push(id);
   console.log(id,c.widths,c.mirror);
  }
  fs.writeFileSync(path.resolve(folder,'validation-'+engine,'results.json'),JSON.stringify(rows,null,2));
  assert.deepEqual(fails,[]);
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
