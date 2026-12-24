/* Play and Stop, and what a phone needs so that it goes on playing. */
import { $, attr, bell, calm, isMouse, listen } from '../page/dom.js';
import { toast } from '../page/toast.js';
import { words } from '../page/words.js';
import { pattern, repaint } from '../state/state.js';
import { ctx, rouse, soundReady, wakeSound } from '../player/loudspeaker.js';
import { begin, halt, playing, pump, shownBeat } from '../player/player.js';
import { settleFrom, whereIs } from '../picture/bouncing.js';
import { wake } from '../picture/canvases.js';
import { rest } from '../picture/rest.js';
import { view } from '../picture/view.js';
import { showTempo } from './tempo.js';

/** Rings at every press of Play and Stop. */
export const playPressed = bell();
/** After a press of Play, until the sound is awake: 'on', or 'off' if a second press has taken the first one back. */
export let starting = '';

export function toggle() {
  playPressed();
  if (starting) {
    starting = starting === 'on' ? 'off' : 'on';
    awaitSound(starting === 'on');
    paintPlay();
  } else if (playing) stopPlaying();
  else startPlaying();
}
function awaitSound(on) {
  rest.awaited = on;
  wake();
}
async function startPlaying() {
  starting = 'on';
  paintPlay();
  awaitSound(true);
  try { await soundReady(); } catch {}
  awaitSound(false);
  const isOff = starting === 'off';
  starting = '';
  if (isOff) return;
  if (ctx?.state !== 'running') {
    paintPlay();
    return toast(words.noSound);
  }
  settleFrom(null);
  begin();
  stayAwake();
  repaint();
  wake();
}
function stopPlaying() {
  const beat = shownBeat(), spots = pattern.shapes.map((_, row) => whereIs(row, beat));
  halt();
  if (!calm.matches) settleFrom({ spots, beat, lanes: view.lanes });
  lock?.release?.().catch(() => {});
  lock = null;
  paintPlay();
  wake();
}
/** All that changes when it stops: the sign on the button, at once, and the tempo, which may have climbed. */
export function paintPlay() {
  const on = playing || starting === 'on';
  attr($('glyph'), 'd', on ? 'M23 23h17v17H23z' : 'M25.5 21.2v20.6l17.2-10.3z');
  attr($('play'), 'aria-label', on ? words.stop : words.play);
  showTempo();
}

/* A mouse button takes some 80 ms to come up again, and the start would be late by that. So a mouse plays as it goes down, and the click that follows does nothing. A finger and the keys still click. A mouse on its way to Play wakes the sound beforehand, where the browser allows it before a press. */
let isByMouse = false;
listen($('play'), 'pointerdown', e => { isByMouse = isMouse(e) && !e.button && !e.ctrlKey; });
listen($('play'), 'mousedown', () => { if (isByMouse) toggle(); });
listen($('play'), 'click', e => { if (!e.detail || !isByMouse) toggle(); });
listen($('play'), 'pointerenter', e => { if (ctx && isMouse(e)) rouse(); });

let lock = null;
/** While it plays the screen does not go dark. */
async function stayAwake() {
  try {
    const got = await navigator.wakeLock?.request('screen');
    lock?.release();
    lock = got;
    if (!playing) got?.release();
  } catch {}
}
listen(document, 'visibilitychange', () => {
  pump();
  if (document.hidden || !playing) return;
  wakeSound();
  stayAwake();
  wake();
});
listen(document, 'click', () => { if (playing || starting) wakeSound(); });      // after a call a phone may let the sound go on only at a touch
