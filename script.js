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
  const CASES = window.DOSSIER_CASES || [];

  /* ---------- Menu ---------- */
  const toggle = $('.menu-toggle'), nav = $('#nav');
  toggle.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(open));
  });
  $$('#nav a').forEach(a => a.addEventListener('click', () => { nav.classList.remove('open'); toggle.setAttribute('aria-expanded', 'false'); }));

  /* ---------- Progresso di lettura + voce di menu attiva ---------- */
  const bar = $('#progress');
  const sections = ['esperienza', 'archivio', 'laboratorio', 'bacheca', 'stili', 'fonti', 'scopri'].map(id => document.getElementById(id));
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
  }), { threshold: .14, rootMargin: '0px 0px -40px 0px' });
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

  /* ---------- Nastri e ticker ---------- */
  const tapeText = 'SCENA DEL CRIMINE — NON OLTREPASSARE — DOSSIER — ';
  [$('#tapeRun1'), $('#tapeRun2')].forEach(el => { if (el) el.innerHTML = Array(14).fill('<span>' + tapeText + '</span>').join(''); });
  const cats = [['Omicidi', 42], ['Terrorismo', 29], ['Casi giudiziari', 24], ['Serial killer', 22], ['Misteri irrisolti', 16], ['Criminalità organizzata', 15], ['Persone scomparse', 11], ['Rapimenti', 6], ['Truffe celebri', 6], ['Cold case', 2]];
  function renderTicker() { const tk = cats.map(c => '<span>' + I18N.ticker(c[0]) + '<em>' + c[1] + '</em></span><b>✳</b>').join(''); $('#tickerRun').innerHTML = tk + tk; }
  renderTicker(); document.addEventListener('dossier:lang', renderTicker);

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
  // grande impronta di laboratorio
  const lp = $('#labPrintG');
  if (lp) {
    addPath(lp, printPath(200, 120, 1.05, 1.4, 14, 7), { class: 'ridge', 'stroke-width': '1.6' });
    const mg = $('#labMinutiae');
    [[160, 90, '1'], [236, 150, '2'], [198, 188, '3']].forEach(m => {
      const c = document.createElementNS(NS, 'circle');
      c.setAttribute('cx', m[0]); c.setAttribute('cy', m[1]); c.setAttribute('r', 8); c.setAttribute('fill', 'none'); c.setAttribute('stroke', '#d3133b'); c.setAttribute('stroke-width', '1.6');
      const t = document.createElementNS(NS, 'text'); t.setAttribute('x', +m[0] + 12); t.setAttribute('y', +m[1] - 8); t.setAttribute('fill', '#ff8fa3'); t.setAttribute('font-size', '9'); t.setAttribute('font-family', 'DM Mono,monospace'); t.textContent = m[2];
      mg.appendChild(c); mg.appendChild(t);
    });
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

  /* ---------- Gel del DNA ---------- */
  const gl = $('#gelLanes');
  if (gl) {
    const lanes = [96, 148, 200, 252, 304];
    const bands = { 96: [60, 84, 104, 126, 150, 172], 148: [78, 118, 150], 200: [78, 104, 150, 172], 252: [78, 118, 150], 304: [] };
    lanes.forEach(x => {
      const w = document.createElementNS(NS, 'rect'); w.setAttribute('x', x - 14); w.setAttribute('y', 54); w.setAttribute('width', 28); w.setAttribute('height', 8); w.setAttribute('fill', '#06191a'); w.setAttribute('stroke', '#2d6f6f'); gl.appendChild(w);
      (bands[x] || []).forEach((y, i) => {
        const b = document.createElementNS(NS, 'rect'); b.setAttribute('x', x - 12); b.setAttribute('y', y + 8); b.setAttribute('width', 24); b.setAttribute('height', 4); b.setAttribute('rx', 2);
        b.setAttribute('fill', x === 96 ? '#7df9ff' : '#9ff2c6'); b.setAttribute('filter', 'url(#bglow)'); b.setAttribute('opacity', '.9');
        b.setAttribute('class', 'band-glow'); b.style.animationDelay = (i * .3) + 's'; gl.appendChild(b);
        const b2 = b.cloneNode(); b2.removeAttribute('filter'); b2.removeAttribute('class'); b2.setAttribute('height', 2.4); b2.setAttribute('y', y + 8.8); b2.setAttribute('fill', '#eafffb'); gl.appendChild(b2);
      });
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
    (function loop(t) {
      if (auto) {
        const r = desk.getBoundingClientRect(), k = (t - t0) / 1000;
        setPos(r.width * (.5 + .3 * Math.sin(k * .7)), r.height * (.46 + .26 * Math.sin(k * .5 + 1)));
      }
      requestAnimationFrame(loop);
    })(t0);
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
      grip: ['09', 'Guancette', 'Texture e bordi trattengono impronte e DNA da contatto: il laboratorio li analizza con polveri e reagenti.', 'Grip panels', 'Texture and edges hold prints and touch DNA: the lab examines them with powders and reagents.']
    };
    const pn = id => I18N.t(PARTS[id][1], PARTS[id][3]), pt = id => I18N.t(PARTS[id][2], PARTS[id][4]);
    let currentPart = null;
    const list = $('#partList'), note = $('#partNote'), range = $('#explode');
    const order = ['slide', 'barrel', 'spring', 'frame', 'hammer', 'trigger', 'magazine', 'cartridges', 'grip'];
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
    const bp = $('#blueprint');
    new IntersectionObserver((es, o) => es.forEach(e => {
      if (e.isIntersecting) { o.disconnect(); if (!reduce) setTimeout(() => { range.value = 100; setK(1); }, 650); }
    }), { threshold: .45 }).observe(bp);
  }

  /* ---------- Esploratore di fascicoli ---------- */
  const STATUS_L = s => I18N.status(s);
  const grid = $('#caseGrid');
  let statusFilter = 'all', query = '';
  function norm(s) { return String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }
  const en = () => I18N.lang === 'en';
  const L = {
    title: c => en() ? (c.titleEN || c.title) : c.title,
    sub: c => en() ? (c.subtitleEN || c.subtitle) : c.subtitle,
    sum: c => en() ? (c.summaryEN || c.summary) : c.summary,
    story: c => en() ? (c.storyEN || c.summaryEN || c.summary) : (c.story || c.summary)
  };
  function renderCases() {
    grid.innerHTML = CASES.map(c =>
      '<button class="case reveal in" type="button" data-id="' + esc(c.id) + '" data-status="' + esc(c.status) + '" data-q="' + esc(norm([c.title, c.titleEN, c.city, c.country, I18N.country(c.country), c.year, c.category, I18N.category(c.category), c.subtitle].join(' '))) + '">' +
      '<div class="meta"><span>' + c.year + ' · ' + esc(I18N.country(c.country)) + '</span><span>' + esc(I18N.category(c.category)) + '</span></div>' +
      '<h3>' + esc(L.title(c)) + '</h3><p>' + esc(L.sum(c)) + '</p>' +
      '<div class="foot"><span class="badge"><i></i>' + STATUS_L(c.status) + '</span><span>' + esc(I18N.city(c.city)) + ' ↗</span></div></button>'
    ).join('');
    $$('.case', grid).forEach((b, i) => { b.style.transitionDelay = (i % 3) * .06 + 's'; b.addEventListener('click', () => openCase(b.dataset.id)); });
    filterCases();
  }
  function filterCases() {
    let shown = 0;
    $$('.case', grid).forEach(b => {
      const ok = (statusFilter === 'all' || b.dataset.status === statusFilter) && (!query || b.dataset.q.indexOf(query) > -1);
      b.classList.toggle('hide', !ok); if (ok) shown++;
    });
    $('#caseEmpty').classList.toggle('show', shown === 0);
  }
  function renderChips() {
    const counts = { all: CASES.length }; CASES.forEach(c => { counts[c.status] = (counts[c.status] || 0) + 1; });
    const wrap = $('#statusChips');
    wrap.innerHTML = ['all', 'risolto', 'irrisolto', 'cold'].filter(k => counts[k]).map(k =>
      '<button class="chip" type="button" data-f="' + k + '" aria-pressed="' + (k === statusFilter) + '">' + (k === 'all' ? I18N.t('Tutti', 'All') : STATUS_L(k)) + '<small>' + counts[k] + '</small></button>').join('');
    $$('.chip', wrap).forEach(ch => ch.addEventListener('click', () => {
      statusFilter = ch.dataset.f; $$('.chip', wrap).forEach(x => x.setAttribute('aria-pressed', String(x === ch))); filterCases();
    }));
  }
  if (grid) {
    renderCases(); renderChips();
    document.addEventListener('dossier:lang', () => { renderCases(); renderChips(); });
    $('#caseSearch').addEventListener('input', e => { query = norm(e.target.value.trim()); filterCases(); });
  }

  /* ---------- Scheda fascicolo ---------- */
  const sheet = $('#sheet');
  function openCase(id) {
    const c = CASES.find(x => x.id === id); if (!c || !sheet.showModal) return;
    const stampCls = c.status === 'risolto' ? 'green' : (c.status === 'cold' ? 'blue' : (c.status === 'incorso' ? 'amber' : ''));
    $('#sheetKicker').textContent = I18N.t('FASCICOLO ', 'FILE ') + c.id;
    $('#sheetTitle').textContent = L.title(c);
    $('#sheetSub').textContent = [I18N.city(c.city), I18N.country(c.country), c.year].join(' · ') + (L.sub(c) ? ' — ' + L.sub(c) : '');
    const f = c.figures || {};
    let html = '<div class="stampline"><span class="stamp ' + stampCls + '">' + STATUS_L(c.status) + '</span><span class="label">' + esc(I18N.category(c.category)) + '</span></div>';
    html += '<p class="story">' + esc(L.story(c)) + '</p>';
    if (!en() && c.facts && c.facts.length) html += '<ul class="k">' + c.facts.map(x => '<li>' + esc(x) + '</li>').join('') + '</ul>';
    if (f.deaths || f.injured) {
      const loc = en() ? 'en-GB' : 'it-IT';
      html += '<div class="fig">' + (f.deaths ? '<div><strong>' + f.deaths.toLocaleString(loc) + '</strong><span>' + I18N.t('Morti', 'Dead') + '</span></div>' : '') + (f.injured ? '<div><strong>' + f.injured.toLocaleString(loc) + '</strong><span>' + I18N.t('Feriti', 'Injured') + '</span></div>' : '') + '</div>';
    }
    if (c.source && c.source.url) html += '<div class="src"><span>' + I18N.t('Fonte: ', 'Source: ') + esc(c.source.title || '') + '</span><a href="' + esc(c.source.url) + '" target="_blank" rel="noopener noreferrer">' + I18N.t('Apri la fonte ↗', 'Open the source ↗') + '</a></div>';
    $('#sheetBody').innerHTML = html;
    sheet.showModal();
  }
  $('#sheetClose').addEventListener('click', () => sheet.close());
  sheet.addEventListener('click', e => { if (e.target === sheet) sheet.close(); });

  /* ---------- Bacheca ---------- */
  const board = $('#board');
  if (board && CASES.length) {
    const picks = ['INT-MONALISA-1911', 'INT-DYATLOV-1959', 'INT-LINCOLN-1865', 'INT-GARDNER-1990', 'INT-CHRISTIE-1926', 'US-ALCATRAZ-1962'];
    const narrow = innerWidth < 700;
    const pos = narrow ? [[3, 3, -5], [52, 6, 3], [4, 33, 3], [52, 36, -3], [3, 70, -4], [52, 68, 4]] : [[6, 8, -5], [38, 4, 3], [70, 10, -3], [8, 58, 4], [40, 62, -4], [72, 56, 5]];
    const ICON = {
      'Misteri': '<circle cx="11" cy="11" r="6"/><path d="M16 16l5 5"/>',
      'Omicidi': '<path d="M5 20V9a7 7 0 0114 0v11M9 14h.01M15 14h.01M10 20v-3h4v3"/>',
      'Persone scomparse': '<path d="M12 21s-7-6.5-7-12a7 7 0 0114 0c0 5.5-7 12-7 12z"/><circle cx="12" cy="9" r="2.5"/>'
    };
    const stringsSvg = $('#strings');
    const cards = picks.map((id, i) => CASES.find(c => c.id === id)).filter(Boolean).map((c, i) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'polaroid'; b.dataset.id = c.id;
      b.style.left = pos[i][0] + '%'; b.style.top = pos[i][1] + '%'; b.style.setProperty('--r', pos[i][2] + 'deg');
      b.innerHTML = '<span class="pin"></span><div class="photo"><svg viewBox="0 0 24 24" aria-hidden="true">' + (ICON[c.category] || '<path d="M4 4h12l4 4v12H4z"/><path d="M8 12h8M8 16h6"/>') + '</svg></div><div class="cap">' + esc((t => t.length > 34 ? t.slice(0, 32) + '…' : t)(L.title(c))) + '</div><span class="yr">' + c.year + ' · ' + esc(I18N.city(c.city)) + '</span>';
      b.addEventListener('click', () => openCase(c.id));
      b._c = c; board.appendChild(b); return b;
    });
    document.addEventListener('dossier:lang', () => cards.forEach(b => { const c = b._c, t = L.title(c); $('.cap', b).textContent = t.length > 34 ? t.slice(0, 32) + '…' : t; $('.yr', b).textContent = c.year + ' · ' + I18N.city(c.city); }));
    const noteEl = document.createElement('div'); noteEl.className = 'note-it'; noteEl.style.left = narrow ? '29%' : '44%'; noteEl.style.top = narrow ? '51.5%' : '38%'; noteEl.style.setProperty('--r', '-3deg');
    noteEl.innerHTML = 'Chi? Dove?<br>Quando?<br><b>Collega i punti.</b>'; board.appendChild(noteEl);
    const paths = [];
    function center(el) { const b = board.getBoundingClientRect(), r = el.getBoundingClientRect(); return [r.left - b.left + r.width / 2, r.top - b.top + 6]; }
    function draw() {
      stringsSvg.innerHTML = ''; paths.length = 0;
      const links = []; const hub = noteEl;
      cards.forEach((c, i) => links.push([hub, c, i])); links.push([cards[0], cards[1], 10], [cards[1], cards[2], 11], [cards[3], cards[4], 12], [cards[4], cards[5], 13], [cards[0], cards[3], 14], [cards[2], cards[5], 15]);
      links.forEach(l => {
        const a = center(l[0]), b = center(l[1]); const sag = 26 + Math.abs(a[0] - b[0]) * .08;
        const p = document.createElementNS(NS, 'path');
        p.setAttribute('d', 'M' + a[0] + ' ' + a[1] + ' Q' + ((a[0] + b[0]) / 2) + ' ' + (Math.max(a[1], b[1]) + sag) + ' ' + b[0] + ' ' + b[1]);
        p._ends = [l[0], l[1]]; stringsSvg.appendChild(p); paths.push(p);
      });
    }
    draw(); addEventListener('resize', draw); document.fonts && document.fonts.ready.then(draw);
    function focusOn(el) {
      board.classList.toggle('focus', !!el);
      cards.forEach(c => c.classList.toggle('on', c === el));
      paths.forEach(p => p.classList.toggle('on', !!el && p._ends.indexOf(el) > -1));
    }
    cards.forEach(c => { c.addEventListener('pointerenter', () => focusOn(c)); c.addEventListener('focus', () => focusOn(c)); c.addEventListener('pointerleave', () => focusOn(null)); c.addEventListener('blur', () => focusOn(null)); });
    // i fili "respirano" appena la bacheca entra nello schermo
    if (!reduce) new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting) { o.disconnect(); paths.forEach((p, i) => { const L = p.getTotalLength(); p.style.strokeDasharray = L; p.style.strokeDashoffset = L; p.getBoundingClientRect(); p.style.transition = 'stroke-dashoffset 1.2s ease ' + (i * .12) + 's'; p.style.strokeDashoffset = 0; }); } }), { threshold: .3 }).observe(board);
  }

  /* ---------- Stili: standard / splatter / natale ---------- */
  const html = document.documentElement;
  function inSeason(d) { const m = d.getMonth(), g = d.getDate(); return m === 11 || (m === 0 && g <= 6); }
  function applyTheme(t, save) {
    html.setAttribute('data-theme', t);
    $$('[data-theme-pick]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.themePick === t)));
    const meta = $('meta[name="theme-color"]'); if (meta) meta.setAttribute('content', t === 'splatter' ? '#09090a' : '#0a0a0c');
    if (save) store.set('dossier-theme', t);
    if (t === 'natale') startSnow(); else stopSnow();
    if (t === 'natale') drawLights();
  }
  $$('[data-theme-pick]').forEach(b => b.addEventListener('click', () => applyTheme(b.dataset.themePick, true)));

  /* neve */
  const cv = $('#snow'); let snowOn = false, flakes = [], raf = 0;
  function sizeSnow() { cv.width = innerWidth * devicePixelRatio; cv.height = innerHeight * devicePixelRatio; }
  function startSnow() {
    if (reduce || snowOn) return; snowOn = true; sizeSnow();
    const n = Math.round(Math.min(110, innerWidth / 12)); flakes = Array.from({ length: n }, () => ({ x: Math.random(), y: Math.random(), r: .8 + Math.random() * 2.4, s: .03 + Math.random() * .07, w: Math.random() * 6.28, a: .35 + Math.random() * .55 }));
    const ctx = cv.getContext('2d'); let last = performance.now();
    (function tick(t) {
      if (!snowOn) return; const dt = Math.min(50, t - last) / 1000; last = t;
      ctx.clearRect(0, 0, cv.width, cv.height);
      flakes.forEach(f => {
        f.y += f.s * dt * 8; f.w += dt * .8; if (f.y > 1.02) { f.y = -.02; f.x = Math.random(); }
        const x = (f.x + Math.sin(f.w) * .012) * cv.width, y = f.y * cv.height;
        ctx.globalAlpha = f.a; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, f.r * devicePixelRatio, 0, 6.283); ctx.fill();
      });
      raf = requestAnimationFrame(tick);
    })(last);
  }
  function stopSnow() { snowOn = false; cancelAnimationFrame(raf); const ctx = cv.getContext('2d'); ctx.clearRect(0, 0, cv.width, cv.height); }
  addEventListener('resize', () => { if (snowOn) sizeSnow(); if (html.dataset.theme === 'natale') drawLights(); });

  /* luci */
  function drawLights() {
    const svg = $('#lights'), w = innerWidth, cols = ['#e63946', '#ffd166', '#3fbf7f', '#5aa0ff'];
    svg.setAttribute('viewBox', '0 0 ' + w + ' 34'); svg.innerHTML = '';
    const wire = document.createElementNS(NS, 'path'); wire.setAttribute('d', 'M-4 3 Q' + w / 2 + ' 34 ' + (w + 4) + ' 3'); wire.setAttribute('fill', 'none'); wire.setAttribute('stroke', '#777'); wire.setAttribute('stroke-width', '1'); svg.appendChild(wire);
    const n = Math.max(8, Math.round(w / 46));
    for (let i = 0; i < n; i++) {
      const u = (i + .5) / n, x = u * w, y = 3 + 62 * u * (1 - u);
      const c = document.createElementNS(NS, 'ellipse'); c.setAttribute('cx', x); c.setAttribute('cy', y + 6); c.setAttribute('rx', 3.4); c.setAttribute('ry', 5); c.setAttribute('fill', cols[i % 4]);
      c.style.animation = reduce ? 'none' : 'glow ' + (1.6 + (i % 4) * .4) + 's ease-in-out ' + (i * .15) + 's infinite alternate'; svg.appendChild(c);
    }
  }

  /* tema iniziale: preferenza salvata, altrimenti natale in stagione */
  const saved = store.get('dossier-theme');
  applyTheme(saved && ['standard', 'splatter', 'natale'].indexOf(saved) > -1 ? saved : (inSeason(new Date()) ? 'natale' : 'standard'), false);

  /* ---------- Icone ---------- */
  const ICONS = [['default', 'Classica', 'Classic'], ['police', 'Polizia', 'Police'], ['tape', 'Nastro giallo', 'Yellow tape'], ['splatter', 'Splatter', 'Splatter'], ['noir', 'Noir', 'Noir'], ['christmas', 'Natale', 'Christmas']];
  const row = $('#iconRow');
  if (row) {
    row.innerHTML = ICONS.map((ic, i) => '<button class="icon-btn reveal d' + (i % 3) + '" type="button" data-icon="' + ic[0] + '" aria-pressed="' + (i === 0) + '"><img src="assets/icons/' + ic[0] + '.png" alt="" width="120" height="120" loading="lazy"><span>' + ic[1] + '</span></button>').join('');
    $$('.icon-btn', row).forEach(b => { io.observe(b); b.addEventListener('click', () => {
      $$('.icon-btn', row).forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      const src = 'assets/icons/' + b.dataset.icon + '.png';
      ['#favicon', '#brandIcon', '#ctaIcon'].forEach(s => { const el = $(s); if (el) { if (el.tagName === 'LINK') el.href = src; else el.src = src; } });
    }); });
  }

  /* ---------- Lingua ---------- */
  $$('[data-lang]').forEach(b => b.addEventListener('click', () => I18N.apply(b.dataset.lang)));
  let startLang = store.get('dossier-lang');
  if (startLang !== 'it' && startLang !== 'en') startLang = /^en/i.test(navigator.language || '') ? 'en' : 'it';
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
