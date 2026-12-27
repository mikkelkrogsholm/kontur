'use strict';
// Extra controls with known paint, independent of the five PNG fixtures.
const fs=require('node:fs');
const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||undefined});
  try {
    const page=await browser.newPage();
    await page.context().setOffline(true);
    for(const name of ['worker','svg'])await page.addScriptTag({path:'web/'+name+'.js'});
    const results=await page.evaluate(async wasm=>{
      self.wasm=wasm;
      const w=256,h=192,c=document.createElement('canvas');
      c.width=w;c.height=h;
      const ctx=c.getContext('2d',{willReadFrequently:true});
      const tests={
        linear(){
          const g=ctx.createLinearGradient(0,0,w,0);
          g.addColorStop(0,'#02b3cc');g.addColorStop(1,'#fd5367');ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
        },
        spectrum(){
          const g=ctx.createLinearGradient(0,0,w,0);
          ['#00cffe','#273bff','#bc1fc9','#ff682a','#ffd700'].forEach((s,i)=>g.addColorStop(i/4,s));
          ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
        },
        alphaColor(){
          const g=ctx.createLinearGradient(0,0,w,h);
          g.addColorStop(0,'#1cf88b33');g.addColorStop(1,'#461eddcc');
          ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
        },
        fade(){
          const g=ctx.createLinearGradient(0,0,w,0);
          g.addColorStop(0,'#ca305a00');g.addColorStop(1,'#ca305aff');ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
        },
        radial(){
          const g=ctx.createRadialGradient(w/2,h/2,0,w/2,h/2,86);
          g.addColorStop(0,'#2d8af5');g.addColorStop(1,'#2d8af500');
          ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
        },
        ring(){
          ctx.fillStyle='#3366cc55';ctx.fillRect(18,18,220,156);ctx.clearRect(88,56,80,80);
        },
        multiple(){
          ctx.fillStyle='#abc1fc55';ctx.fillRect(10,30,102,132);
          ctx.fillStyle='#53deadce';ctx.fillRect(144,30,102,132);
        },
        mixed(){
          ctx.fillStyle='#234dffff';ctx.fillRect(0,0,w/2,h);
          ctx.fillStyle='#ff452575';ctx.fillRect(w/2,0,w/2,h);
        }
      };
      const stats={};
      for(const [name,draw] of Object.entries(tests)){
        ctx.clearRect(0,0,w,h);draw();
        const data=ctx.getImageData(0,0,w,h).data;
        const result=trace({id:1,w,h,pixels:data.buffer,options:{limit:192,mode:0,threshold:145,noise:1,tolerance:.2,corners:true,remove:false,shades:true}});
        const svg=toSVG(result,w,h);
        const im=new Image();im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
        await im.decode();
        ctx.clearRect(0,0,w,h);ctx.drawImage(im,0,0);
        const out=ctx.getImageData(0,0,w,h).data;
        let alpha=0,black=0,white=0,holes=0;
        for(let i=0;i<out.length;i+=4){
          const a=data[i+3],b=out[i+3];
          alpha+=Math.abs(a-b);
          if(a===0 && b>0)holes++;
          for(let k=0;k<3;k++){
            const err=(a*data[i+k]-b*out[i+k])/255;
            black+=Math.abs(err);white+=Math.abs(err-a+b);
          }
        }
        const avg=x=>+(x/(w*h)).toFixed(3);
        if(result.nodes!==result.vertices.length || !svg.includes('<path') || /<image|data:|Infinity|NaN/.test(svg))throw Error('Invalid '+name);
        stats[name]={alpha:avg(alpha),black:avg(black/3),white:avg(white/3),holes,nodes:result.nodes,bytes:svg.length,stops:(svg.match(/<stop /g)||[]).length,svg};
      }
      return stats;
    },fs.readFileSync('build/kontur.wasm').toString('base64'));
    fs.mkdirSync('build/fields',{recursive:true});
    for(const [name,stats] of Object.entries(results)){
      fs.writeFileSync('build/fields/'+name+'.svg',stats.svg);
      delete stats.svg;
    }
    console.table(results);
    for(const [name,v] of Object.entries(results)){
      assert.equal(v.holes,0,name+' leaked into a transparent pixel');
      assert.ok(v.alpha<0.5 && v.black<1 && v.white<1,name+' colour or alpha error');
      if(['linear','spectrum','fade','radial','alphaColor'].includes(name)){
        assert.equal(v.nodes,4,name+' should need just one rectangle');
        assert.equal(v.stops,name==='spectrum'?5:2);
      }else{
        assert.equal(v.stops,0);
        assert.equal(v.nodes,name==='ring'?8:16);
      }
      assert.ok(v.bytes<1000,name+' too large');
    }
    fs.writeFileSync('build/fields/metrics.json',JSON.stringify(results,null,2)+'\n');
  }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
