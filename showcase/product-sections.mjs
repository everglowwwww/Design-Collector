import { railCSS, railSource } from './rail-demo.mjs';

export function setupProductSections() {
  const removers=[];const on=(node,type,fn)=>{node.addEventListener(type,fn);removers.push(()=>node.removeEventListener(type,fn));};
  const style=document.createElement('style');style.dataset.signalRail='';style.textContent=railCSS;document.head.append(style);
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

  function tabs(buttons,choose){
    buttons.forEach((button,i)=>{on(button,'click',()=>choose(button));on(button,'keydown',e=>{let n;if(e.key==='ArrowRight')n=(i+1)%buttons.length;if(e.key==='ArrowLeft')n=(i+buttons.length-1)%buttons.length;if(e.key==='Home')n=0;if(e.key==='End')n=buttons.length-1;if(n===undefined)return;e.preventDefault();choose(buttons[n]);buttons[n].focus();});});
  }
  const filters=[...document.querySelectorAll('[data-filter]')],tiles=[...document.querySelectorAll('.feature-tile')];
  tabs(filters,button=>{
    filters.forEach(b=>{const selected=b===button;b.setAttribute('aria-selected',String(selected));b.tabIndex=selected?0:-1;});
    tiles.forEach(tile=>tile.hidden=tile.dataset.group!==button.dataset.filter);
    document.querySelector('#featured-grid').setAttribute('aria-labelledby',button.id);
    document.querySelector('.filter-status').textContent='3 个精选'+({motion:'动态',type:'字体',interface:'交互'}[button.dataset.filter]);
  });
  const rail=[...document.querySelectorAll('.signal-rail button')];
  rail.forEach((button,i)=>{const choose=index=>rail.forEach((b,n)=>b.setAttribute('aria-pressed',String(n===index)));on(button,'click',()=>choose(i));on(button,'keydown',e=>{if(!['ArrowRight','ArrowLeft'].includes(e.key))return;e.preventDefault();const n=(i+(e.key==='ArrowRight'?1:rail.length-1))%rail.length;choose(n);rail[n].focus();});});
  const copy=document.querySelector('.copy-example'),status=document.querySelector('.copy-status');let resetTimer;
  on(copy,'click',async()=>{
    copy.disabled=true;
    try{
      if(!navigator.clipboard?.writeText)throw Error('Clipboard unavailable');
      await navigator.clipboard.writeText(railSource);copy.classList.add('is-copied');copy.querySelector('span').textContent='已复制';status.textContent='完整 HTML、样式和交互已复制，可以带去收录。';
    }catch{
      const text=document.createElement('textarea');text.value=railSource;text.style.cssText='position:fixed;left:-9999px;top:0';document.body.append(text);text.select();
      let copied=false;try{copied=document.execCommand('copy');}catch{}text.remove();
      if(copied){copy.classList.add('is-copied');copy.querySelector('span').textContent='已复制';status.textContent='完整示例已复制，可以带去收录。';}
      else{status.textContent='当前浏览器未允许复制。请在 Chrome 中打开此页后重试。';copy.querySelector('span').textContent='重试复制';}
      copy.focus({preventScroll:true});
    }finally{copy.disabled=false;clearTimeout(resetTimer);resetTimer=setTimeout(()=>{copy.classList.remove('is-copied');copy.querySelector('span').textContent='复制完整示例';},2400);}
  });
  const storage=[...document.querySelectorAll('[data-storage]')],panel=document.querySelector('#storage-panel');
  const modes={local:{title:'跟着项目走。',body:'本地编辑后，素材与收藏保存到项目 JSON。把项目一起备份或迁移，下次仍能继续。',hint:'项目文件保存 · 手动备份与同步'},browser:{title:'先体验，随时带走。',body:'在线改动保留在当前浏览器草稿中。需要换电脑时，先导出 JSON，再在本地项目中导入保存。',hint:'浏览器草稿 · 当前没有账号云同步'}};
  tabs(storage,button=>{storage.forEach(b=>{const selected=b===button;b.setAttribute('aria-selected',String(selected));b.tabIndex=selected?0:-1;});const mode=modes[button.dataset.storage];panel.setAttribute('aria-labelledby',button.id);panel.querySelector('h3').textContent=mode.title;panel.querySelector('p').textContent=mode.body;panel.querySelector('.storage-hint').lastChild.textContent=mode.hint;document.querySelector('.storage-visual').dataset.mode=button.dataset.storage;});
  return{dispose(){removers.forEach(fn=>fn());observer.disconnect();clearTimeout(resetTimer);style.remove();}};
}
