/* A loop that begins without a hit has an arch that comes in from the loop before. The first jump has none before it: the shape leaves the floor on the first beat. So for that one jump this arch turns into the shorter one that the shape makes, and turns back once it has landed. */
import { clamp, smooth } from '../music/numbers.js';
import { jumps } from '../music/time.js';
import { calm } from '../page/dom.js';
import { pattern } from '../state/state.js';
import { bpmNow, playing } from '../player/player.js';
import { view } from './view.js';

const TURNING = .16;      // seconds
/** How far each of these arches comes in, from 0, only from the first beat on, to 1, all the way. */
let ways = [], turnedAt = 0;
export const comesFrom = row => smooth(ways[row] ?? 1);

/** Where the first jump ends, if the loop begins without a hit. It is kept with the lane. */
function firstLanding(row) {
  const lane = view.lanes[row];
  return lane.first ??= jumps(pattern.shapes[row], 0).find(j => j.from < -1e-6)?.to || 0;
}
/** One picture of it. `heard` is the beat, below zero in a count-in. Gives back whether anything has moved. */
export function turnFirst(now, heard) {
  const gone = clamp(now - turnedAt, 0, 50) / 1000, inSeconds = beats => beats * 60 / bpmNow(), was = ways;
  turnedAt = now;
  ways = pattern.shapes.map((s, row) => {
    const way = was[row] ?? 1, first = playing && !calm.matches && firstLanding(row);
    if (first && heard < first) return inSeconds(heard) > -TURNING ? Math.max(0, way - gone / TURNING) : way;
    // back again before the next loop brings the whole arch
    const left = playing ? inSeconds(s.beats - heard) : TURNING;
    return calm.matches || left <= 0 ? 1 : Math.min(1, way + Math.max(gone / TURNING, (1 - way) * Math.min(1, gone / left)));
  });
  return ways.some((way, row) => way !== (was[row] ?? 1));
}
