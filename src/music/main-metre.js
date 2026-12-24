/* Of all metres on the board one is the main one, the thud's. The tempo's note, the count-in, Silence, the climbing tempo, the bar line and MIDI go by it. */
import { mod, total } from './numbers.js';
import { barAt, barsOf, longest, piece, pieces, swings } from './shape.js';
import { countsOf, metreOf, plainly, signsOf } from './metre.js';
import { cleanShape } from './clean-shape.js';

/** The row of the thud that leads: the main metre goes by it (the owner's choice), for the ear takes the lowest sound for the strong beat. Of several it is the top one; -1 if there is none. */
export const leadOf = shapes => shapes.findIndex(s => s.snd === 'thud');
/** From the lowest sound to the highest, by the frequencies in synth.js. */
const DEEP = ['thud', 'knock', 'clack', 'ding', 'tick', 'hiss'];
/** The rows of the shapes in the main metre, first the one that leads: the thud's. Without a thud all shapes are equal, whatever their order. What is counted then is in HANDOFF.md, "Without a thud". */
export function mainOf(shapes) {
  const lead = leadOf(shapes), rows = [...shapes.keys()];
  if (lead >= 0) {
    const sign = signsOf(shapes[lead], shapes);
    return [lead, ...rows.filter(i => i !== lead && !shapes[i].own && signsOf(shapes[i], shapes) === sign)];
  }
  const depth = i => DEEP.indexOf(shapes[i].snd), bySign = {};
  for (const i of rows.sort((a, b) => depth(a) - depth(b))) (bySign[signsOf(shapes[i], shapes)] ??= []).push(i);
  return Object.values(bySign).reduce((a, b) => b.length > a.length ? b : a);
}

/** The same shape with its metre, or those of its bars, written plainly. What it remembers of other metres stays, and every hit sounds when it did: where Swing would begin or cease with the new counts, it is put into the hits. */
function written(s) {
  const rewrite = metre => {
    const plain = metre && plainly(metre);
    return plain ? { ...plain, ...metre.was && { was: metre.was } } : metre;
  };
  const old = barsOf(s), bars = old.map(b => ({ ...b, metre: rewrite(b.metre || s.metre) }));
  if (bars.every((b, q) => b.metre === (old[q].metre || s.metre))) return s;
  const next = { ...s, ...s.bars ? { bars } : { metre: bars[0].metre } };
  if (!s.swing || old.every((b, q) => swings(s, b) === swings(s, bars[q]))) return next;
  const nudge = { ...s.nudge };
  [...s.hits].forEach((c, i) => {
    const [q, from] = barAt(s, i);
    if (c !== '0' && (i - from) % 2 && swings(s, old[q])) nudge[i] = Math.min(.5, (nudge[i] || 0) + s.swing);
  });
  for (const b of [next, ...next.bars || []])
    if (b.metre?.was) b.metre.was = { ...b.metre.was, swing: 0, ...b === next && { nudge } };
  return { ...next, nudge, swing: 0 };
}
/** A metre of one's own differs from the main one: a shape has one exactly when its signature is not the main one, and one that has come to it is in the main metre again, with its own strong beats. */
export function tied(shapes) {
  if (shapes.some(s => written(s) !== s)) shapes = shapes.map(written);
  const signs = shapes.map(s => signsOf(s, shapes)), main = signs[mainOf(shapes)[0]];
  if (shapes.every((s, i) => !s.own === (signs[i] === main))) return shapes;
  return shapes.map((s, i) => cleanShape({ ...s, own: signs[i] !== main }));
}
/** The lowest sound stands on top, as the owner wants: if there is a thud and none is on top, the first one goes there. But one that was added on the board stays where it was put, at the bottom (`below`), and leads from there. */
export function thudFirst(shapes) {
  const lead = leadOf(shapes);
  return lead < 1 || shapes[lead].below ? shapes : tied([shapes[lead], ...shapes.filter((_, i) => i !== lead)]);
}

/** The number of the loop, T beats long, that a beat falls in. A beat a rounding error short of a new loop belongs to the new one. */
export const loopAt = (T, beat) => Math.floor(beat / T + 1e-9);
/** How long the loop of the main metre is, in beats: of the shapes in it, that of the longest. */
export const mainLoop = shapes => longest(mainOf(shapes).map(i => shapes[i]));
/** The shape that leads in the main metre, and the metre of its first bar. */
export const mainShape = shapes => shapes[mainOf(shapes)[0]];
export const mainMetre = shapes => metreOf(shapes, piece(mainShape(shapes), 0));
/** How long each bar of the main metre is, in beats, in the order in which they come round. */
export const barsIn = shapes => pieces(mainShape(shapes)).flatMap(p => {
  const metre = metreOf(shapes, p);
  return metre.top ? Array(metre.bars).fill(metre.top * metre.unit) : p.beats;
});
/** When bar n begins, by the lengths of the bars. */
export const barStart = (bars, n) => Math.floor(n / bars.length) * total(bars) + total(bars.slice(0, mod(n, bars.length)));
/** Which bar a beat is in. */
export function barOf(bars, beat) {
  const T = total(bars), k = loopAt(T, beat), at = beat - k * T + 1e-9;
  let n = 0, from = 0;
  while (n < bars.length - 1 && at >= from + bars[n]) from += bars[n++];
  return k * bars.length + n;
}

/* For practice: a bar counted before the start, and a tempo that climbs. */
/** The count before the first beat: the first bar of the main metre so many times, with its strong beats, in beats below zero. */
export function countIn(shapes, times) {
  const metre = mainMetre(shapes), [T] = barsIn(shapes), counts = countsOf({ ...metre, bars: 1 });
  const levels = { 0: 3, .5: 4, 1: 1, 2: 2 };      // by how strong the count is: soft, a weak beat of 12/8, a hit, an accent
  return Array.from({ length: times }, (_, b) => counts.map(c => ({ beat: c.at + (b - times) * T, level: levels[c.force] }))).flat();
}
/** The next rise of the tempo after a beat: `by` more every so many bars, counted from bar `from`, where it was `bpm`, and never past the goal. */
export function nextRise({ bars, from, bpm, by, every, goal }, beat) {
  const k = Math.max(0, Math.floor((barOf(bars, beat) - from) / every) + 1);      // never before the bar it is counted from, or what has been played already would get another tempo
  return { beat: barStart(bars, from + k * every), bpm: Math.min(goal, bpm + k * by) };
}
