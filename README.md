# Mathe-Welt (Arbeitstitel)

Eine offene, fast wortlose Spielwelt, in der Kinder von 4 bis 6 Jahren Mathematik im Tun lernen.
Das Spiel erkennt beim Spielen, was ein Kind schon kann, und bietet ihm danach passende Dinge an.

| Dokument | Inhalt |
| --- | --- |
| [docs/konzept.md](docs/konzept.md) | Was für ein Spiel das wird und warum |
| [docs/plan.md](docs/plan.md) | In welcher Reihenfolge es entsteht, und wann eine Etappe fertig ist |
| [docs/uebernahme.md](docs/uebernahme.md) | Was aus slides&ice kommt und was nicht |

**Stand:** einfacher Prototyp mit fünf Aktivitäten in zwei Darstellungen, 3D und 2.5D (Papiertheater), bereit für den ersten Test mit Kindern.

```sh
npm install
npm run dev       # im Browser spielen (2.5D: npm run dev -- --mode 25d)
npm run build     # je eine einzige Datei: dist/index.html (3D) und dist-25d/index.html (2.5D)
npm test          # alle Tests
npm run test:e2e  # spielt jede Aufgabe im Browser durch (nach npm run build; 2.5D: -- --25d)
npm run simulate  # simulierte Kinder prüfen die Erkennung des Vorwissens
npm run lint
```
