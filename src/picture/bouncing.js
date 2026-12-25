/* The shapes. A shape is on the floor exactly when its hit sounds, and the longer the wait for the next hit, the higher it jumps. */
import { clamp } from '../music/numbers.js';
import { count } from '../music/shape.js';
import { loopAt } from '../music/main-metre.js';
import { jumpAt, jumps } from '../music/time.js';
import { calm } from '../page/dom.js';
import { pattern } from '../state/state.js';
import { bpmNow, landed, playing } from '../player/player.js';
import { front, wake } from './canvases.js';
import { colors, fading } from './colors.js';
import { SIZE, arch, figure } from './figures.js';
import { dentAt, isDented } from './ground.js';
import { leanOf } from './rest.js';
import { arcOf, lift } from './stir.js';
import { floorY, grownBy, heightOf, view } from './view.js';

/** Where a shape is at a beat: `k` the loop, `x` along its floor, `up` above it, the jump `j` it is making, `u` how much of that is over, and `h` how high it goes. `first` is there in the very first jump of a loop that begins without a hit: the arch that stands on the floor for it. */
export function whereIs(row, beat) {
  const lane = view.lanes[row], k = loopAt(lane.T, beat), at = beat - k * lane.T, j = playing && currentJump(row, lane, beat);
  if (!j) return { k, x: at * lane.k, up: 0, u: 0 };
  if (calm.matches) return { k, x: (j.from - k * lane.T) * lane.k, up: 0, u: 0, j };
  const u = clamp((beat - j.from) / (j.to - j.from), 0, 1), h = heightOf(j.to - j.from) * grownBy(row) * lift(row, j);
  return { k, x: stretched(lane, at, j, k) * lane.k, up: 4 * h * u * (1 - u), u, j, h, first: firstArch(row, lane, k, j) };
}
/** The arch that comes in from the loop before. The first time the shape has none before it: it leaves the floor on the first beat and flies a lower way of its own to the same hit. The arch stays as it is, and that way is not drawn (the owner). */
function firstArch(row, lane, k, j) {
  if (k || j.from) return;
  const coming = lane.first ??= jumps(pattern.shapes[row], 0).find(a => a.from < -1e-6 && a.to === j.to) || {};
  return coming.to && { k, j: coming, h: heightOf(coming.to - coming.from) * grownBy(row) * lift(row, coming) };
}
/** The same jump lasts for many pictures, so it is kept with the lane, which is made anew after every change. */
function currentJump(row, lane, beat) {
  if (!(lane.jump?.from <= beat && beat < lane.jump.to)) lane.jump = jumpAt(pattern.shapes[row], beat);
  return lane.jump;
}
/** While the end is pulled, the last jump goes to where it is. */
function stretched(lane, at, j, k) {
  if (j.to <= (k + 1) * lane.T - 1e-6) return at;
  const last = Math.max(0, j.from - k * lane.T);
  return at > last ? last + (at - last) * (lane.T + lane.more - last) / (lane.T - last) : at;
}

/** The jump being made lights up. Near the ends of the floor it is seen on both sides, unless drift makes the next loop different, or it is the first one, which has come from nowhere. */
function drawJump(row, spot, v) {
  const { j, k, h } = spot.first || spot;
  const s = pattern.shapes[row], lane = view.lanes[row], { x0 } = view, y = floorY(row), end = lane.wide, start = k * lane.T;
  const from = (j.from - start) * lane.k, to = (j.to - start + (j.to > (k + 1) * lane.T - 1e-6 ? lane.more : 0)) * lane.k;
  front.save();
  front.beginPath();
  front.rect(x0, 0, end, 9999);
  front.clip();
  front.fillStyle = fading(lane, colors[s.snd]);
  front.globalAlpha = .3 * v;
  for (const off of s.walk || spot.first ? [0] : [0, end, -end]) if (from + off < end && to + off > 0) {
    arch(front, x0 + from + off, x0 + to + off, y, h + view.size * SIZE[s.snd] / 2 * grownBy(row));
    front.fill();
  }
  front.restore();
}

const IN = .15, OUT = .2;      // seconds
/** The arch of each shape that is lit, { spot, lane, at }, and the one before it, which goes out: { spot, lane, at, v }. One lights up little by little while the other goes out (the owner): in one picture it was too sharp, most of all where a jump leads from one bar into the next and both ends of the track light up, or with drift the light goes from the one to the other in the middle of the jump. */
const lit = [], fadingOut = [], bright = [];      // `bright`: how far the first of the two has got
export function drawLight(row, spot, now) {
  const lane = view.lanes[row], was = lit[row], lasts = (spot.j.to - spot.j.from) * 60 / bpmNow(), { walk } = pattern.shapes[row];
  const isSame = was && (was.lane !== lane || arcOf(lane.T, archOf(was.spot)) === arcOf(lane.T, archOf(spot)) && !(walk && was.spot.k !== spot.k));      // an edit does not light it anew
  if (was && !isSame) fadingOut[row] = { ...was, at: now, v: bright[row] };
  const at = isSame ? was.at : now, p = clamp((now - at) / 1e3 / Math.min(IN, lasts / 2), 0, 1);
  lit[row] = { spot, lane, at };
  drawJump(row, spot, bright[row] = p * p * (3 - 2 * p));
  const out = fadingOut[row], left = out?.lane === lane ? 1 - (now - out.at) / 1e3 / Math.min(OUT, lasts) : 0;
  if (left > 0) drawJump(row, out.spot, left * out.v);
  else fadingOut[row] = null;
}
export const lightOff = row => { lit[row] = fadingOut[row] = null; };
/** After a stop the light goes out from where it had got to. */
export const dimLight = (row, spot, away) => drawJump(row, spot, away * (bright[row] ?? 1));
/** The arch of the floor that a shape is over. */
const archOf = ({ first, j }) => (first || { j }).j;

