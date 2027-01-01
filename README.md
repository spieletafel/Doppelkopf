# Doppelkopf-Zähler

Zähler für Doppelkopf mit 4 bis 6 Spielern (4, 5 oder 6). Eine Web-App, die im Browser läuft, auf dem Handy wie am Desktop. Die App funktioniert nach dem ersten Laden auch offline.

*Inoffizielles Hilfsmittel. Spielnamen und Marken gehören den jeweiligen Rechteinhabern.*

## Funktionen

- Spielerzahl 4, 5 oder 6. Bei 6 Spielern wählbar: zwei setzen aus oder drei gegen drei.
- Spiel eintragen mit Augen der Re-Partei, Ansagen, Absagen, Stichen, Sonderpunkten und Karlchen. Die Vorschau zeigt Sieger und Punkte vor dem Eintragen.
- Rechenschritte mit Rechenweg und Zwischenstand, neueste zuerst.
- Korrigieren, Löschen und „Letzte Aktion“ mit Bestätigung.
- Ziel ohne Ziel, 24 oder 30 Spiele. Danach Endstand, bei Gleichstand ein geteilter Sieg.
- „Rückspiel mit denselben Spielern“ und „Neues Spiel“.
- „Keine Bildschirmsperre“ für lange Runden, wo der Browser es unterstützt.
- Daten bleiben im Browser (`localStorage`). Kein Konto, keine Übertragung.

## Regeln

Grundlage sind die Turnier-Spielregeln des Deutschen Doppelkopf-Verbandes (TSR, Stand 21.02.2026). Umgesetzt sind das Normalspiel und die sieben Soli. Jede Regel hat eine Fundstelle in [docs/regeln.md](docs/regeln.md). Dort stehen auch die offenen Punkte, vor allem für Sechser-Tische.

Kurz: Re gewinnt mit 121 Augen, Kontra mit 120 (ohne Ansage). Ansagen, Absagen und Sonderpunkte bringen Zusatzpunkte.

## Starten

```sh
npm start
```

Dann `http://localhost:8090` öffnen. Der Port ist bewusst nicht 8080.

## Tests

```sh
npm test
```

Die Tests laufen mit `node --test` ohne Abhängigkeiten. Die Browser-Prüfung liegt nicht im Repo.

## Aufbau

| Pfad | Inhalt |
| --- | --- |
| `index.html` | Oberfläche: Startseite, Spielansicht, Endstand, Dialoge |
| `js/game.js` | Spiellogik ohne DOM |
| `js/app.js` | Oberfläche und Speichern |
| `js/keep-awake.js` | Bildschirmsperre |
| `css/style.css` | Farben und Layout |
| `sw.js`, `manifest.webmanifest` | Offline-Betrieb und Installation |
| `icons/` | Icons als SVG und PNG |
| `test/` | Tests |

## Dokumentation

| Datei | Inhalt |
| --- | --- |
| [docs/regeln.md](docs/regeln.md) | Regeln mit Fundstellen und offene Punkte |
| [docs/architektur.md](docs/architektur.md) | Schichten, Ereignisse, Speicher, Service Worker, Tests |
| [docs/veroeffentlichen.md](docs/veroeffentlichen.md) | GitHub Pages, Branch `main`, Ordner `/` |

## Bekannte Grenzen

- Hochzeit und Stille Hochzeit fehlen. Die Reihenfolge der Pflichtsoli wird nicht erfasst. Soli gibt es nicht bei „drei Re-Damen“.
- Sechser-Tische sind in den TSR nicht geregelt. Die Umsetzung ist eine Annahme, siehe docs/regeln.md.
- Zeitpunkte für Ansagen und Absagen und die Kartenzahl werden nicht geprüft.

## Datenschutz

Keine personenbezogenen Daten, Spielstände bleiben im Browser. Der Hosting-Dienst GitHub protokolliert beim Aufruf technische Zugriffsdaten, siehe [Datenschutzerklärung von GitHub](https://docs.github.com/de/site-policy/privacy-policies/github-general-privacy-statement).

## Fehler melden

Über die [Issues](https://github.com/spieletafel/Doppelkopf/issues) des Repos.

## Marken-Hinweis

„Doppelkopf“ ist ein traditioneller Spielname. Eine geschützte Marke ist nicht bekannt, eine Prüfung hat nicht stattgefunden. Die App ist ein inoffizielles Hilfsmittel und steht in keiner Verbindung zum Deutschen Doppelkopf-Verband.

## Lizenz

MIT, siehe [LICENSE](LICENSE).
