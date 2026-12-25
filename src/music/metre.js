/* Metre. The loop of a shape is its bar, or a few bars, so every shape has a time signature of its own; shapes that share a loop share it.
   The arithmetic alone does not say whether ten eighths are 5/4 or 3+2+2+3, so the hits are asked: groups begin where they fall. */
import { fraction, total, whole } from './numbers.js';
import { MAX_COUNTS, allBars, piece, pieces } from './shape.js';

/** Which note a count is, by how many of them make a beat. The beat is a quarter; where it falls into three eighths it is a dotted quarter. */
export const NOTE = { .5: 2, 1: 4, 2: 8, 4: 16, 8: 32, .75: 2, 1.5: 4, 3: 8, 6: 16, 12: 32 };
/** The lower number. Where a beat is cut into five, seven and so on, the note has a number of its own, `note`, for a whole one is cut into so many: 13/20 is thirteen steps, five to a beat. */
export const bottomOf = metre => metre.note || NOTE[metre.per];
/** Only what is stored of a metre. */
export const bareMetre = ({ groups, per, note }) => ({ groups, per, ...note && { note } });

/** On which counts the groups begin. */
export const starts = groups => groups.map((_, q) => total(groups.slice(0, q)));
/** Groups of a beat each, and what is left over; a single count joins the group before it. */
export function byBeats(top, per) {
  const groups = Array(Math.floor(top / per)).fill(per), rest = top % per;
  if (rest === 1 && groups.length) groups[groups.length - 1]++;
  else if (rest) groups.push(rest);
  return groups;
}
/** How a bar is grouped when nothing tells: threes if they fit, otherwise twos with one three.
    An even number of eighths begins with two threes, or 8/8 would be 4/4, 10/8 5/4 and 14/8 7/4; sixteenths go by four, but five and seven are too short for that. */
export function usual(top, bottom) {
  if (top < 4) return [top];
  if (top % 3 === 0) return Array(top / 3).fill(3);
  if (bottom === 8 && top > 7 && top % 2 === 0) return [3, 3, ...Array(top / 2 - 3).fill(2)];
  if ((bottom === 16 || bottom === 32) && (top > 8 || top % 4 === 0)) return byBeats(top, 4);
  const twos = Array((top >> 1) - top % 2).fill(2);
  if (top % 2 === 0) return twos;
  return bottom > 4 ? [...twos, 3] : [3, ...twos];
}

/** n counts split into parts so that the groups begin on what is worth most. The part named first wins a tie. */
export function split(n, parts, worth) {
  const best = Array(n + 1).fill(null);
  best[n] = { score: 0, groups: [] };
  for (let i = n - 1; i >= 0; i--) for (const part of parts) {
    const rest = best[i + part], score = rest && rest.score + worth(i);
    if (rest && !(best[i]?.score >= score)) best[i] = { score, groups: [part, ...rest.groups] };
  }
  return best[0] || { score: 0, groups: [n] };
}
/** How much rows of digits ask for a group to begin at a place. A row with a hit everywhere tells it only by its accents, so it is heard only when there is no other. */
export function asks(rows) {
  const gaps = rows.filter(row => /0/.test(row) && /[^0]/.test(row)), heard = gaps.length ? gaps : rows;
  const worth = heard.map(row => gaps.length ? [-1, 2, 3, 0] : /3/.test(row) ? [-1, 2, 3, -1] : [-1, -.5, 3, -1]);
  return i => heard.reduce((sum, row, q) => sum + worth[q][row[i]], 0);
}
/** The digits on the counts of a loop that has so many of them, for every shape that has a step on each. */
export const onCounts = (shapes, counts) => shapes.filter(s => s.hits.length % counts === 0)
  .map(s => [...s.hits].filter((_, i) => i % (s.hits.length / counts) === 0).join(''));

/** The metre chosen by hand, if the loop is a whole number of its bars. */
export function givenMetre(s) {
  const { groups, per, note } = s.metre || {};
  if (!groups) return null;
  const top = total(groups), bars = s.beats * per / top;
  return whole(bars) ? { top, bottom: bottomOf(s.metre), per, note, unit: 1 / per, groups, bars: Math.round(bars) } : null;
}
/** How many eighths make a beat, 2 or 3. It is one answer for the whole board, so that an eighth is equally long in every signature and they can be compared. */
export function eighths(shapes) {
  const bars = allBars(shapes);
  const parts = bars.filter(s => !s.metre?.note).map(s => fraction(s.beats)[1]);
  const given = bars.find(s => givenMetre(s) && (!s.metre.note || !parts.length));      // twelfths alone tell it too
  if (given) return 4 * given.metre.per / bottomOf(given.metre) === 1.5 ? 3 : 2;
  return parts.some(d => d % 3 === 0) && !parts.some(d => d % 3 && d % 2 === 0) ? 3 : 2;
}

/** Too long for one bar, it is several bars of a shorter shape, if one goes in evenly. */
function inBarsOfAnother(all, beats) {
  const [inner] = all.filter(o => o.beats >= 2 && o.beats <= 7 && whole(beats / o.beats)).sort((a, b) => b.beats - a.beats);
  const metre = inner && metreOf(all, inner);
  if (metre?.top) return { ...metre, bars: metre.bars * Math.round(beats / inner.beats) };
}
/** No ordinary note measures it: a beat is cut into `per` counts, or there is no signature at all. */
function inOtherNotes(T, isInThrees) {
  const [top, per] = fraction(T);
  if (isInThrees || top > MAX_COUNTS) return { unit: 1, groups: [Math.ceil(T)], bars: 1 };
  return { top, bottom: 4 * per, per, note: 4 * per, unit: 1 / per, groups: byBeats(top, per), bars: 1 };
}
/** The time signature of a shape: { top, bottom, per: counts in a beat, unit: beats in a count, groups: counts in each, bars: how many of them in the loop }.
    It depends on the length of the loop and on the hits of all shapes that share it, so these always have the same.
    Where even such notes do not fit it has none: then only the beats are counted, the last perhaps unfinished. */
