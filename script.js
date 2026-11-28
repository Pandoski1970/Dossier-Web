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
