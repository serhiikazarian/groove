/* The page opens from its copy, and a newer version may come behind it (sw.js). If nothing has been touched yet, the page turns into it by itself. Later it never does: a dot at the menu tells of it, and a button in the menu brings it. */
import { $, onClick } from '../page/dom.js';

function tellOf(version) {
  if (version.localeCompare($('version').lastChild.data.trim(), 'en', { numeric: true }) <= 0) return;
  if (!early.touched) return location.reload();
  $('bNew').lastChild.data = ' ' + version;
  $('version').hidden = true;
  $('bNew').hidden = false;
  $('bMenu').classList.add('new');
}
onClick('bNew', () => location.reload());

const worker = navigator.serviceWorker;
if (worker && location.protocol !== 'file:') {      // without that file the page only needs a network
  worker.addEventListener('message', e => tellOf(e.data));
  worker.startMessages();
  worker.controller?.postMessage('newer?');
  worker.register('sw.js').catch(() => {});
}
