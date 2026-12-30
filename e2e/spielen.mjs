/**
 * Spielt den gebauten Prototyp im Browser: jede Aufgabe auf jeder Stufe, erst mit einem Fehler, dann
 * richtig, mit Tippen und mit Ziehen. Vorher `npm run build`.
 *   node e2e/spielen.mjs [Ordner für Bilder] [--hoch] [--teil=1/4] [--nur=sort,count]   (--hoch: Handy hochkant)
 */
import { createRequire } from 'node:module';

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
await insSpiel();

/** Vom Startbild mit dem ersten Fuchs in die Welt. */
async function insSpiel(fuchs = 0) {
  await page.locator('.fuchs').nth(fuchs).click();
  await page.waitForFunction(() => window.__spiel?.zeit > 0.2);
}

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
      s.offers = new Map([[skill, { skill, level, eased: false }]]);
      const ort = s.tal.stationen.find((x) => x.spiele[skill]);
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
      await insSpiel();
    });
if (teil > 1 || nur) await ende();

// Hilfe: Wer nichts tut, bekommt am Ende alles bis auf den letzten Schritt gezeigt.
await page.evaluate(() => {
  const s = window.__spiel;
  s.offers = new Map([['sort', { skill: 'sort', level: 2 }]]);
  s.kind3d.position.set(-26, 0, 9);
  s.geheZu('koerbe');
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
await page.evaluate(() => window.__spiel.kind3d.position.set(38, 0, 2));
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

await page.evaluate(() => window.__spiel.kind3d.position.set(-19, 0, 4.5));
await vor(3);
await tipp(await page.evaluate(() => window.__spiel.aufSchirm(window.__spiel.tal.pilze[0].position.clone().setY(0.6))));
await bis('szene');
await bis('welt');
console.log('ok Pilz');

// Hauptinsel: über die Brücken nach Hause, Verdientes aufstellen, verschieben, zurücklegen; alles bleibt.
const insel = () => page.evaluate(() => window.__spiel.insel.toJSON());
const dingOrt = (i) =>
  page.evaluate((i) => {
    const s = window.__spiel;
    const p = s.insel.steht[i].obj.position.clone();
    p.y += 0.4;
    return s.aufSchirm(p);
  }, i);
await page.click('#zur-insel');
for (let i = 0; i < 40 && (await page.isHidden('#tasche')); i++) await vor(0.5);
await vor(3);
await page.click('#tasche');
await vor(3);
const drin = () =>
  page.evaluate(() =>
    window.__spiel
      .tasche()
      .map((t) => t.n)
      .reduce((a, b) => a + b, 0),
  );
const verdient = await drin();
pruefe(verdient > 0, 'Die Tasche ist leer');
await page.click('#ablage button:not([hidden])');
await vor(1);
pruefe((await insel()).length === 1 && (await drin()) === verdient - 1, 'Aufstellen geht nicht');
const [vorherDing] = await insel();
let von = await dingOrt(0);
await ziehe(von, { x: von.x + 60, y: von.y + 40 });
await vor(1);
const [ding] = await insel();
pruefe(ding.x > vorherDing.x + 0.5 && ding.z > vorherDing.z + 0.5, 'Verschieben geht nicht');
await bild('hauptinsel');
await page.reload();
await insSpiel();
pruefe(JSON.stringify(await insel()) === JSON.stringify([ding]), 'Die Insel ist nicht gespeichert');
await page.click('#tasche');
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
pruefe((await insel()).length === 1, 'Aus der Tasche ziehen geht nicht');
await page.click('#fertig');
await vor(1);
console.log('ok Hauptinsel');
await page.waitForTimeout(300);
const last = await page.evaluate(() => window.__spiel.renderer.info.render);
console.log(`gezeichnet: ${last.calls} Teile, ${last.triangles} Dreiecke`);

// Wird die Seite mitten im Jubel geschlossen, ist das neue Küken trotzdem da, und keins geht verloren.
const kueken = () => page.evaluate(() => window.__spiel.tal.kueken.length);
const davor = await kueken();
await page.evaluate(() => {
  const s = window.__spiel;
  s.offers = new Map([['count', { skill: 'count', level: 1 }]]);
  s.kind3d.position.set(-21, 0, -2);
  s.geheZu('nest');
});
await bis('aufgabe');
await vor(2);
for (let i = 0; i < 12; i++) {
  const n = await page.evaluate(() => window.__spiel.zug.next());
  await tipp(n.ring ? await wo('glocke') : await wo('teil', n.piece));
  await vor(0.6);
  if (n.ring) break;
}
await page.reload();
await insSpiel();
pruefe((await kueken()) === davor + 1, `Küken: ${davor}, nach dem Neuladen ${await kueken()}`);
console.log('ok Küken bleiben');

// Neu laden: Das Tal bleibt, wie das Kind es gemacht hat.
const vorher = await page.evaluate(() => [
  window.__spiel.stand.gespielt.length,
  JSON.stringify(window.__spiel.tal.gewachsen),
]);
await page.reload();
await insSpiel();
const nachher = await page.evaluate(() => [
  window.__spiel.stand.gespielt.length,
  JSON.stringify(window.__spiel.tal.gewachsen),
]);
pruefe(JSON.stringify(vorher) === JSON.stringify(nachher), `Gespeichert: ${vorher} / ${nachher}`);
await page.waitForTimeout(500);
await bild('welt-spaeter');

// Das Tier, dem geholfen wurde, wohnt auf der Hauptinsel. Der zweite Fuchs fängt dagegen ganz neu an.
const freunde = () => page.evaluate(() => [...window.__spiel.freunde.alle.values()].filter((f) => f.daheim).length);
pruefe((await freunde()) > 0, 'Kein Tierfreund auf der Hauptinsel');
await page.reload();
await insSpiel(1);
pruefe((await freunde()) === 0 && (await drin()) === 0, 'Der zweite Fuchs hat einen fremden Spielstand');
console.log('ok Tierfreunde und eigener Spielstand');

// Belohnungen: Der dritte Fuchs steht kurz vor 50 Sternen, dort gibt es Geschenk, Sternbild und Motorboot.
await page.evaluate(() => {
  const s = JSON.parse(localStorage.getItem('mathe-welt.v1'));
  Object.assign(s.plaetze[2], { gewachsen: { sort: 49 }, bag: { slide: 1, crown: 1 } });
  localStorage.setItem('mathe-welt.v1', JSON.stringify(s));
});
await page.reload();
await insSpiel(2);
const stand = (k) => page.evaluate((k) => window.__spiel.stand[k], k);
const zustand = () => page.evaluate(() => window.__spiel.zustand);
await spiele('sort', 1, false);
pruefe((await stand('gifts')) === 1, 'Beim 50. Stern kam kein Geschenk');
pruefe((await page.locator('#sterne b').innerText()) === '50', 'Der Sternknopf zählt falsch');
const ecke = Math.max(28, Math.min(44, Math.min(page.viewportSize().width, page.viewportSize().height) * 0.072)) + 12;
const oeffne = async (was, name) => {
  await was();
  await vor(2);
  pruefe((await zustand()) === 'seite', `${name} geht nicht auf`);
  await bild(name);
  await page.mouse.click(ecke, ecke);
  await vor(1.5);
  pruefe((await zustand()) === 'welt', `${name} geht nicht zu`);
};
await oeffne(() => page.click('#sterne'), 'sterne');
await page.evaluate(() => window.__spiel.kind3d.position.set(0, 0, 2.2));
await vor(2);
await oeffne(() => page.click('#schrank'), 'schrank');
await oeffne(() => page.evaluate(() => window.__spiel.zeigeHaeuser()), 'haeuser');
await page.evaluate(() => window.__spiel.geheZu('steg'));
await bis('fahrt');
pruefe((await stand('boats')) === 2 && (await stand('boat')) === 1, 'Das Motorboot wurde nicht ausgepackt');
await vor(4);
await bild('rundfahrt');
await bis('welt');
await page.evaluate(() => window.__spiel.geheZu('steg'));
await bis('seite');
await oeffne(async () => {}, 'hafen');
// Ab 100 Sternen wächst das Haus, sobald der Fuchs zu Hause steht.
await page.evaluate(() => (window.__spiel.stand.gewachsen.sort = 100));
await vor(8);
pruefe((await stand('house')) === 1, 'Das Haus ist nicht gewachsen');
await bild('haus');
console.log('ok Belohnungen');

// Die Seite für Erwachsene liegt auf dem Startbild: Name eintragen, er steht dann unter dem Fuchs.
await page.reload();
await page.locator('.fuchs').first().waitFor();
await bild('startbild');
await page.hover('#erwachsene');
await page.mouse.down();
// Gedrückt halten, bis die Seite da ist: Ohne Grafikkarte dauert ein Bild leicht eine Sekunde.
await page.waitForSelector('#beobachtung table', { timeout: 20000 });
await page.mouse.up();
await bild('beobachtung');
await page.locator('#beobachtung input').first().fill('Mia');
await page.click('#beobachtung button');
pruefe((await page.locator('.fuchs .name').innerText()) === 'Mia', 'Der Name steht nicht unter dem Fuchs');
console.log('ok Speichern und Beobachtung');

await ende();

async function ende() {
  await browser.close();
  console.log(`${alle.length} Fähigkeiten gespielt in ${Math.round((Date.now() - start) / 1000)} s`);
  if (fehler.length) console.log(`Fehler im Browser:\n${fehler.join('\n')}`);
  process.exit(kaputt.length || fehler.length ? 1 : 0);
}
