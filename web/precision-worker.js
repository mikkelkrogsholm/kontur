let precisionModule;
const organicStrokeSegments=4;
const organicStrokeWords=3+6*organicStrokeSegments;
const brushStrokeSegments=4;
const brushStrokeWords=4+9*brushStrokeSegments;
function tracePrecision(input){
  const {w,h,options}=input;
  if(!options.precision)return;
  const {bytes,depth}=options.precision;
  if(depth===8 && !options.auto && (!options.shades || options.limit<=12))return;
  try{
    precisionModule ??= new WebAssembly.Module(Uint8Array.from(atob(self.precisionWasm),ch=>ch.charCodeAt(0)));
    const e=new WebAssembly.Instance(precisionModule).exports;
    e.__wasm_call_ctors?.();
    const src=e.blood_alloc(bytes.byteLength,16)>>>0;
    if(!src)return;
    new Uint8Array(e.memory.buffer,src,bytes.byteLength).set(new Uint8Array(bytes));
    if(depth===8)return tracePrecisionRegions(e,src,bytes.byteLength,input,depth) ??
      tracePrecisionLayers(e,src,bytes.byteLength,input) ??
      tracePrecisionLayers(e,src,bytes.byteLength,input,true);
    const out=e.blood_alloc(12*8,16)>>>0;
    if(!out)return;
    if(e.kt16_fit(src,bytes.byteLength,w,h,out,12)!==12){
      return tracePrecisionRegions(e,src,bytes.byteLength,input,depth);
    }
    const values=Array.from(new Float64Array(e.memory.buffer,out,12));
    if(!values.every(Number.isFinite) || values.slice(4).some(v=>v<0 || v>65535))return;
    if(values[0]===values[2] && values[1]===values[3])return;
    const path='M0 0H'+w+'V'+h+'H0Z';
    const bottom=(10*h)<<16;
    const vertices=Uint32Array.of(0,10*w,bottom+10*w,bottom);
    return {nodes:4,shapes:1,curves:0,loops:1,paper:1,vertices,groups:[{paths:[path]}],
      precision:{axis:values.slice(0,4),stops:[values.slice(4,8),values.slice(8)]}};
  }catch{
    // A decoding or fitting error still leaves the normal canvas pixels available.
  }
}

