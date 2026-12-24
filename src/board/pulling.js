/* The movement while the end of a floor is pulled, and after it (`flow`, see picture/flow.js). What the hand does is in controls/ends.js. */
import { clamp } from '../music/numbers.js';
import { longest } from '../music/shape.js';
import { loopAt } from '../music/main-metre.js';
import { bell, calm } from '../page/dom.js';
import { pattern } from '../state/state.js';
import { shownBeat } from '../player/player.js';
import { wake } from '../picture/canvases.js';
import { drawFloor } from '../picture/floor.js';
import { ease, flow, setFlow, spring } from '../picture/flow.js';
import { view } from '../picture/view.js';
import { layout } from './layout.js';
import { place } from './place.js';

const AFTER = 850;      // milliseconds until all is at rest
export const allAtRest = bell();

/** `follow` is what follows the hand, if a hand has the end. */
export function startFlow(row, follow) {
  const { T, more, k } = view.lanes[row], now = performance.now(), { sizes, seen } = flow || { sizes: { speed: {} }, seen: {} };
  const room = view.room || longest(pattern.shapes);
  setFlow({ row, held: follow, beats: T + more, push: 0, stretch: k / view.perBeat, room, q: 0, ms: 0, at: now, until: now + AFTER, sizes, seen, speed: {} });
  view.room = room;
  place();
  drawFloor(pattern.shapes.map((s, i) => s.walk ? loopAt(view.lanes[i].T, shownBeat()) : 0), now);
  wake();
}
export function endHold() {
  flow.held = null;
  flow.push = 0;
  flow.until = performance.now() + AFTER;
}
/** One picture of it. */
export function flowOn(now) {
  const ms = clamp(now - flow.at, 0, 50);
  flow.at = now;
  flow.ms = ms;
  flow.q = ease(ms);
  if (flow.held) flow.held(ms);
  else {
    spring(flow, 'room', longest(pattern.shapes), 11, ms);
    view.room = flow.room;
    spring(flow, 'beats', (pattern.shapes[flow.row] || pattern.shapes[0]).beats, 15, ms);
    if (now > flow.until || calm.matches) {
      setFlow(null);
      view.room = 0;
      layout();
      return allAtRest();
    }
  }
  place();
}
/** What is drawn from here on is not on the way any more. */
export function pictureDone() { if (flow) flow.q = flow.ms = 0; }
