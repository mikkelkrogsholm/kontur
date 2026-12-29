const {chromium}=require('playwright-core');
const {pathToFileURL}=require('node:url');
const fs=require('node:fs');
const assert=require('node:assert/strict');

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_BIN || undefined,headless:true});
  try {
    const page=await browser.newPage({viewport:{width:1366,height:768},acceptDownloads:true});
    const errors=[];
    page.on('pageerror',err=>errors.push(err.message));
    page.on('request',req=>{if(/^https?:/.test(req.url())) errors.push('Network '+req.url())});
    await page.context().setOffline(true);
    page.setDefaultTimeout(30000);
    const app=pathToFileURL(process.argv[2]||'Kontur.html').href;
    await page.goto(app);
    const ready=()=>page.waitForFunction(()=>!document.querySelector('#save').disabled);
    // Keep repeated exports below Chromium's burst limit, even on a fast host.
    let nextSave=0;
    const save=async(filename)=>{
      await ready();
      const delay=nextSave-performance.now();
      if(delay>0)await new Promise(resolve=>setTimeout(resolve,delay));
      nextSave=performance.now()+140;
      const [download]=await Promise.all([page.waitForEvent('download'),page.click('#save')]);
      if(filename)assert.equal(download.suggestedFilename(),filename);
      const text=fs.readFileSync(await download.path(),'utf8');
      assert.doesNotMatch(text,/id="farve-/);
      assert.ok(!/knots|data:|<image|<script|circle|NaN|Infinity|<foreignObject/.test(text));
      assert.ok(!await page.evaluate(s=>new DOMParser().parseFromString(s,'image/svg+xml').querySelector('parsererror')!==null,text));
      return text;
    };
    await ready();
    assert.equal(await page.getAttribute('html','lang'),'en-US');
    assert.equal(await page.getByRole('button',{name:'Open image',exact:true}).count(),1);
    assert.equal(await page.getByRole('button',{name:'Save SVG',exact:true}).count(),1);
    assert.equal(await page.getByRole('button',{name:'Compare',exact:true}).count(),1);
    assert.deepEqual(await page.locator('#profile option').allTextContents(),['Logo','Compact','Illustration','Most detail','Manual']);
    assert.deepEqual(await page.locator('#demo option:not([disabled])').allTextContents(),['Puffin','Harbor']);
    assert.equal(await page.inputValue('#demo'),'puffin');
    assert.equal(await page.title(),'puffin.png · Kontur');
    assert.equal(await page.textContent('#dimensions'),'1,254 × 1,254 px');
    assert.ok(await page.isHidden('#extraSimplifyRow'));
    assert.equal(await page.inputValue('#profile'),'logo');
    assert.equal(await save('puffin.svg'),fs.readFileSync('build/lunde.svg','utf8'));
    await page.selectOption('#demo','harbor');
    await page.waitForFunction(()=>document.title.startsWith('harbor.png')&&!document.querySelector('#save').disabled);
    assert.equal(await page.inputValue('#profile'),'detail');
    assert.equal(await page.inputValue('#demo'),'harbor');
    const harbor=await save('harbor.svg');
    assert.match(harbor,/<g id="color-1"/);
    assert.match(harbor,/<linearGradient/);
    assert.match(harbor,/<radialGradient/);
    assert.equal(harbor.match(/<g /g).length,192);
    fs.writeFileSync('build/havn.svg',harbor);
    assert.ok(await page.isChecked('#simplify'));
    assert.ok(await page.isVisible('#extraSimplifyRow'));
    assert.ok(!await page.isChecked('#extraSimplify'));
    await page.check('#extraSimplify');
    const smaller=await save();
    assert.ok(smaller.length<harbor.length,'Extra simplification should reduce this export');
    await page.uncheck('#extraSimplify');
    await page.uncheck('#simplify');
    const original=await save();
    assert.ok(await page.isHidden('#extraSimplifyRow'));
    const historical=fs.readFileSync('eksempel/havn/havn.svg','utf8');
    assert.equal(original,historical.replace(/id="farve-/g,'id="color-'),'Disabling simplification should restore 0.2');
    assert.ok(harbor.length<original.length);
    await page.check('#simplify');
    assert.ok(await save()===harbor,'Toggling should be deterministic');
    const checkPreview=async()=>page.evaluate(async()=>{
      const img=document.getElementById('vector').querySelector('img');
      await img.decode();return [img.naturalWidth,img.naturalHeight];
    });
    assert.deepEqual(await checkPreview(),[1254,1254]);
    await page.click('[data-view="compare"]');
    await page.click('#nodes');
    await page.click('#plus');
    await page.waitForFunction(()=>document.querySelector('canvas#knots')?.width>100);
    await page.click('#nodes');
    await page.selectOption('#profile','compact');
    const compact=await save();
    assert.ok(await page.isHidden('#extraSimplifyRow'));
    assert.ok(!await page.isChecked('#extraSimplify'));
    assert.equal(compact.match(/<g /g).length,32);
    assert.ok(compact.length<harbor.length/2);
    fs.writeFileSync('build/havn-kompakt.svg',compact);
    await page.click('#shades');
    const flat=await save();
    assert.ok(await page.isHidden('#simplifyRow'));
    assert.ok(!flat.includes('Gradient'));
    assert.equal(flat.match(/fill="/g).length,32);
    await page.selectOption('#profile','detail');
    await page.selectOption('#demo','puffin');
    await ready();
    assert.equal(await page.inputValue('#profile'),'logo');
    assert.ok(await page.isHidden('#simplifyRow'));
    const sample=await save();
    assert.equal(sample,fs.readFileSync('build/lunde.svg','utf8'));
    fs.writeFileSync('build/eksport.svg',sample);
    await page.click('[data-view="compare"]');
    await page.click('#nodes');
    assert.ok(await page.locator('#knots circle').count()>30);
    assert.equal(await save(),sample);
    await page.locator('#divider').press('ArrowRight');
    assert.equal(await page.getAttribute('#divider','aria-valuenow'),'53');
    const box=await page.locator('#divider').boundingBox();
    await page.mouse.move(box.x+15,box.y+30);
    await page.mouse.down();await page.mouse.move(box.x-110,box.y+30,{steps:5});await page.mouse.up();
    assert.ok(Number(await page.getAttribute('#divider','aria-valuenow'))<50);
    await page.click('#plus');await page.click('#plus');
    await page.click('#fit');
    await page.click('#remove');
    const transparent=await save();
    assert.equal(transparent.match(/<g /g).length,3);
    assert.ok(!transparent.includes('id="color-1"'));
    fs.writeFileSync('build/lunde-fritlagt.svg',transparent);
    await page.fill('#mm','75');
    const printed=await save();
    assert.ok(printed.includes('width="75mm" height="75mm"'));
    await page.locator('#swatches input').first().evaluate(el=>{el.value='#556677';el.dispatchEvent(new Event('input',{bubbles:true}))});
    assert.ok((await save()).includes('#556677'));
    await page.click('[data-mode="mono"]');
    const bw=await save();
    assert.equal(bw.match(/<g /g).length,1);
    assert.ok(bw.includes('#000000'));
    await page.click('#invert');
    assert.notEqual(await save(),bw);
    await page.click('#reset');
    assert.equal(await save(),sample);
    await page.setInputFiles('#file','eksempel/lunde.png');
    await page.waitForFunction(()=>document.querySelector('#demo').value==='');
    assert.equal(await page.title(),'lunde.png · Kontur');
    assert.equal(await save('lunde.svg'),sample);

    // Vectorization fixtures are first rasterized by the browser. The
    // worker receives the same RGBA bitmap as for any uploaded file.
    for(const mime of ['image/png','image/jpeg','image/webp']){
      const data=await page.evaluate(type=>{
        const c=document.createElement('canvas');c.width=240;c.height=160;
        const x=c.getContext('2d');
        if(type!=='image/png'){x.fillStyle='#fff';x.fillRect(0,0,240,160)}
        x.fillStyle='#151520';x.beginPath();x.arc(80,80,54,0,Math.PI*2);x.arc(80,80,22,0,Math.PI*2,true);x.fill('evenodd');
        x.fillStyle='#db3918';x.fillRect(165,32,55,96);
        return c.toDataURL(type,.95).split(',')[1];
      },mime);
      const name='prøve.'+mime.split('/')[1];
      await page.setInputFiles('#file',{name,mimeType:mime,buffer:Buffer.from(data,'base64')});
      await page.waitForFunction(n=>document.title.startsWith(n),name);
      const file=await save('prøve.svg');
      assert.ok(file.includes('viewBox="0 0 240 160"'));
      assert.ok(file.includes('ZM'),'Hole expected in '+mime);
      const pix=await page.evaluate(async s=>{
        const im=new Image();im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s);
        await im.decode();
        const c=document.createElement('canvas');c.width=240;c.height=160;
        const ctx=c.getContext('2d');ctx.drawImage(im,0,0);
        const pixel=(x,y)=>Array.from(ctx.getImageData(x,y,1,1).data);
        return [pixel(80,80),pixel(80,40),pixel(200,40)];
      },file);
      assert.ok(mime==='image/png'?pix[0][3]===0:pix[0][0]>220);
      assert.ok(pix[1][0]<50 && pix[2][0]>180 && pix[2][1]<100);
    }
    // A swatch edit should recolor the paint while keeping its alpha ramp.
    const fade=await page.evaluate(()=>{
      const c=document.createElement('canvas');c.width=256;c.height=192;
      const ctx=c.getContext('2d'),g=ctx.createLinearGradient(0,0,256,0);
      g.addColorStop(0,'#2d6fe000');g.addColorStop(1,'#2d6fe0ff');
      ctx.fillStyle=g;ctx.fillRect(0,0,256,192);
      return c.toDataURL().split(',')[1];
    });
    await page.setInputFiles('#file',{name:'opacitet.png',mimeType:'image/png',buffer:Buffer.from(fade,'base64')});
    await page.waitForFunction(()=>document.title.startsWith('opacitet.png'));
    const soft=await save();
    assert.ok(await page.isVisible('#alphaRow'));
    assert.match(soft,/stop-opacity=/);
    for(const bg of ['black','white','grid']){
      await page.click('#backdrops button[data-backdrop="'+bg+'"]');
      assert.equal(await page.getAttribute('#art','data-backdrop'),bg);
      assert.equal(await save(),soft,'Preview background should stay out of the export');
    }
    const opacities=s=>s.match(/stop-opacity="[^"]+"/g);
    await page.locator('#swatches input').first().evaluate(el=>{
      el.value='#aa2233';el.dispatchEvent(new Event('input',{bubbles:true}));
    });
    const recolored=await save();
    assert.match(recolored,/stop-color="#aa2233"/);
    assert.deepEqual(opacities(recolored),opacities(soft));
    await page.uncheck('#transparency');
    assert.doesNotMatch(await save(),/stop-opacity=|<mask /);
    await page.click('#reset');
    assert.equal(await save(),soft);

    // Multiple colour controls should keep the rest of the gradient,
    // the silhouette and all alpha stops intact. Reverting is lossless.
    await page.setInputFiles('#file','tests/billeder/baand.png');
    await page.waitForFunction(()=>document.title.startsWith('baand.png'));
    const ribbon=await save();
    assert.ok(ribbon===fs.readFileSync('build/maalinger/standard/baand.svg','utf8'));
    assert.ok(ribbon.includes('<mask id="blend"'));
    const picked=page.locator('#swatches input[aria-label^="Gradient color"]');
    assert.ok(await picked.count()>=3);
    const old=await picked.first().inputValue();
    const tint=async value=>picked.first().evaluate((el,color)=>{
      el.value=color;el.dispatchEvent(new Event('input',{bubbles:true}));
    },value);
    await tint('#13d784');
    const edited=await save();
    assert.ok(edited!==ribbon && edited.includes('stop-color="#13d784"'));
    assert.deepEqual(opacities(edited),opacities(ribbon));
    assert.equal(edited.match(/<stop\b/g).length,ribbon.match(/<stop\b/g).length);
    assert.deepEqual(edited.match(/<path[^>]+>/g),ribbon.match(/<path[^>]+>/g));
    await tint(old);
    assert.ok(await save()===ribbon);
    await page.click('#nodes');
    await page.waitForFunction(()=>document.querySelector('canvas#knots')?.width>100);
    assert.ok(await save()===ribbon);
    await page.selectOption('#profile','compact');
    const compactRibbon=await save();
    assert.ok(compactRibbon.length<ribbon.length && compactRibbon.includes('<mask id="blend"'));
    fs.writeFileSync('build/baand-kompakt.svg',compactRibbon);
    await page.click('#reset');
    assert.ok(await save()===ribbon);

    const wide=await page.evaluate(()=>{
      const c=document.createElement('canvas');c.width=3000;c.height=500;
      const x=c.getContext('2d');x.fillRect(0,0,c.width,c.height);
      return c.toDataURL().split(',')[1];
    });
    await page.setInputFiles('#file',{name:'bred.png',mimeType:'image/png',buffer:Buffer.from(wide,'base64')});
    await page.waitForFunction(()=>document.title.startsWith('bred.png'));
    assert.ok(await page.isHidden('#alphaRow'));
    assert.ok(await page.isHidden('#backdrops'));
    assert.ok((await save()).includes('width="3000" height="500" viewBox="0 0 2048 341"'));
    assert.equal(await page.textContent('#dimensions'),'3,000 × 500 px');
    assert.equal(await page.textContent('#size'),'Original size · 3,000 × 500 px');
    assert.equal(await page.textContent('#stats span:first-child'),'2,048 × 341 px');
    assert.equal(await page.textContent('#stats span:nth-child(2)'),'1 shape');
    await page.fill('#mm','75');
    assert.ok((await save()).includes('width="75mm" height="12.5mm"'));
    assert.equal(await page.textContent('#size'),'Height 12.5 mm · Aspect ratio locked');
    await page.setInputFiles('#file',{name:'fejl.png',mimeType:'image/png',buffer:Buffer.from('not a PNG')});
    await page.getByText('Could not open the image. Choose a valid PNG, JPG, or WebP image.',{exact:true}).waitFor();
    const empty=await page.evaluate(()=>document.createElement('canvas').toDataURL().split(',')[1]);
    await page.setInputFiles('#file',{name:'empty.png',mimeType:'image/png',buffer:Buffer.from(empty,'base64')});
    await page.waitForFunction(()=>document.querySelector('#stats').textContent==='No SVG');
    assert.equal(await page.textContent('#notice span'),'The image has no opaque pixels.');
    assert.ok(await page.isDisabled('#save'));
    await page.selectOption('#demo','puffin');
    await page.waitForFunction(()=>document.title.startsWith('puffin.png'));
    assert.equal(await save(),sample);
    for(const width of [1440,1024,768,390,320]){
      await page.setViewportSize({width,height:810});
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'overflow '+width);
    }
    await page.setInputFiles('#file','eksempel/havn/havn.png');
    await page.waitForFunction(()=>document.title.startsWith('havn.png'));
    const again=await save('havn.svg');
    assert.ok(again===harbor,'User file and sample must use identical conversion');
    for(const [hash,filename] of [['harbor','harbor'],['havn','harbor'],['puffin','puffin'],['lunde','puffin']]){
      await page.goto(app+'#'+hash);
      await page.reload();
      await ready();
      assert.equal(await page.title(),filename+'.png · Kontur');
    }
    assert.ok(await page.getByRole('button',{name:'Open image',exact:true}).isVisible());
    assert.equal(await page.locator('#open span').evaluate(el=>getComputedStyle(el).fontSize),'0px');

    // Force one worker error to check that automatic fallback uses the flag, independent of the wording.
    await page.evaluate(()=>{
      const post=worker.postMessage;
      worker.postMessage=function({id}){
        this.postMessage=post;
        queueMicrotask(()=>{
          this.onmessage({data:{id,progress:'Detecting colors…',profile:'detail'}});
          this.onmessage({data:{id,error:'Synthetic failure',tooComplex:true}});
        });
      };
    });
    await page.setInputFiles('#file','eksempel/lunde.png');
    await ready();
    assert.equal(await page.inputValue('#profile'),'balanced');
    assert.equal(await page.textContent('#notice span'),'This image has many small details. Trying a simpler profile.');
    assert.deepEqual(errors,[]);
    console.log('Offline app OK. Export, comparison, zoom, colors, width, alpha, holes, PNG, JPEG, WebP, error recovery, responsive layout.');
  }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
