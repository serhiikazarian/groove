import { clamp } from '../music/numbers.js';
import { $, gutter } from './dom.js';

let timer;
/** A few words at the foot of the page, or right above the element they are about. They are shown anew each time, so that they lie above an open window. */
export function toast(message, about) {
  const e = $('toast');
  e.textContent = $('live').textContent = message;
  e.hidePopover();
  e.style = '';
  e.showPopover();
  e.classList.add('on');
  if (about) {
    const r = about.getBoundingClientRect(), half = e.offsetWidth / 2 + gutter(), x = clamp((r.left + r.right) / 2, half, innerWidth - half);
    e.style.inset = `${Math.max(8, r.top - e.offsetHeight - 6)}px auto auto ${x}px`;
  }
  clearTimeout(timer);
  timer = setTimeout(hideToast, 2600);
}
export const hideToast = () => $('toast').classList.remove('on');
