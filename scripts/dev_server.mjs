import { createServer } from 'node:http';
import { createHash } from 'node:crypto';
import { readFile, writeFile, rename, mkdir, stat } from 'node:fs/promises';
import { resolve, extname, dirname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { validateCollection } from '../library/store.mjs';
import { collectionRevision } from '../library/project-store.mjs';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.mp4': 'video/mp4', '.webm': 'video/webm', '.vtt': 'text/vtt; charset=utf-8' };

export function collectorProjectId(root = ROOT) {
  return createHash('sha256').update(resolve(root)).digest('hex');
}

export function createCollectorServer({ root = ROOT } = {}) {
  const collectionPath = resolve(root, 'data/collection.json');
  let writeQueue = Promise.resolve();
  async function readCollection() {
    const collection = validateCollection(JSON.parse(await readFile(collectionPath, 'utf8')));
    return { collection, revision: await collectionRevision(collection), writable: true };
  }
  function json(response, status, payload) {
    response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
    response.end(JSON.stringify(payload));
  }
  return createServer(async (request, response) => {
    try {
      const host = request.headers.host || '';
      if (!/^(127\.0\.0\.1|localhost):\d+$/.test(host)) { json(response, 403, { error: '仅允许本机访问。' }); return; }
      const url = new URL(request.url, `http://${host}`);
      if (url.pathname === '/api/status' && ['GET', 'HEAD'].includes(request.method)) {
        json(response, 200, { application: 'design-collector', projectId: collectorProjectId(root) }); return;
      }
      if (url.pathname === '/api/collection') {
        if (request.method === 'GET') { json(response, 200, await readCollection()); return; }
        if (request.method !== 'PUT') { json(response, 405, { error: '不支持此请求。' }); return; }
        if ((request.headers.origin && request.headers.origin !== url.origin)
          || request.headers['x-collector-write'] !== '1'
          || !request.headers['content-type']?.startsWith('application/json')) {
          json(response, 403, { error: '拒绝跨站或非编辑器写入。' }); return;
        }
        let size = 0; const chunks = [];
        for await (const chunk of request) {
          size += chunk.length;
          if (size > 12_000_000) { json(response, 413, { error: '资料文件超过 12 MB。' }); return; }
          chunks.push(chunk);
        }
        let collection;
        try { collection = validateCollection(JSON.parse(Buffer.concat(chunks).toString('utf8'))); }
        catch (error) { json(response, 400, { error: error.message }); return; }
        // Serialize the read-check-write transaction so two editor tabs cannot overwrite each other.
        const transaction = writeQueue.then(async () => {
          const current = await readCollection();
          if (request.headers['if-match'] !== current.revision) { json(response, 409, { error: '资料已更新，请刷新后重试。' }); return; }
          await mkdir(dirname(collectionPath), { recursive: true });
          const temporary = `${collectionPath}.tmp-${process.pid}`;
          await writeFile(temporary, JSON.stringify(collection, null, 2) + '\n', { encoding: 'utf8', mode: 0o600 });
          await rename(temporary, collectionPath);
          json(response, 200, await readCollection());
        });
        writeQueue = transaction.catch(() => {});
        await transaction; return;
      }
      if (!['GET', 'HEAD'].includes(request.method)) { response.writeHead(405); response.end(); return; }
      let pathname = decodeURIComponent(url.pathname);
      if (pathname === '/') pathname = '/index.html';
      if (pathname.endsWith('/')) pathname += 'index.html';
      const relative = pathname.replace(/^\/+/, '');
      const allowed = relative === 'index.html' || relative === '.nojekyll'
        || /^(assets|library|demos|engine|vendor|data|dist|showcase)\//.test(relative);
      const path = resolve(root, relative);
      if (!allowed || !path.startsWith(resolve(root) + sep) || relative.split('/').some(part => part.startsWith('.')) || /\.tmp-/.test(relative)) {
        response.writeHead(404); response.end(); return;
      }
      if (!(await stat(path)).isFile()) { response.writeHead(404); response.end(); return; }
      response.writeHead(200, { 'Content-Type': MIME[extname(path)] || 'application/octet-stream', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', ...(path === collectionPath ? { 'X-Collector-Editor': '1' } : {}) });
      response.end(request.method === 'HEAD' ? undefined : await readFile(path));
    } catch (error) {
      if (error.code === 'ENOENT') { response.writeHead(404); response.end(); }
      else json(response, 500, { error: '项目资料无法读取或写入，原文件已保留。' });
    }
  });
}

export async function startCollectorServer({ root = ROOT, port = 8098, lastPort = Math.max(port, 8110) } = {}) {
  for (let candidate = port; candidate <= lastPort; candidate++) {
    const server = createCollectorServer({ root });
    try {
      await new Promise((resolve, reject) => {
        server.once('error', reject);
        server.listen(candidate, '127.0.0.1', resolve);
      });
      return { server, url: `http://127.0.0.1:${server.address().port}/` };
    } catch (error) {
      if (error.code !== 'EADDRINUSE' || candidate === lastPort) throw error;
    }
  }
  throw Error('没有可用的本地端口。');
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const { url } = await startCollectorServer({ port: Number(process.env.PORT) || 8098 });
    console.log(`Design Collector editor: ${url} (writes data/collection.json)`);
  } catch (error) { console.error(error.message); process.exitCode = 1; }
}
