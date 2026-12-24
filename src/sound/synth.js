/* Six short sounds, computed rather than sampled. */

/** How loud each is beside the others. */
export const GAIN = { thud: .75, knock: .73, tick: .35, clack: .5, ding: .22, hiss: .34 };
/** How loud a hit is by its level: 1 hit, 2 accent, 3 soft. 4 is only in the count-in: beats 2 and 4 of 12/8. */
export const FORCE = { 1: .62, 2: 1, 3: .26, 4: .42 };
/** A knock louder than `from`, in dB, turns the thud down for a moment, or it is lost in it: by 4 dB at an accent, by 2.8 at a hit. */
export const YIELD = { from: -18, ratio: 1.4 };
/** An accent is a little higher too. */
export const ACCENT_RATE = 1.09;

const sin = (f, t) => Math.sin(2 * Math.PI * f * t), fall = (t, d) => Math.exp(-t / d);
export function synth(name, rate) {
  let seed = 7, last = 0;
  const noise = () => ((seed = seed * 16807 % 2147483647) / 1073741824) - 1;
  const high = () => {
    const n = noise(), v = n - last;
    last = n;
    return v;
  };
  // the loudest place is 1, both ends are soft, and the mean is 0: or else hundreds of hits a second, 32 steps in 1/48, add up to a steady push on the loudspeaker
  const make = (sec, f) => {
    const wave = new Float32Array(Math.ceil(sec * rate));
    let peak = 0, mean = 0;
    for (let i = 0; i < wave.length; i++) {
      const t = i / rate;
      wave[i] = f(t) * Math.min(1, t / .0006) * Math.min(1, (sec - t) / .004);
      peak = Math.max(peak, Math.abs(wave[i]));
      mean += wave[i] / wave.length;
    }
    return wave.map((v, i) => (v - mean * (1 - Math.cos(2 * Math.PI * i / wave.length))) / peak);
  };
  switch (name) {
    // it falls to 82 Hz and no lower: 54 only shook a small speaker, which rattled and could not be heard that low
    case 'thud': return make(.42, t => {
      const turns = 82 * t + 125 * .025 * (1 - fall(t, .025));
      return sin(turns, 1) * fall(t, .09) + .15 * sin(turns, 2) * fall(t, .055) + .12 * high() * fall(t, .003);
    });
    case 'knock': return make(.2, t => sin(392, t) * fall(t, .034) + .55 * sin(618, t) * fall(t, .02) + .3 * noise() * fall(t, .004));
    case 'tick': return make(.09, t => sin(2350, t) * fall(t, .009) + .35 * sin(4100, t) * fall(t, .005) + .3 * high() * fall(t, .003));
    case 'clack': return make(.16, t => sin(1040, t) * fall(t, .024) + .6 * sin(1675, t) * fall(t, .013));
    case 'ding': return make(1.3, t => sin(1318.5, t) * fall(t, .26) + .35 * sin(1318.5 * 2.756, t) * fall(t, .09) + .15 * sin(1318.5 * 5.404, t) * fall(t, .03));
    default: return make(.16, t => high() * Math.min(1, t / .006) * fall(t, .032));
  }
}
