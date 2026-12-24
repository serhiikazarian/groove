/* The steps: a tap changes a hit, a drag moves it, and a drag from an empty step fills all on its way. */
import { clamp, mod } from '../music/numbers.js';
import { barAt, stepTime } from '../music/shape.js';
import { $, calm, isMouse, laneOf, listen, rowOf, sideways, tracks } from '../page/dom.js';
import { words } from '../page/words.js';
import { choose, chooseBar, chosen, current, pattern } from '../state/state.js';
import { playing, preview, shownBeat } from '../player/player.js';
import { changed, edit } from '../editing/editing.js';
import { hop, slipFrom, whereIs } from '../picture/bouncing.js';
import { wake } from '../picture/canvases.js';
import { hand, shiftOf, stepAt, stepUnder } from '../picture/marks.js';
import { view } from '../picture/view.js';
import { landsFreely } from './settings.js';

function setHit(s, i, level) {
  s.hits = s.hits.slice(0, i) + level + s.hits.slice(i + 1);
  if (!level) delete s.nudge[i];
}

/* ---------- The ring under the pointer ---------- */
listen(tracks, 'pointerover pointermove pointerleave', e => {
  const b = e.target.closest('.step'), row = hand.grab?.moved ? hand.grab.row : b ? rowOf(b) : -1;
  hand.over = e.pointerType !== 'touch' && e.type !== 'pointerleave' ? { row, x: e.clientX } : null;
  wake();
});

/* ---------- Dragging ---------- */
const FAR = 7;      // points until a press becomes a drag
listen(tracks, 'pointerdown', e => {
  const b = e.target.closest('.step');
  if (!b || e.button) return;
  const row = rowOf(b), { i, x: at } = stepUnder(row, e.clientX), { hits, nudge } = pattern.shapes[row];
  // `i` is the step it began on, `hits` and `nudge` the pattern as it was, `at` where it is now, `to` and `off` the step it has reached and how far beside it
  hand.grab = { row, i, at, x: e.clientX, y: e.clientY, moved: false, hits, nudge: { ...nudge }, shift: shiftOf(row), key: 'drag' + e.timeStamp, id: e.pointerId };
});
listen(tracks, 'pointermove', e => {
  const { grab } = hand;
  if (!grab || !e.buttons || e.pointerId !== grab.id) return;      // no button held: it was let go outside the board
  if (!grab.moved && !startDrag(grab, e)) return;
  if (grab.hits[grab.i] === '0') fillTo(grab, e);
  else moveTo(grab, e);
});
/** Whether it has gone far enough. A finger going up or down scrolls the page. */
function startDrag(grab, e) {
  const across = Math.abs(e.clientX - grab.x), down = Math.abs(e.clientY - grab.y);
  if (Math.hypot(across, down) < FAR) return false;
  if (down > across && !isMouse(e)) {
    hand.grab = null;
    return false;
  }
  grab.moved = true;
  try { tracks.setPointerCapture(e.pointerId); } catch {}
  tracks.classList.add('drag');
  document.activeElement.blur();
  return true;
}
/** Where the step it began on is seen. */
const seenAt = ({ i, shift, hits }) => mod(i - shift, hits.length);
/** From an empty step: every empty one on the way gets a hit. */
function fillTo(grab, e) {
  const lane = view.lanes[grab.row], n = grab.hits.length, from = seenAt(grab), to = clamp(Math.round(stepAt(lane, lane.at[from] + e.clientX - grab.x)), 0, n - 1);
  if (to === (grab.to ?? from)) return;
  grab.to = to;
  grab.at = lane.at[to];
  choose(grab.row);
  const isOnTheWay = i => {
    const j = mod(i - grab.shift, n);
    return from !== to && j >= Math.min(from, to) && j <= Math.max(from, to);
  };
  edit(grab.key, () => { current().hits = [...grab.hits].map((c, i) => c === '0' && isOnTheWay(i) ? '1' : c).join(''); });
}
/** Moved freely, a hit stays under the hand: how far it is beside its new step is measured in even steps, as `nudge` is. */
function moveTo(grab, e) {
  const lane = view.lanes[grab.row], s = pattern.shapes[grab.row], n = grab.hits.length, from = seenAt(grab), isFree = landsFreely(e);
  const evenStep = j => (stepTime(s, j, 1) - stepTime(s, j)) * lane.k;
  const x = lane.at[from] + e.clientX - grab.x + (isFree ? (grab.nudge[grab.i] || 0) * evenStep(from) : 0);
  const near = Math.round(stepAt(lane, x)), j = mod(near, n), to = mod(j + grab.shift, n);
  const off = isFree ? clamp((x - lane.at[j] - Math.floor(near / n) * lane.wide) / evenStep(j), -.5, .5) : 0;
  const by = e.clientX - (grab.last ?? grab.x);      // since the last move, for what is seen on the way (picture/tow.js)
  grab.last = e.clientX;
  if (to === grab.to && off === grab.off) return;
  const spot = () => whereIs(grab.row, shownBeat()), was = playing && !calm.matches && spot();
  Object.assign(grab, { to, off, by, isFree, at: mod(lane.at[j] + off * evenStep(j), lane.wide) });
  putHit(grab, to, off);
  if (was) slipFrom(grab.row, was, spot());
}
/** The hit that is held goes to step `to`, `off` it by a part of a step. */
function putHit(grab, to, off) {
  choose(grab.row);
  edit(grab.key, () => {
    const s = current(), level = grab.hits[grab.i];
    s.hits = grab.hits;
    s.nudge = { ...grab.nudge };
    setHit(s, grab.i, 0);
    setHit(s, to, level);
    delete s.nudge[to];
    if (off) s.nudge[to] = off;
  });
}
let hasDragged = false;      // the click that comes after a drag does nothing
listen(tracks, 'pointerup pointercancel', () => {
  hasDragged = !!hand.grab?.moved;
  hand.grab = null;
  tracks.classList.remove('drag');
  if (hasDragged) setTimeout(() => { hasDragged = false; });
});

