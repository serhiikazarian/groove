// Run: node test/core.test.cjs. Checks the timing maths, the presets, share links, WAV length and the weight of the page. No dependencies.
const fs = require('fs'),
  vm = require('vm'),
  A = require('assert');
const page = require('../tools/build.cjs').build(),
  src = page.match(/<script id="core">([\s\S]*?)<\/script>/)[1];
const names =
  'lengthen settle pieces even isEven spread cycleOf hitsBetween cleanShape jumps jumpAt seats hitsOf cleanGroove pack unpack midiFile wavFile RINGS exportSpan PRESETS dice longest synth SOUNDS turn step count metreOf inMetre prop tempoNote usual stepNote addBar piece remetre blank barsIn barStart barOf eighths starter countIn nextRise mainOf mainLoop tied signsOf thudFirst opened'.split(
    ' '
  );
// chance is the same every time, or a release could fail by it and nobody could repeat the fault. SEED=7 tries another
let seed = +process.env.SEED || 1;
Math.random = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
const c = { btoa, atob, console };
vm.createContext(c);
vm.runInContext('Math', c).random = Math.random;
vm.runInContext(src + ';this.x={' + names + '}', c);
const x = c.x,
  J = v => JSON.parse(JSON.stringify(v));
const eq = (a, b, m) => A.deepStrictEqual(J(a), J(b), m);
eq(x.even(3, 8), '20010010');
eq(x.even(4, 4), '2111');
for (let n = 1; n <= 32; n++)
  for (let k = 1; k <= n; k++) {
    const e = x.even(k, n);
    A.equal(e.length, n);
    A.equal([...e].filter(c => c !== '0').length, k, k + '/' + n);
  }
const s = o => x.cleanShape(o);
eq(x.cycleOf([s(x.turn('tick', '2111', 4)), s(x.step('thud', '2001010', 4))]), 28);
eq(x.cycleOf([s(x.turn('tick', '2111', 4)), s(x.step('thud', '20010010001001000', 4))]), 68);
eq(x.cycleOf([s(x.turn('tick', '211', 3)), s(x.turn('tick', '2111', 4))]), 12);
eq(x.cycleOf([s(x.step('tick', '2110', 3)), s(x.step('tick', '21', 4))]), 4); // 4/3 and 1/2 → 4
// 3:4 positions
eq(
  x.hitsBetween(s(x.turn('tick', '211', 4)), 0, 4).map(h => +h.beat.toFixed(6)),
  [0, 1.333333, 2.666667]
);
// windowing: chopping time arbitrarily never loses or doubles a hit
for (let r = 0; r < 400; r++) {
  const g = x.cleanGroove({ shapes: J(x.dice()) });
  for (const sh of g.shapes) {
    if (Math.random() < 0.5) {
      sh.walk = 1;
      sh.every = 2;
    }
    for (let i = 0; i < sh.hits.length; i++)
      if (sh.hits[i] !== '0' && Math.random() < 0.3) sh.nudge[i] = ((Math.random() < 0.5 ? -1 : 1) * Math.round(20 + Math.random() * 480)) / 1000;
    const all = x.hitsBetween(sh, 0, 40);
    let got = [],
      b = 0;
    while (b < 40) {
      const n = Math.min(40, b + Math.random() * 0.5);
      got.push(...x.hitsBetween(sh, b, n));
      b = n;
    }
    eq(got, all);
  }
  const C = x.cycleOf(g.shapes);
  if (C < 200)
    for (const sh of g.shapes) {
      const a = x.hitsBetween(sh, C - 1e-7, 2 * C - 1e-7),
        b2 = x.hitsBetween(sh, 2 * C - 1e-7, 3 * C - 1e-7);
      A.equal(a.length, b2.length);
      a.forEach((h, i) => {
        A(Math.abs(h.beat + C - b2[i].beat) < 1e-6);
        A.equal(h.level, b2[i].level);
      });
    }
  eq(x.pack(x.unpack(x.pack(g))), x.pack(g));
  eq(
    x.unpack(x.pack(g)).shapes.map(s => x.hitsBetween(s, 0, 20)),
    x.cleanGroove(J(g)).shapes.map(s => x.hitsBetween(s, 0, 20))
  );
}
// Reich: after 8 turns voice 2 is one step ahead, whole after 96 turns
const reich = x.PRESETS.find(p => p.en === 'After Reich'),
  g = x.cleanGroove(reich);
eq(x.cycleOf(g.shapes), 6 * 8 * 12);
const bits = (sh, k) => {
  const h = x.hitsBetween(sh, k * 6, k * 6 + 6).map(h => Math.round((h.beat - k * 6) * 2));
  return Array.from({ length: 12 }, (_, i) => (h.includes(i) ? 1 : 0)).join('');
};
eq(bits(g.shapes[1], 7), '111011010110');
eq(bits(g.shapes[1], 8), '110110101101');
eq(bits(g.shapes[0], 8), '111011010110');
for (const p of x.PRESETS) {
  const g = x.cleanGroove(p);
  eq(
    g.shapes.map(s => s.hits),
    p.shapes.map(s => s.hits),
    p.en
  );
}
// every landing is a hit and every hit is a landing, with drift, swing and nudges too
for (let r = 0; r < 300; r++)
  for (const sh of x.cleanGroove({ shapes: J(x.dice()) }).shapes) {
    if (r % 2) {
      sh.walk = 1;
      sh.every = 1 + (r % 3);
    }
    if (r % 3 === 0) sh.swing = 0.3;
    for (let i = 0; i < sh.hits.length; i++) if (sh.hits[i] !== '0' && Math.random() < 0.3) sh.nudge[i] = Math.random() * 0.8 - 0.4;
    const want = x
        .hitsBetween(sh, 1e-6, 24)
        .map(h => h.beat)
        .filter((b, i, a) => !i || b - a[i - 1] > 1e-9),
      land = [];
    let b = 1e-6;
    while (b < 24) {
      const j = x.jumpAt(sh, b);
      A(j && j.from <= b + 1e-9 && j.to > b);
      if (j.to < 24) land.push(j.to);
      b = j.to + 1e-8;
    }
    A.equal(land.length, want.length);
    want.forEach((v, i) => A(Math.abs(v - land[i]) < 1e-6));
  }
