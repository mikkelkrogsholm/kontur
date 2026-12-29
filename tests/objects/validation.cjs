'use strict';
// A separate final set, frozen after the first validation revealed a
// failure on an unrelated pointed mark. Never distribute the local icons.
const fs=require('node:fs'),path=require('node:path');
const {execFileSync}=require('node:child_process');
const folder=path.resolve(process.argv[2]||'build/objects-final');
fs.mkdirSync(folder,{recursive:true});
for(const [id,file] of Object.entries({key:'gcr-password',paper:'libreoffice-writer',cards:'gnome-freecell'})){
  const src='/usr/share/icons/hicolor/256x256/apps/'+file+'.png';
  if(fs.existsSync(src))fs.copyFileSync(src,path.join(folder,id+'.png'));
  else console.warn('Missing icon '+src);
}
function draw(id,w,h,body){
  const source='<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'">'+body+'</svg>';
  fs.writeFileSync(path.join(folder,id+'.png'),execFileSync('rsvg-convert',[],{input:source}));
}
draw('lens',458,421,
  '<defs><radialGradient id="l" gradientUnits="userSpaceOnUse" cx="265" cy="142" r="220">'+
  '<stop stop-color="#ffe4ea"/><stop offset=".36" stop-color="#b675ea"/>'+
  '<stop offset="1" stop-color="#224aa7"/></radialGradient></defs>'+
  '<rect x="57" y="78" width="344" height="264" rx="61" fill="url(#l)"/>'+
  '<ellipse cx="176" cy="361" rx="28" ry="8" fill="#242a60" fill-opacity=".72"/>'+
  '<circle cx="238" cy="361" r="9" fill="#66489f"/>');
draw('leaves',503,372,
  '<ellipse cx="295" cy="144" rx="183" ry="104" fill="#426dd2" opacity=".77"/>'+
  '<ellipse cx="187" cy="215" rx="142" ry="126" fill="#fabc31" opacity=".45"/>'+
  '<path d="M398 295L413 267L428 295L413 314Z" fill="#322631"/>');
