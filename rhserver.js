const rhTitles=['','Ficha Admissional','Formulário de Vale-Transporte','ASO','Foto 3x4','Situação Cadastral do CPF','RG','CPF','CNH','Título de Eleitor','PIS-PASEP','Carteira Profissional','Documento Militar','Cartão SUS','Cartão do Vale-Transporte','Comprovante de Residência','Comprovante de Escolaridade','Documento de Estado Civil','Documento do Cônjuge ou Companheiro','Certidão de Nascimento','CPF','Cartão de Vacinação','Declaração Escolar','Diploma de Ensino Superior','Cursos e Outros Documentos'];
function rhFileName(key,d,docs){
  const [,num,child,page]=/^(\d{2})(?:-(\d+))?(?:-p(\d+))?$/.exec(key)||[];
  const ext=({'application/pdf':'pdf','image/jpeg':'jpg','image/png':'png','image/webp':'webp'})[d.type]||(/\.([a-z0-9]{1,5})$/i.exec(d.name||'')?.[1]||'bin');
  const base=child?num+'-'+child:num,parts=Object.keys(docs).some(k=>k.startsWith(base+'-p'));
  let label=(num||'00')+' - '+(rhTitles[Number(num)]||'Documento');
  if(child)label+=' - Filho '+child;
  if(num==='06')label+=parts?(page==='2'?' - Verso':page?' - Página '+page:' - Frente'):' - Frente e Verso';
  else if(parts||page)label+=' - Página '+(page||1);
  return label+'.'+ext;
}
function rhZip(entries,bucket){
  const enc=new TextEncoder(),table=Array.from({length:256},(_,n)=>{for(let i=0;i<8;i++)n=n&1?(n>>>1)^0xedb88320:n>>>1;return n>>>0});
  function pack(size,fields){const bytes=new Uint8Array(size),v=new DataView(bytes.buffer);for(const[o,len,x]of fields)len===4?v.setUint32(o,x,true):v.setUint16(o,x,true);return bytes}
  async function* stream(){
    let offset=0;const dir=[];
    for(const entry of entries){
      const obj=await bucket.get(entry.path);if(!obj)continue;
      const name=enc.encode(entry.name),start=offset;yield pack(30,[[0,4,0x04034b50],[4,2,20],[6,2,0x808],[12,2,33],[26,2,name.length]]);yield name;offset+=30+name.length;
      let crc=0xffffffff,size=0;const reader=obj.body.getReader();
      try{while(true){const r=await reader.read();if(r.done)break;for(const b of r.value)crc=(crc>>>8)^table[(crc^b)&255];size+=r.value.length;yield r.value}}finally{reader.releaseLock()}
      crc=(crc^0xffffffff)>>>0;yield pack(16,[[0,4,0x08074b50],[4,4,crc],[8,4,size],[12,4,size]]);offset+=size+16;
      dir.push([pack(46,[[0,4,0x02014b50],[4,2,20],[6,2,20],[8,2,0x808],[14,2,33],[16,4,crc],[20,4,size],[24,4,size],[28,2,name.length],[42,4,start]]),name]);
    }
    const start=offset;for(const pair of dir)for(const b of pair){yield b;offset+=b.length}
    yield pack(22,[[0,4,0x06054b50],[8,2,dir.length],[10,2,dir.length],[12,4,offset-start],[16,4,start]]);
  }
  const iterator=stream();return new ReadableStream({async pull(c){try{const r=await iterator.next();r.done?c.close():c.enqueue(r.value)}catch(e){c.error(e)}},cancel(){return iterator.return()}});
}
async function handleRH(request,env,path,b,actor){
  const res=(obj,status=200)=>Response.json(obj,{status,headers:{'Cache-Control':'no-store'}});
  const read=async k=>{const f=await b.get(k);return f?f.json():null};
  const put=(k,v)=>b.put(k,JSON.stringify(v),{httpMetadata:{contentType:'application/json'}});
  async function list(prefix){const out=[];let cursor;do{const page=await b.list({prefix,cursor});out.push(...page.objects);cursor=page.truncated?page.cursor:null}while(cursor);return out}
  const audit=(id,acao)=>put('rh/events/'+id+'/'+new Date().toISOString()+'-'+crypto.randomUUID(),{data:new Date().toISOString(),acao,responsavel:actor});
  const lojasRH=await read('rh/lojas.json');if(Array.isArray(lojasRH))VT.setStores(lojasRH);
  const [route,id,action,key]=path.replace(/^\/api\/rh\/?/,'').split('/');
  const valid=s=>/^[-.\w]{1,200}$/.test(s||'');
  const clean=s=>String(s??'').slice(0,4000);
  const states=['Em preenchimento','Enviado','Em conferência','Com pendências','Conferido'];
  if(route==='settings'){
    const k='rh/settings.json';if(request.method==='GET')return res(await read(k)||{});
    if(request.method!=='POST')return res({},405);
    const input=await request.json(),cfg={};
    for(const n of ['prazoASO','prazoResidencia','retencao','tiposResidencia','tarifa','regrasVT','textoOptante','textoNaoOptante','dataReferencia','responsavel','observacoes'])cfg[n]=clean(input[n]);
    for(const n of ['prazoASO','prazoResidencia','retencao'])if(cfg[n]&&!/^[1-9]\d{0,3}$/.test(cfg[n]))return res({error:'Informe o prazo em dias inteiros positivos.'},400);
    cfg.tarifas={};for(const t of ['A','Metrô','018/155','041','064/072/160/214/224/229/342','191','195','Vale papel','Outra']){const v=clean(input.tarifas?.[t]).replace(/^R\$\s*/,'').replace(',','.');if(v&&!/^\d{1,3}(\.\d{1,2})?$/.test(v))return res({error:'Tarifa inválida.'},400);if(v)cfg.tarifas[t]=Number(v).toLocaleString('pt-BR',{style:'currency',currency:'BRL'})}
    cfg.limitesIdade={};for(const[n,d]of Object.entries({dependenteMax:21,vacinaMax:7,escolarMin:7,escolarMax:14})){const v=input.limitesIdade?.[n]??d;if(!/^\d{1,2}$/.test(String(v)))return res({error:'Idade inválida.'},400);cfg.limitesIdade[n]=Number(v)}
    if(cfg.limitesIdade.escolarMax<cfg.limitesIdade.escolarMin)return res({error:'Revise o intervalo de idades escolares.'},400);
    await put(k,cfg);await audit('config','Atualizou as regras de admissão');return res(cfg);
  }
  if(route==='lojas'){
    const lista=()=>VT.stores.map(([uf,nome,endereco])=>({valor:uf+' · '+nome,uf,nome,endereco,semVT:!VT.exige(uf+' · '+nome)}));
    if(request.method==='GET')return res(lista());
    if(request.method!=='POST')return res({},405);
    const x=await request.json(),all=VT.stores.map(s=>[s[0],s[1],s[2],!VT.exige(s[0]+' · '+s[1])]);
    const chave=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
    const salvar=async novo=>{novo.sort((a,c)=>a[0].localeCompare(c[0])||chave(a[1]).localeCompare(chave(c[1]),'pt-BR'));await put('rh/lojas.json',novo);VT.setStores(novo)};
    if(x.acao==='adicionar'){
      const uf=clean(x.uf).trim().toUpperCase(),nome=clean(x.nome).trim().replace(/\s+/g,' ').slice(0,60),endereco=clean(x.endereco).trim().slice(0,200);
      if(!['AL','CE','PB','PE','RN','BA','SE'].includes(uf))return res({error:'Escolha o estado.'},400);
      if(nome.length<2||!endereco)return res({error:'Informe o nome e o endereço da loja.'},400);
      if(all.some(s=>s[0]===uf&&chave(s[1])===chave(nome)))return res({error:'Já existe uma loja com este nome neste estado.'},400);
      await salvar([...all,[uf,nome,endereco,!!x.semVT]]);await audit('config','Adicionou a loja '+uf+' · '+nome);return res(lista());
    }
    if(x.acao==='remover'){
      const valor=clean(x.valor),novo=all.filter(s=>s[0]+' · '+s[1]!==valor);
      if(novo.length===all.length)return res({error:'Loja não encontrada.'},404);
      if(!novo.length)return res({error:'Mantenha pelo menos uma loja.'},400);
      await salvar(novo);await audit('config','Removeu a loja '+valor);return res(lista());
    }
    return res({error:'Ação inválida.'},400);
  }
  if(route==='equipe'){
    const fixos=adminsRH(env),resposta=async()=>({fixos,emails:(await equipeRH(b)).filter(e=>!fixos.includes(e)).sort(),voce:actor});
    if(request.method==='GET')return res(await resposta());
    if(request.method!=='POST')return res({},405);
    const x=await request.json(),email=clean(x.email).trim().toLowerCase();
    if(!/^[^\s@]{1,64}@[a-z0-9.-]{1,190}\.[a-z]{2,}$/.test(email))return res({error:'Informe um e-mail válido.'},400);
    // Ao dar acesso, a mesma conferência da ficha: grafia do provedor, final .com/.com.br e domínio que recebe e-mails.
    if(x.acao==='adicionar'){const why=validators.fieldError('email',email);if(why)return res({error:why},400);
     const dominio=await emailDomain(email.split('@')[1]);if([400,422].includes(dominio.status))return res(await dominio.json(),dominio.status)}
    if(x.acao==='redefinir'){
      if(email===actor)return res({error:'Para mudar a sua própria senha, use "Trocar senha".'},400);
      if(!fixos.includes(email)&&!(await equipeRH(b)).includes(email))return res({error:'Este e-mail não está na equipe.'},400);
      await redefinirSenhaRH(b,email);await audit('config','Redefiniu a senha de '+email);
      return res({...await resposta(),senhaPadrao:SENHA_PADRAO});
    }
    if(fixos.includes(email))return res({error:'Este e-mail é de administrador fixo. Ele só pode ser alterado no arquivo de configuração do portal.'},400);
    if(x.acao==='remover'&&email===actor)return res({error:'Você não pode remover o seu próprio acesso.'},400);
    if(!['adicionar','remover'].includes(x.acao))return res({},400);
    for(let tentativa=0;tentativa<3;tentativa++){
      const obj=await b.get('rh/equipe.json'),atual=obj?await obj.json():{emails:[]},lista=new Set(Array.isArray(atual.emails)?atual.emails:[]);
      if(x.acao==='adicionar'){if(lista.has(email))return res({error:'Este e-mail já está na equipe.'},400);if(lista.size>=200)return res({error:'Limite de 200 e-mails atingido.'},400);lista.add(email)}
      else{if(!lista.has(email))return res({error:'Este e-mail não está na equipe.'},400);lista.delete(email)}
      const salvo=await b.put('rh/equipe.json',JSON.stringify({emails:[...lista].sort()}),{httpMetadata:{contentType:'application/json'},onlyIf:obj?{etagMatches:obj.etag}:{etagDoesNotMatch:'*'}});
      if(salvo){await redefinirSenhaRH(b,email);await audit('config',(x.acao==='adicionar'?'Deu acesso ao painel para ':'Removeu o acesso ao painel de ')+email);return res(await resposta())}
    }
    return res({error:'A lista foi alterada ao mesmo tempo por outra pessoa. Tente novamente.'},409);
  }
  if(route==='expurgo'&&request.method==='POST'){
    const input=await request.json(),cfg=await read('rh/settings.json')||{},days=Number(cfg.retencao);if(!Number.isInteger(days)||days<1)return res({error:'Salve primeiro o prazo de retenção.'},400);
    const eligible=m=>m?.status==='Conferido'&&Date.parse(m.encerradoEm)<Date.now()-days*86400000;
    if(input.acao==='prever'){
      const pastas=[];for(const rec of await list('rh/meta/')){const uid=rec.key.slice(8,-5),m=await read(rec.key);if(!valid(uid)||!eligible(m))continue;const d=await read('drafts/'+uid+'.json');pastas.push({id:uid,nome:d?.nome||'Pasta encerrada',encerradoEm:m.encerradoEm})}
      const token=crypto.randomUUID();if(pastas.length)await put('rh/purge/'+token,{actor,days,expires:Date.now()+600000,rows:pastas.map(({id,encerradoEm})=>({id,encerradoEm}))});return res({pastas,token,prazo:days});
    }
    if(input.acao!=='confirmar'||input.confirmacao!=='EXCLUIR'||!/^[-a-f0-9]{36}$/.test(input.token))return res({},400);
    const jobKey='rh/purge/'+input.token,job=await read(jobKey);
    if(!job||job.actor!==actor||job.days!==days||job.expires<Date.now())return res({error:'Prévia expirada. Consulte novamente as pastas.'},409);
    let excluidas=0;for(const row of job.rows){const mk='rh/meta/'+row.id+'.json',m=await read(mk);if(!eligible(m)||m.encerradoEm!==row.encerradoEm)continue;for(const p of ['files/','versions/','previews/','rh/reviews/','rh/events/'])for(const r of await list(p+row.id+'/'))await b.delete(r.key);await b.delete('drafts/'+row.id+'.json');await b.delete('verification/'+row.id);await cancelarConvite(b,row.id);await b.delete('rh/convites/'+row.id+'.json');await env.DB.prepare('DELETE FROM protocolos WHERE usuario=?').bind(row.id).run();await b.delete(mk);excluidas++}
    await b.delete(jobKey);await audit('config','Excluiu '+excluidas+' pasta(s) após o prazo de retenção');return res({excluidas});
  }
  const linkDe=rec=>new URL(request.url).origin+'/c/'+rec.token;
  // Filial (uma das lojas oficiais, usada no vale-transporte) e cargo são obrigatórios.
  const filialECargo=x=>{
    const filial=clean(x.filial).trim(),cargo=clean(x.cargo).trim().replace(/\s+/g,' ').slice(0,120);
    if(!VT.store({lojaVT:filial}))return {error:'Escolha a filial na lista. Ela define a loja do vale-transporte.'};
    if(cargo.length<2)return {error:'Informe o cargo.'};
    return {filial,cargo};
  };
  const telefone=v=>{const t=clean(v).replace(/\D/g,'').replace(/^55(?=\d{10,11}$)/,'');return t};
  if(route==='convites'&&request.method==='POST'){
    const x=await request.json(),nome=clean(x.nome).trim().replace(/\s+/g,' ').slice(0,120),tel=telefone(x.telefone);
    if(nome.length<3)return res({error:'Informe o nome completo da pessoa.'},400);
    if(tel&&!/^\d{10,11}$/.test(tel))return res({error:'Informe o WhatsApp com DDD, por exemplo 81 99999-9999.'},400);
    const fc=filialECargo(x);if(fc.error)return res({error:fc.error},400);
    const uid=crypto.randomUUID().replace(/-/g,'');
    await put('drafts/'+uid+'.json',{nome,lojaVT:fc.filial,filhos:[],docs:{},step:1,maxStep:1});
    const interno={admissao:clean(x.admissao),filial:fc.filial,cargo:fc.cargo};
    await put('rh/meta/'+uid+'.json',{interno,status:'Em preenchimento',encerradoEm:null});
    const rec=await emitirConvite(b,uid,{telefone:tel,actor});await audit(uid,'Gerou o link de admissão');
    return res({id:uid,nome,link:linkDe(rec),telefone:tel});
  }
  if(route!=='pastas')return res({},404);
  if(!id&&request.method==='GET'){const items=[];for(const rec of await list('drafts/')){const uid=rec.key.slice(7,-5);if(!valid(uid)||!rec.key.endsWith('.json'))continue;const d=await read(rec.key),m=await read('rh/meta/'+uid+'.json');if(d)items.push({id:uid,nome:d.nome||'Cadastro em andamento',protocolo:d.protocolo||'',status:m?.status||d.status||'Em preenchimento',filial:m?.interno?.filial||'',cargo:m?.interno?.cargo||'',data:rec.uploaded})}return res(items.sort((a,b)=>new Date(b.data)-new Date(a.data)))}
  if(!valid(id))return res({},404);
  const d=await read('drafts/'+id+'.json');if(!d)return res({error:'Pasta não encontrada.'},404);
  const mk='rh/meta/'+id+'.json',meta=await read(mk)||{},docs={};
  for(const[k,info]of Object.entries(d.docs||{})){if(!valid(k))continue;const r=await read('rh/reviews/'+id+'/'+k);docs[k]={...info,...(r&&r.version===JSON.stringify(info)?{status:r.status,motivo:r.motivo}:{})}}
  async function references(){
    const cfg=await read('rh/settings.json')||{},data={...d,docs,limitesIdade:cfg.limitesIdade||d.limitesIdade,dataReferencia:cfg.dataReferencia||d.dataReferencia};
    const result=[];
    for(const row of serverChecklist(data)){
      if(!row.alias||Object.hasOwn(docs,row.key))continue;
      const sources=Object.keys(docs).filter(k=>k===row.alias||k.startsWith(row.alias+'-p')).sort((a,b)=>a.localeCompare(b,'pt-BR',{numeric:true}));
      if(!sources.length||sources.some(k=>/correção|recusad|rejeitad|substitui/i.test(docs[k].status||'')))continue;
      result.push({key:row.key,title:row.title,source:row.alias,pages:sources,description:row.num==='20'?'CPF confirmado na certidão de nascimento':'Escolaridade comprovada pelo diploma'});
    }
    return result;
  }
  if(action==='convite'&&request.method==='POST'){
    const x=await request.json();
    if(x.acao==='cancelar'){if(!await cancelarConvite(b,id))return res({error:'Esta pasta não tem link ativo.'},400);await audit(id,'Cancelou o link de admissão');return res({ok:true})}
    if(x.acao!=='novo')return res({},400);
    const tel=x.telefone===undefined?undefined:telefone(x.telefone);if(tel&&!/^\d{10,11}$/.test(tel))return res({error:'Informe o WhatsApp com DDD.'},400);
    const rec=await emitirConvite(b,id,{telefone:tel,actor});await audit(id,'Gerou um novo link de admissão (o anterior foi cancelado)');return res({link:linkDe(rec),telefone:rec.telefone});
  }
  if(!action&&request.method==='GET'){await audit(id,'Consultou a pasta');const conv=await read('rh/convites/'+id+'.json');const history=(await list('rh/events/'+id+'/')).reverse().slice(0,100);return res({id,nome:d.nome,protocolo:d.protocolo,status:meta.status||d.status||'Em preenchimento',interno:meta.interno||{},faltantesNoEnvio:d.faltantesNoEnvio||[],docs,reaproveitados:await references(),historico:await Promise.all(history.map(r=>read(r.key))),convite:conv?.token?{link:conv.cancelado?'':linkDe(conv),telefone:conv.telefone||'',criado:conv.criado,cancelado:conv.cancelado||null}:null})}
  if(action==='interno'&&request.method==='POST'){const input=await request.json();if(!states.includes(input.status))return res({},400);const fc=filialECargo(input.interno||{});if(fc.error)return res({error:fc.error},400);const interno={};for(const n of ['admissao','filial','cargo','salario','agencia','conta','motivo','solicitante','responsavel','conferencia','notas'])interno[n]=clean(input.interno?.[n]);interno.filial=fc.filial;interno.cargo=fc.cargo;await put(mk,{interno,status:input.status,encerradoEm:input.status==='Conferido'?meta.encerradoEm||new Date().toISOString():null});await audit(id,'Salvou a requisição · '+input.status);return res({ok:true})}
  if(action==='revisao'&&request.method==='POST'){const x=await request.json(),s=x.status,k=x.key;if(!Object.hasOwn(docs,k)||!['Documento aceito','Correção necessária','Em conferência pelo RH'].includes(s)||s==='Correção necessária'&&!clean(x.motivo).trim())return res({error:'Informe a decisão e o motivo da substituição.'},400);await put('rh/reviews/'+id+'/'+k,{status:s,motivo:clean(x.motivo),version:JSON.stringify(d.docs[k])});await audit(id,'Documento '+k+' · '+clean(docs[k].name)+' · '+s+' · '+clean(x.motivo));return res({ok:true})}
  const fileHeaders=(name,type)=>({'Content-Type':type,'Content-Disposition':"attachment; filename*=UTF-8''"+encodeURIComponent(name),'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});
  if(action==='arquivo'&&request.method==='GET'&&Object.hasOwn(docs,key)){const f=await b.get('files/'+id+'/'+key);if(!f)return res({},404);await audit(id,'Acessou o documento '+key);return new Response(f.body,{headers:fileHeaders(rhFileName(key,docs[key],docs),docs[key].type==='application/pdf'?'application/pdf':'application/octet-stream')})}
  if(action==='zip'&&request.method==='GET'){const entries=[];for(const [k,info]of Object.entries(docs).sort(([a],[c])=>a.localeCompare(c))){if(/correção|recusad|rejeitad|substitui/i.test(info.status||''))continue;const path='files/'+id+'/'+k;if(await b.head(path))entries.push({name:rhFileName(k,info,docs),path})}for(const ref of await references()){
    for(const k of ref.pages){const path='files/'+id+'/'+k;if(!await b.head(path))continue;
      const aliasKey=ref.key+k.slice(ref.source.length);
      const name=rhFileName(aliasKey,docs[k],Object.fromEntries(ref.pages.map(p=>[ref.key+p.slice(ref.source.length),docs[p]]))).replace(/(\.[^.]+)$/,ref.key.startsWith('20-')?' (na certidão de nascimento)$1':' (no diploma)$1');entries.push({name,path});
    }
  }
  entries.sort((a,b)=>a.name.localeCompare(b.name,'pt-BR',{numeric:true}));
  if(!entries.length)return res({error:'Pasta sem arquivos disponíveis.'},404);await audit(id,'Baixou o ZIP com '+entries.length+' arquivo(s)');return new Response(rhZip(entries,b),{headers:fileHeaders('Admissao - '+clean(d.nome).replace(/[^\p{L}\p{N} -]/gu,'_')+'.zip','application/zip')})}
  return res({},404);
}
