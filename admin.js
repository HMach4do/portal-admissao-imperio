const main=document.getElementById('main');
async function apiRH(path,body){
  const r=await fetch('/api/rh/'+path,body===undefined?{}:{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
  const j=await r.json().catch(()=>({}));if(!r.ok)throw Error(j.error||'Não foi possível acessar a área do RH.');return j;
}
function caixaRH(titulo,texto){
  const s=document.createElement('section');s.className='card';s.style.cssText='margin:2rem auto;max-width:460px;color:#162d51';
  const h=document.createElement('h1');h.textContent=titulo;h.style.fontSize='1.6rem';s.append(h);
  if(texto){const p=document.createElement('p');p.textContent=texto;s.append(p)}
  const aviso=document.createElement('p');aviso.setAttribute('role','alert');aviso.style.color='#9a3426';
  const form=document.createElement('form');form.style.cssText='display:grid;gap:14px';s.append(form,aviso);
  main.replaceChildren(s);return {form,aviso};
}
function campoSenha(form,rotulo,auto){
  const l=document.createElement('label');l.style.cssText='display:grid;gap:5px;font-weight:600';l.textContent=rotulo;
  const i=document.createElement('input');i.type='password';i.required=true;i.autocomplete=auto;i.maxLength=128;
  i.style.cssText='font:inherit;padding:10px 12px;border:1px solid #bac9de;border-radius:8px';l.append(i);form.append(l);return i;
}
function botaoRH(form,texto,principal=true){
  const b=document.createElement('button');b.textContent=texto;b.type=principal?'submit':'button';
  b.style.cssText='font:inherit;padding:10px 16px;border-radius:10px;cursor:pointer;'+(principal?'color:white;border:0;background:linear-gradient(110deg,#1746ce,#102e88)':'color:#133c96;border:1px solid #c9d6ea;background:white');
  form.append(b);return b;
}
function enviarCom(form,aviso,acao){
  form.onsubmit=async e=>{e.preventDefault();aviso.textContent='';const bs=form.querySelectorAll('button');bs.forEach(b=>b.disabled=true);
    try{await acao()}catch(err){aviso.textContent=err.message}finally{bs.forEach(b=>b.disabled=false)}};
}
function telaLogin(s){
  const {form,aviso}=caixaRH('Entrar no painel do RH',(s.pedeEmail?'Use o seu e-mail corporativo.':'Acesso de '+s.email+'.')+' No primeiro acesso, use a senha padrão informada pela equipe.');
  let email=null;
  if(s.pedeEmail){email=campoSenha(form,'E-mail','username');email.type='email';email.maxLength=254;try{email.value=localStorage.getItem('imperio-rh-email')||''}catch{}}
  const senha=campoSenha(form,'Senha','current-password');botaoRH(form,'Entrar');(email&&!email.value?email:senha).focus();
  enviarCom(form,aviso,async()=>{const dados={senha:senha.value};if(email){dados.email=email.value.trim();try{localStorage.setItem('imperio-rh-email',dados.email)}catch{}}await apiRH('login',dados);await iniciarRH()});
}
function telaTrocaSenha(motivo,opcional=false){
  const textos={primeiro:'Este é o seu primeiro acesso. Crie uma senha pessoal para continuar.',expirada:'A sua senha tem mais de 3 meses. Crie uma nova para continuar.'};
  const {form,aviso}=caixaRH(opcional?'Trocar senha':'Crie uma nova senha',(textos[motivo]||'')+' A senha precisa ter pelo menos 8 caracteres, com letras e números, e vale por 3 meses.');
  const atual=campoSenha(form,motivo==='primeiro'?'Senha padrão':'Senha atual','current-password'),nova=campoSenha(form,'Nova senha','new-password'),confirma=campoSenha(form,'Repita a nova senha','new-password');
  botaoRH(form,'Salvar nova senha');
  if(opcional)botaoRH(form,'Voltar ao painel',false).onclick=()=>iniciarRH();
  else botaoRH(form,'Sair',false).onclick=()=>sairRH();
  atual.focus();
  enviarCom(form,aviso,async()=>{if(nova.value!==confirma.value)throw Error('As duas senhas novas não são iguais.');await apiRH('senha',{atual:atual.value,nova:nova.value});await iniciarRH()});
}
async function sairRH(){try{await apiRH('logout',{})}catch{}await iniciarRH()}
window.trocarSenhaRH=()=>telaTrocaSenha('',true);
window.sairRH=sairRH;
async function iniciarRH(){
  main.textContent='Carregando o painel do RH…';
  const s=await apiRH('sessao');
  if(!s.logado)return telaLogin(s);
  if(s.trocarSenha)return telaTrocaSenha(s.trocarSenha);
  main.replaceChildren(await renderRH());
}
iniciarRH().catch(()=>{main.textContent='Não foi possível carregar o painel. ';const retry=document.createElement('button');retry.textContent='Tentar novamente';retry.onclick=()=>location.reload();main.append(retry)});
