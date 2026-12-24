// Run: node test/theory.test.cjs. Holds the arithmetic of the page, its ready patterns, links and MIDI files to the laws of music in theory.cjs. No dependencies. What is broken stops a release.
const fs = require('fs'),
  vm = require('vm'),
  A = require('assert'),
  T = require('./theory.cjs'),
  { near, sum, strong, leading } = T;
const src = require('../tools/build.cjs')
    .build()
    .match(/<script id="core">([\s\S]*?)<\/script>/)[1],
  names =
    'PRESETS cleanShape cleanGroove settle metreOf stepNote mainOf mainLoop signsOf tempoNote inMetre remetre usual lengthen pieces hitsBetween cycleOf countIn barsIn tied thudFirst dice pack unpack midiFile'.split(
      ' '
    );
const c = { btoa, atob, console };
vm.createContext(c);
vm.runInContext(src + ';this.x={' + names + '}', c);
const x = c.x,
  eq = (a, b, m) => A.deepStrictEqual(JSON.parse(JSON.stringify(a)), JSON.parse(JSON.stringify(b)), m);
const clean = o => x.settle([x.cleanShape(o)])[0],
  row = (hits, beats, metre, more) => clean({ snd: 'thud', hits, beats, metre, ...more }),
  signOf = s => {
    const m = x.metreOf([s], s);
    return m.top + '/' + m.bottom;
  },
  on = s => [...s.hits].flatMap((h, i) => (h === '0' ? [] : [(i * s.beats) / s.hits.length]));
const common = { groups: [2, 2], per: 1 },
  bell = { groups: [3, 3, 3, 3], per: 3 },
  to = (s, sign, way = x.remetre) => {
    const [top, low] = T.open(sign),
      m = x.metreOf([s], s),
      threes = (s.metre.per * 4) % 3 ? 2 : 3,
      note = Number.isInteger(Math.log2(low)) ? undefined : low,
      next = way(s, m, top, (low * threes) / 8, undefined, note);
    return next && x.cleanShape(next);
  };

// Every signature from 1 to 32 over whatever a note can be, reached from 4/4 and from 12/8: the bar is as long as it says, an eighth stays as long as it was, the strong beats go by twos and threes, and the tempo counts the beat
for (const [old, eighth] of [
  [row('2111', 4, common), 0.5],
  [row('2111', 4, bell), 1 / 3],
])
  for (const low of [2, 4, 8, 16, 32])
    for (let top = 1; top <= 32; top++) {
      const s = to(old, top + '/' + low);
      if (!s) continue;
      const sign = signOf(s),
        m = x.metreOf([s], s),
        bars = (s.beats * m.per) / m.top;
      A.equal(sign, top + '/' + low);
      A(near(s.beats, bars * T.barLength(sign) * 2 * eighth), `${sign} lasts ${s.beats}`);
      A(T.grouped(sign, m.groups), `${sign} goes ${m.groups.join('+')}`);
      A.equal(T.notPlain(sign, m.groups), '');
      A(
        near(x.tempoNote([s]).shown, T.beatOf(sign, m.groups)),
        `the tempo of ${sign} counts ${x.tempoNote([s]).shown} of a quarter, not ${T.beatOf(sign, m.groups)}`
      );
      {
        const loud = x.countIn([s], 1).map(h => [0, 2, 3, 0, 1][h.level]),
          [all, lead] = [strong, leading].map(f => f(m.groups));
        eq(
          loud,
          Array.from({ length: top }, (_, i) => (i ? (lead.includes(i) ? 2 : +all.includes(i)) : 3)),
          `the count before ${sign}`
        );
      }
      A(near(x.mainLoop([s]), s.beats));
      A(x.barsIn([s]).every(b => near(b, m.top / m.per)));
    }
