// node bundle.cjs --module && node tests/size-fit.cjs chromium [Kontur.html]
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {pathToFileURL}=require('node:url');
const engine=process.argv[2]||'chromium';

// A full-coverage textured drawing with many small contrasting marks.
// Use the actual browser's Compact size so no recorded fixture sizes are needed.
async function denseTest(page){
  const dense=await page.evaluate(async()=>{
    const canvas=document.createElement('canvas');
    canvas.width=320;canvas.height=240;
    const ctx=canvas.getContext('2d');
    const data=ctx.createImageData(320,240);
    for(let i=0;i<320*240;i++){
      const x=i%320,y=Math.floor(i/320);
      const shift=((x+y)%2)*5;
      const dot=x%8<4&&y%8<4;
      const band=Math.floor(x/40);
      const rgb=dot?[20+band*26,40,200-band*21]:[225-band*24,215,45+band*24];
      data.data.set([...rgb.map(v=>v+shift),255],4*i);
    }
    ctx.putImageData(data,0,0);
    const png=canvas.toDataURL().split(',')[1];
    const blob=new Blob([Uint8Array.from(atob(png),c=>c.charCodeAt(0))],{type:'image/png'});
    const compact=await trace(blob,{profile:'compact'});
    const maxBytes=Math.floor(compact.stats.bytes/3);
    const fit=await trace(blob,{maxBytes});
    const {attempts,adjustment}=fit.budget;
    const direct=await trace(blob,{profile:'compact',...adjustment});
    const pinned=await trace(blob,{maxBytes,profile:'compact',noise:5});
    return {png,maxBytes,attempts,adjustment,svg:fit.svg,same:direct.svg===fit.svg,
      pinned:pinned.budget.attempts};
  });
  assert(dense.attempts.length<=5);
  assert(dense.adjustment,JSON.stringify(dense.attempts));
  assert(dense.same);
  assert(!dense.pinned.some(a=>a.adjustment));
  return dense;
}

