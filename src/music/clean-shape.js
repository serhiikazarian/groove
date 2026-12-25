/* Anything that comes from a link or from storage passes through here. */
import { clamp, fraction, total, whole } from './numbers.js';
import { MAX_BARS, MAX_BEATS, MAX_COUNTS, MAX_DIV, MAX_EVERY, MAX_STEPS, SOUNDS } from './shape.js';
import { NOTE } from './metre.js';

const int = (v, low, high, or) => Number.isFinite(+v) ? clamp(Math.round(+v), low, high) : or;
/** A length that can be counted: no part of a beat smaller than a twelfth. */
export function cleanBeats(v) {
  const [a, d] = fraction(clamp(+v || 4, 1 / MAX_DIV, MAX_BEATS));
  return a / d;
}
/** What a shape remembers of itself in another metre (change-metre.js). */
export const kept = ({ hits, nudge, beats, swing, walk, metre }) => ({ hits, nudge, beats, swing, walk, metre });
function cleanWas(was) {
  if (!Array.isArray(was?.all) || !was.all.length) return {};
  const all = was.all.slice(0, 8).map(e => kept(cleanShape({ ...e, bars: 0, metre: { ...e?.metre, was: 0 } })));
  return { was: { hits: String(was.hits), nudge: { ...was.nudge }, swing: +was.swing || 0, walk: +was.walk || 0, all } };
}
function cleanMetre(m) {
  const groups = Array.isArray(m?.groups) ? m.groups.slice() : [], per = +m?.per, note = int(m?.note, 0, 4 * MAX_DIV, 0);
  const counted = note ? per > 0 && per <= 1.5 * MAX_DIV : NOTE[per];
  if (!counted || !groups.length || !groups.every(g => Number.isInteger(g) && g > 0) || total(groups) > MAX_COUNTS) return;
  return { groups, per, ...note && { note }, ...cleanWas(m.was) };
}
/** The bars of a loop, if they add up. */
function cleanBars(bars, n) {
  if (!Array.isArray(bars) || bars.length < 2 || bars.length > MAX_BARS) return;
  const all = bars.map(b => ({ n: int(b?.n, 1, MAX_STEPS, 0), beats: cleanBeats(b?.beats), metre: cleanMetre(b?.metre) }));
  const beats = total(all.map(b => b.beats));
  const addUp = total(all.map(b => b.n)) === n && all.every(b => b.metre && whole(b.beats * b.metre.per / total(b.metre.groups)));
  if (addUp && beats <= MAX_BEATS && Math.abs(cleanBeats(beats) - beats) < 1e-6) return all;
}
function cleanNudge(nudge, hits) {
  const clean = {};
  for (const [i, v] of Object.entries(nudge || {}))
    if (+i < hits.length && hits[i] > 0 && Math.abs(+v) >= .01) clean[+i] = clamp(Math.round(+v * 1000) / 1000, -.5, .5);
  return clean;
}
/** The shape as it was before its end was first pulled (lengthen.js). */
function cleanFrom(from) {
  if (!from?.of) return {};
  const { hits, nudge, beats, bars, metre } = cleanShape({ ...from, from: 0, nudge: 0 });
  return { from: { of: String(from.of), ...from.tight && { tight: int(from.tight, 1, MAX_STEPS, 1) }, hits, nudge, beats, ...bars ? { bars } : { metre } } };
}
export function cleanShape(s) {
  s ??= {};
  const hits = String(s.hits ?? '').replace(/[^0-3]/g, '').slice(0, MAX_STEPS) || '2000', n = hits.length;
  // Up to 1.08 a loop could be measured in steps, `div` of them to a beat. Threes in whole beats were shown as 6/8, 9/8 and the like, and still are
  const div = s.by === 'step' && int(s.div, 1, MAX_DIV, 4), T = n / div, inThrees = div && div % 3 === 0 && Number.isInteger(T) && T <= 7;
  const metre = cleanMetre(s.metre) || (inThrees ? { groups: Array(T).fill(3), per: 3 } : undefined);
  const bars = cleanBars(s.bars, n);
  return {
    snd: SOUNDS.includes(s.snd) ? s.snd : 'tick',
    hits,
    nudge: cleanNudge(s.nudge, hits),
    beats: bars ? cleanBeats(total(bars.map(b => b.beats))) : cleanBeats(div ? T : s.beats),
    swing: Number.isFinite(+s.swing) ? clamp(+s.swing, 0, .5) : 0,
    walk: int(s.walk ?? 0, 0, n - 1, 0),
    every: int(s.every ?? 1, 1, MAX_EVERY, 1),
    vol: int(s.vol ?? 80, 0, 100, 80),
    mute: !!s.mute,
    ...s.own && { own: true },
    ...s.below && s.snd === 'thud' && { below: true },
    ...cleanFrom(s.from),
    ...bars ? { bars } : metre && { metre },
  };
}
