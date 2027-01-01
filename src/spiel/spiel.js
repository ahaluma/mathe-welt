import * as THREE from 'three';
import skills from '../data/skills.json';
import { Kind } from '../core/kind.js';
import { createRng } from '../core/uebernommen/random.js';
import { HELP } from '../core/uebernommen/help.js';
import { neueAufgabe, spielbar } from '../aufgaben/aufgaben.js';
import { Spielzug } from '../aufgaben/zug.js';
import { ablauf, gleite, hops, wackel, wachse } from './ablauf.js';
import { ton, tonAn } from './ton.js';
import * as F from './formen.js';
import { Tal } from './tal.js';
import { DINGE, ECKE, INSEL, Insel, baue } from './insel.js';
import { belohne, heimStufe, inDerKiste } from './kiste.js';
import { inselVon, wegNach } from './inseln.js';
import { STATIONEN, gruppeVon, platzVon } from './stationen.js';
import * as speicher from './speicher.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const TEMPO = 5.2; // Einheiten je Sekunde
const TIPP = 12; // Pixel: weniger Bewegung ist ein Tipp, kein Ziehen
const FAHRT = 36; // Sekunden für eine Runde mit dem Zug
const SCHAUEN = 6; // Sekunden, bis an einem gerade gelösten Platz die nächste Aufgabe wartet
const KAMERA = 14.7 * F.ANSICHT.nah; // Abstand zum Kind; der Blick geht immer von vorn oben nach Norden

/** Ein dunkler Ring unter dem hellen: So hebt er sich von Wiese und Sand gleichermaßen ab. */
function dunklerRing(innen, aussen) {
  const m = new THREE.Mesh(
    new THREE.RingGeometry(innen, aussen, 48),
    new THREE.MeshBasicMaterial({ color: F.FARBE.tinte, transparent: true, opacity: 0.6, depthWrite: false }),
  );
  m.renderOrder = -2;
  return m;
}

/**
 * Das Spiel: Laufen, Aufgaben, Hilfe, Kamera, Sterne, Heimatinsel. Zustände: 'welt', 'aufgabe', 'szene' (etwas läuft
 * ab, Tippen wirkt nicht), 'fahrt' (im Zug) und 'schmuecken' (Dinge auf der Insel aufstellen).
 */
