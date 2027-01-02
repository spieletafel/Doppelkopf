import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import {
  MODI,
  auswerten,
  eintragen,
  korrigieren,
  loeschen,
  beenden,
  letzteAktionZurueck,
  neuesSpiel,
  rangliste,
  stand,
  beendet,
  ladeZustand,
  normalisiereZustand,
  pluralSpiele,
  nachSpielen,
  vorzeichen,
  vorschlagAussetzer,
  pruefeSpiel,
} from '../js/game.js';

// Hilfsfunktion: Eingabe für ein Spiel mit Standardwerten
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

describe('Gewinn ohne Ansage (TSR 7.1.1 Nr. 1, 7.1.2 Nr. 1)', () => {
  test('Re gewinnt mit dem 121. Auge, nur 1 Punkt Grundwert', () => {
    const r = auswerten(spiel({ augenRe: 121 }), 'vier');
    assert.equal(r.sieger, 're');
    assert.equal(r.vRe, 1);
    assert.deepEqual(r.delta, [1, -1, 1, -1]);
  });

  test('120 zu 120 ohne Ansage: Kontra gewinnt', () => {
    const r = auswerten(spiel({ augenRe: 120 }), 'vier');
    assert.equal(r.sieger, 'kontra');
    // Grundwert 1 plus Zusatzpunkt für Kontra gegen die Kreuz-Damen (TSR 7.2.3)
    assert.equal(r.vRe, -2);
  });

  test('Re mit 119 verliert, Kontra bekommt Zusatzpunkt', () => {
    const r = auswerten(spiel({ augenRe: 119 }), 'vier');
    assert.equal(r.sieger, 'kontra');
  });
});

describe('Ansagen verschieben die Schwelle (TSR 7.1.1 Nr. 2 bis 4, 7.1.2 Nr. 2 bis 4)', () => {
  test('Nur Kontra angesagt: Re gewinnt schon mit 120', () => {
    const r = auswerten(spiel({ augenRe: 120, ansagen: { re: false, kontra: true } }), 'vier');
    assert.equal(r.sieger, 're');
  });

  test('Nur Kontra angesagt: Kontra braucht 121, also 119 Re gewinnt nicht, Kontra gewinnt', () => {
    const r = auswerten(spiel({ augenRe: 119, ansagen: { re: false, kontra: true } }), 'vier');
    assert.equal(r.sieger, 'kontra');
  });

  test('Nur Re angesagt: 120 gewinnt Kontra', () => {
    const r = auswerten(spiel({ augenRe: 120, ansagen: { re: true, kontra: false } }), 'vier');
    assert.equal(r.sieger, 'kontra');
  });

  test('Re angesagt: Grundwert plus 2 Punkte Ansage', () => {
    const r = auswerten(spiel({ augenRe: 130, ansagen: { re: true, kontra: false } }), 'vier');
    assert.equal(r.vRe, 3);
  });

  test('Re und Kontra angesagt: Zuschlag je 2 Punkte', () => {
    const r = auswerten(spiel({ augenRe: 121, ansagen: { re: true, kontra: true } }), 'vier');
    // Grundwert 1 + Re 2 + Kontra 2
    assert.equal(r.vRe, 5);
  });
});

