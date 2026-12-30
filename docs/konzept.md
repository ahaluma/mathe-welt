# Konzept

## 1. Das Spiel in einem Satz

Das Kind läuft und segelt als kleiner Fuchs mit einem Glühwürmchen frei durch die Welt der Fuchsinseln, hilft, wo etwas
fehlt, und die Welt wird mit jeder gelösten Aufgabe sichtbar lebendiger.

### Fuchsinseln mini

Das Spiel ist die Mini-Fassung von [Fuchsinseln](https://fuchsinseln.ahaluma.org/) (5 bis 12 Jahre) für die Jüngsten.
**Die Welt ist dieselbe, nur die Aufgaben sind andere** (entschieden am 30. Dezember 2026).

| Wie in Fuchsinseln | Anders |
| --- | --- |
| alle Inseln, Brücken und Hindernisse, Landkarte, Spielplatz mit Achterbahn, Steinschloss, Raumstation, Mars, Unterwasserstation | 39 Fähigkeiten aus dem Vorschulalter statt Einmaleins und Teilen mit Rest |
| Tierfreunde mit Freundebuch, Herzen und Andenken | jede Aufgabe spielt auf einer Bühne mit Dingen zum Anfassen, vor der Kulisse des Ortes |
| Sterne, Sternbilder, Geschenke, Ausbau, Häuser, Fahrzeuge, Kleiderschrank | das Spiel erkennt das Vorwissen selbst; Eltern stellen kein Alter ein |
| drei Füchse mit eigenem Spielstand, Elternbereich hinter einer Malaufgabe | im Elternbereich stehen Einschätzung und Protokoll; nur auf Deutsch |

Die Welt steht in [src/welt/](../src/welt/), die Aufgaben in [src/aufgaben/](../src/aufgaben/), ihre Bühnen in
[src/spiel/](../src/spiel/). Was gegenüber dem Original geändert ist, steht in [uebernahme.md](uebernahme.md).

## 2. Leitlinien

1. **Das Kind bestimmt den Weg.** Alle Orte sind von Anfang an erreichbar. Nichts ist abgeschlossen.
2. **Die Situation erklärt die Aufgabe.** Sechs Enten, vier Schüsseln: Das Kind sieht, was fehlt.
   Es muss nichts lesen. Gesprochen wird nur, wo das Wort selbst die Aufgabe ist, etwa beim
   Zahlwort „vier“.
3. **Mathe bewirkt etwas.** Der Zug fährt, weil die Wagen stimmen. Danach kommt ein Stern dazu.
   Sterne werden nie ausgegeben und gehen nie verloren, auch nicht nach Fehlern.
4. **Fehler sind Teil der Welt.** Der Turm wackelt, der Zug bleibt stehen. Niemand sagt „falsch“.
5. **Die Welt bleibt, wie das Kind sie gemacht hat.** Gebautes steht beim nächsten Mal noch da.

## 3. Wo die Aufgaben warten

An jeder offenen Brücke, bei Tieren mit einem Wunsch, in den Beeten, an der Wippe, der Achterbahn und den Stationen
zeigt eine Sprechblase mit einem kleinen Bild, welche Aufgabe dort wartet ([zeichen.js](../src/spiel/zeichen.js)).

**Aufgaben gehören nicht fest zu einem Ort.** Jeder Ort fragt nach der Fähigkeit, die für das Kind als Nächstes dran
ist ([next.js](../src/welt/next.js)). So übt es alles, auch wenn es immer auf seiner Lieblingsinsel bleibt. Dabei gilt:

- Was das Lernmodell anbietet (Abschnitte 4 und 5), hat Vorrang, dann was lange nicht dran war.
- Jeder Ort hat einen kleinen Vorsprung für das, was zu ihm passt: Längen und Ergänzen an Brücken, Muster und Zählen
  im Garten, gerechtes Teilen bei den Tieren, Symmetrie am Schmetterling.
- Dasselbe Bild steht selten zweimal nebeneinander.
- Das Bild bleibt, bis die Aufgabe gelöst ist oder das Kind an einen anderen Ort geht.

Die Aufgaben selbst erzählen Geschichten aus sechs Bereichen ([places.json](../src/data/places.json),
[skills.json](../src/data/skills.json)); ein Test prüft, dass jede der 39 Fähigkeiten vorkommt.

| Bereich | Was dort los ist | Fähigkeiten |
| --- | --- | --- |
| Wiese am Teich | Tiere kommen an und wollen Futter, Körbe und Verstecke | Sortieren, auf einen Blick erkennen, jedem genau eins, zählen, Mengen vergleichen, Mengen bleiben gleich, schätzen, Wahrscheinlichkeit |
| Bäckerei | Bleche füllen, Kisten packen, gerecht verteilen | Ergänzen, Fünfer- und Zehner-Freunde, Fünf und Zehn als Struktur, zerlegen, wegnehmen, verdoppeln, teilen |
| Bahnhof | Wagen ordnen, Gleise ergänzen, der Zug soll fahren | Zahlenreihe, rückwärts zählen, Ziffern, erster/zweiter/dritter, eins mehr/weniger, Uhr, zuerst und dann |
| Werkstatt | Brücken, Treppen und Häuser aus passenden Teilen | Formen, Körper, Länge, nach Länge ordnen, Lage, Symmetrie, Gewicht, Füllmenge |
| Garten | Beete, Lichterketten und Zäune fortsetzen | Muster fortsetzen, Fehler finden, abbilden, übertragen |
| Markt | Kisten beschriften, vergleichen, mit Münzen einkaufen | Ziffer und Menge, gleiche Menge anders gezeigt, Unterschied, Geld |

Die Wiese hat drei Stationen (Körbe, Teich, Nest) und der Bahnhof zwei (Depot, Bahnsteig), die anderen
Bereiche je eine. Von jeder Station kommt die leichteste Fähigkeit zuerst. Gesprochen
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
| nichts | 6,0 | 25 % | 0,00 | 0,00 | 0 % |
| 10 % der Stufen | 17,7 | 52 % | 0,26 | 0,31 | 0 % |
| 25 % der Stufen | 23,1 | 68 % | 0,54 | 0,77 | 4 % |
| 50 % der Stufen | 23,5 | 74 % | 0,92 | 1,56 | 7 % |
| 75 % der Stufen | 23,5 | 81 % | 0,89 | 2,33 | 5 % |
| alles | 23,9 | 88 % | 0,62 | 3,10 | 0 % |

Die Erkennung hilft vor allem Kindern, die schon viel können. Bei Kindern mit wenig Vorwissen ist der
Gewinn klein. Die simulierten Kinder haben absichtlich sehr ungleichmäßiges Wissen. Ob die Annahmen
(etwa 12 % Ausrutscher) für echte Kinder stimmen, kann nur ein Test mit Kindern zeigen.

## 5. Reihenfolge der Aktivitäten

**Die Leiter: Jede Station beginnt leicht und wird schnell schwerer, bis zum ersten Mal etwas
scheitert.** Das gilt für jedes Kind.

- Die erste Aufgabe an jeder Station ist ihre leichteste. Die nächste Fähigkeit kommt dort erst, wenn
  die davor einmal sauber gelöst ist oder dreimal versucht wurde.
- Jede saubere Aufgabe bringt sofort die nächste Stufe, und dieselbe Station bietet sie gleich an.
- Sobald eine Fähigkeit einmal gescheitert ist, braucht sie zwei saubere Aufgaben je Stufe.
- Nach zweimal Scheitern ohne saubere Aufgabe dazwischen geht es eine Stufe zurück.
- Gescheitert heißt: nicht gelöst, nur mit einem Schritt des Freundes gelöst oder mindestens zwei
  Fehler. Nach einem einzelnen Fehler kommt dieselbe Stufe noch einmal.

Code: [src/core/leiter.js](../src/core/leiter.js).

Nach der Erkennung schlägt das Lernmodell bis zu drei Dinge vor. Sie stehen in der Welt mit Vorrang, und das Kind wählt frei:

| Angebot | Was es ist |
| --- | --- |
| leicht | etwas Gekonntes, das wieder dran ist |
| passend | eine offene Fähigkeit auf ihrer Stufe der Leiter |
| neu | eine Fähigkeit, die es noch nie gespielt hat |

- Eine Fähigkeit öffnet sich, wenn ihre Voraussetzungen gezeigt sind.
- Als sicher gelernt gilt eine Stufe, wenn 3 der letzten 4 Aufgaben sauber waren, an mindestens zwei Tagen, und
  Raten das nicht erklärt. Sie kommt nach 2, 5 und 10 Tagen wieder.
- Nach zwei mühsamen Aufgaben gibt es nichts Neues, sondern Leichtes.

Code: [src/core/angebote.js](../src/core/angebote.js), Regeln der Stufen: `src/core/uebernommen/learner.js`.

## 6. Freude

- **Die Welt ist auch ohne Aufgabe ein Spielzeug:** Rutschen, schaukeln, zum Mond fliegen, tauchen, die Insel
  schmücken. Nichts davon wird gemessen.
- **Jede gelöste Aufgabe ändert die Welt:** Die gebaute Brücke steht, das Beet blüht, das Tier wird ein
  Freund.
- **Überraschungen:** Besucher auf dem Spielplatz und wilde Tiere wechseln.
- **Das Glühwürmchen** fliegt mit, zeigt nach einer Pause, *wo* es weitergeht, und darf sich selbst irren.
- **Kein Druck:** keine Zeit, kein Verlieren, jederzeit weggehen. Ein sanftes Tagesende statt „noch eine Runde“.

Ob es Freude macht, messen wir an Kindern: Spielt das Kind von sich aus weiter? Will es am
nächsten Tag wieder? Lacht es, erzählt es davon?

## 7. Für Eltern

Der Knopf oben rechts auf dem Startbild führt nach einer Malaufgabe in den Elternbereich: Name je Fuchs, was das Kind
gespielt hat und was es vermutlich kann, selbst ausprobieren, Ton, Sicherungscode, neu anfangen. Spielzeit fehlt noch.
Alle Daten bleiben auf dem Gerät. Kein Konto, keine Werbung, keine Käufe.

## 8. Technik

Browser-Spiel für Tablet und Handy, später installierbar und offline nutzbar. Der Lernkern und die
Aufgaben sind reine Logik ohne Bilder.

**Die Inselwelt ist gezeichnet, die Aufgaben sind Papierbühnen:** Die Welt läuft auf einer 2D-Zeichenfläche wie in
Fuchsinseln. Eine Aufgabe ist eine Szene darin ([aufgabe.js](../src/spiel/aufgabe.js)): Himmel und Boden kommen vom Ort,
die Teile stehen als gezeichnete Ausschnitte in einem kleinen Raum, den Three.js darüberlegt. Damit alles auch für
Vierjährige leicht zu steuern ist:

- Das Kind tippt, wohin der Fuchs gehen soll. Einen Steuerknüppel gibt es nicht.
- Bei einer Aufgabe steht die Kamera still und zeigt alles, was dazugehört, quer wie hochkant.
- Nichts hängt allein an der Farbe: Beim Sortieren hat jede Farbe ein eigenes Muster (Rot Streifen, Gelb
  Punkte, Blau Sterne), und alles zum Anfassen hat eine dunkle Kontur. `test/kontrast.test.js` prüft das
  mit simulierter Farbenblindheit.
- Alles geht mit Antippen, Ziehen ist nur eine zweite Möglichkeit.
