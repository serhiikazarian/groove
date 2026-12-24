/* Every change of the pattern goes through `edit`. That is what makes it undoable, checked, saved and drawn. */
import { clamp } from '../music/numbers.js';
import { cleanShape } from '../music/clean-shape.js';
import { cleanBpm } from '../music/pattern.js';
import { leadOf, thudFirst, tied } from '../music/main-metre.js';
import { bell } from '../page/dom.js';
import { busy, choose, chosen, held, pattern, release, setPattern } from '../state/state.js';
import { climbs } from '../state/practice.js';
import { nearest, pace } from '../player/pace.js';
import { bpmBooked, climbByNewMetre, landed, playAt, playing, pump, unbook } from '../player/player.js';

/** Rings when the pattern, or what is chosen in it, has changed: then it is remembered and drawn (main.js). */
export const patternChanged = bell();

/* ---------- Undo ---------- */
const MOST = 200, PAUSE = 900;      // steps kept; milliseconds after which the same key is a new step
/** Patterns as text, each with the shape that was chosen: those before now, and those that Undo has taken back. */
export const past = [], future = [];
/** What the last change was. */
export let lastKey = '';
let lastAt = 0;
/** The next change is a step of its own, also with the same key. */
export const endStep = () => { lastKey = ''; };
/** A movement that lasts longer than the pause is still one step. */
export function keepStep(key) { if (key === lastKey) lastAt = performance.now(); }
/** Takes back the last step if it has come to nothing, as when an end was pulled there and back. */
export function dropEmptyStep() {
  if (past.at(-1)?.[0] !== JSON.stringify(pattern)) return false;
  past.pop();
  return true;
}

/** `key` says what is changed: quick repeats with the same one count as one step. */
export function edit(key, fn) {
  if (held && !busy.pulling && !busy.metre && !key.startsWith('end')) free();
  const now = performance.now(), before = JSON.stringify(pattern), row = chosen;
  unbook();
  fn();
  pattern.shapes = pattern.shapes.map(cleanShape);
  pattern.bpm = cleanBpm(pattern.bpm);
  putThudFirst();
  if (JSON.stringify(pattern) !== before) {
    if (held ? !held.saved : key !== lastKey || now - lastAt > PAUSE) {
      past.push([before, row]);
      if (past.length > MOST) past.shift();
    }
    future.length = 0;
    lastKey = key;
    lastAt = now;
    if (held) held.saved = true;
  }
  changed();
}
/** The chosen shape stays chosen. */
function putThudFirst() {
  const next = thudFirst(pattern.shapes);
  if (next === pattern.shapes) return;
  const lead = leadOf(pattern.shapes);
  choose(chosen === lead ? 0 : chosen < lead ? chosen + 1 : chosen);
  landed.length = 0;
  paced(() => { pattern.shapes = next; });
}
function travel(from, to) {
  if (!from.length) return;
  free();
  to.push([JSON.stringify(pattern), chosen]);
  unbook();
  const { bpm } = pattern, order = () => pattern.shapes.map(s => s.snd).join(), was = order(), [then, row] = from.pop();
  setPattern(JSON.parse(then));
  if (order() !== was) choose(row);      // where the sounds stand otherwise than now, the shape that was chosen then is chosen again
  endStep();
  if (pattern.bpm !== bpm) setBpm(pattern.bpm);
  changed();
}
export const undo = () => travel(past, future);
export const redo = () => travel(future, past);

export function changed() {
  if (!busy.metre && !held) tie();
  choose(clamp(chosen, 0, pattern.shapes.length - 1));
  climbByNewMetre();
  pump();
  patternChanged();
}
/** Shapes that all share one metre belong together again (`tied`). It is no change of its own for Undo. */
function tie() {
  const next = tied(pattern.shapes);
  if (next === pattern.shapes) return;
  unbook();
  paced(() => { pattern.shapes = next; });
}
/** The end of a track has been let go, so the new main metre is chosen. */
export function free() {
  if (!held) return;
  clearTimeout(held.timer);
  unbook();
  paced(() => {
    release();
    pattern.shapes = tied(pattern.shapes);
  });
  endStep();
  changed();
}

/* ---------- Tempo ---------- */
/** A tempo set by hand is the pattern's own from then on, and a climb starts anew from it. */
export function setBpm(v) {
  pattern.bpm = cleanBpm(v);
  playAt(pattern.bpm);
}
/** By the number that is shown. A tap of + or − (`by`) goes to the next whole one. */
export const setTempo = (v, by = 0) => edit('bpm', () => {
  delete pattern.asked;
  setBpm((by > 0 ? Math.floor(v) : by < 0 ? Math.ceil(v) : v) / pace());
});
/** A change that may give the tempo another note, as a new metre does. The number goes to the nearest whole one, and the speed with it.
    `asked` is the tempo set by hand and its note, so that coming back to that note brings back exactly that tempo. A tempo that has climbed stays as high as it is. */
function paced(fn) {
  const was = pace(), high = climbs() && playing ? bpmBooked() : 0, hasClimbed = high > pattern.bpm + .01;
  fn();
  const now = pace(), [bpm, then] = pattern.asked || [pattern.bpm, was], same = (a, b) => Math.abs(a - b) < 1e-9;
  if (same(now, was)) return;
  if (same(now, then)) {
    delete pattern.asked;
    setBpm(bpm);
  } else {
    pattern.asked = [bpm, then];
    setBpm(nearest(bpm));
  }
  if (hasClimbed) playAt(Math.max(pattern.bpm, nearest(high)));
}
export const metred = (key, fn) => edit(key, () => paced(fn));
/** A key that no other change has, so that this one is a step by itself. */
export const once = key => key + performance.now();
