import { MATERIAL_ALIASES } from './collected-examples.mjs';

export const STORAGE_KEY = 'design-collector.collection.v1';
export const CATEGORIES = ['backgrounds', 'text', 'components', 'animations'];
export const MAX_ITEMS = 150;
export const MAX_BYTES = 3_000_000;

const text = (value, max = 200) => String(value ?? '').trim().slice(0, max);

export function safeURL(value) {
  if (!value) return '';
  let url;
  try { url = new URL(String(value).trim()); } catch { throw new Error('请输入完整的 HTTPS 网址。'); }
  if (url.protocol !== 'https:' || url.username || url.password) throw new Error('链接仅支持不含账号密码的 HTTPS 网址。');
  const host = url.hostname.toLowerCase().replace(/^\[|\]$/g, '');
  if (host === 'localhost' || host.endsWith('.localhost') || host.endsWith('.local') || host.includes(':') || /^(0|10|127)\./.test(host) || /^169\.254\./.test(host) || /^192\.168\./.test(host) || /^172\.(1[6-9]|2\d|3[01])\./.test(host)) {
    throw new Error('请使用公开网站地址，不支持本机或内网地址。');
  }
  return url.href;
}

export function normalizeMaterial(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new Error('素材格式不正确。');
  const name = text(input.name, 70);
  if (!name) throw new Error('请填写素材名称。');
  const kind = ['code', 'react', 'reference'].includes(input.kind) ? input.kind : 'reference';
  const sourceUrl = safeURL(input.sourceUrl);
  const previewUrl = safeURL(input.previewUrl);
  const html = String(input.html ?? '');
  const css = String(input.css ?? '');
  const js = String(input.js ?? '');
  const component = String(input.component ?? '');
  const usage = String(input.usage ?? '');
  const dependencies = text(input.dependencies, 1000);
  if (html.length + css.length + js.length + component.length + usage.length > 180_000) throw new Error('单个素材的代码不能超过 180 KB。');
  if (kind === 'reference' && !sourceUrl) throw new Error('请填写素材的原始网址。');
  if (kind === 'code' && !html.trim()) throw new Error('请先粘贴 HTML，或切换为链接。');
  if (kind === 'react' && !component.trim()) throw new Error('请粘贴 React 组件源码，不能只填安装命令或 Usage。');
  if (kind === 'react' && !usage.trim()) throw new Error('请粘贴 Usage 使用示例。');
  const thumbnail = String(input.thumbnail ?? '');
  if (thumbnail && (!/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(thumbnail) || thumbnail.length > 500_000)) throw new Error('封面仅支持小于 500 KB 的 PNG、JPEG 或 WebP 图片。');
  const id = text(input.id, 90);
  if (!/^user-[a-zA-Z0-9-]{1,80}$/.test(id)) throw new Error('素材 ID 格式不正确。');
  return {
    id, name, kind,
    category: CATEGORIES.includes(input.category) ? input.category : 'components',
    desc: text(input.desc, 500),
    source: text(input.source || 'Personal collection', 70), sourceUrl, previewUrl,
    author: text(input.author, 100), license: text(input.license || '未核对', 200),
    tags: [...new Set((Array.isArray(input.tags) ? input.tags : []).filter(x => typeof x === 'string').map(x => text(x, 25)).filter(Boolean))].slice(0, 8),
    html: kind === 'code' ? html : '', css: kind !== 'reference' ? css : '', js: kind === 'code' ? js : '',
    component: kind === 'react' ? component : '', usage: kind === 'react' ? usage : '',
    dependencies: kind === 'react' ? dependencies : '',
    thumbnail,
    addedAt: Number.isFinite(input.addedAt) ? input.addedAt : Date.now(),
    updatedAt: Number.isFinite(input.updatedAt) ? input.updatedAt : Date.now()
  };
}

export function validateCollection(value) {
  if (!value || value.version !== 1 || !Array.isArray(value.materials) || !Array.isArray(value.favorites)) throw new Error('这不是 Design Collector v1 资料文件。');
  if (value.materials.length > MAX_ITEMS) throw new Error(`最多保存 ${MAX_ITEMS} 个自定义素材。`);
  const materials = value.materials.map(normalizeMaterial);
  const ids = materials.map(x => x.id);
  if (new Set(ids).size !== ids.length) throw new Error('文件中有重复的素材 ID，请检查后重试。');
  const favorites = [...new Set(value.favorites.filter(x => typeof x === 'string' && x.length < 100).map(id => MATERIAL_ALIASES[id] || id))];
  const result = { version: 1, materials, favorites };
  if (JSON.stringify(result).length > MAX_BYTES) throw new Error('资料超过 3 MB，请减少封面或分批整理。');
  return result;
}

export function emptyCollection() { return { version: 1, materials: [], favorites: [] }; }

export function loadCollection(storage) {
  const raw = storage.getItem(STORAGE_KEY);
  return raw ? validateCollection(JSON.parse(raw)) : emptyCollection();
}

export function saveCollection(storage, state) {
  const valid = validateCollection(state);
  try { storage.setItem(STORAGE_KEY, JSON.stringify(valid)); }
  catch { throw new Error('浏览器存储已满或不可用。请先导出备份，再减少素材后重试。'); }
  return valid;
}

export function mergeCollection(current, incoming) {
  const valid = validateCollection(incoming);
  const byID = new Map(current.materials.map(x => [x.id, x]));
  let added = 0, updated = 0;
  for (const material of valid.materials) {
    const previous = byID.get(material.id);
    if (!previous) { byID.set(material.id, material); added++; }
    else if (material.updatedAt > previous.updatedAt) { byID.set(material.id, material); updated++; }
  }
  const state = validateCollection({ version: 1, materials: [...byID.values()], favorites: [...current.favorites, ...valid.favorites] });
  return { state, added, updated };
}
