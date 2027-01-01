'use strict';
// All per-image allocations, including Blood's scratch vectors, live in a
// fresh wasm instance. Reusing the module avoids recompiling on adjustments.
let engine;
class TraceError extends Error {}
class ComplexityError extends TraceError {}
function fitRing(e, ptr, len, buffer, options, image, vertices, plan, ring) {
  const args=[ptr,len,options.tolerance,+options.corners,buffer,7*len+2,...image];
  let size;
  if(plan?.cover){
    const n=plan.w*plan.h;
    size=e.kt_fit_relief(...args,plan.src,4*n,plan.cover,n,ring.ink,plan.relief);
  }else if(plan && plan.weighted!==false){
    size=e.kt_fit_weighted(...args,plan.src,4*plan.w*plan.h);
  }else size=e.kt_fit(...args);
  if (!size) throw new ComplexityError('A contour is too complex. Try fewer colors or increase speck removal.');
  if(plan && (size>=17 || ring.area<0 || ring.children.length))propose(e,plan,ring,buffer,size);
  const cmd = new Float64Array(e.memory.buffer, buffer, size);
  if(options.limit>12 && !options.mode)return encodeRing(cmd,vertices,[],null,0,!!plan || !!options.compact);
  if(vertices)for(let i=2;i<size;){
    i+=cmd[i]===1?3:7;
    const x=Math.max(0,Math.round(10*cmd[i-2])),y=Math.max(0,Math.round(10*cmd[i-1]));
    vertices.push(x+(y<<16));
  }
  const dec = x => Math.round(x*100)/100;
  let d = 'M'+dec(cmd[0])+' '+dec(cmd[1]);
  let nodes = 0, curves = 0;
  for (let i=2; i<size;) {
    nodes++;
    if (cmd[i++] === 1) {
      // The final straight side is already represented by Z.
      if (i+2 < size) d += 'L'+dec(cmd[i])+' '+dec(cmd[i+1]);
      i+=2;
    } else {
      curves++;
      d += 'C'+dec(cmd[i])+' '+dec(cmd[i+1])+' '+dec(cmd[i+2])+' '+dec(cmd[i+3])+' '+dec(cmd[i+4])+' '+dec(cmd[i+5]);
      i+=6;
    }
  }
  return {d: d+'Z', nodes, curves};
}

// Dense artwork uses relative integer coordinates in tenths of a pixel.
// Round absolute endpoints first so errors cannot accumulate along a path.
function encodeRing(cmd,vertices,cuts,boxes,drops,compact=true) {
  const quant = x => Math.round(10*x);
  let x=quant(cmd[0]),y=quant(cmd[1]),d='M'+x+' '+y,prev='',nodes=0,curves=0;
  const moveLength=d.length;
  let omit=null,closing=0;
  function emit(op,...args) {
    if(prev!==op)d+=op;
    for(let i=0;i<args.length;i++){
      if(args[i]>=0 && (i || prev===op)) d+=' ';
      d+=args[i];
    }
    prev=op;
  }
  for(let i=2,k=0;i<cmd.length;){
    let line=cmd[i]===1,j=i+(line?3:7),q=0;
    if(cuts[k]===i){
      if(boxes[drops+cuts[k+2]]){line=true;j=cuts[k+1];q=cuts[k+3]}
      k+=5;
    }
    let nx=quant(cmd[j-2]),ny=quant(cmd[j-1]),dx=nx-x,dy=ny-y;
    // Rounding to output units can align adjacent lines exactly. Skip
    // redundant endpoints without crossing a selected curve edit.
    while(compact && line && !q && cmd[j]===1 && cuts[k]!==j){
      const bx=quant(cmd[j+1]),by=quant(cmd[j+2]),sx=bx-nx,sy=by-ny;
      if(dx*sy!==dy*sx || dx*sx+dy*sy<0)break;
      nx=bx;ny=by;dx=nx-x;dy=ny-y;j+=3;
    }
    if(vertices)vertices.push(Math.max(0,nx)+(Math.max(0,ny)<<16));
    if(q){
      emit('q',q-1000-x,cuts[k-1]-1000-y,dx,dy);
      curves++;
    }else if(line){
      const from=d.length;
      if(j===cmd.length)closing=from;
      if(!dx)emit('v',dy);
      else if(!dy)emit('h',dx);
      else emit('l',dx,dy);
      if(compact && !closing && (!omit || d.length-from>omit.length)){
        omit={from,to:d.length,length:d.length-from,nx,ny,op:prev};
      }
    }else{
      const ax=10*cmd[i+1]-x,ay=10*cmd[i+2]-y,bx=10*cmd[i+3]-x,by=10*cmd[i+4]-y;
      // A cubic whose two implied quadratic handles nearly coincide
      // can be encoded as Q with less than 0.1 pixel displacement.
      const ex=1.5*(ax-bx)+.5*dx,ey=1.5*(ay-by)+.5*dy;
      if(ex*ex+ey*ey<4)emit('q',Math.round(.75*(ax+bx)-.25*dx),Math.round(.75*(ay+by)-.25*dy),dx,dy);
      else emit('c',Math.round(ax),Math.round(ay),Math.round(bx),Math.round(by),dx,dy);
      curves++;
    }
    nodes++;x=nx;y=ny;i=j;
  }
  // Z supplies the last straight side for free. Rotate a closed loop
  // only if starting just after another line produces a shorter string.
  if(omit && omit.length>d.length-(closing||d.length)){
    let tail=d.slice(omit.to);
    if(!/^[a-z]/.test(tail))tail=omit.op+tail.trimStart();
    const rotated='M'+omit.nx+' '+omit.ny+tail+d.slice(moveLength,omit.from);
    if(rotated.length<(closing||d.length))return {d:rotated+'Z',nodes,curves};
  }
  return {d:(closing?d.slice(0,closing):d)+'Z',nodes,curves};
}

// A hole belongs to the smallest enclosing positive loop in its own ink.
// Use the original pixel boundaries, before any curve fitting.
function contains(points, ring, x, y) {
  if (x<ring.left || x>ring.right || y<ring.top || y>ring.bottom) return false;
  let inside=false;
  for(let i=ring.index,j=i+ring.len-1; i<ring.index+ring.len; j=i++) {
    if (((points[i]>>>16)>y) !== ((points[j]>>>16)>y) && (points[i]&65535)>x) inside=!inside;
  }
  return inside;
}
function readRings(raw,peeled) {
  const layers=new Map();
  let longest=0, loops=0;
  for(let k=0;k<raw.length;) {
    const ink=raw[k++], len=raw[k++], index=k;
    if (++loops>95000 || len>1000000) throw new ComplexityError('Too much detail. Increase speck removal or use fewer colors.');
    longest=Math.max(longest,len);
    let area=0, left=Infinity, right=0, top=Infinity, bottom=0;
    for(let i=0;i<len;i++) {
      const x=raw[k+i]&65535, y=raw[k+i]>>>16;
      left=Math.min(left,x); right=Math.max(right,x);
      top=Math.min(top,y); bottom=Math.max(bottom,y);
      area+=x*((raw[k+(i+1)%len]>>>16)-y);
    }
    if(!layers.has(ink)) layers.set(ink,{shells:[], holes:[]});
    const ring={ink,index,len,left,right,top,bottom,area,children:[]};
    const layer=layers.get(ink);
    // Peeling visits one complete connected patch at a time, beginning
    // with its outer loop, followed by any holes in this patch.
    if(area>0)layer.shells.push(ring);
    else if(peeled)layer.shells.at(-1).children.push(ring);
    else layer.holes.push(ring);
    k+=len;
  }
  if(peeled)return {layers,longest,loops};
  for(const {shells,holes} of layers.values()) {
    const byArea=[...shells].sort((a,b)=>a.area-b.area);
    for(const hole of holes) {
      const x=(raw[hole.index]&65535)+0.5, y=(raw[hole.index]>>>16)-0.5;
      const owner=byArea.find(r=>r.area>=-hole.area && contains(raw,r,x,y));
      if(!owner) throw new TraceError('Could not place a hole in the outline. Try increasing speck removal.');
      owner.children.push(hole);
    }
  }
  return {layers,longest,loops};
}

