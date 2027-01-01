'use strict';
const $=id=>document.getElementById(id);
const number=(v,places=0)=>v.toLocaleString('en-US',{maximumFractionDigits:places});
const dimensions=(w,h)=>number(w)+' × '+number(h)+' px';
const icons={
  image:'<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="1.5"/><path d="m4 18 5-4 3 2 5-6 4 4"/>',
  folder:'<path d="M3 9V6a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2M4 20a2 2 0 0 1-2-2v-6a1 1 0 0 1 1-1h18a1 1 0 0 1 1 1l-2 6a2 2 0 0 1-2 2Z"/>',
  download:'<path d="M12 3v12m-5-5 5 5 5-5M4 15v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4"/>',
  upload:'<path d="M12 16V4M7 9l5-5 5 5M4 15v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4"/>',
  compare:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M12 2v20M6 9v6m3-6v6"/>',
  split:'<path d="m8 7-5 5 5 5m8-10 5 5-5 5"/>',
  curve:'<path d="M5 18C17 18 7 6 19 6"/><rect x="2" y="16" width="4" height="4"/><rect x="18" y="4" width="4" height="4"/>',
  nodes:'<path d="M3 18Q12-3 21 18M4 7h6m4 0h6"/><rect x="10" y="5" width="4" height="4" fill="white"/><circle cx="3" cy="7" r="1.3"/><circle cx="21" cy="7" r="1.3"/>',
  reset:'<path d="M4 4v6h6M4 10a8 8 0 1 1 1 7"/>',
  fit:'<path d="M9 4H4v5m16 0V4h-5m0 16h5v-5M4 15v5h5"/>',
  lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 1 1 8 0v3m-4 4v3"/>',
  minus:'<path d="M5 12h14"/>',plus:'<path d="M5 12h14m-7-7v14"/>',close:'<path d="m6 6 12 12M6 18 18 6"/>'
};
for(const el of document.querySelectorAll('i[data-icon]')){
  el.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[el.dataset.icon]+'</svg>';
}

