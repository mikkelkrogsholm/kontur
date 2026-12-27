'use strict';
// A separate raster fixture with known geometry. The engine is only
// given RGBA pixels, never the positions, path data or colour list.
const fs=require('node:fs');
const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||undefined});
  try {
    const page=await browser.newPage();
    await page.context().setOffline(true);
    await page.addScriptTag({path:'web/worker.js'});
    await page.addScriptTag({path:'web/svg.js'});
    const {png,svg,rings,lines,swatches}=await page.evaluate(async wasm=>{
      self.wasm=wasm;
      const w=768,h=512,c=document.createElement('canvas');
      c.width=w;c.height=h;
      const ctx=c.getContext('2d',{willReadFrequently:true});
      ctx.fillStyle='#0c2046';ctx.fillRect(0,0,w,h);
      const samples=[];
      for(let j=0;j<4;j++)for(let i=0;i<16;i++){
        const x=i*48+24,y=j*64+32;
        ctx.fillStyle='hsl('+(j*16+i)*137.508+' 78% '+(55+j*6)+'%)';
        ctx.beginPath();
        ctx.arc(x,y,18,0,Math.PI*2);
        ctx.arc(x,y,3+i%9,0,Math.PI*2);
        ctx.fill('evenodd');
        samples.push([x,y]);
      }
      for(let i=0;i<32;i++){
        ctx.beginPath();ctx.moveTo(i*22+5,268);ctx.lineTo(i*22+69,500);
        ctx.strokeStyle=i%2?'#f8da7a':'#eaf5fb';
        ctx.lineWidth=[1.25,1.75,2.25,3][i%4];
        ctx.stroke();
      }
      const pixels=ctx.getImageData(0,0,w,h).data;
      const png=c.toDataURL().split(',')[1];
      const result=trace({w,h,pixels:pixels.buffer,options:{limit:192,mode:0,noise:1,tolerance:.2,corners:true,remove:false,shades:true}});
      const svg=toSVG(result,w,h);
      const img=new Image();
      img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
      await img.decode();ctx.clearRect(0,0,w,h);ctx.drawImage(img,0,0);
      const actual=ctx.getImageData(0,0,w,h).data;
      function diff(x,y){
        const off=(x+y*w)*4;
        return Math.max(...[0,1,2].map(k=>Math.abs(pixels[off+k]-actual[off+k])));
      }
      let rings=0,lines=0,swatches=0;
      for(const [x,y] of samples){
        if(diff(x,y)<15)rings++;
        if(diff(x+14,y)<20)swatches++;
      }
      for(let i=0;i<32;i++){
        let intact=true;
        for(let y=270;y<498;y++){
          const x=Math.floor(i*22+5+64*(y+.5-268)/232);
          if(Math.max(...[-1,0,1].map(dx=>actual[4*(x+dx+y*w)]))<85)intact=false;
        }
        if(intact)lines++;
      }
      return {png,svg,rings,lines,swatches};
    },fs.readFileSync('build/kontur.wasm').toString('base64'));
    fs.mkdirSync('build/controls',{recursive:true});
    fs.writeFileSync('build/controls/fixture.png',Buffer.from(png,'base64'));
    fs.writeFileSync('build/controls/fixture.svg',svg);
    console.log({rings,lines,swatches});
    assert.equal(rings,64);assert.equal(swatches,64);assert.equal(lines,32);
  }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
