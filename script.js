/* DOSSIER — sito web. Nessuna dipendenza. */
(function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const NS = 'http://www.w3.org/2000/svg';
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* ignora */ } }
  };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));


  /* ---------- Menu ---------- */
  const toggle = $('.menu-toggle'), nav = $('#nav');
  toggle.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(open));
  });
  $$('#nav a').forEach(a => a.addEventListener('click', () => { nav.classList.remove('open'); toggle.setAttribute('aria-expanded', 'false'); }));

  /* ---------- Progresso di lettura + voce di menu attiva ---------- */
  const bar = $('#progress');
  const sections = ['schermate', 'esperienza', 'metodo', 'laboratorio', 'fonti', 'scopri'].map(id => document.getElementById(id));
  function onScroll() {
    const h = document.documentElement;
    bar.style.transform = 'scaleX(' + Math.min(1, h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight)) + ')';
    let cur = null;
    sections.forEach(s => { if (s && s.getBoundingClientRect().top < innerHeight * .4) cur = s.id; });
    $$('#nav a').forEach(a => a.removeAttribute('aria-current'));
    if (cur) { const a = $('#nav a[href="#' + cur + '"]'); if (a) a.setAttribute('aria-current', 'true'); }
  }
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* ---------- Reveal + contatori + barre ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in'); io.unobserve(e.target);
    $$('[data-count]', e.target).forEach(countUp);
    if (e.target.matches('[data-count]')) countUp(e.target);
    $$('.bar i[data-w]', e.target).forEach(i => { i.style.width = i.dataset.w + '%'; });
  }), { threshold: .06, rootMargin: '0px 0px -40px 0px' });
  $$('.reveal').forEach(el => io.observe(el));
  $$('.bar i[data-w]').forEach(i => { i.style.width = '0'; });
  function countUp(el) {
    if (el.dataset.done) return; el.dataset.done = '1';
    const to = +el.dataset.count; if (reduce) { el.textContent = to; return; }
    const t0 = performance.now(), dur = 1400;
    (function step(t) {
      const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(to * e);
      if (p < 1) requestAnimationFrame(step);
    })(t0);
  }

  // Le animazioni continue lavorano solo quando sono visibili.
  const motionObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      entry.target.classList.toggle('is-away', !entry.isIntersecting);
      if(entry.isIntersecting) entry.target.classList.add('entered');
      if (entry.isIntersecting && entry.target.matches('.sec-head')) {
        motionObserver.unobserve(entry.target);
      }
    });
  });
  $$('.sec-head,.tape,.hero,.lightbox,.scene,.viewer').forEach(el => motionObserver.observe(el));

  /* ---------- Nastro ---------- */
  const tapeText = 'SCENA DEL CRIMINE — NON OLTREPASSARE — DOSSIER — ';
  $('#tapeRun1').innerHTML = Array(14).fill('<span>' + tapeText + '</span>').join('');
  /* ---------- Dentro la scena: reperti ---------- */
  const tabs = $$('.ev-tab'), order2 = tabs.map(t => t.dataset.ev), markers = $$('.mk');
  const stage = $('.stage'), macro = $('.macro'), closeDetail = $('.close-detail');
  function detail(open) {
    stage.classList.toggle('magnified',open);
    macro.setAttribute('aria-pressed',String(open));
    closeDetail.hidden = !open;
    markers.forEach(m => m.inert = open);
  }
  macro.addEventListener('click',()=>detail(closeDetail.hidden));
  closeDetail.addEventListener('click',()=>{detail(false);macro.focus({preventScroll:true})});
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape' && !closeDetail.hidden && !document.querySelector('dialog[open]')) detail(false);
  });
  let curEv = order2[0];
  function selectEv(id, focus) {
    if (order2.indexOf(id) < 0) return;
    curEv = id;
    tabs.forEach(t => { const on = t.dataset.ev === id; t.classList.toggle('on', on); t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; if (on && focus) t.focus(); });
    const marker = markers.find(m => m.dataset.ev === id);
    markers.forEach(m => {
      m.classList.toggle('on', m === marker);
      m.setAttribute('aria-pressed',String(m === marker));
    });
    const x = parseFloat(marker.style.left), y = parseFloat(marker.style.top);
    stage.style.setProperty('--cropX', (50-x*2.35)+'%');
    stage.style.setProperty('--cropY', (50-y*2.35)+'%');
    macro.style.backgroundPosition=((x*6.5-50)/5.5)+'% '+((y*6.5-50)/5.5)+'%';
    stage.style.setProperty('--px',marker.style.left);
    stage.style.setProperty('--py',marker.style.top);
    $('#focusTitle').textContent = $('#t-'+id+' b').textContent;
    $('#focusNumber').textContent = String(order2.indexOf(id)+1).padStart(2,'0');
    $$('.viewer .panel').forEach(p => { p.hidden = p.id !== 'p-' + id; });
    const n = order2.indexOf(id) + 1;
    const vc = $('#viewerCount'); if (vc) vc.textContent = I18N.t('REPERTO ', 'EXHIBIT ') + String(n).padStart(2, '0') + ' / 06';
  }
  tabs.forEach(t => {
    t.addEventListener('click', () => { selectEv(t.dataset.ev); const v = $('#viewer'); if (v && innerWidth < 1020) v.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); });
    t.addEventListener('keydown', e => {
      const i = order2.indexOf(t.dataset.ev);
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { e.preventDefault(); selectEv(order2[(i + 1) % order2.length], true); }
      if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); selectEv(order2[(i + order2.length - 1) % order2.length], true); }
    });
  });
  markers.forEach(m => {
    m.addEventListener('click', () => selectEv(m.dataset.ev));
  });
  const prevB = $('#evPrev'), nextB = $('#evNext');
  if (prevB) prevB.addEventListener('click', () => selectEv(order2[(order2.indexOf(curEv) + order2.length - 1) % order2.length]));
  if (nextB) nextB.addEventListener('click', () => selectEv(order2[(order2.indexOf(curEv) + 1) % order2.length]));
  document.addEventListener('dossier:lang', () => selectEv(curEv));
  selectEv(order2[0]);

  /* ---------- Lingua ---------- */
  $$('[data-lang]').forEach(b => b.addEventListener('click', () => { I18N.apply(b.dataset.lang); nav.classList.remove('open'); toggle.setAttribute('aria-expanded', 'false'); }));
  let startLang = store.get('dossier-lang');
  if (startLang !== 'it' && startLang !== 'en') startLang = /^en/i.test(navigator.language || '') ? 'en' : 'it';
  const controls = $$('[data-screen]');
  const preview = $('.preview img'), zoom = $('#zoom');
  const pages = $$('.copy article');
  const number = n => String(n).padStart(2, '0');
  let current = 0;
  function showScreen(index) {
    const next = (index + controls.length) % controls.length;
    const selected = controls[next];
    const dir = index < current ? -1 : 1;
    controls.forEach((b,n) => b.setAttribute('aria-pressed',String(n === next)));
    pages.forEach((a,n) => a.hidden = n !== next);
    const src = $('img',selected).src;
    preview.src = src;
    preview.alt = $('.feature-title',pages[next]).textContent;
    $('#zoom img').src = src;
    $('#zoom img').alt = preview.alt;
    $('.steps span').textContent = number(next+1) + ' / ' + number(controls.length);
    $('.track i').style.transform = 'scaleX(' + ((next+1)/controls.length) + ')';
    if (!reduce && next !== current) {
      for (const el of [preview,pages[next],$('#zoom img')]) {
        el.animate([{opacity:.25,transform:'translateX('+dir*20+'px) scale(.98)'},{opacity:1,transform:'none'}],
          {duration:420,easing:'cubic-bezier(.16,1,.3,1)'});
      }
    }
    current = next;
  }
  controls.forEach((b,n) => b.addEventListener('click', () => showScreen(n)));
  $$('.steps button').forEach((b,n) => b.addEventListener('click', () => showScreen(current + (n ? 1 : -1))));
  for (const area of [$('.exhibit'),zoom]) {
    area.addEventListener('keydown', e => {
      if (!['ArrowRight','ArrowLeft'].includes(e.key)) return;
      e.preventDefault();
      showScreen(current + (e.key === 'ArrowRight' ? 1 : -1));
      if (e.target.closest('.film')) controls[current].focus();
    });
    let x,y;
    area.addEventListener('touchstart', e => {
      x = e.touches[0].clientX; y = e.touches[0].clientY;
    }, {passive:true});
    area.addEventListener('touchend', e => {
      const dx = x - e.changedTouches[0].clientX;
      if (!e.touches.length && Math.abs(dx) > Math.max(50, Math.abs(y-e.changedTouches[0].clientY)*1.6))
        showScreen(current + Math.sign(dx));
    });
  }
  document.addEventListener('dossier:lang', () => showScreen(current));
  $('.preview').addEventListener('click', () => zoom.showModal());
  zoom.addEventListener('click', e => { if (e.target === zoom) zoom.close(); });

  const notes = $$('.annotations button');
  notes.forEach((b,index) => b.addEventListener('click', () => {
    notes.forEach((item,n) => {
      item.setAttribute('aria-pressed', String(n === index));
      item.nextElementSibling.hidden = n !== index;
      document.getElementById(item.getAttribute('aria-controls')).hidden = n !== index;
    });
    if (!reduce) $('.paper').animate([{transform:'rotate(-3deg) translateY(8px)'},{transform:'rotate(1.5deg)'}],{duration:500,easing:'ease-out'});
  }));
  const prompts = $$('.ask button');
  prompts.forEach((b,k) => b.addEventListener('click', () => {
    prompts.forEach((item,n) => item.setAttribute('aria-pressed',String(n===k)));
    $$('.conversation article').forEach((a,n)=>a.hidden=n!==k);
  }));

  const {land,countries} = window.DossierAtlas;
  const globe = $('#world'), ctx = globe.getContext('2d');
  const select = $('#country'), eras = $$('.eras button');
  const rad = Math.PI/180;
  const vector = ([lon,lat]) => [Math.cos(lat*rad)*Math.sin(lon*rad),Math.sin(lat*rad),Math.cos(lat*rad)*Math.cos(lon*rad)];
  const dots = land.map(vector);
  let era = 0, active = [], lon = -24, lat = 29, frame, hits = [];
  function paint() {
    const s = Math.sin(lon*rad), c = Math.cos(lon*rad);
    const u = Math.sin(lat*rad), v = Math.cos(lat*rad);
    const project = ([x,y,z]) => {
      const d = z*c+x*s;
      return [500+436*(x*c-z*s),500-436*(y*v-d*u),y*u+d*v];
    };
    ctx.clearRect(0,0,1000,1000);
    const glow = ctx.createRadialGradient(320,260,20,500,500,440);
    glow.addColorStop(0,'#38383e');glow.addColorStop(.85,'#111219');glow.addColorStop(1,'#29222b');
    ctx.fillStyle = glow;
    ctx.beginPath();ctx.arc(500,500,436,0,2*Math.PI);ctx.fill();
    ctx.strokeStyle='#e2d4c938';ctx.lineWidth=1.5;ctx.stroke();
    ctx.strokeStyle='#d2c8bc23';ctx.lineWidth=1;
    ctx.beginPath();
    for(let n=-180;n<180;n+=15) {
      let pen=false;
      for(let m=-90;m<=90;m+=3) {
        const [x,y,z]=project(vector([n,m]));
        if(z>0){if(pen)ctx.lineTo(x,y);else ctx.moveTo(x,y)}
        pen=z>0;
      }
    }
    for(let n=-75;n<=75;n+=15) {
      let pen=false;
      for(let m=-180;m<=180;m+=3) {
        const [x,y,z]=project(vector([m,n]));
        if(z>0){if(pen)ctx.lineTo(x,y);else ctx.moveTo(x,y)}
        pen=z>0;
      }
    }
    ctx.stroke();
    ctx.fillStyle='#cec8bba8';
    for(const point of dots) {
      const [x,y,z]=project(point);
      if(z>0)ctx.fillRect(x-2,y-2,3+z*2,3+z*2);
    }
    hits=[];
    for(const [name,x0,y0] of active.slice().sort((a,b)=>Number(a[0]===select.value)-Number(b[0]===select.value))) {
      const [x,y,z]=project(vector([x0,y0]));
      if(z<0)continue;
      hits.push({x,y,name});
      const focus=name===select.value;
      ctx.fillStyle=focus?'#ffbf6a55':'#f7214b44';
      ctx.beginPath();ctx.arc(x,y,focus?32:16,0,2*Math.PI);ctx.fill();
      ctx.fillStyle=focus?'#ffdc96':'#ff375d';
      ctx.beginPath();ctx.arc(x,y,focus?12:7,0,2*Math.PI);ctx.fill();
      ctx.strokeStyle='#fff9';ctx.lineWidth=1.5;ctx.stroke();
    }
  }
  function turn(x,y) {
    cancelAnimationFrame(frame);
    const a=lon,b=lat,delta=((x-a)%360+540)%360-180;
    const start=performance.now();
    function move(now) {
      const k=reduce?1:1-Math.pow(1-Math.min(1,(now-start)/820),3);
      lon=a+delta*k;lat=b+(y-b)*k;paint();
      if(k<1)frame=requestAnimationFrame(move);
    }
    move(start);
  }
  const sum = row => row.reduce((a,b)=>a+b,0);
  const counts = row => era ? row[3][era-1] : [0,1,2,3].map(k=>sum(row[3].map(a=>a[k])));
  function updateAtlas() {
    const selected = active.find(c=>c[0]===select.value);
    const group=selected?[selected]:active;
    const stats=[0,1,2,3].map(k=>sum(group.map(c=>counts(c)[k])));
    $('#total').textContent=sum(stats);
    $('#total + span').textContent=sum(stats)===1?I18N.t('Fascicolo','Case file'):I18N.t('Fascicoli','Case files');
    $('#nations').textContent=group.length;
    $('#nations + span').textContent=group.length===1?I18N.t('Paese','Country'):I18N.t('Paesi','Countries');
    $$('.ribbon i').forEach((el,k)=>el.style.width=(100*stats[k]/sum(stats))+'%');
    $('.key').innerHTML=['risolto','irrisolto','cold','incorso'].map((key,k)=>
      '<span>'+I18N.status(key)+' <b>'+stats[k]+'</b></span>').join('');
    if(selected)turn(selected[1],selected[2]);else paint();
  }
  function populate() {
    const old=select.value;
    active=countries.filter(c=>sum(counts(c))).sort((a,b)=>I18N.country(a[0]).localeCompare(I18N.country(b[0]),I18N.lang));
    select.replaceChildren(new Option(I18N.t('Tutti i paesi','All countries'),''));
    for(const c of active)select.add(new Option(I18N.country(c[0])+'  ·  '+sum(counts(c)),c[0]));
    select.value=active.some(c=>c[0]===old)?old:'';
    updateAtlas();
  }
  select.addEventListener('change',updateAtlas);
  eras.forEach((b,k)=>b.addEventListener('click',()=>{
    era=k;eras.forEach((item,n)=>item.setAttribute('aria-pressed',String(n===k)));populate();
  }));
  document.addEventListener('dossier:lang',populate);
  $$('.turn button').forEach((b,k)=>b.addEventListener('click',()=>turn(lon+(k?65:-65),lat)));
  let drag;
  globe.addEventListener('pointerdown', e=>{
    cancelAnimationFrame(frame);
    drag={x:e.clientX,lon};
    globe.setPointerCapture(e.pointerId);
  });
  globe.addEventListener('pointermove',e=>{
    if(!drag)return;
    lon=drag.lon+(drag.x-e.clientX)*155/globe.clientWidth;paint();
  });
  globe.addEventListener('pointercancel',()=>drag=null);
  globe.addEventListener('pointerup',e=>{
    if(drag && Math.abs(e.clientX-drag.x)<6){
      const rect=globe.getBoundingClientRect();
      const distance=p=>Math.hypot((e.clientX-rect.left)*1000/rect.width-p.x,(e.clientY-rect.top)*1000/rect.height-p.y);
      const nearest=hits.slice().sort((a,b)=>distance(a)-distance(b))[0];
      if(nearest && distance(nearest)<38){select.value=nearest.name;updateAtlas()}
    }
    drag=null;
  });
  new IntersectionObserver(([entry],observer)=>{
    if(entry.isIntersecting){
      observer.disconnect();
      if(!select.value&&!drag&&!reduce)turn(11,31);
    }
  }).observe(globe);

  I18N.apply(startLang);
  /* ---------- Condividi ---------- */
  const shareBtn = $('#shareBtn');
  if (shareBtn) shareBtn.addEventListener('click', async () => {
    const data = { title: 'DOSSIER', text: I18N.t('Ogni caso ha una storia. L\'archivio dei casi di cronaca nera.', 'Every case has a story. The true-crime case archive.'), url: location.href.split('#')[0] };
    try {
      if (navigator.share) { await navigator.share(data); return; }
      await navigator.clipboard.writeText(data.url);
      const old = shareBtn.textContent; shareBtn.textContent = I18N.t('Link copiato ✓', 'Link copied ✓');
      setTimeout(() => { shareBtn.textContent = old; }, 2200);
    } catch (e) { /* annullato dall'utente */ }
  });
})();
