/* Changes of a metre: by its window, or by a stroke of the count. */
import { powerOfTwo, whole } from '../music/numbers.js';
import { MAX_BARS, MAX_DIV, barsOf, allBars, piece, pieces } from '../music/shape.js';
import { eighths, metreOf } from '../music/metre.js';
import { cleanBeats } from '../music/clean-shape.js';
import { addBar, limitMet, join } from '../music/bars.js';
import { prop, remetre } from '../music/change-metre.js';
import { toast } from '../page/toast.js';
import { plural, words } from '../page/words.js';
import { chooseBar, chosen, current, currentBar, currentMetre, mainRows, metreFor, pattern } from '../state/state.js';
import { changed, metred, once } from './editing.js';

/** The change is for the chosen shape alone, not for all in the main metre. */
export let alone = false;
export const setAlone = on => { alone = on; };
/** The rows it is for. */
const whose = () => alone ? [chosen] : mainRows();

/** Whether two shapes have the same strong beats in a bar, and so one count. */
export function shareCount(i, j, q) {
  const groupsOf = row => String(metreFor(piece(pattern.shapes[row], q)).groups);
  return q < barsOf(pattern.shapes[i]).length && groupsOf(i) === groupsOf(j);
}
export const withBar = (s, q, p) => s.bars ? join(s, pieces(s).map((bar, i) => i === q ? p : bar)) : p;

/** The shapes with another metre in the chosen bar, or nothing if it cannot be done. */
function shapesIn(rows, top, bottom, groups) {
  const { shapes } = pattern, q = currentBar(), before = allBars(shapes).flatMap(p => p.metre?.was?.all || []);
  const per = bottom * (eighths([...shapes, ...before]) === 3 ? 3 : 2) / 8, note = powerOfTwo(bottom) ? undefined : bottom;
  if (Math.abs(cleanBeats(top / per) - top / per) > 1e-9) return;
  const change = (s, by) => {
    const p = piece(s, q);
    return remetre(p, metreOf(shapes, p), top, per, by, note);
  };
  const mine = change(current(), groups);
  if (!mine) return;
  const next = shapes.map((s, i) => {
    if (i !== chosen && (alone || !rows.includes(i))) return s;
    const p = i === chosen ? mine : change(s, mine.metre.groups);
    return p && withBar(s, q, p);
  });
  return next.includes(null) ? undefined : next;
}
export const canSetMetre = (top, bottom) => !!shapesIn(mainRows(), top, bottom);
function setTo(key, next) {
  if (!next) return;
  if (alone) next[chosen] = { ...next[chosen], own: true };
  metred(key + chosen, () => { pattern.shapes = next; });
}
export const setMetre = (top, bottom) => setTo('metre', shapesIn(mainRows(), top, bottom));
/** Makes a count strong, or no longer so. It is set only where that count is shared. */
export function strengthen(n) {
  const { top, bottom, groups } = currentMetre(), rows = mainRows().filter(i => shareCount(i, chosen, currentBar()));
  setTo('pier' + n, shapesIn(rows, top, bottom, prop(groups, n - 1)));
}
/** The lower number of a signature. */
export const canBeBottom = v => whole(v) && v >= 2 && v <= 4 * MAX_DIV;

function changeBars(key, fn) {
  metred(once(key), () => {
    const rows = whose(), next = fn(rows.map(i => pattern.shapes[i]));
    if (!next) {
      const [most, unit] = limitMet || [];
      return toast(words.noRoom + (limitMet ? `: ${words.most} ${most} ${words[unit][plural(most)]}` : ''));
    }
    rows.forEach((row, i) => { pattern.shapes[row] = alone ? { ...next[i], own: true } : next[i]; });
    if (key === 'bar+') chooseBar(MAX_BARS);
  });
}
export const canAddBar = () => !!addBar(whose().map(i => pattern.shapes[i]));
export function moreBars() {
  changeBars('bar+', addBar);
  chooseBar(currentBar());
}
export function fewerBars() {
  const q = currentBar();
  changeBars('bar-', shapes => shapes.map(s => join(s, pieces(s).filter((_, i) => i !== q))));
  chooseBar(Math.max(0, q - 1));
  changed();
}
