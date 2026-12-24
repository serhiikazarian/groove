/* Which notes the numbers on the page are: the beat that the tempo counts, and what a step would be written as. */
import { greatestDivisor, powerOfTwo, whole } from './numbers.js';
import { eighths, metreOf, starts } from './metre.js';
import { mainMetre } from './main-metre.js';

/** The note that is the beat of a bar, in quarters: 2 is a half note, 1.5 a dotted quarter. The rules and their sources are in HANDOFF.md, "The tempo counts". */
export function beatNote({ top, bottom, groups }) {
  if (!powerOfTwo(bottom)) return 1;
  const fit = n => groups.every(g => g % n === 0);
  if (top > 3 && fit(3)) return 12 / bottom;
  let n = 1;
  if (top > 4) while (bottom / n > 4 && fit(2 * n)) n *= 2;
  if (n * 8 >= bottom) return 4 * n / bottom;
  return (top === 3 ? 12 : 2 ** Math.floor(2 + Math.log2(Math.min(top, bottom / 4)))) / bottom;
}
/** How many counts the beat of a bar has. */
export const countsInBeat = m => beatNote(m) * m.bottom / 4;
/** What the tempo counts, in quarters: `shown` is the beat of the main metre, and where that changes, of its first bar, as in a score.
    `beat` is a beat as it is kept here, by that metre too, so 12/8 at 100 is always equally fast. */
export function tempoNote(shapes) {
  const metre = mainMetre(shapes);
  const beat = metre.top ? 4 * metre.per / metre.bottom : eighths(shapes) / 2;
  return { beat, shown: metre.top ? beatNote(metre) : beat };
}

const every = (size, n) => Array.from({ length: n }, (_, i) => i * size);
/** Whether tuplets of so many counts agree with the beats of the bar: each takes whole beats, or a beat has whole tuplets. Three triplets of a quarter each are 3/4 and not 6/8. */
function nested(m, span) {
  const beat = countsInBeat(m);
  const inBar = powerOfTwo(m.bottom) && m.bottom > 4 && m.top > 3 ? starts(m.groups) : every(beat, Math.ceil(m.top / beat));
  const beats = every(m.top, m.bars).flatMap(bar => inBar.map(at => bar + at));
  const cuts = every(span, Math.round(m.top * m.bars / span));
  const within = (some, all) => some.every(v => all.some(o => Math.abs(o - v) < 1e-6));
  return within(cuts, beats) || within(beats, cuts);
}
const oddPart = v => {
  while (v % 2 === 0) v /= 2;
  return v;
};
const powerBelow = v => 2 ** Math.floor(Math.log2(v));

/** The note of a step that lasts `num / den` of a whole one, without its tuplet `odd`: `up / down`, written as `note`, with a `dot` if that is three of something.
    `own` is the number of a tuplet that the metre itself is, `beat` its beat in quarters. */
function bareNote({ num, den, odd, own, beat }) {
  const plain = den / odd * (odd > 1 ? powerBelow(odd) : 1), h = greatestDivisor(num, plain), up = num / h, down = plain / h;
  const isDotted = up === 3, note = isDotted ? down / 2 : down;
  const losesDot = isDotted && odd > 1 && odd !== own && (powerOfTwo(beat) || 6 / note < beat);
  return {
    dot: isDotted && !losesDot, note: losesDot && odd < 1.5 * powerBelow(odd) ? note / 2 : note,
    isPlain: powerOfTwo(down) && down <= 64 && (up === 1 || up === 3),
  };
}
/** The note that a step is, as it would be written: { note: 8, dot, tuplet: 3 } is an eighth of a triplet. The rules are in HANDOFF.md, "The note in that hint".
    Where no note fits, a ratio: 6:5 is six steps in the time of five counts. Six to one beat are a sextuplet and not two triplets.
    `lasts` is how long a whole tuplet is, in whole notes.
    `over`: a dotted beat has no parts longer than a count, so five in 6/8 are eighths in the time of six, 5:6, and not quarters. */
export function stepNote(shapes, s) {
  const m = metreOf(shapes, s);
  if (!m.top) return null;
  const n = s.hits.length, counts = m.top * m.bars;
  const common = greatestDivisor(n, counts), ratio = { ratio: n / common + ':' + counts / common };
  // a step is `num / den` of a whole note
  const by = greatestDivisor(counts, m.bottom * n), num = counts / by, den = m.bottom * n / by;
  // `odd` is the number of the tuplet, 1 if there is none; `own` that of the metre itself, for a twentieth is a tuplet already, five to a quarter, and three of them are a dotted note of it
  const odd = oddPart(den), own = oddPart(m.bottom), oneLasts = odd * num / den, beat = beatNote(m);
  const { note, dot, isPlain } = bareNote({ num, den, odd, own, beat });
  const over = odd > 1 && !dot && !powerOfTwo(beat) && note < m.bottom;
  const least = over ? whole(4 * oneLasts / beat) ? 1 : 3 : odd === 3 && oneLasts * 8 === beat && n % 6 === 0 ? 2 : 1;
  // tuplets that go across the beats are joined into a longer one, up to the whole bar. Six are left to the sextuplet, and the time must be that of ordinary notes
  const fits = k => {
    const inTime = oneLasts * k * note / (dot ? 1.5 : 1), ordinary = powerOfTwo(+inTime.toFixed(6)) || powerOfTwo(+(inTime / 3).toFixed(6));
    return n % (odd * k) === 0 && (k === least || odd * k !== 6) && ordinary && nested(m, oneLasts * k * m.bottom);
  };
  const joined = odd > 1 && odd !== own ? [1, 2, 3, 4, 6, 8].map(k => k * least).find(fits) : least;
  if (!joined) return ratio;
  const short = odd <= own || oneLasts <= counts / m.bottom;
  if (!isPlain || note < 1 || !short || over && 2 * oneLasts * m.bottom > 3 * odd) return ratio;
  return { note: over ? 2 * note : note, dot, tuplet: odd > 1 ? odd * joined : 0, lasts: oneLasts * joined, over: over && oneLasts * joined * m.bottom };
}
