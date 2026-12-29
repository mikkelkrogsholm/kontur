'use strict';
// A fixed test on the visible translucent part of the orbit. Alpha alone
// cannot tell which paint is in front on the opaque part of the planet.
const fs=require('node:fs');
const pw=require('playwright-core');
const png=fs.readFileSync('tests/gradients/art/nova.png').toString('base64');
async function orbit(page,svg){
  return page.evaluate(async({png,svg})=>{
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
  },{png,svg});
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