function background(labels,w,h) {
  const counts=new Uint32Array(193);
  for(let x=0;x<w;x++){counts[labels[x]]++; counts[labels[(h-1)*w+x]]++}
  for(let y=0;y<h;y++){counts[labels[y*w]]++; counts[labels[(y+1)*w-1]]++}
  return counts.indexOf(Math.max(...counts));
}

function trace(input,report=()=>{}) {
  const {w,h,pixels,options}=input, n=w*h;
  if (!w || !h || n>4194304 || pixels.byteLength!==4*n) throw new TraceError('The image dimensions are invalid.');
  engine ??= new WebAssembly.Module(Uint8Array.from(atob(self.wasm),ch=>ch.charCodeAt(0)));
  const e=new WebAssembly.Instance(engine).exports;
  e.__wasm_call_ctors?.();
  function alloc(size) {
    const p=e.blood_alloc(size,16)>>>0;
    if(!p) throw new TraceError('There is not enough memory to trace this image.');
    return p;
  }
  const src=alloc(4*n), map=alloc(n), inks=alloc(193*4);
  new Uint8Array(e.memory.buffer,src,4*n).set(new Uint8Array(pixels));
  if(options.auto){
    const profile=['logo','compact','balanced','detail'][e.kt_profile(src,4*n)];
    Object.assign(options,options.profiles[profile]);
    report('Detecting colors…',profile);
  }
  let adjustment;
  if(options.retained!==undefined){
    const ptr=alloc(12);
    if(e.kt_budget_controls(options.retained,ptr,3)!==3)throw new TraceError('Invalid size target.');
    const [limit,smooth,noise]=new Uint32Array(e.memory.buffer,ptr,3);
    adjustment={limit,smooth,noise};
    Object.assign(options,adjustment,{tolerance:traceTolerance(smooth)});
  }
  let alpha,field,mask;
  if(!options.mode && !options.remove && options.simplify!==false && options.transparency!==false){
    const ptr=alloc(23*8);
    const len=e.kt_surface(src,4*n,w,+(options.limit>12 && options.shades!==false),ptr,23);
    if(len)field=Array.from(new Float64Array(e.memory.buffer,ptr,len));
  }
  if(!field && !options.mode && options.transparency!==false){
    const ptr=alloc(22*8),len=e.kt_opacity(src,4*n,w,ptr,22,map,n);
    if(len)alpha=Array.from(new Float64Array(e.memory.buffer,ptr,len));
    if(len>1 && len<=8){
      mask=traceMask(e,alloc,w,h,map,alpha,options,!!input.id);
      alpha=null;
    }
  }
  const colors=field?1:e.kt_segment(src,4*n,w,map,n,inks,193,options.limit,options.mode,options.threshold);
  if(field){
    const rgba=new Uint8Array(e.memory.buffer,src,4*n),ids=new Uint8Array(e.memory.buffer,map,n);
    for(let i=0;i<n;i++)ids[i]=+(rgba[4*i+3]>=128);
    new Uint32Array(e.memory.buffer,inks,2)[1]=field[5];
  }
  if(!colors) throw new TraceError('The image has no opaque pixels.');
  const palette=Array.from(new Uint32Array(e.memory.buffer,inks,colors+1),c=>'#'+c.toString(16).padStart(6,'0'));
  const paper=options.mode===0?background(new Uint8Array(e.memory.buffer,map,n),w,h):0;
  const skip=options.remove?paper:0;
  report('Tracing outlines…');
  const capacity=Math.min(colors>12?6400000:1600000,Math.max(8192,n*8)), output=alloc(capacity*4);
  const shade=colors>12 && options.shades!==false && typeof OffscreenCanvas!=='undefined';
  const owners=shade?alloc(4*n):0;
  if(shade) new Uint32Array(e.memory.buffer,owners,n).fill(0);
  const optimize=shade && options.simplify!==false;
  if(optimize && !options.remove && !mask && e.kt_bandable(src,4*n,w)){
    const sheet=blendSurface(e,alloc,w,h,src,inks,options,!!input.id);
    if(sheet){
      sheet.paper=paper;
      if(alpha?.[0]<255)sheet.opacity=alpha[0]/255;
      if(alpha?.length===22)addGlow(sheet,w,h,alpha);
      return sheet;
    }
  }
  let opaque=optimize;
  const sourceBytes=new Uint8Array(pixels);
  if(opaque)for(let i=3;i<sourceBytes.length;i+=4){
    if(sourceBytes[i]!==255){opaque=false;break}
  }
  const opaqueDetail=opaque && options.limit>128 && !options.remove;
  const extraSimplify=options.extraSimplify===true;
  if(opaqueDetail)e.kt_regularize(src,4*n,w,map,n,inks,colors+1,480,5);
  if(optimize)e.kt_join(src,4*n,w,map,n,inks,colors+1,skip);
  let paintModels;
  if(opaqueDetail){
    e.kt_edge_islands(src,4*n,w,map,n,colors,extraSimplify?24:8);
    const capacity=9*Math.floor(n/20),ptr=alloc(8*Math.max(1,capacity));
    const len=e.kt_merge_paint(src,4*n,w,map,n,colors,extraSimplify?8:1,14,ptr,capacity);
    if(len)paintModels={ptr,len};
  }
  const size=e.kt_art_rings(map,n,w,colors,options.noise,skip,output,capacity,owners,shade?n:0,src,4*n)>>>0;
  if(size===4294967295) throw new ComplexityError('Too many edges. Try fewer colors or increase speck removal.');
  if(!size) throw new TraceError('No visible shapes. Keep the background or adjust the threshold.');
  const {layers,longest,loops}=readRings(new Uint32Array(e.memory.buffer,output,size),colors>12);
  const buffer=alloc((longest*7+2)*8);
  const image=[src,4*n,map,n,inks,options.limit>12?193:13,options.mode===0?w:0,skip];
  let cover=0;
  if(opaqueDetail){
    cover=alloc(n);
    if(!e.kt_cover(map,n,w,cover,n))cover=0;
  }
  // In textured regions a low contrast edge may be a brush stroke.
  // Limit curve displacement as shallow ridges and valleys become common.
  const texture=cover && !extraSimplify ? e.kt_texture(src,4*n,w) : 0;
  const relief=Math.max(0,Math.min(1,2-.012*texture));
  const plan=optimize ? {w,h,src,opaque,cover,extraSimplify,relief,boxes:[],tmp:alloc(36*longest),capacity:9*longest} : null;
  // Native dots are confined to single-ink paths with original alpha.
  // Regional paint refinement needs ordinary path commands throughout.
  const dots=colors===1 && !options.mode && options.limit<=12 && !field && !mask && (!alpha || (alpha.length===1 && alpha[0]===255)) && !options.remove;
  function fit(capture) {
    const vertices=capture && input.id ? [] : null;
    let nodes=0, curves=0, shapes=0;
    const groups=[];
    for(const [ink,{shells}] of layers) {
      const paths=[];
      for(const shell of shells) {
        const diameter=shell.right-shell.left;
        if(dots && !shell.children.length && diameter===shell.bottom-shell.top &&
           e.kt_round_dot(src,4*n,w,shell.left,shell.top,diameter)){
          const r=diameter/2;
          paths.push({cx:shell.left+r,cy:shell.top+r,r});
          shapes++;
          continue;
        }
        const first=nodes, prior=curves;
        let d='';
        for(const ring of [shell,...shell.children]) {
          const part=fitRing(e, output+ring.index*4, ring.len, buffer, options, image, vertices, capture && plan, ring);
          if(ring.edit?.cuts.length)shell.offer=true;
          d+=part.d; nodes+=part.nodes; curves+=part.curves;
          if(nodes>730000) throw new ComplexityError('The SVG would be too large. Try fewer colors or increase speck removal.');
        }
        if(capture && shade)Object.assign(shell,{first,nodes:nodes-first,curves:curves-prior});
        shapes++;
        paths.push(d);
      }
      groups.push({ink,color:palette[ink],paths,start:shapes-paths.length+1});
    }
    if(colors>12) groups.reverse();
    return {groups,vertices:vertices?Uint32Array.from(vertices):null,units:options.limit>12 && !options.mode?10:1, nodes, curves, shapes, loops, paper, palette};
  }
  report('Fitting curves…');
  let result=fit(!shade);
  if(shade) {
    report('Refining edges…');
    image[0]=raster(e,alloc,w,h,result.groups);
    e.kt_correct(src,4*n,image[0],4*n);
    result=fit(true);
    result.extraSimplifyAvailable=opaqueDetail;
    report('Refining shading…');
    if(plan)for(const g of result.groups)g.cache=g.paths.map(d=>new Path2D(d));
    result.compact=!!plan;
    result.gradients=refineColors(e,alloc,w,h,src,owners,result.shapes,result.groups,!!plan,paintModels);
    if(plan && result.gradients){
      report('Measuring fine details…');
      simplify(e,alloc,w,h,src,owners,result,layers,plan);
    }
    for(const g of result.groups)delete g.cache;
  }
  if(field){
    const stops=[];
    for(let i=5;i<field.length;i+=2)stops.push([field[i],field[i+1]/255]);
    result.gradients=new Map([[1,[...field.slice(1,5),stops[0][0],stops.at(-1)[0],field[0],stops]]]);
    result.groups[0].shades=result.groups[0].paths.map(()=>1);
    result.groups[0].field=1;
  }
  if(mask){
    if(result.vertices){
      const combined=new Uint32Array(result.nodes+mask.nodes);
      combined.set(result.vertices);
      combined.set(mask.vertices,result.nodes);
      result.vertices=combined;
    }
    result.mask={paths:mask.paths,shades:mask.shades};
    result.nodes+=mask.nodes;
    result.curves+=mask.curves;
    result.shapes+=mask.paths.length;
    result.loops+=mask.loops;
  }
  if(alpha){
    if(alpha[0]<255)result.opacity=alpha[0]/255;
    if(alpha.length===22 && !options.remove)addGlow(result,w,h,alpha);
  }
  if(adjustment)result.adjustment=adjustment;
  else if(opaque && !options.remove && options.limit===32 && n>=65536 && result.nodes>=4096 &&
          e.kt_texture(src,4*n,w)>=25)result.denseTexture=true;
  return result;
}

