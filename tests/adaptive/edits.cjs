'use strict';
// Hide the primitive in a downloaded SVG. The unrelated path must remain,
// including the original counter in the ring.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const [engine,folder]=process.argv.slice(2);
(async()=>{
 const browser=await require('playwright-core')[engine].launch();
 try{
  const page=await browser.newPage({offline:true});
  for(const [name,x,y] of [['pennant',78,82],['badge',70,84],['arrow',80,84]]){
   const svg=fs.readFileSync(path.join(folder,'mixed-'+engine,name+'.svg'),'utf8');
   const samples=await page.evaluate(async({svg,x,y})=>{
    async function read(xml){
     const img=new Image();
     img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(xml);
     await img.decode();
     const canvas=document.createElement('canvas');
     canvas.width=img.width;canvas.height=img.height;
     const c=canvas.getContext('2d');c.drawImage(img,0,0);
     return [[x,y],[199,80],[235,80]].map(([u,v])=>c.getImageData(u,v,1,1).data[3]);
    }
    const root=new DOMParser().parseFromString(svg,'image/svg+xml').documentElement;
    root.querySelector('circle,ellipse,rect').remove();
    return [await read(svg),await read(new XMLSerializer().serializeToString(root))];
   },{svg,x,y});
   const center=name==='badge'?0:255;
   assert.deepEqual(samples,[[255,255,center],[0,255,center]]);
   console.log(engine,name,samples);
  }
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
