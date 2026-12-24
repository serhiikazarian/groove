/* A pattern: { bpm, shapes, asked }. How it is cleaned, how it opens, and how it goes into a link. */
import { clamp } from './numbers.js';
import { MAX_DIV, MAX_SHAPES, SOUNDS } from './shape.js';
import { settle } from './metre.js';
import { cleanShape } from './clean-shape.js';
import { thudFirst, tied } from './main-metre.js';

export const cleanBpm = v => Number.isFinite(+v) && +v ? clamp(Math.round(+v * 100) / 100, 20, 300) : 96;
/** `asked`, beside `bpm`: [88, 1], the tempo before a change of metre rounded it, and how many of its notes are in a beat. */
export function cleanGroove(g) {
  g ??= {};
  const shapes = (Array.isArray(g.shapes) ? g.shapes : []).slice(0, MAX_SHAPES).map(cleanShape);
  const [bpm, k] = Array.isArray(g.asked) ? g.asked : [];
  return { bpm: cleanBpm(g.bpm), ...k > 0 && k < 99 && { asked: [cleanBpm(bpm), k] }, shapes: shapes.length ? tied(shapes) : [cleanShape({ hits: '2111' })] };
}
/** A pattern from storage, a link or the saved ones, as it is shown. `tied` once more, for a metre that has only now been worked out may have a plainer signature too. */
export const opened = g => ({ ...g, shapes: thudFirst(tied(settle(g.shapes))) });

/* The format of a link is public: links that people have sent depend on it. It may only be extended at the end of a row.
   The length of a loop is a number of beats or, below zero, of steps in a beat, as it was before lengths could be broken numbers.
   The metre is there only if chosen by hand; a note of its own number is below zero, after the groups. Where the metre changes, 0 stands in its place, and after it the bars: steps, beats, metre. Then 1 if the shape has a metre of its own, and last 1 if it is a thud that stays `below`. */
function packLength(s) {
  const div = +(s.hits.length / s.beats).toFixed(6);
  return Number.isInteger(s.beats) || !Number.isInteger(div) || div > MAX_DIV ? s.beats : -div;
}
const packMetre = m => [m.per, ...m.groups, ...m.note ? [-m.note] : []];
const openMetre = ([per, ...rest]) => ({ per, groups: rest.filter(g => !(g < 0)), note: -Math.min(0, rest.at(-1) ?? per) });
function packShape(s) {
  const row = [SOUNDS.indexOf(s.snd), s.hits, packLength(s), s.vol, +s.mute, s.swing, s.walk, s.every, s.nudge];
  if (s.bars) row.push(0, s.bars.map(b => [b.n, b.beats, packMetre(b.metre)]));
  else if (s.metre || s.own || s.below) row.push(s.metre ? packMetre(s.metre) : 0);
  if (s.own || s.below) row.push(...s.bars ? [] : [0], +!!s.own);
  if (s.below) row.push(1);
  return row;
}
const openShape = ([snd, hits, len, vol, mute, swing, walk, every, nudge, metre, bars, own, below]) => ({
  snd: SOUNDS[snd], hits, ...len < 0 ? { by: 'step', div: -len } : { beats: len }, vol, mute, swing, walk, every, nudge, own, below,
  ...Array.isArray(metre) && { metre: openMetre(metre) },
  ...Array.isArray(bars) && { bars: bars.map(([n, beats, m]) => ({ n, beats, metre: openMetre(m) })) },
});
export const pack = g => btoa(JSON.stringify([g.bpm, ...g.shapes.map(packShape)])).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
export function unpack(link) {
  const [bpm, ...rows] = JSON.parse(atob(link.replace(/-/g, '+').replace(/_/g, '/')));
  return cleanGroove({ bpm, shapes: rows.map(openShape) });
}
