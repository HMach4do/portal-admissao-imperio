// Armazenamento de arquivos no banco D1, com a mesma interface do R2 usada pelo portal
// (get, head, put, delete, list). Serve enquanto o R2 não estiver ativado na conta.
// Arquivos grandes são divididos em partes, porque cada registro do D1 aceita no máximo 2 MB.
// Quando o R2 for ativado e o bloco [[r2_buckets]] voltar ao wrangler.toml, o portal passa a usar o R2.
function armazenamentoD1(db){
 const TAM_PARTE=900000;
 const novaEtag=()=>crypto.randomUUID().replace(/-/g,'');
 const meta=chave=>db.prepare('SELECT chave,etag,tipo,metadados,enviado,tamanho FROM objetos WHERE chave=?').bind(chave).first();
 const objeto=(m,bytes)=>{
  const o={key:m.chave,etag:m.etag,httpEtag:'"'+m.etag+'"',size:m.tamanho,uploaded:new Date(m.enviado),
   httpMetadata:m.tipo?{contentType:m.tipo}:{},customMetadata:m.metadados?JSON.parse(m.metadados):{}};
  if(bytes){
   Object.defineProperty(o,'body',{get:()=>new Response(bytes).body});
   o.arrayBuffer=async()=>bytes.slice().buffer;
   o.text=async()=>new TextDecoder().decode(bytes);
   o.json=async()=>JSON.parse(new TextDecoder().decode(bytes));
  }
  return o;
 };
 async function lerPartes(m){
  const {results}=await db.prepare('SELECT dados FROM partes WHERE etag=? ORDER BY n').bind(m.etag).all();
  const pedacos=results.map(r=>new Uint8Array(r.dados)),total=pedacos.reduce((s,p)=>s+p.length,0);
  if(total!==m.tamanho)return null;
  const bytes=new Uint8Array(total);let pos=0;for(const p of pedacos){bytes.set(p,pos);pos+=p.length}
  return bytes;
 }
 return {
  async head(chave){const m=await meta(chave);return m?objeto(m):null},
  async get(chave){
   // Se outra gravação trocar o arquivo durante a leitura, tenta de novo com a versão nova.
   for(let tentativa=0;tentativa<3;tentativa++){
    const m=await meta(chave);if(!m)return null;
    const bytes=await lerPartes(m);if(bytes)return objeto(m,bytes);
   }
   return null;
  },
  async put(chave,valor,opcoes={}){
   const bytes=new Uint8Array(await new Response(valor).arrayBuffer());
   const etag=novaEtag(),enviado=new Date().toISOString();
   const tipo=opcoes.httpMetadata?.contentType||null,metadados=opcoes.customMetadata?JSON.stringify(opcoes.customMetadata):null;
   for(let i=0,n=0;i<bytes.length||n===0;i+=TAM_PARTE,n++)
    await db.prepare('INSERT INTO partes(etag,n,dados) VALUES(?,?,?)').bind(etag,n,bytes.slice(i,i+TAM_PARTE)).run();
   const antes=await meta(chave),se=opcoes.onlyIf||{};
   let mudou=0;
   if(se.etagMatches!==undefined){
    mudou=(await db.prepare('UPDATE objetos SET etag=?,tipo=?,metadados=?,enviado=?,tamanho=? WHERE chave=? AND etag=?').bind(etag,tipo,metadados,enviado,bytes.length,chave,se.etagMatches).run()).meta.changes;
   }else if(se.etagDoesNotMatch==='*'){
    mudou=(await db.prepare('INSERT INTO objetos(chave,etag,tipo,metadados,enviado,tamanho) VALUES(?,?,?,?,?,?) ON CONFLICT(chave) DO NOTHING').bind(chave,etag,tipo,metadados,enviado,bytes.length).run()).meta.changes;
   }else{
    mudou=(await db.prepare('INSERT INTO objetos(chave,etag,tipo,metadados,enviado,tamanho) VALUES(?,?,?,?,?,?) ON CONFLICT(chave) DO UPDATE SET etag=excluded.etag,tipo=excluded.tipo,metadados=excluded.metadados,enviado=excluded.enviado,tamanho=excluded.tamanho').bind(chave,etag,tipo,metadados,enviado,bytes.length).run()).meta.changes;
   }
   if(!mudou){await db.prepare('DELETE FROM partes WHERE etag=?').bind(etag).run();return null}
   if(antes&&antes.etag!==etag)await db.prepare('DELETE FROM partes WHERE etag=?').bind(antes.etag).run();
   return objeto({chave,etag,tipo,metadados,enviado,tamanho:bytes.length});
  },
  async delete(chave){
   const m=await meta(chave);if(!m)return;
   await db.batch([db.prepare('DELETE FROM objetos WHERE chave=? AND etag=?').bind(chave,m.etag),db.prepare('DELETE FROM partes WHERE etag=?').bind(m.etag)]);
  },
  async list(opcoes={}){
   const prefixo=opcoes.prefix||'',depois=opcoes.cursor||'',limite=Math.min(Number(opcoes.limit)||1000,1000);
   const {results}=await db.prepare('SELECT chave,etag,tipo,metadados,enviado,tamanho FROM objetos WHERE substr(chave,1,?)=? AND chave>? ORDER BY chave LIMIT ?').bind(prefixo.length,prefixo,depois,limite+1).all();
   const truncated=results.length>limite,itens=results.slice(0,limite);
   return {objects:itens.map(m=>objeto(m)),truncated,cursor:truncated?itens[itens.length-1].chave:undefined,delimitedPrefixes:[]};
  }
 };
}
const armazenamento=env=>env.BUCKET||armazenamentoD1(env.DB);
