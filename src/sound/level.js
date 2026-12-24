/* How loud a pattern is, by the measure of broadcasting and streaming (ITU-R BS.1770, in LUFS), and how much it is turned down if that is too much. */
import { cycleOf, hitsBetween } from '../music/time.js';
import { clamp } from '../music/numbers.js';
import { count } from '../music/shape.js';
import { ACCENT_RATE, FORCE, GAIN } from './synth.js';

/** No three seconds of a pattern are louder than this: the upper end of what the EBU recommends for streaming (R 128 s2, -20 to -16), and what the AES does for a piece of music (TD1008). */
export const LOUDEST = -16;
/** What one hit of a sound at full scale adds in this measure, its tone in Hz, and the seconds in which it falls to a third. Hits of one sound that come close together ring on in each other: they add up or cancel, as the tone has it. The tone of a thud falls, so its hits only add up when they are very close. A test measures the energies anew. */
export const RINGS = { thud: [.0281, 0, .015], knock: [.008, 392, .034], tick: [.0067, 2350, .009], clack: [.0085, 1040, .024], ding: [.0946, 1318.5, .26], hiss: [.0178, 0, .0005] };
const SPAN = 3;      // seconds that are measured at once

/** The loudest three seconds of a pattern. It is reckoned from the hits, before anything is turned down. */
export function loudness(shapes, bpm) {
  const heard = shapes.filter(s => !s.mute && s.vol), pace = bpm / 60, perSecond = heard.reduce((n, s) => n + count(s) / s.beats * pace, 0);
  const until = SPAN * pace + Math.min(cycleOf(heard), 2000 / perSecond * pace), ringing = {};
  const hits = heard.flatMap(s => hitsBetween(s, 0, until).map(h => ({ at: h.beat / pace, name: s.snd, speed: h.level === 2 ? ACCENT_RATE : 1, loud: GAIN[s.snd] * FORCE[h.level] * s.vol / 80 }))).sort((a, b) => a.at - b.at);
  let from = 0, now = 0, most = 0;
  for (const h of hits) {
    const [energy, tone, sec] = RINGS[h.name], r = ringing[h.name + h.speed] ??= { at: 0, x: 0, y: 0 }, gone = (h.at - r.at) * h.speed;
    const left = Math.exp(-gone / sec), angle = 2 * Math.PI * tone * gone, x = left * (r.x * Math.cos(angle) - r.y * Math.sin(angle)), y = left * (r.x * Math.sin(angle) + r.y * Math.cos(angle));
    h.energy = energy * h.loud * (h.loud + 2 * x);
    Object.assign(r, { at: h.at, x: x + h.loud, y });
    now += h.energy;
    while (h.at - hits[from].at >= SPAN) now -= hits[from++].energy;
    most = Math.max(most, now);
  }
  return 10 * Math.log10(most / SPAN) - .691;
}
/** What every hit of the pattern is multiplied by. Most patterns are left as they are, and none goes down by more than 30 dB, or hundreds of hits a second would not be heard at all. */
export const trim = (shapes, bpm) => clamp(10 ** ((LOUDEST - loudness(shapes, bpm)) / 20), .03, 1);
