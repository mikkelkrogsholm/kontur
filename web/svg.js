'use strict';

// A stop can move only a fraction of each neighbouring interval. The
// colour budget includes the case where both ends of a segment move
// towards each other and increase its slope.
function bandOffset(stops,i,pixels) {
  const [color,,at]=stops[i];
  const channelError=.05;
  let limit=.25/pixels;
  for(const j of [i-1,i+1]){
    if(j<0 || j>=stops.length)continue;
    const [other,,position]=stops[j];
    const gap=Math.abs(at-position);
    const contrast=Math.max(Math.abs((color>>>16)-(other>>>16)),
      Math.abs(((color>>>8)&255)-((other>>>8)&255)),Math.abs((color&255)-(other&255)));
    limit=Math.min(limit,gap/4);
    if(contrast)limit=Math.min(limit,channelError*gap/(contrast+2*channelError));
  }
  // Fixed end stops and any coincident stops retain their positions.
  if(i===0 || i===stops.length-1)limit=0;
  for(let digits=0;digits<=16 && limit>0;digits++){
    const rounded=Number(at.toFixed(digits));
    if(Math.abs(rounded-at)<limit)return String(rounded).replace(/^0\./,'.');
  }
  return String(at).replace(/^0\./,'.');
}

function toSVG(result,w,h,mm=0,ow=w,oh=h) {
  const size = mm>0 ? 'width="'+mm+'mm" height="'+Number((oh*mm/ow).toPrecision(9))+'mm"' : 'width="'+ow+'" height="'+oh+'"';
  /* precision */ if(result.precision)return precisionSVG(result,w,h,size);
  // Restore the exact input proportions after rounding the analysis resolution.
  const ratio = w*oh===h*ow ? '' : ' preserveAspectRatio="none"';
  const units=result.units||1;
  const lines=['<svg xmlns="http://www.w3.org/2000/svg" '+size+' viewBox="0 0 '+(w*units)+' '+(h*units)+'"'+ratio+' fill-rule="evenodd">'];
  const key=id=>result.compact?'g'+id.toString(36):'tone-'+id;
  if(result.gradients?.size){
    const hex=v=>'#'+v.toString(16).padStart(6,'0');
    lines.push('  <defs>');
    for(const [id,ramp] of result.gradients){
      const [x,y,a,b]=ramp.slice(0,4).map(n=>Math.round(n*units));
      const start=' id="'+key(id)+'" gradientUnits="userSpaceOnUse" ';
      const stop='<stop offset="1" stop-color="'+hex(ramp[5])+'"/>';
      if(ramp[7]){
        const radial=ramp[6] && b>0;
        const lo=radial?a/b:0;
        const bandPixels=Math.abs(a-x)*ow/(units*w);
        const shortOffsets=result.clip && !radial && y===0 && b===0 && bandPixels>0 && ramp[7].length>2 &&
          ramp[7].every(([,opacity,at],i,stops)=>opacity===1 && Number.isFinite(at) && at>=0 && at<=1 &&
            (i===0 || at>=stops[i-1][2]));
        const entries=ramp[7].map(([color,opacity,position],i,stops)=>{
          const at=position??(lo+(1-lo)*i/(stops.length-1));
          const alpha=opacity<1?' stop-opacity="'+Number(opacity.toFixed(5))+'"':'';
          const value=shortOffsets?bandOffset(stops,i,bandPixels):Number(at.toFixed(5));
          const offset=result.clip&&at===0?'':' offset="'+value+'"';
          return '<stop'+offset+' stop-color="'+hex(color)+'"'+alpha+'/>';
        });
        const tag=radial?'radialGradient':'linearGradient';
        let coords=radial?'cx="'+x+'" cy="'+y+'" r="'+b+'"':'x1="'+x+'" y1="'+y+'" x2="'+a+'" y2="'+b+'"';
        if(result.clip&&!radial&&y===0&&b===0)coords='x1="'+x+'" x2="'+a+'"';
        if(radial && ramp[8]){
          const [sx,sy]=ramp[8].map(v=>Number(v.toFixed(6)));
          coords='cx="0" cy="0" r="'+b+'" gradientTransform="matrix(1 0 '+sx+' '+sy+' '+x+' '+y+')"';
        }
        lines.push((result.clip?'<':'    <')+tag+start+coords+'>'+entries.join('')+'</'+tag+'>');
      }else if(ramp[6] && b>0){
        lines.push((result.compact?'<':'    <')+'radialGradient'+start+'cx="'+x+'" cy="'+y+'" r="'+b+'"><stop offset="'+(a/b).toFixed(4)+'" stop-color="'+hex(ramp[4])+'"/>'+stop+'</radialGradient>');
      }else{
        lines.push((result.compact?'<':'    <')+'linearGradient'+start+'x1="'+x+'" y1="'+y+'" x2="'+a+'" y2="'+b+'"><stop stop-color="'+hex(ramp[4])+'"/>'+stop+'</linearGradient>');
      }
    }
    lines.push('  </defs>');
  }
  if(result.clip){
    lines.push('<defs><mask id="outline" mask-type="alpha"><path fill="#fff" d="'+result.clip+'"/></mask>',
      '<linearGradient id="gfade" x2="0"'+(result.fadeStart?' y1="'+result.fadeStart+'"':'')+' y2="'+result.fade.toFixed(7)+'"><stop/><stop offset="1" stop-color="#fff"/></linearGradient>',
      '<mask id="blend" maskContentUnits="objectBoundingBox"><path d="M0 0H1V1H0Z" fill="url(#gfade)"/></mask></defs>');
  }
  if(result.mask){
    lines.push('  <defs><mask id="opacity" maskUnits="userSpaceOnUse" x="0" y="0" width="'+w*units+'" height="'+h*units+'">');
    result.mask.paths.forEach((d,i)=>{
      const gray=result.mask.shades[i].toString(16).padStart(2,'0').repeat(3);
      lines.push('    <path fill="#'+gray+'" d="'+d+'"/>');
    });
    lines.push('  </mask></defs><g mask="url(#opacity)">');
  }
  const first=result.opacity && result.groups.find(g=>g.ink!==0);
  for(const {ink,color,paths,shades,rows} of result.groups) {
    if(first && ink===first.ink)lines.push('<g opacity="'+Number(result.opacity.toFixed(5))+'">');
    lines.push('  <g id="color-'+ink+'" fill="'+color+'">');
    if(rows)lines.push('<g mask="url(#outline)">');
    let row=0;
    for(let i=0;i<paths.length;i++){
      if(rows?.[row]?.[0]===i){
        if(row)lines.push('</g>');
        lines.push(rows[row++][1]?'<g mask="url(#blend)">':'<g>');
      }
      const shade=shades?.[i];
      const paint=typeof shade==='number'?'url(#'+key(shade)+')':shade;
      const fill=paint && paint!==color?' fill="'+paint+'"':'';
      if(typeof paths[i]!=='string'){
        const {cx,cy,r}=paths[i];
        lines.push('    <circle'+fill+' cx="'+cx+'" cy="'+cy+'" r="'+r+'"/>');
        continue;
      }
      lines.push((units===1?'    ':'')+'<path'+fill+' d="'+paths[i]+'"/>');
    }
    if(rows)lines.push('</g></g>');
    lines.push('  </g>');
  }
  if(result.opacity || result.mask)lines.push('</g>');
  return lines.join('\n')+'\n</svg>\n';
}
