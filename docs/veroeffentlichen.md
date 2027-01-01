# Veröffentlichen

Die App liegt auf GitHub Pages, Branch `main`, Ordner `/`. Ein anderer Branch wird nicht gebraucht.

## Einrichten (einmalig)

```sh
gh api -X POST repos/spieletafel/Doppelkopf/pages -f 'source[branch]=main' -f 'source[path]=/'
```

Die Adresse ist danach `https://spieletafel.github.io/Doppelkopf/`.

## Ändern und ausliefern

1. Änderung auf einem Feature-Branch, PR gegen `main`.
2. `npm test` muss grün sein. Die CI führt das bei jedem Push und PR aus (`.github/workflows/test.yml`).
3. Bei Änderungen an den App-Dateien: Cache-Name in `sw.js` und `?v=` in `index.html` gemeinsam erhöhen (`test/version.test.js` prüft das).
4. Nach dem Merge die Adresse aufrufen und prüfen.

## Lokal ausprobieren

```sh
npm start
```

Dann `http://localhost:8090` öffnen. Der Port ist bewusst nicht 8080.
