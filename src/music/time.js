/* When every hit sounds. Beats are always computed from the number of the loop, never added up, so nothing drifts. */
import { clamp, fraction, greatestDivisor, mod, smooth } from './numbers.js';
import { longest, stepTime } from './shape.js';
import { loopAt } from './main-metre.js';

/** How many steps earlier drift has brought the hits by loop k. */
export const shiftAt = (s, k) => s.walk ? Math.floor(k / s.every) * s.walk : 0;
/** Which step a hit written on step i falls on during loop k. */
export const placed = (s, i, k) => mod(i - shiftAt(s, k), s.hits.length);
/** When that hit sounds, in beats from the start of its loop. */
export const hitAt = (s, i, k) => stepTime(s, placed(s, i, k), s.nudge[i]);

/** The hits of loop k in order. Unlike `hitsBetween` this also works before the start, where k is negative. */
export const hitsOf = (s, k) => [...s.hits]
  .flatMap((c, i) => c === '0' ? [] : [{ beat: k * s.beats + hitAt(s, i, k), i, k, level: +c }])
  .sort((a, b) => a.beat - b.beat);
/** Every hit with from <= beat < to. */
export function hitsBetween(s, from, to) {
  const T = s.beats, found = [];
  for (let k = Math.max(0, Math.floor(from / T) - 1); k <= Math.floor(to / T) + 1; k++)
    found.push(...hitsOf(s, k).filter(h => h.beat >= from && h.beat < to));
  return found.sort((a, b) => a.beat - b.beat);
}

/** Beats until every shape is back where it started. */
export function cycleOf(shapes) {
  let num = 1, den = 0;
  for (const s of shapes) {
    let [a, b] = fraction(s.beats);
    if (s.walk) {
      a *= s.every * s.hits.length / greatestDivisor(s.hits.length, s.walk);
      const g = greatestDivisor(a, b);
      a /= g;
      b /= g;
    }
    num = num / greatestDivisor(num, a) * a;
    den = greatestDivisor(den, b);
    if (num > 1e12) return Infinity;
  }
  return num / den;
}
/** How much to export: the whole cycle if it is short enough, otherwise as many of the longest loops as fit. */
export function exportSpan(shapes, bpm, maxSeconds) {
  const cycle = cycleOf(shapes), max = maxSeconds * bpm / 60, loop = longest(shapes);
  if (cycle <= max) return { beats: cycle, whole: true };
  return { beats: Math.max(1, Math.floor(max / loop)) * loop, whole: false };
}

/** The mark of hit i on its way from its place in loop k to its place in loop k + 1. `p` is how far it has got, from 0 to 1.
    Drift only moves it to the left, with a trail behind it that ends at `tail` and closes up as it arrives. One that falls off the start fades where it stands and comes in at the end, `came` from 0 to 1. */
export function slide(s, i, k, p, came = p) {
  const from = hitAt(s, i, k), to = hitAt(s, i, k + 1), e = smooth(p);
  if (placed(s, i, k + 1) <= placed(s, i, k)) return [{ at: from + (to - from) * e, a: 1, tail: from + (to - from) * smooth(p ** 3) }];
  return [{ at: from, a: 1 - e }, { at: to, a: came }].filter(m => m.a > 0);
}
/** Where the mark of hit i is seen at a beat, in beats from the start of the loop. As soon as it has sounded for the last time in one place, it goes to the place where it will sound next.
    `glide` is how many beats that takes, after a `rest` where it is. */
export function seats(s, i, beat, glide, rest = 0) {
  const T = s.beats, now = loopAt(T, beat);
  const part = b => glide > 0 ? clamp(b / glide, 0, 1) : +(b >= 0);
  let k = now + 1;
  while (k >= 0 && k * T + hitAt(s, i, k) > beat + 1e-9) k--;
  if (k < 0) return slide(s, i, 0, 0);
  return slide(s, i, k, part(Math.max(0, beat - k * T - hitAt(s, i, k) - rest)), part(beat - (k + 1) * T));
}

/** The jumps from hit to hit that are seen during loop k, including those that come in from the loop before or go on into the next. */
export function jumps(s, k) {
  const T = s.beats, all = [-2, -1, 0, 1, 2].flatMap(d => hitsOf(s, k + d)).sort((a, b) => a.beat - b.beat);
  return all.slice(1).map((h, q) => ({ from: all[q].beat, to: h.beat }))
    .filter(j => j.to > j.from + 1e-9 && j.to > k * T + 1e-9 && j.from < (k + 1) * T - 1e-9);
}
/** The longest jump of a shape as it is written, by which all heights are scaled. Swing and drift do not count, so that they, Mirror, Earlier and Later leave the other shapes as they are. A jump over the end of the loop is `more` beats longer. */
export const longestJump = (s, more = 0) => Math.max(0, ...jumps({ ...s, swing: 0, walk: 0 }, 0)
  .map(j => j.to - j.from + (j.from < -1e-9 || j.to > s.beats - 1e-9 ? more : 0)));
/** The jump under way at a beat. The first one starts from rest at the beginning. */
export function jumpAt(s, beat) {
  const j = jumps(s, loopAt(s.beats, beat)).find(j => j.from <= beat + 1e-9 && j.to > beat + 1e-9);
  return j && { from: Math.max(0, j.from), to: j.to };
}
