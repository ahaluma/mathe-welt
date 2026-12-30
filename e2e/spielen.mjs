/**
 * Spielt die gebaute Mini-Fassung im Browser: jede Aufgabe auf jeder Stufe, erst mit einem Fehler, dann
 * richtig, mit Tippen und mit Ziehen. Vorher `npm run build`.
 *   node e2e/spielen.mjs [Ordner für Bilder] [--hoch] [--teil=1/4] [--nur=sort,count] [--welt]   (--hoch: Handy hochkant)
 */
/* global fuchs */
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
// --welt: keine einzelnen Aufgaben, nur Brücken, Tiere, Speichern und Elternbereich.
const nurWelt = args.includes('--welt');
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
await page.waitForFunction(() => globalThis.fuchs);

const pruefe = (ok, was) => {
  if (!ok) throw new Error(`${was}\n${fehler.join('\n')}`);
};
const bild = (name) => bilder && page.screenshot({ path: `${bilder}/${hoch ? 'hoch-' : ''}${name}.png` });
// Das Spiel rechnet hier in großen Schritten weiter, damit der Test nicht auf jede Bewegung warten muss.
const vor = (sek) =>
  page.evaluate(async (s) => {
    for (let t = 0; t < s; t += 0.05) {
      globalThis.fuchs.step(0.04, 0.05, false);
      await new Promise((r) => setTimeout(r, 0));
    }
    globalThis.fuchs.step(0.001, 0.002, true);
  }, sek);
/** Rechnet weiter, bis die Bedingung im Spiel gilt. */
const bis = async (was, frage, arg, max = 40) => {
  for (let t = 0; t < max; t += 0.5) {
    if (await page.evaluate(frage, arg)) return;
    await vor(0.5);
  }
  await bild('FEHLER');
  throw new Error(`${was} kam nicht\n${fehler.join('\n')}`);
};
const inWelt = () => bis('Die Inselwelt', () => Boolean(fuchs.G.scene.spots && fuchs.G.scene.f && !fuchs.G.wipe));
const inAufgabe = () => bis('Die Aufgabe', () => fuchs.G.scene.zustand === 'aufgabe' && !fuchs.G.wipe);
const P = (k) => page.evaluate((k) => fuchs.G.P[k], k);

/** Vom Startbild mit einem Fuchs in die Welt. */
async function insSpiel(fuchs = 0) {
  await vor(0.1);
  const p = await page.evaluate((i) => {
    const s = globalThis.fuchs.G.scene.seats()[i];
    return { x: s.x, y: s.y - 50 * s.s };
  }, fuchs);
  await page.mouse.click(p.x, p.y);
  await inWelt();
}
async function neuLaden() {
  await page.reload();
  await page.waitForFunction(() => globalThis.fuchs);
}

