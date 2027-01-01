'use strict';
// Run with the generated module in docs/kontur.mjs. No external requests.
const fs=require('node:fs');
const {resolve}=require('node:path');
const assert=require('node:assert/strict');

async function run(name) {
  const browser=await require('playwright-core')[name].launch();
  try {
    const page=await browser.newPage({viewport:{width:320,height:820}});
    const errors=[];
    page.on('pageerror',error=>errors.push(error.message));
    await page.route('https://kontur.test/**',route=>{
      const file=route.request().url().slice('https://kontur.test/'.length);
      const contentType={'embed.html':'text/html','kontur.mjs':'text/javascript','examples/botanical.png':'image/png'}[file];
      if (!contentType) { errors.push(route.request().url());return route.abort() }
      return route.fulfill({path:resolve(__dirname,'../docs',file),contentType});
    });
    await page.goto('https://kontur.test/embed.html');
    const save=page.getByRole('link',{name:/Download SVG/});
    const input=page.getByRole('spinbutton',{name:'Target (bytes)'});
    const fit=page.locator('#fitResult');
    async function layout(width) {
      await page.setViewportSize({width,height:820});
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'overflow at '+width);
      for(const field of [input,page.locator('#apply'),page.locator('#reset')]){
        const box=await field.boundingBox();
        assert.ok(box.x>=0&&box.x+box.width<=width+.1&&box.height>=44);
      }
    }
    async function download(filename) {
      await save.waitFor();
      const [file]=await Promise.all([page.waitForEvent('download'),save.click()]);
      assert.equal(file.suggestedFilename(),filename);
      const bytes=fs.readFileSync(await file.path());
      assert.match(bytes.toString(),/<svg\b/);
      assert.ok((await page.locator('#status').textContent()).endsWith('· '+bytes.length+' UTF-8 bytes'));
      return bytes;
    }
    const original=await download('botanical.svg');
    await layout(320);
    await input.fill(String(original.length));
    await input.press('Enter');
    const met=await download('botanical.svg');
    assert.equal(Buffer.compare(original,met),0);
    assert.equal(await fit.textContent(),'Target met · '+met.length+' of '+met.length+' bytes');
    for (const invalid of ['0','1.5','9007199254740992']) {
      await input.fill(invalid);
      assert.equal(await input.evaluate(field=>field.validity.valid),false);
    }
    await input.fill('1');
    await page.getByRole('button',{name:'Apply'}).click();
    const small=await download('botanical.svg');
    assert.ok(small.length<=original.length);
    assert.match(await fit.textContent(),new RegExp('^'+(small.length-1)+' bytes over target'));
    for (const width of [320,360,540,768,1080]) await layout(width);
    await input.fill(String(small.length));
    await input.press('Enter');
    const fitted=await download('botanical.svg');
    assert.ok(fitted.length<=small.length);
    assert.equal(await fit.textContent(),'Target met · '+fitted.length+' of '+small.length+' bytes');
    await page.getByRole('button',{name:'Reset byte target'}).click();
    assert.equal(await input.inputValue(),'');
    assert.equal(Buffer.compare(await download('botanical.svg'),original),0);
    assert.equal(await fit.textContent(),'');
    await page.locator('#profile').selectOption('logo');
    await save.waitFor();
    assert.equal(await page.locator('#used').textContent(),'Logo');
    await page.locator('#file').setInputFiles(resolve(__dirname,'../docs/examples/dots.png'));
    await download('dots.svg');
    await page.locator('#sample').click();
    await download('botanical.svg');
    assert.deepEqual(errors,[]);
    console.log(name,'embed passed, UTF-8 bytes',original.length,'→',small.length,'→',original.length);
  } finally { await browser.close() }
}

run(process.argv[2]||'chromium').catch(error=>{console.error(error);process.exitCode=1});
