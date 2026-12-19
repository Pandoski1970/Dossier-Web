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
  /* ---------- Impronte: spirale di creste generata ---------- */
  function rng(seed) { let s = seed >>> 0; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; }
  function printPath(cx, cy, sx, sy, turns, seed) {
    const r = rng(seed); const pts = []; const phase = [r() * 6, r() * 6, r() * 6];
    const steps = turns * 90;
    for (let i = 0; i <= steps; i++) {
      const t = i / 90 * Math.PI * 2 / 1; const rad = 3 + (t / (Math.PI * 2)) * 6.2;
      const w = 1 + .06 * Math.sin(t * 3 + phase[0]) + .04 * Math.sin(t * 5 + phase[1]);
      const x = cx + Math.cos(t) * rad * sx * w + Math.sin(t * .5 + phase[2]) * 1.2;
      const y = cy + Math.sin(t) * rad * sy * w;
      pts.push(x.toFixed(1) + ' ' + y.toFixed(1));
    }
    return 'M' + pts.join(' L');
  }
  function addPath(parent, d, attrs) {
    const p = document.createElementNS(NS, 'path'); p.setAttribute('d', d);
    Object.keys(attrs || {}).forEach(k => p.setAttribute(k, attrs[k])); parent.appendChild(p); return p;
  }
  // confronto di impronte: la stessa impronta, a sinistra come traccia impolverata, a destra come riferimento
  const cl = $('#cmpL'), cr = $('#cmpR');
  if (cl && cr) {
    addPath(cl, printPath(106, 122, 1.1, 1.45, 13, 7), { 'stroke-width': '2.2' });
    addPath(cr, printPath(294, 122, 1.1, 1.45, 13, 7), {});
    const pts = [[-30, -36], [24, -12], [-8, 40], [40, 36], [-46, 12]];
    const lg = $('#cmpLines');
    pts.forEach((p, i) => {
      const l = document.createElementNS(NS, 'line');
      l.setAttribute('x1', 106 + p[0]); l.setAttribute('y1', 122 + p[1]); l.setAttribute('x2', 294 + p[0]); l.setAttribute('y2', 122 + p[1]);
      l.setAttribute('stroke', '#d3133b'); l.setAttribute('stroke-width', '.9'); l.setAttribute('stroke-dasharray', '3 3'); l.setAttribute('opacity', '.8'); lg.appendChild(l);
      [106, 294].forEach(cx => {
        const g = document.createElementNS(NS, 'g');
        const c = document.createElementNS(NS, 'circle'); c.setAttribute('cx', cx + p[0]); c.setAttribute('cy', 122 + p[1]); c.setAttribute('r', 8); c.setAttribute('fill', '#0d0e12'); c.setAttribute('fill-opacity', '.6'); c.setAttribute('stroke', '#d3133b'); c.setAttribute('stroke-width', '1.5');
        const t = document.createElementNS(NS, 'text'); t.setAttribute('x', cx + p[0]); t.setAttribute('y', 122 + p[1] + 3); t.setAttribute('text-anchor', 'middle'); t.setAttribute('fill', '#fff'); t.setAttribute('font-size', '8'); t.setAttribute('font-family', 'DM Mono,monospace'); t.textContent = i + 1;
        g.appendChild(c); g.appendChild(t); lg.appendChild(g);
      });
    });
  }
  // striature sui due proiettili: le stesse righe, con qualche differenza a destra
  const sl = $('#striL'), sr = $('#striR');
  if (sl && sr) {
    const r = rng(21);
    for (let i = 0; i < 70; i++) {
      const x0 = 100 + r() * 200, w = .5 + r() * 2.1, o = .25 + r() * .65, slope = (r() - .5) * .12, jit = r() < .3 ? (r() - .5) * 3 : 0;
      [[sl, 0], [sr, jit]].forEach(pair => {
        const l = document.createElementNS(NS, 'line');
        l.setAttribute('x1', x0 + pair[1] - slope * 100); l.setAttribute('y1', 28); l.setAttribute('x2', x0 + pair[1] + slope * 100); l.setAttribute('y2', 228);
        l.setAttribute('stroke-width', w.toFixed(2)); l.setAttribute('opacity', o.toFixed(2)); pair[0].appendChild(l);
      });
    }
  }
  // sezione della canna e proiettile
  const lands = $('#lands'), grooves = $('#bulletGrooves');
  if (lands && grooves) {
    for (let k = 0; k < 6; k++) {
      const ang = k * 60;
      const rc = document.createElementNS(NS, 'rect'); rc.setAttribute('x', -9); rc.setAttribute('y', -47); rc.setAttribute('width', 18); rc.setAttribute('height', 9); rc.setAttribute('transform', 'rotate(' + ang + ')'); lands.appendChild(rc);
      const ln = document.createElementNS(NS, 'line'); const a = (ang + 30) * Math.PI / 180;
      ln.setAttribute('x1', 30 * Math.sin(a)); ln.setAttribute('y1', -30 * Math.cos(a)); ln.setAttribute('x2', 40 * Math.sin(a)); ln.setAttribute('y2', -40 * Math.cos(a)); grooves.appendChild(ln);
    }
  }
  // elettroferogramma STR (schema)
  const ep = $('#epg');
  if (ep) {
    const rows = [['#4aa3ff', 52, ['D3S1358', 'vWA', 'FGA']], ['#4fd18c', 92, ['D8S1179', 'D21S11', 'D18S51']], ['#e8e0a8', 132, ['D5S818', 'D13S317', 'D7S820']], ['#ff6b7a', 172, ['TH01', 'D16S539', 'CSF1PO']]];
    const r = rng(5);
    function peak(x, h) { const pts = []; for (let dx = -9; dx <= 9; dx += 1.5) pts.push((x + dx).toFixed(1) + ' ' + (-h * Math.exp(-dx * dx / 10)).toFixed(1)); return pts; }
    rows.forEach((row, ri) => {
      const g = document.createElementNS(NS, 'g'); g.setAttribute('transform', 'translate(0 ' + row[1] + ')');
      let d = 'M20 0'; const labels = [];
      row[2].forEach((name, li) => {
        const x0 = 38 + li * 116, a1 = x0 + 8, a2 = x0 + 8 + 16 + Math.round(r() * 22), h1 = 22 + r() * 12, h2 = 20 + r() * 14;
        d += ' L' + (a1 - 11) + ' 0'; peak(a1, h1).forEach(p => d += ' L' + p); d += ' L' + (a1 + 11) + ' 0 L' + (a2 - 11) + ' 0'; peak(a2, h2).forEach(p => d += ' L' + p); d += ' L' + (a2 + 11) + ' 0';
        labels.push([x0 - 2, name]);
      });
      d += ' L380 0';
      const base = document.createElementNS(NS, 'line'); base.setAttribute('x1', 20); base.setAttribute('x2', 380); base.setAttribute('y1', 0); base.setAttribute('y2', 0); base.setAttribute('stroke', row[0]); base.setAttribute('stroke-opacity', '.25'); g.appendChild(base);
      addPath(g, d, { stroke: row[0], 'stroke-width': '1.4', fill: row[0], 'fill-opacity': '.18', 'stroke-linejoin': 'round' });
      labels.forEach(l => { const t = document.createElementNS(NS, 'text'); t.setAttribute('x', l[0]); t.setAttribute('y', 10); t.setAttribute('fill', row[0]); t.setAttribute('font-size', '6.5'); t.setAttribute('font-family', 'DM Mono,monospace'); t.setAttribute('opacity', '.9'); t.textContent = l[1]; g.appendChild(t); });
      ep.appendChild(g);
    });
    const tb = $('#alleleTable'); const loci = ['D3S1358', 'vWA', 'FGA', 'D8S1179', 'D21S11', 'TH01'], al = ['15/17', '16/18', '21/24', '13/14', '29/31', '6/9.3'];
    ['REPERTO', 'CAMPIONE'].forEach((lab, ri) => {
      const y = 204 + ri * 14; const t = document.createElementNS(NS, 'text'); t.setAttribute('x', 16); t.setAttribute('y', y); t.setAttribute('fill', '#8fd6d0'); t.textContent = lab; tb.appendChild(t);
      al.forEach((a, i) => { const tt = document.createElementNS(NS, 'text'); tt.setAttribute('x', 86 + i * 50); tt.setAttribute('y', y); tt.setAttribute('fill', '#e5fbf8'); tt.textContent = a; tb.appendChild(tt); });
    });
    for (let i = 0; i < 6; i++) { const ck = document.createElementNS(NS, 'text'); ck.setAttribute('x', 86 + i * 50 + 18); ck.setAttribute('y', 232); ck.setAttribute('fill', '#4fd18c'); ck.textContent = '✓'; tb.appendChild(ck); }
  }
  /* ---------- Pistola esplosa ---------- */
  const gun = $('#gun');
  if (gun) {
    const PARTS = {
      slide: ['01', 'Carrello', 'Scorre all\'indietro a ogni colpo e porta con sé l\'estrattore: sul bossolo lascia segni di estrazione e di espulsione che si possono confrontare.', 'Slide', 'It travels back with every shot and carries the extractor: on the casing it leaves extraction and ejection marks that can be compared.'],
      barrel: ['02', 'Canna', 'All\'interno ha rigature elicoidali che imprimono striature uniche sul proiettile. È la base del confronto balistico.', 'Barrel', 'Inside it has helical rifling that stamps unique striations on the bullet. It is the basis of ballistic comparison.'],
      spring: ['03', 'Molla di recupero', 'Riporta il carrello in posizione. Per chi indaga è soprattutto un componente da inventariare e fotografare insieme agli altri.', 'Recoil spring', 'Returns the slide to position. For investigators it is mostly a part to inventory and photograph with the others.'],
      frame: ['04', 'Fusto', 'Porta il numero di matricola: permette di risalire a produttore, vendita e proprietari. Anche se è stato limato, il laboratorio può farlo riemergere.', 'Frame', 'Carries the serial number: it leads back to the maker, the sale and the owners. Even if it was filed off, the lab can often bring it back.'],
      hammer: ['05', 'Cane e percussore', 'Colpisce l\'innesco: sul fondello del bossolo resta l\'impronta del percussore, caratteristica dell\'arma.', 'Hammer and firing pin', 'Strikes the primer: the firing-pin impression left on the base of the casing is characteristic of the weapon.'],
      trigger: ['06', 'Grilletto', 'Sulle superfici lisce possono restare impronte o materiale biologico: si repertano per primi, prima di maneggiare l\'arma.', 'Trigger', 'Smooth surfaces can hold prints or biological material: they are collected first, before the weapon is handled.'],
      magazine: ['07', 'Caricatore', 'Confrontare cartucce e bossoli con la capacità del caricatore aiuta a stimare quanti colpi sono stati sparati.', 'Magazine', 'Comparing cartridges and casings with the magazine capacity helps estimate how many shots were fired.'],
      cartridges: ['08', 'Cartucce e bossoli', 'Sulla scena si segnano con i segnaposto gialli e si fotografano con una scala, prima di essere raccolti uno a uno.', 'Cartridges and casings', 'At the scene they are flagged with yellow markers and photographed with a scale before being collected one by one.'],
      stop: ['10', 'Fermo del carrello', 'Tiene il carrello arretrato quando il caricatore è vuoto: la sua posizione, trovata sulla scena, aiuta a capire se l\'arma era scarica.', 'Slide stop', 'Holds the slide back when the magazine is empty: its position, found at the scene, helps show whether the weapon was out of ammunition.'],
      pin: ['11', 'Percussore ed estrattore', 'Il percussore lascia un segno circolare sull\'innesco; estrattore ed espulsore segnano il bordo del bossolo: tre firme in un solo meccanismo.', 'Firing pin and extractor', 'The firing pin leaves a round mark on the primer; extractor and ejector mark the rim of the casing: three signatures from a single mechanism.'],
      grip: ['09', 'Guancette', 'Texture e bordi trattengono impronte e DNA da contatto: il laboratorio li analizza con polveri e reagenti.', 'Grip panels', 'Texture and edges hold prints and touch DNA: the lab examines them with powders and reagents.']
    };
    const pn = id => I18N.t(PARTS[id][1], PARTS[id][3]), pt = id => I18N.t(PARTS[id][2], PARTS[id][4]);
    let currentPart = null;
    const list = $('#partList'), note = $('#partNote'), range = $('#explode');
    const order = ['slide', 'barrel', 'spring', 'frame', 'hammer', 'trigger', 'magazine', 'cartridges', 'grip', 'stop', 'pin'];
    function renderParts() {
      list.innerHTML = '';
      order.forEach(id => {
        const li = document.createElement('li');
        li.innerHTML = '<button type="button" data-p="' + id + '"><b>' + PARTS[id][0] + '</b>' + esc(pn(id)) + '</button>';
        list.appendChild(li);
      });
      $$('button', list).forEach(b => {
        b.addEventListener('pointerenter', () => activate(b.dataset.p));
        b.addEventListener('focus', () => activate(b.dataset.p));
        b.addEventListener('click', () => { activate(b.dataset.p); if (+range.value < 60) { range.value = 100; setK(1); } });
      });
      activate(currentPart);
    }
    function activate(id) {
      $$('.part', gun).forEach(p => p.classList.toggle('active', p.dataset.part === id));
      $$('button', list).forEach(b => b.classList.toggle('active', b.dataset.p === id));
      gun.classList.toggle('has-active', !!id);
      currentPart = id;
      if (id) note.innerHTML = '<b>' + PARTS[id][0] + ' · ' + esc(pn(id)) + '</b>' + esc(pt(id));
      else note.innerHTML = '<b>' + esc(I18N.t('Passa su un componente', 'Hover over a part')) + '</b>' + esc(I18N.t('Sposta il cursore, o tocca un numero, per leggere che cosa racconta quel pezzo a chi indaga.', 'Move the cursor, or tap a number, to read what that piece tells investigators.'));
    }
    $$('.part', gun).forEach(p => {
      const id = p.dataset.part;
      p.addEventListener('pointerenter', () => activate(id));
      p.addEventListener('focus', () => activate(id));
      p.addEventListener('click', () => activate(id));
      p.setAttribute('role', 'button');
    });
    gun.addEventListener('pointerleave', () => activate(null));
    function setK(k) { gun.style.setProperty('--k', k); }
    renderParts();
    document.addEventListener('dossier:lang', renderParts);
    range.addEventListener('input', () => { gun.classList.add('dragging'); setK(range.value / 100); });
    range.addEventListener('change', () => gun.classList.remove('dragging'));
    // si apre da solo la prima volta che la tavola entra nello schermo
    let interacted = false;
    range.addEventListener('input', () => { interacted = true; });
    const bp = $('#blueprint');
    new IntersectionObserver((es, o) => es.forEach(e => {
      if (e.isIntersecting) { o.disconnect(); if (!reduce) setTimeout(() => { if (!interacted) { range.value = 100; setK(1); } }, 500); }
    }), { threshold: .2 }).observe(bp);
  }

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
  const xr = $('#xray'); if (xr) xr.addEventListener('change', () => $('#gun').classList.toggle('xray', xr.checked));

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
