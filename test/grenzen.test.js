import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { MODI, pruefeSpiel } from '../js/game.js';

const spiel = (sonder) => ({
  aussetzer: [],
  re: [0, 2],
  augenRe: 121,
  ansagen: { re: false, kontra: false },
  absagen: { re: null, kontra: null },
  sonder: {
    re: { doppelkopf: 0, fuchs: 0, ...sonder.re },
    kontra: { doppelkopf: 0, fuchs: 0, ...sonder.kontra },
  },
  karlchen: null,
});

describe('Obergrenzen für Doppelköpfe und Füchse', () => {
  test('Vierer: höchstens 4 Doppelköpfe und 2 Füchse', () => {
    assert.equal(MODI.vier.maxDoppelkopf, 4);
    assert.equal(MODI.vier.maxFuchs, 2);
  });

  test('Vierer: 4 Doppelköpfe sind erlaubt, 5 nicht', () => {
    assert.doesNotThrow(() => pruefeSpiel(spiel({ re: { doppelkopf: 4 } }), 'vier'));
    assert.throws(() => pruefeSpiel(spiel({ re: { doppelkopf: 5 } }), 'vier'), /0 bis 4/);
  });

  test('Vierer: Doppelköpfe beider Parteien zusammen höchstens 4', () => {
    assert.throws(
      () => pruefeSpiel(spiel({ re: { doppelkopf: 3 }, kontra: { doppelkopf: 2 } }), 'vier'),
      /höchstens 4 Doppelköpfe/,
    );
  });

  test('Vierer: Füchse beider Parteien zusammen höchstens 2', () => {
    assert.doesNotThrow(() => pruefeSpiel(spiel({ re: { fuchs: 1 }, kontra: { fuchs: 1 } }), 'vier'));
    assert.throws(
      () => pruefeSpiel(spiel({ re: { fuchs: 2 }, kontra: { fuchs: 1 } }), 'vier'),
      /höchstens 2 Füchse/,
    );
  });

  test('Sechser mit drei Re-Damen: 360 Augen, Grenzen 6 und 3 (Annahme)', () => {
    assert.equal(MODI.sechsReDamen.maxDoppelkopf, 6);
    assert.equal(MODI.sechsReDamen.maxFuchs, 3);
  });
});
