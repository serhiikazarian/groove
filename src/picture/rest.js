/* What moves by itself while nothing plays: the string of the chosen shape stirs softly, and shapes wiggle on their feet when Play is hovered and not pressed. When, is decided in controls/pauses.js. After a press of Play they shiver until the sound is here. */
import { MAX_SHAPES } from '../music/shape.js';
import { calm } from '../page/dom.js';
import { practice } from '../state/practice.js';
import { waitsFor } from '../player/player.js';

const HUM = 2000, WIGGLE = 750, NEXT = 120;      // milliseconds; the next shape begins to wiggle a little later
/** When the string began to stir and the shapes to wiggle, when a touch stilled them, 0 if none has, and whether Play is pressed and the sound still wakes. */
export const rest = { hum: -1e9, wiggle: -1e9, stilled: 0, awaited: false };

export const humming = now => now - rest.hum < HUM && !(rest.stilled && now - rest.stilled > 250);
/** How far the string stirs, `ms` after it began. */
export const hum = (ms, now) => 5.6 * (1 - Math.exp(-ms / 180)) * Math.exp(-ms / 500 - (rest.stilled && Math.max(0, now - rest.stilled) / 50));

export const wiggling = now => now - rest.wiggle < WIGGLE + NEXT * MAX_SHAPES;
/** How far a shape leans over. It is a slant and no turn, for a circle that turns looks still. */
export function leanOf(row, now) {
  const t = (now - rest.wiggle - row * NEXT) / WIGGLE;
  if (t <= 0 || t >= 1) return shiver;
  return shiver + .3 * Math.sin(Math.PI * t) * Math.sin(6 * Math.PI * t) * Math.exp(rest.stilled && Math.min(0, rest.stilled - now) / 30);
}

const SHIVER = 125, CALM = .07;      // milliseconds of one shake; seconds before the sound in which it dies away
let shiver = 0, since = 0;
/** While the sound is on its way after a press of Play, the shapes shiver where they stand, all together, and are calm as it comes. Nothing waits for it. With a count-in there is time enough, and they stand still. Gives back whether they do. */
export function shiverOn(now) {
  const wait = rest.awaited ? 1 : waitsFor(now);
  if (wait < .005 || calm.matches || practice.countIn) since = shiver = 0;
  else {
    since ||= now;
    shiver = .2 * Math.sin((now - since) / SHIVER * 2 * Math.PI) * Math.min(1, wait / CALM);
  }
  return since > 0;
}
