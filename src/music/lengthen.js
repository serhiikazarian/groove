/* The end of a track is pulled: whole steps are added or taken, and the metre follows. The rules and their sources are in HANDOFF.md, "Metre: pulling the end of a floor". */
import { powerOfTwo, thousandths, total, whole } from './numbers.js';
import { MAX_BARS, MAX_BEATS, MAX_COUNTS, MAX_STEPS, allBars, firstSteps, piece, pieces, unlimited } from './shape.js';
import { bareMetre, byBeats, eighths, givenMetre, metreOf, plainly, signsOf, usual } from './metre.js';
import { beatNote, countsInBeat } from './notes.js';
import { cleanBeats, cleanShape } from './clean-shape.js';
import { limitOf } from './bars.js';
import { barStart, barsIn, leadOf, mainOf } from './main-metre.js';

const plainOr = metre => plainly(metre) || metre;
/** A single count joins its neighbour, and two of them become one group. */
function withoutOnes(groups) {
  groups = groups.reduce((all, g) => g === 1 && all.at(-1) === 1 ? [...all.slice(0, -1), 2] : [...all, g], []);
  for (let i; groups.length > 1 && (i = groups.indexOf(1)) >= 0;) {
    const at = Math.max(0, i - 1), both = groups[at] + groups[at + 1];
    groups.splice(at, 2, ...both === 4 ? [2, 2] : [both]);
  }
  return groups;
}
/** The same groups in the longest notes that count them, quarters at the longest; three groups of two quarters are three half notes. */
function inLongestNotes(groups, bottom) {
  while (bottom > 4 && !(bottom & 1) && powerOfTwo(bottom) && groups.every(g => g % 2 === 0)) {
    groups = withoutOnes(groups.map(g => g / 2));
    bottom /= 2;
  }
  return bottom === 4 && String(groups) === '2,2,2' ? [[3], 2] : [groups, bottom];
}
/** `top` counts in the groups `old`, then more like the shortest of them. What is longer than five is halved. */
function filled(top, old) {
  const each = Math.min(...old), groups = [];
  for (let q = 0, left = top; left > 0; q++) {
    const g = Math.min(left, old[q] || each);
    groups.push(...g > 5 ? [g - (g >> 1), g >> 1] : [g]);
    left -= g;
  }
  return withoutOnes(groups);
}
/** The metre of a bar so many beats long, made by adding to the end of a bar in metre `m` or cutting it: the groups there are stay in their places, more come after them, and a count left over joins its neighbour. So 4/4 and a sixteenth are 17/16 as 4+4+4+5, 7/8 less an eighth, 2+2+2, is 3/4, and 2/2 and a half note are 3/2.
    From a plain metre, 4/4 or 3/4, it is grouped as the same signature chosen in the window; only 9/8 and the like, which there go by threes, keep the beats they were made of. Nothing comes back if no note measures it. */
function grown(shapes, m, beats) {
  const inQuarters = eighths(shapes) === 3 ? 3 / 8 : 1 / 4, countsOfNote = b => beats * b * inQuarters;
  const notes = [m.bottom, ...[8, 16, 32].filter(b => b > m.bottom || m.note), ...allBars(shapes).map(s => s.metre?.note)];
  const note = notes.find(b => b && whole(countsOfNote(b)) && countsOfNote(b) <= MAX_COUNTS);
  if (!note) return null;
  const top = Math.round(countsOfNote(note)), perBeat = note * inQuarters;
  // whole beats first, then the rest, as when it is chosen
  if (m.note && note === m.note && String(m.groups) === String(byBeats(m.top, perBeat))) return plainOr({ groups: byBeats(top, perBeat), per: perBeat, note });

  if (top === note && note > 8 && !m.note) return { groups: [2, 2], per: 4 * inQuarters };      // sixteen sixteenths are 4/4
  let [groups, bottom] = inLongestNotes(filled(top, groupsIn(m, note, note / m.bottom, perBeat)), note);
  const n = total(groups), wasUsual = m.bottom < 8 && !m.note && beatNote(m) % 1.5 && String(m.groups) === String(usual(m.top, m.bottom));
  if (wasUsual && (n % 3 || n < 6)) groups = usual(n, bottom);
  return plainOr({ groups, per: bottom * inQuarters, ...!powerOfTwo(bottom) && { note: bottom } });
}
/** The groups of a bar in shorter notes, `finer` of them to one of its own. */
function groupsIn(m, note, finer, perBeat) {
  if (finer === 1) return m.groups;
  if (!whole(finer) || note % 8 || m.note) return [perBeat];
  if (m.bottom < 8) return Array(m.top * Math.max(1, 4 / m.bottom)).fill(note / Math.max(4, m.bottom));
  return m.groups.map(g => g * finer);
}

