'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {trace}=require('../../experiments/precision/bench.cjs');
const {inspect,limits}=require('../topology/topology.cjs');
const engine=process.argv[2]||'chromium';
const app=path.resolve(process.argv[3]||'Kontur.html');
const dir=path.resolve('build/details',engine);
fs.mkdirSync(dir,{recursive:true});
(async()=>{
  const browser=await require('playwright-core')[engine].launch();
  try {
    const page=await browser.newPage();
    for(const file of fs.readdirSync(path.join(__dirname,'art')).filter(f=>f.endsWith('.png')).sort()){
      const id=file.slice(0,-4),input=path.join(__dirname,'art',file);
      const r=await trace(browser,app,dir,{input,id});
      const output=fs.readFileSync(path.join(dir,id+'.svg'),'utf8');
      if(id.startsWith('specks')){
        const area=Number(id.slice(6));
        assert.equal(r.shapes,area<10?1:81,id);
        if(area<10)assert.ok(r.nodes<=10 && r.bytes<500,id);
      }else{
        const t=await page.evaluate(inspect,{input:'data:image/png;base64,'+fs.readFileSync(input).toString('base64'),output,junctions:[],limits});
        const c=t.topology.components;
        const reference=require('./expected.json')[id];
        assert.ok(c.input>1 && c.input===c.output,id+' lost components');
        assert.ok(c.missing+c.extra<=(reference?.unmatched??0),id+' '+JSON.stringify(c));
        if(reference)assert.equal(require('node:crypto').createHash('sha256').update(output).digest('hex'),reference.hash,id+' SVG differs from the accepted detail build');
      }
    }
  }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
