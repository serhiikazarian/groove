/* The count above a floor: a short stroke exactly on the beat and its number beside it, as on the scale of an old Braun. No line runs through the arches on a beat. */
import { clamp, mod, thousandths } from '../music/numbers.js';
import { countsOf } from '../music/metre.js';
import { barsIn } from '../music/main-metre.js';
import { ruler } from '../state/state.js';
import { back, front } from './canvases.js';
import { colors } from './colors.js';
import { fold } from './flow.js';
import { oldForce, stirred } from './stir.js';
import { view } from './view.js';

const FONT = 'Jost, Futura, sans-serif';
/** How far below the top of the count the middle of its numbers is. In a low strip the strokes are shorter. */
export const middle = () => 13.5 - 12.5 * view.tall;
/** The stronger the count, the longer its stroke. */
const strokeOf = force => ({ 0: 9, .5: 12, 1: 15, 2: 25 })[force] * view.tall;

/** Every count above a floor: where it stands, which bar `q` it is in, and whether its number is `shown`: the first, the strong ones and the last of every bar have one, if there is room for all of them. */
export function scaleOf({ signs, k, tags }) {
  const clear = (from, to) => !tags.some(([l, r]) => to > l - 2 && from < r + 3);
  let start = 0;
  return signs.flatMap((m, q) => {
    const step = m.unit * k, large = clamp(step / (m.top > 9 ? 32 : 24), .75, 1) * .95, gap = step < 24 ? 3 : 5;
    const widthOf = n => (n > 9 ? 20 : 10) * large + gap, from = start;
    start += m.top * m.unit * m.bars || view.lanes[0].T;
    return countsOf(m).map(({ n, at, force }) => {
      const x = view.x0 + (from + at) * k, fits = n === 1 ? step * m.top >= widthOf(1) : (force > 0 || n === m.top) && step >= widthOf(m.top);
      return { n, force, q, step, gap, large, top: m.top, at: from + at, x, shown: fits && clear(x, x + widthOf(n)) };
    });
  });
}
export function drawCounts({ scale, y, k }, row, now) {
  const at = view.strips[row].top + y, old = oldForce(row), e = stirred(row, now);
  const all = (scale || []).map((c, i) => {
    const from = strokeOf(old ? old[i] : c.force);
    return { ...c, id: thousandths(c.at), long: from + (strokeOf(c.force) - from) * e };
  });
  for (const c of fold('stroke' + row, all, ['long'], 1.6)) drawStroke(view.x0 + c.at * k, at, c);
  const numbers = all.filter(c => c.shown).map(c => ({ ...c, id: c.id + ':' + c.n }));
  for (const c of fold('number' + row, numbers, ['large', 'gap'], 1.6)) drawNumber(view.x0 + c.at * k + c.gap, at + middle(), c);
}
function drawStroke(x, y, { force, long, v }) {
  const thick = force > 1 ? 2 : 1.2;
  back.fillStyle = colors.ink;
  back.globalAlpha = (force ? 1 : .6) * v;
  back.fillRect(x - thick / 2, y + 13 - long, thick, long);
  back.globalAlpha = 1;
}
/** All are easy to read, and the stronger the count, the larger and bolder. */
function drawNumber(x, y, { n, force, large, v }) {
  back.font = `${force ? 700 : 600} ${[18, 19, 21][Math.ceil(force)] * large}px ${FONT}`;
  back.fillStyle = colors.ink;
  back.globalAlpha = (force ? 1 : .8) * v;
  back.textAlign = 'left';
  back.textBaseline = 'middle';
  back.fillText(n, x, y);
  back.globalAlpha = 1;
}
/** In the count-in the count that is heard stands light on dark, as the signature does: above the shape that leads, or without a thud above all in that metre. */
export function drawCountIn(beat) {
  for (const lead of view.leads) {
    const row = view.lanes[lead].owner, { scale, y } = view.lanes[row], b = mod(beat, barsIn(ruler())[0]) + 1e-6, c = scale.findLast(c => c.at <= b);
    if (c) drawChip(c, view.strips[row].top + y + middle());
  }
}
function drawChip({ n, x, gap, large }, y) {
  const wide = (n > 9 ? 22 : 12) * large + 10, left = x + gap - 5;
  front.fillStyle = colors.ink;
  front.beginPath();
  front.roundRect(left, y - 13, wide, 25, 7);
  front.fill();
  front.font = `700 ${21 * large}px ${FONT}`;
  front.textAlign = 'center';
  front.textBaseline = 'middle';
  front.fillStyle = colors.ground;
  front.fillText(n, left + wide / 2, y);
}
