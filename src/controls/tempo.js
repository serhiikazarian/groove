/* The tempo: its number, the note it counts, tapping it. */
import { powerOfTwo } from '../music/numbers.js';
import { tempoNote } from '../music/notes.js';
import { $, listen, make } from '../page/dom.js';
import { words } from '../page/words.js';
import { ahead } from '../state/state.js';
import { climbs } from '../state/practice.js';
import { shownAs } from '../player/pace.js';
import { bpmNow, playing } from '../player/player.js';
import { setTempo } from '../editing/editing.js';
import { pictureBegins } from '../board/frame.js';
import { hintAt } from './hint.js';
import { drawNote } from './notation.js';
import { stepper } from './stepper.js';

const tempoNow = () => shownAs(bpmNow());
const number = stepper('nBpm', {
  label: () => words.tempo, get: tempoNow, can: way => way > 0 ? bpmNow() < 300 : bpmNow() > 20,
  set: (v, isTyped) => setTempo(v, isTyped ? 0 : v - tempoNow()),
});
export const pressTempo = number.press;
const noteName = make('span', { id: 'tempoHint', className: 'hint', role: 'tooltip' });
const noteBox = make('span', { className: 'beat' }, make('span', { id: 'tempoNote', className: 'notation' }), noteName);
$('nBpm').firstChild.after(noteBox);
hintAt(noteBox, noteBox, noteName);
$('nBpmIn').setAttribute('aria-describedby', 'tempoHint');

let shown;
/** While it climbs, the number is the tempo that is heard. */
export function showTempo() {
  shown = tempoNow();
  number.show();
  const input = $('nBpmIn');
  input.classList.toggle('long', /\d{4}|\D/.test(input.value));
}
pictureBegins.tells(() => { if (climbs() && playing && tempoNow() !== shown && document.activeElement !== $('nBpmIn')) showTempo(); });
export function paintTempoNotes() {
  const { shown } = tempoNote(ahead()), dot = powerOfTwo(shown / 3), note = (dot ? 6 : 4) / shown;
  for (const id of ['tempoNote', 'goalNote']) drawNote($(id), { note, dot });
  noteName.textContent = words.theNote(Math.log2(note), dot);
}

const TAPS_APART = 2000, TAPS_COUNTED = 6;      // milliseconds after which tapping begins anew; taps that count
const taps = [];
export function tap(at) {
  if (taps.length && at - taps.at(-1) > TAPS_APART) taps.length = 0;
  taps.push(at);
  if (taps.length > TAPS_COUNTED) taps.shift();
  if (taps.length < 2) return;
  const shown = 60000 * (taps.length - 1) / (at - taps[0]);
  if (shown <= 400) setTempo(Math.round(shown));
}
listen($('tap'), 'pointerdown', e => tap(e.timeStamp));
listen($('tap'), 'click', e => { if (!e.detail) tap(e.timeStamp); });
