'use strict';
// A Wasm allocation can detach an earlier JS view over the candidate boxes.
// Grow the actual heap while sorting and compare with the packaged result.
const fs=require('node:fs');
const assert=require('node:assert/strict');
const {chromium}=require('playwright-core');
const load=require('./metrics.cjs');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||undefined});
  try {
    const page=await browser.newPage();
    await page.context().setOffline(true);
    const {id,input}=require('./billeder.json').find(item=>item.id==='kaffe');
    await load(page,input);
    for(const name of ['worker','svg'])await page.addScriptTag({path:'web/'+name+'.js'});
    const {svg,growths}=await page.evaluate(wasm=>{
      self.wasm=wasm;
      const run=simplify;
      let growths=0;
      simplify=function(e,...args) {
        const wrapped={...e,kt_select_drops(...params) {
          const picked=e.kt_select_drops(...params);
          e.memory.grow(1);
          growths++;
          return picked;
        }};
        return run(wrapped,...args);
      };
      const {width:w,height:h,data:pixels}=window.data;
      const options={limit:192,mode:0,threshold:128,noise:1,tolerance:.2,corners:true,
        remove:false,shades:true,simplify:true,transparency:true};
      const result=trace({id:1,w,h,pixels:pixels.buffer,options});
      return {svg:toSVG(result,w,h),growths};
    },fs.readFileSync('build/kontur.wasm').toString('base64'));
    assert.ok(growths>0,'Expected to exercise the selection pass');
    const standard=fs.readFileSync('build/maalinger/standard/'+id+'.svg','utf8');
    assert.ok(svg===standard,'Wasm memory growth changed the exported artwork');
    console.log('Identical SVG after forced Wasm memory growth',growths);
  }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
