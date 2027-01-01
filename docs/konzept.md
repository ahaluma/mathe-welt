# Konzept

## 1. Das Spiel in einem Satz

Das Kind läuft mit einem Freund frei über sechs Inseln, hilft an Orten, an denen etwas fehlt,
und die Welt wird mit jeder gelösten Aufgabe sichtbar lebendiger.

## 2. Leitlinien

1. **Das Kind bestimmt den Weg.** Alle Orte sind von Anfang an erreichbar. Nichts ist abgeschlossen.
2. **Die Situation erklärt die Aufgabe.** Sechs Enten, vier Schüsseln: Das Kind sieht, was fehlt.
   Es muss nichts lesen. Gesprochen wird nur, wo das Wort selbst die Aufgabe ist, etwa beim
   Zahlwort „vier“.
3. **Mathe bewirkt etwas.** Der Zug fährt, weil die Wagen stimmen. Punkte fürs Schnellsein und Lob für
   Richtiges gibt es nicht. Sterne zählen nur, wie oft das Kind geholfen hat (Abschnitt 3).
4. **Fehler sind Teil der Welt.** Der Turm wackelt, der Zug bleibt stehen. Niemand sagt „falsch“.
5. **Die Welt bleibt sauber, die Heimatinsel wächst.** Was sich durch eine Aufgabe verändert, ist zu sehen,
   bis das Kind auf eine andere Insel geht. Auf Dauer bleibt nur, was auf der Heimatinsel steht.

## 3. Die Inseln und ihre Orte

In der Mitte liegt die **Heimatinsel** des Kindes mit dem Haus des Fuchses. Darum liegen sechs
Landschaften: Wiese, Wald (Werkstatt), Wüste (Markt), Schnee (Bahnhof), Blumen (Garten) und Herbst
(Bäckerei). Von der Heimatinsel führt eine Brücke auf jede Insel, und außen herum sind die Nachbarn
verbunden. Außen fährt der Zug über einen Damm im Meer.

**Sterne:** Jede gelöste Aufgabe ist ein Stern, egal wie viele Versuche sie brauchte. Er kommt in eine
Zehnertafel, und zehn Sterne werden ein Sternbild. Sterne werden nie ausgegeben oder weggenommen.

**Geschenke:** Jeder fünfte Stern bringt ein Paket zum Auspacken. Darin ist ein neues Ding, oder eines wird
schöner; dann ist daneben zu sehen, wie es vorher war. Jedes der 23 Dinge gibt es genau einmal, in drei
Güten: schlicht, mit Blumen und Stern, auf goldenem Platz unter Lichtern. Kaufen kann man nichts.

**Heimatinsel:** Aus der Kiste stellt das Kind seine Dinge auf, durch Antippen oder Ziehen. Es kann sie
verschieben und in die Kiste zurücklegen, und beim Antippen tun viele etwas. Bei 10, 25, 50 und 100 Sternen
wird die Insel größer und das Haus des Fuchses schöner. Der Weitblick zeigt die ganze Insel auf einmal.

Die Ideen dazu stammen aus `ahaluma/fuchsinseln`. Code: [src/spiel/kiste.js](../src/spiel/kiste.js).


Jede der 39 Fähigkeiten hat einen Ort ([places.json](../src/data/places.json),
[skills.json](../src/data/skills.json)); ein Test prüft das.

| Ort | Was dort los ist | Fähigkeiten |
| --- | --- | --- |
| Wiese am Teich | Hühner brüten, Enten und Küken haben Hunger | Zählen, auf einen Blick erkennen, schätzen, jedem genau eins, Mengen vergleichen, Mengen bleiben gleich, Unterschied |
| Herbst: Bäckerei | Bleche füllen, Kisten packen, gerecht verteilen | Ergänzen, Fünfer- und Zehner-Freunde, Fünf und Zehn als Struktur, zerlegen, wegnehmen, verdoppeln, teilen |
| Schnee: Bahnhof | Wagen ordnen, Koffer und Gäste unterbringen | Zahlenreihe, rückwärts zählen, Ziffern, erster/zweiter/dritter, eins mehr/weniger, Uhr, zuerst und dann |
| Wald: Werkstatt | Brücke, Treppe, Mauer und Turm aus passenden Teilen | Formen, Körper, Länge, nach Länge ordnen, Gewicht, Füllmenge |
| Blumen: Garten | Beete bepflanzen, der Schmetterling braucht zwei gleiche Flügel | Muster fortsetzen, Fehler finden, abbilden, übertragen, Symmetrie |
| Wüste: Markt | Körbe sortieren, Kisten füllen, Mosaik legen, einkaufen | Sortieren, Lage, Wahrscheinlichkeit, Ziffer und Menge, gleiche Menge anders gezeigt, Geld |

