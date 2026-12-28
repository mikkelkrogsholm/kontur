'use strict';
// Independently sample the exact, serialized two-stop gradients of the synthetic controls.
const fs=require('node:fs'),z=require('node:zlib'),assert=require('node:assert/strict');
const clamp=x=>Math.min(1,Math.max(0,x));
function read(input){
 const image=fs.readFileSync(input);
 const width=image.readUInt32BE(16),height=image.readUInt32BE(20);
 const count=({0:1,2:3,4:2,6:4})[image[25]];
 const raw=z.inflateSync(image.subarray(41,41+image.readUInt32BE(33)));
 assert.equal(raw.length,height*(1+2*width*count));
 function rgba(x,y){
  const at=y*(1+2*width*count)+1+x*2*count;
  const r=raw.readUInt16BE(at);
  return [r,count<=2?r:raw.readUInt16BE(at+2),count<=2?r:raw.readUInt16BE(at+4),count%2?65535:raw.readUInt16BE(at+2*(count-1))];
 }
 return {width,height,rgba};
}
function fromSVG(file,w,h){
 const svg=fs.readFileSync(file,'utf8');
 const attr=(s,id,fallback)=>s.match(new RegExp('\\b'+id+'="([^"]*)"'))?.[1]??fallback;
 const rgb=color=>color.startsWith('#')?color.slice(1).match(/../g).map(s=>parseInt(s,16)*257):
  color.match(/[.\d]+%?/g).map(x=>parseFloat(x)*(x.endsWith('%')?655.35:257));
 const [, ,vw,vh]=attr(svg,'viewBox').split(/\s+/).map(Number);
 assert.equal((svg.match(/<path\b/g)||[]).length,1);
 const grad=svg.match(/<linearGradient\b[^>]*>/)?.[0];
 if(!grad){
  const color=[...rgb(svg.match(/fill="(#[0-9a-f]{6})"/i)[1]),65535];
  return ()=>color;
 }
 assert.equal(attr(grad,'gradientUnits'),'userSpaceOnUse');
 const [x0,y0,x1,y1]=['x1','y1','x2','y2'].map(key=>Number(attr(grad,key,0)));
 const dx=x1-x0,dy=y1-y0,len=dx*dx+dy*dy;
 const stops=Array.from(svg.matchAll(/<stop\b[^>]*>/g),([s])=>[...rgb(attr(s,'stop-color')),Number(attr(s,'stop-opacity',1))*65535]);
 assert.equal(stops.length,2);
 return (x,y)=>{
   const t=clamp((((x+0.5)*vw/w-x0)*dx+((y+0.5)*vh/h-y0)*dy)/len);
   return stops[0].map((n,c)=>n+(stops[1][c]-n)*t);
 };
}
// Favor the rounded 8-bit control by giving it the exact original orientation.
function best8(src,id){
 const {width:w,height:h}=src;
 const axis=(x,y)=>id==='ice'?.51*(1-x/(w-1))+.49*y/(h-1):id==='lead'?y/(h-1):x/(w-1);
 let ss=0;
 const means=[0,0,0,0],moment=[0,0,0,0];
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const t=axis(x,y)-.5;ss+=t*t;
  src.rgba(x,y).forEach((value,k)=>{
   const sample=Math.round(value/257)*257;
   means[k]+=sample;moment[k]+=sample*t;
  });
 }
 return (x,y)=>means.map((v,k)=>v/(w*h)+moment[k]*(axis(x,y)-.5)/ss);
}
function measure(src,sample){
 let white=0,black=0,alpha=0,max=0;
 const {width:w,height:h}=src;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const a=src.rgba(x,y),b=sample(x,y);
  const da=a[3]-b[3];alpha+=Math.abs(da);max=Math.max(max,Math.abs(da));
  for(let c=0;c<3;c++){
   const error=(a[c]*a[3]-b[c]*b[3])/65535;
   black+=Math.abs(error);white+=Math.abs(error-da);max=Math.max(max,Math.abs(a[c]-b[c]));
  }
 }
 const round=x=>Number(x.toFixed(5));
 return {white:round(white/(3*w*h)),black:round(black/(3*w*h)),alpha:round(alpha/(w*h)),max:round(max)};
}

module.exports=function accuracy(input,id,stock,trial){
 const src=read(input);
 const evaluate=file=>measure(src,fromSVG(file,src.width,src.height));
 return {stock:evaluate(stock),trial:evaluate(trial),
  roundedControl:id==='inset'?null:measure(src,best8(src,id))};
};
