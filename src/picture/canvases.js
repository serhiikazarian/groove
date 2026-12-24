/* Two canvases lie over one another: on the one behind is what stands still, on the one in front what moves. Both are decoration. The buttons between them do the work, for mouse, keys and screen readers. */
import { $ } from '../page/dom.js';
import { view } from './view.js';

export const back = $('floor').getContext('2d'), front = $('air').getContext('2d');

/** Makes a canvas so large, in points, and as sharp as the screen. */
export function fit(c, wide, high) {
  const dpr = Math.min(3, devicePixelRatio || 1), across = Math.round(wide * dpr), down = Math.round(high * dpr), { canvas } = c;
  if (canvas.width !== across || canvas.height !== down) {
    canvas.width = across;
    canvas.height = down;
  }
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  return dpr;
}

let draw, asked = 0;
/** What draws one picture is told once (board/frame.js), so that whoever changes something only has to ask for it. */
export const drawWith = fn => { draw = fn; };
export function wake() {
  asked ||= requestAnimationFrame(now => {
    asked = 0;
    draw(now);
  });
}
/** The floor has to be drawn again. */
export const redraw = () => { view.drawn = ''; };
