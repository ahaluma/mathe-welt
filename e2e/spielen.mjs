/**
 * Spielt den gebauten Prototyp im Browser: jede Aufgabe auf jeder Stufe, erst mit einem Fehler, dann
 * richtig, mit Tippen und mit Ziehen. Vorher `npm run build`.
 *   node e2e/spielen.mjs [Ordner für Bilder] [--hoch] [--teil=1/4] [--nur=sort,count]   (--hoch: Handy hochkant)
 */
import { createRequire } from 'node:module';
import { DINGE_VON } from '../src/spiel/kiste.js';

let chromium;
try {
  ({ chromium } = createRequire(import.meta.url)('playwright'));
} catch {
  console.log('Playwright fehlt: npm i --no-save playwright');
  process.exit(1);
}
const args = process.argv.slice(2);
const hoch = args.includes('--hoch');
// --teil=2/4: nur ein Viertel der Aufgaben, damit mehrere nebeneinander laufen können. --nur=a,b: nur diese.
const [teil, teile] = (args.find((a) => a.startsWith('--teil='))?.slice(7) ?? '1/1').split('/').map(Number);
const nur = args
  .find((a) => a.startsWith('--nur='))
  ?.slice(6)
  .split(',');
const bilder = args.find((a) => !a.startsWith('--'));
const browser = await chromium.launch({
  channel: process.env.BROWSER_KANAL,
  args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
});
const page = await browser.newPage({ viewport: hoch ? { width: 390, height: 844 } : { width: 1024, height: 700 } });
const fehler = [];
page.on('pageerror', (e) => fehler.push(e.stack));
page.on('console', (m) => m.type() === 'error' && fehler.push(m.text()));
await page.goto('file://' + new URL('../dist/index.html', import.meta.url).pathname);
await page.waitForFunction(() => window.__spiel?.zeit > 0.2);

const pruefe = (ok, was) => {
  if (!ok) throw new Error(`${was}\n${fehler.join('\n')}`);
};
const bild = (name) => bilder && page.screenshot({ path: `${bilder}/${hoch ? 'hoch-' : ''}${name}.png` });
// Das Spiel rechnet hier in großen Schritten weiter, damit der Test nicht auf jede Bewegung warten muss.
const vor = (sek) =>
  page.evaluate(async (s) => {
    for (let t = 0; t < s; t += 0.05) {
      window.__spiel.render = false;
      window.__spiel.tick(0.05);
      await Promise.resolve();
      await new Promise((r) => setTimeout(r, 0));
    }
    window.__spiel.render = true;
  }, sek);
const bis = async (zustand, max = 40) => {
  for (let t = 0; t < max; t += 1) {
    if ((await page.evaluate(() => window.__spiel.zustand)) === zustand) return;
    await vor(1);
  }
  throw new Error(
    `Zustand ${zustand} kam nicht, sondern ${await page.evaluate(() => window.__spiel.zustand)}\n${fehler.join('\n')}`,
  );
};

/** Wo ein Teil, ein Ziel oder die Glocke auf dem Bildschirm liegt. */
const wo = (was, id) =>
  page.evaluate(
    ([was, id]) => {
      const s = window.__spiel;
      const obj = was === 'teil' ? s.buehne.teile.get(id) : s.buehne.glocke;
      const p = was === 'ziel' ? s.buehne.ziel(id).clone() : obj.position.clone();
      p.add(s.station.platz);
      p.y += was === 'glocke' ? 1.35 : (was === 'teil' && obj.userData.mitte) || 0.35;
      return s.aufSchirm(p);
    },
    [was, id],
  );
const tipp = async (p) => {
  pruefe(
    p.x > 0 && p.y > 0 && p.x < page.viewportSize().width && p.y < page.viewportSize().height,
    `außerhalb: ${JSON.stringify(p)}`,
  );
  await page.mouse.click(p.x, p.y);
};
const ziehe = async (a, b) => {
  await page.mouse.move(a.x, a.y);
  await page.mouse.down();
  await page.mouse.move((a.x + b.x) / 2, (a.y + b.y) / 2, { steps: 3 });
  await page.mouse.move(b.x, b.y, { steps: 3 });
  await page.mouse.up();
};