export class Spiel {
  constructor(canvas, ui) {
    this.ui = ui;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.scene = new THREE.Scene();
    this.kamera = new THREE.PerspectiveCamera(F.ANSICHT.fov, 1, 0.1, 240);
    this.blick = V(0, 1, 4);

    this.tal = new Tal(this.scene);
    this.insel = new Insel(this.scene);
    this.bilder = new Map(); // kleine Bilder der Dinge für die Kiste
    this.kind3d = F.figur({ fell: 0xf08a3c, bauch: 0xfff1e0, kleid: 0x3b7dd8, ohren: 'spitz' });
    this.freund3d = F.figur({ fell: 0x6b5a55, bauch: 0x8a7670, kleid: 0xe46a8a, ohren: 'schaf' });
    this.kind3d.position.set(0, 0, 2.2);
    this.freund3d.position.set(-1.3, 0, 1.9);
    this.scene.add(this.kind3d, this.freund3d);

    this.zeiger = new THREE.Mesh(new THREE.RingGeometry(0.3, 0.42, 28), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true })); // prettier-ignore
    this.zeiger.add(dunklerRing(0.25, 0.47));
    this.zeiger.rotation.x = -Math.PI / 2;
    this.zeiger.renderOrder = -1;
    this.zeiger.visible = false;
    this.scene.add(this.zeiger);
    // Ein Lichtkreis unter jedem Ort, an dem sich etwas regt.
    this.kreise = new Map(
      this.tal.stationen.map((s) => {
        const m = new THREE.Mesh(
          new THREE.RingGeometry(3.1, 3.45, 48),
          new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false }),
        );
        m.add(dunklerRing(3, 3.55));
        m.rotation.x = -Math.PI / 2;
        m.position.copy(s.platz).add(V(0, 0.035, 0.4));
        m.renderOrder = -1;
        this.scene.add(m);
        return [s.id, m];
      }),
    );

    this.rng = createRng(Math.floor(Math.random() * 2 ** 31));
    this.zustand = 'welt';
    this.ziel = null;
    this.zeit = 0;
    this.strahl = new THREE.Raycaster();
    this.#lade();
    this.#eingabe(canvas);
    this.groesse();
    this.#kameraZiel(1);
    window.addEventListener('resize', () => this.groesse());
  }

  // ---- Laden und Speichern ----

  #lade() {
    this.stand = speicher.lade();
    this.kind = new Kind(skills, {
      seed: this.stand.seed,
      saved: this.stand.kind,
      playable: spielbar,
      station: (id) => gruppeVon[id],
    });
    // Die Landschaften beginnen immer frisch. Nur die Heimatinsel ist so, wie das Kind sie gemacht hat.
    this.insel.wird(this.stand.heim);
    this.tal.kulisse.heim();
    this.insel.lade(this.stand.insel, this.stand.kiste);
    this.#angebote();
    for (const s of this.tal.stationen) if (this.offers.has(s.id)) this.tal.zeige(s, 'offen', this.offers.get(s.id));
  }

  #sichere() {
    this.stand.kind = JSON.parse(JSON.stringify(this.kind));
    this.stand.insel = this.insel.toJSON();
    speicher.sichere(this.stand);
  }

  #angebote() {
    const behalte = this.tal.stationen.filter((s) => s.zustand === 'offen').map((s) => s.skill);
    const ort = (skill) => platzVon(skill).id;
    this.offers = new Map(this.kind.plaetze({ behalte, ort }).map((o) => [ort(o.skill), o]));
  }

  /**
   * Passt eine Aufgabe, gibt es an ihrem Platz etwas zu tun: Die Brücke ist kaputt. Passt sie nicht, ist die
   * Brücke heil. Kaputt darf etwas vor den Augen des Kindes gehen, heil wird es nur, wenn es nicht hinsieht.
   */
  #plaetze(dt) {
    for (const s of this.tal.stationen) {
      if (s === this.station) continue;
      const dran = this.offers.get(s.id)?.skill;
      if (s.zustand === 'fertig') {
        // Was das Kind gerade geschafft hat, darf es erst einmal anschauen.
        s.seit = (s.seit ?? 0) + dt;
        if (dran && s.seit > SCHAUEN) this.tal.oeffne(s, dran);
      } else if (s.zustand === 'heil' && dran) this.tal.oeffne(s, dran);
      else if (s.zustand === 'offen' && dran !== s.skill && s.platz.distanceTo(this.kind3d.position) > 16)
        this.tal.zeige(s, 'heil');
      if (s.zustand !== 'fertig') s.seit = 0;
    }
  }

  // ---- Größe und Kamera ----

  groesse() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    this.renderer.setSize(w, h);
    this.kamera.aspect = w / h;
    this.kamera.updateProjectionMatrix();
  }

  /** Wie weit weg die Kamera sein muss, damit links und rechts `breite` Einheiten zu sehen sind. */
  #abstand(breite, mindestens) {
    const halb = Math.tan(THREE.MathUtils.degToRad(this.kamera.fov / 2)) * this.kamera.aspect;
    return Math.max(mindestens, breite / halb);
  }

  #kameraZiel(k) {
    let blick;
    let ort;
    if (this.zustand === 'schmuecken' || this.weit) {
      // Die ganze Insel auf einmal, auch wenn sie gewachsen ist; beim Aufstellen bleibt unten Platz für die Kiste.
      const hoch = window.innerHeight > window.innerWidth;
      const gross = INSEL.rz / 6.6;
      const d = this.#abstand(INSEL.rx + 0.9, hoch ? 0 : 30 * gross);
      const unten = this.zustand === 'schmuecken' ? (hoch ? 1.5 : 2.1) : 0;
      blick = INSEL.mitte.clone().add(V(0, 0, unten * gross - (this.weit ? 0.9 : 0)));
      ort = blick.clone().add(V(...F.ANSICHT.buehne).setLength(d));
    } else if (this.buehne) {
      const s = this.station;
      const d = this.#abstand(this.buehne.breite + 0.4, 10.5 * F.ANSICHT.nah);
      blick = s.platz.clone().add(V(0, 0.5, -0.4));
      ort = blick.clone().add(V(...F.ANSICHT.buehne).multiplyScalar(d));
    } else {
      blick = this.kind3d.position.clone().add(V(0, 0.9, -1.2));
      const d = this.#abstand(5.2, KAMERA);
      ort = blick.clone().add(V(...F.ANSICHT.welt(blick.z)).setLength(d));
    }
    this.blick.lerp(blick, k);
    this.kamera.position.lerp(ort, k);
    this.kamera.lookAt(this.blick);
    F.ANSICHT.richte(this.kamera, this.kind3d.position, this.freund3d.position);
  }

  /** Wo ein Punkt der Welt auf dem Bildschirm liegt, in Pixeln. */
  aufSchirm(p) {
    const v = p.clone().project(this.kamera);
    return { x: ((v.x + 1) / 2) * window.innerWidth, y: ((1 - v.y) / 2) * window.innerHeight, vorn: v.z < 1 };
  }

  /** Wie viele Pixel eine Einheit an diesem Ort groß ist. */
  #pixel(p) {
    const d = this.kamera.position.distanceTo(p);
    return window.innerHeight / (2 * d * Math.tan(THREE.MathUtils.degToRad(this.kamera.fov / 2)));
  }

  #aufEbene(x, y, hoehe = 0) {
    this.strahl.setFromCamera(
      new THREE.Vector2((x / window.innerWidth) * 2 - 1, 1 - (y / window.innerHeight) * 2),
      this.kamera,
    );
    return this.strahl.ray.intersectPlane(new THREE.Plane(V(0, 1, 0), -hoehe), V(0, 0, 0));
  }

  /** Das nächste Ding am Finger: liste von { p: Weltpunkt, r: Radius in Einheiten, ... }. */
  #getroffen(x, y, liste, mindestens = 34) {
    let best = null;
    for (const e of liste) {
      const s = this.aufSchirm(e.p);
      if (!s.vorn) continue;
      const d = Math.hypot(s.x - x, s.y - y);
      if (d <= Math.max(mindestens, e.r * this.#pixel(e.p)) && (!best || d < best.d)) best = { ...e, d };
    }
    return best;
  }

  // ---- Eingabe ----

  #eingabe(canvas) {
    let finger = null;
    canvas.addEventListener('pointerdown', (e) => {
      if (finger) return;
      tonAn();
      finger = { id: e.pointerId, x0: e.clientX, y0: e.clientY, weit: false };
      canvas.setPointerCapture?.(e.pointerId);
      if (this.zustand === 'aufgabe') this.#fass(e.clientX, e.clientY);
      else if (this.zustand === 'welt') this.#tippWelt(e.clientX, e.clientY);
      else if (this.zustand === 'schmuecken') this.#fassDing(e.clientX, e.clientY);
      else if (this.zustand === 'fahrt') this.fahrtEnde = true;
    });
    canvas.addEventListener('pointermove', (e) => {
      if (e.pointerId !== finger?.id) return;
      if (Math.hypot(e.clientX - finger.x0, e.clientY - finger.y0) > TIPP) finger.weit = true;
      if (!finger.weit) return;
      if (this.zustand === 'aufgabe') this.#ziehe(e.clientX, e.clientY);
      else if (this.zustand === 'schmuecken') this.zieheDing(e.clientX, e.clientY);
      else if (this.zustand === 'welt' && this.folgt) this.#geheZu(this.#aufEbene(e.clientX, e.clientY));
    });
    const los = (e) => {
      if (e.pointerId !== finger?.id) return;
      if (this.zustand === 'aufgabe') this.#lassLos(e.clientX, e.clientY, finger.weit, e.type === 'pointercancel');
      else if (this.zustand === 'schmuecken') this.lassDing(e.clientY);
      finger = null;
    };
    canvas.addEventListener('pointerup', los);
    canvas.addEventListener('pointercancel', los);
  }

  #tippWelt(x, y) {
    this.folgt = false;
    const dinge = this.tal.spielzeuge.map((s) => ({ ...s, p: s.obj.position.clone().add(V(0, s.hoehe, 0)), r: 0.75 }));
    dinge.push(...this.#aufInsel().map(({ e, ...wo }) => ({ insel: e, ...wo })));
    const freund = { p: this.freund3d.position.clone().add(V(0, 0.8, 0)), r: 0.7, freund: true };
    const nah = this.#getroffen(x, y, [...dinge, freund], 26);
    const boden = this.#aufEbene(x, y);
    const s = boden && this.tal.stationen.find((o) => boden.distanceTo(o.platz.clone().add(V(0, 0, 0.3))) < 3.5);
    if (nah?.freund) {
      ton.hops();
      hops(this.freund3d, { mal: 2 });
    } else if (nah?.insel) this.insel.tippe(nah.insel);
    else if (nah?.zug) {
      nah.tipp();
      this.#geheZu(V(RANDOST, 0, 0), () => this.#fahrt());
    } else if (nah?.pilz) this.#geheZu(nah.obj.position.clone(), () => this.#huepfe(nah.obj));
    else if (s) this.#geheZurStation(s);
    else if (nah) nah.tipp();
    else if (boden) {
      this.folgt = true;
      this.#geheZu(boden);
    }
  }

  #geheZu(p, dann = null) {
    if (!p) return;
    this.ziel = this.tal.begehbar(p.clone());
    this.pfad = wegNach(this.kind3d.position, this.ziel);
    this.dann = dann;
    this.zeiger.position.copy(this.ziel).setY(0.05);
    this.zeiger.visible = true;
  }

  geheZu(ort) {
    if (this.zustand !== 'welt') return;
    tonAn();
    this.#geheZurStation(this.tal.stationen.find((s) => s.id === platzVon(ort).id));
  }

  #geheZurStation(s) {
    this.#geheZu(s.platz.clone().add(V(0, 0, 3.4)), () => this.#beginne(s));
  }

  // ---- Aufgabe ----

  #beginne(station) {
    // Ist hier gerade nichts zu tun, bleibt das Kind einfach stehen.
    if (station.zustand !== 'offen' && !this.offers.has(station.id)) return;
    this.weit = false;
    // Gespielt wird, was zu sehen ist; nur ein gerade gelöster Platz zeigt erst jetzt seine nächste Aufgabe.
    const angebot = this.offers.get(station.id);
    const wahl =
      station.zustand !== 'offen' || angebot?.skill === station.skill ? angebot : this.kind.taskFor(station.skill);
    const aufgabe = neueAufgabe({ ...wahl, eased: wahl.eased ?? false }, this.rng);
    this.station = station;
    this.zug = new Spielzug(aufgabe, { onHelp: (stufe) => (this.hilfeWartet = stufe) });
    const { skill } = aufgabe;
    const { spiel, breite } = station.aufgaben[skill];
    this.tal.zeige(station, 'spiel', { skill, mit: spiel.mit?.(station.bauten[skill]) ?? [] });
    // Die Nachbarplätze machen Platz: Nichts verdeckt die Bühne, und niemand zählt fremde Kekse mit.
    for (const s of this.tal.stationen) {
      const d = s.platz.clone().sub(station.platz);
      s.g.visible = s === station || Math.abs(d.x) > 12 || Math.abs(d.z) > 12;
    }
    this.buehne = spiel.buehne(station.da.g, aufgabe, station.da);
    this.buehne.breite ??= breite;
    this.zustand = 'aufgabe';
    this.halt = null;
    this.gewaehlt = null;
    this.hilfeWartet = null;
    this.zeiger.visible = false;
    ton.hops();
    // Kind und Freund stellen sich an den Rand und schauen zu.
    const an = (fig, x) => {
      const nach = station.platz.clone().add(V(x, 0, 1.1));
      fig.rotation.y = x > 0 ? -0.9 : 0.9;
      return gleite(fig, nach, { dur: 0.6, hoch: 0.6 });
    };
    an(this.kind3d, -this.buehne.breite - 0.1);
    an(this.freund3d, this.buehne.breite + 0.1);
    this.ui.aufgabe(true);
  }

  #welt(p) {
    return p.clone().add(this.station.platz);
  }

  #teile() {
    return this.zug.aufgabe.pieces.map(({ id }) => ({ id, obj: this.buehne.teile.get(id) }));
  }

  #ziele() {
    return this.zug.aufgabe.targets.map(({ id }) => ({
      id,
      p: this.#welt(this.buehne.ziel(id)).add(V(0, 0.35, 0)),
      r: 1.15,
    }));
  }

  #fass(x, y) {
    const frei = this.zug.aufgabe.check === 'glocke';
    const dinge = this.#teile()
      .filter(({ id }) => frei || !this.zug.placed.has(id))
      .map(({ id, obj }) => ({
        id,
        obj,
        p: this.#welt(obj.position).add(V(0, obj.userData.mitte ?? 0.35, 0)),
        r: obj.userData.r ?? 0.65,
      }));
    if (this.buehne.glocke)
      dinge.push({ glocke: true, p: this.#welt(this.buehne.glocke.position).add(V(0, 1.35, 0.2)), r: 0.9 });
    // Erst ein Teil antippen, dann das Ziel: So geht es auch ohne Ziehen. Ist eins gewählt, zählt das Ziel mit, und was dort liegt, ist nicht im Weg.
    const wahl = this.gewaehlt;
    const nah = this.#getroffen(
      x,
      y,
      wahl == null
        ? dinge
        : [...dinge.filter((d) => !this.zug.placed.has(d.id)), ...this.#ziele().map((z) => ({ ...z, ziel: true }))],
    );
    if (nah?.ziel) return this.#lege(wahl, nah.id);
    if (nah?.glocke) return this.#laeute();
    if (nah) {
      this.zug.help.activity();
      this.halt = { id: nah.id, obj: nah.obj, lagSchon: this.zug.placed.has(nah.id) };
      ton.nimm();
      return;
    }
    // Manches zeigt beim Antippen noch einmal, was darunter ist oder wie es klingt.
    const tipps = (this.buehne.tipps ?? []).map((t) => ({ ...t, p: this.#welt(t.p) }));
    const tipp = this.#getroffen(x, y, tipps);
    if (!tipp) return;
    this.zug.help.activity();
    tipp.tipp();
  }

  #ziehe(x, y) {
    if (!this.halt) return;
    this.#waehle(null);
    const p = this.#aufEbene(x, y, 0.7);
    if (!p) return;
    this.halt.zieht = true;
    this.halt.obj.position.copy(p.sub(this.station.platz));
    this.zug.help.activity();
  }

  #lassLos(x, y, weit, abgebrochen) {
    const h = this.halt;
    this.halt = null;
    if (!h) return;
    const ziele = this.#ziele();
    if (h.zieht) {
      const auf = abgebrochen ? null : this.#getroffen(x, y, ziele.map((z) => ({ ...z, r: 1.7 })), 44); // prettier-ignore
      if (auf) this.#lege(h.id, auf.id);
      else this.#zurueck(h.id);
      return;
    }
    if (weit) return;
    if (h.lagSchon) this.#zurueck(h.id);
    else if (ziele.length === 1) this.#lege(h.id, ziele[0].id);
    else this.#waehle(this.gewaehlt === h.id ? null : h.id);
  }

  #waehle(id) {
    if (this.gewaehlt != null && this.gewaehlt !== id)
      this.buehne.teile.get(this.gewaehlt).position.y = this.#heimhoehe(this.gewaehlt);
    this.gewaehlt = id;
  }

  #heimhoehe(id) {
    return this.buehne.teile.get(id).userData.heim.y;
  }

  #zurueck(id) {
    this.zug.takeBack(id);
    const obj = this.buehne.teile.get(id);
    ton.leg();
    this.#ordne();
    return gleite(obj, obj.userData.heim, { hoch: 0.5, dur: 0.3 });
  }

  /** Rückt zusammen, was schon liegt, wenn dazwischen etwas weggenommen wurde. */
  #ordne() {
    for (const { id } of this.zug.aufgabe.targets)
      this.zug.lying(id).forEach((teil, k) => {
        const obj = this.buehne.teile.get(teil);
        const platz = this.buehne.liegt(id, k, teil);
        if (obj.position.distanceTo(platz) > 0.05) gleite(obj, platz, { dur: 0.25, hoch: 0.2 });
      });
  }

  async #lege(id, ziel) {
    this.#waehle(null);
    const obj = this.buehne.teile.get(id);
    this.zug.placed.delete(id);
    const k = this.zug.lying(ziel).length;
    const wie = this.zug.put(id, ziel);
    if (wie === 'voll') return this.#zurueck(id);
    if (wie === 'liegt') {
      ton.leg();
      this.#ordne();
      return gleite(obj, this.buehne.liegt(ziel, k, id), { hoch: 0.5, dur: 0.3 });
    }
    if (wie === 'falsch') {
      this.zustand = 'szene';
      await gleite(obj, this.buehne.ziel(ziel).setY(0.9), { dur: 0.2 });
      ton.boing();
      await gleite(obj, obj.userData.heim, { hoch: 1.4, dur: 0.55 });
      await wackel(obj);
      this.zustand = 'aufgabe';
      return;
    }
    if (wie === 'fertig') this.zustand = 'szene';
    ton.passt();
    await gleite(obj, this.buehne.liegt(ziel, k, id), { hoch: 0.4, dur: 0.3 });
    if (wie === 'fertig') await this.#geschafft();
  }

  async #laeute() {
    this.zustand = 'szene';
    this.halt = null;
    ton.glocke();
    wackel(this.buehne.glocke.userData.schelle, { stark: 0.5 });
    await ablauf.warte(0.45);
    if (this.zug.ring() === 'fertig') return this.#geschafft();
    await this.buehne.falsch(this.zug);
    this.zustand = 'aufgabe';
  }

  async #geschafft() {
    const { station, zug } = this;
    this.ui.aufgabe(false);
    this.ui.hand(null);
    this.#melde(zug.result());
    // Stern und Geschenk zählen sofort, auch wenn die Seite mitten im Jubel geschlossen wird.
    const geschenk = belohne(this.stand, gruppeVon[station.skill], this.rng);
    if (geschenk?.vorher) this.insel.verschoenere(geschenk.k, geschenk.q);
    this.#sichere();
    hops(this.kind3d, { mal: 3 });
    hops(this.freund3d, { mal: 3, delay: 0.1 });
    await this.buehne.fertig(zug);
    // Was das Kind bewirkt hat, bleibt stehen, bis es auf eine andere Insel geht: aus 3 Eiern 3 Küken, nichts sonst.
    this.#raeumeAuf({ rest: this.buehne.bleibt?.(zug) ?? null });
    await this.#zeigeStern(geschenk);
  }

  /** Der neue Stern kommt in die Zehnertafel. Beim fünften und zehnten Platz wartet ein Paket zum Auspacken. */
  async #zeigeStern(geschenk) {
    this.zustand = 'szene';
    this.ui.stern(this.stand.sterne);
    await ablauf.warte(0.5);
    ton.passt();
    await ablauf.warte(this.stand.sterne % 10 ? 1.3 : 2.4);
    if (geschenk) {
      const { k, q, vorher } = geschenk;
      const auf = new Promise((los) => (this.packeAus = los));
      this.ui.paket(true);
      ton.nimm();
      // Es geht auch von allein auf, damit nichts stehen bleibt.
      await Promise.race([auf, ablauf.warte(8)]);
      this.ui.paket(false);
      ton.fertig();
      // Wird ein Ding schöner, ist daneben zu sehen, wie es vorher war.
      this.ui.geschenk(this.dingbild(k, q), vorher ? this.dingbild(k, vorher) : null);
    }
    this.ui.stern(null);
    this.zustand = 'welt';
  }

  /** Wieder zu Hause: Für die neuen Sterne wird die Insel größer und das Haus schöner. */
  async #heimWaechst() {
    const stufe = heimStufe(this.stand.sterne);
    const { rx, rz } = INSEL;
    this.zustand = 'szene';
    this.zeiger.visible = false;
    this.weit = true;
    await ablauf.warte(1.2);
    this.insel.wird(stufe);
    const boden = this.tal.kulisse.heim();
    const von = [rx / INSEL.rx, rz / INSEL.rz];
    this.stand.heim = stufe;
    this.#sichere();
    ton.fertig();
    wachse(this.insel.haus, { dur: 0.9 });
    ablauf.lauf(0.9, (k) => boden.scale.set(von[0] + (1 - von[0]) * k, 1, von[1] + (1 - von[1]) * k));
    hops(this.kind3d, { mal: 3 });
    hops(this.freund3d, { mal: 3, delay: 0.1 });
    await ablauf.warte(2.6);
    this.weit = false;
    this.zustand = 'welt';
  }

  /** Das Kind geht mitten aus einer Aufgabe weg. Das zählt nur, wenn schon etwas schiefging. */
  verlasse() {
    if (this.zustand !== 'aufgabe') return;
    const r = this.zug.result();
    if (r.mistakes || r.maxHelp >= HELP.TRY) this.#melde(r);
    else
      this.stand.weg = [...(this.stand.weg ?? []), { skill: r.skill, sekunden: r.seconds, at: Date.now() }].slice(-50);
    this.#sichere();
    this.ui.aufgabe(false);
    this.#raeumeAuf();
  }

  #melde(result) {
    this.kind.record(result);
    this.stand.gespielt.push({ ...result, at: Date.now() });
    this.stand.gespielt = this.stand.gespielt.slice(-300);
    this.#angebote();
  }

  #raeumeAuf(fertig = null) {
    const { station } = this;
    for (const o of this.buehne.teile.values()) if (!fertig?.rest?.includes(o)) F.weg(o);
    this.buehne.ende?.();
    this.tal.zeige(station, fertig ? 'fertig' : 'offen', fertig ?? {});
    for (const s of this.tal.stationen) s.g.visible = true;
    this.buehne = this.station = this.zug = this.halt = null;
    this.gewaehlt = null;
    this.ui.hand(null);
    // Daneben, damit sie nicht verdecken, was gerade entstanden ist.
    this.kind3d.position.copy(this.tal.begehbar(station.platz.clone().add(V(-3.3, 0, 3.7))));
    this.freund3d.position.copy(this.tal.begehbar(station.platz.clone().add(V(-4.7, 0, 3.4))));
    this.zustand = 'welt';
  }

  // ---- Hilfe: erst zeigen wo, dann ein Schritt vom Freund, dann alles bis auf den letzten ----

  async #hilf(stufe) {
    const { zug } = this;
    if (stufe === HELP.HINT) return this.#zeigeWo();
    this.zustand = 'szene';
    hops(this.freund3d, { mal: 2 });
    ton.hops();
    const offen = () => zug.needed - zug.placed.size;
    let schritte = stufe === HELP.TRY ? 1 : 20;
    while (schritte-- > 0) {
      const s = zug.next();
      if (!s || s.ring || (offen() <= 1 && s.back == null)) break;
      if (s.back != null) await this.#zurueck(s.back);
      else {
        const k = zug.lying(s.target).length;
        zug.put(s.piece, s.target);
        ton.leg();
        await gleite(this.buehne.teile.get(s.piece), this.buehne.liegt(s.target, k, s.piece), { hoch: 0.8, dur: 0.45 });
      }
    }
    this.zustand = 'aufgabe';
    // Den letzten Schritt macht das Kind: Er blinkt.
    const s = zug.next();
    if (s?.ring) return wackel(this.buehne.glocke, { dur: 1.2, stark: 0.15 });
    if (offen() > 1) return this.#zeigeWo();
    const obj = this.buehne.teile.get(s?.piece ?? s?.back);
    if (!obj) return;
    // Gibt es nur ein Teil und viele Ziele, hüpft das richtige Ziel.
    const ziel = this.#einTeil() && this.buehne.zielding(s.target);
    hops(ziel || obj, { mal: 3, hoch: 0.35 });
  }

  /** Ein einziges Teil und mehrere Ziele, wie beim Einsteigen: Hier wird das Ziel gewählt. */
  #einTeil() {
    const { pieces, targets } = this.zug.aufgabe;
    return pieces.length === 1 && targets.length > 1;
  }

  /** Die Hand zeigt den Weg von den Teilen zum Ziel, nie welches Teil oder wie viele. */
  async #zeigeWo() {
    const { zug, buehne } = this;
    const frei = this.#teile().filter(({ id }) => !zug.placed.has(id));
    const punkte = [];
    if (frei.length) punkte.push(this.#welt(frei[Math.floor(frei.length / 2)].obj.userData.heim));
    for (const z of this.#ziele()) if (this.#einTeil() || punkte.length < 4) punkte.push(z.p);
    if (buehne.glocke && zug.placed.size) punkte.push(this.#welt(buehne.glocke.position).add(V(0, 1.2, 0)));
    // Ein einzelner Weg wird zweimal gezeigt.
    if (punkte.length === 2) punkte.push(...punkte);
    for (let i = 0; i < punkte.length; i++) {
      const von = punkte[Math.max(0, i - 1)];
      await ablauf.lauf(i ? 1 : 0.4, (k) => {
        if (this.zug === zug) this.ui.hand(this.aufSchirm(von.clone().lerp(punkte[i], k)));
      });
      if (this.zug !== zug || this.halt) break;
    }
    this.ui.hand(null);
  }

  // ---- Spielen ohne Aufgabe ----

  async #huepfe(pilz) {
    this.zustand = 'szene';
    const start = this.kind3d.position.clone();
    await gleite(this.kind3d, pilz.position.clone().setY(1), { hoch: 1, dur: 0.4 });
    for (const hoch of [1.6, 2.4, 3.2]) {
      ton.hops();
      wackel(pilz, { stark: 0.1 });
      const dreh = this.kind3d.rotation.y;
      if (hoch > 3) ablauf.lauf(0.9, (k) => (this.kind3d.rotation.y = dreh + k * Math.PI * 2));
      await hops(this.kind3d, { hoch, dur: 0.55 + hoch * 0.12 });
    }
    await gleite(this.kind3d, start.add(V(0.4, 0, 1)), { hoch: 1, dur: 0.4 });
    this.zustand = 'welt';
  }

  async #fahrt() {
    this.zustand = 'fahrt';
    this.fahrtEnde = false;
    this.zeiger.visible = false;
    const { zug } = this.tal;
    const sitze = () => {
      const [a, b] = zug.wagen;
      this.kind3d.position.copy(a.position).setY(0.35);
      this.freund3d.position.copy(b.position).setY(0.35);
      this.kind3d.rotation.y = a.rotation.y;
      this.freund3d.rotation.y = b.rotation.y;
    };
    ton.tuut();
    let tick = 0;
    let winkel = 0;
    // Eine Runde; ein Tipp lässt den Zug schneller nach Hause fahren.
    await ablauf.lauf(0.4, () => sitze());
    while (winkel < Math.PI * 2) {
      await ablauf.lauf(0.001, () => {});
      const dt = Math.min(this.dt, 0.1);
      const rest = Math.PI * 2 - winkel;
      const v =
        ((Math.PI * 2) / FAHRT) * (this.fahrtEnde ? 3.5 : 1) * Math.min(1, 0.12 + winkel * 1.6, 0.12 + rest * 1.6);
      winkel = Math.min(Math.PI * 2, winkel + dt * v);
      this.tal.stelleZug(-winkel);
      sitze();
      if ((tick += dt * v * 14) > 1) {
        tick = 0;
        ton.tschuff();
      }
    }
    this.tal.stelleZug(0);
    this.kind3d.position.set(RANDOST, 0, 0.4);
    this.freund3d.position.set(RANDOST - 1, 0, 1);
    this.zustand = 'welt';
  }

  // ---- Heimatinsel ----

  /** Wie viele Dinge noch in der Kiste liegen. */
  #uebrig() {
    return Object.keys(this.stand.kiste).length - this.insel.steht.length;
  }

  /** Der Weitblick zeigt die ganze Heimatinsel, bis das Kind wieder nah heranwill oder weggeht. */
  schaueWeit() {
    if (this.zustand !== 'welt' || !this.#daheim()) return;
    this.weit = !this.weit;
    ton.nimm();
  }

  #daheim() {
    return inselVon(this.kind3d.position) === 'heim';
  }

  /** Über die Brücken nach Hause. */
  geheHeim() {
    if (this.zustand !== 'welt') return;
    tonAn();
    this.#geheZu(V(0, 0, 2.2));
  }

  kiste() {
    return inDerKiste(this.stand.kiste, this.insel.steht).map(([k, q]) => ({ k, q, bild: this.dingbild(k, q) }));
  }

  schmuecke(an) {
    if (an ? this.zustand !== 'welt' || !this.#daheim() : this.zustand !== 'schmuecken') return;
    tonAn();
    this.ziel = this.dann = null;
    this.zeiger.visible = false;
    this.halt = null;
    // Kind und Freund machen Platz und schauen vom Rand aus zu.
    this.kind3d.position.copy(ECKE);
    this.freund3d.position.copy(ECKE).add(V(1.2, 0, 0.5));
    this.weit = false;
    this.zustand = an ? 'schmuecken' : 'welt';
    if (an) {
      ton.nimm();
      this.ui.kiste(this.kiste());
    } else {
      ton.fertig();
      hops(this.kind3d, { mal: 2 });
      hops(this.freund3d, { mal: 2, delay: 0.1 });
      this.#sichere();
    }
  }

  /** Antippen in der Kiste: Das Ding sucht sich selbst einen freien Platz. */
  stelleAuf(k) {
    if (!this.#hat(k)) return;
    this.insel.stelle(k, this.stand.kiste[k], this.insel.freierPlatz(k, this.stand.kiste[k]));
    ton.passt();
    this.#inselNeu();
  }

  /** Aus der Kiste ziehen: Das Ding hängt am Finger. */
  nimmAusKiste(k, x, y) {
    if (!this.#hat(k)) return;
    this.halt = { ding: this.insel.stelle(k, this.stand.kiste[k], INSEL.mitte, false), dx: 0, dz: 0.8 };
    ton.nimm();
    this.zieheDing(x, y);
    this.ui.kiste(this.kiste());
  }

  #hat(k) {
    return this.zustand === 'schmuecken' && this.kiste().some((t) => t.k === k);
  }

  /** Wo man die Dinge auf der Insel antippen kann: an der Mitte und unten, damit auch hohe überall greifbar sind. */
  #aufInsel() {
    return this.insel.steht.flatMap((e) =>
      [DINGE[e.k].h, 0.3].map((h) => ({ e, p: e.obj.position.clone().add(V(0, h, 0)), r: 0.7 })),
    );
  }

  #fassDing(x, y) {
    const nah = this.#getroffen(x, y, this.#aufInsel(), 26);
    const boden = nah && this.#aufEbene(x, y);
    if (!boden) return;
    const p = nah.e.obj.position;
    this.halt = { ding: nah.e, dx: p.x - boden.x, dz: p.z - boden.z };
    ton.nimm();
  }

  zieheDing(x, y) {
    const boden = this.halt?.ding && this.#aufEbene(x, y);
    if (!boden) return;
    this.halt.bewegt = true;
    this.halt.ding.obj.position.set(boden.x + this.halt.dx, 0.25, boden.z + this.halt.dz);
  }

  /** Loslassen: auf der Insel bleibt es stehen, über der Kiste geht es zurück hinein. */
  lassDing(y) {
    const h = this.halt;
    this.halt = null;
    if (!h?.ding) return;
    if (!h.bewegt) return this.insel.tippe(h.ding);
    if (y > window.innerHeight - this.ui.kistenhoehe()) this.insel.nimmWeg(h.ding);
    else {
      const { k, q, obj } = h.ding;
      let p = Insel.begehbar(obj.position.clone());
      // Hinter dem Haus wäre es nicht mehr zu finden.
      if (this.insel.verdeckt(p)) p = this.insel.freierPlatz(k, q);
      gleite(obj, p, { dur: 0.2 }).then(() => this.#sichere());
    }
    ton.leg();
    this.#inselNeu();
  }

  #inselNeu() {
    this.#sichere();
    this.ui.kiste(this.kiste());
  }

  /** Ein kleines Bild eines Dings, mit derselben Kamera gezeichnet wie die Welt. */
  dingbild(k, q = 1) {
    const name = k + q;
    if (this.bilder.has(name)) return this.bilder.get(name);
    const obj = baue(k, q);
    const szene = new THREE.Scene();
    szene.background = new THREE.Color(0xfffaf0);
    szene.add(obj);
    const kamera = new THREE.PerspectiveCamera(F.ANSICHT.fov, 1, 0.1, 100);
    const richtung = V(...F.ANSICHT.buehne).normalize();
    kamera.position.copy(richtung).multiplyScalar(10);
    kamera.lookAt(0, 0, 0);
    F.ANSICHT.richte(kamera, V(0, 0, 99), V(0, 0, 99));
    szene.updateMatrixWorld(true);
    const { center, radius } = new THREE.Box3().setFromObject(obj).getBoundingSphere(new THREE.Sphere());
    kamera.position.copy(center).addScaledVector(richtung, (radius * 1.02) / Math.sin(THREE.MathUtils.degToRad(F.ANSICHT.fov / 2))); // prettier-ignore
    kamera.lookAt(center);
    this.renderer.setPixelRatio(1);
    this.renderer.setSize(168, 168, false);
    this.renderer.render(szene, kamera);
    const url = this.renderer.domElement.toDataURL();
    F.weg(obj);
    this.groesse();
    F.ANSICHT.richte(this.kamera, this.kind3d.position, this.freund3d.position);
    this.renderer.render(this.scene, this.kamera);
    this.bilder.set(name, url);
    return url;
  }

  // ---- In jedem Bild ----

  tick(dt) {
    this.dt = dt;
    this.zeit += dt;
    ablauf.tick(dt);
    this.tal.tick(dt);
    let tempo = 0;
    let freundTempo = 0;
    if (this.zustand === 'welt') {
      if (this.ziel) {
        // Über mehrere Inseln läuft das Kind schneller.
        const eilig = this.pfad.length > 1 ? 1.5 : 1;
        if (this.pfad.length > 1 && this.kind3d.position.distanceTo(this.pfad[0]) < 0.5) this.pfad.shift();
        tempo = this.#laufe(this.kind3d, this.pfad[0], TEMPO * eilig, dt);
        if (!tempo) {
          const dann = this.dann;
          this.ziel = this.dann = null;
          this.zeiger.visible = false;
          dann?.();
        }
      }
      if (this.zustand === 'welt') {
        const weg = this.freund3d.position.distanceTo(this.kind3d.position);
        if (weg > 1.7) freundTempo = this.#laufe(this.freund3d, this.#spur(weg), Math.min(12, TEMPO * 0.55 * weg), dt);
        else if (!this.ziel) this.#freundSchaut(dt);
      }
      if (tempo && Math.floor(this.zeit * 3.5) !== this.letzterSchritt) {
        this.letzterSchritt = Math.floor(this.zeit * 3.5);
        ton.schritt();
      }
    } else if (this.zustand === 'aufgabe') {
      if (!this.halt) this.zug.help.tick(dt * 1000);
      if (this.gewaehlt != null)
        this.buehne.teile.get(this.gewaehlt).position.y =
          this.#heimhoehe(this.gewaehlt) + 0.3 + Math.abs(Math.sin(this.zeit * 5)) * 0.2;
      if (this.hilfeWartet != null && !this.halt) {
        const stufe = this.hilfeWartet;
        this.hilfeWartet = null;
        this.#waehle(null);
        this.#hilf(stufe);
      }
    }
    if (this.zustand === 'welt') {
      const hier = inselVon(this.kind3d.position);
      if (hier) this.tal.raeume(hier);
      if (hier !== 'heim') this.weit = false;
      else if (!this.ziel && this.stand.heim < heimStufe(this.stand.sterne)) this.#heimWaechst();
    }
    F.gehBewegung(this.kind3d, dt, tempo);
    F.gehBewegung(this.freund3d, dt, freundTempo);
    this.zeiger.scale.setScalar(1 + Math.sin(this.zeit * 8) * 0.12);
    if (this.zustand === 'welt' || this.zustand === 'fahrt') this.#plaetze(dt);
    for (const s of this.tal.stationen) {
      const regt = s.zustand === 'offen' && this.zustand !== 'szene';
      const kreis = this.kreise.get(s.id);
      kreis.visible = regt && !this.buehne;
      kreis.material.opacity = 0.55 + Math.sin(this.zeit * 3) * 0.3;
      // Alle paar Sekunden regt sich etwas, dann ist kurz Ruhe.
      if (s.zustand === 'offen') this.tal.rege(s, regt && this.zeit % 3.2 < 1.5 ? this.zeit : 0);
    }
    this.tal.zeigeEnten(!['spiel', 'fertig'].includes(this.tal.stationen.find((s) => s.id === 'teich').zustand));
    this.#kameraZiel(1 - Math.exp(-dt * (this.zustand === 'fahrt' ? 6 : 3.6)));
    this.#blasen();
    this.ui.lage({
      daheim: this.#daheim(),
      zustand: this.zustand,
      uebrig: this.#uebrig(),
      sterne: this.stand.sterne,
      weit: Boolean(this.weit),
    });
    if (this.render !== false) this.renderer.render(this.scene, this.kamera);
  }

  /** Der nächste Punkt auf dem Weg des Freundes zum Kind. */
  #spur(weg) {
    const { position: von } = this.freund3d;
    if (weg < 2.5) return this.kind3d.position;
    const pfad = wegNach(von, this.kind3d.position);
    return pfad.length > 1 && pfad[0].distanceTo(von) < 0.5 ? pfad[1] : pfad[0];
  }

  #laufe(fig, ziel, tempo, dt) {
    const d = ziel.clone().sub(fig.position).setY(0);
    const weit = d.length();
    if (weit < 0.12) return 0;
    const vorher = fig.position.clone();
    fig.position.add(d.multiplyScalar(Math.min(1, (tempo * dt) / weit)));
    this.tal.begehbar(fig.position);
    const schritt = fig.position.clone().sub(vorher);
    // Steht ein Hindernis im Weg, geht es seitlich daran vorbei.
    if (schritt.length() < tempo * dt * 0.35 && weit > 0.3) {
      const seite = V(-d.z, 0, d.x).normalize();
      const mitte = this.tal.hindernisse.reduce((a, h) => (h.mitte.distanceTo(fig.position) - h.r < a.mitte.distanceTo(fig.position) - a.r ? h : a)).mitte; // prettier-ignore
      if (seite.dot(fig.position.clone().sub(mitte)) < 0) seite.negate();
      fig.position.addScaledVector(seite, tempo * dt);
      this.tal.begehbar(fig.position);
      schritt.copy(fig.position).sub(vorher);
    }
    if (schritt.length() < 1e-4) return 0;
    const w = Math.atan2(schritt.x, schritt.z);
    const diff = Math.atan2(Math.sin(w - fig.rotation.y), Math.cos(w - fig.rotation.y));
    fig.rotation.y += diff * Math.min(1, dt * 12);
    return tempo;
  }

  /** Steht das Kind, schaut der Freund zum nächsten Ort, an dem sich etwas regt. */
  #freundSchaut(dt) {
    const orte = this.tal.stationen.filter((s) => s.zustand === 'offen');
    if (!orte.length) return;
    const p = this.freund3d.position;
    const nah = orte.reduce((a, b) => (a.platz.distanceTo(p) < b.platz.distanceTo(p) ? a : b)).platz;
    const w = Math.atan2(nah.x - p.x, nah.z - p.z);
    const diff = Math.atan2(Math.sin(w - this.freund3d.rotation.y), Math.cos(w - this.freund3d.rotation.y));
    this.freund3d.rotation.y += diff * Math.min(1, dt * 3);
  }

  /** Blasen am Bildrand zeigen zu den Orten, die gerade nicht zu sehen sind. */
  #blasen() {
    // Höchstens die drei nächsten, sonst wird der Rand unruhig.
    const weg = (s) => s.platz.distanceTo(this.kind3d.position);
    const orte =
      this.zustand === 'welt' && !this.weit
        ? this.tal.stationen.filter((s) => s.zustand === 'offen').sort((a, b) => weg(a) - weg(b)).slice(0, 3)
        : []; // prettier-ignore
    this.ui.blasen(
      orte.map((s) => {
        const p = this.aufSchirm(s.platz.clone().add(V(0, 0.8, 0)));
        const b = window.innerWidth;
        const h = window.innerHeight;
        const drin = p.vorn && p.x > 20 && p.x < b - 20 && p.y > 20 && p.y < h - 20;
        // Die Richtung aus der Welt, nicht aus dem Bild: Die Kamera schaut immer nach Norden.
        const d = s.platz.clone().sub(this.kind3d.position);
        const k = Math.min((b / 2 - 52) / Math.abs(d.x || 0.01), (h / 2 - 52) / Math.abs(d.z || 0.01));
        // Oben links sind die Knöpfe für Heimat und Sterne.
        const x = b / 2 + d.x * k;
        const y = h / 2 + d.z * k;
        return {
          id: s.id,
          zeichen: s.zeichen,
          drin,
          x,
          // Unten rechts liegt zu Hause die Kiste.
          y: x < 235 ? Math.max(y, 150) : x > b - 160 ? Math.min(y, h - 185) : y,
          winkel: Math.atan2(d.z, d.x),
        };
      }),
    );
  }

  neuesKind() {
    speicher.neuesKind();
    window.location.reload();
  }
}

const RANDOST = 43.5; // am Schienendamm, ganz im Osten

export { STATIONEN, skills };
