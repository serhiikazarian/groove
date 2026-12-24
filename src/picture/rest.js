/* What moves by itself while nothing plays: the string of the chosen shape stirs softly, and shapes wiggle on their feet when Play is hovered and not pressed. When, is decided in controls/pauses.js. */
import { MAX_SHAPES } from '../music/shape.js';

const HUM = 2000, WIGGLE = 750, NEXT = 120;      // milliseconds; the next shape begins to wiggle a little later
/** When the string began to stir and the shapes to wiggle, and when a touch stilled them, 0 if none has. */
export const rest = { hum: -1e9, wiggle: -1e9, stilled: 0 };

export const humming = now => now - rest.hum < HUM && !(rest.stilled && now - rest.stilled > 250);
/** How far the string stirs, `ms` after it began. */
export const hum = (ms, now) => 5.6 * (1 - Math.exp(-ms / 180)) * Math.exp(-ms / 500 - (rest.stilled && Math.max(0, now - rest.stilled) / 50));

export const wiggling = now => now - rest.wiggle < WIGGLE + NEXT * MAX_SHAPES;
/** How far a shape leans over. It is a slant and no turn, for a circle that turns looks still. */
export function leanOf(row, now) {
  const t = (now - rest.wiggle - row * NEXT) / WIGGLE;
  if (t <= 0 || t >= 1) return 0;
  return .3 * Math.sin(Math.PI * t) * Math.sin(6 * Math.PI * t) * Math.exp(rest.stilled && Math.min(0, rest.stilled - now) / 30);
}
