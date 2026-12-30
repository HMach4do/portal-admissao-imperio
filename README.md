<div align="center">

# 🗂️ Portal de Admissão

**Admissão 100% digital: o candidato envia fichas e documentos pelo celular e o RH acompanha tudo num painel.**

![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Cloudflare Workers](https://img.shields.io/badge/Cloudflare_Workers-F38020?style=for-the-badge&logo=cloudflare&logoColor=white)
![Cloudflare D1](https://img.shields.io/badge/D1_(SQLite)-003B57?style=for-the-badge&logo=sqlite&logoColor=white)
![Tesseract.js](https://img.shields.io/badge/OCR-Tesseract.js-5A29E4?style=for-the-badge)

![Status](https://img.shields.io/badge/status-em%20produção-2ea44f?style=flat-square)

</div>

## 📑 Índice
- [Problema](#-problema)
- [Solução](#-solução)
- [Funcionalidades](#-funcionalidades)
- [Fluxo](#-fluxo)
- [Arquitetura](#-arquitetura)
- [Como rodar](#-como-rodar)

## ❗ Problema
Numa rede varejista com mais de 40 lojas, a admissão era feita com fichas em papel e documentos enviados por mensagens soltas. Isso gerava retrabalho, fotos ilegíveis e nenhuma visibilidade do andamento.

## ✅ Solução
Um portal web em que cada candidato recebe um link individual, preenche as fichas e envia os documentos pelo celular. O RH acompanha e baixa tudo num painel restrito.

## ✨ Funcionalidades
- 🔗 **Link individual por candidato**, com token seguro que pode ser revogado
- 📝 **Fichas online**: admissão e vale-transporte, com cálculo de rotas e prazos
- 🔍 **OCR no navegador** (Tesseract.js + PDF.js): o documento é lido sem ir para terceiros
- 📷 **Scanner pelo celular**, com recorte e ajuste da foto
- 🧑‍💼 **Painel do RH** com login restrito
- 🛡️ **Segurança**: cabeçalhos HTTP, proteção contra CSRF e limite de requisições

## 🔄 Fluxo
```mermaid
flowchart LR
  RH[RH gera o link] --> C[Candidato abre no celular]
  C --> F[Preenche as fichas]
  C --> D[Fotografa os documentos]
  D --> O[OCR no navegador]
  F & O --> W[(Cloudflare Worker + D1)]
  W --> P[Painel do RH]
```

## 🏗️ Arquitetura
| Camada | Tecnologia | Arquivos |
|---|---|---|
| Front-end | HTML, CSS, JavaScript puro | `index.html`, `admin.html`, `style.css` |
| Back-end | Cloudflare Workers | `server.js`, `rhserver.js`, `acesso.js` |
| Banco | Cloudflare D1 (SQLite) | `drizzle/` (migrações) |
| Documentos | Tesseract.js, PDF.js | `leitura.js`, `scanner.js` |
| Build | Python | `scripts/` |

## 🚀 Como rodar
```bash
npm install
npx wrangler dev
```
O passo a passo de publicação está em [`PUBLICAR.md`](PUBLICAR.md).

> ℹ️ Repositório de portfólio: não contém dados reais de candidatos nem credenciais.

---

<div align="center">

Feito por **[Heleonora Machado](https://github.com/HMach4do)**

</div>
