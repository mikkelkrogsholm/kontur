'use strict';
// A direct visual check of the saved files. Use the same alpha scale in all
// three columns so that pixels close to transparent are easy to inspect.
const {chromium}=require('playwright-core');
const path=require('node:path');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const url=file=>'data:image/'+(file.endsWith('.svg')?'svg+xml':'png')+';base64,'+fs.readFileSync(file).toString('base64');
process.chdir(path.join(__dirname,'..'));
const cols=[{name:'Original PNG',src:url('tests/billeder/baand.png'),note:'Ribbon on black'}];
for(const version of ['0.3','0.4']){
  const dir='eksempel/'+version;
  const stats=require('../'+dir+'/resultat.json').images.baand;
  const file=dir+'/baand.svg';
  assert.equal(fs.statSync(file).size,stats.bytes);
  const format=n=>n.toLocaleString('en-US',{maximumFractionDigits:4});
  cols.push({name:'Kontur '+version,src:url(file),note:format(stats.nodes)+' nodes  ·  '+format(stats.bytes)+' bytes',alpha:format(stats.alpha)});
}
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||undefined});
  try{
    const page=await browser.newPage({viewport:{width:1296,height:900}});
    await page.context().setOffline(true);
    await page.setContent(`<!doctype html><html lang="en"><meta charset="utf-8"><style>
    body{margin:0;padding:24px 30px;background:#f4f4f9;color:#161729;font:16px/1.35 Inter,system-ui,sans-serif}
    main,section{display:grid;grid-template-columns:repeat(3,400px);gap:18px}
    header{display:flex;justify-content:space-between;align-items:baseline;margin-bottom:12px}
    h2{margin:0;letter-spacing:-.6px;font-size:21px}
    article:last-child h2{color:#523de0}
    span{font-variant-numeric:tabular-nums;color:#4b4d60;font-size:14px}
    img,canvas{display:block;width:400px;height:400px;border-radius:8px;background:black}
    section{margin-top:24px}
    footer{margin-top:14px;font-size:15px;color:#434559}
    </style><main></main><section></section>
    <footer>Top row shows the files on black. Bottom row shows alpha in grayscale at 8× strength. Black is fully transparent. White is alpha 32 or higher out of 255.</footer>`);
    await page.evaluate(async cols=>{
      for(const col of cols){
        const cell=(target,title,stat)=>{
          const a=document.createElement('article');
          a.innerHTML='<header><h2></h2><span></span></header>';
          a.querySelector('h2').textContent=title;
          a.querySelector('span').textContent=stat;
          document.querySelector(target).append(a);
          return a;
        };
        const img=new Image();
        img.src=col.src;
        await img.decode();
        cell('main',col.name,col.note).append(img);
        const c=document.createElement('canvas');
        c.width=img.naturalWidth;c.height=img.naturalHeight;
        const ctx=c.getContext('2d');
        ctx.drawImage(img,0,0);
        const data=ctx.getImageData(0,0,c.width,c.height);
        for(let i=0;i<data.data.length;i+=4){
          const level=data.data[i+3]*8;
          data.data[i]=data.data[i+1]=data.data[i+2]=level;
          data.data[i+3]=255;
        }
        ctx.putImageData(data,0,0);
        cell('section',col.alpha?'Alpha · '+col.name:'Alpha · original',col.alpha?'Alpha error '+col.alpha:'Reference').append(c);
      }
    },cols);
    await page.screenshot({path:'eksempel/0.4/baand-sammenligning.png',fullPage:true});
  }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