// Trace grey levels separately from pigment. One luminance mask on the
// composite keeps the overpaint opaque inside, even across colour groups.
function traceMask(e,alloc,w,h,ids,levels,options,capture) {
  const capacity=64*(w+h)+32;
  const output=alloc(capacity*4);
  const size=e.kt_rings(ids,w*h,w,levels.length-1,1,0,output,capacity,0,0)>>>0;
  if(size===4294967295)throw new ComplexityError('Too much detail in transparent areas.');
  const raw=new Uint32Array(e.memory.buffer,output,size);
  const {layers,longest,loops}=readRings(raw,false);
  const buffer=alloc((longest*7+2)*8);
  const units=options.limit>12?10:1;
  const vertices=capture?[0,w*10,10*w+(10*h<<16),10*h<<16]:null;
  const paths=['M0 0H'+w*units+'V'+h*units+'H0Z'],shades=[levels[0]];
  let nodes=4,curves=0;
  for(const [ink,{shells}] of layers){
    for(const s of shells){
      let d='';
      for(const ring of [s,...s.children]){
        const part=fitRing(e,output+4*ring.index,ring.len,buffer,options,[ids,0,ids,0,ids,0,0,0],vertices);
        d+=part.d;
        nodes+=part.nodes;
        curves+=part.curves;
      }
      paths.push(d);
      shades.push(levels[ink]);
    }
  }
  return {paths,shades,nodes,curves,loops:loops+1,vertices};
}

// Project the entire overlap stripe, including every ink that still
// relies on the base paint. Join touching padded intervals into groups.
function bandIntervals(ids,w,count,padding) {
  const ranges=Array.from({length:count},(_,i)=>({left:w,right:0,ink:i+1}));
  for(let i=0;i<ids.length;i++){
    const ink=ids[i];
    if(!ink)continue;
    const x=i%w,range=ranges[ink-1];
    range.left=Math.min(range.left,x);
    range.right=Math.max(range.right,x+1);
  }
  const groups=[];
  for(const {left,right,ink} of ranges.sort((a,b)=>a.left-b.left)){
    if(left>=right)continue;
    const start=left-padding,end=right+padding,last=groups.at(-1);
    if(last && start<=last.right){
      last.right=Math.max(last.right,end);
      last.inks.push(ink);
    }else groups.push({left:start,right:end,inks:[ink]});
  }
  return groups;
}

// Keep each original paint unchanged across its own padded extent.
// A transition between profiles is visible only in the empty gap.
function joinBandProfiles(intervals,profiles) {
  const base=profiles.get(1),store=[];
  const baseLeft=base[0][0];
  const append=(x,c)=>{
    if(store.length>=2 && store.at(-2)[1]===c && store.at(-1)[1]===c)store.at(-1)[0]=x;
    else store.push([x,c]);
  };
  for(let i=0;i<intervals.length;i++){
    const {left,right,inks}=intervals[i];
    const own=inks.length===1 && inks[0]!==1 && profiles.get(inks[0]);
    const stops=own || (inks.includes(1)?base:null);
    const solid=left<baseLeft?base[0][1]:base.at(-1)[1];
    if(i>0)append(left,stops?stops[0][1]:solid);
    if(stops)for(const [x,c] of stops)append(x,c);
    if(i+1<intervals.length)append(right,stops?stops.at(-1)[1]:solid);
  }
  return store;
}

// Measure the alpha mask by itself, using the same tenths-of-a-pixel
// path and even-odd fill as the exported SVG.
function sheetOutline(e,alloc,w,h,src,mask,inks,output,capacity,options,capture) {
  const pixels=w*h;
  const size=e.kt_rings(mask,pixels,w,13,1,0,output,capacity,0,0)>>>0;
  if(!size || size===4294967295)return;
  const {layers,longest}=readRings(new Uint32Array(e.memory.buffer,output,size),true);
  const shells=layers.get(1)?.shells;
  if(!shells?.length)return;
  const rings=shells.flatMap(s=>[s,...s.children]);
  const buffer=alloc(8*(7*longest+2)),source=[src,4*pixels,mask,pixels,inks,193,w,0];
  function collect(make) {
    const vertices=capture?[]:null;
    let d='',nodes=0,curves=0;
    for(const ring of rings){
      const part=make(ring,vertices);
      d+=part.d;nodes+=part.nodes;curves+=part.curves;
    }
    return {d,nodes,curves,vertices,loops:rings.length};
  }
  function fit(tolerance,plan=null) {
    const settings={...options,compact:true,tolerance};
    return collect((ring,vertices)=>fitRing(e,output+4*ring.index,ring.len,buffer,settings,source,vertices,plan,ring));
  }
  const base=fit(options.tolerance);
  if(options.limit<=128 || base.nodes<16 || base.nodes>20000)return base;
  const ctx=new OffscreenCanvas(w,h).getContext('2d',{willReadFrequently:true});
  if(!ctx)return base;
  ctx.scale(.1,.1);
  function render(d){
    ctx.clearRect(0,0,10*w,10*h);
    ctx.fill(new Path2D(d),'evenodd');
    return ctx.getImageData(0,0,w,h).data;
  }
  const original=render(base.d);
  function compare(a,b,left=0,top=0,right=w,bottom=h){
    const rgba=new Uint8Array(e.memory.buffer,src,4*pixels);
    let loss=0;
    for(let y=top;y<bottom;y++)for(let x=left;x<right;x++){
      const i=4*(y*w+x)+3;
      if(a[i]===b[i])continue;
      const added=Math.abs(b[i]-rgba[i])-Math.abs(a[i]-rgba[i]);
      // Guard the worst local change as well as the total alpha error.
      if(added>84 || Math.abs(b[i]-a[i])>128)return Infinity;
      loss+=added;
    }
    return loss;
  }
  let best=base,reference=original,tolerance=options.tolerance;
  for(const candidate of [.65,.45,.32,.27,.245,.225]){
    if(candidate<=options.tolerance)continue;
    const trial=fit(candidate);
    if(trial.nodes>=best.nodes)continue;
    const alpha=render(trial.d);
    if(compare(original,alpha)>0)continue;
    best=trial;reference=alpha;tolerance=candidate;
  }
  const plan={w,h,src,weighted:false,boxes:[],tmp:alloc(36*longest),capacity:9*longest};
  const fitted=fit(tolerance,plan);
  if(!plan.boxes.length)return best;
  const boxes=Uint32Array.from(plan.boxes);
  function shorten() {
    return collect((ring,vertices)=>ring.edit
      ? encodeRing(ring.edit.cmd,vertices,ring.edit.cuts,boxes,0)
      : fitRing(e,output+4*ring.index,ring.len,buffer,{...options,compact:true,tolerance},source,vertices));
  }
  // A corner that fits better can pay for a small loss elsewhere.
  // Local peak and full-mask checks remain independent.
  for(const allowance of [18,6,0]){
    const alpha=render(shorten().d);
    for(let i=0;i<boxes.length;i+=5){
      if(boxes[i+4] && compare(reference,alpha,boxes[i],boxes[i+1],boxes[i+2],boxes[i+3])>allowance*boxes[i+4]){
        boxes[i+4]=0;
      }
    }
    const trial=shorten();
    if(trial.nodes<fitted.nodes && compare(original,render(trial.d))<=0)return trial;
  }
  return best;
}

