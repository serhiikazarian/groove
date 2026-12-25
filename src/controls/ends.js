/* The end of a floor is a handle. Pulled, it makes the loop longer or shorter by whole steps, and the metre follows (music/lengthen.js). The knob is a slider for keys and screen readers. */
import { clamp, thousandths } from '../music/numbers.js';
import { barsOf } from '../music/shape.js';
import { reaches, whyNoLonger } from '../music/lengthen.js';
import { toast } from '../page/toast.js';
import { atMost, say, words } from '../page/words.js';
import { board, calm, listen, nudgeAside, rowOf, sideways, tracks } from '../page/dom.js';
import { busy, choose, chooseBar, chosen, held, hold, pattern, repaint, ruler } from '../state/state.js';
import { playing, shownBeat } from '../player/player.js';
import { changed, dropEmptyStep, free, keepStep, metred } from '../editing/editing.js';
import { slipFrom, whereIs } from '../picture/bouncing.js';
import { wake } from '../picture/canvases.js';
import { ease, flow, spring } from '../picture/flow.js';
import { hand } from '../picture/marks.js';
import { KNOB, view } from '../picture/view.js';
import { allAtRest, endHold, startFlow } from '../board/pulling.js';

const fromStart = clientX => clientX - board.getBoundingClientRect().left - view.x0;

/** Shape `row` gets the length of `to`. `base` is the pattern as it was, so what is cut off comes back as long as the end is held. */
function setLength({ row, key, base }, to) {
  if (!to || thousandths(to.beats) === thousandths(pattern.shapes[row].beats)) return;
  keepStep(key);      // one pull is one step for Undo, however long it lasts
  const spot = () => whereIs(row, shownBeat()), was = playing && !calm.matches && spot();
  choose(row);
  chooseBar(barsOf(to).length - 1);
  hold(row, base);
  metred(key, () => { pattern.shapes = base.map((s, i) => i === row ? to : s); });
  if (was) slipFrom(row, was, spot());
}

/** Says why the track of knob `b`, pulled from `base`, cannot be longer than the last of `all`. */
function sayWhy(b, base, all) {
  const n = all.at(-1).hits.length, why = whyNoLonger(base, rowOf(b), n);
  toast(!why ? words.noNext : why[1] === 'steps1' && n < why[0] ? `${words.next(say(why[2], words.steps1))} ${words.most} ${why[0]}` : `${words.noMore}: ${atMost(why)}`, b);
}

/* ---------- By hand ---------- */
/** { b, row, id, key, base, all: the lengths it can have, x: where it began, off: how far from the end it was taken, now: where the hand is, met: it has met its limit past the edge, told: and it was said why } */
let pull = null;
listen(tracks, 'pointerdown', e => {
  const b = e.target.closest('.end');
  if (!b || e.button || pull) return;
  const row = rowOf(b);
  free();
  b.setPointerCapture(e.pointerId);
  b.classList.add('held');
  if (chosen !== row) {
    choose(row);
    changed();
  }
  startFlow(row, ms => { if (pull.now != null) follow(ms); });
  pull = { b, row, id: e.pointerId, key: 'end' + e.timeStamp, base: pattern.shapes, all: reaches(pattern.shapes, row), x: e.clientX, off: fromStart(e.clientX) - view.lanes[row].wide };
  busy.pulling = true;
});
listen(tracks, 'pointermove', e => {
  if (pull?.id !== e.pointerId || e.clientX === (pull.now ?? pull.x)) return;
  pull.now = e.clientX;
  follow(0);
});
listen(tracks, 'pointerup pointercancel lostpointercapture', e => { if (pull?.id === e.pointerId) letGo(); });

