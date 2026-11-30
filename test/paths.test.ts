import test from 'node:test';
import assert from 'node:assert/strict';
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

const astroFiles = walk(join(ROOT, 'src')).filter((f) => f.endsWith('.astro'));

function scriptBlocks(html: string): string[] {
  return Array.from(html.matchAll(/<script>([\s\S]*?)<\/script>/g), (m) => m[1]);
}

test('cada <script> que llama u() importa u desde lib/url', () => {
  const broken: string[] = [];
  for (const file of astroFiles) {
    const blocks = scriptBlocks(readFileSync(file, 'utf8'));
    blocks.forEach((block, index) => {
      const uses = /(^|[^\w.$])u\(\s*['"`]/.test(block);
      const imports = /import\s*\{[^}]*\bu\b[^}]*\}\s*from\s*['"][^'"]*url(\.ts)?['"]/.test(block);
      if (uses && !imports) broken.push(`${relative(ROOT, file)} script#${index}`);
    });
  }
  assert.deepEqual(broken, [], `scripts usan u() sin importarlo: ${broken.join(', ')}`);
});

test('ninguna ruta root-absolute se emite sin u() en plantillas ni en scripts', () => {
  const patterns: Array<[RegExp, string]> = [
    [/(href|src)="\/[^"]*"/g, 'atributo HTML root-absolute'],
    [/setAttribute\(\s*['"]href['"]\s*,\s*['"`]\/[^'"`]*/g, "setAttribute('href', '/...')"],
    [/\.href\s*=\s*['"`]\/[^'"`]*/g, "href = '/...'"],
    [/\bhref\s*:\s*['"`]\/[^'"`]*/g, "href: '/...'"],
    [/\bassign\(\s*['"`]\/[^'"`]*/g, "assign('/...')"],
    [/new URL\(\s*['"`]\/[^'"`]*/g, "new URL('/...')"],
    [/backHref=["']\/[^"']*/g, 'backHref="/..."'],
  ];
  const found: string[] = [];
  for (const file of astroFiles) {
    const text = readFileSync(file, 'utf8');
    for (const [re, label] of patterns) {
      for (const match of text.matchAll(re)) {
        const index = match.index ?? 0;
        if (/^\s*(\/\/|\/\*|\*)/m.test(text.slice(text.lastIndexOf('\n', index) + 1, index))) continue;
        const line = text.slice(0, index).split('\n').length;
        found.push(`${relative(ROOT, file)}:${line} ${label}`);
      }
    }
  }
  assert.deepEqual(found, [], `rutas sin base:\n${found.join('\n')}`);
});

test('el workflow de Pages mantiene triggers, permisos y acciones', () => {
  const yml = readFileSync(join(ROOT, '.github', 'workflows', 'deploy.yml'), 'utf8');
  assert.match(yml, /branches:\s*\[\s*main\s*\]/);
  assert.match(yml, /workflow_dispatch:/);
  assert.match(yml, /contents:\s*read/);
  assert.match(yml, /pages:\s*write/);
  assert.match(yml, /id-token:\s*write/);
  assert.match(yml, /withastro\/action@v3/);
  assert.match(yml, /actions\/deploy-pages@v4/);
  assert.match(yml, /name:\s*github-pages/);
  assert.match(yml, /page_url/);
});
