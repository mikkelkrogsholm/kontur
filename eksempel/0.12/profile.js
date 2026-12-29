// Rebuild both edges from the exported cubic centerline and transverse widths.
// Keep the original attributes intact so successive changes are independent.
function resizeBrush(path,factor){
  const values=path.getAttribute('data-centerline').match(/-?(?:\d*\.)?\d+/g).map(Number);
  const widths=path.getAttribute('data-widths').trim().split(/\s+/).map(Number);
  const axis=path.getAttribute('data-width-axis');
  if(!['x','y'].includes(axis)||values.length!==2*widths.length||
    widths.length<4||(widths.length-1)%3||widths[0]!==0||widths.at(-1)!==0||
    !Number.isFinite(factor)||factor<0||!widths.every(Number.isFinite))throw Error('Invalid brush profile');
  const edge=side=>widths.map((w,i)=>{
    const p=values.slice(2*i,2*i+2);
    p[axis==='y'?1:0]+=side*w*factor/2;
    return p.join(' ');
  });
  const a=edge(-1),b=edge(1).reverse();
  path.setAttribute('d','M'+a[0]+'C'+a.slice(1).join(' ')+'C'+b.slice(1).join(' ')+'Z');
}