**Jede Aufgabenart hat genau einen festen Platz**, dort wo sie hingehört: die Brücke am Bach, das Floß am
Teich, die Eier beim Huhn. Am Platz selbst ist zu sehen, ob es etwas zu tun gibt:

- **Passt die Aufgabe gerade zum Lernstand, fehlt dort etwas:** Die Brücke ist gebrochen, und ein Küken
  kommt nicht hinüber.
- **Passt sie gerade nicht, ist alles heil**, und es gibt nichts zu tun. Kaputt gehen darf etwas vor den
  Augen des Kindes, heil wird es nur, wenn das Kind weiter weg ist.
- **Nach der Aufgabe ist genau das zu sehen, was das Kind bewirkt hat:** Aus drei Eiern schlüpfen drei
  Küken. Lässt sich nichts Passendes zeigen, ändert sich nichts. Geht das Kind auf eine andere Insel, ist
  der Platz wieder wie vorher.

Gesprochen wird nur an zwei Stellen, an denen das Zahlwort selbst dazugehört: bei Ziffern und bei der Uhr.
Code: [src/spiel/stationen.js](../src/spiel/stationen.js).

Später möglich: zählen bis 20, Wege und Raster, einfache Bildtabellen. Bewusst nicht dabei sind
Rechenaufgaben mit Zeichen (3 + 2 = ?), Stellenwert und alles, wofür das Kind lesen müsste.

## 4. Vorwissen erkennen

Das Spiel fragt weder das Alter noch die Eltern nach dem Können. Es beobachtet die ersten rund
**5 bis 24 Aufgaben**, die sich wie normales Spiel anfühlen:

- **Der Fähigkeitenbaum spart Fragen.** Wer bis sechs ergänzt, kann vermutlich auch bis sechs zählen.
  Eine Aufgabe sagt deshalb etwas über viele Fähigkeiten.
- **Es beginnt leicht** und wählt aus dem, was die Leiter (Abschnitt 5) schon erlaubt, Aufgaben, die
  viel klären und die das Kind eher schafft als nicht. Nach einer missglückten Aufgabe kommt etwas Leichtes.
- **Raten zählt weniger**, und beim ersten Mal an einem Spielort zählt ein Fehler weniger, weil das
  Kind noch lernt, wie es dort geht.
- **Das Vorwissen bestimmt, was angeboten wird.** Die Stufe selbst sagt die Leiter.
- **Im Zweifel zu leicht.** Eine Stufe gilt erst ab 80 % Sicherheit als gekonnt.
- **Die Einschätzung bleibt vorläufig.** Gekonntes kommt nach zwei Tagen wieder. Klappt es zweimal
  nicht, sinkt die Stufe.

Code: [src/core/vorwissen.js](../src/core/vorwissen.js).

### Was die Simulation zeigt

Je 40 simulierte Kinder (`npm run simulate`). Der Fehler ist der mittlere Abstand zwischen erkannter
und wirklicher Stufe je Fähigkeit; „ohne“ heißt, jedes Kind beginnt bei null.

| Kind kann | Aufgaben | Sauber gelöst | Fehler | Ohne Erkennung | 2+ Stufen zu hoch |
| --- | --- | --- | --- | --- | --- |
| nichts | 6,1 | 25 % | 0,01 | 0,00 | 0 % |
| 10 % der Stufen | 19,1 | 55 % | 0,25 | 0,31 | 0 % |
| 25 % der Stufen | 23,4 | 67 % | 0,54 | 0,77 | 3 % |
| 50 % der Stufen | 24,0 | 76 % | 0,93 | 1,56 | 8 % |
| 75 % der Stufen | 23,6 | 81 % | 0,93 | 2,33 | 5 % |
| alles | 24,0 | 88 % | 0,71 | 3,10 | 0 % |

Die Erkennung hilft vor allem Kindern, die schon viel können. Bei Kindern mit wenig Vorwissen ist der
Gewinn klein. Die simulierten Kinder haben absichtlich sehr ungleichmäßiges Wissen. Ob die Annahmen
(etwa 12 % Ausrutscher) für echte Kinder stimmen, kann nur ein Test mit Kindern zeigen.

## 5. Reihenfolge der Aktivitäten

**Die Leiter: Jeder Platz beginnt leicht und wird schnell schwerer, bis zum ersten Mal etwas
scheitert.** Das gilt für jedes Kind.

