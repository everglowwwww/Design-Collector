export function setupProductSections() {
  const removers=[];const on=(node,type,fn)=>{node.addEventListener(type,fn);removers.push(()=>node.removeEventListener(type,fn));};
  const nav=document.querySelector('#product-nav'),menu=document.querySelector('.menu-toggle');
  const menuOpen=()=>menu.getAttribute('aria-expanded')==='true';
  function closeMenu(){menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','展开产品导航');nav.classList.remove('is-open');}
  on(menu,'click',()=>{const open=!menuOpen();menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'收起产品导航':'展开产品导航');nav.classList.toggle('is-open',open);});
  on(document,'click',e=>{if(menuOpen()&&!nav.contains(e.target)&&!menu.contains(e.target))closeMenu();});
  on(document,'keydown',e=>{if(e.key==='Escape'&&menuOpen()){closeMenu();menu.focus();}});
  nav.querySelectorAll('a').forEach(link=>on(link,'click',closeMenu));
  const desktop=matchMedia('(min-width:851px)');on(desktop,'change',closeMenu);
  const navLinks=[...nav.querySelectorAll('a')];const visible=new Map();
  const observer=new IntersectionObserver(entries=>{entries.forEach(e=>visible.set(e.target.id,e.isIntersecting?e.intersectionRatio:0));let id=null,ratio=0;for(const[key,value]of visible){if(value>ratio){id=key;ratio=value;}}navLinks.forEach(a=>{if(a.hash==='#'+id)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');});},{rootMargin:'-15% 0px -45% 0px',threshold:[0,.1,.3,.5]});
  navLinks.forEach(a=>{const target=document.querySelector(a.hash);if(target)observer.observe(target);});

  return{dispose(){removers.forEach(fn=>fn());observer.disconnect();}};
}
