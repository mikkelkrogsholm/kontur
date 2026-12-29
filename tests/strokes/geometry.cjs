'use strict';
// Independently sample the serialized centerlines in CSS pixels. SVG endpoints
// may be reversed. Requiring interior agreement catches the opposite arc.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const [engine,folder]=process.argv.slice(2);
const points={
 rail:[[38,99],[154.5,99],[271,99]],
 post:[[125.5,29],[125.5,115],[125.5,201]],
 slash:[[47,186],[152.5,114.5],[258,43]],
 slope:[[45,57],[156,92],[267,127]],
 bow:[[70,140],[160,50],[250,140]],
 bend:[[68,168],[178-110/Math.SQRT2,168-110/Math.SQRT2],[178,58]],
};
(async()=>{
 const b=await require('playwright-core')[engine].launch();
 try{
  const p=await b.newPage({offline:true});
  for(const name of [...Object.keys(points),'twins','skew','unequal']){
   const svg=fs.readFileSync(path.join(folder,'strokes-'+engine,name+'.svg'),'utf8');
   if(name==='twins')require('./reflection.cjs')(svg,'x',160);
   await p.setContent(svg);
   const coords=await p.evaluate(()=>{
    const root=document.querySelector('svg');
    const scale=root.viewBox.baseVal.width/320;
    return [...root.querySelectorAll('path[stroke-width]')].map(el=>{
     const relative=root.getScreenCTM().inverse().multiply(el.getScreenCTM());
     return [0,.5,1].map(t=>{
      const v=el.getPointAtLength(t*el.getTotalLength()).matrixTransform(relative);
      return [v.x/scale,v.y/scale];
     });
    });
   });
   if(points[name]){
    assert.equal(coords.length,1);
    const offset=a=>Math.max(...a.map(([x,y],i)=>Math.hypot(x-points[name][i][0],y-points[name][i][1])));
    const error=Math.min(offset(coords[0]),offset(coords[0].reverse()));
    console.log(name,'max offset',error.toFixed(4));
    assert.ok(error<=.5,name);
   }else{
    assert.equal(coords.length,2);
    const [a,c]=coords.map(list=>list.sort((l,r)=>l[1]-r[1]));
    const mismatch=Math.max(...a.map(([x,y],i)=>Math.hypot(x+c[i][0]-320,y-c[i][1])));
    console.log(name,'reflection error',mismatch.toFixed(5));
    if(name==='twins')assert.ok(mismatch<.05);
    if(name==='skew')assert.ok(mismatch>2.5);
   }
  }
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