- Verwandte Plätze bilden eine Gruppe, zum Beispiel alle Muster. In einer Gruppe kommt das Leichteste zuerst,
  und der nächste Platz öffnet sich erst, wenn der davor einmal sauber gelöst ist oder dreimal versucht wurde.
- Jede saubere Aufgabe bringt sofort die nächste Stufe, und derselbe Platz bietet sie nach ein paar Sekunden an.
- Sobald eine Fähigkeit einmal gescheitert ist, braucht sie zwei saubere Aufgaben je Stufe.
- Nach zweimal Scheitern ohne saubere Aufgabe dazwischen geht es eine Stufe zurück.
- Gescheitert heißt: nicht gelöst, nur mit einem Schritt des Freundes gelöst oder mindestens zwei
  Fehler. Nach einem einzelnen Fehler kommt dieselbe Stufe noch einmal.

Code: [src/core/leiter.js](../src/core/leiter.js).

An bis zu sechs Plätzen gibt es zugleich etwas zu tun, und das Kind wählt frei. Drei davon wählt das Spiel so:

| Angebot | Was es ist |
| --- | --- |
| leicht | etwas Gekonntes, das wieder dran ist |
| passend | eine offene Fähigkeit auf ihrer Stufe der Leiter |
| neu | eine Fähigkeit, die es noch nie gespielt hat |

- Eine Fähigkeit öffnet sich, wenn ihre Voraussetzungen gezeigt sind.
- Als sicher gelernt gilt eine Stufe, wenn 3 der letzten 4 Aufgaben sauber waren, an mindestens zwei Tagen, und
  Raten das nicht erklärt. Sie kommt nach 2, 5 und 10 Tagen wieder.
- Die übrigen Plätze sind, was sonst noch passt. Was offen war, bleibt offen, solange es passt.
- Nach zwei mühsamen Aufgaben sind es höchstens drei Plätze, und es kommt nichts Neues, sondern Leichtes.

Code: [src/core/angebote.js](../src/core/angebote.js), Regeln der Stufen: `src/core/uebernommen/learner.js`.

## 6. Freude

- **Die Welt ist auch ohne Aufgabe ein Spielzeug:** In Pfützen springen, Enten anstupsen, auf dem Zug
  mitfahren, rutschen. Nichts davon wird gemessen.
- **Jede gelöste Aufgabe verändert etwas, das gleich zu sehen ist:** Aus den Eiern schlüpfen
  genauso viele Küken, die Brücke ist wieder ganz. Geht das Kind auf eine andere Insel, ist die Landschaft wieder frisch.
- **Sterne und Geschenke** lassen die Heimatinsel wachsen (Abschnitt 3).
- **Überraschungen:** Tageszeit, Wetter und Besucher wechseln.
- **Der Freund** läuft mit, zeigt nach einer Pause, *wo* es weitergeht, und darf sich selbst irren.
- **Kein Druck:** keine Zeit, kein Verlieren, jederzeit weggehen. Ein sanftes Tagesende statt „noch eine Runde“.

Ob es Freude macht, messen wir an Kindern: Spielt das Kind von sich aus weiter? Will es am
nächsten Tag wieder? Lacht es, erzählt es davon?

## 7. Für Eltern

Eine Seite hinter einer Rechenaufgabe: Profile, was das Kind gerade lernt, Spielzeit, Sicherung.
Alle Daten bleiben auf dem Gerät. Kein Konto, keine Werbung, keine Käufe.

## 8. Technik

Browser-Spiel für Tablet und Handy, später installierbar und offline nutzbar. Der Lernkern und die
Aufgaben sind reine Logik ohne Bilder.

**Die Welt ist ein Papiertheater in 2.5D** (entschieden am 30. Dezember 2026 nach dem Vergleich mit
einer 3D-Fassung): Gezeichnete, ausgeschnittene Figuren stehen in einer räumlichen Landschaft und zeigen
immer zur Kamera. Gebaut ist sie mit Three.js. Damit sie auch für Vierjährige leicht zu steuern ist:

- Das Kind tippt, wohin die Figur gehen soll. Einen Steuerknüppel gibt es nicht.
- Die Kamera folgt von selbst und schaut immer aus derselben Richtung.
- An einem Spielort steht sie still und zeigt alles, was zur Aufgabe gehört.
- Nichts hängt allein an der Farbe: Beim Sortieren hat jede Farbe ein eigenes Muster (Rot Streifen, Gelb
  Punkte, Blau Sterne), und alles zum Anfassen hat eine dunkle Kontur. `test/kontrast.test.js` prüft das
  mit simulierter Farbenblindheit.
- Alles geht mit Antippen, Ziehen ist nur eine zweite Möglichkeit.