A.equal(x.jumpAt(s({ hits: '0000' }), 1), undefined);
// a mark lies where its hit sounds, from well before the loop reaches it until it sounds; it never stands where nothing will sound in this loop
for (let r = 0; r < 200; r++)
  for (const sh of x.cleanGroove({ shapes: J(x.dice()) }).shapes) {
    const T = sh.beats,
      n = sh.hits.length;
    sh.walk = r % 4 && r % n;
    sh.every = 1 + (r % 3);
    for (const h of x.hitsBetween(sh, 1e-6, 7 * T)) {
      const m = x.seats(sh, h.i, h.beat - 1e-7, 0.01);
      A(
        m.some(v => v.a > 0.999 && Math.abs(v.at - (h.beat - h.k * T)) < 1e-6),
        J(sh)
      );
    }
    for (let b = 0.013; b < 5 * T; b += T / 7.3) {
      const k = Math.floor(b / T);
      [...sh.hits].forEach((c, i) => {
        if (c === '0') return;
        for (const v of x.seats(sh, i, b, 0)) {
          A.equal(v.a, 1);
          const here = k * T + v.at;
          if (here > b + 1e-6 && here < (k + 1) * T) A(x.hitsBetween(sh, here - 1e-6, here + 1e-6).some(h => h.i === i));
        }
      });
    }
  }
