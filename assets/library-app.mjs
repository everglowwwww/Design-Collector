import { createElement, Layers3, Menu, Upload, Download, Github, Plus, Grid2x2, Heart, Folder, Link, Type, Puzzle, Sparkles, Image, Search, SearchX, HardDrive, ChevronDown, ChevronRight, ArrowUpRight, X, ImagePlus, Play, Code2, ArrowLeft, Eye, Monitor, Smartphone, RotateCcw, Maximize, Copy, Pencil, Trash2, ShieldCheck, ExternalLink, FileCode2, Save, Component } from 'lucide';
import { BUILTINS, CATEGORY_LABELS } from '../library/materials.mjs';
import { MAX_BYTES, emptyCollection, normalizeMaterial, mergeCollection } from '../library/store.mjs';
import { createPreview, materialCode, referenceCover, escape as esc } from '../library/preview.mjs';
import { ProjectCollection } from '../library/project-store.mjs';
import { compileReact, reactCodeParts } from '../library/react-compiler.mjs';
import { matchingStudy, MATERIAL_ALIASES } from '../library/collected-examples.mjs';
import { playArchiveEntry } from '../library/entry.mjs';

const ICONS = {'layers-3':Layers3,menu:Menu,upload:Upload,download:Download,github:Github,plus:Plus,'grid-2x2':Grid2x2,heart:Heart,folder:Folder,link:Link,type:Type,puzzle:Puzzle,sparkles:Sparkles,image:Image,search:Search,'search-x':SearchX,'hard-drive':HardDrive,'chevron-down':ChevronDown,'chevron-right':ChevronRight,'arrow-up-right':ArrowUpRight,x:X,'image-plus':ImagePlus,play:Play,'code-2':Code2,'arrow-left':ArrowLeft,eye:Eye,monitor:Monitor,smartphone:Smartphone,'rotate-ccw':RotateCcw,maximize:Maximize,copy:Copy,pencil:Pencil,'trash-2':Trash2,'shield-check':ShieldCheck,'external-link':ExternalLink,'file-code-2':FileCode2,save:Save,component:Component};
const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
function icons(root=document) {
  root.querySelectorAll('[data-icon]').forEach(node=>{
    const model=ICONS[node.dataset.icon]; if(!model)return;
    const svg=createElement(model);svg.setAttribute('aria-hidden','true');node.replaceWith(svg);
  });
}
const icon = name => `<i data-icon="${name}"></i>`;
let state=emptyCollection(),storageError=false,rawBackup='',backedUp=false,projectError=false,saving=false;
let storage;try{storage=localStorage}catch{storage={getItem(){throw Error('浏览器存储不可用')},setItem(){throw Error('浏览器存储不可用')}}}
const project = new ProjectCollection({storage,baseURL:location.href});
try { state=await project.load();storageError=!!project.storageError;rawBackup=project.storageError?.raw||''; }
catch(error){projectError=true;$('#project-error').hidden=false;$('#project-error').textContent=`项目资料加载失败：${error.message} 请恢复 data/collection.json 后刷新。`;}
let collection='all', category='all', query='',source='',sort='curated';
let activeID='',detailTab='preview',device='desktop',observer;
let editingID='',formKind='react',thumbnail='',coverRevision=0,deleteID='',undoItem=null,toastTimer,codePart='Usage';
const items=()=>[...BUILTINS,...state.materials];
const isCustom=id=>state.materials.some(x=>x.id===id);
const find=id=>items().find(x=>x.id===id);

