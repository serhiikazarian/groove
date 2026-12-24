/* A shape goes into another metre. Speed stays as it is, an eighth is as long as before. */
import { mod, total, whole } from './numbers.js';
import { MAX_BEATS, MAX_DIV, MAX_STEPS, barsOf, count, swings } from './shape.js';
import { NOTE, asks, bareMetre, bottomOf, byBeats, countsOf, givenMetre, onCounts, plainly, split, starts, strongs, usual } from './metre.js';
import { beatNote, countsInBeat } from './notes.js';
import { cleanShape, kept } from './clean-shape.js';

/** The bar as hits: an accent on the strong beat, a hit on every other support, the weak beats soft. With several steps to a count every count is a hit, and what lies between is soft. */
export const pulse = (metre, perCount) =>
  countsOf(metre).map(c => (c.force || perCount === 1 ? [3, 1, 2][Math.ceil(c.force)] : 1) + '3'.repeat(perCount - 1)).join('');
/** A support, that is a strong count, put up at a count or taken away. No two stand side by side: a new one moves its neighbours along, and where there is no room the nearest gives way. */
export function prop(groups, i) {
  const top = total(groups), at = starts(groups);
  if (i < 2 || i > top - 2) return groups;
  // both sides by their distance from the new one
  const shove = (distances, end) => {
    let last = 0;
    const moved = distances.map(d => last = Math.max(d, last + 2));
    return last > end ? distances.slice(1) : moved;
  };
  const before = shove(at.filter(a => a && a < i).reverse().map(a => i - a), i - 2).map(d => i - d).reverse();
  const after = shove(at.filter(a => a > i).map(a => a - i), top - 2 - i).map(d => i + d);
  const next = at.includes(i) ? at.filter(a => a !== i) : [0, ...before, i, ...after];
  return next.map((a, q) => (next[q + 1] ?? top) - a);
}
/** Supports where the hits of these shapes fall. Sixteenths keep the usual ones as long as there is a hit on each. */
function byHits(shapes, bars, top, bottom) {
  const plain = usual(top, bottom);
  const rows = onCounts(shapes, bars * top).flatMap(row => Array.from({ length: bars }, (_, b) => row.slice(b * top, (b + 1) * top)));
  if (bottom > 8 && rows.every(row => !/[^0]/.test(row) || starts(plain).every(i => row[i] !== '0'))) return plain;
  const ask = asks(rows), { groups } = split(top, bottom > 4 ? [2, 3] : [3, 2], i => ask(i) + (i % 2 ? 0 : .01));
  return plainly({ groups, per: bottom / 4 }) ? plain : groups;
}

/** The hits of a shape on other steps: `k` new ones in an old one, `len` in a bar in place of `wide`. With `stay` the steps are as long as before. */
function regrid(s, k, wide, len, bars, stay) {
  const hits = Array(bars * len).fill('0'), nudge = {}, swung = swings(s, barsOf(s)[0]);
  [...s.hits].forEach((c, i) => {
    const b = Math.floor(i / wide), late = i % 2 && swung ? s.swing : 0;
    const x = stay ? i - b * wide : (i - b * wide + (s.nudge[i] || 0) + late) * k;
    if (c === '0' || b >= bars || x > len - 1e-6) return;
    const near = Math.ceil(x - .500001);      // halfway between two steps it takes the left one, and leaves the right one to the next hit
    let at = mod(b * len + near, hits.length), off = stay ? s.nudge[i] || 0 : x - near;
    if (hits[at] !== '0' && off > .499) {
      at = mod(at + 1, hits.length);
      off--;
    }
    if (hits[at] !== '0') return;
    hits[at] = c;
    if (Math.abs(off) > .001) nudge[at] = off;
  });
  return { hits, nudge };
}

/** The same hits on steps so many times `finer`. */
function onFiner(s, finer, wide, bars) {
  if (finer === 1) return s;
  const { hits, nudge } = regrid(s, finer, wide, wide * finer, bars);
  return { ...s, hits: hits.join(''), nudge, swing: 0, walk: s.walk * finer };
}

