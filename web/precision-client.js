function compatiblePrecisionPNG(bytes,w,h,depth){
  const view=new DataView(bytes);
  if(view.byteLength<33 || view.getUint32(0)!==0x89504e47 ||
     view.getUint32(4)!==0x0d0a1a0a || view.getUint32(8)!==13 ||
     view.getUint32(12)!==0x49484452 || view.getUint32(16)!==w ||
     view.getUint32(20)!==h || view.getUint8(24)!==depth)return false;

  // Allow the standard sRGB transfer and primaries, plus neutral metadata.
  // Decline unknown chunks, ICC, EXIF and animation.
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
    }else if(!neutral.has(type) && !(depth===8 && type==='tRNS'))return false;
    offset=end+4;
  }
  return false;
}

async function readPrecisionPNG(file,w,h,ratio){
  if(file?.type!=='image/png' || file.size>=16*1024*1024 || ratio!==1 || w<3 || h<3)return;
  try{
    const header=await file.slice(24,25).arrayBuffer();
    const depth=new Uint8Array(header)[0];
    if(depth!==8 && depth!==16)return;
    const bytes=await file.arrayBuffer();
    if(compatiblePrecisionPNG(bytes,w,h,depth))return {bytes,depth};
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
      options.transparency && (options.shades || options.limit<=12))return source.precisionPNG;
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
  return String(digits===undefined?value:Number(value.toFixed(digits))).replace(/^(-?)0\./,'$1.');
}

function precisionRGB([r,g,b],regional=false){
  const rgb=[r,g,b];
  if(regional && rgb.every(v=>v%257===0)){
    return '#'+rgb.map(v=>(v/257).toString(16).padStart(2,'0')).join('');
  }
  return 'rgb('+rgb.map(v=>precisionDecimal(v*100/65535,regional?4:5)+'%').join(',')+')';
}

function precisionProjection([x1,y1,x2,y2]){
  const dx=x2-x1,dy=y2-y1,length2=dx*dx+dy*dy;
  if(!(length2>0) || !Number.isFinite(length2))return;
  const x=dx/length2,y=dy/length2;
  return [x,y,-x*x1-y*y1];
}

function precisionRegionalAxis(axis,stops,[w,h],offsets){
  const original=precisionProjection(axis);
  if(!original)return axis;
  let span=0;
  for(let i=1;i<stops.length;i++){
    const interval=offsets?offsets[i]-offsets[i-1]:1;
    for(let c=0;c<4;c++)span=Math.max(span,Math.abs(stops[i][c]-stops[i-1][c])/interval);
  }
  for(let digits=0;digits<=15;digits++){
    const values=axis.map(v=>Number(v.toFixed(digits)));
    const rounded=precisionProjection(values);
    if(!rounded)continue;
    const x=(rounded[0]-original[0])*w,y=(rounded[1]-original[1])*h,c=rounded[2]-original[2];
    // The difference is affine, so the four corners bound it everywhere.
    // Use the steepest stop interval to bound the change in paint.
    if(span*Math.max(Math.abs(c),Math.abs(c+x),Math.abs(c+y),Math.abs(c+x+y))<=.05)return values;
  }
  return axis;
}