function toast(message,{undo=false}={}) {
  clearTimeout(toastTimer);$('#toast span').textContent=message;$('#toast').hidden=false;$('#undo-button').hidden=!undo;
  toastTimer=setTimeout(()=>{$('#toast').hidden=true},undo?12000:4200);
}
function projectStatus() {
  $('#project-badge').textContent=projectError?'读取失败':saving?'保存中…':project.writable?'Project JSON':project.hasDraft?'本机草稿':'Project JSON';
  $('#project-badge').title=project.writable?'保存直接写入 data/collection.json':'静态浏览模式；修改先保存为浏览器草稿';
  $('#storage-status').textContent=project.writable?'JSON':project.hasDraft?'Draft':'Read';
  $('#storage-label').textContent=project.writable?'项目文件已连接':'项目资料库';
  $('#sync-project').hidden=!project.writable||!project.hasDraft;
  $('#draft-banner').hidden=!project.hasDraft;
  $('#draft-message').textContent=project.conflict?'项目已更新，本机草稿已合并，请先导出备份。':project.writable?'有浏览器收藏尚未写入项目。':'新增修改仅在本机草稿中，尚未写入项目文件。';
  $('#form-storage-note').textContent=project.writable?'直接写入 data/collection.json；同步项目后其他电脑可见。':'公开静态 Demo：先存本机草稿，导出 collection.json 纳入项目后才会共享。';
  $('#save-label').textContent=editingID?'保存修改':project.writable?'保存到项目':'保存草稿';
  $('#add-button').disabled=projectError||saving;$('#sync-project').disabled=saving;
  $('#material-form button[type="submit"]').disabled=projectError||saving;
}
async function persist(next) {
  if(projectError)throw Error('请先恢复项目 JSON，原数据不会被空资料覆盖。');
  if(saving)throw Error('正在保存，请稍候再操作。');
  if(storageError)throw Error('本机原资料尚未恢复。请先导出原始备份，再重置资料。');
  saving=true;backedUp=false;projectStatus();
  try{state=await project.save(next)}finally{saving=false;projectStatus()}
}
const savedMessage=()=>project.writable?'已写入项目 JSON':'已保存本机草稿，导出后可纳入项目';
function selectedItems() {
  let list=items().filter(m=>{
    if(collection==='favorites'&&!state.favorites.includes(m.id))return false;
    if(collection==='mine'&&!isCustom(m.id))return false;
    if(category!=='all'&&m.category!==category)return false;
    if(source&&!m.source.toLowerCase().includes(source.toLowerCase()))return false;
    return !query||[m.name,m.originalName,m.desc,m.source,...(m.tags||[])].join(' ').toLowerCase().includes(query);
  });
  if(sort==='name')list.sort((a,b)=>a.name.localeCompare(b.name));
  if(sort==='newest')list.sort((a,b)=>(b.addedAt||0)-(a.addedAt||0));
  return list;
}
function counts() {
  const all=items(), refs=all.filter(x=>x.kind==='reference').length;
  $('#all-count').textContent=all.length;$('#mine-count').textContent=state.materials.length;
  $('#fav-count').textContent=state.favorites.filter(id=>find(id)).length;
  $('#live-count').textContent=all.length-refs;$('#pending-count').textContent=refs;$('#rail-mine-count').textContent=state.materials.length;
}
function renderNav(list=selectedItems()) {
  const nav=$('#material-nav');nav.replaceChildren();
  for(const [key,label] of Object.entries(CATEGORY_LABELS)) {
    const group=list.filter(m=>m.category===key);if(!group.length)continue;
    const div=document.createElement('div');div.className='nav-group';
    div.innerHTML=`<h2>${label}<span>${group.length}</span></h2>`;
    for(const m of group){const a=document.createElement('a');a.href=`#material/${m.id}`;a.textContent=m.name;a.title=m.name;a.className=`nav-link${m.id===activeID?' current':''}`;if(m.id===activeID)a.setAttribute('aria-current','page');div.append(a)}
    nav.append(div);
  }
}
function renderCatalog() {
  if(observer)observer.disconnect();
  const list=selectedItems();const grid=$('#material-grid');grid.replaceChildren();
  const titles={all:'全部素材',favorites:'我的收藏',mine:'我添加的'};
  const subtitles={all:'个人交互与动效收藏',favorites:'留下值得再次打开的细节',mine:'项目素材与待同步草稿'};
  $('#view-title').firstChild.textContent=category==='all'?titles[collection]+' ':CATEGORY_LABELS[category]+' ';
  $('#result-count').textContent=list.length;$('#view-subtitle').textContent=subtitles[collection];
  $('#active-filter').hidden=!source;
  if(source){$('#active-filter').innerHTML=`<span>来源：${esc(source)}</span><button id="clear-source">${icon('x')}清除</button>`;$('#clear-source').onclick=()=>{source='';renderCatalog()}}
  $$('[data-collection]').forEach(b=>{b.classList.toggle('active',b.dataset.collection===collection);b.setAttribute('aria-pressed',String(b.dataset.collection===collection))});
  $$('[data-category]').forEach(b=>{b.classList.toggle('selected',b.dataset.category===category);b.setAttribute('aria-pressed',String(b.dataset.category===category))});
  $('#empty-state').hidden=!!list.length;
  const filtered=!!(query||source||category!=='all');
  $('#empty-state h2').textContent=filtered?'没有找到素材':collection==='favorites'?'还没有收藏':'还没有素材';
  $('#empty-copy').textContent=filtered?'换个关键词或清除筛选试试。':collection==='favorites'?'把喜欢的效果留在这里。':'从一个链接或一段代码开始。';
  $('#empty-action').textContent=filtered?'清除筛选':collection==='favorites'?'浏览全部素材':'添加素材';
  $('#empty-action').onclick=()=>{if(filtered){resetFilters();showCatalog()}else if(collection==='favorites'){collection='all';showCatalog()}else openForm()};
  observer=new IntersectionObserver(entries=>{
    for(const e of entries){const cell=e.target,m=find(cell.dataset.material);if(e.isIntersecting){if(!cell.firstChild)cell.append(createPreview(m,{interactive:false}))}else cell.replaceChildren()}
  },{rootMargin:'100px 0px'});
  for(const material of list) {
    const card=document.createElement('article');card.className='material-card';card.dataset.id=material.id;
    card.innerHTML=`<a class="card-open" href="#material/${material.id}" aria-label="查看 ${esc(material.name)}"><div class="preview-cell" data-material="${material.id}"></div><div class="card-meta"><h2>${esc(material.name)}</h2><div class="card-secondary"><span>${esc(CATEGORY_LABELS[material.category])}</span><span>·</span><span>${esc(material.source)}</span>${material.kind==='reference'?'<span class="ref-mark">待补预览</span>':''}</div></div></a><button class="icon-button card-favorite" data-favorite="${material.id}" aria-label="收藏 ${esc(material.name)}" aria-pressed="${state.favorites.includes(material.id)}" title="收藏">${icon('heart')}</button>`;
    card.style.position='relative';const cell=card.querySelector('.preview-cell');
    if(material.kind==='reference')cell.append(referenceCover(material));else observer.observe(cell);
    grid.append(card);
  }
  counts();renderNav(list);icons();
}
function resetFilters(){query='';category='all';source='';$('#search').value=''}
function showCatalog(){if(location.hash)location.hash='';else route()}
const mobileLayout=matchMedia('(max-width:760px)');
function syncSidebar(){const hidden=mobileLayout.matches&&!$('#sidebar').classList.contains('open');$('#sidebar').inert=hidden;$('#sidebar').setAttribute('aria-hidden',String(hidden))}
function closeSidebar(){$('#sidebar').classList.remove('open');$('#sidebar-scrim').hidden=true;$('#menu-toggle').setAttribute('aria-expanded','false');syncSidebar()}
mobileLayout.addEventListener('change',()=>{closeSidebar()});
async function toggleFavorite(id){try{const favorites=state.favorites.includes(id)?state.favorites.filter(x=>x!==id):[...state.favorites,id];await persist({...state,favorites});counts();if(activeID)renderDetail();else renderCatalog()}catch(e){toast(e.message)}}

