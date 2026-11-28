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
