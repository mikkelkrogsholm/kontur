'use strict';
// Evaluate the *downloaded* gradient parameters in native channel units.
// A two-pixel border is left to the independent white/black render check.
const assert=require('node:assert/strict');

async function nativeCheck(page,item,svg){
  const {w,h,raw,owners}=item;
  const {paints,mask}=await page.evaluate(({w,h,svg})=>{
    const xml=new DOMParser().parseFromString(svg,'image/svg+xml');
    if(xml.querySelector('parsererror'))throw Error('Malformed SVG');
    const root=xml.documentElement;
    const [, ,vw,vh]=root.getAttribute('viewBox').split(/\s+/).map(Number);
    const colors=(text,alpha)=>{
      const rgb=text.startsWith('#')?text.slice(1).match(/../g).map(s=>parseInt(s,16)*257):
        text.match(/[.\d]+%?/g).map(s=>parseFloat(s)*(s.endsWith('%')?655.35:257));
      if(rgb.length!==3)throw Error('Unexpected color '+text);
      return [...rgb,alpha==null?65535:Number(alpha)*65535];
    };
    const canvas=document.createElement('canvas');
    canvas.width=w;canvas.height=h;
    const ctx=canvas.getContext('2d',{willReadFrequently:true});
    ctx.scale(w/vw,h/vh);
    const paints=Array.from(xml.querySelectorAll('path'),(path,i)=>{
      const fill=path.getAttribute('fill');
      const match=fill.match(/^url\(#([^)]+)\)$/);
      ctx.fillStyle='rgb('+(i+1)+',0,0)';
      ctx.fill(new Path2D(path.getAttribute('d')),path.getAttribute('fill-rule')||root.getAttribute('fill-rule')||'nonzero');
      if(!match)return {flat:colors(fill,path.getAttribute('fill-opacity'))};
      const g=xml.getElementById(match[1]);
      if(g?.localName!=='linearGradient'||g.getAttribute('gradientUnits')!=='userSpaceOnUse')throw Error('Unexpected paint');
      const stops=Array.from(g.querySelectorAll('stop'),stop=>colors(stop.getAttribute('stop-color'),stop.getAttribute('stop-opacity')));
      if(stops.length!==2)throw Error('Expected two stops');
      const axis=['x1','y1','x2','y2'].map((key,i)=>Number(g.getAttribute(key))*(i%2?h/vh:w/vw));
      return {stops,axis};
    });
    const data=ctx.getImageData(0,0,w,h).data;
    const mask=Array.from({length:w*h},(_,i)=>data[4*i+3]===0?0:data[4*i+3]<255?-1:data[4*i]);
    return {paints,mask};
  },{w,h,svg});
  let max=0,checked=0,wrong=0;
  const regions=new Map();
  for(let i=0;i<w*h;i++){
    const x=i%w,y=Math.floor(i/w),owner=owners[i];
    if(x<2||x>=w-2||y<2||y>=h-2)continue;
    let interior=true;
    for(let v=-2;v<=2;v++)for(let u=-2;u<=2;u++)if(owners[i+v*w+u]!==owner)interior=false;
    if(!interior)continue;
    if(!owner){if(mask[i]!==0)wrong++;continue}
    const paint=paints[mask[i]-1];
    if(!paint){wrong++;continue}
    if(regions.has(owner)&&regions.get(owner)!==mask[i])wrong++;
    regions.set(owner,mask[i]);
    // The textured component uses the standard palette in the mixed probe.
    // Its shape must survive, but the native model covers only the ramp.
    if(owner===item.ordinaryOwner)continue;
    let rgba=paint.flat;
    if(!rgba){
      const [x0,y0,x1,y1]=paint.axis,dx=x1-x0,dy=y1-y0;
      const t=Math.max(0,Math.min(1,((x+.5-x0)*dx+(y+.5-y0)*dy)/(dx*dx+dy*dy)));
      rgba=paint.stops[0].map((c,k)=>c+(paint.stops[1][k]-c)*t);
    }
    for(let k=0;k<4;k++)max=Math.max(max,Math.abs(rgba[k]-raw.readUInt16BE(8*i+y+1+2*k)));
    checked++;
  }
  assert.ok(checked>0);
  return {checked,max,wrong,owners:regions.size,paths:new Set(regions.values()).size};
}
module.exports=nativeCheck;