function tracePrecisionRegions(precision,src,length,input,depth,objects=true){
  let {id,w,h,pixels,options}=input;
  const n=w*h,maxRegions=48,capacity=maxRegions*12;
  if(n>4194304 || w>4096 || h>4096)return;
  const labels=precision.blood_alloc(n,16)>>>0;
  const models=precision.blood_alloc(capacity*8,16)>>>0;
  const coverageSize=depth===8?3*n:n;
  const alpha=precision.blood_alloc(coverageSize,16)>>>0;
  const profileWords=31,profileCapacity=maxRegions*profileWords;
  const profiles=depth===8?precision.blood_alloc(profileCapacity*8,16)>>>0:0;
  const kinds=depth===8?precision.blood_alloc(maxRegions,16)>>>0:0;
  if(!labels || !models || !alpha || (depth===8 && (!profiles || !kinds)))return;
  const args=[src,length,w,h,labels,n,models,capacity,alpha,coverageSize];
  const result=depth===8?(objects?precision.kt8_outline_objects:precision.kt8_outline_gradients)(
    ...args,profiles,profileCapacity,kinds,maxRegions):precision.kt16_outline_alpha(...args);
  const mixed=!!(result&512),covered=!!(result&256),count=result&255;
  if(count<1 || count>maxRegions)return;
  const primitiveCapacity=4*(w+h);
  const primitiveBuffer=depth===8?precision.blood_alloc(4*primitiveCapacity+8*brushStrokeWords,16)>>>0:0;
  const profile=depth===8 && options.auto?'detail':null;
  if(profile)options={...options,...options.profiles[profile],auto:false};
  if(depth===8 && count>options.limit)return;
  const values=new Float64Array(precision.memory.buffer,models,count*12);
  const interior=profiles?new Float64Array(precision.memory.buffer,profiles,count*profileWords):null;
  const types=kinds?new Uint8Array(precision.memory.buffer,kinds,count):null;
  const groups=[],stops=[];
  for(let ink=1;ink<=count;ink++){
    const model=Array.from(values.subarray((ink-1)*12,ink*12));
    if(!model.every(Number.isFinite) || model.slice(4).some(v=>v<0 || v>65535))return;
    const axis=model.slice(0,4);
    const type=types?.[ink-1]??0;
    if(type>1 || (type===1 && (axis[2]<=0 || axis[3]!==0)))return;
    const radial=type===1?axis.slice(0,3):null;
    const flat=!radial && axis.every(v=>v===0);
    if(!radial && !flat && axis[0]===axis[2] && axis[1]===axis[3])return;
    // Regression arithmetic can leave an opaque stop infinitesimally short.
    for(const i of [7,11])if(model[i]>65535-1e-7)model[i]=65535;
    const paint=[stops.length];
    stops.push(model.slice(4,8));
    const offset=(ink-1)*profileWords,extra=interior?.[offset]??0;
    if(!Number.isInteger(extra) || extra<0 || extra>6 || (flat && extra))return;
    const offsets=extra?[0]:null;
    if(!flat){
      for(let i=0;i<extra;i++){
        const k=offset+1+5*i,t=interior[k],stop=Array.from(interior.subarray(k+1,k+5));
        if(!Number.isFinite(t) || t<=offsets.at(-1) || t>=1 || stop.some(v=>!Number.isFinite(v) || v<0 || v>65535))return;
        if(stop[3]>65535-1e-7)stop[3]=65535;
        offsets.push(t);paint.push(stops.length);stops.push(stop);
      }
      if(offsets)offsets.push(1);
      paint.push(stops.length);
      stops.push(model.slice(8));
    }
    groups.push({ink,axis:flat || radial?null:axis,paint,paths:[],...(radial?{radial}:{}),...(offsets?{offsets}:{})});
  }
  if(result&3072){
    let detached;
    try{
      const masks=result&2048?{layers:alpha,marks:labels,coverage:alpha+2*n}:{marks:labels,coverage:alpha};
      detached=tracePrecisionLayerContours(precision,{w,h,options},groups,stops,masks);
    }catch{
      // An unusable contour can still go through the regional fitter.
    }
    if(!detached)return tracePrecisionRegions(precision,src,length,input,depth,false);
    if(profile)self.postMessage({id,progress:'Detecting colors…',profile});
    return detached;
  }
  const solid=stops.length===count;
  if(solid && !primitiveBuffer)return;

  // Underpaint prevents seams where opaque paths meet. Translucent paint
  // needs separate masks to avoid blending one region over another.
  const separate=stops.some(stop=>stop[3]<65535);
  if(separate && n*count>64*1024*1024)return;
  const ids=new Uint8Array(precision.memory.buffer,labels,n);
  const remainder=mixed?traceMixedRemainder(id,w,h,pixels,options,ids):null;
  if(mixed && (!remainder || count+remainder.traced.shapes>maxRegions))return;
  if(depth===8 && remainder && count+remainder.traced.groups.length>options.limit)return;
  if(remainder)options=remainder.options;
  const tolerance=(solid && count>1?.5:.2)+.5*(options.tolerance-.2);
  // Leave room for fitting and quantization to move both outlines.
  const exactMixed=mixed && tolerance+options.tolerance+.2>=4;
  const clearance=Math.max(2,Math.ceil(2*tolerance+.2));
  // Keep the existing overlap treatment for flat colors with shared edges.
  if(solid && count>1 && precisionContacts(ids,w,h,count,clearance).some(Boolean))return;
  const contacts=separate && (!covered || depth===8) && !exactMixed?precisionContacts(ids,w,h,count,clearance):null;
  engine ??= new WebAssembly.Module(Uint8Array.from(atob(self.wasm),ch=>ch.charCodeAt(0)));
  const e=new WebAssembly.Instance(engine).exports;
  e.__wasm_call_ctors?.();
  const map=e.blood_alloc(n,16)>>>0;
  const ringCapacity=Math.min(1600000,Math.max(8192,n*8));
  const output=e.blood_alloc(4*ringCapacity,16)>>>0;
  if(!map || !output)return;
  const settings={...options,limit:13,compact:true,tolerance};
  const rounded={...settings,corners:false};
  const edgeGuide=()=>({ids:new Uint8Array(precision.memory.buffer,labels,n),w,h,
    alpha:new Uint8Array(precision.memory.buffer,alpha,n),
    other:new Uint8Array(precision.memory.buffer,alpha+n,n),
    weights:new Uint8Array(precision.memory.buffer,alpha+2*n,n)});
  let guide=depth===8 && !separate?edgeGuide():null;
  if(solid && !guide)return;
  let image=[map,0,map,0,map,0,0,0];
  if(covered || guide){
    const source=e.blood_alloc(4*n,16)>>>0;
    const inks=e.blood_alloc(4*(count+1),16)>>>0;
    if(!source || !inks)return;
    const rgba=new Uint8Array(e.memory.buffer,source,4*n);
    const palette=new Uint32Array(e.memory.buffer,inks,count+1);
    if(guide)precisionEdgeColors(guide,rgba,palette);
    else{
      rgba.fill(0);
      palette.fill(0);
      // Edge shifts use source coverage, including outside pixels below 50%.
      const sourceAlpha=new Uint8Array(precision.memory.buffer,alpha,n);
      for(let p=0;p<n;p++)rgba[4*p+3]=sourceAlpha[p];
    }
    image=[source,4*n,map,n,inks,count+1,w,0];
  }
  const vertices=[],strokes=[];
  let nodes=0,shapes=0,curves=0,loops=0;
  let hasPrimitive=false;
  let buffer=0,bufferLength=0;
  for(let pass=0;pass<(separate?count:1);pass++){
    const exact=exactMixed || (separate && ((covered && depth===16) || contacts[pass+1]));
    const mask=new Uint8Array(e.memory.buffer,map,n);
    if(separate){
      for(let p=0;p<n;p++)mask[p]=+(ids[p]===pass+1);
    }else mask.set(ids);
    const inks=separate?1:count;
    const size=e.kt_rings(map,n,w,inks,1,0,output,ringCapacity,0,0)>>>0;
    if(!size || size>ringCapacity)return;
    const {layers,longest,loops:found}=readRings(new Uint32Array(e.memory.buffer,output,size),inks>12);
    if(loops+found>30000 || longest>100000)return;
    loops+=found;
    if(!exact && longest>bufferLength){
      bufferLength=Math.max(longest,Math.min(100000,2*bufferLength));
      buffer=e.blood_alloc((7*bufferLength+2)*8,16)>>>0;
      if(!buffer)return;
    }
    let raw=new Uint32Array(e.memory.buffer,output,size);
    for(const [ink,{shells}] of layers){
      const {paths,paint}=groups[separate?pass:ink-1];
      for(const shell of shells){
        if(raw.buffer!==e.memory.buffer)raw=new Uint32Array(e.memory.buffer,output,size);
        if(guide && primitiveBuffer && !shell.children.length && shell.len<=primitiveCapacity){
          const end=primitiveBuffer+4*primitiveCapacity;
          const primitive=precisionPrimitive(precision,primitiveBuffer,end,raw,shell,w,labels,n,alpha,coverageSize,ink,paint.length===1,stops[paint[0]][3]===65535);
          if(guide.ids.buffer!==precision.memory.buffer)guide=edgeGuide();
          if(primitive){
            hasPrimitive=true;
            shapes+=primitive[0]===8?2:1;
            if(primitive[0]===4)strokes.push({primitive,vertex:nodes,paint:paint[0]});
            nodes+=precisionStrokeVertices(primitive,vertices);
            if(primitive[0]>=4 && primitive[0]!==7)loops--;
            curves+=precisionStrokeCurves(primitive);
            if(nodes>30000)return;
            paths.push(primitive);
            continue;
          }
        }
        let d='';
        for(const ring of [shell,...shell.children]){
          if(raw.buffer!==e.memory.buffer)raw=new Uint32Array(e.memory.buffer,output,size);
          const corners=guide && !exact?precisionRingCorners(raw,ring,guide):undefined;
          const part=exact || (!covered && corners===undefined && hasFewOrthogonalRuns(raw,ring))?exactPrecisionRing(raw,ring,vertices):
            fitRing(e,output+4*ring.index,ring.len,buffer,corners===false?rounded:settings,image,vertices);
          d+=part.d;
          nodes+=part.nodes;
          curves+=part.curves;
          if(nodes>30000)return;
        }
        shapes++;
        paths.push(d);
      }
    }
  }
  if((solid && !hasPrimitive) || groups.some(group=>!group.paths.length))return;
  let paper=background(guide?.ids??ids,w,h);
  const traced=remainder?.traced;
  if(traced){
    if(nodes+traced.nodes>30000 || loops+traced.loops>30000)return;
    for(const group of traced.groups){
      const ink=groups.length+1,paint=[stops.length];
      const color=parseInt(group.color.slice(1),16);
      stops.push([257*(color>>>16),257*((color>>>8)&255),257*(color&255),65535]);
      groups.push({ink,axis:null,paint,paths:group.paths});
      if(!paper && group.ink===traced.paper)paper=ink;
    }
  }
  precisionReflectStrokes(precision,stops,strokes,vertices);
  const combined=new Uint32Array(nodes+(traced?.nodes??0));
  combined.set(vertices);
  if(traced)combined.set(traced.vertices,nodes);
  const selected=profile ?? remainder?.profile;
  if(selected)self.postMessage({id,progress:'Detecting colors…',profile:selected});
  return {nodes:combined.length,shapes:shapes+(traced?.shapes??0),curves:curves+(traced?.curves??0),
    loops:loops+(traced?.loops??0),paper,vertices:combined,units:10,groups,precision:{stops,regions:true,...(depth===8?{bits:8}:{})}};
}

