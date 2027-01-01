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

function settings({profile='auto',mode='color',signal,mm=0,maxBytes,...overrides}){
  if(profile!=='auto' && !Object.keys(profiles).includes(profile))throw new RangeError('Unknown profile.');
  if(mode!=='mono' && mode!=='color')throw new RangeError('Unknown mode.');
  if(signal!==undefined && !(signal instanceof AbortSignal))throw new TypeError('Expected an AbortSignal.');
  if(mm!==0 && !(Number.isFinite(mm) && mm>=.1 && mm<=10000))throw new RangeError('Invalid width in mm.');
  if(maxBytes!==undefined && (!Number.isSafeInteger(maxBytes) || maxBytes<1))
    throw new RangeError('Expected maxBytes to be a positive safe integer.');
  const ranges={limit:[2,192],smooth:[0,100],noise:[0,100],threshold:[1,255]};
  const toggles=['corners','remove','invert','transparency','shades','simplify','extraSimplify'];
  for(const [key,value] of Object.entries(overrides)){
    if(Object.hasOwn(ranges,key)){
      const [min,max]=ranges[key];
      if(!Number.isInteger(value) || value<min || value>max)throw new RangeError('Invalid '+key+'.');
    }else if(!toggles.includes(key) || typeof value!=='boolean')throw new TypeError('Invalid option '+key+'.');
  }
  const choices=profileChoices(mode,overrides);
  const adjust=!['limit','smooth','noise'].some(key=>Object.hasOwn(overrides,key));
  return {profile,signal,mm,choices,maxBytes,adjust,tryExtra:overrides.extraSimplify===undefined};
}

export async function trace(blob,options={}){
  const config=settings(options);
  const {profile,signal,mm,choices,maxBytes}=config;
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
    const selected=maxBytes===undefined
      ? await wait(runTrace(worker,source,choices,profile))
      : await wait(fitToBytes(worker,source,config));
    const {result,budget}=selected;
    const {w,h,ow,oh}=source;
    const svg=selected.svg??toSVG(result,w,h,mm,ow,oh);
    return {svg,profile:selected.profile,...(budget?{budget}:{}),width:ow,height:oh,stats:{
      shapes:result.shapes,nodes:result.nodes,bytes:selected.bytes??new Blob([svg]).size,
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
