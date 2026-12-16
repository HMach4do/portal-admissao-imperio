# Portal de Admissão Império: como publicar no Cloudflare

Esta versão roda na conta Cloudflare da Império. O link não leva "chatgpt" nem "claude". O acesso funciona assim:

- **Pessoa candidata:** entra pelo **link individual** gerado pelo RH. O mesmo link funciona no celular e no computador, e a pessoa pode fechar a página e continuar depois.
- **RH:** entra em `/administracao` pelo **Cloudflare Access**. O Access envia um código para o e-mail, e só passam os e-mails autorizados.

Publique primeiro no endereço gratuito `.workers.dev`. Dá para trocar pelo domínio da Império depois, sem perder dados (veja a seção 7).

---

## 1. O que você precisa

- Uma conta gratuita no Cloudflare: https://dash.cloudflare.com/sign-up
- Um computador com **Node.js 20 ou mais novo** (https://nodejs.org) e **Python 3** (https://python.org).
- Esta pasta descompactada no computador.

Abra o terminal (no Windows, o "Prompt de Comando" ou o "PowerShell") **dentro desta pasta** e rode:

```
npm install --save-dev wrangler
npx wrangler login
```

O navegador vai abrir para você autorizar o acesso à conta Cloudflare.

## 2. Criar o banco de dados e o armazenamento

```
npx wrangler d1 create admissao-imperio
```

O comando mostra um `database_id`. Copie esse valor e cole no arquivo `wrangler.toml`, no lugar de `COLE_AQUI_O_ID_DO_BANCO`.

```
npx wrangler r2 bucket create admissao-imperio
npx wrangler d1 migrations apply admissao-imperio --remote
```

> Se o Cloudflare pedir para ativar o R2, ative no painel (menu **R2**). Ele pode pedir um cartão mesmo no uso gratuito.

## 3. Informar os e-mails do RH

No `wrangler.toml`, troque `RH_EMAILS` pelos e-mails da equipe que vai usar o painel, separados por vírgula:

```
RH_EMAILS = "fulana@imperio.com.br, ciclano@imperio.com.br"
```

## 4. Publicar

```
npx wrangler deploy
```

No fim aparece o endereço, por exemplo `https://admissao-imperio.SEU-SUBDOMINIO.workers.dev`. O portal já abre nesse endereço. O painel do RH ainda fica **bloqueado** até o passo 5. Ele já vem bloqueado de propósito.

## 5. Proteger o painel do RH (Cloudflare Access)

1. No painel do Cloudflare, abra **Zero Trust**. Na primeira vez, escolha um nome de equipe, por exemplo `imperio`, e o plano **Free**.
2. Vá em **Access controls → Applications → Create new application → Self-hosted**.
3. Em **Public hostname**, adicione **4 destinos**, todos com o endereço do passo 4:
   - caminho `administracao`
   - caminho `api/rh/*`
   - caminho `rh.js`
   - caminho `admin.js`

   **Não proteja o endereço inteiro.** Senão as pessoas candidatas também vão ter que fazer login.
4. Crie uma **política** do tipo **Allow**, com a regra **Emails** e os mesmos e-mails do RH.
5. Em **Login methods**, deixe ativo o **One-time PIN**, que envia um código para o e-mail.
6. Salve. Abra a aplicação criada e copie o **Application Audience (AUD) Tag**.
7. No `wrangler.toml`, preencha:
   ```
   ACCESS_TEAM_DOMAIN = "imperio.cloudflareaccess.com"   # o nome da equipe + .cloudflareaccess.com
   ACCESS_AUD = "o AUD Tag copiado"
   ```
8. Publique de novo: `npx wrangler deploy`

Para testar, abra `/administracao`. O Access pede o e-mail e envia um código. Depois disso, o painel abre.

> O servidor também confere o token do Access e a lista `RH_EMAILS`. Se algo ficar mal configurado, o painel fica fechado. Ele não fica aberto por engano.

## 6. Recursos opcionais

**E-mails de confirmação (Resend).** Crie uma conta em https://resend.com, verifique um domínio da Império e rode:

```
npx wrangler secret put RESEND_API_KEY
```

Depois preencha `MAIL_FROM` no `wrangler.toml`, por exemplo `MAIL_FROM = "RH Império <rh@imperio.com.br>"`, e publique de novo.

**Busca de linhas de ônibus (Google Routes API).** Ative a Routes API no Google Cloud, crie uma chave e rode:

```
npx wrangler secret put GOOGLE_ROUTES_API_KEY
```

Sem essas chaves, o portal funciona normalmente. A pessoa só não recebe o e-mail, e os trajetos continuam abrindo no Google Maps.

## 7. Trocar para o domínio da Império, depois

1. O domínio precisa estar administrado pelo Cloudflare (veja a conversa com o TI).
2. No painel: **Workers & Pages → admissao-imperio → Settings → Domains & Routes → Add → Custom domain**, por exemplo `admissao.imperio.com.br`.
3. No Access (passo 5), adicione os mesmos 4 caminhos com o domínio novo.
4. Mantenha o `.workers.dev` ligado por algumas semanas. Os links já enviados funcionam nos dois endereços.

Os dados ficam no banco e no armazenamento, então nada se perde na troca.

## 8. Usando no dia a dia

1. O RH abre `/administracao` e preenche **Nova admissão** com o nome e, se quiser, o WhatsApp, a filial, o cargo e a data.
2. Clica em **Gerar link de admissão**, depois em **Copiar link** ou **Enviar pelo WhatsApp**. Essa opção abre o WhatsApp com a mensagem pronta.
3. A pessoa abre o link, preenche, assina e envia. A pasta dela aparece na lista.
4. Se o link vazar ou a pessoa perder, abra a pasta e use **Gerar novo link**. O link anterior para de funcionar, e o que já foi preenchido continua salvo.

## 9. Testar no próprio computador, sem publicar

Crie um arquivo `.dev.vars` com:

```
MODO_LOCAL=1
RH_EMAIL_LOCAL=rh@teste.com.br
RH_EMAILS=rh@teste.com.br
```

Depois rode:

```
npx wrangler d1 migrations apply admissao-imperio --local
npx wrangler dev
```

Abra http://localhost:8787/administracao. Esse atalho de login só vale no `localhost` e nunca no endereço publicado.

---

### O que mudou em relação à versão do ChatGPT

- O login pela conta do ChatGPT saiu e entrou o link individual. O RH ganhou a geração, cópia, envio por WhatsApp e cancelamento de links.
- O painel do RH agora é protegido pelo Cloudflare Access e pela lista `RH_EMAILS`.
- Imagens, modelos e os arquivos de leitura de documentos passaram a ser servidos como arquivos estáticos. Assim o servidor fica pequeno e cabe no plano gratuito.
- As pastas que estão no site antigo não vêm junto. Quem já começou por lá precisa receber um link novo.
