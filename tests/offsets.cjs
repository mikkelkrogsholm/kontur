'use strict';
// Check each join and the extrema of the interpolation difference.
// For piecewise linear colour profiles those extrema occur at old or new knots.
const fs=require('node:fs');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const offset=vm.runInNewContext(fs.readFileSync('web/svg.js','utf8')+'\nbandOffset');
const duplicate=[[0,1,0],[0xff,1,.314159],[0xff0000,1,.314159],[0,1,1]];
for(let i=0;i<duplicate.length;i++)assert.equal(+offset(duplicate,i,350),duplicate[i][2]);
let state=29;
const random=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
for(let sample=0;sample<500;sample++){
  const pixels=2+random()*4094;
  const stops=Array.from({length:3+sample%13},()=>[Math.floor(random()*2**24),1,random()]).sort((a,b)=>a[2]-b[2]);
  stops[0][2]=0;stops.at(-1)[2]=1;
  const approx=stops.map((s,i)=>+offset(stops,i,pixels));
  for(let i=0;i<stops.length;i++) {
    assert.ok(Math.abs(approx[i]-stops[i][2])*pixels<.25);
    if(!i)continue;
    assert.ok(approx[i]>approx[i-1]);
    const old=[stops[i-1][2],stops[i][2]],next=[approx[i-1],approx[i]];
    const amount=(t,[lo,hi])=>Math.max(0,Math.min(1,(t-lo)/(hi-lo)));
    for(const t of [...old,...next])for(const shift of [0,8,16]){
      const delta=((stops[i][0]>>>shift)&255)-((stops[i-1][0]>>>shift)&255);
      assert.ok(Math.abs(delta*(amount(t,old)-amount(t,next)))<=.05000001);
    }
  }
}
console.log('500 gradient profiles and an abrupt colour transition passed.');
