let precisionModule;
function tracePrecision(input){
  const {w,h,options}=input;
  if(!options.precision)return;
  const {bytes,depth}=options.precision;
  try{
    precisionModule ??= new WebAssembly.Module(Uint8Array.from(atob(self.precisionWasm),ch=>ch.charCodeAt(0)));
    const e=new WebAssembly.Instance(precisionModule).exports;
    e.__wasm_call_ctors?.();
    const src=e.blood_alloc(bytes.byteLength,16)>>>0;
    if(!src)return;
    new Uint8Array(e.memory.buffer,src,bytes.byteLength).set(new Uint8Array(bytes));
    if(depth===8)return tracePrecisionRegions(e,src,bytes.byteLength,input,depth);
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

function tracePrecisionRegions(precision,src,length,{id,w,h,pixels,options},depth){
  const n=w*h,maxRegions=48,capacity=maxRegions*12;
  if(n>4194304 || w>4096 || h>4096)return;
  const labels=precision.blood_alloc(n,16)>>>0;
  const models=precision.blood_alloc(capacity*8,16)>>>0;
  const alpha=precision.blood_alloc(n,16)>>>0;
  if(!labels || !models || !alpha)return;
  const fit=depth===8?precision.kt8_outline_alpha:precision.kt16_outline_alpha;
  const result=fit(src,length,w,h,labels,n,models,capacity,alpha,n);
  const mixed=!!(result&512),covered=!!(result&256),count=result&255;
  if(count<1 || count>maxRegions)return;
  const values=new Float64Array(precision.memory.buffer,models,count*12);
  const groups=[],stops=[];
  for(let ink=1;ink<=count;ink++){
    const model=Array.from(values.subarray((ink-1)*12,ink*12));
    if(!model.every(Number.isFinite) || model.slice(4).some(v=>v<0 || v>65535))return;
    const axis=model.slice(0,4);
    const flat=axis.every(v=>v===0);
    if(!flat && axis[0]===axis[2] && axis[1]===axis[3])return;
    // Regression arithmetic can leave an opaque stop infinitesimally short.
    for(const i of [7,11])if(model[i]>65535-1e-7)model[i]=65535;
    const paint=[stops.length];
    stops.push(model.slice(4,8));
    if(!flat){
      paint.push(stops.length);
      stops.push(model.slice(8));
    }
    groups.push({ink,axis:flat?null:axis,paint,paths:[]});
  }
  if(stops.length===count)return;

  // Underpaint prevents seams where opaque paths meet. Translucent paint
  // needs separate masks to avoid blending one region over another.
  const separate=stops.some(stop=>stop[3]<65535);
  if(separate && n*count>64*1024*1024)return;
  const ids=new Uint8Array(precision.memory.buffer,labels,n);
  const remainder=mixed?traceMixedRemainder(id,w,h,pixels,options,ids):null;
  if(mixed && (!remainder || count+remainder.traced.shapes>maxRegions))return;
  if(remainder)options=remainder.options;
  const tolerance=.2+.5*(options.tolerance-.2);
  // Leave room for fitting and quantization to move both outlines.
  const exactMixed=mixed && tolerance+options.tolerance+.2>=4;
  const clearance=Math.max(2,Math.ceil(2*tolerance+.2));
  const contacts=separate && (!covered || depth===8) && !exactMixed?precisionContacts(ids,w,h,count,clearance):null;
  engine ??= new WebAssembly.Module(Uint8Array.from(atob(self.wasm),ch=>ch.charCodeAt(0)));
  const e=new WebAssembly.Instance(engine).exports;
  e.__wasm_call_ctors?.();
  const map=e.blood_alloc(n,16)>>>0;
  const ringCapacity=Math.min(1600000,Math.max(8192,n*8));
  const output=e.blood_alloc(4*ringCapacity,16)>>>0;
  if(!map || !output)return;
  const settings={...options,limit:13,compact:true,tolerance};
  let image=[map,0,map,0,map,0,0,0];
  if(covered){
    const source=e.blood_alloc(4*n,16)>>>0;
    const inks=e.blood_alloc(4*(count+1),16)>>>0;
    if(!source || !inks)return;
    const rgba=new Uint8Array(e.memory.buffer,source,4*n);
    rgba.fill(0);
    new Uint32Array(e.memory.buffer,inks,count+1).fill(0);
    // Edge shifts use source coverage, including outside pixels below 50%.
    const sourceAlpha=new Uint8Array(precision.memory.buffer,alpha,n);
    for(let p=0;p<n;p++)rgba[4*p+3]=sourceAlpha[p];
    image=[source,4*n,map,n,inks,count+1,w,0];
  }
  const vertices=[];
  let nodes=0,shapes=0,curves=0,loops=0;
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
      const {paths}=groups[separate?pass:ink-1];
      for(const shell of shells){
        let d='';
        for(const ring of [shell,...shell.children]){
          if(raw.buffer!==e.memory.buffer)raw=new Uint32Array(e.memory.buffer,output,size);
          const part=exact || (!covered && hasFewOrthogonalRuns(raw,ring))?exactPrecisionRing(raw,ring,vertices):
            fitRing(e,output+4*ring.index,ring.len,buffer,settings,image,vertices);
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
  if(groups.some(group=>!group.paths.length))return;
  let paper=background(ids,w,h);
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
  const combined=new Uint32Array(nodes+(traced?.nodes??0));
  combined.set(vertices);
  if(traced)combined.set(traced.vertices,nodes);
  if(remainder?.profile)self.postMessage({id,progress:'Detecting colors…',profile:remainder.profile});
  return {nodes:combined.length,shapes:shapes+(traced?.shapes??0),curves:curves+(traced?.curves??0),
    loops:loops+(traced?.loops??0),paper,vertices:combined,units:10,groups,precision:{stops,regions:true,...(depth===8?{bits:8}:{})}};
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
