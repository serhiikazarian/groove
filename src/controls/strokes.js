/* The strokes of the count: one that is pressed makes its beat strong. It answers only on purpose: to a mouse with Shift, to a finger that rests on it, to keys and screen readers. */
import { mod } from '../music/numbers.js';
import { isMouse, listen, rowOf, tracks } from '../page/dom.js';
import { hideToast, toast } from '../page/toast.js';
import { words } from '../page/words.js';
import { choose, chooseBar, chosen, current, isLed, mainRows } from '../state/state.js';
import { setAlone, shareCount, strengthen } from '../editing/metre-by-hand.js';
import { hand } from '../picture/marks.js';
import { view } from '../picture/view.js';
import { isFixed } from '../board/buttons.js';
import { hideMetre } from './metre-window.js';

const sayWhyFixed = b => toast(words.fixed[+(b.dataset.n > 1)], b);
function press(b) {
  if (isFixed(b)) return sayWhyFixed(b);
  hideMetre();
  const row = rowOf(b), { n, q } = view.lanes[row].scale[[...b.parentNode.children].indexOf(b)], main = mainRows();
  const isAlone = !isLed() || !main.includes(row), isOther = isAlone ? chosen !== row : !main.includes(chosen) || !shareCount(chosen, row, q);
  setAlone(isAlone);
  if (isOther) choose(row);
  if (current().bars) chooseBar(q);
  else if (isOther) chooseBar(0);
  strengthen(n);
}

const REST = 450;      // milliseconds a finger rests on it
let resting;
/** Any of these events ends the rest of a finger; `fn` gets the stroke that the event is on, if it is on one. */
const onStroke = (events, fn) => listen(tracks, events, e => {
  clearTimeout(resting);
  const b = e.target.closest('.count');
  if (b) fn?.(b, e);
});
onStroke('click', (b, e) => { if (e.shiftKey || !e.detail) press(b); });
onStroke('contextmenu', (b, e) => e.preventDefault());
onStroke('pointerup pointercancel');
onStroke('pointerdown', (b, e) => { if (!isMouse(e) && !e.shiftKey) resting = setTimeout(press, REST, b); });

let told;
/** With Shift the strokes come to light, and one that cannot be changed says why as soon as the pointer is on it. */
listen(window, 'keydown keyup pointermove blur', e => {
  tracks.classList.toggle('shift', !!e.shiftKey);
  const b = e.shiftKey && !hand.grab && document.querySelector('.count[aria-disabled=true]:hover');
  if (b && b !== told) sayWhyFixed(b);
  else if (told && !b) hideToast();
  told = b;
});
listen(tracks, 'keydown', e => {
  const b = e.target.closest('.count'), way = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
  if (!b || !way) return;
  e.preventDefault();
  e.stopPropagation();
  const all = [...b.parentNode.children].filter(b => !isFixed(b)), next = all[mod(all.indexOf(b) + way, all.length)];
  for (const other of all) other.tabIndex = other === next ? 0 : -1;
  next?.focus();      // there is none where all are fixed
});
