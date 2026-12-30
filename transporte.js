// Fontes das lojas e da matriz: localizador oficial da Império e GRCT, setembro/2026.
const VT = (() => {
 const stores=STORE_DATA;
 const limits=WINDOW_DATA;
 const home=d=>[d.rua,d.numero,d.bairro,d.cidade,d.uf,d.cep,'Brasil'].filter(Boolean).join(', ');
 const store=d=>stores.find(([uf,n])=>uf+' · '+n===d.lojaVT);
 const address=s=>s?s[2]+', '+s[0]+', Brasil':'';
 // Lojas em que o vale-transporte NÃO é exigido pela convenção do sindicato (formato 'UF · Nome da loja', igual a lojas.json).
 // Para essas lojas a etapa, o formulário e a pergunta da ficha somem do portal. Lista vazia = todas as lojas exigem.
 const semVT=new Set(['PE · Carpina','PE · Palmares','AL · Penedo','AL · União dos Palmares','PE · Ribeirão','PE · Surubim','PE · Gravatá','AL · Arapiraca']);
 const exige=v=>{const n=typeof v==='string'?v:v?.lojaVT,s=stores.find(([uf,nm])=>uf+' · '+nm===n);return !(semVT.has(n)||s?.[3])};
 // A lista de lojas pode ser editada pelo RH: troca o conteúdo da lista em uso. Cada loja: [UF, nome, endereço, semVT?].
 const setStores=list=>{if(Array.isArray(list)&&list.length)stores.splice(0,stores.length,...list.filter(x=>Array.isArray(x)&&x.length>=3))};
 const place=d=>{const s=store(d);return s?{uf:s[0],cidade:s[2].split(',').pop().trim()}:{uf:d.uf,cidade:d.cidade}};
 const policy={
  'AL MACEIO':['Para o Vamu VT, a empresa cadastra o trabalhador. Em caso de perda, avise ao RH: a empresa solicita o bloqueio e a segunda via. A integração depende da combinação de linhas e do intervalo entre os embarques.','https://vamumobilidade.com.br/cartao-vale-transporte/'],
  'PB CAMPINA GRANDE':['A empresa faz o cadastro do NuBus VT. Para segunda via, procure o atendimento do NuBus ou comunique ao RH, que também pode solicitar.','https://nubuscg.com.br/faq.html'],
  'PB JOAO PESSOA':['O SINTUR emite o NuBus VT após o cadastro empresarial. Em caso de perda, solicite o bloqueio e consulte o SINTUR para retirar a segunda via. A integração depende do uso do cartão e de linhas compatíveis.','https://www.nubusjp.com.br/duvidas.html'],
  'PE CARUARU':['O RH solicita o LEVA VT. Em caso de perda, roubo ou dano, avise ao RH: a empresa pede o bloqueio e a segunda via; o colaborador retira o cartão conforme a orientação da operadora.','https://cartaoleva.com.br/vale-transporte-2/'],
  'PE PETROLINA':['O SIM tem modalidade específica para vale-transporte. Consulte o atendimento do SIM com o RH para confirmar os documentos e o procedimento de reposição.','https://petrolina.pe.gov.br/'],
  'CE FORTALEZA':['O VTE urbano tem atendimento empresarial. A integração de até duas horas do Bilhete Único municipal depende do cartão habilitado e do serviço utilizado. Confirme a modalidade se usar trecho metropolitano.','https://www.vtefortaleza.com.br/ComoFunciona'],
  'CE MARACANAU':['Confira com o RH se o trajeto usa o VTE municipal ou o metropolitano. Para o Bilhete Único Metropolitano, a reposição é solicitada nos canais do benefício.','https://www.vtefortaleza.com.br/ComoFunciona'],
  'CE JUAZEIRO DO NORTE':['No Cariri, confirme com o RH a modalidade municipal ou intermunicipal. Para reposição do Bilhete Único do Cariri, procure o atendimento da operadora com documento oficial.','https://www.ce.gov.br/2019/05/16/precisa-do-bilhete-unico-saiba-como-fazer-o-cadastro-na-rmf-e-no-cariri/']
 };
 let matrix;
 async function loadMatrix(){
  if(!matrix)matrix=fetch('/transporte/matriz.txt.gz').then(async r=>{
   if(!r.ok)throw Error();
   const text=await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).text();
   return new Set(text.split('\n'));
  }).catch(e=>{matrix=null;throw e});
  return matrix;
 }
 function calculate(list,table){
  let group=[],first=0,last=-1;
  return list.map((trip,i)=>{
   const raw=String(trip.codigo||trip.linha||'').match(/^\s*(\d{1,4})(?=\s|$|-)/);
   const code=raw?String(Number(raw[1])):'';
   const time=/^\d{2}:\d{2}$/.test(trip.hora||'')?Number(trip.hora.slice(0,2))*60+Number(trip.hora.slice(3)):NaN;
   const supported=trip.tipo==='A'&&code&&Number.isFinite(time);
   if(!supported||time<last){group=[];last=-1;return {...trip,integrado:false,pendenteIntegracao:i>0}}
   last=time;
   const chain=[...group,code];
   const eligible=group.length>0&&chain.length<=4&&!group.includes(code)&&time-first<=(limits[group[0]]||120)&&table.has(chain.join('/'));
   const pending=i>0&&!group.length;
   if(eligible)group=chain;else{group=[code];first=time}
   return {...trip,integrado:eligible,pendenteIntegracao:pending};
  });
 }
 return {stores,home,store,address,exige,setStores,place,policy,loadMatrix,calculate};
})();
