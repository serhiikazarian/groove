/* The colours are kept in the styles, for a light and a dark page, and read from there. */
import { SOUNDS } from '../music/shape.js';
import { make } from '../page/dom.js';
import { front } from './canvases.js';
import { view } from './view.js';

export const colors = {};
export function readColors() {
  const names = [...SOUNDS, 'ink', 'muted', 'ground', 'halo'], box = make('div');
  for (const name of names) box.append(make('i', { style: `color:var(--${name})` }));
  document.body.append(box);
  names.forEach((name, i) => { colors[name] = getComputedStyle(box.children[i]).color; });
  box.remove();
}
/** The same colour, seen through. */
export const sheer = (color, a) => color.replace(/rgba?\(([^,]+),([^,]+),([^,)]+).*/, `rgba($1,$2,$3,${a})`);
/** How strongly an arch is coloured; yellow is the palest. */
export const veilOf = snd => snd === 'tick' ? .5 : .34;
/** The colour along a floor. It starts cleanly on the first beat, with nothing before it, and is gone exactly where the loop ends, or down to `keep`: anything drawn further looks like more track. The fade is shorter than a step, so that a hit on the last one keeps its arch.
    It is kept with the lane, for it is the same in every picture. */
export function fading(lane, color, keep = 0) {
  const { wide, fade, dyes } = lane, { x0 } = view;
  return dyes[color + keep] ??= (() => {
    const dye = front.createLinearGradient(x0, 0, x0 + wide, 0);
    dye.addColorStop(0, color);
    dye.addColorStop(1 - fade / wide, color);
    dye.addColorStop(1, sheer(color, keep));
    return dye;
  })();
}