function renderDetail() {
  const m=find(activeID);if(!m)return;
  const user=isCustom(m.id),ref=m.kind==='reference',legacy=m.kind==='legacy';
  const detail=$('#detail-view');
  detail.innerHTML=`<a class="detail-back" href="#">${icon('arrow-left')}素材库</a>
    <div class="detail-heading"><div><h1>${esc(m.name)}</h1><p>${esc(m.desc||m.originalName||'')}</p></div><button class="icon-button" id="detail-favorite" aria-label="收藏此素材" aria-pressed="${state.favorites.includes(m.id)}" title="收藏">${icon('heart')}</button></div>
    <div class="detail-toolbar"><div class="tab-list" role="tablist" aria-label="素材视图"><button id="preview-tab" role="tab" aria-selected="${detailTab==='preview'}" aria-controls="preview-panel" class="${detailTab==='preview'?'selected':''}">${icon('eye')}Preview</button><button id="code-tab" role="tab" aria-selected="${detailTab==='code'}" aria-controls="code-panel" class="${detailTab==='code'?'selected':''}" ${ref?'disabled':''}>${icon('code-2')}Code</button></div><div class="detail-tools">${!ref?`<div class="device-controls" role="group" aria-label="预览尺寸"><button class="icon-button ${device==='desktop'?'selected':''}" id="desktop-button" aria-pressed="${device==='desktop'}" aria-label="桌面预览" title="桌面预览">${icon('monitor')}</button><button class="icon-button ${device==='mobile'?'selected':''}" id="mobile-button" aria-pressed="${device==='mobile'}" aria-label="手机预览" title="手机预览">${icon('smartphone')}</button></div><button class="icon-button" id="reset-preview" aria-label="重播效果" title="重播">${icon('rotate-ccw')}</button><button class="icon-button" id="fullscreen-button" aria-label="全屏预览" title="全屏">${icon('maximize')}</button>`:''}<button class="secondary-button" id="copy-material">${icon('copy')}${ref?'复制链接':'复制代码'}</button></div></div>
    <div id="preview-panel" role="tabpanel" aria-labelledby="preview-tab" ${detailTab!=='preview'?'hidden':''}><div class="preview-stage ${device==='mobile'?'mobile':''}" id="preview-stage"></div></div>
    <div class="code-panel" id="code-panel" role="tabpanel" aria-labelledby="code-tab" ${detailTab!=='code'?'hidden':''}>${m.kind==='react'?`<div class="code-parts" role="group" aria-label="代码文件">${reactCodeParts(m).map(part=>`<button data-code-part="${part.label}" aria-pressed="${part.label===codePart}" class="${part.label===codePart?'selected':''}">${part.label}</button>`).join('')}</div>`:''}<pre><code></code></pre></div>
    <div class="detail-caption"><span>${icon(ref?'code-2':'shield-check')}${ref?'待补预览':legacy?'原项目预览 · 代码为集成片段':m.kind==='react'?'隔离运行 · React / JSX / TSX':'隔离运行 · HTML / CSS / JS'}</span><span>${esc(m.source)}</span></div>
    <section class="detail-section"><h2>素材信息</h2><dl class="material-info"><div><dt>来源 / 作者</dt><dd>${esc(m.source)}${m.author?' / '+esc(m.author):''}</dd></div><div><dt>许可</dt><dd>${esc(m.license||'未核对')}</dd></div><div><dt>类型</dt><dd>${ref?'待补预览':legacy?'原项目代码片段':'独立代码预览'}</dd></div><div><dt>标签</dt><dd class="detail-tags">${(m.tags||[]).map(t=>`<span>${esc(t)}</span>`).join('')||'—'}</dd></div>${m.sourceUrl?`<div><dt>原始链接</dt><dd><a href="${esc(m.sourceUrl)}" target="_blank" rel="noopener noreferrer">${esc(new URL(m.sourceUrl).hostname)}${icon('arrow-up-right')}</a></dd></div>`:''}</dl><div class="material-actions">${!ref?`<button class="secondary-button" id="copy-ai">${icon('copy')}复制集成说明</button>`:''}${user?`<button class="secondary-button" id="edit-material">${icon('pencil')}编辑素材</button><button class="icon-button" id="delete-material" title="删除素材" aria-label="删除素材">${icon('trash-2')}</button>`:''}</div></section>
    ${m.id==='particle-cover'?`<section class="detail-section"><h2>应用示例</h2><div class="demo-links"><a href="../demos/demo1-gallery.html" target="_blank" rel="noopener">摄影画廊${icon('arrow-up-right')}</a><a href="../demos/demo2-profile.html" target="_blank" rel="noopener">粒子名片${icon('arrow-up-right')}</a><a href="../demos/demo3-mic.html" target="_blank" rel="noopener">声音实验${icon('arrow-up-right')}</a></div></section>`:''}<footer class="catalog-footer"><span>${esc(m.originalName||m.name)}</span><a href="#">返回素材库 ${icon('arrow-left')}</a></footer>`;
  const stage=$('#preview-stage');
  if(!document.fullscreenEnabled&&$('#fullscreen-button'))$('#fullscreen-button').hidden=true;
  if(ref){const wrap=document.createElement('div');wrap.className='pending-preview';wrap.innerHTML=`${icon('code-2')}<p>尚未添加动效代码</p><button class="secondary-button" id="complete-preview">${icon('plus')}添加预览代码</button>`;stage.classList.add('is-pending');stage.append(wrap);$('#complete-preview').onclick=()=>openForm({...m,kind:'react'})}else if(detailTab==='preview')stage.append(createPreview(m));
  const selectedCode=()=>m.kind==='react'?(reactCodeParts(m).find(part=>part.label===codePart)||reactCodeParts(m)[1]).code:materialCode(m);
  $('#code-panel code').textContent=selectedCode();
  $$('[data-code-part]').forEach(button=>button.onclick=()=>{codePart=button.dataset.codePart;renderDetail()});
  $('#preview-tab').onclick=()=>{detailTab='preview';renderDetail()};$('#code-tab').onclick=()=>{detailTab='code';renderDetail()};
  for(const tab of [$('#preview-tab'),$('#code-tab')])tab.onkeydown=e=>{if(!ref&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){e.preventDefault();detailTab=detailTab==='code'?'preview':'code';renderDetail();$(detailTab==='code'?'#code-tab':'#preview-tab').focus()}};
  $('#detail-favorite').onclick=()=>toggleFavorite(m.id);
  if(m.kind==='react'&&detailTab==='preview')$('#copy-material').lastChild.textContent='复制素材包';
  $('#copy-material').onclick=()=>copy(m.kind==='react'&&detailTab==='preview'?materialCode(m):selectedCode(),ref?'链接已复制':`${m.kind==='react'?(detailTab==='preview'?'素材包':codePart):'代码'}已复制`);
  if(!ref){$('#copy-ai').onclick=()=>copy(`素材：${m.name}\n来源：${m.source}${m.sourceUrl?' '+m.sourceUrl:''}\n许可：${m.license}\n${legacy?'这是原项目的集成片段，并非完整 React 组件。请检查依赖；Particle Cover 需要 Three.js 和 engine/ParticleCoverSystem.js。预览可能为轻量近似实现。':m.kind==='react'?'React 素材包：安装依赖、Usage、组件源码和 CSS。请保留原作者署名并核对许可。':'独立 HTML/CSS/JavaScript 示例，无 npm 依赖。请适配宿主框架，保留署名和所用图片来源。'}\n不要移除安全边界或假定未核对内容可商用。\n\n${materialCode(m)}`,'集成说明已复制');
    $('#desktop-button').onclick=()=>{device='desktop';renderDetail()};$('#mobile-button').onclick=()=>{device='mobile';renderDetail()};
    $('#reset-preview').onclick=()=>{detailTab='preview';renderDetail()};
    $('#fullscreen-button').onclick=async()=>{try{if(detailTab!=='preview'){detailTab='preview';renderDetail()}await $('#preview-stage').requestFullscreen()}catch{toast('浏览器未允许全屏，可使用预览尺寸切换。')}};
  }
  if(user){$('#edit-material').onclick=()=>openForm(m);$('#delete-material').onclick=()=>{deleteID=m.id;$('#delete-dialog').showModal()}}
  document.title=`${m.name} · Design Collector`;renderNav();icons();
}
function route() {
  const requested=location.hash.startsWith('#material/')?location.hash.slice(10):'';
  const id=MATERIAL_ALIASES[requested]||requested;
  if(id!==requested)history.replaceState(null,'',`#material/${id}`);
  if(id&&!find(id)){toast('这个素材不在当前资料库中。');history.replaceState(null,'',location.pathname+location.search)}
  activeID=find(id)?id:'';
  $('#catalog-view').hidden=!!activeID;$('#detail-view').hidden=!activeID;closeSidebar();
  if(activeID){if(observer)observer.disconnect();$('#material-grid').replaceChildren();renderDetail()}
  else{$('#detail-view').replaceChildren();document.title='Design Collector · 素材库';renderCatalog()}
  window.scrollTo({top:0,behavior:'instant'});
}
async function copy(value,message) {try{await navigator.clipboard.writeText(value);toast(message)}catch{toast('剪贴板不可用，请在 Code 页选择并复制文本。')}}

