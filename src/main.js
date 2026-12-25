/* Puts the parts together and starts the page. What is wired here is all that goes from a lower part to an upper one: a change of the pattern to whatever shows it. */
import { listen, pause, root } from './page/dom.js';
import { toast } from './page/toast.js';
import { lang, words } from './page/words.js';
import { busy, choose, pattern, repaint } from './state/state.js';
import { ctx, prepare } from './player/loudspeaker.js';
import { edit, once, patternChanged, setBpm } from './editing/editing.js';
import { fromAddress, recall, remember, welcome } from './editing/memory.js';
import { drawWith } from './picture/canvases.js';
import { readColors } from './picture/colors.js';
import { hand } from './picture/marks.js';
import { stirUp } from './picture/stir.js';
import { dropTow, scaleNow, towBy } from './picture/tow.js';
import { view } from './picture/view.js';
import { frame } from './board/frame.js';
import { layout } from './board/layout.js';
import { soundsOpen } from './board/lanes.js';
import { moveFrom } from './board/moving.js';
// where two of these listen to the same press, the first one here has it first: the strokes of a count before the steps
import { paintHeads } from './controls/heads.js';
import { paintMetre, placeMetre } from './controls/metre-window.js';
import './controls/strokes.js';
import './controls/steps.js';
import './controls/ends.js';
import { paintActions } from './controls/actions.js';
import { paintSounds, placeSounds } from './controls/sounds.js';
import { recallFine } from './controls/panel.js';
import { paintSettings } from './controls/settings.js';
import { paintHint } from './controls/step-count.js';
import { paintSteppers } from './controls/stepper.js';
import { paintTempoNotes } from './controls/tempo.js';
import { paintPractice } from './controls/practice.js';
import { paintPlay } from './controls/transport.js';
import { doze } from './controls/pauses.js';
import { speak } from './controls/language.js';
import { paintGroups } from './controls/keys.js';
import './controls/patterns.js';
import './controls/files.js';
import { prepareMenu } from './controls/windows.js';
import './controls/version.js';

repaint.tells(paintPlay, paintHeads, paintSounds, paintSteppers, paintSettings, paintHint, paintTempoNotes, paintPractice, paintMetre, paintGroups, paintActions);
patternChanged.tells(() => {
  const were = view.lanes, scale = scaleNow(), dragged = hand.grab?.to != null && hand.grab.off != null ? hand.grab.row : -1;
  remember();
  repaint();
  moveFrom(were);
  layout();
  stirUp(were, dragged);
  if (dragged < 0) dropTow();
  else towBy(scale);
});
drawWith(frame);

const isLinkWhole = recall();
readColors();
listen(matchMedia('(prefers-color-scheme: dark)'), 'change', () => {
  readColors();
  view.sharp = 0;      // the pictures on the buttons too
  repaint();
  layout();
});
listen(window, 'resize', () => {
  if (!view.lanes.length) return;
  layout();
  if (busy.metre) placeMetre();
  if (soundsOpen()) placeSounds();
});
/** A link that is opened in this tab. Undo brings back what it has taken the place of. */
listen(window, 'hashchange', () => {
  const g = fromAddress();
  if (g === null) toast(words.badLink);
  if (!g) return;
  welcome(g);
  edit(once('link'), () => {
    pattern.shapes = g.shapes;
    delete pattern.asked;
    setBpm(g.bpm);
    choose(0);
  });
});

function start() {
  root.classList.add('ready');      // before anything else, so that the page is there whatever fails below. Until all of this is done, and the first picture with it, the browser shows nothing of it
  recallFine();
  speak(lang);
  if (!isLinkWhole) toast(words.badLink);
  doze(900);
  setTimeout(prepare, 100);
  setTimeout(prepareMenu, 500);
}
/* The typeface comes first, so that everything is measured and drawn once. Without it the page opens in another one after a second and a half. */
listen(window, 'DOMContentLoaded', () => Promise.race([early.font, pause(1500)]).catch(() => {}).then(start));

/* For the tests, and for the curious. */
window.kolo = { get state() { return pattern; }, get context() { return ctx; } };
