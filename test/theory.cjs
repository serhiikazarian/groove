// The laws of music that Kolorytm must keep, written apart from the page: nothing here is taken from the page, or a mistake there would be its own judge.
// `theory.test.cjs` holds the arithmetic to them, the part `laws` of `browser.test.cjs` holds what is seen and heard. Either stops a release.
// Sources: signatures, beats and dotted beats, https://viva.pressbooks.pub/openmusictheory/chapter/compound-meters-and-time-signatures/ ; unequal beats, https://openbooks.library.baylor.edu/rhythm/chapter/22/ ;
// tuplets, https://viva.pressbooks.pub/openmusictheory/chapter/other-rhythmic-essentials/ , and in which note they are written, https://openbooks.library.baylor.edu/rhythm/chapter/21/ ; swing, https://viva.pressbooks.pub/openmusictheory/chapter/swing-rhythms/ , of sixteenths too, https://en.wikipedia.org/wiki/Swing_(jazz_performance_style)
// What theory leaves open is marked OURS: a convention of this page, which may be changed on purpose. The rest may not.
const sum = a => a.reduce((x, y) => x + y, 0),
  near = (a, b, by = 1e-6) => Math.abs(a - b) <= by,
  whole = (v, by = 1e-6) => near(v, Math.round(v), by),
  power = v => whole(Math.log2(v));
const mod = (a, n) => ((a % n) + n) % n,
  SOUNDS = ['thud', 'knock', 'tick', 'clack', 'ding', 'hiss'];
const open = sign => sign.split('/').map(Number);

/** How long a bar is, in quarters: the upper number of the notes that the lower one names. */
const barLength = sign => {
  const [top, low] = open(sign);
  return (top * 4) / low;
};
/** The beat of a bar, in quarters. */
function beatOf(sign, groups) {
  const [top, low] = open(sign),
    note = 4 / low;
  if (!power(low)) return 1; // OURS: a twentieth is no note one can draw, so a quarter
  if (top > 3 && groups.every(g => g % 3 === 0)) return 3 * note; // compound: 6, 9, 12 in threes, a dotted note
  if (low <= 4 || (top <= 3 && low === 8)) return note; // simple: the lower number is the beat. OURS: 3/8 counts eighths, though it "may only have one beat per measure", https://human.libretexts.org/Bookshelves/Music/Music_Theory/Understanding_Basic_Music_Theory_(Schmidt-Jones)/02%3A_Notation_-_Time/2.03%3A_Time_Signature
  if (low === 8) return top > 4 && groups.every(g => g % 2 === 0) ? 1 : note; // unequal beats have only the eighth in common
  if (top === 3) return 3 * note;
  let same = 1;
  while (groups.every(g => g % (2 * same) === 0)) same *= 2;
  if (same * note >= 0.5) return Math.min(1, same * note); // what unequal beats have in common, if it is an eighth or longer
  return 4 / 2 ** Math.max(2, Math.ceil(Math.log2(4 / (top * note)) - 1e-9)); // OURS: uneven sixteenths count quarters, or in a bar shorter than one the longest note that goes in it. OURS too: three of them, 3/16 and 3/32, are one dotted beat
}
/** Where the strong beats of a bar are, counted from 0: where the groups begin. */
const strong = groups => groups.map((_, i) => sum(groups.slice(0, i)));
/** Those of them that lead the bar. Four equal beats of three or four counts are like 4/4: the third is stronger than the second and the fourth, so 12/8 has 1 and 7. https://human.libretexts.org/Courses/Sierra_College/Equipping_the_Musical_Ear/04%3A_Compound_Meter/4.05%3A_Compound_Quadruple_Meter */
const leading = groups =>
  strong(groups).filter((_, i) => !(groups.length === 4 && groups[0] > 2 && groups.every(g => g === groups[0])) || i % 2 === 0);
