/* How many steps the chosen bar has, and in the hint what note they are. */
import { clamp, whole } from '../music/numbers.js';
import { MAX_STEPS } from '../music/shape.js';
import { metreOf } from '../music/metre.js';
import { stepNote } from '../music/notes.js';
import { $ } from '../page/dom.js';
import { say, words } from '../page/words.js';
import { chosen, current, currentBar, currentPiece, pattern } from '../state/state.js';
import { edit } from '../editing/editing.js';
import { withBar } from '../editing/metre-by-hand.js';
import { hintAt } from './hint.js';
import { drawNote } from './notation.js';
import { stepper } from './stepper.js';

const stepsNow = () => currentPiece().hits.length;
/** A step more is an empty one at the end, a step less takes the last. What is on the others stays. */
function setSteps(v) {
  edit('steps' + chosen + currentBar(), () => {
    const s = current(), p = { ...currentPiece() }, n = clamp(Math.round(v), 1, MAX_STEPS - s.hits.length + p.hits.length);
    p.hits = p.hits.slice(0, n).padEnd(n, '0');
    p.nudge = Object.fromEntries(Object.entries(p.nudge).filter(([i]) => i < n));
    if (s.bars) pattern.shapes[chosen] = withBar(s, currentBar(), p);
    else s.hits = p.hits;
  });
}
stepper('nSteps', { label: () => words.stepsWord, get: stepsNow, set: setSteps, can: way => way > 0 ? current().hits.length < MAX_STEPS : stepsNow() > 1 });

/** What the steps are, in words. */
function stepsInWords(n) {
  const bar = currentPiece(), m = metreOf(pattern.shapes, bar), into = (k, what) => say(k, words.steps1) + words.to + what;
  // the lower number by its name, as in the signature and the tempo: in 9/8 a count could mean an eighth or a beat
  const inCounts = k => {
    const i = Math.log2(m.bottom);
    return words.lengths[i] ? words.someNotes(k, i) : say(k, words.counts1);
  };
  if (!n) return into(bar.hits.length, words.aLoop);
  if (n.ratio) return into(bar.hits.length, inCounts(m.top * m.bars));
  if (!n.tuplet) return words.areNotes(bar.hits.length, Math.log2(n.note), n.dot);      // the number and the word go together, as they are read: 5 eighth notes
  if (words.tuplets[n.tuplet]) return words.tuplets[n.tuplet];      // only the name (the owner's choice)
  if (Math.abs(n.lasts - m.top / m.bottom) < 1e-9) return into(n.tuplet, words.aBar);
  const dot = whole(Math.log2(n.lasts / 1.5)), i = Math.round(-Math.log2(n.lasts / (dot ? 1.5 : 1)));
  return into(n.tuplet, words.lengths[i] ? words.aNote(i, dot) : inCounts(Math.round(n.lasts * m.bottom)));
}
const hint = $('hint');
hintAt(hint.parentNode, hint.previousElementSibling, hint);
$('nStepsIn').setAttribute('aria-describedby', 'hint');
export function paintHint() {
  const n = stepNote(pattern.shapes, currentPiece()), { snd } = current();
  drawNote(hint.firstChild, n?.ratio ? null : n);
  hint.lastChild.textContent = stepsInWords(n);
  hint.dataset.snd = snd;
  hint.style.background = `var(--${snd})`;
}
