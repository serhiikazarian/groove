/* What tells of the longer way while it plays: the ring round Play, and the word of drift by the name of a shape. */
import { clamp, smooth } from '../music/numbers.js';
import { longest } from '../music/shape.js';
import { loopAt } from '../music/main-metre.js';
import { cycleOf } from '../music/time.js';
import { $, calm, laneOf } from '../page/dom.js';
import { pattern } from '../state/state.js';
import { bpmNow, playing } from '../player/player.js';
import { view } from '../picture/view.js';

const appear = t => smooth(clamp(t, 0, 1));
/** How much of the full cycle has gone by, on the ring round Play. Gives back how far the repeat signs smile: for a second and a half after all shapes have met, unless they meet too often for a joke. */
export function fillRing(beat) {
  const button = $('play'), cycle = cycleOf(pattern.shapes), isLong = cycle < Infinity && cycle > longest(pattern.shapes) + 1e-6, loop = loopAt(cycle, beat);
  const gone = Math.max(0, beat - loop * cycle), seconds = 60 / bpmNow();      // to a beat
  const t = isLong && playing && loop > 0 && !calm.matches ? gone * seconds : 9;      // seconds since they met
  button.classList.toggle('long', isLong);
  const set = (name, v) => { if (button[name] !== v) button.style.setProperty(name, button[name] = v); };
  set('--gone', isLong && playing ? (gone / cycle).toFixed(3) : 0);
  set('--flare', t < 3 ? Math.exp(-t / .35).toFixed(3) : 0);
  return cycle * seconds < 8 ? 0 : appear(t / .2) * (1 - appear((t - 1.2) / .3));
}

/** Exactly when the hits move, the letters of the word start to the left one after another, as the marks do, and settle back. In a short loop they are quicker. Where motion is unwelcome the word dims for a moment instead. */
export function nudgeWord(row, quick = 1) {
  const still = calm.matches, steps = still ? { opacity: [1, .35, 1] } : [
    { transform: 'none', easing: 'cubic-bezier(.3, 0, .3, 1)' },
    { transform: 'translateX(-3.6px) skewX(9deg)', offset: .3, easing: 'cubic-bezier(.4, 0, .4, 1)' },
    { transform: 'translateX(.6px)', offset: .75, easing: 'ease-out' },
    { transform: 'none' },
  ];
  laneOf(row)?.querySelectorAll('.slip i').forEach((letter, i) => letter.animate(steps, { duration: 760 * quick, delay: still ? 0 : 45 * quick * i }));
}
/** Tells when a drifting shape has just gone on to its next place. */
export function noteDrift(row, beat) {
  const s = pattern.shapes[row], lane = view.lanes[row], stays = s.every * s.beats, turn = loopAt(stays, beat), was = lane.turn;
  lane.turn = turn;
  if (was != null && turn === was + 1) nudgeWord(row, Math.min(1, stays * 60 / bpmNow() / 1.4));
}