function precisionPrimitive(precision,buffer,out,raw,{index,len},w,labels,n,alpha,coverageSize,ink,flat,opaque){
  new Uint32Array(precision.memory.buffer,buffer,len).set(raw.subarray(index,index+len));
  const args=[buffer,len,w,labels,n,alpha,coverageSize,ink,out,6];
  const type=(flat && precision.kt8_straight_stroke(...args)) || precision.kt8_primitive(...args) ||
    (flat && precision.kt8_arc_stroke(...args));
  if(type){
    const values=Array.from(new Float64Array(precision.memory.buffer,out,6));
    if(type<=5 && values.every(Number.isFinite))return [type,...values];
    return;
  }
  if(!flat)return;
  if(opaque && precision.kt8_line_crossing(...args.slice(0,-1),10)===2){
    const values=Array.from(new Float64Array(precision.memory.buffer,out,10));
    if(values.every(Number.isFinite))return [8,...values];
  }
  const segments=precision.kt8_organic_stroke(...args.slice(0,-1),organicStrokeWords);
  if(segments>=1 && segments<=organicStrokeSegments){
    const values=Array.from(new Float64Array(precision.memory.buffer,out,3+6*segments));
    if(values[0]>0 && values.every(Number.isFinite))return [6,...values];
  }
  const brush=precision.kt8_brush_stroke(...args.slice(0,-1),brushStrokeWords);
  if(brush<1 || brush>brushStrokeSegments)return;
  const values=Array.from(new Float64Array(precision.memory.buffer,out,4+9*brush));
  if(values.every(Number.isFinite))return [7,...values];
}

