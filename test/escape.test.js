// Jeder Wert aus Nutzereingaben geht durch die Escape-Funktion, bevor er ins Markup kommt.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const app = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'js', 'app.js'), 'utf8');

test('innerHTML wird nur in setHtml gesetzt', () => {
  const treffer = [...app.matchAll(/innerHTML\s*=/g)];
  assert.equal(treffer.length, 1, 'innerHTML darf nur einmal vorkommen');
  assert.match(app, /function setHtml\(el, r\) \{\s*el\.innerHTML = r\.t;/);
});

test('Markup entsteht nur über html``, das jeden Wert escaped', () => {
  assert.match(app, /function html\(strings, \.\.\.werte\)/);
  assert.match(app, /const ESC = \{ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' \}/);
});

test('roh() bekommt nur feste Markup-Teile, nie einen Nutzerwert', () => {
  // Aufrufe mit Argument: nur feste Texte wie 'checked' sind erlaubt.
  // Ausgenommen sind die Definition und html``, das sein eigenes Ergebnis weitergibt.
  const aufrufe = [...app.matchAll(/roh\(([^)]*)\)/g)]
    .map((m) => m[1])
    .filter((a) => a !== '' && a !== 't' && a !== 'out');
  const erlaubt = /^'(checked|disabled|selected|re|kontra|spitze)?'$/;
  for (const a of aufrufe) {
    assert.ok(erlaubt.test(a), `roh() mit unerwartetem Argument: ${a}`);
  }
});
