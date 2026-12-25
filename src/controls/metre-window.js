/* The window of the metre, and the signatures on the board that open it. */
import { clamp } from '../music/numbers.js';
import { MAX_COUNTS, barsOf } from '../music/shape.js';
import { tied } from '../music/main-metre.js';
import { $, attr, fill, gutter, isMouse, laneOf, listen, onClick, onPhone, rowOf, tracks } from '../page/dom.js';
import { words } from '../page/words.js';
import { busy, choose, chooseBar, chosen, current, currentBar, currentMetre, isLed, pattern, repaint } from '../state/state.js';
import { changed, endStep, free } from '../editing/editing.js';
import { alone, canAddBar, canBeBottom, canSetMetre, fewerBars, moreBars, setAlone, setMetre } from '../editing/metre-by-hand.js';
import { wake } from '../picture/canvases.js';
import { putIcon } from '../picture/figures.js';
import { view } from '../picture/view.js';
import { signsAt } from '../board/lanes.js';
import { makeSign, placeSigns, showSign, waver } from '../board/signs.js';
import { stepper } from './stepper.js';

const metreWindow = $('metre');
/** Steps that are no note have no lower number, and get eighths. */
const EIGHTHS = 8;

stepper('nTop', {
  label: () => words.top, get: () => currentMetre().top,
  set(v) {
    const { top, bottom } = currentMetre(), to = clamp(Math.round(v), 1, MAX_COUNTS);
    if (to !== top || !bottom) setMetre(to, bottom || EIGHTHS);
  },
  can(way) {
    if (!busy.metre) return true;
    const { top, bottom } = currentMetre(), to = top + way;
    return to >= 1 && to <= MAX_COUNTS && canSetMetre(to, bottom || EIGHTHS);
  },
});
/** The buttons go to the next of 2, 4, 8, 16, 32; any other that makes a loop we can count is typed. */
const nextBottom = (bottom, way) => !bottom ? EIGHTHS : way > 0 ? bottom * 2 : bottom / 2;
stepper('nBottom', {
  label: () => words.bottom, get: () => currentMetre().bottom,
  set(v, isTyped) {
    const { top, bottom } = currentMetre(), to = isTyped || !bottom ? Math.max(2, Math.round(v) || EIGHTHS) : nextBottom(bottom, v - bottom);
    if (canBeBottom(to) && to !== bottom) setMetre(top, to);
  },
  can(way) {
    if (!busy.metre) return true;
    const { top, bottom } = currentMetre(), to = nextBottom(bottom, way);
    return canBeBottom(to) && canSetMetre(top, to);
  },
});
const READY = ['2/4', '3/4', '4/4', '5/4', '5/8', '6/8', '7/8', '9/8', '12/8', '7/16'].map(sign => sign.split('/').map(Number));
fill($('picks'), READY.length, i => {
  const b = makeSign();
  b.setAttribute('role', 'radio');
  listen(b, 'click', () => setMetre(...READY[i]));
  return b;
});
onClick('bMore', moreBars);
onClick('bLess', fewerBars);

/** The window leaves in sight what it was opened from. In a wide one that is all the first signatures and the controls below; on a phone, the strip of the shape. */
export function placeMetre() {
  const margin = gutter(), isBeside = !onPhone() && innerWidth - view.x0 + 16 - margin >= 560;
  metreWindow.style.setProperty('--x', (isBeside ? view.x0 - 16 : margin) + 'px');
  const lane = laneOf(chosen).getBoundingClientRect(), high = metreWindow.offsetHeight, ways = [lane.bottom + 6, lane.top - 6 - high];
  const tempo = $('nBpm').getBoundingClientRect().top - 14, panel = Math.min(tempo, $('panel').getBoundingClientRect().top - 6);
  const above = floor => ways.find(y => y >= 8 && y + high <= floor + .5), low = (panel < high + 8 ? tempo : panel) - high;
  metreWindow.style.setProperty('--y', Math.max(8, (isBeside ? above(panel) : null) ?? above(tempo) ?? low) + 'px');
}
listen($('stage'), 'scroll', () => { if (busy.metre) placeMetre(); });
let opener;
/** `by` is the button that opened it. With keys the focus goes in, and comes back to that button. */
function showMetre(by, byKeys) {
  if (busy.metre) return;
  opener = by;
  setAlone(!isLed() || chosen !== view.leads[0]);
  busy.metre = true;
  endStep();      // what is changed in another opening of the window is another step for Undo
  repaint();
  placeSigns();
  metreWindow.showPopover();
  placeMetre();
  wake();
  if (byKeys) $('nTopIn').focus();
}
export function hideMetre() {
  if (!busy.metre) return;
  const hadFocus = metreWindow.contains(document.activeElement);
  busy.metre = false;
  endStep();
  free();
  if (tied(pattern.shapes) !== pattern.shapes) changed();
  repaint();
  placeSigns();
  metreWindow.hidePopover();
  if (hadFocus) (opener.isConnected ? opener : signsAt(chosen).lastChild).focus();
}

/* A signature on the board: that of a shape, or of its bar where the metre changes. */
listen(tracks, 'click', e => {
  const b = e.target.closest('.sign');
  if (!b) return;
  const row = rowOf(b), bars = [...b.parentNode.children], q = bars.indexOf(b), hasMany = bars.length > 1, wasOpen = busy.metre && opener === b;
  hideMetre();
  if (chosen !== row || hasMany && currentBar() !== q) {
    choose(row);
    if (hasMany) chooseBar(q);
    changed();
  }
  if (!wasOpen) showMetre(b, !e.detail);
});
listen(tracks, 'pointerenter', e => { if (isMouse(e) && e.target.matches('.sign')) waver(e.target); }, true);

export function paintMetre() {
  if (!busy.metre) return;
  const { top, bottom } = currentMetre(), title = metreWindow.querySelector('.all');
  metreWindow.classList.toggle('lone', pattern.shapes.length < 2);
  metreWindow.classList.toggle('solo', alone);
  title.lastChild.textContent = alone ? words.solo : words.main;
  if (alone) putIcon(title.firstChild, current().snd, 20, 18, 14);
  // dimmed, never hidden, so that nothing in the window moves
  $('bMore').disabled = !bottom;
  attr($('bMore'), 'aria-disabled', !!bottom && !canAddBar());
  $('bLess').disabled = !bottom || barsOf(current()).length < 2;
  READY.forEach(([t, b], i) => {
    const sign = $('picks').children[i];
    showSign(sign, { top: t, bottom: b });
    attr(sign, 'aria-checked', t === top && b === bottom);
  });
}
