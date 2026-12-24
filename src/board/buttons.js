/* The buttons over the floors: every step, every stroke of the count, and the knob at the end. The canvases show them; the buttons are what mouse, keys and screen readers find. */
import { mod } from '../music/numbers.js';
import { pieces, stepTime } from '../music/shape.js';
import { shiftAt } from '../music/time.js';
import { attr, fill, laneOf, makeButton } from '../page/dom.js';
import { lang, say, words } from '../page/words.js';
import { metreFor, pattern } from '../state/state.js';
import { middle } from '../picture/counts.js';
import { flow, glide } from '../picture/flow.js';
import { haloSize } from '../picture/marks.js';
import { KNOB, PAD, view } from '../picture/view.js';

/** A metre as it is said. */
export const spoken = m => m.top + '/' + (m.bottom ?? '–');

/** On a wide page the arches above the steps only choose the shape. `loops`: which loop of every shape is shown. */
export function placeSteps(loops) {
  pattern.shapes.forEach((s, row) => {
    const box = laneOf(row)?.querySelector('.steps'), lane = view.lanes[row], { at, k } = lane;
    if (!box) return;
    const shift = shiftAt(s, loops[row]);
    fill(box, lane.n, () => makeButton({ className: 'step', tabIndex: -1 }));
    if (![...box.children].some(b => b.tabIndex === 0)) box.firstChild.tabIndex = 0;
    const top = (view.phone ? view.headHigh : view.strips[row].high - PAD - 30) + 'px', key = JSON.stringify([lang, shift, s.hits, s.nudge, at, k, lane.len, view.x0]);
    if (box.key === key) {      // while a track opens only its height is another
      box.style.top = top;
      return;
    }
    box.key = key;
    // a step reaches half a step either way, but the first one never past the start of the floor, where the names are
    const before = Math.min(14, at[1] / 2);
    box.style.cssText = `left:${view.x0 - before}px;top:${top};--ring:${2 * haloSize(lane)}px`;
    [...box.children].forEach((b, j) => {
      const left = j ? (at[j] + at[j - 1]) / 2 : -before, i = mod(j + shift, lane.n);
      b.style.width = (at[j] + at[j + 1]) / 2 - left + 'px';
      b.style.setProperty('--mark', mod(stepTime(s, j, s.nudge[i]), lane.T) * k - left + 'px');
      b.dataset.i = i;
      b.setAttribute('aria-label', words.stepAt(j + 1, lane.n, words.levels[s.hits[i]]));
    });
  });
}

/** The first beat is always strong, and no two strong ones stand side by side: such a stroke cannot be changed. */
export const isFixed = b => b.ariaDisabled === 'true';
export function placeCounts() {
  view.lanes.forEach(({ scale, y }, row) => {
    const box = laneOf(row).querySelector('.counts'), all = scale?.[0].top ? scale : [];
    box.style.cssText = `--y:${y + middle() - 1}px;--h:${32 - middle()}px`;
    fill(box, all.length, () => makeButton({ className: 'count' }));
    all.forEach((c, j) => {
      const b = box.children[j], left = j ? c.step / 2 : 14, isStrong = c.force > 0;
      attr(b, 'aria-disabled', c.n < 3 || c.n > c.top - 1);
      const css = `left:${c.x - left}px;width:${left + c.step / 2}px;--gap:${c.gap}px;font-size:${19 * c.large}px;color:${c.shown ? '#0000' : ''}`;
      if (b.css !== css) b.style.cssText = b.css = css;
      b.dataset.n = c.n;
      attr(b, 'aria-pressed', isStrong);
      attr(b, 'aria-label', words.beatAt(c.n, isStrong));
    });
    const free = [...box.children].filter(b => !isFixed(b)), stop = free.find(b => b.tabIndex === 0) || free[0];
    for (const b of box.children) b.tabIndex = b === stop ? 0 : -1;
  });
}

export function placeEnds() {
  view.lanes.forEach((lane, row) => {
    const b = laneOf(row).querySelector('.end'), push = flow?.row === row && flow.push || 0;
    b.style.left = view.x0 + lane.wide + KNOB - 18 + glide('push', push) + 'px';
    if (flow?.q || view.opening || view.moving?.p) return;      // the words wait until all is at rest
    attr(b, 'aria-label', words.end);
    attr(b, 'aria-valuenow', lane.n);
    attr(b, 'aria-valuetext', say(lane.n, words.steps1) + ', ' + pieces(pattern.shapes[row]).map(p => spoken(metreFor(p))).join(' + '));
  });
}
