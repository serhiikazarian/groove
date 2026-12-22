# Kolorytm: handoff

Everything needed to carry on in a new project. How to use the page is in `README.md`.

## Where it stands

The current version is at the top of `CHANGELOG.md`. It is complete: no feature is half-built and no code is left over from earlier versions. It lives at <https://serhiikazarian.github.io/groove/>, served from `main` by GitHub Pages. A push to `main` is online in a minute or two.

| File | What it is |
|---|---|
| `index.html` | The whole thing: styles, page, maths, sound, drawing, words, embedded font |
| `test/core.test.cjs` | Timing maths, presets, links, WAV, weight of the page. Needs only Node |
| `test/browser.test.cjs` | Uses the page like a person: mouse, keyboard, touch, playback, files, screen sizes. Only the essentials. Needs Playwright with Chromium; takes about six seconds. `ENGINE=webkit` or `ENGINE=firefox` tries it as Safari or Firefox; GitHub runs Chrome's and Safari's |
| `CLAUDE.md` | How to work here: tests, shipping, several sessions at once |
| `CHANGELOG.md` | Versions and what changed. The newest one becomes the release on GitHub |
| `tools/release.sh` | Makes that release. Run by GitHub after the tests pass on `main` |
| `LICENSE` | MIT, for the code |
| `font/OFL.txt` | Licence of the typeface, Jost. It must travel with the font, and stays out of the top folder so that GitHub does not take it for the licence of the whole project |

## What was decided, and why