/** The lengths and metres of a shape in a word: by it is known whether they have been changed since. */
const metresOf = s => JSON.stringify([+s.beats.toFixed(6), ...pieces(s).map(p => p.metre && [p.metre.groups, p.metre.per, p.metre.note])]);
/** Only the length and the metre of a shape. */
function bareOf({ hits, beats, bars, metre }) {
  const bare = ({ was, ...m }) => m;
  return { hits, beats, ...bars ? { bars: bars.map(b => ({ ...b, metre: bare(b.metre) })) } : { metre: bare(metre) } };
}
/** A rest up to this long, in beats, joins the last bar; a longer one is a bar of its own. Unequal beats have only the count in common. */
function joint(m) {
  const beat = countsInBeat(m);
  return m.unit * (m.bottom < 5 || m.groups.every(g => g % beat === 0) ? Math.max(1, beat) : 1);
}
const same = (a, b) => Math.abs(a - b) < 1e-6;
const barLength = m => m.top * m.unit;

/** Whole bars like those of shape `r`, up to the last of the step `ends`, and what is left. Bars of one metre are written as one part, for a signature stands only where the metre changes; a chain of bars goes on bar by bar. */
function cutLike(r, shapes, ends) {
  const T = ends.at(-1), onStep = v => ends.some(e => same(e, v)), all = [];
  const model = pieces(r).flatMap(p => {
    const metre = metreOf(shapes, p);
    return Array(metre.bars).fill(metre);
  });
  if (!model.every(m => m.top)) return null;
  if (!r.bars && whole(T / barLength(model[0]))) return { metre: bareMetre(model[0]), beats: T };
  for (let from = 0, at = 0; at < T - 1e-6;) {
    const m = model[all.length % model.length], bar = barLength(m), left = T - at;
    const isLast = left <= bar + joint(m) + 1e-6, many = Math.floor(left / bar + 1e-6), restJoins = left - many * bar <= joint(m) + 1e-6;
    const beats = isLast ? left : r.bars ? bar : (many - restJoins) * bar;
    const metre = isLast && !same(left, bar) ? grown(shapes, m, left) : bareMetre(m);
    if (!onStep(at + beats) || !metre || all.length === MAX_BARS) return null;
    const to = ends.findIndex(e => same(e, at + beats));
    all.push({ n: to - from, beats, metre });
    from = to;
    at += beats;
  }
  return all.length > 1 ? { bars: all, beats: T } : { metre: all[0].metre, beats: T };
}

/** Where each of `n` steps ends, from 0 on: those there are, then more like the last one, all `k` times as long. */
function endsOf(s, n, k) {
  const lens = pieces(s).flatMap(p => Array(p.hits.length).fill(p.beats / p.hits.length)), ends = [0];
  for (let j = 0; j < n; j++) ends.push(ends[j] + (lens[j] ?? lens.at(-1)) * k);
  return ends;
}
/** Whether a loop with these `ends` of its steps is whole bars like those of shape `o`, with a step on every bar line. */
function joins(shapes, o, ends) {
  const T = ends.at(-1), bars = barsIn([o]);
  if (!goesIn(shapes, o, T)) return false;
  let q = 0, at;
  while ((at = barStart(bars, q)) < T - 1e-6 && ends.some(e => same(e, at))) q++;
  return same(at, T);
}
const goesIn = (shapes, o, T) => whole(T / (o.bars ? o.beats : barLength(metreOf(shapes, o))));

/** Shape `i` with `n` steps, taken from its end or added there; every step stays as long as it is, so the loop gets longer or shorter, and hits stay where they are.
    The metre follows from the one the shape had before it was first pulled, `from`, so the same length always has the same metre, in one pull or in ten; a metre or strong beats chosen since then (`metresOf`) begin anew.
    The rule: a track keeps its own metre. Its whole bars stay as they are, and what is left over is a bar of its own, or joins the last one if it is no longer than one beat (`joint`).
    It takes another metre in two cases only, where its own does not go in evenly: a shape other than the thud that is whole bars of the main metre joins it, and a loop that is exactly the one bar of another shape shares that bar. `tied` has the last word on what is a metre of its own.
    Nothing comes back for a length that no note measures, a triplet can only be cut whole, nor where a bar line would fall inside a step. With `k` below 1 the steps get shorter instead: so many of them in a shorter bar (`reaches`). */
