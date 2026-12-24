import { clamp, powerOfTwo } from '../music/numbers.js';
import { pieces } from '../music/shape.js';
import { metreOf } from '../music/metre.js';
import { mainOf } from '../music/main-metre.js';
import { beatNote, tempoNote } from '../music/notes.js';
import { hitsBetween } from '../music/time.js';
import { FORCE } from './synth.js';

/** The drums of General MIDI that come nearest. */
const NOTES = { thud: 36, knock: 37, tick: 42, clack: 76, ding: 53, hiss: 70 };
const TICKS = 960;      // in a quarter

const letters = s => [...s].map(c => c.charCodeAt(0));
const u16 = n => [n >> 8, n & 255], u32 = n => [n >>> 24, n >>> 16 & 255, n >>> 8 & 255, n & 255];
/** A length as MIDI writes it, seven bits to a byte. */
function varLength(n) {
  const bytes = [n & 127];
  while (n >>= 7) bytes.unshift(n & 127 | 128);
  return bytes;
}
/** A track of events [tick, order within a tick, bytes]. */
function track(events, end) {
  events.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const bytes = [];
  let at = 0;
  for (const [tick, , data] of events) {
    bytes.push(...varLength(tick - at), ...data);
    at = tick;
  }
  bytes.push(...varLength(end - at), 255, 47, 0);
  return [...letters('MTrk'), ...u32(bytes.length), ...bytes];
}
/** The signatures of the main metre, where they change. A lower number like 20 cannot be written. */
function signatures(shapes, beats, ticks) {
  const metres = pieces(shapes[mainOf(shapes)[0]]).map(p => metreOf(shapes, p)), events = [];
  if (!metres.every(m => powerOfTwo(m.bottom))) return events;
  for (let t = 0; t < (metres.length > 1 ? beats : 1e-6);) for (const m of metres) {
    if (t < beats) events.push([Math.round(t * ticks), 0, [255, 88, 4, m.top, Math.log2(m.bottom), 24 * beatNote(m), 8]]);
    t += m.top * m.unit * m.bars;
  }
  return events;
}
/** In a file a beat is written as the note it is, and the main metre is written down, so that 17/16 opens as 17/16 also with 4/4 beside it: a file without one is read as 4/4. */
export function midiFile(shapes, bpm, beats) {
  const { beat } = tempoNote(shapes), ticks = beat * TICKS, end = Math.round(beats * ticks), us = Math.round(6e7 / bpm / beat);
  const tracks = [track([[0, 0, [255, 81, 3, us >> 16 & 255, us >> 8 & 255, us & 255]], ...signatures(shapes, beats, ticks)], end)];
  const heard = shapes.filter(s => !s.mute && s.vol).map(s => ({ s, hits: hitsBetween(s, 0, beats).map(h => [Math.min(end - 1, Math.round(h.beat * ticks)), h.level]) }));
  for (const { s, hits } of heard) {
    const note = NOTES[s.snd], events = [[0, 0, [255, 3, s.snd.length, ...letters(s.snd)]]];
    // a note ends before the next one of the same sound begins, or its end would cut that one short; two a single tick apart, some half a thousandth of a second, count as one
    const all = [...new Set(heard.filter(o => o.s.snd === s.snd).flatMap(o => o.hits.map(h => h[0])))].sort((a, b) => a - b);
    const next = new Map(all.map((t, i) => [t, all.slice(i + 1, i + 3).find(u => u > t + 1) ?? end]));
    for (const [t, level] of hits) events.push(
      [t, 2, [0x99, note, clamp(Math.round(126 * FORCE[level] * s.vol / 80), 1, 127)]],
      [Math.max(t + 1, Math.min(t + 40, next.get(t) - 1)), 1, [0x89, note, 0]]);
    tracks.push(track(events, end));
  }
  return new Uint8Array([...letters('MThd'), ...u32(6), ...u16(1), ...u16(tracks.length), ...u16(TICKS), ...tracks.flat()]);
}
