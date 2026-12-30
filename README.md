# Portal de Admissão

Portal web que digitaliza a admissão de novos colaboradores numa rede varejista com mais de 40 lojas. O candidato preenche as fichas e envia os documentos pelo celular, e o RH acompanha tudo num painel. Isso substitui papel, e-mail e WhatsApp.

## Problema
A admissão era feita com fichas em papel e documentos mandados por mensagens soltas. Isso gerava retrabalho, documentos ilegíveis e pouca visibilidade do andamento.

## Funcionalidades
- **Link individual por candidato**, gerado pelo RH (token seguro, que pode ser revogado)
- **Fichas online**: ficha de admissão e de vale-transporte, com cálculo de rotas e prazos
- **Leitura de documentos no navegador** com OCR (Tesseract.js) e PDF.js, sem enviar a imagem a terceiros
- **Scanner pelo celular** com recorte e ajuste da foto do documento
- **Painel do RH** com login restrito para acompanhar e baixar os processos
- **Segurança**: cabeçalhos HTTP, proteção contra CSRF e limite de requisições

## Arquitetura
| Camada | Tecnologia |
|---|---|
| Front-end | HTML, CSS e JavaScript puros (`index.html`, `admin.html`) |
| Back-end | Cloudflare Workers (`server.js`, `rhserver.js`, `acesso.js`) |
| Banco de dados | Cloudflare D1 (SQLite), com migrações em `drizzle/` |
| Build | Scripts Python em `scripts/` |

## Como rodar localmente
```bash
npm install
npx wrangler dev
```
O passo a passo de publicação está em [`PUBLICAR.md`](PUBLICAR.md).

> Repositório de portfólio: não contém dados reais de candidatos nem credenciais.
