'use strict';
const fs=require('node:fs');
const path=require('node:path');
const fmt=(x,digits=0)=>x.toLocaleString('en-US',{minimumFractionDigits:digits,maximumFractionDigits:digits});
const diff=(a,b,digits=0)=>a===b?'–':(a>b?'+':'')+fmt(a-b,digits);
const profiles={detail:'Most detail',balanced:'Illustration',logo:'Logo',compact:'Compact'};
const profileName=profile=>profiles[profile]||profile;
function label(trial){
  const names={ekstra:'Extra simplification',kompakt:'Compact',uden:'Without local simplification',
    naerfarve:'Experiment with nearby colors',standard:'Automatic profile'};
  if(trial.startsWith('reference-'))return 'Reference '+trial.slice(10);
  if(trial.startsWith('smooth-'))return 'Extra smoothing by '+trial.slice(7)+' percentage points';
  return names[trial]||'Minimum area increased by '+trial.slice(6)+' px²';
}

function verdict(current,base){
  // Quality and editing cost are independent. Never trade away an image
  // by hiding it inside an average, or treat a noisy timing as a failure.
  const deltas=['mae','rmse','maeBlack','large','alpha','bytes','nodes','shapes'].map(k=>base[k]-current[k]);
  deltas.push(current.ssim8-base.ssim8,current.ssimBlack-base.ssimBlack);
  for(const key of ['steps','smoothMae','gradients','stops']){
    if(Number.isFinite(base[key])&&Number.isFinite(current[key]))deltas.push(base[key]-current[key]);
  }
  const gain=deltas.some(d=>d>0),loss=deltas.some(d=>d<0);
  if(gain&&loss)return 'Trade-off';
  if(loss)return 'Regression';
  return gain?'Improved':'Unchanged';
}

function comparison(cases,run,reference,title){
  const out=['## '+title,'','| Image | Assessment | Δ error on white | Δ structure on white | Δ error on black | Δ structure on black | Δ alpha | Δ nodes | Δ shapes | Δ bytes |',
    '| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |'];
  for(const {id,name} of cases){
    const v={...run.images[id]},r=reference.images[id];
    if(v.error||!r||r.error||v.sha256!==r.sha256){
      out.push('| '+name+' | Comparison unavailable |');continue;
    }
    // Historical runs kept fewer decimals. Round only for matching those
    // reports. The quality gate always uses the unrounded JSON values.
    if(!reference.precise){
      for(const [key,digits] of Object.entries({mae:3,maeBlack:3,rmse:3,large:3,ssim8:5,ssimBlack:5,alpha:4,smoothMae:4})){
        if(Number.isFinite(v[key]))v[key]=+v[key].toFixed(digits);
      }
    }
    const result=verdict(v,r);
    const values=[name,result,diff(v.mae,r.mae,3),diff(v.ssim8,r.ssim8,5),
      diff(v.maeBlack,r.maeBlack,3),diff(v.ssimBlack,r.ssimBlack,5),diff(v.alpha,r.alpha,6),
      diff(v.nodes,r.nodes),diff(v.shapes,r.shapes),diff(v.bytes,r.bytes)];
    out.push('| '+values.join(' | ')+' |');
    if(result!=='Unchanged')console.log(title,name,result,'ΔMAE',values[2],'Δnodes',values[7],'Δbytes',values[9]);
  }
  if(reference.chromium!==run.chromium)out.push('','The comparison used Chromium '+reference.chromium+'. Browser differences can affect the measurements.');
  return out.concat('');
}

