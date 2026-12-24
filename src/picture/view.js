/* Where everything on the board stands, in points of the page. It is measured in board/layout.js and only read elsewhere.
   Every shape has a strip of floor that is one loop long. Left to right is time, so shapes with equal loops stay above one another. */
import { clamp } from '../music/numbers.js';
import { pattern } from '../state/state.js';

export const TOP = 16;       // room above the first strip
export const PAD = 32;       // room under a floor for its marks
export const ROOM = 50;      // room after the longest floor for the knob at its end
export const KNOB = 20;      // how far from the end the knob is
export const LOW = 84;       // the lowest strip on a wide page: any higher, and all is in the window without scrolling

export const view = {
  phone: undefined,           // whether it is laid out for a phone
  covers: false,              // Fine-tune covers the tracks, which scroll behind it, instead of squeezing them (`#stage` in styles/7-wide.css)
  foot: 0,                    // how much of the window the panel covers, with Play on a phone
  width: 0, x0: 0, x1: 0,     // of the board; where the floors begin; where the longest ends
  perBeat: 1,                 // how long a beat is
  stripHigh: 0, atRest: 0,    // how high a strip is, and how high it will be when nothing moves
  headHigh: 0,                // room for the name above the arches, on a phone
  tall: 1, air: 0,            // how long the strokes of the count are, 1 at most; how much further than need be they and the signature stand from the line above
  size: 0,                    // of a shape
  crest: 0, rise: 0,          // how high a shape may jump, and how high the longest jump is
  wait: 1,                    // how many beats that jump takes
  strips: [],                 // { top, high } of every strip
  lanes: [],                  // what stands on every floor, see `place` in board/place.js
  room: 0,                    // for how many beats there is place while the end of a floor is pulled
  leads: [0],                 // the rows that lead
  sharp: 0,                   // points of the screen to one of the page
  drawn: '',                  // what the picture of the floor shows; empty if it has to be drawn again
  opening: null,              // Fine-tune is opening or closing (controls/panel.js)
  moving: null,               // a shape comes or goes (board/moving.js)
};

export const floorY = row => view.strips[row].top + view.strips[row].high - PAD;
/** How high a jump is that lasts so many beats: by the square root, so that short jumps stay visible. Drift and swing can make a longer jump, which must not leave its strip. */
export const heightOf = beats => Math.max(Math.min(9, view.rise), view.rise * Math.min(1, beats / view.wait) ** .5);

export const between = (from, to, p) => from + (to - from) * p;
/** A size on its way there while a shape comes or goes. */
export const onTheWay = (from, to) => view.moving ? between(from, to, view.moving.p) : to;
/** How far the strip of a shape has opened, from almost nothing to 1: its arches and the shape itself grow with it. */
export const grownBy = row => view.moving?.row === row ? clamp((view.strips[row].high - PAD) / (view.stripHigh - PAD), .01, 1) : 1;
/** Draws what is on a strip; while the strip is opening, nothing is seen beyond it. */
export function within(c, row, draw) {
  if (view.moving?.row !== row) return draw();
  c.save();
  c.beginPath();
  c.rect(0, view.strips[row].top, 9999, view.strips[row].high);
  c.clip();
  draw();
  c.restore();
}
/** A shape in two words: by its look, and by everything in it. */
export const idOf = s => ({ id: s.snd + s.hits + s.beats, all: JSON.stringify(s) });
/** A muted shape is pale. */
export const strengthOf = row => pattern.shapes[row].mute ? .4 : 1;
