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
