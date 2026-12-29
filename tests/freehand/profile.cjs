'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const [engine,folder,mode]=process.argv.slice(2);
const dir=path.resolve(folder,'ink-'+engine);
(async()=>{
 const b=await require('playwright-core')[engine].launch();
 try{
  const p=await b.newPage();
  await p.addScriptTag({path:'eksempel/0.12/profile.js'});
  for(const name of mode==='basic'?['swell']:['swell','brush','kiss']){
   const svg=fs.readFileSync(path.join(dir,name+'.svg'),'utf8');
   const report=await p.evaluate(async svg=>{
    const root=new DOMParser().parseFromString(svg,'image/svg+xml').documentElement;
    const marks=root.querySelectorAll('path[data-widths]');
    if(marks.length!==1)throw Error('Expected one profiled path');
    const mark=marks[0];
    const c=document.createElement('canvas');
    c.width=+root.getAttribute('width');c.height=+root.getAttribute('height');
    const ctx=c.getContext('2d',{willReadFrequently:true});
    const width=root.viewBox.baseVal.width;
    const sample=async()=>{
     const img=new Image();
     img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(root));
     await img.decode();ctx.clearRect(0,0,c.width,c.height);ctx.drawImage(img,0,0);
     return ctx.getImageData(0,0,c.width,c.height).data.filter((_,i)=>i%4===3);
    };
    root.replaceChildren(mark);
    const original=await sample();
    resizeBrush(mark,1);
    const rebuilt=await sample();
    resizeBrush(mark,.5);
    const half=await sample();
    const area=arr=>arr.reduce((s,v)=>s+v,0)/255;
    const error=rebuilt.reduce((s,v,i)=>s+Math.abs(v-original[i]),0)/255;
    const center=original.reduce((s,v,i)=>s+(i%c.width===Math.floor(c.width/2)?v:0),0)/255;
    return {ratio:area(half)/area(original),difference:error/area(original),center,width};
   },svg);
   console.log(name,report);
   assert.ok(report.difference<.015&&Math.abs(report.ratio-.5)<.02,name);
   if(name!=='brush')assert.ok(Math.abs(report.center-(name==='swell'?36:26))<.6);
  }
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
