/* The marks that have just sounded, and those of a drifting shape, which are always on the move. */
import { clamp, mod } from '../music/numbers.js';
import { hitAt, placed, seats, slide } from '../music/time.js';
import { calm } from '../page/dom.js';
import { pattern } from '../state/state.js';
import { bpmNow, landed, playing } from '../player/player.js';
import { front } from './canvases.js';
import { colors, sheer } from './colors.js';
import { DOWN, drawMark, markSize } from './marks.js';
import { floorY, strengthOf, view } from './view.js';

/** Whether a hit that has sounded is still where it sounded. After an edit another one may bear its number, and must not light up for it. */
const stands = (s, h) => s.hits[h.i] > 0 && Math.abs(h.k * s.beats + hitAt(s, h.i, h.k) - h.beat) < 1e-6;

/** Hits that still glow, of every shape. Where they come quickly there are several: each goes out in its own time and is not cut short by the next. */
const glows = [];
export const beginGlow = hit => { (glows[hit.row] ??= []).push(hit); };
/** How much each hit of a shape glows, by its number, from 1 to 0. */
export function glowsOf(row, now) {
  const s = pattern.shapes[row], light = new Map();
  glows[row] = landed[row] ? (glows[row] || []).filter(h => now - h.at < 420 && stands(s, h)) : [];
  for (const h of glows[row]) light.set(h.i, { glow: Math.exp((h.at - now) / 120), k: h.k });
  return light;
}
/** A mark that glows: larger, and in the colour of the track, which gives way to that of the marks without a leap. */
function drawGlowing(row, level, x, glow, isColored, more = {}) {
  const lane = view.lanes[row], y = floorY(row), alpha = strengthOf(row) * (more.a ?? 1), scale = 1 + .6 * glow, dye = isColored ? clamp((glow - .2) / .2, 0, 1) : 0;
  if (dye < 1) drawMark(front, lane, level, x, y, { scale, alpha, paper: more.paper });
  if (dye) drawMark(front, lane, level, x, y, { scale, alpha: alpha * dye, color: colors[pattern.shapes[row].snd], paper: dye < 1 ? 'transparent' : more.paper });
}

/** In a shape without drift. */
export function drawLandings(row, glows, hush) {
  const s = pattern.shapes[row], lane = view.lanes[row];
  for (const [i, { glow }] of glows) drawGlowing(row, +s.hits[i], view.x0 + mod(hitAt(s, i, 0), lane.T) * lane.k, glow, !hush);
}

const STAY = .15, GLIDE = .22;      // seconds
/** Each mark swells where it sounded, like any other, and only then goes quietly to its next place, with a trail. The colour of the track is only for one that stays: on one about to leave it looked as if the way itself were lit. */
export function drawDrift(row, beat, glows, hush) {
  const s = pattern.shapes[row], lane = view.lanes[row], y = floorY(row);
  // in a short loop at a fast tempo it is all quicker, so that a mark has arrived before it sounds again
  const soon = lane.T * (1 - s.walk / lane.n) * .85, inBeats = sec => Math.min(sec * bpmNow() / 60, soon * sec / (STAY + GLIDE));
  const times = calm.matches ? [0, 0] : [inBeats(GLIDE), inBeats(STAY)];
  [...s.hits].forEach((c, i) => {
    if (c === '0') return;
    const { glow = 0, k } = glows.get(i) || {}, stays = glow && !hush && placed(s, i, k + 1) === placed(s, i, k);
    for (const m of playing ? seats(s, i, beat, ...times) : slide(s, i, 0, 0)) {
      const x = view.x0 + mod(m.at, lane.T) * lane.k;
      if (m.tail > m.at && !hush) drawTail(x, y + DOWN, (m.tail - m.at) * lane.k, markSize(lane, +c));
      drawGlowing(row, +c, x, glow, stays, { a: m.a, paper: m.a < 1 ? 'transparent' : colors.ground });
    }
  });
}
/** The trail of a mark on its way, `far` to the right, for it goes to the left: thinner and paler towards the end. */
function drawTail(x, y, far, r) {
  const dye = front.createLinearGradient(x, 0, x + far, 0);
  dye.addColorStop(0, sheer(colors.ink, .55));
  dye.addColorStop(.5, sheer(colors.ink, .2));
  dye.addColorStop(1, sheer(colors.ink, 0));
  front.globalAlpha = 1;
  front.fillStyle = dye;
  front.beginPath();
  front.moveTo(x, y - r * .85);
  front.quadraticCurveTo(x + far * .4, y - r * .5, x + far, y);
  front.quadraticCurveTo(x + far * .4, y + r * .5, x, y + r * .85);
  front.fill();
}
