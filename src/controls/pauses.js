/* While nothing plays and nobody touches the page, it stirs a little by itself (picture/rest.js). Between times nothing runs. */
import { $, calm, isMouse, listen } from '../page/dom.js';
import { playing } from '../player/player.js';
import { wake } from '../picture/canvases.js';
import { flow } from '../picture/flow.js';
import { humming, rest } from '../picture/rest.js';
import { playPressed, starting } from './transport.js';

const IDLE = 12e3, LONGING = 9e3, AGAIN = 5e3;      // milliseconds: before the string stirs, before the shapes wiggle, and until they do again
const isResting = () => !playing && !starting && !flow && !document.hidden && !calm.matches && !document.querySelector('[popover]:popover-open:not(#toast)');

let dozing;
/** The string of the chosen shape stirs after so long: soon after the page opens, and now and then in a long pause. A touch stills it. */
export function doze(ms) {
  clearTimeout(dozing);
  dozing = setTimeout(() => {
    if (isResting()) {
      rest.hum = performance.now();
      rest.stilled = 0;
      wake();
    }
    doze(IDLE + Math.random() * 6e3);
  }, ms);
}
listen(window, 'pointerdown pointermove keydown wheel', e => {
  if (e.type === 'pointermove' && !e.buttons) return;
  rest.stilled ||= performance.now();
  doze(IDLE);
}, { capture: true, passive: true });

/* Where a mouse has stood on Play for nine seconds and nothing plays, the shapes cannot wait: one after another they wiggle on their feet, and again every five seconds. The string waits meanwhile. A press stills them at once, so the first jump starts clean. */
let longing = 0;
function itch(ms) {
  clearTimeout(longing);
  longing = setTimeout(() => {
    const now = performance.now(), isBusy = humming(now);
    if (isResting() && !isBusy) {
      rest.wiggle = now;
      rest.stilled = 0;
      doze(IDLE);
      wake();
    }
    itch(isBusy ? 500 : AGAIN);
  }, ms);
}
listen($('play'), 'pointerenter', e => { if (isMouse(e)) itch(LONGING); });
listen($('play'), 'pointerleave', () => {
  clearTimeout(longing);
  longing = 0;
});
playPressed.tells(() => { if (longing) itch(LONGING); });
