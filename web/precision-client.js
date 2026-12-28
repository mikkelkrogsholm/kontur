function compatiblePNG16(bytes,w,h){
  const view=new DataView(bytes);
  if(view.byteLength<33 || view.getUint32(0)!==0x89504e47 ||
     view.getUint32(4)!==0x0d0a1a0a || view.getUint32(8)!==13 ||
     view.getUint32(12)!==0x49484452 || view.getUint32(16)!==w ||
     view.getUint32(20)!==h || view.getUint8(24)!==16)return false;

  // Allow the standard sRGB transfer and primaries, plus neutral metadata.
  // Decline unknown chunks, ICC, EXIF, animation, and keyed transparency.
  const neutral=new Set(['bKGD','pHYs','tIME','tEXt','zTXt','iTXt','sBIT','PLTE']);
  const primaries=[31270,32900,64000,33000,30000,60000,15000,6000];
  let imageData=false;
  for(let offset=33;offset+12<=view.byteLength;){
    const length=view.getUint32(offset);
    const start=offset+8,end=start+length;
    if(end+4>view.byteLength)return false;
    const type=String.fromCharCode(...new Uint8Array(bytes,offset+4,4));
    if(type==='IEND')return imageData && length===0 && end+4===view.byteLength;
    if(type==='IDAT')imageData=true;
    else if(type==='sRGB'){
      if(length!==1 || view.getUint8(start)>3)return false;
    }else if(type==='gAMA'){
      if(length!==4 || view.getUint32(start)!==45455)return false;
    }else if(type==='cHRM'){
      if(length!==32 || primaries.some((v,i)=>view.getUint32(start+4*i)!==v))return false;
    }else if(!neutral.has(type))return false;
    offset=end+4;
  }
  return false;
}

async function readPrecisionPNG(file,w,h,ratio){
  if(file?.type!=='image/png' || file.size>=16*1024*1024 || ratio!==1 || w<3 || h<3)return;
  try{
    const header=await file.slice(24,25).arrayBuffer();
    if(new Uint8Array(header)[0]!==16)return;
    const bytes=await file.arrayBuffer();
    if(compatiblePNG16(bytes,w,h))return bytes;
  }catch{
    // Keep the canvas input when the original bytes cannot be read.
  }
}

let defaultSimplifyTitle;
function precisionControls(){
  const row=$('simplifyRow');
  defaultSimplifyTitle ??= row.title;
  const matched=!mono && source?.precisionMatched;
  if(matched)row.hidden=false;
  row.title=matched?'Turn off to trace this image with the standard method.':defaultSimplifyTitle;
  if(!mono && result?.precision?.stops.some(stop=>stop[3]<65535))$('alphaRow').hidden=false;
}

function updatePrecisionMatch(){
  if(!result.precision)return;
  source.precisionMatched=true;
  if(result.precision.stops.some(stop=>stop[3]<65535))$('backdrops').hidden=false;
}

function precisionInput(source,options){
  if(!options.mode && !options.remove && options.simplify && !options.extraSimplify &&
      options.transparency && options.corners && (options.shades || options.limit<=12))return source.png16;
}

function precisionPalette(stops){
  const regional=result.precision.regions;
  const names=regional && result.groups.flatMap(({ink,paint})=>paint.map((_,i)=>
    'Shape '+ink+(paint.length===1?' fill':' gradient stop '+(i+1))));
  return stops.map((stop,index)=>({
    ink:(regional?'precision-region-':'precision-')+index,
    color:'#'+stop.slice(0,3).map(v=>Math.round(v/257).toString(16).padStart(2,'0')).join(''),
    name:regional?names[index]:'Gradient stop '+(index+1),
    edit:color=>{
      for(let channel=0;channel<3;channel++)stop[channel]=257*parseInt(color.slice(1+2*channel,3+2*channel),16);
    }
  }));
}

function precisionDecimal(value,digits){
  return String(Number(value.toFixed(digits))).replace(/^(-?)0\./,'$1.');
}

function precisionRGB([r,g,b]){
  return 'rgb('+[r,g,b].map(v=>precisionDecimal(v*100/65535,5)+'%').join(',')+')';
}

function precisionGradient(id,axis,stops){
  const [x1,y1,x2,y2]=axis;
  // Translating the axis perpendicular to itself leaves the paint unchanged.
  const values=x1===x2?[0,y1,0,y2]:y1===y2?[x1,0,x2,0]:axis;
  const coords=['x1','y1','x2','y2'].flatMap((key,i)=>
    values[i]===0 && i!==2?[]:[' '+key+'="'+precisionDecimal(values[i],6)+'"']).join('');
  const colors=stops.map((stop,i)=>{
    const alpha=stop[3]<65535?' stop-opacity="'+precisionDecimal(stop[3]/65535,6)+'"':'';
    return '<stop'+(i?' offset="1"':'')+' stop-color="'+precisionRGB(stop)+'"'+alpha+'/>';
  });
  return '<linearGradient id="'+id+'" gradientUnits="userSpaceOnUse"'+coords+'>'+
    colors.join('')+'</linearGradient>';
}

function precisionSVG(result,w,h,size){
  const {axis,stops,regions}=result.precision;
  if(regions){
    const {units,groups}=result;
    const defs=[],paths=[];
    for(const {ink,axis,paint,paths:contours} of groups){
      const colors=paint.map(index=>stops[index]);
      const id='g'+ink.toString(36);
      if(axis)defs.push(precisionGradient(id,axis.map(v=>v*units),colors));
      const color=axis?'url(#'+id+')':precisionRGB(colors[0]);
      const opacity=!axis && colors[0][3]<65535?' fill-opacity="'+precisionDecimal(colors[0][3]/65535,6)+'"':'';
      for(const d of contours)paths.push('<path fill="'+color+'"'+opacity+' d="'+d+'"/>');
    }
    return '<svg xmlns="http://www.w3.org/2000/svg" '+size+' viewBox="0 0 '+(w*units)+' '+(h*units)+
      '" fill-rule="evenodd"><defs>'+defs.join('')+'</defs>'+paths.join('')+'</svg>\n';
  }
  return '<svg xmlns="http://www.w3.org/2000/svg" '+size+' viewBox="0 0 '+w+' '+h+'">'+
    precisionGradient('g',axis,stops)+'<path fill="url(#g)" d="'+result.groups[0].paths[0]+'"/></svg>\n';
}
