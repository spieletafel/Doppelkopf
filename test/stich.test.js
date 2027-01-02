import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import {
  MODI,
  auswerten,
  gewinnschwelle,
  normalisiereZustand,
  pruefeSpiel,
  stichlosAus,
} from '../js/game.js';

// Eingabe ohne Soli. Standard: Re mit zwei Spielern, 121 Augen.
function spiel(extra = {}) {
  return {
    aussetzer: [],
    re: [0, 2],
    augenRe: 121,
    ansagen: { re: false, kontra: false },
    absagen: { re: null, kontra: null },
    sonder: { re: { doppelkopf: 0, fuchs: 0 }, kontra: { doppelkopf: 0, fuchs: 0 } },
    karlchen: null,
    ...extra,
  };
}

describe('Keine Stiche wird aus den Augen abgeleitet', () => {
  test('Re 0 Augen heißt Re ohne Stich, alle Augen heißt Kontra ohne Stich (240)', () => {
    assert.equal(stichlosAus(0, 240), 're');
    assert.equal(stichlosAus(240, 240), 'kontra');
    assert.equal(stichlosAus(121, 240), null);
  });

  test('Sechs Spieler mit drei Re-Damen: 0 und 360 Augen (360)', () => {
    assert.equal(stichlosAus(0, 360), 're');
    assert.equal(stichlosAus(360, 360), 'kontra');
    assert.equal(stichlosAus(240, 360), null);
  });

  test('Die Eingabe enthält kein Stich-Feld mehr, das Ergebnis trägt den abgeleiteten Wert', () => {
    assert.equal(pruefeSpiel(spiel({ augenRe: 0, re: [0, 2] }), 'vier').stichlos, 're');
    assert.equal(pruefeSpiel(spiel({ augenRe: 240 }), 'vier').stichlos, 'kontra');
    assert.equal(pruefeSpiel(spiel({ augenRe: 100 }), 'vier').stichlos, null);
  });

  test('Schwarz-Absage gewinnt, wenn die Gegenpartei 0 Augen hat (derived)', () => {
    // Kontra sagt „schwarz“ ab, Re hat 0 Augen, also keinen Stich: Kontra gewinnt
    const e = auswerten(spiel({ augenRe: 0, ansagen: { re: false, kontra: true }, absagen: { re: null, kontra: 'schwarz' } }), 'vier');
    assert.equal(e.sieger, 'kontra');
  });

  test('Alter Eintrag mit gespeichertem Stich-Feld wird still korrigiert auf den abgeleiteten Wert', () => {
    const z = normalisiereZustand({
      version: 1,
      modus: 'vier',
      spieler: ['A', 'B', 'C', 'D'],
      ereignisse: [{ id: 1, typ: 'spiel', eingabe: spiel({ augenRe: 121, stichlos: 're' }) }],
      naechsteId: 2,
    });
    assert.equal(z.ereignisse.length, 1);
    assert.equal(z.ereignisse[0].eingabe.stichlos, null);
  });
});

describe('Sechs Spieler mit drei Re-Damen: 360 Augen', () => {
  const modus = 'sechsReDamen';

  test('Modus hat 360 Augen, die anderen 240', () => {
    assert.equal(MODI.sechsReDamen.augen, 360);
    assert.equal(MODI.vier.augen, 240);
    assert.equal(MODI.fuenf.augen, 240);
    assert.equal(MODI.sechsAussetzen.augen, 240);
  });

  test('Augen über 360 werden abgelehnt, 240 ist gültig', () => {
    assert.throws(() => pruefeSpiel(spiel({ re: [0, 2, 4], augenRe: 361 }), modus), /zwischen 0 und 360/);
    assert.doesNotThrow(() => pruefeSpiel(spiel({ re: [0, 2, 4], augenRe: 240 }), modus));
  });

  test('Kontra bekommt den Rest bis 360', () => {
    const e = auswerten(spiel({ re: [0, 2, 4], augenRe: 200 }), modus);
    assert.deepEqual(e.augen, { re: 200, kontra: 160 });
  });

  test('Re mit 0 Augen: Re ohne Stich. Re mit 360: Kontra ohne Stich', () => {
    assert.equal(auswerten(spiel({ re: [0, 2, 4], augenRe: 0 }), modus).stichlos, 're');
    assert.equal(auswerten(spiel({ re: [0, 2, 4], augenRe: 360 }), modus).stichlos, 'kontra');
  });

  test('Gewinnschwelle ist die Hälfte plus 1, bei 360 also 181 (Annahme)', () => {
    assert.equal(gewinnschwelle(360, false), 181);
    assert.equal(gewinnschwelle(360, true), 180);
    assert.equal(auswerten(spiel({ re: [0, 2, 4], augenRe: 181 }), modus).sieger, 're');
    assert.equal(auswerten(spiel({ re: [0, 2, 4], augenRe: 180 }), modus).sieger, 'kontra');
  });

  test('Summe der Augen bleibt 360 in der Vorschau-Rechnung', () => {
    const e = auswerten(spiel({ re: [0, 2, 4], augenRe: 123 }), modus);
    assert.equal(e.augen.re + e.augen.kontra, 360);
  });
});

describe('Gewinnschwelle bei 240 Augen unverändert', () => {
  test('121 und 120 wie im DDV-Text', () => {
    assert.equal(gewinnschwelle(240, false), 121);
    assert.equal(gewinnschwelle(240, true), 120);
  });
});
