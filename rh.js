const rhTitles=['','Ficha Admissional','Formulário de Vale-Transporte','ASO','Foto 3x4','Situação Cadastral do CPF','RG','CPF','CNH','Título de Eleitor','PIS-PASEP','Carteira Profissional','Documento Militar','Cartão SUS','Cartão do Vale-Transporte','Comprovante de Residência','Comprovante de Escolaridade','Documento de Estado Civil','Documento do Cônjuge ou Companheiro','Certidão de Nascimento','CPF','Cartão de Vacinação','Declaração Escolar','Diploma de Ensino Superior','Cursos e Outros Documentos'];
const RH_CSS=`
.rh-panel{--ink:#142953;--muted:#5d6c86;--line:#e3eaf5;--royal:#1945bd;--soft:#f5f8fe;color:var(--ink);max-width:1140px;margin:26px auto 80px;padding:0 4px}
.rh-panel *{box-sizing:border-box}
.rh-panel h1,.rh-panel h2,.rh-panel h3,.rh-panel p{margin:0}
.rh-top{display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap;margin-bottom:28px}
.rh-tabs{display:flex;gap:4px;padding:5px;border-radius:16px;background:#ffffffc4;border:1px solid #d6e1f2;box-shadow:inset 0 1px 0 #fff,0 6px 18px -12px #1d3f8455;overflow-x:auto}
.imperio-glass .rh-panel button.rh-tab{border:0;background:transparent;box-shadow:none;color:var(--muted);font:600 .95rem/1 inherit;padding:11px 18px;border-radius:12px;white-space:nowrap;cursor:pointer}
.imperio-glass .rh-panel button.rh-tab:hover{color:var(--ink);background:#eef3fc}
.imperio-glass .rh-panel button.rh-tab[aria-current=page]{background:#fff;color:var(--royal);box-shadow:0 1px 2px #1d3f8424,0 6px 14px -8px #1d3f8466}
.rh-user{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.rh-me{display:flex;align-items:center;gap:9px;padding:5px 12px 5px 5px;border-radius:99px;background:#ffffffc4;border:1px solid #d6e1f2;font-size:.88rem;color:var(--muted);max-width:290px}
.rh-me span:last-child{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.rh-avatar{flex:none;display:inline-grid;place-items:center;width:30px;height:30px;border-radius:50%;font:700 .78rem/1 inherit;color:#fff;background:linear-gradient(140deg,#3c67dc,#142f86);letter-spacing:.02em}
.rh-avatar.lg{width:56px;height:56px;font-size:1.15rem}
.rh-avatar.md{width:40px;height:40px;font-size:.9rem}
.imperio-glass .rh-panel button.rh-ghost{background:transparent;border:1px solid transparent;box-shadow:none;color:#2b4b93;padding:8px 12px;border-radius:10px;font:600 .88rem/1 inherit;cursor:pointer}
.imperio-glass .rh-panel button.rh-ghost:hover{background:#eaf0fb}
.rh-head{display:flex;align-items:flex-end;justify-content:space-between;gap:16px;flex-wrap:wrap;margin-bottom:22px}
.rh-head h2{font-size:clamp(1.7rem,3.4vw,2.3rem);font-weight:750;letter-spacing:-.035em}
.rh-head p{color:var(--muted);margin-top:6px;max-width:60ch}
.rh-eyebrow{display:block;font:700 .74rem/1 inherit;letter-spacing:.12em;text-transform:uppercase;color:#4d6fc4;margin-bottom:8px}
.imperio-glass .rh-panel .rh-card{border-radius:20px;padding:clamp(18px,2.6vw,26px);margin:0 0 18px}
.rh-card-h{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:16px}
.rh-card-h h3{font-size:1.08rem;font-weight:700;letter-spacing:-.01em}
.rh-card-h p{color:var(--muted);font-size:.9rem;margin-top:3px}
.rh-stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;margin-bottom:18px}
.imperio-glass .rh-panel button.rh-stat{display:grid;gap:6px;text-align:left;padding:16px 18px;border-radius:16px;background:#ffffffd6;border:1px solid #d9e3f3;box-shadow:inset 0 1px 0 #fff,0 8px 20px -16px #1d3f8470;color:var(--ink);cursor:pointer}
.imperio-glass .rh-panel button.rh-stat:hover{border-color:#a9bfe6}
.imperio-glass .rh-panel button.rh-stat[aria-pressed=true]{border-color:var(--royal);box-shadow:0 0 0 3px #1945bd22,0 8px 20px -16px #1d3f8470}
.rh-stat b{font-size:1.75rem;font-weight:750;letter-spacing:-.03em;line-height:1}
.rh-stat span{font-size:.86rem;color:var(--muted);display:flex;align-items:center;gap:7px}
.rh-dot{width:8px;height:8px;border-radius:50%;background:currentColor;flex:none}
.rh-toolbar{display:flex;gap:12px;flex-wrap:wrap;margin-bottom:6px}
.rh-toolbar .rh-field{flex:1 1 240px}
.rh-list{display:grid}
.imperio-glass .rh-panel button.rh-item{display:grid;grid-template-columns:auto 1fr auto auto;align-items:center;gap:14px;width:100%;text-align:left;padding:14px 12px;margin:0;border:0;border-top:1px solid var(--line);border-radius:0;background:transparent;box-shadow:none;color:var(--ink);cursor:pointer}
.imperio-glass .rh-panel button.rh-item:first-child{border-top:0}
.imperio-glass .rh-panel button.rh-item:hover{background:#f3f7fe;border-radius:12px}
.rh-item strong{display:block;font-weight:650}
.rh-item small{display:block;color:var(--muted);font-size:.86rem;margin-top:3px}
.rh-chev{color:#9aabc7;font-size:1.3rem;line-height:1}
.rh-pill{display:inline-flex;align-items:center;gap:6px;white-space:nowrap;border-radius:99px;padding:5px 11px;font:600 .8rem/1.1 inherit;border:1px solid transparent}
.rh-pill.cinza{background:#eef1f6;color:#4b5a72;border-color:#dfe5ee}
.rh-pill.azul{background:#e8efff;color:#1d47b8;border-color:#cddafa}
.rh-pill.ambar{background:#fff5df;color:#8a5a00;border-color:#f6e1ad}
.rh-pill.vermelho{background:#fdecea;color:#a2281c;border-color:#f6cdc8}
.rh-pill.verde{background:#e6f6ee;color:#17693f;border-color:#c3e8d4}
.rh-empty{text-align:center;padding:40px 16px;color:var(--muted)}
.rh-empty strong{display:block;color:var(--ink);font-size:1.05rem;margin-bottom:6px}
.rh-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,230px),1fr));gap:14px 16px}
.rh-grid .full{grid-column:1/-1}
.rh-field{display:grid;gap:6px;font-size:.9rem;font-weight:600;color:#253b66}
.rh-field em{font-style:normal;color:#b3261e;margin-left:2px}
.rh-field small{font-weight:400;color:var(--muted);font-size:.82rem}
.imperio-glass .rh-panel .rh-field :is(input,select,textarea){font:inherit;font-weight:400;padding:11px 13px;width:100%;color:var(--ink);border-color:#b9c8df}
.rh-panel textarea{min-height:88px;resize:vertical}
.rh-actions{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-top:18px}
.rh-actions.end{justify-content:flex-end}
.imperio-glass .rh-panel :is(button,.rh-link){font:600 .92rem/1 inherit;padding:11px 16px;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center;gap:8px;margin:0}
.imperio-glass .rh-panel button.rh-danger{color:#a2281c;border-color:#efc4bf;background:linear-gradient(#fff,#fff6f5)}
.imperio-glass .rh-panel button.rh-ok{color:#fff;border-color:#17693f;background:linear-gradient(164deg,#27925b,#17693f)}
.imperio-glass .rh-panel button.rh-sm,.imperio-glass .rh-panel .rh-link.rh-sm{padding:8px 12px;font-size:.85rem;border-radius:10px}
.rh-panel button:disabled{opacity:.6}
.rh-layout{display:grid;grid-template-columns:minmax(0,1fr) 360px;gap:18px;align-items:start}
@media(max-width:920px){.rh-layout{grid-template-columns:1fr}}
.rh-hero{display:flex;gap:18px;align-items:center;flex-wrap:wrap}
.rh-hero h2{font-size:clamp(1.5rem,3vw,2rem);font-weight:750;letter-spacing:-.03em}
.rh-chips{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}
.rh-chip{display:inline-flex;gap:6px;align-items:center;padding:6px 11px;border-radius:10px;background:var(--soft);border:1px solid var(--line);font-size:.85rem;color:#3a4d72}
.rh-chip b{font-weight:650;color:var(--ink)}
.imperio-glass .rh-panel button.rh-back{background:transparent;border:0;box-shadow:none;color:#2b4b93;padding:6px 0;margin-bottom:14px}
.rh-doc{border-top:1px solid var(--line);padding:14px 0}
.rh-doc:first-of-type{border-top:0}
.rh-doc-row{display:grid;grid-template-columns:auto 1fr auto;gap:14px;align-items:center}
.rh-num{display:grid;place-items:center;min-width:44px;height:44px;padding:0 6px;border-radius:12px;background:linear-gradient(145deg,#f3f7ff,#e0eafc);color:var(--royal);font:700 .85rem/1 inherit}
.rh-doc-row strong{display:block;font-weight:650}
.rh-doc-row small{display:block;color:var(--muted);font-size:.84rem;margin-top:3px;word-break:break-word}
.rh-doc-actions{display:flex;gap:8px;align-items:center;flex-wrap:wrap;justify-content:flex-end}
.rh-review{margin:12px 0 0 58px;padding:14px;border-radius:14px;background:var(--soft);border:1px solid var(--line)}
@media(max-width:620px){.rh-doc-row{grid-template-columns:auto 1fr}.rh-doc-actions{grid-column:1/-1;justify-content:flex-start}.rh-review{margin-left:0}}
.rh-alert{border-radius:16px;padding:16px 18px;background:#fff7ed;border:1px solid #f6d9b0;color:#7a4a05;margin-bottom:18px}
.rh-alert ul{margin:8px 0 0;padding-left:20px}
.rh-share{display:grid;gap:10px;padding:14px;border-radius:14px;background:var(--soft);border:1px solid var(--line)}
.rh-share small{color:var(--muted)}
.rh-timeline{list-style:none;margin:0;padding:0}
.rh-timeline li{position:relative;padding:0 0 16px 22px}
.rh-timeline li::before{content:"";position:absolute;left:4px;top:6px;width:8px;height:8px;border-radius:50%;background:#7f9bd8}
.rh-timeline li::after{content:"";position:absolute;left:7.5px;top:17px;bottom:2px;width:1px;background:var(--line)}
.rh-timeline li:last-child::after{display:none}
.rh-timeline small{display:block;color:var(--muted);font-size:.8rem;margin-top:3px}
.rh-person{display:grid;grid-template-columns:auto 1fr auto;gap:12px;align-items:center;padding:12px 0;border-top:1px solid var(--line)}
.rh-person:first-of-type{border-top:0}
.rh-person .rh-doc-actions{gap:6px}
.rh-save{position:sticky;bottom:14px;z-index:2;display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;padding:12px 14px 12px 18px;border-radius:16px;background:#ffffffeb;border:1px solid #d6e1f2;box-shadow:0 14px 34px -18px #10265799;backdrop-filter:blur(8px)}
.rh-save span{color:var(--muted);font-size:.9rem}
.rh-zone{border-color:#f1d0cb!important}
.rh-dialog{width:min(640px,calc(100vw - 24px));padding:0;color:#142953}
.rh-dialog form,.rh-dialog>div{padding:clamp(20px,3vw,28px)}
.rh-dialog h3{font-size:1.35rem;font-weight:750;letter-spacing:-.02em;margin:0 0 4px}
.rh-dialog p.sub{color:#5d6c86;margin:0 0 18px}
.rh-toasts{position:fixed;right:18px;bottom:18px;display:grid;gap:10px;z-index:1000;max-width:min(420px,calc(100vw - 36px))}
.rh-toast{padding:13px 16px;border-radius:14px;background:#142953;color:#fff;box-shadow:0 16px 40px -14px #0c1c4499;font-size:.93rem;animation:rh-in .2s ease-out}
.rh-toast.bad{background:#9e2a1f}
@keyframes rh-in{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
@media(prefers-reduced-motion:reduce){.rh-toast{animation:none}}
.rh-loading{padding:40px;text-align:center;color:var(--muted)}
`;
async function renderRH(){
  const h=(tag,attrs,...kids)=>{
    const n=document.createElement(tag);
    for(const[k,v]of Object.entries(attrs||{})){
      if(v==null||v===false)continue;
      if(k==='class')n.className=v;else if(k==='text')n.textContent=v;else if(k.startsWith('on'))n[k]=v;
      else if(k.startsWith('aria-')||k==='for'||k==='role')n.setAttribute(k,v);else n[k]=v;
    }
    for(const kid of kids.flat())if(kid!=null&&kid!==false)n.append(kid);
    return n;
  };
  const root=h('section',{class:'rh-panel'});root.append(h('style',{text:RH_CSS}));
  let toasts=document.querySelector('.rh-toasts');if(!toasts){toasts=h('div',{class:'rh-toasts'});document.body.append(toasts)}
  const toast=(txt,bad=false)=>{const t=h('div',{class:'rh-toast'+(bad?' bad':''),role:bad?'alert':'status',text:txt});toasts.append(t);setTimeout(()=>t.remove(),bad?7000:4000)};
  const req=async(path,body)=>{const r=await fetch('/api/rh/'+path,body===undefined?{}:{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});if(!r.ok){const j=await r.json().catch(()=>({}));if(j.login||j.trocarSenha){location.reload();await new Promise(()=>{})}throw Error(j.error||'Não foi possível acessar a área do RH.')}return r.json()};
  // Botão que fica desativado enquanto a ação roda e mostra o erro num aviso.
  const btn=(label,fn,cls='')=>{const b=h('button',{type:'button',class:cls,text:label});b.onclick=async()=>{b.disabled=true;try{await fn(b)}catch(e){toast(e.message,true)}finally{b.disabled=false}};return b};
  const iniciais=s=>String(s||'?').replace(/@.*/,'').split(/[\s._-]+/).filter(Boolean).slice(0,2).map(p=>p[0]).join('').toUpperCase()||'?';
  const tons={'Em preenchimento':'cinza','Enviado':'azul','Em conferência':'ambar','Com pendências':'vermelho','Conferido':'verde','Documento aceito':'verde','Correção necessária':'vermelho','Em conferência pelo RH':'ambar'};
  const pill=s=>h('span',{class:'rh-pill '+(tons[s]||'cinza')},h('span',{class:'rh-dot'}),s);
  const dataBR=v=>{if(!v)return '';const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(v);return m?m[3]+'/'+m[2]+'/'+m[1]:new Date(v).toLocaleDateString('pt-BR')};
  const dataHora=v=>new Date(v).toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'});
  const states=['Em preenchimento','Enviado','Em conferência','Com pendências','Conferido'];
  function campo(label,{type='text',value='',required=false,options,hint,full=false,placeholder,rows}={}){
    const input=type==='select'?h('select'):type==='textarea'?h('textarea',{rows:rows||3}):h('input',{type});
    if(type==='select')for(const o of options||[])input.append(o instanceof HTMLElement?o:new Option(o,o));
    if(placeholder)input.placeholder=placeholder;
    if(type!=='select'||value)input.value=value??'';input.required=required;
    const wrap=h('label',{class:'rh-field'+(full?' full':'')},h('span',null,label,required?h('em',{text:'*','aria-hidden':'true'}):null),input,hint?h('small',{text:hint}):null);
    return {wrap,input};
  }
  let lojas=null;const getLojas=async()=>lojas||(lojas=await req('lojas'));
  const nomesUF={AL:'Alagoas',CE:'Ceará',PB:'Paraíba',PE:'Pernambuco',RN:'Rio Grande do Norte',BA:'Bahia',SE:'Sergipe'};
  async function campoFilial(value,extra={}){
    const lista=await getLojas(),opts=[new Option('Selecione a filial','')];
    for(const uf of [...new Set(lista.map(l=>l.uf))]){const g=h('optgroup',{label:nomesUF[uf]||uf});for(const l of lista.filter(l=>l.uf===uf)){const o=new Option(l.nome,l.valor);o.title=l.endereco;g.append(o)}opts.push(g)}
    const c=campo('Filial',{type:'select',options:opts,required:true,hint:'Define a loja de trabalho usada no vale-transporte.',...extra});
    c.input.value=lista.some(l=>l.valor===value)?value:'';return c;
  }
  const valores=g=>Object.fromEntries(Object.entries(g).map(([k,c])=>[k,c.input.value]));
  function exigir(campos){for(const c of campos)if(!String(c.input.value).trim()){c.input.focus();throw Error('Preencha os campos obrigatórios (*).')}}
  function card(titulo,desc,...acoes){const s=h('section',{class:'rh-card'});if(titulo)s.append(h('div',{class:'rh-card-h'},h('div',null,h('h3',{text:titulo}),desc?h('p',{text:desc}):null),acoes.length?h('div',{class:'rh-doc-actions'},acoes):null));return s}
  function compartilhar(link,tel,nome){
    const campoLink=h('input',{type:'text',readOnly:true,value:link,'aria-label':'Link individual'});campoLink.onfocus=()=>campoLink.select();
    const primeiro=String(nome||'').trim().split(' ')[0];
    const texto='Olá'+(primeiro?', '+primeiro:'')+'! Este é o seu link para fazer a admissão na Império Móveis e Eletro:\n'+link+'\n\nPor ele você preenche a ficha, assina e envia os documentos. Você pode fechar e continuar depois pelo mesmo link. O link é pessoal: não compartilhe.';
    const wa=h('a',{class:'rh-link rh-sm',text:'Enviar pelo WhatsApp',href:'https://wa.me/'+(tel?'55'+tel:'')+'?text='+encodeURIComponent(texto),target:'_blank',rel:'noopener'});
    return h('div',{class:'rh-share rh-field'},campoLink,h('div',{class:'rh-doc-actions',style:'justify-content:flex-start'},btn('Copiar link',async()=>{try{await navigator.clipboard.writeText(link)}catch{campoLink.focus();campoLink.select();document.execCommand('copy')}toast('Link copiado.')},'rh-main rh-sm'),wa),h('small',{text:'O link é pessoal e dá acesso à pasta da pessoa. Envie só para ela.'}));
  }

  // Estrutura fixa: abas e usuário
  const tabs={},view=h('div');
  const nav=h('nav',{class:'rh-tabs','aria-label':'Seções do painel'});
  for(const[k,label,fn]of [['home','Admissões',()=>home()],['settings','Regras de admissão',()=>settings()],['lojas','Lojas',()=>lojasTela()],['equipe','Equipe do RH',()=>equipe()]]){tabs[k]=h('button',{type:'button',class:'rh-tab',text:label,onclick:()=>abrir(fn)});nav.append(tabs[k])}
  const sessao=await req('sessao').catch(()=>({}));
  root.append(h('div',{class:'rh-top'},nav,h('div',{class:'rh-user'},h('span',{class:'rh-me',title:sessao.email||''},h('span',{class:'rh-avatar',text:iniciais(sessao.email)}),h('span',{text:sessao.email||''})),h('button',{type:'button',class:'rh-ghost',text:'Trocar senha',onclick:()=>window.trocarSenhaRH()}),h('button',{type:'button',class:'rh-ghost',text:'Sair',onclick:()=>window.sairRH()}))),view);
  const ativar=k=>{for(const[n,b]of Object.entries(tabs)){if(n===k)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')}};
  async function abrir(fn){view.replaceChildren(h('p',{class:'rh-loading',text:'Carregando…'}));try{await fn()}catch(e){view.replaceChildren(h('div',{class:'rh-empty'},h('strong',{text:'Não foi possível carregar'}),e.message));toast(e.message,true)}window.scrollTo({top:0})}
  const cabecalho=(eyebrow,titulo,desc,...acoes)=>h('div',{class:'rh-head'},h('div',null,eyebrow?h('span',{class:'rh-eyebrow',text:eyebrow}):null,h('h2',{text:titulo}),desc?h('p',{text:desc}):null),acoes.length?h('div',{class:'rh-actions',style:'margin:0'},acoes):null);

  // Nova admissão (janela)
  async function novaAdmissao(aoCriar){
    const dlg=h('dialog',{class:'rh-dialog','aria-labelledby':'rh-nova-t'});
    const f={nome:campo('Nome completo',{required:true,full:true,placeholder:'Como está no documento'}),filial:await campoFilial(''),cargo:campo('Cargo',{required:true,placeholder:'Ex.: Vendedor(a)'}),telefone:campo('WhatsApp com DDD',{type:'tel',placeholder:'81 99999-9999',hint:'Opcional. Usado para enviar o link.'}),admissao:campo('Data de admissão',{type:'date',hint:'Opcional.'})};
    const form=h('form',{method:'dialog'},h('h3',{id:'rh-nova-t',text:'Nova admissão'}),h('p',{class:'sub',text:'Gere o link individual e envie para a pessoa. A pasta aparece na lista assim que o link é criado.'}),h('div',{class:'rh-grid'},Object.values(f).map(c=>c.wrap)));
    const gerar=h('button',{type:'submit',class:'rh-main',text:'Gerar link de admissão'});
    form.append(h('div',{class:'rh-actions end'},h('button',{type:'button',text:'Cancelar',onclick:()=>dlg.close()}),gerar));
    form.onsubmit=async e=>{e.preventDefault();gerar.disabled=true;try{
      exigir([f.nome,f.filial,f.cargo]);
      const r=await req('convites',valores(f));
      dlg.replaceChildren(h('div',null,h('span',{class:'rh-eyebrow',text:'Link criado'}),h('h3',{text:r.nome}),h('p',{class:'sub',text:'Envie o link abaixo para a pessoa começar a admissão.'}),compartilhar(r.link,r.telefone,r.nome),h('div',{class:'rh-actions end'},h('button',{type:'button',class:'rh-main',text:'Concluir',onclick:()=>dlg.close()}))));
      await aoCriar?.();
    }catch(err){toast(err.message,true)}finally{gerar.disabled=false}};
    dlg.append(form);dlg.addEventListener('close',()=>dlg.remove());root.append(dlg);dlg.showModal();f.nome.input.focus();
  }

  async function home(){
    ativar('home');
    let data=await req('pastas'),filtro='Todas';
    const lista=h('div',{class:'rh-list'}),stats=h('div',{class:'rh-stats'});
    const busca=campo('Buscar',{type:'search',placeholder:'Nome, protocolo, filial ou cargo'}),sel=campo('Situação',{type:'select',options:['Todas',...states]});
    const norm=s=>String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
    function desenhar(){
      stats.replaceChildren();
      for(const s of ['Todas',...states]){const n=s==='Todas'?data.length:data.filter(d=>d.status===s).length;const b=h('button',{type:'button',class:'rh-stat','aria-pressed':String(filtro===s)},h('b',{text:String(n)}),h('span',{class:s==='Todas'?'':'rh-pill-text'},s==='Todas'?null:h('span',{class:'rh-dot',style:'color:'+({cinza:'#8a97ab',azul:'#2f5fd6',ambar:'#d49a16',vermelho:'#c8463a',verde:'#2a9a60'})[tons[s]]}),s==='Todas'?'Total de pastas':s));b.onclick=()=>{filtro=s;sel.input.value=s;desenhar()};stats.append(b)}
      lista.replaceChildren();
      const rows=data.filter(d=>(filtro==='Todas'||d.status===filtro)&&norm([d.nome,d.protocolo,d.filial,d.cargo].join(' ')).includes(norm(busca.input.value)));
      if(!rows.length){lista.append(h('div',{class:'rh-empty'},h('strong',{text:data.length?'Nenhuma pasta encontrada':'Nenhuma admissão ainda'}),data.length?'Ajuste a busca ou o filtro de situação.':'Clique em "Nova admissão" para gerar o primeiro link.'));return}
      for(const d of rows){const meta=[d.cargo,d.filial,d.protocolo].filter(Boolean).join(' · ');lista.append(h('button',{type:'button',class:'rh-item',onclick:()=>abrir(()=>folder(d.id))},h('span',{class:'rh-avatar md',text:iniciais(d.nome)}),h('span',null,h('strong',{text:d.nome}),h('small',{text:meta||'Sem filial e cargo definidos'})),pill(d.status),h('span',{class:'rh-chev','aria-hidden':'true',text:'›'})))}
    }
    busca.input.oninput=desenhar;sel.input.onchange=()=>{filtro=sel.input.value;desenhar()};
    const nova=btn('+ Nova admissão',()=>novaAdmissao(async()=>{data=await req('pastas');desenhar()}),'rh-main');
    const pastas=card('Pastas dos colaboradores','Clique em uma pasta para conferir documentos, link de acesso e requisição.');
    pastas.append(h('div',{class:'rh-toolbar'},busca.wrap,sel.wrap),lista);
    view.replaceChildren(cabecalho('Painel do RH','Admissões','Acompanhe o andamento e confira os documentos de cada colaborador.',nova),stats,pastas);
    desenhar();
  }

  async function settings(){
    ativar('settings');
    const cfg=await req('settings'),f={},tarifas={},idades={};
    const sec=(titulo,desc,campos)=>{const c=card(titulo,desc);c.append(h('div',{class:'rh-grid'},campos.map(x=>x.wrap)));return c};
    for(const[k,t,o]of [['prazoASO','Validade do ASO (dias)',{type:'number'}],['prazoResidencia','Validade do comprovante de residência (dias)',{type:'number'}],['dataReferencia','Data de referência para a idade',{type:'date'}],['tiposResidencia','Comprovantes de residência aceitos',{type:'textarea',full:true}],['textoOptante','Declaração de opção pelo VT',{type:'textarea',full:true}],['textoNaoOptante','Declaração de não opção pelo VT',{type:'textarea',full:true}],['regrasVT','Orientações de vale-transporte',{type:'textarea',full:true}],['retencao','Prazo de retenção (dias)',{type:'number',hint:'Conta a partir de quando a pasta é marcada como Conferido.'}],['responsavel','Responsável pela aprovação',{}],['observacoes','Observações internas',{type:'textarea',full:true}]])f[k]=campo(t,{...o,value:cfg[k]});
    for(const[t,def]of Object.entries({'A':'4,50','Metrô':'4,25','018/155':'3,00','041':'5,80','064/072/160/214/224/229/342':'8,70','191':'15,40','195':'22,50','Vale papel':'','Outra':''}))tarifas[t]=campo(t+' (R$)',{value:cfg.tarifas?.[t]??def});
    for(const[k,t,def]of [['dependenteMax','Certidão e CPF · idade máxima',21],['vacinaMax','Vacinação · idade máxima',7],['escolarMin','Escolar · idade mínima',7],['escolarMax','Escolar · idade máxima',14]])idades[k]=campo(t,{type:'number',value:cfg.limitesIdade?.[k]??def});
    const salvar=btn('Salvar regras',async()=>{await req('settings',{...valores(f),tarifas:valores(tarifas),limitesIdade:valores(idades)});toast('Regras salvas.')},'rh-main');
    const preview=h('div');
    const zona=card('Retenção e exclusão de pastas','Consulte quais pastas já passaram do prazo de retenção. A exclusão é permanente.',btn('Consultar pastas com prazo encerrado',async()=>{
      preview.replaceChildren();const r=await req('expurgo',{acao:'prever'});
      if(!r.pastas.length){preview.append(h('p',{class:'rh-empty',text:'Nenhuma pasta atingiu o prazo configurado.'}));return}
      const conf=campo('Digite EXCLUIR para confirmar');
      preview.append(h('div',{class:'rh-alert'},h('strong',{text:'A exclusão é permanente e inclui fichas, arquivos, versões e histórico.'}),h('ul',null,r.pastas.map(i=>h('li',{text:i.nome+' · encerrada em '+dataBR(i.encerradoEm)})))),h('div',{class:'rh-grid'},conf.wrap),h('div',{class:'rh-actions'},h('button',{type:'button',text:'Cancelar',onclick:()=>preview.replaceChildren()}),btn('Excluir as pastas listadas',async()=>{if(conf.input.value!=='EXCLUIR')throw Error('Digite EXCLUIR para confirmar.');const done=await req('expurgo',{acao:'confirmar',token:r.token,confirmacao:conf.input.value});preview.replaceChildren();toast(done.excluidas+' pasta(s) excluída(s).')},'rh-danger')));
    },'rh-sm'));
    zona.classList.add('rh-zone');zona.append(preview);
    view.replaceChildren(cabecalho('Configurações','Regras de admissão','Parâmetros aprovados para o processo. Valem para todas as admissões.'),
      sec('Documentos e prazos',null,[f.prazoASO,f.prazoResidencia,f.dataReferencia,f.tiposResidencia]),
      sec('Vale-transporte',null,[f.textoOptante,f.textoNaoOptante,f.regrasVT]),
      sec('Tarifas por tipo de vale',null,Object.values(tarifas)),
      sec('Idades dos dependentes',null,Object.values(idades)),
      sec('Governança',null,[f.retencao,f.responsavel,f.observacoes]),
      h('div',{class:'rh-save'},h('span',{text:'As alterações só valem depois de salvar.'}),salvar),
      h('div',{style:'height:18px'}),zona);
  }

  async function lojasTela(){
    ativar('lojas');lojas=null;
    const lista=await getLojas();
    const uf=campo('Estado',{type:'select',options:Object.keys(nomesUF).map(k=>new Option(nomesUF[k],k)),value:'PE'});
    const nome=campo('Nome da loja',{required:true,placeholder:'Ex.: Shopping Exemplo'});
    const end=campo('Endereço',{required:true,full:true,placeholder:'Rua, número, bairro, cidade',hint:'Termine com o nome da cidade: ela define o cartão e as tarifas do vale-transporte.'});
    const sem=h('input',{type:'checkbox'});
    const semLabel=h('label',{class:'rh-field full',style:'flex-direction:row;gap:8px;align-items:center'},sem,h('span',{text:'Esta loja não tem vale-transporte obrigatório pelo sindicato'}));
    const add=card('Adicionar loja','A loja passa a aparecer ao gerar os links de admissão.');
    add.append(h('div',{class:'rh-grid'},uf.wrap,nome.wrap,end.wrap,semLabel),h('div',{class:'rh-actions'},btn('Adicionar loja',async()=>{exigir([nome,end]);await req('lojas',{acao:'adicionar',uf:uf.input.value,nome:nome.input.value,endereco:end.input.value,semVT:sem.checked});toast('Loja adicionada.');await lojasTela()},'rh-main')));
    const todas=card('Lojas cadastradas',lista.length+' loja(s).');
    for(const u of [...new Set(lista.map(l=>l.uf))]){
      todas.append(h('h4',{text:nomesUF[u]||u,style:'margin:16px 0 6px'}));
      for(const l of lista.filter(l=>l.uf===u))todas.append(h('div',{class:'rh-person'},h('span',null,h('strong',{text:l.nome,style:'font-weight:600'}),h('div',{style:'color:var(--muted);font-size:.86rem',text:l.endereco}),l.semVT?h('div',{class:'rh-chips',style:'margin-top:6px'},h('span',{class:'rh-pill cinza',text:'Sem vale-transporte'})):null),
        h('div',{class:'rh-doc-actions'},btn('Excluir',async()=>{if(!window.confirm('Excluir a loja '+l.valor+'? Links já criados com esta loja deixam de reconhecê-la e precisam ser gerados de novo.'))return;await req('lojas',{acao:'remover',valor:l.valor});toast('Loja excluída.');await lojasTela()},'rh-sm rh-danger'))));
    }
    view.replaceChildren(cabecalho('Cadastro','Lojas','Adicione ou exclua as lojas usadas nos links de admissão.'),add,todas);
  }

  async function equipe(){
    ativar('equipe');
    const r=await req('equipe');
    const novo=campo('E-mail corporativo',{type:'email',placeholder:'nome@lojasimperio.com.br'});
    const add=card('Dar acesso a uma pessoa','Ela entra com a senha padrão e cria uma senha pessoal no primeiro acesso.');
    add.append(h('div',{class:'rh-toolbar',style:'align-items:end'},novo.wrap,btn('Dar acesso',async()=>{const v=novo.input.value.trim();if(!v){novo.input.focus();throw Error('Informe o e-mail.')}await req('equipe',{acao:'adicionar',email:v});toast('Acesso liberado para '+v.toLowerCase()+'.');await equipe()},'rh-main')));
    const redefinir=async e=>{if(!window.confirm('Voltar a senha de '+e+' para a senha padrão? A pessoa vai criar uma nova no próximo acesso.'))return;await req('equipe',{acao:'redefinir',email:e});toast('A senha de '+e+' voltou para a padrão.')};
    const pessoas=card('Pessoas com acesso',(r.fixos.length+r.emails.length)+' pessoa(s) podem abrir este painel.');
    const linha=(e,fixo)=>h('div',{class:'rh-person'},h('span',{class:'rh-avatar md',text:iniciais(e)}),h('span',null,h('strong',{text:e,style:'font-weight:600;word-break:break-all'}),h('div',{class:'rh-chips',style:'margin-top:6px'},fixo?h('span',{class:'rh-pill azul',text:'Administrador fixo'}):h('span',{class:'rh-pill cinza',text:'Adicionado pelo painel'}),e===r.voce?h('span',{class:'rh-pill verde',text:'Você'}):null)),
      h('div',{class:'rh-doc-actions'},e!==r.voce?btn('Redefinir senha',()=>redefinir(e),'rh-sm'):null,!fixo&&e!==r.voce?btn('Remover',async()=>{if(!window.confirm('Remover o acesso de '+e+' ao painel do RH?'))return;await req('equipe',{acao:'remover',email:e});toast('Acesso removido de '+e+'.');await equipe()},'rh-sm rh-danger'):null));
    for(const e of r.fixos)pessoas.append(linha(e,true));
    for(const e of r.emails)pessoas.append(linha(e,false));
    pessoas.append(h('p',{style:'color:var(--muted);font-size:.86rem;margin-top:14px',text:'Administradores fixos não podem ser removidos por aqui. Para alterá-los, fale com quem administra a configuração do portal.'}));
    view.replaceChildren(cabecalho('Acessos','Equipe do RH','Defina quem pode abrir este painel.'),add,pessoas);
  }

  const tituloDoc=k=>{const m=/^(\d{2})(?:-(\d+))?(?:-p(\d+))?$/.exec(k)||[];let t=rhTitles[Number(m[1])]||'Documento';if(m[2])t+=' · Filho '+m[2];if(m[3])t+=' · Página '+m[3];return t};
  async function folder(id){
    ativar('home');
    const path='pastas/'+encodeURIComponent(id),d=await req(path),volta=()=>abrir(()=>folder(id));
    const chips=[['Protocolo',d.protocolo],['Filial',d.interno.filial],['Cargo',d.interno.cargo],['Admissão',dataBR(d.interno.admissao)]].filter(([,v])=>v).map(([k,v])=>h('span',{class:'rh-chip'},k,h('b',{text:v})));
    const hero=h('section',{class:'rh-card'},h('div',{class:'rh-hero'},h('span',{class:'rh-avatar lg',text:iniciais(d.nome)}),h('div',{style:'flex:1;min-width:220px'},h('div',{style:'display:flex;gap:12px;align-items:center;flex-wrap:wrap'},h('h2',{text:d.nome||'Pasta do colaborador'}),pill(d.status)),h('div',{class:'rh-chips'},chips.length?chips:h('span',{class:'rh-chip',text:'Admissão em andamento'})))));
    const principal=h('div'),lateral=h('div');
    if(d.faltantesNoEnvio?.length)principal.append(h('div',{class:'rh-alert'},h('strong',{text:'Enviado com documentos pendentes'}),h('ul',null,d.faltantesNoEnvio.map(i=>h('li',{text:i.title})))));
    // Documentos
    const keys=Object.keys(d.docs).sort((a,b)=>a.localeCompare(b,'pt-BR',{numeric:true}));
    const docs=card('Documentos e fichas',keys.length?keys.length+' arquivo(s) enviados':'Nenhum arquivo enviado ainda.',keys.length?h('a',{class:'rh-link rh-sm',text:'Baixar tudo (ZIP)',href:'/api/rh/'+path+'/zip',download:''}):null);
    for(const k of keys){
      const info=d.docs[k],status=info.status||'Em conferência pelo RH',review=h('div',{class:'rh-review',hidden:true});
      const motivo=campo('Motivo ou observação',{type:'textarea',value:info.motivo||info.reason||'',hint:'Obrigatório ao pedir substituição. A pessoa verá este texto.'});
      review.append(h('div',{class:'rh-grid'},motivo.wrap),h('div',{class:'rh-actions'},
        btn('Aceitar documento',async()=>{await req(path+'/revisao',{key:k,status:'Documento aceito',motivo:motivo.input.value});toast('Documento aceito.');await volta()},'rh-ok rh-sm'),
        btn('Solicitar substituição',async()=>{if(!motivo.input.value.trim()){motivo.input.focus();throw Error('Informe o motivo da substituição.')}await req(path+'/revisao',{key:k,status:'Correção necessária',motivo:motivo.input.value});toast('Substituição solicitada.');await volta()},'rh-danger rh-sm'),
        btn('Manter em conferência',async()=>{await req(path+'/revisao',{key:k,status:'Em conferência pelo RH',motivo:motivo.input.value});toast('Mantido em conferência.');await volta()},'rh-sm')));
      const conferir=h('button',{type:'button',class:'rh-sm',text:'Conferir','aria-expanded':'false'});conferir.onclick=()=>{review.hidden=!review.hidden;conferir.setAttribute('aria-expanded',String(!review.hidden));conferir.textContent=review.hidden?'Conferir':'Fechar'};
      docs.append(h('div',{class:'rh-doc'},h('div',{class:'rh-doc-row'},h('span',{class:'rh-num',text:k}),h('span',null,h('strong',{text:tituloDoc(k)}),h('small',{text:info.name||'Documento'})),h('div',{class:'rh-doc-actions'},pill(status),h('a',{class:'rh-link rh-sm',text:'Baixar',href:'/api/rh/'+path+'/arquivo/'+encodeURIComponent(k),download:''}),conferir)),review));
    }
    principal.append(docs);
    if(d.reaproveitados?.length){const refs=card('Documentos reaproveitados','Comprovados por outro documento já enviado.');for(const item of d.reaproveitados)refs.append(h('div',{class:'rh-doc'},h('div',{class:'rh-doc-row'},h('span',{class:'rh-num',text:item.key}),h('span',null,h('strong',{text:item.title}),h('small',{text:item.description+'. A conferência usa o documento '+item.source+'.'})),h('div',{class:'rh-doc-actions'},item.pages.map((key,i)=>h('a',{class:'rh-link rh-sm',text:item.pages.length>1?'Página '+(i+1):'Baixar',href:'/api/rh/'+path+'/arquivo/'+encodeURIComponent(key),download:''}))))));principal.append(refs)}
    // Histórico
    const hist=card('Histórico da pasta',d.historico.length+' registro(s)'),ol=h('ol',{class:'rh-timeline'});
    const item=ev=>h('li',null,h('span',{text:ev.acao}),h('small',{text:dataHora(ev.data)+' · '+ev.responsavel}));
    d.historico.slice(0,8).forEach(ev=>ol.append(item(ev)));hist.append(ol);
    if(d.historico.length>8){const mais=h('button',{type:'button',class:'rh-sm',text:'Ver histórico completo'});mais.onclick=()=>{ol.replaceChildren(...d.historico.map(item));mais.remove()};hist.append(mais)}
    principal.append(hist);
    // Link de acesso
    const acesso=card('Link de acesso');
    if(d.convite?.link){acesso.append(compartilhar(d.convite.link,d.convite.telefone,d.nome),h('p',{style:'color:var(--muted);font-size:.84rem;margin:10px 0 0',text:'Criado em '+dataHora(d.convite.criado)+'.'}))}
    else acesso.append(h('p',{style:'color:var(--muted)',text:d.convite?.cancelado?'O link foi cancelado em '+dataHora(d.convite.cancelado)+'.':'Esta pasta ainda não tem link de acesso.'}));
    const tel=campo('WhatsApp para o novo link',{type:'tel',value:d.convite?.telefone||'',hint:'Opcional.'});
    acesso.append(h('div',{class:'rh-grid',style:'margin-top:14px'},tel.wrap),h('div',{class:'rh-actions'},
      btn(d.convite?.link?'Gerar novo link':'Gerar link',async()=>{if(d.convite?.link&&!window.confirm('Gerar um novo link? O link atual deixa de funcionar.'))return;await req(path+'/convite',{acao:'novo',telefone:tel.input.value});toast('Novo link gerado. O anterior deixou de funcionar.');await volta()},'rh-sm'),
      d.convite?.link?btn('Cancelar link',async()=>{if(!window.confirm('Cancelar o link? A pessoa não poderá mais abrir a pasta por ele. O que já foi preenchido continua salvo.'))return;await req(path+'/convite',{acao:'cancelar'});toast('Link cancelado.');await volta()},'rh-sm rh-danger'):null));
    // Requisição de pessoal
    const req_=card('Requisição de pessoal','Registros internos. A pessoa não vê.'),g={};
    g.filial=await campoFilial(d.interno.filial,{full:true});g.cargo=campo('Cargo',{value:d.interno.cargo,required:true,full:true});
    for(const[k,t,o]of [['admissao','Data de admissão',{type:'date'}],['salario','Salário',{}],['agencia','Agência',{}],['conta','Conta',{}],['motivo','Motivo da requisição',{full:true}],['solicitante','Solicitante',{}],['responsavel','Responsável pela conferência',{}],['conferencia','Data da conferência',{type:'date'}],['notas','Notas internas',{type:'textarea',full:true}]])g[k]=campo(t,{...o,value:d.interno[k]});
    const sit=campo('Situação da pasta',{type:'select',options:states,full:true});sit.input.value=states.includes(d.status)?d.status:states[0];
    req_.append(h('div',{class:'rh-grid'},Object.values(g).map(c=>c.wrap),sit.wrap),h('div',{class:'rh-actions'},btn('Salvar requisição',async()=>{exigir([g.filial,g.cargo]);await req(path+'/interno',{interno:valores(g),status:sit.input.value});toast('Requisição salva.');await volta()},'rh-main')));
    lateral.append(acesso,req_);
    view.replaceChildren(h('button',{type:'button',class:'rh-back',text:'← Todas as admissões',onclick:()=>abrir(home)}),hero,h('div',{class:'rh-layout'},principal,lateral));
  }

  await abrir(home);
  return root;
}
