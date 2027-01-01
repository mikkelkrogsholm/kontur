'use strict';
// Supplement the full hash check with quality and size metrics.
const fs=require("fs"),path=require('path'),pw=require('playwright-core');
if (process.argv.length<3) throw Error('Supply an evidence folder');
const root=path.resolve(__dirname,'../..');
const {trace}=require(root+'/experiments/precision/bench.cjs');
const {inspect,limits}=require(root+'/tests/topology/topology.cjs');
(async()=>{
 const b=await pw.chromium.launch();
 try{
 const p=await b.newPage();
 for(const n of process.argv.slice(2)){
 const dir=path.resolve(n,'extra');fs.mkdirSync(dir,{recursive:true});
 const rows={};
 for(const id of ['baselinep2_0','baselinep2_1','controlp0_0','controlp0_1','sharp','sweepp0_0_1','sweepp0_1_2','variantsu1_0','variantsv0_0','variantsv1_1']){
 const input=root+'/tests/details/art/'+id+'.png';
 const r=await trace(b,dir+'/../Kontur.html',dir,{input,id});
 const output=fs.readFileSync(dir+'/'+id+'.svg','utf8');
 const {topology}=await p.evaluate(inspect,{input:'data:image/png;base64,'+fs.readFileSync(input).toString('base64'),output,junctions:[],limits});
 rows[id]={...r,topology};
 }
 fs.writeFileSync(dir+'/metrics.json',JSON.stringify(rows));}
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
