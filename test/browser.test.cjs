// Run: node test/browser.test.cjs [part …]. Uses the page as a person would, in a real browser. Needs Playwright with Chromium.
// Only what a metronome cannot do without. A word before each part says what it is for, and a wrong name lists them all. All run at once but `laws`, which keeps the computer busy and runs only when named. Prints one line, or the faults.
// ENGINE=webkit (Safari) or ENGINE=firefox runs the parts that do not need Chromium's own tools.
const engine = process.env.ENGINE || 'chromium',
  chrome = engine === 'chromium',
  CHROME_ONLY = ['files', 'touch', 'offline', 'old'],
  NEEDS_SOUND = ['first', 'time', 'sleep', 'mirror', 'onward', 'rouse']; // GitHub's computers have no sound card. The other two engines play into nothing there, but in Firefox the clock of the sound then stands still
const browser = require('playwright')[engine],
  assert = require('assert'),
  fs = require('fs'),
  http = require('http'),
  path = require('path'),
  { walks, practice, clockByHand } = require('./walk.cjs');
const page = require('../tools/build.cjs').build(); // as it is sent
const named = [...fs.readFileSync(path.join(__dirname, '../src/music/ready.js'), 'utf8').matchAll(/^ *\{ uk: .*?\ben: '([^']+)'/gm)].map(m => m[1]),
  preset = name => {
    assert(named.includes(name), 'no pattern ' + name);
    return `#presets .card:nth-child(${named.indexOf(name) + 2}) button`;
  }; // the first card is "Surprise me"

const live = page.match(/id="version">.*? ([\d.]+)</)[1],
  kept = { version: live, wait: Promise.resolve() }; // what the site under /kept/ has, and when it answers
const DRAWN = 'html.ready .step'; // the steps come with the first picture, a moment after the page is ready: a press before that finds nothing
/** A page in a window of its own, whose errors are written down. Its sound can be given a clock by hand. */
const freshPage = async (b, errors, options = { locale: 'en-US' }) => {
  const c = await b.newContext(options);
  await c.addInitScript(`window.clockByHand = ${clockByHand}`);
  const p = await c.newPage();
  p.on('pageerror', e => errors.push(e.message));
  return { c, p };
};
const lengthsOf = state => async () => (await state()).shapes.map(s => s.beats).join();

const parts = {
  /** Whatever is left in the browser's storage, the page opens, and patterns can be saved. */
  async opens({ b, url }) {
    for (const [key, value] of [
      ['now', '{broken'],
      ['now', '{"shapes":[null]}'],
      ['mine', '[null,{"name":"x"},{"name":"y","groove":{"shapes":[null]}}]'],
    ]) {
      const c = await b.newContext(),
        p = await c.newPage(),
        errors = [];
      p.setDefaultTimeout(15000);
      p.on('pageerror', e => errors.push(e.message)); // runs first, in a cold browser: on a busy computer Safari's engine takes over five seconds to draw
      await p.addInitScript(([k, v]) => localStorage.setItem('kolo.' + k, v), [key, value]);
      await p.goto(url);
      await p.waitForSelector(DRAWN);
      await p.click('#bOpen');
      await p.fill('#saveName', 'новий');
      await p.click('#saveForm button');
      assert.equal(await p.textContent('#mine .card:last-child span'), 'новий', `${key} = ${value}`);
      assert.deepEqual(errors, [], `${key} = ${value}`);
      await c.close();
    }
  },
  /** Pressing play redraws the controls. However slow that is, the first sounds are booked before it. */
  async first({ b, url, errors }) {
    const { c, p } = await freshPage(b, errors);
    await p.goto(url);
    await p.waitForSelector(DRAWN);
    const order = await p.evaluate(async () => {
      const order = [],
        start = AudioBufferSourceNode.prototype.start;
      AudioBufferSourceNode.prototype.start = function (t) {
        order.push('sound');
        return start.call(this, t);
      };
      const toggle = DOMTokenList.prototype.toggle;
      DOMTokenList.prototype.toggle = function (...a) {
        if (a[0] === 'sel') order.push('redraw');
        return toggle.apply(this, a);
      };
      document.getElementById('play').click();
      for (let i = 0; i < 100 && order.length < 2; i++) await new Promise(done => setTimeout(done, 20));
      return order;
    });
    assert.equal(order[0], 'sound', order.join(' '));
    // the timer that books the rest may be slow to start: enough beats are booked before it says anything
    const q = await c.newPage();
    await q.addInitScript(() => {
      localStorage.setItem('kolo.now', '{"bpm":240,"shapes":[{"snd":"knock","hits":"1111","by":"turn","beats":4}]}');
      window.__at = [];
      window.Worker = class {
        terminate() {}
      };
      const start = AudioBufferSourceNode.prototype.start;
      AudioBufferSourceNode.prototype.start = function (t) {
        __at.push(t);
        return start.call(this, t);
      };
    });
    await q.goto(url);
    await q.waitForSelector(DRAWN);
    await q.click('#play');
    await q.waitForFunction(() => __at.length);
    await q.waitForTimeout(100);
    assert.deepEqual(await q.evaluate(() => __at.map(t => +(t - __at[0]).toFixed(4))), [0, 0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75]);
    // a change made right at a hit neither doubles nor loses it. The clock is set by hand, to the edge up to which the booked sounds are kept
    const e = await c.newPage();
    await e.addInitScript(() => {
      localStorage.setItem('kolo.now', '{"bpm":120,"shapes":[{"snd":"knock","hits":"1111","beats":4}]}');
      window.__now = 1;
      window.__on = new Set();
      window.Worker = class {
        terminate() {}
      };
      clockByHand(() => __now);
      AudioBufferSourceNode.prototype.start = function (t) {
        this.t = t;
        __on.add(this);
      };
      AudioBufferSourceNode.prototype.stop = function () {
        if (this.t > __now) __on.delete(this);
        else window.__cut = true;
      };
    });
    await e.goto(url);
    await e.waitForSelector(DRAWN);
    await e.click('#play');
    await e.waitForFunction(() => __on.size);
    assert.deepEqual(
      await e.evaluate(() => {
        const vol = document.getElementById('rVol');
        for (let i = 0; i < 40; i++) {
          __now = 1.05 + i / 2 - 0.03;
          vol.value = 60 + i;
          vol.dispatchEvent(new Event('input'));
        }
        const beats = [...__on].map(n => Math.round((n.t - 1.05) * 2));
        return Array.from({ length: 40 }, (_, i) => beats.filter(b => b === i).length).join('');
      }),
      '1'.repeat(40)
    );
    // a change that takes 60 ms, with a hit in the middle of them: that hit plays on by itself, once and in time. A hit that is due as Stop is pressed sounds whole, the next one does not, and what still rings is never cut by what comes after
    assert.deepEqual(
      await e.evaluate(async () => {
        const $ = id => document.getElementById(id),
          play = async () => {
            __on.clear();
            $('play').click();
            while (!__on.size) await new Promise(done => setTimeout(done, 5));
            return __now + 0.05;
          },
          beats = from =>
            [...__on]
              .map(n => +((n.t - from) * 2).toFixed(3))
              .sort((a, b) => a - b)
              .join();
        $('play').click();
        __now += 9;
        let from = await play();
        __now = from + 0.935;
        const write = JSON.stringify;
        JSON.stringify = (...a) => {
          __now += 0.03;
          return write(...a);
        };
        $('rVol').value = 33;
        $('rVol').dispatchEvent(new Event('input'));
        JSON.stringify = write;
        const slow = beats(from).slice(0, 7);
        __now = from + 1.49;
        $('play').click();
        const stopped = beats(from);
        __now += 0.02;
        from = await play();
        $('rVol').value = 44;
        $('rVol').dispatchEvent(new Event('input'));
        $('play').click();
        return [slow, stopped, !!window.__cut];
      }),
      ['0,1,2,3', '0,1,2,3', false]
    );
    // one bar is counted, then the tempo climbs by one with every bar, up to the goal. The pattern's own stays, and an edit on the way neither doubles nor loses a sound
    await e.reload();
    await e.waitForSelector(DRAWN);
    const [times, shown, own] = await e.evaluate(async () => {
        const $ = id => document.getElementById(id),
          pick = (id, v) => {
            $(id).value = v;
            $(id).dispatchEvent(new Event('change'));
          };
        pick('lead', 1);
        pick('climb', 1);
        pick('nGoalIn', 122);
        __now = 1;
        $('play').click();
        while (!__on.size) await new Promise(done => setTimeout(done, 5));
        const vol = $('rVol');
        for (let i = 0; i < 110; i++) {
          __now += 0.1;
          vol.value = 60 + (i % 9);
          vol.dispatchEvent(new Event('input'));
        }
        const shown = $('nBpmIn').value;
        __now += 0.01;
        $('play').click();
        return [[...__on].map(n => n.t - 1.05).sort((a, b) => a - b), shown, [kolo.state.bpm, $('nBpmIn').value]];
      }),
      want = [0];
    for (const bpm of [120, 120, 121, 122, 122]) for (let i = 0; i < 4; i++) want.push(want.at(-1) + 60 / bpm);
    assert(times.length > 19);
    times.slice(0, 20).forEach((t, i) => assert(Math.abs(t - want[i]) < 1e-3, `${i}: ${t}, not ${want[i]}`));
    assert.equal(shown, '122');
    assert.deepEqual(own, [120, '120']);
  },
  /** Sounds are booked on the audio clock at exactly the right moment, also after the tempo changes. */
  async time({ p, state, use, wait }) {
    await use('Triplet');
    await p.fill('#nBpmIn', '120');
    await p.keyboard.press('Enter');
    await p.keyboard.press('Space');
    await p.waitForFunction(() => kolo.context?.currentTime > 2.6, null, { timeout: 15000 });
    const got = (await p.evaluate(() => __s.map(x => x[0]))).sort((a, b) => a - b),
      want = [];
    for (let k = 0; k < 10; k++) {
      for (let i = 0; i < 4; i++) want.push(k * 2 + i * 0.5);
      for (let i = 0; i < 3; i++) want.push(k * 2 + (i * 2) / 3);
    }
    want.sort((a, b) => a - b);
    assert(got.length > 7, `only ${got.length} sounds`);
    const off = got.map((t, i) => t - got[0] - want[i]);
    assert(
      off.every(d => Math.abs(d) < 1e-6),
      'late by, ms: ' + off.map(d => (d * 1e3).toFixed(2)).join(' ')
    );
    await p.evaluate(() => {
      __s.length = 0;
    });
    for (let i = 0; i < 10; i++) await p.keyboard.press('ArrowUp');
    await wait(1500);
    assert.equal((await state()).bpm, 130);
    const knocks = [...new Set(await p.evaluate(() => __s.filter(x => x[2] > 0.15).map(x => x[0].toFixed(4))))].map(Number);
    knocks.slice(1).forEach((t, i) => assert(t - knocks[i] > 0.45 && t - knocks[i] < 0.51));
  },
  /** A phone call puts the sound to sleep. It wakes when the page is seen again. */
  async sleep({ p, wait }) {
    await p.click('#play');
    await wait(300);
    await p.evaluate(() => kolo.context.suspend());
    assert.equal(await p.evaluate(() => kolo.context.state), 'suspended');
    await p.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
    await p.waitForFunction(() => kolo.context.state === 'running');
  },
  /** The browser calls the sound awake while the loudspeaker still starts, the first time and after a long silence, and the clock stands meanwhile. Nothing is booked for then: it would come out by itself after Stop, or right before the start of the next Play. */
  async rouse({ b, url, errors }) {
    const { c, p } = await freshPage(b, errors);
    await p.addInitScript(() => {
      const { get } = Object.getOwnPropertyDescriptor(BaseAudioContext.prototype, 'currentTime');
      window.__later = 0;
      Object.defineProperty(BaseAudioContext.prototype, 'currentTime', {
        get() {
          return window.__stands ?? get.call(this) + __later;
        },
      });
      const faint = ConstantSourceNode.prototype.start,
        { start } = AudioBufferSourceNode.prototype;
      ConstantSourceNode.prototype.start = function (...a) {
        window.__stands = this.context.currentTime + 0.01;
        return faint.apply(this, a);
      };
      window.__booked = 0;
      AudioBufferSourceNode.prototype.start = function (...a) {
        __booked++;
        return start.apply(this, a);
      };
    });
    await p.goto(url);
    await p.waitForSelector(DRAWN);
    const booked = () => p.evaluate(() => __booked),
      isPlaying = () => p.waitForFunction(() => __booked > 0);
    for (const later of [0, 40]) {
      await p.evaluate(s => {
        __booked = 0;
        __later += s;
      }, later);
      await p.click('#play');
      await p.waitForFunction(() => window.__stands != null);
      await p.waitForTimeout(200);
      assert.equal(await booked(), 0, 'booked while the loudspeaker starts');
      await p.click('#play');
      await p.evaluate(() => (window.__stands = null));
      await p.waitForTimeout(200);
      assert.equal(await booked(), 0, 'sounds after Stop');
      await p.click('#play');
      await isPlaying();
      await p.click('#play');
    }
    // a loudspeaker that stalls, awake or waking: of many presses only the last is heard once it goes on, or all came out at once, four times over full scale
    await p.evaluate(() => {
      const { stop } = AudioBufferSourceNode.prototype;
      AudioBufferSourceNode.prototype.stop = function (...a) {
        __booked--;
        return stop.apply(this, a);
      };
    });
    for (const later of [0, 40]) {
      await p.waitForTimeout(600);
      await p.evaluate(s => {
        __later += s;
        __booked = 0;
        if (!s) window.__stands = kolo.context.currentTime;
      }, later);
      for (let i = 0; i < 9; i++) await p.click('.lane:nth-child(1) .step:nth-child(2)');
      await p.evaluate(() => (window.__stands = null));
      await p.waitForTimeout(200);
      assert.equal(await booked(), 1, 'presses that pile up');
    }
    await p.waitForTimeout(600);
    await p.evaluate(() => {
      __booked = 0;
      window.__stands = kolo.context.currentTime;
    });
    for (let i = 0; i < 10; i++) await p.click('#play');
    assert((await booked()) <= 3, 'Play and Stop that pile up');
    await c.close();
  },
  /** A typed number counts without Enter: with a press anywhere else, which still does nothing but close the window, with Tab and with the same signature. Escape drops it, and what cannot be goes back. */
  async typed({ p, state, use }) {
    await use('Triplet');
    await p.setViewportSize({ width: 1280, height: 800 });
    const sign = '.lane:nth-child(1) .sign',
      reads = async () => (await p.innerText(sign)).replace(/\s+/g, '/'),
      board = async () => JSON.stringify((await state()).shapes),
      open = async (top, bottom) => {
        await p.click(sign);
        await p.fill('#nTopIn', top);
        if (bottom) await p.fill('#nBottomIn', bottom);
      },
      first = await board(),
      was = await reads();
    await open('3', '3');
    await p.mouse.click(640, 8);
    assert(!(await p.isVisible('#metre')));
    const three = await board();
    assert.notEqual(three, first, 'kept');
    assert.equal((await state()).shapes[0].beats, 4);
    for (let i = 0; i < 2 && (await board()) !== first; i++) await p.click('#bUndo'); // two numbers, typed slowly, are two steps
    assert.equal(await board(), first, 'Undo');
    await open('5');
    await p.click('.lane:nth-child(1) .step:nth-child(2)');
    const five = await board();
    assert.equal((await state()).shapes[0].beats, 5);
    await p.click('#bUndo');
    assert.equal(await board(), first, 'the press sets no hit');
    await open('5');
    await p.click(sign);
    assert.equal(await board(), five, 'the same signature again');
    await p.click('#bUndo');
    await open('5');
    await p.keyboard.press('Tab');
    await p.keyboard.press('Escape');
    assert.equal(await board(), five, 'Tab');
    await p.click('#bUndo');
    await open('5');
    await p.keyboard.press('Escape');
    assert.equal(await board(), first, 'Escape');
    for (const nothing of ['', 'x', await p.inputValue('#nTopIn')]) {
      await open(nothing);
      await p.mouse.click(640, 8);
      assert.equal(await board(), first, `“${nothing}”`);
    }
    assert.equal(await reads(), was);
    await p.fill('#nBpmIn', '97');
    await p.click('#play');
    assert.equal((await state()).bpm, 97, 'the tempo, with a press of Play');
    await p.click('#play');
    await p.fill('#nStepsIn', '7');
    await p.click('.lane:nth-child(2) .pick');
    assert.deepEqual(
      (await state()).shapes.map(s => s.hits.length),
      [7, ...JSON.parse(first).slice(1).map(s => s.hits.length)],
      'steps, of the shape they were typed for'
    );
  },
  /** Where the sound tears while it plays, it is made anew after Stop with a larger reserve, once and then once more, and the browser remembers it. A few tears, or those outside of playing, change nothing. The picture starts with the new sound as with the old. */
  async torn({ b, url, errors }) {
    const { c, p } = await freshPage(b, errors);
    await p.addInitScript(() => {
      window.__torn = 0;
      window.__made = [];
      // the time in which the last hit dies away passes by hand
      const { setTimeout, clearTimeout } = window,
        MINE = 1e9;
      window.setTimeout = (f, ms, ...a) => (ms === 1500 ? ((window.__mend = f), MINE) : setTimeout(f, ms, ...a));
      window.clearTimeout = id => (id === MINE ? (window.__mend = null) : clearTimeout(id));
      window.AudioContext = class extends AudioContext {
        constructor(o) {
          super(o);
          __made.push(o.latencyHint);
        }
        get playbackStats() {
          return { underrunEvents: __torn };
        }
      };
      const { start } = AudioBufferSourceNode.prototype;
      AudioBufferSourceNode.prototype.start = function (...a) {
        window.__booked = 1;
        return start.apply(this, a);
      };
      clockByHand(() => performance.now() / 1000);
      Object.defineProperty(BaseAudioContext.prototype, 'state', { get: () => 'running' });
    });
    const open = async () => {
        await p.goto(url);
        await p.waitForSelector(DRAWN);
        await p.waitForFunction(() => kolo.context);
      },
      play = async tears => {
        await p.evaluate(() => (window.__booked = 0));
        await p.click('#play');
        await p.waitForFunction(() => __booked);
        await p.evaluate(n => (__torn += n), tears);
        await p.click('#play');
      },
      made = () => p.evaluate(() => __made.join()),
      after = async want => {
        await p.evaluate(() => window.__mend?.());
        assert.equal(await made(), want);
      };
    await open();
    await play(5);
    await p.evaluate(() => (__torn += 50));
    await play(5);
    await after('interactive');
    await play(50);
    await play(0); // pressed again at once, it plays on with the old one
    await after('interactive');
    await play(50);
    await after('interactive,playback');
    await play(50);
    await after('interactive,playback,0.05');
    await play(50);
    await after('interactive,playback,0.05');
    await open();
    assert.equal(await made(), '0.05', 'remembered');
    await c.close();
  },
  /** One press of Play is one press, however it is made: a mouse plays as it goes down, a finger as it is lifted, a key once however long it is held. The right button, and a finger that only scrolls, do nothing. */
  async press({ b, url, errors }) {
    const { c, p } = await freshPage(b, errors, { viewport: { width: 1280, height: 700 }, hasTouch: true, locale: 'en-US' });
    // the sound is awake at once, also where there is no sound card
    await p.addInitScript(() => {
      clockByHand(() => performance.now() / 1000);
      Object.defineProperty(BaseAudioContext.prototype, 'state', { get: () => 'running' });
    });
    await p.goto(url);
    await p.waitForSelector(DRAWN);
    const box = await (await p.$('#play')).boundingBox(),
      [x, y] = [box.x + box.width / 2, box.y + box.height / 2],
      { mouse, keyboard } = p,
      is = async (want, how) => {
        await p.waitForTimeout(120);
        assert.equal(await p.getAttribute('#play', 'aria-label'), want, how);
      };
    await mouse.move(x, y);
    await mouse.down();
    await is('Stop', 'a mouse goes down');
    await mouse.up();
    await is('Stop', 'it comes up');
    await mouse.down();
    await mouse.move(x, y - 300);
    await mouse.up();
    await is('Play', 'it comes up elsewhere');
    await p.focus('#play');
    await keyboard.press('Enter');
    await is('Stop', 'Enter after that');
    await keyboard.press('Space');
    await is('Play', 'Space on the button');
    await p.evaluate(() => document.activeElement.blur());
    for (let i = 0; i < 3; i++) await keyboard.down('Space');
    await keyboard.up('Space');
    await is('Stop', 'Space held');
    await p.evaluate(() => document.getElementById('play').click());
    await is('Play', 'the click of a screen reader');
    await mouse.click(x, y, { button: 'right' });
    await is('Play', 'the right button');
    await mouse.dblclick(x, y);
    await is('Play', 'a double click');
    await p.touchscreen.tap(x, y);
    await is('Stop', 'a finger');
    await p.touchscreen.tap(x, y);
    await is('Play', 'a finger again');
    if (engine === 'chromium') {
      const cdp = await c.newCDPSession(p),
        finger = (type, ...touchPoints) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints });
      await finger('touchStart', { x, y });
      await is('Play', 'a finger comes down');
      for (let i = 1; i < 8; i++) await finger('touchMove', { x, y: y - i * 15 });
      await finger('touchEnd');
      await is('Play', 'a finger scrolls');
    }
    await c.close();
  },
  /** A knock beside a thud is as loud as by itself, and nothing is cut off, not even six of the loudest shapes at once, in the mix of each browser too. */
  async balance({ b, url, errors }) {
    const { c, p } = await freshPage(b, errors);
    await p.goto(url);
    const { peak, loudest, beside, push } = await p.evaluate(
      async code => {
        const mixer = (0, eval)(`(() => { ${code}; return mixer; })()`),
          rate = 44100;
        const played = async (...names) => {
          const card = new OfflineAudioContext(1, rate, rate),
            into = mixer(card);
          // the very first hit is weak in Firefox, so the second is measured
          for (const at of [0, 0.5])
            for (const name of names) {
              const hit = card.createBufferSource(),
                wave = synth(name, rate).map(v => v * GAIN[name]),
                buffer = card.createBuffer(1, wave.length, rate);
              buffer.copyToChannel(wave, 0);
              hit.buffer = buffer;
              hit.connect(into(name));
              hit.start(at);
            }
          return (await card.startRendering()).getChannelData(0).subarray(rate / 2);
        };
        // a thousand thuds a second, as 32 steps in 1/48 can make: the mean is a steady push on the loudspeaker
        const dense = async () => {
          const card = new OfflineAudioContext(1, 2 * rate, rate),
            hit = card.createBufferSource(),
            buffer = card.createBuffer(1, 2 * rate, rate),
            sum = buffer.getChannelData(0);
          synth('thud', rate).forEach((v, i) => {
            for (let at = i; at < sum.length; at += 44) sum[at] += v * GAIN.thud;
          });
          hit.buffer = buffer;
          hit.connect(mixer(card)('thud'));
          hit.start();
          const wave = (await card.startRendering()).getChannelData(0).subarray(rate);
          return Math.abs(wave.reduce((a, v) => a + v, 0) / rate);
        };
        const ofKnock = wave => {
          let x = 0,
            y = 0;
          for (let i = 0; i < 0.06 * rate; i++) {
            x += wave[i] * Math.cos((2 * Math.PI * 392 * i) / rate);
            y += wave[i] * Math.sin((2 * Math.PI * 392 * i) / rate);
          }
          return Math.hypot(x, y);
        };
        const both = await played('thud', 'knock');
        const peakOf = wave => wave.reduce((m, v) => Math.max(m, Math.abs(v)), 0);
        return {
          peak: peakOf(both),
          loudest: peakOf(await played(...Array(8).fill('knock'))),
          beside: ofKnock(both) / ofKnock(await played('knock')),
          push: await dense(),
        };
      },
      fs.readFileSync(path.join(__dirname, '../src/player/mixer.js'), 'utf8').replace(/^import.*\n|^export /gm, '')
    );
    assert(peak > 0.62 && peak < 0.88, 'the peak is ' + peak);
    assert(loudest > 0.62 && loudest < 0.88, 'the peak of the loudest board is ' + loudest);
    assert(beside > 0.9 && beside < 1.15, 'the knock beside a thud is ' + beside + ' of itself');
    assert(push < 0.01, 'a steady push of ' + push);
    await c.close();
  },
  /** A track opens from nothing where it belongs and closes where it was, also between two that look alike; the others start from where they stood, go one way only and end at their places. So does Undo. */
  async tracks({ b, url, errors }) {
    const { c, p } = await freshPage(b, errors, { viewport: { width: 1280, height: 800 } });
    const row = (snd, hits, vol) => ({ snd, hits, vol, beats: 4 });
    await p.addInitScript(
      s => localStorage.setItem('kolo.now', s),
      JSON.stringify({
        bpm: 100,
        shapes: [row('knock', '2111', 80), row('knock', '2111', 30), row('tick', '211', 80), row('ding', '2', 80)],
      })
    );
    await p.goto(url);
    await p.waitForSelector(DRAWN);
    // what every strip is like right after the press, in every picture on the way, and at rest. `was` are the rows as they stood before, by their new numbers; -1 is the one that opens
    const go = async (id, choose, was) => {
      const bad = await p.evaluate(
        async ([id, choose, was]) => {
          const see = () => {
              const top = document.getElementById('lanes').getBoundingClientRect().top;
              return [...document.querySelectorAll('.lane')].map(e => {
                const r = e.getBoundingClientRect();
                return [r.top - top, r.height];
              });
            },
            near = (a, b) => Math.abs(a - b) < 1.5,
            wait = () => new Promise(done => requestAnimationFrame(done));
          if (choose != null) document.querySelectorAll('.lane .pick')[choose].click();
          document.querySelectorAll('[popover]').forEach(e => e.matches(':popover-open') && e.hidePopover());
          await wait();
          const before = see();
          document.getElementById(id).click();
          const all = [see()],
            still = () => all.length > 9 && String(all.at(-1)) === String(all.at(-9));
          while (!still()) {
            await wait();
            all.push(see());
          }
          const end = all.at(-1),
            high = end[0][1];
          if (end.length !== was.length) return `${end.length} rows`;
          if (!end.every(([t, h], i) => near(h, high) && near(t, i * high))) return 'not at their places in the end: ' + end;
          for (const [i, w] of was.entries()) {
            if (w < 0 ? all[0][i][1] > 3 : !near(all[0][i][0], before[w][0])) return `row ${i + 1} starts from ${all[0][i]}`;
            for (const k of [0, 1]) {
              const way = all.map(a => a[i][k]),
                to = Math.sign(way.at(-1) - way[0]);
              if (way.some((v, j) => j && (v - way[j - 1]) * to < -1.5)) return `row ${i + 1} goes to and fro`;
            }
          }
        },
        [id, choose, was]
      );
      assert(!bad, `${id} ${was}: ${bad}`);
    };
    // the first free sound is the thud, and what is copied or added goes to the bottom, that too
    await go('bRemove', 0, [1, 2, 3]);
    await go('bUndo', null, [-1, 0, 1, 2]);
    await go('bRemove', 1, [0, 2, 3]);
    await go('bUndo', null, [0, -1, 1, 2]);
    await go('bCopy', 2, [0, 1, 2, 3, -1]);
    await go('bUndo', null, [0, 1, 2, 3]);
    await go('bRemove', 3, [0, 1, 2]);
    await go('bAdd', null, [0, 1, 2, -1]);
  },
  /** Hits are set by mouse and keys, dragged, moved off the step with Shift, and undone. */
  async edit({ p, state, hits, use, at, wait, choose }) {
    await use('Triplet');
    // while nothing plays, a hit just set is heard once, an accent higher, and a step made empty is not. The loudspeaker takes its time to wake, and a press that comes before a sound has begun takes its place, so each is waited for
    let heard = 0;
    for (const want of ['2121', '2131', '2101', '2111']) {
      await p.mouse.click(...(await at(0, 2)));
      assert.equal(await hits(0), want);
      if (want[2] === '0') await wait(150);
      else if (engine !== 'firefox') await p.waitForFunction(n => __s.length >= n && __s.at(-1)[0] < __s.at(-1)[3].context.currentTime, ++heard);
    }
    if (engine !== 'firefox')
      assert.deepEqual(await p.evaluate(() => __s.map(x => x[3].playbackRate.value > 1)), [true, false, false], 'heard on a tap');
    await p.mouse.click(...(await at(1, 1)));
    assert.equal(await hits(1), '221');
    await p.keyboard.press('Control+z');
    assert.equal(await hits(1), '211');
    await p.click('#bRedo');
    assert.equal(await hits(1), '221');
    await p.focus('.lane:nth-child(1) .step');
    for (const k of ['ArrowRight', 'ArrowRight', 'Enter']) await p.keyboard.press(k);
    await wait(60);
    assert.equal(await hits(0), '2121');
    const drag = async (a, b) => {
      await p.mouse.move(...a);
      await p.mouse.down();
      await p.mouse.move((a[0] + b[0]) / 2, a[1]);
      await p.mouse.move(...b);
      await p.mouse.up();
      await wait(30);
    };
    await use('Tresillo');
    await drag(await at(0, 3), await at(0, 4));
    assert.equal(await hits(0), '20001010');
    // a slide along empty steps fills them and leaves the rest; a step more is an empty one
    await drag(await at(0, 7), await at(0, 1));
    assert.equal(await hits(0), '21111111');
    await p.click('#bUndo');
    assert.equal(await hits(0), '20001010');
    await p.click('#nSteps button:last-child');
    assert.equal(await hits(0), '200010100');
    await p.click('#bUndo');
    await wait(30);
    // held down, + goes on; let go beside it, it still answers the next key
    const more = p.locator('#nSteps button:last-child'),
      many = async () => (await hits(0)).length;
    await more.hover();
    await p.mouse.down();
    await p.waitForFunction(() => kolo.state.shapes[0].hits.length > 8);
    await p.mouse.move(5, 5);
    await p.mouse.up();
    const held = await many();
    await more.focus();
    await p.keyboard.press('Enter');
    assert.equal(await many(), held + 1, 'a key after a hold');
    while ((await many()) > 8) await p.keyboard.press('Control+z');
    await p.waitForFunction(() => document.querySelectorAll('.lane:first-child .step').length === 8);
    const a = await at(0, 6),
      step = (await at(0, 7))[0] - a[0],
      b = [a[0] + step * 0.4, a[1]];
    await p.keyboard.down('Shift');
    await drag(a, b);
    await p.keyboard.up('Shift');
    assert(Math.abs((await state()).shapes[0].nudge[6] - 0.4) < 0.03);
    // the place it has left is not a step of its own any more: a press left of it reaches the empty step before, not the hit that was moved away
    await p.mouse.click(a[0] - step * 0.45, a[1]);
    assert.equal(await hits(0), '20001110');
    await p.keyboard.press('Control+z');
    // four taps half a second apart are 120, and a long pause begins anew
    const tapAt = (...times) =>
      p.evaluate(times => {
        for (const t of times) {
          const e = new PointerEvent('pointerdown', { bubbles: true });
          Object.defineProperty(e, 'timeStamp', { value: t });
          document.getElementById('tap').dispatchEvent(e);
        }
      }, times);
    await tapAt(1e6, 1e6 + 500, 1e6 + 1000, 1e6 + 1500);
    assert.equal((await state()).bpm, 120);
    await tapAt(2e6, 2e6 + 400);
    assert.equal((await state()).bpm, 150);
    // with swing a late step stands where it sounds, empty or not, and a tap there finds it
    await p.evaluate(() => localStorage.setItem('kolo.now', '{"bpm":100,"shapes":[{"snd":"tick","hits":"20000000","beats":4,"swing":0.5}]}'));
    await p.reload();
    await p.waitForSelector(DRAWN);
    const dots = await p.$$eval('.lane:first-child .step', all =>
        all.map(b => b.getBoundingClientRect().left + parseFloat(b.style.getPropertyValue('--mark')))
      ),
      late = [dots[0] + (dots[2] - dots[0]) * 0.8, (await at(0, 1))[1]];
    for (const want of ['21000000', '22000000']) {
      await p.mouse.click(...late);
      assert.equal(await hits(0), want);
    }
  },
  /** The metre is chosen in its window: hits set by hand stay, for all shapes or for one, and Undo brings everything back. */
  async metre({ p, state, use, choose }) {
    await use('Tamzara');
    const board = async () => JSON.stringify((await state()).shapes.map(s => [s.hits, s.beats, s.metre?.groups])),
      first = await board();
    await p.click('.count:nth-child(4)');
    assert.equal(await board(), first);
    await p.click('.count:nth-child(4)', { modifiers: ['Shift'] });
    assert.equal(await board(), '[["201010220",4.5,[3,2,2,2]],["131313113",4.5,[3,2,2,2]]]');
    const nine = await board();
    await choose(2);
    assert.equal(await board(), nine, 'choosing changes nothing');
    await p.click('.lane:nth-child(2) .sign');
    await p.click('#nTop button:last-child');
    assert.equal(await board(), '[["201010220",4.5,[3,2,2,2]],["1313131131",5,[2,2,3,3]]]');
    // the shape is in the main metre again when it equals it, once the window is closed
    await p.click('#nTop button:first-child');
    assert.equal((await state()).shapes[1].own, true);
    await p.keyboard.press('Escape');
    assert.equal(await board(), nine);
    assert(!(await state()).shapes[1].own);
    for (let i = 0; i < 9 && (await p.isEnabled('#bUndo')) && (await board()) !== first; i++) await p.click('#bUndo');
    assert.equal(await board(), first);
    await p.keyboard.press('Escape');
    // beside the thud, the metre changes for no shape that has its own
    const lengths = lengthsOf(state);
    await use('Seven sixteenths');
    assert.equal(await lengths(), '1.75,1.75,4');
    await p.click('.main .sign');
    await p.click('#picks button:nth-child(9)');
    assert.equal(await lengths(), '6,6,4');
    await p.keyboard.press('Escape');
  },
  /** Shapes that have come to one metre one by one are changed together again; passing through it with the window open ties nothing. */
  async together({ p, state, hits, use, choose }) {
    const lengths = lengthsOf(state);
    await use('Tresillo');
    for (const i of [2, 3]) {
      await choose(i);
      await p.click(`.lane:nth-child(${i}) .sign`);
      await p.click('#picks button:nth-child(7)');
      await p.keyboard.press('Escape');
    }
    for (const [n, want] of [
      [7, '3.5,3.5,3.5'],
      [4, '5,5,5'],
    ]) {
      await p.click('.main .sign');
      await p.click(`#picks button:nth-child(${n})`);
      await p.keyboard.press('Escape');
      assert.equal(await lengths(), want);
    }
    for (const l of ['3.5,3.5,3.5', '4,3.5,3.5', '4,3.5,4']) {
      await p.click('#bUndo');
      assert.equal(await lengths(), l);
    }
    await p.click('.main .sign');
    for (const l of ['3.5,3.5,3.5', '4,3.5,4']) {
      await p.click(`#picks button:nth-child(${l[0] === '4' ? 3 : 7})`);
      assert.equal(await lengths(), l);
    }
    await p.keyboard.press('Escape');
    // one bar more, in 7/8: all shapes get it, its steps are counted alone, and a tap falls on the right step
    await use('Tresillo');
    await p.click('.main .sign');
    await p.click('#bMore');
    await p.click('#picks button:nth-child(7)');
    await p.keyboard.press('Escape');
    assert.equal(await lengths(), '7.5,7.5,7.5');
    assert.equal(await p.inputValue('#nStepsIn'), '7');
    const was7 = await hits(0);
    await p.click('.lane:nth-child(1) .step:nth-child(10)');
    assert.deepEqual(
      [...(await hits(0))].flatMap((c, i) => (c === was7[i] ? [] : [i])),
      [9]
    );
    await p.click('.main .sign');
    await p.click('#bLess');
    assert.equal(await lengths(), '3.5,3.5,3.5');
    await p.keyboard.press('Escape');
  },
  /** The end of a floor pulled: a step less, and pushed at the edge of the page some more; hits cut off come back while it is held, and all of it is one step for Undo. */
  async pull({ p, state, hits, use, at, wait }) {
    const lengths = lengthsOf(state);
    await use('Tresillo');
    const full = await hits(0),
      end = await (await p.$('.lane:nth-child(1) .end')).boundingBox(),
      x = end.x + 9,
      y = end.y + end.height - 16,
      unit = (await at(0, 7))[0] - (await at(0, 6))[0];
    await p.mouse.move(x, y);
    await p.mouse.down();
    await p.mouse.move(x - unit * 2, y);
    assert.equal(await hits(0), full.slice(0, 6));
    assert.equal(await lengths(), '3,4,4');
    await p.mouse.move(x, y);
    assert.equal(await hits(0), full);
    await p.mouse.move(x + 9, y);
    await p.waitForFunction(() => kolo.state.shapes[0].hits.length > 9);
    await p.mouse.up();
    assert.equal((await hits(0)).slice(0, 10), full + '00');
    assert.deepEqual(
      (await state()).shapes.map(s => !!s.own),
      [false, true, true]
    );
    await p.click('#bUndo');
    assert.equal(await hits(0), full);
    assert.equal(await lengths(), '4,4,4');
    // a triplet gets shorter too, beat by beat with the same three hits, and becomes a triplet again when it is pulled back, also in another pull
    await use('Ladder');
    const tri = p.locator('.lane:nth-child(2) .end'),
      three = async () => {
        const s = (await state()).shapes[1];
        return s.hits + ' ' + s.beats;
      },
      sign = () => p.getAttribute('.lane:nth-child(2) .sign', 'aria-label');
    for (const [key, want, metre] of [
      ['ArrowLeft', '211 3', '3/4'],
      ['ArrowLeft', '211 2', '2/4'],
      ['ArrowRight', '211 3', '3/4'],
      ['ArrowRight', '211 4', '4/4'],
      ['ArrowRight', '211000 8', '4/4'],
    ]) {
      await tri.focus();
      await p.keyboard.press(key);
      await wait(950);
      assert.equal(await three(), want);
      assert.equal(await sign(), 'metre ' + metre);
    }
  },
  /** Mirror turns round what is seen, also when drift has moved it. The clock is stopped, so that nothing moves in between: right after a loop has begun, and the picture comes to rest a quarter of a second further on, which is the middle of this one. At its border the test would go by chance. */
  async mirror({ p, wait }) {
    await p.evaluate(() =>
      localStorage.setItem('kolo.now', '{"bpm":100,"shapes":[{"snd":"tick","hits":"20013010","by":"turn","beats":1,"walk":1,"every":1}]}')
    );
    await p.reload();
    await p.waitForSelector(DRAWN);
    await p.click('#bFine');
    await p.click('#play');
    // stopped in the very look that sees it: on a busy computer the way to the test and back took it to the border
    await p.waitForFunction(() => {
      if (!(document.querySelector('.step').dataset.i % 4)) return false;
      kolo.context.resume = async () => {};
      kolo.context.suspend();
      return true;
    });
    await wait(1000); // a click while it plays wakes the sound, and the clock with it. The picture comes to rest softly, in less than a second
    const seen = () => p.evaluate(() => [...document.querySelectorAll('.step')].map(b => kolo.state.shapes[0].hits[b.dataset.i]).join('')),
      was = await seen();
    await p.click('#bMirror');
    await wait(50);
    assert.equal(await seen(), was[0] + [...was.slice(1)].reverse().join(''), was);
  },
  /** The thud leaves the others in 4/4, and the main metre goes along with the pull and with the choice in the window. Without a thud (the part equal) every shape shows its own metre and changes nobody else's, and the tempo goes by what most play. A pull is one step for Undo, two choices made slowly are two. */
  async lead({ p, state, use, at, wait, sound, choose, thud = true }) {
    const top = () => p.getAttribute('.lane:nth-child(1) .sign', 'aria-label');
    await use('Tresillo');
    if (!thud) await sound(1, 'clack');
    for (const i of thud ? [] : [2, 3]) {
      await choose(i);
      await p.click(`.lane:nth-child(${i}) .sign`);
      await p.click('#picks button:nth-child(9)');
      await p.keyboard.press('Escape');
    }
    assert.deepEqual([await p.locator('.main').count(), await p.locator('.signs .sign:visible').count()], thud ? [1, 1] : [0, 3]);
    const before = JSON.stringify(await state()),
      tempo = await p.inputValue('#nBpmIn'),
      last = await (await p.$('.lane:nth-child(1) .end')).boundingBox(),
      u = (await at(0, 7))[0] - (await at(0, 6))[0],
      ly = last.y + last.height - 16;
    await p.mouse.move(last.x + 9, ly);
    await p.mouse.down();
    for (const k of [1, 2]) {
      await p.mouse.move(last.x + 9 - u * k, ly);
      await wait(60);
      assert.deepEqual(
        [await top(), await p.inputValue('#nBpmIn')],
        [
          ['metre 7/8', '200'],
          ['metre 3/4', '100'],
        ][k - 1].map((v, i) => (i && !thud ? '67' : v))
      );
    }
    assert.equal((await state()).shapes[0].beats, 3);
    await p.mouse.up();
    assert.equal(await top(), 'metre 3/4');
    assert.deepEqual(
      (await state()).shapes.map(s => !!s.own),
      [!thud, thud, thud]
    );
    await p.click('#bUndo');
    assert.equal(JSON.stringify(await state()), before);
    await p.click('.lane:nth-child(1) .sign');
    for (const n of [7, 4]) {
      await p.click(`#picks button:nth-child(${n})`);
      assert.equal(await top(), n === 7 ? 'metre 7/8' : 'metre 5/4');
      await wait(950);
    }
    await p.keyboard.press('Escape');
    assert.deepEqual(
      (await state()).shapes.map(s => !!s.own),
      [!thud, false, false]
    );
    await p.click('#bUndo');
    assert.equal(await top(), 'metre 7/8');
    await p.click('#bUndo');
    assert.equal(JSON.stringify(await state()), before);
  },
  async equal(own) {
    await parts.lead({ ...own, thud: false });
  },
  /** A thud comes to the top: in the pattern from last time, from a lower shape and when it is added; the chosen shape stays chosen, and Undo brings back both. */
  async thud({ p, state, hits, sound, choose }) {
    await p.evaluate(() =>
      localStorage.setItem(
        'kolo.now',
        '{"bpm":112,"shapes":[{"snd":"knock","hits":"20","beats":1},{"snd":"thud","hits":"21","beats":1},{"snd":"tick","hits":"13","beats":1}]}'
      )
    );
    await p.reload();
    await p.waitForSelector(DRAWN);
    const rows = () =>
      p.$$eval('.lane', all => all.map(e => (e.matches('.sel') ? '*' : '') + e.querySelector('.pick').firstChild.textContent).join());
    assert.equal(await rows(), '*thud,knock,tick');
    assert.equal(await hits(0), '21');
    await sound(1, 'ding');
    await choose(3);
    await sound(3, 'thud');
    assert.equal(await rows(), '*thud,ding,knock');
    assert.equal(await hits(0), '13');
    await p.click('#bUndo');
    assert.equal(await rows(), 'ding,knock,*tick');
    await p.click('#bRedo');
    assert.equal(await rows(), '*thud,ding,knock');
    await p.click('#bUndo');
    await p.click('#bAdd');
    assert.equal(await rows(), 'ding,knock,tick,*thud');
    assert.equal((await state()).bpm, 112);
    // what is added stays at the bottom, a thud too, and leads from there: after Undo and Redo, saved, and when the page is opened again
    const leads = () => p.$$eval('.lane', all => all.findIndex(e => e.querySelector('.main')));
    assert.equal(await leads(), 3);
    await p.click('#bUndo');
    await p.click('#bRedo');
    assert.equal(await rows(), 'ding,knock,tick,*thud');
    await p.reload();
    await p.waitForSelector(DRAWN);
    assert.equal(await rows(), '*ding,knock,tick,thud');
    assert.equal(await leads(), 3);
    await p.click('#bOpen');
    await p.fill('#saveName', 'low');
    await p.click('#saveForm button');
    await p.click(preset('Triplet'));
    await p.click('#bOpen');
    await p.click('#mine .card button');
    assert.equal(await rows(), '*ding,knock,tick,thud');
  },
  /** A press outside an open window closes it and does nothing else, by mouse and by finger. */
  async outside({ b, url, errors }) {
    for (const hasTouch of [false, true]) {
      const { c, p } = await freshPage(b, errors, {
        viewport: hasTouch ? { width: 390, height: 844 } : { width: 1280, height: 800 },
        hasTouch,
        locale: 'en-US',
      });
      p.setDefaultTimeout(5000);
      await p.goto(url);
      await p.waitForSelector(DRAWN);
      const press = async sel => {
        const r = await (await p.$(sel)).boundingBox(),
          at = [r.x + r.width / 2, r.y + r.height - 14];
        if (hasTouch) await p.touchscreen.tap(...at);
        else await p.mouse.click(...at);
        await p.waitForTimeout(60);
      };
      const open = () => p.evaluate(() => [...document.querySelectorAll('[popover]:popover-open')].map(e => e.id).join()),
        state = () => p.evaluate(() => JSON.stringify(kolo.state)),
        was = await state();
      for (const [id, from, outside] of [
        ['metre', '.main .sign', ['.lane:nth-child(1) .step', '.main .sign', '#nSteps button:last-child', '#nBpm button:last-child', 'h1']],
        ['patterns', '#bOpen', ['h1', '#bUndo', '#bOpen']],
        ['menu', '#bMenu', ['h1', '#bOpen']],
      ])
        for (const sel of outside) {
          await press(from);
          assert.equal(await open(), id);
          await press(sel);
          assert.equal(await open(), '', `${id}: ${sel}`);
          assert.equal(await state(), was, `${id}: ${sel}`);
        }
      await press('.lane:nth-child(1) .step');
      assert.notEqual(await state(), was, 'the next press works again');
    }
  },
  /** To another metre and back, each time with a window of its own: every hit is there again, and so is the tempo, a whole number in both. */
  async back({ p, state, hits, use, choose }) {
    await use('Son clave');
    const was = await hits(1),
      row = await hits(0),
      sign = async n => {
        await p.click('.main .sign');
        await p.click(`#picks button:nth-child(${n})`);
        await p.keyboard.press('Escape');
      };
    await sign(2);
    assert.equal(await hits(1), was.slice(0, 12));
    await sign(3);
    assert.deepEqual([await hits(1), await hits(0)], [was, row]);
    await p.fill('#nBpmIn', '88');
    await p.keyboard.press('Enter');
    await sign(6);
    assert.equal(await p.inputValue('#nBpmIn'), '59');
    assert.equal((await state()).bpm, 88.5);
    await p.reload();
    await p.waitForSelector(DRAWN);
    await sign(3);
    assert.equal(await p.inputValue('#nBpmIn'), '88');
    assert.equal((await state()).bpm, 88);
    assert.equal(await hits(1), was);
    await p.click('#bAdd');
    assert.match(await hits(2), /[12]/, 'a new shape plays at once');
    // D held down throws once, or it would push out all that Undo remembers
    for (let i = 0; i < 5; i++) await p.keyboard.down('d');
    await p.click('#bUndo');
    assert.equal(await hits(1), was);
  },
  /** A shape gets a bar and another metre of its own, leaves the chain of the others and comes back to it, just as it was. */
  async chain({ p, state, hits, use, choose }) {
    await use('Tresillo');
    await p.click('.main .sign');
    await p.click('#bMore');
    await p.keyboard.press('Escape');
    const chain = await hits(1),
      second = async () => {
        const [a, s] = (await state()).shapes;
        return [a.bars.length, s.bars.length, !!s.own].join();
      };
    assert.equal(await second(), '2,2,false');
    const inSecond = async (...ids) => {
      if (await p.isHidden('.lane:nth-child(2) .sign')) await choose(2);
      await p.click('.lane:nth-child(2) .sign:last-child');
      for (const id of ids) await p.click(id);
      await p.keyboard.press('Escape');
    };
    await inSecond('#bMore');
    assert.equal(await second(), '2,3,true');
    await inSecond('#picks button:nth-child(7)');
    assert.equal(await p.locator('.lane:nth-child(2) .sign').count(), 3);
    await inSecond('#bLess');
    assert.equal(await second(), '2,2,false');
    assert.equal(await hits(1), chain);
    await inSecond('#picks button:nth-child(7)');
    assert.equal(await second(), '2,2,true');
    await inSecond('#picks button:nth-child(3)');
    assert.equal(await second(), '2,2,false');
    assert.equal(await hits(1), chain);
  },
  /** Every word on the page changes with the language, and nothing is left empty. */
  async words({ p, use }) {
    await use('Tresillo');
    await p.click('#bFine');
    const words = () => p.evaluate(() => [...document.querySelectorAll('[data-t],.pick,#help dt')].map(e => e.textContent)),
      en = await words();
    await p.click('#bMenu');
    await p.click('#bLang');
    const uk = await words();
    uk.forEach((t, i) => {
      assert(t && !/undefined/.test(t));
      assert(!/[a-z]{4}/i.test(t.replace(/Shift|Enter|Ctrl/g, '')), t);
      assert.notEqual(t, en[i]);
    });
  },
  async files({ b, p, c, url, state, use, wait, errors }) {
    await use('The limp');
    await p.click('#bMenu');
    await p.click('#xLink');
    const link = await p.evaluate(() => navigator.clipboard.readText()),
      want = await state();
    await use('Triplet');
    const was = (await state()).shapes;
    await p.click('#bMenu');
    const q = await c.newPage();
    q.on('pageerror', e => errors.push(e.message));
    await q.goto(link);
    await q.waitForSelector(DRAWN);
    const key = g => g.shapes.map(s => [s.snd, s.hits, s.beats, s.metre, s.walk, s.every, s.vol]);
    assert.deepEqual(key(await q.evaluate(() => JSON.parse(JSON.stringify(kolo.state)))), key(want));
    assert.equal(await q.evaluate(() => location.hash), '');
    await q.click('#bUndo');
    assert.deepEqual(await q.evaluate(() => JSON.parse(JSON.stringify(kolo.state.shapes))), was, 'Undo brings back what the link replaced');
    await q.close();
    // a link outlives a reload; once it is changed, what it replaced is among the saved ones; a deleted one comes back, and a damaged link says so
    const r = await (await b.newContext({ locale: 'en-US' })).newPage(),
      open = async to => {
        await r.goto('about:blank');
        await r.goto(to);
        await r.waitForSelector(DRAWN);
      },
      now = () => r.evaluate(() => JSON.parse(JSON.stringify(kolo.state)));
    const mine = () => r.evaluate(() => (JSON.parse(localStorage.getItem('kolo.mine')) || []).map(m => m.name).join());
    r.on('pageerror', e => errors.push(e.message));
    await open(url);
    await r.click('.lane:nth-child(1) .step');
    const old = await now();
    await open(link);
    await r.reload();
    await r.waitForSelector(DRAWN);
    assert.deepEqual(key(await now()), key(want), 'after a reload');
    assert.equal(await mine(), '');
    await r.click('.lane:nth-child(1) .step');
    assert.equal(await mine(), '3:4:3');
    await r.click('#bOpen');
    await r.click('#mine .drop');
    assert.equal(await mine(), '');
    await r.click('#mine .back');
    await r.click('#mine button');
    assert.deepEqual(key(await now()), key(old));
    await open(url + '#g=garbage');
    await r.waitForSelector('#toast.on');
    for (const [id, head] of [
      ['#xMidi', 'MThd'],
      ['#xWav', 'RIFF'],
    ]) {
      const [d] = await Promise.all([p.waitForEvent('download'), p.click(id)]);
      assert.equal(
        fs
          .readFileSync(await d.path())
          .subarray(0, 4)
          .toString(),
        head
      );
    }
    await p.keyboard.press('Escape');
    await p.click('#bOpen');
    await p.fill('#saveName', '<b>моє</b>');
    await p.click('#saveForm button');
    assert.equal(await p.textContent('#mine .card:last-child span'), '<b>моє</b>');
    const before = await state();
    await p.reload();
    await wait(200);
    assert.deepEqual(await state(), before);
  },
  /** The laws of music (theory.cjs) hold after any actions in any order, for what is seen and what is heard: random walks through the page, always the same ones (walk.cjs). */
  async laws({ b, url }) {
    const open = async (clock, errors) => {
      const { c, p } = await freshPage(b, errors, { viewport: { width: 1280, height: 800 }, locale: 'en-US', reducedMotion: 'reduce' });
      p.setDefaultTimeout(15000);
      await p.addInitScript(clock);
      await p.goto(url);
      return p;
    };
    const [from, to] = (process.env.WALKS || '1-20').split('-').map(Number),
      count = to - from + 1,
      lanes = Math.min(chrome ? 4 : 2, count),
      first = i => from + Math.round((count * i) / lanes); // several windows share the walks, each number once; Safari's engine is slower with four than with two
    const all = await Promise.all([practice(open), ...Array.from({ length: lanes }, (_, i) => walks(open, first(i), first(i + 1) - 1))]);
    const bad = all.flatMap(o => o.bad);
    assert.equal(
      bad.length,
      0,
      `${bad.length} against the laws of music: ` +
        bad
          .slice(0, 5)
          .map(e => `[walk ${e.k}, action ${e.i} ${e.act}] ${e.text.split('\n')[0]}`)
          .join('; ')
    );
  },
  /** On a laptop and on a phone: nothing is wider than the window, three shapes need no scrolling on a laptop, and no control moves when a number beside it changes. */
  async fit({ p, use, wait, choose, sizes = [[1280, 620]] }) {
    await p.click('#bMenu');
    await p.click('#bLang');
    await p.keyboard.press('Escape');
    for (const [width, height] of sizes) {
      await p.setViewportSize({ width, height });
      await use('Tresillo');
      await wait(300);
      const [over, down] = await p.evaluate(() => {
        const page = document.documentElement,
          stage = document.getElementById('stage');
        return [page.scrollWidth - innerWidth, Math.max(page.scrollHeight - innerHeight, stage.scrollHeight - stage.clientHeight)];
      }); // on a wide page only the tracks scroll
      assert.equal(over, 0, `${width} wide`);
      if (width > 1000) assert(down <= 0, `${down} px too tall`);
      assert.deepEqual(
        await p.evaluate(() => {
          const where = () =>
              [...document.querySelectorAll('#panel button, #panel input, .transport button, .transport input')]
                .map(e => {
                  const r = e.getBoundingClientRect();
                  return [r.x, r.y, r.width].map(Math.round).join();
                })
                .join(' '),
            moved = [];
          for (const id of ['nSteps', 'nBpm'])
            for (let i = 0; i < 9; i++) {
              const was = where();
              document.querySelector(`#${id} button:last-child`).click();
              if (where() !== was) moved.push(id);
            }
          return moved;
        }),
        [],
        `moved, ${width} wide`
      );
      // no button touches another, also when it has grown under the pointer: six shapes, four bars, Fine-tune open, a chain of its own, then the window of the metre from both of its places
      for (let i = 0; i < 3; i++) await p.click('#bAdd');
      for (let i = 0; i < 3; i++) {
        await p.click('.main .sign');
        await p.click('#bMore', { force: true });
        await p.keyboard.press('Escape');
      }
      await choose(2);
      await p.click('.lane:nth-child(2) .sign');
      await p.click('#picks button:nth-child(1)');
      await p.keyboard.press('Escape');
      if (await p.isHidden('#fine')) await p.click('#bFine');
      await p.click('#nWalk button:last-child');
      assert.deepEqual(
        await p.evaluate(() =>
          [...document.querySelectorAll('.pick')]
            .filter(e => e.getBoundingClientRect().bottom + 3 > e.closest('.lane').getBoundingClientRect().bottom)
            .map(e => e.textContent)
        ),
        [],
        `a name on the line between tracks, ${width} wide`
      );
      for (const open of [null, '.main .sign', '.lane:nth-child(2) .sign']) {
        if (open) await p.click(open);
        await p.mouse.move(1, 1);
        await wait(600);
        assert.deepEqual(
          await p.evaluate(() => {
            const all = [
                ...document.querySelectorAll(`.pill, .sign, .stepper, .mute, #play, .now, #bAdd${innerWidth > 760 ? ', .pick' : ''}`),
              ].filter(e => e.offsetWidth && !e.matches('.now *')),
              layer = e => e.closest('[popover]') || !!e.closest('#panel, .transport'); // on a wide page the panel and Play share a row
            const box = (e, grown) => {
              e.dispatchEvent(new PointerEvent('pointerover', { bubbles: true }));
              const r = e.getBoundingClientRect(),
                k = grown && e.matches('button') ? (((getComputedStyle(e).getPropertyValue('--grow') || 1.06) - 1) * 1.17) / 2 : 0;
              return [r.x - r.width * k, r.y - r.height * k, r.right + r.width * k, r.bottom + r.height * k];
            };
            return all.flatMap(a => {
              const p = box(a, true);
              return all
                .filter(b => a !== b && layer(a) === layer(b))
                .filter(b => {
                  const q = box(b);
                  return p[0] < q[2] && q[0] < p[2] && p[1] < q[3] && q[1] < p[3];
                })
                .map(b => [a, b].map(e => e.id || e.className).join(' on '));
            });
          }),
          [],
          `one on another, ${width} wide, ${open || 'no window'}`
        );
        await p.keyboard.press('Escape');
      }
    }
  },
  async phone(own) {
    await parts.fit({ ...own, sizes: [[390, 844]] });
  },
  /** Where there is least room: a narrow window of a computer and the smallest phone. */
  async narrow(own) {
    await parts.fit({ ...own, sizes: [[768, 620]] });
  },
  async small(own) {
    await parts.fit({ ...own, sizes: [[360, 740]] });
  },
  /** In every frame there is nothing but the ground or the whole page, however slowly it comes (twice a lone Play was seen first, 1.87 and 1.88). And it is never empty for good: without the typeface, without storage, and even if its script cannot be read. */
  async whole({ b, url, errors }) {
    // Safari's engine draws no frame at all until a page that comes slowly is nearly there, so only Chromium must have seen the ground first
    const seen = () => {
      window.__seen = [];
      requestAnimationFrame(() => fetch('/framed').catch(() => {}));
      const look = () => {
          const now = ['h1', '#bOpen', '#bAdd', '.panel', '#nSteps', '#play', '#nBpm', '#tap', '.lane .step']
            .map(q => document.querySelector(q))
            .map(e => {
              let there = !!e?.getClientRects().length && getComputedStyle(e).visibility === 'visible';
              for (; there && e; e = e.parentElement) there = getComputedStyle(e).opacity > 0;
              return +there;
            })
            .join('');
          if (window.__seen.at(-1) !== now) window.__seen.push(now);
        },
        eye = new ResizeObserver(look),
        frame = () => {
          requestAnimationFrame(frame);
          eye.disconnect();
          if (document.documentElement) eye.observe(document.documentElement);
        };
      frame();
    }; // it looks after everything else a frame does and right before the frame is painted
    const open = async (how, to = 'slow/') => {
      const c = await b.newContext({ locale: 'en-US', colorScheme: 'dark' }),
        p = await c.newPage();
      p.setDefaultTimeout(8000);
      if (how) await p.addInitScript(how);
      await p.addInitScript(seen);
      await p.goto(url + to, { waitUntil: 'commit' });
      return p;
    };
    const slow = async () => {
      const p = await open();
      p.on('pageerror', e => errors.push(e.message));
      await p.waitForSelector(DRAWN);
      await p.waitForTimeout(100);
      const all = await p.evaluate(() => __seen);
      if (chrome) assert(all.length > 1, 'it came too fast to try anything');
      assert.deepEqual(
        all.filter(v => /1/.test(v) && /0/.test(v)),
        [],
        'a part of the page was seen alone: heading, Patterns, Add, panel, Steps, Play, tempo, Tap, steps'
      );
    };
    const fails = async (how, to) => {
      const p = await open(how, to);
      await p.waitForSelector(DRAWN);
      assert.equal(await p.evaluate(() => __seen.filter(v => /1/.test(v) && /0/.test(v)).length), 0);
      await p.click('#play');
    };
    await Promise.all([
      slow(),
      fails(() => {
        document.fonts.load = () => new Promise(() => {});
      }, ''),
      fails(() => {
        document.fonts.load = () => Promise.reject(Error());
      }, ''),
      fails(
        () =>
          Object.defineProperty(window, 'localStorage', {
            get() {
              throw Error();
            },
          }),
        ''
      ),
      open(null, 'dead/').then(p => p.waitForSelector('h1')),
    ]);
  },
  /** After one visit the page opens at once, without a network too, and a shared link as well. A newer version takes its place by itself only while nothing has been touched; later it waits in the menu, and nothing is lost. */
  async offline({ b, url, errors }) {
    const c = await b.newContext({ locale: 'en-US' }),
      p = await c.newPage(),
      site = url + 'kept/',
      version = v =>
        p.waitForFunction(v => document.getElementById('version').textContent.endsWith(' ' + v) && document.querySelector('html.ready .step'), v);
    p.setDefaultTimeout(5000);
    p.on('pageerror', e => errors.push(e.message));
    await p.goto(site);
    await p.waitForSelector(DRAWN);
    await p.evaluate(() => navigator.serviceWorker.ready);
    const link = await p.evaluate(() => '#g=' + pack(cleanGroove(PRESETS.find(p => p.en === 'Tamzara'))));
    let answer;
    const newer = v => {
      kept.version = v;
      kept.wait = new Promise(ok => {
        answer = ok;
      });
    };
    newer('9.9');
    await p.goto(site);
    await version(live);
    answer();
    await version('9.9'); // opened while the site did not answer
    newer('9.10');
    await p.goto(site);
    await version('9.9');
    await p.click('.lane:nth-child(1) .step:nth-child(2)');
    const hits = await p.evaluate(() => kolo.state.shapes[0].hits);
    answer();
    await p.waitForSelector('#bMenu.new');
    await version('9.9');
    await p.click('#bMenu');
    assert.equal(await p.textContent('#bNew'), 'Update to 9.10');
    await p.click('#bNew');
    await version('9.10');
    assert.equal(await p.evaluate(() => kolo.state.shapes[0].hits), hits);
    await c.setOffline(true);
    await p.reload();
    await version('9.10');
    await p.goto('about:blank');
    await p.goto(site + link);
    await p.waitForSelector(DRAWN);
    assert.equal(await p.evaluate(() => kolo.state.shapes[0].hits), '201010220');
  },
  /** A browser from before the spring of 2024 gets `app/old.js`: made here of a new one, with what that one lacked taken away. The windows open, one at a time, choose and close, and no colour is left unread. */
  async old({ b, url, errors }) {
    const { c, p } = await freshPage(b, errors);
    await p.addInitScript(() => {
      const real = CSS.supports,
        lacks = /popover|light-dark|color-mix|linear\(|lh$/;
      CSS.supports = (...a) => !lacks.test(a.join()) && real.apply(CSS, a);
      for (const k of ['showPopover', 'hidePopover', 'togglePopover', 'popover']) delete HTMLElement.prototype[k];
      addEventListener(
        'click',
        e => {
          if (e.target.closest('[popovertarget]')) e.preventDefault();
        },
        true
      ); // else the browser would open the window itself
    });
    await p.goto(url + 'live/');
    await p.waitForSelector(DRAWN);
    assert.deepEqual(
      await p.evaluate(() =>
        [...document.styleSheets].flatMap(s => s.ownerNode.textContent.match(/light-dark\(|color-mix\(|\blinear\(|\dlh\b|:popover-open/g) || [])
      ),
      [],
      'styles it cannot read'
    );
    const open = () =>
        p.evaluate(() =>
          [...document.querySelectorAll('.popover-open')]
            .filter(e => e.offsetWidth && e.id !== 'toast')
            .map(e => e.id)
            .join()
        ),
      has = async want => assert.equal(await open(), want);
    await has('');
    await p.click('#bMenu');
    await has('menu');
    await p.keyboard.press('Escape');
    await has('');
    await p.click('#bOpen');
    await has('patterns');
    await p.click(preset('Tamzara'));
    await has('');
    assert.equal(await p.evaluate(() => kolo.state.shapes[0].hits), '201010220');
    await p.click('.main .sign');
    await has('metre');
    await p.click('#picks button:nth-child(1)');
    await p.keyboard.press('Escape');
    await has('');
    await p.click('.lane:nth-child(2) .pick');
    await has('sounds');
    await p.click('#sounds [data-snd=ding]');
    await has('');
    assert.equal(await p.evaluate(() => kolo.state.shapes[1].snd), 'ding');
  },
  /** The shapes wait for the sound and never jump back, though the loudspeaker says only after the start how late it is, or its clock stands still; then they are where the sound is. Until the first beat they shiver, all together, and are calm as it is heard, so nothing of that is left in the first jump. All clocks are set by hand, 10 ms at a time. */
  async onward({ b, url, errors }) {
    const start = async (latency, clock) => {
      const { c, p } = await freshPage(b, errors);
      await p.addInitScript(() =>
        localStorage.setItem('kolo.now', '{"bpm":60,"shapes":[{"snd":"knock","hits":"2000","beats":8},{"snd":"tick","hits":"2000","beats":8}]}')
      );
      await p.goto(url);
      await p.waitForSelector(DRAWN);
      await p.waitForTimeout(300);
      const seen = await p.evaluate(
        async ([latency, clock]) => {
          const real = performance.now(),
            frames = [];
          let ms = -200,
            at = [],
            leans = [],
            isBooked = false,
            x;
          const lateBy = eval(latency),
            timeAt = eval(clock),
            spots = [];
          const { requestAnimationFrame } = window;
          performance.now = () => real + 200 + ms;
          window.requestAnimationFrame = f => frames.push(f);
          await new Promise(done => requestAnimationFrame(done)); // a picture that had been asked for is drawn first
          clockByHand(() => 1 + timeAt(ms) / 1000);
          Object.defineProperty(AudioContext.prototype, 'outputLatency', { get: () => lateBy(ms) });
          const brush = CanvasRenderingContext2D.prototype,
            { translate, transform } = brush;
          brush.translate = function (...a) {
            x = a[0];
            return translate.apply(this, a);
          };
          brush.transform = function (...a) {
            at.push(x);
            leans.push(a[2]);
            return transform.apply(this, a);
          };
          const { start } = AudioBufferSourceNode.prototype;
          AudioBufferSourceNode.prototype.start = function (t) {
            isBooked = true;
            return start.call(this, t);
          };
          ms = 0;
          document.getElementById('play').click();
          while (!isBooked) await new Promise(done => setTimeout(done, 5));
          for (ms = 0; ms < 2500; ms += 10) {
            at = [];
            leans = [];
            for (const f of frames.splice(0)) f(performance.now());
            spots.push([...at.slice(-2), ...leans.slice(-2)]);
          }
          return spots;
        },
        [String(latency), String(clock)]
      );
      await c.close();
      return seen;
    };
    // told anew all the time how late the loudspeaker is, by 8 to 60 ms
    const uneasy = t => 0.15 + (t > 250 && t < 1800 ? [0, 0.008, 0.03, 0.06, 0.016, 0.045][Math.floor(t / 70) % 6] : 0);
    const [plain, learnt, still, long, restless, absurd] = await Promise.all([
      start(
        () => 0.15,
        t => t
      ),
      start(
        t => (t < 120 ? 0 : 0.15),
        t => t
      ),
      start(
        () => 0.15,
        t => (t > 260 && t < 350 ? 260 : t)
      ),
      start(
        () => 0.15,
        t => t - Math.min(400, Math.max(0, t - 600))
      ),
      start(uneasy, t => t),
      start(
        () => 3,
        t => t
      ),
    ]);
    assert(absurd.at(-1)[0] > absurd[0][0] + 50, 'a delay of three seconds is a mistake, and the picture waits for it');
    for (const [name, spots, late] of [
      ['plain', plain, 0],
      ['learnt late', learnt, 0],
      ['stands', still, 0],
      ['stands long', long, 400],
      ['restless', restless, 0],
    ]) {
      for (const row of [0, 1]) {
        spots
          .slice(1)
          .forEach((x, i) => assert(x[row] >= spots[i][row] - 1e-6, `${name}: back from ${spots[i][row]} to ${x[row]} at ${i * 10 + 10} ms`));
        const want = plain.at(-1 - late / 10)[row];
        assert(Math.abs(spots.at(-1)[row] - want) < 3, `${name}: at ${spots.at(-1)[row]}, and the sound is at ${want}`);
      }
      assert(spots.at(-1)[0] > spots[0][0] + 50, name);
      assert(
        spots.every(([, , a, b]) => a === b),
        `${name}: not together`
      );
      const lean = Math.max(...spots.slice(0, 20).map(s => Math.abs(s[2])));
      assert(lean > 0.08 && lean < 0.25, `${name}: shivers by ${lean}`);
      const go = spots.findIndex(s => s[0] > spots[0][0] + 0.01);
      assert(go >= 20, `${name}: leaves ${go * 10} ms after Play, before the sound`);
      assert(
        spots.slice(go).every(s => !s[2]),
        `${name}: shivers in the air`
      );
      if (!late)
        spots
          .slice(go + 1)
          .forEach((s, i) =>
            assert(s[0] - spots[go + i][0] > 0.4 * (plain.at(-1)[0] - plain.at(-2)[0]), `${name}: hangs in the air at ${(go + i) * 10} ms`)
          );
      if (name === 'plain')
        assert(spots.slice(20).every(s => Math.abs(s[2]) < 1e-9) && Math.abs(spots[19][2]) < 0.04, 'the first jump does not start calm');
    }
  },
  async touch({ b, url, errors }) {
    const { c, p } = await freshPage(b, errors, { viewport: { width: 390, height: 580 }, hasTouch: true, isMobile: true, locale: 'en-US' });
    await p.goto(url);
    await p.waitForSelector(DRAWN);
    await p.waitForTimeout(200);
    await p.tap('#bOpen');
    await p.tap(preset('Tresillo'));
    await p.waitForTimeout(80);
    const cdp = await c.newCDPSession(p),
      hits = () => p.evaluate(() => kolo.state.shapes[0].hits),
      at = async j => {
        const r = await (await p.$(`.lane:nth-child(1) .step:nth-child(${j + 1})`)).boundingBox();
        return { x: r.x + r.width / 2, y: r.y + r.height - 20 };
      };
    const swipe = async (a, z) => {
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [a] });
      for (let i = 1; i <= 6; i++)
        await cdp.send('Input.dispatchTouchEvent', {
          type: 'touchMove',
          touchPoints: [{ x: a.x + ((z.x - a.x) * i) / 6, y: a.y + ((z.y - a.y) * i) / 6 }],
        });
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      await p.waitForTimeout(150);
    };
    await swipe(await at(3), await at(5));
    assert.equal(await hits(), '20000110');
    const a = await at(5);
    await swipe({ x: a.x, y: a.y + 100 }, { x: a.x + 3, y: a.y - 200 });
    assert.equal(await hits(), '20000110', 'scrolling over the board changes nothing');
    assert((await p.evaluate(() => scrollY)) > 20);
    // turned on its side and back, the page is as it was; what the row above Play opens leaves the chosen shape in sight
    const board = () =>
        p.evaluate(() => {
          const r = document.getElementById('lanes').getBoundingClientRect();
          return [innerWidth, r.width, r.height].join();
        }),
      was = await board();
    for (const [width, height] of [
      [844, 340],
      [390, 580],
    ]) {
      await p.setViewportSize({ width, height });
      await p.waitForTimeout(200);
    }
    assert.equal(await board(), was, 'turned and back');
    await p.tap('#bSound');
    await p.tap('#sounds button:nth-child(5)');
    assert.equal(await p.evaluate(() => kolo.state.shapes[0].snd), 'ding');
    await p.evaluate(() => document.querySelector('.lane:last-child .pick').click());
    await p.tap('#bFine'); // the page scrolls there by itself, on a busy computer later than usual
    await p
      .waitForFunction(
        () => document.querySelector('.sel').getBoundingClientRect().bottom <= document.getElementById('panel').getBoundingClientRect().top + 1
      )
      .catch(() => assert.fail('the chosen shape is not in sight'));
    // a stroke of the count that is held makes its beat strong, and a mere tap does nothing
    await p.tap('#bFine');
    await p.tap('#bOpen');
    await p.tap(preset('Tamzara'));
    await p.waitForTimeout(80);
    const stroke = p.locator('.lane:nth-child(1) .count:nth-child(4)'),
      groups = () => p.evaluate(() => kolo.state.shapes.map(s => s.metre.groups.join('+')).join());
    await stroke.tap();
    assert.equal(await groups(), '2+2+2+3,2+2+2+3');
    const r = await stroke.boundingBox();
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: r.x + r.width / 2, y: r.y + r.height / 2 }] });
    await p.waitForFunction(() => kolo.state.shapes.every(s => s.metre.groups.join('+') === '3+2+2+2'));
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    assert.equal(await groups(), '3+2+2+2,3+2+2+2');
  },
};