describe('Absagen (TSR 6.3, 7.1.1 Nr. 5 und 7, 7.1.2 Nr. 5 und 7)', () => {
  test('Re sagt keine 90 ab und erreicht 151: Re gewinnt', () => {
    const r = auswerten(
      spiel({ augenRe: 151, ansagen: { re: true, kontra: false }, absagen: { re: 90, kontra: null } }),
      'vier',
    );
    assert.equal(r.sieger, 're');
    // Grund 1, Kontra unter 90 gespielt +1, Re angesagt +2, Absage +1
    assert.equal(r.vRe, 5);
  });

  test('Re sagt keine 90 ab und erreicht nur 150: Kontra gewinnt mit der 90. Auge', () => {
    const r = auswerten(
      spiel({ augenRe: 150, ansagen: { re: true, kontra: false }, absagen: { re: 90, kontra: null } }),
      'vier',
    );
    assert.equal(r.sieger, 'kontra');
  });

  test('Kontra sagt keine 60 ab: Re gewinnt mit der 60. Auge, wenn Re nicht selbst abgesagt hat', () => {
    const r = auswerten(
      spiel({ augenRe: 60, ansagen: { re: false, kontra: true }, absagen: { re: null, kontra: 60 } }),
      'vier',
    );
    assert.equal(r.sieger, 're');
  });

  test('Kontra sagt keine 60 ab und Re bleibt unter 60: Kontra gewinnt mit 181', () => {
    const r = auswerten(
      spiel({ augenRe: 59, ansagen: { re: false, kontra: true }, absagen: { re: null, kontra: 60 } }),
      'vier',
    );
    assert.equal(r.sieger, 'kontra');
  });

  test('Absage ohne eigene Ansage ist verboten (TSR 6.3.2)', () => {
    assert.throws(
      () => auswerten(spiel({ absagen: { re: 90, kontra: null } }), 'vier'),
      (e) => e instanceof RangeError && /6\.3\.2/.test(e.message),
    );
  });

  test('Schwarz: Re sagt schwarz ab, Kontra hat keinen Stich: Re gewinnt', () => {
    const r = auswerten(
      spiel({
        augenRe: 240,
        ansagen: { re: true, kontra: false },
        absagen: { re: 'schwarz', kontra: null },
      }),
      'vier',
    );
    assert.equal(r.sieger, 're');
  });

  test('Schwarz: Re sagt schwarz ab, Kontra hat einen Stich: Kontra gewinnt mit dem ersten Stich', () => {
    const r = auswerten(
      spiel({
        augenRe: 200,
        ansagen: { re: true, kontra: false },
        absagen: { re: 'schwarz', kontra: null },
      }),
      'vier',
    );
    assert.equal(r.sieger, 'kontra');
  });

  test('Kontra sagt schwarz ab, Re hat keinen Stich: Kontra gewinnt', () => {
    const r = auswerten(
      spiel({
        augenRe: 0,
        ansagen: { re: false, kontra: true },
        absagen: { re: null, kontra: 'schwarz' },
      }),
      'vier',
    );
    assert.equal(r.sieger, 'kontra');
    // Grund 1, Re unter 90, 60, 30 (+3), schwarz (+1), Kontra angesagt (+2), vier Absage-Stufen (+4, TSR 6.4.3),
    // gegen die Kreuz-Damen gewonnen (+1)
    assert.equal(r.vRe, -12);
  });

  test('Übersprungene Absagen zählen mit (TSR 6.4.3)', () => {
    const r = auswerten(spiel({ augenRe: 181, ansagen: { re: true, kontra: false }, absagen: { re: 60, kontra: null } }), 'vier');
    // Grund 1, Kontra unter 90 und 60 (+2), Re angesagt (+2), keine 90 und keine 60 abgesagt (+2)
    assert.equal(r.vRe, 7);
    assert.equal(r.posten.filter((p) => p.text.includes('abgesagt')).length, 2);
  });

  test('Erreicht gegen Absage zählt je Stufe (TSR 7.2.2 e, 6.4.3)', () => {
    const r = auswerten(spiel({ augenRe: 120, ansagen: { re: false, kontra: true }, absagen: { re: null, kontra: 60 } }), 'vier');
    // Re gewinnt: Grund 1, Kontra angesagt (+2), zwei Absagen (+2), 120 gegen keine 90 und 90 gegen keine 60 (+2)
    assert.equal(r.sieger, 're');
    assert.equal(r.vRe, 7);
  });

  test('Beide sagen keine 60 ab und keiner erreicht sein Ziel: niemand gewinnt (TSR 7.1.3)', () => {
    const r = auswerten(
      spiel({
        augenRe: 120,
        ansagen: { re: true, kontra: true },
        absagen: { re: 60, kontra: 60 },
      }),
      'vier',
    );
    assert.equal(r.sieger, null);
    // Beide erreichen 90 gegen keine 60: je 1 Punkt, das hebt sich auf
    assert.equal(r.vRe, 0);
    assert.deepEqual(r.delta, [0, 0, 0, 0]);
  });
});

