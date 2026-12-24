/* Where the hits of all sounds come together, before the loudspeaker. */
import { LOWEST, YIELD } from '../sound/synth.js';

/** Turns down what is louder than `threshold`, in dB. A browser makes the whole louder for it, `undo` takes that back. */
function softener(card, threshold, ratio, sec) {
  const node = card.createDynamicsCompressor(), values = { threshold, knee: 0, ratio, attack: .001, release: sec };
  for (const name in values) node[name].value = values[name];
  return { node, undo: 10 ** (.03 * threshold * (1 - 1 / ratio)) };
}
const gain = (card, value) => {
  const node = card.createGain();
  node.gain.value = value;
  return node;
};
/** What still gets past `softener` in its first moment, six loud shapes at once, is bent and never cut off: the same up to .9, then slower, and 1 is never reached. */
function ceiling(card) {
  const WIDEST = 3, HALF = 3e3, node = card.createWaveShaper();
  node.curve = Float32Array.from({ length: 2 * HALF + 1 }, (_, i) => {
    const v = (i / HALF - 1) * WIDEST, over = Math.abs(v) - .9;
    return over > 0 ? Math.sign(v) * (.9 + .09 * Math.tanh(over / .09)) : v;
  });
  return { node, scale: 1 / WIDEST };
}
/** Says where a sound goes in. A knock turns the thud down for a moment and is not touched itself: a compressor treats left and right alike, so the thud goes through it on the left, too faint to set it off, and the knock on the right, only to be listened to. The rest waits the 6 ms this takes. Then the peaks of all together are turned down, or the browser cuts them off. `wavFile` does the same. */
export function mixer(card) {
  const FAINT = .05, peaks = softener(card, -1.5, 20, .06), top = ceiling(card), room = softener(card, YIELD.from, YIELD.ratio, .05);
  const all = gain(card, 1), thud = gain(card, FAINT), knock = gain(card, 1), late = card.createDelay();
  const sides = card.createChannelMerger(2), left = card.createChannelSplitter(2);
  const low = card.createBiquadFilter();
  low.type = 'highpass';
  low.frequency.value = LOWEST;
  low.Q.value = -3;      // in dB here: no hump above it
  // before the peaks are turned down, for it moves them
  all.connect(low).connect(peaks.node).connect(gain(card, peaks.undo * top.scale)).connect(top.node).connect(card.destination);
  thud.connect(sides, 0, 0);
  knock.connect(sides, 0, 1);
  // upside down, which nobody hears, the thud does not push the same way as the first swing of the knock
  sides.connect(room.node).connect(left).connect(gain(card, -room.undo / FAINT), 0).connect(all);
  late.delayTime.value = .006;
  knock.connect(late).connect(all);
  return name => name === 'thud' ? thud : name === 'knock' ? knock : late;
}
