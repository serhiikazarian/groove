/* Plays the pattern. Hits are booked on the clock of the sound card a second ahead, two when playing starts, and before any drawing, for a page can be busy that long. So whatever changes the sound calls `unbook` first and `pump` after. */
import { mod } from '../music/numbers.js';
import { hitsBetween } from '../music/time.js';
import { barOf, barsIn, countIn, loopAt, mainLoop, nextRise } from '../music/main-metre.js';
import { trim } from '../sound/level.js';
import { current, pattern, ruler } from '../state/state.js';
import { climbs, practice } from '../state/practice.js';
import { book, cancel, countTears, ctx, dropUnheard, letRing, mendSoon, slowest, soundReady } from './loudspeaker.js';
import { anchors, audible, audibleOnward, beatAt, resetPictureClock, timeOf, untilFirst } from './clock.js';
import { goalBpm, pace } from './pace.js';

/** Whether the first beat has once been booked at the last moment. */
let wasTight = false;
/** Seconds from Play to the first beat. The sound card takes what is booked in bites, of 10 ms for most, and two of them are enough to book the first beat in time. A slow computer gets more. */
const lead = () => wasTight || slowest > 100 ? .05 : Math.min(.05, .01 + 2 * (ctx.baseLatency || .02));
const SURE = .03;      // seconds: what is due sooner may have begun already, so it is left alone
const LATE = .25;      // seconds after which a hit that has sounded is no longer worth showing

export let playing = false;
/** The first beat. Below zero with a count-in: the pattern begins on beat 0 as always, and the shapes wait. */
export let origin = 0;
let head = 0;          // up to this beat all is booked
let counted = 0;       // bars in the count-in
let level = 1;         // what every hit is multiplied by, so that a dense pattern is not too loud
let before = null;     // the anchors before a change, while it is being made
let seen = [];         // hits that are booked and not shown yet
let stopTicker;

/** The last hit of every shape that has been heard, `at` in milliseconds of the page. */
export const landed = [];
/** Hits that have been heard by this time and have not been shown. */
export function heardBy(time) {
  const due = [];
  while (seen.length && seen[0].at <= time) {
    const h = seen.shift();
    if (time - h.at <= LATE) due.push(h);
  }
  return due;
}
/** Whether Silence is on at a beat. It counts loops of the main metre. */
export const quiet = beat => {
  const [loud, silent] = practice.silence;
  return silent > 0 && mod(loopAt(mainLoop(ruler()), beat), loud + silent) >= loud;
};

/** Books the next slice of hits. The timer only has to arrive roughly on time; the hits are exact. */
export function pump(seconds = document.hidden ? 2.5 : 1) {
  if (!playing) return;
  if (before) rebook();
  while (seen.length && audible() - seen[0].at > LATE) seen.shift();      // a hidden page draws nothing, and these would pile up
  const now = ctx.currentTime, until = now + seconds;
  while (anchors[1]?.time < now - 3) anchors.shift();
  riseUntil(until);
  const last = anchors.at(-1), to = last.beat + (until - last.time) * last.bpm / 60, here = beatAt(now);
  if (here - head > 1) head = here;
  if (to <= head) return;
  if (head < 0) for (const h of countIn(ruler(), counted))
    if (h.beat >= head && h.beat < to) book('clack', h.level, 80, Math.max(timeOf(h.beat), now), h.beat);
  pattern.shapes.forEach((s, row) => {
    for (const h of hitsBetween(s, head, to)) {
      const at = timeOf(h.beat), hush = s.mute || quiet(h.beat);
      if (!hush && at > now - .01) book(s.snd, h.level, s.vol * level, Math.max(at, now), h.beat);
      seen.push({ ...h, at, row, hush });
    }
  });
  head = to;
  seen.sort((a, b) => a.at - b.at);
}
/** A change begins: from `head` on everything will be booked anew. What is booked plays on by the clock of `before` until the next pump, so however long the change takes, no hit is lost, late or heard twice. */
export function unbook() {
  if (!playing || before) return;
  before = [...anchors];
  head = Math.max(origin, beatAt(ctx.currentTime + SURE));
  while (anchors.length > 1 && anchors.at(-1).beat > head) anchors.pop();
}
/** The change is made: what was booked for later than now is taken back. A new tempo begins there too, however late that is. */
function rebook() {
  const due = Math.max(head, beatAt(ctx.currentTime + SURE, before)), last = anchors.at(-1);
  if (last.beat === head && !before.includes(last)) anchors.splice(-1, 1, { ...last, beat: due, time: timeOf(due, before) });
  head = due;
  before = null;
  cancel(head);
  seen = seen.filter(h => h.beat < head);
  level = trim(pattern.shapes, bpmBooked());
}

