const {chromium} = require('playwright-core');
const fs = require('node:fs');
const assert = require('node:assert/strict');

(async()=>{
  const browser = await chromium.launch({executablePath:process.env.CHROME_BIN || undefined, headless:true});
  try {
    const page=await browser.newPage({viewport:{width:1254,height:1254}});
    await page.addScriptTag({path:'web/worker.js'});
    await page.addScriptTag({path:'web/svg.js'});
    const png=fs.readFileSync('eksempel/lunde.png').toString('base64');
    const wasm=fs.readFileSync('build/kontur.wasm').toString('base64');
    const res=await page.evaluate(async({png,wasm})=>{
      self.wasm=wasm;
      const image=new Image();
      image.src='data:image/png;base64,'+png;
      await image.decode();
      const w=image.width,h=image.height;
      const canvas=document.createElement('canvas');
      canvas.width=w;canvas.height=h;
      const ctx=canvas.getContext('2d',{willReadFrequently:true});
      ctx.drawImage(image,0,0);
      const source=ctx.getImageData(0,0,w,h).data;
      const options={limit:4,mode:0,threshold:128,noise:10,tolerance:0.72,corners:true,remove:false};
      const start=performance.now();
      const result=trace({w,h,pixels:source.buffer,options});
      const time=performance.now()-start;
      const svg=toSVG(result,w,h);
      const rendered=new Image();
      rendered.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
      await rendered.decode();
      ctx.clearRect(0,0,w,h);
      ctx.drawImage(rendered,0,0);
      const dest=ctx.getImageData(0,0,w,h).data;
      let error=0,intersect=0,union=0,mismatch=0,clear=0;
      for(let i=0;i<source.length;i+=4) {
        const a=source[i]+source[i+1]+source[i+2]<600;
        const b=dest[i]+dest[i+1]+dest[i+2]<600;
        if(a||b) union++;
        if(a&&b) intersect++;
        if(dest[i+3]<255)clear++;
        const diff=Math.abs(source[i]-dest[i])+Math.abs(source[i+1]-dest[i+1])+Math.abs(source[i+2]-dest[i+2]);
        error+=diff;
        if(diff>90) mismatch++;
      }
      const check=(x,y)=>Array.from(dest.slice((y*w+x)*4,(y*w+x)*4+4));
      const variants=[];
      for(let tol of [0.26,1.3,2.4]) {
        const v=trace({w,h,pixels:source.buffer,options:{...options,tolerance:tol}});
        variants.push([tol,v.nodes]);
      }
      return {svg,ms:Math.round(time),w,h,colors:result.groups.map(g=>[g.color,g.paths.length]),nodes:result.nodes,curves:result.curves,loops:result.loops,meanAbsError:error/(w*h*3),maskIoU:intersect/union,mismatch,clear,eye:check(842,249),beak:check(1011,354),variants};
    },{png,wasm});
    const {svg,...stats}=res;
    console.log(stats,'bytes',svg.length);
    assert.ok(svg.includes('<path') && !/<image|data:|script/.test(svg));
    assert.ok(!/NaN|Infinity/.test(svg));
    fs.writeFileSync('build/lunde.svg',svg);
    assert.equal(stats.colors.length,4);
    assert.ok(stats.maskIoU>0.985);
    assert.ok(stats.nodes<900);
    assert.ok(stats.eye[0]>230);
    assert.ok(stats.beak[0]>230 && stats.beak[1]>230);
  } finally {await browser.close()}
})().catch(err=>{console.error(err); process.exitCode=1});
