import { loadCollection, mergeCollection, validateCollection } from './store.mjs';

export const DRAFT_KEY = 'design-collector.project-draft.v2';
const MIGRATED_KEY = 'design-collector.legacy-migrated.v2';

export async function collectionRevision(collection) {
  const bytes = new TextEncoder().encode(JSON.stringify(validateCollection(collection)));
  const hash = await crypto.subtle.digest('SHA-256', bytes);
  return [...new Uint8Array(hash)].map(value => value.toString(16).padStart(2, '0')).join('');
}

export class ProjectCollection {
  constructor({ fetcher = fetch, storage, baseURL }) {
    this.fetcher = (...args) => fetcher(...args); this.storage = storage;
    this.apiURL = new URL('../api/collection', baseURL).href;
    this.dataURL = new URL('../data/collection.json', baseURL).href;
    const scope = new URL('../', baseURL).pathname;
    this.draftKey = `${DRAFT_KEY}:${scope}`; this.migratedKey = `${MIGRATED_KEY}:${scope}`;
    this.writable = false; this.hasDraft = false; this.storageError = null; this.conflict = false;
  }

  async load() {
    this.writable = false; this.hasDraft = false; this.conflict = false; this.storageError = null;
    const file = await this.fetcher(this.dataURL, { cache: 'no-store' });
    if (!file.ok) throw Error('data/collection.json 无法读取，未使用空资料覆盖。');
    this.base = validateCollection(await file.json());
    const response = file.headers.get('X-Collector-Editor') === '1'
      ? await this.fetcher(this.apiURL, { cache: 'no-store' }) : null;
    let data;
    if (response?.ok) {
      data = await response.json();
      if (data.writable !== true) throw Error('本地编辑服务响应不正确。');
      this.writable = true; this.base = validateCollection(data.collection);
      this.revision = data.revision;
    } else {
      if (response) throw Error('项目资料无法读取，请检查本地编辑服务。');
      this.revision = await collectionRevision(this.base);
    }
    this.state = this.base;
    try {
      const raw = this.storage.getItem(this.draftKey);
      if (raw) {
        const draft = JSON.parse(raw);
        if (typeof draft.baseRevision !== 'string') throw Error('草稿缺少项目版本信息。');
        const saved = validateCollection(draft.collection);
        this.conflict = draft.baseRevision !== this.revision;
        this.state = this.conflict ? mergeCollection(this.base, saved).state : saved;
        this.hasDraft = true;
      } else if (!this.storage.getItem(this.migratedKey)) {
        const legacy = loadCollection(this.storage);
        if (legacy.materials.length || legacy.favorites.length) {
          this.state = mergeCollection(this.base, legacy).state; this.hasDraft = true;
        }
      }
    } catch (error) {
      let raw = '';
      try { raw = this.storage.getItem(this.draftKey) || this.storage.getItem('design-collector.collection.v1') || ''; } catch {}
      this.storageError = { message: error.message, raw };
    }
    return this.state;
  }

  async save(next) {
    if (this.storageError) throw Error('请先导出并恢复损坏的浏览器草稿。项目 JSON 未受影响。');
    const valid = validateCollection(next);
    if (this.writable) {
      const response = await this.fetcher(this.apiURL, { method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'X-Collector-Write': '1', 'If-Match': this.revision },
        body: JSON.stringify(valid) });
      if (!response.ok) {
        if (response.status === 409) throw Error('项目 JSON 已被其他页面修改。请先导出当前资料，再刷新合并，避免覆盖。');
        let message = '写入项目失败，原 JSON 未被覆盖。';
        try { message = (await response.json()).error || message; } catch {}
        throw Error(message);
      }
      const saved = await response.json();
      this.base = validateCollection(saved.collection); this.revision = saved.revision;
      this.state = this.base; this.hasDraft = false; this.conflict = false;
      try { this.storage.removeItem(this.draftKey); this.storage.setItem(this.migratedKey, '1'); } catch {}
    } else {
      try { this.storage.setItem(this.draftKey, JSON.stringify({ baseRevision: this.revision, collection: valid })); }
      catch { throw Error('浏览器草稿保存失败，请导出 JSON；项目文件尚未改变。'); }
      this.state = valid; this.hasDraft = true;
      try { this.storage.setItem(this.migratedKey, '1'); } catch {}
    }
    return this.state;
  }

  recoverDraft() {
    this.storage.setItem(this.migratedKey, '1'); this.storage.removeItem(this.draftKey); this.storageError = null;
    this.hasDraft = false; this.state = this.base;
    return this.state;
  }
}
