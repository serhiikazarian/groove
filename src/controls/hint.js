/* A short hint at something in a window or the panel: with a mouse after a second on it, with a finger after resting on it. */
import { isMouse, listen } from '../page/dom.js';

/** `box` is what a mouse rests on, `word` what a finger does. */
export function hintAt(box, word, hint) {
  let timer;
  const show = (on, ms) => {
    clearTimeout(timer);
    timer = setTimeout(() => hint.classList.toggle('on', on), ms);
  };
  listen(box, 'pointerenter', e => { if (isMouse(e)) show(true, 1000); });
  listen(box, 'pointerleave', e => { if (isMouse(e)) show(false, 0); });
  listen(word, 'pointerdown', e => { if (!isMouse(e)) show(true, 450); });
  listen(word, 'pointerup pointercancel', e => { if (!isMouse(e)) show(false, hint.matches('.on') ? 2500 : 0); });
  listen(word, 'contextmenu', e => e.preventDefault());
}
