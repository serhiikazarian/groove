/* What an empty and an added shape are like. */
import { count, longest, pieces, MAX_STEPS } from './shape.js';
import { bareMetre, metreIn, metreOf, strongs } from './metre.js';
import { cleanShape } from './clean-shape.js';
import { beatsIn } from './change-metre.js';
import { join } from './bars.js';
import { hitsBetween } from './time.js';

/** An empty shape as long as this one, in its metre: a step for every eighth, or for every count if that is shorter. */
export function blank(shapes, s) {
  const row = inEighths => pieces(s).map(p => {
    const m = metreOf(shapes, p), counts = m.top * m.bars, perCount = inEighths && m.bottom < 8 ? 8 / m.bottom : 1;
    return { ...p, nudge: {}, hits: '0'.repeat(m.top && counts <= MAX_STEPS ? counts * perCount : p.hits.length), metre: m.top && bareMetre(m) };
  });
  return cleanShape({ ...join(s, row(true)) || join(s, row(false)), swing: 0, walk: 0, every: 1, vol: 80, mute: false, own: false, below: false });
}

const FIRST = 0, STRONG = 1, ALL = 2, WEAK = 3, BETWEEN = 4, EVERY_STEP = 5;
/** Where each sound usually has its hits, and what it takes if some shape plays that already (HANDOFF.md, "A new shape plays at once"). */
const PARTS = { thud: [STRONG], knock: [WEAK, BETWEEN, STRONG], tick: [ALL, BETWEEN, WEAK], clack: [BETWEEN, WEAK, ALL], ding: [FIRST, STRONG], hiss: [EVERY_STEP, BETWEEN, ALL] };
/** The hits of one part in one bar `p`. Everything is counted in counts of the metre; a step is `1 / r` of one. */
function play(part, p, shapes) {
  const m = metreIn(shapes, p), r = p.hits.length / m.top / m.bars;
  const strong = strongs(m), felt = beatsIn(m), beats = felt[1] ? felt : [...Array(m.top).keys()];
  const placesOf = {
    [FIRST]: () => [0],
    [STRONG]: () => strong,
    [ALL]: () => beats,
    [WEAK]: () => {
      const weak = beats.filter(b => !strong.includes(b));
      return weak[0] ? weak : beats.filter((_, i) => beats.length % 2 ? i : i % 2);
    },
    [BETWEEN]: () => beats.map((b, i) => b + Math.ceil(((beats[i + 1] ?? m.top) - b) * r / 2) / r).filter(a => a < m.top && !beats.includes(a)),
  }[part];
  const places = placesOf?.().map(b => +b.toFixed(6));
  return [...p.hits].map((_, i) => {
    const at = +(i / r % m.top).toFixed(6);
    if (!places) return beats.includes(at) ? '1' : '3';
    return !places.includes(at) ? '0' : at ? '1' : '2';
  }).join('');
}
/** A new shape with the hits its sound usually has, or the next in its row if they are there. */
export function starter(shapes, s, snd) {
  const empty = blank(shapes, s), pace = s => (s.beats / s.hits.length).toFixed(6);
  const swing = shapes.find(o => o.swing && pace(o) === pace(empty))?.swing || 0;
  const rows = PARTS[snd].map(part => cleanShape({ ...empty, snd, swing, hits: pieces(empty).map(p => play(part, p, shapes)).join('') })).filter(count);
  const timesOf = (s, until) => hitsBetween(s, 0, until).map(h => h.beat.toFixed(4)).join();
  const soundAlike = (a, b) => timesOf(a, longest([a, b])) === timesOf(b, longest([a, b]));
  return rows.find(r => !shapes.some(o => soundAlike(o, r))) || rows[0];
}
