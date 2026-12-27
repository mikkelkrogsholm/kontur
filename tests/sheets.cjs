'use strict';
// Extra controls for two-dimensional gradient fields. Only the original
// pixels are passed to the tracer. Verify each exported SVG by decoding it.
const {chromium}=require('playwright-core');
const fs=require('node:fs');
const assert=require('node:assert/strict');

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||undefined});
  try {
    const page=await browser.newPage();
    await page.context().setOffline(true);
    for(const name of ['worker','svg'])await page.addScriptTag({path:'web/'+name+'.js'});
    const results=await page.evaluate(async wasm=>{
      self.wasm=wasm;
      const stats={};
      const jobs=[['plane',320,240],['lastRow',320,241],['short',327,149],
        ['crease',400,260],['islands',500,240],['hole',360,216],['mark',360,240],['line',384,260],['blue',384,260],['alpha',320,200]];
      for(const [name,w,h] of jobs){
        const c=new OffscreenCanvas(w,h),ctx=c.getContext('2d',{willReadFrequently:true});
        const data=ctx.createImageData(w,h).data;
        const center=y=>Math.round(w*.4+y*.25);
        for(let y=0;y<h;y++)for(let x=0;x<w;x++){
          const i=4*(y*w+x);
          const right=(name==='crease' && x>=center(y)) || (name==='islands' && x>=280);
          data[i]=right?220-x*.3:28+x*.5;
          data[i+1]=right?242-y*.5:24+y*.68;
          data[i+2]=right?40+x*.25:198-y*.4;
          data[i+3]=name==='alpha'?115:255;
          if(name==='islands' && x>=220 && x<280)data[i+3]=0;
          if(name==='hole' && x>=130 && x<230 && y>=70 && y<146)data[i+3]=0;
          // A one-channel stroke falls between adjacent profile rows.
          if(name==='blue' && x>=90 && x<270 && y===129)data[i+2]+=83;
          if((name==='mark' && x>=150 && x<155 && y>=126 && y<131)||
             (name==='line' && x>=90 && x<270 && y===129))data.fill(0,i,i+3);
        }
        const options={limit:192,mode:0,threshold:145,noise:1,tolerance:.2,corners:true,remove:false,shades:true,simplify:true,transparency:true};
        const result=trace({id:1,w,h,pixels:data.buffer,options});
        const svg=toSVG(result,w,h);
        if(result.nodes!==result.vertices.length||result.shapes!==(svg.match(/<path /g)||[]).length||/<image|<filter|data:|NaN|Infinity/.test(svg))throw Error('Invalid '+name);
        const im=new Image();im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
        await im.decode();ctx.drawImage(im,0,0);
        const out=ctx.getImageData(0,0,w,h).data;
        let alpha=0,mae=0,miss=0,holes=0,peak=0;
        for(let y=0;y<h;y++)for(let x=0;x<w;x++){
          const i=4*(y*w+x),a=data[i+3],b=out[i+3];
          alpha+=Math.abs(a-b);
          if(a===0&&b>0)holes++;
          if(name==='blue' && x>=90 && x<270 && y===129 && out[i+2]<190)miss++;
          if(data[i]===0&&out[i]+out[i+1]+out[i+2]>120)miss++;
          let err=0;
          for(let k=0;k<3;k++)err+=Math.abs(a*data[i+k]-b*out[i+k])/(255*3);
          mae+=err;
          if(name!=='crease'||Math.abs(x-center(y))>2)peak=Math.max(peak,err);
        }
        stats[name]={sheet:!!result.clip,nodes:result.nodes,bytes:svg.length,gradients:(svg.match(/<linearGradient /g)||[]).length,
          mae:+(mae/(w*h)).toFixed(3),alpha:+(alpha/(w*h)).toFixed(4),peak:Math.round(peak),miss,holes,svg};
      }
      return stats;
    },fs.readFileSync('build/kontur.wasm').toString('base64'));
    fs.mkdirSync('build/sheets',{recursive:true});
    for(const [name,stats] of Object.entries(results)){
      fs.writeFileSync('build/sheets/'+name+'.svg',stats.svg);
      delete stats.svg;
    }
    fs.writeFileSync('build/sheets/metrics.json',JSON.stringify(results,null,2)+'\n');
    console.table(results);
    for(const [name,v] of Object.entries(results)){
      assert.equal(v.holes,0,name+' filled a hole');
      assert.equal(v.miss,0,name+' lost a stroke or detail');
      assert.equal(v.alpha,0,name+' changed opacity');
      if(['mark','line','blue'].includes(name)){
        assert.ok(v.mae<4 && v.peak<45,name+' lost colour near a stroke');
      }else{
        assert.ok(v.sheet && v.mae<.65 && v.peak<5,name+' gradient fit failed');
        if(name==='islands'){
          assert.ok(v.gradients<=14 && v.nodes<=64,'Disjoint fields did not share gradients');
        }else if(name!=='crease'){
          assert.ok(v.gradients<=3 && v.nodes<=20 && v.bytes<1500,name+' excessive geometry');
        }
      }
    }
  }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
