# Коло · Kolo

A quirky visual metronome. Each rhythm is a shape that rolls along a line, and every corner that touches the line is a hit. The hit lands exactly above its mark in the score.

It is one file, `index.html`. Open it in any modern browser; it needs no installation, build or network.

## Playing with it

| | |
|---|---|
| Tap a step, in the score or on the rim of the wheel | hit → accent → soft → nothing |
| Drag a hit | moves it; hold Shift to land between steps |
| Tap a shape's glyph | mutes it |
| **beats per turn** | any number of corners in the same time: a polyrhythm (3 against 4) |
| **steps per beat** | equal steps, turns of different length: a polymeter (7/16 over 4/4) |
| **Drift** | the pattern slips forward by itself every few turns, as in Reich's *Clapping Music* |
| **Silence** (in ⋯) | the sound drops out for some turns while the shapes keep rolling, to test your own time |
| Space, T | start and stop, tap tempo |

The line under the score says when all the shapes meet again.

Patterns stay in the browser. MIDI, WAV and a link that holds the whole pattern are under ⋯. The interface is in Ukrainian and English.

## Changing it

Everything is plain JavaScript in `index.html`. The first script (`id="core"`) is the timing maths, the sounds and the presets, and it touches nothing on the page. The second draws and plays. To add a rhythm, add a line to `PRESETS`: `2` is an accent, `1` a hit, `3` a soft hit, `0` nothing.

```bash
node test/core.test.cjs
```

The typeface is [Jost](https://github.com/indestructible-type/Jost), embedded under the SIL Open Font License (`OFL.txt`).
