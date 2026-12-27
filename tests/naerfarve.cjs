'use strict';
// Rebuild the experimental Blood change in a disposable copy. The normal
// Kontur.html, sources, reference and standard measurements stay untouched.
const fs=require('node:fs');
const os=require('node:os');
const path=require('node:path');
const {execFileSync}=require('node:child_process');
const report=require('./report.cjs');
const root=path.resolve(__dirname,'..');
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'kontur-test-'));
const env={...process.env,NODE_PATH:path.join(root,'node_modules')};
const run=(file,args)=>execFileSync(file,args,{cwd:temp,env,stdio:'inherit'});
try {
  const sources=fs.readdirSync(root).filter(name=>name.endsWith('.blood'));
  for(const name of [...sources,'README.md','build.sh','bundle.cjs','web','tests','eksempel']){
    fs.cpSync(path.join(root,name),path.join(temp,name),{recursive:true});
  }
  run('patch',['--batch','--forward','-p0','-i','tests/naerfarve.patch']);
  run('blood',['check']);run('blood',['test']);run('blood',['lint']);
  run('sh',['build.sh','uden']);
  const src=path.join(temp,'build/maalinger/uden');
  const target=path.join(root,'build/maalinger/naerfarve');
  fs.mkdirSync(target,{recursive:true});
  const data=JSON.parse(fs.readFileSync(path.join(src,'resultat.json'),'utf8'));
  data.label='naerfarve';
  for(const name of fs.readdirSync(src).filter(n=>/\.(svg|png)$/.test(n))){
    fs.copyFileSync(path.join(src,name),path.join(target,name));
  }
  report(target,require('./billeder.json'),data,require('./reference-0.2.json'));
} finally {
  fs.rmSync(temp,{recursive:true,force:true});
}