// Horizontal gradients overlap by one sampling interval. A shared
// opacity mask interpolates vertically. Internal colour boundaries use
// their own paths, while the silhouette and its holes are traced once.
function blendSurface(e,alloc,w,h,src,inks,options,capture) {
  const [step,stopTolerance]=options.limit<=32?[32,4]:options.limit<=128?[26,3.2]:[28,3.45];
  const guard=4, pixels=w*h, stripes=2*step*w;
  const mask=alloc(pixels),ids=alloc(stripes);
  const capacity=Math.max(8192,Math.min(pixels*6,1600000));
  const output=alloc(capacity*4),samples=alloc(16*w);
  const silhouette=new Uint8Array(e.memory.buffer,mask,pixels);
  const image=new Uint8Array(e.memory.buffer,src,4*pixels);
  for(let i=0;i<pixels;i++)silhouette[i]=+(image[4*i+3]>=128);
  const vertices=capture?[]:null,gradients=new Map();
  let nodes=0,loops=0,curves=0,buf=0,allocated=0,stops=0;
  function geometry(ptr,n,count,y,absorbed) {
    const size=e.kt_rings(ptr,n,w,Math.max(13,count),1,0,output,capacity,0,0)>>>0;
    if(!size||size===4294967295)return;
    const raw=new Uint32Array(e.memory.buffer,output,size);
    const {layers,longest}=readRings(raw,true);
    if(longest>allocated){allocated=longest;buf=alloc(8*(7*longest+2))}
    const paths=new Map();
    // Coalesce collinear endpoints and choose the shortest implicit close
    // on these rings too, without changing their fitting tolerance.
    const fit={...options,compact:true,tolerance:Math.max(.95,options.tolerance)};
    const source=[ptr,0,ptr,0,inks,0,0,0];
    for(const [ink,{shells}] of layers){
      if(ink===1||absorbed?.has(ink))continue;
      let d='';
      for(const shell of shells)for(const ring of [shell,...shell.children]){
        const address=output+4*ring.index;
        if(y){
          const pts=new Uint32Array(e.memory.buffer,address,ring.len);
          for(let i=0;i<pts.length;i++)pts[i]+=y<<16;
        }
        const part=fitRing(e,address,ring.len,buf,fit,source,vertices);
        d+=part.d;nodes+=part.nodes;curves+=part.curves;loops++;
      }
      paths.set(ink,d);
    }
    return paths;
  }
  const outline=sheetOutline(e,alloc,w,h,src,mask,inks,output,capacity,options,capture);
  if(!outline || outline.nodes>20000)return;
  const clip=outline.d;
  nodes=outline.nodes;curves=outline.curves;loops=outline.loops;
  if(vertices)for(const v of outline.vertices)vertices.push(v);
  const group={ink:1,color:null,paths:[],shades:[],rows:[]};
  const paint=(path,fill)=>{group.paths.push(path);group.shades.push(fill)};
  // The normalized unit square is the reusable mask path.
  if(vertices)vertices.push(0,10,10+(10<<16),10<<16);
  nodes+=4;loops++;
  // A verified bilinear surface needs just the two horizontal gradients
  // at its top and bottom, even if the silhouette contains holes.
  const quad=e.kt_bilinear(src,pixels*4,w,samples,4)===4;
  if(quad){
    const c=new Uint32Array(e.memory.buffer,samples,4);
    group.color='#'+c[0].toString(16).padStart(6,'0');
    for(let i=0;i<2;i++){
      group.rows.push([i,i===1]);
      gradients.set(i+1,[.5,0,w-.5,0,c[2*i],c[2*i+1],0]);
      paint('M0 0H'+w*10+'V'+h*10+'H0Z',i+1);
      if(vertices)vertices.push(0,w*10,w*10+(h*10<<16),h*10<<16);
      nodes+=4;loops++;
    }
  }
  for(let y=0;!quad && y<h+step;y+=step){
    const lo=Math.max(0,y-step),hi=Math.min(h,y+step),n=(hi-lo)*w;
    const address=src+4*lo*w;
    // If just one scanline remains, the previous row already covers it.
    if(n<=w && y>=h)break;
    const count=e.kt_band(address,4*n,w,ids,n);
    if(count===0){
      const visible=new Uint8Array(e.memory.buffer,mask+lo*w,n).includes(1);
      if(visible)return;
      continue;
    }
    if(count>32)return;
    const getProfile=ink=>{
      const args=[address,4*n,ids,n,w,Math.min(y,hi-1)-lo,ink,stopTolerance,samples,2*w];
      const len=options.limit>128?e.kt_band_stops(...args,.23):e.kt_stops(...args);
      const pairs=new Float64Array(e.memory.buffer,samples,len),profile=[];
      for(let j=0;j<len;j+=2)profile.push([pairs[j],pairs[j+1]]);
      return profile;
    };
    const base=getProfile(1);
    if(!base.length)return;
    const profiles=new Map([[1,base]]);
    const absorbs=new Set();
    let underpaint=base;
    const flat=profile=>profile.every(([,c])=>c===profile[0][1]);
    if(count>1){
      const padding=Math.ceil(3+2*Math.max(.5,options.tolerance));
      const intervals=bandIntervals(new Uint8Array(e.memory.buffer,ids,n),w,count,padding);
      for(const {inks:[ink,...rest]} of intervals){
        if(ink===1 || rest.length)continue;
        const profile=getProfile(ink);
        if(!profile.length)return;
        profiles.set(ink,profile);
        absorbs.add(ink);
      }
      if(absorbs.size){
        const joined=joinBandProfiles(intervals,profiles);
        // Do not turn a set of solid fills into a new paint server.
        if(flat(joined) || [...profiles.values()].some(p=>!flat(p)))underpaint=joined;
        else absorbs.clear();
      }
    }
    const paths=count>1+absorbs.size?geometry(ids,n,count,lo,absorbs):new Map();
    if(!paths||nodes>30000)return;
    group.rows.push([group.paths.length,y>0]);
    group.color??='#'+base[0][1].toString(16).padStart(6,'0');
    for(let ink=1;ink<=count;ink++){
      if(absorbs.has(ink))continue;
      let d=paths.get(ink);
      if(ink===1){
        // Extend the underpaint past the next fully opaque row to avoid
        // fractional-pixel seams when the SVG is scaled down.
        const x=10*w,a=10*(y-step),b=10*(y+step+guard);
        d='M0 '+a+'H'+x+'V'+b+'H0Z';
        if(vertices)vertices.push(Math.max(0,a)<<16,x+(Math.max(0,a)<<16),x+(Math.min(10*h,b)<<16),Math.min(10*h,b)<<16);
        nodes+=4;loops++;
      }
      if(!d)continue;
      const profile=ink===1?underpaint:profiles.get(ink)??getProfile(ink);
      if(!profile.length)return;
      const [x0,first]=profile[0], [x1,last]=profile.at(-1);
      if(flat(profile)){paint(d,'#'+first.toString(16).padStart(6,'0'));continue}
      const id=gradients.size+1,entries=profile.map(([x,c])=>[c,1,(x-x0)/(x1-x0)]);
      gradients.set(id,[x0,0,x1,0,first,last,0,entries]);
      paint(d,id);stops+=entries.length;
      if(stops>7500 || gradients.size>350)return;
    }
  }
  if(!group.paths.length)return;
  return {groups:[group],vertices:vertices?Uint32Array.from(vertices):null,units:10,compact:true,clip,
    nodes,loops,curves,fade:quad?1-.5/h:step/(2*step+guard),fadeStart:quad?.5/h:0,
    paper:0,shapes:group.paths.length+2,gradients};
}

