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
