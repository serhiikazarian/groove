/* What is common to all windows and pills. */
import { listen, openWindow } from '../page/dom.js';
import { busy } from '../state/state.js';
import { view } from '../picture/view.js';
import { hideMetre } from './metre-window.js';

/* A press anywhere outside an open window closes it and does nothing else, so that no hit is changed by the way. Only Play also plays, and on a wide page the name of another shape opens its sounds. */
let onlyCloses = false;
listen(window, 'pointerdown', e => {
  const typed = document.activeElement;
  if (typed?.matches('.stepper input') && e.target !== typed) typed.blur();      // a typed number counts without Enter, and before the press does anything
  const open = openWindow();
  onlyCloses = !!open && !open.contains(e.target);
  if (!onlyCloses) return;
  if (busy.metre) hideMetre();
  else open.hidePopover();
  if (e.target.closest(view.phone ? '#play' : '#play, .lane:not(.sel) .pick')) onlyCloses = false;
  else e.stopPropagation();
}, true);
listen(window, 'mousedown click', e => {
  if (!onlyCloses || !e.detail) return;
  e.preventDefault();
  e.stopPropagation();
}, true);

/* Under a pointer a pill grows by the same few points, however wide it is. */
listen(document, 'pointerover', e => {
  const b = e.target.closest?.('.pill, .sign, .pick, .card > :first-child, #play');
  if (b) b.style.setProperty('--grow', 1 + (b.matches('.pick') ? 2 : 5) / b.offsetWidth);
});