async function moduleTest(browser,errors){
  const page=await browser.newPage();
  page.on('pageerror',err=>errors.push(err.message));
  await page.route(/^https?:/,route=>{errors.push(route.request().url());return route.abort()});
  await page.route('https://kontur.test/',route=>route.fulfill({contentType:'text/html',
    body:'<script type="module">import {trace} from "./kontur.mjs";window.trace=trace;</script>'}));
  await page.route('https://kontur.test/kontur.mjs',route=>route.fulfill({
    contentType:'text/javascript',path:'build/kontur.mjs'}));
  await page.goto('https://kontur.test/');
  if(engine!=='webkit')await page.context().setOffline(true);
  const proof=await page.evaluate(async sample=>{
    const puffin=new Blob([Uint8Array.from(atob(sample),c=>c.charCodeAt(0))],{type:'image/png'});
    const logo=await trace(puffin);
    const kept=await trace(puffin,{maxBytes:500000});
    if(logo.profile!=='logo'||kept.svg!==logo.svg||kept.budget.attempts.length!==1)
      throw Error('A small automatic logo was replaced by a different trace');
    const canvas=document.createElement('canvas');
    canvas.width=160;canvas.height=120;
    const ctx=canvas.getContext('2d');
    ctx.fillStyle='#fffbec';ctx.fillRect(0,0,160,120);
    for(let i=0;i<60;i++){
      ctx.fillStyle='hsl('+i*137+' 65% 47%)';
      ctx.beginPath();ctx.arc((i%10)*16+8,Math.floor(i/10)*20+10,5+i%3,0,Math.PI*2);ctx.fill();
    }
    const png=canvas.toDataURL().split(',')[1];
    const blob=new Blob([Uint8Array.from(atob(png),c=>c.charCodeAt(0))],{type:'image/png'});
    const mm=81.25;
    const ordinary=await trace(blob,{mm});
    const miss=await trace(blob,{mm,maxBytes:1});
    const checks=[];
    for(const attempt of miss.budget.attempts){
      const {profile,extraSimplify}=attempt;
      const direct=await trace(blob,{mm,profile,extraSimplify});
      checks.push({profile,extraSimplify,bytes:new TextEncoder().encode(direct.svg).length});
      if(profile===miss.profile&&extraSimplify===miss.budget.extraSimplify&&direct.svg!==miss.svg)
        throw Error('Miss did not return selected SVG');
    }
    const exact=await trace(blob,{mm,maxBytes:checks[0].bytes});
    const smaller=await trace(blob,{mm,maxBytes:checks[0].bytes-1});
    const capped=await trace(blob,{mm,maxBytes:1,profile:'compact'});
    const noExtra=await trace(blob,{mm,maxBytes:1,extraSimplify:false});
    const rejected=[];
    for(const maxBytes of [null,0,-1,.1,Infinity,NaN,'123',2**53]){
      try{await trace(blob,{maxBytes})}catch(err){rejected.push(err.name)}
    }
    const controller=new AbortController();
    let attempts=0,stopped=false,aborted=false;
    const RealWorker=window.Worker;
    window.Worker=class extends RealWorker{
      postMessage(...args){super.postMessage(...args);if(++attempts===2)controller.abort()}
      terminate(){stopped=true;super.terminate()}
    };
    try{await trace(blob,{signal:controller.signal,maxBytes:1})}catch(err){aborted=err.name==='AbortError'}
    return {png,checks,ordinary:ordinary.svg,unchanged:!('budget' in ordinary)&&exact.svg===ordinary.svg,
      reduced:smaller.svg,selected:smaller.profile,automatic:ordinary.profile,
      exact:exact.budget,smaller:smaller.budget,capped:capped.budget,noExtra:noExtra.budget,
      miss,aborted,stopped,attempts,rejected};
  },fs.readFileSync('eksempel/lunde.png','base64'));
  const {checks,miss,exact,smaller,unchanged,aborted,stopped,attempts,rejected}=proof;
  assert(unchanged&&aborted&&stopped&&attempts===2);
  assert.deepEqual(rejected,Array(8).fill('RangeError'));
  assert.deepEqual(miss.budget.attempts,checks);
  const order=['detail','balanced','compact','logo'].filter(key=>key!==proof.automatic);
  assert.deepEqual(checks.filter(c=>!c.extraSimplify).map(c=>c.profile),[proof.automatic,...order]);
  assert(checks.length<=5);
  assert.deepEqual(proof.capped.attempts.map(c=>c.profile),['compact','logo']);
  assert.deepEqual(proof.noExtra.attempts,checks.filter(c=>!c.extraSimplify));
  const min=checks.reduce((a,b)=>a.bytes<=b.bytes?a:b);
  assert.equal(miss.profile,min.profile);
  assert.equal(miss.stats.bytes,min.bytes);
  assert.equal(miss.budget.overBytes,min.bytes-1);
  assert.equal(miss.budget.met,false);
  assert.equal(exact.met,true);
  assert.equal(exact.overBytes,0);
  assert.deepEqual(exact.attempts,[checks[0]]);
  const first=checks.findIndex(c=>c.bytes<checks[0].bytes);
  assert(first>0);
  assert.deepEqual(smaller.attempts,checks.slice(0,first+1));
  assert(smaller.met);
  assert.equal(Buffer.byteLength(proof.reduced),checks[first].bytes);
  assert.equal(proof.selected,checks[first].profile);
  proof.dense=await denseTest(page);
  await page.close();
  return proof;
}

