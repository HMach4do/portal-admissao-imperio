const json=(obj,status=200)=>Response.json(obj,{status,headers:{'Cache-Control':'no-store'}});
const read=async(b,k)=>{const x=await b.get(k);return x?x.json():null};
const hash=async(s)=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))),x=>x.toString(16).padStart(2,'0')).join('');
async function assinaturaComTraco(uri){
 if(typeof uri!=='string'||!uri.startsWith('data:image/png;base64,')||uri.length>600000)return false;
 try{
  const bytes=Uint8Array.from(atob(uri.slice(22)),c=>c.charCodeAt(0)),v=new DataView(bytes.buffer);
  if(v.getUint32(0)!==0x89504e47||v.getUint32(16)!==900||v.getUint32(20)!==200||bytes[24]!==8||bytes[25]!==6||bytes[28]!==0)return false;
  const blocks=[];for(let p=8;p+12<=bytes.length;){const n=v.getUint32(p);if(p+n+12>bytes.length)return false;if(v.getUint32(p+4)===0x49444154)blocks.push(bytes.subarray(p+8,p+8+n));p+=n+12}
  const reader=new Blob(blocks).stream().pipeThrough(new DecompressionStream('deflate')).getReader(),stride=3601,raster=new Uint8Array(stride*200);let size=0;
  for(;;){const next=await reader.read();if(next.done)break;if(size+next.value.length>raster.length){await reader.cancel();return false}raster.set(next.value,size);size+=next.value.length}
  if(size!==raster.length)return false;
  let ink=0;for(let row=0;row<200;row++){const start=row*stride+1,filter=raster[start-1];if(filter>4)return false;for(let c=0;c<3600;c++){const pos=start+c,left=c>=4?raster[pos-4]:0,up=row?raster[pos-stride]:0,corner=row&&c>=4?raster[pos-stride-4]:0;
   let predictor=0;if(filter===1)predictor=left;if(filter===2)predictor=up;if(filter===3)predictor=(left+up)>>1;if(filter===4){const a=Math.abs(up-corner),b=Math.abs(left-corner),d=Math.abs(left+up-2*corner);predictor=a<=b&&a<=d?left:b<=d?up:corner}
   raster[pos]+=predictor;if(c%4===3&&raster[pos]>25&&Math.min(raster[pos-1],raster[pos-2],raster[pos-3])<190&&++ink>=3)return true;
  }}return false;
 }catch{return false}
}
async function mail(env,to,subject,text,id){
 if(!env.RESEND_API_KEY||!env.MAIL_FROM)return false;
 const result=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:'Bearer '+env.RESEND_API_KEY,'Content-Type':'application/json','Idempotency-Key':id},body:JSON.stringify({from:env.MAIL_FROM,to:[to],subject,text})});return result.ok;
}
async function emailDomain(domain){
 if(!domain||validators.fieldError('email','contato@'+domain))return json({error:'Confira a grafia do domínio do e-mail.'},400);
 async function records(type){
 const r=await fetch('https://cloudflare-dns.com/dns-query?name='+encodeURIComponent(domain)+'&type='+type,{headers:{Accept:'application/dns-json'},signal:AbortSignal.timeout(5000),cf:{cacheTtl:300,cacheEverything:true}});
 if(!r.ok)throw Error();const a=await r.json();if(![0,3].includes(a.Status))throw Error();return a;
 }
 const bad=()=>json({error:'Este domínio não recebe e-mails. Confira o que foi digitado depois de @.'},422);
 try{let mx=await records('MX');if(mx.Status===3)return bad();const entries=(mx.Answer||[]).filter(x=>x.type===15);
 // Só aceita domínio com servidor de e-mail (MX) de verdade. Domínios "estacionados" por quem registra erros de digitação ficam de fora.
 const reais=entries.filter(x=>!/^\d+\s+\.$/.test(x.data)&&!/park|parking|sedo|above\.com|bodis|dan\.com|afternic/i.test(x.data));
 return reais.length?json({ok:true}):bad();
 }catch{return json({error:'A consulta do domínio está indisponível. Tente novamente.'},503)}
}
async function postal(cep){
 if(!/^\d{8}$/.test(cep))return json({error:'Informe um CEP com 8 dígitos.'},400);
 try{const r=await fetch('https://viacep.com.br/ws/'+cep+'/json/',{signal:AbortSignal.timeout(5000)});if(r.ok){const a=await r.json();if(a.erro)return json({error:'CEP não encontrado. Confira os oito dígitos.'},404);if(a.localidade&&a.uf)return json({rua:a.logradouro||'',bairro:a.bairro||'',cidade:a.localidade,uf:a.uf})}}catch{}
 try{const r=await fetch('https://brasilapi.com.br/api/cep/v2/'+cep,{signal:AbortSignal.timeout(5000)});if(r.status===404)return json({error:'CEP não encontrado. Confira os oito dígitos.'},404);if(r.ok){const a=await r.json();if(a.city&&a.state)return json({rua:a.street||'',bairro:a.neighborhood||'',cidade:a.city,uf:a.state})}}catch{}
 return json({error:'Consulta de CEP indisponível. Tente novamente.'},503);
}
function downloadPDF(obj,n){
 const name=n===1?'Ficha-admissional-assinada.pdf':'Vale-transporte-assinado.pdf';
 return new Response(obj.body,{headers:{'Content-Type':'application/pdf','Content-Disposition':'attachment; filename="'+name+'"','Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});
}
// A new intake starts empty while the previous intake stays recoverable.
const intakeCycle='2026-12-09';
function intakeBucket(bucket){
 const root='intakes/'+intakeCycle+'/';
 const keyFor=key=>['rh/settings.json','rh/equipe.json','rh/lojas.json'].includes(key)||key.startsWith('rh/senhas/')||key.startsWith('rh/sessoes/')?key:root+key;
 return {
  get:(key,...args)=>bucket.get(keyFor(key),...args),
  put:(key,...args)=>bucket.put(keyFor(key),...args),
  head:(key,...args)=>bucket.head(keyFor(key),...args),
  delete:key=>bucket.delete(keyFor(key)),
  async list(options){
   const page=await bucket.list({...options,prefix:root+(options.prefix||'')});
   return {...page,objects:page.objects.map(obj=>({...obj,key:obj.key.slice(root.length)}))};
  }
 };
}
async function api(r,env,u,ctx){
 if((u.pathname==='/api/email-domain'||u.pathname.startsWith('/api/cep/'))&&excedeuLimite(r))return json({error:'Muitas consultas. Aguarde um minuto.'},429);
 if(u.pathname==='/api/email-domain'&&r.method==='GET')return emailDomain(u.searchParams.get('dominio'));
 if(u.pathname.startsWith('/api/cep/')&&r.method==='GET')return postal(u.pathname.slice(9));
 if(!['GET','HEAD'].includes(r.method)){const o=r.headers.get('Origin');if(o!==u.origin&&!(o===null&&r.headers.get('Sec-Fetch-Site')==='same-origin'))return json({error:'Origem inválida.'},403)}
 const b=intakeBucket(armazenamento(env)),p=u.pathname;if(p.startsWith('/api/rh/')){const portao=await portaoRH(r,env,b,p.replace(/^\/api\/rh\/?/,'').split('/')[0]);return portao.resposta||handleRH(r,env,p,b,portao.email)}
 const convite=await conviteDoToken(b,tokenDoCookie(r));
 if(!convite)return json({error:'Abra o portal pelo link individual que o RH da Império enviou para você.'},401);
 const id=convite.id,email='';
 const key='drafts/'+id+'.json',draftObj=await b.get(key),d=draftObj?await draftObj.json():{filhos:[],docs:{},step:1,maxStep:1};
 const settings=await read(b,'rh/settings.json')||{},meta=await read(b,'rh/meta/'+id+'.json')||{};
 const lojasRH=await read(b,'rh/lojas.json');if(Array.isArray(lojasRH))VT.setStores(lojasRH);
 const verifiedKey='verification/'+id,verified=await read(b,verifiedKey);
 const emailOK=s=>!!s&&(s===email||(verified?.checked===true&&verified.email===s));
 const locked=d.protocolo&&meta.status!=='Com pendências';
 // Loja definida pelo RH: vale sempre para o vale-transporte, mesmo que a ficha tente outra.
 const lojaRH=VT.store({lojaVT:meta.interno?.filial})?meta.interno.filial:'';
 const cfg={lojaRH,lojasLista:VT.stores,consultaRotasAtiva:!!env.GOOGLE_ROUTES_API_KEY,dataReferencia:settings.dataReferencia||undefined,limitesIdade:settings.limitesIdade||{},regrasVT:{textoOptante:settings.textoOptante,textoNaoOptante:settings.textoNaoOptante,tarifas:settings.tarifas||{}},prazoASO:settings.prazoASO,prazoResidencia:settings.prazoResidencia||0,tiposResidencia:settings.tiposResidencia||'',regraResidencia:[settings.tiposResidencia,settings.prazoResidencia?'Prazo de emissão: '+settings.prazoResidencia+' dias.':''].filter(Boolean).join(' · ')};
 const audit=async(acao)=>{let data=new Date().toISOString();await b.put('rh/events/'+id+'/'+data+'-'+crypto.randomUUID(),JSON.stringify({data,acao,responsavel:'Colaborador'}))};
 const formatData=async()=>{let docs={...d.docs};await Promise.all(Object.entries(docs).map(async([k,v])=>{const rev=await read(b,'rh/reviews/'+id+'/'+k);if(rev?.version===JSON.stringify(v))docs[k]={...v,status:rev.status,motivo:rev.motivo,decisaoRH:true}}));return {...d,...cfg,...(lojaRH?{lojaVT:lojaRH}:{}),docs,status:meta.status||d.status||'Em preenchimento',reaberto:!!d.protocolo&&!locked}};
 if(p==='/api/rota-vt'&&r.method==='POST'){
  if(!env.GOOGLE_ROUTES_API_KEY)return json({error:'A consulta direta está indisponível. Use os links de ida e volta e confira os embarques abaixo.'},503);
  const pedido=await r.json(),loja=VT.store({lojaVT:pedido.loja});
  if(!loja||!d.rua||!d.cidade||!d.uf||!d.numero)return json({error:'Confira o endereço residencial e a loja.'},400);
  const times=[pedido.ida,pedido.volta].map(v=>Date.parse(v));
  if(times.some(v=>!Number.isFinite(v)||v<Date.now()||v>Date.now()+604800000)||times[1]<=times[0])return json({error:'Informe saídas futuras de ida e volta para os próximos sete dias.'},400);
  const origin=VT.home(d),dest=VT.address(loja);
  const legs=await Promise.all(times.map(async(time,i)=>{
   const res=await fetch('https://routes.googleapis.com/directions/v2:computeRoutes',{method:'POST',headers:{'Content-Type':'application/json','X-Goog-Api-Key':env.GOOGLE_ROUTES_API_KEY,'X-Goog-FieldMask':'routes.legs.steps.transitDetails'},signal:AbortSignal.timeout(12000),body:JSON.stringify({origin:{address:i?dest:origin},destination:{address:i?origin:dest},departureTime:new Date(time).toISOString(),travelMode:'TRANSIT',languageCode:'pt-BR'})});
   if(!res.ok)return [];
   const route=(await res.json()).routes?.[0];return (route?.legs||[]).flatMap(l=>(l.steps||[]).filter(s=>s.transitDetails).map(s=>{const t=s.transitDetails;return {codigo:t.transitLine?.nameShort||'',linha:[t.transitLine?.nameShort,t.transitLine?.name,t.stopDetails?.departureStop?.name].filter(Boolean).join(' · '),hora:t.stopDetails?.departureTime?new Intl.DateTimeFormat('pt-BR',{timeZone:'America/Recife',hour:'2-digit',minute:'2-digit'}).format(new Date(t.stopDetails.departureTime)):'',agencia:t.transitLine?.agencies?.[0]?.name||''}}));
  }));
  if(legs.some(l=>!l.length))return json({error:'Não foi possível encontrar transporte nos dois sentidos para esses horários. Consulte o mapa ou informe os trechos.'},422);
  return json({ida:legs[0],volta:legs[1]});
 }
 if(p==='/api/draft'&&r.method==='GET'){
  return json({data:await formatData(),version:draftObj?.etag||'',user:{email,rh:false,verified:emailOK((d.email||'').toLowerCase())}});
 }

 if(p==='/api/draft'&&r.method==='PUT'){
  if(locked)return json({error:'Esta admissão já foi enviada.'},409);
  const raw=await r.text();if(raw.length>1800000)return json({error:'Ficha muito grande.'},413);
  const input=JSON.parse(raw);if(!input||Array.isArray(input)||typeof input!=='object'||!Array.isArray(input.filhos||[]))return json({error:'Dados inválidos.'},400);
  if((r.headers.get('X-Draft-Version')||'')!==(draftObj?.etag||''))return json({error:'A ficha mudou em outra aba. Atualize a página para continuar.'},409);
  for(const k of ['status','protocolo','reaberto','emailEnviado','regrasVT','limitesIdade','regraResidencia','dataReferencia','isencaoTitulo','faltantesNoEnvio','lojaRH','lojasLista','__proto__'])delete input[k];if(lojaRH)input.lojaVT=lojaRH;
  const docs={},keys=Object.keys(input.docs||{}).filter(validKey);for(let i=0;i<keys.length;i+=6){await Promise.all(keys.slice(i,i+6).map(async k=>{const obj=await b.head('files/'+id+'/'+k);if(obj?.customMetadata?.info)docs[k]=JSON.parse(obj.customMetadata.info)}))}
  const update={...input,docs,faltantesNoEnvio:d.faltantesNoEnvio||[],status:d.status||'Em preenchimento',protocolo:d.protocolo||null,emailEnviado:!!d.emailEnviado};
  const stored=await b.put(key,JSON.stringify(update),{onlyIf:draftObj?{etagMatches:draftObj.etag}:{etagDoesNotMatch:'*'}});return stored?json({version:stored.etag}):json({error:'A ficha mudou. Atualize para continuar.'},409);
 }
 const signed=p.match(/^\/api\/ficha-assinada\/([12])$/);
 if(signed){
  const n=Number(signed[1]),path='previews/'+id+'/'+n;
  if(r.method==='PUT'){
   if(locked)return json({error:'Consulte as fichas na tela do protocolo.'},409);
   if(!validators.fichaAssinadaAtual(n,{...d,...cfg}))return json({error:'Salve a assinatura antes de baixar.'},409);
   const bytes=new Uint8Array(await r.arrayBuffer());if(bytes.length>12*1024*1024||new TextDecoder().decode(bytes.slice(0,5))!=='%PDF-')return json({},400);
   const obj=await b.put(path,bytes,{httpMetadata:{contentType:'application/pdf'}});return json({version:obj.etag});
  }
  if(r.method==='GET'){
   const obj=await b.get(path);if(!obj||u.searchParams.get('v')!==obj.etag)return new Response('Atualize a ficha para baixar a versão assinada.',{status:404});
   return downloadPDF(obj,n);
  }
  return json({},405);
 }
 if(p.startsWith('/api/file/')){
  let k=p.slice(10);if(!validKey(k))return json({},404);const path='files/'+id+'/'+k;
  if(r.method==='GET'){const obj=await b.get(path);if(!obj)return json({},404);if(['01','02'].includes(k)&&u.searchParams.has('download'))return downloadPDF(obj,Number(k));return new Response(obj.body,{headers:{'Content-Type':obj.httpMetadata.contentType,'X-Content-Type-Options':'nosniff','Cache-Control':'no-store','Content-Security-Policy':"sandbox"}})}
  if(locked)return json({error:'Admissão já enviada.'},409);
  if(!['PUT','DELETE'].includes(r.method))return json({},405);
  let bytes,type;if(r.method==='PUT'){
    const size=Number(r.headers.get('Content-Length')||0);if(size>12*1024*1024)return json({error:'O limite por arquivo é 12 MB.'},413);
    bytes=new Uint8Array(await r.arrayBuffer());if(!bytes.length||bytes.length>12*1024*1024)return json({error:'O arquivo está vazio ou excede 12 MB.'},400);
    type=bytes[0]===255&&bytes[1]===216?'image/jpeg':bytes[0]===137&&bytes[1]===80&&bytes[2]===78?'image/png':new TextDecoder().decode(bytes.slice(0,5))==='%PDF-'?'application/pdf':bytes[0]===82&&new TextDecoder().decode(bytes.slice(8,12))==='WEBP'?'image/webp':'';
    if(!type||(['01','02'].includes(k)&&type!=='application/pdf'))return json({error:'Envie um PDF ou uma imagem JPG, PNG ou WebP.'},400);
  }
  const old=await b.get(path);if(old)await b.put('versions/'+id+'/'+k+'/'+crypto.randomUUID(),old.body,{httpMetadata:old.httpMetadata,customMetadata:old.customMetadata});
  if(r.method==='DELETE'){await b.delete(path);await audit('Removeu o arquivo '+k);return json({ok:true})}
  let motivo='';try{motivo=decodeURIComponent(r.headers.get('X-Leitura-Motivo')||'').slice(0,230)}catch{}
  const status=['01','02'].includes(k)?'Documento aceito':({'corrigir':'Correção necessária','aceito':'Documento aceito'})[r.headers.get('X-Leitura-Status')]||'Em conferência pelo RH';
  const info={name:(u.searchParams.get('name')||'Documento').slice(0,120),type,status,motivo,versao:crypto.randomUUID()};
  if(/^19-\d{2,6}(?:-p\d+)?$/.test(k)&&status!=='Correção necessária'&&r.headers.get('X-Leitura-Cpf-Filho')==='1'){
   const proof=r.headers.get('X-Leitura-Dependente')||'';if(/^[a-f0-9]{64}$/.test(proof)){info.cpfFilhoConferido=true;info.provaDependente=proof}
  }
  await b.put(path,bytes,{httpMetadata:{contentType:type},customMetadata:{info:JSON.stringify(info)}});await audit((old?'Substituiu':'Anexou')+' o arquivo '+k);return json(info);
 }
 if(p==='/api/email'&&r.method==='POST'){
  let {address,code}=await r.json();address=String(address||'').toLowerCase().trim();const why=validators.fieldError('email',address);if(!address||why)return json({error:why||'Informe um e-mail válido.'},400);
  const domainCheck=await emailDomain(address.split('@')[1]);if(!domainCheck.ok)return domainCheck;
  if(emailOK(address))return json({verified:true});
  if(code){if(verified?.email!==address||verified.expires<Date.now()||verified.tries>=5)return json({error:'Solicite um novo código.'},400);verified.tries++;const ok=await hash(verified.salt+String(code))===verified.digest;verified.checked=ok;await b.put(verifiedKey,JSON.stringify(verified));return ok?json({verified:true}):json({error:'Código incorreto.'},400)}
  if(verified?.sent>Date.now()-60000)return json({error:'Aguarde um minuto antes de reenviar.'},429);
  const token=String(crypto.getRandomValues(new Uint32Array(1))[0]%1000000).padStart(6,'0'),salt=crypto.randomUUID();
  if(!await mail(env,address,'Código de verificação | Império','Seu código de verificação é '+token+'. Válido por 10 minutos.',salt))return json({error:'O envio de e-mail ainda não foi configurado. Você pode enviar a admissão normalmente e anotar o protocolo.'},503);
  await b.put(verifiedKey,JSON.stringify({email:address,salt,digest:await hash(salt+token),expires:Date.now()+600000,sent:Date.now(),tries:0}));return json({sent:true});
 }
 if(p==='/api/submit'&&r.method==='POST'){
  if(locked)return json(d);
  const current=await formatData(),semVT=validators.semVT(current);if(!d.nome||!d.assinatura1||!d.docs?.['01']||(!semVT&&(!d.assinatura2||!d.docs?.['02'])))return json({error:'Confira se a ficha e a declaração de vale-transporte estão assinadas.'},400);
  const faltamCampos=[['zona','zona eleitoral'],['secao','seção eleitoral'],['pix','chave Pix'],['banco','banco'],
   ['tipoCtps','tipo da carteira de trabalho'],...(d.tipoCtps==='Física'?[['ctps','número da CTPS'],['serie','série da CTPS']]:[]),['ctpsUF','UF da CTPS'],['ctpsData','emissão da CTPS'],
   ...(d.sexo==='Masculino'?[['reservista','reservista ou alistamento'],['categoriaReservista','categoria militar']]:[]),
   ...(['Casado(a)','União estável'].includes(d.estadoCivil)?[['conjuge','nome do cônjuge ou companheiro'],['conjugeNasc','nascimento do cônjuge ou companheiro'],['conjugeCpf','CPF do cônjuge ou companheiro']]:[])
  ].filter(([k])=>typeof d[k]!=='string'||!d[k].trim());
  if(faltamCampos.length)return json({error:'Complete a ficha admissional. Falta preencher: '+faltamCampos.map(([,nome])=>nome).join(', ')+'.'},400);
  if(!String(d.mae||'').trim()||!d.maeCpf||!/^\d{4}-\d{2}-\d{2}$/.test(d.maeNasc||''))return json({error:'Preencha nome, nascimento e CPF da mãe na ficha admissional.'},400);
  if(!await assinaturaComTraco(d.assinatura1)||(!semVT&&!await assinaturaComTraco(d.assinatura2)))return json({error:'Assine a ficha admissional e a declaração de vale-transporte antes de enviar.'},400);
  for(const [type,v] of [['cpf',d.cpf],['email',d.email],['tel',d.telefone],...['maeCpf',...(d.incluirPai===false?[]:['paiCpf']),...(['Casado(a)','União estável'].includes(d.estadoCivil)?['conjugeCpf']:[])].map(k=>['cpf',d[k]]),...(d.filhos||[]).map(f=>['cpf',f.cpf])]){const why=validators.fieldError(type,v);if(why)return json({error:why},400)}
  if(!d.cpf||!d.telefone||!d.email)return json({error:'Preencha CPF, telefone e e-mail.'},400);
  // O domínio do e-mail precisa receber mensagens. Se a consulta estiver fora do ar (503), o envio segue.
  {const dominio=await emailDomain(String(d.email).trim().toLowerCase().split('@')[1]);if([400,422].includes(dominio.status))return dominio}
  for(const [key,label] of [['pis','PIS/PASEP'],['titulo','título de eleitor']])if(!/\d/.test(String(d[key]||'')))return json({error:'Informe o número do '+label+'.'},400);
  if(!/^\d{5}-?\d{3}$/.test(d.cep||''))return json({error:'Confira os oito dígitos do CEP na ficha.'},400);
  if(!(semVT?[1]:[1,2]).every(n=>validators.fichaAssinadaAtual(n,current)))return json({error:'As fichas foram alteradas. Confirme novamente as assinaturas.'},400);
  const itens=serverChecklist(current);
  if(itens.some(x=>x.problem))return json({error:'Confira os documentos com correção necessária.'},400);
  const faltantes=itens.filter(x=>x.missing).map(({key,title})=>({key,title}));
  const pedido=await r.json().catch(()=>({})),confirmados=pedido?.faltantesConfirmados;
  if(faltantes.length&&(!Array.isArray(confirmados)||JSON.stringify([...confirmados].sort())!==JSON.stringify(faltantes.map(x=>x.key).sort())))return json({error:'Confira a lista atual de documentos faltantes e confirme o envio.'},409);
  d.faltantesNoEnvio=faltantes;if(lojaRH)d.lojaVT=lojaRH;
  const num='IMP-'+new Date().getUTCFullYear()+'-'+crypto.randomUUID().slice(0,12).toUpperCase();
  await env.DB.prepare('INSERT OR IGNORE INTO protocolos(usuario,numero,criado) VALUES(?,?,?)').bind(id,num,new Date().toISOString()).run();
  const registro=await env.DB.prepare('SELECT numero FROM protocolos WHERE usuario=?').bind(id).first();
  d.protocolo=registro.numero;d.status=faltantes.length?'Com pendências':'Enviado';d.emailEnviado=false;await b.put(key,JSON.stringify(d));if(meta.status){meta.status=d.status;await b.put('rh/meta/'+id+'.json',JSON.stringify(meta))}
  await audit('Concluiu o envio · '+d.protocolo+(faltantes.length?' · Não enviados: '+faltantes.map(x=>x.title).join(', '):''));if(emailOK(d.email.trim().toLowerCase())&&env.RESEND_API_KEY&&env.MAIL_FROM){
   const notify=async()=>{try{if(await mail(env,d.email,'Admissão recebida | Império','Recebemos sua documentação. Seu protocolo é '+d.protocolo+'.',d.protocolo)){
     const obj=await b.get(key);if(obj){const record=await obj.json();if(record.protocolo===d.protocolo){record.emailEnviado=true;await b.put(key,JSON.stringify(record),{onlyIf:{etagMatches:obj.etag}})}}}}catch{}};
   if(ctx?.waitUntil)ctx.waitUntil(notify());else await notify();
  }
  return json({protocolo:d.protocolo,status:d.status,emailEnviado:d.emailEnviado,faltantesNoEnvio:faltantes,reaberto:false});
 }
 return json({},404);
}
const validKey=k=>/^(0[1-9]|1[0-9]|2[0-4])(-\d{2,6})?(-p\d{1,4})?$/.test(k);
async function principal(request,env,ctx){try{const u=new URL(request.url);if(u.pathname.startsWith('/api/'))return await api(request,env,u,ctx);const link=u.pathname.match(/^\/c\/([a-f0-9]{64})\/?$/);if(link)return await abrirConvite(env,link[1]);const path=u.pathname==='/administracao/'?'/administracao':u.pathname;const restricted=['/administracao','/rh.js','/admin.js'].includes(path);if(restricted&&modoAccess(env,request)&&!await identidadeRH(request,env))return new Response('Acesso restrito à equipe de RH autorizada.',{status:403,headers:{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'private, no-store'}});const asset=ASSETS[path];if(!asset)return new Response('Página não encontrada',{status:404});return new Response((asset[0].startsWith('image/')||asset[0]==='application/octet-stream')?Uint8Array.from(atob(asset[1]),c=>c.charCodeAt(0)):asset[1],{headers:{'Content-Type':asset[0],'X-Content-Type-Options':'nosniff','Cache-Control':restricted?'private, no-store':'no-cache'}})}catch(e){return json({error:'Não foi possível concluir a operação. Atualize a página e tente novamente.'},500)}}
// Limite simples por IP para as consultas públicas (CEP e domínio de e-mail).
const consultas=new Map();
function excedeuLimite(r){
 const ip=r.headers.get('CF-Connecting-IP')||'?',agora=Date.now(),reg=consultas.get(ip);
 if(consultas.size>5000)consultas.clear();
 if(!reg||agora-reg.inicio>60000){consultas.set(ip,{inicio:agora,n:1});return false}
 return ++reg.n>30;
}
// Cabeçalhos de segurança em todas as respostas do Worker.
const SEGURANCA={'X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY','Referrer-Policy':'same-origin','Strict-Transport-Security':'max-age=31536000; includeSubDomains','Permissions-Policy':'camera=(self), microphone=(), geolocation=(), payment=()','Cross-Origin-Opener-Policy':'same-origin'};
export default {async fetch(request,env,ctx){
 const r=await principal(request,env,ctx),h=new Headers(r.headers);
 for(const [k,v] of Object.entries(SEGURANCA))if(!h.has(k))h.set(k,v);
 if(!h.has('Content-Security-Policy'))h.set('Content-Security-Policy',"frame-ancestors 'none'; base-uri 'self'; object-src 'none'; form-action 'self'");
 return new Response(r.body,{status:r.status,statusText:r.statusText,headers:h});
}};