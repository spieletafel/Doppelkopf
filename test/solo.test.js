import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import {
  SPIELARTEN,
  SOLO_ARTEN,
  STANDARD_SOLI,
  auswerten,
  eintragen,
  korrigieren,
  neuesSpiel,
  normalisiereZustand,
  pruefeSpiel,
} from '../js/game.js';

// Eingabe für ein Solo. Der Solospieler steht auf Platz `solo` (Standard: 0).
function solo(extra = {}) {
  return {
    art: 'farbe-kreuz',
    aussetzer: [],
    re: [0],
    augenRe: 121,
    ansagen: { re: false, kontra: false },
    absagen: { re: null, kontra: null },
    stichlos: null,
    sonder: { re: { doppelkopf: 0, fuchs: 0 }, kontra: { doppelkopf: 0, fuchs: 0 } },
    karlchen: null,
    ...extra,
  };
}

const zustand = (extra = {}) => neuesSpiel({ modus: 'vier', spieler: ['A', 'B', 'C', 'D'], ...extra });

describe('Soli nach TSR 2.3.3 (Fundstellen)', () => {
  test('Alle sieben Soli sind im Katalog und standardmäßig eingeschaltet', () => {
    assert.deepEqual(SOLO_ARTEN, [
      'farbe-kreuz', 'farbe-pik', 'farbe-herz', 'farbe-karo', 'dame', 'bube', 'fleischlos',
    ]);
    assert.deepEqual(STANDARD_SOLI, SOLO_ARTEN);
  });

  test('Jede Spielart hat einen Namen und eine Fundstelle', () => {
    for (const [key, art] of Object.entries(SPIELARTEN)) {
      assert.ok(art.name, `${key} hat keinen Namen`);
      assert.match(art.fundstelle, /^TSR /, `${key} hat keine Fundstelle`);
    }
  });
});

describe('Punktwertung beim Solo (TSR 7.2.4)', () => {
  test('Farbsolo gewonnen: Solospieler +3, jeder Gegner −1', () => {
    const e = auswerten(solo({ augenRe: 121 }), 'vier');
    assert.equal(e.solo, true);
    assert.equal(e.faktor, 3);
    assert.equal(e.sieger, 're');
    assert.deepEqual(e.delta, [3, -1, -1, -1]);
  });

  test('Farbsolo verloren: Solospieler −3, jeder Gegner +1', () => {
    const e = auswerten(solo({ augenRe: 100 }), 'vier');
    assert.equal(e.sieger, 'kontra');
    assert.deepEqual(e.delta, [-3, 1, 1, 1]);
  });

  test('Solo mit Ansage „Re“ und 150 Augen: Grundwert 1 + Ansage 2 = 3, also +9 / −3', () => {
    const e = auswerten(solo({ augenRe: 150, ansagen: { re: true, kontra: false } }), 'vier');
    assert.deepEqual(e.delta, [9, -3, -3, -3]);
  });

  test('Kontra gewinnt ohne Sonderpunkte: auch die Kreuz-Damen-Prämie entfällt', () => {
    // Beim Normalspiel gäbe es hier +1 „gegen die Kreuz-Damen“ für Kontra. Beim Solo nicht.
    const e = auswerten(solo({ augenRe: 119 }), 'vier');
    assert.equal(e.sieger, 'kontra');
    assert.equal(e.sonder.kontra, 0);
    assert.deepEqual(e.delta, [-3, 1, 1, 1]);
  });

  test('Fleischloser, Solo-Spieler hat keinen Stich: Grundwert und Schwarz, also +5 für Kontra', () => {
    // Gewinn für Kontra (1), unter 90/60/30 (3), Re schwarz (1) = 5
    const e = auswerten(solo({ art: 'fleischlos', augenRe: 0, stichlos: 're' }), 'vier');
    assert.equal(e.sieger, 'kontra');
    assert.deepEqual(e.delta, [-15, 5, 5, 5]);
  });

  test('Fünf Spieler: der Geber setzt aus (0), Solospieler +3, drei Gegner −1', () => {
    const e = auswerten(solo({ aussetzer: [4], re: [0] }), 'fuenf');
    assert.deepEqual(e.delta, [3, -1, -1, -1, 0]);
  });

  test('Sechs Spieler, zwei setzen aus: zwei Aussetzer bekommen 0, Solo bleibt 1 gegen 3', () => {
    const e = auswerten(solo({ aussetzer: [4, 5], re: [0] }), 'sechsAussetzen');
    assert.equal(e.faktor, 3);
    assert.deepEqual(e.delta, [3, -1, -1, -1, 0, 0]);
  });

  test('Die Summe ist bei jedem Solo und jedem Ergebnis 0', () => {
    const arten = SOLO_ARTEN;
    const faelle = [
      { modus: 'vier', aussetzer: [], re: [0] },
      { modus: 'fuenf', aussetzer: [4], re: [2] },
      { modus: 'sechsAussetzen', aussetzer: [0, 1], re: [3] },
    ];
    for (const art of arten) {
      for (const f of faelle) {
        for (let augen = 0; augen <= 240; augen += 10) {
          for (const ansage of [false, true]) {
            const e = auswerten(
              solo({ art, aussetzer: f.aussetzer, re: f.re, augenRe: augen, ansagen: { re: ansage, kontra: false } }),
              f.modus,
            );
            const summe = e.delta.reduce((a, b) => a + b, 0);
            assert.equal(summe, 0, `${art} ${f.modus} augen ${augen} ansage ${ansage}`);
          }
        }
      }
    }
  });
});