function precisionGradient(id,axis,stops,viewBox,offsets,radial){
  const colors=stops.map((stop,i)=>{
    const alpha=stop[3]<65535?' stop-opacity="'+precisionDecimal(stop[3]/65535,6)+'"':'';
    const offset=i?(offsets?precisionDecimal(offsets[i]):'1'):null;
    return '<stop'+(offset?' offset="'+offset+'"':'')+' stop-color="'+precisionRGB(stop,!!viewBox)+'"'+alpha+'/>';
  }).join('');
  if(radial){
    const [cx,cy,r]=radial.map(value=>precisionDecimal(value,6));
    return '<radialGradient id="'+id+'" gradientUnits="userSpaceOnUse" cx="'+cx+'" cy="'+cy+'" r="'+r+'">'+
      colors+'</radialGradient>';
  }
  const fitted=viewBox?precisionRegionalAxis(axis,stops,viewBox,offsets):axis;
  const [x1,y1,x2,y2]=fitted;
  // Translating the axis perpendicular to itself leaves the paint unchanged.
  const values=x1===x2?[0,y1,0,y2]:y1===y2?[x1,0,x2,0]:fitted;
  const digits=viewBox?undefined:6;
  const coords=['x1','y1','x2','y2'].flatMap((key,i)=>
    values[i]===0 && i!==2?[]:[' '+key+'="'+precisionDecimal(values[i],digits)+'"']).join('');
  return '<linearGradient id="'+id+'" gradientUnits="userSpaceOnUse"'+coords+'>'+
    colors+'</linearGradient>';
}

const precisionPrimitives=[null,['circle','cx','cy','r'],['ellipse','cx','cy','rx','ry'],
  ['rect','x','y','width','height','rx','ry']];

function precisionBrushShape(contour,color,opacity,units){
  const [,axis,...values]=contour;
  const points=[];
  for(let i=0;i<values.length;i+=3){
    // Use even tenths for widths so each half-width has an exact tenth.
    points.push([Math.round(values[i]*units*10),Math.round(values[i+1]*units*10),
      2*Math.round(values[i+2]*units*5)]);
  }
  const decimal=value=>precisionDecimal(value/10,1);
  const rail=side=>points.map(([x,y,width])=>{
    const offset=side*width/2;
    return decimal(x+(axis?offset:0))+' '+decimal(y+(axis?0:offset));
  });
  const cubic=coords=>'M'+coords[0]+'C'+coords.slice(1).join(' ');
  const path=cubic(rail(-1))+' '+rail(1).reverse().slice(1).join(' ')+'Z';
  const centerline=cubic(rail(0));
  const widths=points.map(point=>decimal(point[2])).join(' ');
  const fillOpacity=opacity?' fill-opacity="'+opacity+'"':'';
  return '<path fill="'+color+'"'+fillOpacity+' data-centerline="'+centerline+'" data-width-axis="'+
    (axis?'x':'y')+'" data-widths="'+widths+'" d="'+path+'"/>';
}

