/* A loop of several bars: one bar more, one less, or put together again. */
import { greatestDivisor, total, whole } from './numbers.js';
import { MAX_BARS, MAX_BEATS, MAX_STEPS, nudgesIn, pieces } from './shape.js';
import { bareMetre, metreOf } from './metre.js';
import { cleanBeats } from './clean-shape.js';
import { pulse } from './change-metre.js';

/** The limit that `join` met last: a number and the word that goes with it. */
export let limitMet = null;
/** The limit that a loop of the bars `all` is over, if it is. */
export function limitOf(all, steps, beats) {
  if (steps > MAX_STEPS) return [MAX_STEPS, 'steps1'];
  const { per, bottom } = metreOf(all, all[0]);
  if (beats > MAX_BEATS) return [MAX_BEATS, 4 * per / bottom === 1.5 ? 'dotted1' : 'quarters1'];
  return all.length > MAX_BARS ? [MAX_BARS, 'bars1'] : null;
}
/** The bars put together again. Nothing comes back if that is more than a loop can hold, and `limitMet` is then the limit that was met. */
export function join(s, all) {
  const { bars, metre, ...rest } = s, nudge = {};
  const hits = all.map(p => p.hits).join(''), beats = +total(all.map(p => p.beats)).toFixed(9);
  let from = 0;
  for (const p of all) {
    for (const i in p.nudge) nudge[+i + from] = p.nudge[i];
    from += p.hits.length;
  }
  limitMet = limitOf(all, hits.length, beats);
  if (limitMet || Math.abs(cleanBeats(beats) - beats) > 1e-6) return null;
  const parts = all.length > 1 ? { bars: all.map(p => ({ n: p.hits.length, beats: p.beats, metre: p.metre })) } : { metre: all[0].metre };
  return { ...rest, hits, nudge, beats, ...parts };
}

/** The same loop so many times over. */
function repeated(s, times) {
  const n = s.hits.length, nudge = {};
  for (let b = 0; b < times; b++) for (const i in s.nudge) nudge[+i + b * n] = s.nudge[i];
  return { ...s, beats: s.beats * times, hits: s.hits.repeat(times), nudge };
}
/** Shapes with one bar more at the end, like their last one. Loops of the same metre but of different length are first made equally long. */
export function addBar(shapes) {
  const metres = shapes.map(s => s.bars ? null : metreOf(shapes, s));
  const most = metres.reduce((a, m) => m ? a / greatestDivisor(a, m.bars) * m.bars : a, 1);
  const next = shapes.map((s, i) => {
    const metre = metres[i];
    if (metre && !metre.top) return null;
    const all = metre ? [repeated({ ...s, metre: { ...s.metre, ...bareMetre(metre) } }, most / metre.bars)] : pieces(s);
    return join(s, [...all, lastBar(all.at(-1))]);
  });
  return next.includes(null) ? null : next;
}
/** The last bar of a shape in one metre. Where its steps are not cut by the bar lines it is a bar with a plain pulse. */
function lastBar(p) {
  const { bars, ...one } = metreOf([p], p), n = p.hits.length / bars, from = p.hits.length - n, beats = p.beats / bars;
  if (!whole(n)) return { ...p, beats, hits: pulse({ ...one, bars: 1 }, 1), nudge: {} };
  return { ...p, beats, hits: p.hits.slice(from), nudge: nudgesIn(p.nudge, from) };
}
