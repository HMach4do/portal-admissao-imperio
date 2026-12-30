(() => {
 const controls = 'button:not(.pass-toggle), .docbutton, .rh-link, .ficha-download a';
 function reflect(event) {
  const control = event.target.closest?.(controls);
  if (!control || control.matches(':disabled') || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const rect = control.getBoundingClientRect();
  const centered = event.type === 'click';
  const x = centered ? rect.width / 2 : event.clientX - rect.left;
  const y = centered ? rect.height / 2 : event.clientY - rect.top;
  const radius = Math.hypot(Math.max(x, rect.width - x), Math.max(y, rect.height - y));
  const wave = document.createElement('span');
  wave.className = 'glass-wave';
  wave.setAttribute('aria-hidden','true');
  Object.assign(wave.style, {width:radius*2+'px',height:radius*2+'px',left:x-radius+'px',top:y-radius+'px'});
  control.append(wave);
  wave.addEventListener('animationend', () => wave.remove(), {once:true});
  setTimeout(() => wave.remove(), 650);
 }
 document.addEventListener('pointerdown', e => { if(e.isPrimary && e.button === 0) reflect(e); }, {passive:true});
 document.addEventListener('click', e => { if(e.detail === 0) reflect(e); });
})();