// hostile input
for (const bad of [
  {},
  { shapes: [{ hits: '<img>', snd: '__proto__', beats: 1e9, nudge: { a: 1, 0: 'x', 5: 9 } }] },
  { shapes: Array(50).fill({ hits: '1'.repeat(999) }) },
  { bpm: 'x', shapes: 'no' },
]) {
  const g = x.cleanGroove(bad);
  A(g.shapes.length >= 1 && g.shapes.length <= 6);
  A(Number.isFinite(x.longest(g.shapes)));
}
A.throws(() => x.unpack('%%%'));
// files
const g3 = x.cleanGroove(x.PRESETS[1]);
const w = x.wavFile(g3.shapes, 96, 4);
eq(w.length, 44 + 2 * Math.round(((4 * 60) / 96) * 44100));
// a loud pattern is not lowered as a whole: only its peaks are, so a hit by itself is as loud as in a file of its own
{
  const wav = hits =>
      new Int16Array(
        x.wavFile(
          hits.map((h, i) => s(x.turn(['thud', 'clack'][i], h, 4))),
          100,
          4
        ).buffer,
        44
      ).map(Math.abs),
    both = wav(['2000', '2020']),
    one = wav(['0000', '0020']),
    q = both.length / 4,
    max = (a, b, c) => a.subarray(b, c).reduce((m, v) => Math.max(m, v), 0);
  A(max(both, 0, q) <= 0.8401 * 32767);
  A(Math.abs(max(both, 2 * q, 3 * q) / max(one, 2 * q, 3 * q) - 1) < 0.01);
}
// the loudness, measured in the finished file by ITU-R BS.1770-5 (its filters are for 48 kHz) and not by the page's own reckoning: no three seconds are over -16 LUFS, the peaks stay under -1 dB, and a common pattern is not made weaker
{
  const weigh = wave => {
    let [x1, x2, y1, y2, z1, z2] = [0, 0, 0, 0, 0, 0];
    return Float64Array.from(wave, v => {
      const y = 1.53512485958697 * v - 2.69169618940638 * x1 + 1.19839281085285 * x2 + 1.69065929318241 * y1 - 0.73248077421585 * y2,
        z = y - 2 * y1 + y2 + 1.99004745483398 * z1 - 0.99007225036621 * z2;
      [x2, x1, y2, y1, z2, z1] = [x1, v, y1, y, z1, z];
      return 2 * z * z; // one channel is heard from both sides
    });
  };
  for (const n of x.SOUNDS) {
    const energy = weigh([...x.synth(n, 48000), ...Array(4800).fill(0)]).reduce((a, v) => a + v, 0) / 48000;
    A(Math.abs(energy / x.RINGS[n][0] - 1) < 0.05, `${n} adds ${energy}`);
  }
  const measured = g => {
    const beats = Math.ceil((3 * g.bpm) / 60 / x.longest(g.shapes)) * x.longest(g.shapes),
      wave = Float32Array.from(new Int16Array(x.wavFile(g.shapes, g.bpm, beats, 48000).buffer, 44), v => v / 32767),
      energy = weigh(wave),
      span = 3 * 48000;
    let now = 0,
      most = 0;
    energy.forEach((v, i) => {
      now += v - (i < span ? 0 : energy[i - span]);
      if (i >= span - 1) most = Math.max(most, now);
    });
    return { peak: wave.reduce((m, v) => Math.max(m, Math.abs(v)), 0), loud: 10 * Math.log10(most / span) - 0.691 };
  };
  const board = (names, hits, bpm) => x.cleanGroove({ bpm, shapes: names.map(snd => ({ snd, hits, beats: 4, vol: 100, own: true })) });
  for (const n of [...x.SOUNDS.map(n => Array(6).fill(n)), x.SOUNDS])
    for (const [hits, bpm] of [['2'.repeat(8), 120], ['2'.repeat(16), 300]]) {
      const { peak, loud } = measured(board(n, hits, bpm));
      A(loud < -15 && loud > -20 && peak < 0.86, `${n} at ${bpm}: ${loud} LUFS, peak ${peak}`);
    }
  for (const g of x.PRESETS) {
    const { peak, loud } = measured(g);
    A(loud < -15.9 && peak < 0.86, `${g.en}: ${loud} LUFS, peak ${peak}`);
    if (g.shapes.some(s => s.snd === 'thud')) A(loud > -22, `${g.en} is too weak: ${loud} LUFS`);
  }
}
// hundreds of hits a second do not add up to a steady push on the loudspeaker
{
  const dense = new Int16Array(x.wavFile([s({ snd: 'thud', hits: '2'.repeat(32), beats: 1 / 12 })], 300, 60).buffer, 44);
  A(Math.abs(dense.reduce((a, v) => a + v, 0) / dense.length) < 0.01 * 32767);
}
for (const n of x.SOUNDS) {
  const b = x.synth(n, 48000);
  A(b.every(Number.isFinite), n);
  A(Math.max(...b.map(Math.abs)) > 0.99);
}
// hostile input can also be nothing at all
for (const bad of [null, undefined, 7, { shapes: [null, undefined, 7, 'x'] }]) A(x.cleanGroove(bad).shapes.every(s => s.hits.length));
// the metre by hand: a visit elsewhere and hits set by hand keep their time, a plain row takes the pulse, a polyrhythm stays one, and links hold it all
{
  const m = (sh, all = [sh]) => {
      const v = x.metreOf(all, sh);
      return v.top + '/' + v.bottom + ' ' + v.groups.join('+');
    },
    to = (sh, top, per, groups) => s(x.inMetre(sh, x.metreOf([sh], sh), top, per, groups)),
    tamzara = s(x.step('thud', '201010220', 2));
  eq(m(tamzara), '9/8 2+2+2+3');
  let t = to(tamzara, 9, 2, [3, 3, 3]);
  eq([m(t), t.hits], ['9/8 3+3+3', '201010220']);
  t = to(tamzara, 10, 2);
  eq([t.hits, t.beats], ['2010102200', 5]);
  t = to(s(x.turn('clack', '1001001000101000', 4)), 7, 2);
  eq([m(t), t.hits, t.beats], ['7/8 3+2+2', '10010010001010', 3.5]);
  t = to(s(x.turn('tick', '2111', 4)), 7, 2);
  eq([m(t), t.hits], ['7/8 2+2+3', '2313133']);
  t = to(s(x.turn('tick', '211', 4)), 5, 1);
  eq([m(t), t.hits, t.beats], ['5/4 3+2', '211', 5]);
  for (const g of [[t], [s(x.step('hiss', '21010', 4)), tamzara]])
    eq(x.unpack(x.pack(x.cleanGroove({ shapes: g }))).shapes, x.cleanGroove({ shapes: g }).shapes);
  eq(
    [
      [2, 2, 3],
      [2, 2, 2, 3],
      [3, 3, 3],
      [2, 2, 2, 2],
    ].map((g, i) => x.prop(g, [3, 3, 2, 3][i]).join('+')),
    ['3+2+2', '3+2+2+2', '2+2+2+3', '3+3+2']
  );
  // hits spread evenly keep their first place and their strength; a beat cut into five has a signature, which can be left, come back to and sent
  eq([x.spread(s({ hits: '21300000' })), x.spread(s({ hits: '0121' }))], ['20010030', '1102']);
  eq([x.isEven(s({ hits: '20010030' })), x.isEven(s({ hits: '21300000' }))], [true, false]);
  {
    const five = s(x.step('clack', '2010020100201', 5)),
      by20 = s(x.inMetre(s(x.turn('tick', '2111', 4)), x.metreOf([five], s(x.turn('tick', '2111', 4))), 13, 5, null, 20));
    eq([m(five), m(by20), by20.beats], ['13/20 5+5+3', '13/20 5+5+3', 2.6]);
    eq(x.unpack(x.pack(x.cleanGroove({ shapes: [by20] }))).shapes[0], by20);
  }
  // two bars of 5/4 are not one of 10/8, and a hit halfway between two new steps leaves room for the next one
  eq(m(s({ hits: '2001001010', beats: 10 })), '5/4 3+2');
  eq(x.count(to(s(x.turn('tick', '0110000000000000', 4)), 9, 1)), 2);
  // a link made before 1.09 counts steps to a beat; signatures of one board are built on one beat, or have none
  eq(
    x.unpack(btoa('[100,[0,"2001010",-4,80,0,0,0,1,{}],[2,"110110",-3,80,0,0,0,1,{}]]')).shapes.map(v => m(v) + ' ' + v.beats),
    ['7/16 3+2+2 1.75', '6/8 3+3 2']
  );
  const odd = [s({ hits: '1'.repeat(26), by: 'step', div: 12 }), s({ hits: '1'.repeat(15), by: 'step', div: 4 })];
  eq(
    odd.map(v => x.metreOf(odd, v).top || 0),
    [13, 15]
  );
}
// swing makes late only what lies between the counts: neither the counts themselves nor triplets
{
  const late = (hits, beats, metre) =>
    x.hitsOf(x.cleanGroove({ shapes: [{ snd: 'tick', hits, beats, swing: 0.5, metre }] }).shapes[0], 0).map(h => +h.beat.toFixed(3));
  eq(
    [late('1111', 4), late('111', 4).length, late('111111', 4)[1], late('11111', 2.5, { groups: [2, 3], per: 2 }), late('11111111', 4).slice(0, 4)],
    [[0, 1, 2, 3], 3, 0.667, [0, 0.5, 1, 1.5, 2], [0, 0.75, 1, 1.75]]
  );
}
// a signature at one tempo is always equally fast, a step is written as a musician would, and a MIDI file opens in the metre and the speed that are heard
{
  const bell = x.cleanGroove(x.PRESETS.find(p => p.en === 'Bembé')).shapes,
    row = s(x.turn('tick', '2111', 4)),
    by = (top, per, sh = row) => s(x.inMetre(sh, x.metreOf([sh], sh), top, per)),
    note = (hits, beats) => {
      const v = s(x.turn('tick', hits, beats)),
        n = x.stepNote([v], v);
      return n.ratio || n.note + (n.dot ? '.' : '') + (n.tuplet ? '/' + n.tuplet : '');
    };
  eq(
    [bell, [by(12, 2)], [row], [by(7, 2)], [by(7, 2), by(4, 1)], [by(6, 2), by(4, 1)], [by(4, 1.5, bell[0])], [by(12, 4)], [by(12, 4), by(4, 1)]].map(
      v => x.tempoNote(v)
    ),
    [
      [1.5, 1.5],
      [1, 1.5],
      [1, 1],
      [1, 0.5],
      [1, 0.5],
      [1, 1.5],
      [1.5, 1],
      [1, 0.75],
      [1, 0.75],
    ].map(([beat, shown]) => ({ beat, shown }))
  );
  const beat = (sign, groups) => {
    const [top, low] = sign.split('/').map(Number),
      per = low / 4;
    return x.tempoNote([
      s({ hits: '1'.repeat(top), beats: top / per, metre: { groups: groups || x.usual(top, low), per, ...(low === 20 && { note: 20 }) } }),
    ]).shown;
  };
  eq(
    [
      '2/2',
      '3/2',
      '4/4',
      '3/4',
      '5/4',
      '7/4',
      '6/4',
      '3/8',
      '4/8',
      '6/8',
      '9/8',
      '5/8',
      '10/8',
      '5/16',
      '7/16',
      '8/16',
      '10/16',
      '6/16',
      '13/20',
    ].map(v => beat(v)),
    [2, 2, 1, 1, 1, 1, 3, 0.5, 0.5, 1.5, 1.5, 0.5, 0.5, 1, 1, 1, 0.5, 0.75, 1]
  );
  eq([beat('8/8', [2, 2, 2, 2]), beat('8/8'), beat('9/8', [2, 2, 2, 3]), beat('6/4', [2, 2, 2])], [1, 0.5, 0.5, 1]);
  // every metre, alone and beside another: the note and the number of the tempo are what sounds, and the note falls on every strong beat, but for uneven sixteenths, which count quarters
  for (let top = 1; top < 18; top++)
    for (const low of [2, 4, 8, 16, 32, 20])
      for (const [old, per] of [
        [row, low / 4],
        [bell[0], (low * 3) / 8],
      ]) {
        const a = low === 20 || top / per > 32 ? 0 : x.inMetre(old, x.metreOf([old], old), top, per);
        if (!a) continue;
        const v = s(a),
          m = x.metreOf([v], v),
          { beat, shown } = x.tempoNote([v]),
          [p, q] = x.hitsBetween({ ...v, hits: '1'.repeat(top * m.bars), nudge: {} }, 0, 2 * v.beats).map(h => h.beat),
          counts = (shown * low) / 4;
        let at = 0;
        A(
          Math.abs((counts * (q - p) * beat) / shown - 1) < 1e-6 &&
            (low === 20 || shown <= (4 * top) / low) &&
            ((low > 8 && low !== 20 && (shown === 1 || top < low / 4)) || m.groups.every(g => Number.isInteger(at / counts) && (at += g))),
          top + '/' + low
        );
        eq(
          x.tempoNote([
            { ...v, snd: 'thud' },
            { ...bell[0], snd: 'ding', own: true },
            { ...row, own: true },
          ]),
          { beat, shown }
        );
      }
  eq(
    ['21', '211', '2111', '21111', '211111', '20010010'].map(h => note(h, 4)),
    ['2', '2/3', '4', '4/5', '4/3', '8']
  );
  eq([note('2'.repeat(24), 4), note('2'.repeat(12), 2)], ['16/6', '16/6']);
  eq([note('211111', 2.5), note('2111', 3)], ['6:5', '8.']);
  const mid = [...x.midiFile(bell, 104, 4)],
    has = a => mid.some((_, i) => a.every((v, j) => mid[i + j] === v)),
    us = Math.round(6e7 / 156);
  A(has([255, 88, 4, 12, 3, 36, 8]) && has([255, 81, 3, (us >> 16) & 255, (us >> 8) & 255, us & 255]));
}
// a metre that changes, 4/4 and then 7/8: when the hits sound, a link, a file, one bar more for loops of unequal length, and bars that do not add up
{
  const bars = [
      { n: 4, beats: 4, metre: { groups: [2, 2], per: 1 } },
      { n: 7, beats: 3.5, metre: { groups: [2, 2, 3], per: 2 } },
    ],
    two = s({ snd: 'thud', hits: '21112010100', bars }),
    at = (o, a, b) => x.hitsBetween(o, a, b).map(h => h.beat);
  eq(two.beats, 7.5);
  eq(at(two, 0, 15), [0, 1, 2, 3, 4, 5, 6, 7.5, 8.5, 9.5, 10.5, 11.5, 12.5, 13.5]);
  const g = {
    bpm: 96,
    shapes: [
      two,
      s({ hits: '21', own: true }),
      s({ hits: '21', own: true, metre: bars[0].metre }),
      s({ hits: two.hits, bars: [bars[1], bars[0]], own: true }),
    ],
  };
  eq(x.unpack(x.pack(g)), g);
  const mid = [...x.midiFile([two], 96, 15)],
    signs = mid.flatMap((v, i) => (v === 255 && mid[i + 1] === 88 ? [mid[i + 3] + '/' + 2 ** mid[i + 4]] : []));
  eq(signs, ['4/4', '7/8', '4/4', '7/8']);
  // the main metre rules where another stands beside it: Silence counts its loops, a file bears it, and most shapes of a ready pattern are in it
  {
    const by = n => x.PRESETS.find(p => p.en === n).shapes,
      signs = v =>
        [...x.midiFile(v, 100, x.cycleOf(v))].flatMap((b, i, m) =>
          b === 255 && m[i + 1] === 88 && m[i + 2] === 4 ? [m[i + 3] + '/' + 2 ** m[i + 4]] : []
        );
    eq(
      ['Seven sixteenths', 'Seventeen sixteenths', 'Kolomyika'].map(n => [x.mainLoop(by(n)), signs(by(n))]),
      [
        [1.75, ['7/16']],
        [4.25, ['17/16']],
        [8, ['2/4']],
      ]
    );
    for (const p of x.PRESETS) A(x.mainOf(p.shapes).length * 2 > p.shapes.length, p.en);
  }
  const dal = x
    .addBar(
      [
        { hits: '20110201102011020100', beats: 10 },
        { hits: '20100', beats: 2.5 },
        { hits: '13133', beats: 2.5 },
      ].map(s)
    )
    .map(s);
  eq(
    dal.map(o => [o.hits.length, o.beats]),
    [
      [25, 12.5],
      [25, 12.5],
      [25, 12.5],
    ]
  );
  eq(at(dal[1], 0, 5.1), [0, 1, 2.5, 3.5, 5]);
  A(!s({ hits: '2111', beats: 4, bars: [bars[0], bars[1]] }).bars);
}
// shapes that have all come to one metre share it again, each with its own strong beats, also while another is elsewhere: only that one has its own
{
  const v = (groups, own, per = 2) =>
      s({ hits: '1'.repeat(groups.reduce((a, b) => a + b)), beats: groups.reduce((a, b) => a + b) / per, metre: { groups, per }, own }),
    shapes = [v([2, 2, 3], true), v([3, 2, 2], true), v([2, 2, 3])],
    other = [...shapes, v([2, 2], false, 1)];
  eq(
    x.cleanGroove(J({ shapes })).shapes,
    shapes.map(({ own, ...o }) => o)
  );
  eq(
    x.cleanGroove(J({ shapes: other })).shapes,
    other.map(({ own, ...o }, i) => s({ ...o, own: i === 3 }))
  );
}
// every other metre and back gives the very same shape, straight or by way of a third, also through storage; what was set meanwhile stays, and a hit past the shorter bar is there when it is long again
{
  const go = (o, sign, groups) => {
      const [top, low] = sign.split('/').map(Number),
        v = x.remetre(o, x.metreOf([o], o), top, low === 20 ? 5 : low / 4, groups, low === 20 ? 20 : undefined);
      return v && x.cleanGroove(J({ shapes: [v] })).shapes[0];
    },
    bare = o => J({ ...o, metre: { ...o.metre, was: 0 } }),
    plain = o => bare(s(o));
  const set = (o, j, c) => s({ ...o, hits: o.hits.slice(0, j) + c + o.hits.slice(j + 1) }),
    rows = x.PRESETS.flatMap(p => p.shapes)
      .map(({ own, ...o }) => o)
      .filter(o => x.metreOf([o], o).per % 1.5),
    signs = ['2/4', '3/4', '5/4', '5/8', '7/8', '9/8', '7/16', '13/20', '12/8'];
  for (const o of rows) {
    const m = x.metreOf([o], o),
      home = m.top + '/' + m.bottom;
    for (const a of signs)
      for (const b of [a, '3/4', '7/16']) {
        const far = go(o, a);
        if (!far) continue;
        const on = go(far, b) || far;
        eq(bare(go(on, home)), plain(o), [o.hits, home, a, b].join(' '));
      }
  }
  const clave = s({ ...x.turn('clack', '1001001000101000', 4), metre: { groups: [2, 2], per: 1 } });
  let t = go(clave, '3/4');
  eq(t.hits, '100100100010');
  t = set(t, 1, '2');
  eq(go(t, '4/4').hits, '1201001000101000');
  t = set(go(clave, '5/4'), 18, '1');
  eq([go(go(t, '4/4'), '5/4').hits, go(go(t, '3/4'), '4/4').hits], ['10010010001010000010', '1001001000101000']);
  const click = s({ ...x.turn('tick', '2111', 4), metre: { groups: [2, 2], per: 1 } });
  eq(go(go(click, '3/4'), '4/4').hits, '2111');
  eq(go(set(go(click, '3/4'), 1, '0'), '4/4').hits, '2011');
  // hits on the beats go with the beats, every sound alike, and what is changed on the way comes back to the same beat; hits between the beats and polyrhythms stay
  const on = (snd, h) => s({ ...x.turn(snd, h, 4), metre: { groups: [2, 2], per: 1 } });
  eq(
    [
      ['thud', '20101010', '12/8'],
      ['thud', '2111', '12/8'],
      ['thud', '2010', '7/8'],
      ['knock', '00100010', '12/8'],
      ['tick', '13131313', '12/8'],
      ['thud', '20101010', '5/4'],
      ['thud', '20001000', '2/2'],
      ['thud', '20010010', '12/8'],
      ['tick', '2111', '3/4'],
      ['thud', '21', '12/8'],
    ].map(([a, h, m]) => go(on(a, h), m).hits),
    ['200100100100', '200100100100', '2010100', '000100000100', '133133133133', '2010101010', '20001000', '200100100000', '233', '21']
  );
  eq(
    ['2010', '20001000'].map(h => go(on('thud', h), '12/8')).map(o => [o.hits, go(o, '4/4').hits]),
    [
      ['200000100000', '2010'],
      ['200000100000', '20001000'],
    ]
  );
  const four = go(on('thud', '20101010'), '12/8');
  eq(
    [go(set(four, 3, '0'), '4/4').hits, go(set(four, 6, '2'), '4/4').hits, go(go(on('thud', '2010'), '7/8'), '7/8', [3, 2, 2]).hits],
    ['20001010', '20102010', '2001010']
  );
  // two steps in 4/4 are its strong beats, no polyrhythm: they go with the beats, and come back with what was changed
  {
    const two = on('thud', '21'),
      far = go(two, '5/4');
    eq([far.hits, go(far, '4/4').hits, go(set(far, 3, '3'), '4/4').hits, go(on('knock', '211'), '5/4').hits], ['20010', '21', '23', '211']);
  }
  // a new shape is empty, in eighths of the metre it joins, and stays empty in another
  const like = p => {
    const g = x.PRESETS.find(q => q.en === p).shapes,
      b = x.blank(g, g[0]);
    return [b.hits.length, x.count(b), b.beats === g[0].beats];
  };
  eq(['Metronome', 'Tamzara', 'Bembé', 'Kolomyika', 'Thirteen twentieths'].map(like), [
    [8, 0, true],
    [9, 0, true],
    [12, 0, true],
    [16, 0, true],
    [13, 0, true],
  ]);
  eq(go(x.blank([clave], clave), '3/4').hits, '000000');
}
// an added shape plays at once what its sound usually does in the main metre, and nothing that is played already
{
  const m = (top, per, groups) => [s({ snd: 'tick', hits: '0'.repeat(top), beats: top / per, metre: { groups, per } })],
    add = (g, ...snds) => snds.map(n => x.starter(g, g[0], n).hits),
    all = ['thud', 'knock', 'clack', 'ding', 'hiss'];
  eq(add(m(4, 1, [2, 2]), ...all), ['20001000', '00100010', '01010101', '20000000', '13131313']);
  eq(add(m(3, 1, [3]), ...all), ['200000', '001010', '010101', '200000', '131313']);
  eq(add(m(7, 2, [2, 2, 3]), ...all), ['2010100', '0010100', '0101001', '2000000', '1313133']);
  eq(add(m(12, 3, [3, 3, 3, 3]), 'thud', 'knock', 'clack'), ['200000100000', '000100000100', '001001001001']);
  for (const n of x.SOUNDS)
    for (const m1 of [m(1, 1, [1]), m(1, 4, [1]), m(2, 0.5, [1, 1]), m(3, 2, [3])])
      A(x.count(x.starter(m1, m1[0], n)), n + ' in a bar of ' + m1[0].hits.length);
  const of = n => x.PRESETS.find(p => p.en === n).shapes;
  eq(add(of('Metronome'), 'tick'), ['01010101']);
  eq(x.starter(of('One drop'), of('One drop')[0], 'tick').swing, 1 / 3);
  for (const p of x.PRESETS)
    for (const n of x.SOUNDS) {
      const b = x.starter(p.shapes, p.shapes[0], n);
      A(x.count(b) && b.beats === p.shapes[0].beats, p.en + ' ' + n);
    }
}
// a board with nothing but twelfths knows how long its beat is, or a strong beat set in 9/12 would change the tempo
{
  const g = [s({ snd: 'thud', hits: '200100100', beats: 2, metre: { groups: [3, 3, 3], per: 4.5, note: 12 } })];
  eq(x.eighths(g), 3);
  eq(x.eighths([s({ snd: 'thud', hits: '2000010000100', beats: 2.6, metre: { groups: [5, 5, 3], per: 5, note: 20 } })]), 2);
  eq(x.eighths([...g, s({ ...x.turn('tick', '2111', 4), metre: { groups: [2, 2], per: 1 } })]), 2);
}
// the count before the start is the first bar of the large signature with its strong beats, and the tempo climbs exactly on a bar, also where bars are of unequal length
{
  const pre = (name, n) => x.countIn(x.PRESETS.find(p => p.en === name).shapes, n).map(h => [h.beat, h.level]);
  eq(pre('Kolomyika', 2), [
    [-4, 2],
    [-3, 3],
    [-2, 2],
    [-1, 3],
  ]);
  eq(pre('Triplet', 1), [
    [-4, 2],
    [-3, 3],
    [-2, 1],
    [-1, 3],
  ]);
  eq(
    pre('Jurjuna', 1).map(h => h[1]),
    [2, 3, 3, 1, 3, 1, 3, 1, 3, 3]
  );
  eq(pre('Jurjuna', 1)[0][0], -5);
  eq(
    pre('Seven sixteenths', 1).map(h => h[0]),
    [-1.75, -1.5, -1.25, -1, -0.75, -0.5, -0.25]
  );
  const bars = x.barsIn([
    s({
      hits: '21112010100',
      bars: [
        { n: 4, beats: 4, metre: { groups: [2, 2], per: 1 } },
        { n: 7, beats: 3.5, metre: { groups: [2, 2, 3], per: 2 } },
      ],
    }),
  ]);
  eq(bars, [4, 3.5]);
  for (let n = 0; n < 200; n++)
    for (const b of [bars, [1.75], [0.65], [4 / 3]]) {
      const at = x.barStart(b, n);
      A.equal(x.barOf(b, at), n);
      A.equal(x.barOf(b, at + b[n % b.length] - 1e-6), n);
    }
  const climb = { bars, from: 0, bpm: 100, by: 5, every: 3, goal: 112 },
    ups = [];
  for (let b = 0, next; ups.length < 3; b = next.beat) ups.push((next = x.nextRise(climb, b)));
  eq(ups, [
    { beat: 11.5, bpm: 105 },
    { beat: 22.5, bpm: 110 },
    { beat: 34, bpm: 112 },
  ]);
  eq(
    x.nextRise({ bars: [2], from: 15, bpm: 100, by: 5, every: 8, goal: 200 }, 14),
    { beat: 30, bpm: 100 },
    'what has been played before a change of metre keeps its tempo'
  );
}
const bare = all => J(all).map(({ from, ...s }) => s); // where the metre of a pulled shape came from is not in a link
// a floor pulled by its end: steps and hits stay in place, the metre follows, a triplet is only cut whole, a loop back in the main metre has none of its own
{
  const sh = x.settle([s(x.turn('thud', '2000100010001000', 4)), s(x.turn('tick', '2111', 4)), s(x.turn('knock', '211', 4))]),
    sign = (n, i = 0) => {
      const o = x.lengthen(sh, i, n);
      if (!o) return null;
      A.equal(o.hits, sh[i].hits.slice(0, n).padEnd(n, '0'));
      const g = x.cleanGroove({ shapes: sh.map((e, j) => (j === i ? o : e)) });
      eq(x.unpack(x.pack(g)).shapes, bare(g.shapes));
      return (
        x
          .pieces(o)
          .map(p => {
            const m = x.metreOf([p], p);
            return m.top + '/' + m.bottom + '=' + m.groups.join('+') + (m.bars > 1 ? ' x' + m.bars : '');
          })
          .join(' | ') + (o.own ? '' : ' main')
      );
    };
  eq(
    [14, 15, 16, 17, 18, 20, 28, 32].map(n => sign(n)),
    ['7/8=2+2+3', '15/16=4+4+4+3', '4/4=2+2 main', '17/16=4+4+4+5', '9/8=2+2+2+3', '5/4=3+2', '4/4=2+2 | 3/4=3', '4/4=2+2 x2 main']
  );
  eq(
    [2, 4, 5, 6].map(n => sign(n, 2)),
    [null, null, null, '4/4=2+2 x2 main']
  );
}
// without a thud the tempo, the count-in and the like go by what most shapes play, in a draw by the lowest sound, whatever the order of the shapes and whichever was pulled last; a link opens the same
{
  const row = (snd, o) => s({ ...x.turn(snd, '2000100010001000', 4), metre: { groups: [2, 2], per: 1 }, ...o }),
    top = all => x.signsOf(all[x.mainOf(all)[0]], all),
    pull = (all, i, n) => {
      const o = x.lengthen(all, i, n);
      return x.tied(all.map((e, j) => (j === i ? o : e)));
    },
    orders = a => (a.length ? a.flatMap((v, i) => orders(a.filter((_, j) => j !== i)).map(r => [v, ...r])) : [[]]);
  const four = n => Array.from({ length: n }, (_, i) => row(x.SOUNDS[i + 1], { mute: i === 1 }));
  for (const [to, want] of [
    [[14, 14, 20], '7/8'],
    [[20, 14, 14], '7/8'],
    [[14, 20, 12], '7/8'],
    [[20, 14, 18], '5/4'],
    [[14, 20, 20, 14], '7/8'],
    [[20, 14, 14, 20], '5/4'],
    [[14, 14, 14], '7/8'],
    [[28, 14, 14], '7/8'],
    [[28, 28, 14], '4/4+3/4'],
  ]) {
    const ends = orders([...to.keys()]).map(o => o.reduce((all, i) => pull(all, i, to[i]), four(to.length)));
    for (const e of ends) {
      eq(top(e).replace(/:\d*/g, ''), want, to.join());
      eq(e.filter(o => !o.own).length, e.filter(o => x.signsOf(o, e) === top(e)).length);
      eq(e, ends[0], to.join());
      const g = x.cleanGroove({ shapes: J(e) });
      eq(g.shapes, e);
      eq(x.unpack(x.pack(g)).shapes, bare(e));
    }
  }
  const signs = [
    ['ding', 5],
    ['clack', 7],
    ['tick', 5],
    ['clack', 3],
  ].map(([snd, n]) => row(snd, { hits: '2'.padEnd(n, '0'), beats: n, metre: { groups: x.usual(n, 4), per: 1 } }));
  for (const all of orders(signs)) {
    eq(top(all), '5/4:');
    eq(top(all.filter(o => o !== signs[2] && o !== signs[3])), '7/4:');
    eq(x.tempoNote(all).shown, 1);
  }
}
// with a thud the main metre is the thud's, in whatever order the ends are pulled; the tempo, the count-in, Silence and MIDI go by it, a link opens the same, and back in 4/4 all share it again
{
  const four = ['thud', 'knock', 'tick'].map(n => s({ ...x.turn(n, '20101010', 4), metre: { groups: [2, 2], per: 1 } })),
    pull = (all, i, n) => x.tied(all.map((e, j) => (j === i ? x.lengthen(all, i, n) || e : e))),
    see = all => [x.signsOf(all[x.mainOf(all)[0]], all), all.map(o => +!!o.own).join('')];
  const long = pull(four, 0, 10);
  eq(see(long), ['5/4:', '011']);
  eq([x.tempoNote(long).shown, x.countIn(long, 1).length, x.mainLoop(long)], [1, 5, 5]);
  const mid = [...x.midiFile(long, 112, 12)].join();
  A(mid.includes('255,88,4,5,2,24,8'));
  eq(
    [see(pull(long, 0, 8)), see(pull(pull(four, 1, 7), 2, 7)), see(pull(long, 1, 10)), see(pull(long, 0, 16)), see(x.tied(long.slice(1)))],
    [
      ['4/4:', '000'],
      ['4/4:', '011'],
      ['5/4:', '001'],
      ['4/4:', '000'],
      ['4/4:', '00'],
    ]
  );
  eq(pull(pull(four, 0, 7), 1, 10), pull(pull(four, 1, 10), 0, 7));
  eq(x.unpack(x.pack({ bpm: 96, shapes: long })).shapes, bare(long));
  eq(see(x.cleanGroove({ shapes: four.map((o, i) => (i ? o : { ...long[0], own: true })) }).shapes), ['5/4:', '011']);
}
// the same length has the same metre, in one pull or by way of others, until strong beats are set by hand; and a signature is grouped alike, pulled or chosen in the window, but for 9/8 and 9/16, which only a pull makes of quarters
{
  const row = (hits, groups, per) => s({ hits, beats: groups.reduce((a, b) => a + b) / per, metre: { groups, per } }),
    four = row('2000100010001000', [2, 2], 1),
    by = (o, ...way) => way.reduce((v, n) => x.cleanGroove(J({ shapes: [x.lengthen([v], 0, n) || v] })).shapes[0], o),
    seen = o =>
      x
        .pieces(o)
        .map(p => {
          const m = x.metreOf([p], p);
          return m.top + '/' + m.bottom + ' ' + m.groups.join('+');
        })
        .join(' | ');
  for (const o of [four, row('201010220', [2, 2, 2, 3], 2), row('2010010', [3, 2, 2], 4)])
    for (let n = 1; n <= 32; n++) {
      const to = seen(by(o, n));
      if (!x.lengthen([o], 0, n)) continue;
      for (const way of [[14], [17], [28], [5, 31], [...Array(32).keys()].map(j => j + 1).filter(j => j < n)])
        eq(seen(by(o, ...way, n)), to, [o.hits, way, n].join(' '));
    }
  eq(
    [14, 20, 24].map(n => seen(by(four, n))),
    ['7/8 2+2+3', '5/4 3+2', '4/4 2+2 | 2/4 2']
  );
  const hand = by(four, 14);
  hand.metre = { groups: [3, 2, 2], per: 2 };
  eq(seen(by(hand, 16)), seen(by(s({ ...hand, from: 0 }), 16)));
  eq(
    [
      [row('2001010', [3, 2, 2], 4), 17],
      [s({ hits: '2000', beats: 0.8, metre: { groups: [4], per: 5, note: 20 } }), 22],
      [row('21', [1, 1], 0.5), 3],
      [row('2010', [2, 2], 1), 6],
      [row('200100', [3, 3], 2), 9],
    ].map(([o, n]) => seen(by(o, n))),
    ['7/16 3+2+2 | 3/16 3', '4/20 4 | 2/20 2', '3/2 3', '4/4 2+2 | 2/4 2', '9/8 3+3+3']
  );
  for (const n of [5, 7, 10, 11, 13, 14, 17, 19, 20]) {
    const [, top, low] = seen(by(four, n))
      .match(/^(\d+)\/(\d+)/)
      .map(Number);
    eq(seen(by(four, n)), seen(s(x.inMetre(four, x.metreOf([four], four), top, low / 4))), n + '');
  }
}
// the thud goes on top, and the main metre is its own
{
  const sh = x.settle(
      [
        ['knock', '211', 3],
        ['thud', '21111', 5],
        ['tick', '2111111', 7],
        ['thud', '2111', 4],
      ].map(([a, h, b]) => s(x.turn(a, h, b)))
    ),
    up = x.thudFirst(sh),
    top = o => x.signsOf(o[x.mainOf(o)[0]], o);
  eq(
    up.map(o => [o.snd, o.beats, !!o.own]),
    [
      ['thud', 5, false],
      ['knock', 3, true],
      ['tick', 7, true],
      ['thud', 4, true],
    ]
  );
  eq(top(up), top(sh));
  A.equal(x.thudFirst(up), up);
  // one that was added stays below, in a link too, and as another sound it is like any shape
  const low = x.cleanGroove({ shapes: [sh[0], { ...sh[1], below: true }] });
  eq(
    x.thudFirst(low.shapes).map(o => o.snd),
    ['knock', 'thud']
  );
  eq(x.opened(x.unpack(x.pack(low))).shapes, low.shapes);
  eq(top(low.shapes), top([sh[1]]));
  A(!s({ ...sh[1], below: true, snd: 'tick' }).below);
  // and every way to write a row of a link reads back as it was
  const two = o => [1, o.hits.length - 1].map((n, i) => ({ n, beats: [1, 3][i], metre: { groups: [[1, 3][i]], per: 1 } }));
  for (const o of sh)
    for (const more of [{}, { own: true }, { below: true }, { own: true, below: true }])
      for (const isLong of [false, true]) {
        const v = s({ ...o, ...more, ...(isLong && { bars: two(o), metre: 0 }) }),
          [back] = x.unpack(x.pack({ bpm: 90, shapes: [v, s({ hits: '21' })] })).shapes;
        eq([back.hits, back.below, back.metre, back.bars], [v.hits, v.below, v.metre, v.bars]);
      }
}
// a pattern opens as it will open the next time, though its metre has only now been worked out: 8/8 in twos are 4/4 at once
{
  const once = x.opened(
    x.cleanGroove({
      bpm: 100,
      shapes: [
        { snd: 'thud', hits: '11131012', beats: 8 / 3 },
        { snd: 'tick', hits: '211', beats: 1 },
      ],
    })
  );
  eq(x.opened(x.cleanGroove(J(once))), once);
}
// what cannot be heard is not in the MIDI file either
eq([...x.midiFile([s({ hits: '21' }), s({ hits: '11', vol: 0 })], 100, 4)], [...x.midiFile([s({ hits: '21' })], 100, 4)]);
// the page stays light: at most 97,500 bytes as sent, which is without its comments. On a slow phone network (1.6 Mbit/s) a thousand bytes take 5 ms; the limit is there to notice growth, so raise it only on purpose (90,000 in 1.87; the wiggle on Play took it over, the tuplets of dotted beats in 1.89 over 91,000, the even movement of 1.92 over 93,000, and long functions cut into short ones after 1.93 over 94,000, the cure of torn sound and the mix that cuts nothing off after 1.94 over 95,000, the loudness after 1.95 over 95,500, the letters і ї є ґ after 1.96 over 96,000, the words why a track cannot be pulled further after 1.97 over 97,000)
const sent = require('zlib').gzipSync(page).length;
A(sent < 97500, 'the page has grown to ' + sent + ' bytes as sent');
// the version in the menu is the one being released
const read = f => fs.readFileSync(require('path').join(__dirname, '..', f), 'utf8');
A.equal(
  page.match(/id="version">.*?([\d.]+)<\/p>/)?.[1],
  read('CHANGELOG.md').match(/^## (.+)$/m)[1],
  'the version in the menu is not the one at the top of CHANGELOG.md'
);
console.log('ok');
