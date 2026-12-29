'use strict';
// This generator supplies ordinary PNGs. The app gets no shape metadata.
const fs=require('node:fs'),path=require('node:path');
const {execFileSync}=require('node:child_process');
const folder=path.resolve(process.argv[2]||'build/objects-inputs');
fs.mkdirSync(folder,{recursive:true});
const color=c=>c[0]==='#'?c:'url(#'+c+')';
const shape=(tag,attrs,c,a=1)=>'<'+tag+' '+attrs+' fill="'+color(c)+'" opacity="'+a+'"/>';
const dot=(x,y,r,c,a)=>shape('circle','cx="'+x+'" cy="'+y+'" r="'+r+'"',c,a);
const oval=(x,y,w,h,c,a)=>shape('ellipse','cx="'+x+'" cy="'+y+'" rx="'+w+'" ry="'+h+'"',c,a);
const box=(x,y,w,h,r,c,a)=>shape('rect','x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'"',c,a);
const pathD=(d,c)=>shape('path','d="'+d+'"',c);
const stops=colors=>colors.map(([t,c])=>'<stop offset="'+t+'" stop-color="'+c+'"/>').join('');
const glow=(id,x,y,r,s)=>'<radialGradient id="'+id+'" gradientUnits="userSpaceOnUse" cx="'+x+'" cy="'+y+'" r="'+r+'">'+stops(s)+'</radialGradient>';
const linear=(id,a,b)=>'<linearGradient id="'+id+'" x2="0" y2="1">'+stops([[0,a],[1,b]])+'</linearGradient>';
function draw(id,w,h,body){
  const source='<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'">'+body+'</svg>';
  const bytes=execFileSync('rsvg-convert',[],{input:source});
  if(bytes[24]!==8)throw Error('Use 8-bit PNGs');
  fs.writeFileSync(path.join(folder,id+'.png'),bytes);
}
// A floating bead with a broad off-center light and an elliptical shadow.
draw('pearlight',436,442,
  glow('p',169,121,251,[[0,'#eafff6'],[1,'#4822cc']])+
  dot(218,189,159,'p')+oval(218,394,124,17,'#483297',0.32));
// A map pin with a small cutout and a three-stop highlight.
draw('pin',368,446,
  glow('b',138,107,208,[[0,'#ffe8a3'],[0.46,'#ff7041'],[1,'#d41f69']])+
  '<path fill="url(#b)" fill-rule="evenodd" d="M184 391C149 346 40 242 40 166A144 144 0 0 1 328 166C328 242 219 346 184 391Z M227 164a43 43 0 1 1-86 0a43 43 0 1 1 86 0Z"/>'+
  box(120,414,128,10,5,'#2c233f'));
// Two transparent inks with different opacity and a separate legend.
draw('duet',488,354,
  dot(174,157,133,'#ff4e43',0.74)+dot(318,157,129,'#1643de',0.61)+
  dot(184,321,9,'#ff4e43')+box(202,317,31,8,4,'#352946')+
  dot(262,321,9,'#1643de')+box(280,317,31,8,4,'#352946'));
// The overlap sits on the other diagonal, with different corner radii.
draw('slides',501,399,
  box(171,34,297,224,42,'#5130bd',0.83)+box(31,157,308,216,24,'#05c69d',0.52));
// A row of controls including straight, circular, elliptical and rounded geometry.
draw('console',584,364,
  linear('well','#213255','#0a102a')+linear('bar','#05dfda','#3c5bf2')+
  box(18,18,548,328,51,'well')+
  [96,163,230,297,364,431,498].map((x,i)=>{
    const h=[48,109,66,156,132,88,36][i];
    return box(x-17,137-h/2,34,h,14,'bar')
  }).join('')+
  dot(100,277,28,'#ff604c')+box(158,265,231,24,12,'#bec9ff')+
  oval(474,277,44,22,'#95efd3'));
