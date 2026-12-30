// Texte des Spiels, in der Mini-Fassung nur auf Deutsch. Auf dem Startbild steht der Name, alle anderen Texte stehen im Elternbereich.

const T = {
  de: {
    title: 'Fuchsinseln mini', subtitle: 'Mathe entdecken', parents: 'Für Eltern', gateTitle: 'Nur für Erwachsene', gateAsk: (a, b) => `Wie viel ist ${a} mal ${b}?`, gateOk: 'Weiter', gateWrong: 'Leider falsch. Bitte noch einmal.', erase: 'Löschen', back: 'Zurück', done: 'Fertig',
    slots: ['Blauer Schal', 'Roter Schal', 'Grüner Schal'], profiles: 'Profile', add: 'Profil anlegen', fresh: 'Neues Profil', name: 'Name', nameText: 'Der Name steht auf dem Startbild unter dem Fuchs. Er bleibt auf diesem Gerät.', used: 'Jede Aufgabe beginnt leicht und wird schnell schwerer, bis zum ersten Mal etwas scheitert. Danach braucht das Kind zwei saubere Aufgaben je Stufe. Wird es zu schwer, geht es eine Stufe zurück.', levels: 'Lernstand ansehen', try: 'Selbst spielen', tryText: 'Probiere das Spiel selbst aus. Dein Spiel wird nicht gespeichert und zählt für kein Kind.',
    guide: 'So funktioniert das Spiel', guideText: [
      ['Sterne und Geschenke', 'Jede gelöste Aufgabe bringt einen Stern, jeder fünfte Stern ein Geschenk. Geschenke sind mit Absicht selten. Besonders seltene Sachen stecken in goldenen Paketen.'],
      ['Aufgaben wandern mit', 'Das Spiel hat 39 Arten von Aufgaben für Kinder von 4 bis 6 Jahren. Kein Ort hat feste Aufgaben. Das Spiel wählt überall, was für dieses Kind als Nächstes dran ist. So übt das Kind alles, auch wenn es immer auf seiner Lieblingsinsel bleibt.'],
      ['Haus und Fahrzeuge', 'Mit genug Sternen wächst das Haus, zuletzt mit 1000 Sternen zum Schloss mit goldenem Dach. Ein Tipp auf das Haus zeigt alle Häuser, und jedes schon erreichte lässt sich aufstellen. Am Steg warten nach und nach 15 Fahrzeuge, vom Motorboot über den Hubschrauber bis zum Sternenschiff. Ein Tipp auf den Steg öffnet den Hafen, dort sucht das Kind eines aus. Sterne werden nie abgezogen.'],
      ['Schmücken und Anziehen', 'Mit der gelben Tasche stellt das Kind Geschenke auf der Heimatinsel auf. Der blaue Knopf zeigt die ganze Insel auf einmal. Kleidung liegt im Kleiderschrank, ein Tipp zieht sie an oder aus. Manche Geschenke verbessern eine Sache, die schon da ist: Beim 5. Mal wird sie schöner, beim 10. Mal prächtig.'],
      ['Tierfreunde', 'Wer einem Tier hilft, gewinnt einen Freund und bekommt beim ersten Mal ein Andenken. Der Knopf mit dem Herz öffnet das Freundebuch. Ein Tipp auf ein Tier bringt den Fuchs zu ihm. Nach einiger Zeit haben Freunde wieder einen Wunsch.'],
      ['Alle Orte finden', 'Der grüne Knopf mit der Landkarte zeigt alle 16 Orte. Ein Tipp schickt den Fuchs dorthin. Am Bildrand stehen nur die nächsten Orte.'],
      ['Steinschloss', 'Es steht auf einer kleinen Felseninsel nördlich der Heimatinsel. Ein Tipp darauf führt hinein. Quelle, Kristallleuchter und Klangsteine brauchen ab und zu Hilfe, alles andere ist zum Spielen da.'],
      ['Ferne Länder', 'Im Osten liegen die Dinosaurierinsel, Australien, die Savanne und die Berge von Nepal. In jedem Land wohnen zwei Tierfreunde. In der Savanne und in Australien laufen außerdem wilde Tiere frei herum, sie freuen sich über einen Tipp.'],
      ['Raumstation und Mars', 'Die Rakete steht von Anfang an auf der Heimatinsel. Ein Tipp darauf, und das Kind wählt zwischen Raumstation und Mars. An beiden Orten wohnt ein Freund, und einige Teile brauchen ab und zu Hilfe.'],
      ['Unterwasserstation', 'Das gelbe U-Boot liegt im Meer westlich der Heimatinsel und fährt für jedes Kind. Unten wohnt ein Krake, und zwei Teile der Station brauchen ab und zu Hilfe.'],
      ['Spielplatz', 'Hier geht es vor allem um Spaß. Die Achterbahn fährt nach einer gelösten Aufgabe so oft das Kind möchte. Nach acht weiteren Aufgaben fehlt wieder ein Stück Schiene. Während der Fahrt kann das Kind Ballons antippen und dabei bis 10 zählen. Manche Tiere bitten auch hier um Hilfe.'],
      ['Hilfe', 'Wartet das Kind länger, zeigt eine Hand zuerst nur die Bewegung. Danach macht das Glühwürmchen einen Schritt vor, und zuletzt bleibt nur noch der letzte Schritt übrig. Den Stern gibt es trotzdem.'],
      ['Übrige Teile', 'Jede Aufgabe ist lösbar. Oft liegen mehr Teile bereit, als man braucht. Bleibt etwas übrig, ist das richtig so.'],
      ['Kaputte Wege', 'Ab und zu geht ein gelöstes Hindernis wieder kaputt. Das ist keine Strafe, sondern eine neue Aufgabe.'],
    ],
    sound: 'Ton', soundOff: 'Ton ausschalten', soundOn: 'Ton einschalten',
    backup: 'Spielstand sichern', backupText: 'Alles bleibt auf diesem Gerät. Mit dem Code überträgst du alle drei Profile auf ein anderes Gerät.', code: 'Sicherungscode', paste: 'Sicherungscode hier einfügen', make: 'Code erzeugen', load: 'Code laden',
    copied: 'Der Code ist kopiert.', copy: 'Bitte den markierten Code kopieren.', loaded: 'Der Spielstand ist geladen.', bad: 'Dieser Code passt nicht. Bitte vollständig einfügen.',
    imprint: 'Impressum', privacy: 'Datenschutz',
    reset: 'Neu anfangen', del: n => `Spielstand löschen: ${n}`, sure: n => `Wirklich löschen: ${n}`,
  },
};
export const lang = () => 'de';
export const digits = v => String(v);
export const t = () => T[lang()];
export const texts = T;
