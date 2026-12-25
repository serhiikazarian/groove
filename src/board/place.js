/* Where everything on the floors stands. While an end is pulled this alone is done for every picture. */
import { clamp, total, whole } from '../music/numbers.js';
import { barsOf, longest, pieces, stepTime } from '../music/shape.js';
import { metreOf, starts } from '../music/metre.js';
import { jumps, longestJump } from '../music/time.js';
import { chosen, current, currentBar, isLed, pattern } from '../state/state.js';
import { redraw } from '../picture/canvases.js';
import { scaleOf } from '../picture/counts.js';
import { SIZE } from '../picture/figures.js';
import { flow, glide } from '../picture/flow.js';
import { arcOf } from '../picture/stir.js';
import { PAD, idOf, onTheWay, view } from '../picture/view.js';
import { placeEnds } from './buttons.js';
import { placeTags } from './signs.js';

/* What is known of a lane, lengths in points and from the start of the floor:
   T, n          beats in its loop, and steps
   k             points to a beat
   wide, more    how long the floor is, and how many beats the pulled end is ahead of the loop
   at            of every step, and of the end; a step stands where it sounds, late ones too
   len, fade     about how long a step is, and how long the colour fades at the end
   weigh         of every step what its dot stands on, if it has one (picture/floor.js)
   signs, span   the metres of its bars, and how long the longest loop is that shares its count
   counted       whether the count stands above it, and `owner`, above whom else
   scale, y      the count (picture/counts.js), and how far below the top of the strip it is
   lines         counts that begin a bar
   tags          from where to where the signatures of its bars reach
   again         how far the repeat sign is there
   bar           from where to where the chosen bar goes, if there are several
   arcs, look, hits, id, all     by which it is told whether it has changed
   now           which count is heard
   jump, first, dyes     kept from picture to picture */
export function place() {
  const { shapes } = pattern, cycle = longest(shapes);
  view.perBeat = (view.x1 - view.x0) / (view.room || cycle);
  view.lanes = shapes.map(laneFor);
  shareCounts(cycle);
  view.lanes.forEach((lane, row) => {
    const s = shapes[row];
    lane.tags = placeTags(lane, row);
    lane.scale = lane.counted ? scaleOf(lane) : null;
    lane.y = view.headHigh ? view.headHigh + 18 : Math.round(36 * view.tall) - 18 + view.air;
    lane.hits = s.hits;
    lane.arcs = jumps(s, 0).map(j => arcOf(lane.T, j));
    lane.look = lane.T + ' ' + s.hits + lane.arcs;
    Object.assign(lane, idOf(s));
  });
  hideRepeatedNumbers();
  for (const lane of view.lanes) lane.lines = view.lanes[lane.owner].scale.filter(c => c.n === 1 && c.at && c.at < lane.T - 1e-3);
  if (current().bars) view.lanes[chosen].bar = placeOfBar(view.lanes[chosen], currentBar());
  placeEnds();
  settleHeights();
  redraw();
}

