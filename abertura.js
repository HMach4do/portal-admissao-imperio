(() => {
 const reveal=()=>document.documentElement.classList.remove('intro-pending');
 if ((location.hash && location.hash !== '#inicio') || matchMedia('(prefers-reduced-motion: reduce)').matches){reveal();return;}
 const layer = document.createElement('dialog');
 const canvas = document.createElement('canvas');
 const ctx = canvas.getContext('2d');
 if (!ctx || !layer.showModal){reveal();return;}
 layer.className = 'product-intro';
 layer.setAttribute('aria-label', 'Abertura da Império Móveis e Eletro');
 canvas.setAttribute('aria-hidden','true');
 const skip = document.createElement('button');
 skip.type = 'button';
 skip.textContent = 'Entrar no portal';
 const brand=document.createElement('img');
 brand.className='intro-brand';
 brand.src='/logo.webp';brand.alt='Império Móveis e Eletro';
 let landingPrepared=false;
 layer.append(canvas,skip,brand);
 document.body.append(layer);
 layer.showModal();
 const holdUntil=5250, chargedAt=8250, soloAt=chargedAt+560, travelAt=soloAt+520, landAt=travelAt+980, finishAt=landAt+1100;
 let traveling=false;
 function enterPortal(){
  if(traveling)return;
  traveling=true;
  document.documentElement.classList.add('intro-arriving');
  reveal();
  layer.classList.add('arriving');
 }
 let width, height, size;
 let items=[],impactTimes=[];
 const observer=new ResizeObserver(()=>{if(layer.open&&(width!==layer.clientWidth||height!==layer.clientHeight))layout()});
 let frame, timer;
 function dismiss(){
  cancelAnimationFrame(frame);clearTimeout(timer);
  window.removeEventListener('hashchange',dismiss);
  window.removeEventListener('pagehide',dismiss);
  observer.disconnect();reveal();document.documentElement.classList.remove('intro-arriving');
  if(layer.open)layer.close();
  layer.remove();
 }
 skip.addEventListener('click',dismiss);
 layer.addEventListener('cancel',dismiss);
 window.addEventListener('hashchange',dismiss);
 window.addEventListener('pagehide',dismiss);
 clearTimeout(window.introLoadGuard);
 timer=setTimeout(dismiss,finishAt+1000);

 // Small painted product cutouts are drawn once and reused throughout the pile.
 function sprite(kind,tone){
  const tile=document.createElement('canvas');tile.width=tile.height=Math.ceil(Math.min(420,Math.max(224,Math.min(layer.clientWidth/4.5,165)*(devicePixelRatio||1)*1.22)));
  const g=tile.getContext('2d');g.scale(tile.width/100,tile.height/100);
  const navy='#102953',silver='#c9e1ef',white='#f4f8ff';
  const shade=g.createLinearGradient(12,6,88,94);
  shade.addColorStop(0,tone);shade.addColorStop(.54,tone);shade.addColorStop(1,'#426ba1');
  function finish(fill){
   if(typeof fill!=='string'||!/^#[0-9a-f]{6}$/i.test(fill))return fill;
   const n=parseInt(fill.slice(1),16),channels=[n>>16,(n>>8)&255,n&255];
   const tint=(factor,white)=>'rgb('+channels.map(c=>Math.round(c*factor+white)).join(',')+')';
   const gradient=g.createLinearGradient(18,12,81,88);
   gradient.addColorStop(0,tint(.80,51));gradient.addColorStop(.44,fill);gradient.addColorStop(1,tint(.77,0));
   return gradient;
  }
  function path(shape,fill,stroke=navy,line=2){
   const p=new Path2D(shape);g.lineJoin='round';g.lineCap='round';
   if(fill){g.fillStyle=finish(fill);g.fill(p)}
   if(stroke){g.lineWidth=line;g.strokeStyle=stroke;g.stroke(p)}
  }
  function rect(x,y,w,h,r,fill,stroke=navy){
   g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=finish(fill);g.fill();if(stroke){g.strokeStyle=stroke;g.lineWidth=2;g.stroke()}
  }
  function circle(x,y,r,fill,stroke=navy){
   g.beginPath();g.arc(x,y,r,0,Math.PI*2);if(fill){g.fillStyle=finish(fill);g.fill()}if(stroke){g.strokeStyle=stroke;g.lineWidth=2;g.stroke()}
  }
  if(kind==='caixa'){
   path('M7 29 53 10 94 28 48 48Z','#f8cf8c');
   path('M7 29 48 48 48 91 8 70Z','#eeb573');path('M48 48 94 28 92 70 48 91Z','#c58a53');
   path('M26 21 36 17 77 35 67 39Z','#e8edf0',null);path('M67 39 77 35 77 50 67 54Z',silver,null);
   path('M16 54 34 62 34 70 16 62Z',white,null);path('M70 71 77 68 M70 75 83 69',null,navy,1.5);
  }else if(kind==='poltrona'){
   path('M22 73 31 74 26 91 20 90Z M70 74 78 73 82 90 76 91Z','#976847');
   rect(18,14,64,57,14,shade);rect(24,22,52,39,11,tone);
   rect(14,58,72,23,9,shade);rect(22,52,57,17,8,tone);
   rect(8,42,16,33,8,tone);rect(76,42,16,33,8,tone);
   path('M31 30Q51 24 69 30',null,'#ffffff85',2);
  }else if(kind==='celular'){
   rect(24,5,53,89,9,'#647991');rect(25,4,49,87,8,navy);rect(28,8,43,79,6,shade,null);
   path('M29 56 Q58 29 70 23 L70 49 Q51 77 29 76Z','#a5d9ff',null);
   path('M29 75 Q57 68 70 49 L70 71 Q51 83 29 84Z','#4b71d5',null);
   rect(42,10,16,4,2,navy,null);rect(41,82,17,2,1,white,null);
  }else if(kind==='ventilador'){
   rect(46,56,8,28,4,silver);rect(25,82,49,8,4,shade);
   circle(50,37,31,white);circle(50,37,27,'#ddecf4','#68839b');
   for(let i=0;i<3;i++){g.save();g.translate(50,37);g.rotate(i*Math.PI*2/3);path('M0 0 Q-3 -28 13 -20 Q25 -9 5 1Z',tone,navy,1);g.restore()}
   circle(50,37,22,null,'#7390a888');circle(50,37,14,null,'#7390a888');circle(50,37,5,navy);
  }else if(kind==='tv'){
   path('M25 68 17 81h6l8-10 M74 68l9 13h-6l-9-10',silver);
   rect(5,17,90,53,4,navy);rect(9,21,82,44,2,shade,null);
   path('M10 59 Q28 39 43 48 T90 31 V64 H10Z','#3055a2',null);
   path('M10 61 Q39 50 54 55 T90 46 V64 H10Z','#193b78',null);
   circle(68,31,5,'#ffda94',null);
  }else if(kind==='fogao'){
   rect(20,24,60,66,5,silver);path('M20 25 28 12h44l8 13Z',white);
   path('M31 19h12m14 0h11 M36 16v6m26-6v6',null,navy,3);
   [29,43,57,71].forEach(x=>circle(x,34,3,navy));
   rect(25,43,50,38,4,'#45566c');rect(30,49,40,24,3,'#263951',null);
   path('M29 46h42',null,white,3);path('M35 64l10-10m0 13 11-11',null,'#7898af',2);
  }else if(kind==='geladeira'){
   rect(27,7,47,85,6,silver);rect(28,8,44,26,5,white);rect(28,35,44,55,4,'#dcebf2');
   rect(33,22,3,8,1,navy,null);rect(33,40,3,15,1,navy,null);
   rect(55,15,10,5,1,tone,null);path('M32 92v2m36-2v2',null,navy,3);
  }else if(kind==='rack'){
   rect(18,10,46,30,3,navy);rect(21,13,40,22,1,shade,null);
   path('M39 40v7m-9 0h20',null,navy,3);
   rect(68,19,13,29,2,'#48627c');circle(75,38,3,tone);
   rect(7,49,86,7,2,'#e7bb87');rect(12,56,6,31,1,'#a57451');
   rect(63,56,23,31,2,'#ce9969');path('M64 69h21m-14-7h6m-6 14h6',null,navy,1.5);
   rect(22,57,33,4,1,silver);
  }else if(kind==='lavadora'){
   rect(20,9,61,81,5,white);rect(23,13,54,15,2,silver,null);
   circle(64,20,5,tone);rect(28,17,18,5,1,navy,null);
   circle(51,56,21,silver);circle(51,56,16,'#264665');
   path('M37 58q7-7 15-2t13-2q0 15-13 16-12 0-15-12Z','#78b5e4',null);
  }else{
   path('M65 20 Q91 15 79 43 Q76 49 65 53 L65 46 Q77 39 76 27 L66 28Z',silver);
   path('M26 18 69 18 62 57 39 57Z','#bddfed');
   path('M31 24 39 24 46 51 41 51Z',white,null);path('M54 29h9 M55 36h7 M54 43h6',null,'#526c8c',1.5);
   rect(25,12,45,7,3,navy);rect(39,8,17,5,2,silver);rect(38,54,25,7,3,navy);
   path('M35 61 Q50 57 66 61 L73 83 Q74 88 68 88 L31 88 Q26 87 28 82Z',shade);
   circle(51,75,6,white);path('M51 74 53 71',null,navy);
  }
  return tile;
 }
 const types=['caixa','poltrona','ventilador','celular','liquidificador','tv','fogao','geladeira','rack','lavadora'];
 const colors=['#78b5e4','#f0af4a','#6d91e5'];
 const tiles=colors.flatMap(color=>types.map(kind=>sprite(kind,color)));
 function layout(){
 width=layer.clientWidth;height=layer.clientHeight;
 const dpr=Math.min(devicePixelRatio||1,3,Math.sqrt(10000000/Math.max(1,width*height)));
 canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
 ctx.setTransform(dpr,0,0,dpr,0,0);ctx.imageSmoothingQuality='high';
 size=Math.max(82,Math.min(165,width/4.5,height/5.6));
 const stepX=size*.54,stepY=size*.49;
 const rows=Math.ceil(height/stepY)+1,cols=Math.ceil(width/stepX)+2;
 items=[];
 const firstPositions=[.5,.33,.67];
 const firstColumns=firstPositions.map(f=>Math.round(width*f/stepX+.45));
 const firstKinds=['tv','fogao','rack'];
 for(let row=0;row<rows;row++)for(let col=0;col<cols;col++){
  const j=Math.random();
  const lead=row===0?firstColumns.indexOf(col):-1;
  const kind=lead>=0?types.indexOf(firstKinds[lead]):(row*3+col)%types.length;
  items.push({tile:tiles[Math.floor(j*colors.length)*types.length+kind],x:lead>=0?width*firstPositions[lead]:(col-.45+.46*(row%2))*stepX,y:lead>=0?height-size*.76:height-(row+.32)*stepY,
   delay:lead>=0?lead*310:2300+row/rows*1450+j*180,duration:lead>=0?2700:520+j*330,angle:(Math.random()-.5)*.62,spin:(Math.random()-.5)*2.7,
   drift:(Math.random()-.5)*size*(lead>=0?.15:1),size:size*(1+j*.19)});
 }
 const order=items.map((_,i)=>i);
 for(let i=order.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1));
  [order[i],order[j]]=[order[j],order[i]];
 }
 // Clear the area around the light through actual movement.
 const distance=i=>Math.hypot(items[i].x-width/2,items[i].y-height/2);
 const opening=order.slice().sort((a,b)=>distance(a)-distance(b)).slice(0,4);
 order.splice(0,order.length,...opening,...order.filter(i=>!opening.includes(i)));
 const singles=Math.min(4,order.length),pairCount=Math.ceil((order.length-singles)/2);
 const firstPhase=.24,pairDuration=.105,pairWindow=(1-firstPhase-pairDuration)/Math.max(1,pairCount-1+.13);
 impactTimes=[];
 order.forEach((index,turn)=>{
  const item=items[index];
  if(turn<singles){
   item.pullStart=firstPhase*turn/singles;
   item.pullDuration=firstPhase/singles;
   impactTimes.push(item.pullStart+item.pullDuration);
  }else{
   const offset=turn-singles;
   item.pullStart=firstPhase+(Math.floor(offset/2)+(offset%2)*.13)*pairWindow;
   item.pullDuration=pairDuration;
  }
 });
 }
 layout();observer.observe(layer);
 function drawMagnet(progress,ignition=1){
  const cx=width/2,cy=height/2;
  ctx.clearRect(0,0,width,height);
  const charge=items.reduce((sum,item)=>sum+Math.max(0,Math.min(1,(progress-item.pullStart)/item.pullDuration)),0)/items.length;
  const duration=chargedAt-holdUntil;
  let pulse=0,kick=0;
  for(const arrival of impactTimes){
   const t=(progress-arrival)*duration/155;
   if(t<0||t>=1)continue;
   const decay=(1-t)*(1-t);
   pulse=Math.sin(Math.PI*t)*decay;
   kick=4*Math.sin(3*Math.PI*t)*decay;
  }
  const energy=.37*ignition+.63*Math.sqrt(charge)+.23*pulse;
  const shake=Math.pow(charge,3)*2.5;
  ctx.save();
  ctx.translate(kick+shake*Math.sin(progress*187),-.55*kick+shake*.6*Math.sin(progress*231));
  drawOrb(energy,0);
  const active=[];
  for(const item of items){
   if(progress>=item.pullStart+item.pullDuration)continue;
   if(progress>item.pullStart){active.push(item);continue}
   ctx.save();
   const dx=cx-item.x,dy=cy-item.y,distance=Math.hypot(dx,dy);
   if(distance<size*1.5&&ignition>0){
    const edge=ignition*(1-distance/(size*1.5));
    ctx.shadowColor='rgba(186,233,255,'+edge+')';
    ctx.shadowBlur=4;
    ctx.shadowOffsetX=dx/Math.max(1,distance)*4;
    ctx.shadowOffsetY=dy/Math.max(1,distance)*4;
   }
   ctx.translate(item.x,item.y);ctx.rotate(item.angle);
   ctx.drawImage(item.tile,-item.size/2,-item.size/2,item.size,item.size);ctx.restore();
  }
  // Narrow shafts spill over the pile while incoming pieces cross in front.
  ctx.save();
  ctx.globalCompositeOperation='screen';
  ctx.translate(cx,cy);
  const reach=size*(.64+.68*energy);
  const shaft=ctx.createRadialGradient(0,0,0,0,0,reach);
  shaft.addColorStop(0,'rgba(255,248,209,.9)');
  shaft.addColorStop(.32,'rgba(164,220,255,.55)');
  shaft.addColorStop(1,'rgba(115,192,255,0)');
  ctx.fillStyle=shaft;
  ctx.globalAlpha=ignition*(1-charge);
  for(const angle of [-.54,1.04]){
   ctx.save();ctx.rotate(angle);ctx.scale(1,.075);
   ctx.fillRect(-reach,-reach,2*reach,2*reach);ctx.restore();
  }
  ctx.restore();
  for(const moving of active){
   const t=(progress-moving.pullStart)/moving.pullDuration;
   const pull=t*t*(3-2*t),remaining=1-pull,bend=(.28+.24*moving.spin)*pull;
   const dx=moving.x-cx,dy=moving.y-cy;
   const x=cx+remaining*(dx*Math.cos(bend)-dy*Math.sin(bend));
   const y=cy+remaining*(dx*Math.sin(bend)+dy*Math.cos(bend));
   const extent=moving.size*(1-pull*pull);
   ctx.save();ctx.translate(x,y);ctx.rotate(moving.angle+pull*.5);
   ctx.drawImage(moving.tile,-extent/2,-extent/2,extent,extent);ctx.restore();
  }
  ctx.restore();
 }
 function drawOrb(charge,burst){
  const base=Math.min(width,height,780)*.075;
  const radius=base*(.12+.88*charge)*(1+3.4*burst);
  const halo=radius*2.5,cx=width/2,cy=height/2;
  const glow=ctx.createRadialGradient(cx,cy,0,cx,cy,halo);
  glow.addColorStop(0,'#fff');
  glow.addColorStop(.24,'#fff7d4');
  glow.addColorStop(.35,'#c0e8ff');
  glow.addColorStop(.40,'rgba(135,206,255,.83)');
  glow.addColorStop(.56,'rgba(105,174,255,.28)');
  glow.addColorStop(1,'rgba(86,152,255,0)');
  ctx.save();
  ctx.globalAlpha=Math.min(1,charge*6)*(1-burst)*(1-burst);
  ctx.fillStyle=glow;
  ctx.fillRect(cx-halo,cy-halo,2*halo,2*halo);
  ctx.restore();
 }
 const start=performance.now();
 function paint(now){
  if(!layer.open)return;
  const time=now-start;
  if(time>=holdUntil-240&&time<holdUntil){
   drawMagnet(0,(time-holdUntil+240)/240);
   frame=requestAnimationFrame(paint);
   return;
  }
  if(time>=holdUntil){
   skip.hidden=time>=soloAt;
   if(time<chargedAt)drawMagnet((time-holdUntil)/(chargedAt-holdUntil));
   else if(time<soloAt){
    const t=(time-chargedAt)/(soloAt-chargedAt);
    const amplitude=(2.5+4*t)*Math.min(1,(1-t)*9);
    ctx.clearRect(0,0,width,height);
    ctx.save();
    ctx.translate(width/2+amplitude*Math.sin(54*t),height/2+amplitude*.65*Math.sin(69*t));
    const squeeze=1-.16*t*t;
    ctx.scale(squeeze,squeeze);
    ctx.translate(-width/2,-height/2);
    drawOrb(1,0);
    ctx.restore();
   }
   else{
    const elapsed=time-soloAt;
    if(elapsed<360){
     ctx.clearRect(0,0,width,height);
     drawOrb(1,1-Math.pow(1-elapsed/360,2));
    }else canvas.hidden=true;
    const revealProgress=Math.max(0,Math.min(1,(elapsed-70)/220));
    brand.style.opacity=String(revealProgress);
    brand.style.transform='translate3d('+((width-brand.offsetWidth)/2)+'px,'+((height-brand.offsetHeight)/2)+'px,0)';
   }
   if(time>=travelAt){
    const destination=document.querySelector('.kit-stage .pass-front img');
    if(!destination){dismiss();return}
    if(!landingPrepared){
     landingPrepared=true;
     const rect=destination.getBoundingClientRect();
     if(rect.bottom>height||rect.top<0)destination.scrollIntoView({block:'center',behavior:'instant'});
    }
    const t=Math.min(1,(time-travelAt)/(landAt-travelAt));
    const eased=t*t*(3-2*t);
    const target=destination.getBoundingClientRect();
    const w=brand.offsetWidth,h=brand.offsetHeight;
    const fit=Math.min(destination.clientWidth/w,destination.clientHeight/h);
    const x=(width-w)/2+(target.left+target.width/2-width/2)*eased;
    const y=(height-h)/2+(target.top+target.height/2-height/2)*eased;
    brand.style.transform='translate3d('+x+'px,'+y+'px,0) rotate('+(-6*eased)+'deg) scale('+(1+(fit-1)*eased)+')';
    if(time>=landAt)enterPortal();
   }
   if(time>=finishAt)dismiss();else frame=requestAnimationFrame(paint);
   return;
  }
  ctx.clearRect(0,0,width,height);
  for(const item of items){
   const progress=Math.min(1,(time-item.delay)/item.duration);if(progress<0)continue;
   const impact=progress<.86?Math.pow(progress/.86,1.7):1;
   const bounce=progress>.86?Math.sin((progress-.86)/.14*Math.PI)*item.size*.065:0;
   const entry=-item.size*.52;
   const y=entry+(item.y-entry)*impact-bounce;
   if(y < -item.size*.7)continue;
   ctx.save();ctx.translate(item.x+item.drift*(1-progress),y);
   ctx.rotate(item.angle+item.spin*(1-progress));ctx.drawImage(item.tile,-item.size/2,-item.size/2,item.size,item.size);ctx.restore();
  }
  frame=requestAnimationFrame(paint);
 }
 frame=requestAnimationFrame(paint);
})();