/** The signature says how the bar goes. Six eighths in twos are 3/4 and not 6/8 (https://www.open.edu/openlearn/history-the-arts/music/an-introduction-music-theory/content-section-3.8), so notes in nothing but twos are written in the note twice as long; and what is whole quarters needs no 15/20. The source speaks of 6/8 only; that 8/8, 10/8, 12/8, 6/4 and sixteenths go the same way is OURS, reasoned from it. OURS too is 5/20 as 1/4: a fraction reduced, the bar as long as before. (Not to be mixed up with a piece in 4/3 written in 4/4, https://en.wikipedia.org/wiki/Time_signature : there the bar gets another length, and the tempo with it.) Gives back what is broken. 2/8 and 4/8 are written so by habit. */
function notPlain(sign, groups) {
  const [top, low] = open(sign);
  if (!power(low)) return groups.every(g => g === low / 4) ? `${sign} is ${groups.length}/4` : '';
  return groups.length > 2 && groups.every(g => g === 2) && (low > 4 || (low === 4 && top === 6))
    ? `${sign} goes in twos, that is ${top / 2}/${low / 2}`
    : '';
}
/** Whether a bar may be grouped so: by twos and threes, so two strong beats never touch (Lerdahl and Jackendoff, Metrical Well-Formedness Rule 3, https://en.wikipedia.org/wiki/Generative_theory_of_tonal_music : two or three apart at every level; where the groups here have four or five, the level between is there and is not marked. A model of Western tonal metre, not a law for all music: https://www.mtosmt.org/issues/mto.23.29.1/mto.23.29.1.sullivan.html , 3.8, makes it a preference. That the page keeps to it is OURS), but where every count is a beat by itself, as in 2/2. OURS: quarters in sixteenths go by four, with what is left over at the end, though there are dances in 10/16 as 3+2+2+3; and a beat cut into five goes by fives. OURS too is `free`: somebody has set strong beats by hand, and may leave out as many as they like. */
function grouped(sign, groups, free) {
  const [top, low] = open(sign);
  if (sum(groups) !== top) return false;
  if ((top < 4 && groups.length === 1) || (low < 4 && groups.every(g => g === 1))) return true;
  if (free) return groups.every(g => g > 1);
  return groups.every(g => g >= 2 && (g < 4 || (low > 8 && g <= low / 4 + 1)));
}
/** The bars of a shape as it is kept: { n steps, beats, groups, bar: how long one bar is in beats }. `beats` are the page's own; only their proportions are used. */
const barsOf = s =>
  (s.bars || [{ n: s.hits.length, beats: s.beats, metre: s.metre }]).map(b => ({ ...b, groups: b.metre?.groups, per: b.metre?.per }));
/** When step j sounds, in beats from the start of the loop, by even division of the bar. Swing makes late the second of two steps, and only steps that cut a count in two, four, eight; the sources know it of eighths and sixteenths, that nothing else swings is OURS. The step on the count never moves. */
function timeOf(s, j, off = 0) {
  let from = 0,
    start = 0;
  for (const b of barsOf(s)) {
    if (j >= from + b.n) {
      from += b.n;
      start += b.beats;
      continue;
    }
    const i = j - from,
      each = b.beats / b.n,
      inCount = 1 / each / (b.per || 1),
      late = i % 2 && inCount > 1 && power(inCount) ? s.swing : 0;
    return start + (i + off + late) * each;
  }
}
/** Every hit of a shape from beat a to beat b: { at, level }. Drift moves the pattern earlier by whole steps, every so many loops. */
function heard(s, a, b) {
  const n = s.hits.length,
    out = [];
  for (let k = Math.max(0, Math.floor(a / s.beats) - 1); k * s.beats < b + s.beats; k++)
    for (let i = 0; i < n; i++)
      if (s.hits[i] !== '0') {
        const at = k * s.beats + timeOf(s, mod(i - Math.floor(k / s.every) * s.walk, n), s.nudge[i] || 0);
        if (at >= a - 1e-9 && at < b - 1e-9) out.push({ at, level: +s.hits[i] });
      }
  return out.sort((x, y) => x.at - y.at);
}
/** The smallest time after which all loops begin together again. */
function fullCycle(shapes) {
  const K = 27720,
    gcd = (a, b) => (b ? gcd(b, a % b) : a),
    loops = shapes.map(s => Math.round(s.beats * K) * (s.walk ? (s.every * s.hits.length) / gcd(s.hits.length, s.walk) : 1));
  return loops.reduce((a, b) => (a / gcd(a, b)) * b) / K;
}
/** When the counts of a loop come that `of` names for one bar, in beats. */
const placesOf = (s, of) => {
  const { groups, per } = s.metre,
    top = sum(groups);
  return Array.from({ length: Math.round((s.beats * per) / top) }, (_, b) => of(groups).map(c => (b * top + c) / per)).flat();
};
const hitsOn = s => [...s.hits].flatMap((c, i) => (c === '0' ? [] : [(i * s.beats) / s.hits.length])),
  simple = s => !s.bars && s.metre && !Object.keys(s.nudge).length && whole((s.beats * s.metre.per) / sum(s.metre.groups));
