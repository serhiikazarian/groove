/* The six shapes, an arch and a dot, and small pictures made of them. Each shape has its own outline, so colour is never the only difference. */
import { longest } from '../music/shape.js';
import { jumps } from '../music/time.js';
import { make } from '../page/dom.js';
import { colors } from './colors.js';
import { fit } from './canvases.js';

/** How large each is beside the others, so that they look equally large. */
export const SIZE = { thud: 1.1, knock: .92, tick: 1.04, clack: 1.16, ding: 1.06, hiss: .96 };
const TURN = Math.PI * 2;
/** The cross leans 12° to the right, always. */
const TILT = { hiss: Math.PI / 15 };
const ARM = .19;      // half as wide as an arm of the cross

/** How far a turned shape reaches down from its middle, so that its lowest point is what touches the floor or the curve. */
function reach(snd, d, angle) {
  const r = d / 2, cos = Math.cos(angle), sin = Math.abs(Math.sin(angle));
  switch (snd) {
    case 'knock': return r * (Math.abs(cos) + sin);
    case 'tick': return d * .6 * Math.max(...[0, 1, 2].map(i => -Math.cos(angle + i * TURN / 3)));
    case 'clack': return d * .25 * cos + r * (cos < 0 ? 1 : sin);
    case 'hiss': return r * Math.max(Math.abs(cos), sin) + d * ARM * Math.min(Math.abs(cos), sin);
    default: return r;
  }
}
const OUTLINE = {
  thud(c, r) { c.arc(0, 0, r, 0, 7); },
  knock(c, r, d) { c.rect(-r, -r, d, d); },
  tick(c, r, d) {
    const q = d * .6;
    for (let i = 0; i < 3; i++) c.lineTo(q * Math.sin(i * TURN / 3), -q * Math.cos(i * TURN / 3));
    c.closePath();
  },
  clack(c, r, d) {
    c.arc(0, d * .25, r, Math.PI, 0);
    c.closePath();
  },
  ding(c, r, d, hollow) {
    const thick = d * .24;
    c.arc(0, 0, hollow ? r : r - thick / 2, 0, 7);
    c.lineWidth = thick;
  },
  hiss(c, r, d) {
    const t = d * ARM;
    for (const [x, y] of [[-t, -r], [t, -r], [t, -t], [r, -t], [r, t], [t, t], [t, r], [-t, r], [-t, t], [-r, t], [-r, -t], [-t, -t]]) c.lineTo(x, y);
    c.closePath();
  },
};
/** One of the six shapes, standing on y. */
export function figure(c, snd, x, y, d, { spin = 0, squash = 0, hollow = false, lean = 0 } = {}) {
  const angle = spin + (TILT[snd] || 0);
  c.save();
  c.translate(x, y);
  c.transform(1 + squash * .7, 0, -lean, 1 - squash, 0, 0);
  c.translate(0, -reach(snd, d, angle));
  c.rotate(angle);
  c.beginPath();
  OUTLINE[snd](c, d / 2, d, hollow);
  c.strokeStyle = c.fillStyle = colors[snd];
  c.lineJoin = 'round';
  if (hollow) c.lineWidth = 2;
  if (hollow || snd === 'ding') c.stroke();
  else c.fill();
  c.restore();
}
export function disc(c, x, y, r) {
  c.beginPath();
  c.arc(x, y, r, 0, 7);
}
/** An arch is drawn half a shape higher than the jump, so that it is the path of the shape's middle at the top and meets the floor at the landing. */
export function arch(c, from, to, y, high) {
  c.beginPath();
  c.moveTo(from, y);
  c.quadraticCurveTo((from + to) / 2, y - 2 * high, to, y);
  c.closePath();
}

function smallCanvas(wide, high) {
  const canvas = make('canvas', { ariaHidden: 'true' }), c = canvas.getContext('2d');
  fit(c, wide, high);
  canvas.style.width = wide + 'px';
  canvas.style.height = high + 'px';
  return c;
}
export function putIcon(el, snd, wide, high, d) {
  const c = smallCanvas(wide, high);
  figure(c, snd, wide / 2, high - 1, d * SIZE[snd]);
  el.replaceChildren(c.canvas);
}
/** A pattern as a small drawing: its arches, one floor above another. */
export function drawing(shapes) {
  const wide = 96, high = 68, c = smallCanvas(wide, high), L = longest(shapes), each = high / shapes.length;
  const most = Math.max(...shapes.flatMap(s => jumps(s, 0).map(j => j.to - j.from)), .01);
  shapes.forEach((s, row) => {
    const y = (row + 1) * each - 2, end = s.beats / L * wide;
    c.save();
    c.beginPath();
    c.rect(0, 0, end, high);
    c.clip();
    c.fillStyle = colors[s.snd];
    for (const j of jumps(s, 0)) {
      arch(c, j.from / L * wide, j.to / L * wide, y, Math.max(3, (each - 5) * ((j.to - j.from) / most) ** .5));
      c.fill();
    }
    c.fillStyle = colors.ink;
    c.fillRect(0, y, end, 1.5);
    c.restore();
  });
  return c.canvas;
}