async function appTest(browser,errors,{png,checks,ordinary,miss,reduced,selected,dense}){
  const page=await browser.newPage({viewport:{width:320,height:780}});
  page.on('pageerror',err=>errors.push(err.message));
  page.on('request',req=>{if(/^https?:/.test(req.url()))errors.push(req.url())});
  if(engine!=='webkit')await page.context().setOffline(true);
  await page.goto(pathToFileURL(process.argv[3]||'Kontur.html').href);
  const ready=()=>page.waitForSelector('#save:enabled');
  const preview=()=>page.evaluate(async()=>{
    const vector=document.querySelector('#vector').firstElementChild;
    if(vector.tagName==='IMG')await vector.decode();
    return vector.tagName==='IMG'?vector.naturalWidth>0:
      vector.getAttribute('width')===document.querySelector('#mm').value+'mm';
  });
  const upload=async(name,data=png)=>{
    await page.setInputFiles('#file',{name,mimeType:'image/png',buffer:Buffer.from(data,'base64')});
    await page.waitForFunction(name=>document.querySelector('#filename').textContent===name,name);
    await ready();
  };
  const save=async()=>{
    const [download]=await Promise.all([page.waitForEvent('download'),page.click('#save')]);
    return fs.readFileSync(await download.path(),'utf8');
  };
  const fit=async bytes=>{
    await page.fill('#targetKB',String(bytes/1000));
    await page.click('#fitSize');
    await ready();
  };
  await ready();
  // Reuse a real result to exercise the scheduler independently of image
  // complexity. A manual baseline must not produce a sixth attempt record.
  const audit=await page.evaluate(async()=>{
    const choices=profileChoices('color',{});
    async function run(current,failure){
      let sent=0;
      const worker={postMessage({options}){
        sent++;
        if(options.auto)this.onmessage({data:{progress:true,profile:'detail'}});
        if(failure){
          this.onmessage({data:{error:'No trace',tooComplex:true}});
        }else this.onmessage({data:{...result,extraSimplifyAvailable:options.limit===192,
          denseTexture:options.limit===32}});
      }};
      try{
        const chosen=await fitToBytes(worker,source,{choices,profile:'auto',maxBytes:1,tryExtra:true,current});
        return {sent,attempts:chosen.budget.attempts.length,kept:chosen.result===result};
      }catch(error){return {sent,error:error.message}}
    }
    const manual={profile:'custom',result,svg,bytes:new Blob([svg]).size};
    return [await run(manual,false),await run(manual,true),await run(null,true)];
  });
  assert.deepEqual(audit,[{sent:5,attempts:5,kept:true},{sent:4,attempts:4,kept:true},
    {sent:4,error:'No trace'}]);
  const puffin=await save();
  assert.equal(await page.inputValue('#profile'),'logo');
  await fit(500000);
  assert.match(await page.textContent('#fitStatus'),/Already fits/);
  assert.equal(await save(),puffin);
  assert(await page.isHidden('#undoFit'));
  await fit(1);
  assert.match(await page.textContent('#fitStatus'),/over target.*Kept your SVG/);
  assert.equal(await save(),puffin);
  assert(await page.isHidden('#undoFit'));
  await page.fill('#smooth','17');
  await ready();
  await page.check('#remove');
  await ready();
  const manual=await save();
  await fit(1);
  assert(await page.isChecked('#remove'));
  if(await page.isVisible('#undoFit'))await page.click('#undoFit');
  assert.equal(await page.inputValue('#profile'),'custom');
  assert.equal(await page.inputValue('#smooth'),'17');
  assert(await page.isChecked('#remove'));
  assert.equal(await save(),manual);
  await upload('fixture.png');
  const auto=await page.inputValue('#profile');
  await page.fill('#mm','81.25');
  assert.equal(await save(),ordinary);
  await fit(checks[0].bytes-1);
  assert.equal(await save(),reduced);
  assert.equal(await page.inputValue('#profile'),selected);
  assert.equal(await page.getAttribute('#fitStatus','data-fit'),'yes');
  await page.click('#undoFit');
  assert.equal(await save(),ordinary);
  await page.locator('#swatches input').first().evaluate(input=>{
    input.value='#ed5536';input.dispatchEvent(new Event('input'));
  });
  const edited=await save();
  assert.notEqual(edited,ordinary);
  await fit(Buffer.byteLength(edited));
  assert.equal(await save(),edited);
  assert(await page.isHidden('#undoFit'));
  assert.match(await page.textContent('#fitStatus'),/Already fits/);
  await fit(1);
  assert.equal(await page.inputValue('#profile'),miss.profile);
  assert.equal(await save(),miss.svg);
  assert(await preview());
  assert.match(await page.textContent('#fitStatus'),/over target.*Smallest measured/);
  assert.equal(await page.getAttribute('#fitStatus','data-fit'),'no');
  assert.equal(await page.isChecked('#extraSimplify'),miss.budget.extraSimplify);
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await page.click('#undoFit');
  assert.equal(await save(),edited);
  assert.equal(await page.inputValue('#profile'),auto);
  assert.equal(await page.locator('#swatches input').first().inputValue(),'#ed5536');
  await fit(Buffer.byteLength(edited));
  assert.equal(await page.getAttribute('#fitStatus','data-fit'),'yes');
  assert.equal(await page.inputValue('#profile'),auto);
  assert.equal(await save(),edited);
  await page.fill('#mm','1234.125');
  const changed=await save();
  assert(await preview());
  assert.match(changed,/width="1234.125mm"/);
  assert.equal(await page.getAttribute('#fitStatus','data-fit'),'no');
  assert((await page.textContent('#fitStatus')).includes(Buffer.byteLength(changed).toLocaleString('en-US')));
  await page.click('#reset');await ready();
  assert.equal(await page.inputValue('#profile'),auto);
  assert.equal(await page.textContent('#fitStatus'),'');
  assert(await page.isHidden('#undoFit'));
  // Interrupt a run in the same event turn, even on a very fast machine.
  for(const action of ['cancelFit','unsupported','mm','targetKB','profile','file']){
    await page.evaluate(action=>{
      const el=id=>document.getElementById(id);
      el('targetKB').value='0.001';
      el('fitSize').click();
      if(!el('save').disabled||el('cancelFit').hidden)throw Error('Missing busy state');
      if(action==='cancelFit')el(action).click();
      else if(action==='unsupported'){
        loadFile(new File(['x'],'unsupported.txt',{type:'text/plain'}));
        if(!el('cancelFit').hidden)throw Error('Unsupported file left a pending fit');
      }else if(action!=='file'){
        el(action).value=action==='profile'?'compact':'55';
        el(action).dispatchEvent(new Event(action==='profile'?'change':'input'));
      }
    },action);
    if(action==='file')await upload('replacement.png');
    await ready();
    assert.equal(await page.textContent('#fitStatus'),'');
    assert(await page.isHidden('#cancelFit'));
    if(action==='profile')assert.equal(await page.inputValue('#profile'),'compact');
    if(action==='mm'){
      assert(await preview());
      assert.match(await save(),/width="55mm"/);
    }
    if(action==='unsupported')assert.match(await page.textContent('#notice span'),/PNG/);
  }
  await upload('dense.png',dense.png);
  const original=await save();
  await fit(dense.maxBytes);
  assert.equal(await save(),dense.svg);
  assert.equal(await page.inputValue('#profile'),'custom');
  for(const [key,value] of Object.entries(dense.adjustment))
    assert.equal(await page.inputValue('#'+key),String(value));
  assert.match(await page.textContent('#fitStatus'),/Adjusted Compact/);
  await page.click('#undoFit');
  assert.equal(await save(),original);
  await page.click('[data-mode=mono]');
  await ready();
  assert(await page.isHidden('#sizeFit'));
  await page.close();
}

(async()=>{
  const browser=await require('playwright-core')[engine].launch();
  try{
    const errors=[];
    const proof=await moduleTest(browser,errors);
    await appTest(browser,errors,proof);
    assert.deepEqual(errors,[]);
    console.log(engine,'size fit, shortfall, exact bytes, undo, cancellation and reset passed');
  }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