const stufen = await page.evaluate(() =>
  Object.fromEntries(Object.entries(window.__spiel.kind.skills).map(([id, s]) => [id, s.maxLevel])),
);
await bild('welt');

async function spiele(skill, level, mitZiehen) {
  await page.evaluate(
    ([skill, level]) => {
      const s = window.__spiel;

      const ort = s.tal.stationen.find((x) => x.aufgaben[skill]);
      s.tal.zeige(ort, 'heil');
      s.offers = new Map([[ort.id, { skill, level, eased: false }]]);
      s.kind3d.position.copy(ort.platz).z += 6;
      s.geheZu(ort.id);
    },
    [skill, level],
  );
  await bis('aufgabe');
  await vor(3);
  await bild(`${skill}-${level}`);
  const zug = () =>
    page.evaluate(() => {
      const { zug } = window.__spiel;
      const a = zug.aufgabe;
      const wrong =
        a.check === 'stueck' &&
        a.pieces.flatMap((p) => a.targets.filter((t) => !a.fits(p, t)).map((t) => [p.id, t.id]))[0];
      return {
        next: zug.next(),
        wrong,
        mistakes: zug.mistakes,
        level: a.level,
        ziele: a.targets.length,
        liegen: zug.placed.size,
      };
    });
  const lege = async (teil, ziel, ziele) => {
    if (mitZiehen) await ziehe(await wo('teil', teil), await wo('ziel', ziel));
    else {
      await tipp(await wo('teil', teil));
      await vor(0.1);
      if (ziele > 1) await tipp(await wo('ziel', ziel));
    }
    await vor(0.6);
  };
  let z = await zug();
  pruefe(z.level === level, `${skill}: Stufe ${z.level} statt ${level}`);
  if (z.wrong) await lege(...z.wrong, z.ziele);
  else await tipp(await wo('glocke'));
  await bis('aufgabe');
  z = await zug();
  pruefe(z.mistakes === 1, `${skill} ${level}: Der Fehler wurde nicht bemerkt (${z.mistakes})`);
  await vor(0.8); // die Hand zeigt den Weg
  if (level === 1) await bild(`${skill}-hand`);
  await vor(3);
  for (let i = 0; i < 30; i++) {
    if ((await page.evaluate(() => window.__spiel.zustand)) !== 'aufgabe') break;
    z = await zug();
    if (z.next.ring) await tipp(await wo('glocke'));
    else await lege(z.next.piece, z.next.target, z.ziele);
  }
  if (level === 1) {
    await vor(1);
    await bild(`${skill}-fertig`);
  }
  await bis('welt');
  const letzte = await page.evaluate(() => window.__spiel.stand.gespielt.at(-1));
  pruefe(
    letzte.skill === skill && letzte.solved && letzte.mistakes === 1,
    `${skill} ${level}: ${JSON.stringify(letzte)}`,
  );
  console.log(`ok ${skill} Stufe ${level} ${mitZiehen ? 'gezogen' : 'getippt'}`);
}

const start = Date.now();
const alle = Object.entries(stufen).filter(([skill], i) => (nur ? nur.includes(skill) : i % teile === teil - 1));
const kaputt = [];
for (const [skill, max] of alle)
  for (let l = 1; l <= max; l++)
    await spiele(skill, l, l % 2 === 0).catch(async (e) => {
      // Weiterspielen, damit ein Lauf alles zeigt, was nicht geht.
      kaputt.push(`${skill} ${l}: ${e.message}`);
      console.log(`FEHLER ${kaputt.at(-1)}`);
      await bild(`FEHLER-${skill}-${l}`);
      await page.reload();
      await page.waitForFunction(() => window.__spiel?.zeit > 0.2);
    });
if (teil > 1 || nur) await ende();

