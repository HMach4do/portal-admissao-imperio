(() => {
'use strict';
const groups=[
['Dados pessoais',[
'nome|Nome completo|text|1','sexo|Sexo|Feminino;Masculino;Outro|1','nascimento|Data de nascimento|date|1','naturalidade|Cidade de nascimento|text|1','cpf|CPF|cpf|1','estadoCivil|Estado civil|Solteiro(a);Casado(a);União estável;Divorciado(a);Viúvo(a);Separado(a)|1','escolaridade|Escolaridade|Fundamental incompleto;Fundamental completo;Médio incompleto;Médio completo;Técnico;Superior em andamento;Superior incompleto;Superior concluído;Pós-graduação|1','email|E-mail para confirmação|email|1','telefone|Telefone com DDD|tel|1','primeiroEmprego|É seu primeiro emprego?|bool|1']],
['Endereço',['rua|Rua ou avenida|text|1','numero|Número|text|1','complemento|Complemento','bairro|Bairro|text|1','cidade|Cidade|text|1','uf|Estado|uf|1','cep|CEP|cep|1']],
['Documentos',['rg|Número do RG|text|1','orgao|Órgão expedidor|text|1','rgUF|UF de expedição|uf|1','rgData|Data de expedição|date|1','tipoCtps|Carteira de trabalho|Digital;Física|1','ctps|Número da CTPS física|text|1|fisica','serie|Série da CTPS|text|1|fisica','ctpsUF|UF da CTPS|uf|1','ctpsData|Emissão da CTPS|date|1','titulo|Título de eleitor|text|1','zona|Zona eleitoral|text|1','secao|Seção eleitoral|text|1','reservista|Reservista ou alistamento|text|1|homem','categoriaReservista|Categoria militar|text|1|homem','pis|PIS/PASEP|text|1','cnh|Número da CNH, se houver','cnhCat|Categoria da CNH|text||cnh','cnhVal|Validade da CNH|date||cnh','sus|Número do cartão SUS|text|1']],
['Dados bancários e informações complementares',['pix|Chave Pix|text|1','banco|Banco|text|1','pcd|Pessoa com deficiência (PcD)?|bool|1','temParente|Tem parentes na empresa?|bool|1','grau|Grau de parentesco|text|1|parente','nomeParente|Nome do parente|text|1|parente','filialParente|Filial do parente|text|1|parente','camisa|Tamanho de camisa|text|1','calca|Tamanho de calça|text|1','sapato|Número do calçado|text|1']],
['Filiação e dependentes',['mae|Nome da mãe|text|1','maeNasc|Nascimento da mãe|date|1','maeCpf|CPF da mãe|cpf|1','pai|Nome do pai|text|1|pai','paiNasc|Nascimento do pai|date|1|pai','paiCpf|CPF do pai|cpf|1|pai','conjuge|Nome do cônjuge ou companheiro|text|1|conjuge','conjugeNasc|Nascimento do cônjuge ou companheiro|date|1|conjuge','conjugeCpf|CPF do cônjuge ou companheiro|cpf|1|conjuge']]];
const vtList=d=>['optante|Você deseja optar pelo vale-transporte?|bool|1','cartao|Número do cartão '+cardName(d)+'|text|1|possui','localVT|Cidade da assinatura|text|1'];
const fatherOn=d=>d.incluirPai??!!(d.pai||d.paiNasc||d.paiCpf);
// CTPS digital: o número é formado pelos 7 primeiros dígitos do CPF e a série pelos 4 últimos.
const ctpsDigital=d=>{const n=String(d.cpf||'').replace(/\D/g,'');return n.length===11?{numero:n.slice(0,7),serie:n.slice(7)}:{numero:'',serie:''}};
const cardState=d=>d.vemSituacao||(d.semCartao?'primeira':d.cartao?'possui':'');
const cards={possui:'Já tenho o cartão',primeira:'Preciso da primeira via',segunda:'Preciso da segunda via'};
const fareCatalog={
 'A':['Ônibus • Bilhete Único',450],'Metrô':['Metrô do Recife',425],'018/155':['Ônibus • Linhas 018 ou 155',300],
 '041':['Opcional • 041 Setúbal',580],'064/072/160/214/224/229/342':['Opcional • 064, 072, 160, 214, 224, 229 ou 342',870],
 '191':['191 Recife / Porto de Galinhas (sem ar)',1540],'195':['195 Recife / Porto de Galinhas (opcional)',2250],
 'Vale papel':['Vale papel',null],'Outra':['Outra tarifa',null]};
const localKey=v=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().replace(/\s+/g,' ').toUpperCase();
const rmr=new Set(['Recife','Abreu e Lima','Cabo de Santo Agostinho','Camaragibe','Igarassu','Jaboatão dos Guararapes','Olinda','Paulista','São Lourenço da Mata','São Lourenço'].map(localKey));
const semVT=d=>!VT.exige(d.lojaVT);
// Cartão do vale-transporte por cidade da loja. Fora da Grande Recife e das cidades abaixo não há cartão: o benefício é pago em crédito em conta.
const cardNames={'AL MACEIO':'Vamu VT','PB CAMPINA GRANDE':'NuBus VT','PB JOAO PESSOA':'NuBus VT','PE CARUARU':'LEVA VT','PE PETROLINA':'SIM VT','CE FORTALEZA':'VTE','CE MARACANAU':'VTE','CE JUAZEIRO DO NORTE':'Bilhete Único do Cariri'};
const usesVem=d=>{const p=VT.place(d);return localKey(p.uf)==='PE'&&rmr.has(localKey(p.cidade))};
const metro='https://www.ce.gov.br/metrofor/tarifas/',vte='https://www.vtefortaleza.com.br/',arpe='https://www.arpe.pe.gov.br/tarifas2/transporte';
const regional={
 'AL MACEIO':[['Vamu Vale-Transporte',400],['VLT de Maceió',250]],
 'AL ARAPIRACA':[['Ônibus municipal de Arapiraca',400]],
 'PB JOAO PESSOA':[['NuBus João Pessoa',545],['Trem urbano da CBTU',250]],
 'PB CAMPINA GRANDE':[['NuBus Campina Grande',490]],
 'CE FORTALEZA':[['VTE Urbano',540],['VTE Metropolitano por trecho',null],['Metrofor Linha Sul',360],['Metrofor Linha Oeste',100]],
 'CE MARACANAU':[['VTE Maracanaú',367],['VTE Metropolitano por trecho',null],['Metrofor Linha Sul',360]],
 'CE JUAZEIRO DO NORTE':[['Via Metro municipal',300],['Via Metro para Crato ou Barbalha',505],['Via Metro para Missão Velha por trecho',null],['VLT do Cariri',100]],
 'AL UNIAO DOS PALMARES':[['Intermunicipal União dos Palmares–Maceió · conferir enquadramento',2400]],
 'PE CARPINA':[['Expresso 1002 · Carpina–Recife via linha Recife–Feira Nova · conferir enquadramento',1607]],
 'PE SURUBIM':[['Expresso 1002 · Surubim–Recife via Santa Cruz do Capibaribe · conferir enquadramento',3958]],
 'PE TIMBAUBA':[['Expresso 1002 · Timbaúba–Itambé · conferir trecho',null]],
 'PE CARUARU':[['LEVA Vale-Transporte',500]],
 'PE GARANHUNS':[['Ônibus convencional',470],['Garoinha',530]],
 'PE PETROLINA':[['SIM Vale-Transporte',500]]
};
const localSources={
 'AL UNIAO DOS PALMARES':'https://diario.imprensaoficial.al.gov.br/apinova/api/editions/downloadPdf/51972',
 'PE CARPINA':'https://www.epti.pe.gov.br/assets/images/pages/2_Transportes/tarifas/1002/2026.pdf','PE SURUBIM':'https://www.epti.pe.gov.br/assets/images/pages/2_Transportes/tarifas/1002/2026.pdf','PE TIMBAUBA':'https://expresso1002.com.br/linhas-diretas-com-precos/',
 'PE GOIANA':'https://goiana.pe.gov.br/','PE GRAVATA':'https://gravata.pe.gov.br/','PE PALMARES':'https://transparencia.palmares.pe.leg.br/','PE RIBEIRAO':'https://transparencia.ribeirao.pe.gov.br/',
 'PE CARUARU':'https://diariooficial.caruaru.pe.gov.br/download/2714','PE GARANHUNS':'https://www.diariomunicipal.com.br/amupe/download/edicao/8EE8E4C1','PE PETROLINA':'https://otimizapro.com/tarifa/pe/petrolina/como-se-locomover',
 'AL MACEIO':'https://www.legisweb.com.br/legislacao/?id=446054','AL ARAPIRACA':'https://otimizapro.com/tarifa/al/arapiraca','PB JOAO PESSOA':'https://www.nubusjp.com.br/duvidas.html','PB CAMPINA GRANDE':'https://campinagrande.pb.gov.br/conselho-municipal-de-transportes-publicos-aprova-reajuste-mas-campina-continua-com-a-menor-tarifa-da-paraiba-e-uma-das-menores-do-pais/',
 'CE JUAZEIRO DO NORTE':'https://viametrocariri.com.br/index.php?page=tarifas','CE FORTALEZA':vte,'CE MARACANAU':vte
};
const cityKey=d=>{const p=VT.place(d);return localKey(p.uf)+' '+localKey(p.cidade)};
const cardName=d=>usesVem(d)?'VEM Trabalhador':cardNames[cityKey(d)]||'';
const hasCard=d=>!!cardName(d);
function localCatalog(d){
 if(usesVem(d))return fareCatalog;
 const options=regional[cityKey(d)]||[];
 const year=new Date().getFullYear();
 return Object.fromEntries([...options.map(([name,value])=>[name,[name,cityKey(d)==='PE GARANHUNS'&&year>=2027?(name==='Garoinha'?554:490):value]]),['Trecho a conferir',['Outro trecho · informar linha e operadora',null]]]);
}
function fareLinks(d){
 if(usesVem(d))return [['Tarifas do Grande Recife','https://www.granderecife.pe.gov.br/transporte/tarifas/']];
 const key=cityKey(d),links=[];
 if(localSources[key])links.push(['Consultar fonte do município ou da linha',localSources[key]]);
 if(localKey(VT.place(d).uf)==='CE')links.push(['Tarifas do Metrofor',metro]);
 if(localKey(VT.place(d).uf)==='PE')links.push(['Transporte intermunicipal de Pernambuco',arpe]);
 if(key==='AL MACEIO'||key==='PB JOAO PESSOA')links.push(['Tarifas da CBTU','https://www.gov.br/cbtu/pt-br/servicos/horarios-e-tarifas-1']);
 return links;
}
const cash=n=>n==null?'A confirmar pelo RH':(n/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
function price(d,k){const catalog=localCatalog(d);if(!Object.hasOwn(catalog,k))return null;const t=d.regrasVT?.tarifas?.[k];if(t==null||t==='')return catalog[k]?.[1]??null;
 const v=Number(String(t).replace(/R\$|\s/g,'').replace(',','.'));return Number.isFinite(v)&&v>=0?Math.round(v*100):null}
function routes(d){if(d.trechosVT)return d.trechosVT;const legacy=d.tipoVale||'';return Object.fromEntries(['ida','volta'].map(k=>[k,[{linha:d[k]||'',tipo:fareCatalog[legacy]?legacy:'',integrado:false}]]))}
function cost(d,list){let total=0;for(const [i,t] of list.entries()){if(i&&t.integrado)continue;if(i&&t.pendenteIntegracao)return null;const cents=price(d,t.tipo);if(cents==null)return null;total+=cents}return total}
function travelSummary(d){const r=routes(d),a=cost(d,r.ida),b=cost(d,r.volta);return {totalIdaCentavos:a,totalVoltaCentavos:b,totalDiarioCentavos:a==null||b==null?null:a+b}}
function persistTravel(d){if(semVT(d))d.optante=null;if(!d.optante){d.quantidade='';d.totalIdaCentavos=d.totalVoltaCentavos=d.totalDiarioCentavos=null;return}const r=routes(d);
 Object.assign(d,travelSummary(d));const legs=[...r.ida,...r.volta];d.quantidade=legs.some(t=>!t.linha?.trim()||t.pendenteIntegracao||!t.tipo||price(d,t.tipo)==null)?'A confirmar':String(legs.filter(t=>!t.integrado).length);
 d.tipoVale=[...new Set([...r.ida,...r.volta].map(t=>t.tipo).filter(Boolean))].join(' / ');
 for(const dir of ['ida','volta'])d[dir]=r[dir].map(t=>t.linha).filter(Boolean).join(' → ')}
const filhos=['nome|Nome completo|text|1','nascimento|Data de nascimento|date|1','cpf|CPF|cpf|1'];
const UF='AC AL AP AM BA CE DF ES GO MA MT MS MG PA PB PR PE PI RJ RN RS RO RR SC SP SE TO'.split(' ');
const active=(key,d)=>!key||({pai:fatherOn(d),fisica:d.tipoCtps==='Física',homem:d.sexo==='Masculino',cnh:!!d.cnh,parente:d.temParente,conjuge:['Casado(a)','União estável'].includes(d.estadoCivil),optante:d.optante,possui:hasCard(d)&&d.optante&&cardState(d)==='possui'})[key];
const fmt=v=>v===true?'Sim':v===false?'Não':/^\d{4}-\d{2}-\d{2}$/.test(v)?v.split('-').reverse().join('/'):String(v??'');
const E=(tag,txt,cls)=>{const n=document.createElement(tag);if(txt!=null)n.textContent=txt;if(cls)n.className=cls;return n};
function rows(n,d){
 const out=[];const add=(list,obj)=>list.forEach(desc=>{const[k,l,,,_if]=desc.split('|');if(active(_if,d))out.push([l,fmt(obj[k])||'—']);
  if(obj===d&&k==='tipoCtps'&&d.tipoCtps==='Digital'){const c=ctpsDigital(d);out.push(['Número da CTPS (7 primeiros dígitos do CPF)',c.numero||'—'],['Série da CTPS (4 últimos dígitos do CPF)',c.serie||'—'])}});
 if(n===1){
  groups.forEach(([t,list])=>{out.push([t,null]);add(list,d)});
  (d.filhos||[]).forEach((f,i)=>{out.push(['Filho(a) '+(i+1),null]);add(filhos,f)});
  if(!semVT(d))out.push(['Vale-transporte',null],['Opção',d.optante==null?'A definir na etapa de vale-transporte':fmt(d.optante)]);
  if(!semVT(d)&&d.optante&&hasCard(d))out.push(['Cartão '+cardName(d),cardState(d)==='possui'?d.cartao||'—':cards[cardState(d)]||'—']);
 }else{
  out.push(['Identificação',null]);add(['nome|Nome completo','cpf|CPF','rg|RG','mae|Nome da mãe','nascimento|Data de nascimento',...groups[1][1]],d);
  out.push(['Vale-transporte',null]);add(vtList(d),d);if(d.optante&&d.lojaVT)out.push(['Loja de trabalho',d.lojaVT],['Destino',VT.address(VT.store(d))]);
  if(d.optante){const route=routes(d),total=travelSummary(d);if(hasCard(d))out.push(['Situação do cartão '+cardName(d),cards[cardState(d)]||'—']);else out.push(['Forma de recebimento','Crédito em conta']);
   for(const dir of ['ida','volta']){out.push([dir==='ida'?'Percurso de ida':'Percurso de volta',null]);route[dir].forEach((t,i)=>out.push(['Trecho '+(i+1),[t.linha,localCatalog(d)[t.tipo]?.[0],t.integrado&&i?'Integração sem nova cobrança':cash(price(d,t.tipo))].filter(Boolean).join(' · ')]));
    out.push(['Subtotal',cash(dir==='ida'?total.totalIdaCentavos:total.totalVoltaCentavos)])}out.push(['Total diário',cash(total.totalDiarioCentavos)]);}
  out.push(['Declaração',null],['',d.optante?(d.regrasVT?.textoOptante||'Declaro que opto pelo vale-transporte para os deslocamentos entre minha residência e meu local de trabalho e vice-versa, conforme os dados informados. Declaro que resido no endereço indicado e autorizo o desconto de até 6% do meu salário nominal para a cobertura das despesas com as passagens utilizadas.'):(d.regrasVT?.textoNaoOptante||'Declaro, para os devidos fins, que não faço opção pelo sistema de vale-transporte.')]);
 }
 return out;
}
const stamp=(n,d)=>JSON.stringify(rows(Number(n),d));
const current=(n,d)=>!!d['assinatura'+n]&&d['versaoAssinada'+n]===stamp(n,d);
function style(){
 if(document.getElementById('imp-form-style'))return;
 const s=E('style');s.id='imp-form-style';s.textContent=`
.imp-form{display:grid;gap:16px;color:#17273d}.imp-form details,.imp-panel{background:white;border:1px solid #d4dfea;border-radius:12px;padding:18px}.imp-form summary{cursor:pointer;font-weight:700;color:#152e63}.imp-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,230px),1fr));gap:16px;margin:14px 0}.imp-field{display:grid;gap:6px;align-content:start;font-size:14px;font-weight:600}.imp-form input:not([type=checkbox]),.imp-form select{padding:11px 12px;width:100%;min-width:0;box-sizing:border-box;border:1px solid #a1b0c7;border-radius:8px;font:inherit;background:#fff;color:#132444}.imp-form input[type=checkbox]{width:19px;height:19px}.imp-form button{border:1px solid #bac9dd;border-radius:8px;background:white;color:#163998;padding:10px 15px;cursor:pointer;font:inherit;font-weight:650}.imp-form button.imp-primary{color:white;background:linear-gradient(110deg,#1746ce,#102e88);border:0}.imp-form canvas{background:white;border:1px dashed #7485a1;touch-action:none;display:block;width:100%;height:130px;border-radius:8px;margin:10px 0}.imp-form [hidden]{display:none!important}.imp-form dl{display:grid;grid-template-columns:minmax(100px,40%) 1fr;gap:8px 12px;font-size:14px}.imp-form dd{margin:0;overflow-wrap:anywhere}.imp-form dt{color:#495970}.imp-form h4{margin:16px 0 8px}.imp-form details>summary{list-style:revert}.imp-form .imp-message{color:#952623}`;document.head.append(s);
}
// Provedores de e-mail mais usados e os finais que cada um usa de verdade (os sugeridos ao corrigir).
const provedores={gmail:'com',hotmail:'com com.br',outlook:'com com.br',yahoo:'com com.br',live:'com',msn:'com',ymail:'com',icloud:'com',uol:'com.br',bol:'com.br',terra:'com.br',ig:'com.br',globo:'com',globomail:'com'};
// Finais também aceitos, sem sugerir: endereços antigos ou de outros países.
const exterior=['pt','fr','de','it','es','co.uk'],finaisExtras={hotmail:exterior,outlook:exterior,yahoo:exterior,live:['com.br',...exterior]};
const finais=p=>[...provedores[p].split(' '),...(finaisExtras[p]||[])];
// Conferidos contra erro de digitação. Os nomes curtos ficam de fora porque nomes parecidos costumam ser domínios de verdade.
const conferidos=['gmail','hotmail','outlook','yahoo','icloud','terra','globo','globomail'];
// Domínios reais que lembram um provedor e não são erro de digitação.
const parecidosReais=['mail.com','email.com'];
// Finais .br aceitos para domínios de empresas e instituições.
const finaisBr=['com.br','net.br','org.br','edu.br','gov.br','jus.br','mil.br','art.br','ind.br','adv.br','eng.br','med.br','coop.br','emp.br','tur.br','inf.br','srv.br','app.br','dev.br','tec.br','log.br','pro.br'];
// Quantas letras é preciso trocar, tirar, pôr ou inverter para ir de a até b.
function distancia(a,b){const d=Array.from({length:a.length+1},(_,i)=>[i,...Array(b.length).fill(0)]);for(let j=1;j<=b.length;j++)d[0][j]=j;
 for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++){const c=a[i-1]===b[j-1]?0:1;d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+c);if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])d[i][j]=Math.min(d[i][j],d[i-2][j-2]+1)}
 return d[a.length][b.length]}
