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
  const sections = ['schermate', 'metodo', 'laboratorio', 'fonti', 'scopri'].map(id => document.getElementById(id));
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
      if (entry.isIntersecting && entry.target.matches('.sec-head')) {
        entry.target.classList.add('entered');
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
  // impronte nascoste sotto la luce UV
  const uvg = $('#uvPrints');
  if (uvg) {
    [[110, 210, .55, 4, -14], [400, 300, .62, 9, 18], [250, 70, .42, 12, 6], [440, 90, .38, 5, -30]].forEach(a => {
      const g = document.createElementNS(NS, 'g');
      g.setAttribute('transform', 'translate(' + a[0] + ' ' + a[1] + ') rotate(' + a[4] + ') scale(' + a[2] + ')');
      addPath(g, printPath(0, 0, 1.05, 1.4, 9, a[3]), { 'stroke-width': '2.2' });
      uvg.appendChild(g);
    });
  }

  /* ---------- Torcia UV ---------- */
  const desk = $('#desk');
  if (desk) {
    let auto = !reduce, touched = false, t0 = performance.now();
    function setPos(x, y) { desk.style.setProperty('--mx', x + 'px'); desk.style.setProperty('--my', y + 'px'); }
    function center() { const r = desk.getBoundingClientRect(); setPos(r.width * .5, r.height * .46); return r; }
    center();
    function move(e) {
      const r = desk.getBoundingClientRect(); const p = e.touches ? e.touches[0] : e;
      setPos(p.clientX - r.left, p.clientY - r.top);
      if (!touched) { touched = true; auto = false; desk.classList.add('touched'); }
    }
    desk.addEventListener('pointermove', move);
    desk.addEventListener('touchmove', move, { passive: true });
    let frame;
    function sweep(t) {
      if (!auto) return;
      const k = (t - t0) / 1000;
      setPos(desk.clientWidth * (.5 + .32*Math.sin(k*.7)),desk.clientHeight * (.46 + .27*Math.cos(k*.55)));
      frame = requestAnimationFrame(sweep);
    }
    new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (entry.isIntersecting && auto) frame = requestAnimationFrame(sweep);
    }).observe(desk);
    addEventListener('resize', () => { if (!touched) center(); });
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
  let curEv = order2[0];
  function selectEv(id, focus) {
    if (order2.indexOf(id) < 0) return;
    curEv = id;
    tabs.forEach(t => { const on = t.dataset.ev === id; t.classList.toggle('on', on); t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; if (on && focus) t.focus(); });
    markers.forEach(m => m.classList.toggle('on', m.dataset.ev === id));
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
    m.addEventListener('click', () => { selectEv(m.dataset.ev); const v = $('#viewer'); if (v && innerWidth < 1020) v.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); });
    m.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); m.click(); } });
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
