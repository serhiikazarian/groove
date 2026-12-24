/* What can be taken along: a MIDI or WAV file, and a link. */
import { count } from '../music/shape.js';
import { exportSpan } from '../music/time.js';
import { pack } from '../music/pattern.js';
import { midiFile } from '../sound/midi.js';
import { wavFile } from '../sound/wav.js';
import { $, listen, make, onClick } from '../page/dom.js';
import { toast } from '../page/toast.js';
import { words } from '../page/words.js';
import { pattern } from '../state/state.js';
import { shownAs } from '../player/pace.js';
import { pump } from '../player/player.js';

const nameOfFile = ending => `kolorytm-${pattern.shapes.map(count).join('-')}-${shownAs(pattern.bpm)}bpm.${ending}`;
function save(download, type, bytes) {
  const a = make('a', { download, href: URL.createObjectURL(new Blob([bytes], { type })) });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
}
/** How many beats fit into so many seconds. If that is not the full cycle, it is said. */
function beatsThatFit(seconds) {
  const span = exportSpan(pattern.shapes, pattern.bpm, seconds);
  if (!span.whole) toast(words.part);
  return span.beats;
}
onClick('xMidi', () => save(nameOfFile('mid'), 'audio/midi', midiFile(pattern.shapes, pattern.bpm, beatsThatFit(600))));
onClick('xWav', async () => {
  const beats = beatsThatFit(120), name = nameOfFile('wav');      // of the pattern as it is now
  $('xWav').disabled = true;
  try {
    save(name, 'audio/wav', await computeWav(pattern.shapes, pattern.bpm, beats));
  } catch { toast(words.noFile); }      // no memory for it, for one
  $('xWav').disabled = false;
});
/** The sums can take seconds on a phone, so a worker does them, with the script of the core, and the page goes on. Without one they are done here, and what is playing is booked ahead. */
const computeWav = (...of) => new Promise((done, fail) => {
  const here = () => {
    try {
      pump(10);
      done(wavFile(...of));
    } catch (e) { fail(e); }
  };
  try {
    const url = URL.createObjectURL(new Blob([$('core').textContent, '\nonmessage = e => postMessage(wavFile(...e.data))'], { type: 'text/javascript' })), worker = new Worker(url);
    const end = () => {
      worker.terminate();
      URL.revokeObjectURL(url);
    };
    worker.onmessage = e => {
      end();
      done(e.data);
    };
    worker.onerror = () => {
      end();
      here();
    };
    worker.postMessage(of);
  } catch { here(); }
});

const linkField = $('xUrl');
onClick('xLink', async () => {
  linkField.value = location.href.split('#')[0] + '#g=' + pack(pattern);
  linkField.hidden = true;
  try {
    await navigator.clipboard.writeText(linkField.value);
    toast(words.linked);
  } catch {      // then it is there to be copied by hand
    linkField.hidden = false;
    linkField.focus();
    linkField.select();
    toast(words.noCopy);
  }
});
listen($('menu'), 'beforetoggle', () => { linkField.hidden = true; });