function addGlow(result,w,h,alpha) {
  const x=w*result.units,y=h*result.units;
  const stops=[];
  for(let i=4;i<20;i+=2)stops.push([alpha[i],alpha[i+1]/255]);
  const [,cx,cy,radius]=alpha;
  result.gradients??=new Map();
  result.gradients.set(0,[cx,cy,0,radius,stops[0][0],stops.at(-1)[0],1,stops,alpha.slice(20)]);
  result.groups.unshift({ink:0,color:'#'+stops[0][0].toString(16).padStart(6,'0'),
    paths:['M0 0H'+x+'V'+y+'H0Z'],shades:[0],field:0});
  result.shapes++;
  result.loops++;
  if(result.vertices){
    const v=new Uint32Array(result.nodes+4);
    v.set(result.vertices);
    v.set([0,10*w,10*w+(10*h<<16),10*h<<16],result.nodes);
    result.vertices=v;
  }
  result.nodes+=4;
}

// Browser rasterization is the same operation used to display the final SVG.
// Blood estimates how much of the remaining error belongs to each patch.
function raster(e,alloc,w,h,groups,shades=0,buffer=0) {
  const c=new OffscreenCanvas(w,h),ctx=c.getContext('2d',{willReadFrequently:true});
  if(!ctx)throw new TraceError('Could not measure the colors. Turn off local shading.');
  ctx.scale(.1,.1);
  const n=w*h,rgba=buffer||alloc(4*n);
  const table=shades && new Uint32Array(e.memory.buffer,shades);
  for(const g of groups) {
    ctx.fillStyle=g.color;
    for(let i=0;i<g.paths.length;i++){
      if(table)ctx.fillStyle='#'+table[g.start+i].toString(16).padStart(6,'0');
      ctx.fill(g.cache?.[i] || new Path2D(g.paths[i]),'evenodd');
    }
  }
  new Uint8Array(e.memory.buffer,rgba,4*n).set(ctx.getImageData(0,0,w,h).data);
  return rgba;
}
function refineColors(e,alloc,w,h,src,owners,shapes,groups,repeat,paintModels) {
  const n=w*h,rgba=raster(e,alloc,w,h,groups),colors=alloc(4*(shapes+1));
  const table=new Uint32Array(e.memory.buffer,colors,shapes+1);
  for(const g of groups)table.fill(parseInt(g.color.slice(1),16),g.start,g.start+g.paths.length);
  if(!e.kt_refine(src,4*n,rgba,4*n,owners,n,colors,shapes+1))return;
  // A second pass compensates for partial coverage along thin edges.
  if(repeat){
    raster(e,alloc,w,h,groups,colors,rgba);
    e.kt_refine(src,4*n,rgba,4*n,owners,n,colors,shapes+1);
  }
  const capacity=8*Math.floor(n/180);
  const buffer=alloc(8*Math.max(1,capacity));
  const size=(repeat?e.kt_blends:e.kt_gradients)(src,4*n,owners,n,colors,shapes+1,w,buffer,capacity);
  const ramps=new Float64Array(e.memory.buffer,buffer,size);
  const gradients=new Map();
  for(let i=0;i<size;i+=8)gradients.set(ramps[i],Array.from(ramps.slice(i+1,i+8)));
  if(paintModels){
    // Anchor each pre-trace fit to its final shape. A peel can combine
    // islands via underpaint. Only use the fit with the tested footprint.
    const ids=new Uint32Array(e.memory.buffer,owners,n),counts=new Uint32Array(shapes+1);
    for(const id of ids)counts[id]++;
    const models=new Float64Array(e.memory.buffer,paintModels.ptr,paintModels.len);
    for(let i=0;i<models.length;i+=9){
      const id=ids[models[i]];
      if(id && counts[id]===models[i+1])gradients.set(id,Array.from(models.slice(i+2,i+9)));
    }
  }
  const result=new Uint32Array(e.memory.buffer,colors,shapes+1);
  for(const g of groups)g.shades=g.paths.map((_,i)=>gradients.has(g.start+i)
    ?(g.start+i):'#'+result[g.start+i].toString(16).padStart(6,'0'));
  return gradients;
}

// Match the SVG paint server including its quantized coordinates and stops.
function paint(ctx,shade,ramp) {
  if(!ramp)return shade;
  const [x,y,a,b]=ramp.slice(0,4).map(n=>Math.round(n*10));
  const radial=ramp[6] && b>0;
  const gradient=radial ? ctx.createRadialGradient(x,y,0,x,y,b) : ctx.createLinearGradient(x,y,a,b);
  const hex=v=>'#'+v.toString(16).padStart(6,'0');
  gradient.addColorStop(radial?Number((a/b).toFixed(4)):0,hex(ramp[4]));
  gradient.addColorStop(1,hex(ramp[5]));
  return gradient;
}