// Hilfe: Wer nichts tut, bekommt am Ende alles bis auf den letzten Schritt gezeigt.
await page.evaluate(() => {
  const s = window.__spiel;
  s.offers = new Map([['koerbe', { skill: 'sort', level: 2 }]]);
  const { platz } = s.tal.stationen.find((x) => x.id === 'koerbe');
  s.kind3d.position.copy(platz).z += 6;
  s.geheZu('sort');
});
await bis('aufgabe');
await vor(45);
await bis('aufgabe');
const hilfe = await page.evaluate(() => [
  window.__spiel.zug.maxHelp,
  window.__spiel.zug.placed.size,
  window.__spiel.zug.needed,
]);
pruefe(hilfe[0] === 3 && hilfe[1] === hilfe[2] - 1, `Hilfe: ${hilfe}`);
await page.click('#zurueck');
pruefe((await page.evaluate(() => window.__spiel.zustand)) === 'welt', 'Zurück geht nicht');
console.log('ok Hilfe und Weggehen');

// Zug fahren und auf dem Pilz hüpfen.
await page.evaluate(() => window.__spiel.kind3d.position.set(42, 0, 0));
await vor(3);
const zugOrt = await page.evaluate(() =>
  window.__spiel.aufSchirm(window.__spiel.tal.zug.lok.position.clone().setY(0.6)),
);
await tipp(zugOrt);
await bis('fahrt');
await vor(5);
await bild('fahrt');
await bis('welt');
console.log('ok Zugfahrt');

await page.evaluate(() => (window.__spiel.kind3d.position.copy(window.__spiel.tal.pilze[0].position).z += 3));
await vor(3);
await tipp(await page.evaluate(() => window.__spiel.aufSchirm(window.__spiel.tal.pilze[0].position.clone().setY(0.6))));
await bis('szene');
await bis('welt');
console.log('ok Pilz');

// Heimatinsel: über die Brücken nach Hause, aus der Kiste aufstellen, verschieben, zurücklegen; alles bleibt.
const insel = () => page.evaluate(() => window.__spiel.insel.toJSON());
const dingOrt = (i) =>
  page.evaluate((i) => {
    const s = window.__spiel;
    const p = s.insel.steht[i].obj.position.clone();
    p.y += 0.4;
    return s.aufSchirm(p);
  }, i);
