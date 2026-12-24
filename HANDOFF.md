# Kolorytm: handoff

Everything needed to carry on. How to use the page is in `README.md`, how to work here in `CLAUDE.md`, what changed when in `CHANGELOG.md`. A number such as 1.44 is the version a decision came with. Names in `code` are where to look.

## Where it stands

No feature is half-built. The page is <https://serhiikazarian.github.io/groove/>, served by GitHub Pages: a push to `main` goes there once the tests pass (`.github/workflows/tests.yml`), without the tests, tools and notes.

| File | What it is |
|---|---|
| `index.html` | The whole thing: styles, page, maths, sound, drawing, words, embedded font |
| `sw.js`, `app/` | A copy for when there is no network; icons and names for the home screen; `link.png`, the picture of a link in messengers; `old.js`, only for browsers from before the spring of 2024 |
| `test/core.test.cjs` | Timing maths, presets, links, WAV, weight of the page. Needs only Node |
| `test/browser.test.cjs` | Uses the page like a person. Needs Playwright with Chromium; `ENGINE=webkit` or `firefox` tries another engine |
| `test/theory.cjs` | The laws of music that the page must keep, written apart from it, with their sources. What theory leaves open is marked `OURS` |
| `test/theory.test.cjs` | Holds the arithmetic, the ready patterns, the dice, links and MIDI files to these laws. Needs only Node |
| `test/walk.cjs` | Random walks through the page for `browser.test.cjs laws`: after every action what is seen and heard is held to the same laws |
| `tools/guard.cjs` | Stops a release that would run over another session's: old `main`, a taken number, changes silently undone. Run by GitHub on every push and before going live, and by hand before shipping |
| `tools/release.sh` | Makes the release on GitHub from the top of `CHANGELOG.md`. Run by GitHub |
| `LICENSE`, `font/OFL.txt` | MIT for the code; the licence of the typeface, Jost, which must travel with the font and stay out of the top folder, or GitHub takes it for the licence of the project |

## What was decided, and why

**What it is**

