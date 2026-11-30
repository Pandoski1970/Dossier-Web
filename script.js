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
    $('#sheetKicker').textContent = I18N.t('FASCICOLO N. ', 'FILE NO. ') + String(CASES.indexOf(c) + 1).padStart(3, '0');
    $('#sheetTitle').textContent = L.title(c);
    $('#sheetSub').textContent = [I18N.city(c.city), I18N.country(c.country), c.year].join(' · ');
    const f = c.figures || {}, loc = en() ? 'en-GB' : 'it-IT';
    let html = '<div class="stampline"><span class="stamp ' + stampCls + '">' + STATUS_L(c.status) + '</span><span class="label">' + esc(I18N.category(c.category)) + '</span></div>';
    html += '<p class="story">' + esc(L.sum(c)) + '</p>';
    if (f.deaths || f.injured) html += '<div class="fig">' + (f.deaths ? '<div><strong>' + f.deaths.toLocaleString(loc) + '</strong><span>' + I18N.t('Morti', 'Dead') + '</span></div>' : '') + (f.injured ? '<div><strong>' + f.injured.toLocaleString(loc) + '</strong><span>' + I18N.t('Feriti', 'Injured') + '</span></div>' : '') + '</div>';
    const inside = en() ? ['Timeline', 'Map', 'People', 'Evidence', 'Sources', 'Evidence board', 'Listen'] : ['Cronologia', 'Mappa', 'Persone', 'Prove', 'Fonti', 'Bacheca', 'Ascolto'];
    html += '<div class="app-cta"><div class="row"><img src="assets/dossier-icon.png" alt="" width="56" height="56"><div><b>' + I18N.t('Il fascicolo completo è nell\'app', 'The full file is in the app') + '</b><span>' + I18N.t('Racconto per esteso, cronologia, mappa, persone, prove e bacheca: tutto in Dossier.', 'The full story, timeline, map, people, evidence and board: all in Dossier.') + '</span></div></div>' +
      '<div class="inside">' + inside.map(x => '<i>' + x + '</i>').join('') + '</div>' +
      '<a class="btn btn-red" href="dossier://case/' + esc(c.id) + '">' + I18N.t('Apri nell\'app', 'Open in the app') + ' <span>↗</span></a>' +
      '<small>' + I18N.t('Non hai ancora l\'app? È in fase di test: ', 'Don\'t have the app yet? It is being tested: ') + '<a href="#scopri" id="sheetLearn">' + I18N.t('scopri come provarla', 'find out how to try it') + '</a>.</small></div>';
    if (c.source && c.source.url) html += '<div class="src"><span>' + I18N.t('Fonte: ', 'Source: ') + esc(c.source.title || '') + '</span><a href="' + esc(c.source.url) + '" target="_blank" rel="noopener noreferrer">' + I18N.t('Apri la fonte ↗', 'Open the source ↗') + '</a></div>';
    $('#sheetBody').innerHTML = html;
    const learn = $('#sheetLearn'); if (learn) learn.addEventListener('click', () => sheet.close());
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
