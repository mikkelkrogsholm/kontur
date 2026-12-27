'use strict';
// Draw the documentation in Chromium from Kontur's actual exports.
// The editable outline is the mask path stored in the ribbon SVG.
const fs=require('node:fs');
const {chromium}=require('playwright-core');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
process.chdir(path.join(__dirname,'..'));
const url=file=>pathToFileURL(file).href;
const ribbon='eksempel/0.7/udgivelse/baand.svg';
const pathData=fs.readFileSync(ribbon,'utf8').match(/<mask id="outline"[^>]+><path fill="#fff" d="([^"]+)"/)[1];
const icon=fs.readFileSync('web/index.html','utf8').match(/<svg viewBox="0 0 36 36"[\s\S]+?<\/svg>/)[0];
(async()=>{
  fs.mkdirSync('docs',{recursive:true});
  const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||undefined});
  try{
    const page=await browser.newPage({viewport:{width:1440,height:556},deviceScaleFactor:1.5});
    await page.context().setOffline(true);
    await page.goto(url('README.md'));
    await page.setContent(`<!doctype html><meta charset="utf-8">
    <style>
    *{box-sizing:border-box}body{margin:0;color:#fbfbff;font-family:Inter,sans-serif}
    main{isolation:isolate;position:relative;width:1440px;height:556px;overflow:hidden;border-radius:32px;
      background:radial-gradient(ellipse at 87% 122%,#4b164d 0%,transparent 42%),radial-gradient(ellipse at 56% -65%,#243783 0%,transparent 65%),#0c0d23}
    main:before{content:'';position:absolute;inset:0;background:radial-gradient(#b3aeff55 .95px,transparent 1.4px) 0 0/24px 24px;mask-image:linear-gradient(90deg,transparent 27%,black 83%)}
    header{display:flex;align-items:center;height:146px;gap:28px}
    article{position:absolute;inset:119px auto auto 95px}
    header svg{width:107px;height:107px;color:#664dff;filter:drop-shadow(0 6px 26px #503cdf22)}
    h1{margin:0;font:720 132px/1 'Inter Variable',Inter;letter-spacing:-9px}
    p{margin:22px 0 52px;font:470 46px/1.1 'Inter Variable',Inter;letter-spacing:-2px;color:#cbcde9}
    footer{display:flex;align-items:center;gap:20px;font:bold 20px/1 'DejaVu Sans Mono',monospace;letter-spacing:1px;color:#a6a4cd}
    footer i{width:4px;height:4px;border-radius:50%;background:#696685}footer em{font-style:normal;color:#61edff}
    aside{position:absolute;left:766px;top:7px;width:540px;height:540px}aside img,aside svg{position:absolute;width:100%;height:100%;overflow:visible}
    aside img{mask-image:linear-gradient(transparent,black 5%,black 95%,transparent),linear-gradient(90deg,transparent,black 5%,black 95%,transparent);mask-composite:intersect}
    </style>
    <main>
    <article><header>${icon}<h1>Kontur</h1></header>
    <p>From pixels to curves.</p><footer>PNG<i></i>JPG<i></i>WebP
    <svg width="64" height="22" viewBox="0 0 64 22"><path d="M1 11H61M51 2L61 11 51 20" fill="none" stroke="#8280aa" stroke-linejoin="round" stroke-width="2.5"/></svg><em>SVG</em></footer></article>
    <aside><img src="${url(ribbon)}"><svg viewBox="0 0 12540 12540">
    <path id="edge" d="${pathData}" fill="none" stroke="white" opacity=".69" stroke-width="28"/>
    <g id="controls"></g></svg></aside>
    </main>`);
    await page.evaluate(async()=>{
      await document.fonts.ready;await document.querySelector('img').decode();
      const p=document.getElementById('edge'),g=document.getElementById('controls');
      const points=[];
      for(let d=0;d<p.getTotalLength();d+=40)points.push([d,p.getPointAtLength(d)]);
      const handles=[[5300,1450,1900],[11820,8000,1800],[1700,10400,1550]];
      for(const [x,y,len] of handles){
        const dist=b=>(x-b.x)**2+(y-b.y)**2;
        const [d,b]=points.reduce((best,a)=>dist(a[1])<dist(best[1])?a:best);
        const c=p.getPointAtLength(Math.max(0,d-320)),e=p.getPointAtLength(d+320);
        const angle=Math.atan2(e.y-c.y,e.x-c.x)*180/Math.PI;
        g.innerHTML+='<g transform="translate('+b.x+' '+b.y+') rotate('+angle+')"><path d="M-'+len+' 0H'+len+'" stroke="#f8faff" stroke-width="37"/>'+[-len,len].map(v=>'<circle cx="'+v+'" r="102" fill="#141736" stroke="white" stroke-width="46"/>').join('')+'<rect x="-148" y="-148" width="296" height="296" rx="20" fill="#f3f5ff" stroke="#594dff" stroke-width="46"/></g>';
      }
    });
    await page.screenshot({path:'docs/kontur.png',omitBackground:true});

    const comparison = await browser.newPage({viewport: {width: 1140, height: 760}});
    await comparison.context().setOffline(true);
    await comparison.goto(url('README.md'));
    await comparison.setContent(`<!doctype html><meta charset="utf-8">
      <style>
        *{box-sizing:border-box}
        body{margin:0;color:#e9e9f4;font:600 24px/1.2 system-ui,sans-serif}
        main{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px;padding:20px;
          background:#101127}
        figure{margin:0;overflow:hidden;border:1px solid #44445f;border-radius:12px;background:#1a1b34}
        figcaption{padding:12px 16px}
        img{display:block;width:100%;height:auto}
      </style>
      <main>
        <figure>
          <figcaption>Original JPG</figcaption>
          <img src="${url('docs/examples/sommer.jpg')}" width="1061" height="1280" alt="Original painting">
        </figure>
        <figure>
          <figcaption>Kontur SVG</figcaption>
          <img src="${url('docs/examples/sommer.svg')}" width="1061" height="1280" alt="Rendered SVG trace">
        </figure>
      </main>`);
    await comparison.evaluate(() => Promise.all(Array.from(document.images, image => image.decode())));
    await comparison.locator('main').screenshot({path: 'docs/sommer-comparison.jpg', quality: 88});
  }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
