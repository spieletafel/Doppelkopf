# Regeln und ihre Umsetzung

Diese Datei beschreibt, wie die App die Doppelkopfregeln umsetzt. Die Logik steht in `js/game.js`, die Tests in `test/game.test.js`.

**Quelle:** Turnier-Spielregeln des Deutschen Doppelkopf-Verbandes e. V. (DDV), Stand 21.02.2026 (TSR), als PDF: <https://doko-verband.de/shared-files/11534/>. Abschnittsnummern im Text beziehen sich darauf. Für Sechser-Tische und drei Re-Damen hat der DDV-Text keine Regel. Dort steht die Annahme ausdrücklich, siehe „Offene Punkte“.

**Ergänzend:** Wikipedia (de), Artikel „Doppelkopf“ (Fassung Dezember 2026), für die Erwähnung der Varianten. Das Wikipedia-Ergebnis wird nicht als Regel übernommen.

## Umfang

Umgesetzt sind das **Normalspiel** und die **sieben Soli** (TSR 2.3.3) für 4, 5 oder 6 Spieler. Soli gibt es nicht bei „drei Re-Damen“, siehe Offene Punkte. Ohne Umsetzung bleiben die Hochzeit mit Stiller Hochzeit (TSR 4.4), die Reihenfolge der Pflichtsoli (TSR 4.2, 8.6) und die Zeitpunkte für Ansagen und Absagen (TSR 6.2 und 6.3.4). Die Dulle kommt in den TSR nicht vor.

## Ablauf eines Spiels

1. **Einstellungen:** Spielerzahl (4, 5 oder 6), bei 6 die Variante, Namen und Ziel (ohne Ziel, 24 oder 30 Spiele).
2. **Spiel eintragen:** Aussetzer, Re-Partei, Augen der Re-Partei, Ansagen, Absagen, Partei ohne Stich, Sonderpunkte und Karlchen. Die Vorschau zeigt den Sieger und die Punkte vor dem Eintragen.
3. **Spielende:** Mit dem Ziel nach dem letzten Spiel automatisch, sonst über „Spiel beenden“. Danach zeigt die App den Endstand.

## Augen und Sieger (TSR 2.2.1, 7.1)

Das Blatt hat 48 Karten und 240 Augen (TSR 2.2.1). Die App fragt die Augen der Re-Partei ab, die der Kontra-Partei ergeben sich daraus.

### Ohne Absage

| Ansagen | Re gewinnt ab | Kontra gewinnt ab |
| --- | --- | --- |
| keine Ansage, nur Re, oder Re und Kontra | 121 (TSR 7.1.1 Nr. 1 bis 3) | 120 (TSR 7.1.2 Nr. 1 bis 3) |
| nur Kontra | 120 (TSR 7.1.1 Nr. 4) | 121 (TSR 7.1.2 Nr. 4) |

### Mit Absage (TSR 6.3, 7.1.1 Nr. 5 bis 8, 7.1.2 Nr. 5 bis 8)

Eine Absage behauptet, dass die Gegenpartei eine bestimmte Augenzahl nicht erreicht oder keinen Stich macht. Die Stufen sind 30 Augen (TSR 6.3.1).

| Absage | Absagende Partei gewinnt mit | Gegenpartei gewinnt mit |
| --- | --- | --- |
| keine 90 | 151 Augen (TSR 7.1.1 Nr. 5) | 90 Augen (TSR 7.1.1 Nr. 7) |
| keine 60 | 181 Augen | 60 Augen |
| keine 30 | 211 Augen | 30 Augen |
| schwarz | alle Stiche (TSR 7.1.1 Nr. 6) | der erste Stich (TSR 7.1.1 Nr. 8) |

- Eine Absage ist nur zulässig, wenn die eigene Partei vorher regelgerecht angesagt hat (TSR 6.3.2).
- Erreicht die Gegenpartei das abgesagte Ziel, hat die absagende Partei nicht gewonnen, auch wenn sie mehr als 120 Augen hat (TSR 6.3.1).
- Erreichen beide Parteien ihr abgesagtes Ziel nicht, gewinnt niemand. Dann zählen nur die Punkte für das Erreichen und die Sonderpunkte (TSR 7.1.3).

## Punktwertung (TSR 7.2)

Es wird nach der **Plus-Minus-Wertung** gewertet (TSR 7.2.2). Die Spieler der Siegerpartei bekommen die Punkte mit Pluszeichen, die Verlierer mit Minuszeichen.

| Posten | Punkte | TSR |
| --- | --- | --- |
| Gewonnen (Grundwert) | 1 | 7.2.2 (a) |
| Gegenpartei unter 90, unter 60, unter 30 gespielt | je 1 | 7.2.2 (a) |
| Gegenpartei schwarz gespielt | 1 | 7.2.2 (a) |
| Re angesagt, Kontra angesagt | je 2 | 7.2.2 (b) |
| Jede Absage (keine 90, keine 60, keine 30, schwarz) | je 1 | 7.2.2 (c), (d) |
| Erreicht gegen die Absage: 120 gegen keine 90, 90 gegen keine 60, 60 gegen keine 30, 30 gegen schwarz | 1 | 7.2.2 (e), (f) |

