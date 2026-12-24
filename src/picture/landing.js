/* The marks that have just sounded, and those of a drifting shape, which are always on the move. */
import { mod } from '../music/numbers.js';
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

/** In a shape without drift. `glow` from 1 to 0. */
export function drawLanding(row, glow, hush) {
  const s = pattern.shapes[row], lane = view.lanes[row], { i } = landed[row];
  if (!stands(s, landed[row])) return;
  const x = view.x0 + mod(hitAt(s, i, 0), lane.T) * lane.k;
  drawMark(front, lane, +s.hits[i], x, floorY(row), { scale: 1 + .6 * glow, alpha: strengthOf(row), color: glow > .3 && !hush ? colors[s.snd] : colors.ink });
}

const STAY = .15, GLIDE = .22;      // seconds
/** Each mark swells where it sounded, like any other, and only then goes quietly to its next place, with a trail. The colour of the track is only for one that stays: on one about to leave it looked as if the way itself were lit. */
export function drawDrift(row, beat, glow, hush) {
  const s = pattern.shapes[row], lane = view.lanes[row], y = floorY(row), last = landed[row], inBeats = sec => sec * bpmNow() / 60;
  const times = calm.matches ? [0, 0] : [inBeats(GLIDE), inBeats(STAY)];
  [...s.hits].forEach((c, i) => {
    if (c === '0') return;
    const lit = last?.i === i && stands(s, last) ? glow : 0, stays = lit > .3 && !hush && placed(s, i, last.k + 1) === placed(s, i, last.k);
    for (const m of playing ? seats(s, i, beat, ...times) : slide(s, i, 0, 0)) {
      const x = view.x0 + mod(m.at, lane.T) * lane.k;
      if (m.tail > m.at && !hush) drawTail(x, y + DOWN, (m.tail - m.at) * lane.k, markSize(lane, +c));
      drawMark(front, lane, +c, x, y, {
        scale: 1 + .6 * lit, alpha: m.a * strengthOf(row), color: stays ? colors[s.snd] : colors.ink, paper: m.a < 1 ? 'transparent' : colors.ground,
      });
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
