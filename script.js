const toggle=document.querySelector('.menu-toggle');
const nav=document.querySelector('.navigation');
toggle?.addEventListener('click',()=>{
  const open=nav.classList.toggle('open');
  toggle.setAttribute('aria-expanded',String(open));
  toggle.setAttribute('aria-label',open?'Chiudi menu':'Apri menu');
});
nav?.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{
  nav.classList.remove('open');
  toggle?.setAttribute('aria-expanded','false');
}));
const items=document.querySelectorAll('.hero-copy,.hero-art,.section,.statement-inner,.tool-row,.screen,.principles,.cta-box');
if('IntersectionObserver'in window){
  const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
    if(entry.isIntersecting){entry.target.classList.add('visible');observer.unobserve(entry.target);}
  }),{threshold:.1});
  items.forEach(el=>{el.classList.add('reveal');observer.observe(el);});
}else items.forEach(el=>el.classList.add('visible'));

// Keep navigation state subtle and useful while scrolling.
const navLinks=[...document.querySelectorAll('.navigation a[href^="#"]')];
const sections=navLinks.map(link=>document.querySelector(link.getAttribute('href'))).filter(Boolean);
if('IntersectionObserver'in window && sections.length){
  const activeObserver=new IntersectionObserver(entries=>{
    entries.forEach(entry=>{
      if(entry.isIntersecting){
        navLinks.forEach(link=>{
          const active=link.getAttribute('href')==='#'+entry.target.id;
          link.classList.toggle('is-active',active);
        });
      }
    });
  },{rootMargin:'-25% 0px -65% 0px'});
  sections.forEach(section=>activeObserver.observe(section));
}
document.querySelectorAll('.screen img').forEach(img=>{
  img.addEventListener('error',()=>{img.closest('.screen')?.classList.add('image-unavailable')},{once:true});
});


// Accessible case-file and map previews.
(() => {
  const triggers = [...document.querySelectorAll('[data-open-dialog]')];
  const backdrops = [...document.querySelectorAll('.dialog-backdrop')];
  let lastTrigger = null;

  const closeDialog = (backdrop) => {
    if (!backdrop) return;
    backdrop.hidden = true;
    document.body.classList.remove('dialog-open');
    if (lastTrigger && typeof lastTrigger.focus === 'function') lastTrigger.focus();
  };

  const openDialog = (id, trigger) => {
    const backdrop = document.getElementById(id);
    if (!backdrop) return;
    lastTrigger = trigger || document.activeElement;
    backdrops.forEach(item => { item.hidden = true; });
    backdrop.hidden = false;
    document.body.classList.add('dialog-open');
    backdrop.querySelector('.detail-dialog')?.focus();
  };

  triggers.forEach(trigger => {
    trigger.addEventListener('click', () => openDialog(trigger.dataset.openDialog, trigger));
    trigger.addEventListener('keydown', event => {
      if ((event.key === 'Enter' || event.key === ' ') && trigger.tagName !== 'BUTTON' && trigger.tagName !== 'A') {
        event.preventDefault();
        openDialog(trigger.dataset.openDialog, trigger);
      }
    });
  });

  backdrops.forEach(backdrop => {
    backdrop.addEventListener('click', event => {
      if (event.target === backdrop || event.target.closest('.dialog-close')) closeDialog(backdrop);
    });
  });

  document.addEventListener('keydown', event => {
    const active = backdrops.find(item => !item.hidden);
    if (!active) return;
    if (event.key === 'Escape') closeDialog(active);
    if (event.key === 'Tab') {
      const focusable = [...active.querySelectorAll('button,[href],[tabindex]:not([tabindex="-1"])')];
      if (!focusable.length) return;
      const first = focusable[0], last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }
  });
})();


// Interactive archive filters and synchronized map pins/place selectors.
(() => {
  const cards = [...document.querySelectorAll('[data-case-card]')];
  const search = document.getElementById('case-search');
  const filters = [...document.querySelectorAll('[data-case-filter]')];
  const count = document.getElementById('case-result-count');
  const empty = document.getElementById('case-empty');
  const selection = document.getElementById('case-selection');
  let activeFilter = 'all';

  const updateCases = () => {
    const query = (search?.value || '').trim().toLocaleLowerCase('it');
    let visible = 0;
    cards.forEach(card => {
      const matchesStatus = activeFilter === 'all' || card.dataset.status === activeFilter;
      const matchesText = !query || card.dataset.search.includes(query);
      const show = matchesStatus && matchesText;
      card.hidden = !show;
      if (show) visible++;
    });
    if (count) count.textContent = `${visible} ${visible === 1 ? 'RISULTATO' : 'RISULTATI'}`;
    if (empty) empty.hidden = visible !== 0;
  };
  search?.addEventListener('input', updateCases);
  filters.forEach(button => button.addEventListener('click', () => {
    activeFilter = button.dataset.caseFilter;
    filters.forEach(item => {
      const active = item === button;
      item.classList.toggle('active', active);
      item.setAttribute('aria-pressed', String(active));
    });
    updateCases();
  }));
  cards.forEach(card => card.addEventListener('click', () => {
    cards.forEach(item => item.classList.toggle('selected', item === card));
    const title = card.querySelector('h3')?.textContent || 'Fascicolo';
    const location = card.querySelector('p')?.textContent || '';
    if (selection) selection.textContent = `${title} — ${location}`;
  }));

  const mapCases = {
    memphis: ['Memphis', 'Assassinio di Martin Luther King', '1968 · USA · Omicidi'],
    firenze: ['Firenze', 'Il Mostro di Firenze', '1968 · Italia · Serial killer'],
    capaci: ['Capaci', 'Strage di Capaci', '1992 · Italia · Criminalità organizzata'],
    roma: ['Roma', 'Rapimento e omicidio di Aldo Moro', '1978 · Italia · Terrorismo']
  };
  const mapSelection = document.getElementById('map-selection');
  const choosePlace = key => {
    const item = mapCases[key];
    if (!item) return;
    document.querySelectorAll('[data-map-pin]').forEach(pin => pin.classList.toggle('selected', pin.dataset.mapPin === key));
    document.querySelectorAll('[data-map-place]').forEach(place => place.classList.toggle('selected', place.dataset.mapPlace === key));
    if (mapSelection) mapSelection.innerHTML = `<strong>${item[0]}</strong><span>${item[1]}</span><small>${item[2]}</small>`;
  };
  document.querySelectorAll('[data-map-pin]').forEach(pin => {
    pin.addEventListener('click', () => choosePlace(pin.dataset.mapPin));
    pin.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); choosePlace(pin.dataset.mapPin); }
    });
  });
  document.querySelectorAll('[data-map-place]').forEach(place => {
    place.addEventListener('click', () => choosePlace(place.dataset.mapPlace));
  });
})();
