/* After an edit the arches that are new spring up, and so do the marks and strokes that have changed. */
import { mod } from '../music/numbers.js';
import { calm } from '../page/dom.js';
import { pattern } from '../state/state.js';
import { flow } from './flow.js';
import { view } from './view.js';

const SPRING = 520;
const bounce = t => t >= 1 ? 1 : 1 - Math.exp(-7 * t) * Math.cos(10 * t);
/** For each shape, when that began and what is new in it: { at, arcs, marks, force: how strong each count was, if that has changed }. */
let stir = [];

/** How far it has got, 1 at rest. */
export const stirred = (row, now) => stir[row] && now - stir[row].at < SPRING ? bounce(Math.max(0, now - stir[row].at) / SPRING) : 1;
export const isStirring = now => stir.some(s => s && now - s.at < SPRING);
export const oldForce = row => stir[row]?.force;
export const isNewMark = (row, i) => stir[row]?.marks.has(i);
/** An arch by its place and length. */
export const arcOf = (T, j) => Math.round(mod(j.from, T) * 1e3) % Math.round(T * 1e3) + ':' + Math.round((j.to - j.from) * 1e3);
/** How far an arch has risen, 1 at rest. */
export const lift = (row, j, now = performance.now()) => stir[row]?.arcs.has(arcOf(view.lanes[row].T, j)) ? .4 + .6 * stirred(row, now) : 1;

/** Compares the lanes with what they were. In the row that is `still`, where a hit is being dragged, nothing springs: there all goes with the hand (picture/tow.js). */
export function stirUp(old, still) {
  if (calm.matches || flow) {
    stir = [];
    return;
  }
  const at = performance.now(), looks = new Set(old.map(l => l.look));
  stir = view.lanes.map((lane, row) => {
    if (row === still) return null;
    const was = old[row], going = stirred(row, at) < 1 ? stir[row] : null, isKnown = looks.has(lane.look);
    const force = lane.scale && was?.scale?.length === lane.scale.length ? was.scale.map(c => c.force) : null;
    const hasMoved = force?.some((f, i) => f !== lane.scale[i].force);
    if (isKnown && !hasMoved) return going;
    const sameSteps = was && (was.n === lane.n || Math.abs(was.T / was.n - lane.T / lane.n) < 1e-9), before = new Set(was?.arcs);
    const arcs = isKnown ? [] : lane.arcs.filter(a => !before.has(a));
    const marks = isKnown ? [] : [...pattern.shapes[row].hits].flatMap((c, i) => sameSteps && was.hits[i] === c ? [] : [i]);
    return { at, force: hasMoved ? force : null, arcs: new Set(arcs), marks: new Set(marks) };
  });
}