function simplify(e,alloc,w,h,src,owners,result,layers,plan) {
  // The first slots match the patch IDs in owners. The remaining ones
  // are independent line/curve replacements in the same box format.
  const size=4*w*h, drops=5*(result.shapes+1),count=drops+plan.boxes.length;
  const base=alloc(size),trial=alloc(size),data=alloc(count*4);
  let boxes=new Uint32Array(e.memory.buffer,data,count);
  boxes.fill(0,0,drops);
  boxes.set(plan.boxes,drops);
  const ctx=new OffscreenCanvas(w,h).getContext('2d',{willReadFrequently:true});
  ctx.scale(.1,.1);
  const paths=[];
  for(const g of result.groups) {
    const shells=layers.get(g.ink).shells;
    for(let i=0;i<shells.length;i++){
      const s=shells[i],id=g.start+i;
      if(!s.children.length && s.area<=16 && !result.gradients.has(id)){
        boxes.set([Math.max(0,s.left-1),Math.max(0,s.top-1),Math.min(w,s.right+1),Math.min(h,s.bottom+1),s.nodes],5*id);
      }
      paths.push([id,s,g.cache[i],paint(ctx,g.shades[i],result.gradients.get(id))]);
    }
  }
  function draw(target,shorten,remove,shapes=paths) {
    ctx.clearRect(0,0,w*10,h*10);
    for(const [id,s,path,fill] of shapes){
      if(remove && boxes[5*id+4])continue;
      ctx.fillStyle=fill;
      const d=shorten && s.offer ? edited(s,boxes,drops) : null;
      ctx.fill(d?new Path2D(d.d):path,'evenodd');
    }
    new Uint8Array(e.memory.buffer,target,size).set(ctx.getImageData(0,0,w,h).data);
  }
  draw(base,false,false);
  draw(trial,false,true);
  e.kt_select(src,size,base,size,trial,size,owners,w*h,w,data,drops,0);
  // Recheck the surviving subset. Restoring one foreground detail can
  // change the visible edge of a different trial in an adjacent patch.
  let kept=0,stable=false;
  for(let pass=0;pass<2;pass++){
    draw(trial,true,true);
    const next=e.kt_select(src,size,base,size,trial,size,owners,w*h,w,data,count,plan.opaque?2:1);
    stable=next===kept && next!==0;
    kept=next;
    if(!kept)break;
  }
  if(plan.opaque && plan.cover){
    const fixed=[],extra=[],removed=[];
    for(const [id,s,path,fill] of paths){
      const slot=5*id+4;
      if(boxes[slot]){
        removed.push(slot);
        boxes[slot]=0;
        continue;
      }
      const d=s.offer && edited(s,boxes,drops);
      fixed.push([id,s,d?new Path2D(d.d):path,fill]);
      if(boxes[slot-2])extra.push([slot,d?d.nodes:s.nodes]);
    }
    if(extra.length){
      const normal=stable?trial:base, candidate=stable?base:trial;
      if(!stable)draw(normal,false,false,fixed);
      for(const [slot,nodes] of extra)boxes[slot]=nodes;
      draw(candidate,false,true,fixed);
      let accepted=0;
      // Shrink the remaining selection before falling back to the fixed curves.
      for(const budget of plan.extraSimplify?[8,6,4]:[1]){
        const picked=e.kt_select_drops(src,size,normal,size,candidate,size,owners,w*h,w,data,drops,budget,48,20);
        // Sorting candidates can grow the Wasm heap and detach earlier views.
        if(boxes.buffer!==e.memory.buffer)boxes=new Uint32Array(e.memory.buffer,data,count);
        if(!picked)break;
        draw(candidate,false,true,fixed);
        // Restoring one foreground detail may expose a nearby antialiased edge.
        let checked=picked;
        for(let pass=0;pass<3;pass++){
          const before=checked;
          checked=e.kt_verify_drops(src,size,normal,size,candidate,size,w,data,drops,48,20);
          if(!checked || checked===before)break;
          draw(candidate,false,true,fixed);
        }
        if(!checked)break;
        if(e.kt_check_drops(src,size,normal,size,candidate,size,w,48,20)){
          accepted=checked;
          break;
        }
      }
      if(!accepted)for(const [slot] of extra)boxes[slot]=0;
      kept+=accepted;
    }
    for(const slot of removed)boxes[slot]=1;
  }
  if(!kept)return;
  let end=0;
  const vertices=result.vertices && new Uint32Array(result.nodes+plan.boxes.length/5);
  for(const g of result.groups) {
    const shells=layers.get(g.ink).shells;
    let kept=0;
    for(let i=0;i<shells.length;i++) {
      const s=shells[i];
      if(boxes[5*(g.start+i)+4]){
        result.nodes-=s.nodes;
        result.curves-=s.curves;
        result.loops--;
        result.shapes--;
        continue;
      }
      const next=s.offer && edited(s,boxes,drops,vertices?[]:null);
      if(next){
        result.nodes+=next.nodes-s.nodes;
        result.curves+=next.curves-s.curves;
        if(vertices)vertices.set(next.vertices,end);
        end+=next.nodes;
      }else{
        if(vertices)vertices.set(result.vertices.subarray(s.first,s.first+s.nodes),end);
        end+=s.nodes;
      }
      g.paths[kept]=next?next.d:g.paths[i];
      g.shades[kept++]=g.shades[i];
    }
    g.paths.length=g.shades.length=kept;
  }
  result.groups=result.groups.filter(g=>g.paths.length);
  if(vertices)result.vertices=vertices.slice(0,end);
}

function propose(e,plan,ring,buffer,size) {
  const n=e.kt_chords(buffer,size,plan.tmp,plan.capacity);
  // A compound path may need to replay an unchanged hole or shell.
  if(!n && ring.area>0 && !ring.children.length)return;
  const offers=new Uint32Array(e.memory.buffer,plan.tmp,n);
  const cuts=[];
  for(let i=0;i<n;i+=9) {
    cuts.push(offers[i],offers[i+1],plan.boxes.length+4,offers[i+7],offers[i+8]);
    plan.boxes.push(offers[i+2],offers[i+3],Math.min(plan.w,offers[i+4]),Math.min(plan.h,offers[i+5]),offers[i+6]);
  }
  ring.edit={cmd:new Float64Array(e.memory.buffer,buffer,size).slice(),cuts};
}

function edited(s,boxes,drops,vertices=null) {
  const rings=[s,...s.children];
  if(!rings.some(r=>{
    const {cuts}=r.edit;
    for(let i=2;i<cuts.length;i+=5)if(boxes[drops+cuts[i]])return true;
    return false;
  }))return null;
  let d='',nodes=0,curves=0;
  for(const ring of rings){
    const {cmd,cuts}=ring.edit;
    const part=encodeRing(cmd,vertices,cuts,boxes,drops);
    d+=part.d;
    nodes+=part.nodes;curves+=part.curves;
  }
  return {d,nodes,curves,vertices};
}

self.onmessage=({data})=>{
  try {
    const result=/* precision: tracePrecision(data) ||  */trace(data,(progress,profile)=>self.postMessage({id:data.id,progress,profile}));
    separateForks(result);
    self.postMessage({id:data.id,...result},result.vertices?[result.vertices.buffer]:[]);
  }
  catch(err) {
    const error=err instanceof TraceError?err.message:'Could not trace the image. Try fewer details.';
    self.postMessage({id:data.id,error,tooComplex:err instanceof ComplexityError || err instanceof WebAssembly.RuntimeError});
  }
};

// Decode only closed, single-ring paths produced by fitRing and encodeRing.
function forkEdges(d) {
  if(typeof d!=='string'||d.length>5000||!/^M[\d. ,LlHhVvCcQq-]+Z$/.test(d))return;
  const tokens=d.slice(1,-1).match(/[A-Za-z]|-?\d*\.?\d+/g);
  let p=[+tokens[0],+tokens[1]],op;
  const edges=[],first=p;
  for(let i=2;i<tokens.length;){
    if(isNaN(tokens[i]))op=tokens[i++];
    const key=op?.toLowerCase(), count={h:1,v:1,l:2,q:4,c:6}[key];
    if(!count||i+count>tokens.length)return;
    const poly=[p],rel=op===key;
    if(count===1){
      const axis=key==='h'?0:1, q=p.slice();
      q[axis]=+tokens[i++]+(rel?p[axis]:0);
      poly.push(q);
    }else for(let j=0;j<count;j+=2){
      poly.push([+tokens[i++]+(rel?p[0]:0),+tokens[i++]+(rel?p[1]:0)]);
    }
    edges.push(poly);
    p=poly.at(-1);
  }
  if(p[0]!==first[0]||p[1]!==first[1])edges.push([p,first]);
  return edges;
}

function forkPoint(poly,t){
  while(poly.length>1)poly=poly.slice(1).map(([x,y],i)=>[
    poly[i][0]*(1-t)+x*t,poly[i][1]*(1-t)+y*t
  ]);
  return poly[0];
}

