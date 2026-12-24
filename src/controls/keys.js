/* The keys. A clicked button gives the focus back, so that Space always means play. */
import { mod } from '../music/numbers.js';
import { listen } from '../page/dom.js';
import { redo, undo } from '../editing/editing.js';
import { mute, throwDice } from './actions.js';
import { hideMetre } from './metre-window.js';
import { pressTempo, tap } from './tempo.js';
import { toggle } from './transport.js';

listen(document, 'click', e => { if (e.detail) e.target.closest?.('button')?.blur(); });

/* A group of choices is one stop for Tab, and arrows choose within it. No other key counts then, so this listens first. */
listen(document, 'keydown', e => {
  const group = e.target.closest('[role=radiogroup]'), way = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
  if (!group || !way) return;
  e.preventDefault();
  e.stopImmediatePropagation();
  const all = [...group.children], next = all[mod(all.indexOf(e.target) + way, all.length)];
  next.focus();
  next.click();
});
export function paintGroups() {
  for (const group of document.querySelectorAll('[role=radiogroup]')) {
    const all = [...group.children], stop = all.find(b => b.getAttribute('aria-checked') === 'true') || all[0];
    for (const b of all) b.tabIndex = b === stop ? 0 : -1;
  }
}

/* By `code` where the letters of another alphabet stand on the same keys. */
listen(document, 'keydown', e => {
  if (e.key === 'Escape') hideMetre();
  if (e.target.closest('input:not([type=range]),select')) return;
  if (e.ctrlKey || e.metaKey) return keyOfUndo(e);
  if (e.altKey) return;
  if (e.code === 'Space') {
    if (e.target.closest('button')) return;
    e.preventDefault();
    if (!e.repeat) toggle();
  } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
    if (e.target.closest('input,[popover]')) return;
    e.preventDefault();
    pressTempo(e.key === 'ArrowUp' ? 1 : -1, e.repeat);
  } else if (e.repeat) return;      // held down, the keys below count once: D would push out all that Undo remembers
  else if (e.code === 'KeyT') tap(e.timeStamp);
  else if (e.code === 'KeyD') throwDice();
  else if (/^[1-6]$/.test(e.key)) mute(e.key - 1);
});
function keyOfUndo(e) {
  const isY = e.code === 'KeyY';
  if (!isY && e.code !== 'KeyZ' && e.key.toLowerCase() !== 'z') return;
  e.preventDefault();
  if (isY || e.shiftKey) redo();
  else undo();
}
