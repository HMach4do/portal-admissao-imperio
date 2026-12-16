from pathlib import Path
import gzip, base64, json
root=Path(__file__).resolve().parents[1]
deps=Path('/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules')
files={name:deps/pkg/name for pkg,names in {'pdfjs-dist/build':['pdf.min.mjs','pdf.worker.min.mjs'],'tesseract.js/dist':['tesseract.esm.min.js','worker.min.js'],'tesseract.js-core':['tesseract-core-lstm.js','tesseract-core-lstm.wasm']}.items() for name in names}
files.update({'eng.traineddata.gz':Path('/usr/share/tesseract-ocr/5/tessdata/eng.traineddata'),'analise.js':root/'leitura.js'})
assets={k:base64.b64encode(gzip.compress(v.read_bytes(),mtime=0)).decode() for k,v in files.items()}
(root/'worker/leitura-assets.js').write_text("""function servirLeitura(path) {
  if(!path.startsWith('/leitura/')) return null;
  const name=path.slice('/leitura/'.length), assets=TABLE;
  if(!Object.hasOwn(assets,name)) return new Response(null,{status:404});
  const bytes=Uint8Array.from(atob(assets[name]),c=>c.charCodeAt(0));
  const packed=name.endsWith('.gz'), body=packed?bytes:new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
  return new Response(body,{headers:{'Content-Type':packed?'application/gzip':name.endsWith('.wasm')?'application/wasm':'text/javascript; charset=utf-8','Cache-Control':'private,max-age=86400','X-Content-Type-Options':'nosniff'}});
}
""".replace('TABLE',json.dumps(assets,separators=(',',':'))))