// What the books say: where the beats of a bar are, in its own counts, and its beat in quarters. Both a chosen metre and a thud that is on every beat, or on the strong ones, must be there.
// Of unequal beats the books give several orders: 7/8 is 2+2+3 or 3+2+2, 10/8 also 2+3+2+3 or 3+2+3+2 (https://pressbooks.uiowa.edu/twentieth-and-twenty-first-century-music/chapter/meter/), 5/8 is 2+3 or 3+2 (https://intmus.github.io/inttheory/21-advanced-scales-and-meters/b1-ex-advancedmeterandrhythm.html). Which one comes first is OURS
const BOOK = {
  '2/4': [[0, 1], 1],
  '3/4': [[0, 1, 2], 1],
  '4/4': [[0, 1, 2, 3], 1],
  '5/4': [[0, 1, 2, 3, 4], 1],
  '2/2': [[0, 1], 2],
  '3/2': [[0, 1, 2], 2],
  '6/4': [[0, 3], 3],
  '6/8': [[0, 3], 1.5],
  '9/8': [[0, 3, 6], 1.5],
  '12/8': [[0, 3, 6, 9], 1.5],
  '5/8': [[0, 2], 0.5],
  '7/8': [[0, 2, 4], 0.5],
  '8/8': [[0, 3, 6], 0.5],
  '10/8': [[0, 3, 6, 8], 0.5],
};
for (const [sign, [beats, note]] of Object.entries(BOOK)) {
  for (const hits of ['2111', '20101010', '2000100010001000']) {
    const s = to(row(hits, 4, common), sign);
    A(near(x.tempoNote([s]).shown, note), sign);
    if (sign[2] !== '2' && sign !== '4/4')
      eq(
        on(s).map(b => Math.round(b * s.metre.per * 1e6) / 1e6),
        beats,
        `a thud on every beat of 4/4, in ${sign}`
      );
  }
  for (const hits of ['21', '2010', '20001000']) {
    const s = to(row(hits, 4, common), sign),
      at = on(s).map(b => b * s.metre.per),
      all = strong(s.metre.groups);
    if (sign[2] !== '2' && sign !== '4/4')
      A(
        at.every(c => beats.some(b => near(b, c))) && at[0] === 0,
        `a thud on 1 and 3 of 4/4, ${hits}, is on ${at.map(c => +(c + 1).toFixed(2))} of ${sign}`
      );
    if (sign === '12/8') eq(at.map(Math.round), leading(s.metre.groups), 'a thud on 1 and 3 of 4/4 is on 1 and 7 of 12/8');
  }
}
// The signature follows the strong beats, whoever sets them, also in a shape kept from before, and nothing that sounds changes with it
for (const [sign, groups, want] of [
  ['6/8', [2, 2, 2], '3/4 3'],
  ['8/8', [2, 2, 2, 2], '4/4 2+2'],
  ['10/8', [2, 2, 2, 2, 2], '5/4 3+2'],
  ['12/8', [2, 2, 2, 2, 2, 2], '3/2 3'],
  ['6/4', [2, 2, 2], '3/2 3'],
  ['12/16', [2, 2, 2, 2, 2, 2], '3/4 3'],
  ['15/20', [5, 5, 5], '3/4 3'],
  ['5/20', [5], '1/4 1'],
  ['12/12', [3, 3, 3, 3], '4/4 2+2'],
  ['6/8', [3, 3], '6/8 3+3'],
  ['8/8', [3, 3, 2], '8/8 3+3+2'],
  ['4/20', [4], '4/20 4'],
  ['15/20', [5, 5, 3, 2], '15/20 5+5+3+2'],
])
  for (const threes of [2, 3]) {
    const [top, low] = T.open(sign),
      per = (low * threes) / 8,
      s = x.cleanShape({
        snd: 'thud',
        hits: '1'.repeat(top),
        beats: top / per,
        metre: { groups, per, ...(!Number.isInteger(Math.log2(low)) && { note: low }) },
      }),
      [to] = x.cleanGroove({ shapes: [s] }).shapes;
    if (!near(s.beats, top / per)) continue;
    const m = x.metreOf([to], to);
    eq(signOf(to) + ' ' + m.groups.join('+'), want, sign);
    eq([to.hits, to.beats, m.bars], [s.hits, s.beats, 1], sign);
    eq(x.hitsBetween(to, 0, 9), x.hitsBetween(s, 0, 9));
    A(near(m.top / m.per, s.beats));
  }