/** On which counts of a bar its beats begin. Eighths and shorter notes make beats in groups; longer ones are beats, or three of them are, as in 6/4. */
export function beatsIn(m) {
  if (m.bottom > 4) return starts(m.groups);
  const each = Math.max(1, countsInBeat(m));
  return Array.from({ length: Math.ceil(m.top / each) }, (_, i) => i * each);
}
/** On which beats of its bar every step falls, -1 for a step beside them. */
const beatsOfSteps = (n, m) => Array.from({ length: n }, (_, i) => beatsIn(m).findIndex(a => Math.abs(i * m.top * m.bars / n % m.top - a) < 1e-6));
/** How a row whose every hit is on a beat goes with the beats into the metre `to`: the counts `from` which it moves and those they move `to`, all beats or, if it is on every strong one and nowhere else, the strong ones;
    `seat` is the step of such a count in bar b, not whole where there is none, `rest` what lies between, nothing or soft hits throughout.
    Nothing comes back for any other row: with a hit elsewhere, with steps that are not all on beats (a polyrhythm; two in 4/4 are its strong beats and no polyrhythm), or plain, which takes the pulse; only a thud keeps to the beats then too.
    Nor between 4/4 and 2/2, where the same beat is only written longer, if few steps, spread evenly over the new bar, are on the same beats anyway, or if no hit would be left. */
function byBeat(s, m, to) {
  if (!m?.top || Object.keys(s.nudge).length) return;
  const n = s.hits.length, counts = m.top * m.bars, all = count(s) === n;
  if (n % counts) {
    const on = beatsOfSteps(n, m);
    if (on.includes(-1) || to.top * m.bars <= MAX_STEPS && String(on) === String(beatsOfSteps(n, { ...to, bars: m.bars }))) return;
  }
  const takesPulse = all && n === counts && m.bottom < 5 && s.snd !== 'thud';
  if (takesPulse || m.bottom < 5 && to.bottom < 5 && [.5, 2].includes(beatNote(to) / beatNote(m))) return;
  const beats = beatsIn(m), strong = strongs(m), bars = [...Array(m.bars).keys()], rest = all && n > beats.length * m.bars ? '3' : '0';
  const seat = (a, b) => +((b * m.top + a) * n / counts).toFixed(6);
  const places = new Set(bars.flatMap(b => beats.map(a => seat(a, b))));
  if ([...s.hits].some((c, i) => !places.has(i) && c !== rest)) return;
  const taken = bars.flatMap(b => beats.filter(a => +s.hits[seat(a, b)]));
  const onStrong = strong.length > 1 && strong.length < beats.length && taken.join() === bars.flatMap(() => strong).join();
  const by = onStrong ? strongs : beatsIn, way = { from: by(m), to: by(to), seat, rest };
  if (way.from.slice(0, way.to.length).some(a => taken.includes(a))) return way;
}
/** The hits of a row that goes with the beats, `r` steps to a count. Beats that were not there are hit only if all the others are. */
const alongBeats = (s, way, bars, len, r) => Array.from({ length: bars }, (_, b) => {
  const row = Array(len).fill(way.rest), had = way.from.map(a => s.hits[way.seat(a, b)] || '0'), full = had.length > 1 && !had.includes('0');
  way.to.forEach((a, i) => { row[a * r] = had[i] || (full ? had[1] : '0'); });
  return row.join('');
}).join('');

