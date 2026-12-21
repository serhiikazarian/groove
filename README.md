# Коло · Kolo

A quirky visual metronome. Each rhythm is a shape that bounces along its own strip of floor. Every landing is a hit, and the longer the wait for the next one, the higher the jump.

It is one file, `index.html`. Open it in any modern browser; it needs no installation, build or network.

## Playing with it

| | |
|---|---|
| Tap a step | nothing → hit → accent → soft |
| Drag a hit | moves it; hold Shift to land between steps |
| Tap a shape's name | chooses it; its settings are below |
| **beats per loop** | any number of hits in the same time: a polyrhythm (3 against 4) |
| **steps per beat** | equal steps, loops of different length: a polymeter (7/16 over 4/4) |
| **Fine-tune** | volume, swing, shifting, mirroring, and **Drift**: the pattern slips ahead by itself every few loops, as in Reich's *Clapping Music* |
| **Silence** (in ⋯) | the sound drops out for some loops while the shapes keep bouncing, to test your own time |
| Space, T | start and stop, tap tempo |

Everything works from the keyboard: Tab reaches each row of steps, arrows move along it, Enter changes a step.

The line under the board says when all the shapes meet again.

Patterns stay in the browser. MIDI, WAV and a link that holds the whole pattern are under ⋯. The interface is in Ukrainian and English.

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