function precisionStrokeCurves(contour){
  if(contour[0]===7)return 2*(contour.length-5)/9;
  return contour[0]===6?(contour.length-4)/6:contour[0]===5?1:0;
}

function precisionStrokeVertices(contour,vertices,index=vertices.length){
  if(contour[0]<4)return 0;
  if(contour[0]===8){
    precisionStrokeVertices([4,...contour.slice(1,6)],vertices,index);
    precisionStrokeVertices([4,...contour.slice(6)],vertices,index+2);
    return 4;
  }
  if(contour[0]===7){
    const segments=(contour.length-5)/9;
    const axis=contour[1];
    const vertex=(at,sign)=>{
      const offset=0.5*sign*contour[at+2];
      const x=contour[at]+(axis?offset:0),y=contour[at+1]+(axis?0:offset);
      vertices[index++]=Math.round(10*x)+(Math.round(10*y)<<16);
    };
    for(let i=0;i<=segments;i++)vertex(2+9*i,-1);
    for(let i=segments-1;i>0;i--)vertex(2+9*i,1);
    return 2*segments;
  }
  if(contour[0]===6){
    vertices[index]=Math.round(10*contour[2])+(Math.round(10*contour[3])<<16);
    const segments=precisionStrokeCurves(contour);
    for(let i=1;i<=segments;i++){
      const end=3+6*i;
      vertices[index+i]=Math.round(10*contour[end-1])+(Math.round(10*contour[end])<<16);
    }
    return segments+1;
  }
  const [,x1,y1,x2,y2]=contour;
  vertices[index]=Math.round(10*x1)+(Math.round(10*y1)<<16);
  vertices[index+1]=Math.round(10*x2)+(Math.round(10*y2)<<16);
  return 2;
}

