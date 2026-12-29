'use strict';
const fs=require('node:fs');
const {raster,mix,inside,ink,cream,coral,gold,sea,violet,sky,cherry,cover}=require('../shape-fixtures.cjs');
function holdouts(dir){
 fs.mkdirSync(dir,{recursive:true});
 return [
  raster(dir,'arch',316,228,(x,y)=>{
    const u=x-99,v=Math.min(0,y-109),r=Math.hypot(u,v);
    if(y<205&&r<82&&r>42)return [1,mix(violet,cherry,(x+y)/430)];
    if(x>=207&&x<295&&y>=32&&y<205)return [2,mix(sky,sea,(310-x+y)/316)];
  }),
  raster(dir,'keel',384,257,(x,y)=>{
    if(y>=181&&y<211&&x>=33&&x<=352)return [1,mix(sky,violet,x/384)];
    if(y>21&&y<161&&x>194&&x-194<(y-20)*.87)return [2,mix(cream,gold,(x-y+52)/262)];
    if(y>43&&y<161&&x<177&&177-x<(y-42)*1.12)return [3,mix(coral,cherry,(y-40)/122)];
    return [4,ink];
  }),
  raster(dir,'mist',297,201,(x,y)=>{
    if(inside(x,y,17,17,139,184))return [1,[12351,37987,61111,5311+145*x+132*y]];
    if(inside(x,y,159,17,280,184))return [2,[56210+4*(y-17),56721+3*(y-17),58924-2*(y-17),59500]];
  }),
  raster(dir,'bubbles',401,245,(x,y)=>{
    const left=87.85-Math.hypot(x-113.8,y-130.11);
    const right=71.9-Math.hypot(x-301.6,y-100.35);
    if(left>0)return [1,cover(mix(cherry,coral,(x+y)/444),left)];
    if(right>0)return [2,cover(mix(violet,sky,(400-x+y)/360),right)];
  }),
  raster(dir,'grain',265,181,(x,y)=>{
    if(!inside(x,y,20,20,245,161))return;
    const signal=3700*Math.sin(x*.31)*Math.cos(y*.25);
    return [1,[29700+signal,24709+x*90,56003+signal,65535]];
  })
 ];
}
function coverage(dir){
 fs.mkdirSync(dir,{recursive:true});
 return [
  raster(dir,'planet',356,261,(x,y)=>{
    const u=x-168.79,v=y-119.22;
    const ring=Math.min(106.46-Math.hypot(u,v),Math.hypot(u+29,v-12)-60.02);
    if(ring>0)return [1,cover(mix(sky,violet,(2*x+y)/986),ring)];
    const moon=46.03-Math.hypot(u+29,v-12);
    if(moon>0)return [2,cover(mix(cherry,coral,(y+1)/265),moon)];
  }),
  raster(dir,'switch',382,257,(x,y)=>{
    const pill=43.26-Math.hypot(x-Math.min(277.1,Math.max(x,89.83)),y-65.82);
    const smaller=56.36-Math.hypot(x-Math.min(267.66,Math.max(x,131.35)),y-176.69);
    if(pill>0)return [1,cover(mix(sea,sky,(x+4)/398),pill)];
    if(smaller>0)return [2,cover(ink,smaller)];
  }),
  raster(dir,'dots',427,258,(x,y)=>{
    for(let i=0;i<8;i++){
      const d=(32.24+2*i)-Math.hypot(x-54.68-103*(i%4),y-66.46-126*Math.floor(i/4));
      if(d>0)return [1+i,cover(mix([violet,sea,gold][i%3],[sky,cherry,ink,cream][i%4],(x+y)/695),d)];
    }
  }),
  raster(dir,'ticket',346,222,(x,y)=>{
    const rounded=(u,v)=>25.12-Math.hypot(Math.max(0,Math.abs(u)-39),Math.max(0,Math.abs(v)-71));
    const a=rounded(x-87.35,y-109.49),b=rounded(x-257.86,y-110.2);
    if(a>0)return [1,cover(mix(gold,coral,(x+y)/574),a)];
    if(b>0)return [2,cover(mix(sky,violet,(350-x+y)/581),b)];
  }),
  raster(dir,'defect',286,230,(x,y)=>{
    const d=93.28-Math.hypot(x-149.82,y-108.73);
    if(d>0)return [1,cover(mix(ink,sea,x/288),d)];
    if(x<8&&x>7&&y<8&&y>7)return [2,[20000,7575,54443,2011]];
  })
 ];
}

if(require.main===module){
  const dir=require('node:path').resolve(__dirname,'../../../build/precision/validation');
  for(const sample of [...holdouts(dir),...coverage(dir)])console.log(sample.input);
}
module.exports={holdouts,coverage};
