# Kolorytm

A visual polyrhythmic sequencer that also works as a metronome.

Each rhythm is a shape that bounces along its own strip of floor. Every landing is a hit, and the longer the wait for the next one, the higher the jump. You can see how a pattern is built and where several rhythms part and meet, with no notation to read.

**[Open Kolorytm](https://serhiikazarian.github.io/groove/)** in any modern browser. There is nothing to install. It is one file, `index.html`, and a downloaded copy works offline.

*Kolorytm* (Колоритм) is made of two Ukrainian words, *kolo*, "circle", and *rytm*, "rhythm", and it sounds close to *koloryt*, "colour". In the Ukrainian version *kolo* is also the word for a loop.

## Making a pattern

A pattern has up to six shapes, each with its own sound and up to 32 steps. You edit the hits right under the arches.

| | |
|---|---|
| Tap a step | nothing → hit → accent → soft |
| Drag a hit | moves it; hold Shift to land between steps |
| Tap a shape's name | chooses it; its settings are below |
| **beats** | how many fit in the loop. Any number of hits in the same time makes a polyrhythm (3 against 4) |
| **division** | how many steps make a beat. Equal steps in loops of different length make a polymeter (7/16 over 4/4) |
| **Fine-tune** | volume, swing, shifting, mirroring, and **Drift**: the pattern slips ahead by itself every few loops, as in Reich's *Clapping Music* |

Each loop is a bar, so every shape shows its own time signature, such as 4/4, 6/8 or 9/8. The count above it has the strong beat big, the relatively strong one bold and the weak ones pale. In uneven metres the grouping, such as 2+2+2+3, follows the hits.

The line under the board says when all the shapes meet again.

To start from something ready, open **Patterns**. It has three on four, the 3–2 son clave, the Armenian dances Tamzara and Daldala, the Ukrainian kolomyika and others. **Surprise me** makes up a new pattern.

Your own patterns are saved in the browser. Under ⋯ you can export one as MIDI or WAV, or copy a link that holds all of it.

## Practising with it

| | |
|---|---|
| Space | start and stop |
| T | tap the tempo |
| **Silence** (in ⋯) | the sound drops out for some loops while the shapes keep bouncing, to test your own time |

Everything works from the keyboard: Tab reaches each row of steps, arrows move along it, Enter changes a step. The interface is in English and Ukrainian.

## Changing it

Everything is plain JavaScript in `index.html`. The first script (`id="core"`) is the timing maths, the sounds and the presets, and it touches nothing on the page. The second draws and plays. To add a rhythm, add a line to `PRESETS`: `2` is an accent, `1` a hit, `3` a soft hit, `0` nothing.

```bash
node test/core.test.cjs
```

```bash
node test/browser.test.cjs
```

The second test needs Playwright with Chromium. Decisions, code layout and known limits are in `HANDOFF.md`.

## Licence

The code is under the MIT licence (`LICENSE`). The typeface embedded in the page, [Jost](https://github.com/indestructible-type/Jost), is not part of that: it is under the SIL Open Font License (`font/OFL.txt`).
