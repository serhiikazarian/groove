/* Every word on the page, in both languages. The owner writes the Ukrainian ones, and their colloquial tone is on purpose. */
import { store } from './storage.js';

const WORDS = {
  en: {
    title: 'Kolorytm', version: 'Version', renew: 'Update to', clear: 'Clear', patterns: 'Patterns', dice: 'Surprise me', undo: 'Undo', redo: 'Redo', more: 'More', add: 'Add a shape', shape: 'Chosen shape', sound: 'Sound',
    stepsWord: 'Steps', counts1: { one: 'count', other: 'counts' }, tuplets: { 3: 'Triplet', 5: 'Quintuplet', 6: 'Sextuplet', 7: 'Septuplet' }, to: ' to ', aBar: 'the whole bar', aLoop: 'the loop', most: 'at most', bars1: { other: 'bars' }, quarters1: { other: 'quarter notes' }, dotted1: { other: 'dotted quarters' },
    lengths: ['whole', 'half', 'quarter', 'eighth', 'sixteenth', 'thirty-second', 'sixty-fourth'], areNotes: (k, i, dot) => `${k} ${dot ? 'dotted ' : ''}${words.lengths[i]} note${k === 1 ? '' : 's'}`, someNotes: (k, i) => words.areNotes(k, i), aNote: (i, dot) => `${dot ? 'a dotted' : i === 3 ? 'an' : 'a'} ${words.lengths[i]} note`,
    theNote: (i, dot) => dot ? `Dotted ${words.lengths[i]}: three\u00a0${words.lengths[i + 1]}\u00a0notes` : words.lengths[i][0].toUpperCase() + words.lengths[i].slice(1) + ' note',
    hits1: { one: 'hit', other: 'hits' }, metre: 'metre', top: 'Upper number', bottom: 'Lower number', main: 'Main metre', solo: 'Metre of this shape', beatAt: (i, on) => `Count ${i}${on ? ', support' : ''}`, fixed: ['The first beat is strong already', 'No two strong beats side by side'], fine: 'Fine-tune',
    volume: 'Volume', swing: 'Swing', walk: 'Drift', walkEvery: 'Loops between drifts', walkPer: { one: 'every', other: 'every' }, end: 'End of the track', steps1: { one: 'step', other: 'steps' }, turns1: { one: 'loop', other: 'loops' }, earlier: 'Earlier', later: 'Later', allEarlier: 'All hits a step earlier', allLater: 'All hits a step later', evenly: 'Even out', mirror: 'Mirror', copy: 'Copy', remove: 'Remove',
    tap: 'Tap', play: 'Play', stop: 'Stop', tempo: 'Tempo, beats per minute', less: 'less', moreOf: 'more', ready: 'To start from', mine: 'Yours', save: 'Save this one', saveName: 'Name', saved: 'Saved', kept: 'The previous pattern is in Patterns', badLink: 'This link is damaged', noSound: 'No sound. Tap once more',
    silence: 'Silence', gapOff: 'No silence', gap: (a, b) => `${a} ${a > 1 ? 'loops' : 'loop'} on, ${b} off`, noSwing: 'Needs two steps to a count',
    practice: 'Practice', leadName: 'Count-in', climbName: 'Speeding up', leadOff: 'No count-in', lead: n => `Count-in: ${n > 1 ? 'two bars' : 'one bar'}`, climbOff: 'No speeding up', climb: (by, n) => `Tempo +${by} every ${n > 1 ? n + ' bars' : 'bar'}`, goalWord: 'up to', goal: 'Speed up to',
    free: 'Dragged hits may land between steps', take: 'Take it with you', link: 'Copy link', linked: 'Link copied', noCopy: 'The browser did not allow copying', noFile: 'The file was not saved',
    part: 'The full cycle is too long, so this is a part of it', how: 'How it works', mute: 'Mute', unmute: 'Unmute', drop: 'Delete', full: 'Six shapes is the limit', moreBar: 'Add a bar', lessBar: 'Remove the bar', noRoom: 'No room for another bar', noMore: 'No room for more', next: n => `Next would be ${n}, and there is room for`, noNext: 'Further on the steps and the bars do not agree',
    empty: 'Tap a dot\nto put a hit there', levels: ['empty', 'hit', 'accent', 'soft'], stepAt: (i, n, l) => `Step ${i} of ${n}: ${l}`,
    thud: 'thud', knock: 'knock', tick: 'tick', clack: 'clack', ding: 'ding', hiss: 'hiss',
    help: [['Tap a step', 'Nothing, hit, accent, soft. Slide along the steps to fill them all.'], ['Drag a hit', 'Hold Shift and the dot lands between steps.', 'Moves it to another step.'], ['Height', 'The longer the gap, the higher the jump.'], ['Metre', 'Tap the signature beside a shape. Shift and a click on a stroke make that beat strong.', 'Tap the signature beside a shape. Hold a stroke to make that beat strong.'], ['Steps', 'Places for hits. Pull the end of a track.'], ['Drift', 'The hits slip ahead with every loop.'], ['Keys', 'Space: play. T: tap. ↑ ↓: tempo. 1–⁠6: mute. D: surprise me.', ''], ['No network', '', 'Add the page to your home screen.']],
  },
  uk: {
    title: 'Колоритм', version: 'Версія', renew: 'Оновити до', clear: 'Очистити', patterns: 'Ритми', dice: 'Навмання', undo: 'Скасувати', redo: 'Повернути', more: 'Більше', add: 'Додати фігуру', shape: 'Вибрана фігура', sound: 'Звук',
    stepsWord: 'Кроки', counts1: { one: 'долю', few: 'долі', many: 'долей', other: 'долі' }, tuplets: { 3: 'Тріоль', 5: 'Квінтоль', 6: 'Секстоль', 7: 'Септоль' }, to: ' на ', aBar: 'весь такт', aLoop: 'все коло', most: 'щонайбільше', bars1: { few: 'такти' }, quarters1: { few: 'чверті' }, dotted1: { few: 'чверті з крапкою' },
    lengths: ['ціл', 'половинн', 'чверт', 'восьм', 'шістнадцят', 'тридцять друг', 'шістдесят четверт'], areNotes: (k, i, dot, one = 'а') => `${k} ${words.lengths[i]}${{ one: i === 2 ? 'ь' : one, few: 'і' }[plural(k)] || (i === 2 ? 'ей' : 'их')}${dot ? ' з крапкою' : ''}`, someNotes: (k, i) => words.areNotes(k, i, 0, 'у'), aNote: (i, dot) => words.lengths[i] + (i === 2 ? 'ь' : 'у') + (dot ? ' з крапкою' : ''),
    notes: ['Ціла', 'Половинна', 'Чверть', 'Вісімка', 'Шістнадцята', 'Тридцять друга'], threes: ['половинні', 'чверті', 'вісімки', 'шістнадцяті', 'тридцять другі'], theNote: (i, dot) => words.notes[i] + (dot ? ` ${i === 2 ? 'із' : 'з'}\u00a0крапкою: три\u00a0${words.threes[i]}` : ''),
    hits1: { one: 'удар', few: 'удари', many: 'ударів', other: 'удару' }, metre: 'розмір', top: 'Скільки долей у такті', bottom: 'Тривалість долі', main: 'Головний розмір', solo: 'Розмір цієї фігури', beatAt: (i, on) => `Доля ${i}${on ? ', опора' : ''}`, fixed: ['Перша доля й так сильна', 'Дві сильні долі поруч не стоять'], fine: 'Тонкощі',
    volume: 'Гучність', swing: 'Свінг', walk: 'Зсув', walkEvery: 'Кіл між зсувами', walkPer: { one: 'кожне', few: 'кожні', many: 'кожні', other: 'кожні' }, end: 'Кінець доріжки', steps1: { one: 'крок', few: 'кроки', many: 'кроків', other: 'кроку' }, turns1: { one: 'коло', few: 'кола', many: 'кіл', other: 'кола' }, earlier: 'Раніше', later: 'Пізніше', allEarlier: 'Усі удари на крок раніше', allLater: 'Усі удари на крок пізніше', evenly: 'Вирівняти', mirror: 'Віддзеркалити', copy: 'Копіювати', remove: 'Прибрати',
    tap: 'Тап', play: 'Грати', stop: 'Стоп', tempo: 'Темп, ударів на хвилину', less: 'менше', moreOf: 'більше', ready: 'З чого почати', mine: 'Твої', save: 'Зберегти цей', saveName: 'Назва', saved: 'Збережено', kept: 'Попередній ритм — у «Ритмах»', badLink: 'Посилання пошкоджене', noSound: 'Звуку немає. Тапни ще раз',
    silence: 'Тиша', gapOff: 'Без тиші', gap: (a, b) => `${a} ${a > 1 ? 'кола' : 'коло'} чути, ${b} ні`, noSwing: 'Треба два кроки на долю',
    practice: 'Для вправ', leadName: 'Відлік', climbName: 'Прискорення', leadOff: 'Без відліку', lead: n => `Відлік: ${n > 1 ? 'два такти' : 'один такт'}`, climbOff: 'Без прискорення', climb: (by, n) => `Темп +${by} ${n > 4 ? `кожні ${n} тактів` : n > 1 ? `кожні ${n} такти` : 'кожен такт'}`, goalWord: 'до', goal: 'До якого темпу прискорюватись',
    free: 'Перетягнуті удари можна ставити між кроками', take: 'Забрати із собою', link: 'Скопіювати посилання', linked: 'Посилання скопійовано', noCopy: 'Браузер не дозволив скопіювати', noFile: 'Файл не збережено',
    part: 'Повний цикл задовгий, тож це лише його частина', how: 'Як воно робе', mute: 'Вимкнути звук', unmute: 'Увімкнути звук', drop: 'Видалити', full: 'Більше шести фігур не можна', moreBar: 'Додати такт', lessBar: 'Прибрати такт', noRoom: 'Ще один такт не влізе', noMore: 'Більше не влізе', next: n => `Далі — ${n}, а влізе`, noNext: 'Далі кроки не збігаються з тактами',
    empty: 'Тапни крапку —\nбуде удар', levels: ['ніц', 'удар', 'сильний удар', 'химерний удар'], stepAt: (i, n, l) => `Крок ${i} з ${n}: ${l}`,
    thud: 'гуп', knock: 'стук', tick: 'тік', clack: 'цок', ding: 'дзінь', hiss: 'шурх',
    help: [['Тапни кроки', 'Ніц, удар, сильний, химерний. Проведи по кроках — заповниш усе.'], ['Потягни удар', 'Затисни Shift — крапка стане між кроками.', 'Стане на інший крок.'], ['Висота', 'Що довша пауза, то вищий стрибок.'], ['Розмір', 'Тапни дріб біля фігури. Тапни штришок із Shift — буде сильна доля.', 'Тапни дріб біля фігури. Притримай штришок — буде сильна доля.'], ['Кроки', 'Місця для ударів. Потягни кінець доріжки.'], ['Зсув', 'Удари щокола забігають наперед.'], ['Клавіші', 'Пробіл — грати, T — тап, ↑ ↓ — темп, 1–⁠6 — вимкнути фігуру, D — навмання.', ''], ['Без мережі', '', 'Додай сторінку на головний екран.']],
  },
};

export let lang = [store.get('lang'), navigator.languages?.some(l => /^uk/i.test(l)) ? 'uk' : 'en'].find(l => ['uk', 'en'].includes(l));
export let words = WORDS[lang];
export function speakIn(language) {
  lang = language;
  words = WORDS[language];
}

// these two are slow to build, so each is built once
const numbers = {}, plurals = {};
/** A number as it is written in this language. */
export const formatted = (n, digits) => (numbers[lang + digits] ??= new Intl.NumberFormat(lang, { maximumFractionDigits: digits })).format(n);
export const plural = n => (plurals[lang] ??= new Intl.PluralRules(lang)).select(n);
/** A number with its word: 1 step, 5 steps. */
export const say = (n, forms) => `${n} ${forms[plural(n)]}`;
/** A limit, a number and the name of its forms: at most 32 steps. */
export const atMost = ([most, unit]) => `${words.most} ${say(most, words[unit])}`;
