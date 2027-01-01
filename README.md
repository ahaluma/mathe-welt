# Mathe-Welt (Arbeitstitel)

Eine offene, fast wortlose Spielwelt, in der Kinder von 4 bis 6 Jahren Mathematik im Tun lernen.
Das Spiel erkennt beim Spielen, was ein Kind schon kann, und bietet ihm danach passende Dinge an.

**Spielen:** https://ahaluma.github.io/mathe-welt/ (am besten auf einem Tablet)

| Dokument | Inhalt |
| --- | --- |
| [docs/konzept.md](docs/konzept.md) | Was für ein Spiel das wird und warum |
| [docs/plan.md](docs/plan.md) | In welcher Reihenfolge es entsteht, und wann eine Etappe fertig ist |
| [docs/uebernahme.md](docs/uebernahme.md) | Was aus slides&ice kommt und was nicht |

**Stand:** Alle 39 Fähigkeiten haben auf sechs Inseln je einen festen Platz und sind in 2.5D spielbar. Mit Kindern ist noch nichts getestet.

```sh
npm install
npm run dev       # im Browser spielen
npm run build     # eine einzige Datei: dist/index.html
npm test          # alle Tests
npm run test:e2e  # spielt jede Aufgabe auf jeder Stufe im Browser durch (nach npm run build)
                  # schneller nebeneinander: npm run test:e2e -- --teil=1/4
npm run simulate  # simulierte Kinder prüfen die Erkennung des Vorwissens
npm run lint
```