(async () => {
  let framed;
  const server = http
      .createServer((q, r) => {
        const own = q.url.match(/^\/(?:live|kept)\/((sw\.js|app\/[\w.-]+)?)$/); // only under /live/ and /kept/ are the other files there, as on the real site
        if (own?.[1]) {
          r.setHeader('content-type', { js: 'text/javascript', png: 'image/png' }[own[1].split('.').pop()] || 'application/manifest+json');
          return r.end(fs.readFileSync(path.join(__dirname, '..', own[1])));
        }
        r.setHeader('content-type', 'text/html');
        if (q.url.startsWith('/kept/')) return kept.wait.then(() => r.end(page.replace(`</span> ${live}<`, `</span> ${kept.version}<`)));
        if (q.url === '/dead/') return r.end(page.replace('<script id="core">', '$&}'));
        if (q.url === '/slow/') {
          const cut = [0.02, 0.15, 0.3, 0.32, 0.5, 0.7, 0.9, 1].map(k => Math.round(page.length * k));
          let i = 0;
          const more = () => {
            r.write(page.slice(cut[i - 1] || 0, cut[i]));
            if (++i === 1) {
              const waits = setTimeout(more, 1500);
              framed = () => {
                clearTimeout(waits);
                framed = null;
                setTimeout(more, 200);
              };
            } else if (i < cut.length) setTimeout(more, 200);
            else r.end();
          };
          return more();
        } // in eight pieces, over more than a second. The second one waits until the browser has drawn a frame, for on a busy computer it may draw none before the page is whole
        if (q.url === '/framed') framed?.();
        r.end(page);
      })
      .listen(0),
    url = `http://localhost:${server.address().port}/`;
  // Chromium copes with all parts at once in one window. Other engines get two, each with one part at a time
  const windows = await Promise.all(
      Array.from({ length: chrome ? 1 : 2 }, () => browser.launch(chrome ? { args: ['--autoplay-policy=no-user-gesture-required'] } : {}))
    ),
    free = [...windows],
    queue = [],
    took = [];
  let bad = 0;
  // Without names all parts run but laws. A share, 1/3, 2/3 or 3/3, is every third of them: whatever parts there are, each is in one of the shares
  const [, share, shares] = process.argv[2]?.match(/^(\d)\/(\d)$/) || [],
    only = share ? [] : process.argv.slice(2),
    known = Object.keys(parts),
    unknown = only.filter(n => !known.includes(n));
  assert(!unknown.length, `no such part: ${unknown}. There are ${known.join(', ')}`);
  const usual = known.filter(n => n !== 'laws' && (chrome || !CHROME_ONLY.includes(n)) && !(engine === 'firefox' && NEEDS_SOUND.includes(n))),
    chosen = only.length ? only : share ? usual.filter((_, i) => i % shares === share - 1) : usual;
  const take = () => (free.length ? free.shift() : new Promise(ok => queue.push(ok))),
    give = b => (queue.length ? queue.shift()(b) : free.push(b));
  await Promise.all(
    chosen.map(async name => {
      const b = chrome ? windows[0] : await take();
      const run = parts[name],
        since = Date.now(),
        errors = [],
        opened = [],
        own = {
          newContext: async o => {
            const c = await b.newContext(o);
            opened.push(c);
            return c;
          },
        };
      try {
        const c = await own.newContext({
          viewport: { width: 1280, height: 800 },
          locale: 'en-US',
          acceptDownloads: true,
          permissions: chrome ? ['clipboard-read', 'clipboard-write'] : [],
        });
        await c.addInitScript(() => {
          window.__s = [];
          const start = AudioBufferSourceNode.prototype.start;
          AudioBufferSourceNode.prototype.start = function (t) {
            __s.push([t, this.context.currentTime, this.buffer.duration, this]);
            return start.call(this, t);
          };
          const stop = AudioBufferSourceNode.prototype.stop;
          AudioBufferSourceNode.prototype.stop = function () {
            __s = __s.filter(x => x[3] !== this || x[0] <= this.context.currentTime);
            return stop.call(this);
          };
        }); // what is taken back before its time is never heard
        const p = await c.newPage();
        p.setDefaultTimeout(5000);
        p.on('pageerror', e => errors.push(e.message));
        await p.goto(url);
        await p.waitForSelector(DRAWN, { timeout: 15000 });
        // Safari's engine, just started on a slow computer, gives its first picture only after 6 or 7 seconds, and no click goes through before it
        await p.waitForFunction(() => new Promise(done => requestAnimationFrame(() => done(true))), null, { timeout: 15000 });
        await p.waitForTimeout(100);
        const state = () => p.evaluate(() => JSON.parse(JSON.stringify(kolo.state))),
          wait = async ms => {
            await p.waitForTimeout(ms);
            await p.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done))));
          }; // and until it is drawn
        let late;
        const limit = new Promise((_, no) => {
          late = setTimeout(() => no(new Error('stuck')), process.env.WALKS ? 36e5 : name === 'laws' ? 180000 : chrome ? 30000 : 60000);
        });
        await Promise.race([
          limit,
          run({
            b: own,
            c,
            p,
            url,
            errors,
            state,
            wait,
            hits: async i => (await state()).shapes[i].hits,
            use: async n => {
              await p.keyboard.press('Escape');
              await p.click('#bOpen');
              await p.click(preset(n));
              await wait(50);
            },
            sound: async (n, snd) => {
              await p.click(`.lane:nth-child(${n}) .pick`);
              await p.click(`#sounds [data-snd=${snd}]`);
            }, // the name opens the sounds at once, and a choice closes them
            choose: n =>
              p.viewportSize().width < 761
                ? p.click(`.lane:nth-child(${n}) .pick`)
                : p.click(`.lane:nth-child(${n})`, { position: { x: 600, y: 40 } }), // the arches only choose the shape
            at: async (row, j) => {
              const r = await (await p.$(`.lane:nth-child(${row + 1}) .step:nth-child(${j + 1})`)).boundingBox();
              return [j ? r.x + r.width / 2 : r.x + 12, r.y + r.height - 16];
            },
          }),
        ]).finally(() => clearTimeout(late));
        assert.deepEqual(errors, []);
      } catch (e) {
        bad++;
        console.log('FAIL', name, e.message.split('\n').slice(0, 8).join(' '), e.stack.match(/browser\.test\.cjs:\d+/)?.[0], errors);
      }
      took.push([name, (Date.now() - since) / 1e3]);
      for (const c of opened) await c.close().catch(() => {}); // or its pages go on playing and slow the other parts down
      if (!chrome) give(b);
    })
  );
  console.log(
    took
      .sort((a, b) => b[1] - a[1])
      .map(([n, s]) => `${n} ${s.toFixed(1)}`)
      .join(', ') + ' s'
  );
  if (!bad) console.log('ok');
  await Promise.all(windows.map(b => b.close()));
  server.close();
  process.exit(bad ? 1 : 0);
})();