function setKind(kind) {
  formKind=kind;$$('[data-kind]').forEach(b=>{b.classList.toggle('selected',b.dataset.kind===kind);b.setAttribute('aria-pressed',String(b.dataset.kind===kind))});
  $('#reference-fields').hidden=kind!=='reference';$('#code-fields').hidden=kind!=='code';$('#react-fields').hidden=kind!=='react';$('#shared-code-fields').hidden=kind==='reference';$('#url-required').hidden=kind!=='reference';
  $('#runtime-note').textContent=kind==='react'?'React / JSX / TSX · React、GSAP、Motion、OGL、Three.js · CSS 版本':'独立 HTML / CSS / JS · 隔离运行，网络请求受限';
  $('#material-form').elements.sourceUrl.required=kind==='reference';
  syncStudy();
  $('#form-preview').replaceChildren();$('#form-preview').hidden=true;
}
function openForm(material) {
  editingID=material?.id||'';thumbnail=material?.thumbnail||'';coverRevision++;const form=$('#material-form');form.reset();
  $('#form-error').hidden=true;$('#form-preview').replaceChildren();$('#form-preview').hidden=true;
  $('#dialog-title').textContent=material?'编辑素材':'添加素材';$('#save-label').textContent=material?'保存修改':'保存素材';
  for(const key of ['name','category','sourceUrl','desc','source','author','license','html','css','js','component','usage','dependencies'])if(material)form.elements[key].value=material[key]||'';
  if(material)form.elements.tags.value=(material.tags||[]).join(', ');
  $('#cover-label').textContent=thumbnail?'已保存封面 · 点击替换':'添加封面 · PNG / JPG / WebP';$('#remove-cover').hidden=!thumbnail;
  setKind(material?.kind||'react');projectStatus();$('#material-dialog').showModal();form.elements.name.focus();
}
function syncStudy(){ $('#load-study').hidden=formKind!=='reference'||!matchingStudy($('#material-form').elements.sourceUrl.value); }
$('#material-form').elements.sourceUrl.addEventListener('input',syncStudy);
$('#load-study').onclick=()=>{
  const form=$('#material-form'),study=matchingStudy(form.elements.sourceUrl.value);if(!study)return;
  for(const key of ['html','css','js','source','author','license'])form.elements[key].value=study[key]||'';
  if(!form.elements.name.value)form.elements.name.value=study.name;
  if(!form.elements.desc.value)form.elements.desc.value=study.desc;
  form.elements.category.value=study.category;form.elements.tags.value=study.tags.join(', ');setKind('code');
};
function formMaterial() {
  const form=$('#material-form'),values=Object.fromEntries(new FormData(form));
  const previous=editingID&&find(editingID);return normalizeMaterial({...values,id:editingID||`user-${crypto.randomUUID()}`,kind:formKind,thumbnail:formKind==='reference'?thumbnail:'',tags:values.tags.split(/[,，]/),addedAt:previous?.addedAt??Date.now(),updatedAt:Date.now()});
}
function formError(e){$('#form-error').textContent=e.message;$('#form-error').hidden=false}
$('#material-form').onsubmit=async e=>{e.preventDefault();try{const m=formMaterial();if(m.kind==='react')compileReact(m);const materials=editingID?state.materials.map(x=>x.id===editingID?m:x):[...state.materials,m];await persist({...state,materials});$('#material-dialog').close();collection='mine';resetFilters();sort='newest';$('#sort').value=sort;counts();if(editingID&&activeID===editingID)renderDetail();else showCatalog();toast(savedMessage())}catch(e){formError(e)}};
$('#form-preview-button').onclick=()=>{try{const m=formMaterial();$('#form-error').hidden=true;$('#form-preview').replaceChildren(createPreview(m));$('#form-preview').hidden=false}catch(e){formError(e)}};
$$('[data-kind]').forEach(b=>b.onclick=()=>setKind(b.dataset.kind));
for(const id of ['close-dialog','cancel-dialog'])$('#'+id).onclick=()=>$('#material-dialog').close();
$('#material-dialog').addEventListener('close',()=>{$('#form-preview').replaceChildren();coverRevision++});
$('#cover-file').onchange=async e=>{
 const file=e.target.files[0];if(!file)return;const revision=++coverRevision;
 try{if(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>8_000_000)throw Error('请选择 8 MB 以内的 PNG、JPEG 或 WebP。');const bitmap=await createImageBitmap(file);const ratio=Math.min(1,720/bitmap.width,480/bitmap.height);const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(bitmap.width*ratio));canvas.height=Math.max(1,Math.round(bitmap.height*ratio));canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close();const data=canvas.toDataURL('image/webp',.8);if(data.length>500_000)throw Error('图片压缩后仍过大，请换一张较小的封面。');if(revision!==coverRevision)return;thumbnail=data;$('#cover-label').textContent=file.name;$('#remove-cover').hidden=false;$('#form-error').hidden=true}catch(e){formError(e)}
};
$('#remove-cover').onclick=()=>{thumbnail='';coverRevision++;$('#cover-file').value='';$('#cover-label').textContent='添加封面 · PNG / JPG / WebP';$('#remove-cover').hidden=true};
$('#cancel-delete').onclick=()=>$('#delete-dialog').close();
$('#confirm-delete').onclick=async()=>{try{const m=find(deleteID);if(!m||!isCustom(m.id))return;const wasFavorite=state.favorites.includes(m.id);await persist({...state,materials:state.materials.filter(x=>x.id!==m.id),favorites:state.favorites.filter(id=>id!==m.id)});undoItem={material:m,wasFavorite};$('#delete-dialog').close();showCatalog();toast('素材已删除',{undo:true})}catch(e){toast(e.message)}};
$('#undo-button').onclick=async()=>{if(!undoItem)return;try{const {material,wasFavorite}=undoItem;if(!isCustom(material.id)){await persist({...state,materials:[...state.materials,material],favorites:wasFavorite?[...state.favorites,material.id]:state.favorites})}undoItem=null;activeID?renderDetail():renderCatalog();toast('已恢复素材')}catch(e){toast(e.message)}};