const isTooLong = (top, per, bars, r) => bars * top * r > MAX_STEPS || bars * top / per > MAX_BEATS;
/** Whether a row with a hit on every step has nothing special about them: the same throughout, but for the first, in the loop or in every bar, or the pulse of its metre. */
function isPlain({ hits }, was, isLoose) {
  const wide = hits.length / was.bars, bar = hits.slice(0, wide), alike = row => /^.(.?)\1*$/.test(row);
  return alike(hits) || alike(bar) && bar.repeat(was.bars) === hits || !isLoose && pulse(was, wide / was.top) === hits;
}
/** How many steps a new count gets, where a beat has had `inBeat`, and in how many bars there is room for them. Nothing comes back if not even one bar has it. */
function roomFor(top, per, inBeat, bars, plain) {
  let r = inBeat / per;
  if (!whole(r)) {
    r = 1;
    while (!plain && !whole(per * r / inBeat)) r++;
  }
  const finest = r = Math.round(r);
  while (isTooLong(top, per, bars, r) && bars > 1) bars--;
  while (isTooLong(top, per, bars, r) && r > 1) do r--; while (finest % r);
  return isTooLong(top, per, bars, r) ? null : { r, bars };
}
/** A shape in another metre; `was` is the one it has, `per` says how many of the new counts make a beat.
    Steps that go with the counts go on doing so: the row gets longer or shorter with the bar, and every hit sounds where it did in its bar. A plain row, with a hit on every step and nothing special about them, takes the pulse of the new bar, and a row with hits on the beats only goes with the beats (`byBeat`).
    Any other number of steps is a polyrhythm: it stays, and spreads over the new bar. Without `groups` they follow the hits. Nothing comes back if there would be more counts than steps can be. */
export function inMetre(s, was, top, per, groups, note) {
  if (note) groups ??= whole(per) ? byBeats(top, per) : usual(top, note);
  const n = s.hits.length, bottom = note || NOTE[per], loose = !was.top;
  if (loose) was = { top: n, bars: 1 };      // such steps are no note, so each becomes a count
  const put = (shape, bars, groups) => ({ ...shape, beats: bars * top / per, metre: { groups, per, ...note && { note } } });
  if (top === was.top && per === was.per && (!groups || String(groups) === String(was.groups))) return put(s, was.bars, was.groups);

  const way = !loose && byBeat(s, was, { top, bottom, groups: groups || usual(top, bottom) });
  let { bars } = was;
  if (!Number.isInteger(n / was.bars / was.top) && !way) {
    while (isTooLong(top, per, bars, 1) && bars > 1) bars--;
    return isTooLong(top, per, bars, 1) ? null : put(s, bars, groups || usual(top, bottom));
  }

  const wide = n / bars, all = count(s) === n && !Object.keys(s.nudge).length, plain = way || all && isPlain(s, was, loose);
  const inBeat = loose ? per : +(n / s.beats).toFixed(6), room = roomFor(top, per, inBeat, bars, plain);
  if (!room) return null;
  const { r } = room;
  ({ bars } = room);

  const len = top * r, k = per * r / inBeat, stay = Math.abs(k - 1) < 1e-6;      // steps in a bar, and new steps in an old one
  const walk = Math.round(s.walk * k);
  if (way) return put({ ...s, nudge: {}, walk, hits: alongBeats(s, way, bars, len, r) }, bars, groups || usual(top, bottom));
  const { hits, nudge } = regrid(s, k, wide, len, bars, stay);
  // where every step sounds, the new ones do too
  if (all && stay && !plain) hits.forEach((c, i) => { if (c === '0') hits[i] = s.hits[Math.floor(i / len) * wide + i % len % wide]; });
  groups ||= plain || [4, 6, 12].includes(top) ? usual(top, bottom) : byHits([{ hits: hits.join('') }], bars, top, bottom);
  return put({ ...s, hits: plain ? pulse({ top, unit: 1 / per, groups, bars }, r) : hits.join(''), nudge, swing: plain || stay ? s.swing : 0, walk }, bars, groups);
}

