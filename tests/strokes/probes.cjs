'use strict';
// Reference geometry is used only to generate inputs and score the downloads.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const {trace}=require('../../experiments/precision/bench.cjs');
const [engine='chromium',folder='build/v011/00',mode='measure']=process.argv.slice(2);
const dir=path.resolve(folder,'strokes-'+engine);
const stroke=(d,width)=>'<path d="'+d+'" stroke="#214971" stroke-width="'+width+'" stroke-linecap="round" fill="none"/>';
const cases={
 rail:[stroke('M38 99H271',14),[14]],
 post:[stroke('M125.5 29V201',9),[9]],
 slash:[stroke('M47 186L258 43',12),[12]],
 slope:[stroke('M45 57L267 127',6.5),[6.5]],
 bow:[stroke('M70 140A90 90 0 0 1 250 140',12),[12]],
 bend:[stroke('M68 168A110 110 0 0 1 178 58',16),[16]],
 twins:[stroke('M35 55L116 172M285 55L204 172',10),[10,10],'x'],
 skew:[stroke('M35 55L116 172M285 55L201 172',10),[10,10]],
 unequal:[stroke('M35 55L116 172',10)+stroke('M285 55L204 172',14),[10,14]],
 taper:['<path d="M37 89L286 104V110L37 119Z"/>',[]],
 notch:['<path d="M55 92H135V98H143V92H265a12 12 0 0 1 0 24H55a12 12 0 0 1 0-24Z"/>',[]],
 fork:[stroke('M50 110H251M155 110V39',11),[]]
};
async function inspect(page,svg){
 return page.evaluate(async xml=>{
  const root=new DOMParser().parseFromString(xml,'image/svg+xml').documentElement;
  const scale=root.viewBox.baseVal.width/320;
  const strokes=[...root.querySelectorAll('path[stroke-width]')];
  const widths=strokes.map(el=>Number(el.getAttribute('stroke-width'))/scale).sort((a,b)=>a-b);
  async function render(){
   const img=new Image();
   img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(root));
   await img.decode();
   const c=document.createElement('canvas');c.width=320;c.height=230;
   const ctx=c.getContext('2d');ctx.drawImage(img,0,0);
   const p=ctx.getImageData(0,0,320,230).data;
   let area=0; for(let i=3;i<p.length;i+=4)area+=p[i]/255;
   return area;
  }
  const area=await render();
  for(const el of strokes)el.setAttribute('stroke-width',Number(el.getAttribute('stroke-width'))*.5);
  return {widths,ratio:strokes.length?await render()/area:null,arc:strokes.some(s=>/[Aa]/.test(s.getAttribute('d')))};
 },svg);
}
(async()=>{
 fs.mkdirSync(dir,{recursive:true});
 const b=await require('playwright-core')[engine].launch();
 const rows={},fails=[];
 try{
  for(const [id,[body,expected,mirror]] of Object.entries(cases)){
   const input=path.join(dir,id+'.png');
   const scene='<svg xmlns="http://www.w3.org/2000/svg" width="320" height="230" fill="#214971">'+body+'</svg>';
   fs.writeFileSync(input,execFileSync('rsvg-convert',[],{input:scene}));
   const row=await trace(b,path.resolve(folder,'Kontur.html'),dir,{input,id,check:async(page,item,svg,m)=>{
    Object.assign(m,await inspect(page,svg));
    m.mirror=svg.includes('data-symmetry');
   }});
   rows[id]=row;
   console.log(id,row.widths,row.ratio,row.mirror);
   if(row.widths.length!==expected.length||expected.some((v,i)=>!Number.isFinite(row.widths[i])||Math.abs(v-row.widths[i])>.5)||
      (row.arc!==['bow','bend'].includes(id))||
      (expected.length&&!(row.ratio>.42&&row.ratio<.56))||!!mirror!==row.mirror)fails.push(id);
  }
  fs.writeFileSync(path.join(dir,'metrics.json'),JSON.stringify(rows,null,2));
  console.log('Unmet probes',fails);
  if(mode==='verify')assert.deepEqual(fails,[]);
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
