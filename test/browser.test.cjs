// Run: node test/browser.test.cjs [part …]. Uses the page as a person would, in a real browser. Needs Playwright with Chromium.
// Parts run side by side: load, damage, sleep, first, time, steps, drag, controls, files, live, silence, drift, clean, still, fit, touch.
// ENGINE=webkit (Safari) or ENGINE=firefox runs the parts that do not need Chromium's own tools.
const engine = process.env.ENGINE || 'chromium', chrome = engine === 'chromium', CHROME_ONLY = ['files', 'touch'];
const browser = require('playwright')[engine], assert = require('assert'), fs = require('fs'), http = require('http'), path = require('path');
const page = fs.readFileSync(path.join(__dirname, '../index.html'));
const preset = n => `#presets .card:nth-child(${n + 1}) button`;      // the first card is "Surprise me"

const parts = {
  /** Over a slow line nothing half-built is ever seen: first the empty ground, then the whole page, and nothing moves after that. */
  async load({ b, url, errors }) {
    const c = await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'uk-UA' }), p = await c.newPage(); p.on('pageerror', e => errors.push(e.message));
    await p.addInitScript(() => {
      window.__moved = 0; try { new PerformanceObserver(l => l.getEntries().forEach(e => { __moved += e.value; })).observe({ type: 'layout-shift', buffered: true }); } catch {}
      window.__seen = []; const look = () => { if (document.body && getComputedStyle(document.body).visibility === 'visible') __seen.push([document.querySelectorAll('.lane').length, document.querySelector('h1').textContent, document.fonts.check('16px Jost', 'Aя'), document.getElementById('board').offsetHeight].join()); if (__seen.length < 20) requestAnimationFrame(look); }; look();
    });
    await p.goto(url + 'slow'); await p.waitForFunction(() => __seen.length >= 20);
    const seen = await p.evaluate(() => [...new Set(__seen)]); assert.equal(seen.length, 1, 'seen while loading: ' + seen.join(' | ')); assert(/^3,Коло,true,[1-9]/.test(seen[0]), seen[0]);
    assert.equal(await p.evaluate(() => __moved), 0);
    // a phone may turn or resize the page before the font is in
    const q = await c.newPage(); q.on('pageerror', e => errors.push(e.message)); await q.addInitScript(() => { const load = document.fonts.load; document.fonts.load = function (...a) { return new Promise(done => setTimeout(done, 300)).then(() => load.apply(this, a)); }; });
    await q.goto(url); await q.evaluate(() => { dispatchEvent(new Event('resize')); }); await q.waitForSelector('html.ready .lane');
  },
  /** Whatever is left in the browser's storage, the page opens and works. */
  async damage({ b, url }) {
    for (const [key, value] of [['now', '{"shapes":[null]}'], ['now', '7'], ['now', '{broken'], ['lang', '"xx"'], ['gap', '"x"'], ['snap', '"x"'], ['mine', '{"a":1}'], ['mine', '[null,{"name":"x"},{"name":"y","groove":{"shapes":[null]}}]']]) {
      const c = await b.newContext(), p = await c.newPage(), errors = []; p.setDefaultTimeout(5000); p.on('pageerror', e => errors.push(e.message));
      await p.addInitScript(([k, v]) => localStorage.setItem('kolo.' + k, v), [key, value]); await p.goto(url);
      await p.click('#bOpen'); await p.fill('#saveName', 'новий'); await p.click('#saveForm button'); assert.equal(await p.textContent('#mine .card:last-child span'), 'новий', `${key} = ${value}`);
      assert(await p.locator('.lane').count() > 0); assert.deepEqual(errors, [], `${key} = ${value}`); await c.close();
    }
  },
  /** The sound can be put to sleep by a phone call. It wakes when the page is seen again, and if it does not wake, the play button still works. */
  async sleep({ p, wait }) {
    await p.click('#play'); await wait(300); await p.evaluate(() => kolo.context.suspend()); assert.equal(await p.evaluate(() => kolo.context.state), 'suspended');
    await p.evaluate(() => document.dispatchEvent(new Event('visibilitychange'))); await p.waitForFunction(() => kolo.context.state === 'running');
    await p.click('#play'); await p.evaluate(async () => { await kolo.context.suspend(); kolo.context.resume = () => new Promise(() => {}); });
    await p.click('#play'); await wait(1300); assert.equal(await p.getAttribute('#play', 'aria-label'), 'Stop'); await p.click('#play'); assert.equal(await p.getAttribute('#play', 'aria-label'), 'Play');
  },
  /** Pressing play redraws the controls. However slow that is, the first sounds are booked before it. */
  async first({ b, url, errors }) {
    const c = await b.newContext({ locale: 'en-US' }), p = await c.newPage(); p.on('pageerror', e => errors.push(e.message)); await p.goto(url); await p.waitForSelector('html.ready');
    const order = await p.evaluate(async () => {
      const order = [], start = AudioBufferSourceNode.prototype.start; AudioBufferSourceNode.prototype.start = function (t) { order.push('sound'); return start.call(this, t); };
      const toggle = DOMTokenList.prototype.toggle; DOMTokenList.prototype.toggle = function (...a) { if (a[0] === 'sel') order.push('redraw'); return toggle.apply(this, a); };
      document.getElementById('play').click(); for (let i = 0; i < 100 && order.length < 2; i++) await new Promise(done => setTimeout(done, 20)); return order;
    });
    assert.equal(order[0], 'sound', order.join(' '));
    // the timer that books the rest may itself be slow to start: no beat is lost meanwhile
    const q = await c.newPage(); await q.addInitScript(() => {
      localStorage.setItem('kolo.now', '{"bpm":240,"shapes":[{"snd":"knock","hits":"1111","by":"turn","beats":4}]}'); window.__at = [];
      const start = AudioBufferSourceNode.prototype.start; AudioBufferSourceNode.prototype.start = function (t) { __at.push(t); return start.call(this, t); };
      const Slow = window.Worker; window.Worker = class { constructor(u) { setTimeout(() => { const w = new Slow(u); w.onmessage = e => this.onmessage?.(e); }, 400); } };
    });
    await q.goto(url); await q.waitForSelector('html.ready'); await q.click('#play'); await q.waitForFunction(() => kolo.context?.currentTime > 1.5);
    const at = await q.evaluate(() => __at); at.slice(1).forEach((t, i) => assert(Math.abs(t - at[i] - .25) < 1e-6, 'gaps between beats, s: ' + at.slice(1).map((t, i) => (t - at[i]).toFixed(2)).join(' ')));
  },
  /** Sounds are booked on the audio clock at exactly the right moment, also after the tempo changes. */
  async time({ p, state, use, wait }) {
    await use(1); await p.fill('#nBpmIn', '120'); await p.keyboard.press('Enter');
    await p.keyboard.press('Space'); await p.waitForFunction(() => kolo.context?.currentTime > 4, null, { timeout: 15000 });
    const got = (await p.evaluate(() => __s.map(x => x[0]))).sort((a, b) => a - b), want = [];
    for (let k = 0; k < 10; k++) { for (let i = 0; i < 4; i++) want.push(k * 2 + i * .5); for (let i = 0; i < 3; i++) want.push(k * 2 + i * 2 / 3); }
    want.sort((a, b) => a - b); assert(got.length > 12, `only ${got.length} sounds`);
    const off = got.map((t, i) => t - got[0] - want[i]); assert(off.every(d => Math.abs(d) < 1e-6), 'late by, ms: ' + off.map(d => (d * 1e3).toFixed(2)).join(' '));
    await p.evaluate(() => { __s.length = 0; }); for (let i = 0; i < 10; i++) await p.keyboard.press('ArrowUp'); await wait(2500);
    assert.equal((await state()).bpm, 130);
    const knocks = [...new Set((await p.evaluate(() => __s.filter(x => x[2] > .15).map(x => x[0].toFixed(4)))))].map(Number);
    knocks.slice(1).forEach((t, i) => assert(t - knocks[i] > .45 && t - knocks[i] < .51));
  },
  async steps({ p, state, hits, use, at, wait }) {
    for (const width of [1280, 390]) {                                // no step may lie over a name or a mute button
      await p.setViewportSize({ width, height: 900 });
      for (let n = 1; n <= 13; n++) {
        await use(n);
        assert.equal(await p.evaluate(() => [...document.querySelectorAll('.lane')].filter(l => { const h = l.querySelector('.head').getBoundingClientRect(); return [...l.querySelectorAll('.step')].some(s => { const b = s.getBoundingClientRect(); return b.left < h.right - 1 && b.right > h.left + 1 && b.top < h.bottom - 16 && b.bottom > h.top; }); }).length), 0, `${width} px, pattern ${n}`);
      }
    }
    await p.setViewportSize({ width: 1280, height: 800 }); await use(1);
    for (const want of ['2121', '2131', '2101', '2111']) { await p.mouse.click(...await at(0, 2)); assert.equal(await hits(0), want); }
    await p.mouse.click(...await at(1, 1)); assert.equal(await hits(1), '221'); assert.equal(await p.getAttribute('.lane:nth-child(2) .pick', 'aria-pressed'), 'true');
    await p.keyboard.press('Control+z'); assert.equal(await hits(1), '211'); await p.click('#bRedo'); assert.equal(await hits(1), '221'); assert(!await p.isVisible('#bRedo'));
    // keyboard only
    const focused = () => p.evaluate(() => document.activeElement.getAttribute('aria-label'));
    await p.focus('.lane:nth-child(1) .step'); for (const k of ['ArrowRight', 'ArrowRight', 'Enter']) await p.keyboard.press(k);
    await wait(60); assert.equal(await hits(0), '2121'); assert.equal(await focused(), 'Step 3 of 4: accent'); assert.equal(await p.textContent('#live'), 'accent');
    await p.keyboard.press('ArrowDown'); assert.equal(await focused(), 'Step 3 of 3: hit');
    await p.keyboard.press('Space'); assert.equal(await hits(1), '222'); assert.equal(await p.getAttribute('#play', 'aria-label'), 'Play');
    assert.equal(await p.evaluate(() => document.querySelectorAll('.step[tabindex="0"]').length), 2);
    const was = (await state()).shapes[1].snd; await p.focus('#sounds [tabindex="0"]'); await p.keyboard.press('ArrowRight'); assert.notEqual((await state()).shapes[1].snd, was);
    await p.click('.lane:nth-child(1) .mute'); assert((await state()).shapes[0].mute); assert.equal(await p.getAttribute('.lane:nth-child(1) .mute', 'aria-pressed'), 'true');
  },
  async drag({ p, state, hits, use, at, wait }) {
    const drag = async (a, b) => { await p.mouse.move(...a); await p.mouse.down(); await p.mouse.move((a[0] + b[0]) / 2, a[1]); await p.mouse.move(...b); await p.mouse.up(); await wait(30); };
    await use(4); await drag(await at(0, 3), await at(0, 4)); assert.equal(await hits(0), '20001010');
    const a = await at(0, 6), step = (await at(0, 7))[0] - a[0], b = [a[0] + step * .4, a[1]];
    await p.keyboard.down('Shift'); await drag(a, b); await p.keyboard.up('Shift'); assert(Math.abs((await state()).shapes[0].nudge[6] - .4) < .03);
    await p.mouse.click(...b); assert.equal(await hits(0), '20001020', 'a moved hit is found where it is seen');
    // while a pattern drifts, a tap changes the hit that is seen
    await use(12); await p.click('.lane:nth-child(2) .pick'); if (!await p.isVisible('#fine')) await p.click('#bFine');
    await p.fill('#nEveryIn', '1'); await p.keyboard.press('Enter'); await p.keyboard.press('Space'); await wait(2900);
    const i = +await p.getAttribute('.lane:nth-child(2) .step', 'data-i'), h = await hits(1); assert(i > 0);
    await p.mouse.click(...await at(1, 0)); const now = await hits(1), changed = [...h].flatMap((c, j) => c === now[j] ? [] : [j]);
    assert.equal(changed.length, 1); assert([i, (i + 1) % 12].includes(changed[0]), 'the hit there now, or the one that has just slid there');
  },
  async controls({ p, state, use, wait }) {
    assert.equal(await p.evaluate(() => [...document.querySelectorAll('header > :not(button)')].map(e => e.textContent).join()), 'Kolo', 'nothing but the name stands beside the buttons');
    await use(4); await p.click('#bRemove'); await p.click('#bRemove'); assert.equal((await state()).shapes.length, 1); assert(await p.isDisabled('#bRemove'));
    await p.click('#bAdd'); await p.click('#nSteps button:last-child'); await p.click('#nHits button:first-child'); await p.click('#byStep'); assert.equal((await state()).shapes[1].by, 'step');
    while (await p.isEnabled('#bAdd')) await p.click('#bAdd'); assert.equal((await state()).shapes.length, 6);
    await p.click('#bFine'); assert.equal(await p.getAttribute('#bFine', 'aria-expanded'), 'true');
    await p.click('#nWalk button:last-child'); assert.equal((await state()).shapes[5].walk, 1);
    await p.fill('#rSwing', '67'); assert(Math.abs((await state()).shapes[5].swing - 1 / 3) < 1e-9); await p.fill('#rVol', '30'); assert.equal((await state()).shapes[5].vol, 30);
    const h = (await state()).shapes[5].hits; await p.click('#bLater'); assert.equal((await state()).shapes[5].hits, h.at(-1) + h.slice(0, -1)); await p.click('#bEarlier'); assert.equal((await state()).shapes[5].hits, h);
    await p.click('#bMirror'); await p.click('#bMirror'); assert.equal((await state()).shapes[5].hits, h);
    // every label changes with the language, and nothing is left empty
    const words = () => p.evaluate(() => [...document.querySelectorAll('[data-t],.pick,#help dt,#meet')].map(e => e.textContent)), en = await words();
    await p.click('#bMenu'); await p.click('#lUk'); const uk = await words(); await wait(50);
    uk.forEach((t, i) => { assert(t && !/undefined/.test(t)); assert(!/[a-z]{4}/i.test(t.replace(/Shift|Enter|Ctrl/g, '')), t); assert.notEqual(t, en[i]); });
    assert.equal(await p.evaluate(() => document.documentElement.lang), 'uk'); assert.equal(await p.title(), 'Коло');
  },
  async files({ p, c, url, state, use, wait, errors }) {
    await use(12); await p.click('#bMenu'); await p.click('#xLink'); const link = await p.evaluate(() => navigator.clipboard.readText()), want = await state();
    const q = await c.newPage(); q.on('pageerror', e => errors.push(e.message)); await q.goto(link); await q.waitForTimeout(200);
    const key = g => g.shapes.map(s => [s.snd, s.hits, s.by, s.div, s.walk, s.every, s.vol]); assert.deepEqual(key(await q.evaluate(() => JSON.parse(JSON.stringify(kolo.state)))), key(want)); assert.equal(await q.evaluate(() => location.hash), '');
    await q.goto(url + '#g=garbage'); await q.close();
    for (const [id, head] of [['#xMidi', 'MThd'], ['#xWav', 'RIFF']]) { const [d] = await Promise.all([p.waitForEvent('download'), p.click(id)]); assert.equal(fs.readFileSync(await d.path()).subarray(0, 4).toString(), head); }
    await p.keyboard.press('Escape'); await p.click('#bOpen'); await p.fill('#saveName', '<b>моє</b>'); await p.click('#saveForm button'); assert.equal(await p.textContent('#mine .card span'), '<b>моє</b>');
    const before = await state(); await p.reload(); await wait(200); assert.deepEqual(await state(), before);
  },
  async live({ p, state, wait }) {
    await p.click('#nBpm button:last-child'); const v = (await state()).bpm; await p.keyboard.press('Space'); await p.waitForFunction(() => kolo.context?.currentTime > .3);
    assert.equal((await state()).bpm, v, 'Space plays even after a button was clicked'); assert.equal(await p.getAttribute('#play', 'aria-label'), 'Stop');
    for (let i = 0; i < 60; i++) { await p.keyboard.press('d'); await wait(25); }
    await p.evaluate(() => { for (let i = 0; i < 5; i++) setTimeout(() => document.getElementById('tap').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })), i * 400); }); await wait(1900); assert(Math.abs((await state()).bpm - 150) < 6);
    const b = await (await p.$('#nBpm button:last-child')).boundingBox(), from = (await state()).bpm; await p.mouse.move(b.x + 10, b.y + 20); await p.mouse.down(); await wait(900); await p.mouse.up(); assert((await state()).bpm > from + 3);
  },
  /** One loop loud, one silent: nothing sounds in the second, while the page goes on playing. */
  async silence({ p, use, wait }) {
    await use(1); await p.fill('#nBpmIn', '240'); await p.keyboard.press('Enter'); await p.click('#bMenu'); await p.selectOption('#gap', '3'); await p.keyboard.press('Escape');
    await p.click('#play'); await p.waitForFunction(() => kolo.context?.currentTime > 4.6, null, { timeout: 15000 }); const t = await p.evaluate(() => __s.map(x => x[0])), loops = new Set(t.map(x => Math.floor(x - t[0] + 1e-6)));
    assert.deepEqual([...loops], [0, 2, 4]);
  },
  /** Drift is quiet: setting it plays no show, its marks travel in plain ink, and the bar takes one step a loop. */
  async drift({ p, use, wait }) {
    await use(4); assert(!await p.isVisible('.lane:nth-child(1) .slip')); if (!await p.isVisible('#fine')) await p.click('#bFine'); await wait(700);
    const picture = () => p.evaluate(() => document.getElementById('air').toDataURL());
    await p.click('#nWalk button:last-child'); assert(await p.isVisible('.lane:nth-child(1) .slip')); assert(!await p.isVisible('.lane:nth-child(1) .slip i'), 'nothing to count');
    await wait(100); const set = await picture(); await wait(300); assert.equal(await picture(), set, 'nothing plays, nothing moves');
    await p.fill('#nEveryIn', '2'); await p.keyboard.press('Enter'); assert(await p.isVisible('.lane:nth-child(1) .slip i')); await p.click('#play');
    const bar = () => p.evaluate(() => +document.querySelector('.lane:nth-child(1) .slip u').style.transform.match(/[\d.]+/)[0]); await p.waitForFunction(() => kolo.context?.currentTime > .8);
    const seen = new Set(); for (let i = 0; i < 40; i++) { seen.add(await bar()); await wait(100); } assert.deepEqual([...seen].sort(), [.5, 1]);
    await p.click('#play'); await wait(60); assert.equal(await bar(), 0);
  },
  /** The first beat starts clean: while it is about to come, the ground before it is bare. */
  async clean({ p }) {
    await p.addInitScript(() => localStorage.setItem('kolo.now', '{"bpm":120,"shapes":[{"snd":"knock","hits":"2111","by":"turn","beats":4}]}')); await p.reload(); await p.waitForSelector('html.ready .lane'); await p.click('#play');
    const drawn = await p.evaluate(() => new Promise(done => {
      const air = document.getElementById('air'), step = document.querySelector('.step'), first = step.getBoundingClientRect().left + parseFloat(step.style.getPropertyValue('--mark')) - air.getBoundingClientRect().left, r = devicePixelRatio, out = [];
      const look = () => {
        const c = kolo.context, at = c && __s.length ? (c.currentTime - (c.outputLatency || c.baseLatency || 0) - __s[0][0]) % 2 : 0;      // a loop is two seconds
        if (at > 1.95 && at < 1.99) { const d = air.getContext('2d').getImageData(Math.round((first - 40) * r), 0, Math.round(38 * r), air.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i]) n++; out.push(n); }
        out.length < 5 ? requestAnimationFrame(look) : done(out);
      }; look();
    }));
    assert.deepEqual(drawn, [0, 0, 0, 0, 0]);
  },
  /** Nothing moves under the hand: whatever is pressed below the board, every control stays where it is, though words and numbers change their width. */
  async still({ b, url, errors }) {
    const jumped = [];
    await Promise.all(['uk-UA', 'en-US'].map(async locale => {
      const c = await b.newContext({ locale }), p = await c.newPage(); p.setDefaultTimeout(5000); p.on('pageerror', e => errors.push(e.message));
      await p.addInitScript(() => localStorage.setItem('kolo.fine', 'true')); await p.goto(url); await p.waitForSelector('html.ready');
      for (const [width, height] of [[1536, 730], [1272, 610], [1000, 700], [390, 844]]) {
        await p.setViewportSize({ width, height });
        await p.waitForFunction(() => { const now = [innerWidth, ...[...document.querySelectorAll('#panel, .transport')].map(e => e.getBoundingClientRect().y)].join(); if (now !== window.__was) { window.__was = now; window.__calm = 0; } return ++window.__calm > 15; });      // the new size has settled
        jumped.push(...await p.evaluate(() => {
          const all = () => [...document.querySelectorAll('#panel button, #panel input, .transport button, .transport input, #bAdd')], where = () => all().map(e => { const r = e.getBoundingClientRect(); return [r.x, r.y, r.width].map(v => Math.round(v * 10) / 10).join(); });
          const out = [], press = (what, sel, times) => { for (let i = 0; i < times; i++) { const was = where(); document.querySelector(sel).click(); const now = where(), n = now.filter((v, j) => v !== was[j]).length; if (n) { out.push(`${what} moves ${n}`); return; } } };
          for (const [id, end, times] of [['nSteps', 'last', 9], ['nWalk', 'last', 7], ['nEvery', 'last', 15], ['nEvery', 'first', 15], ['nWalk', 'first', 7], ['nLen', 'last', 12], ['nLen', 'first', 12], ['nHits', 'last', 6], ['nHits', 'first', 6], ['nBpm', 'last', 14]]) press(`${id} ${end}`, `#${id} button:${end}-child`, times);
          press('byStep', '#byStep', 1); press('byTurn', '#byTurn', 1); for (const b of document.querySelectorAll('#sounds button')) press(b.dataset.snd, `[data-snd=${b.dataset.snd}]`, 1);
          return out;
        }).then(list => list.map(t => `${locale} ${width}: ${t}`)));
      }
    }));
    assert.deepEqual(jumped, []);
  },
  /** Three shapes fit a common laptop window without scrolling, and nothing is ever wider than the window. */
  async fit({ p, use, wait }) {
    for (const [width, height] of [[1280, 620], [1366, 650], [1536, 730], [1920, 950], [844, 390], [768, 1024], [390, 844], [320, 640]]) {
      await p.setViewportSize({ width, height });
      for (const n of [4, 3, 10]) { await use(n); await wait(40); const [over, down] = await p.evaluate(() => [document.documentElement.scrollWidth - innerWidth, document.documentElement.scrollHeight - innerHeight]); assert.equal(over, 0, `${width} wide, pattern ${n}`); if (width >= 1280 && n !== 3) assert(down <= 0, `${width}×${height}, pattern ${n}: ${down} px too tall`); }
    }
  },
  async touch({ b, url, errors }) {
    const c = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, locale: 'en-US' }), p = await c.newPage(); p.on('pageerror', e => errors.push(e.message)); await p.goto(url); await p.waitForTimeout(200);
    await p.tap('#bOpen'); await p.tap(preset(4)); await p.waitForTimeout(80);
    const cdp = await c.newCDPSession(p), hits = () => p.evaluate(() => kolo.state.shapes[0].hits), at = async j => { const r = await (await p.$(`.lane:nth-child(1) .step:nth-child(${j + 1})`)).boundingBox(); return { x: r.x + r.width / 2, y: r.y + r.height - 20 }; };
    const swipe = async (a, z) => { await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [a] }); for (let i = 1; i <= 6; i++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: a.x + (z.x - a.x) * i / 6, y: a.y + (z.y - a.y) * i / 6 }] }); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await p.waitForTimeout(150); };
    await swipe(await at(3), await at(5)); assert.equal(await hits(), '20000110');
    const a = await at(5); await swipe({ x: a.x, y: a.y + 100 }, { x: a.x + 3, y: a.y - 200 }); assert.equal(await hits(), '20000110', 'scrolling over the board changes nothing'); assert(await p.evaluate(() => scrollY) > 20);
  },
};

