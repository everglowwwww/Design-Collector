import { createCandidate } from './hero-candidates.mjs';
const preference=matchMedia('(prefers-reduced-motion: reduce)'),pauseControl=document.querySelector('.pause');let paused=false;
const entries=[...document.querySelectorAll('.scene')].map(host=>({host,visible:false,scene:createCandidate(host,host.dataset.scene)}));
function update(){pauseControl.disabled=preference.matches;pauseControl.title=preference.matches?'已遵循系统减少动态效果设置':'';entries.forEach(e=>e.scene?.setPaused(paused||preference.matches||document.hidden||!e.visible));}
const observer=new IntersectionObserver(changes=>{changes.forEach(change=>{entries.find(e=>e.host===change.target).visible=change.isIntersecting;});update();});entries.forEach(e=>observer.observe(e.host));
document.querySelector('.pause').addEventListener('click',event=>{paused=!paused;event.target.setAttribute('aria-pressed',String(paused));event.target.textContent=paused?'继续动效':'暂停动效';update();});
const articles=[...document.querySelectorAll('article')];let selected=0;
function expand(index){selected=index;document.body.classList.add('is-expanded');articles.forEach((a,i)=>a.classList.toggle('is-selected',i===index));document.querySelector('.view-toggle').textContent='三项对比';history.replaceState(null,'','?option='+articles[index].dataset.option);}
articles.forEach((a,i)=>a.querySelector('button').addEventListener('click',()=>expand(i)));
document.querySelectorAll('[data-show]').forEach(button=>button.addEventListener('click',()=>expand(Number(button.dataset.show))));
document.querySelector('.view-toggle').addEventListener('click',event=>{if(document.body.classList.contains('is-expanded')){document.body.classList.remove('is-expanded');event.target.textContent='整屏比较';history.replaceState(null,'',location.pathname);}else expand(selected);});
const option=new URLSearchParams(location.search).get('option');if(['A','B','C'].includes(option))expand(['A','B','C'].indexOf(option));
preference.addEventListener('change',update);document.addEventListener('visibilitychange',update);
window.addEventListener('keydown',event=>{if(document.body.classList.contains('is-expanded')&&['ArrowLeft','ArrowRight'].includes(event.key)){event.preventDefault();expand((selected+(event.key==='ArrowRight'?1:2))%3);}});
window.addEventListener('pagehide',event=>{if(event.persisted){entries.forEach(e=>e.scene?.setPaused(true));return;}observer.disconnect();entries.forEach(e=>e.scene?.dispose());});
window.addEventListener('pageshow',event=>{if(event.persisted)update();});