/** For the rule that hits on the beats go with the beats into another metre, OURS, the owner's choice. Whether the hits are on all strong beats and nowhere else; whether they are on beats alone, the first one among them. Beats are the counts, or where these are eighths and shorter, the groups. */
const onStrong = s =>
  simple(s) &&
  [leading, strong]
    .map(of => placesOf(s, of))
    .some(want => {
      const have = hitsOn(s);
      return have.length === want.length && have.every((v, i) => near(v, want[i]));
    });
const onBeats = s =>
  simple(s) &&
  (all => {
    const have = hitsOn(s);
    return have[0] === 0 && have.every(v => all.some(b => near(v, b)));
  })([...placesOf(s, strong), ...(s.metre.per < 2 ? placesOf(s, g => Array.from({ length: sum(g) }, (_, i) => i)) : [])]);

/** The longest rest that joins the bar before it: one beat, or where the beats are unequal, one count. */
function joins({ groups, per, note }) {
  const low = note || (power(per) ? 4 * per : (per * 8) / 3),
    count = 4 / low,
    top = sum(groups),
    beat = beatOf(top + '/' + low, groups),
    even = low <= 4 || groups.every(g => whole((g * count) / beat));
  return even ? Math.max(1, beat / count) / per : 1 / per;
}
/** A track pulled by its end keeps its own metre: whole bars of it stay, and what is left over joins the last one if it is no longer than a beat (`joins`), or else is a bar of its own: 22/16 is easier as a bar of 4/4 and one of 6/16, and 19/16 is read both ways, whole and as 4/4 and 3/16, https://www.premierguitar.com/obsessive-progressive-how-to-decode-advanced-polymeters . Where the new length is no whole number of its bars, two things may take their place: a shape other than the thud may be whole bars of the main metre, if a step stands on every bar line; and a loop just as long as the one bar of another shape may share that bar. A signature stands once, where the metre changes, and a bar line never falls inside a step.
    OURS is that a pull works so, and where a rest is short enough to join. That a signature holds until another one comes is notation. `root` is the shape before it was first pulled, `to` as it is now, `others` the rest, `main` the shape that leads, if that is another one. Gives back what is broken, in words. */
function pulledWrong(root, to, others, main) {
  const one = s => barsOf(s).length === 1 && s.metre,
    bar = s => sum(s.metre.groups) / s.metre.per,
    name = b => b.groups.join('+') + ' by ' + b.per + (b.note ? ' of ' + b.note : ''),
    as = s => barsOf(s).map(b => ({ ...b, note: b.metre?.note }));
  if (!one(root)) return '';
  const B = bar(root),
    J = joins({ ...barsOf(root)[0], note: root.metre.note }),
    own = name(as(root)[0]),
    all = as(to),
    T = to.beats,
    starts = all.map((_, i) => sum(all.slice(0, i).map(b => b.n))),
    said = all.map(b => `${name(b)}, ${+(b.beats / B).toFixed(3)} bars`).join(' | ');
  if (all.some(b => !b.groups)) return '';
  for (let i = 1; i < all.length; i++)
    if (!near(timeOf({ ...to, swing: 0 }, starts[i]), sum(all.slice(0, i).map(b => b.beats)))) return `a bar line inside a step: ${said}`;
  if (whole(T / B)) return all.length === 1 && name(all[0]) === own ? '' : `${T / B} whole bars of ${own} have become ${said}`;
  if (all.length === 1) {
    const other = others.find(o => one(o) && name(as(o)[0]) === name(all[0]) && near(bar(o), T) && near(o.beats, T));
    if (other) return '';
    if (main && all[0].groups && (one(main) ? name(as(main)[0]) === name(all[0]) : false) && whole(T / bar(main)))
      return Array.from({ length: Math.round(T / bar(main)) }, (_, k) => (k * bar(main) * to.hits.length) / T).every(v => whole(v))
        ? ''
        : `a bar line of the main metre inside a step: ${said}`;
    return T <= B + J + 1e-6 ? '' : `one bar out of ${+(T / B).toFixed(3)}: ${said}`;
  }
  if (main && !one(main)) return ''; // whole rounds of a main metre that itself changes
  const last = all.at(-1);
  if (all.length !== 2 || name(all[0]) !== own || !whole(all[0].beats / B)) return `its own bars of ${own} are not kept: ${said}`;
  return (last.beats > B ? last.beats - B <= J + 1e-6 : last.beats > J + 1e-6) && near(last.beats, sum(last.groups) / last.per)
    ? ''
    : `the last bar is ${said}`;
}