function precisionReflectStrokes(precision,stops,strokes,vertices){
  if(strokes.length<2)return;
  const colors=new Map();
  for(const stroke of strokes){
    const color=stops[stroke.paint].join(',');
    if(!colors.has(color))colors.set(color,[]);
    colors.get(color).push(stroke);
  }
  const stride=6;
  const capacity=Math.max(...Array.from(colors.values(),group=>group.length));
  if(capacity<2)return;
  const buffer=precision.blood_alloc(8*stride*capacity,16)>>>0;
  if(!buffer)return;
  for(const group of colors.values()){
    if(group.length<2)continue;
    const size=stride*group.length;
    let data=new Float64Array(precision.memory.buffer,buffer,size);
    for(const [i,{primitive}] of group.entries())data.set(primitive.slice(1),stride*i);
    if(!precision.kt8_reflect_strokes(buffer,size))continue;
    data=new Float64Array(precision.memory.buffer,buffer,size);
    for(const [i,{primitive,vertex}] of group.entries()){
      const start=stride*i;
      if(!data[start+5])continue;
      for(let j=0;j<stride;j++)primitive[j+1]=data[start+j];
      precisionStrokeVertices(primitive,vertices,vertex);
    }
  }
}

function tracePrecisionLayers(precision,src,length,{id,w,h,options},isolated=false){
  const n=w*h;
  if(n>4194304 || w>4096 || h>4096 || length<33 || new Uint8Array(precision.memory.buffer,src+25,1)[0]!==6)return;
  const selected=options.auto?'detail':null;
  if(selected)options={...options,...options.profiles[selected],auto:false};
  const capacity=4*Math.min(16,options.limit);
  if(capacity<8)return;
  const maskSize=(isolated?2:4)*n;
  const masks=precision.blood_alloc(maskSize,16)>>>0;
  const paints=precision.blood_alloc(8*capacity,16)>>>0;
  if(!masks || !paints)return;
  const count=isolated?precision.kt8_isolated_ink(src,length,w,h,masks,maskSize,paints,capacity):
    precision.kt8_layers(src,length,w,h,masks,maskSize,paints,capacity);
  if(count<2 || 4*count>capacity)return;
  const values=new Float64Array(precision.memory.buffer,paints,4*count);
  const stops=Array.from({length:count},(_,i)=>Array.from(values.subarray(4*i,4*i+4)));
  if(stops.some(stop=>stop.some(value=>!Number.isFinite(value) || value<0 || value>65535)))return;
  const groups=stops.map((_,i)=>({ink:i+1,paint:[i],paths:[]}));
  const coverage=isolated?{marks:masks,coverage:masks+n}:{layers:masks,marks:masks+2*n,coverage:masks+3*n};
  const result=tracePrecisionLayerContours(precision,{w,h,options},groups,stops,coverage,isolated);
  if(result && selected)self.postMessage({id,progress:'Detecting colors…',profile:selected});
  return result;
}