function forkPlan(d,units,wasm,budget,multiInk) {
  const edges=forkEdges(d);
  if(!edges||edges.length<5)return;
  const pts=edges.flat(), xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);
  const x0=Math.floor(Math.min(...xs)/units)-2,y0=Math.floor(Math.min(...ys)/units)-2;
  const w=Math.ceil(Math.max(...xs)/units)-x0+2,h=Math.ceil(Math.max(...ys)/units)-y0+2,n=w*h;
  if(Math.min(w,h)<20||Math.max(w,h)>1024||n>budget.left)return;
  budget.left-=n;
  const ctx=new OffscreenCanvas(w,h).getContext('2d',{willReadFrequently:true});
  ctx.setTransform(1/units,0,0,1/units,-x0,-y0);
  const path=new Path2D(d);
  ctx.fill(path,'evenodd');
  const rgba=ctx.getImageData(0,0,w,h).data;
  let area=0;
  for(let i=3;i<rgba.length;i+=4)area+=+(rgba[i]>=128);
  if(area>n*.49||area<60)return;
  const e=new WebAssembly.Instance(wasm).exports;
  e.__wasm_call_ctors?.();
  const ptr=e.blood_alloc(n,16);
  if(!ptr)return;
  const mask=new Uint8Array(e.memory.buffer,ptr,n);
  for(let i=0;i<n;i++)mask[i]=+(rgba[4*i+3]>=128);
  if(!e.kt_thin(ptr,n,w))return;
  const skeleton=new Uint8Array(e.memory.buffer,ptr,n);
  const tips=[],junctions=[];
  let length=0;
  for(let i=0;i<n;i++)if(skeleton[i]){
    length++;
    const runs=e.kt_runs(ptr,n,w,i);
    if(runs===2||runs===0)continue;
    const p=[(x0+i%w+.5)*units,(y0+Math.floor(i/w)+.5)*units];
    (runs===1?tips:junctions).push(p);
  }
  if(!junctions.length||tips.length<3||tips.length>8||junctions.length>128)return;
  const scale=units*area/length;
  // Peel one terminal pair at a time. Never commit a partial network.
  function partition(outline,ends,branches){
    if(ends.length===3)return sector(outline,ends,branches);
    const choice=chooseFork(ends,branches,scale);
    if(!choice)return;
    const {hub,pair,next,remaining}=choice;
    if(pair.length!==2||pair[0]===pair[1]||!pair.every(p=>ends.includes(p)))return;
    const cut=sector(outline,[...pair,next],[hub]);
    if(!cut)return;
    const trunk=cut.parts.filter(p=>ctx.isPointInPath(new Path2D(p.d),
      next[0]/units-x0,next[1]/units-y0,'evenodd'));
    if(trunk.length!==1)return;
    const tail=forkEdges(trunk[0].d);
    if(!tail)return;
    const rest=partition(tail,[...ends.filter(t=>!pair.includes(t)),hub],remaining);
    if(!rest)return;
    const additions=plan=>plan.added||plan.parts.flatMap((part,i)=>{
      const points=[part.points[0],...part.points.slice(-part.cap)];
      if(!Number.isInteger(plan.cuts[i]))points.push(part.points[0]);
      return points;
    });
    return {parts:[...cut.parts.filter(p=>p!==trunk[0]),...rest.parts],
      added:[...additions(cut),...additions(rest)],curves:cut.curves+rest.curves};
  }
  function sector(...args){return sectorGeometry(...args,units,area,length,e,budget,ctx,path,x0,y0,multiInk||tips.length>3)}
  return partition(edges,tips,junctions);
}

function sectorGeometry(edges,tips,junctions,units,area,length,e,budget,ctx,path,x0,y0,network) {
  if(!junctions.length||tips.length!==3)return;
  const hub=[0,1].map(k=>junctions.reduce((sum,p)=>sum+p[k],0)/junctions.length);
  const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
  const width=units*area/length;
  if(junctions.some(p=>dist(p,hub)>width)||tips.some(p=>dist(p,hub)<2.5*width))return;
  const vectors=tips.flatMap(p=>p.map((v,k)=>Math.round((v-hub[k])*10)));
  const kind=e.kt_joint(...vectors);
  if(!kind)return;
  // Each tip occupies one boundary interval. Find the nearest valley between tips.
  const samples=[];
  for(const [i,poly] of edges.entries()){
    const steps=Math.ceil(poly.slice(1).reduce((a,p,j)=>a+dist(poly[j],p),0)/units);
    if(steps>budget.samples)return;
    budget.samples-=steps;
    for(let j=0;j<steps;j++)samples.push({at:i+j/steps,p:forkPoint(poly,j/steps)});
  }
  if(!samples.length)return;
  const nearest=(list,p)=>list.reduce((a,b)=>dist(a.p,p)<dist(b.p,p)?a:b);
  const ends=tips.map(t=>samples.indexOf(nearest(samples,t))).sort((a,b)=>a-b);
  if(new Set(ends).size!==3)return;
  const valleys=ends.map((start,i)=>nearest(i===2?samples.slice(start).concat(samples.slice(0,ends[0])):samples.slice(start,ends[i+1]),hub));
  if(valleys.some(v=>dist(v.p,hub)>1.65*width))return;
  const cuts=valleys.map(v=>v.at).sort((a,b)=>a-b);
  const parts=splitForkEdges(edges,cuts,network?width:0);
  // Check every added chord against the actual rounded outline.
  const boundary=parts.flatMap(part=>forkEdges(part.d).slice(0,-1-part.cap));
  for(const {points,cap} of parts){
    const chain=points.slice(-1-cap).concat([points[0]]);
    for(const c of points.slice(-cap)){
      if(!ctx.isPointInPath(path,c[0]/units-x0,c[1]/units-y0,'evenodd'))return;
    }
    for(let i=1;i<chain.length;i++)if(!clearForkChord(chain[i-1],chain[i],boundary))return;
  }
  return {parts,cuts,kind,curves:parts.reduce((s,p)=>s+(p.d.match(/[CQ]/g)||[]).length,0)-edges.filter(e=>e.length>2).length};
}

function separateForks(result) {
  if(!engine||!result.vertices||result.nodes>4500||!result.groups?.length||
     result.mask||result.clip||result.opacity||result.gradients?.size||typeof OffscreenCanvas==='undefined')return;
  const {precision,groups}=result,units=result.units||1;
  if(!forkPaintAllowed(precision,groups))return;
  const multiInk=precision&&groups.some(g=>precision.stops[g.paint[0]].some(
    (v,i)=>v!==precision.stops[groups[0].paint[0]][i]));
  const budget={left:1500000,samples:50000},extra=[],changes=[];
  let curves=0,added=0;
  for(const g of groups){
    if(g.rows||g.shades?.some(c=>c&&c!==g.color))continue;
    const paths=[];
    for(const d of g.paths){
      if(typeof d!=='string'){paths.push(d);continue}
      let plan;
      try{plan=forkPlan(d,units,engine,budget,multiInk)}
      catch{return} // Optional refinement. Keep the entire unsplit result.
      if(!plan){paths.push(d);continue}
      const {parts,cuts}=plan;
      for(const [i,part] of parts.entries()){
        paths.push(part.d);
        if(plan.added)continue;
        extra.push(part.points[0],...part.points.slice(-part.cap));
        if(!Number.isInteger(cuts[i]))extra.push(part.points[0]);
      }
      if(plan.added)extra.push(...plan.added);
      curves+=plan.curves;
    }
    if(paths.length>g.paths.length){
      changes.push({g,paths});
      added+=paths.length-g.paths.length;
    }
  }
  if(!extra.length)return;
  const vertices=new Uint32Array(result.nodes+extra.length);
  vertices.set(result.vertices);
  for(const [i,p] of extra.entries()){
    const [x,y]=p.map(v=>Math.round(v*10/units));
    if(!Number.isInteger(x)||!Number.isInteger(y)||Math.min(x,y)<0||Math.max(x,y)>65535)return;
    vertices[result.nodes+i]=x+(y<<16);
  }
  result.shapes+=added;
  result.loops+=added;
  result.nodes=vertices.length;
  result.vertices=vertices;
  result.curves+=curves;
  for(const {g,paths} of changes){
    g.paths=paths;
    if(g.shades)g.shades=paths.map(()=>g.color);
  }
}

