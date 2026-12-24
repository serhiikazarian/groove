/* The line of the floor, how it gives under a landing, and the signs that stand on it: bar lines and the repeat sign. */
import { clamp, thousandths } from '../music/numbers.js';
import { calm } from '../page/dom.js';
import { chosen, pattern } from '../state/state.js';
import { front } from './canvases.js';
import { colors, fading } from './colors.js';
import { disc } from './figures.js';
import { flow, fold } from './flow.js';
import { hum, humming, rest } from './rest.js';
import { floorY, strengthOf, view } from './view.js';

/** Where shapes have just landed: { row, x, amp, at, again }, `again` if it came round from the end of the floor. */
const dents = [];
const DENT = 600;      // milliseconds
export const dentsLeft = () => dents.length > 0;
export const isDented = row => dents.some(d => d.row === row);
export const dentAt = (row, x, amp, now, again) => { dents.push({ row, x, amp, at: now, again }); };
export function smoothOldDents(now) { while (dents.length && now - dents[0].at > DENT) dents.shift(); }

const REACH = 102;      // how far from its middle a dent is felt
/** Where the floor of a shape gives in this picture, and how much. Near an end it is felt at the other one too, but at the right one only when the shape has come from there: as the track starts nothing has, and a twitch there had no cause (the owner). */
export function dipsOf(row, now) {
  if (calm.matches) return [];
  const { wide } = view.lanes[row];
  return dents.filter(d => d.row === row).flatMap(d => {
    const ms = now - d.at, v = d.amp * Math.exp(-ms / 110) * Math.cos(ms / 14);
    return [d.x, d.x - wide, ...d.again ? [d.x + wide] : []].filter(at => at > -REACH && at < wide + REACH).map(at => ({ at, v }));
  });
}
/** How far the floor gives at a place. */
function sag(dips, x) {
  let v = 0;
  for (const d of dips) {
    const q = (x - d.at) / 34;
    if (Math.abs(q) < 3) v += d.v * Math.exp(-q * q);
  }
  return v;
}
/** On a whole point of the screen, unless it is moving. */
const crisp = v => flow ? v : Math.round(v * view.sharp) / view.sharp;

/** The shape that is chosen and the one that was before it, since when. */
export let plucked = {};
export const pluck = now => { if (chosen !== plucked.row) plucked = { row: chosen, was: plucked.row, at: now }; };
export const isPlucked = now => now - plucked.at < 900;
/** When a shape comes or goes, the rows are counted anew. */
export function shiftPlucked(row, by) { if (plucked.row >= row) plucked.row = by < 0 && plucked.row === row ? -1 : plucked.row + by; }

/** How the string of the chosen shape swings: as a whole, and its two halves against each other. */
function swingOf(row, now) {
  if (row !== chosen) return { one: 0, two: 0, moves: false };
  // just chosen: it swings until it is at rest
  const ms = calm.matches ? 1e9 : now - plucked.at, swing = ms < 900 && plucked.was != null ? 7 * Math.exp(-ms / 190) * Math.sin(ms / 17) : 0;
  // at rest it stirs by itself
  const h = now - rest.hum, air = h > 0 && humming(now) ? hum(h, now) : 0;
  return { one: swing + air * Math.sin(h / 24), two: .4 * air * Math.sin(h / 12), moves: swing || air };
}
/** Between which places the string of a shape is held, `a` and `b`, up to where it has its colour, `stop`, for as it is chosen the colour runs along it, and where the floor ends beside the repeat sign, `edge`. */
function heldBetween(row, now, smile) {
  const lane = view.lanes[row], { x0 } = view, end = x0 + lane.wide;
  const [from, to] = lane.bar || [x0, end], edge = end - 3 * signSize(lane) * lane.again * clamp(1 - 4 * smile, 0, 1);
  const a = from < x0 + 1 ? x0 : crisp(from + 1.5), b = to > end - 1 ? edge : crisp(to - 1.5);
  const left = Math.exp(-(calm.matches ? 1e9 : now - plucked.at) / 110), part = row === chosen ? 1 - left : row === plucked.was ? left : 0;
  return { a, b, edge, stop: part < .01 ? a : part > .99 ? b : a + (b - a) * part };
}
/** The line of the floor as points [x, y], more than its two ends only where it is not straight. */
function lineOf(row, now, dips, a, b) {
  const { wide } = view.lanes[row], { x0 } = view, y = floorY(row) + 1, { one, two, moves } = swingOf(row, now), xs = [x0, x0 + wide];
  const bent = x => {
    if (!moves || x <= a || x >= b) return 0;
    const p = Math.PI * (x - a) / (b - a);
    return one * Math.sin(p) + two * Math.sin(2 * p);
  };
  if (moves || dips.length) {
    for (let q = 3; q < wide; q += 3) if (moves || dips.some(d => Math.abs(q - d.at) < REACH + 3)) xs.push(x0 + q);
    xs.push(a, b);
    xs.sort((p, q) => p - q);
  }
  return xs.map(x => [x, y + sag(dips, x - x0) + bent(x)]);
}
/** The line of the floor. It gives a little under each landing. That of the chosen shape is a string in its colour, plucked as it is chosen; where the metre changes, only the chosen bar has the colour.
    The string is thicker upwards only, so its lower edge is that of the floor, and it is held between the bar lines (or the repeat sign) and never runs under them. */