describe('Eingabe beim Solo', () => {
  test('Genau ein Solospieler', () => {
    assert.throws(() => pruefeSpiel(solo({ re: [0, 2] }), 'vier'), /genau 1 Spieler/);
  });

  test('Keine Sonderpunkte beim Solo', () => {
    assert.throws(
      () => pruefeSpiel(solo({ sonder: { re: { doppelkopf: 1, fuchs: 0 }, kontra: { doppelkopf: 0, fuchs: 0 } } }), 'vier'),
      /keine Sonderpunkte/,
    );
    assert.throws(() => pruefeSpiel(solo({ karlchen: 'kontra' }), 'vier'), /keine Sonderpunkte/);
  });

  test('Im Modus „drei Re-Damen“ gibt es keine Soli', () => {
    assert.throws(() => pruefeSpiel(solo({ re: [0] }), 'sechsReDamen'), /keine Soli/);
  });

  test('Unbekannte Spielart wird abgelehnt', () => {
    assert.throws(() => pruefeSpiel(solo({ art: 'hochzeit' }), 'vier'), /Unbekannte Spielart/);
  });

  test('Eine Absage braucht auch beim Solo die eigene Ansage', () => {
    assert.throws(
      () => pruefeSpiel(solo({ absagen: { re: '90', kontra: null } }), 'vier'),
      /6\.3\.2/,
    );
  });

  test('Normalspiel bleibt wie bisher: zwei Re-Spieler', () => {
    const e = auswerten({ ...solo({ art: 'normal', re: [0, 2] }) }, 'vier');
    assert.equal(e.solo, false);
    assert.equal(e.faktor, 1);
    assert.deepEqual(e.delta, [1, -1, 1, -1]);
  });
});

describe('Spielleiter schaltet Soli ein und aus', () => {
  test('neuesSpiel übernimmt nur bekannte Soli in fester Reihenfolge', () => {
    const z = zustand({ soli: ['dame', 'unbekannt', 'farbe-kreuz'] });
    assert.deepEqual(z.soli, ['farbe-kreuz', 'dame']);
  });

  test('Ohne Angabe sind alle Soli an', () => {
    assert.deepEqual(zustand().soli, STANDARD_SOLI);
  });

  test('Ausgeschaltetes Solo kann nicht eingetragen werden', () => {
    const z = zustand({ soli: ['dame'] });
    assert.throws(() => eintragen(z, solo({ art: 'bube' })), /Bubensolo ist in dieser Runde ausgeschaltet/);
    assert.doesNotThrow(() => eintragen(z, solo({ art: 'dame' })));
  });

  test('Normalspiel geht immer, auch ohne ein einziges Solo', () => {
    const z = zustand({ soli: [] });
    assert.doesNotThrow(() => eintragen(z, solo({ art: 'normal', re: [0, 2] })));
  });

  test('Ein bereits eingetragenes Solo bleibt korrigierbar, auch wenn es inzwischen ausgeschaltet ist', () => {
    const z = eintragen(zustand(), solo({ art: 'bube' }));
    const id = z.ereignisse[0].id;
    const aus = { ...z, soli: [] };
    assert.doesNotThrow(() => korrigieren(aus, id, solo({ art: 'bube', augenRe: 130 })));
    assert.throws(() => korrigieren(aus, id, solo({ art: 'dame', augenRe: 130 })), /ausgeschaltet/);
  });
});

describe('Gespeicherter Stand mit Soli', () => {
  test('Ältere Stände ohne Soli-Liste: alle Soli sind an, Spiele bleiben Normalspiele', () => {
    const alt = {
      version: 1,
      modus: 'vier',
      spieler: ['A', 'B', 'C', 'D'],
      ziel: null,
      ereignisse: [
        {
          id: 1,
          typ: 'spiel',
          eingabe: { aussetzer: [], re: [0, 2], augenRe: 121, ansagen: {}, absagen: {}, sonder: {}, karlchen: null },
        },
      ],
      naechsteId: 2,
    };
    const z = normalisiereZustand(alt);
    assert.deepEqual(z.soli, STANDARD_SOLI);
    assert.equal(z.ereignisse[0].eingabe.art, 'normal');
    assert.deepEqual(auswerten(z.ereignisse[0].eingabe, 'vier').delta, [1, -1, 1, -1]);
  });

  test('Eine Spielart ohne bekannten Namen wird beim Laden verworfen', () => {
    const z = normalisiereZustand({
      version: 1,
      modus: 'vier',
      spieler: ['A', 'B', 'C', 'D'],
      ereignisse: [{ id: 1, typ: 'spiel', eingabe: solo({ art: 'gibtsnicht' }) }],
      naechsteId: 2,
    });
    assert.equal(z.ereignisse.length, 0);
  });
});