/** Wo ein Teil, ein Ziel oder die Glocke auf dem Bildschirm liegt. */
const wo = (was, id) =>
  page.evaluate(
    ([was, id]) => {
      const s = fuchs.G.scene;
      const obj = was === 'teil' ? s.buehne.teile.get(id) : s.buehne.glocke;
      const p = was === 'ziel' ? s.buehne.ziel(id).clone() : obj.position.clone();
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

const zug = () =>
  page.evaluate(() => {
    const { zug } = fuchs.G.scene;
    const a = zug.aufgabe;
    const wrong =
      a.check === 'stueck' &&
      a.pieces.flatMap((p) => a.targets.filter((t) => !a.fits(p, t)).map((t) => [p.id, t.id]))[0];
    return { next: zug.next(), wrong, mistakes: zug.mistakes, level: a.level, ziele: a.targets.length };
  });
async function lege(teil, ziel, ziele, mitZiehen) {
  if (mitZiehen) await ziehe(await wo('teil', teil), await wo('ziel', ziel));
  else {
    await tipp(await wo('teil', teil));
    await vor(0.1);
    if (ziele > 1) await tipp(await wo('ziel', ziel));
  }
  await vor(0.6);
}
/** Löst die offene Aufgabe Schritt für Schritt. */
async function loese(mitZiehen = false) {
  for (let i = 0; i < 40; i++) {
    if ((await page.evaluate(() => fuchs.G.scene.zustand)) !== 'aufgabe') return;
    const z = await zug();
    if (z.next.ring) await tipp(await wo('glocke'));
    else await lege(z.next.piece, z.next.target, z.ziele, mitZiehen);
  }
}

const start = Date.now();
await bild('startbild');
await insSpiel();
await vor(1);
await bild('welt');
const stufen = await page.evaluate(() => fuchs.stufen);
const ORTE = ['wood', 'snow', 'desert', 'jungle', 'play', 'garden', 'space', 'sea', 'dino', 'aussie', 'savanna', 'nepal', 'mars', 'castle']; // prettier-ignore
let nummer = 0;

async function spiele(skill, level, mitZiehen) {
  // Jede Aufgabe an einem anderen Ort, jede zweite mit einem Tier, das zuschaut.
  const [ort, pal] = [ORTE[nummer % ORTE.length], nummer % 2 ? 'bear' : null];
  nummer++;
  await page.evaluate(
    ([skill, level, ort, pal]) => {
      const alt = fuchs.G.scene;
      globalThis.ergebnis = undefined;
      fuchs.G.scene = fuchs.aufgabe(
        skill,
        ort,
        (r) => {
          globalThis.ergebnis = r;
          fuchs.G.scene = alt;
        },
        null,
        { pal, wahl: { skill, level, eased: false } },
      );
    },
    [skill, level, ort, pal],
  );
  await vor(0.5);
  await bild(`${skill}-${level}`);
  let z = await zug();
  pruefe(z.level === level, `${skill}: Stufe ${z.level} statt ${level}`);
  if (z.wrong) await lege(...z.wrong, z.ziele, mitZiehen);
  else await tipp(await wo('glocke'));
  await inAufgabe();
  z = await zug();
  pruefe(z.mistakes === 1, `${skill} ${level}: Der Fehler wurde nicht bemerkt (${z.mistakes})`);
  await vor(0.8); // die Hand zeigt den Weg
  if (level === 1) await bild(`${skill}-hand`);
  await vor(3);
  await loese(mitZiehen);
  if (level === 1) {
    await vor(1);
    await bild(`${skill}-fertig`);
  }
  await bis('Das Ende der Aufgabe', () => globalThis.ergebnis !== undefined);
  const r = await page.evaluate(() => fuchs.G.P.log.at(-1));
  pruefe(r.skill === skill && r.solved && r.mistakes === 1, `${skill} ${level}: ${JSON.stringify(r)}`);
  console.log(`ok ${skill} Stufe ${level} ${mitZiehen ? 'gezogen' : 'getippt'}`);
}

const alle = Object.entries(stufen).filter(
  ([skill], i) => !nurWelt && (nur ? nur.includes(skill) : i % teile === teil - 1),
);
const kaputt = [];
for (const [skill, max] of alle)
  for (let l = 1; l <= max; l++)
    await spiele(skill, l, l % 2 === 0).catch(async (e) => {
      // Weiterspielen, damit ein Lauf alles zeigt, was nicht geht.
      kaputt.push(`${skill} ${l}: ${e.message}`);
      console.log(`FEHLER ${kaputt.at(-1)}`);
      await bild(`FEHLER-${skill}-${l}`);
      await neuLaden();
      await insSpiel();
    });
if (teil > 1 || nur) await ende();

// ---- In der Inselwelt, mit dem zweiten Fuchs ganz von vorn ----
await neuLaden();
await insSpiel(1);
/** Stellt den Fuchs vor die erste offene Brücke einer Insel und lässt ihn hineingehen. */
const zurBruecke = async (insel) => {
  const id = await page.evaluate((insel) => {
    const w = fuchs.G.scene;
    const s = w.spots().find((s) => s.kind === 'bridge' && s.b.place === insel);
    Object.assign(w.f, { x: s.x, y: s.y });
    w.goSpot(s);
    return s.b.id;
  }, insel);
  await inAufgabe();
  return id;
};

// Hilfe: Wer nichts tut, bekommt am Ende alles bis auf den letzten Schritt gezeigt. Weggehen zählt nicht als gelöst.
await zurBruecke('wood');
await vor(45);
await inAufgabe();
const hilfe = await page.evaluate(() => {
  const { zug } = fuchs.G.scene;
  return [zug.maxHelp, zug.needed - zug.placed.size];
});
pruefe(hilfe[0] === 3 && hilfe[1] <= 1, `Hilfe: ${hilfe}`);
const ecke = await page.evaluate(() => fuchs.G.scene.buttons()[0]);
await page.mouse.click(ecke.x, ecke.y);
await inWelt();
pruefe(Object.keys(await P('bridges')).length === 0 && (await P('log')).length === 1, 'Weggehen geht nicht');
console.log('ok Hilfe und Weggehen');

// Eine Brücke: Danach ist sie bunt, und der Fuchs läuft hinüber.
const bruecke = await zurBruecke('wood');
await bild('bruecke-aufgabe');
await loese();
await inWelt();
pruefe((await P('bridges'))[bruecke], 'Die Brücke steht nicht');
const drueben = await page.evaluate(() => ({ ...fuchs.G.scene.f }));
await vor(4);
const jetzt = await page.evaluate(() => ({ ...fuchs.G.scene.f }));
pruefe(Math.hypot(jetzt.x - drueben.x, jetzt.y - drueben.y) > 40, 'Der Fuchs läuft nicht über die Brücke');
await bild('bruecke');
console.log('ok Brücke');

/** Geht zu einem Ziel der Welt, das wie eine Aufgabe funktioniert, und löst sie. */
const loeseBei = async (kind, name) => {
  const hin = (rein) =>
    page.evaluate(
      ([kind, name, rein]) => {
        const w = fuchs.G.scene;
        const s = w.spots().find((s) => s.kind === kind && (!name || s.b.k === name));
        if (rein) w.enter(s);
        else Object.assign(w.f, { x: s.x, y: s.y });
      },
      [kind, name, rein],
    );
  await hin(false);
  await vor(0.3);
  await hin(true);
  await inAufgabe();
  await loese();
};
await loeseBei('friend', 'bear');
await inWelt();
pruefe((await P('friends')).includes('bear') && Object.keys(await P('bag')).length > 1, 'Der Bär ist kein Freund');
await bild('freund');
await loeseBei('bed');
await inWelt();
pruefe(Object.keys(await P('beds')).length === 1, 'Das Beet blüht nicht');
await bild('beet');
await loeseBei('play', 'saw');
await inWelt();
await bild('spielplatz');
console.log('ok Tierfreund, Beet und Wippe');
await loeseBei('play', 'coaster');
await bis('Die Achterbahn', () => fuchs.G.P.coaster !== null && !fuchs.G.scene.zustand && !fuchs.G.wipe);
await vor(3);
await bild('achterbahn');
pruefe((await page.evaluate(() => Object.values(fuchs.G.P.skills).reduce((a, s) => a + s.solved, 0))) === 5, 'Sterne');
console.log('ok Achterbahn');

// Die Stationen: hinfahren, ein Teil reparieren, wieder nach Hause.
await neuLaden();
await insSpiel(1);
const reparieren = { space: 'panel', mars: 'rover', sea: 'door', castle: 'lamp' };
for (const [ort, teil] of Object.entries(reparieren)) {
  await page.evaluate((ort) => {
    const w = fuchs.G.scene;
    if (ort === 'space' || ort === 'mars') fuchs.G.scene = w.trip(ort);
    else w.enter(w.spots().find((s) => s.kind === (ort === 'sea' ? 'sub' : 'castle')));
  }, ort);
  await bis(`Ankunft: ${ort}`, () => fuchs.G.scene.use && !fuchs.G.wipe);
  await vor(1);
  await bild(`station-${ort}`);
  await page.evaluate((teil) => fuchs.G.scene.use(teil), teil);
  await inAufgabe();
  await loese();
  await bis(`Rückkehr: ${ort}`, () => fuchs.G.scene.use && !fuchs.G.wipe);
  pruefe(Number.isInteger((await P(ort))[teil]), `${ort}: ${teil} läuft nicht`);
  await page.evaluate(() => fuchs.G.scene.leave());
  await inWelt();
}
console.log('ok Raumstation, Mars, Unterwasserstation und Schloss');

// Neu laden: Alles bleibt, und der dritte Fuchs hat damit nichts zu tun.
const merke = () => page.evaluate(() => JSON.stringify([1, 2].map((i) => fuchs.store.slots[i])));
await page.evaluate(() => globalThis.dispatchEvent(new Event('pagehide')));
const vorher = JSON.parse(await merke());
await neuLaden();
const nachher = JSON.parse(await merke());
for (const k of ['skills', 'bridges', 'friends', 'beds', 'bag', 'kind', 'log'])
  pruefe(JSON.stringify(vorher[0][k]) === JSON.stringify(nachher[0][k]), `Nicht gespeichert: ${k}`);
pruefe(!nachher[1].played, 'Der dritte Fuchs hat einen fremden Spielstand');
console.log('ok Speichern');

// Ein Spielstand aus der früheren Welt: Sterne, Boot und Name kommen mit, der alte bleibt liegen.
await page.evaluate(() => {
  const r = { skill: 'sort', difficulty: 1, solved: true, mistakes: 0, maxHelp: 0, seconds: 9, at: Date.now() };
  localStorage.removeItem('mathe-welt.v2');
  localStorage.setItem(
    'mathe-welt.v1',
    JSON.stringify({ plaetze: [{ nummer: 1, name: 'Mia', seed: 3, gewachsen: { sort: 104 }, gespielt: [r], bag: { slide: 1 }, boats: 2, boat: 1 }] }),
  ); // prettier-ignore
  Storage.prototype.setItem = () => {}; // beim Verlassen sichert die Seite sonst noch einmal den neuen
});
await neuLaden();
await insSpiel();
pruefe((await P('name')) === 'Mia' && (await P('skills')).sort.solved === 104 && (await P('boat')) === 1, 'Übernahme');
await bis('Das größere Haus', () => fuchs.G.P.house === 1);
await vor(2);
await bild('haus');
pruefe(await page.evaluate(() => Boolean(localStorage.getItem('mathe-welt.v1'))), 'Der alte Spielstand ist weg');
console.log('ok Früherer Spielstand');

// Elternbereich: Knopf und Rechenfrage, dann Name und Lernstand.
await neuLaden();
await vor(0.1);
const eltern = await page.evaluate(() => fuchs.G.scene.parents());
await page.mouse.click(eltern.x, eltern.y);
await page.waitForSelector('#parents:not([hidden]) button');
await bild('elternfrage');
const [a, b] = (await page.innerText('#ask')).match(/\d+/g).map(Number);
await page.keyboard.type(String(a * b));
await page.keyboard.press('Enter');
await page.waitForSelector('#name');
await page.fill('#name', 'Ben');
await page.click('details:has(table) summary');
pruefe((await page.locator('#parents table tr').count()) === 2, 'Das Protokoll fehlt');
await bild('eltern');
await page.click('#parents header button');
pruefe((await page.evaluate(() => fuchs.store.slots[0].name)) === 'Ben', 'Der Name ist nicht gespeichert');
console.log('ok Elternbereich');

await ende();

async function ende() {
  await browser.close();
  console.log(`${alle.length} Fähigkeiten gespielt in ${Math.round((Date.now() - start) / 1000)} s`);
  if (fehler.length) console.log(`Fehler im Browser:\n${fehler.join('\n')}`);
  process.exit(kaputt.length || fehler.length ? 1 : 0);
}