let source, result, svg, mono=false, view='vector', showNodes=false;
let zoom=1, dx=0, dy=0, split=50, fitted=true, gesture;
let revision=0, loadRevision=0, delayed, progress, loading=false;
const paletteChanges=new Map();
const profiles={
  logo:{limit:4,smooth:40,noise:10,shades:false},
  compact:{limit:32,smooth:24,noise:5,shades:true},
  balanced:{limit:128,smooth:12,noise:2,shades:true},
  detail:{limit:192,smooth:0,noise:1,shades:true}
};
for(const p of Object.values(profiles))p.tolerance=.2+.000325*p.smooth**2;
let rendering=false,previewURL,redraw;
function setProfile(name) {
  const p=profiles[name];
  $('profile').value=name;
  for(const id of ['limit','smooth','noise'])$(id).value=p[id];
  $('corners').checked=true;
  $('shades').checked=p.shades;
  $('simplify').checked=true;
  $('extraSimplify').checked=false;
  paletteChanges.clear();
  visualControls();
}
const stage=$('stage'), art=$('art');
function notice(message) {
  $('notice').hidden=!message;
  $('notice').firstElementChild.textContent=message||'';
}
$('notice').querySelector('button').onclick=()=>notice();
function visualControls() {
  $('colorControls').hidden=$('paperRow').hidden=mono;
  $('monoControls').hidden=$('invertRow').hidden=!mono;
  for(const b of document.querySelectorAll('[data-mode]')) b.setAttribute('aria-pressed',(b.dataset.mode==='mono')===mono);
  for(const id of ['smooth','noise','threshold']){
    const el=$(id);
    el.style.setProperty('--val',100*(el.valueAsNumber-Number(el.min))/(el.max-el.min)+'%');
    const value=el.value+(id==='smooth'?'%':id==='noise'?' px²':'');
    document.querySelector('output[for="'+id+'"]').value=value;
    el.setAttribute('aria-valuetext',value);
  }
  $('less').disabled=+$('limit').value<=2;
  $('more').disabled=+$('limit').value>=192;
  $('alphaRow').hidden=mono || !source?.partial;
  $('shadeRow').hidden=mono||+$('limit').value<=12;
  $('simplifyRow').hidden=$('shadeRow').hidden||!$('shades').checked;
  /* precision */ precisionControls();
  $('extraSimplifyRow').hidden=$('simplifyRow').hidden||!$('simplify').checked||
    +$('limit').value<=128||$('remove').checked||!result?.extraSimplifyAvailable;
  document.querySelector('label[for=limit]').textContent=$('shades').checked&&!$('shadeRow').hidden?'Color groups':'Max colors';
}
function setBackdrop(value){
  art.dataset.backdrop=value;
  for(const button of $('backdrops').querySelectorAll('button')){
    button.setAttribute('aria-pressed',button.dataset.backdrop===value);
  }
}
for(const button of $('backdrops').querySelectorAll('button')){
  button.onclick=()=>setBackdrop(button.dataset.backdrop);
}
function resetSettings(){
  setBackdrop('grid');
  mono=false; paletteChanges.clear();
  $('remove').disabled=false;
  for(const el of document.querySelectorAll('aside input:not([type=color])')){
    if(el.type==='checkbox') el.checked=el.defaultChecked;
    else el.value=el.defaultValue;
  }
  setProfile(source?.profile||'logo');
}
function updateButtons(){
  $('save').disabled=!result||loading||!$('mm').validity.valid||!svg;
}
function updateSize(){
  if(!source) return;
  const mm=$('mm').valueAsNumber;
  $('size').textContent=!$('mm').validity.valid?'Enter a width from 0.1 to 10,000 mm.':
    mm>0?'Height '+number(mm*source.oh/source.ow,2)+' mm · Aspect ratio locked':
    'Original size · '+dimensions(source.ow,source.oh);
  updateButtons();
}
function chooseView(next){
  view=next;
  art.dataset.view=view;
  for(const b of document.querySelectorAll('button[data-view]')) b.setAttribute('aria-pressed',b.dataset.view===view);
  $('nodes').disabled=view==='original';
  if(view==='compare') {setSplit(50);layout()}
}
function setSplit(p){
  split=Math.min(100,Math.max(0,p));
  art.style.setProperty('--split',split+'%');
  $('divider').setAttribute('aria-valuenow',Math.round(split));
}
function layout(){
  if(!source)return;
  const w=source.w*zoom, h=source.h*zoom, W=stage.clientWidth,H=stage.clientHeight;
  const maxX=Math.max(0,(w-W)/2+12),maxY=Math.max(0,(h-H)/2+12);
  dx=Math.max(-maxX,Math.min(maxX,dx)); dy=Math.max(-maxY,Math.min(maxY,dy));
  Object.assign(art.style,{width:w+'px',height:h+'px',left:((W-w)/2+dx)+'px',top:((H-h)/2+dy)+'px'});
  art.style.setProperty('--grip',(h/2-dy)+'px');
  if(view==='compare'){
    const left=100*(14-(W-w)/2-dx)/w;
    const right=100*(W-14-(W-w)/2-dx)/w;
    setSplit(Math.max(left,Math.min(right,split)));
  }
  stage.classList.toggle('movable',maxX>0||maxY>0);
  $('zoom').textContent=number(zoom*100)+'%';
  $('plus').disabled=zoom>=32;
  $('minus').disabled=zoom<=0.05;
  if($('knots')?.tagName==='CANVAS')scheduleOverlay();
  for(const el of document.querySelectorAll('#knots circle')) el.setAttribute('r',2.45/zoom);
}
function fit(){
  if(!source)return;
  zoom=Math.min((stage.clientWidth-32)/source.w,(stage.clientHeight-20)/source.h,12);
  fitted=true; dx=dy=0; setSplit(50);layout();
}
function zoomTo(value,x=0,y=0){
  if(!source)return;
  const next=Math.max(0.05,Math.min(32,value));
  dx=x-(x-dx)*next/zoom;dy=y-(y-dy)*next/zoom;
  zoom=next; fitted=false;layout();
}
// For hundreds of thousands of vertices a DOM node per point is costly.
// Thin overlaps only on screen. Zooming reveals the individual points.
function scheduleOverlay(){
  cancelAnimationFrame(redraw);
  redraw=requestAnimationFrame(()=>{
    const canvas=$('knots');
    if(!result || !canvas?.getContext)return;
    const W=stage.clientWidth,H=stage.clientHeight;
    const ox=(W-source.w*zoom)/2+dx,oy=(H-source.h*zoom)/2+dy;
    const dpr=Math.min(2,devicePixelRatio);
    canvas.width=W*dpr;canvas.height=H*dpr;
    Object.assign(canvas.style,{left:-ox+'px',top:-oy+'px',width:W+'px',height:H+'px'});
    const ctx=canvas.getContext('2d');ctx.scale(dpr,dpr);
    const step=zoom>=6?3:zoom>=2?6:9;
    const cols=Math.ceil(W/step),seen=new Uint8Array(cols*Math.ceil(H/step));
    ctx.beginPath();
    for(const v of result.vertices){
      const x=(v&65535)*zoom/10+ox,y=(v>>>16)*zoom/10+oy;
      if(x<0||y<0||x>=W||y>=H)continue;
      const at=Math.floor(y/step)*cols+Math.floor(x/step);
      if(seen[at])continue;
      seen[at]=1;
      const r=zoom<1.6?1.3:2.1;
      ctx.moveTo(x+r,y);ctx.arc(x,y,r,0,Math.PI*2);
    }
    ctx.fillStyle='white';ctx.fill();ctx.strokeStyle='#6040ff';ctx.lineWidth=1.2;ctx.stroke();
  });
}
function toggleNodes(){
  $('knots')?.remove();
  $('nodes').setAttribute('aria-pressed',showNodes);
  const target=$('vector').firstElementChild;
  if(!target||!showNodes||!result)return;
  if(/* precision: result.precision ||  */result.nodes>4500 || result.units>1 || result.mask || result.gradients?.size){
    const c=document.createElement('canvas');
    c.id='knots';$('vector').appendChild(c);scheduleOverlay();return;
  }
  let markup='<g id="knots" stroke="#6040ff" fill="none" stroke-width="1.2">';
  for(const {paths} of result.groups) for(const d of paths) {
    if(typeof d!=='string')continue; // Native circles have no path nodes.
    markup+='<path d="'+d+'" vector-effect="non-scaling-stroke"/>';
    for(const entry of d.matchAll(/[MLC]([\d. -]+)/g)) {
      const pair=entry[1].trim().split(' ').slice(-2);
      markup+='<circle vector-effect="non-scaling-stroke" fill="white" r="'+(2.45/zoom)+'" cx="'+pair[0]+'" cy="'+pair[1]+'"/>';
    }
  }
  target.insertAdjacentHTML('beforeend',markup+'</g>');
}
function serialize() {
  if(!result)return;
  svg=toSVG(result,source.w,source.h,$('mm').valueAsNumber,source.ow,source.oh);
  const bytes=new Blob([svg]).size;
  const stats=[number(result.shapes)+(result.shapes===1?' shape':' shapes'),number(result.nodes)+(result.nodes===1?' node':' nodes'),bytes>=1000000?number(bytes/1000000,2)+' MB':number(bytes/1000,1)+' kB'];
  if(source.w!==source.ow||source.h!==source.oh)stats.unshift(dimensions(source.w,source.h));
  /* precision */ if(result.precision)stats.unshift(result.precision.bits===8?'8-bit':'16-bit');
  $('stats').replaceChildren(...stats.map(label=>{const x=document.createElement('span');x.textContent=label;return x}));
  updateSize();
}
function draw(){
  serialize();
  if(previewURL){URL.revokeObjectURL(previewURL);previewURL=null}
  if(result.nodes>4500){
    previewURL=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'}));
    const img=new Image();
    img.alt='Vectorized image';img.draggable=false;img.src=previewURL;
    $('vector').replaceChildren(img);
  }else $('vector').innerHTML=svg;
  toggleNodes();
}
// A sheet is one masked paint group. Link edits to colours within its
// gradients so that changing a swatch preserves the shading and opacity.
function gradientPalette(){
  const paint=result.groups.find(g=>g.rows);
  const values=[];
  const rgb=color=>[color>>>16,(color>>>8)&255,color&255];
  const hex=color=>'#'+color.toString(16).padStart(6,'0');
  const distance=(a,b)=>(a[0]-b[0])**2+(a[1]-b[1])**2+(a[2]-b[2])**2;
  const add=(color,write)=>values.push({color,rgb:rgb(color),write,d:Infinity});
  paint.shades.forEach((value,i)=>{
    if(typeof value==='string'){
      add(parseInt(value.slice(1),16),v=>paint.shades[i]=hex(v));
      return;
    }
    const ramp=result.gradients.get(value);
    if(ramp[7]){
      for(const stop of ramp[7])add(stop[0],v=>stop[0]=v);
    }else{
      for(const side of [4,5])add(ramp[side],v=>ramp[side]=v);
    }
  });
  const tones=[];
  // Spread the controls out over the actual stop colours. The same
  // original RGB always gets the same edit, even in a different path.
  const radius=72**2;
  let next=values[0];
  while(next && next.d>=radius && tones.length<12){
    tones.push({ink:'tone-'+next.color,color:hex(next.color),source:next.rgb,delta:[0,0,0]});
    for(const v of values)v.d=Math.min(v.d,distance(v.rgb,next.rgb));
    next=values.reduce((best,v)=>v.d>best.d?v:best);
  }
  for(const v of values){
    v.weights=tones.map(t=>Math.max(0,1-distance(v.rgb,t.source)/radius)**2);
  }
  for(const [i,t] of tones.entries()){
    t.name='Gradient color '+(i+1);
    t.edit=color=>{
      const target=rgb(parseInt(color.slice(1),16));
      t.delta=target.map((n,k)=>n-t.source[k]);
      for(const v of values){
        if(!v.weights[i])continue;
        let code=0;
        for(let k=0;k<3;k++){
          let channel=v.rgb[k];
          for(let j=0;j<tones.length;j++)channel+=v.weights[j]*tones[j].delta[k];
          code=(code<<8)|Math.max(0,Math.min(255,Math.round(channel)));
        }
        v.write(code);
      }
    };
  }
  return [...result.groups.filter(g=>!g.rows),...tones];
}
function recolor(group,color){
  group.color=color;
  if(group.edit)group.edit(color);
  else if(group.field!==undefined){
    const stops=result.gradients.get(group.field)[7];
    for(const stop of stops)stop[0]=parseInt(color.slice(1),16);
  }else group.shades=null;
}
function swatches(){
  $('swatches').replaceChildren();
  $('swatches').scrollTop=0;
  const controls=/* precision: result.precision?precisionPalette(result.precision.stops): */result.clip?gradientPalette():result.groups;
  $('swatches').classList.toggle('dense',controls.length>12);
  for(const group of controls) {
    const input=document.createElement('input');
    const key=group.ink;
    input.type='color';
    if(paletteChanges.has(key))recolor(group,paletteChanges.get(key));
    input.value=group.color;
    const name=group.name||(key===0?'Glow':'Color '+number(key));
    input.title=name+' · '+group.color;
    input.setAttribute('aria-label',name);
    input.oninput=()=>{
      recolor(group,input.value);
      paletteChanges.set(key,input.value);
      input.title=name+' · '+input.value;
      draw();
    };
    $('swatches').append(input);
  }
}

