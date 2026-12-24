/* The lanes, and at the head of each the name of its shape and its loudspeaker. */
import { count, pieces } from '../music/shape.js';
import { attr, fill, isMouse, laneOf, listen, make, root, rowOf, tracks } from '../page/dom.js';
import { say, plural, words } from '../page/words.js';
import { choose, chosen, metreFor, pattern } from '../state/state.js';
import { changed } from '../editing/editing.js';
import { hop } from '../picture/bouncing.js';
import { view } from '../picture/view.js';
import { spoken } from '../board/buttons.js';
import { makeLane } from '../board/lanes.js';
import { nudgeWord } from '../board/signals.js';
import { mute } from './actions.js';
import { showFine } from './panel.js';
import { openSounds } from './sounds.js';

listen(tracks, 'click', e => {
  const b = e.target.closest('.pick, .mute');
  if (!b) return;
  const row = rowOf(b);
  if (b.matches('.mute')) return mute(row);
  choose(row);
  changed();
  hop(row);
  if (e.target.closest('.slip')) showFine(true);      // the word of drift leads to where it is set
  else if (!view.phone) openSounds(!e.detail);
});
listen(tracks, 'pointerenter', e => { if (isMouse(e) && e.target.matches('.pick')) hop(rowOf(e.target)); }, true);

export function paintHeads() {
  fill(tracks, pattern.shapes.length, makeLane);
  pattern.shapes.forEach((s, row) => {
    const lane = laneOf(row), [loudspeaker, pick] = lane.firstChild.children, name = words[s.snd], isChosen = row === chosen;
    lane.classList.toggle('sel', isChosen);
    lane.classList.toggle('off', s.mute);
    lane.style.setProperty('--c', `var(--${s.snd})`);
    attr(lane, 'aria-label', `${row + 1}. ${name}`);
    attr(lane.lastChild, 'aria-label', words.metre);
    attr(loudspeaker, 'aria-label', `${words.mute}: ${name}`);
    loudspeaker.title = s.mute ? words.unmute : words.mute;
    attr(loudspeaker, 'aria-pressed', s.mute);
    pick.dataset.snd = s.snd;
    pick.firstChild.textContent = name;
    attr(pick, 'aria-label', `${name}: ${say(count(s), words.hits1)}, ${say(s.hits.length, words.steps1)}, ${words.metre} ${pieces(s).map(p => spoken(metreFor(p))).join(' + ')}`);
    attr(pick, 'aria-pressed', isChosen);
    paintDrift(pick, s, row);
  });
}
/** The word of drift by the name, in letters, so that they can move one after another. */
function paintDrift(pick, s, row) {
  const slip = pick.lastChild, word = words.walk.toLowerCase();
  slip.hidden = !s.walk;
  pick.classList.toggle('drifts', !!s.walk);
  if (slip.textContent !== word) slip.replaceChildren(...[...word].map(c => make('i', { textContent: c })));
  if (+slip.dataset.walk !== s.walk) {
    if (s.walk && root.classList.contains('ready')) nudgeWord(row);
    slip.dataset.walk = s.walk;
  }
  if (s.walk) slip.title = `${words.walk}: ${say(s.walk, words.steps1)} ${words.walkPer[plural(s.every)]} ${say(s.every, words.turns1)}`;
}
