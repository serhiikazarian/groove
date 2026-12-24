/* The page itself: finding, making and changing its elements. */

export const $ = id => document.getElementById(id);
export const root = document.documentElement;
export const board = $('board');
/** The row of buttons and names of every shape is a lane, and all of them stand in this element. */
export const tracks = $('lanes');
export const laneOf = row => tracks.children[row];
/** Which shape an element on the board belongs to. */
export const rowOf = el => [...tracks.children].indexOf(el.closest('.lane'));

/** Less motion is asked for by the system. */
export const calm = matchMedia('(prefers-reduced-motion: reduce)');
export const fingers = matchMedia('(any-pointer: coarse)'), keyless = matchMedia('(any-pointer: coarse) and (not (any-pointer: fine))');
/** Whether it is a phone is asked of the styles, for innerWidth and matchMedia may lag behind them while it is being turned. */
export const onPhone = () => +getComputedStyle(root).getPropertyValue('--phone') === 1;
/** The side margin of the page. */
export const gutter = () => parseFloat(getComputedStyle($('panel')).paddingLeft) || 16;

export function make(tag, props = {}, ...kids) {
  const e = Object.assign(document.createElement(tag), props);
  e.append(...kids);
  return e;
}
/** A button; `className` may be left out. */
export const makeButton = (props, ...kids) => make('button', { type: 'button', ...props }, ...kids);
/** Sets an attribute only if it changes, for writing one makes the browser work. */
export function attr(el, key, v) {
  if (el.getAttribute(key) !== String(v)) el.setAttribute(key, v);
}
/** Makes a box have so many elements, taking away or adding at its end. */
export function fill(box, n, more) {
  while (box.children.length > n) box.lastChild.remove();
  while (box.children.length < n) box.append(more(box.children.length));
}
export const onClick = (id, fn) => $(id).addEventListener('click', fn);
/** The same for several events of one element. */
export function listen(target, events, fn, options) {
  for (const name of events.split(' ')) target.addEventListener(name, fn, options);
}
export const isMouse = e => e.pointerType === 'mouse';

/** An element that can go no further gives one small push that way. */
export const nudgeAside = (el, way, far) => el.animate(
  calm.matches ? { opacity: [1, .4, 1] } : { translate: ['0', way * far + 'px', way * -2 + 'px', '0'] },
  { duration: 280, easing: 'ease-out' });

/** A bell. A lower part rings it, and it tells the upper ones that asked, so that no part has to know what is above it. */
export function bell() {
  const listeners = [];
  const ring = (...news) => { for (const fn of listeners) fn(...news); };
  ring.tells = (...more) => { listeners.push(...more); };
  return ring;
}
