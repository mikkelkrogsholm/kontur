'use strict';
const assert=require('node:assert/strict');

// Check the exported numbers before the browser rounds them to floats.
// Either path can run in either direction.
module.exports=function reflection(svg,axis,center){
  const paths=svg.match(/<path\b[^>]*>/g);
  assert.equal(paths.length,2);
  const a=axis==='x'?0:1,b=1-a;
  const [left,right]=paths.map(path=>{
    assert.ok(path.includes('data-symmetry="'+axis+'"'));
    const [,x,y,u,v]=path.match(/ d="M([-\d.]+) ([-\d.]+)L([-\d.]+) ([-\d.]+)"/).map(Number);
    return [[x,y],[u,v]].sort((p,q)=>p[b]-q[b]);
  });
  const sum=left[0][a]+right[0][a];
  const scale=Number(svg.match(/viewBox="0 0 ([\d.]+)/)[1])/Number(svg.match(/width="([\d.]+)/)[1]);
  assert.ok(Math.abs(sum/(2*scale)-center)<.05);
  assert.ok(Math.abs(left[1][a]+right[1][a]-sum)<1e-8);
  assert.deepEqual(left.map(p=>p[b]),right.map(p=>p[b]));
  assert.equal(paths[0].match(/stroke-width="([^"]+)"/)[1],paths[1].match(/stroke-width="([^"]+)"/)[1]);
};
