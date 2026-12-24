/* The six sounds to choose from. On a wide page they open at the name of the shape, on a phone in the panel. */
import { SOUNDS } from '../music/shape.js';
import { $, attr, calm, gutter, listen, make, makeButton, tracks } from '../page/dom.js';
import { words } from '../page/words.js';
import { chosen, current } from '../state/state.js';
import { preview } from '../player/player.js';
import { metred } from '../editing/editing.js';
import { hop } from '../picture/bouncing.js';
import { putIcon } from '../picture/figures.js';
import { view } from '../picture/view.js';
import { chosenName, seeChosen, soundsOpen } from '../board/lanes.js';
import { layout, sharpnessChanged } from '../board/layout.js';
import { showSoundRow } from './panel.js';

const sounds = $('sounds'), soundButton = $('bSound');

/** Under the name if there is room, or else above it. */
export function placeSounds() {
  const name = chosenName().getBoundingClientRect(), high = sounds.offsetHeight, below = name.bottom + 8, fits = below + high <= $('panel').getBoundingClientRect().top - 6;
  sounds.style.setProperty('--x', gutter() + 'px');
  sounds.style.setProperty('--y', (fits ? below : Math.max(8, name.top - high - 8)) + 'px');
}
export function openSounds(byKeys) {
  sounds.showPopover();
  placeSounds();
  if (byKeys) sounds.querySelector('[aria-checked=true]').focus();
}
/** A sound is chosen, so the window goes. The keys get the focus focusOn; after a click it is nowhere, so that Space plays. */
function shutSounds(byKeys) {
  const focusOn = view.phone ? soundButton : chosenName();
  if (view.phone) {
    showSoundRow(false);
    layout();
  } else sounds.hidePopover();
  focusOn.focus({ preventScroll: true });
  if (!byKeys) focusOn.blur();
}
listen($('stage'), 'scroll', () => { if (soundsOpen()) placeSounds(); });
listen(sounds, 'toggle', () => {
  for (const lane of tracks.children) attr(lane.querySelector('.pick'), 'aria-expanded', soundsOpen() && lane.matches('.sel'));
});

function chooseSound(e, name) {
  metred('snd' + chosen, () => { current().snd = name; });
  preview(name);
  hop(chosen);
  if (e.isTrusted) shutSounds(!e.detail);      // the arrow keys only try them, one after another
  seeChosen(soundsOpen());
  if (soundsOpen()) placeSounds();
}
for (const name of SOUNDS) {
  const b = makeButton({}, make('i'), make('span'));
  b.setAttribute('role', 'radio');
  b.dataset.snd = name;
  listen(b, 'click', e => chooseSound(e, name));
  sounds.append(b);
}

/** On a phone one button shows the sound of the chosen shape and opens all six. */
function paintButton() {
  const { snd } = current();
  soundButton.lastChild.textContent = words[snd];
  attr(soundButton, 'aria-label', `${words.sound}: ${words[snd]}`);
  if (soundButton.dataset.snd === snd) return;
  soundButton.dataset.snd = snd;
  putIcon(soundButton.firstChild, snd, 28, 25, 20);
}
export function paintSounds() {
  for (const b of sounds.children) {
    attr(b, 'aria-checked', b.dataset.snd === current().snd);
    b.lastChild.textContent = words[b.dataset.snd];
  }
  paintButton();
}
sharpnessChanged.tells(() => {
  for (const b of sounds.children) putIcon(b.firstChild, b.dataset.snd, 34, 30, 24);
  soundButton.dataset.snd = '';
  paintButton();
});

/* Every nine seconds or so the clack tips over one edge and rocks to rest on its flat side. Between times nothing runs. */
const LEFT = '9% 97%', RIGHT = '91% 97%', ROCK = {
  rotate: [0, -10, 0, 0, 5, 0, 0, -2.5, 0, 0, 1, 0].map(a => a + 'deg'),
  offset: [0, .2, .4, .4, .54, .68, .68, .78, .88, .88, .94, 1],
  transformOrigin: [LEFT, LEFT, LEFT, RIGHT, RIGHT, RIGHT, LEFT, LEFT, LEFT, RIGHT, RIGHT, RIGHT],
  easing: ['ease-out', 'ease-in', 'linear'],
};
function rock() {
  setTimeout(rock, 8e3 + Math.random() * 2e3);
  const clack = sounds.querySelector('[data-snd=clack] canvas');
  if (clack?.offsetWidth && !document.hidden && !calm.matches) clack.animate(ROCK, 1300);
}
setTimeout(rock, 8e3);