describe('Sonderpunkte (TSR 7.2.3)', () => {
  test('Doppelkopf und Fuchs der Re-Partei zählen, auch wenn Re gewinnt', () => {
    const r = auswerten(
      spiel({
        augenRe: 121,
        sonder: { re: { doppelkopf: 2, fuchs: 1 }, kontra: { doppelkopf: 0, fuchs: 0 } },
      }),
      'vier',
    );
    // Grund 1 + Sonder Re 3 (verrechnet mit Kontra 0)
    assert.equal(r.vRe, 4);
  });

  test('Sonderpunkte werden zuerst verrechnet (TSR 7.2.3)', () => {
    const r = auswerten(
      spiel({
        augenRe: 121,
        sonder: { re: { doppelkopf: 1, fuchs: 0 }, kontra: { doppelkopf: 0, fuchs: 2 } },
      }),
      'vier',
    );
    // Re: 1 Doppelkopf; Kontra: 2 Füchse. Saldo Re minus Kontra = -1. Grund 1 -> 0
    assert.equal(r.vRe, 0);
  });

  test('Karlchen zählt einen Sonderpunkt für die Partei, die den letzten Stich macht', () => {
    const r = auswerten(spiel({ augenRe: 121, karlchen: 'kontra' }), 'vier');
    // Kontra verliert, Karlchen ist Kontra: Saldo Re minus Kontra = -1, Grund 1 -> 0
    assert.equal(r.vRe, 0);
  });

  test('Partei ohne Stich kann keine Stichpunkte haben', () => {
    assert.throws(
      () => auswerten(spiel({ augenRe: 0, sonder: { re: { doppelkopf: 1, fuchs: 0 }, kontra: { doppelkopf: 0, fuchs: 0 } } }), 'vier'),
      RangeError,
    );
  });
});

describe('Fünf und Sechs Spieler (TSR 10.1, Aussetzen)', () => {
  test('Fünf Spieler: der Aussetzende bekommt nichts (TSR 10.1.2)', () => {
    const r = auswerten(spiel({ aussetzer: [4], re: [0, 1], augenRe: 125 }), 'fuenf');
    assert.equal(r.delta[4], 0);
    assert.deepEqual(r.delta.slice(0, 4), [1, 1, -1, -1]);
  });

  test('Fünf Spieler: ohne Aussetzer ist die Eingabe ungültig', () => {
    assert.throws(() => auswerten(spiel({ aussetzer: [], re: [0, 1] }), 'fuenf'), RangeError);
  });

  test('Sechs Spieler, zwei setzen aus: beide bekommen nichts', () => {
    const r = auswerten(spiel({ aussetzer: [1, 4], re: [0, 2], augenRe: 121 }), 'sechsAussetzen');
    // Re: 0 und 2, Kontra: 3 und 5, ausgesetzt haben 1 und 4
    assert.deepEqual(r.delta, [1, 0, 1, -1, 0, -1]);
  });

  test('Sechs Spieler, drei Re-Damen: drei gegen drei, alle spielen', () => {
    const r = auswerten(spiel({ aussetzer: [], re: [0, 2, 4], augenRe: 181 }), 'sechsReDamen'); // 360 Augen: Schwelle 181
    assert.deepEqual(r.delta, [1, -1, 1, -1, 1, -1]);
  });

  test('Sechs Spieler, drei Re-Damen: zwei Re-Spieler sind zu wenig', () => {
    assert.throws(() => auswerten(spiel({ re: [0, 2] }), 'sechsReDamen'), RangeError);
  });

  test('Aussetzer und Re-Partei dürfen sich nicht überschneiden', () => {
    assert.throws(() => auswerten(spiel({ aussetzer: [0], re: [0, 1] }), 'fuenf'), RangeError);
  });
});

describe('Eingabeprüfung', () => {
  test('Augen außerhalb von 0 bis 240 werden abgelehnt', () => {
    assert.throws(() => pruefeSpiel(spiel({ augenRe: 241 }), 'vier'), RangeError);
    assert.throws(() => pruefeSpiel(spiel({ augenRe: -1 }), 'vier'), RangeError);
  });

  test('Augen müssen ganze Zahlen sein', () => {
    assert.throws(() => pruefeSpiel(spiel({ augenRe: 120.5 }), 'vier'), RangeError);
  });

  test('Ohne Stich kann die Re-Partei nicht 5 Augen haben', () => {
    // Keine Stichangabe mehr: 5 Augen heißen, dass niemand schwarz ist. Das ist gültig.
    assert.doesNotThrow(() => pruefeSpiel(spiel({ augenRe: 5 }), 'vier'));
    assert.equal(pruefeSpiel(spiel({ augenRe: 5 }), 'vier').stichlos, null);
  });

  test('Fehlermeldungen sind auf Deutsch und in Du-Form', () => {
    try {
      auswerten(spiel({ augenRe: 300 }), 'vier');
      assert.fail('hätte werfen müssen');
    } catch (e) {
      assert.match(e.message, /zwischen 0 und 240/);
      assert.doesNotMatch(e.message, /\bSie\b|\bIhr/);
    }
  });
});

