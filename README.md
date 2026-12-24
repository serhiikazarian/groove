# Kolorytm

Visual polyrhythmic sequencer that also works as a metronome.

Each rhythm is a shape that bounces along its own strip of floor. Every landing is a hit, and the longer the wait for the next one, the higher the jump. You can see how a pattern is built and where several rhythms part and meet, with no notation to read.

**[Open Kolorytm](https://serhiikazarian.github.io/groove/)** in any modern browser. There is nothing to install. After the first visit it opens at once, without a network too, and a phone can keep it on the home screen. The page itself is one file, and the copy beside each [release](https://github.com/serhiikazarian/groove/releases) works offline.

*Kolorytm* (Колоритм) is made of two Ukrainian words, *kolo*, "circle", and *rytm*, "rhythm", and it sounds close to *koloryt*, "colour". In the Ukrainian version *kolo* is also the word for a loop.

## Making a pattern

A pattern has up to six shapes, each with its own sound and up to 32 steps. You edit the hits right under the arches.

| | |
|---|---|
| Tap a step | nothing → hit → accent → soft |
| Slide along empty steps | fills them with hits |
| Drag a hit | moves it; hold Shift to land between steps |
| Tap a shape's name | chooses it; its settings are below. On a computer it also opens the six sounds; on a phone, the button above Play does |
| Pull the knob at the end of a track, seen when the pointer is near | makes it longer or shorter by whole steps, and its metre follows: 4/4 and a sixteenth are 17/16. A triplet or a quintuplet keeps its steps when it gets shorter: three in 4/4, in 3/4, in 2/4. Arrow keys do it too |
| **Add a shape** | puts a new one at the bottom, and it plays at once. A thud leads the metre from there too |
| **steps** | into how many equal parts the bar is cut. Rest on it for a second to see what one part is: eighths, a triplet, a quintuplet. A new step is empty: tap it. Another number of them in the same bar makes a polyrhythm (3 against 4) |
| Tap a time signature | opens a window where it is chosen. The one beside the thud is the main metre, for all shapes that share it; any other, or every one if there is no thud, is for its shape alone. Bars of different metres make a polymeter (7/16 over 4/4) |
| **Fine-tune** | volume, swing, shifting, spreading the hits evenly (three over 8 steps become 3+3+2), mirroring, copying the shape, and **Drift**: the pattern slips ahead by itself every few loops, as in Reich's *Clapping Music* |

Each loop is a bar, so every shape has its own time signature, such as 4/4, 6/8 or 9/8. The main one stands beside the thud: a shape in another metre always shows it, any other only while it is chosen. Without a thud all shapes are equal: each shows its own signature and count, and changes itself alone; the tempo then counts the metre most of them play, in a draw that of the lowest sound. The one you are about to change is light. The count has the strong beat largest, the relatively strong one bold and the weak ones a little paler.

In the metre window, tap a ready time signature, or use + and − for any other. Both numbers can be typed too: 13/20 is thirteen steps, five to a beat. The strokes above the arches are the beats: hold Shift and click one to make it strong and give it a number (on a phone, press it for half a second), and 2+2+3 becomes 3+2+2. The speed stays the same, an eighth is as long as before, and hits you have placed stay where they sound. A shape with hits on the beats only goes with the beats: four even hits of 4/4 become 1, 4, 7 and 10 of 12/8. Only the number of the tempo may change: it counts the beat of the main metre, and the note beside it says which: a half in 2/2, a dotted quarter in 6/8, 9/8 and 12/8, an eighth in uneven metres such as 5/8, 7/8 and 10/8, and a quarter in uneven sixteenths such as 7/16 and 17/16. For a polymeter, choose a shape, tap its signature and take another; the same one as beside the thud brings it back.

**Add a bar** in the same window makes the metre change as the music goes on, 4/4 and then 7/8, up to four bars. Beside the thud this is for all shapes that share its metre, beside another shape for that one alone. Every bar has its signature. Tap a signature to change that bar; steps are counted for the bar you have chosen, the one whose floor has the colour of the shape.

While Silence is on, the line under the board says how many loops are heard and how many are not. While the tempo is set to rise, it says by how much, how often and up to what.

To start from something ready, open **Patterns**. It has a plain metronome, a triplet against four beats, the 3–2 son clave, the Armenian dances Tamzara and Daldala, the Ukrainian kolomyika and others. **Surprise me** makes up a new pattern.

Your own patterns are saved in the browser. Under ⋯ you can export one as MIDI or WAV, or copy a link that holds all of it.

## Practising with it

| | |
|---|---|
| Space | start and stop |
| T | tap the tempo |
| **Count-in** (in ⋯) | one or two bars are counted before the start, in the main metre and with its strong beats |
| **Silence** (in ⋯) | the sound drops out for some loops of the main metre while the shapes keep bouncing, to test your own time |
| **Speeding up** (in ⋯) | the tempo rises by so much every so many bars, up to the one you set. The pattern's own tempo comes back when you stop |

Everything works from the keyboard: Tab reaches each row of steps, arrows move along it, Enter changes a step. The interface is in English and Ukrainian.

## Changing it

Everything is plain JavaScript in `src`, in parts: the maths of rhythm (`music`), the sounds, the player, the drawing, the controls. Each uses only what lies under it. To add a rhythm, add a line to `PRESETS` in `src/music/ready.js`: `2` is an accent, `1` a hit, `3` a soft hit, `0` nothing.

```bash
node tools/build.cjs          # puts the page together: index.html
```

```bash
node test/core.test.cjs
node test/theory.test.cjs
```

```bash
node test/browser.test.cjs
```

The last one needs Playwright with Chromium. Decisions, code layout and known limits are in `HANDOFF.md`.

## Licence

The code is under the MIT licence (`LICENSE`). The typeface embedded in the page, [Jost](https://github.com/indestructible-type/Jost), is not part of that: it is under the SIL Open Font License (`font/OFL.txt`).
