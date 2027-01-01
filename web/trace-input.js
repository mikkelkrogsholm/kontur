const profiles={
  logo:{limit:4,smooth:40,noise:10,shades:false},
  compact:{limit:32,smooth:24,noise:5,shades:true},
  balanced:{limit:128,smooth:12,noise:2,shades:true},
  detail:{limit:192,smooth:0,noise:1,shades:true}
};
for(const p of Object.values(profiles))p.tolerance=traceTolerance(p.smooth);

const simplerProfile={detail:'balanced',balanced:'compact',compact:'logo'};
function traceTolerance(smooth){
  return .2+.000325*smooth**2;
}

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
