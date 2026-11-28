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
