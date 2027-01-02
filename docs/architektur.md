# Architektur

Die App besteht aus einer Spiellogik ohne Oberfläche und einer Oberfläche, die sie nutzt.

## Schichten

| Datei | Aufgabe |
| --- | --- |
| `js/game.js` | Regeln, Auswertung, Ereignisliste, Stand, Rangliste, Prüfung gespeicherter Stände. Ohne DOM. |
| `js/app.js` | Oberfläche: Bildschirme, Dialoge, Eingabe, Stepper, Speichern. |
| `js/keep-awake.js` | „Keine Bildschirmsperre“ über die Wake-Lock-API. |
| `css/style.css` | Farben als CSS-Variablen, heller und dunkler Modus, Sitzfarben. |
| `sw.js` | Service Worker: Netz zuerst, Cache als Rückfall. |

## Ereignisse

Ein Spiel ist eine Liste von Ereignissen. Jedes bekommt eine fortlaufende `id`:

- `spiel`: ein eingetragenes Spiel mit seiner Eingabe
- `korrektur`: ersetzt die Eingabe eines früheren Spiels (`ziel` ist die `id`)
- `loeschung`: nimmt ein Spiel aus der Wertung (`ziel` ist die `id`)
- `beenden`: beendet das Spiel vorzeitig

Der Stand wird bei jeder Anzeige aus dieser Liste berechnet (`stand()`). Jede Aktion gibt ein neues Objekt zurück. „Letzte Aktion“ entfernt das letzte Ereignis, auch eine Korrektur, Löschung oder das Beenden.

## Eingabe und Auswertung

`pruefeSpiel()` prüft jede Eingabe gegen den Modus und wirft bei Fehlern einen `RangeError` mit deutscher Meldung. `auswerten()` rechnet daraus Sieger, Punkte der Re-Partei und je Spieler. Die Oberfläche zeigt die Meldung in der Vorschau und sperrt „Eintragen“, bis die Eingabe stimmt.

## Speicher

- Schlüssel `doppelkopf-zaehler:v1` im `localStorage`, Einstellungen unter `doppelkopf-zaehler:einstellungen`.
- Neue Felder bekommen beim Laden einen Standardwert (ein Stand ohne `ziel` ist „ohne Ziel“).
- Ereignisse, die sich nicht prüfen lassen, werden verworfen. Ein ganz unbrauchbarer Stand wird gelöscht.

## Darstellung

Der Bildschirm wird bei jeder Änderung aus dem Zustand gezeichnet. Das DOM hält keinen eigenen Zustand. Werte aus Nutzereingaben gehen durch das Tag `html` und werden escaped. `innerHTML` wird nur in `setHtml()` gesetzt (`test/escape.test.js`).

## Service Worker und Versionierung

- Cache-Name `doppelkopf-zaehler-v<Nummer>` in `sw.js`. Beim Aktivieren werden nur die eigenen alten Caches gelöscht (`PREFIX`), denn alle Apps der Spieletafel teilen sich auf derselben Adresse einen Cache-Speicher.
- `css/style.css?v=1` und `js/app.js?v=1` in `index.html`.
- Bei jeder Änderung an den App-Dateien wird der Cache-Name und der Versionsparameter zusammen erhöht. `test/version.test.js` prüft, dass beides passt.

## Tests

| Datei | Prüft |
| --- | --- |
| `test/game.test.js` | Regeln mit Fundstellen, Modi, Eingabeprüfung, Nullsumme, Korrekturen, gespeicherte Stände |
| `test/kontrast.test.js` | Sitzfarben und Akzent nach WCAG, heller und dunkler Modus |
| `test/version.test.js` | Cache-Name, Versionsparameter, vorhandene Dateien im Cache |
| `test/texte.test.js` | Spielerzahl in Code und Text, Pflichttexte, Anrede |
| `test/weitere-zaehler.test.js` | Links im Block „Weitere Zähler“ |
| `test/escape.test.js` | Escape-Pfad |

Die Browser-Prüfung (Playwright) liegt nicht im Repo, sie ist ein Skript außerhalb.