const drin = () => page.evaluate(() => window.__spiel.kiste().length);
const stand = (f) => page.evaluate((f) => window.__spiel.stand[f], f);
const neuLaden = async () => {
  await page.reload();
  await page.waitForFunction(() => window.__spiel?.zeit > 0.2);
};
const geloest = await page.evaluate(() => window.__spiel.stand.gespielt.filter((r) => r.solved).length);
pruefe((await stand('sterne')) === geloest, `Sterne: ${await stand('sterne')} statt ${geloest}`);
pruefe(Object.values(await stand('kiste')).reduce((a, b) => a + b, 0) === Math.floor(geloest / 5), 'Geschenke');
await page.click('#zur-insel');
for (let i = 0; i < 60 && (await page.isHidden('#kiste')); i++) await vor(0.5);
await vor(4);
await bis('welt');
// Für die Sterne ist die Insel gewachsen, und sie bleibt so groß.
const breit = () => page.evaluate(() => window.__spiel.insel.stufe);
pruefe((await breit()) > 0 && (await breit()) === (await stand('heim')), 'Die Heimatinsel wächst nicht');
await page.click('#weit');
await vor(3);
const ufer = await page.evaluate(() => {
  const s = window.__spiel;
  const p = s.kind3d.position.clone();
  return [-10, 10].map((x) => s.aufSchirm(p.set(x, 0, 0)).x);
});
pruefe(ufer[0] > 0 && ufer[1] < page.viewportSize().width, 'Der Weitblick zeigt nicht die ganze Insel');
await bild('weitblick');
// Ein Haus ist hoch: Es muss sich auch unten greifen lassen.
await page.evaluate(() => (window.__spiel.stand.kiste['haus-rot'] ??= 1));
await page.click('#kiste');
await vor(3);
const verdient = await drin();
pruefe(verdient > 0, 'Die Kiste ist leer');
await page.click('#ablage [data-k="haus-rot"]');
await vor(1);
pruefe((await insel()).length === 1 && (await drin()) === verdient - 1, 'Aufstellen geht nicht');
const [vorherDing] = await insel();
let von = await dingOrt(0);
await ziehe(von, { x: von.x + 60, y: von.y + 40 });
await vor(1);
const [ding] = await insel();
pruefe(ding.x > vorherDing.x + 0.5 && ding.z > vorherDing.z + 0.5, 'Verschieben geht nicht');
await bild('heimatinsel');
const stufe = await breit();
await neuLaden();
pruefe(JSON.stringify(await insel()) === JSON.stringify([ding]), 'Die Insel ist nicht gespeichert');
pruefe((await breit()) === stufe, 'Die Größe der Insel ist nicht gespeichert');
await page.click('#kiste');
await vor(3);
von = await dingOrt(0);
await ziehe(von, { x: von.x, y: page.viewportSize().height - 40 });
await vor(1);
pruefe((await insel()).length === 0 && (await drin()) === verdient, 'Zurücklegen geht nicht');
const knopf = await page.locator('#ablage button:not([hidden])').first().boundingBox();
await ziehe(
  { x: knopf.x + 40, y: knopf.y + 40 },
  { x: page.viewportSize().width / 2, y: page.viewportSize().height / 2 },
);
await vor(1);
pruefe((await insel()).length === 1 && (await drin()) === verdient - 1, 'Aus der Kiste ziehen geht nicht');
await page.click('#fertig');
await vor(1);
await page.click('#sterne');
await bild('sterne');
await page.click('#himmel', { position: { x: 5, y: 5 } });
pruefe(await page.isHidden('#himmel'), 'Der Sternenhimmel geht nicht zu');
console.log('ok Heimatinsel');
await page.waitForTimeout(300);
const last = await page.evaluate(() => window.__spiel.renderer.info.render);
console.log(`gezeichnet: ${last.calls} Teile, ${last.triangles} Dreiecke`);

// Die Welt bleibt sauber: Aus jedem Ei wird genau ein Küken, bis das Kind auf eine andere Insel geht.
const platz = (id) =>
  page.evaluate((id) => {
    const s = window.__spiel.tal.stationen.find((x) => x.id === id);
    const sieht = (l) => l.every((o) => o.visible);
    return { zustand: s.zustand, rest: s.rest?.length ?? 0, heil: sieht(s.da.heil), offen: sieht(s.da.offen) };
  }, id);
const kueken = async () => Math.max(0, (await platz('nest')).rest - 2); // ohne Huhn und Nest
let eier = 0;
const neuesKueken = async () => {
  await page.evaluate(() => {
    const s = window.__spiel;
    s.offers = new Map([['nest', { skill: 'count', level: 1 }]]);
    s.kind3d.position.copy(s.tal.stationen.find((x) => x.id === 'nest').platz).z += 6;
    s.geheZu('count');
  });
  await bis('aufgabe');
  await vor(2);
  eier = await page.evaluate(() => window.__spiel.zug.needed);
  for (let i = 0; i < 12; i++) {
    const n = await page.evaluate(() => window.__spiel.zug.next());
    await tipp(n.ring ? await wo('glocke') : await wo('teil', n.piece));
    await vor(0.6);
    if (n.ring) break;
  }
};
await vor(1);
pruefe((await kueken()) === 0, 'Zu Hause liegt noch ein Küken auf der Wiese');
// Der fünfte Stern bringt ein Paket. Das Ding darin gibt es genau einmal, und hier wird es schöner.
await page.evaluate((alle) => {
  const { stand, kind3d } = window.__spiel;
  kind3d.position.set(-22, 0, 2); // zu Hause würde gleich die Insel wachsen
  stand.sterne = 104;
  for (const k of alle) stand.kiste[k] = 3;
  stand.kiste.kueken = 1;
}, Object.values(DINGE_VON).flat());
await neuesKueken();
for (let i = 0; i < 40 && (await page.isHidden('#paket')); i++) await vor(0.5);
await bild('paket');
const paket = await page.locator('#paket').boundingBox(); // es wackelt, deshalb nicht page.click
await tipp({ x: paket.x + paket.width / 2, y: paket.y + paket.height / 2 });
await bis('welt', 3);
pruefe((await page.locator('#geschenk.besser').count()) === 1, 'Vorher und nachher fehlen');
await bild('geschenk');
pruefe(
  (await stand('kiste')).kueken === 2 && (await kueken()) === eier,
  'Aus den Eiern werden nicht genauso viele Küken',
);
await vor(2);
pruefe((await kueken()) === eier, 'Die Küken verschwinden zu früh');
await page.evaluate(() => window.__spiel.geheHeim());
for (let i = 0; i < 60 && (await kueken()); i++) await vor(0.5);
pruefe((await kueken()) === 0, 'Das Küken bleibt auf der Wiese');

