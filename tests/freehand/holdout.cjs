'use strict';
// Final standalone inputs, first rendered after selecting trial 05.
const {svg,line}=require('./scenes.cjs');
const fs=require('node:fs'),path=require('node:path');
const {execFileSync}=require('node:child_process');
const {trace}=require('../../experiments/precision/bench.cjs');
const {regressions}=require('../objects/score.cjs');
const assert=require('node:assert/strict');
const [engine,folder]=process.argv.slice(2);
const cases={
 ribbon:svg(line('M41 128C125 36 208 193 292 88',7,'#994629')),
 reed:svg('<path fill="#405743" d="M92 29Q54 140 92 251Q130 140 92 29Z"/>',180,280),
 tilt:svg(line('M51 53L285 168M55 175L281 45',10,'#4d2775')),
 stem:svg(line('M50 38L164 104L255 85M164 104L193 181',10)),
 bite:svg('<path fill="#225861" d="M32 100Q170 53 308 100Q170 147 32 100Z" /><rect x="155" y="69" width="13" height="23" fill="white"/>')
};
(async()=>{
 const b=await require('playwright-core')[engine].launch();
 const rows={},issues=[];
 try{
  for(const [id,xml] of Object.entries(cases)){
   const pair=[];
   for(const base of ['build/v012/00',folder]){
    const dir=path.resolve(base,'holdout-'+engine);
    fs.mkdirSync(dir,{recursive:true});
    const input=path.join(dir,id+'.png');
    fs.writeFileSync(input,execFileSync('rsvg-convert',[],{input:xml}));
    const row=await trace(b,path.resolve(base,'Kontur.html'),dir,{input,id});
    const content=fs.readFileSync(path.join(dir,id+'.svg'),'utf8');
    pair.push({...row,strokes:(content.match(/stroke-width=/g)||[]).length,profiles:(content.match(/data-widths=/g)||[]).length});
   }
   rows[id]=pair;
   issues.push(...regressions(id,pair[1],pair[0]));
   if(['bite','stem'].includes(id))assert.equal(pair[1].profiles+pair[1].strokes,0);
   if(id==='ribbon')assert.equal(pair[1].strokes,1);
   if(id==='reed')assert.equal(pair[1].profiles,1);
   if(id==='tilt')assert.equal(pair[1].strokes,2);
  }
  fs.writeFileSync(path.join(folder,'holdout-'+engine,'results.json'),JSON.stringify(rows,null,2));
  assert.deepEqual(issues,[]);
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