function splitForkEdges(edges, cuts, width) {
  function split(poly, t) {
    const left = [poly[0]], right = [poly[poly.length - 1]];
    while (poly.length > 1) {
      poly = poly.slice(1).map(([x, y], i) => {
        const [px, py] = poly[i];
        return [(1 - t) * px + t * x, (1 - t) * py + t * y];
      });
      left.push(poly[0]);
      right.push(poly[poly.length - 1]);
    }
    return [left, right.reverse()];
  }

  const n = edges.length;
  const rounded=p=>p.map(v=>+v.toFixed(2));
  const corners=cuts.map(t=>rounded(forkPoint(edges[Math.floor(t)],t%1)));
  const coords = p => p.map(v => +v.toFixed(2)).join(' ');
  return cuts.map((start, k) => {
    const end = cuts[(k + 1) % cuts.length];
    const first = Math.floor(start), endEdge = Math.floor(end);
    const last = endEdge + (k === cuts.length - 1 ? n : 0);
    const commands = [], points = [];
    for (let i = first; i <= last; i++) {
      const a = i === first ? start - first : 0;
      const b = i === last ? end - endEdge : 1;
      if (a >= b) continue;
      let poly = edges[i % n];
      if (b < 1) poly = split(poly, b)[0];
      if (a > 0) poly = split(poly, a / b)[1];
      if (!points.length) {
        commands.push('M ' + coords(poly[0]));
        points.push([...poly[0]]);
      }
      commands.push('LQC'[poly.length - 2] + ' ' + poly.slice(1).map(coords).join(' '));
      points.push([...poly[poly.length - 1]]);
    }
    // Overlap inside the joint so a pair stays connected after any deletion.
    const hub=rounded(corners[(k+2)%3].map((v,i)=>.8*v+.1*(corners[k][i]+corners[(k+1)%3][i])));
    const cap=(width&&jointOverlap(corners[k],corners[(k+1)%3],corners[(k+2)%3],width))||[hub];
    for(const point of cap){
      commands.push('L '+coords(point));
      points.push(point);
    }
    commands.push('Z');
    return {d:commands.join('').replace(/([MLQC]) /g,'$1'),cap:cap.length,points:points.map(rounded)};
  });
}

// Test the entire open chord. In chord coordinates reject an intersection
// whenever subdivision cannot separate the Bezier hull from the segment.
function clearForkChord(a,b,boundary) {
  const dx=b[0]-a[0],dy=b[1]-a[1],length=Math.hypot(dx,dy);
  if(length<.1)return false;
  let budget=4096;
  function clear(poly,depth){
    if(--budget<0)return false;
    if(poly.every(([x])=>x<=.001)||poly.every(([x])=>x>=length-.001)||
       poly.every(([,y])=>y>0)||poly.every(([,y])=>y<0))return true;
    if(depth===0)return false;
    const left=[],right=[];
    while(poly.length){
      left.push(poly[0]);right.unshift(poly.at(-1));
      poly=poly.slice(1).map(([x,y],i)=>[(x+poly[i][0])/2,(y+poly[i][1])/2]);
    }
    return clear(left,depth-1)&&clear(right,depth-1);
  }
  return boundary.every(poly=>clear(poly.map(([x,y])=>[
    ((x-a[0])*dx+(y-a[1])*dy)/length,((y-a[1])*dx-(x-a[0])*dy)/length
  ]),24));
}

// Begin chooseFork
function chooseFork(tips, junctions, width) {
  if (!Array.isArray(tips) || tips.length < 4 || tips.length > 8 ||
      !Array.isArray(junctions) || junctions.length < tips.length - 2 ||
      junctions.length > 512 || !Number.isFinite(width) || width <= 0) {
    return null;
  }

  const validPoint = p => Array.isArray(p) && p.length === 2 &&
    Number.isFinite(p[0]) && Number.isFinite(p[1]);
  for (const p of [...tips, ...junctions]) if (!validPoint(p)) return null;

  const distance = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) / width;
  const centroid = points => points.reduce(
    (sum, p) => [sum[0] + p[0] / points.length, sum[1] + p[1] / points.length],
    [0, 0]
  );
  const owners = new Int32Array(junctions.length).fill(-1);
  const hubs = [];
  const hubCount = tips.length - 2;

  // Group nearby pixels, but reject chains that span more than one fork.
  for (let i = 0; i < junctions.length; i++) {
    if (owners[i] !== -1) continue;
    if (hubs.length === hubCount) return null;
    const pixels = [junctions[i]];
    owners[i] = hubs.length;
    for (let k = 0; k < pixels.length; k++) {
      for (let j = 0; j < junctions.length; j++) {
        if (owners[j] !== -1 || distance(pixels[k], junctions[j]) > Math.SQRT2) continue;
        if (pixels.some(p => distance(p, junctions[j]) > 2)) return null;
        owners[j] = hubs.length;
        pixels.push(junctions[j]);
      }
    }
    const hub = centroid(pixels);
    if (!validPoint(hub)) return null;
    hubs.push(hub);
  }
  if (hubs.length !== hubCount) return null;

  const gaps = hubs.map((a, i) => hubs.map((b, j) => i === j ? Infinity : distance(a, b)));
  if (gaps.some((row, i) => row.some((d, j) => i !== j && (!Number.isFinite(d) || d < 3)))) {
    return null;
  }

  const assigned = hubs.map(() => []);
  for (const tip of tips) {
    let nearest = -1;
    let first = Infinity;
    let second = Infinity;
    for (let i = 0; i < hubs.length; i++) {
      const d = distance(tip, hubs[i]);
      if (!Number.isFinite(d)) return null;
      if (d < first) {
        second = first;
        first = d;
        nearest = i;
      } else if (d < second) {
        second = d;
      }
    }
    if (first < 2 || second - first < 0.25) return null;
    assigned[nearest].push(tip);
  }

  // Rank eligible forks by distance from the center of the hub set.
  const center = centroid(hubs);
  let chosen = -1;
  let next = -1;
  let outermost = -Infinity;
  for (let i = 0; i < hubs.length; i++) {
    const pair = assigned[i];
    if (pair.length !== 2) continue;
    const spread = distance(pair[0], pair[1]);
    if (!Number.isFinite(spread) || spread < 1) continue;
    const radius = distance(hubs[i], center);
    if (!Number.isFinite(radius) || radius <= outermost) continue;
    const row = gaps[i];
    const trunk = row.indexOf(Math.min(...row));
    if (row.some((d, j) => j !== trunk && d - row[trunk] < 0.25)) continue;
    chosen = i;
    next = trunk;
    outermost = radius;
  }
  if (chosen === -1) return null;

  return {
    hub: hubs[chosen],
    pair: assigned[chosen],
    next: hubs[next],
    remaining: junctions.filter((_, i) => owners[i] !== chosen)
  };
}
// End chooseFork

// Begin jointOverlap
function jointOverlap(a, b, c, width) {
  const bx = c[0] - b[0], by = c[1] - b[1];
  const ax = a[0] - c[0], ay = a[1] - c[1];
  const bc = Math.hypot(bx, by), ca = Math.hypot(ax, ay);
  const scale = Math.max(bc, ca);
  const turn = (bx / scale) * (ay / scale) - (by / scale) * (ax / scale);
  if (!(Math.abs(turn) > 1e-12)) return null;

  const offset = Math.sign(turn) * 0.26 * width;
  return [
    [b[0] + 0.60 * bx + offset * (by / bc), b[1] + 0.60 * by - offset * (bx / bc)],
    [c[0] + 0.40 * ax + offset * (ay / ca), c[1] + 0.40 * ay - offset * (ax / ca)]
  ];
}
// End jointOverlap

// Begin forkPaintAllowed
function forkPaintAllowed(precision, groups) {
  if (precision == null) return groups?.length === 1;

  const { regions, axis, radial, stops } = precision;
  if (!regions || axis || radial || !stops || !Array.isArray(groups) || groups.length === 0) return false;

  for (const group of groups) {
    if (!group || group.axis || group.radial) return false;

    const paint = group.paint;
    if (paint?.length !== 1) return false;

    const index = paint[0];
    if (!Number.isInteger(index) || index < 0 || !(index < stops.length) || stops[index]?.[3] !== 65535) return false;
  }

  return true;
}
// End forkPaintAllowed
