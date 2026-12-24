/* While the end of a floor is pulled, everything on the board goes softly to its new place. `flow` is this movement, from the first touch until all is at rest. */
import { calm } from '../page/dom.js';

/** { row,
      held,       what follows the hand in every picture, as long as the hand has it
      beats,      where the end is
      push,       how far the knob is pushed out past the edge
      stretch,    how much longer than the common scale the floor is drawn
      room,       for how many beats there is place on the board
      q, ms,      how far everything else goes in this picture towards its new place, and how long after the last one it is
      at, until,  when the last picture was, and when it is over
      sizes, seen, speed    what `glide`, `fold` and `spring` remember } */
export let flow = null;
export const setFlow = f => { flow = f; };

/** Thousandths, so that places can be told apart by them. */
export const near3 = v => Math.round(v * 1e3);
export const ease = ms => 1 - Math.exp(-ms / 75);
/** Goes to `to` as a spring that never swings past it does, `stiff` tells how fast. It takes along the speed it has, so nothing starts or stops with a jerk. */
export function spring(o, key, to, stiff, ms) {
  const t = ms / 1000, e = Math.exp(-stiff * t), far = o[key] - to, v = o.speed[key] || 0, c = (v + stiff * far) * t;
  o.speed[key] = (v - stiff * c) * e;
  o[key] = to + (far + c) * e;
}
/** A size that goes softly to its new value while an end is moving, and at once at any other time. */
export function glide(key, to) {
  if (!flow || calm.matches) return to;
  flow.sizes[key] ??= to;
  spring(flow.sizes, key, to, 17, flow.ms);
  return flow.sizes[key];
}
/** What is drawn on a floor, each thing with `v`, how far it is there. While an end is moving, what is new appears softly, what is gone leaves softly, and `sizes` glide. */
export function fold(key, items, sizes = [], slow = 1) {
  if (!flow) return items.map(o => ({ ...o, v: 1 }));
  const q = 1 - (1 - flow.q) ** (1 / slow), was = flow.seen[key], all = flow.seen[key] = new Map(was), here = new Set();
  for (const o of items) {
    const old = was?.get(o.id), next = { ...o, v: old ? old.v + (1 - old.v) * q : was ? q : 1 };
    if (old) for (const size of sizes) next[size] = old[size] + (o[size] - old[size]) * flow.q;
    here.add(o.id);
    all.set(o.id, next);
  }
  for (const [id, old] of all) if (!here.has(id)) {
    if (old.v < .02) all.delete(id);
    else all.set(id, { ...old, v: old.v * (1 - q) });
  }
  return [...all.values()];
}
