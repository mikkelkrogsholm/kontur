'use strict';
// Extra, unscored probes. Check reversing the paint order, a third color
// that cannot be a transparent overlap, and a light behind a tinted stripe.
const fs=require('node:fs'),path=require('node:path');
const pw=require('playwright-core');
const {execFileSync}=require('node:child_process');
const {trace}=require('../../experiments/precision/bench.cjs');
const [engine='chromium',app='build/0.9/Kontur.html',folder='build/precision/'+engine+'/layers']=process.argv.slice(2);
const dir=path.resolve(folder);
fs.mkdirSync(dir,{recursive:true});
const a='<circle cx="152" cy="147" r="118" fill="#6831c2" opacity=".58"/>';
const b='<circle cx="279" cy="147" r="107" fill="#fb5e38" opacity=".81"/>';
const c='<path d="M170 100H247V177H170Z" fill="#0c7358" opacity=".90"/>';
const defs='<defs><radialGradient id="l" gradientUnits="userSpaceOnUse" cx="197" cy="94" r="162">'+
  '<stop stop-color="#fff5a8"/><stop offset="1" stop-color="#df327e"/></radialGradient>'+
  '<linearGradient id="s" x2="1" y2="0"><stop stop-color="#21cc97" stop-opacity=".42"/>'+
  '<stop offset="1" stop-color="#0e47d9" stop-opacity=".89"/></linearGradient></defs>';
const disk='<circle cx="214" cy="143" r="127" fill="url(#l)"/>';
const band='<path d="M23 232L390 129L401 170L34 273Z" fill="url(#s)"/>';
const cases={forward:a+b,backward:b+a,third:a+b+c,filter:defs+disk+band};
async function run(){
 const browser=await pw[engine].launch({headless:true});
 const images={};
 try{
  for(const [id,body] of Object.entries(cases)){
   const input=path.join(dir,id+'.png');
   const source='<svg xmlns="http://www.w3.org/2000/svg" width="428" height="294">'+body+'</svg>';
   fs.writeFileSync(input,execFileSync('rsvg-convert',[],{input:source}));
   const row=await trace(browser,app,dir,{input,id,check:async(page,item,svg,m)=>{
    m.fills=await page.evaluate(async({svg,x,y})=>{
     const root=new DOMParser().parseFromString(svg,'image/svg+xml').documentElement;
     const read=async()=>{
       const img=new Image();
       img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(root));
       await img.decode();
       const canvas=document.createElement('canvas');
       canvas.width=428;canvas.height=294;
       const ctx=canvas.getContext('2d');
       ctx.drawImage(img,0,0);
       return Array.from(ctx.getImageData(x,y,1,1).data);
     };
     const composed=await read();
     const shapes=[...root.children].filter(e=>['circle','ellipse','rect','path'].includes(e.localName));
     if(!shapes.length)return {composed};
     const top=shapes.at(-1);
     top.remove();
     return {composed,lower:await read(),top:top.localName};
    },{svg,x:212,y:id==='filter'?197:140});
   }});
   images[id]=row;
   console.log(id,JSON.stringify(row.fills));
  }
  fs.writeFileSync(path.join(dir,'result.json'),JSON.stringify(images,null,2)+'\n');
 }finally{await browser.close()}
}
run().catch(err=>{console.error(err);process.exitCode=1;});
