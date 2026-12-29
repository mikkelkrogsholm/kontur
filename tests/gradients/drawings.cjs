'use strict';
// Deliberately specified paint geometry. Only the rasterized PNGs go into Kontur.
// Run with librsvg installed. The committed rasters pin Cairo's antialiasing.
const fs=require('node:fs'),path=require('node:path');
const {execFileSync}=require('node:child_process');
const root=path.resolve(process.argv[2]||'build/gradient-inputs');
fs.mkdirSync(root,{recursive:true});
const paint=id=>id.startsWith('#')?id:'url(#'+id+')';
const pathD=(id,d)=>'<path fill="'+paint(id)+'" d="'+d+'"/>';
const box=(id,x,y,w,h,r=0)=>'<rect fill="'+paint(id)+'" x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'"/>';
const circle=(id,x,y,r)=>'<circle fill="'+paint(id)+'" cx="'+x+'" cy="'+y+'" r="'+r+'"/>';
function gradient(id,colors,direction='y'){
  const radial=direction==='spot',tag=radial?'radialGradient':'linearGradient';
  const axis=radial?'cx=".34" cy=".29" r=".75"':
    'x2="'+(direction==='y'?0:1)+'" y2="'+(direction==='x'?0:1)+'"';
  return '<'+tag+' id="'+id+'" '+axis+'>'+colors.split(' ').map((v,i,all)=>{
    const [hex,alpha=1]=v.split('/');
    return '<stop offset="'+i/(all.length-1)+'" stop-color="#'+hex+'" stop-opacity="'+alpha+'"/>';
  }).join('')+'</'+tag+'>';
}
function render(name,width,height,paints,body){
  const source='<svg xmlns="http://www.w3.org/2000/svg" width="'+width+'" height="'+height+'"><defs>'+
    paints.map(p=>gradient(...p)).join('')+'</defs>'+body+'</svg>';
  const bytes=execFileSync('rsvg-convert',[],{input:source,maxBuffer:4*1024*1024});
  if(bytes[24]!==8)throw Error('Expected PNG8 samples');
  fs.writeFileSync(path.join(root,name+'.png'),bytes);
}
const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
// Folded-paper identity, adjacent triangular planes and a clear background.
render('swift',512,416,[['a','10ecbe 0087cc','xy'],['b','3534b8 15206d'],['c','83fcfb 0ea8eb','x'],
  ['d','ffb95c f6316c','xy'],['e','f7497c 7828bf','x']],
  pathD('b','M151 191L255 210L160 381L204 248Z')+
  pathD('a','M35 81L313 184L241 251Z')+pathD('c','M35 81L189 104L313 184L245 195Z')+
  pathD('e','M241 251L344 110L479 85L367 170Z')+pathD('d','M241 251L315 91L440 26L355 148Z')+
  pathD('b','M241 251L367 170L291 270L170 302Z')+circle('#ffffff',340,182,5));
// Layered travel poster with a disk, ridges and small silhouettes.
render('fjord',448,544,[['sky','343497 ffa569'],['sun','fff5ad ff6655'],['far','ae51a0 574496'],
  ['rock','393593 15255c'],['lake','ff916c 7a3d8e'],['shore','213578 071b40']],
  box('sky',0,0,448,544)+circle('sun',269,206,95)+
  pathD('far','M0 258L102 173L147 220L201 196L310 286L375 242L448 199V340H0Z')+
  pathD('rock','M0 175L138 245L204 331H0ZM448 218L364 264L288 331H448Z')+
  box('lake',0,323,448,221)+repeat(6,i=>box('#ffdd99',219+i%3*13,339+i*14,71-i*8,3,1.5))+
  pathD('shore','M0 354Q55 350 155 422T448 460V544H0Z')+
  pathD('#071b40','M448 340L293 425L448 414Z')+
  repeat(5,i=>'<g transform="translate('+[26,62,97,377,414][i]+' '+[363,380,406,402,384][i]+') scale('+[1,.76,.53,.49,.82][i]+')">'+
    pathD('#071b40','M0 -105L-14 -59H-8L-22 -27H-13L-27 4H27L13 -27H22L8 -59H14Z')+'</g>')+
  repeat(3,i=>'<g transform="translate('+(71+i*37)+' '+[96,77,107][i]+')">'+pathD('#201c59','M0 0Q8 -4 15 3Q20 -6 32 -4Q20 0 16 9Q10 1 0 0Z')+'</g>'));
// A portable audio player. Tiny indicators, slots, large rounded fills and a cutout.
render('pulse',512,384,[['case','474572 141632'],['screen','082342 0c485c'],['wave','a9fc98 0eeab9'],
  ['dial','f4f4ff 878cb9','xy'],['play','ffcb58 ff4e62','xy']],
  box('case',22,34,468,316,52)+box('screen',55,68,402,131,22)+
  [19,32,55,78,43,59,86,67,38,27,42,61,73,55,84,38,59,24,17].map((h,i)=>box('wave',83+19*i,134-h/2,9,h,4.5)).join('')+
  circle('dial',108,271,39)+circle('#151732',108,271,18)+circle('play',402,271,43)+
  pathD('#fffbea','M393 251L422 271L393 291Z')+
  repeat(8,i=>box(i<5?'#65f6cf':'#71769a',182+i*18,256,7,30,3.5)));
// Metallic label with several stops and interlocking marks.
render('citrus',352,544,[['top','7a849e f0f4ee 8792a3','x'],['metal','e34328 ff9c42 ffd267 fe9428 bd3223','x'],
  ['badge','ffeb8c fcf2d7'],['leaf','0dd394 006b60','xy'],['peel','ffbd12 f84619','xy']],
  box('top',83,23,186,497,20)+pathD('metal','M87 36H265C265 63 289 63 289 92V456Q289 476 265 506H87Q63 476 63 456V92C63 63 87 63 87 36Z')+
  box('top',76,21,200,17,8)+box('top',81,502,190,17,8)+circle('badge',176,244,99)+circle('peel',171,261,64)+
  pathD('leaf','M171 202Q164 131 103 154Q109 209 171 202ZM171 202Q187 127 239 174Q215 211 171 202Z')+
  pathD('#fff3bf','M157 224C143 228 134 237 131 252Q122 262 121 248C124 230 133 219 152 215Q166 214 157 224Z')+
  repeat(3,i=>box('#fff1bd',117+i*10,377+15*i,118-i*20,6,3)));
// A saturated radial planet and a linearly fading orbital trail.
render('nova',512,448,[['globe','fff8ce f99f66 e62e69 42269f','spot'],['orbit','6b79fc/.38 37ebef/1','x'],
  ['moon','dff9ff 9badff 624ae0','spot']],
  circle('globe',252,227,144)+pathD('orbit','M109 239C-18 352 132 333 278 273C429 211 530 114 382 148L374 134C568 72 508 228 286 309C53 399 -34 340 108 220Z')+
  circle('moon',417,338,40)+circle('moon',81,113,23)+
  [[159,48],[437,65],[319,398],[46,189],[91,384]].map(([x,y])=>'<g transform="translate('+x+' '+y+')">'+
    pathD('#8e83f9','M0 -16L3 -3L13 0L3 3L0 16L-3 3L-13 0L-3 -3Z')+'</g>').join(''));