function nearProvider(a,b){
 if(a===b)return false;
 if(a.length!==b.length){const [long,short]=a.length>b.length?[a,b]:[b,a];return long.length===short.length+1&&[...long].some((_,i)=>long.slice(0,i)+long.slice(i+1)===short)}
 const diff=[...a].map((c,i)=>c===b[i]?-1:i).filter(i=>i>=0);
 return diff.length===1||(diff.length===2&&diff[1]===diff[0]+1&&a[diff[0]]===b[diff[1]]&&a[diff[1]]===b[diff[0]]);
}
function fieldError(type,v){
 const text=String(v??'').trim(),n=text.replace(/\D/g,'');if(!text)return '';
 if(type==='cpf'){
  if(!/^(?:\d{11}|\d{3}\.\d{3}\.\d{3}-\d{2})$/.test(text)||/^(\d)\1{10}$/.test(n))return 'CPF inválido. Confira os 11 dígitos.';
  for(const size of [9,10]){let sum=0;for(let i=0;i<size;i++)sum+=Number(n[i])*(size+1-i);if((sum*10%11)%10!==Number(n[size]))return 'CPF inválido. Confira os dígitos verificadores.';}
 }
 if(type==='tel'){
  const br=text.startsWith('+55')?n.slice(2):n,ddd=Number(br.slice(0,2));
  if(!/^(?:\+55\s*)?[\d() .-]+$/.test(text)||![11,12,13,14,15,16,17,18,19,21,22,24,27,28,31,32,33,34,35,37,38,41,42,43,44,45,46,47,48,49,51,53,54,55,61,62,63,64,65,66,67,68,69,71,73,74,75,77,79,81,82,83,84,85,86,87,88,89,91,92,93,94,95,96,97,98,99].includes(ddd)||!/^\d{2}(?:9\d{8}|[2-5]\d{7})$/.test(br))return 'Informe o DDD e o telefone completo: (81) 91234-5678 ou (81) 3123-4567.';
 }
 if(type==='email'&&(!/^[^\s@.]+(?:\.[^\s@.]+)*@(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/i.test(text)||text.length>254))return 'Confira o e-mail. Exemplo: nome@empresa.com.br.';
 if(type==='email'){
  const domain=text.split('@')[1].toLowerCase(),parts=domain.split('.'),[brand,...tail]=parts,suffix=tail.join('.');
  const pos=parts.indexOf('com');
  if(pos===0||(pos>=0&&!['','br'].includes(parts.slice(pos+1).join('.'))))return 'Confira o final do e-mail. Depois de .com, só pode vir .br.';
  if(parecidosReais.includes(domain))return '';
  if(Object.hasOwn(provedores,brand)&&!finais(brand).includes(suffix))return 'Confira o final do e-mail. Use '+provedores[brand].split(' ').map(f=>'@'+brand+'.'+f).join(' ou ')+'.';
  // Nome do provedor com até 2 letras trocadas, faltando ou sobrando (1 nos nomes de 4 letras), em qualquer final.
  const similar=!Object.hasOwn(provedores,brand)&&conferidos.find(p=>distancia(brand,p)<=(p.length>=6||p==='gmail'?2:1));
  if(similar)return 'Confira o provedor. Você quis dizer @'+similar+'.'+(finais(similar).includes(suffix)?suffix:provedores[similar].split(' ')[0])+'?';
  // Só finais conhecidos: qualquer outro (.co, .cm, .con, .comm, .com.bt...) é tratado como erro de digitação.
  const fimDominio=parts.slice(-2).join('.'),finalOk=Object.hasOwn(provedores,brand)||['com','net','org'].includes(parts.at(-1))||finaisBr.includes(fimDominio)||(parts.length===2&&parts[1]==='br');
  if(!finalOk)return 'Confira a grafia do final do e-mail, como .com ou .com.br.';
 }
 return '';
}
function maskValue(type,raw){
 const international=type==='tel'&&/^\s*\+55/.test(raw);
 if(type==='tel'&&['+','+5'].includes(raw))return raw;
 const digits=(international?raw.replace(/^\s*\+55/,''):raw).replace(/\D/g,'');
 if(type==='cpf')return digits.replace(/^(\d{3})(\d)/,'$1.$2').replace(/^(\d{3}\.\d{3})(\d)/,'$1.$2').replace(/^(\d{3}\.\d{3}\.\d{3})(\d)/,'$1-$2');
 const ddd=digits.slice(0,2),number=digits.slice(2),split=number.startsWith('9')?5:4;
 return (international?'+55 ':'')+(ddd?'('+ddd+(ddd.length===2?')':''):'')+(number?' '+number.slice(0,split)+(number.length>split?'-'+number.slice(split):''):'');
}
function bindMask(input,type){
 const format=()=>{const value=input.value,end=input.selectionStart??value.length,count=value.slice(0,end).replace(/\D/g,'').length,masked=maskValue(type,value);
 if(value===masked)return;input.value=masked;let position=0,n=0;while(position<masked.length&&n<count){if(/\d/.test(masked[position]))n++;position++}if(end===value.length)position=masked.length;input.setSelectionRange(position,position);};
 input.addEventListener('beforeinput',e=>{
  if(input.selectionStart!==input.selectionEnd)return;
  let pos=input.selectionStart;
  if(e.inputType==='deleteContentBackward'){while(pos>0&&/[^\d]/.test(input.value[pos-1]))pos--;if(pos!==input.selectionStart)input.setSelectionRange(Math.max(0,pos-1),input.selectionEnd)}
  if(e.inputType==='deleteContentForward'){while(pos<input.value.length&&/[^\d]/.test(input.value[pos]))pos++;if(pos!==input.selectionStart)input.setSelectionRange(input.selectionStart,Math.min(input.value.length,pos+1))}
 });
 format();input.addEventListener('input',format);
}
function renderForm(step,data,save,advance){
 step=Number(step);style();const form=E('form',null,'imp-form'),refresh=[],controls={},edited={};let checkEmailDomain=async()=>true;let preview,cepRequest=0,confirmedCep='',pendingCep;
 const announced=new WeakMap();
 function feedback(input,hint,message,notify=false){
  const token=input.value+'|'+message;const changed=announced.get(input)!==token;if(!message)announced.delete(input);
  input.setAttribute('aria-invalid',String(!!message));hint.textContent=message;
  if(message&&notify&&changed){
   announced.set(input,token);
   if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
    if(typeof input.animate==='function')input.animate([{transform:'translateX(0)'},{transform:'translateX(-3px)'},{transform:'translateX(3px)'},{transform:'translateX(0)'}],{duration:180});
    if(matchMedia('(pointer: coarse)').matches&&typeof navigator.vibrate==='function')navigator.vibrate(45);
   }
  }
 }
 function change(){
  for(const n of [1,2])if(data['assinatura'+n]&&!current(n,data)){delete data['assinatura'+n];delete data['versaoAssinada'+n];delete data['dataAssinatura'+n]}
  preview?.remove();preview=null;review.hidden=false;review.textContent=current(step,data)&&(step!==2||current(1,data))?'Continuar':'Revisar e assinar';refresh.forEach(run=>run());save();
 }
 function field(desc,obj,grid){
  const[k,label,type='text',required,cond]=desc.split('|'),wrap=E('label',null,'imp-field');wrap.append(E('span',label+(required?' *':'')));let input;
  const options=type==='bool'?['Sim','Não']:type==='uf'?UF:type.includes(';')?type.split(';'):null;
  if(options){input=E('select');input.add(new Option('Selecione',''));options.forEach(x=>input.add(new Option(x,x)));input.value=fmt(obj[k]);}
  else{input=E('input');input.type=type==='check'?'checkbox':['cpf','cep'].includes(type)?'text':type;
   if(type==='check')input.checked=!!obj[k];else input.value=obj[k]||'';
   if(type==='cpf'){input.pattern='[0-9]{11}|[0-9]{3}\\.[0-9]{3}\\.[0-9]{3}-[0-9]{2}';input.inputMode='numeric';input.title='Informe os onze dígitos do CPF.'}
   if(type==='cep'){input.pattern='[0-9]{5}-?[0-9]{3}';input.inputMode='numeric'}if(type==='date'&&k!=='cnhVal')input.max=new Date().toLocaleDateString('sv-SE');if(type==='number')input.min='1';
  }
  if(type==='cpf'||type==='tel')bindMask(input,type);
  let retryTimer;
  if(obj===data)controls[k]=input;
  const hint=E('small');hint.setAttribute('aria-live','polite');hint.id='campo-'+crypto.randomUUID();input.setAttribute('aria-describedby',hint.id);
  const validate=(notify=false)=>{
   if(['cpf','tel','email'].includes(type))input.setCustomValidity(fieldError(type,input.value));
   if(notify||input.getAttribute('aria-invalid')==='true')feedback(input,hint,input.validationMessage,notify);
  };
  validate();input.onblur=()=>{clearTimeout(retryTimer);validate(true)};
  if(type==='email'){
   let lastGood='',ongoing;
   checkEmailDomain=async()=>{
    const domain=input.value.trim().toLowerCase().split('@')[1];
    if(!domain||fieldError('email',input.value))return false;
    if(domain===lastGood)return true;
    if(ongoing?.domain===domain)return ongoing.promise;
    const promise=(async()=>{let why='';
     try{const r=await fetch('/api/email-domain?dominio='+encodeURIComponent(domain));if(!r.ok)why=(await r.json()).error||'Tente consultar o domínio novamente.'}
     catch{why='Consulta do provedor indisponível. Tente novamente.'}
     if(domain!==input.value.trim().toLowerCase().split('@')[1])return false;
     if(!why)lastGood=domain;
     input.setCustomValidity(why);feedback(input,hint,why,true);
     return !why;
    })();ongoing={domain,promise};try{return await promise}finally{if(ongoing?.promise===promise)ongoing=null}
   };
   input.onblur=()=>{clearTimeout(retryTimer);validate(true);if(input.value&&input.validity.valid)checkEmailDomain()};
   input.addEventListener('focus',()=>{if(!fieldError('email',input.value))input.setCustomValidity('')});
  }
  if(['zona','secao','pix','banco'].includes(k))input.pattern='.*\\S.*';
  if(['zona','secao'].includes(k))input.inputMode='numeric';
  if(['pis','titulo'].includes(k)){input.pattern='.*[0-9].*';input.inputMode='numeric';input.title='Informe o número do documento.'}
  input.required=!!required;wrap.append(input,hint);grid.append(wrap);
  const show=()=>{wrap.hidden=!active(cond,data);input.disabled=wrap.hidden};refresh.push(show);show();
  input.oninput=()=>{obj[k]=type==='bool'?(input.value===''?null:input.value==='Sim'):type==='check'?input.checked:input.value;
  if(obj===data)edited[k]=(edited[k]||0)+1;
  const fixing=input.getAttribute('aria-invalid')==='true';clearTimeout(retryTimer);validate();
  if(fixing&&input.validationMessage)retryTimer=setTimeout(()=>{if(input.isConnected)validate(true)},550);
  if(k==='cep'){confirmedCep='';input.setCustomValidity('');feedback(input,hint,'');cepRequest++;if(/^\d{5}-?\d{3}$/.test(input.value))pendingCep=lookupCep(true);}
  if(k==='optante')persistTravel(data);if(k==='escolaridade')data.superiorConcluido=['Superior concluído','Pós-graduação'].includes(obj[k]);change()};
 }
 async function lookupCep(fill){
  const input=controls.cep,hint=document.getElementById(input.getAttribute('aria-describedby')),cep=input.value.replace(/-/g,''),seq=++cepRequest,snapshot={...edited};
  if(!/^\d{8}$/.test(cep))return false;
  hint.textContent='Consultando CEP…';
  try{const r=await fetch('/api/cep/'+cep);const value=await r.json();if(seq!==cepRequest)return false;
   if(!r.ok){const why=value.error||'Consulta indisponível. Tente novamente.';feedback(input,hint,why,true);if(r.status===404)input.setCustomValidity(why);return false}
   input.setCustomValidity('');confirmedCep=cep;
   if(fill){for(const [key,val] of Object.entries(value)){if(!['rua','bairro','cidade','uf'].includes(key)||edited[key]!==snapshot[key])continue;controls[key].value=val||'';data[key]=val||''}change()}
   feedback(input,hint,'');return true;
  }catch{if(seq===cepRequest)feedback(input,hint,'A consulta de CEP está indisponível. Tente novamente.',true);return false}
 }
 function button(label,act){const b=E('button',label);b.type='button';b.classList.toggle('remove-action',label.startsWith('Remover'));b.onclick=act;return b}
 function childList(box){
  box.replaceChildren();const arr=data.filhos||[];
  arr.forEach((f,i)=>{const grid=E('div',null,'imp-grid');box.append(E('h4','Dependente '+(i+1)),grid);filhos.forEach(x=>field(x,f,grid));box.append(button('Remover este dependente',()=>{arr.splice(i,1);childList(box);change()}))});
  box.append(button(arr.length?'Adicionar outro dependente':'Adicionar dependente',()=>{(data.filhos||=[]).push({nome:'',nascimento:'',cpf:''});childList(box);change()}));
 }
 if(step===1){groups.forEach(([title,list],i)=>{const details=E('details'),grid=E('div',null,'imp-grid');details.open=i===0;details.append(E('summary',title),grid);(title==='Endereço'?[list[list.length-1],...list.slice(0,-1)]:list).forEach(x=>field(x,data,grid));if(i===4){const box=E('div'),pai=button('Adicionar pai',()=>{data.incluirPai=!fatherOn(data);change();if(data.incluirPai)controls.pai.focus()});
  const updatePai=()=>{pai.textContent=fatherOn(data)?'Remover pai da ficha':'Adicionar pai';pai.classList.toggle('remove-action',fatherOn(data));pai.setAttribute('aria-expanded',String(fatherOn(data)))};
  refresh.push(updatePai);updatePai();
  pai.classList.add('family-add-father');
  grid.insertBefore(pai,controls.pai.closest('label'));
  box.className='dependents-list';details.append(E('h4','Dependentes'),box);childList(box)}
  const summary=details.querySelector('summary'),state=E('small',null,'section-state');
  summary.append(state);
  const inputs=()=>[...details.querySelectorAll('input,select')].filter(control=>!control.disabled);
  function completed(){const fields=inputs();return fields.some(control=>control.required)&&fields.every(control=>control.validity.valid)}
  function sync(){const done=completed();details.classList.toggle('section-complete',done);state.textContent=done&&!details.open?'✓ Concluída · Editar':''}
  const finish=button('Concluir seção',()=>{
   const missing=inputs().find(control=>!control.validity.valid);
   if(missing){missing.reportValidity();missing.focus();return}
   details.open=false;sync();
   const next=details.nextElementSibling;
   if(next?.tagName==='DETAILS'){next.open=true;next.querySelector('summary').focus()}else summary.focus();
  });
  if(i===4){
   const actions=E('div',null,'family-section-actions');
   finish.classList.add('imp-primary');
   actions.append(finish);details.append(actions);
  }else details.append(finish);
  details.addEventListener('toggle',()=>{if(details.open)for(const other of form.querySelectorAll('details.section-complete[open]')){if(other!==details)other.open=false}sync()});
  details.addEventListener('input',sync);refresh.push(sync);sync();form.append(details)})}
 else{
  const panel=E('div',null,'imp-panel'),top=E('div',null,'imp-grid'),cardBox=E('div'),trips=E('div'),local=E('div',null,'imp-grid');
  field(vtList(data)[0],data,top);panel.append(top,cardBox,trips,local);form.append(panel);
  const label=E('label',null,'imp-field'),card=E('select'),notice=E('p');
  label.append(E('span','Situação do cartão '+cardName(data)+' *'),card);card.add(new Option('Selecione',''));
  Object.entries(cards).forEach(([key,text])=>card.add(new Option(text,key)));card.value=cardState(data);
  const numberGrid=E('div',null,'imp-grid');cardBox.append(label,notice,numberGrid);field(vtList(data)[1],data,numberGrid);field(vtList(data)[2],data,local);const credit=E('p','Nesta loja o vale-transporte é pago por crédito em conta. Não há cartão para solicitar nem para anexar.');panel.insertBefore(credit,trips);
  card.oninput=()=>{data.vemSituacao=card.value;data.semCartao=['primeira','segunda'].includes(card.value);change()};
  if(data.lojaRH)data.lojaVT=data.lojaRH;
  const catalog=localCatalog(data),confirmed=Object.keys(catalog).length>1;
  data.trechosVT=routes(data);
  for(const dir of ['ida','volta'])for(const trip of data.trechosVT[dir]){
   if(!Object.hasOwn(catalog,trip.tipo))trip.tipo=confirmed?'':'Trecho a conferir';
  }
  const planner=E('section',null,'imp-panel'),storeInfo=E('p',null,'imp-store');
  const destination=E('p'),mapLinks=E('div',null,'ficha-download'),status=E('p');
  status.setAttribute('role','status');
  if(data.lojaRH)data.lojaVT=data.lojaRH;
  storeInfo.textContent=data.lojaVT?'Sua loja de trabalho: '+data.lojaVT+' (definida pelo RH).':'O RH ainda não definiu sua loja de trabalho. Avise o RH para liberar o trajeto.';
  planner.append(storeInfo,destination,mapLinks);
  panel.insertBefore(planner,cardBox);
  const source=VT.policy[cityKey(data)];
  const rules=E('details');rules.append(E('summary','Cartão, primeira e segunda via'));
  rules.hidden=!hasCard(data);rules.append(E('p',usesVem(data)?'VEM Trabalhador: a Império solicita o primeiro cartão. Se já teve cartão, solicite a segunda via pelo Meu VEM. A integração considera as linhas, o sentido e o tempo entre os embarques.':source?.[0]||'O RH confirmará com a operadora do trecho como emitir ou substituir o cartão antes de orientar sua solicitação.'));
  if(source||usesVem(data)){const link=E('a','Consultar regras da operadora');link.href=usesVem(data)?'https://www.granderecife.pe.gov.br/servicos/integracao-temporal/':source[1];link.target='_blank';link.rel='noopener noreferrer';rules.append(link)}
  planner.append(rules);
  function showDestination(){
   const dest=VT.address(VT.store(data));destination.textContent=dest;mapLinks.replaceChildren();
   if(!dest)return;
   for(const [title,origin,target] of [['Consultar ida no Google Maps',VT.home(data),dest],['Consultar volta no Google Maps',dest,VT.home(data)]]){
    const a=E('a',title);a.target='_blank';a.rel='noopener noreferrer';
    a.href='https://www.google.com/maps/dir/?'+new URLSearchParams({api:'1',travelmode:'transit',origin,destination:target});mapLinks.append(a);

   }
  }
  showDestination();

  planner.append(status);
  persistTravel(data);
  function tripEditor(){
   trips.replaceChildren();trips.append(E('h3','Percurso diário · '+[VT.place(data).cidade,VT.place(data).uf].filter(Boolean).join(' / ')),E('p','Informe os embarques na ordem do trajeto. Marque integração somente quando a conexão não gerar uma nova cobrança.'));
   if(!confirmed)trips.append(E('p','Informe o percurso. O RH vai confirmar o serviço e a tarifa para este endereço.'));
   for(const dir of ['ida','volta']){
    const list=data.trechosVT[dir],part=E('section');part.append(E('h4',dir==='ida'?'Ida ao trabalho':'Volta para casa'));
    list.forEach((t,i)=>{
     const grid=E('div',null,'imp-grid'),line=E('input'),type=E('select'),lineLabel=E('label',null,'imp-field'),typeLabel=E('label',null,'imp-field');
     lineLabel.append(E('span','Linha ou estação do trecho '+(i+1)+' *'),line);typeLabel.append(E('span','Tipo e tarifa *'),type);grid.append(lineLabel);if(confirmed)grid.append(typeLabel);else lineLabel.firstChild.textContent='Linha, operadora e trajeto para conferência pelo RH *';
     line.required=true;line.value=t.linha;type.required=true;type.add(new Option('Selecione',''));
     Object.entries(catalog).forEach(([k,[name]])=>type.add(new Option(name+' · '+cash(price(data,k)),k)));type.value=t.tipo;
     const clock=E('input');clock.type='time';clock.value=t.hora||'';
     const edit=()=>{for(const entry of list){if(entry.calculado){entry.integrado=false;entry.pendenteIntegracao=true;delete entry.calculado}}t.codigo='';t.hora=clock.value;t.linha=line.value;t.tipo=type.value;persistTravel(data);change()};line.oninput=edit;type.oninput=edit;clock.oninput=edit;
     if(i){const lbl=E('label',null,'imp-field'),charge=E('select');lbl.append(E('span','Cobrança da conexão'),charge);for(const [value,text] of [['','A confirmar'],['paga','Nova passagem'],['integrada','Integração sem nova cobrança']])charge.add(new Option(text,value));charge.value=t.pendenteIntegracao?'':t.integrado?'integrada':'paga';charge.onchange=()=>{t.integrado=charge.value==='integrada';t.pendenteIntegracao=!charge.value;delete t.calculado;persistTravel(data);change()};grid.append(lbl);}
     if(list.length>1)grid.append(button('Remover trecho',()=>{list.splice(i,1);list.forEach((entry,index)=>{entry.integrado=false;entry.pendenteIntegracao=index>0;delete entry.calculado});tripEditor();persistTravel(data);change()}));
     part.append(grid);
    });
    part.append(button('Adicionar trecho de '+dir,()=>{list.push({linha:'',tipo:confirmed?'':'Trecho a conferir',integrado:false,pendenteIntegracao:true});tripEditor();persistTravel(data);change()}));trips.append(part);
   }
   if(usesVem(data))trips.append(button('Calcular integração pelo VEM',async()=>{
    try{
     const table=await VT.loadMatrix();
     for(const dir of ['ida','volta'])data.trechosVT[dir]=VT.calculate(data.trechosVT[dir],table).map(t=>({...t,calculado:true}));
     persistTravel(data);tripEditor();change();status.textContent='Cálculo por sentido concluído. Para ônibus convencionais, informe o código no início do nome da linha e o horário de cada embarque.';
    }catch{status.textContent='Matriz indisponível. Confira as integrações com a operadora.'}
   }));
   const total=E('p');total.dataset.totalVt='';total.setAttribute('aria-live','polite');trips.append(total);
   const links=E('p');for(const [name,url] of fareLinks(data)){const link=E('a',name);link.href=url;link.target='_blank';link.rel='noopener noreferrer';if(links.childNodes.length)links.append(document.createTextNode(' · '));links.append(link)}trips.append(links);
  }
  tripEditor();const update=()=>{planner.hidden=!data.optante;trips.hidden=!data.optante;cardBox.hidden=!data.optante||!hasCard(data);credit.hidden=!data.optante||hasCard(data);card.required=!cardBox.hidden;card.disabled=cardBox.hidden;for(const el of trips.querySelectorAll('input,select,button'))el.disabled=!data.optante;
   notice.textContent=card.value==='primeira'?'O RH solicitará sua primeira via. Você pode continuar sem anexar o cartão.':card.value==='segunda'?(usesVem(data)?'Solicite a segunda via pelos canais oficiais do VEM e acompanhe o atendimento. Anexe a tela do VEM Trabalhador no aplicativo Meu VEM.':'Solicite a segunda via ao RH ou à operadora ('+cardName(data)+') e anexe o comprovante do cartão.'):'';
   const total=travelSummary(data);trips.querySelector('[data-total-vt]').textContent='Embarques: '+[...data.trechosVT.ida,...data.trechosVT.volta].filter(t=>t.linha?.trim()).length+' · Passagens pagas: '+([...data.trechosVT.ida,...data.trechosVT.volta].some(t=>!t.linha?.trim()||t.pendenteIntegracao||price(data,t.tipo)==null)?'a confirmar':data.quantidade)+' · Ida: '+cash(total.totalIdaCentavos)+' · Volta: '+cash(total.totalVoltaCentavos)+' · Total diário: '+cash(total.totalDiarioCentavos);
  };refresh.push(update);update();
 }
 form.addEventListener('invalid',e=>{const details=e.target.closest('details');if(details)details.open=true;const hint=document.getElementById(e.target.getAttribute('aria-describedby'));if(hint)feedback(e.target,hint,e.target.validationMessage,true)},true);
 const review=E('button','Revisar e assinar','imp-primary');review.type='submit';form.append(review);
 function signedPanel(numbers,scroll){
  review.hidden=true;preview?.remove();preview=E('section',null,'imp-panel');preview.append(E('h3','Documentos assinados'));
  for(const n of numbers){
   const group=E('div',null,'ficha-download');preview.append(group);
   // A opção de vale-transporte só é escolhida na etapa seguinte e entra na ficha. Até lá, o PDF da ficha não é gerado.
   if(n===1&&!semVT(data)&&data.optante==null){group.append(E('p','O PDF da ficha fica disponível depois da etapa de vale-transporte, já com a sua opção preenchida.'));continue}
   const prepare=async()=>{
    group.replaceChildren(E('span','Preparando PDF…'));group.setAttribute('role','status');
    try{
     const pdf=await gerarPDF(n,data),name=n===1?'Ficha-admissional-assinada.pdf':'Vale-transporte-assinado.pdf';
     const file=new File([pdf],name,{type:'application/pdf'});
     const path='/api/ficha-assinada/'+n;
     const response=await fetch(path,{method:'PUT',body:pdf});
     if(!response.ok)throw Error();
     const {version}=await response.json(),link=E('a',n===1?'Baixar ficha admissional (PDF)':'Baixar vale-transporte (PDF)');
     link.href=path+'?v='+encodeURIComponent(version);link.download=name;group.replaceChildren(link);
     if(navigator.canShare?.({files:[file]}))group.append(button('Compartilhar ou salvar PDF',async()=>{
      try{await navigator.share({files:[file],title:name})}catch(e){if(e.name!=='AbortError')group.append(E('small','Use o link de download acima.'))}
     }));
    }catch{group.replaceChildren(E('p','Não foi possível preparar o PDF.'),button('Tentar novamente',prepare))}
   };prepare();
  }
  const back=button('Voltar',()=>{preview?.remove();preview=null;review.hidden=false;review.textContent='Continuar';const first=form.querySelector('details, input, select');first?.scrollIntoView({block:'start'})});
  const continuar=button('Continuar',async()=>{continuar.disabled=true;continuar.textContent='Abrindo próxima etapa…';try{await advance()}catch{continuar.disabled=false;continuar.textContent='Continuar';preview?.append(E('p','Não foi possível continuar. Tente novamente.'))}});
  continuar.className='imp-primary';preview.append(back,continuar);form.append(preview);if(scroll)preview.scrollIntoView({block:'start'});
 }
 const summary=(n,parent)=>{let dl;rows(n,data).forEach(([k,v])=>{if(v===null){dl=E('dl');parent.append(E('h4',k),dl)}else if(k){dl.append(E('dt',k),E('dd',v))}else parent.append(E('p',v))})};
 form.onsubmit=async e=>{e.preventDefault();if(current(step,data)&&(step!==2||current(1,data))){await advance();return}if(step===1){if(!(await checkEmailDomain())){controls.email.closest('details').open=true;controls.email.focus();return}if(pendingCep){await pendingCep;pendingCep=null}if(confirmedCep!==data.cep?.replace(/-/g,'')&&!(await lookupCep(false))){controls.cep.closest('details').open=true;controls.cep.focus();return}}preview?.remove();preview=E('section',null,'imp-panel');review.hidden=true;preview.append(button('Voltar',()=>{preview.remove();preview=null;review.hidden=false;review.focus()}),E('h3','Confira antes de assinar'));summary(step,preview);
 const pads=[];for(const n of step===2&&!current(1,data)?[2,1]:[step]){
  if(n!==step){const box=E('details');box.append(E('summary','Ficha com a opção de vale-transporte'));summary(1,box);preview.append(box)}
  const canvas=E('canvas');canvas.width=900;canvas.height=200;const ctx=canvas.getContext('2d');ctx.strokeStyle='#14336c';ctx.lineWidth=3;ctx.lineCap='round';ctx.lineJoin='round';
  const p={n,canvas,ok:current(n,data),fresh:false};pads.push(p);
  if(p.ok){const im=new Image;im.onload=()=>{if(!p.fresh)ctx.drawImage(im,0,0,900,200)};im.src=data['assinatura'+n]}
  let drawing=false,previousPoint,strokeLength=0;const point=event=>{const r=canvas.getBoundingClientRect();return [(event.clientX-r.left)*900/r.width,(event.clientY-r.top)*200/r.height]};
  canvas.onpointerdown=ev=>{drawing=true;canvas.setPointerCapture(ev.pointerId);if(!p.fresh){ctx.clearRect(0,0,900,200);p.ok=false}p.fresh=true;previousPoint=point(ev);ctx.beginPath();ctx.moveTo(...previousPoint)};
  canvas.onpointermove=ev=>{if(drawing){const nextPoint=point(ev);strokeLength+=Math.hypot(nextPoint[0]-previousPoint[0],nextPoint[1]-previousPoint[1]);previousPoint=nextPoint;ctx.lineTo(...nextPoint);ctx.stroke();p.ok=strokeLength>=6}};canvas.onpointerup=canvas.onpointercancel=()=>drawing=false;
  const title=n===1?'Assinatura da ficha admissional':'Assinatura da declaração de VT';canvas.setAttribute('aria-label',title);preview.append(E('h4',title),E('p','Assine com o dedo ou com o mouse.'),canvas,button('Limpar assinatura',()=>{p.ok=false;p.fresh=true;strokeLength=0;ctx.clearRect(0,0,900,200)}));
 }
 const msg=E('p','','imp-message');msg.setAttribute('role','alert');const next=button('Confirmar e continuar',async()=>{if(pads.some(p=>!p.ok)){msg.textContent='Inclua todas as assinaturas indicadas.';return}next.disabled=true;try{pads.forEach(p=>{if(p.fresh){data['assinatura'+p.n]=p.canvas.toDataURL();data['dataAssinatura'+p.n]=new Date().toISOString()}data['versaoAssinada'+p.n]=stamp(p.n,data)});next.textContent='Salvando assinatura…';await save();signedPanel(pads.map(p=>p.n),true)}catch{msg.textContent='O salvamento falhou. Tente novamente.'}finally{next.disabled=false}});next.className='imp-primary';preview.append(msg,next);form.append(preview);preview.scrollIntoView({behavior:'smooth',block:'start'});
 };
 if(current(step,data)&&(step!==2||current(1,data)))signedPanel([step],false);
 return form;
}
async function gerarPDF(step,data){
 step=Number(step);if(!current(step,data))throw Error('Assine a versão atual antes de gerar o PDF.');
 async function jpeg(src,w,h,bg){const im=new Image;im.src=src;await im.decode();const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;const ctx=canvas.getContext('2d');ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);const s=Math.min(w/im.naturalWidth,h/im.naturalHeight);ctx.drawImage(im,(w-im.naturalWidth*s)/2,(h-im.naturalHeight*s)/2,s*im.naturalWidth,s*im.naturalHeight);return atob(canvas.toDataURL('image/jpeg',0.88).split(',')[1])}
 const objects=['<< /Type /Catalog /Pages 2 0 R >>',''];const object=s=>(objects.push(s),objects.length);
 const stream=(s,more='')=>'<< '+more+' /Length '+s.length+' >>\nstream\n'+s+'\nendstream';
 const img=async(src,w,h,bg)=>object(stream(await jpeg(src,w,h,bg),'/Type /XObject /Subtype /Image /Width '+w+' /Height '+h+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode'));
 const font=object('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>'),bold=object('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
 const admission=step===1, opting=!admission&&data.optante;
 const model=admission?'admissao':opting?'optante':'nao-optante';
 const response=await fetch('/modelos/'+model+'.jpg');
 if(!response.ok)throw Error('Modelo indisponível.');
 const bytes=new Uint8Array(await response.arrayBuffer());
 let background='';
 for(let i=0;i<bytes.length;i+=8192)background+=String.fromCharCode(...bytes.subarray(i,i+8192));
 const pageHeight=admission?1802:1790,top=admission?559:565;
 const sheet=object(stream(background,'/Type /XObject /Subtype /Image /Width 1262 /Height '+pageHeight+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode'));
 const sig=await img(data['assinatura'+step],630,140,'#fff');
 const pages=[];
 const unit=595/1262,vertical=842/pageHeight;
 const X=x=>(x-10)*unit,Y=y=>842-(y-top)*vertical;
 let content='q 595 0 0 842 0 0 cm /Sheet Do Q\n';
 const measure=document.createElement('canvas').getContext('2d');
 const clean=v=>fmt(v).replace(/[–—→]/g,'-').replace(/[^\x20-\xff]/g,' ');
 function width(str,size){measure.font=size+'px Arial';return measure.measureText(str).width}
 function print(x,y,str,size){
  const escaped=clean(str).replace(/([\\()])/g,'\\$1');
  content+='0 0 0 rg BT /F '+(size*unit)+' Tf '+X(x)+' '+Y(y)+' Td ('+escaped+') Tj ET\n';
 }
 function erase(x,y,w,h){content+='1 1 1 rg '+X(x)+' '+Y(y+h)+' '+w*unit+' '+h*vertical+' re f\n'}
 function wrap(str,w,size){
  const result=[];let line='';
  for(const word of clean(str).split(/\s+/)){
   if(line&&width(line+' '+word,size)>w){result.push(line);line=''}
   for(const ch of (line?' ':'')+word){if(line&&width(line+ch,size)>w){result.push(line);line=''}line+=ch}
  }
  if(line)result.push(line);return result;
 }
 const extra=[];
 function field(x,y,w,value,label){
  if(value==null||value==='')return;
  let str=clean(value),sz=17;while(sz>13&&width(str,sz)>w-4)sz--;
  if(width(str,sz)>w-4){extra.push(label+' - '+str);str='Ver complemento';sz=Math.min(sz,(w-4)*sz/width(str,sz))}
  erase(x,y-19,w,22);print(x+2,y,str,sz);
  content+='0.35 G 0.3 w '+X(x)+' '+Y(y+3)+' m '+X(x+w)+' '+Y(y+3)+' l S\n';
 }
 const join=(...parts)=>parts.filter(Boolean).join(', ');
 const d=data;
 function sign(x,bottom,w,h){content+='q '+w*unit+' 0 0 '+h*vertical+' '+X(x)+' '+Y(bottom)+' cm /Sig Do Q\n'}
 function mapped(list){for(const [key,x,y,w] of list)field(x,y,w,d[key],groups.flatMap(g=>g[1]).find(v=>v.startsWith(key+'|'))?.split('|')[1]||key)}
 if(admission){
 mapped([['nome',150,1094,1044],['rua',193,1134,810],['numero',1031,1134,162],['bairro',165,1175,310],['cidade',563,1175,275],['uf',927,1175,60],['cep',1040,1175,154],
 ['nascimento',297,1216,190],['naturalidade',771,1216,426],['email',159,1257,514],['escolaridade',841,1257,355],['estadoCivil',221,1298,355],['telefone',752,1298,435],['cpf',124,1339,304],['rg',121,1379,311],['rgData',1006,1379,190],
 ['titulo',275,1460,243],['zona',708,1460,128],['secao',1034,1460,162],['pis',895,1501,302],['cnh',220,1541,330],['sus',238,1581,380],['pix',392,1622,398],['banco',877,1622,320],
 ['mae',136,1744,504],['maeNasc',763,1744,190],['maeCpf',1001,1744,190],['camisa',436,2150,180],['calca',726,2150,172],['sapato',1023,2150,171]]);
 field(635,1379,160,join(d.orgao,d.rgUF),'Órgão expedidor');
 const ctps=d.tipoCtps==='Digital'?ctpsDigital(d):{numero:d.ctps,serie:d.serie};
 field(139,1420,276,ctps.numero,'CTPS');field(561,1420,128,ctps.serie,'Série da CTPS');
 mapped([['ctpsUF',769,1420,68],['ctpsData',1006,1420,190]]);
 if(d.sexo==='Masculino')mapped([['reservista',207,1501,362],['categoriaReservista',696,1501,92]]);
 if(d.cnh)mapped([['cnhCat',676,1541,101],['cnhVal',1006,1541,190]]);
 function mark(value,yes,no,y){if(typeof value==='boolean')print(value?yes:no,y,'X',16)}
 mark(d.pcd,468,544,1662);mark(d.temParente,309,386,1703);mark(semVT(d)?null:d.optante,391,471,2110);
 if(d.temParente){mapped([['grau',682,1703,136]]);field(952,1703,233,join(d.nomeParente,d.filialParente),'Parente na empresa')}
 if(fatherOn(d))mapped([['pai',125,1785,520],['paiNasc',765,1785,188],['paiCpf',1000,1785,190]]);
 if(active('conjuge',d))mapped([['conjuge',180,1866,442],['conjugeNasc',747,1866,188],['conjugeCpf',988,1866,190]]);
 (d.filhos||[]).forEach((f,i)=>{if(i>=4){extra.push('Filho(a) '+(i+1)+' - '+join(f.nome,fmt(f.nascimento),f.cpf));return}const y=1906+41*i;
 field(180,y,450,f.nome,'Filho(a) '+(i+1));field(759,y,190,f.nascimento,'Nascimento');field(1001,y,190,f.cpf,'CPF')});
 if(!semVT(d)&&d.optante)field(815,2110,380,hasCard(d)?(cardState(d)==='possui'?join(cardName(d),d.cartao):join(cardName(d),cards[cardState(d)])):'Crédito em conta',hasCard(d)?cardName(d):'Forma de recebimento');
 sign(492,2229,193,43);
 for(const [key,label] of [['sexo','Sexo'],['primeiroEmprego','Primeiro emprego'],['complemento','Complemento'],['tipoCtps','Carteira de trabalho']])if(d[key]!=null&&d[key]!=='')extra.push(label+' - '+fmt(d[key]));
 }else{
 // The two VT originals use the same identification block at different heights.
 const shift=opting?0:4;
 const line=(x,y,w,v,l)=>field(x,y+shift,w,v,l);
 line(197,1080,766,d.nome,'Nome');line(231,1122,915,join(d.rua,d.numero),'Endereço');
 line(207,1160,422,d.bairro,'Bairro');line(705,1160,438,d.cidade,'Cidade');line(277,1200,338,d.complemento,'Complemento');
 line(692,1200,82,d.uf,'Estado');line(831,1200,312,d.cep,'CEP');line(165,1239,465,d.rg,'RG');line(701,1239,438,d.cpf,'CPF');
 line(328,1278,196,d.nascimento,'Nascimento');line(668,1278,472,d.mae,'Nome da mãe');
 if(opting){
  if(d.lojaVT)extra.push('Loja de trabalho: '+d.lojaVT+' - '+VT.address(VT.store(d)));
  const route=routes(d),counts=new Map();
  for(const dir of ['ida','volta'])route[dir].forEach((t,i)=>{if(!i||!t.integrado)counts.set(t.tipo,(counts.get(t.tipo)||0)+1)});
  const keys=[...counts.keys()],cols=[...new Set([...keys,...(usesVem(d)?['A','Metrô','Vale papel']:[])])].slice(0,3);
  while(cols.length<3)cols.push('');
  for(const [i,k] of cols.entries()){
   const left=[336,643,951][i],right=[640,947,1152][i];
   for(const [y,v] of [[871,(counts.has(k)?'X   ':'')+k],[930,counts.has(k)?cash(price(d,k)):''],[968,counts.get(k)||'']]){
    erase(left,y-20,right-left,25);const value=String(v),sz=Math.min(19,(right-left-8)*19/Math.max(1,width(value,19)));
    print((left+right-width(value,sz))/2,y,value,sz)
   }
  }
  if(keys.length>3)for(const k of keys.slice(3))extra.push(k+' - '+counts.get(k)+' por dia, '+cash(price(d,k)));
  let lineY=1610;
  for(const dir of ['ida','volta']){
   const desc=(dir==='ida'?'Ida':'Volta')+' - '+route[dir].map((t,i)=>join(t.linha,t.tipo,i&&t.integrado?'integração':price(d,t.tipo)==null?'':cash(price(d,t.tipo)))).join(' / ');
   field(130,lineY,1000,desc,dir);lineY+=39
  }
  field(130,lineY,700,'Total diário: '+cash(travelSummary(d).totalDiarioCentavos),'Total diário');lineY+=39;
  field(130,lineY,1000,hasCard(d)?'Cartão: '+join(cardName(d),cardState(d)==='possui'?join(cards.possui,d.cartao):cards[cardState(d)]):'Forma de recebimento: crédito em conta (sem cartão)','Cartão');
 }
 const bodyTop=opting?1902:1463, dateY=opting?2122:1560;
 erase(125,bodyTop,1033,dateY-bodyTop+7);
 const declaration=rows(step,d).at(-1)[1],lines=wrap(declaration,1014,20);
 if(lines.length*24>dateY-bodyTop-32){print(129,bodyTop+22,'Declaração completa na folha complementar.',20);extra.push(declaration)}
 else lines.forEach((v,i)=>print(129,bodyTop+22+i*24,v,20));
 const date=new Intl.DateTimeFormat('pt-BR',{dateStyle:'long',timeZone:'America/Recife'}).format(new Date(d.dataAssinatura2));
 const place=join(d.localVT,date);print((1284-width(place,19))/2,dateY,place,19);
 sign(557,opting?2154:1616,159,35);
 }
 const footnotes=wrap(extra.join('   |   '),1070,15);
 if(footnotes.length&&footnotes.length<=2){
  footnotes.forEach((v,i)=>print(85,admission?2310+20*i:2260+20*i,v,15));
  extra.length=0;
 }
 pages.push(content);
 if(extra.length){
  let y=0;
  for(const item of extra)for(const str of wrap(item,1040,20)){
   if(!y||y>top+1640){if(y)pages.push(content);content='';print(120,top+135,'IMPÉRIO MÓVEIS E ELETRO',25);print(120,top+185,'Informações complementares - '+(admission?'Ficha admissional':'Vale-transporte'),24);y=top+250}
   print(120,y,str,20);y+=33
  }
  pages.push(content);
 }
 const ids=pages.map(c=>{const id=object(stream(c));return object('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F '+font+' 0 R >> /XObject << /Sheet '+sheet+' 0 R /Sig '+sig+' 0 R >> >> /Contents '+id+' 0 R >>')});
 objects[1]='<< /Type /Pages /Count '+ids.length+' /Kids ['+ids.map(x=>x+' 0 R').join(' ')+'] >>';
 let pdf='%PDF-1.4\n';const off=[0];objects.forEach((o,i)=>{off.push(pdf.length);pdf+=(i+1)+' 0 obj\n'+o+'\nendobj\n'});const xref=pdf.length;pdf+='xref\n0 '+off.length+'\n0000000000 65535 f \n'+off.slice(1).map(x=>String(x).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<< /Size '+off.length+' /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF';
 return new Blob([Uint8Array.from(pdf,c=>c.charCodeAt(0))],{type:'application/pdf'});
}
Object.assign(window,{semVT,usesVem,hasCard,cardName,renderForm,gerarPDF,fichaAssinadaAtual:current,fieldError});
})();
