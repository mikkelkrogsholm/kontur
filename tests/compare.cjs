'use strict';
// Reuse the two settings per tracer from the original harbour report
// across every fixture. The app itself has no third-party dependency.
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const {createHash}=require('node:crypto');
const cases=require('./billeder.json');
const root=path.resolve(__dirname,'..');
process.chdir(root);
const folder='build/maalinger/sammenligning';
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const hash=p=>createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const app=read('build/maalinger/standard/resultat.json');
assert.equal(app.appHash,hash('Kontur.html'),'Run ./build.sh first');
const tools=['vt','vt-max','it-default','it-192'];
const reuse=process.argv.includes('--reuse');
const previous=reuse && read(path.join(folder,'resultat.json'));
const rows={};
for(const {input,id,name:fixtureName,sha256} of cases) {
  const out=path.join(folder,id);
  fs.mkdirSync(out,{recursive:true});
  assert.equal(sha256,hash(input));
  assert.equal(sha256,app.images[id].sha256);
  const env={...process.env,INPUT:input,OUT:out,
    PYTHONPATH:path.resolve('build/bench/py'),NODE_PATH:path.resolve('build/bench/node_modules')};
  const run=(cmd,args)=>execFileSync(cmd,args,{env,stdio:'inherit'});
  try {
    if(reuse){
      // A fresh Chromium render still measures the saved comparison
      // files. Only skip the third-party conversions of unchanged PNGs.
      const prior=previous.images[id];
      assert.equal(prior.kontur.sha256,sha256);
      for(const name of tools) {
        const file=path.join(out,name+'.svg');
        assert.equal(fs.statSync(file).size,prior[name].bytes);
        if(prior[name].svgHash)assert.equal(hash(file),prior[name].svgHash);
      }
      env.KONTUR_REMEASURE='1';
    }else{
      env.KONTUR_REMEASURE='0';
      run('python3',['tests/reference.py',input,out,'vt','vt-max']);
    }
    run(process.execPath,['tests/bench.cjs',...tools]);
    const current=app.images[id];
    const svg=path.join('build/maalinger/standard',id+'.svg');
    assert.equal(fs.statSync(svg).size,current.bytes);
    const row=rows[id]={kontur:{...current,svgHash:hash(svg)}};
    for(const name of tools) {
      const result=row[name]=read(path.join(out,name+'.json'));
      result.svgHash=hash(path.join(out,name+'.svg'));
      assert.equal(result.width,row.kontur.width);
      assert.equal(result.height,row.kontur.height);
      assert.equal(fs.statSync(path.join(out,name+'.svg')).size,result.bytes);
    }
  } catch(err) {
    console.error(fixtureName,err.message);
    process.exitCode=1;
  }
}
assert.equal(app.appHash,hash('Kontur.html'),'App changed during comparison');
if(!process.exitCode)fs.writeFileSync(path.join(folder,'resultat.json'),JSON.stringify({
  appHash:app.appHash,chromium:app.chromium,images:rows
},null,2)+'\n');
