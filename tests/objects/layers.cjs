'use strict';
// Extra probes outside the scored panel. Check both paint orders, a third
// ink, pointed marks and a light behind a stripe with two gradient axes.
const fs=require('node:fs'),path=require('node:path');
const assert=require('node:assert/strict');
const pw=require('playwright-core');
const {execFileSync}=require('node:child_process');
const {trace}=require('../../experiments/precision/bench.cjs');
const [engine='chromium',app='build/0.10/Kontur.html',folder='build/precision/'+engine+'/layers']=process.argv.slice(2);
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
const diagonal=defs.replace('x2="1" y2="0"','x2=".83" y2=".71"');
const cursor='<path d="M22 18L60 57H37Z" fill="#573e97"/>';
const cases={forward:a+b,backward:b+a,third:a+b+c,filter:defs+disk+band,diagonal:diagonal+disk+band,cursor:a+b+cursor};
async function run(){
 const browser=await pw[engine].launch({headless:true});
 const images={};
 try{
  for(const [id,body] of Object.entries(cases)){
   const input=path.join(dir,id+'.png');
   const source='<svg xmlns="http://www.w3.org/2000/svg" width="428" height="294">'+body+'</svg>';
   fs.writeFileSync(input,execFileSync('rsvg-convert',[],{input:source}));
   const row=await trace(browser,app,dir,{input,id,check:async(page,item,svg,m)=>{
    m.fills=await page.evaluate(async({svg,x,y,id})=>{
     const root=new DOMParser().parseFromString(svg,'image/svg+xml').documentElement;
     const read=async(px=x,py=y)=>{
       const img=new Image();
       img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(root));
       await img.decode();
       const canvas=document.createElement('canvas');
       canvas.width=428;canvas.height=294;
       const ctx=canvas.getContext('2d');
       ctx.drawImage(img,0,0);
       return Array.from(ctx.getImageData(px,py,1,1).data);
     };
     const composed=await read();
     const shapes=[...root.children].filter(e=>['circle','ellipse','rect','path'].includes(e.localName));
     if(!shapes.length)return {composed};
     const top=id==='cursor'?shapes.filter(el=>el.localName==='circle').at(-1):shapes.at(-1);
     if(!top)return {composed};
     top.remove();
     const marker=id==='cursor'?await read(41,48):undefined;
     return {composed,lower:await read(),top:top.localName,marker};
    },{svg,x:212,y:id==='filter'||id==='diagonal'?197:140,id});
   }});
   images[id]=row;
   console.log(id,JSON.stringify(row.fills));
  }
  fs.writeFileSync(path.join(dir,'result.json'),JSON.stringify(images,null,2)+'\n');
  // The paint behind the intersection must be the original disk, including
  // its transparency. Its color depends on which shape was drawn first.
  for(const [id,paint] of [['forward',[104,49,194,148]],['backward',[251,94,56,207]]]){
    const r=images[id];
    assert.equal(r.primitives,2,id);
    assert.equal(r.shapes,2,id);
    assert.equal(r.fills.top,'circle',id);
    assert(r.fills.lower.every((v,i)=>Math.abs(v-paint[i])<=3),'Missing lower ink on '+id);
    assert(r.fills.composed[3]>r.fills.lower[3],id+' opacity');
  }
  const [red,green,blue,alpha]=images.third.fills.composed;
  assert(green>red && green>blue && alpha>240,'The third paint disappeared');
  const marked=images.cursor;
  assert.equal(marked.shapes,3,'Two disks and a separate marker');
  assert.equal(marked.primitives,2);
  assert.deepEqual(marked.fills.lower,images.forward.fills.lower,'A detached mark changed the underlying paint');
  assert.deepEqual(marked.fills.composed,images.forward.fills.composed,'A detached mark changed the intersection');
  assert.deepEqual(marked.fills.marker,[87,62,151,255],'The separate marker must survive the edit');
  // Removing the band should reveal the light from the original disk.
  for(const id of ['filter','diagonal']){
    const stripe=images[id];
    assert.deepEqual([stripe.radial,stripe.gradients,stripe.shapes],[1,2,2],id);
    assert(stripe.mae<1 && stripe.maeBlack<1 && stripe.alpha<1,id+' appearance');
    const t=Math.hypot(212.5-197,197.5-94)/162;
    const expected=[255-32*t,245-195*t,168-42*t,255];
    assert(stripe.fills.lower.every((v,i)=>Math.abs(v-expected[i])<=5),'Missing light below stripe');
    assert(Math.abs(stripe.fills.composed[0]-stripe.fills.lower[0])>80,'Stripe did not move');
  }
 }finally{await browser.close()}
}
run().catch(err=>{console.error(err);process.exitCode=1;});
