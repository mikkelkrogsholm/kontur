'use strict';
// A separate set of small black-box checks. No fitting parameters are passed
// to the app. A similar-looking shape with a real cut must keep the cut.
const fs=require('node:fs'),path=require('node:path');
const assert=require('node:assert/strict');
const pw=require('playwright-core');
const {execFileSync}=require('node:child_process');
const {trace}=require('../../experiments/precision/bench.cjs');
const [engine='chromium',app='build/0.10/Kontur.html',folder='build/precision/'+engine+'/boundaries']=process.argv.slice(2);
const dir=path.resolve(folder);
fs.mkdirSync(dir,{recursive:true});
const tests={
  notched:{d:'M166 99A66 66 0 1 1 166 81L144 81V99Z',gap:[157,90]},
  aperture:{d:'M166 90A66 66 0 1 0 34 90A66 66 0 1 0 166 90ZM121 90A21 21 0 1 0 79 90A21 21 0 1 0 121 90Z',gap:[100,90]},
  cropped:{d:'M26 16H174Q190 16 190 32V148Q190 164 174 164H26Q10 164 10 148V32L26 16Z',gap:[15,24]},
  organic:{d:'M21 88C26 32 64 29 104 31C153 33 179 56 177 99C175 153 126 145 87 144C40 143 17 130 21 88Z'},
  circle:{body:'<circle cx="87" cy="85" r="51" fill="#db4726"/>',expect:'circle'},
  elongated:{body:'<ellipse cx="93" cy="87" rx="76" ry="38" fill="url(#ink)"/>',expect:'ellipse'},
  pill:{body:'<rect x="17" y="46" width="157" height="75" rx="19" fill="url(#ink)"/>',expect:'rect'}
};
function render(id,item){
  const source='<svg xmlns="http://www.w3.org/2000/svg" width="200" height="180">'+
    '<defs><linearGradient id="ink" x2="0" y2="1"><stop stop-color="#fba814"/><stop offset="1" stop-color="#6660d7"/></linearGradient></defs>'+
    (item.body||'<path fill="url(#ink)" fill-rule="evenodd" d="'+item.d+'"/>')+'</svg>';
  const input=path.join(dir,id+'.png');
  fs.writeFileSync(input,execFileSync('rsvg-convert',[],{input:source}));
  return {id,input};
}
async function run(){
 const browser=await pw[engine].launch({headless:true});
 const images={},fail=[];
 try{
  for(const [id,test] of Object.entries(tests)){
   const item=render(id,test);
   const row=await trace(browser,app,dir,{...item,check:async(page,item,svg,m)=>{
     if(test.gap){
       const alpha=await page.evaluate(async({svg,point})=>{
         const img=new Image();
         img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
         await img.decode();
         const canvas=document.createElement('canvas');
         const ctx=canvas.getContext('2d');
         ctx.drawImage(img,0,0);
         return ctx.getImageData(point[0],point[1],1,1).data[3];
       },{svg,point:test.gap});
       if(alpha>16)fail.push(id+' filled cut');
       m.openingAlpha=alpha;
     }
   }});
   images[id]=row;
   const svg=fs.readFileSync(path.join(dir,id+'.svg'),'utf8');
   if(test.expect){
     if(!svg.includes('<'+test.expect+' ')||row.primitives!==1||row.shapes!==1||row.nodes!==0)fail.push(id+' missing '+test.expect);
     if(row.mae>1||row.maeBlack>1||row.alpha>1)fail.push(id+' inaccurate');
   }else if(row.primitives!==0)fail.push(id+' false positive');
  }
  fs.writeFileSync(path.join(dir,'result.json'),JSON.stringify({images,fail},null,2)+'\n');
  assert.deepEqual(fail,[]);
 }finally{await browser.close()}
}
run().catch(err=>{console.error(err);process.exitCode=1;});