/** Floors share one scale of time, so a sixteenth stands under a sixteenth and a shorter bar is a shorter floor. Only one too tiny to be touched is stretched. */
function laneFor(s, row) {
  const { perBeat, x0, x1 } = view, T = s.beats, n = s.hits.length, isPulled = flow?.row === row;
  let stretch = Math.min(x1 - x0, Math.max(T * perBeat, n * 7, 22)) / T / perBeat;
  if (isPulled) stretch = flow.held ? flow.stretch : flow.stretch += (stretch - flow.stretch) * flow.q;
  const wide = T * perBeat * stretch, k = wide / T, more = isPulled ? flow.beats - T : 0;
  const at = [...s.hits].map((_, j) => stepTime(s, j) * k);
  at.push(wide);
  const shortest = Math.min(...at.slice(1).map((x, j) => x - at[j])), shortestWritten = Math.min(...barsOf(s).map(b => b.beats / b.n)) * k;
  return {
    T, n, k, at, more, wide: wide + more * k, dyes: {},
    now: flow && view.lanes[row]?.now,
    len: glide('len' + row, (shortest + shortestWritten) / 2),
    fade: glide('fade' + row, Math.min(view.phone ? 44 : 72, (wide - at[n - 1]) * .6)),
  };
}
/** The count stands over the first of the shapes that share it, and is not repeated under it. Without a thud every shape has its own, for a stroke that is tapped changes that shape alone. */
function shareCounts(cycle) {
  const { shapes } = pattern, told = new Map();
  view.lanes.forEach((lane, row) => {
    const bars = pieces(shapes[row]), signs = bars.map(p => metreOf(shapes, p));
    const key = JSON.stringify(signs.length > 1 ? signs : { ...signs[0], bars: 1 }) + lane.k;
    lane.weigh = bars.flatMap((p, q) => weightsOf(p.hits.length, signs[q], lane.len));
    lane.counted = !isLed() || !told.has(key);
    if (lane.counted) told.set(key, row);
    lane.owner = told.get(key);
    lane.again = glide('again' + row, !shapes[row].walk && lane.T < cycle - 1e-6 ? 1 : 0);
    const first = view.lanes[lane.owner];
    if (!(first.span >= lane.T)) {
      first.span = lane.T;
      first.signs = signs;
    }
  });
}
const CLOSE = 16;      // points
/** What the dots of a bar stand on: 2 on a count, 1 between two, where steps are finer than the count, else 0; and how near a hit may come to one.
    Where steps `len` long are too close, only some have a dot: every second, every third and so on, as goes evenly into a count, or into the bar if steps do not go with the counts; where every step is a count, those that begin a group. If nothing goes, all stay. */
function weightsOf(n, { top, bars, groups }, len) {
  const cut = n / (top * bars), isFiner = cut > 1 && whole(cut), all = isFiner ? cut : n / bars, isTight = len < CLOSE;
  let each = 1;
  while (each < all && (all % each || each * len < CLOSE)) each++;
  if (cut === 1 || !isFiner && each >= all) each = 1;
  const stays = i => cut === 1 && isTight ? starts(groups).includes(i % top) : i % each === 0;
  return Array.from({ length: n }, (_, i) => stays(i) && { weight: isFiner ? i % cut ? 1 : 2 : 0, near: Math.min(CLOSE, .75 * len * each) });
}
/** A number that stands already, at the same place, over a shape above is not written again; its stroke stays. */
function hideRepeatedNumbers() {
  view.lanes.forEach(({ scale }, row) => scale?.forEach(c => {
    const above = view.lanes.slice(0, row).flatMap(lane => lane.scale || []);
    if (above.some(d => d.shown && d.n === c.n && Math.abs(d.x - c.x) < 1)) c.shown = false;
  }));
}
function placeOfBar({ k, more }, q) {
  const bars = barsOf(current()), from = total(bars.slice(0, q).map(b => b.beats)), to = from + bars[q].beats + (q === bars.length - 1 ? more : 0);
  return [view.x0 + glide('bar', from) * k, view.x0 + to * k];
}
/** How high the longest jump is. The strokes of a count stand above the arches, never on them. */
function settleHeights() {
  const { lanes, stripHigh, moving } = view, far = lanes.map(({ more }, row) => longestJump(pattern.shapes[row], more));
  let rise = view.crest;
  if (lanes.some((lane, row) => row && lane.counted)) rise -= view.phone ? 16 : clamp((stripHigh - 76) / 3, 0, 14);
  const wait = glide('wait', Math.max(...far) || 1);
  lanes.forEach((lane, row) => {
    if (!lane.counted && !lane.tags.length) return;
    const room = stripHigh - PAD - Math.max(lane.y + 16, lane.tags.length && 33 + view.air) - view.size * SIZE[pattern.shapes[row].snd] / 2;
    rise = Math.min(rise, Math.max(9, room / Math.min(1, far[row] / wait || 1) ** .5));
  });
  view.rise = onTheWay(moving?.rise, glide('rise', rise));
  view.wait = onTheWay(moving?.wait, wait);
}
