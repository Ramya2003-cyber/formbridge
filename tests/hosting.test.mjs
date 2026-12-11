import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from '../scripts/serve.mjs';
test('static server serves the app, network and CORS metadata without exposing parent files', async () => {
  const server = createServer(); await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const base = `http://127.0.0.1:${server.address().port}`;
  try {
    const home = await fetch(base); assert.equal(home.status, 200); assert.match(await home.text(), /FormBridge/);
    const manifest = await fetch(`${base}/agent-manifest.json`); assert.equal(manifest.headers.get('Access-Control-Allow-Origin'), '*'); assert.equal((await manifest.json()).networks[0].name, 'formbridge');
    assert.equal((await fetch(`${base}/.git/config`)).status, 404);
    assert.equal((await fetch(`${base}/%2e%2e%2fpackage.json`)).status, 404);
    assert.equal((await fetch(base, { method: 'POST' })).status, 405);
  } finally { await new Promise(resolve => server.close(resolve)); }
});
