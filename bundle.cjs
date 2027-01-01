const fs=require('node:fs');
const precision=!process.argv.includes('--standard');
const text=path=>fs.readFileSync(path,'utf8');
const b64=path=>fs.readFileSync(path).toString('base64');
const wasm=path=>{
  const bytes=fs.readFileSync(path);
  if(WebAssembly.Module.imports(new WebAssembly.Module(bytes)).length)throw Error('Expected a standalone WASM module: '+path);
  return bytes.toString('base64');
};
// The benchmark also needs a control without the original-sample PNG path.
const source=path=>text(path).replace(/^([ \t]*)\/\* precision \*\/ (.*)\n/gm,
  (_,indent,line)=>precision?indent+line+'\n':'')
  .replace(/\/\* precision: (.*?) \*\//g,(_,code)=>precision?code:'');
const tolerance=text('web/tolerance.js');
const engine="self.wasm='"+wasm('build/kontur.wasm')+"';\n"+tolerance+source('web/worker.js');
const precisionEngine=precision?"self.precisionWasm='"+wasm('build/precision/fit.wasm')+"';\n"+text('web/precision-worker.js'):'';
const shared=tolerance+source('web/trace-input.js')+(precision?text('web/precision-client.js'):'');
if(process.argv.includes('--module')){
  if(!precision)throw Error('The module requires both WASM engines.');
  const worker='const workerSource='+JSON.stringify(engine+precisionEngine)+';\n';
  fs.writeFileSync('build/kontur.mjs',worker+shared+source('web/svg.js')+text('web/module.js'));
  return;
}
const html=text('web/index.html')
  .replace('<!-- VERSION -->',text('package.blood').match(/version:\s*"([\d.]+)"/)[1])
  .replace('/* STYLE */',()=>text('web/style.css'))
  .replace('/* ENGINE */',()=>engine+precisionEngine)
  .replace('/* HAVN */',()=>b64('eksempel/havn/havn.png'))
  .replace('/* PNG */',()=>b64('eksempel/lunde.png'))
  .replace('/* SVG */',()=>source('web/svg.js'))
  .replace('/* CLIENT */',()=>shared+(precision?text('web/precision-ui.js'):'')+source('web/client.js'));
fs.writeFileSync(precision?'Kontur.html':'build/precision/standard.html',html);