/* What a shorter bar has no room for is remembered in `metre.was`: the pattern as it came into this metre and as it was in the metres before (`all`, the first is where it began). It is kept with the pattern, but not in a link. */
export function forget(s) {
  for (const b of [s, ...s.bars || []]) if (b.metre) delete b.metre.was;
}
/** A remembered pattern `e` with step j of `s` put where it sounds in it, on finer steps if need be; or on the same beat, if it went `way` by the beats. Nothing comes back if it has no place there. */
function carry(e, s, j, way) {
  const there = givenMetre(e), here = givenMetre(s), n = e.hits.length;
  const wide = here && s.hits.length / here.bars, b = Math.floor(j / wide), inBar = j - b * wide;
  const beat = way && here ? way.to.indexOf(inBar * here.top / wide) : -1;
  let x = j, k = 1;
  if (there && whole(n / there.bars / there.top)) {
    if (!here || !whole(wide)) return null;
    const len = n / there.bars;
    k = s.beats / s.hits.length / e.beats * n;
    x = inBar * k;
    if (b >= there.bars || (beat < 0 ? x > len - 1e-6 : beat >= way.from.length)) return null;
    if (beat >= 0) x = way.seat(way.from[beat], b) - b * len;
    let finer = 1;
    while (finer < MAX_DIV && !whole(x * finer)) finer++;
    if (finer > 1 && s.hits[j] === '0') return e;
    if (!whole(x * finer) || n * finer > MAX_STEPS) return null;
    e = onFiner(e, finer, len, there.bars);
    k *= finer;
    x = Math.round((b * len + x) * finer);
  } else if (way) {
    x = beat < 0 || beat >= way.from.length || b >= there.bars ? -1 : way.seat(way.from[beat], b);
    if (!Number.isInteger(x) || x < 0) return s.hits[j] === '0' ? e : null;
  } else if (n !== s.hits.length) return null;      // a polyrhythm keeps its steps in every metre
  const { [x]: _, ...nudge } = e.nudge;
  if (s.nudge[j]) nudge[x] = s.nudge[j] * k;
  return { ...e, hits: e.hits.slice(0, x) + s.hits[j] + e.hits.slice(x + 1), nudge };
}

const keyOf = (top, per, note) => [top, per, note || 0].join();
const signature = metre => metre ? keyOf(total(metre.groups), metre.per, metre.note) : '';
const sameGroups = (a, b) => String(a.metre?.groups) === String(b.metre?.groups);
/** The steps that have been changed by hand since the shape came into its metre. */
function editsSince(old, s) {
  const moved = j => Math.abs((s.nudge[j] || 0) - (old.nudge[j] || 0)) >= .002;
  return [...s.hits].flatMap((c, j) => c !== old.hits[j] || moved(j) ? [j] : []);
}
/** The shape as it was in every metre it has been in, with what has been changed since the last time carried into each. `lost` if the first of them had no place for something. */
function memories(s, now) {
  const old = s.metre?.was;
  if (old?.hits.length !== s.hits.length) return { all: [], edits: [], lost: false };
  const edits = editsSince(old, s), here = now.metre && { ...now.metre, top: total(now.metre.groups), bottom: bottomOf(now.metre) };
  let all = old.all.map(e => ({ ...e, ...s.swing !== old.swing && { swing: s.swing }, ...s.walk !== old.walk && { walk: s.walk } })), lost = false;
  const ways = all.map(e => here && byBeat(e, givenMetre(e), here));
  for (const j of edits) all = all.map((e, i) => {
    const next = carry(e, now, j, ways[i]);
    if (!next && !i) lost = true;
    return next || e;
  });
  return { all, edits, lost };
}
/** `inMetre` that remembers: coming back to a metre brings back every hit as it was, with what has been changed since. */
export function remetre(s, was, top, per, groups, note) {
  const now = kept({ ...s, metre: was.top && bareMetre(was) }), here = signature(now.metre), there = keyOf(top, per, note), stay = here === there;
  const { all, edits, lost } = memories(s, now);
  const at = all.findIndex(e => signature(e.metre) === here);
  if (at < 0) {
    if (stay || lost || !all.length) all.push(now);
  } else if (!sameGroups(all[at], now) && (!stay || edits.length)) all[at] = now;      // strong beats moved by hand are remembered too
  // from the same metre if it has been there, or else from the longest
  const from = all.find(e => signature(e.metre) === there) || all.reduce((a, b) => b.beats > a.beats + 1e-9 && b.hits !== a.hits ? b : a);
  const made = inMetre({ ...s, ...from }, givenMetre(from) || {}, top, per, groups, note);
  if (!made) return null;
  const to = cleanShape(made);
  if (all.length > 1 || from.hits !== to.hits || !sameGroups(from, to) || signature(from.metre) !== there)
    to.metre.was = { hits: to.hits, nudge: to.nudge, swing: to.swing, walk: to.walk, all };
  return to;
}
