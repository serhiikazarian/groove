/* Patterns to start from, and the dice. Where their metres and rhythms come from is in HANDOFF.md. */
import { SOUNDS, even } from './shape.js';
import { settle } from './metre.js';
import { cleanShape } from './clean-shape.js';
import { thudFirst } from './main-metre.js';

/** A loop so many beats long. */
export const turn = (snd, hits, beats, more) => ({ snd, hits, beats, ...more });
/** A loop of steps that go so many to a beat. */
export const step = (snd, hits, div, more) => ({ snd, hits, beats: hits.length / div, ...more });

export const PRESETS = [
  { uk: 'Метроном', en: 'Metronome', bpm: 100, shapes: [turn('tick', '2111', 4)] },
  { uk: 'Тріоль', en: 'Triplet', bpm: 96, shapes: [turn('knock', '2111', 4), turn('tick', '211', 4)] },
  { uk: 'Квінтоль', en: 'Quintuplet', bpm: 84, shapes: [turn('knock', '2111', 4), turn('thud', '21111', 4)] },
  { uk: 'Драбина', en: 'Ladder', bpm: 66, shapes: [turn('thud', '21', 4), turn('tick', '211', 4), turn('knock', '2111', 4), turn('clack', '21111', 4), turn('ding', '211111', 4)] },
  { uk: 'Тресильйо', en: 'Tresillo', bpm: 100, shapes: [turn('thud', '20010010', 4), turn('knock', '2111', 4), turn('hiss', '1313131313131313', 4, { vol: 60 })] },
  { uk: 'Клаве сон', en: 'Son clave', bpm: 100, shapes: [turn('clack', '1001001000101000', 4), turn('thud', '2111', 4, { vol: 65 })] },
  { uk: 'Бембе', en: 'Bembé', bpm: 104, shapes: [turn('ding', '101011010101', 4, { metre: { groups: [3, 3, 3, 3], per: 3 } }), turn('thud', '2111', 4), turn('clack', '211', 4, { vol: 50 })] },
  { uk: 'Мендіані', en: 'Mendiani', bpm: 120, shapes: [turn('thud', '011000000011', 4, { metre: { groups: [3, 3, 3, 3], per: 3 } }), turn('knock', '101003001010', 4), turn('clack', '100001100001', 4, { vol: 55 }), turn('ding', '101101101101', 4, { vol: 40 })] },
  { uk: 'Шаабі', en: 'Chaabi', bpm: 108, shapes: [turn('thud', '000010000010', 4, { metre: { groups: [3, 3, 3, 3], per: 3 } }), turn('knock', '001000010000', 4), turn('clack', '2111', 4, { vol: 45 })] },
  { uk: 'Ван-дроп', en: 'One drop', bpm: 130, shapes: [turn('thud', '0020', 4), turn('knock', '0010', 4), turn('clack', '0101', 4, { vol: 60 }), turn('hiss', '13131313', 4, { vol: 50, swing: 1 / 3 })] },
  { uk: 'Самба-регі', en: 'Samba-reggae', bpm: 96, shapes: [turn('thud', '02', 2), turn('knock', '10', 2, { vol: 65 }), turn('hiss', '33133313', 2, { vol: 60 })] },
  { uk: 'Джурджуна', en: 'Jurjuna', bpm: 132, shapes: [step('thud', '2001010100', 2), step('tick', '1331313133', 2, { vol: 55 })] },
  { uk: 'Тамзара', en: 'Tamzara', bpm: 100, shapes: [step('thud', '201010220', 2), step('tick', '131313113', 2, { vol: 55 })] },
  { uk: 'Далдала', en: 'Daldala', bpm: 112, shapes: [step('knock', '20110', 2), step('thud', '20100', 2), step('tick', '13133', 2, { vol: 55 })] },
  { uk: 'Коломийка', en: 'Kolomyika', bpm: 116, shapes: [turn('clack', '2111211121112010', 8, { metre: { groups: [2], per: 1 } }), turn('thud', '2121', 8, { metre: { groups: [2], per: 1 } })] },
  { uk: 'Гантер-дро', en: 'Hanter-dro', bpm: 92, shapes: [step('thud', '211010', 2), step('clack', '101110101010', 4, { vol: 55 })] },
  { uk: 'Французький марш', en: 'French march', bpm: 132, shapes: [step('knock', '11112000', 2, { metre: { groups: [1, 1], per: .5 } }), step('thud', '11', .5, { metre: { groups: [1, 1], per: .5 } })] },
  { uk: 'Сім шістнадцятих', en: 'Seven sixteenths', bpm: 100, shapes: [step('thud', '2001010', 4), step('hiss', '1331313', 4, { vol: 65 }), step('knock', '1000100010001000', 4, { vol: 30, own: true })] },
  { uk: 'Сімнадцять шістнадцятих', en: 'Seventeen sixteenths', bpm: 112, shapes: [step('thud', '20010010001001000', 4), step('knock', '00000000001000000', 4), step('ding', '1000100010001000', 4, { vol: 15, own: true })] },
  { uk: 'Тринадцять двадцятих', en: 'Thirteen twentieths', bpm: 76, shapes: [step('clack', '2010020100201', 5), step('thud', '2000010000100', 5), step('tick', '10000100001000010000', 5, { vol: 30, own: true })] },
  { uk: 'Кульгавий', en: 'The limp', bpm: 82, shapes: [turn('hiss', '10010100101001010010', 4), turn('knock', '0101', 4), turn('thud', '2000000100100000', 4, { nudge: { 7: .3, 10: -.25 } })] },
  { uk: 'Удвох за Райхом', en: 'After Reich', bpm: 162, shapes: [step('clack', '111011010110', 2, { metre: { groups: [3, 3, 3, 3], per: 2 } }), step('knock', '111011010110', 2, { walk: 1, every: 8, metre: { groups: [3, 3, 3, 3], per: 2 } })] },
  { uk: 'Майже разом', en: 'Almost together', bpm: 72, shapes: [turn('tick', '2111111111111111', 4), turn('clack', '211111111111111', 4)] },
].map(p => ({ ...p, shapes: thudFirst(settle(p.shapes.map(cleanShape))) }));

