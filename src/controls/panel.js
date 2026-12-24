/* What opens in the panel: Fine-tune, and on a phone the row of sounds. Never both at once.
   Fine-tune comes up little by little. On a wide page it covers the tracks, elsewhere the floors make room for it at the same pace. */
import { clamp, smooth } from '../music/numbers.js';
import { $, attr, board, calm, laneOf, listen, onClick, onPhone, tracks } from '../page/dom.js';
import { store } from '../page/storage.js';
import { chosen } from '../state/state.js';
import { wake } from '../picture/canvases.js';
import { LOW, between, view } from '../picture/view.js';
import { pictureBegins } from '../board/frame.js';
import { arrange, layout, pageTurned } from '../board/layout.js';
import { seeChosen } from '../board/lanes.js';
import { OPENING } from '../board/moving.js';

const fine = $('fine');
const forgetFoot = () => { for (const lane of tracks.children) lane.style.removeProperty('--foot'); };
/** Ends the movement, if there is one. */
function settleAt(isOpen) {
  view.opening = view.moving = null;
  fine.style = '';
  fine.hidden = !isOpen;
  forgetFoot();
  layout();
}
/** `now`: without the movement. */
export function showFine(on, now) {
  const p = view.opening ? view.opening.p : +!fine.hidden;
  attr($('bFine'), 'aria-expanded', on);
  if (on) showSoundRow(false);
  if (now || calm.matches || p === +on) {
    settleAt(on);
    if (on) seeChosen();
    return;
  }
  // how it is now need not be measured again
  const measured = () => ({ high: view.atRest, foot: view.foot }), is = measured();
  const [shut, open] = [0, 1].map(end => {
    if (p === end) return is;
    settleAt(!!end);
    return measured();
  });
  fine.hidden = false;
  /* `p` goes from 0, closed, to 1, open; `shut` and `open` are how high a strip is then, `feet` how much of the window the panel covers, and `high` how high the settings are. */
  view.opening = { p, from: p, to: +on, shut: shut.high, open: open.high, feet: [shut.foot, open.foot], high: fine.offsetHeight, under: parseFloat(getComputedStyle(fine).marginBottom) };
  openOn();
}
/** One picture of the movement. The first one, before there is a time, is where it begins. */
function openOn(now) {
  const { opening } = view, { from, to, shut, open, feet, high, under } = opening;
  opening.at ??= now;
  const t = opening.at == null ? 0 : clamp((now - opening.at) / OPENING, 0, 1);
  if (t === 1) {
    settleAt(!!to);
    if (to) seeChosen();
    return;
  }
  const isOtherWidth = board.clientWidth !== view.width;      // a scroll bar has come or gone
  const p = opening.p = between(from, to, smooth(t));
  Object.assign(fine.style, { overflow: 'hidden', height: high * p + 'px', marginBottom: under * p + 'px', opacity: p });
  if (isOtherWidth) layout();
  else if (shut !== open) arrange();
  else wake();
  if (to && (view.phone || view.covers || open <= LOW)) {
    laneOf(chosen).style.setProperty('--foot', between(...feet, p) + 'px');      // for that track alone: for the whole page it is slow
    seeChosen(true);
  }
}
pictureBegins.tells(now => { if (view.opening) openOn(now); });
onClick('bFine', () => {
  const open = $('bFine').getAttribute('aria-expanded') !== 'true';
  if (!view.phone) store.set('fine', open);
  showFine(open);
});
/** On a wide page Fine-tune is as it was left at the last visit, on a phone it is closed. */
export const recallFine = () => { if (!onPhone()) fine.hidden = !store.get('fine', false); };

export function showSoundRow(on) {
  $('panel').classList.toggle('picking', on);
  attr($('bSound'), 'aria-expanded', on);
}
onClick('bSound', () => {
  const open = !$('panel').classList.contains('picking');
  if (open) showFine(false, true);
  showSoundRow(open);
  layout();
  if (open) seeChosen();
});

/** The wheel over the top or the panel scrolls the tracks too, for nothing else on the page scrolls. */
listen(window, 'wheel', e => {
  if (!view.covers || e.ctrlKey || e.target.closest('#stage, [popover]')) return;
  const by = e.deltaY * (e.deltaMode ? 30 : 1);
  $('stage').scrollBy({ top: by, behavior: Math.abs(by) < 50 || calm.matches ? 'instant' : 'smooth' });
}, { passive: true });

pageTurned.tells(() => {
  fine.style = '';
  forgetFoot();
  if (view.phone) {      // Remove stands beside Copy
    $('bCopy').after($('bRemove'));
    fine.hidden = true;
  } else {
    $('acts').append($('bRemove'));
    fine.hidden = !store.get('fine', false);
    showSoundRow(false);
  }
  $('sounds').popover = view.phone ? null : 'auto';
  attr($('bFine'), 'aria-expanded', !fine.hidden);
});
