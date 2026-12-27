'use strict';
// Extra QA for seams introduced by downstream scaling. Use a fractional
// pixel scale and all five exported files. Mask edges using the PNG only.
const {chromium}=require('playwright-core');
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const cases=require('./billeder.json');
const {createHash}=require('node:crypto');
process.chdir(path.join(__dirname,'..'));
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||undefined});
  try {
    const page=await browser.newPage();
    await page.context().setOffline(true);
    for(const dir of process.argv.slice(2)){
      const stats={};
      const bench=JSON.parse(fs.readFileSync(path.join(dir,'resultat.json')));
      for(const {id,input,sha256} of cases){
        const src=fs.readFileSync(input),out=fs.readFileSync(path.join(dir,id+'.svg'));
        assert.equal(createHash('sha256').update(src).digest('hex'),sha256);
        assert.equal(bench.images[id].bytes,out.length);
        const metrics=await page.evaluate(async ([png,svg])=>{
          const draw=async uri=>{
            const im=new Image();im.src=uri;await im.decode();
            const c=document.createElement('canvas'),s=400/Math.max(im.naturalWidth,im.naturalHeight);
            c.width=Math.round(im.naturalWidth*s);c.height=Math.round(im.naturalHeight*s);
            const ctx=c.getContext('2d');ctx.imageSmoothingQuality='high';ctx.drawImage(im,0,0,c.width,c.height);
            return ctx.getImageData(0,0,c.width,c.height);
          };
          const {width:w,height:h,data:p}=await draw(png),q=(await draw(svg)).data;
          let total=0,error=0,steps=0,alpha=0;
          for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
            const i=4*(y*w+x);
            if(p[i+3]<240 || p[i-4*w+3]<240 || p[i+4*w+3]<240)continue;
            let source=0,vector=0;
            for(let k=i;k<i+3;k++){
              const d=a=>Math.abs(a[k-4*w]-2*a[k]+a[k+4*w]);
              source=Math.max(source,d(p));vector=Math.max(vector,d(q));
            }
            if(source>5)continue;
            total++;
            if(vector>10)steps++;
            alpha+=Math.abs(p[i+3]-q[i+3]);
            for(let k=i;k<i+3;k++)error+=Math.abs(p[k]-q[k]);
          }
          return {pixels:total,steps,mae:+(error/(total*3)).toFixed(4),alpha:+(alpha/total).toFixed(4)};
        },['data:image/png;base64,'+src.toString('base64'),'data:image/svg+xml;base64,'+out.toString('base64')]);
        stats[id]=metrics;
      }
      console.log(dir,JSON.stringify(stats));
      fs.writeFileSync(path.join(dir,'skala.json'),JSON.stringify(stats,null,2)+'\n');
    }
  }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
