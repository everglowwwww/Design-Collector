import { existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { collectorProjectId, startCollectorServer } from './dev_server.mjs';

const ROOT = fileURLToPath(new URL('../', import.meta.url));

export async function findRunningCollector({ root = ROOT, port = 8098, lastPort = Math.max(port, 8110) } = {}) {
  const projectId = collectorProjectId(root);
  for (let candidate = port; candidate <= lastPort; candidate++) {
    const url = `http://127.0.0.1:${candidate}/`;
    try {
      const response = await fetch(url + 'api/status', { signal: AbortSignal.timeout(200), redirect: 'error' });
      if (!response.ok) continue;
      const status = await response.json();
      if (status.application === 'design-collector' && status.projectId === projectId) return url;
    } catch { /* Closed ports and unrelated servers are not reusable editors. */ }
  }
  return null;
}

function run(command, args) {
  const result = spawnSync(command, args, { cwd: ROOT, stdio: 'inherit' });
  if (result.error) throw result.error;
  if (result.status !== 0) throw Error(`${command} ${args.join(' ')} failed (${result.status}).`);
}

export async function launchCollector({ root = ROOT, port = 8098, lastPort = Math.max(port, 8110) } = {}) {
  const running = await findRunningCollector({ root, port, lastPort });
  if (running) return { url: running, reused: true };
  return { ...await startCollectorServer({ root, port, lastPort }), reused: false };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    if (Number(process.versions.node.split('.')[0]) < 22) throw Error('需要 Node.js 22 或更新版本。');
    if (!existsSync(join(ROOT, 'node_modules/.package-lock.json'))) run('npm', ['ci']);
    run(process.execPath, [join(ROOT, 'scripts/build_assets.mjs')]);
    const { url, reused } = await launchCollector({ port: Number(process.env.PORT) || 8098 });
    console.log(`\nDesign Collector: ${url}`);
    console.log(reused ? '已复用当前项目的本地服务。' : '已启动本机编辑服务。保持此终端窗口打开；按 Ctrl+C 停止。');
    console.log('添加、编辑和收藏将保存到 data/collection.json，不会自动推送 GitHub。');
    if (process.platform === 'darwin' && !process.argv.includes('--no-open')) {
      const opened = spawnSync('open', [url], { stdio: 'ignore' });
      if (opened.error || opened.status !== 0) console.log('浏览器未自动打开，请使用上方网址。');
    }
  } catch (error) { console.error(`启动失败：${error.message}`); process.exitCode = 1; }
}
