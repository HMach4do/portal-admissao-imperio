"""Gera o pacote de publicação para o Cloudflare Workers em dist/.

dist/public  -> arquivos públicos servidos direto pelo Cloudflare (páginas, imagens, leitura de documentos)
dist/server  -> o Worker (API, links individuais, painel do RH)
"""
from pathlib import Path
import base64, gzip, json, re, shutil

root = Path(__file__).resolve().parent.parent
dist = root / 'dist'
public = dist / 'public'


def source(n):
    return (root / n).read_text(encoding='utf-8')


shutil.rmtree(dist, ignore_errors=True)
(dist / 'server').mkdir(parents=True)
public.mkdir(parents=True)

# Arquivos públicos
transport = source('transporte.js').replace('STORE_DATA', source('lojas.json')).replace('WINDOW_DATA', source('transporte/prazos.json'))
for n in ['index.html', 'style.css', 'abertura.js', 'glass.js', 'app.js', 'documentos.js', 'scanner.js', 'logo.webp']:
    shutil.copy(root / n, public / n)
(public / 'forms.js').write_text(transport + '\n' + source('forms.js'), encoding='utf-8')
for pasta, padrao in [('uniforme', '*.webp'), ('modelos', '*.jpg')]:
    (public / pasta).mkdir()
    for f in (root / pasta).glob(padrao):
        shutil.copy(f, public / pasta / f.name)
(public / 'transporte').mkdir()
shutil.copy(root / 'transporte/matriz.txt.gz', public / 'transporte/matriz.txt.gz')

# Leitura de documentos (pdf.js e Tesseract), guardada compactada em worker/leitura-assets.js
tabela = json.loads(re.search(r'assets=(\{.*?\});', source('worker/leitura-assets.js'), re.S).group(1))
(public / 'leitura').mkdir()
for nome, dado in tabela.items():
    if nome == 'analise.js':
        continue
    bruto = base64.b64decode(dado)
    (public / 'leitura' / nome).write_bytes(bruto if nome.endswith('.gz') else gzip.decompress(bruto))
shutil.copy(root / 'leitura.js', public / 'leitura/analise.js')

(public / '_headers').write_text("""/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: same-origin
  X-Frame-Options: DENY
  Strict-Transport-Security: max-age=31536000; includeSubDomains
  Permissions-Policy: camera=(self), microphone=(), geolocation=(), payment=()
  Content-Security-Policy: frame-ancestors 'none'; base-uri 'self'; object-src 'none'; form-action 'self'
  Cross-Origin-Opener-Policy: same-origin
  Cache-Control: no-cache
/leitura/*
  Cache-Control: public, max-age=86400
/uniforme/*
  Cache-Control: public, max-age=86400
/modelos/*
  Cache-Control: public, max-age=86400
""", encoding='utf-8')

# Worker: só as páginas restritas do RH ficam dentro dele
assets = {
    '/administracao': ['text/html; charset=utf-8', source('admin.html')],
    '/rh.js': ['text/javascript; charset=utf-8', source('rh.js')],
    '/admin.js': ['text/javascript; charset=utf-8', source('admin.js')],
}
w = 'const ASSETS=' + json.dumps(assets, ensure_ascii=False) + ';\n'
w += transport + '\n'
w += 'const validators=(()=>{const window={};\n' + source('documentos.js') + '\n' + source('forms.js') + '\nreturn window;})();\nconst serverChecklist=validators.documentChecklist;\n'
w += source('armazenamento.js') + '\n' + source('rhserver.js') + '\n' + source('server.js') + '\n' + source('acesso.js') + '\n' + source('loginrh.js')
(dist / 'server/index.js').write_text(w, encoding='utf-8')
print('Pacote gerado em', dist)