const workerURL=URL.createObjectURL(new Blob([$('engine').textContent],{type:'text/javascript'}));
let worker;
function setBusy(state){
  clearTimeout(progress);
  $('busy').hidden=true;
  $('busy').textContent='Calculating curves…';
  if(state)progress=setTimeout(()=>{$('busy').hidden=false},230);
  updateButtons();
}
function fail(message) {
  result=null;svg=null;
  setBusy(false);
  $('vector').replaceChildren();$('swatches').replaceChildren();
  $('stats').textContent='No SVG';
  // A failed conversion must never leave the old design available for download.
  art.dataset.view='original';
  notice(message);
}
function compute(delay=0,auto=false){
  if(!source||loading)return;
  $('backdrops').hidden=!(source.hasAlpha || mono || $('remove').checked);
  const id=++revision;
  if(rendering && worker){worker.terminate();worker=null;rendering=false}
  clearTimeout(delayed);notice();
  result=null;svg=null; setBusy(true);
  for(const c of $('swatches').children)c.disabled=true;
  delayed=setTimeout(()=>{
    const options={
      auto:auto && !source.profile,profiles,transparency:$('transparency').checked,
      simplify:$('simplify').checked,shades:$('shades').checked,mode:mono?($('invert').checked?2:1):0,limit:+$('limit').value,
      extraSimplify:$('extraSimplify').checked,
      tolerance:0.20+0.000325*(+$('smooth').value)**2,noise:+$('noise').value,
      corners:$('corners').checked,threshold:+$('threshold').value,remove:$('remove').checked
    };
    /* precision */ options.precision=precisionInput(source,options);
    if(!worker){
      worker=new Worker(workerURL);
      worker.onmessage=({data})=>{
        if(data.id!==revision||loading)return;
        if(data.progress){
          if(data.profile){source.profile=data.profile;setProfile(data.profile)}
          $('busy').textContent=data.progress;
          return;
        }
        rendering=false;
        if(data.error){
          const fallback={detail:'balanced',balanced:'compact',compact:'logo'}[source.profile];
          if(auto && fallback && data.tooComplex){
            source.profile=fallback;
            setProfile(fallback);
            compute(0,true);
            notice('This image has many small details. Trying a simpler profile.');
            return;
          }
          fail(data.error);return;
        }
        result=data;
        /* precision */ updatePrecisionMatch();
        setBusy(false);
        $('remove').disabled=result.paper===0;
        $('paperRow').title=result.paper?'Make pixels that match the most common edge color transparent.':'The background is already transparent.';
        visualControls();
        swatches();draw();
        art.dataset.view=view;
      };
      worker.onerror=()=>{rendering=false;worker.terminate();worker=null;fail('Your browser could not run the tracing engine. Open this file in a newer browser.')};
    }
    const pixels=source.pixels.slice(0);
    rendering=true;
    worker.postMessage({id,w:source.w,h:source.h,pixels,options},[pixels]);
  },delay);
}
async function loadFile(file,demo='puffin') {
  if(file&&!['image/png','image/jpeg','image/webp'].includes(file.type)){
    notice('Choose a PNG, JPG, or WebP image.');return;
  }
  const id=++loadRevision;
  const url=file?URL.createObjectURL(file):examples[demo];
  loading=true;setBusy(true);
  try{
    const img=new Image();
    img.src=url; await img.decode();
    if(id!==loadRevision)return;
    const ow=img.naturalWidth,oh=img.naturalHeight;
    const ratio=Math.min(1,2048/Math.max(ow,oh));
    const w=Math.max(1,Math.round(ow*ratio)), h=Math.max(1,Math.round(oh*ratio));
    const canvas=document.createElement('canvas');
    canvas.width=w; canvas.height=h;
    const ctx=canvas.getContext('2d',{willReadFrequently:true});
    ctx.imageSmoothingQuality='high';
    ctx.drawImage(img,0,0,w,h);
    const pixels=ctx.getImageData(0,0,w,h).data.buffer;
    /* precision */ const precisionPNG=await readPrecisionPNG(file,w,h,ratio);
    /* precision */ if(id!==loadRevision)return;
    if(source?.url.startsWith('blob:')) URL.revokeObjectURL(source.url);
    const rgba=new Uint8Array(pixels);
    let hasAlpha=false,partial=false;
    for(let i=3;i<rgba.length;i+=4){
      if(rgba[i]===255)continue;
      hasAlpha=true;
      if(rgba[i]){partial=true;break}
    }
    source={w,h,ow,oh,url,pixels,hasAlpha,partial,name:file?.name||demo+'.png'};
    /* precision */ source.precisionPNG=precisionPNG;
    $('demo').value=file?'':demo;
    $('filename').textContent=source.name;
    $('dimensions').textContent=dimensions(ow,oh);
    $('original').src=url;
    $('vector').replaceChildren();
    document.title=source.name+' · Kontur';
    art.hidden=false;
    loading=false;
    resetSettings();showNodes=false;chooseView('vector');
    art.dataset.view='original';
    fit();updateSize();compute(0,true);
    if(ratio<1)notice('Tracing at '+dimensions(w,h)+'. The SVG keeps the original dimensions.');
  }catch(err){
    if(id===loadRevision){
      loading=false;setBusy(false);
      if(source&&!result)compute();
      notice('Could not open the image. Choose a valid PNG, JPG, or WebP image.');
    }
  }finally{
    if(url.startsWith('blob:')&&url!==source?.url)URL.revokeObjectURL(url);
  }
}

