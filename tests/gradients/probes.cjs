'use strict';
// A separate check for straight alpha, thin marks and conservative fallback.
// Single IDAT with unfiltered rows, independent of the Blood codec.
const fs=require('node:fs'),path=require('node:path');
const assert=require('node:assert/strict');
const {deflateSync}=require('node:zlib');
const {chunk}=require('../../experiments/precision/fixtures.cjs');

function render(dir,id,paint,extra=[]){
  const w=198,h=97;
  const header=Buffer.alloc(13);
  header.writeUInt32BE(w);header.writeUInt32BE(h,4);
  header[8]=8;header[9]=6;
  const body=Buffer.alloc((4*w+1)*h);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    body.set(paint(x,y),y*(4*w+1)+1+4*x);
  }
  const bytes=Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),
    chunk('IHDR',header),...extra,chunk('IDAT',deflateSync(body)),chunk('IEND',Buffer.alloc(0))]);
  const input=path.join(dir,id+'.png');
  fs.writeFileSync(input,bytes);
  return {id,input};
}

module.exports=async function test(browser,app,dir,trace,check){
  const out=path.join(dir,'checks8');
  fs.mkdirSync(out,{recursive:true});
  const ramp=(x,y)=>x>=8 && x<190 && y>=6 && y<90 ? [36,82,209,40+x] : [0,0,0,0];
  const mark=(x,y)=>x===102 && y===47 ? [255,7,22,255] : ramp(x,y);
  // Two changes of direction at unequal offsets in a vertical paint.
  const glint=(x,y,steep=false)=>{
    if(x<12||x>=179||y<8||y>88)return [0,0,0,0];
    const step=steep?2:1,high=80+step*15,low=high-38;
    const level=y<=23 ? 80+step*(y-8) : y<=61 ? high-(y-23) : low+step*(y-61);
    return [level,220-level,20+level,255];
  };
  const gamma=Buffer.alloc(4);
  gamma.writeUInt32BE(100000);
  const probes=[render(out,'mist',ramp),render(out,'glint',glint),
    render(out,'crease',(x,y)=>glint(x,y,true)),render(out,'accent',mark),
    render(out,'gamma',ramp,[chunk('gAMA',gamma)])];
  for(const item of probes){
    const row=await trace(browser,app,out,{...item,check});
    if(item.id==='mist'){
      assert.ok(row.regional8);
      assert.equal(row.gradients,1);
      assert.equal(row.stops,2);
      const svg=fs.readFileSync(path.join(out,'mist.svg'),'utf8');
      // Firefox can quantize the same serialized ramp one level lower.
      // Verify every column against the mathematical opacity as well.
      assert.ok(row.alpha<=1);
      const opacity=Array.from(svg.matchAll(/stop-opacity="([^"]+)"/g),m=>Number(m[1]));
      assert.equal(opacity.length,2);
      const x1=Number(svg.match(/ x1="([^"]+)"/)[1])/10;
      const x2=Number(svg.match(/ x2="([^"]+)"/)[1])/10;
      for(let x=8;x<190;x++){
        const t=(x+.5-x1)/(x2-x1);
        const alpha=255*(opacity[0]+t*(opacity[1]-opacity[0]));
        assert.ok(Math.abs(alpha-(40+x))<0.001);
      }
    }else if(item.id==='glint'){
      assert.ok(row.regional8);
      assert.equal(row.gradients,1);
      assert.ok(row.stops>=4&&row.stops<=8);
      assert.ok(row.mae<1);
      assert.equal(row.steps,0);
    }else if(item.id==='crease'){
      // These abrupt reversals may form three independent ramps.
      assert.ok(row.regional8);
      assert.ok(row.gradients>=1&&row.gradients<=3);
      assert.ok(row.mae<1);
      assert.equal(row.steps,0);
    }else{
      assert.equal(row.regional8,false,item.id+' needs the standard tracer');
    }
  }
};
