(()=>{
const el=(tag,t='',c='')=>{const x=document.createElement(tag);x.textContent=t;x.className=c;return x};
const svg=d=>'<svg aria-hidden="true" class="ico" viewBox="0 0 24 24"><path d="'+d+'"/></svg>';
const icons=['M5 3h9l5 5v13H5z M14 3v6h5 M8 13h8m-8 4h6','M4 6q8-4 16 0v12H4z M4 12h16 M7 15h1m8 0h1 M6 18v3m12-3v3','M3 6h7l2 3h9v11H3z M15 12v5m-2.5-2.5h5','M6 4h4V2h4v2h4v17H6z M8.5 13l2.5 2.5 4.5-5'];
const titles=['Ficha admissional','Vale-transporte','Documentos','Revisão e envio'],desc=['Preencha seus dados pessoais e profissionais.','Informe sua opção e seu trajeto, quando necessário.','Envie os arquivos solicitados para sua admissão.','Confira suas informações e finalize o envio.'];
const pages=['inicio','ficha','vale-transporte','documentos','revisao','ajuda',null,'protocolo'];
const main=document.querySelector('#main');let data={docs:{},filhos:[]},user={},version='',pending=Promise.resolve(),ready=false,view=0,seq=0;
function toast(s){let x=document.getElementById('toast');x.textContent=s;setTimeout(()=>{if(x.textContent===s)x.textContent=''},6000)}
async function api(path,opts){const r=await fetch('/api/'+path,opts);const v=await r.json();if(!r.ok)throw Error(v.error||'Não foi possível concluir. Tente novamente.');return v}
let writing=null,dirty=false;
window.persist=()=>{
 dirty=true;
 if(!writing)writing=(async()=>{while(dirty){dirty=false;const snap=JSON.stringify(data);
 const v=await api('draft',{method:'PUT',headers:{'Content-Type':'application/json','X-Draft-Version':version},body:snap});version=v.version}
 })().finally(()=>{writing=null});
 writing.catch(e=>toast(e.message));return writing;
};
const semVT=()=>!!window.semVT?.(data);
function route(n){if(n===2&&semVT())n=3;const page=pages[n]||'inicio';if(location.hash!=='#'+page){try{history.pushState(null,'','#'+page)}catch{location.hash=page}}return draw(n).catch(e=>{toast(e.message);main.replaceChildren(el('p','Não foi possível abrir esta etapa.'),button('Tentar novamente',()=>route(n)))})}
function resumeStep(){if(data.protocolo&&!data.reaberto)return 7;const step=Number(data.step),limit=Number(data.maxStep),n=Math.max(1,Math.min(4,Number.isInteger(step)?step:1,Number.isInteger(limit)?limit:1));return n===2&&semVT()?3:n}
let loading;
function loadDraft(){if(ready)return Promise.resolve();if(!loading){loading=api('draft',{signal:AbortSignal.timeout(18000)}).then(s=>{data=s.data;version=s.version;user=s.user;if(data.lojasLista)VT.setStores(data.lojasLista);if(user.verified)user.verifiedAddress=(data.email||'').toLowerCase();ready=true}).finally(()=>{loading=null})}return loading}
async function resume(event){const b=event.currentTarget;b.disabled=true;b.textContent='Abrindo sua admissão…';const info=document.querySelector('#startMsg');info.textContent='';try{await loadDraft();await route(resumeStep())}catch(e){info.textContent=/link individual/.test(e?.message||'')?e.message:'Não foi possível carregar sua admissão. Confira a conexão e tente novamente.';b.disabled=false;b.textContent='Tentar novamente'}}
function button(t,fn,cls=''){let b=el('button',t,cls);b.type='button';b.onclick=async()=>{try{await fn(b)}catch(e){toast(e.message)}};return b}
function home(){
 const arrow=svg('M4 12h15m-6-6 6 6-6 6');
 main.innerHTML=`<section class="hero welcome">
  <div class="heroCopy"><div class="kicker">Portal de admissão</div>
   <h1>Boas-vindas <br>à <em>Império.</em></h1>
   <p>Seu primeiro passo na nossa equipe começa aqui. Preencha suas fichas, assine e envie seus documentos.</p>
   <button id="start">Iniciar minha admissão ${arrow}</button><p id="startMsg" role="status"></p>
  </div>
  <section class="pass-stage kit-stage" aria-label="Crachá e uniformes da Império" aria-roledescription="carrossel"><div class="pass-halo" aria-hidden="true"></div><div class="kit-scene"><div class="kit-item" data-position="front">
   <button type="button" class="pass-toggle" aria-label="Girar o crachá e ler a mensagem de boas-vindas" aria-pressed="false">
    <span class="pass-hanger"><span class="pass-card"><span class="pass-face pass-front"><img src="/logo.webp" alt="Império" draggable="false"><span class="pass-avatar" aria-hidden="true"></span><strong>COLABORADOR</strong></span>
     <span class="pass-face pass-back"><strong>Boas-vindas!</strong><span>Que bom ter você por aqui! Este é o espaço para preparar sua admissão na Império. Preencha suas fichas com calma e consulte o guia se tiver dúvidas sobre os documentos.</span></span></span>
    </span>
   </button></div>
   ${[['bebe','Polo azul-bebê'],['botina','Botina de segurança preta'],['marinho','Polo azul-marinho']].map(([file,label])=>`<div class="kit-item"><button type="button" class="kit-product" aria-pressed="false" aria-label="Selecionar ${label}"><span class="kit-float"><span class="kit-turn"><img src="/uniforme/${file}.webp" alt="" draggable="false"><img class="kit-rear" src="/uniforme/${file}-verso.webp" alt="" draggable="false"></span></span></button></div>`).join('')}
   </div><span role="status" class="kit-name"></span></section></section>
  <div class="cols welcome-details"><section class="card"><h2>Etapas da admissão</h2>
   <ol class="welcome-steps">${titles.map((t,i)=>[t,i]).filter(([,i])=>!(i===1&&semVT())).map(([t,i])=>'<li class="row"><div class="tile">'+svg(icons[i])+'</div><div><strong>'+t+'</strong><small>'+desc[i]+'</small></div></li>').join('')}</ol></section>
  <aside class="card aside"><div class="tile">${svg(icons[2])}</div><h2>Antes de começar</h2><p>Tenha estes documentos por perto.</p><ul><li>Documentos pessoais</li><li>Comprovante de residência</li><li>Dados dos dependentes, se houver</li></ul><button class="linkbtn" id="guide">Consultar guia de documentos ${arrow}</button></aside></div>`;
 const scene=main.querySelector('.kit-scene'),pieces=[...scene.children];
 const labels=['Crachá','Polo azul-bebê','Botina de segurança preta','Polo azul-marinho'];
 const positions=['front','right','back','left'];
 let selected=0,origin=null,lastSwipe=-Infinity;
 function showPiece(index){
  selected=(index+pieces.length)%pieces.length;
  pieces.forEach((piece,i)=>{
   const position=positions[(i-selected+pieces.length)%pieces.length];
   piece.dataset.position=position;
   const control=piece.querySelector('button');
   control.tabIndex=position==='back'?-1:0;
   const reverse=control.getAttribute('aria-pressed')==='true';
   const message=i===0&&reverse?piece.querySelector('.pass-back').textContent+' ':'';
   control.setAttribute('aria-label',i===selected?message+labels[i]+(reverse?'. Mostrar a frente':'. Mostrar o verso'):'Selecionar '+labels[i]);
  });
  main.querySelector('.kit-name').textContent=labels[selected];
 }
 async function flipPiece(piece){
  const control=piece.querySelector('button');
  const turn=piece.querySelector('.pass-card,.kit-turn');
  if(control.dataset.spinning)return;
  control.dataset.spinning='true';
  const wasBack=control.getAttribute('aria-pressed')==='true';
  const start=wasBack?180:0;
  control.setAttribute('aria-pressed',String(!wasBack));
  turn.style.transform='rotateY('+(wasBack?0:180)+'deg)';
  try{
   if(turn.animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
    await turn.animate([{transform:'rotateY('+start+'deg)'},{transform:'rotateY('+(start+900)+'deg)'}],
     {duration:1250,easing:'cubic-bezier(.32,.02,.15,1)'}).finished;
   }
  }catch(error){if(error.name!=='AbortError')throw error}
  finally{delete control.dataset.spinning;showPiece(selected)}
 }
 scene.addEventListener('click',event=>{
  if(performance.now()-lastSwipe<350){event.stopPropagation();return}
  const item=event.target.closest('.kit-item');if(!item)return;
  const index=pieces.indexOf(item);
  if(index!==selected)showPiece(index);else flipPiece(item);
 },true);
 scene.onpointerdown=e=>{if(e.isPrimary&&e.button===0)origin={x:e.clientX,y:e.clientY,id:e.pointerId}};
 scene.onpointerup=e=>{
  if(origin?.id!==e.pointerId)return;
  const dx=e.clientX-origin.x,dy=e.clientY-origin.y;origin=null;
  if(Math.abs(dx)>35&&Math.abs(dx)>Math.abs(dy)){lastSwipe=performance.now();showPiece(selected+(dx<0?1:-1))}
 };
 scene.onpointercancel=()=>{origin=null};
 main.querySelector('.kit-stage').onkeydown=e=>{
  if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
  e.preventDefault();showPiece(selected+(e.key==='ArrowRight'?1:-1));
 };
 showPiece(0);
 main.querySelector('#guide').onclick=()=>route(5);
 main.querySelector('#start').onclick=resume;
}
function guide(){let g=el('section','','card guide');g.append(el('h2','Guia de documentos'),el('p','Selecione um documento para consultar onde conseguir e o que anexar.'));for(const [n,t,...lines] of guiaDocumentos){let details=el('details');details.append(el('summary',t.replace('{nome}','cada filho')));for(const [i,line] of lines.entries()){const p=el('p');p.append(el('strong',['O que é? ','Onde consigo? ','O que devo anexar? '][i]));const text=line.replaceAll('{nome}','seu dependente');let pos=0;for(const m of text.matchAll(/\[([^\]]+)\]\((https:\/\/[^)]+)\)/g)){p.append(text.slice(pos,m.index));let a=el('a',m[1]);a.href=m[2];a.target='_blank';a.rel='noopener';p.append(a);pos=m.index+m[0].length}p.append(text.slice(pos));details.append(p)}g.append(details)}main.append(g)}
async function advance(){const next=view+1===2&&semVT()?3:view+1;data.maxStep=Math.max(data.maxStep||1,next);data.step=next;await persist();await route(next)}
function privacy(){document.getElementById('dialogContent').innerHTML='<h2>Uso dos seus dados</h2><p>Os dados da ficha, as assinaturas e os documentos são usados para organizar a admissão e ficam disponíveis ao RH autorizado para conferência. O e-mail de confirmação contém o protocolo.</p><p>Durante a homologação, preencha o portal com dados fictícios.</p>';document.querySelector('#dialog').showModal()}
function confirmarPendencias(itens){
 const dialog=el('dialog'),titulo=el('h2','Faltam documentos para sua admissão'),lista=el('ul');
 titulo.id='titulo-pendencias';dialog.setAttribute('aria-labelledby',titulo.id);
 for(const item of itens)lista.append(el('li',item.title));
 const voltar=el('button','Voltar e anexar'),confirmar=el('button','Sim, enviar com pendências','primary');
 dialog.append(titulo,el('p','Você ainda precisa anexar os documentos abaixo.'),lista,el('p','Quer continuar mesmo assim? O RH receberá sua documentação e verá quais itens ficaram pendentes.'),voltar,confirmar);
 document.body.append(dialog);
 return new Promise(resolve=>{dialog.onclose=()=>{const valor=dialog.returnValue;dialog.remove();resolve(valor)};voltar.onclick=()=>dialog.close('voltar');confirmar.onclick=()=>dialog.close('confirmado');dialog.showModal();voltar.focus()});
}
function review(box){box.append(el('h2','Revisão e envio'),el('p','Confira as fichas e os documentos antes de enviar ao RH.'));const items=documentChecklist(data);for(let x of items){let row=el('div','','review');if(x.problem)row.classList.add('document-error');row.append(el('strong',x.title),el('span',x.generated?(fichaAssinadaAtual(+x.num,data)?'Assinado':'Assinatura pendente'):x.problem|| (x.missing?'Faltando':x.alias?'Reaproveitado':x.files.length?data.docs[x.files[0]].status:'Opcional · sem envio')));box.append(row);if(x.problem&&box.querySelector('.document-error')===row&&!matchMedia('(prefers-reduced-motion: reduce)').matches){row.animate?.([{transform:'translateX(-3px)'},{transform:'translateX(3px)'},{transform:'none'}],180);if(matchMedia('(pointer: coarse)').matches)navigator.vibrate?.(45)}}
let target=(data.email||'').trim().toLowerCase();box.append(el('p','E-mail da ficha: '+target+'. Você receberá o protocolo nesta tela.'));if(user.email!==target&&user.verifiedAddress!==target){const p=el('div');box.append(p);p.append(button('Verificar e-mail para receber uma cópia',async()=>{let v=await api('email',{method:'POST',body:JSON.stringify({address:target})});if(v.verified){user.verifiedAddress=target;return draw()}p.replaceChildren(el('label','Código recebido por e-mail '));let code=el('input');p.append(code,button('Confirmar código',async()=>{await api('email',{method:'POST',body:JSON.stringify({address:target,code:code.value})});user.verifiedAddress=target;draw()}))}))}
box.append(button('Enviar admissão ao RH',async b=>{b.disabled=true;b.textContent='Preparando envio…';try{await revalidarDocumentos(data,(i,n,t)=>b.textContent='Conferindo '+i+' de '+n+' · '+t);const checklist=documentChecklist(data),faltantes=checklist.filter(x=>x.missing);let x=checklist.find(x=>x.problem);if(x){route(3);throw Error(x.problem||'Anexe '+x.title+' para continuar.')}for(let n of (semVT()?[1]:[1,2]))if(!fichaAssinadaAtual(n,data))throw Error('Volte à etapa '+titles[n-1]+' e confirme a assinatura.');if(faltantes.length){const escolha=await confirmarPendencias(faltantes);if(escolha!=='confirmado'){if(escolha==='voltar')route(3);return}}b.textContent='Salvando os documentos assinados…';await Promise.all((semVT()?[1]:[1,2]).map(async n=>{const pdf=await gerarPDF(n,data),key='0'+n;data.docs[key]=await api('file/'+key+'?name='+encodeURIComponent(titles[n-1]+'.pdf'),{method:'PUT',body:pdf})}));await persist();b.textContent='Registrando envio…';Object.assign(data,await api('submit',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({faltantesConfirmados:faltantes.map(x=>x.key)})}));await route(7)}catch(err){const msg=el('p',err.message||'Não foi possível confirmar o envio. Tente novamente.','imp-message');msg.setAttribute('role','alert');box.append(msg);throw err}finally{b.disabled=false;b.textContent='Enviar admissão ao RH'}},'primary'))}
async function draw(target){let current=++seq;view=typeof target==='number'?target:Math.max(0,pages.indexOf(location.hash.slice(1)));if(view===6)view=0;if(view===2&&semVT())view=3;if(view>0&&view<5){if(data.protocolo&&!data.reaberto)view=7}main.replaceChildren();document.querySelectorAll('nav button').forEach((b,i)=>b.classList.toggle('current',[0,5][i]===view));if(!view)home();else if(view===5)guide();else if(view===7){if(!data.protocolo)return route(0);let c=el('section','','card');c.classList.add('recibo-envio');const titulo=el('h1','Documentação enviada com sucesso!');titulo.tabIndex=-1;c.append(titulo,el('p','O RH da Império recebeu seu envio.'),el('strong','Protocolo '+data.protocolo),el('p','Situação: '+data.status+'.'),el('p',data.emailEnviado?'Confirmação enviada ao e-mail da ficha.':'A confirmação por e-mail está pendente. Seu protocolo já está registrado.'));const downloads=el('div','','ficha-download');for(const [k,label] of [['01','Baixar ficha admissional (PDF)'],['02','Baixar vale-transporte (PDF)']].filter(([k])=>k==='01'||!semVT())){const link=el('a',label);link.href='/api/file/'+k+'?download=1';link.download=k==='01'?'Ficha-admissional-assinada.pdf':'Vale-transporte-assinado.pdf';downloads.append(link)}c.append(downloads);if(data.faltantesNoEnvio?.length){c.append(el('h2','Documentos que ficaram pendentes'));const lista=el('ul');for(const item of data.faltantesNoEnvio)lista.append(el('li',item.title));c.append(lista)}main.append(c);titulo.focus()}else{const bar=el('nav','','steps');const skip=semVT(),total=skip?3:4;titles.forEach((t,i)=>{if(skip&&i===1)return;const pos=i+1-(skip&&i>1?1:0);let b=button('',()=>route(i+1),view===i+1?'active':'');
 const number=el('span',String(pos),'step-number');b.append(number,el('span',t));
 if(view===i+1)b.setAttribute('aria-current','step');
 bar.setAttribute('aria-label','Etapas da admissão');b.classList.toggle('passed',i+1<(data.maxStep||1)&&i+1!==view);b.setAttribute('aria-label','Etapa '+pos+' de '+total+': '+t);bar.append(b)});let box=el('section','','task');const kicker=el('p','Etapa '+(view-(skip&&view>2?1:0))+' de '+total,'step-caption');
 main.append(kicker,bar);
 if(view<4){const next=view+1===2&&skip?3:view+1;main.append(button('Pular para '+titles[next-1],()=>route(next),'linkbtn'))}
 main.append(box);
 if(view<3){box.append(el('h2',titles[view-1]),renderForm(view,data,persist,advance))}else if(view===3){box.append(el('h2','Documentos'),renderDocs(data,advance))}else{const checking=el('p','Conferindo os documentos anexados…');checking.setAttribute('role','status');box.append(checking);try{await revalidarDocumentos(data,(i,n,t)=>checking.textContent='Conferindo '+i+' de '+n+' · '+t+'…');if(current===seq){checking.remove();review(box)}}catch{if(current===seq){checking.textContent='Não foi possível concluir a releitura. Seus arquivos continuam salvos.';box.append(button('Tentar novamente',draw))}}}main.append(button('Uso dos dados e privacidade',privacy,'linkbtn'))}window.scrollTo(0,0)}
document.querySelector('#inicio').onclick=()=>route(0);document.querySelector('#ajuda').onclick=()=>route(5);window.addEventListener('hashchange',()=>{if(ready)draw().catch(e=>toast(e.message))});home();
loadDraft().then(()=>{if(!document.querySelector('#start:disabled'))return draw()}).catch(e=>{const info=document.querySelector('#startMsg');if(info)info.textContent=/link individual/.test(e?.message||'')?e.message:'Não foi possível carregar os dados. Toque no botão para tentar novamente.'});
})();