Die Absage-Punkte (c, d) zählen für die Siegerpartei, unabhängig davon, welche Partei die Absage gemacht hat. Ohne Sieger zählen nur (e) und (f) und die Sonderpunkte (TSR 7.1.3).

### Sonderpunkte (TSR 7.2.3)

| Sonderpunkt | Punkte | Wer bekommt ihn |
| --- | --- | --- |
| Gegen die Kreuz-Damen gewonnen | 1 | die Kontra-Partei, wenn sie gewinnt. Die App setzt den Punkt selbst. |
| Doppelkopf (ein Stich mit 40 oder mehr Augen) | 1 je Stich | die Partei, die den Stich bekommt. Eingabe als Anzahl. |
| Karo-Ass (Fuchs) der Gegenpartei gefangen | 1 je Fuchs | die Partei, die ihn fängt. Eingabe als Anzahl (0 bis 2). |
| Kreuz-Bube (Karlchen) macht den letzten Stich | 1 | die Partei, die den letzten Stich macht. |

Sonderpunkte gelten nur beim Normalspiel. Sie werden zuerst gegeneinander verrechnet und danach mit den Punkten aus 7.2.2 (TSR 7.2.3). Eine Partei ohne Stich kann keine Stichpunkte haben, das prüft die App.

### Rechnung

Die App rechnet je Spiel einen Wert für die Re-Partei aus. Jeder Spieler der Re-Partei bekommt diesen Wert, jeder Spieler der Kontra-Partei den negativen Wert. Aussetzende bekommen 0 (TSR 10.1.2). Die Summe aller Spielerpunkte ist damit bei jedem Spiel 0. Das ist ein eigener Test in `test/game.test.js`.

## Soli (TSR 2.3, 2.4.7, 7.2.4)

Beim Solo spielt ein Spieler allein gegen die drei anderen (TSR 2.4.7). Der Solospieler bildet die Re-Partei, die drei Gegner die Kontra-Partei.

| Spielart | Fundstelle |
| --- | --- |
| Farbsolo Kreuz, Pik, Herz, Karo | TSR 2.3.3, 2.3.5 |
| Damensolo | TSR 2.3.3, 2.3.6 |
| Bubensolo | TSR 2.3.3, 2.3.6 |
| Fleischloser (Asse-Solo) | TSR 2.3.3, 2.3.7 |

- **Punkte:** Es zählen nur die Punkte nach TSR 7.2.2. Die Punkte des Solospielers werden verdreifacht und ihm gut- oder abgeschrieben. Jeder Gegner bekommt die einfache Punktzahl mit umgekehrtem Vorzeichen (TSR 7.2.4). Die Summe bleibt 0.
- **Sonderpunkte:** Beim Solo gibt es keine, also auch nicht die Kreuz-Damen-Prämie (TSR 7.2.3, 7.2.4). Die App lehnt Sonderpunkte beim Solo ab.
- **Ansagen und Absagen:** Sie gelten wie beim Normalspiel. „Re“ meint den Solospieler, „Kontra“ die drei Gegner. Eine Absage braucht die eigene Ansage vorher (TSR 6.2.2, 6.3.2).
- **Augen:** Die Gewinnschwelle ist unverändert: die Re-Partei braucht 121 Augen, bei nur angesagter Kontra 120 (TSR 7.1.1, 7.1.2).
- **Trumpf und Rangfolge** (TSR 2.3.4 bis 2.3.7) erfasst die App nicht. Sie braucht nur die Augen.
- **Einschalten durch den Spielleiter:** Auf der Startseite wählt man, welche Soli erlaubt sind. Standard sind alle sieben, weil der DDV sie alle vorsieht. Ein ausgeschaltetes Solo lässt sich für neue Spiele nicht wählen. Bereits eingetragene Soli bleiben korrigierbar.

## Spielmodi

| Modus | Regel | Quelle |
| --- | --- | --- |
| 4 Spieler | Zwei gegen zwei, alle spielen. Am Vierertisch wird im Turnier gespielt. | TSR 8.3.1 |
| 5 Spieler | Der Geber setzt aus und bekommt weder Plus- noch Minuspunkte. Die übrigen vier spielen zwei gegen zwei. Vorschlag: der Geber wechselt reihum. | TSR 10.1.1, 10.1.2 |
| 6 Spieler, zwei setzen aus | Je Spiel setzen zwei Spieler aus und bekommen 0. Die übrigen vier spielen zwei gegen zwei. Vorschlag: Paare wechseln, jedes Paar setzt alle drei Spiele einmal aus. | Annahme, siehe unten |
| 6 Spieler, drei Re-Damen | Alle sechs spielen, drei Re gegen drei Kontra. Punktwertung wie oben. Keine Soli. | Annahme, siehe unten |

