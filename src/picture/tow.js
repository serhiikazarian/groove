/* While a hit is dragged, its arches and marks go with the hand. What leaps in the pattern goes there softly: a hit that is dragged from step to step, and one that disappears under it and comes back behind it. The other arches keep up, for the scale of all heights goes along. */
import { clamp, mod } from '../music/numbers.js';
import { hitAt } from '../music/time.js';
import { calm } from '../page/dom.js';
import { pattern } from '../state/state.js';
import { playing } from '../player/player.js';
import { flow, spring } from './flow.js';
import { hand } from './marks.js';
import { view } from './view.js';

/** { grab, row, T, k,
      knots,      all hits of the shape: { key, id, level, at, off }, how far from its place each is seen, in beats. The dragged one has the key 'hand', others that of their step. `isGone`: it has disappeared under the hand;
                  `all`: how far one that goes there or comes from there has to go
      from, to, speed }  the scale of the heights as it is seen, as it will be, and how fast it changes */
let tow = null, drawnAt = 0;
export const dropTow = () => { tow = null; };

/** While it plays, a drifting shape has other places in every loop. There the arches go with the hand as they are. */
const isAdrift = s => s?.walk && playing;
const near = (d, T) => mod(d + T / 2, T) - T / 2;
const knotsOf = (s, dragged) => [...s.hits].flatMap((c, i) => c === '0' ? [] : [{ key: i === dragged ? 'hand' : i, id: i, level: +c, at: hitAt(s, i, 0), off: 0, speed: {} }]);

/** The scale of all heights, to be asked for before a change. */
export const scaleNow = () => ({ rise: view.rise, wait: view.wait });
/** After every change that a drag has made. `scale` is what the heights went by before it. */
export function towBy(scale) {
  const { grab } = hand, { row, isFree, by } = grab, s = pattern.shapes[row], { T, k } = view.lanes[row];
  const knots = knotsOf(s, grab.to), mine = knots.find(h => h.key === 'hand');
  if (calm.matches || flow || isAdrift(s) || !mine) {
    tow = null;
    return;
  }
  const were = tow?.grab === grab && tow.T === T ? tow.knots : knotsOf({ ...s, hits: grab.hits, nudge: grab.nudge }, grab.i);
  const wasMine = were.find(h => h.key === 'hand');
  // moved freely it stays under the hand, else it leaps and is seen on the way
  mine.off = near(wasMine.at + wasMine.off - mine.at + (isFree ? by / k : 0), T);
  mine.speed = wasMine.speed;
  for (const h of knots) if (h !== mine) {
    const was = were.find(w => w.key === h.key);
    if (was && !was.isGone) Object.assign(h, { off: was.off, all: was.all, speed: was.speed });
    else {
      h.all = near(mine.at + mine.off - h.at, T);
      h.off = was ? near(was.at + was.off - h.at, T) : h.all;
    }
  }
  for (const w of were) if (!knots.some(h => h.key === w.key)) {
    const off = near(w.at + w.off - mine.at, T);
    knots.push({ ...w, isGone: true, at: mine.at, off, all: w.isGone ? w.all : off });
  }
  const to = scaleNow();
  tow = { grab, row, T, k, knots, from: scale, to, speed: tow?.speed || {} };
  Object.assign(view, scale);
}

const STIFF = 30;      // how fast, as in `spring`
/** One picture of it. Gives back whether anything is still on its way. */
export function towOn(now) {
  const ms = Math.min(50, Math.max(0, now - drawnAt));
  drawnAt = now;
  if (!tow) return false;
  if (flow || isAdrift(pattern.shapes[tow.row]) || view.rise !== tow.from.rise || view.wait !== tow.from.wait || view.lanes[tow.row]?.T !== tow.T) {      // the page has been laid out anew
    tow = null;
    return true;
  }
  const { from, to, k, speed } = tow;
  let isMoving = false;
  const soften = (o, key, to, size) => {      // `size` turns it into points
    spring(o, key, to, STIFF, ms);
    if (Math.abs(o[key] - to) * size < .2) o[key] = to;
    else isMoving = true;
  };
  for (const h of tow.knots) soften(h, 'off', 0, k);
  const mine = tow.knots.find(h => h.key === 'hand');
  tow.grab.at = mod(mine.at + mine.off, tow.T) * k;      // the ring round it goes along
  tow.knots = tow.knots.filter(h => !h.isGone || h.off && partOf(h) > .02);
  const scale = { ...from, speed };
  soften(scale, 'rise', to.rise, 1);
  soften(scale, 'wait', to.wait, 30);
  Object.assign(from, { rise: scale.rise, wait: scale.wait });
  Object.assign(view, from);
  if (!isMoving && !hand.grab?.moved) tow = null;
  return isMoving;
}

/** How far one is there that goes to the hand or comes from it, from 0 to 1. */
const partOf = ({ off, all, isGone }) => {
  if (!all) return 1;
  const far = clamp(off / all, 0, 1);
  return isGone ? far : 1 - far;
};
/** The hits of a shape as they are seen now, if one is dragged in it: { id, level, at, part }. */
export const towed = row => tow?.row === row ? tow.knots.map(h => ({ id: h.isGone ? 'gone' + h.key : h.id, level: h.level, at: mod(h.at + h.off, tow.T), part: h.key === 'hand' ? -1 : partOf(h) })).sort((a, b) => a.at - b.at) : null;
/** The jumps between them, as `jumps` gives them for the first loop. One that closes up under the hand or opens there is only `part` as high, or it would stand there as a thin spike. */
export function towedJumps(hits, T) {
  const last = hits.at(-1);
  if (!last) return [];
  const all = [{ ...last, at: last.at - T }, ...hits, { ...hits[0], at: hits[0].at + T }];
  return all.slice(1).map((h, i) => ({ from: all[i].at, to: h.at, part: h.part * all[i].part <= 0 && h.at - all[i].at < T / 2 ? Math.max(h.part, all[i].part) : 1 }));
}
