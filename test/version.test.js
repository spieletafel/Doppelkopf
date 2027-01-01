// Prüft, dass Cache-Name im Service Worker und Versionsparameter in index.html zusammenpassen
// und dass alle Dateien aus ASSETS wirklich im Repo liegen.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const lies = (p) => readFileSync(join(root, p), 'utf8');

test('Cache-Name und ?v= der App-Dateien sind gesetzt und gleich gezählt', () => {
  const sw = lies('sw.js');
  const html = lies('index.html');
  const cache = sw.match(/const CACHE = '(doppelkopf-zaehler-v\d+)'/);
  assert.ok(cache, 'CACHE-Name fehlt in sw.js');
  const version = cache[1].match(/v(\d+)$/)[1];
  const css = html.match(/css\/style\.css\?v=(\d+)/);
  const js = html.match(/js\/app\.js\?v=(\d+)/);
  assert.ok(css && js, 'Versionsparameter fehlt in index.html');
  assert.equal(css[1], version, 'css/style.css?v= passt nicht zum Cache-Namen');
  assert.equal(js[1], version, 'js/app.js?v= passt nicht zum Cache-Namen');
});

test('Alle Dateien aus ASSETS existieren', () => {
  const sw = lies('sw.js');
  const block = sw.match(/const ASSETS = \[([\s\S]*?)\];/)[1];
  const pfade = [...block.matchAll(/'\.\/([^']*)'/g)].map((m) => m[1]).filter(Boolean);
  for (const p of pfade) assert.ok(existsSync(join(root, p)), `fehlt: ${p}`);
});

test('Der Service Worker wird nur bei sicherem Kontext registriert', () => {
  const app = lies('js/app.js');
  assert.match(app, /if \('serviceWorker' in navigator && window\.isSecureContext\)/);
  assert.match(app, /navigator\.serviceWorker\.register\('\.\/sw\.js'\)/);
});
