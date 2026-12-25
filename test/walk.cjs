// Random walks through the page: every kind of action, one after another, and after each of them what is seen and heard is held to the laws in `theory.cjs`.
// The walks are always the same ones, by their numbers, so a release never fails by chance. `WALKS=1000-1500 node test/browser.test.cjs laws` looks further, `WALKS=17-17` repeats one.
const T = require('./theory.cjs'),
  { near } = T;
const dice = seed => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const ACTIONS = {
  use: 3,
  any: 1,
  pick: 4,
  metre: 7,
  type: 3,
  solo: 7,
  pass: 2,
  strong: 7,
  tap: 5,
  steps: 4,
  pull: 9,
  sound: 5,
  add: 3,
  copy: 2,
  remove: 2,
  mute: 1,
  even: 1,
  mirror: 1,
  move: 2,
  more: 5,
  less: 3,
  walk: 3,
  swing: 3,
  undo: 3,
  redo: 1,
  tempo: 2,
  clear: 0.4,
  link: 1,
};
const FREE = ['use', 'any', 'undo', 'redo', 'tempo', 'link']; // the only ones that may set another speed

/** Before the page: the clock of the sound goes by `time`. The page wakes the loudspeaker first and books nothing before the clock has gone on a little, so until then it is a little behind. */
function clockByHand(time) {
  let isRoused = false;
  ConstantSourceNode.prototype.start = () => (isRoused = true);
  ConstantSourceNode.prototype.stop = () => {};
  Object.defineProperty(BaseAudioContext.prototype, 'currentTime', { get: () => time() - (isRoused ? 0 : 0.1) });
  Object.defineProperty(AudioContext.prototype, 'baseLatency', { get: () => 0.02 }); // then the first beat comes 0.05 s after Play on every computer
}
/** Before the page: the clock is set by hand, and everything booked is written down. */
function clock() {
  window.__now = 1;
  window.__on = new Set();
  window.Worker = class {
    constructor() {
      window.__tick = () => this.onmessage();
    }
    terminate() {}
  };
  const names = ['thud', 'knock', 'tick', 'clack', 'ding', 'hiss'];
  let made = 0;
  clockByHand(() => __now);
  Object.defineProperty(BaseAudioContext.prototype, 'state', { get: () => 'running' });
  const create = BaseAudioContext.prototype.createBuffer;
  BaseAudioContext.prototype.createBuffer = function (...a) {
    const b = create.apply(this, a);
    b.snd = names[made++];
    return b;
  };
  const connect = AudioNode.prototype.connect;
  AudioNode.prototype.connect = function (to, ...a) {
    this.to = to;
    return connect.call(this, to, ...a);
  };
  let frames = [],
    ms = 0;
  performance.now = () => ms;
  window.__later = () => {
    ms += 1000;
  };
  window.requestAnimationFrame = f => frames.push(f);
  window.__draw = () => {
    const now = frames;
    frames = [];
    for (const f of now) f(ms);
  }; // a picture is drawn when asked for
  for (const f of ['fill', 'stroke', 'fillRect', 'fillText', 'clearRect']) CanvasRenderingContext2D.prototype[f] = () => {}; // the marks are asked where they are, not looked at
  AudioBufferSourceNode.prototype.start = function (t) {
    this.t = t;
    __on.add(this);
  };
  AudioBufferSourceNode.prototype.stop = function () {
    if (this.t > __now) __on.delete(this);
  };
}
/** In the page: does the actions, and tells after each what is seen. */
async function walk({ first, acts, live }) {
  {
    let seed = 1 + Math.floor(first * 2e9);
    Math.random = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
  } // "Surprise me" throws the same in the same walk, or a walk that has failed could not be repeated
  const $ = id => document.getElementById(id),
    all = q => [...document.querySelectorAll(q)],
    S = () => kolo.state,
    at = (list, r) => list[Math.min(list.length - 1, Math.floor(r * list.length))];
  const key = (el, key, more) => el.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...more })),
    esc = () => key(document.body, 'Escape'),
    sel = () => all('.lane').findIndex(e => e.matches('.sel'));
  const put = (id, v) => {
      $(id).value = v;
      $(id).dispatchEvent(new Event('change'));
    },
    slide = (id, v) => {
      $(id).value = v;
      $(id).dispatchEvent(new Event('input'));
    },
    lane = r => at(all('.lane'), r),
    sign = e => e.getAttribute('aria-label').match(/[\d–]+\/[\d–]+/g) || [];
  const LOW = [2, 4, 8, 16, 32, 4, 8, 8, 20, 12, 28],
    doing = {
      use(r) {
        $('bOpen').click();
        at(all('#presets button').slice(1), r).click();
      },
      any() {
        $('bOpen').click();
        all('#presets button')[0].click();
      },
      pick(r) {
        lane(r).querySelector('.pick').click();
        esc();
      },
      metre(r, q) {
        const led = all('.main .sign');
        at(led.length ? led : all('.signs .sign'), q).click();
        at(all('#picks button'), r).click();
        esc();
      },
      type(r, q) {
        ((q < 0.5 && document.querySelector('.main .sign')) || lane(r).querySelector('.sign')).click();
        put('nBottomIn', at(LOW, r));
        put('nTopIn', 1 + Math.floor(((q * 40) % 1) * 19));
        esc();
      },
      solo(r, q) {
        lane(q).querySelector('.sign').click();
        at(all('#picks button'), r).click();
        esc();
      },
      pass(r, q) {
        lane(q).querySelector('.sign').click();
        at(all('#picks button'), (q * 7) % 1).click();
        at(all('#picks button'), r).click();
        esc();
      },
      strong(r) {
        at(all('.count:not([aria-disabled=true])'), r)?.click();
      },
      tap(r, q) {
        at([...lane(q).querySelectorAll('.step')], r).click();
      },
      steps(r, q) {
        if (q < 0.4) put('nStepsIn', 1 + Math.floor(r * 20));
        else at(all('#nSteps button'), r).click();
      },
      pull(r, q) {
        const e = lane(q).querySelector('.end');
        e.focus();
        for (let i = 1 + Math.floor(((q * 50) % 1) * 6); i--;) key(e, r < 0.5 ? 'ArrowLeft' : 'ArrowRight');
        e.dispatchEvent(new Event('blur'));
        e.blur();
      },
      sound(r) {
        at(all('#sounds button'), r).click();
      },
      add() {
        $('bAdd').click();
      },
      copy() {
        $('bCopy').click();
      },
      remove() {
        $('bRemove').click();
      },
      mute(r) {
        lane(r).querySelector('.mute').click();
      },
      even() {
        $('bEven').click();
      },
      mirror() {
        $('bMirror').click();
      },
      move(r) {
        $(r < 0.5 ? 'bEarlier' : 'bLater').click();
      },
      more(r, q) {
        at([...lane(r).querySelectorAll('.sign')], q).click();
        $('bMore').click();
        esc();
      },
      less(r, q) {
        at([...lane(r).querySelectorAll('.sign')], q).click();
        $('bLess').click();
        esc();
      },
      walk(r, q) {
        put('nWalkIn', Math.floor(r * 4));
        put('nEveryIn', 1 + Math.floor(q * 4));
      },
      swing(r) {
        if (!$('rSwing').disabled) slide('rSwing', 50 + Math.floor(r * 26));
      },
      undo() {
        $('bUndo').click();
      },
      redo() {
        $('bRedo').click();
      },
      tempo(r) {
        put('nBpmIn', 40 + Math.floor(r * 160));
      },
      clear() {
        $('bClear').click();
      },
      link() {
        $('xLink').click();
        $('xUrl').hidden = false;
        const url = $('xUrl').value;
        $('xUrl').hidden = true;
        location.replace(url);
      },
    };
  const see = () => {
    __draw();
    const me = sel(),
      bar = [...all('.signs')[me].children].findIndex(e => e.matches('[aria-current=true]'));
    return {
      now: __now,
      state: JSON.stringify(S()),
      sel: me,
      lead: all('.signs').findIndex(e => e.matches('.main')),
      top: all('.main .sign').flatMap(sign),
      signs: all('.pick').map(sign),
      shown: all('.signs').map(e => (e.hidden ? [] : [...e.children].flatMap(sign))),
      note: JSON.parse($('tempoNote').dataset.key),
      number: +$('nBpmIn').value.replace(',', ''),
      bar: S().shapes[me].bars ? bar : 0,
      steps: +$('nStepsIn').value,
      light: all('.signs').flatMap((e, row) => (e.hidden ? [] : [...e.children].flatMap((b, q) => (b.matches('.on') ? [[row, q]] : [])))),
      counts: all('.lane').map(e => [...e.querySelectorAll('.count')].map(b => [+b.dataset.n, b.getAttribute('aria-pressed') === 'true'])),
      spots: all('.lane').map((e, row) => {
        const steps = [...e.querySelectorAll('.step')];
        let x = parseFloat(e.querySelector('.steps').style.left);
        return steps.map((b, j) => {
          const from = x;
          x += parseFloat(b.style.width);
          return S().shapes[row].nudge[b.dataset.i] ? null : from + parseFloat(b.style.getPropertyValue('--mark'));
        });
      }),
      hint: document.querySelector('#hint span').textContent,
      written: JSON.parse($('hint').firstChild.dataset.key),
    };
  };
  const seen = [],
    start = JSON.stringify(S());
  doing.use(first);
  if (live) {
    $('play').click();
    while (!__on.size && !window.__tick) await new Promise(ok => setTimeout(ok));
  }
  seen.push({ act: 'use', ...see() });
  for (const [name, r, q, wait] of acts) {
    __later();
    if (live) {
      __now += wait;
      __tick();
    }
    let bad;
    try {
      doing[name](r, q);
      if (name === 'link')
        await new Promise(ok => {
          addEventListener('hashchange', () => setTimeout(ok), { once: true });
          setTimeout(ok, 300);
        });
    } catch (e) {
      bad = e.message;
    }
    seen.push({ act: name, r, q, bad, ...see() });
  }
  if (live) {
    for (let i = 0; i < 3; i++) {
      __now += 0.5;
      __tick();
    }
  }
  const sounds = [...__on].map(n => ({ t: n.t, snd: n.buffer.snd, high: n.playbackRate.value > 1, gain: n.to.gain.value })),
    end = __now;
  let back = 0;
  while (!$('bUndo').disabled && back++ < 300) {
    __later();
    $('bUndo').click();
    if (back % 5 === 0) seen.push({ act: 'undo', ...see() });
  }
  return { seen, sounds, end, start, undone: JSON.stringify(S()) };
}
/** What should have been heard, by the pattern after each action. A change is heard 30 ms after it is made, and the beat goes on under it. */
function sounded({ seen, sounds, end }, live) {
  const bad = [],
    first = seen[0],
    levels = {};
  let t0 = first.now + 0.05,
    b0 = 0,
    bpm = JSON.parse(first.state).bpm,
    from = 0;
  for (let i = 0; i < live + 1; i++) {
    const { shapes, bpm: now } = JSON.parse(seen[i].state);
    if (i) {
      const cut = Math.max(t0, seen[i].now + 0.03);
      b0 += ((cut - t0) * bpm) / 60;
      t0 = cut;
    }
    bpm = now;
    from = t0;
    const to = i < live ? Math.max(from, seen[i + 1].now + 0.03) : end,
      inside = (t, by) => t > from + by && t < to - by; // at the very edge of a change a hit may belong to either side
    const want = shapes
      .filter(s => !s.mute)
      .flatMap(s =>
        T.heard(s, b0 - 1e-3, b0 + ((to - t0) * bpm) / 60 + 0.01).map(h => ({
          t: t0 + ((h.at - b0) * 60) / bpm,
          snd: s.snd,
          high: h.level === 2,
        }))
      );
    const odd = oddOneOut(want, sounds, 2e-5, h => inside(h.t, 0.002));
    if (odd) bad.push(`after ${seen[i].act} (${i}): ${odd.h.snd} at ${odd.h.t.toFixed(4)} ${odd.word}`);
  }
  return bad;
}
/** The first hit that is due and not heard, or heard and not due, `by` seconds apart at most; only of those that `counts`. */
function oddOneOut(want, sounds, by, counts) {
  const some = (a, all) => all.filter(b => near(a.t, b.t, by) && a.snd === b.snd && a.high === b.high).length;
  for (const [here, there, word] of [
    [want, sounds, 'is not heard'],
    [sounds, want, 'is heard and not due'],
  ]) {
    const h = here.find(h => counts(h) && some(h, here) !== some(h, there));
    if (h) return { h, word };
  }
}
/** What an action must leave alone, and what it must do. */
function moved(a, b, name) {
  const bad = [],
    law = (ok, text) => {
      if (!ok) bad.push(text);
    },
    A = JSON.parse(a.state),
    B = JSON.parse(b.state),
    signs = JSON.stringify(a.signs) === JSON.stringify(b.signs),
    pace = s => ((s.number * 4) / s.note.note) * (s.note.dot ? 1.5 : 1);
  if (['tap', 'steps', 'mute', 'even', 'mirror', 'move', 'walk', 'swing', 'pick'].includes(name)) {
    law(signs && String(a.top) === String(b.top), name + ' has changed the metre');
    law(pace(a) === pace(b), name + ' has changed the tempo');
  }
  // the metre of any shape but the one that leads is its own affair
  if (['metre', 'type', 'solo', 'pass', 'more', 'less', 'strong', 'pull'].includes(name) && b.lead < 0 && A.shapes.length === B.shapes.length)
    A.shapes.forEach((s, i) => {
      const bare = ({ own, ...o }) => JSON.stringify(o);
      law(i === b.sel || bare(s) === bare(B.shapes[i]), `${name}: without a thud shape ${b.sel + 1} has changed shape ${i + 1}`);
    }); // all are equal then (the owner's choice)
  if (['solo', 'pass', 'more', 'less'].includes(name) && a.lead >= 0 && b.sel !== b.lead && !signs)
    law(String(a.top) === String(b.top) && a.lead === b.lead, `${name}: shape ${b.sel + 1} has changed the main metre`);
  // another metre is as fast: the number goes at most to the nearest whole one
  if (!FREE.includes(name)) {
    const whole = near(b.number, Math.round(b.number)) ? 0.5 : 0;
    law(
      pace(a) === pace(b) ||
        near(pace(a) / pace(b), 1, whole / b.number + whole / a.number + 1e-3) ||
        Math.min(A.bpm, B.bpm) < 22 ||
        Math.max(A.bpm, B.bpm) > 290,
      `${name}: ${pace(a)} quarters a minute have become ${pace(b)}`
    );
  }
  if (!FREE.includes(name) && JSON.stringify(a.note) !== JSON.stringify(b.note))
    law(
      near(b.number, Math.round(b.number)) || !near(a.number, Math.round(a.number)) || Math.min(A.bpm, B.bpm) < 22,
      `${name}: the number of the tempo is ${b.number}`
    );
  // a thud on beats alone stays on beats, and on the first one, in every other metre; in halves the same beat is only written longer
  if (['metre', 'type', 'solo', 'pass', 'strong'].includes(name) && A.shapes.length === B.shapes.length)
    A.shapes.forEach((s, i) => {
      const to = B.shapes[i];
      if (s.snd === 'thud' && T.onStrong(s) && !s.metre.was && !to.bars && !/\/2$/.test(b.signs[i][0]) && JSON.stringify(s) !== JSON.stringify(to))
        law(
          T.onBeats(to),
          `${name}: the thud ${s.hits} on the strong beats of ${s.metre.groups.join('+')} is ${to.hits} in ${to.metre?.groups.join('+')}`
        );
    });
  // a step stays as long as it is when the end is pulled, but for tuplets, which keep their number instead
  if (name === 'pull' && A.shapes.length === B.shapes.length)
    A.shapes.forEach((s, i) => {
      const to = B.shapes[i],
        note = ((s.beats / s.hits.length) * pace(a)) / A.bpm;
      if (s.hits === to.hits || s.bars || to.bars || s.from?.tight || !T.whole(Math.log2(note), 1e-3)) return;
      law(near(s.beats / s.hits.length, to.beats / to.hits.length), `a step of shape ${i + 1} has become longer`);
    });
  // and the track keeps its own metre, whatever the others play
  if (name === 'pull' && A.shapes.length === B.shapes.length)
    A.shapes.forEach((s, i) => {
      const to = B.shapes[i];
      if (!to.from || to.from.tight || s.hits === to.hits) return;
      const lead = b.lead >= 0 && b.lead !== i ? A.shapes[b.lead] : null,
        text = T.pulledWrong(
          { ...to.from, nudge: {} },
          to,
          A.shapes.filter((_, j) => j !== i),
          lead
        );
      law(!text, `shape ${i + 1} pulled: ${text}`);
    });
  return bad;
}
/** For practice, all three at once: the count-in, Silence and the climbing tempo go by the bars of the main metre. In the page: a ready pattern is played for so many seconds. */
async function rehearse({ n, lead, gap, climb, long }) {
  const $ = id => document.getElementById(id),
    put = (id, v) => {
      $(id).value = v;
      $(id).dispatchEvent(new Event('change'));
    };
  if ($('play').getAttribute('aria-label') === 'Stop') $('play').click();
  __on.clear();
  document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  $('bOpen').click();
  document.querySelectorAll('#presets button')[n].click();
  put('lead', lead);
  put('gap', gap);
  put('climb', climb);
  const from = __now;
  $('play').click();
  for (let i = 0; i < 20; i++) await null;
  await new Promise(ok => setTimeout(ok));
  while (__now < from + long) {
    __now += 0.25;
    __tick();
  }
  const text = id => $(id).selectedOptions[0].textContent.match(/\d+/g)?.map(Number);
  return {
    from,
    end: __now,
    state: JSON.parse(JSON.stringify(kolo.state)),
    signs: [...document.querySelectorAll('.pick')].map(e => e.getAttribute('aria-label').match(/\d+\/\d+/)[0]),
    gap: text('gap'),
    climb: text('climb'),
    goal: +$('nGoalIn').value,
    note: JSON.parse($('tempoNote').dataset.key),
    sounds: [...__on].map(n => ({ t: n.t, snd: n.buffer.snd, high: n.playbackRate.value > 1 })),
  };
}
function rehearsed({ from, end, state, signs, gap, climb, goal, note, sounds }, lead) {
  const { shapes } = state,
    lead0 = T.mainly(shapes, signs),
    sign = signs[lead0],
    main = shapes[lead0],
    top = T.barsOf(main)[0],
    bar = T.sum(top.groups) / top.per,
    pace = ((T.barLength(sign) / bar) * note.note) / 4 / (note.dot ? 1.5 : 1),
    loop = Math.max(...shapes.filter(s => !s.own).map(s => s.beats)),
    want = [];
  if (climb && climb.length < 2) climb.push(1); // "every bar"
  let bpm = state.bpm,
    t = from + 0.05;
  for (let b = 0; b < lead; b++) {
    for (let c = 0; c < T.sum(top.groups); c++) want.push({ t: t + ((c / top.per) * 60) / bpm, snd: 'clack', high: c === 0 });
    t += (bar * 60) / bpm;
  }
  for (let b = 0; t < end; b++) {
    if (climb && b && b % climb[1] === 0) bpm = Math.min(goal, bpm * pace + climb[0]) / pace;
    for (const s of shapes)
      for (const h of T.heard(s, b * bar, (b + 1) * bar))
        if (!s.mute && !(gap && Math.floor(h.at / loop + 1e-9) % (gap[0] + gap[1]) >= gap[0]))
          want.push({ t: t + ((h.at - b * bar) * 60) / bpm, snd: s.snd, high: h.level === 2 });
    t += (bar * 60) / bpm;
  }
  const odd = oddOneOut(want, sounds, 1e-4, h => h.t < end);
  if (odd) return `${odd.h.snd} at ${(odd.h.t - from).toFixed(3)} ${odd.word}, ${sign}, ${JSON.stringify({ lead, gap, climb, goal })}`;
}
/** Walks number `from` to `to`, and what they have found. */
async function walks(open, from, to, long = 40) {
  const bad = [],
    names = Object.entries(ACTIONS),
    errors = [],
    all = names.reduce((a, [, n]) => a + n, 0),
    page = await open(clock, errors);
  let checked = 0;
  for (let k = from; k <= to; k++) {
    const rnd = dice(k * 7919),
      live = k % 2 === 1,
      act = () => {
        let r = rnd() * all;
        return names.find(([, n]) => (r -= n) < 0)[0];
      },
      acts = Array.from({ length: long }, () => [act(), rnd(), rnd(), Math.round(rnd() * 600) / 1000]);
    await page.evaluate(() => {
      localStorage.clear();
      sessionStorage.clear();
    });
    await page.setViewportSize(k % 4 < 2 ? { width: 1280, height: 800 } : { width: 390, height: 844 }); // half of the walks on a page as narrow as a phone's
    await page.reload();
    await page.waitForSelector('html.ready');
    const got = await page.evaluate(walk, { first: rnd(), acts, live }),
      tell = (i, text) => bad.push({ k, i, act: got.seen[i]?.act, text });
    for (const e of errors.splice(0)) tell(-1, e);
    let free = false;
    got.seen.forEach((s, i) => {
      checked++;
      if (s.bad) tell(i, 'cannot: ' + s.bad);
      const { bpm, shapes } = JSON.parse(s.state);
      free ||= s.act === 'strong';
      for (const t of T.broken({ ...s, bpm, shapes, free })) tell(i, t);
      if (i && i <= long) for (const t of moved(got.seen[i - 1], s, s.act)) tell(i, t);
    });
    if (live) for (const t of sounded(got, long)) tell(-1, t);
    if (!acts.some(a => a[0] === 'link') && got.undone !== got.start && got.seen.length < 300) tell(-1, 'Undo does not lead back to where it began ');
  }
  return { bad, checked };
}
/** Every ready pattern, as many as there are, with the count-in, Silence and the climbing tempo. */
async function practice(open) {
  const bad = [],
    errors = [],
    page = await open(clock, errors);
  let checked = 0;
  await page.waitForSelector('html.ready');
  const many = await page.evaluate(() => PRESETS.length);
  for (let n = 1; n <= many; n++) {
    const lead = n % 3,
      text = rehearsed(await page.evaluate(rehearse, { n: n, lead, gap: n % 5, climb: n % 6, long: 9 }), lead);
    checked++;
    if (text) bad.push({ k: 'practice', i: n, act: 'play', text });
  }
  for (const text of errors) bad.push({ k: 'practice', i: 0, act: 'play', text });
  return { bad, checked };
}
module.exports = { walks, practice, clock, clockByHand, dice };