/* ---------- Tapping ---------- */
listen(tracks, 'click', e => {
  if (hasDragged) return;
  const b = e.target.closest('.step');
  if (b) tapStep(b, e);
  else if (!view.phone && !e.shiftKey && !e.target.closest('button:not(.count)') && e.target.closest('.lane')) {      // beside the steps a press only chooses the shape
    choose(rowOf(e.target));
    changed();
    hop(chosen);
  }
});
function tapStep(b, e) {
  choose(rowOf(b));
  const i = e.detail ? stepUnder(chosen, e.clientX).i : +b.dataset.i;
  if (current().bars) chooseBar(barAt(current(), mod(i - shiftOf(chosen), current().hits.length))[0]);
  edit('step' + chosen + '.' + i, () => {
    const s = current();
    setHit(s, i, (+s.hits[i] + 1) % 4);
  });
  const s = current(), level = +s.hits[i];
  $('live').textContent = words.levels[level];
  if (!playing && !s.mute && level) preview(s.snd, level);      // what was set is heard, as loud as it will be
}
/** The arrows go along the steps, and up and down to the step about above or below. */
listen(tracks, 'keydown', e => {
  const b = e.target.closest('.step'), across = sideways(e), down = { ArrowDown: 1, ArrowUp: -1 }[e.key];
  if (!b || !(across || down)) return;
  e.preventDefault();
  e.stopPropagation();
  const all = [...b.parentNode.children], j = all.indexOf(b), others = down && laneOf(rowOf(b) + down)?.querySelector('.steps').children;
  const next = across ? all[mod(j + across, all.length)] : others?.[Math.min(others.length - 1, Math.round(j / all.length * others.length))];
  if (!next) return;
  for (const other of next.parentNode.children) other.tabIndex = other === next ? 0 : -1;
  next.focus();
});