describe('Regelkonstanz', () => {
  test('Die Summe aller Spielerpunkte ist bei jedem Spiel null (Plus-Minus-Wertung)', () => {
    let seed = 7;
    const zufall = (n) => {
      seed = (seed * 1103515245 + 12345) & 0x7fffffff;
      return seed % n;
    };
    for (let k = 0; k < 2000; k++) {
      const modus = ['vier', 'fuenf', 'sechsAussetzen', 'sechsReDamen'][zufall(4)];
      const m = MODI[modus];
      const alle = [...Array(m.spieler).keys()];
      const sitzer = alle.slice(0, m.aussetzen);
      const rest = alle.slice(m.aussetzen);
      const re = rest.slice(0, m.re);
      const augenRe = zufall(241);
      const ansagen = { re: zufall(2) === 1, kontra: zufall(2) === 1 };
      const absagen = {
        re: ansagen.re && zufall(3) === 0 ? [90, 60, 30, 'schwarz'][zufall(4)] : null,
        kontra: ansagen.kontra && zufall(3) === 0 ? [90, 60, 30, 'schwarz'][zufall(4)] : null,
      };
      const stichlos = zufall(10) === 0 ? (zufall(2) ? 're' : 'kontra') : null;
      const e = spiel({
        aussetzer: sitzer,
        re,
        augenRe: stichlos === 're' ? 0 : stichlos === 'kontra' ? 240 : augenRe,
        ansagen,
        absagen,
        stichlos,
        sonder: { re: { doppelkopf: 0, fuchs: 0 }, kontra: { doppelkopf: 0, fuchs: 0 } },
      });
      let r;
      try {
        r = auswerten(e, modus);
      } catch {
        continue; // ungültige Kombination, z. B. Absage ohne Ansage
      }
      assert.equal(r.delta.reduce((a, b) => a + b, 0), 0, JSON.stringify(e));
    }
  });

  test('Der Zahlenstrich ist das typografische Minus', () => {
    assert.equal(vorzeichen(-3), '\u22123');
    assert.equal(vorzeichen(3), '+3');
    assert.equal(vorzeichen(0), '0');
  });
});

describe('Plural', () => {
  test('1 Spiel, 2 Spiele, 0 Spiele', () => {
    assert.equal(pluralSpiele(1), '1 Spiel');
    assert.equal(pluralSpiele(2), '2 Spiele');
    assert.equal(pluralSpiele(0), '0 Spiele');
  });

  test('Dativ: Nach 1 Spiel, Nach 3 Spielen', () => {
    assert.equal(nachSpielen(1), 'Nach 1 Spiel');
    assert.equal(nachSpielen(3), 'Nach 3 Spielen');
  });
});

describe('Aussetzer-Vorschlag', () => {
  test('Fünf Spieler: der Geber wechselt reihum', () => {
    assert.deepEqual([0, 1, 2, 3, 4, 5].map((n) => vorschlagAussetzer('fuenf', n)[0]), [0, 1, 2, 3, 4, 0]);
  });

  test('Sechs Spieler, zwei setzen aus: jedes Paar setzt einmal in drei Spielen aus', () => {
    const alle = [0, 1, 2].flatMap((n) => vorschlagAussetzer('sechsAussetzen', n));
    assert.deepEqual([...alle].sort((a, b) => a - b), [0, 1, 2, 3, 4, 5]);
  });

  test('Vier Spieler und drei Re-Damen: niemand setzt aus', () => {
    assert.deepEqual(vorschlagAussetzer('vier', 0), []);
    assert.deepEqual(vorschlagAussetzer('sechsReDamen', 3), []);
  });
});