function tracePrecisionLayerContours(precision,{w,h,options},groups,stops,{marks,coverage,layers},requireStroke=false){
  const n=w*h;
  const labels=precision.blood_alloc(n,16)>>>0;
  const alpha=precision.blood_alloc(n,16)>>>0;
  const primitiveCapacity=4*(w+h);
  const primitiveBuffer=precision.blood_alloc(4*primitiveCapacity+8*brushStrokeWords,16)>>>0;
  if(!labels || !alpha || !primitiveBuffer)return;
  engine ??= new WebAssembly.Module(Uint8Array.from(atob(self.wasm),ch=>ch.charCodeAt(0)));
  const e=new WebAssembly.Instance(engine).exports;
  e.__wasm_call_ctors?.();
  const map=e.blood_alloc(n,16)>>>0;
  const source=e.blood_alloc(4*n,16)>>>0;
  const inks=e.blood_alloc(8,16)>>>0;
  const ringCapacity=Math.min(1600000,Math.max(8192,n*8));
  const output=e.blood_alloc(4*ringCapacity,16)>>>0;
  if(!map || !source || !inks || !output)return;
  const image=[source,4*n,map,n,inks,2,w,0];
  const settings={...options,limit:13,compact:true,tolerance:.2+.5*(options.tolerance-.2)};
  const vertices=[],strokes=[];
  let buffer=0,bufferLength=0,nodes=0,shapes=0,curves=0,loops=0;
  let hasStroke=false;
  for(let i=0;i<groups.length;i++){
    // Each contour consumes its own unattenuated coverage, so the back
    // paint's path extends under the front paint in the exported SVG.
    const independent=layers && i<2;
    const plane=new Uint8Array(precision.memory.buffer,independent?layers+i*n:coverage,n);
    const marksIds=independent?null:new Uint8Array(precision.memory.buffer,marks,n);
    const shapeIds=new Uint8Array(precision.memory.buffer,labels,n);
    const shapeAlpha=new Uint8Array(precision.memory.buffer,alpha,n);
    const mapIds=new Uint8Array(e.memory.buffer,map,n);
    const rgba=new Uint8Array(e.memory.buffer,source,4*n);
    for(let p=0;p<n;p++){
      const a=!marksIds || marksIds[p]===i+1?plane[p]:0;
      shapeAlpha[p]=rgba[4*p+3]=a;
      shapeIds[p]=mapIds[p]=+(a>=128);
    }
    const size=e.kt_rings(map,n,w,1,1,0,output,ringCapacity,0,0)>>>0;
    if(!size || size>ringCapacity)return;
    let raw=new Uint32Array(e.memory.buffer,output,size);
    const {layers:rings,longest,loops:found}=readRings(raw,false);
    const shells=rings.get(1)?.shells;
    if(!shells?.length || ((!layers || independent) && shells.length!==1) || loops+found>30000 || longest>100000)return;
    loops+=found;
    if(longest>bufferLength){
      bufferLength=Math.max(longest,Math.min(100000,2*bufferLength));
      buffer=e.blood_alloc((7*bufferLength+2)*8,16)>>>0;
      if(!buffer)return;
    }
    const {paths,paint}=groups[i];
    for(const shell of shells){
      if(raw.buffer!==e.memory.buffer)raw=new Uint32Array(e.memory.buffer,output,size);
      const primitive=!shell.children.length && shell.len<=primitiveCapacity &&
        precisionPrimitive(precision,primitiveBuffer,primitiveBuffer+4*primitiveCapacity,raw,shell,w,labels,n,alpha,n,1,paint.length===1,stops[paint[0]][3]===65535);
      if(primitive){
        if(primitive[0]===4)strokes.push({primitive,vertex:nodes,paint:paint[0]});
        nodes+=precisionStrokeVertices(primitive,vertices);
        if(primitive[0]>=4){
          if(primitive[0]!==7)loops--;
          if(primitive[0]===8)shapes++;
          hasStroke=true;
        }
        curves+=precisionStrokeCurves(primitive);
        if(nodes>30000)return;
        paths.push(primitive);
      }
      else{
        let d='';
        for(const ring of [shell,...shell.children]){
          const part=fitRing(e,output+4*ring.index,ring.len,buffer,settings,image,vertices);
          d+=part.d;
          nodes+=part.nodes;
          curves+=part.curves;
          if(nodes>30000)return;
        }
        paths.push(d);
      }
    }
    shapes+=paths.length;
  }
  if(requireStroke && !hasStroke)return;
  precisionReflectStrokes(precision,stops,strokes,vertices);
  return {nodes,shapes,curves,loops,paper:0,vertices:Uint32Array.from(vertices),units:10,groups,
    precision:{stops,regions:true,bits:8}};
}

