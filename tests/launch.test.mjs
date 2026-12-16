import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer, request } from 'node:http';
import { mkdtemp, rm, readFile, stat } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { collectorProjectId, startCollectorServer } from '../scripts/dev_server.mjs';
import { findRunningCollector, launchCollector } from '../scripts/launch.mjs';

const close = server => new Promise(resolve => server.close(resolve));

test('launcher reuses only the same project and exposes no filesystem path in its status', async () => {
  const root = await mkdtemp(join(tmpdir(), 'collector-launch-'));
  const { server, url } = await startCollectorServer({ root, port: 0 });
  const port = Number(new URL(url).port);
  try {
    const response = await fetch(url + 'api/status');
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { application: 'design-collector', projectId: collectorProjectId(root) });
    assert.equal(await findRunningCollector({ root, port, lastPort: port }), url);
    assert.equal(await findRunningCollector({ root: root + '-different-checkout', port, lastPort: port }), null);
    const reused = await launchCollector({ root, port, lastPort: port });
    assert.equal(reused.reused, true);
    assert.equal(reused.server, undefined);
    assert.equal(reused.url, url);
    const blocked = await new Promise((resolve, reject) => {
      request(url + 'api/status', { headers: { Host: 'attacker.example:8098' } }, response => {
        response.resume(); resolve(response.statusCode);
      }).on('error', reject).end();
    });
    assert.equal(blocked, 403);
  } finally { await close(server); await rm(root, { recursive: true, force: true }); }
});

test('an occupied port is skipped without shutting down the other application', async () => {
  const unrelated = createServer((_, response) => { response.end('another application'); });
  await new Promise(resolve => unrelated.listen(0, '127.0.0.1', resolve));
  const port = unrelated.address().port;
  let collector;
  try {
    assert.equal(await findRunningCollector({ port, lastPort: port }), null);
    collector = await launchCollector({ port, lastPort: port + 5 });
    assert.equal(collector.reused, false);
    assert.notEqual(Number(new URL(collector.url).port), port);
    assert.equal(await (await fetch(`http://127.0.0.1:${port}`)).text(), 'another application');
    assert.equal((await fetch(collector.url + 'api/status')).status, 200);
  } finally { if (collector) await close(collector.server); await close(unrelated); }
});

test('the macOS double-click entry is executable, quotes its project path and invokes the real launcher', async () => {
  const path = new URL('../启动 Design Collector.command', import.meta.url);
  const script = await readFile(path, 'utf8');
  assert.ok((await stat(path)).mode & 0o111);
  assert.match(script, /cd -- "\$\{0:A:h\}"/);
  assert.match(script, /node scripts\/launch\.mjs/);
  assert.match(script, /\/opt\/homebrew\/bin/);
});
