/* The marks of the hits under a floor, the ring round the one a pointer would change, and which step is where. */
import { clamp, mod } from '../music/numbers.js';
import { loopAt } from '../music/main-metre.js';
import { hitAt, seats, shiftAt } from '../music/time.js';
import { board, calm } from '../page/dom.js';
import { pattern } from '../state/state.js';
import { playing, shownBeat } from '../player/player.js';
import { front } from './canvases.js';
import { colors } from './colors.js';
import { disc } from './figures.js';
import { floorY, view } from './view.js';

export const DOWN = 16;      // from the floor to its marks

export const markSize = (lane, level) => Math.min({ 1: 6, 2: 9.5, 3: 5 }[level], Math.max(2.5, lane.len * .42 * (level === 2 ? 1.2 : 1)));
/** A mark on its paper, so that no line shows through it. A soft hit is a ring. */
export function drawMark(c, lane, level, x, y, { scale = 1, alpha = 1, color = colors.ink, paper = colors.ground }) {
  const r = markSize(lane, level) * scale;
  c.globalAlpha = 1;
  c.fillStyle = paper;
  disc(c, x, y + DOWN, r);
  c.fill();
  c.globalAlpha = alpha;
  c.fillStyle = c.strokeStyle = color;
  if (level === 3) {
    c.lineWidth = Math.min(2, r * .6);
    disc(c, x, y + DOWN, r - c.lineWidth / 2);
    c.stroke();
  } else {
    disc(c, x, y + DOWN, r);
    c.fill();
  }
}

/** How many steps earlier drift has brought a shape by now. */
export const shiftOf = row => {
  const s = pattern.shapes[row];
  return shiftAt(s, loopAt(s.beats, shownBeat()));
};
/** The step at a place on the floor, with a fraction: steps are not equally wide where the metre changes or with swing. Past either end the loop goes on. */
export function stepAt({ at, n, wide }, x) {
  const loop = Math.floor(x / wide), along = x - loop * wide, j = clamp(at.findLastIndex(a => a <= along), 0, n - 1);
  return loop * n + j + (along - at[j]) / (at[j + 1] - at[j]);
}
/** The written step under a pointer, `i`, and where it is seen, `x`. A hit moved off its step is found where it is seen, not where it was written. */
export function stepUnder(row, clientX) {
  const s = pattern.shapes[row], lane = view.lanes[row], x = clientX - board.getBoundingClientRect().left - view.x0, far = m => Math.abs(m.x - x);
  const marks = [...s.hits].flatMap((c, i) => {
    if (c === '0') return [];
    const places = playing && s.walk ? seats(s, i, shownBeat(), 0) : [{ at: hitAt(s, i, 0) }];
    return places.map(m => ({ i, x: mod(m.at, lane.T) * lane.k }));
  });
  const [nearMark] = marks.sort((a, b) => far(a) - far(b)), j = clamp(Math.round(stepAt(lane, x)), 0, lane.n - 1);
  const step = { i: mod(j + shiftOf(row), lane.n), x: lane.at[j] };
  return nearMark && far(nearMark) <= far(step) ? nearMark : step;
}

/* The ring of light under a pointer. It is drawn with the marks, so it is always a circle exactly round one, clear of the line above, and goes along when the mark is dragged. */
export const haloSize = lane => Math.min(12.5, lane.len * .6);
/** `over`: which row a pointer is over and where in the window; `grab`: the hit it is dragging, see controls/steps.js. */
export const hand = { over: null, grab: null };
let halos = [], last = 0;
export const halosMove = () => halos.some(h => !h.on || h.v < 1);
export function drawHalos(now) {
  const row = hand.over?.row, lane = view.lanes[row], drag = hand.grab?.moved, step = calm.matches ? 1 : Math.min(20, now - last) / 130;
  last = now;
  let live;
  if (lane) {
    const x = drag ? hand.grab.at : stepUnder(row, hand.over.x).x;
    live = halos.find(h => h.row === row && (drag ? h.on : Math.abs(h.x - x) < 4));
    if (!live) halos.push(live = { row, v: 0 });
    live.x = x;
  }
  for (const h of halos) {
    h.on = h === live;
    h.v = clamp(h.v + (h.on ? step : -step), 0, 1);
  }
  halos = halos.filter(h => h.v && view.lanes[h.row]);
  front.fillStyle = colors.halo;
  for (const { row, x, v } of halos) {
    front.globalAlpha = v;
    disc(front, view.x0 + x, floorY(row) + DOWN, haloSize(view.lanes[row]) * (.7 + .3 * v * (2 - v)));
    front.fill();
  }
}
