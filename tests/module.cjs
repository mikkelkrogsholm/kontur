const assert=require('node:assert/strict');
const fs=require('node:fs');
const {fixtures}=require('../experiments/precision/fixtures.cjs');

(async()=>{
  const browser=await require('playwright-core')[process.argv[2]||'chromium'].launch();
  try{
    const page=await browser.newPage();
    const errors=[];
    await page.route(/^https?:/,route=>{errors.push(route.request().url());return route.abort()});
    // Simulate a host page with a static import. No server or network is needed.
    await page.route('https://kontur.test/',route=>route.fulfill({contentType:'text/html',body:`<!doctype html><script type=module>import {trace} from './kontur.mjs';window.trace=trace;</script>`}));
    await page.route('https://kontur.test/kontur.mjs',route=>route.fulfill({contentType:'text/javascript',path:'build/kontur.mjs'}));
    page.on('pageerror',error=>errors.push(error.message));
    await page.goto('https://kontur.test/');
    // WebKit's offline emulation also disables local Blob reads.
    if(browser.browserType().name()!=='webkit')await page.context().setOffline(true);
    const [gradient]=fixtures('build/module');
    const result=await page.evaluate(async png=>{
      const urls=new Set(),workers=new Set();
      const {createObjectURL:create,revokeObjectURL:revoke}=URL;
      URL.createObjectURL=blob=>{const key=create.call(URL,blob);urls.add(key);return key};
      URL.revokeObjectURL=key=>{urls.delete(key);revoke.call(URL,key)};
      let cancel;
      window.Worker=class extends Worker{
        constructor(...args){super(...args);workers.add(this)}
        postMessage(...args){super.postMessage(...args);cancel?.abort()}
        terminate(){workers.delete(this);super.terminate()}
      };
      const failures=[];
      async function expectError(input,options){
        try{await trace(input,options);failures.push('unexpected success')}
        catch(err){failures.push(err.name)}
      }
      const canvas=document.createElement('canvas');
      canvas.width=2051;canvas.height=64;
      const ctx=canvas.getContext('2d');
      ctx.fillStyle='white';ctx.fillRect(0,0,2051,64);
      ctx.fillStyle='navy';ctx.fillRect(20,10,700,34);
      const encode=type=>new Promise(resolve=>canvas.toBlob(resolve,type));
      const jpeg=await encode('image/jpeg'),webp=await encode('image/webp');
      const gradient=new Blob([Uint8Array.from(atob(png),c=>c.charCodeAt(0))],{type:'image/png'});
      const [a,b,c]=await Promise.all([trace(gradient),trace(jpeg,{profile:'compact',mode:'mono',mm:80}),
        trace(webp,{profile:'balanced',smooth:15})]);
      const svg='<svg xmlns="http://www.w3.org/2000/svg"/>';
      for(const type of ['image/png','image/svg+xml',''])await expectError(new Blob([svg],{type}));
      await expectError(gradient,{limit:500});
      await expectError(gradient,{profile:'constructor'});
      await expectError(gradient.slice(0,12));
      const controller=new AbortController();
      controller.abort();
      await expectError(jpeg,{signal:controller.signal});
      cancel=new AbortController();
      await expectError(jpeg,{signal:cancel.signal});
      cancel=null;
      const fallback=await trace(gradient,{simplify:false});
      const retry=await trace(gradient.slice());
      const stable=retry.svg===a.svg;
      const valid=[a,b,c].every(x=>x.stats.bytes===new Blob([x.svg]).size &&
        x.stats.shapes>0 && x.stats.nodes>0 && x.svg.startsWith('<svg'));
      return {valid,stable,failures,urls:urls.size,workers:workers.size,
        bits:a.stats.precisionBits,fallback:fallback.stats.precisionBits,profiles:[b.profile,c.profile],
        dimensions:[b.width,b.height,b.stats.traceWidth,b.stats.traceHeight],mm:b.svg.includes('width="80mm"')};
    },fs.readFileSync(gradient.input,'base64'));
    assert.deepEqual(errors,[]);
    assert.deepEqual(result,{valid:true,stable:true,urls:0,workers:0,bits:16,fallback:null,profiles:['compact','balanced'],
      dimensions:[2051,64,2048,64],mm:true,failures:['TypeError','TypeError','TypeError',
        'RangeError','RangeError','EncodingError','AbortError','AbortError']});
    console.log('Offline module tracing, validation, cancellation and cleanup passed.');
  }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
