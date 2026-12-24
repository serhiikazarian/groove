/* One lane for every shape: its loudspeaker, name, signatures, steps, the knob at its end and the strokes of its count. All of them are buttons over the canvases; what they do is in controls/. */
import { MAX_STEPS } from '../music/shape.js';
import { $, attr, calm, laneOf, make, makeButton } from '../page/dom.js';
import { chosen } from '../state/state.js';
import { view } from '../picture/view.js';

const LOUDSPEAKER = '<svg viewBox="0 0 24 24"><path d="M4 9.5v5h3.5L12 18V6L7.500 9.500z"/><path class="on" d="M15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/><path class="off" d="m16 9.500 5 5m0-5-5 5"/></svg>';
const ARROWS = '<svg viewBox="0 0 24 24"><path d="m9.5 8.500-3.500 3.500 3.500 3.500"/><path d="m14.500 8.500 3.500 3.500-3.500 3.500"/></svg>';

export function makeLane() {
  const loudspeaker = makeButton({ className: 'mute', innerHTML: LOUDSPEAKER });
  const pick = makeButton({ className: 'pick' }, make('b'), make('div', { className: 'slip' }));
  const end = makeButton({ className: 'end', innerHTML: ARROWS });
  attr(end, 'role', 'slider');
  attr(end, 'aria-valuemin', 1);
  attr(end, 'aria-valuemax', MAX_STEPS);
  const counts = make('div', { className: 'counts' });
  attr(counts, 'role', 'group');
  const lane = make('div', { className: 'lane' },
    make('div', { className: 'head' }, loudspeaker, pick), make('div', { className: 'signs' }), make('div', { className: 'steps' }), end, counts);
  attr(lane, 'role', 'group');
  return lane;
}
export const signsAt = row => laneOf(row).querySelector('.signs');
/** The name of the chosen shape. On a wide page the window of the sounds opens there. */
export const chosenName = () => laneOf(chosen).querySelector('.pick');
export const soundsOpen = () => !view.phone && $('sounds').matches(':popover-open');
/** Scrolls to the chosen shape, above what covers the foot of the page. If there is no room for all of it, its floor is what has to be seen. */
export function seeChosen(now) {
  const lane = laneOf(chosen), isTall = view.covers && lane.offsetHeight + 10 > $('stage').clientHeight;
  lane.scrollIntoView({ block: isTall ? 'end' : 'nearest', behavior: now || calm.matches ? 'instant' : 'smooth' });
}