/** A throw of the dice, with taste: one steady shape and one to three that argue with it. One of them is always the thud (the owner's choice). */
export function dice(rnd = Math.random) {
  const pick = list => list[Math.floor(rnd() * list.length)];
  const more = pick([1, 2, 2, 3]), bag = SOUNDS.slice(1).sort(() => rnd() - .5);
  bag.splice(5 - Math.floor(rnd() * (more + 1)), 0, 'thud');      // so that it is among those that are taken
  const beats = pick([4, 4, 4, 3, 5, 7]), shapes = [turn(bag.pop(), even(beats, beats), beats, { vol: 65 })];
  for (let i = 0; i < more; i++) shapes.push(rival(beats, bag, rnd, pick));
  return thudFirst(settle(shapes.map(cleanShape)));
}
/** A shape that argues with a steady one: other steps in the same bar, a bar of another length, or sixteenths off the beat. */
function rival(beats, bag, rnd, pick) {
  const kind = rnd(), snd = bag.pop();
  if (kind < .4) {
    const k = pick([2, 3, 5, 6, 7].filter(v => v !== beats));
    return turn(snd, even(k, k), beats);
  }
  if (kind < .75) {
    const n = pick([5, 7, 9, 11, 13]), k = pick([2, 3, 4, 5].filter(v => v < n));
    return step(snd, even(k, n), n > 5 ? pick([4, 4, 4, 5]) : 4, { own: true });
  }
  const n = beats * 4, k = pick([3, 5, 7, 9].filter(v => v < n)), hits = even(k, n), late = snd === 'thud' ? 0 : Math.floor(rnd() * n);
  return turn(snd, hits.slice(late) + hits.slice(0, late), beats, rnd() < .4 ? { swing: 1 / 6 } : {});
}
