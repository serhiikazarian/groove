/* The sound card: six sounds that are made once, and hits that are booked on its clock. */
import { SOUNDS } from '../music/shape.js';
import { ACCENT_RATE, FORCE, GAIN, synth } from '../sound/synth.js';

/** The clock and the sounds of the browser. It is there after `prepare`, or at the latest at the first press of Play. */
export let ctx;
let out;
const voices = {};
/** The hits that are booked and may still sound. */
const booked = new Set();

function openSound() {
  if (ctx) return;
  ctx = early.make();
  out = ctx.createDynamicsCompressor();
  out.threshold.value = -8;
  out.ratio.value = 12;
  out.attack.value = .002;
  out.release.value = .08;
  out.connect(ctx.destination);
}
/** Computes the next sound that is not there yet. */
function makeVoice() {
  const name = SOUNDS.find(n => !voices[n]);
  if (!name) return false;
  const wave = synth(name, ctx.sampleRate), buffer = ctx.createBuffer(1, wave.length, ctx.sampleRate);
  buffer.copyToChannel(wave, 0);
  return voices[name] = buffer;
}
/** Everything the first press of Play needs is made beforehand, bit by bit, so that it is heard at once. The sound itself stays asleep until then. */
export function prepare() {
  try {
    if (!ctx) {
      openSound();
      ctx.suspend().catch(() => {});
    }
    if (makeVoice()) setTimeout(prepare, 30);
  } catch {}
}
/** A phone puts the sound to sleep during a call or in the background. Waking it may take forever, so nobody waits longer than a second. */
export async function wakeSound() {
  if (ctx.state === 'running') return;
  try { await Promise.race([early.sound(), new Promise(done => setTimeout(done, 1000))]); } catch {}
}
/** The sound is awake and all voices are there, if the browser lets it. */
export function soundReady() {
  openSound();
  const awake = wakeSound();
  while (makeVoice());
  return awake;
}

/** Books one hit at a time of the clock. `beat` is the one it stands for, so that it can be taken back. */
export function book(name, level, vol, time, beat) {
  const hit = ctx.createBufferSource(), loud = ctx.createGain();
  hit.buffer = voices[name];
  hit.playbackRate.value = level === 2 ? ACCENT_RATE : 1;
  loud.gain.value = GAIN[name] * FORCE[level] * vol / 80;
  hit.connect(loud).connect(out);
  hit.start(time);
  hit.beat = beat;
  booked.add(hit);
  hit.onended = () => {
    booked.delete(hit);
    loud.disconnect();
  };
}
/** Silences what is booked from a beat on. It goes by beats, as `pump` does: turned into seconds and back, a hit right on the edge could be booked twice. */
export function cancel(beat) {
  for (const hit of booked) if (hit.beat >= beat) {
    hit.stop();
    booked.delete(hit);
  }
}
/** What is still booked sounds on and cannot be taken back any more. */
export const letRing = () => booked.clear();
