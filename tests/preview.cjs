'use strict';
// Browser view of the three original files at identical coordinates.
const {chromium}=require('playwright-core');
const {pathToFileURL}=require('node:url');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||undefined});
  try{
    const page=await browser.newPage({viewport:{width:1392,height:856}});
    await page.context().setOffline(true);
    await page.goto(pathToFileURL('README.md').href);
    await page.setContent('<!doctype html><html lang=en><meta charset=utf-8><title>Kontur</title><body>');
    await page.evaluate(async()=>{
      document.body.removeAttribute('style');
      document.body.replaceChildren();
      const style=document.createElement('style');
      style.textContent=`
        *{box-sizing:border-box}
        body{display:grid;grid-template-columns:repeat(3,440px);gap:14px;padding:22px;margin:0;
          background:#f2f3f7;color:#191a23;font:15px/1.3 Inter,system-ui,sans-serif}
        header{display:flex;align-items:baseline;gap:12px;padding:0 3px;height:24px}
        strong{font-size:19px;letter-spacing:-.4px}span{color:#636776}
        header:nth-child(3) strong{color:#5541d8}
        section{position:relative;overflow:hidden;height:248px;border-radius:10px}
        img{position:absolute;width:1881px;height:1881px}
      `;
      document.head.append(style);
      const files=['havn.png','kontur-01.svg','havn.svg'];
      for(const [title,subtitle] of [['Original','PNG from ImageGen'],['Kontur 0.1','12 colors'],['Kontur 0.2','Most detail']]){
        const heading=document.createElement('header');
        heading.innerHTML='<strong>'+title+'</strong><span>'+subtitle+'</span>';
        document.body.append(heading);
      }
      const ready=[];
      for(const [x,y] of [[225,124],[370,375],[875,672]]){
        for(const file of files){
          const el=document.createElement('section'),im=new Image();
          im.src=new URL('eksempel/havn/'+file,location.href);
          im.style.left=-1.5*x+'px';im.style.top=-1.5*y+'px';
          el.append(im);document.body.append(el);
          ready.push(im.decode());
        }
      }
      await Promise.all(ready);
    });
    await page.screenshot({path:'build/sammenligning.png'});
  }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
