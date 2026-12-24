/* The page in Ukrainian or English. */
import { $, attr, keyless, make, onClick, root } from '../page/dom.js';
import { store } from '../page/storage.js';
import { lang, speakIn, words } from '../page/words.js';
import { repaint } from '../state/state.js';
import { layout } from '../board/layout.js';
import { namePractice } from './practice.js';

export function speak(language) {
  speakIn(language);
  root.lang = lang;
  document.title = $('appName').content = words.title;
  $('app').href = `app/${lang}.webmanifest`;
  for (const e of document.querySelectorAll('[data-t]')) e.textContent = words[e.dataset.t];
  for (const e of document.querySelectorAll('[data-l]')) {
    const name = words[e.dataset.l];
    attr(e, 'aria-label', name);
    if (e.tagName === 'BUTTON') e.title = name;
  }
  $('saveName').placeholder = words.saveName;
  // the third text of a help is for those who have only fingers; without one it is the same, and an empty one is left out
  const help = words.help.map(([what, how, byFinger = how]) => [what, keyless.matches ? byFinger : how]).filter(([, how]) => how);
  $('help').replaceChildren(...help.map(([what, how]) => make('div', {}, make('dt', { textContent: what }), make('dd', { textContent: how }))));
  const other = lang === 'uk' ? 'en' : 'uk';
  $('bLang').textContent = { en: 'English', uk: 'Українська' }[other];
  $('bLang').lang = other;
  namePractice();
  repaint();
  layout();
}
onClick('bLang', () => {
  const other = lang === 'uk' ? 'en' : 'uk';
  store.set('lang', other);
  speak(other);
});