/** From now on another tempo. Only after `unbook`, or it waits for what is booked. */
export function playAt(bpm) {
  if (!playing) return;
  const from = { time: timeOf(head), beat: head, bpm };
  if (anchors.at(-1).beat === head) anchors.pop();
  anchors.push(from);
  climbOn(bpm);
}
/** The tempo that is heard, which may have climbed above the pattern's own. A change just made counts at once, before it is heard. */
export function bpmNow() {
  if (!playing || !climbs()) return pattern.bpm;
  return (anchors.findLast(a => a.time <= ctx.currentTime + .04) || anchors[0]).bpm;
}
/** The highest tempo that is booked. */
export const bpmBooked = () => anchors.at(-1).bpm;

/* The tempo climbs exactly on a bar line of the main metre. */
let climb;
const climbKey = () => [pace(), ...barsIn(ruler())].join();
/** The climb goes on from this tempo and this bar. The pattern's own tempo stays as it is. */
function climbOn(bpm) {
  const bars = barsIn(ruler()), [by, every] = practice.climb;
  climb = { key: climbKey(), bars, from: barOf(bars, Math.max(0, head)), bpm, by: by / pace(), every, goal: goalBpm() };
}
/** Where the main metre has changed on the way, the climb goes by the new bars. */
export function climbByNewMetre() { if (playing && climb.key !== climbKey()) climbOn(bpmBooked()); }
/** Writes down every rise that comes before a time. */
function riseUntil(time) {
  while (climbs() && bpmBooked() < climb.goal) {
    const next = nextRise(climb, anchors.at(-1).beat), at = timeOf(next.beat);
    if (at > time) return;
    anchors.push({ time: at, ...next });
    level = trim(pattern.shapes, next.bpm);
  }
}

/** Begins from the first beat. The sound must be awake. */
export function begin() {
  dropUnheard();
  before = null;
  seen = [];
  level = trim(pattern.shapes, pattern.bpm);
  counted = practice.countIn;
  head = origin = -counted * barsIn(ruler())[0];
  const begins = ctx.currentTime + lead();
  resetPictureClock(begins);
  countTears();
  anchors.splice(0, anchors.length, { time: begins, beat: head, bpm: pattern.bpm });
  climbOn(pattern.bpm);
  playing = true;
  pump(.1);      // the first beat of all shapes before anything else, so that it is in time
  wasTight ||= ctx.currentTime > begins - .005;
  pump(2);      // enough to cover the drawing and the start of the timer, both slow on a phone
  stopTicker = ticker();
}
export function halt() {
  cancel(beatAt(ctx.currentTime + SURE));
  letRing();      // a hit due this very moment sounds whole: cut off, it would click
  playing = false;
  stopTicker();
  seen = [];
  mendSoon();
}

let tickerUrl;
/** Calls `pump` until it is stopped with the function it returns. A timer in a worker keeps going when the tab is in the background; an ordinary one is slowed down there. */
function ticker() {
  let on = true, end;
  const ordinary = () => {
    const id = setInterval(pump, 100);
    end = () => clearInterval(id);
  };
  try {
    tickerUrl ??= URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),100)'], { type: 'text/javascript' }));
    const worker = new Worker(tickerUrl);
    end = () => worker.terminate();
    worker.onmessage = () => pump();
    worker.onerror = () => {
      worker.terminate();
      if (on) ordinary();
    };
  } catch { ordinary(); }
  return () => {
    on = false;
    end();
  };
}

/** Which beat is heard now. Below zero is the count-in, while the shapes wait. */
export const beatHeard = now => playing ? beatAt(audibleOnward(now)) : 0;
/** How many seconds the shapes still wait on the floor for the first beat to be heard. */
export const waitsFor = now => playing ? untilFirst(now) : 0;
export const shownBeat = () => Math.max(0, beatHeard());

let tries = 0;
/** One hit by itself, while nothing plays: what is chosen or set is heard at once. Of several that wait for the sound to wake only the last one is. */
export async function preview(name, force = 1) {
  const mine = ++tries;
  await soundReady();
  if (mine !== tries || playing || ctx.state !== 'running') return;
  dropUnheard();
  book(name, force, current().vol * trim(pattern.shapes, pattern.bpm), ctx.currentTime + .01);
  letRing();
}