// nor does Swing begin or cease by it: six eighths of 6/8 have none, those of 3/4 would, and the thirtieths of 15/20 have it
for (const [n, beats, groups, per, note] of [
  [6, 3, [2, 2, 2], 2],
  [12, 3, [2, 2, 2], 2],
  [30, 3, [5, 5, 5], 5, 20],
]) {
  const s = x.cleanShape({ snd: 'thud', hits: '12'.repeat(n / 2), beats, swing: 1 / 3, metre: { groups, per, note } }),
    [to] = x.cleanGroove({ shapes: [s] }).shapes;
  A.equal(signOf(to), '3/4');
  x.hitsBetween(s, 0, 9).forEach((h, i) => A(near(h.beat, x.hitsBetween(to, 0, 9)[i].beat, 1e-3), `${n} steps with swing`));
}

// The note of a step, for every number of steps in every signature. By name: seven in 3/4 were once dotted eighths
for (const top of Array.from({ length: 32 }, (_, i) => i + 1))
  for (const low of [2, 4, 8, 16, 32, 12, 20, 28])
    for (const old of [common, bell]) {
      const s = to(row('2111', 4, old), top + '/' + low);
      if (s)
        for (let n = 1; n <= 32; n++) {
          const v = clean({ ...s, hits: '2'.padEnd(n, '0'), was: undefined }),
            note = x.stepNote([v], v),
            m = x.metreOf([v], v);
          if (note && !note.ratio) A.equal(T.noteWrong(note, T.barLength(signOf(v)) * m.bars, n, signOf(v), m.groups), '');
        }
    }
for (const [sign, n, note, dot, over] of [
  ['3/4', 7, 8],
  ['3/4', 5, 4],
  ['4/4', 7, 4],
  ['4/4', 5, 4],
  ['2/4', 3, 4],
  ['3/8', 7, 16],
  ['6/8', 7, 8],
  ['6/8', 5, 8, , 6],
  ['6/8', 10, 8],
  ['6/4', 5, 4, , 6],
  ['12/8', 5, 4, true],
  ['12/8', 7, 4, true],
  ['12/8', 9, 8, , 12],
  ['12/8', 10, 8, , 6],
  ['12/8', 11, 8, , 12],
  ['9/8', 15, 8],
]) {
  const s = clean({ ...to(row('2111', 4, common), sign), hits: '2'.padEnd(n, '0'), was: undefined }),
    got = x.stepNote([s], s);
  eq([got.note, got.dot, got.over || 0], [note, !!dot, over || 0], `${n} steps in ${sign}`);
}
// The ready patterns, as their sources give them (HANDOFF.md): the metre at the top, how it goes, and on which steps the rhythm is
const READY = {
  Tresillo: ['4/4', , 'thud', 8, [1, 4, 7]],
  'Son clave': ['4/4', , 'clack', 16, [1, 4, 7, 11, 13]],
  'Bembé': ['12/8', '3+3+3+3', 'ding', 12, [1, 3, 5, 6, 8, 10, 12]],
  Mendiani: ['12/8', '3+3+3+3', 'thud', 12, [2, 3, 11, 12]],
  Chaabi: ['12/8', '3+3+3+3', 'thud', 12, [5, 11]],
  'One drop': ['4/4', , 'thud', 4, [3]],
  'Samba-reggae': ['2/4', , 'thud', 2, [2]],
  Jurjuna: ['10/8', '3+2+2+3', 'thud', 10, [1, 4, 6, 8]],
  Tamzara: ['9/8', '2+2+2+3', 'thud', 9, [1, 3, 5, 7, 8]],
  Daldala: ['5/8', '2+3', 'knock', 5, [1, 3, 4]],
  'Kolomyika': ['2/4', , 'clack', 16, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 15]],
  'Hanter-dro': ['3/4', , 'thud', 6, [1, 2, 3, 5]],
  'French march': ['2/2', , 'knock', 8, [1, 2, 3, 4, 5]],
  'After Reich': ['12/8', , 'clack', 12, [1, 2, 3, 5, 6, 8, 10, 11]],
  'Seven sixteenths': ['7/16'],
  'Seventeen sixteenths': ['17/16'],
  'Thirteen twentieths': ['13/20'],
  Triplet: ['4/4', , 'tick', 3, [1, 2, 3]],
  Quintuplet: ['4/4', , 'thud', 5, [1, 2, 3, 4, 5]],
};
// The thud is on every strong beat. On purpose, and nowhere else, it leaves one: five in the time of four, 3+3+2 against 4/4, a late feel (OURS), and four rhythms whose sources put the lowest drum elsewhere and leave the first beat without it. For these the very steps of the thud are given above
const OFF = ['Mendiani', 'Chaabi', 'One drop', 'Samba-reggae'],
  LEAVES = ['Quintuplet', 'Tresillo', ...OFF, 'The limp'],
  left = [];
