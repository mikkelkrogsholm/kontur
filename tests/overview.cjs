'use strict';
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const url=file=>pathToFileURL(file).href;

// This is a thumbnail sheet for human review, never the source of a score.
module.exports=async function overview(browser,dir,cases,run) {
  const page=await browser.newPage({viewport:{width:1464,height:666}});
  try{
    await page.context().setOffline(true);
    await page.goto(url('README.md'));
    await page.setContent(`<!doctype html><html lang="en"><meta charset="utf-8">
    <style>
    *{box-sizing:border-box}body{margin:0;padding:24px;background:#f2f3f7;color:#191a23;font:15px/1.3 Inter,system-ui,sans-serif}
    main{display:grid;grid-template-columns:106px repeat(5,250px);gap:12px;align-items:center}
    strong{font-size:18px;letter-spacing:-.3px}header{font-weight:650;font-size:17px}
    span{font-size:13px;color:#535869;font-variant-numeric:tabular-nums}
    img{background:white;border-radius:9px;display:block;width:250px;height:250px;object-fit:contain}
    .alpha{background:linear-gradient(to right,#fff 50%,#000 50%)}
    .brand{color:#5541d8;font-size:21px;letter-spacing:-.75px}
    </style><main></main>`);
    const cells=cases.map(({id,name,input})=>({
      name,src:url(input),svg:url(path.join(dir,id+'.svg')),metrics:run.images[id]
    }));
    await page.evaluate(async cells=>{
      const grid=document.querySelector('main');
      function add(tag,content){
        const el=document.createElement(tag);el.textContent=content;grid.append(el);return el;
      }
      add('strong','Kontur').className='brand';
      for(const {name} of cells)add('header',name);
      const ready=[];
      for(const key of ['src','svg']){
        add('strong',key==='src'?'Original':'SVG');
        for(const cell of cells){
          const img=add('img','');
          if(cell.metrics.alpha>0)img.className='alpha';
          img.src=cell[key];ready.push(img.decode());
        }
      }
      add('span','Nodes');
      for(const {metrics} of cells)add('span',metrics.nodes.toLocaleString('en-US'));
      add('span','SVG file');
      for(const {metrics} of cells)add('span',(metrics.bytes/1000).toLocaleString('en-US',{maximumFractionDigits:1})+' kB');
      await Promise.all(ready);
    },cells);
    await page.screenshot({path:path.join(dir,'oversigt.png'),fullPage:true});
  }finally{await page.close()}
};
