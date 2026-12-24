/* The window of patterns: those to start from, and one's own. */
import { pieces } from '../music/shape.js';
import { metreIn, signOf } from '../music/metre.js';
import { mainOf } from '../music/main-metre.js';
import { cleanGroove, opened } from '../music/pattern.js';
import { PRESETS } from '../music/ready.js';
import { $, attr, listen, make, makeButton } from '../page/dom.js';
import { store } from '../page/storage.js';
import { toast } from '../page/toast.js';
import { lang, words } from '../page/words.js';
import { nameOf, pattern } from '../state/state.js';
import { edit, once, setBpm } from '../editing/editing.js';
import { savedPatterns } from '../editing/memory.js';
import { drawing } from '../picture/figures.js';
import { showFromStart, throwDice } from './actions.js';

const patternWindow = $('patterns'), nameField = $('saveName');

function use(g) {
  edit(once('use'), () => {
    const { shapes, asked, bpm } = opened(cleanGroove(g));
    pattern.shapes = shapes;
    pattern.asked = asked;
    setBpm(bpm);
    showFromStart();
  });
  patternWindow.hidePopover();
}
/** The metre is said, not shown: no digits in this window. */
function card(name, g, drop) {
  const { shapes } = opened(cleanGroove(g)), metres = pieces(shapes[mainOf(shapes)[0]]).map(p => metreIn(shapes, p)).filter(m => m.bottom);
  const b = makeButton({}, drawing(shapes), make('span', { textContent: name })), el = make('div', { className: 'card' }, b);
  attr(b, 'aria-label', [name, ...metres.map(signOf)].join(', '));
  listen(b, 'click', () => use(g));
  if (drop) {
    const cross = makeButton({ className: 'drop', textContent: '×' });
    cross.setAttribute('aria-label', `${words.drop}: ${name}`);
    listen(cross, 'click', drop);
    el.append(cross);
  }
  return el;
}
function diceCard() {
  const b = makeButton({}, make('span', { className: 'any', textContent: '?' }), make('span', { textContent: words.dice }));
  listen(b, 'click', () => {
    throwDice();
    patternWindow.hidePopover();
  });
  return make('div', { className: 'card' }, b);
}

/** A deleted pattern leaves its place to Undo until the window closes. */
function savedCard(m) {
  const el = card(m.name, m.groove, () => {
    const all = savedPatterns(), i = all.findIndex(other => JSON.stringify(other) === JSON.stringify(m));
    if (i >= 0) {
      all.splice(i, 1);
      if (!store.set('mine', all)) return;
    }
    const gone = undoCard(m, el);
    gone.style.height = el.offsetHeight + 'px';
    el.replaceWith(gone);
    gone.firstChild.focus();
  });
  return el;
}
/** It comes back between the same neighbours, even if some of them have gone too. */
function undoCard(m, el) {
  const b = makeButton({ className: 'back' }, make('span', { textContent: words.undo })), gone = make('div', { className: 'card' }, b);
  b.setAttribute('aria-label', `${words.undo}: ${m.name}`);
  listen(b, 'click', () => {
    const all = savedPatterns(), cards = [...$('mine').children], before = cards.slice(0, cards.indexOf(gone)).filter(e => !e.querySelector('.back'));
    all.splice(before.length, 0, m);
    if (!store.set('mine', all)) return;
    gone.replaceWith(el);
    el.lastChild.focus();
  });
  return gone;
}
function listMine() {
  const mine = savedPatterns();
  $('mine').replaceChildren(...mine.map(savedCard));
  $('yours').hidden = !mine.length;
}

listen(patternWindow, 'beforetoggle', e => {
  if (e.newState !== 'open') return;
  $('presets').replaceChildren(diceCard(), ...PRESETS.map(p => card(p[lang], p)));
  listMine();
  nameField.value = '';
});
listen($('saveForm'), 'submit', e => {
  e.preventDefault();
  const name = nameField.value.trim() || nameOf(pattern), isSaved = store.set('mine', [...savedPatterns(), { name, groove: structuredClone(pattern) }]);
  if (isSaved) {
    nameField.value = '';
    listMine();
  }
  toast(isSaved ? words.saved : words.noFile);
});
