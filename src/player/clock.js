/* Beats and seconds. Sound goes by the clock of the sound card, and the picture by one of its own, led by it. */
import { ctx } from './loudspeaker.js';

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

/* The clock of the sound card goes in steps of 10 ms and more, and a shape drawn by it would move by fits and starts. So the picture goes by the even clock of the page, `skew` apart from it and corrected little by little; where the two part, or the sound stands still, the sound is right. */
let skew = null, tick = 0, tickAt = 0, reached = -Infinity;
export const resetPictureClock = () => {
  skew = null;
  reached = -Infinity;
};
/** What is heard now, in seconds of the sound clock. Sound is never booked by it. */
export function audible(now = performance.now()) {
  const time = ctx.currentTime - (ctx.outputLatency || ctx.baseLatency || 0), real = performance.now(), off = time - real / 1000;
  if (time !== tick) {
    tick = time;
    tickAt = real;
    skew = skew == null || Math.abs(off - skew) > .05 ? off : skew + (off - skew) * .1;
  }
  return real - tickAt > 100 || skew == null ? time : now / 1000 + skew;
}
/** The same for the picture, which never goes back while it plays. The loudspeaker may say only after the start how late it is, or stand still for a moment: then the picture waits until the sound has caught up. Without `now`, the time of a picture, it only tells. */
export function audibleOnward(now) {
  const time = Math.max(reached, audible(now));
  if (now) reached = time;
  return time;
}
/** How many seconds later than the picture the sound is, or than `from`, if the picture has not got so far. */
export const soundBehind = (now, from) => Math.max(reached, from) - audible(now);