module.exports=function report(dir,cases,run,reference){
  const json=path.join(dir,'resultat.json');
  const previous=fs.existsSync(json)?JSON.parse(fs.readFileSync(json,'utf8')):null;
  const passed=cases.filter(({id})=>!run.images[id].error);
  const md=['# Kontur · '+label(run.label),'',
    'Measured '+new Date(run.date).toLocaleString('en-US',{timeZone:'Europe/Copenhagen'})+
      ' in Chromium '+run.chromium+'. '+passed.length+' of '+cases.length+' images were exported and rendered.','',
    '[Test method](../../../tests/README.md) · [Measurement data](resultat.json) · [Reference 0.5](../../../tests/reference-0.5.json)','',
    ...(passed.length===cases.length?['![Originals and exports. Light and dark backgrounds show transparency.](oversigt.png)','']:[]),
    '| Image | Selected profile | Color error ↓ | Structure ↑ | Large errors ↓ | Nodes | Shapes | Bytes | Time (ms) |',
    '| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |'];
  for(const {id,name,input} of cases){
    const r=run.images[id];
    if(r.error){
      md.push('| '+name+' | Error |');
      continue;
    }
    const link='['+name+'](../../../'+input+') · [SVG]('+id+'.svg)';
    const values=[link,profileName(r.profile),fmt(r.mae,3),fmt(r.ssim8,5),fmt(r.large,3)+'%',
      fmt(r.nodes),fmt(r.shapes),fmt(r.bytes),fmt(r.ms)];
    md.push('| '+values.join(' | ')+' |');
  }
  md.push('','The first table uses a white background. Light colors and partial transparency may look different on black.','',
    '| Image | Color error on black ↓ | Structure on black ↑ | Alpha error ↓ | Groups | Outlines | Shapes ≤ 3 × 3 px | Smoothing | Minimum area |',
    '| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |');
  for(const {id,name} of passed){
    const v=run.images[id];
    md.push('| '+[name,fmt(v.maeBlack,3),fmt(v.ssimBlack,5),fmt(v.alpha,4),fmt(v.groups),fmt(v.loops),fmt(v.small),v.smooth+'%',v.noise+' px²'].join(' | ')+' |');
  }
  md.push('');
  for(const {id,name} of cases){
    if(run.images[id].error)md.push('**'+name+' failed**','',run.images[id].error,'');
  }
  md.push(...comparison(cases,run,reference,'Change since 0.2'));
  const v03=require('../eksempel/0.3/resultat.json');
  md.push(...comparison(cases,run,v03,'Change since 0.3'));
  const ref04=path.join(__dirname,'reference-0.4.json');
  if(fs.existsSync(ref04))md.push(...comparison(cases,run,JSON.parse(fs.readFileSync(ref04,'utf8')),'Change since 0.4'));
  const ref05=require('./reference-0.5.json');
  md.push(...comparison(cases,run,ref05,'Change since 0.5'));
  const ref06=require('../eksempel/0.6/resultat.json');
  md.push(...comparison(cases,run,ref06,'Change since 0.6'));
  md.push('## Gradients','','| Image | Gradients | Stops | Color steps ↓ | Adjacent pixel pairs tested | Local color error ↓ |','| --- | ---: | ---: | ---: | ---: | ---: |');
  for(const {id,name} of passed){
    const v=run.images[id];
    md.push('| '+[name,v.gradients,v.stops,fmt(v.steps),fmt(v.smoothPairs),fmt(v.smoothMae,4)].join(' | ')+' |');
  }
  md.push('','Color steps are new jumps in smooth areas of the original. The assessment also uses color steps, local color error, gradient counts, and stop counts when both runs report them.','');
  if(previous)md.push(...comparison(cases,run,previous,'Change since the last run with the same settings'));
  md.push('A dash means no change. Higher structure scores are better. Lower error, node counts, shape counts, byte counts, gradient counts, stop counts, and color step counts are better. A trade-off means at least one measure improved and another worsened. Timing is for reference only.','');
  fs.writeFileSync(json,JSON.stringify(run,null,2)+'\n');
  fs.appendFileSync(path.join(dir,'historik.jsonl'),JSON.stringify(run)+'\n');
  fs.writeFileSync(path.join(dir,'README.md'),md.join('\n'));
  console.log(passed.length+'/'+cases.length+' · '+path.join(dir,'README.md'));
};
module.exports.profileName=profileName;