export function drawGround(row, now, smile, dips) {
  const lane = view.lanes[row], { a, b, edge, stop } = heldBetween(row, now, smile), points = lineOf(row, now, dips, a, b);
  const line = (color, thick, up, clip) => {
    front.save();
    front.beginPath();
    clip();
    front.clip('evenodd');
    front.strokeStyle = fading(lane, color, lane.again);
    front.lineWidth = thick;
    front.beginPath();
    for (const [x, y] of points) front.lineTo(x, y - up);
    front.stroke();
    front.restore();
  };
  const bright = () => front.rect(a, 0, stop - a, 9999);
  front.globalAlpha = strengthOf(row);
  line(colors.ink, 2, 0, () => {
    front.rect(0, 0, edge, 9999);
    if (stop > a) bright();
  });
  if (stop > a) line(colors[pattern.shapes[row].snd], 4, 1, bright);
}

/** The line between two bars, as in written music: whole and over everything behind it, the arch that is lit too. It is as thick as that of the repeat sign and ends with the lower edge of the floor, also where that gives, so the step below stands free. */
export function drawBarLines(row, dips) {
  const { lines, k, wide, y } = view.lanes[row], top = view.strips[row].top + (view.headHigh && y - 12), foot = floorY(row) + 2;
  front.fillStyle = colors.ink;
  for (const { at, v } of fold('line' + row, lines.map(c => ({ id: thousandths(c.at), at: c.at })))) {
    const x = view.x0 + at * k, left = crisp(x - 1.5);
    front.globalAlpha = v * clamp((wide - at * k) / 6, 0, 1);
    front.fillRect(left, top, crisp(x + 1.5) - left, foot + sag(dips, at * k) - top);
  }
  front.globalAlpha = 1;
}

const signSize = lane => Math.min(1, lane.wide / lane.n / 15);
/** The repeat sign of written music, at the end of a floor shorter than the longest. When all shapes meet it smiles, :) */
export function drawRepeat(row, smile, dips) {
  const lane = view.lanes[row], x = view.x0 + lane.wide, y = floorY(row), k = signSize(lane), foot = y + 2 + sag(dips, lane.wide);
  const alpha = .85 * strengthOf(row) * lane.again, line = x - 1.5 * k, bend = 6 * k * smile;
  front.fillStyle = front.strokeStyle = colors.ink;
  front.globalAlpha = alpha;
  front.lineWidth = 3 * k;
  front.beginPath();
  front.moveTo(line - bend, y - 27);
  front.quadraticCurveTo(line + bend, y - 13, line - bend, foot);
  front.stroke();
  for (const up of [9, 18]) {
    disc(front, x - 10.5 * k, y - up, 1.9 * k);
    front.fill();
  }
  front.globalAlpha = alpha * clamp(1 - 2 * smile, 0, 1);
  front.fillRect(x - 6.5 * k, y - 27, 1.4 * k, foot - y + 27 - (row === chosen ? 4 : 0));
}