/** How far each turns in a jump. A circle and a ring that turn look still. */
const SPIN = { knock: Math.PI / 2, tick: Math.PI * 2 / 3, clack: Math.PI * 2, hiss: Math.PI / 2 };
/** Shapes turn in a jump that is high enough. The hiss, nearly always on low arches, turns in low ones too (the owner's wish), unless they are so quick that it would only flicker. So would the clack, which goes all the way round. */
function turns(snd, { h, j }) {
  if (!SPIN[snd]) return false;
  const seconds = j && h ? (j.to - j.from) * 60 / bpmNow() : 0;
  return h > 20 && !(snd === 'clack' && seconds < .2) || snd === 'hiss' && seconds >= .09;
}

const HOP = 300, SETTLE = 380;      // milliseconds
/** While nothing plays, a shape hops where it stands when it is touched: when each of them began. */
const hops = [];
export function hop(row, late = 0) {
  if (playing || settling || calm.matches || !view.lanes[row] || hops[row]) return;
  hops[row] = performance.now() + late;
  wake();
}
export function hopsLeft() {
  hops.length = Math.min(hops.length, pattern.shapes.length);
  return hops.some(Boolean);
}
/** After a stop the shapes glide home: { spots: where each was, beat, lanes, at }. */
export let settling = null;
export const settleFrom = from => { settling = from; };
/** How far they still are from it, from 1 to 0. */
export function awayFromHome(now) {
  if (!settling) return 0;
  settling.at ??= now;
  return (1 - Math.min(1, (now - settling.at) / SETTLE)) ** 3;
}
export function endSettling(now) { if (settling && now - settling.at >= SETTLE) settling = null; }
/** How far a shape still is from its place after its loop has changed under it: { at, x, up } of each. */
const slips = [], left = (slip, now) => slip ? Math.exp((slip.at - now) / 70) : 0;
export function slipFrom(row, was, is) {
  const now = performance.now(), old = slips[row], e = left(old, now);
  slips[row] = { at: now, x: was.x - is.x + (old ? old.x * e : 0), up: was.up - is.up + (old ? old.up * e : 0) };
}

/** A hop on the spot, while nothing plays: how high the shape is, how far it has turned and how flat it is as it comes down. */
function hopOf(row, now, snd) {
  const ms = now - hops[row], t = clamp(ms / HOP, 0, 1);
  if (playing || ms > HOP + 200) hops[row] = 0;
  else if (t < 1) return { up: view.rise * 2.2 * t * (1 - t) * grownBy(row), spin: (SPIN[snd] || 0) * t };
  else {
    if (!isDented(row)) dentAt(row, 0, 5, now);
    return { squash: .3 * Math.exp((HOP - ms) / 45) };
  }
}
/** The shape itself. It leaves at the end of the floor, and stands whole at the start on the first beat, never before. After a stop it is still `away` from home. `age` is how long ago it landed, `hush` that it is not heard. */
export function drawShape(row, spot, { away, now, age, hush }) {
  const s = pattern.shapes[row], end = view.lanes[row].wide, d = view.size * SIZE[s.snd] * grownBy(row);
  let { x, up, u } = spot;
  if (away != null) {      // it ends its turn the shorter way, for turned so far it looks as at rest
    x *= away;
    up *= away;
    u = u > .5 ? 1 - (1 - u) * away : u * away;
  }
  if (slips[row]) {
    const e = playing ? left(slips[row], now) : 0;
    x = clamp(x + slips[row].x * e, 0, end);
    up = Math.max(0, up + slips[row].up * e);
    if (e < .01) slips[row] = 0;
  }
  const spin = turns(s.snd, spot) ? SPIN[s.snd] * u : 0;
  // pressed flat where it lands, less in quick hits, and none is left once it is as high as it is large
  const squash = calm.matches ? 0 : Math.exp(-age / 45) * { 1: .3, 2: .42, 3: .14 }[landed[row]?.level ?? 1] * (landed[row]?.press ?? 1) * clamp(2 - 2 * up / d, 0, 1);
  const pose = { up, spin, squash, ...hops[row] && hopOf(row, now, s.snd) };
  const edge = Math.min(24, end / 3), gone = clamp(1 + (x - end) / edge, 0, 1);
  if (gone === 1) return;
  front.globalAlpha = (1 - gone) * (count(s) ? 1 : .35);
  figure(front, s.snd, view.x0 + x, floorY(row) - pose.up, d, { spin: pose.spin, squash: pose.squash, hollow: hush, lean: leanOf(row, now) });
}
