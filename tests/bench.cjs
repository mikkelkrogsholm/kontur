'use strict';
// Run from the project root. Compare browsers' actual SVG rendering to
// the complete source, composited over white at exactly the input size.
const fs=require('node:fs');
const {chromium}=require('playwright-core');
const input=process.env.INPUT||'eksempel/havn/havn.png';
const folder=process.env.OUT||'build/bench';
fs.mkdirSync(folder,{recursive:true});
const b64=p=>fs.readFileSync(p).toString('base64');

const load=require('./metrics.cjs');
async function run(page,tests) {
  for(const name of tests)try{
    let svg,stats={};
    const out=folder+'/'+name+'.svg';
    if(process.env.KONTUR_REMEASURE==='1'){
      svg=fs.readFileSync(out,'utf8');
    }else if(name.startsWith('it-')){
      const options=name==='it-default'?{}:{numberofcolors:+name.split('-')[1],pathomit:3,ltres:.4,qtres:.4,colorquantcycles:6,roundcoords:2};
      svg=await page.evaluate(opts=>ImageTracer.imagedataToSVG(data,opts),options);
      fs.writeFileSync(out,svg);
    }else if(/^(old|k)-/.test(name)){
      const [,limit,smooth=40,noise=10,corners=1]=name.split('-');
      const options={limit:+limit,mode:0,threshold:145,noise:+noise,tolerance:0.20+0.000325*smooth**2,corners:+corners>0,remove:false};
      const response=await page.evaluate(options=>{
        const {width:w,height:h,data:pixels}=window.data;
        const start=performance.now();
        const result=trace({w,h,pixels:pixels.buffer,options});
        const svg=toSVG(result,w,h);
        return {svg,stats:{ms:Math.round(performance.now()-start),colors:result.groups.length,nodes:result.nodes,loops:result.loops,shapes:result.shapes}};
      },options);
      svg=response.svg;stats=response.stats;
      fs.writeFileSync(out,svg);
    }else if(['havn','havn-kompakt','kontur-01'].includes(name)){
      svg=fs.readFileSync('eksempel/havn/'+name+'.svg','utf8');
    }else svg=fs.readFileSync(out,'utf8');
    const metrics=await page.evaluate(svg=>analyze(svg),svg);
    const row={...metrics,bytes:Buffer.byteLength(svg),...stats};
    console.log(name,JSON.stringify(row));
    if(!process.env.INPUT && name==='k-192-0-1' &&
       (row.mae>6.6 || row.ssim8<.955 || row.bytes>6800000)){
      throw Error('Harbour regression in colour accuracy, detail or SVG size');
    }
    fs.writeFileSync(folder+'/'+name+'.json',JSON.stringify(row)+'\n');
  }catch(e){console.error(name,e.message.split('\n')[0]);process.exitCode=1}
}
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||undefined});
  try {
    const names=process.argv.slice(2);
    if(!names.length)throw Error('Use ./build.sh to measure the full image set. This script requires an explicit comparison.');
    for(const mode of ['old','new']){
      const tests=names.filter(name=>name.startsWith('old-')===(mode==='old'));
      if(!tests.length)continue;
      const page=await browser.newPage();
      await page.context().setOffline(true);
      const base=mode==='old'?'build/bench/start/':'';
      await load(page,input);
      await page.addScriptTag({path:base+'web/worker.js'});
      await page.addScriptTag({path:base+'web/svg.js'});
      if(process.env.KONTUR_REMEASURE!=='1' && tests.some(n=>n.startsWith('it-')))await page.addScriptTag({path:require.resolve('imagetracerjs')});
      if(tests.some(n=>/^(old|k)-/.test(n)))
        await page.evaluate(b=>self.wasm=b,b64(base?base+'kontur.wasm':'build/kontur.wasm'));
      await run(page,tests);
      await page.close();
    }
  }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