// Wird die Seite mitten im Jubel geschlossen, zählt der Stern trotzdem, und die Landschaft ist wieder frisch.
await vor(5);
await bis('welt');
const sterne = await stand('sterne');
await neuesKueken();
await neuLaden();
pruefe((await stand('sterne')) === sterne + 1 && (await kueken()) === 0, 'Der Stern ging verloren');
console.log('ok Saubere Welt, Sterne und Geschenke');

// Passt eine Aufgabe gerade nicht, ist ihre Brücke heil, und dort gibt es nichts zu tun. Passt sie, ist die Brücke kaputt.
const zurBruecke = (angebote) =>
  page.evaluate((angebote) => {
    const s = window.__spiel;
    s.offers = new Map(angebote);
    const p = s.tal.stationen.find((x) => x.id === 'bruecke');
    s.tal.zeige(p, 'heil');
    s.kind3d.position.copy(p.platz).z += 6;
    s.geheZu('length');
  }, angebote);
await zurBruecke([]);
await vor(3);
pruefe((await platz('bruecke')).heil && !(await platz('bruecke')).offen, 'Die Brücke ist nicht heil');
pruefe((await page.evaluate(() => window.__spiel.zustand)) === 'welt', 'An der heilen Brücke beginnt eine Aufgabe');
await bild('bruecke-heil');
await zurBruecke([['bruecke', { skill: 'length', level: 1 }]]);
await vor(0.3);
pruefe((await platz('bruecke')).offen && !(await platz('bruecke')).heil, 'Die Brücke ist nicht kaputt');
await vor(0.1);
await bild('bruecke-kaputt');
await bis('aufgabe');
await page.click('#zurueck');
await page.evaluate(() => window.__spiel.geheHeim());
await bis('welt');
console.log('ok Brücke heil und kaputt');

// Neu laden: Was gespielt wurde und was dem Kind gehört, bleibt.
const alles = () => page.evaluate(() => JSON.stringify(window.__spiel.stand));
const vorher = await alles();
await neuLaden();
pruefe(vorher === (await alles()), 'Der Spielstand ändert sich beim Laden');
await page.waitForTimeout(500);
await bild('welt-spaeter');
await page.hover('#erwachsene');
await page.mouse.down();
// Gedrückt halten, bis die Seite da ist: Ohne Grafikkarte dauert ein Bild leicht eine Sekunde.
await page.waitForSelector('#beobachtung table', { timeout: 20000 });
await page.mouse.up();
await bild('beobachtung');
console.log('ok Speichern und Beobachtung');

await ende();

async function ende() {
  await browser.close();
  console.log(`${alle.length} Fähigkeiten gespielt in ${Math.round((Date.now() - start) / 1000)} s`);
  if (fehler.length) console.log(`Fehler im Browser:\n${fehler.join('\n')}`);
  process.exit(kaputt.length || fehler.length ? 1 : 0);
}
