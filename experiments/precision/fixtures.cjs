'use strict';
// Generate known native samples independently of Blood's PNG encoder.
// Unfiltered rows, a single IDAT and no profiles keep the test oracle small.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const zlib=require('node:zlib');

function chunk(type,bytes){
  const block=Buffer.alloc(12+bytes.length);
  block.writeUInt32BE(bytes.length);
  block.write(type,4);
  bytes.copy(block,8);
  block.writeUInt32BE(zlib.crc32(block.subarray(4,-4)),block.length-4);
  return block;
}

function fixtures(dir){
  fs.mkdirSync(dir,{recursive:true});
  const inputs=[];
  function make(id,w,h,type,sample){
    const channels={0:1,2:3,4:2,6:4}[type];
    const header=Buffer.alloc(13);
    header.writeUInt32BE(w);
    header.writeUInt32BE(h,4);
    header[8]=16;
    header[9]=type;
    const raw=Buffer.alloc((2*channels*w+1)*h);
    let at=0;
    for(let y=0;y<h;y++){
      at++; // Filter type 0.
      for(let x=0;x<w;x++){
        const values=sample(x/(w-1),y/(h-1),x,y);
        assert.equal(values.length,channels);
        for(const n of values){
          raw.writeUInt16BE(Math.round(n),at);
          at+=2;
        }
      }
    }
    const input=path.join(dir,id+'.png');
    const data=Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),
      chunk('IHDR',header),chunk('IDAT',zlib.deflateSync(raw)),chunk('IEND',Buffer.alloc(0))]);
    fs.writeFileSync(input,data);
    inputs.push({id,input});
  }
  make('pearl',623,147,2,x=>[60818+530*x,61076+155*x,63986-867*x]);
  make('ice',447,391,2,(x,y)=>{
    const t=.51*(1-x)+.49*y;
    return [816+42107*t,4424+46009*t,59788-24193*t];
  });
  make('haze',441,137,6,x=>[45639,16397,24931,531+62689*x]);
  make('lead',193,349,4,(_,y)=>[8164+16642*y,13783+37083*y]);
  make('inset',357,211,0,(x,_,px,py)=>[8340+4360*x+((px===123 && py===159)?7450:0)]);
  return inputs;
}

module.exports={fixtures,chunk};
