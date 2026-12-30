(() => {
 const base='/leitura/',digits=v=>String(v||'').replace(/\D/g,''), normalize=v=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase().replace(/[^A-Z0-9]+/g,' ').trim();
 const result=(status,motivo)=>({status,motivo}), review=(m='O RH conferirá a identificação, as páginas e o conteúdo do arquivo.')=>result('Em conferência pelo RH',m), accept=m=>result('Documento aceito',m), correct=m=>result('Correção necessária',m);
 function cpfValid(n){
   if(!/^\d{11}$/.test(n)||/^(\d)\1{10}$/.test(n)) return false;
   for(const len of [9,10]){let sum=0;for(let i=0;i<len;i++)sum+=(len+1-i)*Number(n[i]);if((sum*10%11)%10!==Number(n[len]))return false;}
   return true;
 }
 const cpfValue = '(\\d{3} ?\\d{3} ?\\d{3} ?\\d{2})(?![0-9])';
 function uniqueValues(text, pattern) {
   const values=[...new Set(Array.from(text.matchAll(pattern),m=>digits(m[1])))];
   return values.length===1?values[0]:'';
 }
 function registeredCPF(text, child) {
   const person=normalize(child.nome);
   if(person.split(' ').length<2 || !text.includes('CERTIDAO DE NASCIMENTO'))return '';
   // Stop before parent or declarant blocks; their own identity numbers may appear there.
   const header=text.split(/\b(?:FILIACAO|GENITOR(?:A|ES)?|NOME D[OA] (?:MAE|PAI)|MAE|PAI|DECLARANTE|AVOS|AVERBAC(?:AO|OES)|TESTEMUNHA)\b/,1)[0];
   const holder='(?:NOME(?: COMPLETO)?(?: D[AO] (?:REGISTRAD[OA]|CRIANC[AO]|PESSOA REGISTRADA))?|REGISTRAD[OA])';
   const idLabel='(?:NUMERO (?:D[EO] )?)?CPF(?: D[AO] (?:REGISTRAD[OA]|CRIANCA|PESSOA REGISTRADA|TITULAR))?(?: N(?:O|UMERO)?)?';
   const patterns=[
      new RegExp('\\b'+holder+' '+person+' '+idLabel+' '+cpfValue+'\\b','g'),
      new RegExp('\\b'+holder+' '+idLabel+' '+person+' '+cpfValue+'\\b','g'),
      new RegExp('\\b'+idLabel+' '+cpfValue+' '+holder+' '+person+'(?: |$)','g')
   ];
   const values=new Set(patterns.map(re=>uniqueValues(header,re)).filter(Boolean));
   // A conflicting, separately labelled CPF on the same header makes the layout ambiguous.
   const labeled=Array.from(header.matchAll(new RegExp('\\b'+idLabel+' '+cpfValue,'g')),m=>digits(m[1]));
   if(new Set(labeled).size>1||values.size!==1)return '';
   const [id]=values;
   return cpfValid(id)?id:'';
 }
 function pisValid(number) {
   if(!/^\d{11}$/.test(number)||/^(\d)\1{10}$/.test(number))return false;
   const weights=[3,2,9,8,7,6,5,4,3,2];
   const check=(11-weights.reduce((sum,w,i)=>sum+w*Number(number[i]),0)%11)%11;
   return Number(number[10])===(check===10?0:check);
 }
 const kinds=[
   ['ASO',/ATESTADO DE SAUDE OCUPACIONAL/,[3]],
   ['identidade',/CARTEIRA DE IDENTIDADE|REGISTRO GERAL|CEDULA DE IDENTIDADE/,[6,7,18]],
   ['CNH',/CARTEIRA NACIONAL DE HABILITACAO|PERMISSAO PARA DIRIGIR/,[8,18,7]],
   ['comprovante de CPF',/COMPROVANTE DE (?:SITUACAO CADASTRAL|INSCRICAO) NO CPF/,[5,7,20]],
   ['título de eleitor',/TITULO ELEITORAL|TITULO DE ELEITOR|E TITULO/,[9]],
   ['cadastro previdenciário',/CADASTRO NACIONAL DE INFORMACOES SOCIAIS|MEU INSS/,[10]],
   ['carteira de trabalho',/CARTEIRA DE TRABALHO/,[11,10]],
   ['certificado militar',/CERTIFICADO DE (?:RESERVISTA|ALISTAMENTO MILITAR|DISPENSA DE INCORPORACAO|ISENCAO)|CARTA PATENTE|RESERVISTA/,[12]],
   ['cartão do SUS',/CARTAO NACIONAL DE SAUDE|MEU SUS DIGITAL|\bCNS\b|SISTEMA UNICO DE SAUDE/,[13]],
   ['cartão VEM',/VEM TRABALHADOR|MEU VEM/,[14]],
   ['conta de consumo',/FATURA DE (?:ENERGIA|AGUA|INTERNET|TELEFONIA)|CONTA DE (?:ENERGIA|AGUA|GAS)|ENERGIA ELETRICA|AGUA E ESGOTO/,[15]],
   ['comprovante escolar',/HISTORICO ESCOLAR|DECLARACAO (?:DE MATRICULA|ESCOLAR)|CERTIFICADO DE CONCLUSAO/,[16,22,23,24]],
   ['certidão civil',/CERTIDAO DE (?:NASCIMENTO|CASAMENTO)/,[17,19,20]],
   ['registro de vacinação',/CADERNETA DE VACINACAO|CARTEIRA DE VACINACAO|CERTIFICADO DE VACINACAO/,[21]],
   ['diploma',/\bDIPLOMA\b/,[16,23,24]]
 ];
 function printedDate(t,label){
  const m=t.match(new RegExp('(?:'+label+') (\\d{2}) (\\d{2}) (\\d{4})\\b'));
  if(!m)return '';
  const iso=m[3]+'-'+m[2]+'-'+m[1],ms=Date.parse(iso+'T00:00:00Z');
  return Number.isFinite(ms)&&new Date(ms).toISOString().startsWith(iso)?iso:'';
 }
 function analyze({text,exact,confidence},n,d,opts){
   // Ilegível: pouco texto ou leitura de imagem com baixa confiança. O arquivo não é aceito.
   if(!text||normalize(text).replace(/ /g,'').length<40||(!exact&&confidence<70))
    return correct('O documento está ilegível. Envie uma foto nítida, com boa luz, sem cortes, reflexos ou dedos sobre o texto, ou o PDF original.');
   const t=normalize(text), named=value=>normalize(value).split(' ').length>=2&&(' '+t+' ').includes(' '+normalize(value)+' ');
   const number=value=>digits(value).length>=6&&new RegExp('(?:^|[^0-9])'+digits(value).split('').join('[. /-]*')+'(?:$|[^0-9])').test(text);
   const date=value=>/^\d{4}-\d{2}-\d{2}$/.test(value||'')&&t.includes(normalize(value.split('-').reverse().join('/')));
   const cpfs=[...new Set((text.match(/\b\d{3}[.\s]?\d{3}[.\s]?\d{3}[-\s]?\d{2}\b/g)||[]).map(digits).filter(cpfValid))];
   const mine=cpfValid(digits(d.cpf))&&cpfs.length===1&&cpfs[0]===digits(d.cpf), name=named(d.nome), child=opts.filho;
   const rg=/CARTEIRA DE IDENTIDADE|REGISTRO GERAL/.test(t),cnh=/CARTEIRA NACIONAL DE HABILITACAO|PERMISSAO PARA DIRIGIR/.test(t),ctps=/CARTEIRA DE TRABALHO/.test(t),mil=/CERTIFICADO (DE RESERVISTA|DE ALISTAMENTO MILITAR)/.test(t),aso=/ATESTADO DE SAUDE OCUPACIONAL/.test(t),cns=/CARTAO NACIONAL DE SAUDE|MEU SUS DIGITAL|\bCNS\b/.test(t);
   const detected=kinds.filter(([,pattern])=>pattern.test(t));
   // Documento de outro tipo: não é aceito.
   if(detected.length&&!detected.some(k=>k[2].includes(n)))
    return correct('O arquivo parece ser '+detected[0][0]+'. Confira o bloco escolhido e anexe o documento solicitado.');
   // Documentos com título padronizado: se o título esperado não aparece, o arquivo não é aceito.
   // Comprovante de residência, escolaridade e cartão de transporte local variam muito e seguem para o RH.
   const comTitulo=[3,5,6,7,8,9,10,11,12,13,17,18,19,20,21,...(opts.vem?[14]:[])];
   if(comTitulo.includes(n)&&!kinds.some(([,pattern,nums])=>nums.includes(n)&&pattern.test(t)))
    return correct('O arquivo não corresponde ao documento solicitado. Anexe o documento pedido neste bloco, inteiro e legível.');
   const today=new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Recife'}).format(new Date());
   const expiry=printedDate(t,'DATA DE VALIDADE|VALIDADE|VALIDO ATE|VALIDA ATE');
   if([6,8,18].includes(n)&&(rg||cnh)&&expiry&&expiry<today&&(exact||confidence>=95))
    return correct('A validade impressa terminou em '+expiry.split('-').reverse().join('/')+'. Confira a data e envie o documento vigente.');
   if(n===6&&rg&&name&&date(d.nascimento)&&(number(d.rg)||mine)){
    const modern=/CARTEIRA DE IDENTIDADE NACIONAL|IDENTITY CARD|CARTEIRA DE IDENTIDADE.*REGISTRO GERAL CPF/.test(t);
    if(expiry>=today||/VALIDADE INDETERMINADA/.test(t)||(!modern&&/REGISTRO GERAL/.test(t)&&today<'2032-03-01'&&!expiry))
     return accept('Tipo, nome, nascimento e identificação conferidos. '+(expiry?'Validade impressa: '+expiry.split('-').reverse().join('/')+'.':modern?'Validade indeterminada indicada.':'Modelo de identidade reconhecido.'));
   }
   if(n===15){
    const issued=printedDate(t,'DATA DE EMISSAO|DATA DA EMISSAO|EMITIDO EM|EMISSAO');
    const days=issued?(Date.parse(today)-Date.parse(issued))/86400000:null;
    const limit=Number(d.prazoResidencia||0);
    if(days!==null&&limit>0&&days>limit&&(exact||confidence>=95))return correct('O comprovante ultrapassa o prazo de '+limit+' dias definido pelo RH. Envie um mais recente.');
    const relatives=[d.mae,d.pai,d.conjuge,...(d.filhos||[]).map(f=>f.nome)];
    const holder=[d.nome,...relatives].find(v=>v&&new RegExp('(?:^| )(?:TITULAR|CLIENTE|CONSUMIDOR|NOME DO CLIENTE|NOME DO TITULAR) '+normalize(v)+'(?: |$)').test(t));
    const street=normalize(d.rua),house=normalize(d.numero);
    const address=street&&house&&t.includes(street+' '+house+' ')&&number(d.cep);
    const utility=kinds.find(([kind])=>kind==='conta de consumo')[1].test(t);
    const allowed=normalize(d.tiposResidencia);
    const typeOK=!allowed||['ENERGIA','AGUA','INTERNET','TELEFONIA','GAS'].some(kind=>allowed.includes(kind)&&t.includes(kind));
    if(utility&&typeOK&&holder&&address&&days!==null&&days>=0&&(limit<=0||days<=limit))
     return accept('Conta de consumo com endereço, CEP e emissão conferidos. Titular: '+(holder===d.nome?'a própria pessoa.':'familiar informado na ficha.'));
    return review('Não foi possível confirmar '+[!utility||!typeOK?'o tipo de comprovante':'',!holder?'o titular ou familiar cadastrado':'',!address?'rua, número e CEP':'',days===null||days<0?'a data de emissão':''].filter(Boolean).join(', ')+'.');
   }
   if(n===5&&/SITUACAO CADASTRAL/.test(t)&&/RECEITA FEDERAL/.test(t)){
      if(exact&&cpfValid(digits(d.cpf))&&cpfs.length===1&&!mine)return correct('O CPF do comprovante é diferente do informado na ficha.');
      const sit=t.match(/SITUACAO CADASTRAL (PENDENTE DE REGULARIZACAO|SUSPENSA|CANCELADA|TITULAR FALECIDO|NULA|REGULAR)\b/);
      if(exact&&sit&&sit[1]!=='REGULAR')return correct('A situação impressa é '+sit[1]+'. Envie um comprovante com situação REGULAR.');
      const birth=t.match(/(?:DATA (?:DE |DO )?NASCIMENTO|NASCIMENTO) (\d{2}) (\d{2}) (\d{4})\b/);
      const holder=t.match(/\bNOME(?: (?:DO TITULAR|DA PESSOA FISICA|COMPLETO))? ([A-Z ]+?) (?:DATA (?:DE )?NASCIMENTO|NASCIMENTO|SITUACAO CADASTRAL)\b/);
      const dob=birth&&[birth[3],birth[2],birth[1]].join('-');
      if(exact&&holder&&holder[1]!==normalize(d.nome))return correct('O nome completo do comprovante difere do informado na ficha.');
      if(exact&&dob&&dob!==d.nascimento)return correct('A data de nascimento do comprovante difere da informada na ficha.');
      if(sit?.[1]==='REGULAR'&&mine&&holder?.[1]===normalize(d.nome)&&dob===d.nascimento&&dob)return accept('CPF, nome completo, nascimento e situação REGULAR conferem com o comprovante.');
      return review('O RH precisa conferir o CPF, o nome completo e o nascimento no comprovante.');
   }
   if(exact&&cpfs.length===1&&cpfValid(digits(d.cpf))&&!mine&&/\bCPF\s*[:.-]?\s*\d{3}/i.test(text)&&({3:aso,6:rg,8:cnh,11:ctps,12:mil,13:cns})[n])return correct('O CPF de identificação impresso difere do CPF informado na ficha.');
   if(n===7&&mine&&name&&/CPF|PESSOAS FISICAS/.test(t))return accept('O nome e o CPF impressos conferem com a ficha.');
   if(n===6&&rg&&name&&number(d.rg)&&date(d.nascimento))return review('Os dados de identidade conferem. O RH verificará os dois lados e a foto.');
   if(n===8&&cnh&&name&&number(d.cnh)&&date(d.cnhVal)&&t.match(/(?:CAT HAB|CATEGORIA) ([A-E]{1,2})\b/)?.[1]===normalize(d.cnhCat))return accept('Nome, registro, categoria e validade da CNH conferem.');
   if(n===9&&/TITULO ELEITORAL|TITULO DE ELEITOR|E TITULO/.test(t)&&name&&number(d.titulo)){
     const z=t.match(/\bZONA(?: ELEITORAL)? (\d{1,4})\b/),s=t.match(/\bSECAO (\d{1,5})\b/);
     if(z&&s&&d.zona&&d.secao&&+z[1]===+d.zona&&+s[1]===+d.secao)return accept('Nome, título, zona e seção conferem.');
   }
   if(n===10&&/\bMEU ?INSS\b|INSTITUTO NACIONAL DO SEGURO SOCIAL|\bCNIS\b/.test(t)){
     const nit=uniqueValues(t,/\b(?:NIT|NUMERO DE IDENTIFICACAO DO TRABALHADOR)(?: PIS PASEP)? (\d{3} ?\d{5} ?\d{2} ?\d|\d{11})(?!\d)/g);
     const expected=digits(d.pis);
     if(nit&&nit===expected&&name)return accept('O nome e o NIT exibidos no Meu INSS conferem com a ficha.');
     if(nit&&expected.length===11&&nit!==expected&&(exact||(confidence>=95&&pisValid(nit))))return correct('O NIT exibido no Meu INSS difere do PIS/PASEP informado na ficha. Confira a numeração ou substitua o comprovante.');
     return review('O RH verificará a identificação e o NIT no comprovante do Meu INSS.');
   }
   if(n===10&&/PIS|PASEP|CARTAO CIDADAO/.test(t)&&number(d.pis)&&name)return accept('A identificação e a inscrição PIS/PASEP conferem.');
   if(n===11&&ctps&&mine&&name)return d.primeiroEmprego&&/DIGITAL/.test(t)?accept('A identificação da carteira digital confere para primeiro emprego.'):review('Identificação conferida. O RH verificará a integridade dos vínculos e páginas.');
   if(n===12&&mil&&name&&number(d.reservista))return accept('Nome e identificação do certificado militar conferem.');
   if(n===13&&cns&&name&&digits(d.sus).length===15&&number(d.sus))return accept('Nome e CNS conferem.');
   if(n===14&&opts.vem===false)return review('O RH conferirá a operadora e a identificação no comprovante de transporte local.');
   if(n===14){
     const meuVem=/\bMEU ?VEM\b/.test(t);
     const worker=/\bVEM TRABALHADOR\b/.test(t)||(meuVem&&/\bTRABALHADOR\b/.test(t));
     const other=/\bVEM (COMUM|ESTUDANTE|IDOSO|LIVRE ACESSO|INFANTIL)\b/.test(t)||(meuVem&&/\b(COMUM|ESTUDANTE|IDOSO|LIVRE ACESSO|INFANTIL)\b/.test(t));
     if(other&&!worker&&(exact||confidence>=94))return correct('O cartão anexado é de outra modalidade. Envie o VEM Trabalhador.');
     if(worker&&other)return review('A tela mostra mais de uma modalidade. O RH verificará a qual cartão pertence a numeração.');
     const raw=String(text).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase();
     const card=uniqueValues(raw,/\b(?:NUMERO (?:DO |DE )?CARTAO|N[º°O.]?\s*(?:DO )?CARTAO|CARTAO(?:\s+(?:N[º°O.]?|NUMERO))?)\s*[:#-]?\s*(\d(?:[. -]?\d){5,19})(?!\d)/g);
     const expected=digits(d.cartao);
     if(worker&&card&&expected&&card!==expected){
       if(exact||confidence>=98)return correct('O número do VEM Trabalhador exibido difere do informado na ficha. Confira o cadastro e o cartão.');
       return review('O RH verificará a numeração exibida no cartão.');
     }
     if(worker&&expected.length>=6&&(card===expected||(!card&&number(expected))))return accept('A modalidade VEM Trabalhador e o número do cartão conferem com a ficha.');
   }

   if(n===16&&name&&/HISTORICO ESCOLAR|CERTIFICADO DE CONCLUSAO/.test(t))return review('Identificação conferida. O RH verificará o nível de escolaridade.');
   if(n===17&&exact&&name){
     if(normalize(d.estadoCivil).startsWith('SOLTEIR')&&/CERTIDAO DE CASAMENTO/.test(t)&&!/CERTIDAO DE NASCIMENTO/.test(t))return correct('Para o estado civil informado, envie a certidão de nascimento.');
     if(normalize(d.estadoCivil).startsWith('CASAD')&&/CERTIDAO DE NASCIMENTO/.test(t)&&!/CERTIDAO DE CASAMENTO/.test(t))return correct('Para o estado civil informado, envie a certidão de casamento.');
   }
   if(n===18&&(rg||cnh)&&named(d.conjuge)&&cpfValid(digits(d.conjugeCpf))&&number(d.conjugeCpf))return review('Nome e CPF do cônjuge conferem. O RH verificará as páginas.');
   if((n===19||n===20)&&child&&/CERTIDAO DE NASCIMENTO/.test(t)){
     const printed=registeredCPF(t,child), expected=digits(child.cpf);
     if(printed&&cpfValid(expected)&&printed!==expected&&(exact||confidence>=95))
       return {...correct('O CPF impresso no campo da criança na certidão difere do CPF cadastrado para '+child.nome+'.'),cpfFilhoDivergente:true};
     const matched=!!printed && printed===expected && ![d.cpf,d.conjugeCpf].filter(Boolean).map(digits).includes(printed);
     const certificate=named(child.nome)&&date(child.nascimento)&&name;
     if(matched){
       const reading=n===20?accept('O CPF atribuído à criança na certidão confere com o cadastro.'):certificate?accept('Nome, nascimento, filiação e CPF da criança conferem.'):review('O CPF da criança confere. O RH verificará os demais dados da certidão.');
       return {...reading,cpfFilhoConfirmado:printed,cpfFilhoConferido:true};
     }
     if(n===19&&certificate)return accept('Nome, nascimento e filiação conferem. Anexe o CPF no bloco próprio se necessário.');
     return review('O RH verificará os dados. A leitura não associou um CPF de forma segura à criança na certidão.');
   }
   if(n===20&&child&&/RECEITA FEDERAL|PESSOAS FISICAS|COMPROVANTE DE INSCRICAO NO CPF/.test(t)){
     const person=normalize(child.nome),holder=person.split(' ').length>1&&new RegExp('\\bNOME(?: COMPLETO| DO TITULAR| DA PESSOA FISICA)? '+person+'(?: DATA| NASCIMENTO| CPF| SITUACAO| CODIGO|$)').test(t);
     if(holder&&cpfs.length===1&&cpfValid(digits(child.cpf))){
       if(cpfs[0]===digits(child.cpf))return accept('O nome do titular e o CPF conferem com o cadastro da criança.');
       if(exact||confidence>=95)return correct('O CPF do titular no comprovante difere do CPF cadastrado para '+child.nome+'.');
     }
   }
   if(n===21&&child&&named(child.nome)&&/VACINA|IMUNIZA/.test(t))return review('O nome da criança confere. O RH verificará as páginas de vacinação.');
   if(n===22&&child&&named(child.nome)&&/MATRICULA|FREQUENTA/.test(t)&&/ESCOLA|COLEGIO|ENSINO/.test(t))return accept('A declaração identifica a criança, a escola e a matrícula.');
   if(n===23&&name&&/DIPLOMA/.test(t))return review('O diploma identifica você. O RH verificará o curso, a instituição e o registro.');
   if(n===24&&name&&/CERTIFICADO/.test(t))return review('O certificado identifica você. O RH verificará o curso e a instituição.');
   if(n===3&&aso&&name&&exact){
     const day=text.match(/data\s+(?:do\s+)?exame\s*[:-]?\s*(\d{2})[/-](\d{2})[/-](\d{4})/i),rules=d.regras||d.regrasVT||{},limit=Number(d.prazoASO||rules.prazoASO);
     if(day&&Number.isInteger(limit)&&limit>0){
       const ref=rules.dataReferencia||new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Recife'}).format(new Date()),age=Math.floor((Date.parse(ref+'T00:00:00Z')-Date.parse(day[3]+'-'+day[2]+'-'+day[1]+'T00:00:00Z'))/86400000);
       if(age>limit)return correct('A data do exame ultrapassa o prazo de '+limit+' dias configurado pelo RH.');
       if(age>=0&&mine&&/ADMISSIONAL/.test(t))return accept('O ASO identifica você e o exame está dentro do prazo.');
     }
   }
   return review();
 }
 async function ocr(image){
   const {default:lib}=await import(base+'tesseract.esm.min.js');
   let worker,timer,expired=false;
   const absolute=s=>new URL(base+s,location.href).href;
   try{
     const task=(async()=>{
       worker=await lib.createWorker('eng',1,{workerPath:absolute('worker.min.js'),corePath:absolute('tesseract-core-lstm.js'),langPath:absolute(''),workerBlobURL:false,cacheMethod:'none',errorHandler:()=>{}});
       if(expired){await worker.terminate();throw Error();}
       const {data:{text,confidence}}=await worker.recognize(image);
       return {text,confidence,exact:false};
     })();
     return await Promise.race([task,new Promise((_,reject)=>{timer=setTimeout(()=>{expired=true;reject(Error());},45000);})]);
   } finally{clearTimeout(timer);if(worker)await worker.terminate().catch(()=>{});}
 }
 async function pdf(file){
   const lib=await import(base+'pdf.min.mjs');lib.GlobalWorkerOptions.workerSrc=base+'pdf.worker.min.mjs';
   const task=lib.getDocument({data:new Uint8Array(await file.arrayBuffer()),isEvalSupported:false,useSystemFonts:true,useWasm:false,disableFontFace:true});
   let timer;
   try{
     const read=async()=>{
       const doc=await task.promise;
       if(doc.numPages>12)throw Error();
       let text='',confidence=100,exact=true;
       for(let i=1;i<=doc.numPages;i++){
        const page=await doc.getPage(i);
        let part=(await page.getTextContent()).items.map(x=>x.str||'').join(' ');
        if(part.trim().length<35){
         const size=page.getViewport({scale:1}),vp=page.getViewport({scale:Math.min(2,1600/Math.max(size.width,size.height))});
         const canvas=document.createElement('canvas');canvas.width=Math.ceil(vp.width);canvas.height=Math.ceil(vp.height);
         await page.render({canvasContext:canvas.getContext('2d'),viewport:vp}).promise;
         const reading=await ocr(canvas);part=reading.text;exact=false;confidence=Math.min(confidence,reading.confidence);
         if(!part.trim())return {text:'',confidence:0,exact:false};
        }
        text+=' '+part;
       }
       return {text,confidence,exact};
     };
     return await Promise.race([read(),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error()),60000);})]);
   }finally{clearTimeout(timer);await task.destroy().catch(()=>{});}
 }
 window.analisarDocumento=async(file,numero,data,opts={})=>{
   const n=Number(String(numero).split('-')[0]);if(n===4){
    let image;
    try{
     image=await createImageBitmap(file);
     const canvas=document.createElement('canvas');canvas.width=72;canvas.height=96;
     const ctx=canvas.getContext('2d');ctx.drawImage(image,0,0,72,96);
     const pixels=ctx.getImageData(0,0,72,96).data;
     let min=255,max=0;
     for(let i=0;i<pixels.length;i+=4){
      const light=.21*pixels[i]+.72*pixels[i+1]+.07*pixels[i+2];
      min=Math.min(min,light);max=Math.max(max,light);
     }
     if(max-min<12)return correct('A foto está praticamente uniforme. Envie uma imagem com o rosto e os ombros visíveis.');
     return review('A imagem abriu e tem contraste. Falta confirmar o rosto, o fundo e o enquadramento.');
    }catch{return review('Não foi possível conferir a imagem automaticamente.');}
    finally{image?.close();}
   }
   try{return analyze(await(file.type==='application/pdf'||/\.pdf$/i.test(file.name)?pdf(file):ocr(file)),n,data,opts);}
   catch{return review('A leitura automática não foi concluída. Seu arquivo pode seguir para conferência pelo RH.');}
 };
})();