/** The shape whose metre the tempo, the count-in, Silence, the climb and a file go by: the thud, or else the lowest sound among those in the metre that most play. */
const LOW = ['thud', 'knock', 'clack', 'ding', 'tick', 'hiss'];
function mainly(shapes, own) {
  const thud = shapes.findIndex(s => s.snd === 'thud');
  if (thud >= 0) return thud;
  const many = own.map(v => own.filter(o => o === v).length),
    most = Math.max(...many),
    rows = own.flatMap((_, i) => (many[i] === most ? [i] : []));
  return rows.reduce((a, b) => (LOW.indexOf(shapes[b].snd) < LOW.indexOf(shapes[a].snd) ? b : a));
}

/** What stands on the page, held to the laws. `seen` is { bpm, shapes, sel, top: the signatures of the shape that leads, signs: those of each shape, lead: that shape, or -1, shown: the signatures that stand beside each, note, number: the tempo, counts: the strokes of each shape, spots: where its steps stand, bar: which bar is chosen, or -1 if that is not written, steps: how many it has, light: which signatures are light, hint, written: the note in the hint }. Gives back what is broken, in words. */
function broken(seen) {
  const bad = [],
    law = (ok, text) => {
      if (!ok) bad.push(text);
    },
    { shapes, top, signs, lead: first0, shown: beside, note, number, counts, spots } = seen;
  // 1. A main metre rules, and it is the thud's. OURS, the owner's choice: without a thud no shape leads, and what the tempo has to count is what most play, or in a draw what the lowest sound does; bass is what a listener takes for the strong beat (Lerdahl and Jackendoff, Metrical Preference Rule 6)
  const thud = shapes.findIndex(s => s.snd === 'thud'),
    own = signs.map(a => a.join('+')),
    chain = own.map((sign, i) => [sign, ...(shapes[i].bars || []).map(b => b.beats.toFixed(3))].join()),
    main = mainly(shapes, chain),
    up = own[main]; // 3/4 five times and 1/4 reads like 3/4 twice and 1/4, but is another metre
  law(thud < 1 || shapes[thud].below, 'the thud is not on top');
  law(first0 === thud, thud < 0 ? 'a shape leads without a thud' : 'the main metre does not stand beside the thud');
  if (thud >= 0) law(up === top.join('+') && !shapes[thud].own, `the main metre is ${top.join('+')}, the thud's ${up}`);
  // 2. The main metre is shown beside the shape that leads, every other one beside its own, all bars of it; one in the main metre shows it when the shape just above is in another one, or else one would read that one's for its own (OURS, the owner's choice), and when chosen. Without a thud every shape shows its own, and its own count
  own.forEach((sign, i) => {
    const other = chain[i] !== chain[main];
    law(!!shapes[i].own === !!other, `shape ${i + 1} in ${sign} under ${up}: own ${!!shapes[i].own}`);
    const is = beside[i];
    law(
      thud < 0 || other || i === first0 || chain[i - 1] !== chain[main]
        ? is.join('+') === sign
        : i === seen.sel
          ? is.length === 1 && signs[i].includes(is[0])
          : !is.length,
      `beside shape ${i + 1} in ${sign} under ${up} stands ${is.join('+') || 'nothing'}`
    );
  });
  if (thud < 0)
    law(
      counts.every((row, i) => row.length || !/\d$/.test(own[i])),
      'without a thud a shape has no count of its own'
    );
  // 3. The tempo counts the beat of the main metre
  const groups = i => barsOf(shapes[i]).flatMap(b => Array(b.groups ? Math.round((b.beats * b.per) / sum(b.groups)) || 1 : 1).fill(b.groups)),
    lead = main,
    dot = note.dot ? 1.5 : 1,
    shown = (4 / note.note) * dot,
    first = groups(lead)[0];
  const lead0 = signs[main][0];
  if (first && /\d$/.test(lead0)) law(near(shown, beatOf(lead0, first)), `the tempo of ${lead0} as ${first.join('+')} counts ${shown} of a quarter`);
  // 4. Numbers seen are times heard: signature, note and number of the tempo give exactly the loop that sounds, for every shape, so an eighth is equally long in all of them: with polymetre "the beat remains constant", https://en.wikipedia.org/wiki/Metre_(music) . OURS: it stays as long when the metre is changed too, where books know both ways, https://openbooks.library.baylor.edu/rhythm/chapter/18/
  const quarter = 60 / number / shown,
    beat = 60 / seen.bpm;
  shapes.forEach((s, i) =>
    barsOf(s).forEach((b, q) => {
      const sign = signs[i][q];
      if (!/\d$/.test(sign)) {
        law(
          [1, 2, 4, 8, 16, 3].every(k => !whole(b.beats * k * 1.5) || !whole(b.beats * k)),
          `shape ${i + 1}, ${b.beats} beats, has no signature`
        );
        return;
      }
      const times = (b.beats * beat) / (barLength(sign) * quarter);
      law(
        Math.round(times) >= 1 && near(times / Math.round(times), 1, 0.051 / number + 2e-3),
        `shape ${i + 1} lasts ${times.toFixed(3)} bars of ${sign}`
      );
      // 5. Strong beats
      if (b.groups) {
        law(grouped(sign, b.groups, seen.free), `${sign} is grouped ${b.groups.join('+')}`);
        law(!notPlain(sign, b.groups), notPlain(sign, b.groups));
      }
    })
  );
  // 6. The strokes are the count of the bar, 1 2 3 …, longer on the strong beats
  counts.forEach((row, i) => {
    if (!row.length || !groups(i)[0]) return;
    let at = 0;
    for (let q = 0; at < row.length; q++) {
      const g = groups(i)[q % groups(i).length],
        n = sum(g),
        bar = row.slice(at, (at += n));
      law(
        bar.map(c => c[0]).join() === bar.map((_, j) => j + 1).join() && bar.length === n && bar.every(([, on], j) => on === strong(g).includes(j)),
        `the strokes of shape ${i + 1} do not show ${g.join('+')}`
      );
    }
  });
  // 7. Left to right is time, on one scale for all: a sixteenth stands under a sixteenth
  const scale = shapes.map((s, i) =>
      s.hits.length > 1 && !Object.keys(s.nudge).length ? (spots[i].at(-1) - spots[i][0]) / timeOf(s, s.hits.length - 1) : NaN
    ),
    most = Math.min(...scale.filter(v => v > 0));
  shapes.forEach((s, i) => {
    spots[i].forEach((x, j) =>
      law(!scale[i] || near(x - spots[i][0], timeOf(s, j) * scale[i], 0.6), `step ${j + 1} of shape ${i + 1} stands beside its time`)
    );
    if (scale[i] > 0 && s.beats * most > Math.max(26, 7.2 * s.hits.length))
      law(near(scale[i] / most, 1, 0.02), `shape ${i + 1} is drawn on another scale`);
  });
  // 8. The hint of the steps
  const mine = signs[seen.sel],
    said = barsOf(shapes[seen.sel])
      .map((b, q) => ({ b, q, sign: mine[q] }))
      .filter(({ q, b, sign }) => (seen.bar >= 0 ? q === seen.bar : b.n === seen.steps && beside[seen.sel].includes(sign))); // several bars like that all have the same hint
  law(said.length && said.every(({ b }) => b.n === seen.steps), `${seen.steps} steps are not those of the chosen bar`);
  law(
    seen.light.length === 1 && seen.light[0][0] === seen.sel && (seen.bar < 0 || seen.light[0][1] === seen.bar),
    `light signatures at ${JSON.stringify(seen.light)}, chosen is shape ${seen.sel + 1}, bar ${seen.bar + 1}`
  );
  for (const { b, sign } of said) {
    const e =
      hintWrong(seen.hint, b, sign, beat / quarter, seen.written) ||
      (seen.written && !seen.written.ratio ? noteWrong(seen.written, (b.beats * beat) / quarter, b.n, sign, b.groups) : '');
    law(!e, e);
  }
  return bad;
}
/** "5 eighth notes" must last as long as the bar has it; "3 steps to a half note" too. */
const NAMES = ['whole', 'half', 'quarter', 'eighth', 'sixteenth', 'thirty-second', 'sixty-fourth'],
  TUPLETS = { 3: 'Triplet', 5: 'Quintuplet', 6: 'Sextuplet', 7: 'Septuplet' };
