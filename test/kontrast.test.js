// Kontrast nach WCAG 2.x. Die Farben stehen in css/style.css; dieser Test liest sie von dort.
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const css = readFileSync(join(here, '..', 'css', 'style.css'), 'utf8');

// Liest eine CSS-Variable. Im Dunkelmodus gilt der Hellwert, wenn nichts Eigenes gesetzt ist.
const DUNKEL = css.indexOf('@media (prefers-color-scheme: dark)');
const hellBlock = css.slice(0, DUNKEL);
const dunkelBlock = css.slice(DUNKEL);
function variable(name, block = ':root') {
  const suche = (text) => text.match(new RegExp(`--${name}:\\s*(#[0-9a-fA-F]{6})`))?.[1];
  const wert = block === 'dark' ? suche(dunkelBlock) ?? suche(hellBlock) : suche(hellBlock);
  assert.ok(wert, `Variable --${name} fehlt`);
  return wert;
}

function kanal(c) {
  const v = parseInt(c, 16) / 255;
  return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
}
export function relLum(hex) {
  const h = hex.replace('#', '');
  return 0.2126 * kanal(h.slice(0, 2)) + 0.7152 * kanal(h.slice(2, 4)) + 0.0722 * kanal(h.slice(4, 6));
}
export function kontrast(a, b) {
  const [hell, dunkel] = [relLum(a), relLum(b)].sort((x, y) => y - x);
  return (hell + 0.05) / (dunkel + 0.05);
}

describe('Sitzfarben: weiße Schrift mindestens 4,5:1', () => {
  for (let i = 1; i <= 6; i++) {
    test(`Sitz ${i}`, () => {
      const c = kontrast(variable(`sitz-${i}`), '#ffffff');
      assert.ok(c >= 4.5, `Sitz ${i}: ${c.toFixed(2)}:1`);
    });
  }
});

describe('Akzent und Text', () => {
  test('Hell: Knopf und Text mind. 4,5:1', () => {
    const k = kontrast(variable('akzent'), variable('akzent-text'));
    assert.ok(k >= 4.5, `Knopf hell: ${k.toFixed(2)}:1`);
    const t = kontrast(variable('text'), variable('card'));
    assert.ok(t >= 4.5, `Text auf Karte hell: ${t.toFixed(2)}:1`);
    const m = kontrast(variable('muted'), variable('card'));
    assert.ok(m >= 4.5, `Gedämpfter Text auf Karte hell: ${m.toFixed(2)}:1`);
  });

  test('Dunkel: Knopf und Text mind. 4,5:1', () => {
    const k = kontrast(variable('akzent', 'dark'), variable('akzent-text', 'dark'));
    assert.ok(k >= 4.5, `Knopf dunkel: ${k.toFixed(2)}:1`);
    const t = kontrast(variable('text', 'dark'), variable('card', 'dark'));
    assert.ok(t >= 4.5, `Text auf Karte dunkel: ${t.toFixed(2)}:1`);
    const m = kontrast(variable('muted', 'dark'), variable('card', 'dark'));
    assert.ok(m >= 4.5, `Gedämpfter Text dunkel: ${m.toFixed(2)}:1`);
  });
});
