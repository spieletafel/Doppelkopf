import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import {
  neuesSpiel, eintragen, korrigieren, loeschen, beenden, bockStarten, bockInfo, bockFaktorNaechstes,
  bockVorschlag, stand, normalisiereZustand, spielListe, auswerten, BOCK_FAKTOR, geberVon,
} from '../js/game.js';

const NAMEN = ['A', 'B', 'C', 'D'];
const eingabe = (augenRe, re = [0, 2]) => ({
  aussetzer: [], re, augenRe,
  ansagen: { re: false, kontra: false }, absagen: { re: null, kontra: null },
  sonder: { re: { doppelkopf: 0, fuchs: 0 }, kontra: { doppelkopf: 0, fuchs: 0 } },
  karlchen: null,
});
const neu = (extra = {}) => neuesSpiel({ modus: 'vier', spieler: NAMEN, ziel: null, ...extra });

describe('Bockrunden', () => {
  test('Geber wechselt mit jedem Spiel', () => {
    assert.deepEqual([1, 2, 3, 4, 5].map((nr) => geberVon('vier', nr)), [0, 1, 2, 3, 0]);
  });

  test('Ohne Auslösung gibt es keinen Bock und Faktor 1', () => {
    let s = neu();
    s = eintragen(s, eingabe(121));
    assert.equal(bockInfo(s), null);
    assert.equal(bockFaktorNaechstes(s), 1);
    assert.equal(spielListe(s)[0].bock, 1);
  });

  test('Bock nach Spiel 1 bei vier Spielern: Spiele 2 bis 5 doppelt, Spiel 6 nicht mehr', () => {
    let s = neu();
    s = eintragen(s, eingabe(121));
    s = bockStarten(s);
    assert.deepEqual(bockInfo(s), { ausloeserNr: 1, bisNr: 5 });
    for (const nr of [2, 3, 4, 5]) {
      s = eintragen(s, eingabe(121));
      assert.equal(spielListe(s).at(-1).bock, BOCK_FAKTOR, `Spiel ${nr}`);
    }
    assert.equal(bockInfo(s), null, 'Spiel 6 ist nicht mehr in der Bockrunde');
    s = eintragen(s, eingabe(121));
    assert.equal(spielListe(s).at(-1).bock, 1, 'Spiel 6 zählt einfach');
  });

  test('Dauer richtet sich nach der Spielerzahl: bei fünf Spielern fünf Spiele', () => {
    const fuenf = ['A', 'B', 'C', 'D', 'E'];
    let s = neuesSpiel({ modus: 'fuenf', spieler: fuenf, ziel: null });
    s = eintragen(s, { ...eingabe(121), aussetzer: [0], re: [1, 2] });
    s = bockStarten(s);
    assert.equal(bockInfo(s).bisNr, 6);
    for (let i = 0; i < 5; i++) s = eintragen(s, { ...eingabe(121), aussetzer: [0], re: [1, 2] });
    assert.equal(spielListe(s).filter((x) => x.bock === 2).length, 5);
    assert.equal(bockInfo(s), null);
  });

  test('Bockspiel verdoppelt alle Punkte, auch Sonderpunkte', () => {
    const e = { ...eingabe(121), sonder: { re: { doppelkopf: 2, fuchs: 0 }, kontra: { doppelkopf: 0, fuchs: 0 } } };
    const normal = auswerten(e, 'vier');
    const doppelt = auswerten(e, 'vier', BOCK_FAKTOR);
    assert.deepEqual(doppelt.delta, normal.delta.map((d) => d * 2));
    assert.equal(doppelt.vRe, normal.vRe * 2);
    assert.equal(doppelt.bock, 2);
  });

  test('stand() rechnet Bockspiele doppelt in den Endstand ein', () => {
    let s = neu();
    s = eintragen(s, eingabe(121));
    const eins = stand(s).punkte;
    s = bockStarten(s);
    s = eintragen(s, eingabe(121));
    const zwei = stand(s).punkte;
    const zuwachs = zwei.map((p, i) => p - eins[i]);
    assert.deepEqual(zuwachs, auswerten(eingabe(121), 'vier').delta.map((d) => d * 2));
  });

  test('Bockrunde startet nur mit Spiel, nicht doppelt und nicht, wenn ausgeschaltet', () => {
    assert.throws(() => bockStarten(neu()), /Vor der ersten/);
    let s = eintragen(neu(), eingabe(121));
    s = bockStarten(s);
    assert.throws(() => bockStarten(s), /schon eine Bockrunde/);
    const aus = eintragen(neu({ bockrunden: false }), eingabe(121));
    assert.throws(() => bockStarten(aus), /ausgeschaltet/);
    assert.equal(aus.bockrunden, false);
    assert.equal(neu().bockrunden, true);
  });

  test('Bock nach dem Ende der Runde ist nicht möglich', () => {
    let s = eintragen(neu(), eingabe(121));
    s = beenden(s);
    assert.throws(() => bockStarten(s), /beendet/);
  });

  test('Neue Bockrunde nach Ablauf der alten', () => {
    let s = neu();
    s = eintragen(s, eingabe(121));
    s = bockStarten(s);
    for (let i = 0; i < 4; i++) s = eintragen(s, eingabe(121));
    s = bockStarten(s);
    assert.deepEqual(bockInfo(s), { ausloeserNr: 5, bisNr: 9 });
  });

  test('Löschen des Auslösers beendet die Bockrunde', () => {
    let s = neu();
    s = eintragen(s, eingabe(121));
    const id = spielListe(s)[0].id;
    s = bockStarten(s);
    s = eintragen(s, eingabe(121));
    assert.equal(spielListe(s)[1].bock, 2);
    s = loeschen(s, id);
    assert.equal(bockInfo(s), null);
  });

  test('Korrektur behält den Bock-Faktor des ursprünglichen Spiels', () => {
    let s = neu();
    s = eintragen(s, eingabe(121));
    s = bockStarten(s);
    s = eintragen(s, eingabe(100));
    const id = spielListe(s)[1].id;
    s = korrigieren(s, id, eingabe(130));
    assert.equal(spielListe(s)[1].bock, 2);
    assert.equal(spielListe(s)[1].eingabe.augenRe, 130);
  });

  test('Vorschlag: Nullspiel und verlorenes Solo, sonst nicht', () => {
    assert.equal(bockVorschlag(eingabe(0), 'vier'), true, 'Re ohne Stich');
    assert.equal(bockVorschlag(eingabe(240), 'vier'), true, 'Kontra ohne Stich');
    assert.equal(bockVorschlag(eingabe(121), 'vier'), false, 'normales Spiel');
    const soloVerloren = { ...eingabe(100, [0]), art: 'dame' };
    assert.equal(bockVorschlag(soloVerloren, 'vier'), true, 'Solo verloren');
    const soloGewonnen = { ...eingabe(200, [0]), art: 'dame' };
    assert.equal(bockVorschlag(soloGewonnen, 'vier'), false, 'Solo gewonnen');
  });

  test('Gespeicherter Stand: Faktor bleibt erhalten, älterer Stand ohne Schalter hat Bock an', () => {
    let s = neu();
    s = eintragen(s, eingabe(121));
    s = bockStarten(s);
    s = eintragen(s, eingabe(121));
    const zurueck = normalisiereZustand(JSON.parse(JSON.stringify(s)));
    assert.equal(zurueck.bockrunden, true);
    assert.equal(spielListe(zurueck)[1].bock, 2);
    assert.deepEqual(stand(zurueck).punkte, stand(s).punkte);
    const alt = normalisiereZustand({ modus: 'vier', spieler: NAMEN, ereignisse: [] });
    assert.equal(alt.bockrunden, true);
  });
});
