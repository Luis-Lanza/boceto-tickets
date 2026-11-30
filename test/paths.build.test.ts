import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const ROOT = new URL('..', import.meta.url).pathname;

function walk(dir: string, out: string[] = []): string[] {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
}

test('el build de Pages prefija las rutas y cada chunk con rutas importa el chunk url', () => {
  execFileSync('npx', ['astro', 'build'], {
    cwd: ROOT,
    env: { ...process.env, GITHUB_ACTIONS: 'true' },
    stdio: 'pipe',
  });

  const dist = join(ROOT, 'dist');
  const htmls = walk(dist).filter((f) => f.endsWith('.html'));
  assert.equal(htmls.length, 8, `rutas construidas: ${htmls.length}`);

  const badAttrs: string[] = [];
  for (const file of htmls) {
    for (const m of readFileSync(file, 'utf8').matchAll(/(href|src)="(\/[^"]*)"/g)) {
      if (!m[2].startsWith('/boceto-tickets/')) badAttrs.push(`${relative(dist, file)} ${m[1]}="${m[2]}"`);
    }
  }
  assert.deepEqual(badAttrs, [], `rutas root-absolute sin base:\n${badAttrs.join('\n')}`);

  const badCalls: string[] = [];
  const checked: string[] = [];
  for (const file of htmls) {
    const html = readFileSync(file, 'utf8');
    for (const m of html.matchAll(/src="\/boceto-tickets\/_astro\/([^"]*\.js)"/g)) {
      const chunk = readFileSync(join(dist, '_astro', m[1]), 'utf8');
      const routes = Array.from(chunk.matchAll(/"(\/(?:compra|checkout|entrada|puerta|admin)\/[^"]*)"/g));
      if (routes.length === 0) continue;
      checked.push(m[1]);
      if (!/from"\.\/url\.[^"]*\.js"/.test(chunk)) {
        badCalls.push(`${relative(dist, file)} ${m[1]} arma rutas y no importa el chunk url`);
      }
      for (const route of routes) {
        if (!/[A-Za-z_$]+\($/.test(chunk.slice(0, route.index ?? 0))) {
          badCalls.push(`${relative(dist, file)} ${m[1]} ${route[1]} no va dentro de u()`);
        }
      }
    }
  }
  assert.ok(checked.length >= 4, `chunks con rutas revisados: ${checked.length}`);
  assert.deepEqual(badCalls, [], `rutas sin u():\n${badCalls.join('\n')}`);
});
