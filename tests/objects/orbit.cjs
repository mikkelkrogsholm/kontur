'use strict';
// A fixed test on the visible translucent part of the orbit. Alpha alone
// cannot tell which paint is in front on the opaque part of the planet.
const fs=require('node:fs');
const pw=require('playwright-core');
const png=fs.readFileSync('tests/gradients/art/nova.png').toString('base64');
async function orbit(page,svg,edited=false){
  return page.evaluate(async({png,svg,edited})=>{
    async function pixels(url){
      const image=new Image();
      image.src=url;
      await image.decode();
      const canvas=document.createElement('canvas');
      canvas.width=image.naturalWidth;
      canvas.height=image.naturalHeight;
      const ctx=canvas.getContext('2d');
      ctx.drawImage(image,0,0);
      return ctx.getImageData(0,0,canvas.width,canvas.height);
    }
    const a=await pixels('data:image/png;base64,'+png);
    const b=await pixels('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg));
    if(a.width!==b.width||a.height!==b.height)throw new Error('Different canvas size');
    if(edited){
      // Reconstruct the reference disk from the test artwork specification
      // in ../gradients/drawings.cjs. Only the original PNG goes to Kontur.
      // The orbit obscures part of the disk, so checking alpha alone after
      // removing the orbit would also accept a flattened intersection.
      const ink=[[255,248,206],[249,159,102],[230,46,105],[66,38,159]];
      let hidden=0,recovered=0,clear=0,total=0;
      for(let y=0;y<a.height;y++)for(let x=0;x<a.width;x++){
        if(Math.hypot(x+.5-252,y+.5-227)>142)continue;
        const i=4*(y*a.width+x);
        const distance=Math.min(3,Math.hypot(x+.5-205.92,y+.5-166.52)/72);
        const stop=Math.min(2,Math.floor(distance));
        const expected=ink[stop].map((v,c)=>v+(distance-stop)*(ink[stop+1][c]-v));
        const error=r=>Math.max(...expected.map((v,c)=>Math.abs(r.data[i+c]-v)));
        if(error(a)<32)continue;
        hidden++;
        if(b.data[i+3]<252)clear++;
        const e=error(b);
        total+=e;
        if(e<=8)recovered++;
      }
      if(!hidden)throw Error('Missing intersection');
      return {hidden,recovered,clear,meanMaxError:total/hidden};
    }
    let samples=0,present=0,accurate=0,error=0;
    for(let y=214;y<362;y++)for(let x=23;x<150;x++){
      const i=4*(y*a.width+x)+3,expected=a.data[i],alpha=b.data[i];
      if(expected<48||expected>168)continue;
      if([4,-4,4*a.width,-4*a.width].some(d=>Math.abs(a.data[i+d]-expected)>4))continue;
      samples++;
      if(alpha>0)present++;
      if(Math.abs(alpha-expected)<=8)accurate++;
      error+=Math.abs(alpha-expected);
    }
    if(!samples)throw Error('Missing orbit samples');
    return {samples,present,accurate,alphaMAE:error/samples};
  },{png,svg,edited});
}
module.exports=orbit;
if(require.main===module)(async()=>{
  const browser=await pw.chromium.launch();
  try{
    const page=await browser.newPage();
    await page.context().setOffline(true);
    for(const file of process.argv.slice(2))console.log(file,JSON.stringify(await orbit(page,fs.readFileSync(file,'utf8'))));
  }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1;});
