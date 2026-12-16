// Senha do painel do RH, pedida depois do código por e-mail do Cloudflare Access.
// - Primeiro acesso: senha padrão, com troca obrigatória logo em seguida.
// - A senha vence a cada 90 dias e o portal pede a troca depois do login.
// - 5 senhas erradas bloqueiam o acesso por 15 minutos.
// - Um administrador pode redefinir a senha de outra pessoa (volta para a senha padrão).
const SENHA_PADRAO='Imperio123';
const VALIDADE_SENHA=90*86400000;
const DURACAO_SESSAO=12*3600000;
const ITERACOES_SENHA=10000;
const cookieRH='__Host-imperio-rh';
const chaveSenha=email=>'rh/senhas/'+encodeURIComponent(email)+'.json';
const hexDe=bytes=>Array.from(bytes,v=>v.toString(16).padStart(2,'0')).join('');
async function derivarSenha(senha,saltHex,iteracoes){
 const salt=Uint8Array.from(saltHex.match(/../g),h=>parseInt(h,16));
 const chave=await crypto.subtle.importKey('raw',new TextEncoder().encode(senha),'PBKDF2',false,['deriveBits']);
 return hexDe(new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt,iterations:iteracoes},chave,256)));
}
async function lerJSON(b,k){const o=await b.get(k);return o?o.json():null}
const gravarJSON=(b,k,v)=>b.put(k,JSON.stringify(v),{httpMetadata:{contentType:'application/json'}});
function erroSenhaNova(nova,atual){
 if(typeof nova!=='string'||nova.length<8)return 'A nova senha precisa ter pelo menos 8 caracteres.';
 if(nova.length>128)return 'A nova senha pode ter no máximo 128 caracteres.';
 if(!/[A-Za-zÀ-ÿ]/.test(nova)||!/\d/.test(nova))return 'Use letras e números na nova senha.';
 if(nova.toLowerCase()===SENHA_PADRAO.toLowerCase())return 'A nova senha não pode ser a senha padrão.';
 if(nova===atual)return 'A nova senha precisa ser diferente da atual.';
 return '';
}
// Situação da senha: sem registro = ainda na senha padrão.
function situacaoSenha(reg){
 if(!reg||reg.padrao)return 'primeiro';
 if(Date.parse(reg.alterada)+VALIDADE_SENHA<Date.now())return 'expirada';
 return '';
}
async function conferirSenha(reg,senha){
 if(!reg||reg.padrao)return senha===SENHA_PADRAO;
 return await derivarSenha(senha,reg.salt,reg.iteracoes)===reg.hash;
}
function cookieDaSessao(request){
 const par=(request.headers.get('Cookie')||'').split(';').map(s=>s.trim()).find(s=>s.startsWith(cookieRH+'='));
 const t=par?par.slice(cookieRH.length+1):'';return /^[a-f0-9]{64}$/.test(t)?t:'';
}
// Sessão aberta neste navegador. No modo Access, ela precisa ser do mesmo e-mail que passou pelo Access.
async function sessaoAtual(request,env,b,emailAccess){
 const token=cookieDaSessao(request);if(!token)return null;
 const k='rh/sessoes/'+await hash(token),s=await lerJSON(b,k);
 if(!s||s.expira<Date.now()||(emailAccess&&s.email!==emailAccess)){if(s&&s.expira<Date.now())await b.delete(k);return null}
 if(!await emailAutorizadoRH(env,b,s.email)){await b.delete(k);return null}
 const reg=await lerJSON(b,chaveSenha(s.email));
 if((reg?.versao||0)!==s.versao){await b.delete(k);return null}
 return {chave:k,reg,email:s.email};
}
const respostaRH=(obj,status=200,cookie)=>{const h={'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'};if(cookie)h['Set-Cookie']=cookie;return new Response(JSON.stringify(obj),{status,headers:h})};
// Devolve {resposta} para as rotas de login e para quem não pode seguir, ou {email} de quem está logado.
async function portaoRH(request,env,b,route){
 const comAccess=modoAccess(env,request);
 let emailAccess='';
 if(comAccess){emailAccess=await emailPreVerificado(request,env);if(!await emailAutorizadoRH(env,b,emailAccess))return {resposta:respostaRH({error:'Acesso restrito ao RH autorizado.'},403)}}
 const sessao=await sessaoAtual(request,env,b,emailAccess);
 const motivo=sessao?situacaoSenha(sessao.reg):'';
 if(route==='sessao'&&request.method==='GET')return {resposta:respostaRH({email:sessao?.email||emailAccess,logado:!!sessao,pedeEmail:!comAccess,trocarSenha:motivo,validadeDias:90})};
 if(route==='login'&&request.method==='POST'){
  const pedido=await request.json().catch(()=>({})),senha=pedido.senha;
  const email=comAccess?emailAccess:String(pedido.email||'').trim().toLowerCase().slice(0,254);
  if(!comAccess&&!email)return {resposta:respostaRH({error:'Informe o e-mail.'},400)};
  if(typeof senha!=='string'||!senha||senha.length>128)return {resposta:respostaRH({error:'Informe a senha.'},400)};
  const incorreto='E-mail ou senha incorretos.';
  // E-mail fora da equipe: mesma resposta e o mesmo esforço de cálculo de uma senha errada.
  if(!await emailAutorizadoRH(env,b,email)){await derivarSenha(senha,'00'.repeat(16),ITERACOES_SENHA);return {resposta:respostaRH({error:comAccess?'Senha incorreta.':incorreto},401)}}
  const k=chaveSenha(email),reg=await lerJSON(b,k);
  if(reg?.bloqueadoAte>Date.now())return {resposta:respostaRH({error:'Muitas tentativas erradas. Tente de novo em '+Math.ceil((reg.bloqueadoAte-Date.now())/60000)+' minuto(s).'},429)};
  if(!await conferirSenha(reg,senha)){
   const falhas=(reg?.falhas||0)+1,novo={...(reg||{padrao:true,versao:0}),falhas};
   if(falhas>=5){novo.falhas=0;novo.bloqueadoAte=Date.now()+15*60000}
   await gravarJSON(b,k,novo);
   return {resposta:respostaRH({error:falhas>=5?'Senha incorreta. O acesso foi bloqueado por 15 minutos.':(comAccess?'Senha incorreta.':incorreto)},401)};
  }
  if(reg&&(reg.falhas||reg.bloqueadoAte))await gravarJSON(b,k,{...reg,falhas:0,bloqueadoAte:0});
  const token=hexDe(crypto.getRandomValues(new Uint8Array(32)));
  await gravarJSON(b,'rh/sessoes/'+await hash(token),{email,versao:reg?.versao||0,criada:new Date().toISOString(),expira:Date.now()+DURACAO_SESSAO});
  return {resposta:respostaRH({ok:true,trocarSenha:situacaoSenha(reg)},200,cookieRH+'='+token+'; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age='+DURACAO_SESSAO/1000)};
 }
 if(route==='logout'&&request.method==='POST'){
  if(sessao)await b.delete(sessao.chave);
  return {resposta:respostaRH({ok:true},200,cookieRH+'=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0')};
 }
 if(!sessao)return {resposta:respostaRH({error:'Entre com a sua senha para continuar.',login:true},401)};
 const email=sessao.email;
 if(route==='senha'&&request.method==='POST'){
  const {atual,nova}=await request.json().catch(()=>({}));
  if(typeof atual!=='string'||!await conferirSenha(sessao.reg,atual))return {resposta:respostaRH({error:'A senha atual está incorreta.'},400)};
  const erro=erroSenhaNova(nova,atual);if(erro)return {resposta:respostaRH({error:erro},400)};
  const salt=hexDe(crypto.getRandomValues(new Uint8Array(16))),versao=(sessao.reg?.versao||0)+1;
  await gravarJSON(b,chaveSenha(email),{hash:await derivarSenha(nova,salt,ITERACOES_SENHA),salt,iteracoes:ITERACOES_SENHA,alterada:new Date().toISOString(),padrao:false,versao,falhas:0,bloqueadoAte:0});
  // A troca encerra as outras sessões; esta continua aberta com a versão nova.
  await gravarJSON(b,sessao.chave,{email,versao,criada:new Date().toISOString(),expira:Date.now()+DURACAO_SESSAO});
  await gravarJSON(b,'rh/events/config/'+new Date().toISOString()+'-'+crypto.randomUUID(),{data:new Date().toISOString(),acao:'Trocou a própria senha',responsavel:email});
  return {resposta:respostaRH({ok:true})};
 }
 if(motivo)return {resposta:respostaRH({error:motivo==='primeiro'?'Crie a sua senha pessoal para continuar.':'A sua senha venceu. Crie uma nova para continuar.',trocarSenha:motivo},403)};
 return {email};
}
// Usado pela aba "Equipe do RH": volta a senha da pessoa para a padrão e encerra as sessões dela.
async function redefinirSenhaRH(b,email){
 const k=chaveSenha(email),reg=await lerJSON(b,k);
 await gravarJSON(b,k,{padrao:true,versao:(reg?.versao||0)+1,falhas:0,bloqueadoAte:0});
}