function download(content,name,type='application/json') {
  const blob=new Blob([content],{type});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),5000);
}
$('#export-button').onclick=()=>{if(storageError){download(rawBackup,'design-collector-raw-backup.json');backedUp=true;toast('原始资料已导出')}else{download(JSON.stringify(state,null,2)+'\n','collection.json');backedUp=true;toast(`已导出项目 JSON：${state.materials.length} 个自定义素材和收藏`)}};
$('#draft-export').onclick=()=>$('#export-button').click();
$('#discard-draft').onclick=()=>$('#recovery-dialog').showModal();
$('#sync-project').onclick=async()=>{try{await persist(state);toast(savedMessage())}catch(error){toast(error.message)}};
$('#import-button').onclick=()=>$('#import-file').click();
$('#import-file').onchange=async e=>{const file=e.target.files[0];if(!file)return;try{if(file.size>MAX_BYTES*4)throw Error('导入文件过大，请选择小于 12 MB 的资料文件。');const data=JSON.parse(await file.text());const result=mergeCollection(state,data);for(const m of result.state.materials)if(m.kind==='react')compileReact(m);await persist(result.state);resetFilters();collection='mine';sort='newest';$('#sort').value=sort;showCatalog();toast(`已导入 ${result.added} 个，更新 ${result.updated} 个 · ${savedMessage()}`)}catch(e){toast(e instanceof SyntaxError?'JSON 文件无法解析，原资料未改变。':e.message)}finally{e.target.value=''}};
$('#backup-button').onclick=()=>{download(rawBackup,'design-collector-raw-backup.json');backedUp=true;toast('原始资料已导出')};
$('#recover-button').onclick=()=>{$('#recovery-dialog').showModal()};$('#cancel-recovery').onclick=()=>$('#recovery-dialog').close();
$('#confirm-recovery').onclick=()=>{if(!backedUp){toast('请先导出原始备份。');return}try{state=project.recoverDraft();storageError=false;$('#storage-warning').hidden=true;$('#recovery-dialog').close();projectStatus();route();toast('浏览器草稿已重置，项目 JSON 保留')}catch(e){toast(e.message)}};

