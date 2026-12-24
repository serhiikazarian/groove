/* What is for practice. It belongs to the practice and not to the pattern: links, saved patterns, MIDI and WAV know nothing of it. */
import { store } from '../page/storage.js';

/** Loops loud, loops silent. */
export const SILENCES = [[1, 0], [3, 1], [2, 2], [1, 1], [1, 3]];
/** The tempo rises by so much, every so many bars. */
export const CLIMBS = [[0, 0], [1, 1], [2, 4], [5, 4], [5, 8], [10, 8]];
/** Only the count-in is remembered. The others are off at every visit: Silence left on from last time looked as if the sound were broken. `goal` is up to where the tempo climbs, 0 until it is set by hand. */
export const practice = { silence: SILENCES[0], climb: CLIMBS[0], goal: 0, countIn: [0, 1, 2].find(n => n === store.get('lead')) ?? 0 };
/** Whether the tempo climbs. */
export const climbs = () => practice.climb[0] > 0;
