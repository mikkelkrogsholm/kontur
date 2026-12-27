'use strict';
// Check every image against the same immutable originals on both
// backdrops. A small epsilon only compensates floating point subtraction.
function changes(current,base){
  const issues=[];
  const max=(k,by)=>{if(current[k]-base[k]>by+1e-10)issues.push(k)};
  const min=(k,by)=>{if(base[k]-current[k]>by+1e-10)issues.push(k)};
  if(current.error || current.sha256!==base.sha256)return ['input'];
  for(const key of ['mae','maeBlack','ssim8','ssimBlack','alpha','bytes','nodes','shapes','gradients','stops','steps','ms']){
    if(!Number.isFinite(current[key]))issues.push(key);
  }
  max('mae',.1);max('maeBlack',.1);min('ssim8',.002);min('ssimBlack',.002);max('alpha',0);
  return issues;
}
module.exports=changes;
if(require.main===module){
  const fs=require('node:fs');
  const cases=[...require('./billeder.json'),...require('./slutproeve-0.6.json'),...require('./slutproeve-0.7.json')];
  const names=new Map(cases.map(({id,name})=>[id,name]));
  const read=p=>JSON.parse(fs.readFileSync(p,'utf8')).images;
  const baseline=read(process.argv[2]||'tests/reference-0.5.json');
  const current=read(process.argv[3]||'build/maalinger/standard/resultat.json');
  if(Object.keys(baseline).length!==5 || Object.keys(current).length!==5)throw Error('Expected five different inputs');
  for(const [id,b] of Object.entries(baseline)){
    const c=current[id],problems=changes(c,b);
    console.log(names.get(id)||id,problems.length?problems.join(','):'OK',c.nodes,c.bytes,c.mae,c.ssim8,c.alpha);
    if(problems.length)process.exitCode=1;
  }
}