function precisionShape(contour,color,opacity,units,digits=4){
  if(contour[0]===8)return precisionShape([4,...contour.slice(1,6),0],color,opacity,units,1)+
    precisionShape([4,...contour.slice(6),0],color,opacity,units,1);
  if(contour[0]===7)return precisionBrushShape(contour,color,opacity,units);
  if(contour[0]===6){
    const [width,x,y,...controls]=contour.slice(1).map(value=>precisionDecimal(value*units,1));
    const path = (() => {
  const move = 'M' + x + ' ' + y;
  const original = move + 'C' + controls.join(' ');
  if (controls.length <= 6 || controls.length % 6) return original;

  const tenths = value => {
    const match = /^([+-]?)(\d*)(?:\.(\d*))?(?:e([+-]?\d+))?$/i.exec(value);
    if (!match) return null;
    const [, sign, whole, fraction = '', exponent = '0'] = match;
    let digits = (whole + fraction).replace(/^0+/, '');
    if (!digits) return 0n;
    const shift = 1 + +exponent - fraction.length;
    if (shift > 400 || shift <= -digits.length) return null;
    if (shift < 0) {
      if (/[^0]/.test(digits.slice(shift))) return null;
      digits = digits.slice(0, shift);
    } else {
      digits += '0'.repeat(shift);
    }
    return BigInt(sign + digits);
  };
  const decimal = value => {
    const negative = value < 0n;
    const digits = (negative ? -value : value).toString();
    const whole = digits.slice(0, -1);
    const fraction = digits.slice(-1);
    return (negative ? '-' : '') + (fraction === '0' ? whole || '0' : whole + '.' + fraction);
  };
  const shorter = (a, b) => b !== null && b.length < a.length ? b : a;

  let absolute = move + 'C' + controls.slice(0, 6).join(' ');
  let relative = null;
  let px = tenths(controls[4]);
  let py = tenths(controls[5]);
  for (let i = 6; i < controls.length; i += 6) {
    const segment = controls.slice(i, i + 6);
    const points = segment.map(tenths);
    if (px === null || py === null || points.includes(null)) return original;
    const delta = points.map((point, axis) => decimal(point - (axis % 2 ? py : px)));
    const coordinates = segment.join(' ');
    const offsets = delta.join(' ');

    // Keep the shortest prefix for each active command so repeats can omit it.
    const nextAbsolute = shorter(absolute + ' ' + coordinates, relative === null ? null : relative + 'C' + coordinates);
    relative = shorter(absolute + 'c' + offsets, relative === null ? null : relative + ' ' + offsets);
    absolute = nextAbsolute;
    [px, py] = points.slice(4);
  }
  return shorter(original, shorter(absolute, relative));
})();
    const strokeOpacity=opacity?' stroke-opacity="'+opacity+'"':'';
    return '<path fill="none" stroke="'+color+'"'+strokeOpacity+' stroke-width="'+width+
      '" stroke-linecap="round" d="'+path+'"/>';
  }
  if(contour[0]===4 || contour[0]===5){
    const type=contour[0], radius=precisionDecimal(Math.abs(contour[6])*units,digits);
    const [x1,y1,x2,y2,width]=contour.slice(1,6).map(value=>precisionDecimal(value*units,digits));
    const command=type===4?'L':'A'+radius+' '+radius+' 0 '+(contour[6]<0?1:0)+' 1 ';
    const symmetry=type===4 && contour[6]?' data-symmetry="'+(contour[6]===1?'x':'y')+'"':'';
    const strokeOpacity=opacity?' stroke-opacity="'+opacity+'"':'';
    return '<path fill="none" stroke="'+color+'"'+strokeOpacity+' stroke-width="'+width+
      '" stroke-linecap="round"'+symmetry+' d="M'+x1+' '+y1+command+x2+' '+y2+'"/>';
  }
  const fill=' fill="'+color+'"'+(opacity?' fill-opacity="'+opacity+'"':'');
  if(typeof contour==='string')return '<path'+fill+' d="'+contour+'"/>';
  const [type,...values]=contour;
  const [tag,...keys]=precisionPrimitives[type];
  const attrs=keys.map((key,i)=>' '+key+'="'+precisionDecimal(values[i]*units,4)+'"').join('');
  return '<'+tag+fill+attrs+'/>';
}

function precisionSVG(result,w,h,size){
  const {axis,stops,regions}=result.precision;
  if(regions){
    const {units,groups}=result;
    const viewBox=[w*units,h*units];
    const defs=[],paths=[];
    for(const {ink,axis,radial,paint,offsets,paths:contours} of groups){
      const colors=paint.map(index=>stops[index]);
      const id='g'+ink.toString(36);
      const gradient=axis || radial;
      if(gradient)defs.push(precisionGradient(id,axis?.map(v=>v*units),colors,viewBox,offsets,radial?.map(v=>v*units)));
      const color=gradient?'url(#'+id+')':precisionRGB(colors[0],true);
      const opacity=!gradient && colors[0][3]<65535?precisionDecimal(colors[0][3]/65535,6):'';
      for(const contour of contours)paths.push(precisionShape(contour,color,opacity,units));
    }
    return '<svg xmlns="http://www.w3.org/2000/svg" '+size+' viewBox="0 0 '+viewBox.join(' ')+
      '" fill-rule="evenodd">'+defs.join('')+paths.join('')+'</svg>\n';
  }
  return '<svg xmlns="http://www.w3.org/2000/svg" '+size+' viewBox="0 0 '+w+' '+h+'">'+
    precisionGradient('g',axis,stops)+'<path fill="url(#g)" d="'+result.groups[0].paths[0]+'"/></svg>\n';
}
