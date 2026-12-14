import { compileReact, reactCodeParts } from './react-compiler.mjs';

const escape = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const scriptSafe = value => String(value).replace(/<\/script/gi, '<\\/script');
const styleSafe = value => String(value).replace(/<\/style/gi, '<\\/style');

export function previewDocument(material, { token = '', runtimeURL = new URL('../assets/preview-runtime.js', import.meta.url).href } = {}) {
  const base = 'html,body{margin:0;width:100%;height:100%;overflow:hidden}*{box-sizing:border-box}body{display:flex;align-items:center;justify-content:center;background:#100f15;color:#f0eef5;font-family:Arial,sans-serif}button,a{-webkit-tap-highlight-color:transparent}:focus-visible{outline:2px solid #b18af7;outline-offset:4px}';
  const runtime = new URL(runtimeURL);
  if (material.kind === 'react' && !['http:', 'https:'].includes(runtime.protocol)) throw Error('React 预览需要通过本地服务或 HTTPS 打开。');
  const csp = `default-src 'none'; script-src 'unsafe-inline' ${material.kind === 'react' ? runtime.href : ''}; style-src 'unsafe-inline'; img-src https: data:; connect-src 'none'; font-src 'none'; object-src 'none'; frame-src 'none'; base-uri 'none'; form-action 'none'`;
  const report = `const __token=${JSON.stringify(token)};let __failed=false;function report(status,message=''){if(status==='error')__failed=true;if(status==='ready'&&__failed)return;parent.postMessage({type:'collector-preview',token:__token,status,message:String(message).slice(0,700)},'*')}addEventListener('error',e=>report('error',e.message||'预览资源无法加载'));addEventListener('unhandledrejection',e=>report('error',e.reason?.message||e.reason));`;
  if (material.kind === 'react') {
    const compiled = compileReact(material);
    const setup = `${report}const __local=${JSON.stringify(compiled.localName)};const __cache=Object.create(null);const __factories={component:function(module,exports,require,__CollectorReact){${scriptSafe(compiled.component)}\n},usage:function(module,exports,require,__CollectorReact){${scriptSafe(compiled.usage)}\n}};function require(name){if(name.startsWith('.')&&name.endsWith('.css'))return {};if(name===__local)name='component';if(Object.hasOwn(CollectorRuntime.modules,name))return CollectorRuntime.modules[name];if(!Object.hasOwn(__factories,name))throw Error('未接入依赖: '+name);if(__cache[name])return __cache[name].exports;const module={exports:{}};__cache[name]=module;__factories[name](module,module.exports,require,CollectorRuntime.modules.react);return module.exports}try{const Demo=require('usage').default;if(!Demo)throw Error('Usage 需要默认导出组件或包含 JSX 示例');CollectorRuntime.mount(Demo,report)}catch(error){report('error',error.message)}`;
    return `<!doctype html><html><head><meta http-equiv="Content-Security-Policy" content="${escape(csp)}"><meta name="viewport" content="width=device-width,initial-scale=1"><style>${base}#root{width:100%;height:100%;display:flex;align-items:center;justify-content:center;position:relative}.text-2xl{font-size:1.5rem}.font-semibold{font-weight:600}.text-center{text-align:center}\n${styleSafe(material.css || '')}</style></head><body><div id="root"></div><script src="${escape(runtime.href)}" onerror="parent.postMessage({type:'collector-preview',token:'${escape(token)}',status:'error',message:'React 运行资源加载失败，请重试'},'*')"></script><script>${setup}</script></body></html>`;
  }
  if (material.kind === 'legacy') {
    // srcdoc can execute while its iframe still has a zero-size layout box.
    return `<!doctype html><html><head><meta http-equiv="Content-Security-Policy" content="${csp}"><style>${base}#root{width:100%;height:100%;position:relative}</style></head><body><div id="root"></div><script>${report}function startPreview(){const root=document.getElementById('root');if(!root.clientWidth||!root.clientHeight){requestAnimationFrame(startPreview);return}try{(${scriptSafe(material.preview.toString())})(root);requestAnimationFrame(()=>report('ready'))}catch(error){report('error',error.message)}}requestAnimationFrame(startPreview);</script></body></html>`;
  }
  const code = JSON.stringify(material.js || '').replaceAll('<', '\\u003c');
  return `<!doctype html><html><head><meta http-equiv="Content-Security-Policy" content="${csp}"><meta name="viewport" content="width=device-width,initial-scale=1"><style>${base}\n${styleSafe(material.css || '')}</style></head><body><script>${report}</script>${material.html || ''}<script>(function startPreview(){if(!document.body.clientWidth||!document.body.clientHeight){requestAnimationFrame(startPreview);return}const script=document.createElement('script');script.textContent=${code};document.body.appendChild(script);requestAnimationFrame(()=>report('ready'))})();</script></body></html>`;
}

