'use strict';
// Visual inspection at equal positions beside the PNG and the immutable
// reference. Use the SVG renderer directly to keep subpixel detail.
const fs=require('node:fs');
const {chromium}=require('playwright-core');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
process.chdir(path.join(__dirname,'..'));
const dir=process.argv[2]||'build/maalinger/standard';
const specs=[
  ['havn','Havn',515,595,1.3],
  ['kaffe','Kaffe',305,240,2],
  ['baand','Bånd',675,498,1.1],
];
const cases=require('./billeder.json');
const url=file=>pathToFileURL(file).href;
const src=specs.map(([id,label,x,y,z])=>({
  id,label,x,y,z,files:[cases.find(c=>c.id===id).input,'eksempel/0.5/'+id+'.svg',dir+'/'+id+'.svg'].map(url)
}));
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||undefined});
  try{
    const page=await browser.newPage({viewport:{width:1144,height:810}});
    await page.context().setOffline(true);
    await page.goto(url('README.md'));
    await page.setContent('<!doctype html><meta charset="utf-8"><style>*{box-sizing:border-box}body{margin:0;padding:16px;background:#f4f4fa;color:#192038;display:grid;grid-template-columns:repeat(3,360px);gap:14px 16px;font:16px/1.3 system-ui} b{font-size:19px} b:last-of-type{color:#5444c8}div{height:232px;position:relative;overflow:hidden;background:#fff;border-radius:6px}img{position:absolute}</style><b>Original PNG</b><b>Kontur 0.5</b><b>Kontur 0.7</b>');
    await page.evaluate(async list=>{
      const pending=[];
      for(const {files,x,y,z,id} of list)for(const url of files){
        const div=document.createElement('div'),image=new Image();document.body.append(div);div.append(image);
        if(id==='baand')div.style.background='#121218';
        image.src=url;
        pending.push(image.decode().then(()=>{
          image.style.width=Math.round(z*image.naturalWidth)+'px';
          image.style.left=Math.round(180-x*z)+'px';
          image.style.top=Math.round(116-y*z)+'px';
        }));
      }
      await Promise.all(pending);
    },src);
    await page.screenshot({path:dir+'/udsnit.png',fullPage:true});
  }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
