/* For practice: Silence, the count-in and the climb of the tempo, and what the caption under the board says of them. */
import { count } from '../music/shape.js';
import { cleanBpm } from '../music/pattern.js';
import { $, listen, make } from '../page/dom.js';
import { store } from '../page/storage.js';
import { words } from '../page/words.js';
import { current, pattern, repaint } from '../state/state.js';
import { CLIMBS, SILENCES, climbs, practice } from '../state/practice.js';
import { goalBpm, pace, shownAs } from '../player/pace.js';
import { bpmBooked, playAt, playing, pump, unbook } from '../player/player.js';
import { stepper } from './stepper.js';

listen($('gap'), 'change', e => {
  unbook();
  practice.silence = SILENCES[e.target.value];
  pump();
  repaint();
});
listen($('lead'), 'change', e => {
  practice.countIn = +e.target.value;
  store.set('lead', practice.countIn);
});
/** While it plays, the climb goes on from the tempo that is heard, or back to the pattern's own. */
function changeClimb(fn) {
  unbook();
  fn();
  playAt(climbs() && playing ? Math.min(bpmBooked(), goalBpm()) : pattern.bpm);
  pump();
  repaint();
}
listen($('climb'), 'change', e => changeClimb(() => { practice.climb = CLIMBS[e.target.value]; }));
/** The goal is at least one above the pattern's own tempo. */
const lowest = () => Math.floor(shownAs(pattern.bpm)) + 1;
const goal = stepper('nGoal', {
  label: () => words.goal, get: () => shownAs(goalBpm()), can: way => way > 0 ? goalBpm() < 300 : shownAs(goalBpm()) > lowest(),
  set: v => changeClimb(() => { practice.goal = cleanBpm(Math.max(v, lowest()) / pace()); }),
});

const choices = texts => texts.map((textContent, value) => make('option', { value, textContent }));
/** The words of the three lists, in the language of the page. */
export function namePractice() {
  $('gap').replaceChildren(...choices(SILENCES.map(([loud, silent]) => silent ? words.gap(loud, silent) : words.gapOff)));
  $('gap').value = SILENCES.indexOf(practice.silence);
  $('lead').replaceChildren(...choices([0, 1, 2].map(n => n ? words.lead(n) : words.leadOff)));
  $('lead').value = practice.countIn;
  $('climb').replaceChildren(...choices(CLIMBS.map(([by, bars]) => by ? words.climb(by, bars) : words.climbOff)));
  $('climb').value = CLIMBS.indexOf(practice.climb);
}
export function paintPractice() {
  goal.able(climbs());
  $('goalNote').parentNode.classList.toggle('idle', !climbs());
  const on = [];
  if (practice.silence[1]) on.push(`${words.silence}:\n${words.gap(...practice.silence)}`);
  if (climbs()) on.push(`${words.climb(...practice.climb)},\n${words.goalWord} ${shownAs(goalBpm())}`);
  $('meet').textContent = on.length > 1 ? on.map(t => t.replace('\n', ' ')).join('.\n') : on[0] || (count(current()) ? '' : words.empty);
}
