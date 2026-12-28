let precisionModule;
function tracePrecision({w,h,options}){
  const input=options.png16;
  if(!input)return;
  try{
    precisionModule ??= new WebAssembly.Module(Uint8Array.from(atob(self.precisionWasm),ch=>ch.charCodeAt(0)));
    const e=new WebAssembly.Instance(precisionModule).exports;
    e.__wasm_call_ctors?.();
    const src=e.blood_alloc(input.byteLength,16)>>>0;
    const out=e.blood_alloc(12*8,16)>>>0;
    if(!src || !out)return;
    new Uint8Array(e.memory.buffer,src,input.byteLength).set(new Uint8Array(input));
    if(e.kt16_fit(src,input.byteLength,w,h,out,12)!==12)return;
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