const pending = new Map();
let watching = false;
function watchPreviews() {
  if (watching) return;
  watching = true;
  addEventListener('message', event => {
    const data = event.data;
    if (data?.type !== 'collector-preview') return;
    const entry = pending.get(data.token);
    if (!entry || event.source !== entry.frame.contentWindow) return;
    entry.update(data.status, data.message);
  });
  new MutationObserver(() => {
    for (const [key, entry] of pending) if (!entry.shell.isConnected) { clearTimeout(entry.timer); pending.delete(key); }
  }).observe(document.documentElement, { childList: true, subtree: true });
}
export function createPreview(material, { interactive = true } = {}) {
  watchPreviews();
  const shell = document.createElement('div'); shell.className = 'preview-shell';
  const overlay = document.createElement('div'); overlay.className = 'preview-status'; overlay.setAttribute('role', 'status');
  const label = document.createElement('span'); label.textContent = '正在准备预览…'; overlay.append(label);
  const frame = document.createElement('iframe');
  frame.title = `${material.name} 效果预览`;
  frame.setAttribute('sandbox', 'allow-scripts');
  frame.setAttribute('referrerpolicy', 'no-referrer');
  frame.setAttribute('allow', "camera 'none'; microphone 'none'; geolocation 'none'; clipboard-read 'none'; clipboard-write 'none'");
  const token = crypto.randomUUID();
  const update = (status, message) => {
    clearTimeout(entry.timer);shell.dataset.status = status;
    if (status === 'ready') { overlay.hidden = true;return; }
    overlay.hidden = false;overlay.classList.add('failed');label.textContent = message || '预览没有启动，请检查代码或重试。';
  };
  const entry = { frame, shell, update, timer: null };
  pending.set(token, entry);
  try { frame.srcdoc = previewDocument(material, { token });entry.timer = setTimeout(() => update('error', '预览启动超时，请重播或检查依赖。'), 15000); }
  catch (error) { update('error', error.message); }
  frame.tabIndex = interactive ? 0 : -1;
  if (!interactive) frame.style.pointerEvents = 'none';
  shell.append(frame, overlay);
  return shell;
}

export function materialCode(material) {
  if (material.kind === 'react') return reactCodeParts(material).map(part => `## ${part.label}\n\n\`\`\`${part.language}\n${part.code}\n\`\`\``).join('\n\n');
  if (material.kind === 'reference') return material.sourceUrl;
  if (material.kind === 'legacy') return material.code;
  return `<!doctype html>\n<html lang="en">\n<head>\n<meta name="viewport" content="width=device-width,initial-scale=1">\n<style>\nhtml,body{margin:0;width:100%;height:100%;overflow:hidden}*{box-sizing:border-box}body{display:flex;align-items:center;justify-content:center;background:#100f15;color:#f0eef5;font-family:Arial,sans-serif}\n${material.css || ''}\n</style>\n</head>\n<body>\n${material.html}\n<script>\n${scriptSafe(material.js || '')}\n</script>\n</body>\n</html>`;
}

export function referenceCover(material) {
  const wrap = document.createElement('div'); wrap.className = 'reference-cover';
  if (material.thumbnail) {
    const img = new Image(); img.src = material.thumbnail; img.alt = `${material.name} 收藏封面`; wrap.append(img);
  } else {
    wrap.innerHTML = '<span data-icon="code-2"></span>';
    const label = document.createElement('span'); label.textContent = '待补预览'; label.className = 'reference-label'; wrap.append(label);
  }
  return wrap;
}

export { escape };