$('#add-button').onclick=()=>openForm();
$('#replay-entry').onclick=()=>playArchiveEntry({force:true});
$('#search').oninput=e=>{query=e.target.value.trim().toLowerCase();if(activeID)showCatalog();else renderCatalog()};
$('#sort').onchange=e=>{sort=e.target.value;renderCatalog()};
$$('[data-collection]').forEach(b=>b.onclick=()=>{collection=b.dataset.collection;resetFilters();showCatalog();closeSidebar()});
$$('[data-category]').forEach(b=>b.onclick=()=>{category=b.dataset.category;showCatalog()});
$$('[data-source]').forEach(b=>b.onclick=()=>{collection='all';source=b.dataset.source;showCatalog()});
$('#material-grid').onclick=e=>{const b=e.target.closest('[data-favorite]');if(b){e.preventDefault();toggleFavorite(b.dataset.favorite)}};
$('#menu-toggle').onclick=()=>{const open=!$('#sidebar').classList.contains('open');$('#sidebar').classList.toggle('open',open);$('#sidebar-scrim').hidden=!open;$('#menu-toggle').setAttribute('aria-expanded',String(open));syncSidebar()};
$('#sidebar-scrim').onclick=closeSidebar;
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#sidebar').classList.contains('open')){closeSidebar();$('#menu-toggle').focus()}});
addEventListener('hashchange',()=>{detailTab='preview';device='desktop';codePart='Usage';route()});
addEventListener('storage',async e=>{if(e.key!==project.draftKey||project.writable||saving)return;try{state=await project.load();storageError=!!project.storageError;rawBackup=project.storageError?.raw||'';$('#storage-warning').hidden=!storageError;projectStatus();route()}catch(error){toast(error.message)}});
$('#storage-warning').hidden=!storageError;
icons();projectStatus();counts();route();
playArchiveEntry();
