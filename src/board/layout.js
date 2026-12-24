/* Measures the page and shares it out among the tracks. Measuring is slow, so it is done once after a change (`layout`). While a track or Fine-tune opens, only `arrange` is done for every picture. */
import { clamp } from '../music/numbers.js';
import { $, bell, board, gutter, laneOf, onPhone, root, tracks } from '../page/dom.js';
import { pattern } from '../state/state.js';
import { back, fit, front, wake } from '../picture/canvases.js';
import { LOW, PAD, ROOM, TOP, between, grownBy, onTheWay, view } from '../picture/view.js';
import { placeCounts } from './buttons.js';
import { place } from './place.js';
import { placeSigns } from './signs.js';

/** Rings when the page turns from wide to that of a phone or back, before it is measured. */
export const pageTurned = bell();
/** Rings when the pictures on the buttons have to be drawn again, as on another screen. */
export const sharpnessChanged = bell();

const highOf = name => document.querySelector(name).offsetHeight;
export function layout() {
  const phone = onPhone(), margin = gutter();
  view.width = board.clientWidth;
  placeSigns();
  if (phone !== view.phone) {
    view.phone = phone;
    view.opening = view.moving = null;
    pageTurned();
  }
  const play = phone ? highOf('.transport') : 0;      // on a wide page Play stands in the panel
  view.covers = highOf('#stage') > 0;
  const taken = highOf('header') + highOf('.under') + play + (phone ? 28 + panelAtRest() : $('panel').offsetHeight - (view.covers && fineHigh()));
  root.style.setProperty('--play', play + 'px');
  view.foot = play + $('panel').offsetHeight;
  root.style.setProperty('--foot', view.foot + 'px');
  const each = (Math.min(innerHeight, root.clientHeight) - taken - TOP) / pattern.shapes.length;
  view.atRest = Math.floor(phone ? clamp(each, 130, 170) : clamp(each, LOW, 260));
  view.headHigh = phone ? 32 : 0;

  tracks.style.setProperty('--head', 'max-content');
  const names = Math.max(...[...tracks.children].map(lane => lane.firstChild.offsetWidth));
  tracks.style.setProperty('--head', names + 'px');
  view.x0 = margin + (phone ? 16 : names + 28);
  root.style.setProperty('--x0', view.x0 + 'px');
  view.x1 = view.width - ROOM - (phone ? 0 : margin);
  arrange();
}
/** How much of the panel is Fine-tune. */
function fineHigh() {
  const fine = $('fine'), high = fine.offsetHeight;
  return high && high + parseFloat(getComputedStyle(fine).marginBottom);
}
/** How high the panel of a phone is without what opens in it, for that does not squeeze the floors. */
function panelAtRest() {
  const rows = [...$('panel').children].filter(e => e.offsetHeight && e.id !== 'fine' && e.id !== 'sounds');
  return Math.max(...rows.map(e => e.getBoundingClientRect().bottom)) - $('bFine').getBoundingClientRect().top;
}

let deep = 0;      // how high the canvases have to be made
/** Gives every track its place and height. */
export function arrange() {
  const { phone, opening, moving } = view, n = pattern.shapes.length, high = opening ? between(opening.shut, opening.open, opening.p) : view.atRest;
  const size = clamp((high - view.headHigh) * .26, 22, 48);
  view.stripHigh = high;
  view.crest = high - view.headHigh - PAD - size * 1.16 - (phone ? 2 : 6);
  view.strips = pattern.shapes.map((_, i) => ({ top: onTheWay(moving?.was[i].top, TOP + i * high), high: onTheWay(moving?.was[i].high, high) }));
  view.tall = onTheWay(moving?.tall, phone ? 1 : clamp((high - 12) / 100, .72, 1));
  view.size = onTheWay(moving?.size, size);
  view.air = Math.round(onTheWay(moving?.air, phone ? 0 : clamp((high - 80) / 4, 1, 6)));
  tracks.style.setProperty('--air', view.air + Math.round(clamp((high - 76) / 4, 3, 6)) + 'px');
  place();
  tracks.classList.toggle('roomy', high >= 100);
  placeCounts();
  const all = TOP + n * high;
  board.style.height = onTheWay(moving?.deep, all) + 'px';
  placeLanes();
  deep = opening ? TOP + n * opening.shut : Math.max(all, moving?.deep || 0);
  $('floor').style.height = $('air').style.height = deep + 'px';
  wake();
}
/** The lanes lie on their strips. The one that is new is only seen as far as its strip has opened. */
function placeLanes() {
  const { strips, moving } = view, ends = strips.map(s => s.top + s.high), endBefore = i => i ? ends[i - 1] : TOP;
  tracks.style.gridTemplateRows = moving ? ends.map((end, i) => end - endBefore(i) + 'px').join(' ') : '';
  strips.forEach(({ top }, i) => {
    const lane = laneOf(i), isNew = moving?.row === i;
    lane.style.marginTop = moving ? top - endBefore(i) + 'px' : '';
    if (isNew) lane.style.setProperty('--in', grownBy(i));
    lane.classList.toggle('late', isNew);
  });
}
/** The canvases get their new size right before they are drawn on, and only once for a movement: throwing them away is slow. */
export function resizeCanvases() {
  if (!deep) return;
  fit(back, view.width, deep);
  const sharp = fit(front, view.width, deep);
  deep = 0;
  if (sharp === view.sharp) return;
  view.sharp = sharp;
  sharpnessChanged();
}