function traceMixedRemainder(id,w,h,pixels,options,ids){
  if(pixels?.byteLength!==4*ids.length)return;
  const copy=pixels.slice(0),rgba=new Uint32Array(copy);
  for(let p=0;p<ids.length;p++)if(ids[p])rgba[p]=0;
  const settings={...options};
  const compact=settings.auto && settings.profiles?.compact;
  // Compact is the lowest automatic profile with regional SVG coordinates.
  if(compact)settings.profiles={...settings.profiles,logo:compact};
  let profile;
  const traced=trace({id,w,h,pixels:copy,options:settings},(_,selected)=>{
    if(selected)profile=compact && selected==='logo'?'compact':selected;
  });
  if(traced.units!==10 || traced.vertices?.length!==traced.nodes || !traced.shapes ||
    traced.nodes>30000 || traced.gradients?.size || traced.mask || traced.clip || traced.opacity!==undefined)return;
  let shapes=0;
  for(const group of traced.groups){
    const color=group.shades?.[0]??group.color;
    if(!/^#[0-9a-f]{6}$/i.test(color) || !group.paths.length || group.rows || group.field!==undefined ||
      group.paths.some((_,i)=>(group.shades?.[i]??group.color)!==color))return;
    group.color=color;
    shapes+=group.paths.length;
  }
  if(shapes!==traced.shapes)return;
  return {traced,options:settings,profile};
}

// Paint labels form a well-separated RGB palette so the normal contour
// engine can project a witnessed mixture even for low-contrast actual paints.
function precisionEdgeColors({ids,w,alpha,other,weights},rgba,palette){
  for(let i=1;i<palette.length;i++)palette[i]=85*((i&3)<<16 | ((i>>2)&3)<<8 | (i>>4));
  for(let p=0;p<ids.length;p++){
    const ink=ids[p],neighbor=other[p],x=p%w;
    if(neighbor && neighbor!==(x>0?ids[p-1]:0) && neighbor!==(x+1<w?ids[p+1]:0) &&
      neighbor!==ids[p-w] && neighbor!==ids[p+w])other[p]=0;
    const first=palette[ink],last=palette[other[p]],share=other[p]?weights[p]/255:0;
    for(let c=0;c<3;c++){
      const shift=16-8*c,a=(first>>shift)&255,b=(last>>shift)&255;
      rgba[4*p+c]=Math.round(a+share*(b-a));
    }
    rgba[4*p+3]=alpha[p];
  }
}

