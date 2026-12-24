/* Small arithmetic that everything else is built on. */

export const clamp = (v, low, high) => Math.min(high, Math.max(low, v));
/** The remainder, never below zero. */
export const mod = (a, n) => ((a % n) + n) % n;
/** From 0 to 1, slowly at both ends. */
export const smooth = t => t * t * (3 - 2 * t);
export const total = list => list.reduce((a, b) => a + b, 0);
/** Whether a number is whole, but for a rounding error. */
export const whole = v => Number.isInteger(+v.toFixed(6));
/** In thousandths, so that places and lengths can be told apart whatever the rounding errors. */
export const thousandths = v => Math.round(v * 1e3);
/** Whether a number is a power of two: an ordinary note, and no part of a tuplet. */
export const powerOfTwo = v => Number.isInteger(Math.log2(v));
export const greatestDivisor = (a, b) => {
  while (b) [a, b] = [b, a % b];
  return a;
};

const MAX_PARTS = 12;
/** A length in beats as a fraction, so that lengths can be compared exactly. */
export function fraction(v) {
  let parts = 1;
  while (parts < MAX_PARTS && Math.abs(v * parts - Math.round(v * parts)) > 1e-6) parts++;
  return [Math.round(v * parts), parts];
}
