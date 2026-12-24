/* The signatures. The main metre stands beside the shape that leads it, the thud, and changes for all that share it. Which signatures are seen is in HANDOFF.md, "The main metre stands". */
import { mod } from '../music/numbers.js';
import { barsOf, piece, pieces } from '../music/shape.js';
import { barsIn } from '../music/main-metre.js';
import { $, attr, calm, fill, make, makeButton } from '../page/dom.js';
import { words } from '../page/words.js';
import { busy, chosen, currentBar, isLed, mainRows, metreFor, pattern, ruler } from '../state/state.js';
import { bpmNow } from '../player/player.js';
import { ROOM, view } from '../picture/view.js';
import { signsAt } from './lanes.js';

export const makeSign = () => makeButton({ className: 'sign', innerHTML: '<span class="metre"><b></b><i></i><b></b></span>' });
const digitsOf = button => {
  const [over, , below] = button.firstChild.children;
  return [over, below];
};
/** Writes a metre into its button. `open`, whether its window is open, is only told of those on the board. */
export function showSign(button, m, open) {
  const isOnBoard = open != null, [over, below] = digitsOf(button);
  for (const [digit, v] of [[over, m.top], [below, m.bottom ?? '–']]) if (digit.dataset.v !== String(v)) {
    if (isOnBoard) roll(digit, v);
    else digit.textContent = v;
    digit.dataset.v = v;
  }
  attr(button, 'aria-label', `${words.metre} ${over.dataset.v}/${below.dataset.v}`);
  if (isOnBoard) attr(button, 'aria-expanded', open);
}
/** The digits roll like those of a counter (the owner's wish): up to a larger number, down to a smaller one. There is only ever one in the window. */
function roll(digit, v) {
  const e = digit.firstElementChild;
  if (!e || calm.matches || !digit.offsetHeight) return digit.replaceChildren(make('span', { textContent: v }));
  const away = v > +digit.dataset.v ? 90 : -90, at = parseFloat(getComputedStyle(e).rotate.slice(2)) || 0, isBack = e.textContent === String(v);
  if (e.leaves && !isBack) return;
  const turnDigit = (from, to) => {
    for (const a of e.getAnimations()) a.cancel();
    e.leaves = !!to;
    return e.animate({ rotate: [from, to].map(x => `x ${x}deg`), opacity: [from, to].map(x => 1 - Math.abs(x) / 90) },
      to ? { duration: 120, easing: 'ease-in', fill: 'forwards' } : { duration: 300, easing: 'cubic-bezier(.2, .7, .2, 1)' });
  };
  if (isBack) turnDigit(at, 0);
  else turnDigit(at, away).onfinish = () => {
    e.textContent = digit.dataset.v;
    turnDigit(-away, 0);
  };
}
/** Under a pointer, and quicker and further on the first beat of its `bar`, so many seconds long, a signature does not grow: its digits rock up and down, the lower one a moment later. Each goes whole, so nothing is cut and no other number is seen. */
export function waver(button, bar) {
  if (calm.matches) return;
  digitsOf(button).forEach((digit, i) => {
    if (digit.getAnimations().length) return;
    const high = digit.offsetHeight * (bar ? 1.3 : 1), quick = Math.min(1, bar / .55);      // over before the next bar, or only every second one would be shown
    digit.animate({ translate: [0, -.18, .16, -.06, 0].map(y => `0 ${y * high}px`), offset: [0, .26, .56, .8, 1], easing: 'ease-in-out' },
      bar ? { duration: 420 * quick, delay: i * 40 * quick } : { duration: 680, delay: i * 80 });
  });
}

export function placeSigns() {
  const main = mainRows(), led = isLed(), [lead] = main;
  view.leads = led ? [lead] : main;
  pattern.shapes.forEach((s, row) => {
    const box = signsAt(row), isShared = led && row !== lead && main.includes(row) && main.includes(row - 1);
    const all = (isShared ? [piece(s, row === chosen ? currentBar() : 0)] : pieces(s)).map(metreFor);
    fill(box, all.length, makeSign);
    box.hidden = isShared && row !== chosen;
    box.classList.toggle('main', led && row === lead);
    box.classList.toggle('many', all.length > 1);
    all.forEach((m, q) => {
      const b = box.children[q], on = row === chosen && (isShared || q === currentBar());
      showSign(b, m, busy.metre && on);
      b.classList.toggle('on', on);
      attr(b, 'aria-current', all.length > 1 && on);
      showLeaf(b, !isShared && m.top === 4 && m.bottom === 20);
    });
  });
}
/** The owner's joke at 4/20. */
function showLeaf(button, on) {
  const leaf = button.querySelector('.leaf');
  if (on && !leaf) button.append($('leaf').content.cloneNode(true));
  else if (!on) leaf?.remove();
}

const WIDE = 55, GAP = 6;
/** In a wide window the signature of every bar but the first stands right after its bar line, or as near as there is room. Gives back from where to where each reaches. */
export function placeTags({ k }, row) {
  const tags = [...signsAt(row).children].slice(1);
  if (view.phone || !tags.length) return [];
  let line = 0;
  const places = barsOf(pattern.shapes[row]).slice(0, -1).map((bar, q) => {
    line += bar.beats;
    return Math.min(view.x0 + line * k + 5, view.x1 + ROOM - (tags.length - q) * (WIDE + GAP) + GAP);
  });
  places.forEach((x, q) => {
    if (q) places[q] = Math.max(x, places[q - 1] + WIDE + GAP);
    tags[q]?.style.setProperty('--x', places[q] + 'px');
  });
  return places.map(x => [x, x + WIDE]);
}

/** The strokes of the count stand still while it plays. On the first beat of a bar the digits of its signature rock, so it is seen which bar has begun. In the count-in only those do that are counted. */
export function rockSigns(beat, isCountIn) {
  if (calm.matches) return;
  view.lanes.forEach((lane, row) => {
    if (isCountIn && !view.leads.includes(row)) return;
    const { scale } = view.lanes[lane.owner], at = mod(beat, isCountIn ? barsIn(ruler())[0] : lane.T) + 1e-6, i = scale.findLastIndex(c => c.at <= at), c = scale[i];
    if (!c || i === lane.now) return;
    lane.now = i;
    if (c.n > 1 || (at - c.at) * 60 / bpmNow() >= .14) return;      // seconds: later it is no longer the first beat that is heard
    const b = signsAt(row).children[c.q];
    if (b) waver(b, ((scale.slice(i + 1).find(next => next.n === 1)?.at ?? lane.T) - c.at) * 60 / bpmNow());
  });
}