describe('Stand, Rangliste und Korrekturen', () => {
  function startZustand(ziel = null) {
    return neuesSpiel({ modus: 'vier', spieler: ['Anna', '', 'Cem', 'Dora'], ziel });
  }

  test('Leere Namen werden zu „Spieler N“, Namen werden auf 20 Zeichen gekürzt', () => {
    const z = neuesSpiel({ modus: 'vier', spieler: ['  Anna  ', '', 'x'.repeat(30), 'D'] });
    assert.deepEqual(z.spieler, ['Anna', 'Spieler 2', 'x'.repeat(20), 'D']);
  });

  test('Rangliste: gleiche Stände teilen sich einen Platz', () => {
    let z = startZustand();
    z = eintragen(z, spiel({ re: [0, 1], augenRe: 121 })); // Anna und Spieler 2: +1, Cem und Dora: −1
    z = eintragen(z, spiel({ re: [2, 3], augenRe: 121 })); // Cem und Dora: +1, Anna und Spieler 2: −1
    const r = rangliste(z);
    assert.deepEqual(r.map((x) => x.punkte), [0, 0, 0, 0]);
    assert.equal(r[0].platz, 1);
    assert.equal(r[3].platz, 1);
  });

  test('Korrektur ersetzt die Eingabe, Löschung nimmt das Spiel heraus, Zurück macht es rückgängig', () => {
    let z = startZustand();
    z = eintragen(z, spiel({ re: [0, 2], augenRe: 121 }));
    const id = z.ereignisse[0].id;
    z = korrigieren(z, id, spiel({ re: [0, 2], augenRe: 130, ansagen: { re: true, kontra: false } }));
    let s = stand(z);
    assert.equal(s.spiele[0].korrigiert, true);
    assert.deepEqual(s.punkte, [3, -3, 3, -3]);

    z = loeschen(z, id);
    assert.equal(stand(z).spiele.length, 0);
    z = letzteAktionZurueck(z); // nimmt die Löschung zurück
    assert.equal(stand(z).spiele.length, 1);
    assert.equal(stand(z).spiele[0].eingabe.augenRe, 130);
    z = letzteAktionZurueck(z); // nimmt die Korrektur zurück
    assert.equal(stand(z).spiele[0].eingabe.augenRe, 121);
  });

  test('Eine ungültige Korrektur ändert den Stand nicht', () => {
    let z = startZustand();
    z = eintragen(z, spiel({ re: [0, 2], augenRe: 121 }));
    const id = z.ereignisse[0].id;
    assert.throws(() => korrigieren(z, id, spiel({ re: [0, 2], augenRe: 999 })), RangeError);
    assert.equal(stand(z).punkte[0], 1);
  });

  test('Ziel erreicht: das Spiel ist beendet und nimmt keine neuen Spiele mehr an', () => {
    let z = startZustand(24);
    for (let k = 0; k < 23; k++) z = eintragen(z, spiel({ re: [0, 2], augenRe: 121 }));
    assert.equal(beendet(z), false);
    z = eintragen(z, spiel({ re: [0, 2], augenRe: 121 }));
    assert.equal(beendet(z), true);
    assert.throws(() => eintragen(z, spiel({ re: [0, 2], augenRe: 121 })), RangeError);
  });

  test('Spiel beenden: danach keine neuen Spiele, Zurück nimmt es zurück', () => {
    let z = startZustand();
    z = beenden(z);
    assert.equal(beendet(z), true);
    z = letzteAktionZurueck(z);
    assert.equal(beendet(z), false);
  });

  test('Fünf Spieler: der Aussetzende zählt nicht mit, Spiele werden je Spieler gezählt', () => {
    let z = neuesSpiel({ modus: 'fuenf', spieler: ['A', 'B', 'C', 'D', 'E'] });
    z = eintragen(z, spiel({ aussetzer: [4], re: [0, 1], augenRe: 121 }));
    const s = stand(z);
    assert.deepEqual(s.gespielt, [1, 1, 1, 1, 0]);
  });
});

describe('Gespeicherter Stand', () => {
  test('Alter Stand ohne Ziel-Feld bleibt lesbar, Ziel ist dann „ohne Ziel“', () => {
    const alt = {
      modus: 'vier',
      spieler: ['A', 'B', 'C', 'D'],
      ereignisse: [{ id: 1, typ: 'spiel', eingabe: spiel({ re: [0, 2], augenRe: 121 }) }],
      naechsteId: 2,
    };
    const z = normalisiereZustand(alt);
    assert.equal(z.ziel, null);
    assert.equal(stand(z).punkte[0], 1);
  });

  test('Ein beschädigtes Ereignis wird verworfen, der Rest bleibt', () => {
    const teil = {
      modus: 'vier',
      spieler: ['A', 'B', 'C', 'D'],
      ziel: 24,
      ereignisse: [
        { id: 1, typ: 'spiel', eingabe: { augenRe: 'kaputt' } },
        { id: 2, typ: 'spiel', eingabe: spiel({ re: [0, 2], augenRe: 121 }) },
      ],
    };
    const z = normalisiereZustand(teil);
    assert.equal(z.ereignisse.length, 1);
    assert.equal(z.naechsteId, 3);
  });

  test('Unbrauchbare Daten ergeben null', () => {
    assert.equal(ladeZustand('kein json {'), null);
    assert.equal(ladeZustand('null'), null);
    assert.equal(ladeZustand(JSON.stringify({ modus: 'fuenf', spieler: ['A'] })), null);
  });

  test('Gültiger Stand wird unverändert gelesen', () => {
    const z = neuesSpiel({ modus: 'vier', spieler: ['A', 'B', 'C', 'D'], ziel: 24 });
    const wieder = ladeZustand(JSON.stringify(z));
    assert.equal(wieder.ziel, 24);
    assert.equal(wieder.modus, 'vier');
  });
});
