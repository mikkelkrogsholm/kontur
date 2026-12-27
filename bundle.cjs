const fs=require('node:fs');
const text=path=>fs.readFileSync(path,'utf8');
const b64=path=>fs.readFileSync(path).toString('base64');
const wasm=fs.readFileSync('build/kontur.wasm');
if(WebAssembly.Module.imports(new WebAssembly.Module(wasm)).length)throw Error('Expected a standalone WASM module');
const html=text('web/index.html')
  .replace('/* STYLE */',()=>text('web/style.css'))
  .replace('/* ENGINE */',()=>"self.wasm='"+wasm.toString('base64')+"';\n"+text('web/worker.js'))
  .replace('/* HAVN */',()=>b64('eksempel/havn/havn.png'))
  .replace('/* PNG */',()=>b64('eksempel/lunde.png'))
  .replace('/* SVG */',()=>text('web/svg.js'))
  .replace('/* CLIENT */',()=>text('web/client.js'));
fs.writeFileSync('Kontur.html',html);
