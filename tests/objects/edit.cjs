'use strict';
// Make ordinary SVG edits to downloaded bytes, then rasterize the result again.
// All sample coordinates are in the source PNG coordinate system.
const fs=require('node:fs'),path=require('node:path');
const assert=require('node:assert/strict');
const pw=require('playwright-core');
const orbit=require('./orbit.cjs');
const [engine='chromium',dir='build/precision/'+engine+'/objects',art='build/precision/'+engine+'/art',...subset]=process.argv.slice(2);
const edited=path.join(dir,'edited');
fs.mkdirSync(edited,{recursive:true});
const tests={
  light:{id:'pearlight',op:'stop',count:2,samples:[[169,121],[139,125],[60,33]]},
  pin:{id:'pin',op:'stop',count:3,samples:[[138,107],[150,87],[184,164]]},
  circle:{id:'pearlight',op:'circle',samples:[[344,189],[218,189],[218,394]]},
  ellipse:{id:'console',op:'ellipse',samples:[[504,277],[474,277],[100,277]]},
  corner:{id:'console',op:'corner',samples:[[21,21],[100,277],[300,277]]},
  duet:{id:'duet',op:'move',front:0.61,back:0.74,samples:[[244,157],[100,157],[380,157]]},
  slides:{id:'slides',op:'move',front:0.52,back:0.83,samples:[[242,204],[371,94],[100,300]]},
  nova:{id:'nova',op:'orbit',samples:[[55,294],[80,118],[204,143]]}
};
async function run(){
 const browser=await pw[engine].launch({headless:true});
 const results={};
 try{
  const page=await browser.newPage();
  await page.context().setOffline(true);
  for(const name of subset.length?subset:Object.keys(tests)){
   const t=tests[name];
   const svg=fs.readFileSync(path.join(t.id==='nova'?art:dir,t.id+'.svg'),'utf8');
   if(t.op==='orbit'){
     const m=await orbit(page,svg);
     assert(m.present>=m.samples*0.95 && m.accurate>=m.samples*0.85,'Orbit alpha '+JSON.stringify(m));
     results.coverage=m;
   }
   const sample=await page.evaluate(async({t,svg})=>{
    async function read(text){
      const image=new Image();
      image.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(text);
      await image.decode();
      const c=document.createElement('canvas');
      c.width=image.naturalWidth;c.height=image.naturalHeight;
      const ctx=c.getContext('2d',{willReadFrequently:true});
      ctx.drawImage(image,0,0);
      return t.samples.map(([x,y])=>Array.from(ctx.getImageData(x,y,1,1).data));
    }
    const root=new DOMParser().parseFromString(svg,'image/svg+xml').documentElement;
    if(root.localName!=='svg')throw new Error('Invalid SVG');
    const all=q=>[...root.querySelectorAll(q)];
    const get=(q,fn=()=>true)=>{
      const el=all(q).find(fn);
      if(!el)throw new Error(t.id+' needs '+q);
      return el;
    };
    const before=await read(svg);
    if(t.op==='stop'){
      const defs=all('radialGradient');
      if(defs.length!==1||defs[0].children.length<t.count)throw Error('Missing editable stops on '+t.id);
      defs[0].children[0].setAttribute('stop-color','#08112a');
    }else if(t.op==='circle'||t.op==='ellipse'){
      const el=get(t.op),key=t.op==='circle'?'r':'rx';
      el.setAttribute(key,Number(el.getAttribute(key))/2);
    }else if(t.op==='corner'){
      const el=all('rect[rx]').sort((x,y)=>Number(y.getAttribute('width'))-Number(x.getAttribute('width')))[0];
      if(!el||!(Number(el.getAttribute('rx'))>0))throw Error('Expected rounded rectangle');
      el.setAttribute('rx',0);el.setAttribute('ry',0);
    }else if(t.op==='move'){
      const layer=opacity=>get('circle,ellipse,rect,path',el=>Math.abs(Number(el.getAttribute('fill-opacity')??el.getAttribute('opacity')??1)-opacity)<.012);
      layer(t.back);
      const front=layer(t.front);
      front.setAttribute('transform','translate('+root.viewBox.baseVal.width+' 0)');
    }else if(t.op==='orbit'){
      get('radialGradient');
      const el=get('linearGradient',el=>[...el.children].some(s=>s.hasAttribute('stop-opacity')));
      for(const stop of el.children)stop.setAttribute('stop-opacity','0');
    }
    const changed=new XMLSerializer().serializeToString(root);
    return {before,after:await read(changed),changed};
   },{t,svg});
   const {before,after,changed}=sample;
   if(t.op==='orbit'){
     const disk=await orbit(page,changed,true);
     results.intersection=disk;
     assert(disk.hidden>8000 && !disk.clear && disk.recovered>=.95*disk.hidden,
       'The orbit left marks on the planet '+JSON.stringify(disk));
   }
   const gap=(u,v)=>Math.max(...u.map((c,i)=>Math.abs(c-v[i])));
   fs.writeFileSync(path.join(edited,name+'.svg'),changed);
   if(t.op==='move'){
     assert(gap(after[0],before[1])<=2,'The lower layer must extend under the moved object');
     assert.equal(after[2][3],0,'Foreground remnants after moving the top object');
     assert(gap(after[1],before[1])<=1);
     assert(before[0][3]>before[1][3]&&before[0][3]>before[2][3]);
   }else{
     assert(gap(after[0],before[0])>32,'Insufficient effect from '+name);
     assert(gap(after[2],before[2])<=1,'Unrelated paint changed on '+name);
     if(t.op==='stop'){
       assert.equal(after[2][3],0,'Transparent opening filled');
       assert.equal(before[0][3],after[0][3]);
     }else assert(gap(after[1],before[1])<=1,name+' changed another object');
   }
   results[name]={before,after};
   console.log(engine,name,before[0].join(','),'→',after[0].join(','));
  }
  fs.writeFileSync(path.join(edited,'pixels.json'),JSON.stringify(results,null,2)+'\n');
 }finally{await browser.close()}
}
run().catch(err=>{console.error(err);process.exitCode=1;});