for (const p of x.PRESETS) {
  const top = p.shapes[x.mainOf(p.shapes)[0]],
    sign = signOf(top),
    [want, groups, snd, steps, hits] = READY[p.en] || ['4/4'];
  A.equal(sign, want, p.en);
  if (groups) A.equal(top.metre.groups.join('+'), groups, p.en);
  A(!/\d/.test(p.uk + p.en), p.en);
  if (snd) {
    const s = p.shapes.find(s => s.snd === snd);
    eq([s.hits.length, [...s.hits].flatMap((h, i) => (h === '0' ? [] : [i + 1]))], [steps, hits], p.en);
  }
  for (const s of p.shapes) {
    const m = x.metreOf(p.shapes, s);
    A(T.grouped(signOf(s), m.groups), p.en);
    if (s.snd !== 'thud') continue;
    const at = on(s),
      all = Array.from({ length: Math.round(m.bars) }, (_, b) => strong(m.groups).map(c => (b * m.top + c) / m.per)).flat();
    A.equal(at[0] !== 0, OFF.includes(p.en), `${p.en}: the thud and the first beat`);
    if (!all.every(b => at.some(a => near(a, b)))) left.push(p.en);
  }
}
eq(left, LEAVES, 'ready patterns whose thud leaves a strong beat');
// Steps in the same bar are even: a triplet is three in the time of the bar, and of two rows only the first hits fall together unless their numbers have a common divisor
for (let a = 1; a <= 12; a++)
  for (let b = 1; b <= 12; b++) {
    const [p, q] = [a, b].map(n => x.hitsBetween(row('1'.repeat(n), 4, common), 0, 4).map(h => h.beat)),
      gcd = (a, b) => (b ? gcd(b, a % b) : a);
    p.forEach((v, i) => A(near(v, (4 * i) / a)));
    A.equal(p.filter(v => q.some(w => near(v, w))).length, gcd(a, b), `${a} against ${b}`);
  }
// A track pulled by its end, from every ordinary metre, in several kinds of steps, to every length, beside tracks in any other metre: it keeps its own. In 1.87 a thud in 2/2 beside a 5/8 went 2/2, 5/8, 2/2, 3/2 on the way, as soon as its length was whole bars of the neighbour
{
  const signs = ['2/4', '3/4', '4/4', '5/4', '2/2', '3/2', '5/8', '6/8', '7/8', '9/8', '10/8', '7/16'],
    bar = (snd, sign, r, k = 1) => {
      const o = to(row('2111', 4, common, { snd }), sign),
        top = T.open(sign)[0],
        n = (top * k) / r;
      return Number.isInteger(n)
        ? clean({ snd, hits: '2'.padEnd(n, '0'), beats: (o.beats / x.metreOf([o], o).bars) * k, metre: { groups: o.metre.groups, per: o.metre.per } })
        : null;
    };
  let many = 0;
  for (const mine of signs)
    for (const [r, k] of [
      [1, 1],
      [0.5, 1],
      [2, 1],
      [1, 2],
      [4, 4],
    ])
      for (const other of signs)
        for (const snd of ['thud', 'tick']) {
          const s = bar(snd, mine, r, k),
            o = bar(snd === 'thud' ? 'tick' : 'thud', other, 1);
          if (!s) continue;
          const all = x.tied([s, o]);
          for (let n = 1; n <= 32; n++) {
            const p = x.lengthen(all, 0, n);
            if (!p) continue;
            many++;
            A.equal(
              T.pulledWrong(s, p, [o], snd === 'thud' ? null : o),
              '',
              `${snd} in ${mine}, ${s.hits.length} steps, pulled to ${n} beside ${other}`
            );
          }
        }
  A(many > 10000, many);
  const all = x.tied([bar('thud', '2/2', 1), bar('knock', '5/8', 1), bar('tick', '2/2', 0.25)]),
    see = n => {
      const p = x.lengthen(all, 0, n),
        m = x.pieces(p).map(b => x.metreOf([b], b));
      return m.map(m => m.top + '/' + m.bottom + '*' + m.bars).join(' ');
    }; // the owner's own board, 24 December 2026
  eq([3, 4, 5, 6, 7, 8, 9, 10].map(see), ['3/2*1', '2/2*2', '2/2*1 3/2*1', '2/2*3', '2/2*2 3/2*1', '2/2*4', '2/2*3 3/2*1', '2/2*5']);
}
// The dice, a few hundred throws: real signatures, a main metre that is the thud's, and always a thud (the owner's choice), on the first beat
let seed = 1;
const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647,
  throws = Array.from({ length: 400 }, () => x.dice(rnd));
