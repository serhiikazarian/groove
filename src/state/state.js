/* What the page is showing: the pattern, which shape and bar of it are chosen, and what the hand is in the middle of. */
import { barsOf, count, piece } from '../music/shape.js';
import { turn } from '../music/ready.js';
import { leadOf, mainOf, tied } from '../music/main-metre.js';
import { metreIn } from '../music/metre.js';
import { bell } from '../page/dom.js';

export const START = { bpm: 88, shapes: [turn('thud', '20010010', 4), turn('knock', '2111', 4), turn('tick', '211', 4)] };
/** { bpm, shapes, asked }. It is changed only within `edit` (editing.js). */
export let pattern;
export const setPattern = p => { pattern = p; };

/** Rings when the controls have to show the state anew (main.js). */
export const repaint = bell();

/** The row of the chosen shape. */
export let chosen = 0;
/** Where the metre changes, one bar is chosen: its steps are counted, and the window of the metre is about it. */
let barChosen = 0;
export const choose = row => { chosen = row; };
export const chooseBar = q => { barChosen = q; };
/** The chosen shape, and of it the chosen bar. */
export const current = () => pattern.shapes[chosen];
export const currentBar = () => Math.min(barChosen, barsOf(current()).length - 1);
export const currentPiece = () => piece(current(), currentBar());

/** While one of these is true a shape may only be passing through a metre, so nothing is settled yet: the end of a track is `pulling`, or the window of the metre is open. */
export const busy = { pulling: false, metre: false };

/* The thud, or without one any shape, may only be passing through other metres: its end is pulled. Until that is over, Silence, the count-in and the climb go by the pattern in `held`, and all of it is one step for Undo. The signatures and the tempo go along, by what letting go would give (`ahead`). Then `free` (editing.js) lets the new main metre be chosen, once. */
export let held = null;
export function hold(row, shapes) {
  if (!held && shapes.length > 1 && [row, -1].includes(leadOf(shapes))) held = { shapes };
}
export const release = () => { held = null; };
export const ruler = () => held ? held.shapes : pattern.shapes;
export const ahead = () => held ? tied(pattern.shapes) : pattern.shapes;

/** The rows of the shapes in the main metre. */
export const mainRows = () => mainOf(ahead());
/** The shape that leads. */
export const leader = () => ahead()[mainRows()[0]];
/** Whether there is a thud. Without one every shape has its metre for itself. */
export const isLed = () => leadOf(pattern.shapes) >= 0;
/** The metre of a bar as it is shown. Where steps are no note, each step stands for a beat. */
export const metreFor = s => metreIn(pattern.shapes, s);
export const currentMetre = () => metreFor(currentPiece());
/** The name of a pattern without one. */
export const nameOf = g => g.shapes.map(count).join(':');
