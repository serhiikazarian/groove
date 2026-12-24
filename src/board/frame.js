/* One picture of the board. What stands still is drawn again only when needed; the rest is drawn shape by shape, from the back to the front. When nothing moves, no picture is asked for. */
import { mod } from '../music/numbers.js';
import { bell, calm } from '../page/dom.js';
import { pattern } from '../state/state.js';
import { audibleOnward } from '../player/clock.js';
import { beatHeard, heardBy, landed, origin, playing, quiet } from '../player/player.js';
import { front, wake } from '../picture/canvases.js';
import { awayFromHome, drawJump, drawShape, endSettling, hopsLeft, settling, whereIs } from '../picture/bouncing.js';
import { drawCountIn } from '../picture/counts.js';
import { drawFloor } from '../picture/floor.js';
import { flow } from '../picture/flow.js';
import { dentAt, dentsLeft, dipsOf, drawBarLines, drawGround, drawRepeat, isPlucked, pluck, smoothOldDents } from '../picture/ground.js';
import { drawDrift, drawLanding } from '../picture/landing.js';
import { drawHalos, halosMove } from '../picture/marks.js';
import { humming, shiverOn, wiggling } from '../picture/rest.js';
import { isStirring } from '../picture/stir.js';
import { view, within } from '../picture/view.js';
import { placeSteps } from './buttons.js';
import { resizeCanvases } from './layout.js';
import { moveOn } from './moving.js';
import { flowOn, pictureDone } from './pulling.js';
import { rockSigns } from './signs.js';
import { fillRing, noteDrift } from './signals.js';

/** Rings before every picture. */
export const pictureBegins = bell();

export function frame(now) {
  pictureBegins(now);
  if (view.moving) moveOn(now);
  if (flow) flowOn(now);
  resizeCanvases();
  const heard = beatHeard(now), isCountIn = heard < 0, beat = Math.max(0, heard), spots = pattern.shapes.map((_, row) => whereIs(row, beat));
  refreshFloor(spots, now);
  noteLandings(now);
  front.globalAlpha = 1;
  front.clearRect(0, 0, view.width, 9999);
  if (playing && heard >= origin) {
    if (isCountIn) drawCountIn(heard);
    rockSigns(heard, isCountIn);
  }
  const isShivering = shiverOn(now);
  drawHalos(now);
  pluck(now);
  const smile = fillRing(beat), away = awayFromHome(now), isSilent = playing && quiet(beat);
  pattern.shapes.forEach((s, row) => within(front, row, () => drawTrack(s, row, { now, beat, spot: spots[row], isCountIn, hush: s.mute || isSilent, smile, away })));
  front.globalAlpha = 1;
  endSettling(now);
  pictureDone();
  if (playing || isShivering || flow || settling || isStillMoving(now)) wake();
}
const isStillMoving = now => halosMove() || isAstir || hopsLeft() || dentsLeft() || isPlucked(now) || humming(now) || wiggling(now) || landed.some(h => h && now - h.at < 600);

function drawTrack(s, row, { now, beat, spot, isCountIn, hush, smile, away }) {
  const lane = view.lanes[row], home = settling?.spots[row], age = landed[row] ? now - landed[row].at : 1e9, light = Math.exp(-age / 120), glow = light > .03 ? light : 0;
  if (spot.j && !isCountIn && !calm.matches && !hush) drawJump(row, spot);
  else if (home?.j && settling.lanes === view.lanes && settling.beat && !s.walk && !hush && !quiet(settling.beat)) drawJump(row, home, away);
  const dips = dipsOf(row, now);
  drawGround(row, now, smile, dips);
  drawBarLines(row, dips);
  if (lane.again > .01) drawRepeat(row, smile, dips);
  if (s.walk) {
    drawDrift(row, beat, glow, hush);
    if (playing) noteDrift(row, beat);
  } else if (glow) drawLanding(row, glow, hush);
  drawShape(row, home || spot, { away: home && away, now, age, hush });
}

let isAstir = false;
/** The floor and the steps on it change only after an edit, or when a drifting pattern begins a loop: its last arch leads to where the next one starts. */
function refreshFloor(spots, now) {
  const loops = spots.map((spot, row) => pattern.shapes[row].walk ? spot.k : 0), key = loops.join(), wasAstir = isAstir;
  isAstir = isStirring(now);
  if (key !== view.drawn || isAstir || wasAstir) drawFloor(loops, now);
  if (key === view.drawn) return;
  view.drawn = key;
  if (!flow) placeSteps(loops);
}
/** The floor gives under what has just been heard. */
function noteLandings(now) {
  if (playing) for (const h of heardBy(audibleOnward(now))) {
    const lane = view.lanes[h.row];
    if (!lane) continue;
    landed[h.row] = { ...h, at: now };
    if (!h.hush) dentAt(h.row, mod(h.beat, lane.T) * lane.k, { 1: 5, 2: 9, 3: 2.5 }[h.level], now);
  }
  smoothOldDents(now);
}
