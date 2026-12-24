/* When a shape comes or goes, the others get another height, and their arches too. `view.moving` is the way there. Any other change of the number of shapes, as with a ready pattern, is there at once. */
import { clamp, smooth } from '../music/numbers.js';
import { board, calm } from '../page/dom.js';
import { busy, chosen, pattern } from '../state/state.js';
import { lastKey } from '../editing/editing.js';
import { plucked, shiftPlucked } from '../picture/ground.js';
import { LOW, idOf, view } from '../picture/view.js';
import { arrange, layout } from './layout.js';
import { seeChosen, soundsOpen } from './lanes.js';

/** Milliseconds, for a track and for Fine-tune. */
export const OPENING = 420;

/** Begins it, if a shape has come or gone since the lanes were `old`. */
export function moveFrom(old) {
  const now = pattern.shapes.map(idOf), by = now.length - old.length;
  if (!by) return;
  view.moving = null;
  if (Math.abs(by) > 1 || !/^(add|remove|$)/.test(lastKey) || calm.matches || view.opening || busy.metre || soundsOpen()) return;
  const row = by > 0 ? oddOne(now, old, chosen) : oddOne(old, now, plucked.row);
  if (row == null) return;
  const { strips, tall, air, size, rise, wait } = view, last = strips.at(-1), deep = last.top + last.high, was = [...strips];
  if (by > 0) was.splice(row, 0, { top: was[row]?.top ?? deep, high: 0 });      // the new one opens from nothing
  else was.splice(row, 1);
  view.moving = { p: 0, was, row: by > 0 ? row : -1, deep, tall, air, size, rise, wait };
  shiftPlucked(row, by);
}
/** The one without which the longer list is the shorter one. Of several that look alike it is the one that leaves the others unchanged in everything, and then the chosen one. */
function oddOne(more, less, mine) {
  const alike = (r, key) => less.filter((s, i) => s[key] === more[i < r ? i : i + 1][key]).length;
  const [row] = more.map((_, r) => r).filter(r => alike(r, 'id') === less.length).sort((a, b) => alike(b, 'all') - alike(a, 'all') || (b === mine) - (a === mine));
  return row;
}
/** One picture of it. */
export function moveOn(now) {
  const { moving } = view, t = clamp((now - (moving.at ??= now)) / OPENING, 0, 1), isLast = moving.row === pattern.shapes.length - 1;
  moving.p = smooth(t);
  if (t === 1) view.moving = null;
  if (t === 1 || board.clientWidth !== view.width) layout();
  else arrange();
  if (isLast && (view.phone || view.covers || view.atRest <= LOW)) seeChosen(true);
}
