/* The sound card: six sounds that are made once, and hits that are booked on its clock. */
import { SOUNDS } from '../music/shape.js';
import { pause } from '../page/dom.js';
import { store } from '../page/storage.js';
import { ACCENT_RATE, FORCE, GAIN, synth } from '../sound/synth.js';
import { mixer } from './mixer.js';

/** The clock and the sounds of the browser. It is there after `prepare`, or at the latest at the first press of Play. */
export let ctx;
let into;
const voices = {};
/** The hits that are booked and may still sound. */
const booked = new Set();
/** Those that were booked when it stopped, or tried by themselves. */
let unheard = [];

/* The browser keeps a small reserve of sound, so that Play is heard at once. On a busy computer that runs dry between two bites, and every hit comes out torn, a loud rattle. Where the browser tells of it (Chrome and Edge from 146) and it has happened, the sound is made anew after Stop with a larger reserve. Only that computer pays for it, with a slightly later Play, and it remembers the size. */
const RESERVES = ['interactive', 'playback', .05], TORN = 10;      // the last in seconds; so many tears while it plays are too many
let reserve = store.get('reserve', 0), tornBefore = 0, renewing;
const tears = () => ctx.playbackStats?.underrunEvents || 0;
export const countTears = () => { tornBefore = tears(); };
/** After Stop, once the last hit has died away. A new press of Play comes first. */
export function mendSoon() {
  renewing = setTimeout(() => {
    if (tears() - tornBefore < TORN || !RESERVES[reserve + 1]) return;
    store.set('reserve', ++reserve);
    ctx.close();
    ctx = early.ctx = null;
    openSound();
    rouse();
  }, 1500);
}

function openSound() {
  if (ctx) return;
  ctx = early.make(RESERVES[reserve]);
  into = mixer(ctx);
}
/** Milliseconds that the longest of the sounds took to compute, about 8 on a good computer. */
export let slowest = 0;
/** Computes the next sound that is not there yet. */
function makeVoice() {
  const name = SOUNDS.find(n => !voices[n]);
  if (!name) return false;
  const from = performance.now(), wave = synth(name, ctx.sampleRate), buffer = ctx.createBuffer(1, wave.length, ctx.sampleRate);
  buffer.copyToChannel(wave, 0);
  slowest = Math.max(slowest, performance.now() - from);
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
  try { await Promise.race([early.sound(), pause(1000)]); } catch {}
}

/* The browser calls the sound awake before the loudspeaker is, and after some 30 s of silence Chrome lets that rest again and wakes it only at the first sound. Meanwhile the clock stands, for seconds if the loudspeaker is slow. A hit booked for then comes out torn, or by itself after Stop. So something that nobody hears wakes the loudspeaker first, and hits are booked once the clock has gone on for a moment. */
const RESTS = 20;      // seconds of silence after which it may be at rest
const PATIENT = 3000;      // milliseconds that a standing clock is waited for
let soundsUntil = -Infinity;
export let rousedAt = 0;
/** Wakes the sound and the loudspeaker. It takes a press, or the browser does not allow it. */
export function rouse() {
  const isAwake = ctx.state === 'running' && ctx.currentTime - soundsUntil < RESTS, awake = wakeSound();
  if (isAwake) return awake;
  const faint = ctx.createConstantSource();
  faint.offset.value = 1e-5;
  faint.connect(ctx.destination);
  for (const name of ['thud', 'knock', 'tick']) faint.connect(into(name));      // all the ways of the mix: Firefox sets its compressors only at the first sound that comes, and the first hit was too quiet
  rousedAt = soundsUntil = ctx.currentTime;
  faint.start();
  faint.stop(rousedAt + .1);
  return awake;
}
/** The clock goes, and has gone on since the loudspeaker was roused. */
async function clockGoes() {
  const giveUp = performance.now() + PATIENT, steady = rousedAt + .02 + 2 * (ctx.baseLatency || .01);
  while (ctx.state === 'running' && ctx.currentTime < steady && performance.now() < giveUp) await pause(5);
}
/** The sound is awake and all voices are there, if the browser lets it. */
export async function soundReady() {
  clearTimeout(renewing);
  openSound();
  const awake = rouse();
  while (makeVoice());
  await awake;
  await clockGoes();
}

/** Books one hit at a time of the clock. `beat` is the one it stands for, so that it can be taken back. */
export function book(name, level, vol, time, beat) {
  const hit = ctx.createBufferSource(), loud = ctx.createGain();
  hit.buffer = voices[name];
  hit.playbackRate.value = level === 2 ? ACCENT_RATE : 1;
  loud.gain.value = GAIN[name] * FORCE[level] * vol / 80;
  hit.connect(loud).connect(into(name));
  hit.start(time);
  soundsUntil = Math.max(soundsUntil, time);
  hit.beat = beat;
  hit.at = time;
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
/** What is still booked sounds on, and `cancel` cannot take it back any more. */
export function letRing() {
  unheard = [...booked];
  booked.clear();
}
/** Before anything new begins. While the loudspeaker stalls the clock stands, and every press would leave a hit for the same moment, to come out all at once. So one left behind that has not begun yet is taken back. */
export function dropUnheard() {
  for (const hit of unheard) if (hit.at > ctx.currentTime) hit.stop();
  unheard = [];
}
