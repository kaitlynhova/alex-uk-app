import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { readFile } from 'node:fs/promises';
import { createInterface } from 'node:readline';
import test from 'node:test';

test('serves the Role Radar export at both app URLs', { timeout: 10000 }, async (t) => {
  const server = spawn(process.execPath, ['server.mjs'], {
    cwd: new URL('../', import.meta.url),
    env: { ...process.env, PORT: '0' },
    stdio: ['ignore', 'pipe', 'inherit'],
  });
  t.after(() => server.kill());
  const lines = createInterface({ input: server.stdout });
  const [message] = await once(lines, 'line', { signal: t.signal });
  const base = message.match(/http:\/\/127\.0\.0\.1:\d+/)[0];
  const html = await readFile(new URL('../index.html', import.meta.url));

  for (const path of ['/', '/index.html']) {
    const response = await fetch(base + path);
    assert.equal(response.status, 200);
    assert.equal(response.headers.get('content-type'), 'text/html; charset=utf-8');
    assert.deepEqual(Buffer.from(await response.arrayBuffer()), html);
  }

  const head = await fetch(base, { method: 'HEAD' });
  assert.equal(head.status, 200);
  assert.equal(head.headers.get('content-length'), String(html.length));
  assert.equal(await head.text(), '');
  assert.equal((await fetch(base + '/hiring.json')).status, 404);
  assert.equal((await fetch(base + '/api/refresh', { method: 'POST' })).status, 405);
});
