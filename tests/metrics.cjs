'use strict';
const fs=require('node:fs');

// Shared by the regular five-image suite and third-party comparisons.
// Keep the original in its own canvas, independent of the app's input
// buffer (which may have been resized or otherwise processed).
module.exports=async function load(page,input) {
  await page.evaluate(async png=>{
    const im=new Image();
    im.src='data:image/png;base64,'+png;
    await im.decode();
    const w=im.naturalWidth,h=im.naturalHeight,c=document.createElement('canvas');
    c.width=w;c.height=h;
    const ctx=c.getContext('2d',{willReadFrequently:true});
    const render=(image,background)=>{
      ctx.clearRect(0,0,w,h);
      if(background){ctx.fillStyle=background;ctx.fillRect(0,0,w,h)}
      ctx.drawImage(image,0,0,w,h);
      return ctx.getImageData(0,0,w,h);
    };
    const raw=render(im);
    const luma=(pixels,i)=>.2126*pixels[i]+.7152*pixels[i+1]+.0722*pixels[i+2];
    function compare(src,dst) {
      let error=0,mse=0,ssim=0,tiles=0,strong=0;
      for(let y=0;y<h;y+=8)for(let x=0;x<w;x+=8){
        let s=0,d=0,sd=0,ss=0,dd=0,n=0;
        for(let v=y;v<Math.min(y+8,h);v++)for(let u=x;u<Math.min(x+8,w);u++){
          const i=4*(u+v*w),a=luma(src,i),b=luma(dst,i);
          s+=a;d+=b;sd+=a*b;ss+=a*a;dd+=b*b;n++;
          let sum=0;
          for(let k=i;k<i+3;k++){const delta=Math.abs(src[k]-dst[k]);sum+=delta;mse+=delta*delta}
          if(sum>150)strong++;
          error+=sum;
        }
        s/=n; d/=n;
        ssim+=(2*s*d+6.5025)*(2*(sd/n-s*d)+58.5225)/((s*s+d*d+6.5025)*(ss/n+dd/n-s*s-d*d+58.5225));
        tiles++;
      }
      return {mae:+(error/(3*w*h)).toFixed(10),rmse:+Math.sqrt(mse/(3*w*h)).toFixed(10),
        ssim8:+(ssim/tiles).toFixed(10),large:+(strong*100/(w*h)).toFixed(10)};
    }
    // Count abrupt new RGB jumps in slowly changing, nearly opaque regions.
    // Derive the sample set solely from the PNG. The local error and full
    // image metrics also penalize removing the variation altogether.
    function smoothSteps(src,dst){
      let smoothPairs=0,steps=0,error=0,smoothPixels=0;
      function gap(data,i,j) {
        return Math.max(Math.abs(data[i]-data[j]),Math.abs(data[i+1]-data[j+1]),Math.abs(data[i+2]-data[j+2]));
      }
      for(let y=2;y<h-2;y++){
        pixel: for(let x=2;x<w-2;x++){
          const i=4*(y*w+x);
          if(raw.data[i+3]<240)continue;
          let reach=0;
          for(let v=-2;v<=2;v++)for(let u=-2;u<=2;u++){
            const j=i+4*(w*v+u);
            if(raw.data[j+3]<240)continue pixel;
            const d=gap(src,i,j);
            if(d>10)continue pixel;
            reach=Math.max(reach,d);
          }
          if(reach<2)continue;
          smoothPixels++;
          for(let k=i;k<i+3;k++)error+=Math.abs(src[k]-dst[k]);
          for(const j of [i+4,i+w*4]) {
            if(gap(src,i,j)>3)continue;
            smoothPairs++;
            if(gap(dst,i,j)>=10)steps++;
          }
        }
      }
      return {steps,smoothPairs,smoothPixels,smoothMae:+(error/(3*Math.max(1,smoothPixels))).toFixed(10)};
    }
    window.analyze=async svg=>{
      const img=new Image();
      const url=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'}));
      try {
        img.src=url;
        await img.decode();
        const dest=render(img).data;
        let alpha=0,transparent=0;
        for(let i=3;i<dest.length;i+=4){
          alpha+=Math.abs(raw.data[i]-dest[i]);
          if(raw.data[i]!==255||dest[i]!==255)transparent++;
        }
        const onWhite=render(img,'#fff').data;
        const refWhite=render(im,'#fff').data;
        const white=compare(refWhite,onWhite);
        const steps=smoothSteps(refWhite,onWhite);
        const black=transparent?compare(render(im,'#000').data,render(img,'#000').data):white;
        return {...white,...steps,alpha:+(alpha/(w*h)).toFixed(10),maeBlack:black.mae,
          ssimBlack:black.ssim8,width:img.naturalWidth,height:img.naturalHeight};
      }finally{URL.revokeObjectURL(url)}
    };
    window.data=raw;
    window.raster=c;
  },fs.readFileSync(input).toString('base64'));
};
