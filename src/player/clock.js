/* Beats and seconds. Sound goes by the clock of the sound card, and the picture by one of its own, led by it. */
import { ctx, rousedAt } from './loudspeaker.js';

/** { time, beat, bpm }: from this time and beat on that tempo is played. The last one goes on for ever. */
export const anchors = [];
export const timeOf = (beat, by = anchors) => {
  const a = by.findLast(a => a.beat <= beat) || by[0];
  return a.time + (beat - a.beat) * 60 / a.bpm;
};
export const beatAt = (time, by = anchors) => {
  const a = by.findLast(a => a.time <= time) || by[0];
  return a.beat + (time - a.time) * a.bpm / 60;
};

/* The clock of the sound card goes in steps of 10 ms and more, and a shape drawn by it would move by fits and starts. So what is heard is reckoned by the even clock of the page, `apart` from it and corrected little by little; where the two part, or the sound stands still, the sound is right. */
let apart = null, tick = 0, tickAt = 0;
/** Whether the loudspeaker has said how late it is. Some say it only after the start, and until then it is exactly 0. */
const isDelayKnown = () => ctx.outputLatency !== 0;
/** How late it says it is. Nobody would play through one later than LATEST, so more than that is a mistake, and the picture does not wait for it. */
const LATEST = .6, delay = () => Math.min(LATEST, ctx.outputLatency || ctx.baseLatency || 0);
/** What is heard now, in seconds of the sound clock. Sound is never booked by it. */
export function audible(now = performance.now()) {
  const time = ctx.currentTime - delay(), real = performance.now(), off = time - real / 1000;
  if (time !== tick) {
    tick = time;
    tickAt = real;
    apart = apart == null || Math.abs(off - apart) > .05 ? off : apart + (off - apart) * .1;
  }
  return real - tickAt > 100 || apart == null ? time : now / 1000 + apart;
}

/* The picture follows what is heard, but evenly: many a loudspeaker says all the time anew how late it is, and a shape that went by that would hang in the air or leap. So while it plays the picture never stands or goes back for a correction, it only goes a little faster or slower. Before the first beat nothing moves, and there it waits on the floor. */
const SOON = .25;      // seconds in which most of a small correction is made; further behind than that the picture leaps after the sound
/** `firstAt` is when the first beat sounds; `lastShown` what the last picture showed, once the first beat has begun: { time, at: when that was by the page }. */
let firstAt = 0, lastShown = null;
/** Seconds after it was roused that a loudspeaker is waited for at most to say how late it is. One that has not said it by then never does, and is not waited for again. */
let patience = .2;
/** When the first beat may be shown. */
const showsAt = () => isDelayKnown() ? firstAt : Math.max(firstAt, rousedAt + patience);
export function resetPictureClock(time) {
  apart = lastShown = null;
  firstAt = time;
}
/** What the picture shows, in seconds of the sound clock. Without `now`, the time of a picture, it only tells. */
export function audibleOnward(now) {
  const at = now ?? performance.now(), heard = audible(at);
  if (!lastShown && heard < showsAt()) return Math.min(heard, firstAt - 1e-6);
  const time = lastShown ? following(heard, at) : isDelayKnown() ? heard : firstAt;
  if (now != null) {
    lastShown = { time, at };
    if (!isDelayKnown()) patience = 0;
  }
  return time;
}
/** From the last picture on towards what is heard, at half to one and a half times the speed. Only where the sound itself stands does the picture come to rest too, gently, in less than a second. */
function following(heard, at) {
  const gone = Math.max(0, at - lastShown.at) / 1000, onward = lastShown.time + gone, off = heard - onward;
  if (off > SOON) return heard;
  const most = off < -.36 ? 1 : off < -SOON ? .5 - 4 * (off + SOON) : .5;
  return onward + Math.sign(off) * Math.min(Math.abs(off) * (1 - Math.exp(-gone / SOON)), most * gone);
}
/** How many seconds the picture still waits on the floor for the first beat, 0 once that has begun. */
export const untilFirst = now => lastShown ? 0 : Math.max(0, showsAt() - audible(now));
