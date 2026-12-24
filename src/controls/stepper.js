/* − number +. Held down, a button repeats; the number can be typed; the arrow keys go by one. */
import { $, attr, listen, make, makeButton, nudgeAside } from '../page/dom.js';
import { formatted, words } from '../page/words.js';

const HOLD = 420, REPEAT = 75;      // milliseconds until a button that is held down begins to repeat, and between the repeats
const steppers = [];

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
    let timer, wasHeld = false;
    const repeat = () => {
      wasHeld = true;
      if (press(way)) timer = setTimeout(repeat, REPEAT);
    };
    listen(b, 'pointerdown', () => {
      wasHeld = false;
      timer = setTimeout(repeat, HOLD);
    });
    listen(b, 'pointerup pointerleave pointercancel', () => clearTimeout(timer));
    listen(b, 'contextmenu', e => e.preventDefault());
    listen(b, 'click', e => {
      if (!wasHeld || !e.detail) press(way);      // the click that ends a hold does nothing; one from a key always does, for a hold may have ended beside the button
      wasHeld = false;
    });
    listen(b, 'keydown', e => { if (e.repeat && !can(way)) e.preventDefault(); });
  }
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
  });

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