export function metreOf(shapes, s) {
  const all = allBars(shapes), first = piece(s, 0), { beats } = first;
  const same = all.filter(o => Math.abs(o.beats - beats) < 1e-9);
  const given = givenMetre(first) || same.map(givenMetre).find(Boolean);
  if (given) return given;
  const several = beats > 7 && inBarsOfAnother(all, beats);
  if (several) return several;
  const isRound = Number.isInteger(beats);
  const T = isRound && beats > 7 ? [4, 3, 5, 7].find(b => beats % b === 0) || beats : beats, bars = beats / T;
  const made = (per, groups) => ({ top: total(groups), bottom: NOTE[per], per, unit: 1 / per, groups, bars });
  const three = eighths(all) === 3;
  if (isRound && !three) {
    const odd = bars === 1 && unevenEighths(same, T);
    if (odd) return made(2, odd);
    const rows = bars === 1 ? onCounts(same, T) : [];
    return made(1, { 1: [1], 4: [2, 2], 6: [3, 3] }[T] || split(T, [3, 2], rows.length ? asks(rows) : () => -1).groups);
  }
  const per = (three ? [3, 6, 12] : [2, 4, 8]).find(p => whole(T * p));
  if (!per) return inOtherNotes(T, three);
  if (three && isRound) return made(per, Array(T).fill(3));
  const top = Math.round(T * per), beat = three ? 3 : per, ask = asks(onCounts(same, top));
  return made(per, split(top, three ? [3, 2] : per === 2 ? [2, 3] : [4, 3, 2], i => ask(i) + (i % beat ? 0 : .01)).groups);
}
/** The groups of T whole beats if the hits say that they are uneven eighths, such as 3+2+2+3, and not quarters. */
function unevenEighths(shapes, T) {
  if (![3, 5, 6, 7].includes(T) || !shapes.some(s => s.hits.length === 2 * T)) return;
  const quarters = shapes.filter(s => s.hits.length === T).map(s => [...s.hits].join('0') + '0');
  const ask = asks([...onCounts(shapes, 2 * T), ...quarters]);
  const odd = split(2 * T, [2, 3], i => ask(i) + (i % 2 ? 0 : .01)), plain = split(2 * T, [2], ask);
  if (odd.score > plain.score + 1) return odd.groups;
}

/** Four beats of three or four counts each, as in 12/8: like in 4/4 the third is stronger than the second and the fourth. */
const fourBeats = groups => groups.length === 4 && groups[0] > 2 && groups.every(g => g === groups[0]);
/** The counts that are strong: where the groups begin, but in 12/8 only 1 and 7, as 1 and 3 in 4/4. */
export const strongs = ({ groups }) => starts(groups).filter((_, q) => !fourBeats(groups) || q % 2 === 0);
/** Every count of the loop: its number in the bar, when it comes, and how strong it is: 2 strong, 1 relatively strong, .5 a weak beat that has counts of its own, 0 weak. */
export function countsOf({ groups, bars, top, unit }) {
  const forceAt = (q, i) => i ? 0 : !q ? 2 : fourBeats(groups) && q % 2 ? .5 : 1;
  const bar = groups.flatMap((g, q) => Array.from({ length: g }, (_, i) => forceAt(q, i)));
  return Array.from({ length: bars }, (_, b) => bar.map((force, i) => ({ force, n: i + 1, at: (b * top + i || i) * unit }))).flat();
}

/** The metre of a bar, also where no note fits: then every step is a count. */
export function metreIn(shapes, s) {
  const metre = metreOf(shapes, s), n = s.hits.length;
  return metre.top ? metre : { top: n, groups: usual(n, 64), unit: s.beats / n, bars: 1 };
}
export const signOf = m => m.top + '/' + m.bottom;
export const signsOf = (s, shapes) => pieces(s).map(p => {
  const metre = metreIn(shapes, p);
  return [signOf(metre), s.bars && metre.bars].join(':');
}).join('+');

/** The metres are worked out once and written in. So hits, steps or a shape taken away never turn 10/8 into 5/4: only choosing another metre does. */
export function settle(shapes) {
  const metres = shapes.map(s => metreOf(shapes, s));
  return shapes.map((s, i) => s.bars || givenMetre(s) || !metres[i].top ? s : { ...s, metre: bareMetre(metres[i]) });
}
/** A bar whose strong beats are those of a plainer metre is that metre: 6/8 in twos is 3/4, 8/8 in twos 4/4, 6/4 in twos 3/2, 15/20 in fives 3/4. Nothing if it is written plainly already. HANDOFF.md, "A signature says". */
export function plainly({ groups, per, note }) {
  const n = groups.length, inEach = size => groups.every(g => g === size);
  const made = (groups, by) => ({ groups, per: per / by });
  if (note) return inEach(note / 4) ? made(usual(n, 4), note / 4) : undefined;
  const bottom = NOTE[per];
  if (!inEach(2) || n < 3 || bottom < 8 && (bottom < 4 || n > 3)) return;
  if (n === 3) return made([3], 2);
  if (n === 6) return made([3], 4);
  if (n % 3) return made(usual(n, bottom / 2), 2);
  return made([...Array((n >> 1) - n % 2).fill(2), ...n % 2 ? [3] : []], 2);
}
