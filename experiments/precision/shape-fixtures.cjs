'use strict';
// Independent PNG16 sources. All geometry is in continuous pixel coordinates.
// An owner index is used only by the verifier, never encoded in the PNG.
const fs=require('node:fs');
const path=require('node:path');
const zlib=require('node:zlib');
const assert=require('node:assert/strict');
const {chunk}=require('./fixtures.cjs');

const ink=[4852,5624,13781,65535], cream=[64820,62310,53900,65535];
const coral=[64694,12783,15589,65535], gold=[65517,48450,9436,65535];
const sea=[5582,58240,46531,65535], violet=[22203,10376,58013,65535];
const sky=[2026,31850,65200,65535], cherry=[59077,5264,26790,65535];
const mix=(a,b,t)=>a.map((v,k)=>v+(b[k]-v)*t);
const cover=(rgba,amount)=>[...rgba.slice(0,3),rgba[3]*Math.max(0,Math.min(1,amount))];
const inside=(x,y,l,t,r,b)=>x>=l&&x<r&&y>=t&&y<b;

function raster(dir,id,w,h,draw){
  const header=Buffer.alloc(13),owners=Buffer.alloc(w*h);
  header.writeUInt32BE(w);header.writeUInt32BE(h,4);header[8]=16;header[9]=6;
  const raw=Buffer.alloc(h*(1+w*8));
  let p=0;
  for(let j=0;j<h;j++){
    p++;
    for(let i=0;i<w;i++){
      const [owner,pixel]=draw(i+.5,j+.5)||[0,[0,0,0,0]];
      owners[j*w+i]=owner;
      for(const value of pixel){
        assert.ok(value>=0&&value<=65535);
        raw.writeUInt16BE(Math.round(value),p);p+=2;
      }
    }
  }
  const input=path.resolve(dir,id+'.png');
  fs.writeFileSync(input,Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),
    chunk('IHDR',header),chunk('IDAT',zlib.deflateSync(raw)),chunk('IEND',Buffer.alloc(0))]));
  return {id,input,owners,w,h,raw};
}

function scenes(dir){
  fs.mkdirSync(dir,{recursive:true});
  return [
    raster(dir,'orbit',360,224,(x,y)=>{
      const r=Math.hypot(x-108,y-112);
      if(r<=92&&r>=52)return [1,mix(gold,coral,(x+2*y)/656)];
      if(r<=30)return [2,mix(sea,sky,(y-81)/62)];
      if(Math.abs(x-280)+.63*Math.abs(y-112)<57)return [3,mix(violet,cherry,(x-222)/116)];
    }),
    raster(dir,'facets',360,224,(x,y)=>{
      if(x<22||x>=338||y<20||y>=204)return [1,ink];
      if(x<130)return [2,mix(coral,gold,(y-20)/184)];
      if(x<230&&y>91)return [3,cream];
      if(x<230||y<92)return [4,mix(violet,sky,(x-130)/208)];
      return [5,mix(sea,sky,(x+y-320)/224)];
    }),
    raster(dir,'veil',360,224,(x,y)=>{
      if(inside(x,y,22,22,161,202)&&!inside(x,y,60,65,123,159))
        return [1,[63214,11521,27436,6241+300*(y-22)]];
      if(inside(x,y,184,22,338,95))return [2,mix([5080,51000,40310,42100],[8723,11987,56000,42100],(x-184)/154)];
      if(inside(x,y,184,118,338,202))return [3,[61008+3*(x-184),61128,64113-6*(x-184),65535]];
    }),
    raster(dir,'harlequin',360,224,(x,y)=>{
      const u=(x-180)/157,v=(y-112)/97;
      if(Math.abs(u)+Math.abs(v)>1)return [1,cream];
      if(u<0&&v<0)return [2,mix(coral,cherry,-u)];
      if(u>=0&&v<0)return [3,mix(sky,violet,-v)];
      if(u<0)return [4,mix(ink,violet,v)];
      return [5,mix(sea,gold,u)];
    }),
    raster(dir,'halo',360,224,(x,y)=>{
      const r=Math.hypot(x-112,y-112);
      const shell=Math.min(93.5-r,r-46.5);
      if(shell>0)return [1,cover(mix(sky,sea,(x+y)/436),shell)];
      const line=39.5-Math.hypot(x-278,y-Math.min(162,Math.max(y,62)));
      if(line>0)return [2,cover(mix(coral,gold,(y-20)/184),line)];
    })
  ];
}

function probes(dir){
  fs.mkdirSync(dir,{recursive:true});
  const list=[];
  // These two inputs agree at 8 bits. Both 16-bit directions reverse.
  for(const sign of [-1,1]){
    list.push(raster(dir,sign===1?'north':'south',260,142,(x,y)=>{
      if(inside(x,y,12,12,124,130))return [1,[30840+sign*(x-68),21074,51400,65535]];
      if(inside(x,y,136,12,248,130))return [2,[50372,19275+sign*(y-71),25700,65535]];
    }));
  }
  list.push(raster(dir,'stripe',287,220,(x,y)=>{
    if(!inside(x,y,26,20,260,197))return;
    if(x>151&&x<152)return [2,ink];
    return [x<151?1:3,mix(sea,sky,y/220)];
  }));
  list.push(raster(dir,'glass',369,227,(x,y)=>{
    const r=Math.hypot((x-100)*1.1,y-114);
    if(r>43&&r<93)return [1,mix([...coral.slice(0,3),8192],[...gold.slice(0,3),50324],y/228)];
    if(Math.hypot((x-270),.89*(y-115))<78)return [2,mix(sky,violet,x/370)];
  }));
  list.push(raster(dir,'stipple',369,189,(x,y)=>{
    if(inside(x,y,14,14,170,175))return [1,mix(gold,coral,x/180)];
    if(inside(x,y,195,14,355,175))return [2,[34686+5043*Math.sin(x*.15)*Math.cos(y*.3),12001,44151,65535]];
  }));
  return list;
}

module.exports={scenes,probes,raster,mix,inside,ink,cream,coral,gold,sea,violet,sky,cherry,cover};
