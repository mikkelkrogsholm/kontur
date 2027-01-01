const profiles={
  logo:{limit:4,smooth:40,noise:10,shades:false},
  compact:{limit:32,smooth:24,noise:5,shades:true},
  balanced:{limit:128,smooth:12,noise:2,shades:true},
  detail:{limit:192,smooth:0,noise:1,shades:true}
};
for(const p of Object.values(profiles))p.tolerance=traceTolerance(p.smooth);

const simplerProfile={detail:'balanced',balanced:'compact',compact:'logo'};
async function sampleImage(img,file){
  const ow=img.naturalWidth,oh=img.naturalHeight;
  const ratio=Math.min(1,2048/Math.max(ow,oh));
  const w=Math.max(1,Math.round(ow*ratio)), h=Math.max(1,Math.round(oh*ratio));
  const canvas=document.createElement('canvas');
  canvas.width=w; canvas.height=h;
  const ctx=canvas.getContext('2d',{willReadFrequently:true});
  ctx.imageSmoothingQuality='high';
  ctx.drawImage(img,0,0,w,h);
  const pixels=ctx.getImageData(0,0,w,h).data.buffer;
  canvas.width=0;
  /* precision */ const precisionPNG=await readPrecisionPNG(file,w,h,ratio);
  return {ow,oh,w,h,ratio,pixels/* precision: ,precisionPNG */};
}

function profileChoices(mode,overrides){
  const choices={};
  for(const [key,preset] of Object.entries(profiles)){
    const p={threshold:145,corners:true,transparency:true,simplify:true,remove:false,extraSimplify:false,
      ...preset,...overrides,mode:mode==='mono'?(overrides.invert?2:1):0};
    p.tolerance=traceTolerance(p.smooth);
    choices[key]=p;
  }
  return choices;
}

class TraceFailure extends Error {}

function runTrace(worker,source,choices,profile,signal,attempts){
  signal?.throwIfAborted();
  let abort;
  return new Promise((resolve,reject)=>{
    if(signal){
      abort=()=>reject(signal.reason);
      signal.addEventListener('abort',abort,{once:true});
    }
    const auto=profile==='auto';
    let selected=auto?'logo':profile;
    function send(detect){
      const options={...choices[selected],auto:detect,profiles:choices};
      /* precision */ options.precision=precisionInput(source,options);
      worker.postMessage({id:1,w:source.w,h:source.h,pixels:source.pixels,options});
    }
    worker.onerror=event=>reject(new Error(event.message || 'Could not run the tracing worker.'));
    worker.onmessageerror=()=>reject(new Error('Could not read the tracing result.'));
    worker.onmessage=({data})=>{
      if(data.progress){
        if(data.profile)selected=data.profile;
      }else if(data.error){
        if(auto && data.tooComplex && simplerProfile[selected]){
          attempts?.push({profile:selected,extraSimplify:choices[selected].extraSimplify,error:data.error});
          selected=simplerProfile[selected];
          try{send(false)}catch(error){reject(error)}
        }else reject(Object.assign(new TraceFailure(data.error),{profile:selected}));
      }else resolve({result:data,profile:selected});
    };
    send(auto);
  }).finally(()=>signal?.removeEventListener('abort',abort));
}

// Keep a fitting original. Otherwise try each remaining preset once,
// in detail order. File size need not decrease with a simpler profile.
async function fitToBytes(worker,source,config,progress=()=>{}){
  const {profile,signal,mm,maxBytes,choices,tryExtra,current}=config;
  const {w,h,ow,oh}=source;
  const attempts=[];
  let best=current,lastFailure;
  let denseCompact=0;
  const fits=()=>best && best.bytes<=maxBytes;
  async function measure(key,extra=false,retained){
    const changes=extra?{extraSimplify:true}:retained!==undefined?{retained}:null;
    const settings=changes?{...choices,[key]:{...choices[key],...changes}}:choices;
    progress(key,extra,retained!==undefined);
    try{
      const trace=await runTrace(worker,source,settings,key,signal,attempts);
      signal?.throwIfAborted();
      const svg=toSVG(trace.result,w,h,mm,ow,oh);
      const bytes=new Blob([svg]).size;
      const extraSimplify=settings[trace.profile].extraSimplify;
      const adjustment=trace.result.adjustment;
      if(trace.profile==='compact' && !adjustment && trace.result.denseTexture)denseCompact=bytes;
      attempts.push({profile:trace.profile,extraSimplify,bytes,...(adjustment?{adjustment}:{})});
      if(!best || bytes<best.bytes)best={...trace,extraSimplify,svg,bytes};
      return trace.result;
    }catch(error){
      if(!(error instanceof TraceFailure))throw error;
      attempts.push({profile:error.profile,extraSimplify:settings[error.profile].extraSimplify,error:error.message});
      lastFailure=error;
    }
  }
  if(current){
    if(current.profile==='compact' && current.result.denseTexture)denseCompact=current.bytes;
    // A manual baseline is not one of the tested profiles. It still
    // competes as best, but does not occupy a search slot.
    if(current.profile!=='custom')
      attempts.push({profile:current.profile,extraSimplify:current.extraSimplify,bytes:current.bytes});
  }else if(profile==='auto'){
    await measure('auto');
  }
  for(let key=profile==='auto'?'detail':profile;key && !fits();key=simplerProfile[key]){
    const tried=extra=>attempts.some(a=>a.profile===key && a.extraSimplify===extra);
    let result=best?.profile===key?best.result:null;
    if(!tried(choices[key].extraSimplify))result=await measure(key);
    if(fits())break;
    // On large overages reserve the fifth slot for a shaded alternative
    // between Compact and Logo. Never retry a failed ordinary preset.
    if(key==='detail' && tryExtra && !tried(true) && result?.extraSimplifyAvailable &&
        (w*h<65536 || best.bytes<=2*maxBytes)){
      await measure(key,true);
    }else if(key==='compact' && denseCompact && config.adjust!==false){
      const reserved=attempts.some(a=>a.profile==='logo')?0:1;
      if(attempts.length+reserved<5)
        await measure(key,false,Math.floor(1000*maxBytes/denseCompact));
    }
  }
  if(!best)throw lastFailure;
  const overBytes=Math.max(0,best.bytes-maxBytes);
  const adjustment=best.result.adjustment;
  return {...best,budget:{maxBytes,met:overBytes===0,overBytes,extraSimplify:best.extraSimplify,
    ...(adjustment?{adjustment}:{}),attempts}};
}
