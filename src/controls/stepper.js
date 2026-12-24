/* − number +. Held down, a button repeats; the number can be typed; the arrow keys go by one. */
import { $, attr, listen, make, makeButton, nudgeAside, onHold } from '../page/dom.js';
import { formatted, words } from '../page/words.js';

const HOLD = 420, REPEAT = 75;      // milliseconds until a button that is held down begins to repeat, and between the repeats
const steppers = [];

/** The number can be typed, and the arrow keys go by one. */
function listenToTyping(input, { get, set, write, push, press }) {
  listen(input, 'focus', () => input.select());
  listen(input, 'change', () => {
    const v = parseFloat(input.value.replace(',', '.'));
    if (Number.isFinite(v)) set(v, true);
    write();
    const over = v - get();
    if (Math.abs(over) >= 1) push(Math.sign(over));      // more was asked for than it can be
  });
  listen(input, 'keydown', e => {
    const way = { ArrowUp: 1, ArrowDown: -1 }[e.key];
    if (way) {
      e.preventDefault();
      e.stopPropagation();
      press(way, e.repeat);
      input.select();
    }
    if (e.key === 'Enter') input.blur();
    if (e.key === 'Escape') write();      // what was typed is dropped
  });
}
/** `label` says what it is, `get` gives the number and `set(v, typed)` changes it. `can(way)` says whether it can go up (1) or down (-1); if not, the button is dimmed and a press only pushes the number. */
export function stepper(id, { label, get, set, can }) {
  const box = $(id), less = makeButton({ textContent: '−' }), more = makeButton({ textContent: '+' }), ways = [[less, -1], [more, 1]];
  const input = make('input', { type: 'text', inputMode: 'decimal', autocomplete: 'off', id: id + 'In' });
  box.append(less, input, more);

  const write = () => {
    const v = get();
    input.value = v == null ? '–' : formatted(v, 1).replace(/[\s,](?=\d{3})/g, '');
  };
  const push = way => {
    nudgeAside(input, way, 7);
    $('live').textContent = `${label()}: ${input.value}`;
  };
  /** One step. Gives back whether it could be made. */
  const press = (way, isRepeat) => {
    if (can(way)) {
      set(get() + way);
      return true;
    }
    if (!isRepeat) push(way);
    return false;
  };

  for (const [b, way] of ways) {
    onHold(b, { after: () => HOLD, whenHeld: () => press(way) && REPEAT, press: () => press(way) });
    listen(b, 'keydown', e => { if (e.repeat && !can(way)) e.preventDefault(); });
  }
  listenToTyping(input, { get, set, write, push, press });

  const it = {
    press,
    show() {
      const isTyping = document.activeElement === input && /[.,]$/.test(input.value);
      if (!isTyping) write();
      const name = label();
      input.setAttribute('aria-label', name);
      less.setAttribute('aria-label', `${name}: ${words.less}`);
      more.setAttribute('aria-label', `${name}: ${words.moreOf}`);
      for (const [b, way] of ways) attr(b, 'aria-disabled', !can(way));
    },
    able(on) {
      for (const e of [less, more, input]) e.disabled = !on;
      box.style.opacity = on ? '' : .45;
    },
  };
  steppers.push(it);
  return it;
}
export function paintSteppers() { for (const it of steppers) it.show(); }
