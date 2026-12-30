// Scanner de documentos: trata a foto tirada pela câmera como um scanner de celular.
// Acha as bordas do papel, endireita a folha, deixa o fundo branco e o texto escuro.
// A pessoa confere, ajusta os cantos se precisar e pode salvar uma cópia no celular.
(() => {
'use strict';
const el=(tag,txt,cls)=>{const n=document.createElement(tag);if(txt!=null)n.textContent=txt;if(cls)n.className=cls;return n};
const button=(txt,fn,cls)=>{const b=el('button',txt,cls);b.type='button';b.onclick=fn;return b};

// Carrega a foto limitando o lado maior, para não estourar a memória de celulares simples.
async function load(file,max){
 const url=URL.createObjectURL(file),im=new Image();im.src=url;
 try{await im.decode()}finally{URL.revokeObjectURL(url)}
 const s=Math.min(1,max/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement('canvas');
 c.width=Math.round(im.naturalWidth*s);c.height=Math.round(im.naturalHeight*s);c.getContext('2d').drawImage(im,0,0,c.width,c.height);return c;
}

// Detecção dos cantos numa cópia pequena: o papel costuma ser a maior área clara da foto.
function detect(src){
 const s=Math.min(1,360/Math.max(src.width,src.height)),w=Math.max(8,Math.round(src.width*s)),h=Math.max(8,Math.round(src.height*s));
 const c=document.createElement('canvas');c.width=w;c.height=h;const ctx=c.getContext('2d');ctx.filter='blur(2px)';ctx.drawImage(src,0,0,w,h);
 const px=ctx.getImageData(0,0,w,h).data,g=new Uint8Array(w*h),hist=new Array(256).fill(0);
 for(let i=0;i<w*h;i++){const v=Math.round(.299*px[i*4]+.587*px[i*4+1]+.114*px[i*4+2]);g[i]=v;hist[v]++}
 // Limiar de Otsu: separa papel claro do fundo.
 let sum=0;for(let i=0;i<256;i++)sum+=i*hist[i];let sb=0,wb=0,best=0,t=128;
 for(let i=0;i<256;i++){wb+=hist[i];if(!wb)continue;const wf=w*h-wb;if(!wf)break;sb+=i*hist[i];const mb=sb/wb,mf=(sum-sb)/wf,between=wb*wf*(mb-mf)**2;if(between>best){best=between;t=i}}
 // Maior região clara conectada.
 const seen=new Uint8Array(w*h);let biggest=null;
 for(let i=0;i<w*h;i++){if(seen[i]||g[i]<=t)continue;const list=[i];seen[i]=1;
  for(let k=0;k<list.length;k++){const p=list[k],x=p%w,y=(p/w)|0;for(const q of [x>0?p-1:-1,x<w-1?p+1:-1,y>0?p-w:-1,y<h-1?p+w:-1])if(q>=0&&!seen[q]&&g[q]>t){seen[q]=1;list.push(q)}}
  if(!biggest||list.length>biggest.length)biggest=list}
 const full=[[0,0],[src.width,0],[src.width,src.height],[0,src.height]];
 if(!biggest||biggest.length<w*h*.12||biggest.length>w*h*.97)return full;
 let tl,tr,br,bl,a=Infinity,b=-Infinity,cc=-Infinity,d=-Infinity;
 for(const p of biggest){const x=p%w,y=(p/w)|0;if(x+y<a){a=x+y;tl=[x,y]}if(x+y>b){b=x+y;br=[x,y]}if(x-y>cc){cc=x-y;tr=[x,y]}if(y-x>d){d=y-x;bl=[x,y]}}
 return [tl,tr,br,bl].map(([x,y])=>[x/s,y/s]);
}

// Resolve a homografia que leva o retângulo de saída para o quadrilátero da foto.
function homography(q,W,H){
 const dst=[[0,0],[W,0],[W,H],[0,H]],A=[];
 for(let i=0;i<4;i++){const [x,y]=dst[i],[u,v]=q[i];A.push([x,y,1,0,0,0,-u*x,-u*y,u]);A.push([0,0,0,x,y,1,-v*x,-v*y,v])}
 for(let col=0;col<8;col++){let piv=col;for(let r=col+1;r<8;r++)if(Math.abs(A[r][col])>Math.abs(A[piv][col]))piv=r;[A[col],A[piv]]=[A[piv],A[col]];
  for(let r=0;r<8;r++){if(r===col)continue;const f=A[r][col]/A[col][col];for(let k=col;k<9;k++)A[r][k]-=f*A[col][k]}}
 return A.map((r,i)=>r[8]/r[i]).concat(1);
}

// Endireita a folha e aplica o tratamento de scanner (tira sombra, fundo branco, texto escuro).
function scan(src,q){
 const len=(p,r)=>Math.hypot(p[0]-r[0],p[1]-r[1]);
 let W=Math.max(len(q[0],q[1]),len(q[3],q[2])),H=Math.max(len(q[0],q[3]),len(q[1],q[2]));
 const k=Math.min(1,2200/Math.max(W,H));W=Math.max(50,Math.round(W*k));H=Math.max(50,Math.round(H*k));
 const m=homography(q,W,H),sp=src.getContext('2d').getImageData(0,0,src.width,src.height).data,sw=src.width,sh=src.height;
 const out=document.createElement('canvas');out.width=W;out.height=H;const octx=out.getContext('2d'),img=octx.createImageData(W,H),o=img.data;
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const z=m[6]*x+m[7]*y+m[8],u=(m[0]*x+m[1]*y+m[2])/z,v=(m[3]*x+m[4]*y+m[5])/z;
  const x0=Math.min(sw-2,Math.max(0,Math.floor(u))),y0=Math.min(sh-2,Math.max(0,Math.floor(v))),fx=Math.min(1,Math.max(0,u-x0)),fy=Math.min(1,Math.max(0,v-y0)),i=(y0*sw+x0)*4,j=(y*W+x)*4;
  for(let c=0;c<3;c++)o[j+c]=(sp[i+c]*(1-fx)+sp[i+4+c]*fx)*(1-fy)+(sp[i+sw*4+c]*(1-fx)+sp[i+sw*4+4+c]*fx)*fy;
  o[j+3]=255}
 octx.putImageData(img,0,0);
 // Fundo estimado com uma versão bem desfocada; dividir por ele tira sombras e uniformiza o papel.
 const bg=document.createElement('canvas');bg.width=Math.max(1,Math.round(W/24));bg.height=Math.max(1,Math.round(H/24));const bctx=bg.getContext('2d');bctx.filter='blur(3px)';bctx.drawImage(out,0,0,bg.width,bg.height);
 const big=document.createElement('canvas');big.width=W;big.height=H;const gctx=big.getContext('2d');gctx.imageSmoothingQuality='high';gctx.drawImage(bg,0,0,W,H);const b=gctx.getImageData(0,0,W,H).data;
 for(let j=0;j<o.length;j+=4)for(let c=0;c<3;c++){let v=o[j+c]/Math.max(1,b[j+c])*255;v=(v-40)*1.25;o[j+c]=v<0?0:v>255?255:v}
 octx.putImageData(img,0,0);return out;
}

function style(){
 if(document.getElementById('scanner-estilo'))return;const s=el('style');s.id='scanner-estilo';s.textContent=`
.docscan{border:0;border-radius:14px;padding:14px;width:min(560px,96vw);max-height:96vh;overflow:auto;color:#182d52}.docscan::backdrop{background:#10285599}
.docscan h3{margin:0 0 6px}.docscan p{margin:0 0 10px;font-size:.92rem}.docscan canvas,.docscan img{display:block;width:100%;max-height:62vh;object-fit:contain;touch-action:none;border-radius:8px;background:#eef2f8}
.docscan .scan-acoes{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}.docscan button,.docscan a{font:inherit;font-weight:600;padding:9px 12px;border-radius:8px;border:1px solid #bfcfe7;background:#fff;color:#1443a8;cursor:pointer;text-decoration:none}
.docscan .scan-ok{color:#fff;border:0;background:linear-gradient(110deg,#1746ce,#102e88)}`;document.head.append(s);
}

// Abre o scanner para a foto tirada. Devolve o arquivo tratado ou null se a pessoa cancelar.
window.escanearDocumento=async file=>{
 style();
 const dialog=el('dialog',null,'docscan'),status=el('p','Preparando o scanner…');status.setAttribute('role','status');dialog.append(el('h3','Escanear documento'),status);
 document.body.append(dialog);dialog.showModal();
 let src;try{src=await load(file,3000)}catch{dialog.remove();throw Error('Não foi possível abrir a foto. Tente tirar de novo.')}
 let quad=detect(src);
 return new Promise(resolve=>{
  const done=v=>{dialog.close();dialog.remove();resolve(v)};dialog.oncancel=e=>{e.preventDefault();done(null)};
  function adjust(){
   dialog.replaceChildren(el('h3','Ajuste os cantos do documento'),el('p','Arraste os círculos azuis até os quatro cantos da folha. Depois toque em Escanear.'));
   const view=document.createElement('canvas'),s=Math.min(1,1100/Math.max(src.width,src.height));view.width=Math.round(src.width*s);view.height=Math.round(src.height*s);const ctx=view.getContext('2d');
   const draw=()=>{ctx.drawImage(src,0,0,view.width,view.height);ctx.fillStyle='#10285555';ctx.beginPath();ctx.rect(0,0,view.width,view.height);ctx.moveTo(quad[0][0]*s,quad[0][1]*s);for(const p of [quad[3],quad[2],quad[1]])ctx.lineTo(p[0]*s,p[1]*s);ctx.closePath();ctx.fill('evenodd');
    ctx.strokeStyle='#1d5bff';ctx.lineWidth=Math.max(3,view.width/220);ctx.beginPath();quad.forEach((p,i)=>i?ctx.lineTo(p[0]*s,p[1]*s):ctx.moveTo(p[0]*s,p[1]*s));ctx.closePath();ctx.stroke();
    for(const p of quad){ctx.fillStyle='#ffffffdd';ctx.beginPath();ctx.arc(p[0]*s,p[1]*s,view.width/28,0,7);ctx.fill();ctx.lineWidth=Math.max(3,view.width/200);ctx.stroke()}};
   let drag=-1;const at=e=>{const r=view.getBoundingClientRect();return [(e.clientX-r.left)*view.width/r.width/s,(e.clientY-r.top)*view.height/r.height/s]};
   view.onpointerdown=e=>{const p=at(e);let best=Infinity;quad.forEach((q,i)=>{const dist=Math.hypot(q[0]-p[0],q[1]-p[1]);if(dist<best){best=dist;drag=i}});if(best>Math.max(src.width,src.height)/6){drag=-1;return}view.setPointerCapture(e.pointerId)};
   view.onpointermove=e=>{if(drag<0)return;const p=at(e);quad[drag]=[Math.min(src.width,Math.max(0,p[0])),Math.min(src.height,Math.max(0,p[1]))];draw()};
   view.onpointerup=view.onpointercancel=()=>{drag=-1};
   dialog.append(view,el('div',null,'scan-acoes'));const acts=dialog.lastChild;
   acts.append(button('Cancelar',()=>done(null)),button('Usar a foto inteira',()=>{quad=[[0,0],[src.width,0],[src.width,src.height],[0,src.height]];draw()}),button('Detectar de novo',()=>{quad=detect(src);draw()}),button('Escanear',result,'scan-ok'));
   draw();
  }
  function result(){
   dialog.replaceChildren(el('h3','Escaneando…'));
   setTimeout(()=>{
    const out=scan(src,quad);
    out.toBlob(blob=>{
     if(!blob){done(null);return}
     const name='Documento escaneado '+new Date().toLocaleDateString('pt-BR').replace(/\//g,'-')+'.jpg',scanned=new File([blob],name,{type:'image/jpeg'}),url=URL.createObjectURL(blob),img=el('img');img.src=url;img.alt='Documento escaneado';
     const save=el('a','Salvar no celular');save.href=url;save.download=name;
     const acts=el('div',null,'scan-acoes');
     acts.append(button('Ajustar cantos',()=>{URL.revokeObjectURL(url);adjust()}),save);
     if(navigator.canShare?.({files:[scanned]}))acts.append(button('Salvar em Fotos ou Arquivos',async()=>{try{await navigator.share({files:[scanned],title:name})}catch{}}));
     acts.append(button('Enviar este documento',()=>{URL.revokeObjectURL(url);done(scanned)},'scan-ok'));
     dialog.replaceChildren(el('h3','Confira o documento escaneado'),el('p','O documento precisa estar inteiro e legível. Se cortou alguma parte, toque em Ajustar cantos.'),img,acts);
    },'image/jpeg',.9);
   },30);
  }
  adjust();
 });
};
})();
