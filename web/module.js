// Verify the payload before passing a Blob URL to the browser's image decoder.
async function raster(blob){
  if(!(blob instanceof Blob))throw new TypeError('Expected a Blob or File.');
  const header=String.fromCharCode(...new Uint8Array(await blob.slice(0,12).arrayBuffer()));
  const type=header.startsWith('\x89PNG\r\n\x1a\n')?'image/png':
    header.startsWith('\xff\xd8\xff')?'image/jpeg':
    header.startsWith('RIFF') && header.slice(8)==='WEBP'?'image/webp':null;
  if(!type || (blob.type && blob.type!==type))throw new TypeError('Expected a PNG, JPEG or WebP image.');
  return blob.type?blob:blob.slice(0,blob.size,type);
}

function settings({profile='auto',mode='color',signal,mm=0,...overrides}){
  if(profile!=='auto' && !Object.keys(profiles).includes(profile))throw new RangeError('Unknown profile.');
  if(mode!=='mono' && mode!=='color')throw new RangeError('Unknown mode.');
  if(signal!==undefined && !(signal instanceof AbortSignal))throw new TypeError('Expected an AbortSignal.');
  if(mm!==0 && !(Number.isFinite(mm) && mm>=.1 && mm<=10000))throw new RangeError('Invalid width in mm.');
  const ranges={limit:[2,192],smooth:[0,100],noise:[0,100],threshold:[1,255]};
  const toggles=['corners','remove','invert','transparency','shades','simplify','extraSimplify'];
  for(const [key,value] of Object.entries(overrides)){
    if(Object.hasOwn(ranges,key)){
      const [min,max]=ranges[key];
      if(!Number.isInteger(value) || value<min || value>max)throw new RangeError('Invalid '+key+'.');
    }else if(!toggles.includes(key) || typeof value!=='boolean')throw new TypeError('Invalid option '+key+'.');
  }
  const choices={};
  for(const [key,preset] of Object.entries(profiles)){
    const p={threshold:145,corners:true,transparency:true,simplify:true,remove:false,extraSimplify:false,
      ...preset,...overrides,mode:mode==='mono'?(overrides.invert?2:1):0};
    p.tolerance=traceTolerance(p.smooth);
    choices[key]=p;
  }
  return {profile,signal,mm,choices};
}

function run(worker,source,choices,profile){
  return new Promise((resolve,reject)=>{
    const auto=profile==='auto';
    let selected=auto?'logo':profile;
    function send(detect){
      const options={...choices[selected],auto:detect,profiles:choices};
      options.precision=precisionInput(source,options);
      worker.postMessage({id:1,w:source.w,h:source.h,pixels:source.pixels,options});
    }
    worker.onerror=event=>reject(new Error(event.message || 'Could not run the tracing worker.'));
    worker.onmessageerror=()=>reject(new Error('Could not read the tracing result.'));
    worker.onmessage=({data})=>{
      if(data.progress){
        if(data.profile)selected=data.profile;
      }else if(data.error){
        if(auto && data.tooComplex && simplerProfile[selected]){
          selected=simplerProfile[selected];
          try{send(false)}catch(error){reject(error)}
        }else reject(new Error(data.error));
      }else resolve({result:data,profile:selected});
    };
    send(auto);
  });
}

export async function trace(blob,options={}){
  const {profile,signal,mm,choices}=settings(options);
  signal?.throwIfAborted();
  const img=new Image();
  let imageURL,workerURL,worker,abort;
  const cancelled=new Promise((_,reject)=>{
    abort=()=>reject(signal.reason);
    signal?.addEventListener('abort',abort,{once:true});
  });
  const wait=task=>signal?Promise.race([task,cancelled]):task;
  try{
    const file=await wait(raster(blob));
    imageURL=URL.createObjectURL(file);
    img.src=imageURL;
    await wait(img.decode());
    const source=await wait(sampleImage(img,file));
    signal?.throwIfAborted();
    workerURL=URL.createObjectURL(new Blob([workerSource],{type:'text/javascript'}));
    worker=new Worker(workerURL);
    const {result,profile:selected}=await wait(run(worker,source,choices,profile));
    const {w,h,ow,oh}=source;
    const svg=toSVG(result,w,h,mm,ow,oh);
    return {svg,profile:selected,width:ow,height:oh,stats:{
      shapes:result.shapes,nodes:result.nodes,bytes:new Blob([svg]).size,
      traceWidth:w,traceHeight:h,precisionBits:result.precision?(result.precision.bits??16):null
    }};
  }finally{
    signal?.removeEventListener('abort',abort);
    worker?.terminate();
    if(workerURL)URL.revokeObjectURL(workerURL);
    img.removeAttribute('src');
    if(imageURL)URL.revokeObjectURL(imageURL);
  }
}
