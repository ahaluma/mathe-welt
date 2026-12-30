# Übernahme aus slides&ice

Quelle: `ahaluma/slides-and-ice`, Stand `f5fca01` (29. Dezember 2026). Wir kopieren einmal und pflegen
hier weiter. Ein gemeinsames Paket würde beide Spiele aneinander binden, obwohl sie sich
unterschiedlich entwickeln sollen.

| Teil | Entscheidung | Etappe |
| --- | --- | --- |
| Lernmodell, Fähigkeitenbaum, Denkfallen, Hilfestufen, gestellte Fragen, Zufall (`src/core/uebernommen/`) | übernommen, unverändert | 1 |
| Fähigkeiten (`skills.json`) | übernommen ohne die Zaubermaschine, ergänzt um Bereich und Ort | 1 |
| Stufen und Zahlenbereiche der Aufgaben | je Aktivität übernommen; die Situationen und die Prüfung der Lösbarkeit sind neu (`src/aufgaben/`); alle 39 Fähigkeiten sind da | 2 bis 4 |
| Töne, Sprache, Speicher und Sicherung, Profile, Spielzeit | übernehmen und anpassen | 3 und 5 |
| Offline-Betrieb, Prüfungen vor jeder Veröffentlichung, Browser-Tests | übernehmen und anpassen | 2 und 5 |
| Automaten und Brücken | als Ideen, neu gestaltet | 2 bis 4 |
| Phaser | nicht übernommen, weil die Figuren in einer räumlichen Landschaft stehen; dafür Three.js (MIT-Lizenz) | – |
| Karte, Runden, Eisladen, Szenen, Grafik, Übungsblätter | nicht übernehmen: Das neue Spiel soll eigenständig sein | – |

**Neu, weil es dort fehlt:** die Erkennung des Vorwissens (dort beginnt jedes Kind bei Stufe 1) und
freie Angebote statt eines festen Wegs.

`src/core/uebernommen/` bleibt möglichst nah am Original, samt englischer Kommentare, die teils auf
Dateien in slides&ice verweisen.

## Aus Fuchsinseln

Quelle: `ahaluma/fuchsinseln`, Stand `1ff1438` (30. Dezember 2026). Die Inselwelt liegt in `src/welt/`, Datei für Datei
wie dort unter `js/`, damit sich spätere Verbesserungen leicht nachziehen lassen. Deshalb prüfen eslint und prettier diesen
Ordner nicht. Die Tests dazu heißen `test/welt-*.test.js`.

| Datei in `src/welt/` | Geändert |
| --- | --- |
| `tasks.js`, `next.js` | neu: starten und wählen die Aufgaben für 4 bis 6 Jahre |
| `store.js` | Lernstand je Fähigkeit und Protokoll aus mathe-welt; eigener Schlüssel `mathe-welt.v2`; übernimmt `mathe-welt.v1` |
| `parents.js`, `i18n.js` | nur Deutsch; Lernstand aus mathe-welt statt Alter und Einstellungen |
| `main.js` | lädt die Bilder der Bühnen mit; kein Offline-Betrieb |
| `world.js` | Zeichen in den Sprechblasen aus `src/spiel/zeichen.js`; die Wippe stellt eine gewöhnliche Aufgabe |
| `shapes.js`, `sea.js`, `art.js` | gekürzt oder kleine Anpassungen, weil Aufgabendateien fehlen |
| alle anderen | unverändert |

**Nicht übernommen:** die Aufgaben (`puzzles.js`, `math.js`, `practice.js`, `forms.js`, `jungle.js`, `machines.js`, `stairs.js`,
`obstacles.js`), weil die 39 Fähigkeiten hier feiner für 4 bis 6 Jahre abgestuft sind.

**Spielstände der früheren Welt** (bis 30. Dezember 2026, sieben Inseln in 2.5D) liest `src/spiel/uebernahme.js`: Name, Sterne,
Lernstand, Geschenke, Fahrzeuge, Haus und Tierfreunde bleiben. Was aufgestellt war, liegt in der Tasche.