- **A quirky metronome, not a drummer simulator.** No drum kit, no samples, no mixer.
- **The name is Колоритм, in English Kolorytm.** Up to 1.06 it was Коло, Kolo. The old name stays in the storage keys (`kolo.`) and in `window.kolo`, which the tests use: renaming the keys would lose people's saved patterns. In Ukrainian the word *коло* still means a loop.
- **A web page in one file.** No app, account, build step or network. It works offline.
- **Shapes bounce, they do not roll.** The first version had polygons rolling along a line. It was too convoluted.
- **The picture is the score.** Each rhythm has its own floor, one loop long, and hits are edited right under the arches.
- **A longer gap is a higher jump.** Height grows with the square root of the gap, so short jumps stay visible.
- **A track is gone exactly where its loop ends.** It used to run on into a piece of the next loop, which read as more track to come.
- **No greetings or explanations on the screen.** Only the name stands beside the top buttons. How things work is told under ⋯, in as few words as possible. The owner found the longer lines of 1.10 convoluted: each says what to do or what one gets, without theory (no polyrhythm, polymeter or relatively strong beats; those are in `README.md`).
- **Drift is shown quietly.** Once a hit has sounded for the last time in one place, its mark slides to the next, so a mark ahead of the shape is always where it will land. The bar by the name takes one step a loop until the next move. Rings, coloured trails, a bar that crept all the time and a demonstration when Drift was set were tried in 1.02, and the owner found them overdone.
- **The first beat starts clean.** Nothing is drawn before it: no fade of the floor, no shape fading in. Only the end of a loop is soft.
- **Mirror turns round what is seen.** While a drifting shape plays, that is the pattern where drift has brought it, not as it was written.
- **Every shape has its own time signature.** Its loop is its bar; one signature for the whole board would be untrue in a polymeter. The count is written once for shapes that share it. Until one is chosen by hand, `metreOf` works it out from the length and, where the numbers alone cannot tell (3/4 or 6/8, 5/4 or 3+2+2+3 over 8), from the hits of all shapes with that loop. The count and its lines are never missing: they used to be drawn only for whole beats and vanished at 13 steps, which looked like a fault.
- **One beat for the whole board.** An eighth is equally long in every signature, so signatures can be compared. Up to 1.08 each shape decided alone whether its beat was a quarter or a dotted quarter, and 26/32 stood next to 15/16 while its loop was only a little over half as long. A length that is no whole number of notes on the common beat has no signature; then only the beats are counted.
- **Hits, steps, metre: nothing else sets a shape's time.** The third control used to be a number that meant beats per loop or steps per beat, with a switch between them. The owner, a musician, could not make it out after two explanations. Now the metre says how long the bar is, and steps cut it into equal parts. So steps never change the metre, and to go from 13/8 to 14/8 one changes the metre.
- **The metre window must be clear at a glance.** The owner could not make out the first one, in 1.09: four plus and minus buttons, "all shapes / this one" without a subject, and two buttons, *supports under hits* and *hits on supports*, that nobody could tell apart. Now it has ready signatures in the same buttons as beside the shapes, one stepper with the signature in it (+ and − change the upper number; both can be typed), one switch that is a whole sentence, and the bridge. The two buttons are gone: a newly chosen metre takes its supports from the hits by itself. Do not bring any of this back.
- **The bridge.** The arches are the groups and stand on supports (*опори*, the owner's word for strong beats). The numbers that can be tapped are raised keys, and a support presses its key down; numbers that cannot be are flat. No two supports stand side by side: a new one pushes its neighbours along, so one tap turns 2+2+3 into 3+2+2 and 3+3+3 into 2+2+2+3.
- **The window covers nothing it belongs to.** In a wide window it stands to the right of the signatures and above the controls, so all signatures are seen changing.
- **Text may be larger than we set it.** The owner's browser seems to have a smallest font size of 18 (Safari has that setting), and in 1.09 names ran under the signatures. The column beside the floor is as wide as its longest words, measured in `layout`; on a phone the number of steps gives way first. To see it so: Chromium with `--blink-settings=minimumFontSize=18`.
- **Choosing a metre never changes the speed or loses hits.** Hits placed by hand stay where they sound in their bar; a plain row takes the pulse of the new metre; a polyrhythm keeps its steps and spreads over the new bar. All changes start from the pattern as it was when the window opened, so 9/8 → 7/8 → 9/8 brings back everything. The switch *One metre for all shapes* is on when the shapes already share one; switching it off gives the others back what they had.
- **A signature is written on a slant, in a button of its own.** The owner drew it: one number upper left, a long stroke, the other lower right. The button is always as wide as 15/16 needs, so nothing moves when 4/4 becomes 13/16, and it opens the window of the metre for its shape. The one among the controls is as large as the numbers of hits and steps and has an arrow; up to 1.10 it was small, with a tiny bridge beside it, and the owner could not make it out.
- **Things to press have depth, music is flat.** Buttons are raised, fields are wells, open and pressed ones sink; light falls from above and words are set into the surface. All of it comes from the `--shadow-*` and `--emboss` variables, after the owner's Recorder Design System. No outlines. Shapes, arches and supports stay flat, like Bauhaus.
- **Few controls in sight.** Hits, steps, metre, sound, tempo. The rest is behind Fine-tune and ⋯.
- **Colour is never the only sign.** Each sound also has its own outline, and hits differ by size and fill.
- **Look:** flat Bauhaus shapes, warm light and dark grounds, Jost. **Words:** plain, Ukrainian and English equal.
- **The icon is Ararat as seen from Armenia:** Little Ararat on the left, Great Ararat on the right, the sun going down between them. Do not mirror it.

## How the code is laid out

The first script, `id="core"`, is pure arithmetic and sound synthesis and never touches the page. The second is the interface, in this order: words, state and undo, sound and time, the board, touching the board, controls, the metre by hand, painting, keys.

A shape is:

```js
{ snd: 'thud', hits: '20010010', nudge: { 3: 0.2 }, beats: 4, swing: 0, walk: 0, every: 1, vol: 80, mute: false, metre: { groups: [3, 3, 2], per: 2 } }
```

- `hits` has one digit per step: `0` nothing, `1` hit, `2` accent, `3` soft.
- `nudge` moves a hit off its step, in steps.
- `beats` is the length of the loop and need not be whole: 7/8 is 3.5. Patterns saved up to 1.08 may have `by: 'step'` and `div`, steps to a beat, instead; `cleanShape` turns them into `beats`.
- `metre` is there only if chosen by hand: how the counts are grouped, and how many counts make a beat. `inMetre` moves a shape into another metre, `prop` puts up or takes away a support.
- `walk` and `every` are Drift: so many steps ahead, every so many loops. In the code a loop is called a *turn*.

Rules worth keeping:

1. **Every change goes through `edit(key, fn)`.** That is what makes it undoable, checked, saved and drawn.
2. **Beats are computed from the loop number, never added up,** so timing cannot wander. `hitsBetween` drives sound, MIDI and WAV; `jumps` drives the picture, and `seats` says where the marks of a drifting shape are. All of them ask `loopAt` which loop a beat is in and `shiftAt` how far drift has got; do not work either out anywhere else. Tests hold them together.
3. **Anything from a link or from storage passes through `cleanGroove`.**
4. **Every word is in `WORDS`, in both languages.** A test catches gaps.
5. **Both canvases are decoration.** The buttons in `#lanes` do the work, for mouse, keys and screen readers.
6. **The format of `pack` / `unpack` is public.** Links people have sent depend on it, so extend it only at the end of a row.
7. **The page is shown once, whole.** It stays hidden until the font is in and everything is drawn (`start`, class `ready`), so nothing jumps while loading. Do not show parts of it earlier.
8. **When playing starts, `pump` comes before any drawing,** or the first beat is late on a slow phone.
9. **Do not build `Intl` formatters or icons on every change.** They were most of the cost of an edit.
10. **What comes from storage may be damaged.** Read it so that the page opens anyway; the `opens` test tries it.
11. **Nothing moves under the hand.** Words that change with a number go through `wordFor`, which keeps room for the longest form. The `fit` test presses the main counters and looks for movement. A button that has nothing to do is dimmed, not hidden, and the scale of the heights (`longestJump`) counts neither drift nor swing, so they and Mirror leave the other shapes alone. A line whose length changes (`#meet`) is held at its start, not at its end. Hits, steps and length do change that scale: the longest jump on the board fills its strip.

The embedded font is Jost cut down to the letters listed in `unicode-range` and to weights 400–700. A bolder or lighter weight, or a new letter, needs a new cut from the original.

## Where the Armenian rhythms come from

Names, metres, groupings and accents are from the sources; the choice of sounds and the quiet layer are ours. The tempos are measured on two unaccompanied songs, so they are a singer's, not a rule for dancing.

- **Tamzara, 9/8, 2+2+2+3, accents on 7 and 8** (Թամզարա). Metre and grouping: [Karin Folk Group](https://karinfolk.am/en/dance/tamzara/) and Houshamadyan ([Palu](https://www.houshamadyan.org/mapottomanempire/vilayetdiyarbekir/palu/local-characteristics/dance-tamzara.html), where the stamps fall on 7 and 8). Bedros Alahaidoyan's score of the song has a short note on 7 and a long one on 8. Also danced by Pontic Greeks, Turks, Assyrians and Azerbaijanis.
- **Daldala, 5/8, 2+3** (Տալ տալա, in Western Armenian pronounced *dal dala*). A dance [from Karin, spread as far as Van](https://www.houshamadyan.org/mapottomanempire/vilayet-of-erzurum/kaza-of-erzurum/local-charachteristics/dance-daldala.html). The blue square is the rhythm of the words in the refrain of [Alahaidoyan's score](https://www.houshamadyan.org/mapottomanempire/vilayetdiyarbekir/palu/local-characteristics/song-and-dance.html): three bars of 2+1+2 and one of 2+3. In the verses the singer sometimes stretches or shortens a bar; the preset does not. Houshamadyan's page on the dance writes it as 5/4, Tom Bozigian as 5/8: the same five beats.
- **Jurjuna, 10/8, 3+2+2+3** was here before them. The grouping is confirmed by the [Society of Folk Dance Historians](https://www.sfdh.us/encyclopedia/international_folk_dance_rhythms_oakes.html).

## What a cloud session of Claude Code cannot do

Found the hard way in December 2026. Check before relying on it, since these limits change.

| Wall | Way round |
|---|---|
| Making or editing a release: 403 | GitHub does it, see Shipping in `CLAUDE.md`. The text of a release that is already out can be edited only by the owner, on the site |
| The repository's description, website and settings, GitHub Pages included: 403 | The owner does it once, on the site or with `gh` in a session on their own computer |
| `gh release`, `gh repo`, `gh pr` and the like are refused, and `gh auth status` calls a working sign-in invalid | `gh api repos/…` works |
| Deleting a branch: the connection is cut | Leave it, it does no harm. The owner can delete it on the site, under Branches |
| Safari's and Firefox's engines cannot be installed in the session | Push the branch, GitHub tests in Safari's |
| Websites outside a short list are closed. `serhiikazarian.github.io` is open in the Default environment; a new environment starts without it | The session asks to add the site, and the owner approves |
| The owner's computer is closed to cloud sessions, on purpose | Do not ask to open it. What needs that computer goes to a session started there |
| The session's machine is thrown away | Whatever is not pushed is lost |

## Moving to a new project

- Copy the whole repository, with both licences, `test/`, `tools/` and `.github/`. The page has no address written into it, but the notes in `CHANGELOG.md` and the texts here do.
- Two things only the owner can do, once: turn on GitHub Pages (Settings → Pages → Deploy from a branch → `main`, `/ (root)`), and fill in the description and website (the gear next to About).
- Tests and releases then work by themselves. The first push to `main` releases whatever version stands at the top of `CHANGELOG.md`.
- Shared links contain the page's address, and saved patterns stay with it (browser storage, keys starting with `kolo.`). After a move, old links work only while the old page stays up, and saved patterns do not follow.

## Known limits

- Tested in the engines of Chrome and Safari on a computer, and up to 1.02 in Firefox's; touch and files only in Chrome's, with simulated touch. **Not tried on a real iPhone or Android phone.**
- The sounds were checked as numbers, not by ear.
- The grouping of Kolomyika (4+4+6) comes from general knowledge and needs a musician's ear.
- On a phone, 16 steps or more make narrow targets. Hits can still be dragged or set with − and +.
- Five or six shapes, or a very low window, need scrolling.
- At most 6 shapes and 32 steps. MIDI stops at 10 minutes and WAV at 2 if the full cycle is longer.

## Not started

Ideas only, nobody has asked for them: installing to the home screen, moving saved patterns between devices, MIDI out to other instruments, a tempo that climbs while you practise.
