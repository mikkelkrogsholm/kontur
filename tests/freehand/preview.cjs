'use strict';
const {chromium}=require('playwright-core'),path=require('node:path');
const {pathToFileURL}=require('node:url');
const {fixed,probes}=require('./scenes.cjs');
const [tag,prev]=process.argv.slice(2);
(async()=>{
 const b=await chromium.launch();
 try{
  const p=await b.newPage({viewport:{width:990,height:600}});
  await p.goto(pathToFileURL(path.resolve('README.md')).href);
  const img=(n,id,ext)=>'<img src="build/v012/'+n+'/ink-chromium/'+id+'.'+ext+'">';
  const rows=Object.keys({...fixed,...probes}).map(id=>'<div><b>'+id+'</b>'+img('00',id,'png')+img('00',id,'svg')+img(prev,id,'svg')+img(tag,id,'svg')+'</div>');
  await p.setContent('<style>body{margin:0;font:13px system-ui}div{display:flex;align-items:center}b{width:100px}img{width:217px;margin:2px;background:linear-gradient(to right,#fff 50%,#eee 50%)}</style>'+rows.join(''));
  await p.evaluate(()=>Promise.all([...document.images].map(x=>x.decode())));
  await p.screenshot({path:'build/v012/'+tag+'/comparison.png',fullPage:true});
 }finally{await b.close()}
})();
