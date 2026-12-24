# Kolorytm: handoff

Everything needed to carry on. How to use the page is in `README.md`, how to work here in `CLAUDE.md`, what changed when in `CHANGELOG.md`. Names in `code` are where to look.

## Where it stands

No feature is half-built. The page is <https://serhiikazarian.github.io/groove/>, served by GitHub Pages: a push to `main` goes there once the tests pass (`.github/workflows/tests.yml`), put together from `src` (`tools/build.cjs`), without the tests, tools and notes.

| File | What it is |
|---|---|
| `src/` | The page in parts: see [How the code is laid out](#how-the-code-is-laid-out) |
| `tools/build.cjs` | Puts them together into one page, `index.html`, which git does not keep, and stops if the parts reach into each other where they should not |
| `sw.js`, `app/` | A copy for when there is no network; icons and names for the home screen; `link.png`, the picture of a link in messengers; `old.js`, only for browsers from before the spring of 2024 |
| `test/core.test.cjs` | Timing maths, presets, links, WAV, weight of the page. Needs only Node |
| `test/browser.test.cjs` | Uses the page like a person. Needs Playwright with Chromium; `ENGINE=webkit` or `firefox` tries another engine, and GitHub tries all three |
| `test/theory.cjs` | The laws of music that the page must keep, written apart from it, with their sources. What theory leaves open is marked `OURS` |
| `test/theory.test.cjs` | Holds the arithmetic, the ready patterns, the dice, links and MIDI files to these laws. Needs only Node |
| `test/walk.cjs` | Random walks through the page for `browser.test.cjs laws`: after every action what is seen and heard is held to the same laws |
| `tools/guard.cjs` | Stops a release that would run over another session's: old `main`, a taken number, changes silently undone. Run by GitHub on every push and before going live, and by hand before shipping |
| `tools/slim.cjs` | Takes comments, indents and needless spaces out of the page as it is published |
| `tools/release.sh` | Makes the release on GitHub from the top of `CHANGELOG.md`. Run by GitHub |
| `LICENSE`, `font/OFL.txt` | MIT for the code; the licence of the typeface, Jost, which must travel with the font and stay out of the top folder, or GitHub takes it for the licence of the project |

## What was decided, and why

Each line is a rule that stands. *Owner* marks what the owner asked for or chose: it is changed only at the owner's word. *Ours* is taste and may be changed. How a thing came about is in the commits and under Releases.

**What it is**

- **It must be true to music** (owner, the first rule). Names, numbers and mechanisms follow real theory, or they go. Nearly always one main metre rules, and it may change; the thud is the strong beat; whatever one does must show in the picture and the behaviour by the laws of music. `test/theory.cjs` holds every release to this. A new feature that can meet a metre gets its action in `test/walk.cjs` first. If a law stands in the way, find out what theory says before touching it; only what is marked `OURS` may be changed by taste, and that is the owner's to decide.
- **A quirky metronome, not a drummer simulator.** No drum kit, samples or mixer.
- **The name is Колоритм, in English Kolorytm.** The storage keys (`kolo.`) and `window.kolo` keep the older name, or people would lose their saved patterns. In Ukrainian *коло* still means a loop.
- **A web page in one file,** with no account, no network and nothing to install. `sw.js` and `app/` are an extra; without them the page works. From the second visit on the page opens from its copy at once (owner: *I do not want to wait*), and the newest is fetched behind it. A page nobody has touched turns into the new version by itself, one in use never does: it gets a dot at ⋯ and a button in the menu (`tellOf`). On an iPhone the home screen version keeps its own saved patterns, apart from Safari's.
- **Few controls in sight:** steps, tempo, the metre by the count, the sound by the name. The rest is behind Fine-tune and ⋯. **One way to do one thing:** hits are set on the floor only, the metre is opened from its signature only.
- **Few words,** plain, Ukrainian and English equal. The help under ⋯ says what to do or what one gets, without theory, a line or two each, and the menu fits a window 580 px high. The line under the board speaks only when it has something to say.
- **Nothing of the user's is lost without a word.** A pattern from a link is a guest (`guest`, `remember`): the stored one stays until the guest is changed, and then goes to the saved ones. A deleted pattern can be brought back until the window closes.
- **Not chosen, do not offer or bring back:** a counter of hits; a second signature among the controls; numbers under the names; four steppers or a switch *all shapes / this one* for the metre; a bridge in the metre window; the button *Same as at the top*; one button with the sound in the panel; shapes without words, or before the word, for the sounds; an angle beside a plain name; a large signature above everything; rolling along a line; saying after how long everything repeats; a pale empty track or a sunk bar for *Add a shape*; *Clear* that keeps the empty shapes; *beats | division*.

**The panel, the windows, practice**

- **On a wide page the panel is one row at the foot of the window,** Play in its middle (owner's drawing). Fine-tune opens above it and covers the tracks, which keep their size and scroll behind it (`#stage`, `view.covers`); the chosen shape is pushed up with it (`seeChosen`). The scroll bar lies in the side margin. A window lower than 561 px scrolls as a whole.
- **On a phone the settings of the chosen shape are one row above Play,** always in sight. Sounds and Fine-tune open over it, one at a time. Held sideways there is no height for that, and the row stays under the board.
- **The sounds open at the name of a shape** (`placeSounds`, owner), under it or, with no room there, above, at the first press, also from another open window. A press on the arches only chooses the shape, so on a wide page the steps reach no more than 30 px above the floor (`placeSteps`). A choice closes the window (`shutSounds`); only the arrow keys leave it open. The raised name looks the same open and closed but for its angle (owner).
- **A press outside an open window closes it and does nothing else.** Two exceptions: Play closes and plays, and the name of another shape opens the sounds there.
- **Add a shape is a round plus under the last shape** (`#bAdd`, owner), and what it adds comes at the bottom, right where it was pressed; so does a copy.
- **A new shape plays at once** (`starter`, `PARTS`, owner: *something minimal and suitable*): as long as the loops of the main metre, in its eighths, with what its sound usually does. The thud has the strong beats, the knock the weak ones, the tick every beat, the clack halfway between, the ding the first of the bar, the hiss every step, softly. This is the ordinary drumbeat ([Open Music Theory](https://viva.pressbooks.pub/openmusictheory/chapter/drumbeats/)), in 3/4 the [waltz](https://www.soundbrenner.com/blogs/articles/waltz-rhythm); ding, clack and uneven metres are ours. If some shape plays exactly that, the next in the row of that sound is taken; the thud always keeps to the strong beats.
- **Clear** leaves one empty shape (`blank`); metre, tempo and saved patterns stay.
- **Steps never touch hits.** A new step is an empty one at the end, a step less takes the last. *Even out* spreads the hits there are. **Mirror** turns round what is seen, with drift where it has got to.
- **What is for practice stands under ⋯:** count-in, Silence, climbing tempo, all off at first. Links, saved patterns, MIDI and WAV know nothing of them. Only the count-in is remembered: Silence left on looked as if the sound were broken. The count-in is the first bar of the main metre, on beats below zero (`countIn`). The tempo climbs exactly on a bar line (`nextRise`, `riseUntil`); the number shown is the one heard, `pattern.bpm` stays the pattern's own, and a tempo set by hand becomes that. Silence counts loops of the main metre (`mainLoop`).

**Sound**

- **A step tapped while nothing plays is heard,** as loud as it will be. One made empty and a muted shape are silent, and so are dragging and sliding.
- **WAV sounds as it does live:** only the peaks are turned down (`wavFile`), as the browser's compressor does. Lowering the whole file made it up to 7 dB quieter. A worker does the sums (`computeWav`). In MIDI a note ends before the next one of the same sound, from whichever shape.
- **Swing never moves a count.** It makes the second of two steps late only where steps cut a count in two, four or eight (`swings`); elsewhere the reason stands in place of the slider. Straight is 50%. Empty steps stand late too (`stepTime`). A single hit moved by hand leaves its dot.
- **The thud and the clack stay as they are:** the owner compared three struck ones each and preferred them.

**The picture**

- **The picture is the score.** Each rhythm has its own floor, one loop long, and hits are edited right under the arches. A longer gap is a higher jump, by the square root of the gap.
- **Shapes in different metres share the short note, and it is seen** (owner: *the sixteenths must be common*): floors have one scale of time on every screen, and a sixteenth of 4/4 stands right under one of 17/16. So ready polymeters give both shapes steps of the same note. Only steps under 7 px are stretched.
- **A track is gone exactly where its loop ends,** and one shorter than the longest ends with a repeat sign (`drawRepeat`), not with a double bar line, which ends a section. A drifting shape has none, for its next loop differs. **:| becomes :)** when all shapes meet, only where the full cycle lasts at least eight seconds.
- **The ring round Play is the full cycle** (`fillRing`, `cycleOf`), only if that is longer than the longest loop. Drift counts, and so does a muted shape. Its flare is an outline, which takes no room; as a box it brought up a scroll bar. While empty it is all one colour, or a graphics card draws a speck.
- **The sign in the Play button fills the whole button** (its `svg`), and only the drawing in it is small: a small box of its own was put on another fraction of a pixel when the button grew under the mouse, and the square moved.
- **The first beat starts clean.** Nothing is drawn or faded in before it. Where a loop begins without a hit, the arch that comes in from the loop before stays as it is, before Play, during the first jump and after (owner): only the shape, which starts from the floor, flies a lower way of its own to the first hit, and that way is not drawn (`firstArch`). Not chosen: drawing it too, two arches over each other, and turning one into the other, which made the picture leap.
- **The thud is on top** (`thudFirst`, owner): in ready patterns, the dice, whatever comes from storage or a link (`opened`), and after every change (`edit`). **Only one added by the plus or copied stays at the bottom** (`below`, owner, 1.93) and leads from there, also in links and when saved. Given another sound it loses the mark. Nobody can order shapes by hand.
- **Drift is shown quietly.** A mark slides to its next place once its hit has sounded there for the last time, with a trail (`drawTail`) to the right in the colour of the marks; none in Silence or when muted. A mark about to leave does not take the colour of the track. Under the name the word *зсув* starts to the left letter by letter exactly when the hits move (`nudgeWord`), and a tap on it opens Fine-tune. Bars, arrows, angles and strokes did not last. With this line the name stands higher as a whole (`.drifts`).
- **Things to press have depth, music is flat.** Buttons are raised, fields are wells, no outlines, all from the `--shadow-*` and `--emboss` variables, after the owner's Recorder Design System. Shapes and arches stay flat, like Bauhaus. Warm light and dark grounds, Jost.
- **Colour is never the only sign:** each sound has its own outline, hits differ by size and fill. Play is light on the dark ground and dark on the light one (`--go`), the clack sand and walnut (`--clack`).
- **The icon is Ararat as seen from Armenia:** Little Ararat on the left, Great Ararat on the right, the sun going down between them. Do not mirror it.
- **The picture of a link** (`app/link.png`) shows one bar cut in two, three and four, with the shapes on the slopes of their arches. Never put one on top of an arch like a cap: to the owner that looked like breasts. The owner chose the version closest to the first; a new composition was too busy.
- **The page stands on common lines** (owner). The side margin is 16 px, and so is the one above the top buttons. On a wide page the name and the speaker are centred on the floor line, the word *зсув* on the dots, the signature over the speaker, its top level with the longest stroke (`lane.y`); the plus stands under the speakers. On a phone the row of Play goes from margin to margin, and the speaker stands over the knob at the end of the floor. The first dot, and on a phone the plus, stand on the first beat and leave the margin on purpose. The version is small in the left corner of the menu, the language in the right one.
- **A quiet line parts the tracks** (`.lane::after`), so that a signature is seen to belong to the name below it: it stands as far below the line as the name above it, 12 px (`air`), in low tracks down to 4.
- **Signatures are smaller than names,** 55 by 28 px, on a phone 50 by 26. Pills never touch, grown under the pointer either: they grow by the same few pixels whatever their width (`pointerover`). With a finger an unseen edge keeps about 44 px to hit. The words on a sunk button stand a pixel lower; set the side padding of a pill with `padding-inline`, or this is lost.
- **Text may be larger than we set it.** The owner's browser seems to have a smallest font size of 18. To see it so: Chromium with `--blink-settings=minimumFontSize=18`.
- **Older browsers get `app/old.js`,** and only they load it. Tried in Safari's engines of 16.0, 16.4, 17.0 and 17.4 (`mcr.microsoft.com/playwright`, v1.27.1, v1.32.3, v1.37.1, v1.42.1, with the same version of the npm package). iOS 16.7 is the last for iPhone 8 and X. The page's script must stay inside a function: up to Safari 17.3 functions in a mere block do not see its names ([WebKit 163209](https://bugs.webkit.org/show_bug.cgi?id=163209)), and the page stays blank there.

**Movement**

- **What is touched answers,** briefly, and ends at rest. The owner asked for *a little* livelier: do not add more lightly. With less motion asked for by the system none of this moves.
- **The digits of a signature roll like a counter's** (`roll`), up to a larger number, down to a smaller one, and there is only ever one number in the window, no halves of two (owner). Numbers in between are not shown, for they would be metres that were never there. Under a pointer it rocks and does not grow (`waver`), and while it plays the same on the first beat of its bar.
- **The chosen shape is a string** (`drawGround`, `plucked`): its floor and its name have its colour, and as it is chosen the floor is plucked once. It is thicker than the floor upwards only, and held between the bar lines and the repeat sign, never under them. **At rest it stirs by itself** (`doze`, `humming`, owner): about a second after the page opens, then every 12 to 18 seconds without a touch, for two seconds. A press or a key stills it, and between times nothing is drawn.
- **The floor gives under a landing** (`dipsOf`), near an end at the other end too. At the right end only when the shape comes round from there (`again`): as the track starts nothing has, and the owner took that twitch for a fault (1.93).
- **The shapes wiggle when Play is hovered and not pressed** (`itch`, `leanOf`, owner): after nine seconds of a mouse on it, again every five. Never by touch. A press stills them at once. The lean is a slant and no turn, for a circle that turns looks still.
- **They shiver while the sound is on its way** (`shiverOn`, owner), from the press of Play to the first beat heard, and are calm in the last 70 ms. Nothing waits for it. Only on the floor, never in the air, and not in a count-in.
- **Shapes turn in a jump over 20 px high** (`turns`), the hiss in any that lasts at least .09 s (owner), the clack not under .2 s: quicker it would only flicker.
- **Nothing goes out in one picture** (owner: torn movement at a fast tempo): a hit glows out in its own time (`glowsOf`), the arch just left darkens (`drawLight`), the arches of a drifting shape change places softly (`turned` in `picture/floor.js`), and quick hits press the shape and the floor less (`press`).
- **A dragged hit takes its arches along** (`towBy`, `towOn`, owner). Only what is seen is eased, the pattern changes at once.
- **The strokes of the count stand still** while playing (owner).
- **A shape comes and goes gradually** (`moveFrom`, `moveOn`, owner), and so do a copy, *Remove* and Undo of these. Ready patterns, the dice and *Clear* change at once. Which row came or went is found by comparing the two lists; shapes have no identity of their own, and none in links or storage.
- **Fine-tune opens gradually** (`showFine`, `openOn`): heights are measured first, so the page is always exactly as high as the window. The canvases keep the larger size meanwhile, or half of the pictures are lost.
- **The ring under a pointer is drawn on the canvas, with the marks** (`drawHalos`, `stepUnder`), a true circle round the very mark a click would change, clear of the floor line and larger than a strong hit (`haloSize`).
- **The clack among the sounds rocks every eight to ten seconds** (`rock`), started by a timer, so that nothing runs between times.

**Metre: what is where**

- **The main metre stands beside the thud** (`placeSigns`, `view.leads`, owner). Without a thud no shape has it. A shape in another metre always shows its own; one that shares the main metre shows it while it is chosen, and whenever the shape just above it is in another one, or a bare track under a 9/8 would read as 9/8. **Only the signature about to be changed is light,** of the chosen shape and bar; the others are dark with bright digits, never pale. Light means *chosen*, not *main*.
- **The window does one thing:** beside the shape that leads it changes the main metre, for all that share it, beside another shape that one alone, and it says which. A shape comes back to the main metre by choosing the same signature. Nothing in the window moves, buttons with nothing to do are dimmed, and it does not cover the shape it belongs to.
- **Beats are marked by a short stroke right above the arches,** like the scale of an old Braun device, the stronger the longer. Only the border between two bars has a line through the arches (`lines`, `drawBarLines`), solid, 3 px, down to the floor. Numbers stand at the strong beats and the last beat of every bar: 4/4 reads 1, 3, 4, 7/8 reads 1, 3, 5, 7. Where they do not fit, only the 1 stays. A number that stands already at the same place over a track above is not written again (owner), only its stroke. Screen readers are told every number.
- **Strong beats are set by a stroke with Shift held,** or by a long press of a finger (`strengthen`, owner). A plain click does nothing. Keys and screen readers need no Shift. The first, second and last stroke of a bar cannot be set, and say why (`sayWhyFixed`). No two stand side by side: a new one pushes its neighbours, so one tap turns 2+2+3 into 3+2+2. This follows Lerdahl and Jackendoff, two or three apart at every level, a model of Western tonal metre and no law for all music ([Sullivan](https://www.mtosmt.org/issues/mto.23.29.1/mto.23.29.1.sullivan.html), 3.8). Rows that are plain, or on the strong beats and nowhere else, take the new accents; other hits stay.
- **An empty dot on a count is larger than one between two** (`weigh`), only where the steps cut every count evenly.
- **The metre can change from bar to bar,** at most four bars and 32 steps. The first signature stands in its usual place, the others right after their bar lines (`placeTags`), on a phone in a row by the name. Steps, *Even out* and the metre belong to the chosen bar, whose floor is in colour. The main chain belongs to all shapes that share the metre, any other shape can have one of its own. A new bar is a copy of the last.
- **4/20 has a surprise,** a leaf for eight seconds. Fade it with `opacity` and an easing that does not overshoot: `visibility` with a springy one flips too early. **13/20** is thirteen steps, five to a beat (`note` in the code).
- **The page opens in one metre:** 4, 3 and 8 steps in one bar of 4/4 show what steps do.
- **A name never sounds like a metre the pattern is not in** (owner). A number word is always the metre at the top, so three and five even hits in 4/4 are Тріоль and Квінтоль. No digits in the window of patterns. A rhythm with a real name bears it.
- **What a step is, is told by a hint** (`stepsInWords`), after a second or a long press: *5 eighth notes*; 3, 5, 6 and 7 have names, and then the name alone. Where no note fits, it counts over the whole bar in the note of the lower number: never reduce it, and do not say *counts*. *Steps* was not renamed to *bars*, as a bar has a metre of its own.
- **The note in that hint is the one a musician would write** (`stepNote`): of a tuplet, the closest normal division below its number ([Rhythm and meter, 21](https://openbooks.library.baylor.edu/rhythm/chapter/21/)). Seven in 3/4 or 6/8 are plain eighths, five in 3/4 quarters. A bar of dotted beats is cut into the beats and into the counts, never into three quarters, for that is 3/4: so in 6/8 five are eighths, 5:6, with the ratio written out. **No tuplet goes across the beats** (`nested`): it takes whole beats, or a beat has whole tuplets; else it is one to the whole bar, nine in 6/8 as 9:6, and in uneven bars only the ratio is said. That a tuplet divides the beat is [the ordinary meaning](https://en.wikipedia.org/wiki/Tuplet); that every one is held to it is ours. Gould, *Behind Bars*, is said to know both ways, five in the time of three and of six ([MuseScore](https://musescore.org/en/node/353842)); the book itself was not seen. A dot stays only where the beats are dotted. Even numbers need no tuplet: four in 3/4 or 6/8 are dotted eighths, though in 6/8 a duplet [is commoner](https://en.wikipedia.org/wiki/Tuplet). The one exception is 24 in 4/4, a sextuplet; six in 4/4 stay triplets.

**Metre: how it works**

- **The metre says how long the bar is, steps cut it into equal parts,** and nothing else sets a shape's time. Steps never change the metre.
- **One beat for the whole board:** the eighth (ours) is equally long in every signature. **Polyrhythm** is one bar cut in different ways, three against four in one 4/4; **polymetre** is bars of different length over one short note, 4/4 beside 7/8.
- **Every loop begins on the one** (ours): no upbeat, no cycle whose weight is on its last beat, as the Javanese gong has it.
- **A hit moved by hand stays within half a step of its own** (`nudge`), so it changes neither the metre nor the length. A length that is no whole number of notes has no signature; then only beats are counted. Until a metre is chosen by hand, `metreOf` works it out from the length and, where that is not enough, from the hits.
- **The main metre is the thud's** (`leadOf`, `tied`, `mainOf`, owner: *the thud is the strong beat*). Of several the top one leads, a muted one too. A shape has `own` exactly when its signature is not the thud's. The tempo's note, count-in, Silence, climb, bar line and MIDI go by it; the full cycle does not. Theory allows either, for a strong beat is a place in the bar and not an instrument.
- **Without a thud all shapes are equal** (owner). Window, stroke and pull change that shape alone (`isLed`, `alone`). The tempo, count-in, Silence, climb and MIDI still count one metre (`mainOf`): what most shapes play, in a draw what the lowest sound does (`DEEP`), for listeners prefer a stable bass (Lerdahl and Jackendoff, Metrical Preference Rule 6). *Surprise me* always has a thud (`dice`).
- **A shape whose signature equals the main one is back in the main metre** (`tie`), once the window is closed. A muted shape counts. 2+2+3 and 3+2+2 are one signature, and each keeps its strong beats.
- **On the way** (`held`, `hold`, `free`), while an end is pulled, the signatures and the tempo go along (`ahead`, `leader`); Silence, count-in and climb wait (`ruler`). The whole movement is one step for Undo.
- **The main metre changes only by such a choice.** Ready, thrown and loaded patterns get their metres written in (`settle`), so no edit makes the page guess anew.
- **The main metre is heard, not only seen:** in a ready polymeter most shapes are in it, and the other metre is one quiet shape. A listener holds on to one metre at a time (Justin London, in [Tabak, 2.4](https://www.mtosmt.org/issues/mto.26.32.2/mto.26.32.2.tabak.php)), and long odd riffs can be heard over a steady 4/4 or for themselves, both rightly ([Music Theory Online](https://www.mtosmt.org/ojs/index.php/mto/article/view/231/20)). MIDI bears the main metre, for a file without one [is read as 4/4](https://www.music.mcgill.ca/~ich/classes/mumt306/StandardMIDIfileformat.html).
- **The tempo counts the beat of the main metre** (`beatNote`). The lower number names it; in 6, 9 and 12 grouped in threes it is a dotted note, in 6/4 too ([Open Music Theory](https://viva.pressbooks.pub/openmusictheory/chapter/compound-meters-and-time-signatures/)). Uneven eighths count eighths; uneven sixteenths, 7/16 and 17/16, give the tempo in quarters (owner), for 400 a minute is not felt as a beat, while the strokes and the count-in count sixteenths. 8/8 as 2+2+2+2 counts quarters, 13/20 too. No bar counts a note longer than itself. With changing bars the first gives the note. Hits and other shapes never change it. `bpm` in the state counts the beats a loop is measured in; only `player/pace.js` and `setTempo` convert. The note's own hint (`words.theNote`) never says beat, for in 7/16 the quarter only gives the speed.
- **A new metre keeps the speed, but for a hair:** the number goes to the nearest whole one, and the speed with it, so what is shown is what sounds. `asked` brings back exactly the tempo set by hand (`metred`).
- **Choosing a metre never loses hits.** What a shorter bar has no room for is remembered (`remetre`, `was`), so 4/4 → 3/4 → 4/4 brings back everything. Undo, a reload and a saved pattern keep that memory, a link does not. A new number of steps, *Even out*, *Mirror*, *Earlier* and *Later* begin it anew.
- **Hits on the beats go with the beats** (`byBeat`, owner: *the thud must agree with the strong beats*). A row whose every hit is on a beat keeps its beats, not its times: four even hits of 4/4 are 1, 4, 7, 10 of 12/8. Every sound does it. Not between 4/4 and 2/2, the same beat written longer. **12/8 has two strong beats, 1 and 7,** as 4/4 has 1 and 3 (`fourBeats`, `strongs`; [the third beat is slightly stronger](https://human.libretexts.org/Courses/Sierra_College/Equipping_the_Musical_Ear/04%3A_Compound_Meter/4.05%3A_Compound_Quadruple_Meter)). Few steps that all fall on beats are no polyrhythm: two in 4/4 are 1 and 3, and in 5/4 they become five steps with hits on 1 and 4. Other hits stay where they sound; a plain row takes the pulse; a polyrhythm spreads over the new bar. In the ready patterns the thud misses a strong beat only where the rhythm wants it: Tresillo, Quintuplet, The limp (our own), and four that leave even the first beat without it: Mendiani, Chaabi, One drop, Samba-reggae.
- **A signature says how the bar goes** (`plainly`, `written`, in `tied`; owner). A bar whose strong beats are those of a plainer metre is written as that one: 6/8 in twos is [3/4](https://www.open.edu/openlearn/history-the-arts/music/an-introduction-music-theory/content-section-3.8), 8/8 in twos 4/4, 10/8 in twos 5/4, 6/4 in twos 3/2, and 5/20, 10/20, 15/20 in fives are 1/4, 2/4, 3/4. The last is a fraction reduced (ours), only in fives, where one five is one beat; it is not like a piece in 4/3 written in 4/4, where the bar gets another length. It happens once the window is closed, and to stored patterns and links as they open. Nothing that sounds changes. An even number of eighths chosen in the window begins with two threes, 14/8 too.
- **A signature stands only where the metre changes,** as in written music ([Time signature, LibreTexts](https://human.libretexts.org/Bookshelves/Music/Music_Theory/Understanding_Basic_Music_Theory_(Schmidt-Jones)/02%3A_Notation_-_Time/2.03%3A_Time_Signature)): three bars of 2/2 and one of 3/2 have two signatures. So the bars before the last are one part, chosen and changed together, and a long track is not limited to four bars. Bars added in the window stay each by itself.
- **A signature is grouped alike, pulled or chosen** (`usual`): 17/16 is 4+4+4+5, 7/16 is 2+2+3, 5/4 is 3+2. On purpose not 9/8, 9/16 and 15/16: chosen, they go by threes, and pulled from 4/4 they keep its beats, 2+2+2+3.

**Metre: pulling the end of a floor**

- **It adds or takes whole steps, and a step stays as long as it is** (`lengthen`, `controls/ends.js`), the other way round from *Steps*. The groups stay and more come after them (`grown`): 4/4 and a sixteenth are 17/16 as 4+4+4+5. The shortest lower number that fits is written: 14 sixteenths in even groups are 7/8. Only the pulled shape changes.
- **A track keeps its own metre** (owner: *it must simply agree with music theory*, *with common sense, with logic*): its whole bars stay, and what is left over is a bar of its own, 7/16 twice and 3/16. Only a rest no longer than one beat joins the last bar (`joint`), so 4/4 and a sixteenth stay 17/16 and 6/8 and three eighths are 9/8; where the beats are unequal, only a single count joins. No source gives a rule: 22/16 is easier to read as [4/4 and 6/16](https://www.premierguitar.com/obsessive-progressive-how-to-decode-advanced-polymeters) (the page writes 4/4 and 3/8), and 19/16 the same page reads both ways; here it is whole. Where the border lies is ours. Another metre is taken only where its own does not go in evenly, and only in two cases: a shape other than the thud that is whole bars of the main metre joins it, if a step stands on every bar line; and a loop exactly as long as the one bar of another shape shares that bar.
- **No bar line falls inside a step.** Lengths where one would are left out, as those are that no note measures. The laws are `pulledWrong` in `test/theory.cjs`.
- **A triplet is cut only whole.** Below its last whole length it keeps its steps and the bar gets shorter by a beat (`reaches`, `from.tight`). Pulled back, the triplet returns.
- **The same length has the same metre, whatever the way to it:** every pull starts from the metre before the first one (`from`, good only for the metre `of`).
- **The end goes with the hand, not from step to step** (`flow`, `glide`, `fold`), some 25 ms behind it (`spring`), and settles on the nearest whole step. The scale of the board stays meanwhile (`room`). At the edge of the page pushing on makes the floor grow. One pull is one step for Undo, and cut hits come back as long as it is held.
- **The knob touches nothing** (owner): no bar line, repeat sign or step, nor the edge of the page (`KNOB`, `ROOM`). It is seen only when the pointer comes near (`lightKnob`), while held or focused, and on a phone at the chosen shape. Its room is always kept.

## How the code is laid out

Since 1.91 the page is written in parts, in `src/`. The folders stand one above another, and a file takes only from its own folder and from those before it, never the other way round:

| Folder | What is in it | It knows nothing of |
|---|---|---|
| `music/` | Arithmetic of beats, metres, steps, tuplets; the ready patterns; links | sound, the page |
| `sound/` | The six sounds as numbers, WAV and MIDI files | the page |
| `page/` | Finding and making elements, words in two languages, storage, messages | what it is used for |
| `state/` | The pattern, what is chosen, what the hand is in the middle of, settings for practice | how it is shown |
| `player/` | Booking hits, the clocks, the climb of the tempo | changes and pictures |
| `editing/` | `edit`, Undo, the metre by hand, saved patterns | pictures and buttons |
| `picture/` | Everything drawn on the two canvases | buttons |
| `board/` | Measuring the page, where things stand, the buttons over the floors, one picture (`frame`) | who presses them |
| `controls/` | One file for each thing that is pressed, pulled or typed | |
| `main.js` | Puts them together and starts the page | |

`styles/` are the styles, joined in the order of their numbers, `page.html` the elements of the page, `early.js` what runs before anything is shown, `typeface.css` the font. The first two folders are the script `id="core"`, which the tests and the worker for WAV use alone; the others are the second script, inside one function (see *Older browsers* above).

- **Upwards only by a bell.** Where a lower part has news for an upper one, it rings a `bell` (`patternChanged`, `repaint`, `pageTurned`, `pictureBegins`), and the upper one has asked to be told. `main.js` shows what follows a change of the pattern.
- **What one file gives, others take openly** (`import { … } from`), and only the file that has a name gives it another value. All files are joined into one script, so no two may have the same name at their left edge. `tools/build.cjs` checks all of this at every build, with the tests too, and says what is wrong.
- **Names are long because they cost nothing:** in the page that is sent those of the second script get two letters. To look for a fault in a browser, build the page as it is written: `node tools/build.cjs index.html full`.
- `view` is all that is known of where things stand on the board; `board/place.js` says what is known of a lane.
- `tools/guard.cjs` compares lines file by file, so it does not see across the move into `src` (1.91). That nothing changed in it was proved by the same random actions in both pages.
- Everything in `test/`, `tools/`, `sw.js` and `app/old.js` is laid out by Prettier: `npx prettier --single-quote --print-width 150 --arrow-parens avoid --quote-props preserve --object-wrap collapse --trailing-comma es5` (`none` for `app/old.js`, which old browsers read).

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
- `below: true`, only for a thud that was added or copied: it stays at the bottom.
- `walk` and `every` are Drift: so many steps ahead, every so many loops. In the code a loop is called a *turn*.

Rules worth keeping:

1. **Every change goes through `edit(key, fn)`.** That is what makes it undoable, checked, saved and drawn.
2. **Beats are computed from the loop number, never added up,** so timing cannot wander. `hitsBetween` drives sound, MIDI and WAV; `jumps` drives the picture; `seats` places the marks of a drifting shape. All ask `loopAt` which loop a beat is in and `shiftAt` how far drift has got; do not work either out anywhere else.
3. **Anything from a link or from storage passes through `cleanGroove`.**
4. **Every word is in `WORDS`, in both languages.** A test catches gaps.
5. **Both canvases are decoration.** The buttons in `#lanes` do the work, for mouse, keys and screen readers.
6. **The format of `pack` / `unpack` is public.** Links people have sent depend on it, so extend it only at the end of a row. A shape with `bars` has `0` in the place of the metre and the bars after it; `own` is a `1` after both, and `below` one more.
7. **The page is shown once, whole, in one frame** (`start`, class `ready`), when the font is in and everything is drawn. Before it there is only the ground, however slow the network. Do not show anything earlier: twice the owner saw a lone button on an empty page and took it for a fault. Until then `body` is not laid out at all (`display: none`), and the typeface stands before the scripts, so it is unpacked while they are read. `ready` comes before the drawing, in the same go. The page is never empty for good: without the typeface it opens after a second and a half, with a broken script after three. When it loads itself anew, the browser holds the old picture until the new one is whole (`expect` in the head). The test `whole` looks at every frame.
8. **Sound is booked a second ahead, and two when playing starts, before any drawing,** for a page can be busy that long. So whatever changes the sound calls `unbook` first and `pump` after, as `edit` and `travel` do; otherwise the change is heard a second late. Between the two everything booked plays on by the old clock (`before`), and `pump` takes back only what is still more than `SURE`, 30 ms, away (`rebook`): so no hit is lost, doubled or cut, however slow the change is. A sound that may have begun is never stopped, by Stop neither, for that clicks.
9. **The first Play is prepared** (`prepare`): the sound card and the six sounds are made in small bits after the page has opened, and stay asleep; the press of the mouse wakes them before the click. Do not make them on the press: that took 50 to 150 ms. After Stop the sound stays awake, on purpose: Chrome lets the loudspeaker rest by itself, and elsewhere the next Play from the keyboard would come later, which the owner has minded twice.
10. **The picture has its own even clock** (`audible`), led by that of the sound, which goes in steps of 10 ms and more. Sound is never booked by it. A loudspeaker may say all the time anew how late it is, or only after the start, so while it plays the picture never goes back or stands for a correction (`audibleOnward`, `following`): it goes at half to one and a half times the speed until it is with the sound, rests only where the sound itself stands, and leaps only when more than a quarter of a second behind. A loudspeaker that has not yet said how late it is is waited for on the floor, .2 s at most and only once (`untilFirst`). Chrome in the cloud knows the delay from the start, so the test `onward` makes both cases by hand, and the owner's own computer is the real proof.
11. **`layout` measures the page, `arrange` only puts things in their places.** While a track or Fine-tune opens only `arrange` is done for every picture; reading a size right after writing a style there makes the browser lay out the page several times a picture. The buttons of the steps are rewritten only when something but their height has changed.
12. **Do not build `Intl` formatters or icons on every change.** They were most of the cost of an edit.
13. **What comes from storage may be damaged.** Read it so that the page opens anyway; the `opens` test tries it.
14. **Nothing moves under the hand.** Words that change with a number go through `writeWord`, which keeps room for the longest form. A button with nothing to do is dimmed, not hidden. One at a limit is dimmed too (`aria-disabled`, not `disabled`) but answers: a stepper's number gives one small push (`push`), a pill says the reason. Every stepper has a `can`. The scale of the heights (`longestJump`) counts neither drift nor swing.
15. **Read the saved patterns afresh before every change to them.** Another tab may have changed them.
16. **Whether it is a phone is asked of the styles, `onPhone`,** never of `innerWidth` or `matchMedia`: while a phone is being turned these lag behind, and the page broke.
17. **A message (`toast`) is shown anew each time,** so that it lies above an open window.

The embedded font is Jost cut down to the letters listed in `unicode-range` and to weights 400–700. A bolder or lighter weight, or a new letter, needs a new cut from the original.

## Where the metres and rhythms come from

Names, metres and hits are from the sources; sounds, quiet layers and what is marked as ours are not.

- **8/8 as 3+3+2 and 10/8 as 3+3+2+2:** [Asymmetrical Meters, Baylor University](https://openbooks.library.baylor.edu/rhythm/chapter/22/). Only the default. That in twos they would be 4/4 and 5/4 is our reasoning, not the book's.
- **Kolomyika, 2/4:** fourteen syllables, 4+4+6, make four bars (Olha Kovalchuk, [*Народознавчі зошити* 2, 2012](https://nz.lviv.ua/archiv/2012-2/12.pdf), who also finds it in 3/4, rarely; [Encyclopedia of Ukraine](https://www.encyclopediaofukraine.com/pages%5CK%5CO%5CKolomyikaIT.htm)).
- **After Reich, 12/8:** [Wikipedia](https://en.wikipedia.org/wiki/Clapping_Music); [Jason Yust](https://people.bu.edu/jyust/reich_final.pdf) writes that it can also be heard in 6/4 and 3/2. The second hand shifts after every *eight or twelve* bars (Wikipedia); an outside reviewer says the score has twelve, and [one version in code](https://gist.github.com/daveyarwood/4d5709725a123d6d9cf21cd020f24ad7) plays twelve. Eight is our choice, the shorter one. The score itself has not been seen.
- **Tresillo and son clave:** [Wikipedia](https://en.wikipedia.org/wiki/Tresillo_(rhythm)), [Wikipedia](https://en.wikipedia.org/wiki/Son_clave).
- **Bembé, 12/8:** [Wikipedia](https://en.wikipedia.org/wiki/Bell_pattern), the seven-stroke *standard pattern*, or *bembé*.
- **Mendiani, 12/8**, a dance of Malinke girls in Guinea and Mali ([Percussive Notes, 1999](https://bmichaelwilliams.com/wp-content/uploads/2013/02/PNMamadyKeitaMendiani.pdf)). All four rows and ♩. 120 are from [Malcolm Smith's transcription after Mamady Keita](https://www.thesmith.org.uk/music/projects/vitae/rhythms/mendiani.html): the lowest drum, dununba, is on 2, 3, 11 and 12, round the first beat and never on it. The one transcription found; his alternative row for the dununba is left out.
- **Chaabi, 12/8**, Morocco. Low strokes on 5 and 11, high ones on 3 and 8, claps on 1, 4, 7, 10, told by [a musician of Club d'Elf after Brahim](https://clubdelf.wordpress.com/2009/12/04/brahim-runs-the-chaabi-down/); the same strokes in [Dub Sahara](https://dubsahara.wordpress.com/rhythms/6-8/moroccan/), who calls the rhythm Moroccan 12/8, in places Filalia, and says it accompanies most chaabi songs. The low stroke is never on a beat, and without the claps one hears the metre wrong: keep them. Both sources are musicians' blogs; no Moroccan or scholarly transcription was found, in French or Arabic either. The tempo is ours.
- **One drop, 4/4.** Bass drum and snare together on 3, nothing of them on 1 ([Wikipedia](https://en.wikipedia.org/wiki/One_drop_rhythm)), guitar on 2 and 4 ([Wikipedia](https://en.wikipedia.org/wiki/Reggae)), hi-hat usually shuffled ([MusicRadar](https://www.musicradar.com/how-to/how-to-program-a-typical-one-drop-reggae-beat-and-add-fills)), 130 a minute ([Dubroom](https://studio.dubroom.org/tutorials-computerdub05.htm)). Counted half as fast it is a drum on 2 and 4 ([Manuel and Marshall](https://wayneandwax.com/academic/manuel-marshall_riddim-method.pdf)): the same music. The amount of the shuffle, a triplet, is ours.
- **Samba-reggae, 2/4**, Bahia, 1986, samba with Jamaican reggae: the lowest surdo on 2, the higher one on 1, snares with the off-beat of reggae, 90 to 120 a minute ([Wikipedia](https://en.wikipedia.org/wiki/Samba_reggae), [Worldwise Samba Drummers](https://www.worldwisesambadrummers.co.uk/post/what-do-samba-bands-play-part-4-what-is-samba-reggae)). Some schools are said to have the lowest one on 1 instead; no source for that was found. The soft sixteenths between the accents and 96 are ours.
- Looked at and left out: rockers and steppers, whose bass drum is on the first beat; dancehall, whose sources contradict each other; the Javanese lancaran, whose gong is on the last beat, which is the strong one there, and our strokes would show the first.
- **Tamzara, 9/8, 2+2+2+3, accents on 7 and 8** (Թամզարա): the metre from [Karin Folk Group](https://karinfolk.am/en/dance/tamzara/), the accents from Houshamadyan alone ([Palu](https://www.houshamadyan.org/mapottomanempire/vilayetdiyarbekir/palu/local-characteristics/dance-tamzara.html), where the stamps fall on 7 and 8). In Bedros Alahaidoyan's score of the song 7 is short and 8 long, and the marks stand on 5 and 8. Also danced by Pontic Greeks, Turks, Assyrians and Azerbaijanis.
- **Daldala, 5/8, 2+3** (Տալ տալա, in Western Armenian *dal dala*), a dance [from Karin, spread as far as Van](https://www.houshamadyan.org/mapottomanempire/vilayet-of-erzurum/kaza-of-erzurum/local-charachteristics/dance-daldala.html). The blue square is the bar most of the refrain has, 2+1+2, in [Alahaidoyan's score](https://www.houshamadyan.org/mapottomanempire/vilayetdiyarbekir/palu/local-characteristics/song-and-dance.html). The owner chose one bar for all shapes (1.45); quiet repeats of short loops were tried and are not wanted. Houshamadyan writes it as 5/4, Tom Bozigian as 5/8: the same five beats. The grouping 2+3 is in Bozigian's [syllabus of 1980](https://socalfolkdance.org/syllabi/syllabus_instructor_bozigian1980.pdf), which counts the steps 1-2 and 3-4-5, and in the last bar of the refrain.
- **Jurjuna, 10/8, 3+2+2+3:** [Society of Folk Dance Historians](https://www.sfdh.us/encyclopedia/international_folk_dance_rhythms_oakes.html). The thud plays all four strong beats, 1, 4, 6 and 8: the bones of the metre, not the strokes of a drum, of which some are low and some high.
- The Armenian tempos are measured on two unaccompanied songs, so they are a singer's, not a rule for dancing.
- **Hanter-dro, 3/4** (Breton, "half a turn"), a chain dance from the country of Vannes. The red circle is the feet, *1 and 2, 3* ([Vitrifolk](http://www.vitrifolk.fr/descriptions/descriptions-france-HANTER%20DRO%201%20---%20Hanter-Dro-1.pdf), [a method for the diatonic accordion](https://www.orlulas.fr/diato/res/nmad/d/hanterdro.pdf)). The black shape is the first bar of [a tune from the collection Tonio Breizh-Izel, 1927](https://folktunefinder.com/tunes/48968). A score is at ♩ 87 ([Breizh Partitions](https://celticscores.com/sheet-music/675_Hanter_Dro)); 92 is ours. The accent on the first step is ours.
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

- **Not tried on a real iPhone or Android phone.** Tested in the engines of Chrome, Safari and Firefox on a computer; touch and files only in Chrome's.
- The sounds but the thud and the clack were checked as numbers only, and how Kolomyika sounds in its grouping, 4+4+6, needs a musician's ear.
- On a phone, 16 steps or more make narrow targets. Hits can still be dragged, and a slide along empty steps fills them.
- Five or six shapes, or a very low window, need scrolling.
- At most 6 shapes and 32 steps. MIDI stops at 10 minutes and WAV at 2 if the full cycle is longer.
