/* What is kept between visits, and patterns that come by a link. Nothing of the user's is lost without a word. */
import { PRESETS } from '../music/ready.js';
import { cleanGroove, opened, pack, unpack } from '../music/pattern.js';
import { store } from '../page/storage.js';
import { toast } from '../page/toast.js';
import { words } from '../page/words.js';
import { START, nameOf, pattern, setPattern } from '../state/state.js';
import { past } from './editing.js';

const clean = g => opened(cleanGroove(g));
/** The saved patterns, read afresh every time: another tab may have changed them. */
export function savedPatterns() {
  const all = store.get('mine');
  return Array.isArray(all) ? all.filter(m => m?.groove) : [];
}

/** The pattern in the address, if there is one, or null if it cannot be read. It is taken out of the address, so that it does not come back after changes. */
export function fromAddress() {
  const [, link] = location.hash.match(/^#g=([\w-]*)/) || [];
  if (link == null) return;
  history.replaceState(null, '', location.pathname + location.search);
  try { return opened(unpack(link)); } catch { return null; }
}
/* A pattern from a link is a guest. The tab remembers it, and the one that was there stays in storage. Only the first change to the guest takes its place, and then the old one goes to the saved ones. */
const GUEST = 'kolo.link';
let guest = null;
export function welcome(g) {
  guest = JSON.stringify(g);
  try { sessionStorage.setItem(GUEST, guest); } catch {}
}
function guestOfThisTab() {
  try {
    const g = JSON.parse(sessionStorage.getItem(GUEST));
    return g && clean(g);
  } catch {}
}
export function remember() {
  if (guest) {
    const now = JSON.stringify(pattern);
    if (now === guest) return welcome(pattern);
    try { sessionStorage.removeItem(GUEST); } catch {}
    const old = store.get('now');
    guest = null;
    if (old) keepOld(old);
  }
  store.set('now', pattern);
}
/** The pattern that the guest takes the place of, if it is not one that can be had again anyway. */
function keepOld(old) {
  const linkOf = g => pack(clean(g)), link = linkOf(old), mine = savedPatterns();
  const known = [START, ...PRESETS, ...mine.map(m => m.groove)].some(g => linkOf(g) === link);
  if (!known && store.set('mine', [...mine, { name: nameOf(cleanGroove(old)), groove: cleanGroove(old) }])) toast(words.kept);
}

/** The first pattern of a visit: from a link, or the last one, or the one that everybody begins with. False if there was a link and it is damaged. */
export function recall() {
  const own = store.get('now'), link = fromAddress(), sent = link || guestOfThisTab();
  if (sent) welcome(sent);
  setPattern(sent || clean(own ?? START));
  if (sent && own) past.push([JSON.stringify(clean(own)), 0]);      // Undo brings back what a link has taken the place of
  return link !== null;
}
