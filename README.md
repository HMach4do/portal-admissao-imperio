<p align="center">
  <img src="docs/tela-inicial.png" alt="Tela inicial do Portal de Admissão" width="100%">
</p>

<h1 align="center">Portal de Admissão</h1>

<p align="center">Admissão 100% digital: o candidato envia fichas e documentos pelo celular e o RH acompanha tudo num painel.</p>

<p align="center">
  <img src="https://img.shields.io/badge/JavaScript-323330?style=flat-square&logo=javascript&logoColor=white" alt="JavaScript">
  <img src="https://img.shields.io/badge/Cloudflare_Workers-F38020?style=flat-square&logo=cloudflare&logoColor=white" alt="Cloudflare Workers">
  <img src="https://img.shields.io/badge/D1_SQLite-003B57?style=flat-square&logo=sqlite&logoColor=white" alt="D1 SQLite">
  <img src="https://img.shields.io/badge/Tesseract.js-5A29E4?style=flat-square&logo=javascript&logoColor=white" alt="Tesseract.js">
</p>

<p align="center">
<a href="#sobre">Sobre</a> · <a href="#funcionalidades">Funcionalidades</a> · <a href="#arquitetura">Arquitetura</a> · <a href="#segurança">Segurança</a> · <a href="#como-rodar">Como rodar</a>
</p>

<br>

## Sobre

Numa rede varejista com mais de 40 lojas, a admissão era feita com fichas em papel e documentos enviados por mensagens soltas. O portal substitui esse processo: cada candidato recebe um link individual, preenche as fichas, assina e envia os documentos pelo celular. O RH acompanha tudo num painel restrito.

## Funcionalidades

- Fichas de admissão e de vale-transporte preenchidas e assinadas online
- Lista de documentos que muda conforme as respostas do candidato
- Leitura de documentos por OCR no próprio navegador
- Scanner pelo celular, com recorte e ajuste da foto
- Validação de CPF, telefone, CEP e e-mail, com aviso de erro de digitação no domínio
- Painel do RH com geração, envio e cancelamento de links

## Arquitetura

```mermaid
flowchart LR
    C[Candidato no celular] -->|link individual| P[Portal]
    P -->|OCR e scanner| P
    P --> W[API no Cloudflare Workers]
    RH[Equipe do RH] -->|acesso restrito| W
    W --> D[(Banco D1)]
    W -.->|opcional| R[Armazenamento R2]
    W -.->|opcional| E[E-mail via Resend]
```

- **Front-end:** HTML, CSS e JavaScript puro
- **Back-end:** Cloudflare Workers
- **Banco de dados:** Cloudflare D1 (SQLite)
- **Documentos:** Tesseract.js e PDF.js

## Segurança

| Cuidado | Como funciona |
|---|---|
| Link individual | Token aleatório de 256 bits, que o RH pode cancelar ou trocar |
| Sessão | Cookie `HttpOnly`, `Secure` e `SameSite` |
| Painel do RH | Assinatura do Cloudflare Access conferida no servidor, além da lista de e-mails autorizados |
| Arquivos | Tipo conferido pelo conteúdo do arquivo, com limite de 12 MB |
| Edição em duas abas | Controle de versão impede que uma aba apague o que a outra salvou |
| Uso abusivo | Limite de consultas por minuto e cabeçalhos HTTP de segurança |

## Como rodar

Precisa de Node.js 20 ou mais recente e Python 3.

```bash
git clone https://github.com/HMach4do/portal-admissao-imperio.git
cd portal-admissao-imperio
npm install
npx wrangler d1 migrations apply admissao-imperio --local
npx wrangler dev
```

O passo a passo de publicação e do acesso local ao painel está em [`PUBLICAR.md`](PUBLICAR.md).

> Repositório de portfólio: não contém dados reais de candidatos nem credenciais.

<br>

<p align="center"><sub>Desenvolvido por <a href="https://github.com/HMach4do">Heleonora Machado</a></sub></p>
