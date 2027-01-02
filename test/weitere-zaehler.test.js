// Jede Zähl-App und die Übersicht müssen im Block „Weitere Zähler“ verlinkt sein.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const html = readFileSync(join(root, 'index.html'), 'utf8');

// Stand der Landingpage (spieletafel.github.io) am 2027-01-01
const ZAEHLER = ['dart', 'kniffel', 'skat', 'spielblock-allgemein', 'triominos', 'wizard'];

test('Block „Weitere Zähler“ mit Überschrift', () => {
  assert.match(html, /<h2 id="weitere-titel">Weitere Zähler<\/h2>/);
});

test('Link auf die Übersicht aller Zähler', () => {
  assert.match(html, /href="\.\.\/">Übersicht aller Zähler<\/a>/);
});

for (const slug of ZAEHLER) {
  test(`Link auf ${slug}`, () => {
    assert.match(html, new RegExp(`href="\\.\\./${slug}/"`));
  });
}
