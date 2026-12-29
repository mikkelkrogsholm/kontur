'use strict';
// Inspect and edit the actual downloads. Distances are in input pixels.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const [engine,folder,mode='all']=process.argv.slice(2);
const dir=path.resolve(folder,'ink-'+engine);
const read=name=>fs.readFileSync(path.join(dir,name+'.svg'),'utf8');
const {probes}=require('./scenes.cjs');
const fresh=require('./fresh.cjs');
(async()=>{
 const b=await require('playwright-core')[engine].launch();
 try{
  const p=await b.newPage();
  const names=mode==='wave'?['wave']:['wave','vertical','crossing','diagonal'];
  for(const name of names){
   const crossing=['crossing','diagonal'].includes(name);
   const report=await p.evaluate(async({xml,ref,crossing})=>{
    const parse=s=>new DOMParser().parseFromString(s,'image/svg+xml').documentElement;
    const root=parse(xml),source=parse(ref);
    const scale=+root.getAttribute('viewBox').split(' ')[2]/+source.getAttribute('width');
    const paths=Array.from(root.querySelectorAll('path[stroke-width]'));
    const target=source.querySelector('path');
    if(paths.length!==(crossing?2:1))throw Error('wrong stroke count');
    const widths=paths.map(el=>Number(el.getAttribute('stroke-width'))/scale);
    const expected=target.getAttribute('d').split('M').filter(Boolean).map(d=>{
     const el=target.cloneNode(false);el.setAttribute('d','M'+d);return el;
    });
    function sample(el,s){
     const n=el.getTotalLength();
     return Array.from({length:65},(_,i)=>{
      const v=el.getPointAtLength(i*n/64);return [v.x/s,v.y/s];
     });
    }
    const error=(a,b)=>Math.max(...a.map(([x,y],i)=>Math.hypot(x-b[i][0],y-b[i][1])));
    const offsets=expected.map(t=>{
     const a=sample(t,1);
     return Math.min(...paths.map(el=>{
      const b=sample(el,scale);
      return Math.min(error(a,b),error(a,b.reverse()));
     }));
    });
    async function area(remaining){
     const img=new Image();
     img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(root));
     await img.decode();
     const c=document.createElement('canvas');
     c.width=+source.getAttribute('width');c.height=+source.getAttribute('height');
     const ctx=c.getContext('2d');ctx.drawImage(img,0,0,c.width,c.height);
     const data=ctx.getImageData(0,0,c.width,c.height).data;
     if(remaining){
      // A deleted diagonal must leave an intact center throughout the other one.
      for(const [x,y] of sample(remaining,scale).slice(1,-1)){
       if(data[4*(Math.floor(y)*c.width+Math.floor(x))+3]<240)throw Error('Missing ink after separating strokes');
      }
     }
     let sum=0;for(let i=3;i<data.length;i+=4)sum+=data[i];return sum;
    }
    const before=await area();
    if(crossing)paths[0].remove();
    else paths[0].setAttribute('stroke-width',widths[0]*scale/2);
    return {offsets,widths,target:+target.getAttribute('stroke-width'),ratio:await area(crossing?paths[1]:null)/before};
   },{xml:read(name),ref:{...probes,...fresh}[name],crossing});
   console.log(name,JSON.stringify(report));
   assert.ok(report.widths.every(w=>Math.abs(w-report.target)<.5));
   assert.ok(report.offsets.every(e=>e<1));
   assert.ok(report.ratio>.35&&report.ratio<.65);
   if(!crossing)assert.match(read(name),/ d="M[^"]*[CQ]/);
  }
  for(const id of mode==='wave'?['tee','loop','elbow']:['tee','loop','elbow','branch','window']){
   assert.doesNotMatch(read(id),/stroke-width=|data-width/);
  }
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
