import { readFile, readdir } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../', import.meta.url));
async function walk(dir) { const result = []; for (const entry of await readdir(dir, { withFileTypes: true })) { const p = path.join(dir, entry.name); if (entry.isDirectory()) result.push(...await walk(p)); else result.push(p); } return result; }
for (const file of await walk(path.join(root, 'dist'))) {
  if (file.endsWith('.js') || file.endsWith('.mjs')) { const check = spawnSync(process.execPath, ['--check', file], { encoding: 'utf8' }); if (check.status !== 0) throw new Error(check.stderr); }
  if (file.endsWith('.json')) JSON.parse(await readFile(file, 'utf8'));
}
const result = spawnSync(process.execPath, ['vendor/agentify/scripts/build_network.mjs', 'dist/formbridge.hocon', '--manifest', 'dist/agent-manifest.json', '--check'], { cwd: root, encoding: 'utf8' });
console.log(result.stdout); if (result.status !== 0) throw new Error(result.stderr || 'Network check failed');
console.log('JavaScript syntax, JSON and generated network checks passed.');
