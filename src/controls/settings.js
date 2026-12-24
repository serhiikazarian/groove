/* Fine-tune of the chosen shape: drift, volume, swing. And whether dragged hits may land between steps. */
import { MAX_EVERY, barsOf, swings } from '../music/shape.js';
import { $, fingers, listen } from '../page/dom.js';
import { store } from '../page/storage.js';
import { words } from '../page/words.js';
import { chosen, current } from '../state/state.js';
import { edit } from '../editing/editing.js';
import { writeWord } from './notation.js';
import { stepper } from './stepper.js';

const steps = stepper('nWalk', {
  label: () => words.walk, get: () => current().walk, can: way => way > 0 ? current().walk < current().hits.length - 1 : current().walk > 0,
  set: v => edit('walk' + chosen, () => { current().walk = v; }),
});
const loops = stepper('nEvery', {
  label: () => words.walkEvery, get: () => current().every, can: way => way > 0 ? current().every < MAX_EVERY : current().every > 1,
  set: v => edit('every' + chosen, () => { current().every = v; }),
});
listen($('rVol'), 'input', e => edit('vol' + chosen, () => { current().vol = +e.target.value; }));
/** 67 on the slider is a triplet exactly, two thirds to one. */
listen($('rSwing'), 'input', e => edit('swing' + chosen, () => {
  const v = +e.target.value;
  current().swing = v === 67 ? 1 / 3 : (v - 50) / 50;
}));

/** Whether a finger that drags a hit puts it on steps only. */
let onSteps = store.get('snap') !== false;
listen($('free'), 'change', e => {
  onSteps = !e.target.checked;
  store.set('snap', onSteps);
});
/** Whether a hit that is dragged may land between steps: with Shift, or with a finger if it is set so, and then Shift does the opposite. */
export const landsFreely = e => (!onSteps && fingers.matches) !== e.shiftKey;

export function paintSettings() {
  const s = current(), canSwing = barsOf(s).some(bar => swings(s, bar)), swing = canSwing ? Math.round(50 + s.swing * 50) : 50;
  loops.able(s.walk > 0);
  steps.able(s.hits.length > 1);
  writeWord($('wSteps'), words.steps1, s.walk);
  writeWord($('wTurns'), words.turns1, s.every);
  writeWord($('wPer'), words.walkPer, s.every);
  $('rVol').value = s.vol;
  $('oVol').textContent = s.vol;
  $('rSwing').disabled = !canSwing;
  $('rSwing').value = swing;
  $('oSwing').textContent = canSwing ? swing + '%' : words.noSwing;
  $('free').checked = !onSteps;
}
