/* The buttons that do something at once: with the chosen shape, with all of them, and Undo. */
import { mod } from '../music/numbers.js';
import { MAX_SHAPES, SOUNDS, count, isEven, pieces, spread } from '../music/shape.js';
import { settle } from '../music/metre.js';
import { forget } from '../music/change-metre.js';
import { blank, starter } from '../music/new-shape.js';
import { dice } from '../music/ready.js';
import { $, attr, isMouse, listen, onClick } from '../page/dom.js';
import { toast } from '../page/toast.js';
import { words } from '../page/words.js';
import { choose, chooseBar, chosen, current, leader, pattern } from '../state/state.js';
import { landed } from '../player/player.js';
import { edit, future, metred, once, past, redo, undo } from '../editing/editing.js';
import { hop } from '../picture/bouncing.js';
import { shiftOf } from '../picture/marks.js';
import { view } from '../picture/view.js';
import { seeChosen } from '../board/lanes.js';

/* ---------- Shapes ---------- */
const freeSound = () => SOUNDS.find(name => !pattern.shapes.some(s => s.snd === name)) || 'tick';
/** What is added always comes at the bottom, a thud too (the owner's wish). */
function addShape(s) {
  if (pattern.shapes.length >= MAX_SHAPES) return toast(words.full);
  metred(once('add'), () => {
    pattern.shapes.push({ ...settle([...pattern.shapes, s]).at(-1), below: true });
    choose(pattern.shapes.length - 1);
  });
  hop(chosen, view.moving ? 160 : 0);
  if (view.moving?.row !== chosen || !chosen) seeChosen();
}
onClick('bAdd', () => addShape(starter(pattern.shapes, leader(), freeSound())));
onClick('bCopy', () => addShape({ ...structuredClone(current()), snd: freeSound() }));
onClick('bRemove', () => metred(once('remove'), () => {
  landed.splice(chosen, 1);
  pattern.shapes.splice(chosen, 1);
  if (chosen) choose(chosen - 1);
}));
/** Another pattern takes the place of this one. */
export function showFromStart() {
  choose(0);
  chooseBar(0);
  landed.length = 0;
}
/** A clean sheet: one empty shape. */
onClick('bClear', () => metred(once('clear'), () => {
  pattern.shapes = settle([blank(pattern.shapes, leader())]);
  showFromStart();
}));
export const throwDice = () => metred(once('dice'), () => {
  pattern.shapes = dice();
  showFromStart();
});
export function mute(row) {
  const s = pattern.shapes[row];
  if (s) edit('mute' + row, () => { s.mute = !s.mute; });
}
onClick('bUndo', undo);
onClick('bRedo', redo);

/* ---------- Hits of the chosen shape ---------- */
/** Every hit goes to the step that `to` names, and takes its nudge along; `side` -1 turns the nudges the other way. */
const rearrange = (key, to, side = 1) => edit(key, () => {
  const s = current(), n = s.hits.length, hits = [], nudge = {};
  [...s.hits].forEach((c, i) => { hits[mod(to(i), n)] = c; });
  for (const i in s.nudge) nudge[mod(to(+i), n)] = side * s.nudge[i];
  s.hits = hits.join('');
  s.nudge = nudge;
  forget(s);
});
for (const [id, by] of [['bEarlier', -1], ['bLater', 1]]) {      // a finger that rests on it is told what it does, as a mouse is
  const b = $(id);
  let timer, wasTold;
  listen(b, 'pointerdown', e => {
    wasTold = false;
    if (!isMouse(e)) timer = setTimeout(() => {
      wasTold = true;
      toast(b.title);
    }, 450);
  });
  listen(b, 'pointerup pointerleave pointercancel', () => clearTimeout(timer));
  listen(b, 'contextmenu', e => e.preventDefault());
  listen(b, 'click', e => {
    if (!wasTold || !e.detail) rearrange('rotate' + chosen, i => i + by);
    wasTold = false;
  });
}
onClick('bEven', () => edit(once('even'), () => {
  const s = current();
  s.hits = pieces(s).map(p => count(p) ? spread(p) : p.hits).join('');
  s.nudge = {};
  forget(s);
}));
/** What is mirrored is the pattern as it is seen, which drift may have moved. */
onClick('bMirror', () => {
  const moved = shiftOf(chosen);
  rearrange(once('mirror'), i => 2 * moved - i, -1);
});

export function paintActions() {
  const s = current(), many = pattern.shapes.length, able = {
    bClear: many > 1 || count(s), bUndo: past.length, bRedo: future.length, bRemove: many > 1, bEven: count(s) > 1 && !isEven(s),
  };
  for (const id in able) $(id).disabled = !able[id];
  for (const id of ['bAdd', 'bCopy']) attr($(id), 'aria-disabled', many >= MAX_SHAPES);
}