for (const g of throws) {
  const lead = g.findIndex(s => s.snd === 'thud');
  A(!lead);
  g.forEach(s => {
    const m = x.metreOf(g, s);
    A(T.grouped(signOf(s), m.groups), signOf(s));
    A.equal(!s.own, x.signsOf(s, g) === x.signsOf(g[x.mainOf(g)[0]], g));
  });
  A.notEqual(g[0].hits[0], '0', `the dice: a thud without the first beat, ${g[0].hits} in ${signOf(g[0])}`);
}
// Whatever is played, with swing, drift and hits beside their steps too: it sounds when the laws say, all comes together again when they say, a link opens the same music, and a MIDI file has the same bars, speed and notes
const NOTES = { thud: 36, knock: 37, tick: 42, clack: 76, ding: 53, hiss: 70 };
for (const [i, shapes] of [...x.PRESETS.map(p => p.shapes), ...throws].entries()) {
  const g = x.cleanGroove({
      bpm: 90 + (i % 60),
      shapes: shapes.map((s, j) =>
        i % 3
          ? {
              ...s,
              swing: (i + j) % 4 ? s.swing : 1 / 3,
              ...((i + j) % 5 ? {} : { walk: 1, every: 1 + (i % 3) }),
              ...((i + j) % 7 ? {} : { nudge: { [s.hits.search(/[1-3]/)]: 0.2 } }),
            }
          : s
      ),
    }),
    all = g.shapes,
    tell = JSON.stringify(all);
  for (const s of all) {
    const got = x.hitsBetween(s, 0, 24 - 1e-9),
      want = T.heard(s, 0, 24 - 1e-9);
    eq(got.map(h => [+h.beat.toFixed(5), h.level]).sort(), want.map(h => [+h.at.toFixed(5), h.level]).sort(), tell);
  }
  const C = x.cycleOf(all);
  A(near(C / T.fullCycle(all), 1), `all together after ${C}, not ${T.fullCycle(all)}: ${tell}`);
  const back = x.unpack(x.pack(g));
  eq(
    [back.bpm, back.shapes.map(s => [x.signsOf(s, back.shapes), T.heard(s, 0, 12), !!s.own])],
    [g.bpm, all.map(s => [x.signsOf(s, all), T.heard(s, 0, 12), !!s.own])],
    tell
  );
  const top = all[x.mainOf(all)[0]],
    sign = signOf(top),
    k = T.barLength(sign) / (x.metreOf(all, top).top / x.metreOf(all, top).per),
    midi = T.readMidi(x.midiFile(all, g.bpm, 12));
  A(near(midi.quarters / (g.bpm * k), 1, 1e-4), tell);
  eq(midi.signs, /20$/.test(sign) ? [] : [[0, sign]], tell);
  const notes = all
      .filter(s => !s.mute)
      .flatMap(s => T.heard(s, 0, 12).map(h => [NOTES[s.snd], h.at * k]))
      .sort((a, b) => a[1] - b[1] || a[0] - b[0]),
    got = midi.notes.map(([t, n]) => [n, t]).sort((a, b) => a[1] - b[1] || a[0] - b[0]);
  A.equal(got.length, notes.length, tell);
  for (const n of new Set(notes.map(e => e[0]))) {
    const of = a => a.filter(e => e[0] === n).map(e => e[1]);
    of(got).forEach((t, j) => A(near(t, of(notes)[j], 2e-3), tell));
  }
}
// In a file no note ends after the next one of the same sound has begun, however close they are and whichever shape they are from: many programs would cut that one short
{
  const thick = { snd: 'tick', hits: '1'.repeat(32), beats: 1 },
    { notes, ends } = T.readMidi(
      x.midiFile([thick, { ...thick, hits: '11111', beats: 1, nudge: { 1: 0.49, 2: -0.49 } }, { ...thick, snd: 'hiss' }].map(clean), 100, 3)
    );
  A.equal(ends.length, notes.length);
  for (const n of [42, 70]) {
    const on = [...new Set(notes.filter(e => e[1] === n).map(e => e[0]))].sort((a, b) => a - b),
      off = ends.filter(e => e[1] === n).map(e => e[0]);
    on.forEach((t, i) =>
      A.equal(off.filter(e => e > t && e <= (on[i + 1] ?? 9)).length, notes.filter(e => e[1] === n && e[0] === t).length, `the end of a note at ${t}`)
    );
  }
}
// Polyrhythm: one bar cut in different ways. All of it comes round with the bar, and the metre is one. Polymetre: bars of different length and one short note (https://en.wikipedia.org/wiki/Metre_(music) ; that this note is the eighth is OURS)
for (const [a, b] of [
  [3, 4],
  [4, 5],
  [7, 8],
]) {
  const g = x.tied([a, b].map(n => clean({ ...to(row('2111', 4, common), '4/4'), hits: '2'.padEnd(n, '1'), was: undefined })));
  eq(g.map(signOf), ['4/4', '4/4']);
  A(near(x.cycleOf(g), g[0].beats), `${a} against ${b}`);
}
for (const [a, b, eighths] of [
  ['4/4', '7/8', 56],
  ['3/4', '5/8', 30],
  ['4/4', '17/16', 136],
  ['6/8', '4/4', 24],
]) {
  const g = x.tied([a, b].map(sign => to(row('2111', 4, common), sign))),
    long = g.map((s, i) => (T.barLength([a, b][i]) * 2) / s.beats);
  eq(g.map(signOf), [a, b]);
  A(near(long[0], long[1]), `an eighth in ${a} and in ${b}`);
  A(near(x.cycleOf(g) * long[0], eighths), `${a} against ${b}`);
}
// 9/8 is not one metre but two: in threes it counts dotted quarters, as 2+2+2+3 eighths
for (const [groups, beat] of [
  [[3, 3, 3], 1.5],
  [[2, 2, 2, 3], 0.5],
]) {
  const s = clean({ snd: 'thud', hits: '211111111', beats: 4.5, metre: { groups, per: 2 } });
  A.equal(signOf(s), '9/8');
  A(near(x.tempoNote([s]).shown, beat) && near(T.beatOf('9/8', groups), beat), groups.join('+'));
}
// A hit beside its step is at most half a step off, so it stays the hit of that step, and it changes neither the metre nor the length. OURS
for (const v of [0.2, -0.5, 0.7, -3, 99]) {
  const plain = clean({ ...to(row('2111', 4, common), '7/8'), hits: '2111111', was: undefined }),
    s = clean({ ...plain, nudge: { 1: v } }),
    [off] = Object.values(s.nudge);
  A(Math.abs(off) <= 0.5 && Math.sign(off) === Math.sign(v));
  eq([signOf(s), s.beats, s.hits], [signOf(plain), plain.beats, plain.hits]);
  const each = s.beats / s.hits.length;
  A(x.hitsBetween(s, 0, s.beats - 1e-9).every(h => Math.abs(h.beat / each - Math.round(h.beat / each)) <= 0.5 + 1e-6));
}
// Every loop begins on the first strong beat: OURS, no upbeat and no cycle whose weight is at its end. Nothing sounds before beat 0
for (const p of x.PRESETS)
  for (const s of p.shapes) {
    const [first, ...rest] = x.countIn([s], 1);
    A(first.level === 2 && rest.every(c => c.level !== 2 || c.beat === first.beat));
    A(x.hitsBetween(s, 0, 9).every(h => h.beat >= (-0.5 * s.beats) / s.hits.length));
  }
console.log('ok');
