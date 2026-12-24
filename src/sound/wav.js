import { hitsBetween } from '../music/time.js';
import { ACCENT_RATE, FORCE, GAIN, LOWEST, YIELD, synth } from './synth.js';

/** The pattern as a seamless loop: tails that run past the end are folded back onto the start. */
export function wavFile(shapes, bpm, beats, rate = 44100) {
  const len = Math.round(beats * 60 / bpm * rate), [thud, knock, mix] = [0, 1, 2].map(() => new Float32Array(len));
  for (const s of shapes) if (!s.mute) {
    const voice = synth(s.snd, rate);
    for (const h of hitsBetween(s, 0, beats))
      addVoice({ thud, knock }[s.snd] || mix, voice, Math.round(h.beat * 60 / bpm * rate), GAIN[s.snd] * FORCE[h.level] * s.vol / 80, h.level === 2 ? ACCENT_RATE : 1);
  }
  const from = 10 ** (YIELD.from / 20), room = turnDown(knock, v => (from / v) ** (1 - 1 / YIELD.ratio), rate);
  for (let i = 0; i < len; i++) mix[i] += knock[i] - thud[i] * room[i];
  withoutLows(mix, rate);
  const gain = turnDown(mix, v => .89 / v, rate), header = 44, d = new DataView(new ArrayBuffer(header + len * 2));
  const write = (at, letters) => [...letters].forEach((c, i) => d.setUint8(at + i, c.charCodeAt(0)));
  write(0, 'RIFF');
  d.setUint32(4, 36 + len * 2, true);
  write(8, 'WAVEfmt ');
  d.setUint32(16, 16, true);
  d.setUint16(20, 1, true);      // plain samples
  d.setUint16(22, 1, true);      // one channel
  d.setUint32(24, rate, true);
  d.setUint32(28, rate * 2, true);
  d.setUint16(32, 2, true);
  d.setUint16(34, 16, true);
  write(36, 'data');
  d.setUint32(40, len * 2, true);
  for (let i = 0; i < len; i++) d.setInt16(header + i * 2, Math.round(mix[i] * gain[i] * 32767), true);
  return new Uint8Array(d.buffer);
}
function addVoice(mix, voice, at, loud, speed) {
  for (let i = 0; i * speed < voice.length - 1; i++) {
    const p = i * speed, j = p | 0;
    mix[(at + i) % mix.length] += loud * (voice[j] + (voice[j + 1] - voice[j]) * (p - j));
  }
}
/** What the browser's filter does live (`mixer`), its formula with the same corner. Twice round the loop, so that the end goes on into the start. */
function withoutLows(mix, rate) {
  const w = 2 * Math.PI * LOWEST / rate, c = Math.cos(w), a = Math.sin(w) * .706, len = mix.length, dry = mix.slice();
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let n = 0; n < 2 * len; n++) {
    const x = dry[n % len], y = ((1 + c) / 2 * (x - 2 * x1 + x2) + 2 * c * y1 - (1 - a) * y2) / (1 + a);
    [x2, x1, y2, y1] = [x1, x, y1, y];
    mix[n % len] = y;
  }
}
/** As it is heard live (`mixer`): `to` says how far a peak turns the sound down, from 3 ms before it until 100 ms after, round the loop too. */
function turnDown(mix, to, rate) {
  const len = mix.length, gain = mix.map(v => Math.min(1, to(Math.abs(v))));
  const ease = (way, perSecond) => {
    for (let n = 2 * len, i = 0; n--;) {
      const next = (i + way + len) % len;
      gain[next] = Math.min(gain[next], gain[i] + perSecond / rate);
      i = next;
    }
  };
  ease(-1, 333);
  ease(1, 10);
  return gain;
}