(async () => {
  const server = http.createServer((q, r) => { r.setHeader('content-type', 'text/html'); if (q.url !== '/slow') return r.end(page); const cut = page.indexOf('<section'); r.write(page.subarray(0, cut)); setTimeout(() => { r.write(page.subarray(cut, -9000)); setTimeout(() => r.end(page.subarray(-9000)), 250); }, 250); }).listen(0), url = `http://localhost:${server.address().port}/`;
  const b = await browser.launch(chrome ? { args: ['--autoplay-policy=no-user-gesture-required'] } : {}), only = process.argv.slice(2); let bad = 0;
  let before = Promise.resolve();                                     // only Chromium copes with all parts at once
  await Promise.all(Object.entries(parts).filter(([name]) => only.length ? only.includes(name) : chrome || !CHROME_ONLY.includes(name)).map(async ([name, run]) => {
    const mine = before; let done; if (!chrome) { before = new Promise(ok => { done = ok; }); await mine; }
    const errors = [], opened = [], own = { newContext: async o => { const c = await b.newContext(o); opened.push(c); return c; } };
    try {
      const c = await own.newContext({ viewport: { width: 1280, height: 800 }, locale: 'en-US', acceptDownloads: true, permissions: chrome ? ['clipboard-read', 'clipboard-write'] : [] });
      await c.addInitScript(() => { window.__s = []; const start = AudioBufferSourceNode.prototype.start; AudioBufferSourceNode.prototype.start = function (t) { __s.push([t, this.context.currentTime, this.buffer.duration]); return start.call(this, t); }; });
      const p = await c.newPage(); p.setDefaultTimeout(5000); p.on('pageerror', e => errors.push(e.message)); await p.goto(url); await p.waitForTimeout(250);
      const state = () => p.evaluate(() => JSON.parse(JSON.stringify(kolo.state))), wait = async ms => { await p.waitForTimeout(ms); await p.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)))); };      // and until it is drawn
      let late; const limit = new Promise((_, no) => { late = setTimeout(() => no(new Error('stuck for a minute and a half')), 90000); });
      await Promise.race([limit, run({ b: own, c, p, url, errors, state, wait, hits: async i => (await state()).shapes[i].hits,
        use: async n => { await p.click('#bOpen'); await p.click(preset(n)); await wait(50); },
        at: async (row, j) => { const r = await (await p.$(`.lane:nth-child(${row + 1}) .step:nth-child(${j + 1})`)).boundingBox(); return [j ? r.x + r.width / 2 : r.x + 12, r.y + r.height - 16]; } })]).finally(() => clearTimeout(late));
      assert.deepEqual(errors, []); console.log('ok  ', name);
    } catch (e) { bad++; console.log('FAIL', name, e.message.split('\n').slice(0, 40).join(' '), e.stack.match(/browser\.test\.cjs:\d+/)?.[0], errors); }
    for (const c of opened) await c.close().catch(() => {});      // or its pages go on playing and slow the other parts down
    done?.();
  }));
  await b.close(); server.close(); process.exit(bad ? 1 : 0);
})();
