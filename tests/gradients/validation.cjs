'use strict';
// Independent final inputs. System icons are read locally and are not redistributed.
const fs=require('node:fs'), {execFileSync}=require('node:child_process');
const path=require('node:path');
const dir=path.resolve(process.argv[2]||'build/validation-08');
fs.mkdirSync(dir,{recursive:true});
function make(name,w,h,body){
const s='<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'"><defs>'+
'<linearGradient id="l" x2="0.76" y2="0.86"><stop stop-color="#f6c443"/><stop offset="1" stop-color="#ea3057"/></linearGradient>'+
'<linearGradient id="r" x1="0" x2="0" y2="1"><stop stop-color="#44d8e6"/><stop offset="1" stop-color="#302fa5"/></linearGradient></defs>'+body+'</svg>';
fs.writeFileSync(path.join(dir,name+'.png'),execFileSync('rsvg-convert',[],{input:s}));
}
make('key',379,316,'<path fill="url(#r)" fill-rule="evenodd" d="M142 205A96 96 0 1 1 204 141L336 141L336 201L302 201V177H269V205H229V177H204Z M65 134a45 45 0 1 0 90 0a45 45 0 1 0 -90 0Z"/><rect x="69" y="249" width="249" height="27" rx="13" fill="url(#l)"/>');
make('sail',504,404,'<rect x="0" y="0" width="504" height="404" fill="url(#r)"/><circle cx="158" cy="127" r="67" fill="url(#l)"/><path fill="#fbe8c7" d="M233 36L102 269H233Z"/><path fill="url(#l)" d="M247 74Q370 194 418 270H247Z"/><path fill="#1c1653" d="M74 283H431Q407 331 374 331H138Q101 322 74 283Z"/><rect x="120" y="350" width="227" height="6" rx="3" fill="#66cde9"/>');

const local={
  "browser": "/usr/share/icons/hicolor/256x256/apps/firefox.png",
  "desktop": "/usr/share/icons/hicolor/512x512/apps/org.remmina.Remmina.png",
  "sheet": "/usr/share/icons/hicolor/512x512/apps/libreoffice-calc.png"
};
const expected={
  "browser": "395e0e25367f7f8b277213ea18c16c89adb12321a402ca4ba503c41fe1e2fc6f",
  "desktop": "5e9c1762ab5abc5d78b9863f181150a6b27774c42c966afeafa6956b11e03008",
  "key": "d6da2025436559ee9ac9fb2d4d7b58575c0de6b667cc90c543d949c2086fddad",
  "sail": "73a70919ccdde3f4fcbe418e198dde9c9df30b838149663f244a609c46f15f93",
  "sheet": "b7e17f1bf3a1609527c2d2ccbd312f471de6121a7332ca394770340a0d0f649a"
};
for(const [id,file] of Object.entries(local)){
  if(fs.existsSync(file))fs.copyFileSync(file,path.join(dir,id+'.png'));
  else console.warn('Missing validation input '+file);
}
for(const [id,hash] of Object.entries(expected)){
  const png=path.join(dir,id+'.png');
  if(!fs.existsSync(png))continue;
  const actual=require('node:crypto').createHash('sha256').update(fs.readFileSync(png)).digest('hex');
  if(actual!==hash)throw Error('Different validation input '+id);
}