function hintWrong(text, b, sign, k, written) {
  const loop = b.beats * k,
    step = loop / b.n,
    bar = /\d$/.test(sign) ? barLength(sign) : loop,
    ok = (a, c) => near(a / c, 1, 4e-3);
  let m;
  const notes = t => {
    const m = t.match(/^(?:(\d+)|an?) (dotted )?([\w-]+) notes?$/);
    return m && NAMES.includes(m[3]) ? ((+(m[1] || 1) * 4) / 2 ** NAMES.indexOf(m[3])) * (m[2] ? 1.5 : 1) : null;
  };
  if (notes(text) != null) return +text.match(/^\d+/)[0] === b.n && ok(notes(text), loop) ? '' : `${text}: ${b.n} steps in ${loop} quarters`;
  if (Object.values(TUPLETS).includes(text))
    return TUPLETS[written?.tuplet] === text && (written.tuplet !== 6 || ok(6 * step, beatOf(sign, b.groups)))
      ? ''
      : `${text}, and the note has ${written?.tuplet}: a step lasts ${step} quarters in ${sign}`; // a name by itself goes with the note beside it (`noteWrong`); six go to a beat. OURS: 2+2+2 and 3+3 have one name, though some call only the first a sextuplet, https://en.wikipedia.org/wiki/Tuplet
  if (!(m = text.match(/^(?:(\w+): )?(\d+) steps? to (.+)$/))) return `what is "${text}"`;
  const counts = m[3].match(/^(\d+) counts?$/),
    lasts = m[3] === 'the whole bar' ? bar : m[3] === 'the loop' ? loop : counts ? (counts[1] * 4) / open(sign)[1] : notes(m[3]);
  if (lasts == null || !ok(m[2] * step, lasts)) return `${text}: a step lasts ${step} quarters`;
  return (TUPLETS[m[2]] || undefined) === m[1] || !m[1] ? '' : `${text} is no ${m[1]}`;
}
/** Whether the tuplets, each `span` quarters long, keep the beats of the bar: a tuplet begins on a beat and takes whole ones, or a beat is cut into whole tuplets. A tuplet is "dividing the beat", https://en.wikipedia.org/wiki/Tuplet . Nine in 6/8 are no three triplets of a quarter each, for three quarters are 3/4 (https://www.open.edu/openlearn/history-the-arts/music/an-introduction-music-theory/content-section-3.8), and ten in 3/4 no two quintuplets of a dotted quarter, for that is 6/8; both are one tuplet, as long as the bar. The sources say it of the beats; that tuplets are held to it is OURS, reasoned from them. */
function spanWrong(span, sign, groups, loop) {
  const [top, low] = open(sign),
    count = 4 / low,
    bar = top * count,
    pulse = beatOf(sign, groups),
    own = !power(low) || low < 8 || top < 4,
    at = own ? Array.from({ length: Math.ceil(bar / pulse - 1e-6) }, (_, i) => i * pulse) : strong(groups).map(c => c * count);
  const begins = Array.from({ length: Math.round(loop / span) }, (_, i) => mod(i * span + 1e-6, bar)),
    onBeats = begins.every(t => at.some(a => near(a, t, 1e-4))),
    inBeats = [...at, bar].every(a => whole(a / span, 1e-4));
  return onBeats || inBeats ? '' : `a tuplet of ${+span.toFixed(3)} quarters in ${sign} as ${groups.join('+')} goes across the beats`;
}
/** The note beside the hint. By itself it lasts as long as a step. In a tuplet it is the note of the closest normal division below the number: 2, 4, 8 parts, or of what lasts three notes 3, 6, 12. So n notes stand in the time of fewer, but more than half of n. Where the beats are dotted, a bar is cut into them, then into counts, and never into undotted notes longer than a count: 6/8 has two dotted quarters and six eighths, but no three quarters, which are 3/4. So where the beats are too few, the counts are taken and there are more of them than n: five in 6/8 are eighths in the time of six, written 5:6 (Gould, Behind Bars, knows both ways, five in the time of three and of six, as told at https://musescore.org/en/node/353842 ; that a whole bar goes so is OURS). It is dotted only where dotted notes are the beats, and not for less than a beat: five in 12/8, never seven in 3/4. The source speaks of one beat. Seven in a whole note may be quarters or eighths, https://en.wikipedia.org/wiki/Tuplet ; that we take the longer note, and that several beats and a whole bar, a compound one too, go by the same rule, is OURS. `loop` is in quarters. */
function noteWrong({ note, dot, tuplet, over }, loop, n, sign, groups) {
  const value = (4 / note) * (dot ? 1.5 : 1),
    step = loop / n,
    as = `${n} steps in ${sign}: 1/${note}${dot ? ' dotted' : ''}${tuplet ? ', ' + tuplet : ''}`;
  if (!power(note) || note < 1) return as + ' is no note';
  if (!tuplet) return near(value / step, 1, 4e-3) ? '' : as + ' does not last a step';
  const inTime = (tuplet * step) / value,
    m = Math.round(inTime),
    low = open(sign)[1],
    cut = !power(low) && !whole(tuplet / low) && whole(low / tuplet); // 13/20: the lower number itself is a tuplet, five to a quarter
  if (!near(inTime / m, 1, 4e-3) || (!power(m) && !power(m / 3))) return `${as} in the time of ${inTime}`;
  const pulse = groups && power(low) ? beatOf(sign, groups) : 1,
    dotted = !power(pulse),
    beats = (tuplet * step) / pulse;
  if (dotted && !dot && value > 4.001 / low) return as + ' is longer than a count, and dotted beats are not cut so';
  if (m > tuplet !== !!over || (over && over !== m)) return `${as} in the time of ${m}, and ${over || 'nothing'} is written`;
  if (over ? !dotted || dot || !near(value, 4 / low) || !whole(beats, 1e-3) || 2 * beats > tuplet : m >= tuplet || 2 * m <= tuplet)
    return `${as} in the time of ${m}: not the nearest division`;
  if (cut) return '';
  if (tuplet * step > loop * 1.004) return as + ' is longer than the bar';
  const all = barLength(sign) * Math.round(loop / barLength(sign)),
    across = groups && all && spanWrong((tuplet * all) / n, sign, groups, all);
  if (across) return `${as}: ${across}`; // `loop` is worked out from the tempo shown, a rounded number; the bars are exact
  return !dot || (dotted && value > pulse * 0.996) ? '' : as + ' is dotted, and no beat is';
}