/** Beyond a limit it gives a little and no more. */
const give = px => 12 * (1 - Math.exp(-px / 40));
/** The end goes where the hand is, in `ms` since the last picture. */
function follow(ms) {
  const { all } = pull, lowest = all[0].beats, highest = all.at(-1).beats, room = view.x1 - view.x0, k = view.perBeat * flow.stretch;
  const x = fromStart(pull.now - pull.off), over = x - room;
  let to = over > 0 ? pastEdge(over, room / k, highest, ms) : x / k;
  if (over <= 0) pull.met = flow.pace = 0;
  flow.push = over > 0 ? give(over) * .4 : 0;
  if (to <= highest && !pull.met) pull.told = false;
  else if (!pull.told && (pull.met || (to - highest) * k > 12)) {
    pull.told = true;
    sayWhy(pull.b, pull.base, all);
  }
  if (to < lowest) to = lowest - Math.min(lowest / 4, give((lowest - to) * k) / k);
  if (to > highest) to = highest + give((to - highest) * k) / k;

  const near = all.reduce((a, b) => Math.abs(b.beats - to) < Math.abs(a.beats - to) - 1e-6 ? b : a);
  if (calm.matches) flow.beats = near.beats;
  else if (over > 0 && flow.beats > room / k - 1e-3) {
    flow.beats = to;
    flow.speed.beats = 0;
  } else spring(flow, 'beats', to, 90, ms);      // so close behind the hand that it is not seen, and even where the hand's own steps are not
  flow.room = view.room = Math.max(view.room, flow.beats * flow.stretch);
  setLength(pull, near);
}
/** Past the edge of the board the floor grows by itself, the faster the further out the hand is: so many steps a second, begun softly. */
function pastEdge(over, edge, highest, ms) {
  const { beats, hits } = pattern.shapes[pull.row], push = pull.now > innerWidth - 3 ? 14 : clamp((over - 2) * .4, 0, 14), was = flow.pace || 0;
  flow.pace = was + (push - was) * ease(ms) / 2;
  const to = Math.max(flow.beats, edge) + flow.pace * beats / hits.length * ms / 1000;
  if (to >= highest && push && !pull.met) {
    pull.met = true;
    nudgeAside(pull.b, 1, 5);
  }
  return Math.min(to, highest);
}
function letGo() {
  pull.b.classList.remove('held');
  pull = null;
  busy.pulling = false;
  endHold();
  lightKnob();
  free();
  if (dropEmptyStep()) repaint();
  wake();
}

/* ---------- By keys ---------- */
const SETTLED_AFTER = 900;      // milliseconds after the last key until the metre is settled
listen(tracks, 'keydown', e => {
  const b = e.target.closest('.end'), way = sideways(e);
  if (!b || !way) return;
  e.preventDefault();
  e.stopPropagation();
  if (pull) return;
  const row = rowOf(b), { beats } = pattern.shapes[row], base = ruler(), all = reaches(base, row);
  const to = way > 0 ? all.find(s => s.beats > beats + 1e-6) : all.findLast(s => s.beats < beats - 1e-6);
  if (!to) {
    if (e.repeat) return;
    nudgeAside(b, way, 5);
    if (way > 0) sayWhy(b, base, all);
    return;
  }
  if (!calm.matches) startFlow(row);
  setLength({ row, key: 'end' + row, base }, to);
  if (!held) return;
  clearTimeout(held.timer);
  held.timer = setTimeout(free, SETTLED_AFTER);
});
listen(tracks, 'blur', e => { if (e.target.matches('.end') && !pull && !busy.metre) free(); }, true);

/* ---------- Its light ---------- */
let pointer = null;
/** The knob whose end the pointer is near comes to light. Once there, it stays a little further out, so that it never flickers on the border. */
function lightKnob() {
  const box = board.getBoundingClientRect(), y = pointer?.y - box.top, row = view.strips.findIndex(s => y >= s.top && y < s.top + s.high);
  [...tracks.children].forEach((lane, i) => {
    const b = lane.querySelector('.end'), further = b.classList.contains('near') ? 22 : 0;
    const far = pointer && view.lanes[i] ? pointer.x - box.left - view.x0 - view.lanes[i].wide - KNOB : 1e9;
    b.classList.toggle('near', !pull && !hand.grab?.moved && i === row && far > -90 - further && far < 80 + further);
  });
}
listen(board, 'pointermove pointerdown pointerleave', e => {
  const isTouch = e.pointerType === 'touch';
  if (isTouch && e.type === 'pointermove') return;
  pointer = e.type === 'pointerleave' && !isTouch ? null : { x: e.clientX, y: e.clientY };
  lightKnob();
});
allAtRest.tells(lightKnob);
