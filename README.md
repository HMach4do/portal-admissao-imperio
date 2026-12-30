<p align="center">
  <img src="docs/tela-inicial.png" alt="Tela inicial do Portal de Admissão" width="100%">
</p>

<h1 align="center">Portal de Admissão</h1>

<p align="center">Admissão 100% digital: o candidato envia fichas e documentos pelo celular e o RH acompanha tudo num painel.</p>

<p align="center">
  <img src="https://img.shields.io/badge/JavaScript-323330?style=flat-square&logo=javascript&logoColor=white" alt="JavaScript">
  <img src="https://img.shields.io/badge/Cloudflare_Workers-F38020?style=flat-square&logo=cloudflare&logoColor=white" alt="Cloudflare_Workers">
  <img src="https://img.shields.io/badge/D1_SQLite-003B57?style=flat-square&logo=sqlite&logoColor=white" alt="D1_SQLite">
  <img src="https://img.shields.io/badge/Tesseract.js-5A29E4?style=flat-square&logo=javascript&logoColor=white" alt="Tesseract.js">
</p>

<p align="center">
<a href="#sobre">Sobre</a> · <a href="#funcionalidades">Funcionalidades</a> · <a href="#tecnologias">Tecnologias</a> · <a href="#como-rodar">Como rodar</a>
</p>

<br>
## Sobre

Numa rede varejista com mais de 40 lojas, a admissão era feita com fichas em papel e documentos enviados por mensagens soltas. O portal substitui esse processo: cada candidato recebe um link individual, preenche as fichas e envia os documentos pelo celular. O RH acompanha tudo num painel restrito.

## Funcionalidades

- Link individual por candidato, com token seguro que pode ser revogado
- Fichas de admissão e de vale-transporte preenchidas online
- Leitura de documentos por OCR no próprio navegador
- Scanner pelo celular, com recorte e ajuste da foto
- Painel do RH com login restrito
- Proteção contra CSRF, cabeçalhos de segurança e limite de requisições

## Tecnologias

- **Front-end:** HTML, CSS e JavaScript puro
- **Back-end:** Cloudflare Workers
- **Banco de dados:** Cloudflare D1 (SQLite)
- **Documentos:** Tesseract.js e PDF.js

## Como rodar

```bash
npm install
npx wrangler dev
```

O passo a passo de publicação está em [`PUBLICAR.md`](PUBLICAR.md).

> Repositório de portfólio: não contém dados reais de candidatos nem credenciais.

<br>

<p align="center"><sub>Desenvolvido por <a href="https://github.com/HMach4do">Heleonora Machado</a></sub></p>