/** A MIDI file read as any other program reads it: the signatures, the tempo in quarters a minute, and when every note sounds and ends, in quarters. */
function readMidi(bytes) {
  let at = 8;
  const u = n => {
      let v = 0;
      while (n--) v = v * 256 + bytes[at++];
      return v;
    },
    vlq = () => {
      let v = 0,
        b;
      do {
        b = bytes[at++];
        v = v * 128 + (b & 127);
      } while (b & 128);
      return v;
    };
  u(2);
  const tracks = u(2),
    ppq = u(2),
    out = { signs: [], notes: [], ends: [], quarters: 120 };
  for (let k = 0; k < tracks; k++) {
    u(4);
    const end = u(4) + at;
    let t = 0;
    while (at < end) {
      t += vlq();
      const kind = u(1);
      if (kind === 255) {
        const type = u(1),
          n = vlq(),
          p = bytes.slice(at, (at += n));
        if (type === 88) out.signs.push([t / ppq, p[0] + '/' + 2 ** p[1]]);
        if (type === 81) out.quarters = 6e7 / (p[0] * 65536 + p[1] * 256 + p[2]);
      } else {
        const n = u(1),
          v = u(1);
        (kind >> 4 === 9 && v ? out.notes : out.ends).push([t / ppq, n, v]);
      }
    }
  }
  return out;
}
module.exports = {
  sum,
  near,
  whole,
  mod,
  SOUNDS,
  open,
  barLength,
  beatOf,
  strong,
  leading,
  notPlain,
  grouped,
  barsOf,
  timeOf,
  heard,
  fullCycle,
  onStrong,
  onBeats,
  pulledWrong,
  mainly,
  broken,
  noteWrong,
  readMidi,
};
