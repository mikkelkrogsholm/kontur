'use strict';
// A fresh independent set frozen after the first validation exposed clipping.
const fs=require('node:fs'),path=require('node:path');
const {execFileSync}=require('node:child_process');
const dir=path.resolve(process.argv[2]||'build/holdouts-08');
fs.mkdirSync(dir,{recursive:true});
for(const [id,name] of Object.entries({photo:'org.gnome.Shotwell',atom:'electron',remote:'rustdesk'})){
  const src='/usr/share/icons/hicolor/256x256/apps/'+name+'.png';
  if(fs.existsSync(src))fs.copyFileSync(src,path.join(dir,id+'.png'));
  else console.warn('Missing validation input '+src);
}
function artwork(id,w,h,body){
  const source='<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'">'+body+'</svg>';
  fs.writeFileSync(path.join(dir,id+'.png'),execFileSync('rsvg-convert',[],{input:source}));
}
artwork('dunes',462,361,
  '<defs><linearGradient id="t" x1=".13" y1=".1" x2=".82" y2=".75"><stop stop-color="#f6af64"/><stop offset="1" stop-color="#c33854"/></linearGradient>'+
  '<linearGradient id="s" x2=".15" y2="1"><stop stop-color="#0555b8"/><stop offset="1" stop-color="#ffc56c"/></linearGradient></defs>'+
  '<path fill="url(#s)" d="M0 0H462V361H0Z"/><circle fill="#fff3c9" cx="153" cy="145" r="77"/>'+
  '<path fill="url(#t)" d="M0 228Q123 244 237 180T462 142V361H0Z"/>'+
  '<path fill="#392657" d="M0 318Q116 239 223 275T462 301V361H0Z"/>');
artwork('loops',398,342,
  '<defs><linearGradient id="g" x2=".97" y2=".4"><stop stop-color="#5a42fb"/><stop offset="1" stop-color="#03cdce"/></linearGradient>'+
  '<linearGradient id="p" x2="0" y2="1"><stop stop-color="#ffc75b"/><stop offset=".37" stop-color="#f44768"/><stop offset="1" stop-color="#782aa5"/></linearGradient></defs>'+
  '<path fill="url(#g)" fill-rule="evenodd" d="M197 27a145 145 0 1 1 0 290a145 145 0 1 1 0 -290M197 70a102 102 0 1 0 0 204a102 102 0 1 0 0 -204"/>'+
  '<path fill="url(#p)" d="M145 108L272 171L145 235Z"/>');

const expected={
  "atom": "21e8e6c276c1544b8ff1e298d188addd129560879e6600809d904ce06d28bc59",
  "dunes": "4ec2a03845a099b9933c21bba7ccabfd6b80498951e48e6b3743a511e74b47cc",
  "loops": "e0f444eaf83cb9a69155959f211a436ceaa03a9a35853641dc8ffae7c9056006",
  "photo": "9e7284498c5a5051c0adcd0a94aebe8f2283c5ecaa63d1d0197dbb1703eab1b0",
  "remote": "d1f9e63be757f345cfa3b3a0592ab02897935074e3876419f70fb554cef5872f"
};
for(const [id,hash] of Object.entries(expected)){
  const png=path.join(dir,id+'.png');
  if(!fs.existsSync(png))continue;
  const actual=require('node:crypto').createHash('sha256').update(fs.readFileSync(png)).digest('hex');
  if(actual!==hash)throw Error('Different validation input '+id);
}
