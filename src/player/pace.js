/* The tempo as it is shown, in the note that a musician counts. `bpm` in the pattern counts the beats that a loop is measured in; only here is one turned into the other. */
import { clamp } from '../music/numbers.js';
import { tempoNote } from '../music/notes.js';
import { cleanBpm } from '../music/pattern.js';
import { ahead, pattern } from '../state/state.js';
import { practice } from '../state/practice.js';

/** How many of the notes shown are in a beat. */
export function pace() {
  const { beat, shown } = tempoNote(ahead());
  return beat / shown;
}
export const shownAs = bpm => {
  const v = bpm * pace();
  return +v.toFixed(v < 1000 ? 1 : 0);
};
/** The tempo nearest to this one that is a whole number of the note that is counted. */
export const nearest = (bpm, k = pace()) => clamp(Math.round(bpm * k), Math.ceil(20 * k - 1e-6), Math.floor(300 * k + 1e-6)) / k;
/** Up to where it climbs. Until it is set by hand, and where the pattern is faster than that, it is some twenty more, a round number. */
export const goalBpm = () => cleanBpm(practice.goal > pattern.bpm ? nearest(practice.goal) : Math.ceil((pattern.bpm * pace() + 20) / 10) * 10 / pace());
