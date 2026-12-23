# Kolorytm: handoff

Everything needed to carry on in a new project. How to use the page is in `README.md`.

## Where it stands

The current version is at the top of `CHANGELOG.md`. No feature is half-built. It lives at <https://serhiikazarian.github.io/groove/>, served by GitHub Pages. A push to `main` is online a few minutes later, once the tests pass (`publish` in `.github/workflows/tests.yml`). A commit that has passed on its branch is not tested again on `main` (`passed`, there); any other is tested in full first. Everything in the repository goes to the site except the tests, tools and notes.

| File | What it is |
|---|---|
| `index.html` | The whole thing: styles, page, maths, sound, drawing, words, embedded font |
| `sw.js`, `app/` | A copy for when there is no network; icons and names for the home screen; `link.png`, the picture messengers show for a link |
| `test/core.test.cjs` | Timing maths, presets, links, WAV, weight of the page. Needs only Node |
| `test/browser.test.cjs` | Uses the page like a person: mouse, keyboard, touch, playback, files, screen sizes. Needs Playwright with Chromium. `ENGINE=webkit` or `ENGINE=firefox` tries it as Safari or Firefox; GitHub runs Chrome's and Safari's |
| `CLAUDE.md` | How to work here: tests, shipping, several sessions at once |
| `CHANGELOG.md` | Versions and what changed. The newest one becomes the release on GitHub |
| `tools/release.sh` | Makes that release and adds the closing lines that are the same in all. Run by GitHub once the version is live |
| `LICENSE` | MIT, for the code |
| `font/OFL.txt` | Licence of the typeface, Jost. It must travel with the font, and stays out of the top folder so that GitHub does not take it for the licence of the whole project |

## What was decided, and why

**What it is**