## Ziel

- Vierertisch im Turnier: 24 Spiele je Runde (TSR 8.5.1).
- Fünfer-Tisch im Turnier: 30 Spiele je Runde, nach 125 Minuten reiner Spielzeit (TSR 10.1.5).
- Sechser-Tisch: keine Zahl festgelegt. Die App bietet 24 oder 30 Spiele als Ziel an.

## Offene Punkte

Diese Punkte sind nicht eindeutig geregelt oder die App macht dazu eine Annahme. Sie sollten geprüft werden, bevor sich jemand darauf verlässt.

1. **Sechser-Tisch (zwei setzen aus):** Die TSR erwähnen Sechser-Tische nur am Rand (TSR 10, Einleitung), ohne Regel. Die App nimmt an: zwei setzen je Spiel aus, bekommen 0, die übrigen vier spielen wie am Vierertisch. Welche Spieler aussetzen, ist frei wählbar.
2. **Sechser-Tisch (drei Re-Damen):** Dazu gibt es im DDV-Text nichts. Die Annahme: alle sechs spielen drei gegen drei, 240 Augen, Punktwertung wie oben. Offen ist, welche Karten verteilt werden, wie viele Karten jeder Spieler hat und welche Dame als Kreuz-Dame zählt. Die Wikipedia-Variante „Wildwechsel“ (48 Karten an sechs Spieler, drei Parteien) ist **nicht** umgesetzt, das ist ein anderes Spiel.
3. **Gewinnregeln 7 und 8 bei eigener Absage:** TSR 7.1.1 Nr. 7 und 8 gelten nur, wenn die Partei „sich nicht durch eine Absage zu einer höheren Augenzahl verpflichtet hat“. Die App wendet die Regel nur an, wenn die Partei gar keine Absage gemacht hat. Ob eine niedrigere eigene Absage die Regel wieder auslöst, ist im Text nicht eindeutig.
4. **Punkte ohne Sieger (TSR 7.1.3):** Der Text nennt „7.2.2 (a)“ als Punkte, die auch ohne Sieger zählen. Der Grundwert und die Unterspiel-Punkte setzen aber einen Sieger voraus. Die App zählt ohne Sieger nur (e) und (f) sowie die Sonderpunkte.
5. **Unterspiel-Punkte sind gestaffelt gelesen:** Unter 30 gespielt gibt alle drei Unterspiel-Punkte (unter 90, 60 und 30). Der Text sagt „zusätzlich“ und nennt die Punkte getrennt, das lässt sich so lesen.
6. **Negative Summe aus Sonderpunkten:** Wenn die Gewinnerpartei weniger Sonderpunkte hat als die Verlierer, kann der Wert für die Gewinner kleiner werden, im Extremfall negativ. Die App rechnet das so. Ob die TSR das so meinen, ist nicht ausdrücklich geregelt.
7. **Zeitpunkte und Kartenzahl:** Die Zeitpunkte für Ansagen und Absagen (TSR 6.2, 6.3.4) und die Kartenzahl (zum Beispiel 11 Karten für Re oder Kontra) erfasst die App nicht. Das Einhalten liegt bei den Mitspielenden.
8. **Erreicht gegen Absage (7.2.2 e und f):** Die Schwellen sind 120, 90, 60 und 30 Augen, wie im Text. Die App nimmt an, dass die Punkte für den Spieler gelten, der die Schwelle erreicht, auch wenn er nicht gewinnt.
9. **Ziel am Sechser-Tisch:** Keine Spielzahl festgelegt. Die App bietet 24 oder 30 an. Die Auswahl ist eine Annahme.
10. **Soli am Sechser-Tisch:** Zwei setzen aus: ein Solo wird wie am Vierertisch gewertet, also 1 gegen 3 mit Faktor 3. Die zwei Aussetzenden bekommen 0. Drei Re-Damen: Soli sind ausgeschlossen, weil dazu im DDV-Text keine Regel steht.
11. **Pflichtsolo und Lustsolo (TSR 4.2, 4.3, 8.6):** Die App unterscheidet nicht, ob ein Solo Pflicht- oder Lustsolo ist. Die Reihenfolge der Pflichtsoli und das Vorführen (TSR 4.2.3, 8.6) erfasst sie nicht. Die Punkte sind davon unabhängig.
12. **Absagen beim Solo:** TSR 7.2.4 nennt nur die Punkte nach 7.2.2. Die App rechnet die Absagepunkte (c bis f) deshalb auch beim Solo, wie beim Normalspiel.

## Fehlermeldungen

Jede Eingabe, die die Regeln verletzt, sperrt „Eintragen“ und nennt den Grund. Beispiele: „Eine Absage ist nur zulässig, wenn die eigene Partei vorher angesagt hat (TSR 6.3.2).“ oder „Die Re-Partei hat keinen Stich, also kann sie keine Augen haben.“
