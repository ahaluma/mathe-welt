# Konzept

## 1. Das Spiel in einem Satz

Das Kind läuft als kleiner Fuchs mit einem Glühwürmchen frei über sieben Inseln, hilft an Orten, an denen etwas fehlt,
und die Welt wird mit jeder gelösten Aufgabe sichtbar lebendiger.

### Fuchsinseln mini

Das Spiel ist die Mini-Fassung von [Fuchsinseln](https://fuchsinseln.ahaluma.org/) (5 bis 12 Jahre) für die Jüngsten.

| Aus Fuchsinseln übernommen | Bleibt für 4 bis 6 Jahre anders |
| --- | --- |
| Startbild mit drei Füchsen, jeder mit eigenem Spielstand | 39 Fähigkeiten aus dem Vorschulalter statt Einmaleins und Teilen mit Rest |
| Fuchs mit Halstuch, Glühwürmchen als Helfer | sieben Inseln, zu Fuß über Brücken: keine Karte, keine Boote |
| Tierfreunde, die auf die Hauptinsel ziehen | höchstens drei Orte regen sich zugleich |
| flache Farben, Häuser, Bäume, runde Knöpfe und Ortszeichen | keine Sterne, kein Kleiderschrank, kein Zähler außer in der Tasche |

Die Bilder stehen in [src/spiel/kunst.js](../src/spiel/kunst.js).

## 2. Leitlinien

1. **Das Kind bestimmt den Weg.** Alle Orte sind von Anfang an erreichbar. Nichts ist abgeschlossen.
2. **Die Situation erklärt die Aufgabe.** Sechs Enten, vier Schüsseln: Das Kind sieht, was fehlt.
   Es muss nichts lesen. Gesprochen wird nur, wo das Wort selbst die Aufgabe ist, etwa beim
   Zahlwort „vier“.
3. **Mathe bewirkt etwas.** Der Zug fährt, weil die Wagen stimmen. Lob, Punkte und Sterne gibt es nicht.
4. **Fehler sind Teil der Welt.** Der Turm wackelt, der Zug bleibt stehen. Niemand sagt „falsch“.
5. **Die Welt bleibt, wie das Kind sie gemacht hat.** Gebautes steht beim nächsten Mal noch da.

## 3. Die Inseln und ihre Orte

In der Mitte liegt die **Hauptinsel** des Kindes mit dem Haus des Fuchses. Darum liegen sechs
Landschaften: Wiese, Wald (Werkstatt), Wüste (Markt), Schnee (Bahnhof), Blumen (Garten) und Herbst
(Bäckerei). Von der Hauptinsel führt eine Brücke auf jede Insel, und außen herum sind die Nachbarn
verbunden. Außen fährt der Zug über einen Damm im Meer.

Jede gelöste Aufgabe bringt genau ein Ding für die Tasche. Auf der Hauptinsel stellt das Kind seine
Dinge auf: antippen oder ziehen. Es kann sie verschieben und zurücklegen, und beim Antippen tun viele
etwas. Verloren geht nichts, und kaufen kann man nichts. Was auf den Landschaften wächst, bleibt dort.

An jedem der neun Spielplätze wartet ein **Tierfreund**. Hat das Kind dort zum ersten Mal geholfen, zieht das Tier
auf die Hauptinsel und freut sich beim Antippen ([freunde.js](../src/spiel/freunde.js)).


Jede der 39 Fähigkeiten hat einen Ort ([places.json](../src/data/places.json),
[skills.json](../src/data/skills.json)); ein Test prüft das.

| Ort | Was dort los ist | Fähigkeiten |
| --- | --- | --- |
| Wiese am Teich | Tiere kommen an und wollen Futter, Körbe und Verstecke | Sortieren, auf einen Blick erkennen, jedem genau eins, zählen, Mengen vergleichen, Mengen bleiben gleich, schätzen, Wahrscheinlichkeit |
| Bäckerei | Bleche füllen, Kisten packen, gerecht verteilen | Ergänzen, Fünfer- und Zehner-Freunde, Fünf und Zehn als Struktur, zerlegen, wegnehmen, verdoppeln, teilen |
| Bahnhof | Wagen ordnen, Gleise ergänzen, der Zug soll fahren | Zahlenreihe, rückwärts zählen, Ziffern, erster/zweiter/dritter, eins mehr/weniger, Uhr, zuerst und dann |
| Werkstatt | Brücken, Treppen und Häuser aus passenden Teilen | Formen, Körper, Länge, nach Länge ordnen, Lage, Symmetrie, Gewicht, Füllmenge |
| Garten | Beete, Lichterketten und Zäune fortsetzen | Muster fortsetzen, Fehler finden, abbilden, übertragen |
| Markt | Kisten beschriften, vergleichen, mit Münzen einkaufen | Ziffer und Menge, gleiche Menge anders gezeigt, Unterschied, Geld |

Die Wiese hat drei Spielplätze (Körbe, Teich, Nest) und der Bahnhof zwei (Depot, Bahnsteig), die anderen
Orte je einen. Regt sich dort nichts, spielt das Kind beim Hingehen etwas, das es schon kennt. Gesprochen
wird nur an zwei Stellen, an denen das Zahlwort selbst dazugehört: bei Ziffern und bei der Uhr.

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
- **Das Vorwissen bestimmt das Tempo, nicht den Start.** Kein Kind überspringt eine Stufe.
- **Im Zweifel zu leicht.** Eine Stufe gilt erst ab 80 % Sicherheit als gekonnt.
- **Die Einschätzung bleibt vorläufig.** Gekonntes kommt nach zwei Tagen wieder. Klappt es zweimal
  nicht, sinkt die Stufe.

Code: [src/core/vorwissen.js](../src/core/vorwissen.js).

### Was die Simulation zeigt

Je 40 simulierte Kinder (`npm run simulate`). Der Fehler ist der mittlere Abstand zwischen erkannter
und wirklicher Stufe je Fähigkeit; „ohne“ heißt, jedes Kind beginnt bei null.

| Kind kann | Aufgaben | Sauber gelöst | Fehler | Ohne Erkennung | 2+ Stufen zu hoch |
| --- | --- | --- | --- | --- | --- |
| nichts | 5,3 | 25 % | 0,00 | 0,00 | 0 % |
| 10 % der Stufen | 21,1 | 64 % | 0,24 | 0,31 | 1 % |
| 25 % | 22,9 | 70 % | 0,55 | 0,77 | 2 % |
| 50 % | 22,9 | 76 % | 0,93 | 1,56 | 7 % |
| 75 % | 23,6 | 82 % | 0,88 | 2,33 | 6 % |
| alles | 23,6 | 87 % | 0,81 | 3,10 | 0 % |

Die Erkennung hilft vor allem Kindern, die schon viel können. Bei Kindern mit wenig Vorwissen ist der
Gewinn klein. Die simulierten Kinder haben absichtlich sehr ungleichmäßiges Wissen. Ob die Annahmen
(etwa 12 % Ausrutscher) für echte Kinder stimmen, kann nur ein Test mit Kindern zeigen.

## 5. Reihenfolge der Aktivitäten

**Die Leiter: Jede Station beginnt leicht und wird langsam schwerer.** Das gilt für jedes Kind.

- Die erste Aufgabe an jeder Station ist ihre leichteste. Die nächste Fähigkeit kommt dort erst, wenn
  die davor einmal sauber gelöst ist oder dreimal versucht wurde.
- Jede Fähigkeit beginnt auf Stufe 1 und steigt immer nur um eine Stufe, frühestens nach zwei sauberen
  Aufgaben. Kann das Kind die nächste Stufe nach seinem Vorwissen noch nicht, gelten die strengeren
  Regeln unten.
- Nach zwei mühsamen Aufgaben hintereinander geht es eine Stufe zurück.

Code: [src/core/leiter.js](../src/core/leiter.js).

Nach der Erkennung regt sich an bis zu drei Orten etwas, und das Kind wählt frei:

| Angebot | Was es ist |
| --- | --- |
| leicht | etwas Gekonntes, das wieder dran ist |
| passend | eine offene Fähigkeit auf der Stufe des Kindes |
| neu | eine Fähigkeit, die es noch nie gespielt hat |

- Eine Fähigkeit öffnet sich, wenn ihre Voraussetzungen gezeigt sind.
- Eine Stufe ist gelernt, wenn 3 der letzten 4 Aufgaben sauber waren, an mindestens zwei Tagen, und
  Raten das nicht erklärt. Sie kommt nach 2, 5 und 10 Tagen wieder.
- Nach zwei mühsamen Aufgaben gibt es nichts Neues, sondern Leichtes.

Code: [src/core/angebote.js](../src/core/angebote.js), Regeln der Stufen: `src/core/uebernommen/learner.js`.

## 6. Freude

- **Die Welt ist auch ohne Aufgabe ein Spielzeug:** In Pfützen springen, Enten anstupsen, auf dem Zug
  mitfahren, rutschen. Nichts davon wird gemessen.
- **Jede gelöste Aufgabe ändert das Tal** und schaltet etwas zum Spielen frei: Die gebaute Brücke
  bleibt, die gefütterte Ente schwimmt mit.
- **Überraschungen:** Tageszeit, Wetter und Besucher wechseln.
- **Das Glühwürmchen** fliegt mit, zeigt nach einer Pause, *wo* es weitergeht, und darf sich selbst irren.
- **Kein Druck:** keine Zeit, kein Verlieren, jederzeit weggehen. Ein sanftes Tagesende statt „noch eine Runde“.

Ob es Freude macht, messen wir an Kindern: Spielt das Kind von sich aus weiter? Will es am
nächsten Tag wieder? Lacht es, erzählt es davon?

## 7. Für Eltern

Eine Seite hinter dem Knopf oben rechts auf dem Startbild (zwei Sekunden halten): Name je Fuchs, was das Kind
gespielt hat und was es vermutlich kann, neu anfangen. Spielzeit und Sicherung fehlen noch.
Alle Daten bleiben auf dem Gerät. Kein Konto, keine Werbung, keine Käufe.

## 8. Technik

Browser-Spiel für Tablet und Handy, später installierbar und offline nutzbar. Der Lernkern und die
Aufgaben sind reine Logik ohne Bilder.

**Die Welt ist ein Bilderbuch in 2.5D** (entschieden am 30. Dezember 2026 nach dem Vergleich mit
einer 3D-Fassung, seitdem in den flachen Farben von Fuchsinseln): Gezeichnete Figuren stehen in einer räumlichen Landschaft und zeigen
immer zur Kamera. Gebaut ist sie mit Three.js. Damit sie auch für Vierjährige leicht zu steuern ist:

- Das Kind tippt, wohin die Figur gehen soll. Einen Steuerknüppel gibt es nicht.
- Die Kamera folgt von selbst und schaut immer aus derselben Richtung.
- An einem Spielort steht sie still und zeigt alles, was zur Aufgabe gehört.
- Nichts hängt allein an der Farbe: Beim Sortieren hat jede Farbe ein eigenes Muster (Rot Streifen, Gelb
  Punkte, Blau Sterne), und alles zum Anfassen hat eine dunkle Kontur. `test/kontrast.test.js` prüft das
  mit simulierter Farbenblindheit.
- Alles geht mit Antippen, Ziehen ist nur eine zweite Möglichkeit.
