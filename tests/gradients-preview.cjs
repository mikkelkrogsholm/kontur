'use strict';
// A direct visual check of the actual files. Crops are taken at equal
// coordinates to inspect folds and posterization. No screenshot is scored.
const fs=require('node:fs');
const {chromium}=require('playwright-core');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
process.chdir(path.join(__dirname,'..'));
const dir=process.argv[2]||'eksempel/0.5';
const file=n=>pathToFileURL(n).href;
const source=[{name:'Original PNG',src:file('tests/billeder/baand.png'),legend:'1,254 × 1,254 px'}];
for(const [folder,version] of [['eksempel/0.4','Kontur 0.4'],[dir,'Kontur 0.5']]){
  const m=JSON.parse(fs.readFileSync(folder+'/resultat.json')).images.baand;
  const format=n=>n.toLocaleString('en-US',{maximumFractionDigits:1});
  source.push({name:version,src:file(folder+'/baand.svg'),legend:format(m.nodes)+' nodes · '+format(m.bytes/1000)+' kB'});
}
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||undefined});
  try {
    const page=await browser.newPage({viewport:{width:1296,height:820}});
    await page.context().setOffline(true);
    await page.goto(file('README.md'));
    await page.setContent(`<!doctype html><html lang="en"><meta charset="utf-8"><style>
    body{margin:0;padding:24px 30px;background:#f4f4f9;color:#161729;font:16px/1.35 Inter,system-ui,sans-serif}
    main,section{display:grid;grid-template-columns:repeat(3,400px);gap:18px}
    header{display:flex;justify-content:space-between;align-items:baseline;margin-bottom:12px}
    h2{margin:0;letter-spacing:-.6px;font-size:21px}
    article:last-child h2{color:#523de0}
    span{font-variant-numeric:tabular-nums;color:#4b4d60;font-size:14px}
    div{width:400px;border-radius:8px;overflow:hidden}
    img{display:block;width:400px;height:400px;background:#fff}
    section div{height:238px}
    section img{width:1254px;height:1254px;margin:-383px 0 0 -467px;background:#000}
    p{margin:22px 0 12px;color:#434559}
    </style><main></main><p>The same crop on black. Follow the color across the fold and along the edge of the blue ribbon.</p><section></section>`);
    await page.evaluate(async rows=>{
      for(const row of rows){
        const art=document.createElement('article');
        art.innerHTML='<header><h2></h2><span></span></header>';
        art.querySelector('h2').textContent=row.name;
        art.querySelector('span').textContent=row.legend;
        document.querySelector('main').append(art);
        for(const target of [art,document.querySelector('section')]){
          const div=document.createElement('div'),image=new Image();
          image.src=row.src;div.append(image);target.append(div);
          await image.decode();
        }
      }
    },source);
    await page.screenshot({path:dir+'/gradienter.png',fullPage:true});
  }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