$('open').onclick=()=>$('file').click();
$('file').onchange=()=>{const file=$('file').files[0];if(file)loadFile(file);$('file').value=''};
$('demo').onchange=()=>loadFile(null,$('demo').value);
$('profile').onchange=()=>{setProfile($('profile').value);compute()};
$('reset').onclick=()=>{resetSettings();showNodes=false;chooseView('vector');fit();compute()};
$('notice').onkeydown=ev=>{if(ev.key==='Escape')notice()};
$('save').onclick=()=>{
  if(!svg||!result||!$('mm').reportValidity())return;
  const anchor=document.createElement('a');
  anchor.download=(source.name.replace(/\.[^.]*$/,'')||'kontur')+'.svg';
  anchor.href=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml;charset=utf-8'}));
  anchor.click(); setTimeout(()=>URL.revokeObjectURL(anchor.href),2000);
};
let dragDepth=0;
document.addEventListener('dragenter',ev=>{if(ev.dataTransfer.types.includes('Files')){ev.preventDefault();dragDepth++;$('drop').hidden=false}});
document.addEventListener('dragleave',()=>{dragDepth=Math.max(0,dragDepth-1);if(!dragDepth)$('drop').hidden=true});
document.addEventListener('dragover',ev=>ev.preventDefault());
document.addEventListener('drop',ev=>{
  ev.preventDefault(); dragDepth=0; $('drop').hidden=true;
  const file=ev.dataTransfer.files[0];if(file)loadFile(file);
});
document.addEventListener('paste',ev=>{const file=ev.clipboardData.files[0];if(file){ev.preventDefault();loadFile(file)}});
for(const b of document.querySelectorAll('button[data-view]')) b.onclick=()=>chooseView(b.dataset.view);
for(const b of document.querySelectorAll('button[data-mode]')) b.onclick=()=>{
  const next=b.dataset.mode==='mono';if(next===mono)return;
  mono=next;paletteChanges.clear();visualControls();compute();
};
function setLimit(v){
  $('profile').value='custom';
  $('limit').value=Math.min(192,Math.max(2,Math.round(v||4)));
  paletteChanges.clear();visualControls();compute();
}
$('less').onclick=()=>setLimit(+$('limit').value-1);
$('more').onclick=()=>setLimit(+$('limit').value+1);
$('limit').onchange=()=>setLimit(+$('limit').value);
for(const id of ['threshold','smooth','noise']) $(id).oninput=()=>{if(id!=='threshold')$('profile').value='custom';visualControls();compute(170)};
for(const id of ['invert','transparency','extraSimplify']) $(id).onchange=()=>compute();
$('remove').onchange=()=>{visualControls();compute()};
for(const id of ['corners','shades','simplify']) $(id).onchange=()=>{$('profile').value='custom';visualControls();compute()};
$('mm').oninput=()=>{updateSize();serialize()};
$('nodes').onclick=()=>{showNodes=!showNodes;toggleNodes()};
$('minus').onclick=()=>zoomTo(zoom/1.5);
$('plus').onclick=()=>zoomTo(zoom*1.5);
$('zoom').onclick=()=>zoomTo(1);
$('fit').onclick=fit;
new ResizeObserver(()=>fitted?fit():layout()).observe(stage);
stage.addEventListener('wheel',ev=>{
  ev.preventDefault();
  const r=stage.getBoundingClientRect();
  zoomTo(zoom*Math.exp(-Math.max(-500,Math.min(500,ev.deltaY))*0.002),ev.clientX-r.left-r.width/2,ev.clientY-r.top-r.height/2);
},{passive:false});
stage.onpointerdown=ev=>{
  if(ev.button!==0||!source)return;
  const divider=$('divider').contains(ev.target);
  gesture={divider,x:ev.clientX,y:ev.clientY,dx,dy};
  stage.setPointerCapture(ev.pointerId);
  if(!divider)stage.classList.add('dragging');
};
stage.onpointermove=ev=>{
  if(!gesture||!stage.hasPointerCapture(ev.pointerId))return;
  if(gesture.divider){
    const r=art.getBoundingClientRect();
    setSplit(100*(ev.clientX-r.left)/r.width);
  }else{
    dx=gesture.dx+ev.clientX-gesture.x;dy=gesture.dy+ev.clientY-gesture.y;layout();
  }
};
stage.onlostpointercapture=()=>{stage.classList.remove('dragging');gesture=null};
stage.onkeydown=ev=>{
  if(ev.target===$('divider')&&['ArrowRight','ArrowLeft','Home','End'].includes(ev.key)){
    setSplit(({ArrowRight:split+3,ArrowLeft:split-3,Home:0,End:100})[ev.key]);
  }else if(ev.key==='+'||ev.key==='=')zoomTo(zoom*1.5);
  else if(ev.key==='-')zoomTo(zoom/1.5);
  else if(ev.key==='0')fit();
  else if(ev.key.startsWith('Arrow')){
    dx+=ev.key==='ArrowRight'?-36:ev.key==='ArrowLeft'?36:0;
    dy+=ev.key==='ArrowDown'?-36:ev.key==='ArrowUp'?36:0;layout();
  }else return;
  ev.preventDefault();
};
const exampleLinks={'#harbor':'harbor','#havn':'harbor','#puffin':'puffin','#lunde':'puffin'};
loadFile(null,exampleLinks[location.hash]);