- **A quirky metronome, not a drummer simulator.** No drum kit, samples or mixer.
- **The name is Колоритм, in English Kolorytm.** Up to 1.06 it was Коло, Kolo. The storage keys (`kolo.`) and `window.kolo`, which the tests use, keep the old name: new keys would lose people's saved patterns. In the Ukrainian texts *коло* still means a loop.
- **A web page in one file.** No account, build step or network. `sw.js` and `app/` only let the live page open offline and stand on the home screen (the owner's choice in December 2026); without them `index.html` works as before. `sw.js` always asks for the newest page first and shows its copy only after three seconds without an answer, so a release reaches everyone at once. On an iPhone the home screen version keeps its own saved patterns, apart from Safari's.
- **Few controls in sight:** steps, sound, tempo, and the metre by the count. The rest is behind Fine-tune and ⋯.
- **One way to do one thing.** Hits are set on the floor and nowhere else, the metre is opened from its signature. Up to 1.12 there was also a counter of hits, a second signature among the controls and the numbers of hits and steps under each name; the owner found that confusing. Do not bring them back. What the counter did, spreading hits evenly, is one button in Fine-tune, *Even out*: it takes the hits there are. Sliding along empty steps fills many at once.
- **On a phone the settings of the chosen shape are one row above Play,** always in sight: steps, sound, Fine-tune. Before 1.17 they were under the board, off the screen, and tapping a name seemed to do nothing. The sounds and Fine-tune open over the row, one at a time (`pickSound`, `showFine`), and `seeChosen` keeps the shape in sight. *Remove* moves beside *Copy* there. Held sideways, a phone has no height for it, and the row stays under the board.
- **Steps never touch hits.** A new step is an empty one at the end, a step less takes the last.
- **Few words.** Nothing on the screen explains itself except under ⋯, where each line says what to do or what one gets, without theory (no polyrhythm, polymeter or relatively strong beats; those are in `README.md`). Words are plain, Ukrainian and English equal.

- **The version stands at the bottom of the menu,** small and grey, so that it is not taken for a button (the owner's wish, 1.29). A test keeps it equal to the top of `CHANGELOG.md`.
- **Nothing of the user's is lost without a word.** A pattern from a link is a guest (`guest`, `remember`): the tab keeps it in `sessionStorage`, and the pattern in storage stays until the guest is changed. Then the old one goes to the saved ones, unless it is there or is a ready one. A deleted pattern leaves its place to *Undo* until the window closes.
- **What is for practice stands together under ⋯:** the count-in, Silence and the climbing tempo, one list each, all off at first (the owner approved a trial). They belong to the practice, not to the pattern: links, saved patterns, MIDI and WAV know nothing of them. Only the count-in is remembered between visits.
- **The count-in is the first bar of the large signature,** once or twice, every count of it, the strong beats louder (`countIn`). It is on beats below zero, so the pattern begins on beat 0 as always; `origin` is where the count begins. The shapes wait, for the first beat must start clean, and the count that is heard stands light on dark above the first floor.
- **The tempo climbs by whole bars of the main metre,** exactly on a bar line (`nextRise`, `riseUntil`). The number in the tempo is always the one that is heard. `S.bpm` stays the pattern's own, and Stop brings it back. A tempo set by hand is the pattern's own from then on, and the climb starts anew from it. When the metre changes on the way, the climb goes on from the tempo it has reached.
- **Silence is not remembered.** Left on from last time, it looked as if the sound were broken. While it is on, the line under the board says so, and counts in loops.
- **It must be true to music.** The owner's first rule: names, numbers and mechanisms follow real theory, or they go.
- **The line under the board is there only when it has something to say:** that Silence is on, or what to do with an empty shape. Up to 1.31 it said after how long everything repeats; the owner called that slop, for it helps nobody to play. Do not bring it back.
- **A new shape is empty** (`blank`), as long as the loops of the main metre and in eighths of it. Up to 1.31 it came with three or five even hits, which a musician had to clear away first.
- **A press outside an open window closes it and does nothing else,** the same for every window, by mouse and by finger. Up to 1.31 the press also changed the hit under it, and the tempo, the signatures and Undo kept the metre window open. Play is the one exception: it closes and plays, as stopping must never wait.
- **Swing never moves a count.** It makes the second of two steps late only where steps cut a count in two, four or eight (`swings`). Elsewhere the reason stands in place of the slider, and its value is kept for when the steps fit again. Straight is shown as 50%: up to 1.31 it said *off*, and the owner read that as *unavailable*. Up to 1.27 four steps in 4/4 had their second and fourth beats late. The empty steps stand late too (`stepTime`, the owner's choice, 1.40): up to 1.39 only the hits moved, and the grey dot left behind looked like a step too many. A single hit moved by hand still leaves its dot where the step is.

**The picture**

- **The picture is the score.** Each rhythm has its own floor, one loop long, and hits are edited right under the arches. Shapes bounce; rolling along a line was tried first and was too convoluted.
- **A longer gap is a higher jump.** Height grows with the square root of the gap, so short jumps stay visible.
- **Shapes in different metres share the short note, and it is seen:** a sixteenth of 4/4 stands right under a sixteenth of 17/16, and the 4/4 is drawn one sixteenth shorter (the owner's rule, 1.44: *the sixteenths must be common*). So the ready polymeters give both shapes steps of the same note, 17 and 16, 7 and 16, 13 and 20, and floors have one scale of time on every screen. 17/16 and 4/4 meet again after 16 bars of the one and 17 of the other. Up to 1.43 the 4/4 there had four steps, and on a phone a floor was stretched as soon as a step was under 22 px, so 16 steps came out as long as 17. Now only steps under 7 px are stretched.
- **A track is gone exactly where its loop ends.** Anything further reads as more track to come.
- **The first beat starts clean.** Nothing is drawn or faded in before it. Only the end of a loop is soft.
- **Drift is shown quietly.** Once a hit has sounded for the last time in one place, its mark slides to the next, so a mark ahead of the shape is always where it will land. By the name stand the word *зсув*, two supple angles that point to the left, the second smaller, like a wake, in the colour of the sound, and one stroke for every loop until the next move. They light up one after another towards the angles; the long one is the last loop. The angles draw together with every loop, pull back, and exactly on the move run to the left, one for every step of the move, up to four (`drawAngles`). Up to 1.29 it was a plain arrow; the owner asked for something more fluid and vibrant, and had the double angle of an old car badge, turned on its side, in mind. Bold and equal, they looked too much like that badge, so since 1.32 they are smaller, softer and unequal. Tapping it opens Fine-tune, where Drift is set. Up to 1.25 it was a thin bar without a word, and the owner asked what it was. Rings and trails were overdone.
- **Mirror turns round what is seen.** While a drifting shape plays, that is the pattern where drift has brought it.
- **Things to press have depth, music is flat.** Buttons are raised, fields are wells, open and pressed ones sink, no outlines. All of it comes from the `--shadow-*` and `--emboss` variables, after the owner's Recorder Design System. Shapes, arches and supports stay flat, like Bauhaus. Warm light and dark grounds, Jost.
- **Colour is never the only sign.** Each sound also has its own outline, and hits differ by size and fill.
- **The icon is Ararat as seen from Armenia:** Little Ararat on the left, Great Ararat on the right, the sun going down between them. Do not mirror it.
- **Text may be larger than we set it.** The owner's browser seems to have a smallest font size of 18 (Safari has that setting). The column beside the floor is measured in `layout`. To see it so: Chromium with `--blink-settings=minimumFontSize=18`.

**Metre**

- **Steps and metre: nothing else sets a shape's time.** The metre says how long the bar is, and steps cut it into equal parts. So steps never change the metre: to go from 13/8 to 14/8 one changes the metre.
- **Every shape has its own time signature.** Its loop is its bar, or a chain of up to four bars (below); the large one above speaks only for the shapes that share it, or it would be untrue in a polymeter. The count is written once for shapes that share it, and is never missing. Until a metre is chosen by hand, `metreOf` works it out from the length and, where the numbers alone cannot tell (3/4 or 6/8, 5/4 or 3+2+2+3 over 8), from the hits of all shapes with that loop.
- **One beat for the whole board.** An eighth is equally long in every signature, so they can be compared. A length that is no whole number of notes on the common beat has no signature; then only the beats are counted. This is rare: a dotted board, or more than 32 counts.
- **Choosing a metre never loses hits.** Hits placed by hand stay where they sound in their bar; a plain row takes the pulse of the new metre; a polyrhythm keeps its steps and spreads over the new bar. What a shorter bar has no room for is remembered, so 4/4 → 3/4 → 4/4 brings back everything, hits, strength, swing, along with what was changed on the way (`remetre`, 1.32). The memory, `was`, lies in the metre of the shape: Undo, a reload and a saved pattern keep it, a link does not. Changing the number of steps, *Even out*, *Mirror*, *Earlier* and *Later* make a new rhythm and begin it anew. Up to 1.31 it lasted only while the window was open.
- **A new metre keeps the speed, but for a hair.** When the tempo gets another note, its number goes to the nearest whole one, and the speed goes with it, usually by less than one part in a hundred: ♩ 88 becomes ♩. 59, which is ♩ 88.5. So what is shown is what sounds. `asked` in the state is the tempo set by hand and its note, and coming back to that note brings back exactly that tempo (`metred`).
- The window is opened from one of two places and does one thing: from the large signature it changes the main metre, from the small one the chosen shape alone. *Same as at the top* (`rejoin`) brings a shape back, just as it was if it left in the same visit. Up to 1.26 there was one switch, *One metre for all shapes*; the owner could not find the way to a single shape's metre, and the small signature vanished when the numbers became equal.
- **The tempo names the note it counts, and that is the beat of the large signature** (`beatNote`, 1.31). The owner's wish: the tempo must say exactly what is going on. The lower number names the beat: a half in 2/2, a quarter in 4/4, an eighth in 3/8 and 4/8. In 6, 9 and 12 grouped in threes it is a dotted note, a dotted half in 6/4 too, as in [Open Music Theory](https://viva.pressbooks.pub/openmusictheory/chapter/compound-meters-and-time-signatures/). Uneven eighths, 3+2+2+3, count eighths, and uneven sixteenths sixteenths, the only note their beats have in common; even groups, 8/8 as 2+2+2+2, make a quarter. 13/20 counts quarters: a twentieth cannot be drawn. A shape with a metre of its own changes nothing in it, and where the metre changes from bar to bar the first bar gives the note, as the mark at the head of a score. *Tap* counts the same note. Up to 1.30 other shapes had a say, and 2/2, 3/8, 5/8 and 7/16 were counted wrongly. Up to 1.14 there was no note, and 12/8 at 104 could be two different speeds. The number may change with the metre (♩ 96 becomes ♩. 64 or ♪ 192). The tempo in the state, `bpm`, still counts the beats a loop is measured in; `tempoNote` says what is shown, and only `tempo` and `setTempo` convert. Hits alone never change the note, or a tap on a step would change the number.
- **What a step is, is told by a hint** (`stepsAre`, 1.38, the owner's wish): under the number stands only the word *Steps*, and after a second under the pointer, or a long press on the word, a chip springs up in the colour of the shape. It names the note, and a tuplet by what it lasts: three steps in 4/4 are a triplet to the whole bar, six are triplets to a half note. 3, 5 and 7 have names; other tuplets are only counted. Screen readers get the same text with the field. Up to 1.37 the note stood there all the time. Where no note fits, it counts over the whole bar, in the note of the lower number: 8 steps to 10 eighth notes (the owner's choice, 1.41). Never reduce it: up to 1.40 this was *4 steps to 5 counts*, and neither number stood on the screen. Nor does it say *counts*: in 9/8 that could be an eighth or the beat of the tempo. Only where the lower number is no note one can draw, as in 13/20, are they counts. *Steps* was not renamed to *bars*: a bar has a metre of its own.
- **The page opens in one metre.** 4, 3 and 8 steps in one bar of 4/4 show what steps do. Up to 1.14 a third shape in 5/8 put a polyrhythm and a polymeter into the first picture.
- **A name never sounds like a metre the pattern is not in.** A number in a name is always the metre that stands large above, as in *Seven sixteenths*, and the other shapes there have `own`. So three and five even hits in a bar of 4/4 are *Triplet* and *Quintuplet*, Тріоль and Квінтоль (the owner's choice, 1.31): as *Five on four* and even *Five against four* the second was read as 5/4. Nothing with digits stands in the window of patterns, no signature under a card either: the owner's wish, 1.31 (they were there from 1.27 to 1.30; a screen reader still says the metre). The large signature shows it as soon as a pattern is opened. No digits in a name, number words are fine (the owner's rule, 1.28), and a rhythm that has a name of its own bears it.
- **The main metre changes only by choosing another.** A ready pattern, a throw of the dice and a loaded pattern get their metres written in (`settle`), so no edit of hits, steps or shapes makes the page guess anew.
- **Shapes that have all come to one metre share it again** (`tied`, `tie`, the owner's choice, 1.42). The large signature always shows a metre that some shape has: the last shape left in the main metre *is* the main metre. Up to 1.41 the others kept `own` all the same, so three shapes read 7/8 and a change from the top moved one. Now `own` goes when the signatures of all are equal, in saved patterns and links too; as long as one differs, nothing changes. It waits until the window of the metre is closed, for a shape may only be passing through on the way to another metre, and it is no step of its own for Undo. A muted shape still counts, as a part that rests stays in the metre of its score; otherwise a press on mute would change the signature and the number of the tempo. Strong beats are left alone, for 2+2+3 and 3+2+2 have one signature: `mainOf` goes by the signature only, each has its own count, and a tapped stroke changes those that share it (`alike`).
- **The signature is the most striking thing on the page:** light on the dark ground, dark on the light one, and larger than any other button. The owner asked for it to be more expressive (1.25).
- **The strokes stand low, right above the arches,** like a scale on the track, and not under the signature (the owner's wish, 1.25). In every strip they are in the same place, `lane.y`, and no arch under them reaches up to them (the end of `layout`). In a low strip they are shorter, `tall`. The small signature keeps clear air inside its strip; up to 1.27 it stuck to the top edge in a low window.
- **Beats are marked along the top, by a short stroke and a number beside it,** as on the scale of an old Braun device, the owner's comparison. The stroke is exactly on the beat, and the stronger the beat, the longer it is. No line runs through the arches on a beat: they cluttered the picture. Only the border between two bars has one, the bar line of written music, through the whole strip and under every shape that shares the metre (`lines`, the owner's wish, 1.36): without it the last number of one bar and the 1 of the next nearly touched, and nothing else showed the border. The start and the end of the loop need none. Only the first and the last beat of a bar have a number, and every bar has them: 4/4 reads 1, 4, 1, 4, and 3/4 reads 1, 3, 1, 3. The owner's rule: only what matters for the metre, and it goes on along the track. Up to 1.18 every beat of every bar was numbered, which was too much; from 1.20 to 1.23 every beat of the first bar only, and then the numbers ran out. Under a mouse the other strokes show theirs.
- **The metre stands above everything, once and large.** The owner asked for it: the metre is what a musician reads first. It is the main metre: of the shapes without `own`, the one that most share, or else that of the first, and changing it changes all of them (`mainOnes`). A shape in another metre has its own count and a small signature. The chosen shape always shows a small one, pale while it follows the main metre: that is the only place to give it another. Up to 1.17 every signature stood by its count. Beside every shape they took too much room.
- **The metre can change from bar to bar,** 4/4 and then 7/8. The owner approved a sketch first. Each bar has its signature above, all in one row and all equally dark. A short line is under the one that is playing; it glides along with the music and is gone when nothing plays (`lightBar`, the owner's wish, 1.37). Up to 1.36 the line was under the chosen bar and the others were pale while one played: two signs for two things, and the owner could not make sense of them. The line means the bar that plays and nothing else. Tap a signature and its window opens; *Add a bar* and *Remove the bar* are there. The count starts again from 1 where the metre changes. Steps, *Even out* and the metre belong to the chosen bar, whose piece of the track is a tone lighter in the strip of the chosen shape (`lane.bar`, `--chosen`); tapping a step or a signature chooses its bar. The chain belongs to all shapes that share the metre, and a shape in another metre keeps its own loop. A shape that leaves the chain takes the chosen bar with it; one that comes back spreads its first bar over every bar. A new bar is a copy of the last; if the loops are of unequal length, they are first repeated until they are equal. An eighth is as long in every bar. At most four bars and 32 steps in a shape.
- **4/20 has a surprise:** a leaf looks out from behind the signature for ten seconds and then fades where it stands (the owner's wish, 1.34). Up to 1.33 it was gone after five: `visibility` in a keyframe with a springy easing flips as soon as the easing first passes 1, so fade with `opacity`, and with an easing that does not overshoot. The owner's idea and choice; the other one was a joint in place of the stroke. It says and changes nothing.
- **A beat cut into five, seven and so on** is a lower number of its own: 13/20 is thirteen steps, five to a beat (`note` in the code). It is typed in the window; a ready pattern and *Surprise me* show that it exists. It took the place of the control *beats | division*, which nobody could read.
- **A signature is written on a slant, in a button of its own,** as the owner drew it. The button always has room for 15/16, so nothing moves, and it opens the window of the metre.
- **The metre window must be clear at a glance.** It has ready signatures, one stepper (+ and − change the upper number; both can be typed), and a small heading that says whose metre it is, the main one or this shape's. Up to 1.27 that line stood in the row of the buttons, and the owner took it for one: in that row everything is a button. *Same as at the top* names the metre it will give. The first one had four steppers, *all shapes / this one*, and buttons to match supports and hits. Nobody could tell them apart: do not bring them back.
- **Strong beats are set on the count itself.** Tap a stroke above the arches and its beat becomes strong, or stops being so. No two strong ones stand side by side: a new one pushes its neighbours along, so one tap turns 2+2+3 into 3+2+2. A plain row takes the new accents; hits set by hand stay, and only the strokes change. Up to 1.21 this was done in the metre window, on a small bridge with arches and keys. The owner asked what it even did, so it is gone.
- **The ring under a pointer is drawn on the canvas, with the marks** (`drawHalos`, 1.43). So it is always a circle round the very mark that a click would change (`stepUnder` says which), also with swing, drift and a hit moved by hand, and it goes along with a dragged one. Its size is `haloSize`: it must stay clear of the line of the floor and larger than a strong hit. Up to 1.42 it was the background of the step's button, 32px high: the line cut it, it was an oval where steps are narrow, and the owner called it uneven.
- **What is touched answers.** Every button springs under the pointer and under the finger, new arches and marks spring up after an edit, a shape hops when it is touched while nothing plays. While it plays, the stroke of the count shoots up, and the signature hops on the first beat, which also tells on a phone that it is alive. Each is short, ends at rest and is off when the system asks for less motion. The owner asked for *a little* livelier: do not add more of it lightly.
- **Pills never touch, grown under the pointer either** (1.38; the owner saw them overlap). What has edges grows by the same few pixels whatever its width, set in `pointerover`; by a percentage a long one reached its neighbour. The owner had every pill made 5% smaller; with a finger an unseen edge around them (`::after` under `any-pointer: coarse`) keeps about 44px to hit.
- **The words on a sunk button stand a pixel lower.** Its upper edge is in shade and its lower one lit, so to the eye the button moves down, and words that stay seem to jump up (the owner noticed it on *Fine-tune*, 1.38). Set the side padding of a pill with `padding-inline`, or this is lost.
- **«Цок» among the sounds tips and rocks to rest every eight to ten seconds** (`rock`, the owner's wish, 1.38). One short animation started by a timer, so that nothing runs between times.
- **Nothing in the metre window moves.** *Add a bar* and *Remove the bar*, or *Same as at the top* for a single shape, are always in their places, dimmed when they have nothing to do, so *Add a bar* can be tapped again in the same spot.
- **The window covers nothing it belongs to.** In a wide window it stands to the right of the signatures and above the controls.

## How the code is laid out

The first script, `id="core"`, is pure arithmetic and sound synthesis and never touches the page. The second is the interface, in this order: words, state and undo, sound and time, the board, touching the board, controls, the metre by hand, painting, keys.

A shape is:

```js
{ snd: 'thud', hits: '20010010', nudge: { 3: 0.2 }, beats: 4, swing: 0, walk: 0, every: 1, vol: 80, mute: false, metre: { groups: [3, 3, 2], per: 2 } }
```

- `hits` has one digit per step: `0` nothing, `1` hit, `2` accent, `3` soft.
- `nudge` moves a hit off its step, in steps.
- `beats` is the length of the loop and need not be whole: 7/8 is 3.5. Patterns saved up to 1.08 may have `by: 'step'` and `div`, steps to a beat, instead; `cleanShape` turns them into `beats`.
- `metre` is there only if chosen by hand: how the counts are grouped, how many counts make a beat, and `note`, the lower number, only when it is not 2, 4, 8, 16 or 32. `inMetre` moves a shape into another metre, `remetre` does it and remembers, `was` is that memory, `prop` makes a count strong or weak again.
- `bars` is there only if the metre changes: `[{ n: 4, beats: 4, metre }, { n: 7, beats: 3.5, metre }]`, for each bar its steps, length and metre. The shape then has no `metre` of its own, `hits` run through all bars and `beats` is their sum; `cleanBars` drops bars that do not add up. `pieces` takes a shape apart into bars, `join` puts it together, and `hitAt` is the only place that turns a step into a time.
- `asked`, beside `bpm`, is there only after a change of metre has rounded the tempo: `[88, 1]`, the tempo before it and how many of its notes are in a beat.
- `own: true` says that the shape has a metre of its own and does not follow the main one, even if the two are equal.
- `walk` and `every` are Drift: so many steps ahead, every so many loops. In the code a loop is called a *turn*.

Rules worth keeping:

1. **Every change goes through `edit(key, fn)`.** That is what makes it undoable, checked, saved and drawn.
2. **Beats are computed from the loop number, never added up,** so timing cannot wander. `hitsBetween` drives sound, MIDI and WAV; `jumps` drives the picture; `seats` places the marks of a drifting shape. All of them ask `loopAt` which loop a beat is in and `shiftAt` how far drift has got; do not work either out anywhere else.
3. **Anything from a link or from storage passes through `cleanGroove`.**
4. **Every word is in `WORDS`, in both languages.** A test catches gaps.
5. **Both canvases are decoration.** The buttons in `#lanes` do the work, for mouse, keys and screen readers.
6. **The format of `pack` / `unpack` is public.** Links people have sent depend on it, so extend it only at the end of a row. A shape with `bars` has `0` in the place of the metre and the bars after it; `own` is a `1` after both.
7. **The page is shown once, whole.** It stays hidden until the font is in and everything is drawn (`start`, class `ready`), so nothing jumps while loading. Do not show parts of it earlier.
8. **Sound is booked a second ahead, and two when playing starts, before any drawing.** A page can be busy that long, and a hit not booked by then is never heard. So whatever changes the sound calls `unbook` first and `pump` after, as `edit` and `travel` do; otherwise the change is heard a second late.
9. **Do not build `Intl` formatters or icons on every change.** They were most of the cost of an edit.
10. **What comes from storage may be damaged.** Read it so that the page opens anyway; the `opens` test tries it.
11. **Nothing moves under the hand.** Words that change with a number go through `wordFor`, which keeps room for the longest form. A button that has nothing to do is dimmed, not hidden. A button at a limit is dimmed too (`aria-disabled`, not `disabled`), but still answers a press: the number of a stepper gives one small push against the wall (`push` in `stepper`), a pill says the reason. Every stepper has a `can`, which knows its limits. The scale of the heights (`longestJump`) counts neither drift nor swing, so they leave the other shapes alone.
12. **Read the saved patterns afresh before every change to them.** Another tab may have changed them.
13. **Whether it is a phone is asked of the styles, `onPhone`,** never of `innerWidth` or `matchMedia`. While a phone is being turned these may lag behind the styles (the first in Chrome, the second in Safari), and the page broke.
14. **A message (`toast`) is shown anew each time,** so that it lies above an open window.

The embedded font is Jost cut down to the letters listed in `unicode-range` and to weights 400–700. A bolder or lighter weight, or a new letter, needs a new cut from the original.

## Where the other metres come from

- **8/8 as 3+3+2 and 10/8 as 3+3+2+2:** [Asymmetrical Meters, Baylor University](https://openbooks.library.baylor.edu/rhythm/chapter/22/). Grouped in twos they would be 4/4 and 5/4. Only the default: strong beats are moved by tapping a stroke.
- **What a signature and a tempo count:** in 6/8, 9/8 and 12/8 the upper number counts divisions and the beat is a dotted quarter ([Open Music Theory](https://viva.pressbooks.pub/openmusictheory/chapter/compound-meters-and-time-signatures/)).
- **Kolomyika, 2/4:** [Wikipedia](https://en.wikipedia.org/wiki/Kolomyika). Fourteen syllables, 4+4+6, make four bars.
- **After Reich, 12/8:** [Wikipedia](https://en.wikipedia.org/wiki/Clapping_Music); [Jason Yust](https://people.bu.edu/jyust/reich_final.pdf) writes that the pattern can also be heard in 6/4 and 3/2. The score itself has not been seen.
- **Bembé, 12/8:** [Wikipedia](https://en.wikipedia.org/wiki/Bell_pattern) gives this seven-stroke pattern as the *standard pattern*, or *bembé*. Up to 1.27 it was called *Twelve-eight bell*.

## Where the Armenian rhythms come from

Names, metres, groupings and accents are from the sources; the choice of sounds and the quiet layer are ours. The tempos are measured on two unaccompanied songs, so they are a singer's, not a rule for dancing.

- **Tamzara, 9/8, 2+2+2+3, accents on 7 and 8** (Թամզարա). Metre and grouping: [Karin Folk Group](https://karinfolk.am/en/dance/tamzara/) and Houshamadyan ([Palu](https://www.houshamadyan.org/mapottomanempire/vilayetdiyarbekir/palu/local-characteristics/dance-tamzara.html), where the stamps fall on 7 and 8). Bedros Alahaidoyan's score of the song has a short note on 7 and a long one on 8. Also danced by Pontic Greeks, Turks, Assyrians and Azerbaijanis.
- **Daldala, 5/8, 2+3** (Տալ տալա, in Western Armenian pronounced *dal dala*). A dance [from Karin, spread as far as Van](https://www.houshamadyan.org/mapottomanempire/vilayet-of-erzurum/kaza-of-erzurum/local-charachteristics/dance-daldala.html). The blue square is the rhythm of the words in the refrain of [Alahaidoyan's score](https://www.houshamadyan.org/mapottomanempire/vilayetdiyarbekir/palu/local-characteristics/song-and-dance.html): three bars of 2+1+2 and one of 2+3. In the verses the singer sometimes stretches or shortens a bar; the preset does not. Houshamadyan's page on the dance writes it as 5/4, Tom Bozigian as 5/8: the same five beats.
- **Jurjuna, 10/8, 3+2+2+3** was here before them. The grouping is confirmed by the [Society of Folk Dance Historians](https://www.sfdh.us/encyclopedia/international_folk_dance_rhythms_oakes.html).

## What a cloud session of Claude Code cannot do

Found the hard way in December 2026. These limits change, so check before relying on them.

| Wall | Way round |
|---|---|
| Making or editing a release: 403 | GitHub makes it, see Shipping in `CLAUDE.md`. One that is out can be edited only by the owner, on the site |
| The repository's description and settings: 403 | The owner does it on the site |
| `gh release`, `gh repo`, `gh pr` are refused, and `gh auth status` calls a working sign-in invalid | `gh api repos/…` works |
| Deleting a branch: the connection is cut | Leave it. The owner can delete it on the site, under Branches |
| Safari's and Firefox's engines cannot be installed | Push the branch, GitHub tests in Safari's |
| Websites outside a short list are closed; `serhiikazarian.github.io` is open in the Default environment | The session asks to add the site, and the owner approves |
| The owner's computer is closed to cloud sessions, on purpose | Do not ask to open it |

## Moving to a new project

- Copy the whole repository, with both licences. The page has no address written into it, but `tools/release.sh` and the texts do.
- Only the owner can turn on GitHub Pages (Settings → Pages → Source: GitHub Actions) and fill in the description. Tests and releases then work by themselves.
- Shared links and saved patterns stay with the old address.

## Known limits

- **Not tried on a real iPhone or Android phone.** Tested in the engines of Chrome and Safari on a computer; touch and files only in Chrome's.
- The sounds were checked as numbers, not by ear, and the grouping of Kolomyika (4+4+6) needs a musician's ear.
- On a phone, 16 steps or more make narrow targets. Hits can still be dragged, and a slide along empty steps fills them.
- Five or six shapes, or a very low window, need scrolling.
- At most 6 shapes and 32 steps. MIDI stops at 10 minutes and WAV at 2 if the full cycle is longer.
