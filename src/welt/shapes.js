// Umrisse von Formen, für Zeichen und Wege.
const TAU = Math.PI * 2, INK = '#24405a';
const POINTS = {
  square: [[-.86, -.86], [.86, -.86], [.86, .86], [-.86, .86]], rect: [[-1, -.52], [1, -.52], [1, .52], [-1, .52]], rhomb: [[0, -1], [.62, 0], [0, 1], [-.62, 0]], trapez: [[-.48, -.7], [.48, -.7], [1, .7], [-1, .7]],
  triangle: [[0, -.92], [1, .8], [-1, .8]], corner: [[-.85, -.9], [.9, .85], [-.85, .85]], kite: [[0, -.8], [.66, -.25], [0, 1], [-.66, -.25]],
  hexagon: Array.from({ length: 6 }, (_, i) => [Math.cos(i * TAU / 6), Math.sin(i * TAU / 6)]), star: Array.from({ length: 10 }, (_, i) => { const r = i % 2 ? .46 : 1; return [Math.sin(i * TAU / 10) * r, -Math.cos(i * TAU / 10) * r]; }),
};
/** Umriss einer Form um den Nullpunkt, r ist der halbe Durchmesser. */
export function formPath(ctx, form, r) {
  ctx.beginPath();
  if (form === 'circle') ctx.arc(0, 0, r * .95, 0, TAU);
  else if (form === 'oval') ctx.ellipse(0, 0, r, r * .6, 0, 0, TAU);
  else if (form === 'half') ctx.arc(0, r * .48, r, Math.PI, TAU);
  else if (form === 'drop') { ctx.moveTo(0, -r); ctx.bezierCurveTo(r * .3, -r * .4, r * .7, -r * .1, r * .7, r * .32); ctx.arc(0, r * .32, r * .7, 0, Math.PI); ctx.bezierCurveTo(-r * .7, -r * .1, -r * .3, -r * .4, 0, -r); }
  else if (form === 'heart') { ctx.moveTo(0, r * .92); ctx.bezierCurveTo(-r * 1.5, -r * .1, -r * .8, -r * 1.25, 0, -r * .42); ctx.bezierCurveTo(r * .8, -r * 1.25, r * 1.5, -r * .1, 0, r * .92); }
  else for (const [x, y] of POINTS[form]) ctx.lineTo(x * r, y * r);
  ctx.closePath();
}

/** Zeichen in der Welt und in Sprechblasen: Form `form` mit Mitte x, y. */
export function mini(ctx, form, x, y, r, fill, dash) { ctx.save(); ctx.translate(x, y); formPath(ctx, form, r); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (dash) ctx.setLineDash(dash); ctx.lineJoin = 'round'; ctx.lineWidth = 3; ctx.strokeStyle = dash ? '#a85f38' : INK; ctx.stroke(); ctx.restore(); }