- **It must be true to music.** The owner's first rule: names, numbers and mechanisms follow real theory, or they go. The owner added: nearly always one main metre rules, and it may change; the thud is the strong beat; whatever one does must show in the picture and the behaviour by the laws of music. Since 1.65 these are tests (`test/theory.cjs`), and a release that breaks one does not go live. A new feature that can meet a metre gets its action in `test/walk.cjs` first. If a law stands in the way, find out what theory says before touching it; only what is marked `OURS` may be changed by taste, and that is the owner's to decide.
- **A quirky metronome, not a drummer simulator.** No drum kit, samples or mixer.
- **The name is Колоритм, in English Kolorytm.** Up to 1.06 it was Коло, Kolo. The storage keys (`kolo.`) and `window.kolo` keep the old name: new keys would lose people's saved patterns. In Ukrainian *коло* still means a loop.
- **A web page in one file.** No account, build step or network. `sw.js` and `app/` are an extra the owner chose; without them `index.html` works as before. `sw.js` asks for the newest page first and shows its copy only after three seconds without an answer. On an iPhone the home screen version keeps its own saved patterns, apart from Safari's.
- **Few controls in sight:** steps, tempo, the metre by the count, and the sound by the name. The rest is behind Fine-tune and ⋯.
- **On a wide page the panel is one row** (1.74, the owner's drawing), and it stays at the foot of the window with Play in its middle: two elements in one cell of the page. Fine-tune opens above the row, and the page scrolls so that the chosen shape is seen (`seeChosen`); under Play, below the edge of the window, it could not be found.
- **The sounds open at the name of a shape** (`placeSounds`, the owner's choice), under it or, with no room there, above. Every name is a raised button of one width, words in one column and angles in another, and opens them at the first press, also from another open window (1.80, the owner's wish). A press on the arches only chooses the shape, so on a wide page the steps reach no more than 30 px above the floor (`placeSteps`); on a phone the name chooses, and the steps are as high as the track. An angle beside a plain name was too quiet, a name off the middle of its button looked crooked. A choice closes it, on a phone too (1.80, `shutSounds`); only the arrow keys leave it open, to try one after another. The window follows its shape when a new thud goes to the top. Not chosen: one button with the sound in the panel, and six small shapes without words. Nor a small shape before the word, which pushed it aside, or a round button for the angle alone. On a phone the button above Play stays; that is ours, not the owner's word.
- **One way to do one thing.** Hits are set on the floor only, the metre is opened from its signature only. A counter of hits, a second signature among the controls and numbers under each name confused the owner: do not bring them back. *Even out* spreads the hits there are.
- **On a phone the settings of the chosen shape are one row above Play,** always in sight, for under the board tapping a name seemed to do nothing. Sounds and Fine-tune open over the row, one at a time. Held sideways there is no height for it, and the row stays under the board.
- **Steps never touch hits.** A new step is an empty one at the end, a step less takes the last.
- **Few words,** plain, Ukrainian and English equal. The help under ⋯ says what to do or what one gets, without theory, in one line each, two at most: the owner found it too long, and the menu has to fit a window 580 px high without scrolling. What a window or a hint on the board says already is left out.
- **The version stands at the bottom of the menu,** in the left corner, small and grey, so that it is not taken for a button; the language is in the right one (1.80, the owner's wish).
- **Nothing of the user's is lost without a word.** A pattern from a link is a guest (`guest`, `remember`): the stored one stays until the guest is changed, and then goes to the saved ones. A deleted pattern leaves its place to *Undo* until the window closes.
- **What is for practice stands together under ⋯:** count-in, Silence, climbing tempo, all off at first. They belong to the practice, not to the pattern: links, saved patterns, MIDI and WAV know nothing of them. Only the count-in is remembered; Silence left on from last time looked as if the sound were broken.
- **The count-in is the first bar of the main metre,** once or twice (`countIn`), on beats below zero, so the pattern begins on beat 0 as always. The shapes wait.
- **The tempo climbs exactly on a bar line of the main metre** (`nextRise`, `riseUntil`). The number shown is the one that is heard; `S.bpm` stays the pattern's own, and Stop brings it back. A tempo set by hand becomes the pattern's own, and the climb starts anew from it. When the metre changes on the way, it goes on from the tempo it has reached.
- **Silence counts loops of the main metre** (`mainLoop`), not of the longest shape, which cut 7/16 in the middle of a bar.
- **The line under the board is there only when it has something to say:** that Silence is on, or what to do with an empty shape. It once said after how long everything repeats; the owner called that slop. Do not bring it back.
- **Add a shape is a round plus on the first beat, under the last shape** (`#bAdd`, 1.70, the owner's choice), with its words among the names. As a pill it looked like one more signature. Not chosen: a pale empty track with the outline of the next shape, and a sunk bar across the page.
- **A new shape is empty** (`blank`), as long as the loops of the main metre and in eighths of it. **Clear** (`bClear`) leaves one such shape; metre, tempo and saved patterns stay. Keeping all shapes without hits was offered and not chosen. Up to 860 px the button is an eraser, for the word has no room.
- **A press outside an open window closes it and does nothing else,** for every window. Play is one exception: it closes and plays. The name of another shape is the other: it opens the sounds there.
- **A step tapped while nothing plays is heard** (1.76), as loud as it will be. One made empty is silent, and so is a muted shape. Dragging and sliding stay silent.
- **WAV sounds as it does live.** Live sound goes through the browser's compressor; in the file only the peaks are turned down (`wavFile`). Up to 1.75 the whole file was lowered by its highest peak, and by measurement (K-weighted) was up to 7 dB quieter, Ladder most; now all ready patterns are within about 1 dB. A worker does the sums (`wav`), so the page does not stand still. In MIDI a note ends before the next one of the same sound, from whichever shape.
- **Swing never moves a count.** It makes the second of two steps late only where steps cut a count in two, four or eight (`swings`); elsewhere the reason stands in place of the slider. Straight is shown as 50%, for *off* was read as *unavailable*. Empty steps stand late too (`stepTime`), or the grey dot left behind looks like a step too many. A single hit moved by hand still leaves its dot.

**The picture**

- **Older browsers get `app/old.js`** (1.76), and only they load it: it rewrites the styles without `light-dark()`, `linear()` and `lh`, and stands in for `popover`. Tried in Safari's engines of 16.0, 16.4, 17.0 and 17.4 (`mcr.microsoft.com/playwright`, v1.27.1, v1.32.3, v1.37.1, v1.42.1, with the same version of the npm package). Safari 16.7 is the last for iPhone 8 and X; below 16 the page is not tried. The page's script must stay inside a function: up to Safari 17.3 functions in a mere block do not see its names ([WebKit 163209](https://bugs.webkit.org/show_bug.cgi?id=163209)), and up to 1.75 the page was blank there.
- **The picture is the score.** Each rhythm has its own floor, one loop long, and hits are edited right under the arches. Shapes bounce; rolling along a line was tried first and was too convoluted.
- **A longer gap is a higher jump,** by the square root of the gap, so short jumps stay visible.
- **Shapes in different metres share the short note, and it is seen** (the owner's rule, 1.44: *the sixteenths must be common*): a sixteenth of 4/4 stands right under one of 17/16, and the 4/4 is drawn shorter. So ready polymeters give both shapes steps of the same note, and floors have one scale of time on every screen. Only steps under 7 px are stretched; stretching those under 22 px made 16 steps as long as 17 on a phone.
- **A track is gone exactly where its loop ends.** Anything further reads as more track to come.
- **A track shorter than the longest ends with a repeat sign** (`drawRepeat`), or the empty rest looked like silence. Not a double bar line, which ends a section. A drifting shape has none, for its next loop differs. **:| becomes :)** for a second and a half when all shapes meet: a quiet joke, only where the full cycle lasts at least eight seconds.
- **The ring round Play is the full cycle** (`fillRing`, `cycleOf`; chosen over dots on an orbit and a moon). Drift counts, and so does a muted shape. It is there only if the cycle is longer than the longest loop. No digits. Its flare is an outline, which takes no room; as a box it brought up a scroll bar. While empty it is all one colour: a graphics card drew a speck of the other at the top (1.66).
- **The first beat starts clean.** Nothing is drawn or faded in before it. Only the end of a loop is soft.
- **The thud is on top, always** (`thudFirst`): in ready patterns, the dice, whatever comes from storage or a link (`opened`), and after every change (`edit`). If one is on top already, the others stay. Nobody can order shapes by hand. Undo goes back to the shape that was chosen.
- **Drift is shown quietly.** A mark slides to its next place once its hit has sounded for the last time, so it is always where the shape will land. By the name stand the word *зсув*, two soft unequal angles that point to the left (`drawAngles`). They stand still and run exactly when the hits move; a stroke for every loop until then (1.26 to 1.78) was more than the owner needed. Tapping it opens Fine-tune. A bar without a word was not understood, a plain arrow was too stiff for the owner, equal bold angles looked like a car badge, the rings and coloured trails of 1.02 were overdone.
- **A drifting shape has a trail, and it streams to the right** (`drawTrail`): Drift carries the pattern to the left, and the trail shows that, not the flight. On the left it was wrong to the owner. It grows out of the shape as a loop begins and ends with the floor. None when the shape is muted or in Silence.
- **Mirror turns round what is seen:** while a drifting shape plays, the pattern where drift has brought it.
- **Things to press have depth, music is flat.** Buttons are raised, fields are wells, no outlines, all from the `--shadow-*` and `--emboss` variables, after the owner's Recorder Design System. Shapes and arches stay flat, like Bauhaus. Warm light and dark grounds, Jost.
- **Colours:** Play is light on the dark ground and dark on the light one (`--go`); in blue it ran together with the jumping square. «Цок» is sand and walnut (`--clack`), so as not to match it. Colour is never the only sign: each sound has its own outline, hits differ by size and fill.
- **The icon is Ararat as seen from Armenia:** Little Ararat on the left, Great Ararat on the right, the sun going down between them. Do not mirror it.
- **The page stands on common lines** (1.79, the owner's request, small moves from where things were). The side margin is 16 px, and so is the one above the top buttons. On a wide page the name and the speaker are centred on the floor line, the word *зсув* on the dots, the signature over the speaker, its top level with the longest stroke of the count (`lane.y`). On a phone the row of Play goes from margin to margin, and the speaker stands over the knob at the end of the floor. The plus and the first dot leave the margin on purpose: they stand on the first beat.
- **Text may be larger than we set it.** The owner's browser seems to have a smallest font size of 18. To see it so: Chromium with `--blink-settings=minimumFontSize=18`.

**Movement**

- **What is touched answers,** briefly, and ends at rest. The owner asked for *a little* livelier: do not add more lightly. With less motion asked for by the system, none of this moves, and there are no trails or smiles.
- **The digits of a signature roll like a counter's** (`roll`), up to a larger number, down to a smaller one. Numbers in between are not shown, for they would be metres that were never there. There is only ever one number in the window (1.75, the owner's rule: no halves of two): it goes round the edge and out of sight, and only then the next comes in. Up to 1.74 two were seen at once, and after a turn half-way one lay over the other. A strip on which they follow each other was tried and not accepted. **Under a pointer it rocks and does not grow** (`waver`); no other number may be seen then. While it plays it hops on the first beat.
- **The chosen shape is a string** (`drawGround`, `plucked`, 1.80): its floor and its name have its colour, and as it is chosen the floor is plucked once and the colour runs along it. It took the place of a paler strip, which to the owner looked like the 2010s; this look the owner left to us. With less motion asked for, the colour is there at once.
- **The strokes of the count stand still** while playing: jumping up on the beat was superfluous to the owner.
- **Fine-tune opens gradually** (`showFine`, `riseOn`): heights are measured first, so the page is always exactly as high as the window. The canvases keep the larger size meanwhile, or half of the pictures are lost.
- **Pills never touch, grown under the pointer either.** They grow by the same few pixels whatever their width (`pointerover`), not by a percentage. With a finger an unseen edge keeps about 44px to hit.
- **The words on a sunk button stand a pixel lower,** or they seem to jump up. Set the side padding of a pill with `padding-inline`, or this is lost.
- **The ring under a pointer is drawn on the canvas, with the marks** (`drawHalos`, `stepUnder`), so it is always a circle round the very mark a click would change. It must stay clear of the line of the floor and larger than a strong hit (`haloSize`).
- **«Цок» among the sounds rocks every eight to ten seconds** (`rock`), started by a timer, so that nothing runs between times.

**Metre: what is where**

- **The main metre stands beside the thud** (`placeSigns`, `lead0`; the owner's choice). Up to 1.68 it stood large above everything, and the thud showed the same metre once more, small and pale, which read as switched off. Without a thud no shape has it. A shape in another metre always shows it; one that shares the main metre shows it only while it is chosen, to be given another. **Only the signature that is about to be changed is light,** of the chosen shape and bar; the others are dark with bright digits, never pale. Light means *chosen*, not *main*.
- **The window does one thing:** beside the shape that leads it changes the main metre, for all that share it, beside another shape that one alone, and it says which. So the metre of the thud alone changes only by pulling its end. Bars are added and taken away in both. A shape comes back to the main metre by choosing the same signature; the button *Same as at the top* went at the owner's request. One switch for *all shapes / this one* and four steppers could not be told apart: do not bring them back. Nothing in the window moves, buttons are dimmed when they have nothing to do, and it does not cover the shape it belongs to.
- **Beats are marked by a short stroke right above the arches,** like the scale of an old Braun device, the stronger the longer. No line runs through the arches on a beat; only the border between two bars has one (`lines`, 1.36). Numbers stand at the strong beats and the last beat of every bar: 4/4 reads 1, 3, 4, 7/8 reads 1, 3, 5, 7. Every beat numbered was too much, first and last too little. Where they do not fit, only the 1 stays.
- **Strong beats are set by a stroke with Shift held,** or by a long press of a finger (1.78, the owner's choice; `strengthen`). A plain click or tap does nothing and nothing lights up: the owner had not known that strokes did anything. The number comes from the beat being strong; a number alone would name a beat the metre does not have. Keys and screen readers need no Shift, for they come to a stroke on purpose. The first, second and last stroke of a bar cannot be set, and say why in a few words above them (1.80, the owner's choice; `why`): silent, they looked broken. The light spot is measured from the stroke and its number together, as far from both on every side. A small bridge in the metre window once did this, and the owner could not make sense of it. No two stand side by side: a new one pushes its neighbours, so one tap turns 2+2+3 into 3+2+2. Rows that are plain, or on the strong beats and nowhere else, take the new accents; other hits stay.
- **An empty dot on a count is larger than one between two** (`weigh`), only where the steps cut every count evenly.
- **The metre can change from bar to bar,** at most four bars and 32 steps. The first signature stands in its usual place, the others right after their bar lines, as in written music (`placeTags`), and on a phone in a row by the name; a short line is under the one that plays (`lightBar`) and means nothing else. Steps, *Even out* and the metre belong to the chosen bar, the one whose floor is in colour. The main chain belongs to all shapes that share the metre, and any other shape can have one of its own. A new bar is a copy of the last.
- **4/20 has a surprise:** a leaf for ten seconds, then a fade. Fade with `opacity` and an easing that does not overshoot: `visibility` with a springy one flips too early.
- **13/20** is thirteen steps, five to a beat (`note` in the code). It is typed; a ready pattern shows it. It took the place of *beats | division*, which nobody could read.
- **The page opens in one metre:** 4, 3 and 8 steps in one bar of 4/4 show what steps do. A third shape in 5/8 put a polyrhythm and a polymeter into the first picture.
- **A name never sounds like a metre the pattern is not in.** A number word is always the metre at the top, so three and five even hits in 4/4 are Тріоль and Квінтоль; *Five against four* was read as 5/4. No digits in the window of patterns, not even a signature under a card. A rhythm with a real name bears it.
- **What a step is, is told by a hint** (`stepsAre`), after a second or a long press, with the number: *5 eighth notes*. 3, 5, 6 and 7 have names, and then the hint is the name alone (1.77, the owner's choice). Where no note fits, it counts over the whole bar in the note of the lower number, 8 steps to 10 eighth notes: never reduce it, and do not say *counts*. *Steps* was not renamed to *bars*, as a bar has a metre of its own.
- **The note in that hint is the one a musician would write** (`stepNote`): of a tuplet, the closest normal division below its number ([Rhythm and meter, 21](https://openbooks.library.baylor.edu/rhythm/chapter/21/)). Seven in 3/4 or 6/8 are plain eighths, in the time of six; five are quarters, in the time of three. Up to 1.72 both were dotted eighths, of the right length but hard to read. A dot stays only where the beats are dotted, five or seven in 12/8, in the time of its four, and in signatures like 15/20, where three twentieths are a dotted note. Even numbers need no tuplet: four in 3/4 are dotted eighths. The one exception is six to a beat that is not dotted, 24 in 4/4: a sextuplet (1.76). Six in the whole of 4/4 stay triplets, three to a half note.

**Metre: how it works**

- **The metre says how long the bar is, steps cut it into equal parts,** and nothing else sets a shape's time. Steps never change the metre.
- **One beat for the whole board.** An eighth is equally long in every signature. A length that is no whole number of notes has no signature; then only beats are counted. Until a metre is chosen by hand, `metreOf` works it out from the length and, where that is not enough, from the hits.
- **The main metre is the thud's** (`leadOf`, `tied`, `mainOf`, the owner's choice, 1.60: *but the thud is the strong beat*). Of several the top one leads, a muted one too. A shape has `own` exactly when its signature is not the thud's, also in saved patterns and links. The tempo's note, count-in, Silence, climb, bar line and MIDI go by it; the full cycle does not. Theory allows either, for a strong beat is a place in the bar and not an instrument; the owner hears it from the thud.
- **Without a thud all shapes are equal** (1.71, the owner's choice: *the rules of the dominant first track should go*). Each has its signature and its strokes, and window, stroke and pull change that shape alone (`isLed`, `solo`); a pulled one goes by its own bars. The tempo, count-in, Silence, climb and MIDI still count one metre (`mainOf`): what most shapes play, in a draw what the lowest sound does (`DEEP`, by the frequencies in `synth`), for listeners prefer a stable bass (Lerdahl and Jackendoff, Metrical Preference Rule 6). The order of the shapes decides only between two of the same sound. In the count-in the number lights up above all shapes in that metre. *Surprise me* always has a thud (`dice`), as over half of its throws had none.
- A shape whose signature equals the one at the top is back in the main metre (`tie`), each by itself, once the window is closed; up to 1.64 this waited until all were equal, and a small 12/8 could stand under a large 12/8. A muted shape counts, or a press on mute would change the metre. 2+2+3 and 3+2+2 are one signature, and each keeps its strong beats.
- **On the way** (`held`, `hold`, `free`), while an end is pulled, the signatures and the tempo go along (`ahead`, `topOne`). Silence, count-in and climb wait (`ruler`). The whole movement is one step for Undo.
- **The main metre changes only by such a choice.** Ready, thrown and loaded patterns get their metres written in (`settle`), so no edit makes the page guess anew.
- **The main metre is heard, not only seen** (1.53): in a ready polymeter most shapes are in it, and the other metre is one quiet shape. A listener holds on to one metre at a time (Justin London, in [Tabak, 2.4](https://www.mtosmt.org/issues/mto.26.32.2/mto.26.32.2.tabak.php)), and long odd riffs over a steady 4/4 are counted in 4/4 ([Music Theory Online](https://www.mtosmt.org/ojs/index.php/mto/article/view/231/20)). The added hits are ours. MIDI bears the main metre, for a file without one [is read as 4/4](https://www.music.mcgill.ca/~ich/classes/mumt306/StandardMIDIfileformat.html).
- **The tempo counts the beat of the main metre** (`beatNote`). The lower number names it; in 6, 9 and 12 grouped in threes it is a dotted note, a dotted half in 6/4 too ([Open Music Theory](https://viva.pressbooks.pub/openmusictheory/chapter/compound-meters-and-time-signatures/)). Uneven eighths, 3+2+2+3, count eighths; uneven sixteenths, 7/16 and 17/16, count quarters (the owner's choice, 1.58), for 400 a minute is not felt as a beat. 8/8 as 2+2+2+2 counts quarters, 13/20 too. No bar counts a note longer than itself: 3/16 a dotted eighth, 2/16 an eighth. With changing bars the first gives the note. Hits and other shapes never change it. `bpm` in the state counts the beats a loop is measured in; only `tempo` and `setTempo` convert.
- **A new metre keeps the speed, but for a hair:** the number goes to the nearest whole one, and the speed with it, so what is shown is what sounds. `asked` brings back exactly the tempo set by hand (`metred`).
- **Choosing a metre never loses hits.** What a shorter bar has no room for is remembered (`remetre`, `was`), so 4/4 → 3/4 → 4/4 brings back everything. Undo, a reload and a saved pattern keep that memory, a link does not. A new number of steps, *Even out*, *Mirror*, *Earlier* and *Later* begin it anew.
- **Hits on the beats go with the beats** (`byBeat`, the owner's choice, 1.55: *the thud must agree with the strong beats*). A row whose every hit is on a beat keeps its beats, not its times: four even hits of 4/4 are 1, 4, 7, 10 of 12/8. Every sound does it, or it would part from the thud. Not between 4/4 and 2/2, the same beat written longer. Few steps that all fall on beats are no polyrhythm either: two in 4/4 are 1 and 3, and in 5/4 they become five steps with hits on 1 and 4 (1.65); if they fall on the same beats in the new bar anyway, they stay few, as in 12/8. Other hits stay where they sound; a plain row takes the pulse; a polyrhythm spreads over the new bar. In the ready patterns the thud misses a strong beat only where the rhythm wants it: Tresillo, Quintuplet, The limp (our own), and four that leave even the first beat without it: Mendiani, Chaabi, One drop, Samba-reggae.

**Metre: pulling the end of a floor** (1.56 to 1.61)

- **It adds or takes whole steps, and a step stays as long as it is** (`lengthen`, `endOf`), the other way round from *Steps*. The groups stay and more come after them (`grown`): 4/4 and a sixteenth are 17/16 as 4+4+4+5. The shortest lower number that fits is written: 14 sixteenths in even groups are 7/8. Only the pulled shape changes. A loop that is whole bars of the main metre is back in it. Over one and a half bars it is written as bars (`bars`), for 31/16 nobody reads.
- **A triplet is cut only whole.** Below its last whole length it keeps its steps and the bar gets shorter by a beat (`reaches`, `from.tight`): three in 4/4, 3/4, 2/4, 1/4. Pulled back, the triplet returns.
- **The same length has the same metre, whatever the way to it:** every pull starts from the metre before the first one (`from`, good only for the metre `of`), or 4/4 by way of 14 to 20 steps was 10/8 and not 5/4.
- **A signature is grouped alike, pulled or chosen** (`usual`): 17/16 is 4+4+4+5, 7/16 is 2+2+3, 5/4 is 3+2. On purpose not 9/8, 9/16 and 15/16: chosen, they go by threes, and pulled from 4/4 they keep its beats, 2+2+2+3. From 7/8 or 3+3+2 the groups stay, as those are the rhythm.
- **The end goes with the hand, not from step to step** (`flow`, `glide`, `fold`), some 25 ms behind it (`spring`), and settles on the nearest whole step. The scale of the board stays meanwhile (`room`). At the edge of the page pushing on makes the floor grow. One pull is one step for Undo, and cut hits come back as long as it is held.
- **The knob touches nothing** (the owner's rule): no bar line, repeat sign or step, nor the edge of the page (`KNOB`, `ROOM`). It is seen only when the pointer comes near (`placeNear`), while held or focused, and on a phone at the chosen shape. Its room is always kept.

## How the code is laid out

The first script, `id="core"`, is pure arithmetic and sound synthesis and never touches the page. The second is the interface, in this order: words, state and undo, sound and time, the board, touching the board, controls, the metre by hand, painting, keys.

A shape is:

```js
{ snd: 'thud', hits: '20010010', nudge: { 3: 0.2 }, beats: 4, swing: 0, walk: 0, every: 1, vol: 80, mute: false, metre: { groups: [3, 3, 2], per: 2 } }
```

- `hits` has one digit per step: `0` nothing, `1` hit, `2` accent, `3` soft.
- `nudge` moves a hit off its step, in steps.
- `beats` is the length of the loop and need not be whole: 7/8 is 3.5. Old saved patterns may have `by: 'step'` and `div` instead; `cleanShape` turns them into `beats`.
- `metre`, only if chosen by hand: how the counts are grouped, how many make a beat, and `note`, the lower number, only when it is not 2, 4, 8, 16 or 32. `inMetre` moves a shape into another metre, `remetre` does it and remembers in `was`, `prop` makes a count strong or weak again.
- `bars`, only if the metre changes: `[{ n: 4, beats: 4, metre }, { n: 7, beats: 3.5, metre }]`, for each bar its steps, length and metre. The shape then has no `metre` of its own, `hits` run through all bars and `beats` is their sum; `cleanBars` drops bars that do not add up. `pieces` takes a shape apart, `join` puts it together, and `hitAt` is the only place that turns a step into a time.
- `asked`, beside `bpm`: `[88, 1]`, the tempo before a change of metre rounded it, and how many of its notes are in a beat.
- `from`, only after the end has been pulled: the length and metre before the first pull, and `of`, the metre it is good for. A link does not carry it.
- `own: true`: the shape does not follow the main metre. `tied` keeps it true: it is there exactly when the two signatures differ.
- `walk` and `every` are Drift: so many steps ahead, every so many loops. In the code a loop is called a *turn*.

Rules worth keeping:

1. **Every change goes through `edit(key, fn)`.** That is what makes it undoable, checked, saved and drawn.
2. **Beats are computed from the loop number, never added up,** so timing cannot wander. `hitsBetween` drives sound, MIDI and WAV; `jumps` drives the picture; `seats` places the marks of a drifting shape. All ask `loopAt` which loop a beat is in and `shiftAt` how far drift has got; do not work either out anywhere else.
3. **Anything from a link or from storage passes through `cleanGroove`.**
4. **Every word is in `WORDS`, in both languages.** A test catches gaps.
5. **Both canvases are decoration.** The buttons in `#lanes` do the work, for mouse, keys and screen readers.
6. **The format of `pack` / `unpack` is public.** Links people have sent depend on it, so extend it only at the end of a row. A shape with `bars` has `0` in the place of the metre and the bars after it; `own` is a `1` after both.
7. **The page is shown once, whole** (`start`, class `ready`), when the font is in and everything is drawn, so nothing jumps while loading.
8. **Sound is booked a second ahead, and two when playing starts, before any drawing,** for a page can be busy that long. So whatever changes the sound calls `unbook` first and `pump` after, as `edit` and `travel` do; otherwise the change is heard a second late.
9. **Do not build `Intl` formatters or icons on every change.** They were most of the cost of an edit.
10. **What comes from storage may be damaged.** Read it so that the page opens anyway; the `opens` test tries it.
11. **Nothing moves under the hand.** Words that change with a number go through `wordFor`, which keeps room for the longest form. A button with nothing to do is dimmed, not hidden. One at a limit is dimmed too (`aria-disabled`, not `disabled`) but answers: a stepper's number gives one small push (`push`), a pill says the reason. Every stepper has a `can`. The scale of the heights (`longestJump`) counts neither drift nor swing.
12. **Read the saved patterns afresh before every change to them.** Another tab may have changed them.
13. **Whether it is a phone is asked of the styles, `onPhone`,** never of `innerWidth` or `matchMedia`: while a phone is being turned these lag behind, and the page broke.
14. **A message (`toast`) is shown anew each time,** so that it lies above an open window.

The embedded font is Jost cut down to the letters listed in `unicode-range` and to weights 400–700. A bolder or lighter weight, or a new letter, needs a new cut from the original.

## Where the metres and rhythms come from

Names, metres and hits are from the sources; sounds, quiet layers and what is marked as ours are not.

- **8/8 as 3+3+2 and 10/8 as 3+3+2+2:** [Asymmetrical Meters, Baylor University](https://openbooks.library.baylor.edu/rhythm/chapter/22/). Only the default; grouped in twos they would be 4/4 and 5/4.
- **Kolomyika, 2/4:** [Wikipedia](https://en.wikipedia.org/wiki/Kolomyika). Fourteen syllables, 4+4+6, make four bars.
- **After Reich, 12/8:** [Wikipedia](https://en.wikipedia.org/wiki/Clapping_Music); [Jason Yust](https://people.bu.edu/jyust/reich_final.pdf) writes that it can also be heard in 6/4 and 3/2. The score itself has not been seen.
- **Bembé, 12/8:** [Wikipedia](https://en.wikipedia.org/wiki/Bell_pattern), the seven-stroke *standard pattern*, or *bembé*.
- **Mendiani, 12/8**, a dance of Malinke girls in Guinea and Mali ([Percussive Notes, 1999](https://bmichaelwilliams.com/wp-content/uploads/2013/02/PNMamadyKeitaMendiani.pdf)). All four rows and ♩. 120 are from [Malcolm Smith's transcription after Mamady Keita](https://www.thesmith.org.uk/music/projects/vitae/rhythms/mendiani.html): the lowest drum, dununba, is on 2, 3, 11 and 12, round the first beat and never on it. The one transcription found; his alternative row for the dununba is left out.
- **Chaabi, 12/8**, Morocco. Low strokes on 5 and 11, high ones on 3 and 8, claps on 1, 4, 7, 10, told by [a musician of Club d'Elf after Brahim](https://clubdelf.wordpress.com/2009/12/04/brahim-runs-the-chaabi-down/); the same strokes in [Dub Sahara](https://dubsahara.wordpress.com/rhythms/6-8/moroccan/), who calls the rhythm Moroccan 12/8, in places Filalia, and says it accompanies most chaabi songs. The low stroke is never on a beat, and without the claps one hears the metre wrong: keep them. The tempo is ours.
- **One drop, 4/4.** Bass drum and snare together on 3, nothing of them on 1 ([Wikipedia](https://en.wikipedia.org/wiki/One_drop_rhythm)), guitar on 2 and 4 ([Wikipedia](https://en.wikipedia.org/wiki/Reggae)), hi-hat usually shuffled ([MusicRadar](https://www.musicradar.com/how-to/how-to-program-a-typical-one-drop-reggae-beat-and-add-fills)), 130 a minute ([Dubroom](https://studio.dubroom.org/tutorials-computerdub05.htm)). Counted half as fast it is a drum on 2 and 4 ([Manuel and Marshall](https://wayneandwax.com/academic/manuel-marshall_riddim-method.pdf)): the same music. The amount of the shuffle, a triplet, is ours.
- **Samba-reggae, 2/4**, Bahia, 1986, samba with Jamaican reggae: the lowest surdo on 2, the higher one on 1, snares with the off-beat of reggae, 90 to 120 a minute ([Wikipedia](https://en.wikipedia.org/wiki/Samba_reggae), [Worldwise Samba Drummers](https://www.worldwisesambadrummers.co.uk/post/what-do-samba-bands-play-part-4-what-is-samba-reggae)). The soft sixteenths between the accents and 96 are ours.
- Looked at and left out: rockers and steppers, whose bass drum is on the first beat; dancehall, whose sources contradict each other; the Javanese lancaran, whose gong is on the last beat, which is the strong one there, and our strokes would show the first.
- **Tamzara, 9/8, 2+2+2+3, accents on 7 and 8** (Թամզարա): [Karin Folk Group](https://karinfolk.am/en/dance/tamzara/) and Houshamadyan ([Palu](https://www.houshamadyan.org/mapottomanempire/vilayetdiyarbekir/palu/local-characteristics/dance-tamzara.html), where the stamps fall on 7 and 8). In Bedros Alahaidoyan's score of the song 7 is short and 8 long. Also danced by Pontic Greeks, Turks, Assyrians and Azerbaijanis.
- **Daldala, 5/8, 2+3** (Տալ տալա, in Western Armenian *dal dala*), a dance [from Karin, spread as far as Van](https://www.houshamadyan.org/mapottomanempire/vilayet-of-erzurum/kaza-of-erzurum/local-charachteristics/dance-daldala.html). The blue square is the bar most of the refrain has, 2+1+2, in [Alahaidoyan's score](https://www.houshamadyan.org/mapottomanempire/vilayetdiyarbekir/palu/local-characteristics/song-and-dance.html). The owner chose one bar for all shapes (1.45); quiet repeats of short loops were tried and are not wanted. Houshamadyan writes it as 5/4, Tom Bozigian as 5/8: the same five beats. The grouping 2+3 is our reading.
- **Jurjuna, 10/8, 3+2+2+3:** [Society of Folk Dance Historians](https://www.sfdh.us/encyclopedia/international_folk_dance_rhythms_oakes.html).
- The Armenian tempos are measured on two unaccompanied songs, so they are a singer's, not a rule for dancing.
- **Hanter-dro, 3/4** (Breton, "half a turn"), a chain dance from the country of Vannes. The red circle is the feet, *1 and 2, 3* ([Vitrifolk](http://www.vitrifolk.fr/descriptions/descriptions-france-HANTER%20DRO%201%20---%20Hanter-Dro-1.pdf), [a method for the diatonic accordion](https://www.orlulas.fr/diato/res/nmad/d/hanterdro.pdf)). The black shape is the first bar of [a tune from the collection Tonio Breizh-Izel, 1927](https://folktunefinder.com/tunes/48968). Scores are at ♩ 87 and 97 ([Breizh Partitions](https://celticscores.com/sheet-music/675_Hanter_Dro)); 92 is between them. The accent on the first step is ours.
- **French march, 2/2.** Thoinot Arbeau, *Orchésographie*, Langres, 1589 ([text](http://vitrifolk.fr/generalites/generalites-orchesographie/orchesographie.html)): eight minims, five struck and three silent, the left foot on the first, the right on the fifth, which is struck with both sticks ([Jeremy Montagu](https://www.jeremymontagu.co.uk/drumrhythms.pdf)), hence the accent. Arbeau writes no signature: 2/2, a minim as an eighth, and 66 footfalls a minute are ours.

## What a cloud session of Claude Code cannot do

Found in December 2026. These limits change, so check before relying on them.

| Wall | Way round |
|---|---|
| Making or editing a release: 403 | GitHub makes it, see Shipping in `CLAUDE.md`. One that is out can be edited only by the owner, on the site |
| The repository's description and settings: 403 | The owner does it on the site |
| `gh release`, `gh repo`, `gh pr` are refused, and `gh auth status` calls a working sign-in invalid | `gh api repos/…` works |
| Deleting a branch: the connection is cut | Leave it. The owner can delete it on the site, under Branches |
| Safari's and Firefox's engines cannot be installed directly | Push the branch, GitHub tests in Safari's. Or start `dockerd` and use the container named in `tests.yml` with `ENGINE=webkit` |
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
