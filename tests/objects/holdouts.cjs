'use strict';
// Additional validation only. The local icons are never bundled or committed.
const fs=require('node:fs'),path=require('node:path');
const {execFileSync}=require('node:child_process');
const folder=path.resolve(process.argv[2]||'build/objects-validation');
fs.mkdirSync(folder,{recursive:true});
for(const [id,file] of Object.entries({web:'chromium-browser',badge:'gcr-smart-card',talk:'libreoffice-impress'})){
  const src='/usr/share/icons/hicolor/256x256/apps/'+file+'.png';
  if(fs.existsSync(src))fs.copyFileSync(src,path.join(folder,id+'.png'));
  else console.warn('Missing icon '+src);
}
function draw(id,w,h,body){
  const source='<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'">'+body+'</svg>';
  fs.writeFileSync(path.join(folder,id+'.png'),execFileSync('rsvg-convert',[],{input:source}));
}
draw('pendant',486,384,
  '<defs><radialGradient id="l" gradientUnits="userSpaceOnUse" cx="288.3" cy="142.1" r="209">'+
  '<stop stop-color="#f8ffc2"/><stop offset="1" stop-color="#0e9a73"/></radialGradient></defs>'+
  '<ellipse cx="243" cy="194" rx="173" ry="113" fill="url(#l)"/>'+
  '<rect x="193" y="33" rx="13" width="100" height="27" fill="#192953"/>'+
  '<circle cx="243" cy="341" r="14" fill="#e07b43"/>');
draw('transit',433,378,
  '<circle cx="164" cy="165" r="127" fill="#20a991" fill-opacity=".54"/>'+
  '<rect x="136" y="114" rx="33" width="262" height="204" fill="#fd2a62" opacity=".8"/>'+
  '<path d="M29 301l40 44H36Z" fill="#1e3348"/>');