function precisionEdgeShift(a,b,{ids,w,h,alpha,other,weights}){
  const dx=(b&65535)-(a&65535),dy=(b>>>16)-(a>>>16);
  const x=((a&65535)+(b&65535)-1-dy)/2,y=((a>>>16)+(b>>>16)-1+dx)/2;
  const u=x+dy,v=y-dx;
  if(Math.min(x,u)<0 || Math.min(y,v)<0 || Math.max(x,u)>=w || Math.max(y,v)>=h)return 0;
  const p=y*w+x,q=v*w+u;
  if(alpha[q]<128)return 1-(alpha[p]+alpha[q])/255;
  if(!ids[p] || !ids[q] || ids[p]===ids[q])return 0;
  const inward=other[p]===ids[q]?weights[p]:0,outward=other[q]===ids[p]?weights[q]:0;
  return Math.max(-.5,Math.min(.5,(inward-outward)/255));
}

// A crisp corner must turn at two scales after the coverage correction.
// A short bend in only the integer staircase should therefore be smoothed.
function precisionRingCorners(raw,{index,len},guide){
  if(len<16)return;
  const x=new Float64Array(len),y=new Float64Array(len);
  let prior=raw[index+len-1],a=raw[index],previous=precisionEdgeShift(prior,a,guide),support=0;
  for(let i=0;i<len;i++){
    const b=raw[index+(i+1)%len],shift=precisionEdgeShift(a,b,guide);
    if(Math.abs(shift)>.035)support++;
    x[i]=(a&65535)+.5*(previous*((prior>>>16)-(a>>>16))+shift*((a>>>16)-(b>>>16)));
    y[i]=(a>>>16)+.5*(previous*((a&65535)-(prior&65535))+shift*((b&65535)-(a&65535)));
    prior=a;a=b;previous=shift;
  }
  if(support<4)return;
  const cosine=(i,r)=>{
    const p=(i+len-r)%len,q=(i+r)%len;
    const u=x[i]-x[p],v=y[i]-y[p],s=x[q]-x[i],t=y[q]-y[i];
    return (u*s+v*t)/Math.max(1e-6,Math.hypot(u,v)*Math.hypot(s,t));
  };
  for(let i=0;i<len;i++)if(cosine(i,2)<.5 && cosine(i,5)<.55)return true;
  return false;
}

function precisionContacts(ids,w,h,count,clearance){
  const contacts=new Uint8Array(count+1);
  for(let y=0;y<h;y++){
    pixel: for(let x=0;x<w;x++){
      const p=y*w+x,ink=ids[p];
      if(!ink || contacts[ink])continue;
      if(x>0 && x+1<w && ids[p-1]===ink && ids[p+1]===ink &&
        ids[p-w]===ink && ids[p+w]===ink)continue;
      for(let v=Math.max(0,y-clearance);v<=Math.min(h-1,y+clearance);v++){
        for(let u=Math.max(0,x-clearance);u<=Math.min(w-1,x+clearance);u++){
          const other=ids[v*w+u];
          if(!other || other===ink)continue;
          contacts[ink]=contacts[other]=1;
          continue pixel;
        }
      }
    }
  }
  return contacts;
}

// Every edge from kt_rings is a unit horizontal or vertical step. Count
// turns around the closed loop so a shallow offset retains its square edges.
function hasFewOrthogonalRuns(raw,{index,len}){
  const end=index+len;
  let previous=raw[end-1],direction=raw[index]-previous;
  let turns=0;
  for(let i=index;i<end;i++){
    const point=raw[i],step=point-previous;
    if(step!==direction && ++turns>8)return false;
    previous=point;
    direction=step;
  }
  return true;
}

function exactPrecisionRing(raw,{index,len},vertices){
  const commands=new Float64Array(3*len+2);
  const first=raw[index];
  commands[0]=first&65535;
  commands[1]=first>>>16;
  for(let i=0;i<len;i++){
    const next=raw[index+(i+1)%len];
    commands[3*i+2]=1;
    commands[3*i+3]=next&65535;
    commands[3*i+4]=next>>>16;
  }
  return encodeRing(commands,vertices,[],null,0,true);
}
