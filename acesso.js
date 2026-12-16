// Acesso ao portal fora do ChatGPT Sites.
// RH: Cloudflare Access protege /administracao e /api/rh/*; o Worker confere o token assinado e a lista RH_EMAILS.
// Pessoa candidata: entra por um link individual (/c/<token>) gerado pelo RH; o token fica num cookie do navegador.
const sessaoCookie='__Host-imperio-admissao';
const novoToken=()=>Array.from(crypto.getRandomValues(new Uint8Array(32)),v=>v.toString(16).padStart(2,'0')).join('');
const b64url=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')+'='.repeat((4-s.length%4)%4)),c=>c.charCodeAt(0));
let chavesAccess={em:0,equipe:'',chaves:[]};
async function chavesDoAccess(equipe,renovar=false){
 if(!renovar&&chavesAccess.equipe===equipe&&chavesAccess.chaves.length&&Date.now()-chavesAccess.em<3600000)return chavesAccess.chaves;
 const r=await fetch('https://'+equipe+'/cdn-cgi/access/certs',{signal:AbortSignal.timeout(5000)});
 if(!r.ok)throw Error('Chaves do Access indisponíveis');
 chavesAccess={em:Date.now(),equipe,chaves:(await r.json()).keys||[]};
 return chavesAccess.chaves;
}
async function emailDoAccess(request,env){
 const equipe=String(env.ACCESS_TEAM_DOMAIN||'').trim().replace(/^https?:\/\//,'').replace(/\/.*$/,'');
 const aud=String(env.ACCESS_AUD||'').trim(),jwt=request.headers.get('Cf-Access-Jwt-Assertion')||'';
 if(!equipe||!aud||!jwt)return '';
 const partes=jwt.split('.');if(partes.length!==3)return '';
 try{
  const texto=s=>JSON.parse(new TextDecoder().decode(b64url(s)));
  const cab=texto(partes[0]),dados=texto(partes[1]);
  if(cab.alg!=='RS256')return '';
  let jwk=(await chavesDoAccess(equipe)).find(k=>k.kid===cab.kid);
  if(!jwk)jwk=(await chavesDoAccess(equipe,true)).find(k=>k.kid===cab.kid);
  if(!jwk)return '';
  const chave=await crypto.subtle.importKey('jwk',{kty:jwk.kty,n:jwk.n,e:jwk.e,alg:'RS256',ext:true},{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['verify']);
  if(!await crypto.subtle.verify('RSASSA-PKCS1-v1_5',chave,b64url(partes[2]),new TextEncoder().encode(partes[0]+'.'+partes[1])))return '';
  const agora=Date.now()/1000;
  if(typeof dados.exp!=='number'||dados.exp<agora||(dados.nbf&&dados.nbf>agora+60))return '';
  if(dados.iss!=='https://'+equipe)return '';
  if(!(Array.isArray(dados.aud)?dados.aud:[dados.aud]).includes(aud))return '';
  return String(dados.email||'').trim().toLowerCase();
 }catch{return ''}
}
// Administradores fixos (RH_EMAILS no wrangler.toml): não podem ser removidos pelo painel.
const adminsRH=env=>String(env.RH_EMAILS||'').toLowerCase().split(',').map(v=>v.trim()).filter(Boolean);
// Equipe do RH cadastrada pelo painel (aba "Equipe do RH").
async function equipeRH(b){const obj=await b.get('rh/equipe.json');const e=obj?await obj.json():null;return Array.isArray(e?.emails)?e.emails:[]}
// O e-mail já verificado antes da senha: pelo Cloudflare Access ou, só no computador local, pelo RH_EMAIL_LOCAL.
async function emailPreVerificado(request,env){
 const email=await emailDoAccess(request,env);if(email)return email;
 // Só para testes no próprio computador (wrangler dev): nunca vale em um endereço publicado.
 if(env.MODO_LOCAL==='1'&&['localhost','127.0.0.1'].includes(new URL(request.url).hostname))return String(env.RH_EMAIL_LOCAL||'').trim().toLowerCase();
 return '';
}
// Com o Access configurado, o painel exige o código do Access antes da senha.
// Sem ele, o login é por e-mail e senha (veja loginrh.js).
const modoAccess=(env,request)=>!!(String(env.ACCESS_TEAM_DOMAIN||'').trim()&&String(env.ACCESS_AUD||'').trim())||(env.MODO_LOCAL==='1'&&!!String(env.RH_EMAIL_LOCAL||'').trim()&&['localhost','127.0.0.1'].includes(new URL(request.url).hostname));
async function emailAutorizadoRH(env,b,email){
 if(!email)return false;
 return adminsRH(env).includes(email)||(await equipeRH(b)).includes(email);
}
// No modo Access: devolve o e-mail da pessoa do RH autorizada, ou '' quando o acesso não é permitido.
async function identidadeRH(request,env){
 const email=await emailPreVerificado(request,env);
 return await emailAutorizadoRH(env,intakeBucket(armazenamento(env)),email)?email:'';
}
function tokenDoCookie(request){
 const par=(request.headers.get('Cookie')||'').split(';').map(s=>s.trim()).find(s=>s.startsWith(sessaoCookie+'='));
 const token=par?par.slice(sessaoCookie.length+1):'';
 return /^[a-f0-9]{64}$/.test(token)?token:'';
}
async function conviteDoToken(b,token){
 if(!/^[a-f0-9]{64}$/.test(token||''))return null;
 const obj=await b.get('convites/'+await hash(token)+'.json');if(!obj)return null;
 const c=await obj.json();return c&&!c.revogado&&/^[-.\w]{1,200}$/.test(c.id||'')?c:null;
}
// Gera um novo link para a pasta e cancela o anterior, se houver.
async function emitirConvite(b,id,dados){
 const put=(k,v)=>b.put(k,JSON.stringify(v),{httpMetadata:{contentType:'application/json'}});
 const antigoObj=await b.get('rh/convites/'+id+'.json'),antigo=antigoObj?await antigoObj.json():null;
 if(antigo?.token)await put('convites/'+await hash(antigo.token)+'.json',{id,revogado:true});
 const token=novoToken(),criado=new Date().toISOString();
 await put('convites/'+await hash(token)+'.json',{id,criado});
 const registro={token,criado,telefone:dados.telefone??antigo?.telefone??'',criadoPor:dados.actor||'RH'};
 await put('rh/convites/'+id+'.json',registro);
 return registro;
}
async function cancelarConvite(b,id){
 const obj=await b.get('rh/convites/'+id+'.json');if(!obj)return false;
 const registro=await obj.json();if(!registro.token)return false;
 await b.put('convites/'+await hash(registro.token)+'.json',JSON.stringify({id,revogado:true}));
 await b.put('rh/convites/'+id+'.json',JSON.stringify({...registro,cancelado:new Date().toISOString()}));
 return true;
}
function paginaAviso(titulo,texto,status){
 const esc=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
 return new Response('<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(titulo)+' | Império</title><link rel="stylesheet" href="/style.css"></head><body class="imperio-glass"><header><div class="wrap top"><img src="/logo.webp" alt="Império Móveis e Eletro"><span class="divider"></span><span class="portal">Portal de Admissão</span></div></header><main class="wrap"><section class="card" style="margin:2rem auto;max-width:640px"><h1>'+esc(titulo)+'</h1><p>'+esc(texto)+'</p></section></main></body></html>',{status,headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff'}});
}
// GET /c/<token>: guarda o link neste navegador e abre o portal.
async function abrirConvite(env,token){
 const c=await conviteDoToken(intakeBucket(armazenamento(env)),token);
 if(!c)return paginaAviso('Link inativo','Este link de admissão não está mais ativo. Fale com o RH da Império para receber um novo link.',404);
 return new Response(null,{status:303,headers:{Location:'/','Set-Cookie':sessaoCookie+'='+token+'; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=7776000','Cache-Control':'no-store','Referrer-Policy':'no-referrer'}});
}
