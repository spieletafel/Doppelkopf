// Prüft die Aussagen über Spielerzahl und die Pflichttexte gegen den Code.
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { MIN_PLAYERS, MAX_PLAYERS, MODI } from '../js/game.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const lies = (p) => readFileSync(join(root, p), 'utf8');
const html = lies('index.html');
const app = lies('js/app.js');
const readme = lies('README.md');

describe('Spielerzahl steht gleich in Code und Text', () => {
  test('Bereich aus den Konstanten', () => {
    assert.equal(MIN_PLAYERS, 4);
    assert.equal(MAX_PLAYERS, 6);
    assert.ok(Object.values(MODI).every((m) => m.spieler >= MIN_PLAYERS && m.spieler <= MAX_PLAYERS));
  });

  test('Meta-Beschreibung und Intro nennen den Bereich', () => {
    const bereich = `${MIN_PLAYERS} bis ${MAX_PLAYERS} Spieler`;
    assert.match(html, new RegExp(`<meta name="description" content="[^"]*${bereich}`));
    assert.match(html, new RegExp(`Punkte für ${bereich}`));
    assert.match(readme, new RegExp(bereich));
  });

  test('Die Auswahl in der App bietet 4, 5 und 6 an, die Namen sind auf MAX_PLAYERS begrenzt', () => {
    assert.match(app, /\[4, 5, 6\]\.map/);
    assert.match(app, /Array\(MAX_PLAYERS\)\.fill/);
  });
});

describe('Pflichttexte', () => {
  test('Schalter heißt „Keine Bildschirmsperre“ und die Kopfzeile „Ohne Sperre“', () => {
    assert.match(html, /Keine Bildschirmsperre/);
    assert.match(html, /Ohne Sperre/);
    assert.doesNotMatch(html, /Wach halten|Bildschirm anlassen/);
  });

  test('Rückspiel heißt „Rückspiel mit denselben Spielern“', () => {
    assert.match(html, /Rückspiel mit denselben Spielern/);
  });

  test('Datenschutz, Hinweis und Fehler-Link stehen unter der Navigation', () => {
    assert.match(html, /Inoffizielles Hilfsmittel\. Spielnamen und Marken gehören den jeweiligen Rechteinhabern\./);
    assert.match(html, /Datenschutz: kein Konto, kein Tracking\. Namen und Spielstände bleiben in deinem Browser\./);
    assert.match(html, /https:\/\/github\.com\/spieletafel\/Doppelkopf\/issues/);
  });

  test('Info-Knopf hat ein aria-label', () => {
    assert.match(html, /class="info-btn" id="btn-info" aria-label="[^"]+"/);
  });

  test('Die Anrede ist du, nie Sie oder Ihr in den sichtbaren Texten', () => {
    const sichtbar = html.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, ' ');
    assert.doesNotMatch(sichtbar, /\b(Sie|Ihr|Ihnen|Ihre)\b/);
    const strings = [...app.matchAll(/'([^'\n]{4,})'|`([^`\n]{4,})`/g)].map((m) => m[1] ?? m[2]);
    for (const s of strings) assert.doesNotMatch(s, /\b(Sie|Ihr|Ihnen|Ihre)\b/, s);
  });
});
