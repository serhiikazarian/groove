/* Notes and words as they are written in the controls. */
import { make } from '../page/dom.js';
import { lang, plural } from '../page/words.js';

/** A note: a head, a stem, and a flag for each halving after a quarter. A `ratio` is written as it is. */
export function drawNote(el, n) {
  const key = JSON.stringify(n);
  if (el.dataset.key === key) return;
  el.dataset.key = key;
  if (!n || n.ratio) {
    el.textContent = n?.ratio ?? '';
    return;
  }
  const { note, dot, tuplet, over } = n, isFull = note > 2, flags = Math.max(0, Math.log2(note) - 2), high = 5 - 2 * Math.max(0, flags - 2);
  const head = `<ellipse cx="6.5" cy="21" rx="${isFull ? 5 : 4.3}" ry="${isFull ? 3.6 : 2.9}" transform="rotate(-22 6.5 21)"${isFull ? ' class="full"' : ''}/>`;
  const stem = note > 1 ? `<path d="M10.9 19.500V${high - 2}"/>` : '';
  const flag = i => `<path d="M10.9 ${high - 1.5 + i * 4}c1 3.2 5 3.6 4.4 7.6"/>`;
  const point = dot ? '<circle class="full" cx="16" cy="21" r="1.7"/>' : '';
  el.innerHTML = `<svg viewBox="0 0 20 26" aria-hidden="true">${head}${stem}${Array.from({ length: flags }, (_, i) => flag(i)).join('')}${point}</svg>`
    + (tuplet ? `<sup>${tuplet}${over ? ':' + over : ''}</sup>` : '');
}
/** The form of a word that goes with a number. All forms lie on top of one another and one is seen, so the width never changes and nothing beside it moves. */
export function writeWord(el, forms, n) {
  if (el.lang !== lang) {
    el.lang = lang;
    el.replaceChildren(...Object.entries(forms).map(([form, textContent]) => {
      const e = make('span', { textContent });
      e.dataset.form = form;
      return e;
    }));
  }
  for (const e of el.children) e.classList.toggle('on', e.dataset.form === plural(n));
}
