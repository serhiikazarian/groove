/* What a shape is. Everything in this folder is pure arithmetic: it knows of no page, no sound and no picture.

   { snd,                 one of SOUNDS
     hits: '2010',        one digit per step: 0 none, 1 hit, 2 accent, 3 soft
     nudge: { 3: .2 },    how far a hit is off its step, in steps, at most half of one
     beats,               how long the loop is, not always whole
     swing,               0 to .5 of a step
     walk, every,         Drift: so many steps ahead, every so many loops
     vol, mute,
     metre: { groups, per, note },     if it was chosen by hand
     bars: [{ n, beats, metre }],      only if the metre changes from bar to bar, and then in place of `metre`
     own: true,           if it is not in the main metre
     below: true }        a thud that was added on the board and so stays at the bottom, see `thudFirst` */
import { total, whole } from './numbers.js';

export const SOUNDS = ['thud', 'knock', 'tick', 'clack', 'ding', 'hiss'];
export const MAX_SHAPES = 6, MAX_COUNTS = 32, MAX_DIV = 12, MAX_EVERY = 16;      // `MAX_COUNTS`: the upper number of a signature
/** What a loop can hold. */
export let MAX_STEPS = 32, MAX_BEATS = 32, MAX_BARS = 4;
/** What `fn` gives when a loop can hold as much as one likes: so it is known what would come after the longest one. */
export function unlimited(fn) {
  const limits = [MAX_STEPS, MAX_BEATS, MAX_BARS];
  MAX_STEPS = MAX_BEATS = MAX_BARS = 999;
  try { return fn(); } finally { [MAX_STEPS, MAX_BEATS, MAX_BARS] = limits; }
}

/** How many hits a shape has. */
export const count = s => [...s.hits].filter(c => c !== '0').length;
export const longest = shapes => Math.max(...shapes.map(s => s.beats));

/** k hits spread over n steps as evenly as whole steps allow (3 on 8 gives 3+3+2), the first accented. */
export function even(k, n) {
  const row = Array(n).fill('0');
  for (let i = 0; i < k; i++) row[Math.ceil(i * n / k)] = i ? '1' : '2';
  return row.join('');
}
/** Whether the hits are spread as evenly as whole steps allow, wherever they begin. */
export function isEven(s) {
  if (Object.keys(s.nudge).length) return false;
  const bare = hits => hits.replace(/[^0]/g, '1');
  const wanted = bare(even(count(s), s.hits.length));
  return (wanted + wanted).includes(bare(s.hits));
}
/** The same hits spread evenly. The first stays where it is, and each keeps its strength. */
export function spread(s) {
  const n = s.hits.length;
  const taken = [...s.hits].flatMap((c, i) => c === '0' ? [] : [i]);
  const hits = Array(n).fill('0');
  taken.forEach((from, q) => { hits[(taken[0] + Math.ceil(q * n / taken.length)) % n] = s.hits[from]; });
  return hits.join('');
}

/* A loop may change its metre from bar to bar, 4/4 and then 7/8. Only then it has `bars`. `hits`, `nudge` and `beats` are those of the whole loop. */
export const barsOf = s => s.bars || [{ n: s.hits.length, beats: s.beats }];
/** The nudges of `n` steps from step `from` on, counted from there. */
export const nudgesIn = (nudge, from, n = Infinity) =>
  Object.fromEntries(Object.entries(nudge).filter(([i]) => i >= from && i < from + n).map(([i, v]) => [i - from, v]));
/** The first `n` steps with their nudges. One more than there are is an empty one at the end. */
export const firstSteps = ({ hits, nudge }, n) => ({ hits: hits.slice(0, n).padEnd(n, '0'), nudge: nudgesIn(nudge, 0, n) });
/** One bar of a shape as a shape of its own. A shape in one metre is its only bar. */
export function piece(s, q) {
  if (!s.bars) return s;
  const { bars, ...rest } = s;
  const { n, beats, metre } = bars[q];
  const from = total(bars.slice(0, q).map(b => b.n));
  return { ...rest, hits: s.hits.slice(from, from + n), nudge: nudgesIn(s.nudge, from, n), beats, metre };
}
export const pieces = s => barsOf(s).map((_, q) => piece(s, q));
/** Every bar of every shape, each as a shape of its own. */
export const allBars = shapes => shapes.flatMap(pieces);

/** Which bar step j is in, the first step of that bar, and when it begins. */
export function barAt(s, j) {
  let q = 0, from = 0, start = 0;
  for (const { n, beats } of barsOf(s)) {
    if (j < from + n) break;
    q++;
    from += n;
    start += beats;
  }
  return [q, from, start];
}
/** Swing makes the second of two steps late, so it is only for steps that cut a count in two, in four and so on. Counts themselves never move, and triplets have none. */
export function swings(s, bar) {
  const { per = 1 } = bar.metre || s.metre || {};
  const pairs = bar.n / bar.beats / per / 2;
  return whole(pairs) && whole(Math.log2(pairs));
}
/** When step j sounds, with its swing, in beats from the start of the loop; `off` is how far beside it, in steps. */
export function stepTime(s, j, off = 0) {
  const [q, from, start] = barAt(s, j);
  const bar = barsOf(s)[q];
  const late = s.swing && (j - from) % 2 && swings(s, bar) ? s.swing : 0;
  return start + (j - from + off + late) * bar.beats / bar.n;
}