export function lengthen(shapes, i, n, k = 1) {
  const s = shapes[i], root = s.from?.of === metresOf(s) ? s.from : s, had = pieces(root), begun = shapes.map(o => o === s ? root : o);
  const ends = endsOf(s, n, k), T = ends[n];
  if (n > MAX_STEPS || T > MAX_BEATS + 1e-6) return null;

  // whose bars it takes: its own, if they go in evenly; or else those of the main metre, if a step stands on every bar line, or a single bar that is just as long; or else its own again, with another last one
  const main = mainOf(shapes), like = shapes[main.includes(i) ? main.find(j => j !== i) : main[0]], mine = metreOf(begun, had[0]), lead = leadOf(shapes);
  const model = same(T, root.beats) || mine.top && goesIn(shapes, root, T) ? root
    : lead >= 0 && i !== lead && like !== s && joins(shapes, like, ends) ? like
    : shapes.find(o => o !== s && !o.bars && same(o.beats, T) && metreOf(shapes, o).bars === 1);
  const cut = r => cutLike(r, begun, ends);
  const made = !mine.top && !like ? { beats: T } : model && cut(model) || cut(mine.top || !like ? root : like);
  if (!made || !same(cleanBeats(T), T)) return null;

  const { bars, metre, own, from, ...rest } = s, next = cleanShape({ ...rest, ...made, ...firstSteps(s, n) }), of = metresOf(next);
  if (had.every(givenMetre) && of !== metresOf(root)) {
    const shrunk = k < 1 && !same(root.beats / root.hits.length, s.beats / s.hits.length);      // shorter steps come back to what they were just before
    next.from = { of, ...bareOf(shrunk ? s : root), ...k < 1 && { tight: n } };
  }
  const now = shapes.map((o, j) => j === i ? next : o);
  if ((like || shapes[1]) && signsOf(next, now) !== signsOf(like || s, like ? now : shapes)) next.own = true;
  return cleanShape(next);
}

/** The pattern from which shape `i` is pulled: a triplet that has been cut is whole again. */
function pulledFrom(shapes, i) {
  const now = shapes[i], { from, ...rest } = now, n = now.hits.length, isTight = from?.tight === n && from.of === metresOf(now);
  const s = isTight ? { ...rest, hits: now.hits + from.hits.slice(n), beats: from.beats, metre: from.metre, bars: from.bars } : now;
  return { now, n, isTight, s, begun: shapes.map(o => o === now ? s : o) };
}
/** Shape `i` in all the lengths that its end can be pulled to, from the shortest. A triplet cannot lose a step, for no note measures two thirds of it. So below the last whole one it keeps its steps and the bar gets shorter, beat by beat: three in 4/4, in 3/4, in 2/4. That is what choosing the metre does too.
    `from.tight` tells that the steps have been made shorter so; the next pull starts from the triplet again. */
export function reaches(shapes, i) {
  const { now, n, isTight, s, begun } = pulledFrom(shapes, i), all = [];
  for (let steps = 1; steps <= MAX_STEPS; steps++) {
    const o = steps === n && !isTight ? s : lengthen(begun, i, steps);
    if (o) all.push(o);
  }
  const [shortest] = all, least = shortest.hits.length, m = metreOf(begun, piece(s, 0)), beat = m.unit * (m.top > 3 && m.groups.every(g => g === 3) ? 3 : 1);
  if (m.top && least > 1) for (let T = shortest.beats - beat; T > 1e-6; T -= beat) {
    const o = lengthen(begun, i, least, T / shortest.beats);
    if (o) all.unshift(o);
  }
  return isTight ? all.map(o => thousandths(o.beats) === thousandths(now.beats) ? now : o) : all;
}
/** Why shape `i` cannot be pulled further than `n` steps, the most it can have: the limit that the next length would go over, and how many steps that would be. Often it is not the very next step, for no note measures it: after 30 steps on three counts come 40 on four.
    Nothing comes back if there is no next length: the steps of a last bar need not agree with the bars that would come after it. Where they do, one loop more is the furthest that it can be. */
export function whyNoLonger(shapes, i, n) {
  const { begun } = pulledFrom(shapes, i);
  const next = unlimited(() => {
    for (let o; n < 64;) if (o = lengthen(begun, i, ++n)) return o;
  });
  return next && [...limitOf(pieces(next), n, next.beats), n];
}
