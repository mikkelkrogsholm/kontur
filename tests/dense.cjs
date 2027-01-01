'use strict';
// Extra validation on six public drawings and photographs. Keep source files local.
const fs=require('node:fs'),path=require('node:path');
const assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const {trace}=require('../experiments/precision/bench.cjs');
const inputs=[
  ['summer','docs/examples/sommer.jpg'],
  ['clouds','Clouds_by_Tibor_Mokanszki.jpg'],
  ['mountain','Fuji_san_by_amaral.png'],
  ['numbat','Little_numbat_boy_by_azskalt.png'],
  ['valley','Monument_valley_by_orbitelambda.jpg'],
  ['provence','Province_of_the_south_of_france_by_orbitelambda.jpg']
];
const engine=process.argv[2];
(async()=>{
  const browser=await require('playwright-core')[engine].launch();
  try{
    assert(process.argv.length>=4);
    const page=await browser.newPage();
    for(const dir of process.argv.slice(3)){
      const dest=path.join(dir,'dense-'+engine);
      fs.mkdirSync(dest,{recursive:true});
      const rows={};
      for(const [id,file] of inputs){
        const src=id==='summer'?file:path.join(process.env.KONTUR_BACKGROUNDS||'/usr/share/backgrounds',file);
        const bytes=fs.readFileSync(src);
        const hash=data=>createHash('sha256').update(data).digest('hex');
        const png=await page.evaluate(async data=>{
          const im=new Image();im.src=data;await im.decode();
          const scale=Math.min(1,960/Math.max(im.naturalWidth,im.naturalHeight));
          const c=document.createElement('canvas');
          c.width=Math.round(im.naturalWidth*scale);c.height=Math.round(im.naturalHeight*scale);
          const ctx=c.getContext('2d');ctx.imageSmoothingQuality='high';
          ctx.drawImage(im,0,0,c.width,c.height);
          return c.toDataURL().split(',')[1];
        },'data:image/'+(src.endsWith('.jpg')?'jpeg':'png')+';base64,'+bytes.toString('base64'));
        const input=path.join(dest,id+'.png');
        fs.writeFileSync(input,png,'base64');
        rows[id]={original:hash(bytes),input:hash(fs.readFileSync(input)),
          ...await trace(browser,path.resolve(dir,'Kontur.html'),dest,{id,input})};
        fs.writeFileSync(path.join(dest,'metrics.json'),JSON.stringify(rows,null,2)+'\n');
      }
    }
  }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
