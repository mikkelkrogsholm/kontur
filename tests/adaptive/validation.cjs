'use strict';
// Final independent set. Three installed icons are local-only.
const fs=require('node:fs'),path=require('node:path');
const assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const {trace}=require('../../experiments/precision/bench.cjs');
const {regressions}=require('../objects/score.cjs');
const [engine,baseline,trial]=process.argv.slice(2);
const shapes={
 blossom:'<circle cx="95" cy="142" r="71"/><path d="M225 229Q241 200 225 160C163 37 310 33 307 109C324 81 408 126 349 161Q270 189 225 229Z"/>',
 tab:'<path d="M21 39L87 77 163 39V191L87 229 21 191Z"/><rect x="201" y="46" width="172" height="164" fill="#8b3147" rx="40"/>'
};
(async()=>{
 const browser=await require('playwright-core')[engine].launch();
 const rows={},errors=[];
 try{
  for(const id of [...Object.keys(shapes),'libreoffice-math','gnome-aisleriot','ibus-table']){
   rows[id]=[];
   for(const folder of [baseline,trial]){
    const dir=path.resolve(folder,'validation-'+engine);
    fs.mkdirSync(dir,{recursive:true});
    const input=path.join(dir,id+'.png');
    if(shapes[id]){
     const xml='<svg xmlns="http://www.w3.org/2000/svg" width="405" height="270" fill="#197369">'+shapes[id]+'</svg>';
     fs.writeFileSync(input,execFileSync('rsvg-convert',[],{input:xml}));
    }else fs.copyFileSync('/usr/share/icons/hicolor/256x256/apps/'+id+'.png',input);
    rows[id].push(await trace(browser,path.resolve(folder,'Kontur.html'),dir,{input,id}));
   }
   const [a,b]=rows[id];
   console.log(id,a.primitives,'to',b.primitives);
   if(shapes[id])assert.equal(b.primitives,1,id);
   errors.push(...regressions(id,b,a));
  }
  fs.writeFileSync(path.join(trial,'validation-'+engine,'results.json'),JSON.stringify(rows,null,2));
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
