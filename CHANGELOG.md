# What changed

The text under the newest version becomes its release on GitHub. Here the last releases stand in full and older ones in a line each; in full they are under [Releases](https://github.com/serhiikazarian/groove/releases), and those of 1.14, 1.20 and 1.43, which have none, in `git show v1.92:CHANGELOG.md`. Every version keeps its heading: `tools/guard.cjs` looks for them.

## 1.94

- **No stray sound before the track begins.** The browser says the sound is ready while the loudspeaker is still waking, at the first Play and in Chrome also after half a minute of silence. A second press at that moment let the first beat out by itself, after Stop or right before the track. Now Play wakes the loudspeaker first and begins once it really runs
- From the keyboard, the first Play after a long silence comes about 0.05 s later than before; otherwise the track starts as quickly as it did. With a loudspeaker that wakes slowly the shapes still wait for it
- If a loudspeaker claims to be more than 0.6 s late, the picture no longer waits for it
- In the code, what was written twice is written once, and the longest functions are cut into short ones. What is seen, heard and saved is the same, compared by random actions and over a million direct calls

## 1.93

- **Add a shape always adds at the bottom,** a thud too, and so does a copy. The thud still leads the main metre, from where it stands, and stays there when the page is opened again, in a link and among the saved patterns
- **The string no longer twitches at its end as the track starts.** It gives there only when the shape really comes round from the end
- **The arches stand still at the start.** Where a rhythm begins without a hit, only the shape flies lower the first time, from the floor to that hit; its arch is the same before, during and after
- The square on the Stop button no longer moves when the mouse comes near, and the name of a track keeps the same upper edge while its sounds are open
- A key held down counts once. *D* held for a moment used to push everything out of *Undo*
- A MIDI file leaves out a track whose volume is 0, as one hears it. If a WAV file cannot be made, the page says so, and the button works again
- Some patterns from old links and saved ones showed another signature the second time they were opened. Now they open alike
- The tests, the tools and the notes are shorter and easier to read, and every release is tried in Firefox too

## 1.92

- **The shapes no longer hang in the air and shiver.** When the loudspeaker changes its delay while playing, the picture goes a little faster or slower instead of stopping or leaping. They wait only on the floor, before the first beat
- **At a fast tempo the picture flows.** Lit arches and dots go out softly instead of vanishing at the next hit, quick hits shake the shapes and the floor less, and with *Drift* the arches change places softly
- **The arches follow the hand evenly when a hit is dragged,** with Shift and without
- **No more two arches over each other at the start,** where a rhythm begins without a hit
- **Fine-tune covers the lower part of the tracks instead of flattening them.** On a computer the tracks keep their size and scroll behind it, and the top of the page and the panel stay where they are
- In the picture of a shared link the yellow triangle flies down the slope of its arch instead of standing on top of it, and the text begins *Visual polyrhythmic sequencer*, without the *A*

## 1.91

- **The shapes no longer jump back at the start.** On a computer that says late how far its loudspeaker is behind, they began a jump and dropped back. Now they wait for the sound and never go back while it plays
- **After a press of Play the shapes shiver in place until the sound comes,** a few hundredths of a second, and longer with wireless headphones. Nothing waits for it
- **The note of the tempo tells its name:** rest the pointer or a finger on it, and it says *quarter note*, or *dotted quarter: three eighth notes*
- + and − answer the keyboard also after they were held down and let go beside the button. Likewise *Earlier* and *Later* with a finger
- **The code is in parts now,** `src`, one for each thing: rhythm, sounds, player, drawing, controls. What is seen, heard and saved is the same as in 1.90, compared by thousands of random actions. The page is still one file, and it is there beside each release

## 1.90

- **The hint of *Steps* no longer cuts a bar across its beats.** Nine steps in 6/8 were called a triplet, three triplets of a quarter note each, and three quarters are 3/4. Now they are nine steps to the whole bar. Likewise 15 steps in 6/8 and 12/8, 18 in 12/8, and 10 and 14 in 3/4. The sound is the same
- In uneven bars, such as 15 steps in 10/8 or 6 in 8/8, the hint says how many steps go to how many eighths
- *Swing* asks for two steps to a count, no longer to a beat, for in 6/8 a beat has three eighths

## 1.89

- **A time signature says how the bar really goes.** Six eighths in twos are three quarters, so they are written 3/4, no longer 6/8; likewise 8/8 in twos is 4/4, 10/8 is 5/4 and 6/4 is 3/2. Every hit sounds when it did, and saved rhythms and links too: only the signature changes, and with it the note and number of the tempo
- **12/8 goes like 4/4:** its third beat is stronger than the second and the fourth, in the strokes and in the count-in. A thud on 1 and 3 of 4/4 comes to 1 and 7 of 12/8, no longer to all four beats, and so does the thud of a new track. A thud on all four stays on all four
- **What is left of a pulled track is a bar of its own,** once it is longer than one beat, or than one count where the beats are unequal: a 7/16 pulled to seventeen sixteenths is 7/16, 7/16, 3/16 instead of 7/16 and 10/16. Up to one beat still joins the last bar, so 4/4 and a sixteenth stay 17/16
- **Twentieths go in whole beats:** 5/20 is written 1/4, 10/20 is 2/4, 15/20 is 3/4, and a longer bar of them is grouped alike however it was made
- 14/8 chosen in the window begins with two threes, as 8/8 and 10/8 do. In twos it would be 7/4
- **The page opens whole, in one frame.** Until everything is there only the ground is seen, on a slow network too. In 1.88 the lower panel with Play could still come first, and a browser that kept 1.87 showed its lone Play once more before the new version took its place
- **A new version takes the place of the old one without a flash:** the old picture stays until the new one is whole
- **It opens a little sooner,** by about a sixth, for nothing is laid out before it can be seen. And it opens in any case: without its typeface, without storage, and even if its script fails
- **Drift: the word itself moves.** When the pattern shifts, the letters of *drift* start to the left one after another and settle. The two angles beside it are gone
- **Drift: the dots have the trail now,** not the flying shape. It streams behind a dot on its way and closes up as the dot arrives. A dot about to leave no longer lights up in the colour of the track
- **Drift: the name no longer lies on the line between two tracks.** It stands higher, as a whole
- **Five steps in 6/8 are eighths, five in the time of six,** and the hint shows it, 5:6. Up to now they were quarters, which belong to 3/4. Likewise ten and eleven steps in 12/8. The sound is the same
- **In a MIDI file the hiss is the maracas,** note 70. The shaker it was, note 82, is not in the first General MIDI, and some instruments stayed silent
- A tempo with a fraction, such as 82.5, is no longer cut off at its right edge
- The string of the chosen track stirs for two seconds instead of three
- The leaf at 4/20 no longer freezes halfway: it stays eight seconds instead of eleven and a half

## 1.88

- **A track pulled by its end keeps its own metre.** Its whole bars stay as they are, and only the last one gets longer or shorter: from 2/2 it goes to 3/2, two bars of 2/2, then 2/2 and 3/2. Up to now the thud could take the metre of any other track whose bars happened to fit: beside a 5/8 it went 2/2, 5/8, 2/2, 3/2, and the note and number of the tempo jumped with it
- **A time signature stands only where the metre changes,** as in written music. Three bars of 2/2 and one of 3/2 show two signatures, where there were four. So a long track can be pulled to lengths that were missing, such as 11 or 13 half notes
- Lengths at which a bar line would fall inside a step are left out, and with them signatures nobody would write, such as 14/4 and 28/8
- **A track shows its time signature when the one just above it has another,** also if it shares the metre of the thud. Under a 9/8 a track in 3/2 without a signature looked like 9/8
- **The page opens whole.** For a moment Play stood alone on the empty ground; now everything comes at once. Only on a slow network does the lower panel with Play come first
- **The shapes grow impatient.** When the mouse has rested on Play for nine seconds and nothing plays, they wiggle on their feet one after another, and again every five seconds. Not on a touch screen, nor if the system asks for less motion

## 1.87

- **The first press of Play is heard at once.** The sound is prepared while the page opens, and the button changes as it is pressed. In a fresh browser the first hit comes about 0.05 s after the press, up to now it was 0.14 s, and on a slow computer 0.2 s
- **Stop never cuts a hit in two,** which was a quiet click now and then. After Stop the shapes finish their turn on the way home and the lit arch fades; up to now both stopped dead
- **Shapes move evenly.** They went by the clock of the sound card, which ticks in steps; the unevenness is thirteen times smaller now
- **The page opens at once.** On a new device Play is there first, in 0.3 s on a slow phone network where the screen was empty for a second, and if it is pressed before the rest has come, the pattern starts as soon as it is there. From the second visit on nothing is waited for: a slow or silent network cost up to three seconds
- **A new version comes by itself** if nothing has been touched yet. Otherwise a dot at the menu tells of it, and *Update to …* in the menu brings it; the pattern stays
- **Fine-tune and a new track open with much less work for the browser,** and so does the hint of *Steps*
- **More air under the line between two tracks:** the time signature stands as far below it as the name does above. Of two tracks that look alike, the right one closes when it is removed
- **The hiss turns in flight on low arches too,** and still lands with its usual lean
- A change made while the browser is busy no longer loses or doubles a hit. With *Speeding up*, a change of the metre no longer makes the pattern stumble, and a two-bar count-in keeps its tempo
- In Firefox 120 to 124 no button worked; now they do. In a MIDI file no hit can be swallowed by another a hair before it on a second track
- The page is 14% lighter to load. How it works and what it can do has not changed

## 1.86

- **A new shape comes out smoothly.** Its track opens little by little, and the others make room for it at the same pace. Up to now they all became lower at once, and their arches could suddenly be half as high. The same goes for a copy, for *Remove* and for Undo of these. Hits, time signatures and tempo were never changed by it

## 1.85

- **The plus of *Add a shape* stands further left,** under the speakers and next to its words, as high as the names above it. On a phone nothing changes

## 1.84

The string of the chosen track stirs softly by itself; no number above the tracks is written twice.

## 1.83

The coloured line of the chosen track meets bar lines and the repeat sign exactly.

## 1.82

Fewer numbers above the tracks; the line between two bars is whole and a little thicker.

## 1.81

A new shape plays at once; a quiet line parts the tracks; time signatures are smaller than the names.

## 1.80

The sounds open at the name of any shape and close after a choice; the chosen shape is a coloured string; a stroke that cannot become strong says why.

## 1.79

Everything stands on common lines; *Drift* is shown by two angles alone.

## 1.78

The strokes above the arches answer only with Shift, or to a long press of a finger.

## 1.77

The hint of *Steps* is one word where the steps have a name, such as *Triplet*.

## 1.76

The page opens on older iPhones; a step tapped in silence is heard; WAV files are as loud as the page.

## 1.75

The digits of a time signature never lie over each other as they roll.

## 1.74

On a computer the panel is one row at the foot of the window; the sound is chosen at the name of the shape.

## 1.73

The hint of *Steps* writes tuplets as a musician does.

## 1.72

Four patterns in which the thud leaves the first beat empty: *One drop*, *Samba-reggae*, *Mendiani*, *Chaabi*.

## 1.71

Without a thud all shapes are equal.

## 1.70

*Add a shape* is a round plus where the new shape will stand.

## 1.69

One main time signature, beside the thud, instead of two; every shape can have bars of its own.

## 1.68

*How it works* is much shorter.

## 1.67

The knob at the end of a track stands a little closer to it.

## 1.66

No more light speck above Play.

## 1.65

The laws of music guard every release; a thud on 1 and 3 stays on the strong beats in every metre.

## 1.64

The time signature rocks under the pointer like a counter.

## 1.63

The trail of a drifting shape streams to the right.

## 1.62

A shape with *Drift* has a trail.

## 1.61

Every track can be pulled to the left, triplets too; signature and tempo go along on the way, and the digits roll.

## 1.60

The main time signature goes with the thud.

## 1.59

The thud is on top wherever a pattern comes from.

## 1.58

The same length always has the same metre, and one metre one grouping; uneven sixteenths count quarters in the tempo.

## 1.57

The end of a track is pulled smoothly, by a knob that shows when the pointer is near.

## 1.56

Pull the end of a track, and it gets longer or shorter by whole steps.

## 1.55

Hits on the beats go with the beats when the metre changes.

## 1.54

The strong beats have their numbers too.

## 1.53

The main metre is heard, not only seen; *Silence* counts its loops, and a MIDI file bears it.

## 1.52

The page stays still when the pointer is on Play.

## 1.51

A shorter track ends with a repeat sign, and a ring round Play shows the full cycle.

## 1.50

The strokes above the arches stand still while it plays.

## 1.49

Two French rhythms: *Hanter-dro* and *French march*.

## 1.48

*Clear* gives a clean sheet.

## 1.47

The dots show where the counts are.

## 1.46

Play is cream on the dark page and black on the light one; the clack is the colour of wood.

## 1.45

*Daldala* is one bar of 5/8 for all three shapes.

## 1.44

Two metres side by side share their sixteenths, dot under dot.

## 1.43

The ring under the mouse is always a true circle round its dot.

## 1.42

Shapes that all share one metre belong together again.

## 1.41

The hint of *Steps* uses the numbers one sees.

## 1.40

With *Swing* every step stands where it sounds.

## 1.39

At its limit every + and − answers.

## 1.38

Pills are a little smaller and no longer climb onto one another.

## 1.37

Where the metre changes, a short line shows the bar that plays; *Evenly* is now *Even out*.

## 1.36

A line stands where one bar ends and the next begins.

## 1.35

Simpler Ukrainian words where no more bars fit.

## 1.34

The surprise at 4/20 fades away instead of vanishing.

## 1.33

For practice: a count-in and a tempo that climbs.

## 1.32

Nothing is lost on the way to another metre and back; a press outside an open window only closes it.

## 1.31

The tempo says exactly which note it counts; *Triplet* and *Quintuplet* get their names.

## 1.30

*Drift* is shown by two angles.

## 1.29

The menu says which version this is.

## 1.28

*Swing* works only where steps cut a beat in two or four, *Silence* counts loops, and *Bembé* has its own name.

## 1.27

The time signature of the chosen shape is always in sight.

## 1.26

*Drift* says what it is, and the buttons of the metre window stay where they are.

## 1.25

The time signature stands out, and the strokes come down to the arches.

## 1.24

Fewer numbers above the arches, and they no longer run out.

## 1.23

A little livelier, and a simpler metre window.

## 1.22

A link to Kolorytm shows a picture in messengers.

## 1.21

The metre can change from bar to bar.

## 1.20

Fewer numbers above the arches.

## 1.19

It opens without a network.

## 1.18

The metre stands above everything.

## 1.17

On a phone everything for the chosen shape is at hand.

## 1.16

Patterns no longer get lost, and what goes wrong says so.

## 1.15

Metre, steps and tempo speak one language, that of written notes.

## 1.14

More room for the rhythm; what 1.13 took away is back in a calmer form.

## 1.13

Fewer controls, and one way to do each thing.

## 1.12

Steadier sound, and nothing lost to a shared link.

## 1.11.1

A livelier cross.

## 1.11

Shorter explanations in a wider menu.

## 1.10

A metre window that is clear at a glance.

## 1.09.1

A small repair to 1.09.

## 1.09

The time signature can be chosen by hand.

## 1.08

Livelier Ukrainian wording, by the owner.

## 1.07

A new name, Kolorytm, a new icon, and time signatures with strong and weak beats.

## 1.06

Two Armenian rhythms, and a page that keeps still.

## 1.05

*Mirror* turns the pattern round and moves nothing else.

## 1.04

Tidier inside, and steadier over a long practice.

## 1.03

Quieter drift, and a clean first beat.

## 1.02

Drift you can see.

## 1.01

Loads in one go, and nothing jumps.

## 1.0

Polyrhythmic metronome, first release.
