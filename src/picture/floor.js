/* What stands still: counts, arches, empty steps and marks. Drawn again only when something changes or a drifting pattern takes its step. */
import { clamp, mod, thousandths } from '../music/numbers.js';
import { hitsOf, jumps, shiftAt } from '../music/time.js';
import { calm } from '../page/dom.js';
import { pattern } from '../state/state.js';
import { back } from './canvases.js';
import { colors, fading, veilOf } from './colors.js';
import { drawCounts } from './counts.js';
import { SIZE, arch, disc } from './figures.js';
import { flow, fold } from './flow.js';
import { DOWN, drawMark } from './marks.js';
import { isNewMark, lift, stirred } from './stir.js';
import { towed, towedJumps } from './tow.js';
import { floorY, grownBy, heightOf, strengthOf, view, within } from './view.js';

/** `loops`: which loop of every shape is shown. */
export function drawFloor(loops, now) {
  back.clearRect(0, 0, view.width, 9999);
  view.lanes.forEach((lane, row) => within(back, row || null, () => drawCounts(lane, row, now)));      // over the first shape the count was there already
  pattern.shapes.forEach((s, row) => within(back, row, () => {
    drawArches(s, row, loops[row], now);
    back.fillStyle = colors.ink;
    const marks = marksOf(s, row, loops[row]);
    drawSteps(s, row, loops[row], marks);
    drawMarks(row, marks, now);
  }));
  back.globalAlpha = 1;
}
/** What is near the end of a floor is gone exactly where it ends. */
const inside = (lane, x) => clamp((lane.wide - x) / 6, 0, 1);

const CHANGE = 160;      // milliseconds
/** The loop of each shape that is seen, `was` the one before it, `at` since when. In a drifting shape all arches change places with every loop: the old ones go and the new ones come softly. */
const turned = [];
export const isTurning = now => turned.some(t => t.was != null && now - t.at < CHANGE);
function drawArches(s, row, loop, now) {
  const old = turned[row], isNext = s.walk && !calm.matches && !flow && old?.loop === loop - 1;
  if (old?.loop !== loop) turned[row] = { loop, was: isNext ? loop - 1 : null, at: now };
  const { was, at } = turned[row], p = was == null ? 1 : clamp((now - at) / CHANGE, 0, 1);
  if (p < 1) drawLoop(s, row, was, now, 1 - p);
  drawLoop(s, row, loop, now, p);
}
/** The arches of one loop, `strong` from 0 to 1. */
function drawLoop(s, row, loop, now, strong) {
  const lane = view.lanes[row], { T, k, wide, more } = lane, { x0 } = view, y = floorY(row), start = loop * T, hits = towed(row);
  back.save();
  back.beginPath();
  back.rect(x0, 0, wide, 9999);
  back.clip();
  back.fillStyle = fading(lane, colors[s.snd]);
  const arcs = (hits ? towedJumps(hits, T) : jumps(s, loop)).map(j => {
    const from = j.from - start, to = j.to - start, comesIn = from < -1e-6, goesOn = to > T - 1e-6;
    return {
      id: comesIn ? 'in' + thousandths(to) : thousandths(from) + (goesOn ? 'on' : ':' + thousandths(to)),
      from: comesIn ? from - more : from,
      to: goesOn ? Math.max(from, to + more) : to,
      up: lift(row, j, now) * grownBy(row) * (j.part ?? 1),
    };
  });
  for (const { from, to, up, v } of fold('arc' + row, arcs)) {
    back.globalAlpha = veilOf(s.snd) * strengthOf(row) * v * strong;
    arch(back, x0 + from * k, x0 + to * k, y, (heightOf(to - from) + view.size * SIZE[s.snd] / 2) * up);
    back.fill();
  }
  back.restore();
}
/** A dot for every step, by what it stands on: 0 a step as long as a count or not cut from one, 1 between two counts, 2 on a count. */
const DOTS = [{ most: 2.8, part: .12, o: .55 }, { most: 2.2, part: .12, o: .45 }, { most: 3.7, part: .16, o: .8 }];
function drawSteps(s, row, loop, marks) {
  const lane = view.lanes[row], { k, n } = lane, shift = shiftAt(s, loop), y = floorY(row);
  const dots = lane.weigh.flatMap((dot, j) => {
    if (!dot || s.nudge[mod(j + shift, n)]) return [];      // a hit moved by hand leaves nothing behind
    const { most, part, o } = DOTS[dot.weight], at = lane.at[j] / k;
    return [{ id: thousandths(at), at, r: Math.min(most, lane.len * part), o, near: dot.near }];
  });
  for (const { at, r, o, v, near } of fold('dot' + row, dots, ['r', 'o'])) {
    const far = Math.min(...marks.map(m => Math.abs(m.at - at))) * k;      // a dot that would cling to a mark is not there
    back.globalAlpha = o * v * inside(lane, at * k) * clamp((far - near) / 3, 0, 1);
    disc(back, view.x0 + at * k, y + DOWN, r);
    back.fill();
  }
}
/** The marks of a drifting shape move, so they are drawn in every picture (picture/landing.js) and leave the floor. */
const marksOf = (s, row, loop) => s.walk ? [] : towed(row) || hitsOf(s, loop).map(h => ({ id: h.i, level: h.level, at: mod(h.beat, view.lanes[row].T) }));
function drawMarks(row, marks, now) {
  const lane = view.lanes[row], { k } = lane, y = floorY(row);
  for (const { id, level, at, v } of fold('mark' + row, marks)) {
    const seen = v * inside(lane, at * k), grown = isNewMark(row, id) ? Math.max(.2, 1.6 * stirred(row, now) - .6) : 1;
    if (seen) drawMark(back, lane, level, view.x0 + at * k, y, { scale: grown * seen, alpha: strengthOf(row) });
  }
}
