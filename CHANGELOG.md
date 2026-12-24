# What changed

The text under the newest version becomes its release on GitHub.

## 1.92

- **The shapes no longer hang in the air and shiver.** When the loudspeaker changes its delay while playing, the picture goes a little faster or slower instead of stopping or leaping. They wait only on the floor, before the first beat
- **At a fast tempo the picture flows.** Lit arches and dots go out softly instead of vanishing at the next hit, quick hits shake the shapes and the floor less, and with *Drift* the arches change places softly
- **The arches follow the hand evenly when a hit is dragged,** with Shift and without
- **No more two arches over each other at the start,** where a rhythm begins without a hit
- **Fine-tune covers the lower part of the tracks instead of flattening them.** On a computer the tracks keep their size and scroll behind it, and the top of the page and the panel stay where they are
- The picture of a shared link is drawn anew: arches of three sizes, as in a real rhythm in 4/4, the thud three and five eighths long, the knock on 2 and 4, the tick on every eighth. Its text begins *Visual polyrhythmic sequencer*, without the *A*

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

- **The string of the chosen track stirs softly by itself** soon after the page opens and now and then in a long pause. It keeps still while the pattern plays, while a window is open or if the system asks for less motion, and a touch stops it
- **No number above the tracks is written twice.** One that stands already at the same place above a higher track leaves only its stroke, so 7/8 under 5/8 shows 6 and 7 alone

## 1.83

- **The coloured line of the chosen track meets the line between two bars exactly,** and the repeat sign too. It no longer runs under them or hangs below the rest of the floor, also while it sways

## 1.82

- **Fewer numbers above the tracks.** Where every number of a track already stands at the same place above another track, as with 5/8 under 5/8, only its strokes are left. A track that counts differently keeps all of its numbers
- **The line between two bars is whole and a little thicker,** and nothing shows through it. It ends on the floor, like the repeat sign, so the step under it is clear
- The ring round a name under a mouse comes and goes softly, and does not light up when the mouse only passes by

## 1.81

- **A new shape plays at once,** a few hits that fit its sound and the main metre: the thud on the strong beats, the knock on the weak ones, the tick on every beat, the clack between them, the ding at the start of the bar, the hiss softly on every step. If a shape plays exactly that already, the new one takes another figure. *Clear* still leaves an empty shape
- **A quiet line parts the tracks,** so it is seen which name a time signature belongs to. Under a mouse, a ring round the name shows which shape a press will choose
- **Time signatures are smaller than the names,** and of one size everywhere. The short line under the bar that plays is gone: the digits rock when their bar begins
- The name of the chosen hiss is easy to read and no longer looks switched off
- Setting a strong beat in a rare metre such as 9/12 no longer changes the tempo

## 1.80

- **The window of sounds closes as soon as one is chosen,** on a phone too. With the keyboard, arrows still try the sounds one after another, and Enter closes
- **On a computer the name of every shape is a button that opens the sounds at once,** also of a shape that was not chosen. Its arrow turns over while they are open
- **A shape is chosen by a press on its arches,** and nothing else changes. Hits are set along the floor and a little above it, as before
- **The chosen shape is no longer on a pale strip.** Its floor is a string in the colour of the shape: as it is chosen, the string is plucked, the colour runs along it, and leaves the last one. The name has the same colour. Where the metre changes, the coloured part is the chosen bar
- **A stroke that cannot become strong says why** when it is pointed at with Shift or held with a finger: the first beat is strong already, and no two strong beats stand side by side
- In the menu the version is on the left and the button of the language on the right

## 1.79

- **Drift is shown by its two angles alone.** The strokes that counted the loops are gone. The angles stand still and run to the left exactly when the pattern moves
- The light behind the name of a shape with *Drift* goes round both lines and no longer cuts the lower one
- **Everything stands on common lines.** The top buttons are as far from the upper edge as from the side. On a computer the name of a shape and its speaker stand level with its floor, the word *drift* with the dots, and the time signature right above the speaker, its upper edge level with the first stroke of the count
- On a phone Play and *Tap* reach the same edges as the row above them, and the tempo takes the room between; the name, the signature and the speaker of a shape stand on one line
- In Fine-tune the buttons are level with the sliders beside them, and in the menu the version with the button of the language

## 1.78

- **The strokes above the arches answer only with Shift.** Hold it and click a stroke: the beat becomes strong and gets its number, or loses both. On a phone, press the stroke for half a second. A plain click or tap changes nothing any more
- The light spot under the pointer lies evenly round the stroke and its number. The stroke used to stick out of it at the bottom

## 1.77

- The hint of *Steps* is one word where the steps have a name: *Triplet*, *Quintuplet*, *Sextuplet*, *Septuplet*. The note beside it stays

## 1.76

- **The page opens on older iPhones,** such as the 8 and X, from iOS 16 on. Before iOS 17.4 it had always been blank
- **Tap a step while nothing plays, and you hear it,** as loud as it will be in the pattern. A step made empty is silent, and so is a muted shape
- **WAV files are as loud as the page.** They were quieter, the more shapes the more, up to 7 dB in *Ladder*. And the page no longer stands still while a long one is being made
- MIDI: with very small steps the end of one note no longer cuts the next one short
- Six steps to a beat are called a sextuplet

## 1.75

- **The digits of a time signature no longer lie over each other** when the end of a track is pulled one way and at once back. There is only ever one number to see: it rolls out of sight like on a counter, and then the next rolls in, with no halves of two
- The upper number stands clear of the edge of its button, most of all on a phone

## 1.74

- **On a computer the panel at the bottom is one row,** and the shapes have the room that is won: in a small window they are a third higher. Steps, Play, the tempo and Fine-tune stay at the foot of the window
- **The sound is chosen at the name of the shape.** Press the name of the chosen one, and all six sounds open beside it. On a phone the button above Play does it, as before
- **Fine-tune is always in sight.** It opens above the row with Play, and the chosen shape stays in sight too. It used to open under Play, below the edge of a small window, and the page did not go there

## 1.73

- **The note in the hint of *Steps* is the one a musician expects.** Seven steps in 3/4 or 6/8 are plain eighth notes with a 7, five are quarter notes with a 5. They used to be dotted eighths: the length was right, but nobody writes them so. In 12/8 five and seven keep the dot, for there the beats themselves are dotted. Nothing sounds different
- In signatures like 3/20 the hint no longer speaks of 25 steps where there are five

## 1.72

- **Four new patterns in which the thud leaves the first beat empty,** each after its sources:
  - *One drop*, reggae: the thud and the knock together on the third beat only
  - *Samba-reggae*, from Bahia: the lowest drum on two, a higher one on one
  - *Mendiani*, a dance from Guinea and Mali: the lowest drum plays all round the first beat and never on it
  - *Chaabi*, from Morocco: the low stroke is never on a beat at all. Mute the clack, which claps the beats, and the ear is likely to put them in the wrong place

## 1.71

- **Without a thud all shapes are equal.** Each shows its own time signature and its own count, and changing them changes that shape alone. The first one used to lead the others, though nobody had chosen it. Add a thud, and it leads again
- The tempo, the count-in, Silence, the climbing tempo and MIDI still have to count something: without a thud it is the metre most shapes play, and in a draw that of the lowest sound. The order of the shapes means nothing. Saved patterns and links sound just as they did
- ***Surprise me* always brings a thud.** More than half of its patterns had none

## 1.70

- **Add a shape looks different:** a round plus right where the new shape will stand, under the first beat, and the words among the names. As a dark pill it was easily taken for one more time signature
- *Surprise me* leaves the top shape chosen, the thud if there is one. It used to choose the second

## 1.69

- **One main time signature instead of two.** The large one above everything is gone: the main metre stands beside the thud and changes for all shapes that share it. Any other signature changes its own shape alone. Without a thud the main metre stands beside the first shape that plays it, and the floors have more room
- **Light is the signature you are about to change,** of the shape and the bar you have chosen. The others are dark with bright digits. Nothing is greyed any more, which looked switched off. The strip of the chosen shape is a little lighter too
- **Every shape can have bars of its own:** *Add a bar* and *Remove the bar* are in the window of each signature. Every bar shows its signature, right after its bar line, or on a phone in a row by the name
- **Every signature does what only the large one did:** it rocks under the pointer, its digits roll, it hops on the first beat, and 4/20 has its surprise
- *Same as at the top* is gone. Choose the same metre as beside the thud, and the shape is in the main metre again
- The window of the metre no longer covers the shape it belongs to

## 1.68

- ***How it works* is much shorter,** in both languages, and the menu fits a low window without scrolling. The version stands in its corner, on the right
- Where a window still has to scroll, its scroll bar no longer sticks out past the round corners

## 1.67

- **The knob at the end of a track stands a little closer to it:** four pixels to the left and one up. It still touches nothing

## 1.66

- **No more light speck above Play.** While the ring round it was empty, a graphics card could let a dot of the filled colour through at the very top

## 1.65

- **The laws of music now guard every release.** Metres, strong beats, tempo, swing, drift, the count-in, Silence, links and MIDI files are held to music theory by tests of their own, also after long chains of random actions. If one law is broken, the new version does not go live. The tests found what follows
- **A thud on 1 and 3 stays on the strong beats** in every metre. Written as two steps, as in *Ladder*, it landed between the third and the fourth beat of 5/4
- *Surprise me* always puts the thud on the first beat
- Without a thud, a shape that comes to the metre at the top is in the main metre again at once, and its small time signature goes
- *Same as at the top* works also for a shape that has left a chain of several bars. There it could do nothing at all
- A rhythm with an unusual number of steps no longer jumps to twice as many when its end is pulled left step by step
- When a thud is added and brings another metre to the top, the tempo gets a whole number there too, not 33.3
- A tempo over a thousand can be edited in the English version without falling to the slowest

## 1.64

- **The large time signature rocks under the pointer like a counter.** Its digits go a little up, a little down and rest, the lower one a moment later. The button no longer grows. If your system asks for less motion, it stands still

## 1.63

- **The trail of a shape with Drift streams the other way,** to the right. Drift carries the pattern to the left, and the trail now shows just that

## 1.62

- **A shape with Drift has a trail.** It follows the shape along the way it has just come, in its colour, thinner and paler the longer ago, so you see at once which shapes drift
- A muted shape has none, nor does any shape while Silence is on. If your system asks for less motion, there are no trails

## 1.61

- **Every track can be pulled to the left.** Triplets and quintuplets, such as the triangle on the first screen, only went to the right: no note measures two thirds of a triplet, so the end stood still. Now they keep their steps and the bar gets shorter beat by beat, 4/4, 3/4, 2/4, 1/4, as when you choose the metre. Pull the end back, now or later, and the triplet is there again
- **The large time signature goes along while you pull,** and so do the note and the number of the tempo. Up to now they waited until you let go
- **The digits of the large time signature roll** like those of a counter whenever it changes: up to a larger number, down to a smaller one
- ***Fine-tune* opens and closes gradually,** and the tracks make room for it at the same pace
- In very short bars the tempo no longer counts a note longer than the bar: 3/16 counts a dotted eighth, 2/16 and 5/32 an eighth, where it was a quarter
- *Surprise me* no longer makes tracks in 1/4 with five steps

## 1.60

- **The large time signature goes with the thud.** Pull only the thud from 4/4 to 12 steps and 3/2 stands at the top, while the other shapes keep playing 4/4 and show it small. Up to now the large one stayed 4/4 as long as any shape played it. If there are several thuds, the top one leads
- The tempo counts the beat of the new metre, so ♩ 112 becomes a half note at 56, just as fast. The count-in, Silence and an exported MIDI file go by the thud's bar too
- Patterns without a thud work as before, and none of the ready patterns has changed. Saved patterns and links follow the new rule

## 1.59

- **The thud is on top wherever a pattern comes from:** the one left from last time, your saved ones, one from a link. Up to now only the ready patterns had it there, so a page opened again could still begin with the knock. A thud you add goes to the top, and so does a shape you turn into one, if there is no thud above. Sound, metre and tempo stay as they were
- The chosen shape stays chosen when it moves, and Undo brings back both the order and the choice

## 1.58

- **The large time signature no longer depends on which shape left it last.** When no shape is left in it, it shows what most of them play: two in 7/8 and one in 5/4 give 7/8. If all differ, or it is a draw, the shape higher up decides. As long as one shape still plays in it, it stays, and when all come to one metre, it follows, as before
- While you pull the end of the last shape, or try metres for it, the large signature and the tempo wait, and change once, when you let go or close the window. Undo takes it all back in one step
- The small signature of a shape now always changes that shape alone, also when it is the last one in the main metre. The main metre is changed from the large one
- **The same length always has the same metre,** in one pull or in ten. 4/4 pulled to 20 steps is 5/4, also after a stop at 14 on the way, where it used to be 10/8. Only strong beats you set yourself, or another metre you choose, begin anew
- **One metre, one grouping.** 17/16 is 4+4+4+5 when it is pulled and when it is typed, 5/4 is 3+2, and six quarters made of 4/4 are 3/2. 9/8 stays two different things: three threes when chosen, 2+2+2+3 when 4/4 gets an eighth more
- **7/16, 17/16 and other uneven metres in sixteenths count quarters in the tempo:** ♩ 100 in place of 400 sixteenths. The music is as fast as before

## 1.57

- **The end of a track is pulled smoothly.** The end goes with your hand all the time, the pattern takes the nearest step, and when you let go the end settles on it. New steps, numbers and arches come softly and the old ones leave softly
- At the edge of the page the track grows evenly, the faster the further you push, and the other tracks draw closer together without jumps
- **The handle shows only when the pointer comes near the end of a track,** and fades again when it leaves. It is a small round knob with a place of its own, well inside the page, and no bar line, repeat sign or step comes near it. On a phone the chosen track shows it

## 1.56

- **Pull the end of a track and it gets longer or shorter,** step by step. Each step stays as long as it was, hits stay in their places, and the metre follows: 4/4 and one sixteenth more are 17/16, one eighth less is 7/8. At the edge of the page keep pushing, and the track grows on
- Only that track changes; the others keep the main metre. When its length is again a bar of the main metre, or two, it is back in it. A longer track is written in bars, such as 4/4 and 3/4
- A triplet is cut only whole, as no note measures a third of it
- **The thud stands on top** in all ready patterns and in the one the page opens with. Your own patterns keep their order
- The hint of *Steps* says how many notes there are, *5 eighth notes*, and no longer jerks as it goes

## 1.55

- **Hits on the beats go with the beats when the metre changes.** Four even thuds of 4/4 used to land on 1, 3, 5 and 7 of 12/8, and then came a gap. Now they are on 1, 4, 7 and 10, and a knock on the second and fourth beats is on 4 and 10. So it is for every sound that has hits on the beats only
- A shape with hits between the beats, such as *Tresillo*, keeps them where they sound, and going back to the old metre brings everything back, as before
- **Tap a stroke to make its beat strong, and a shape that plays just the strong beats goes along**

## 1.54

- **The strong beats have their numbers too.** Above the arches stood only the first and the last beat of a bar. Now every beat where a group begins has one: 4/4 reads 1, 3, 4, and 7/8 as 2+2+3 reads 1, 3, 5, 7. Tap a stroke to make its beat strong, and the number goes along

## 1.53

- **The main metre is heard, not only seen.** In *Seven sixteenths*, *Seventeen sixteenths* and *Thirteen twentieths* most shapes now play in the metre that stands at the top, and 4/4 is a quiet pulse without accents behind them. Before, two of three shapes were in 4/4, and louder than the main one
- **Silence counts loops of the main metre.** Beside a longer shape it used to begin in the middle of a bar
- **A MIDI file bears the main metre also when a shape has its own.** Before, such a file had none, and other programs opened 17/16 as 4/4. 13/20 cannot be written in MIDI

## 1.52

- **The page stays still when the pointer is on Play.** With the ring of the full cycle round it, Play reached a few pixels past the bottom edge as it grew, so a scroll bar appeared and pushed everything aside

## 1.51

- **A shorter track ends with a repeat sign,** the one of written music: two dots, a thin line and a thick one. In *Seven sixteenths* the empty space after the seventh step looked like silence; now one sees that the shape goes straight back to its start. A track with Drift has no sign, since its next loop is not the same
- **A ring round Play shows the full cycle.** It fills until all shapes are together on their first beat again, flares, and starts anew. It is there only when that takes longer than the longest track
- Watch the repeat sign when they meet

## 1.50

- **The strokes above the arches stand still while it plays.** Each used to shoot up on its beat. They move only when you tap one to make its beat strong

## 1.49

- **Two French rhythms among the patterns.** *Hanter-dro*, a chain dance from Brittany in 3/4: the red circle is the steps of the dancers, the other shape the first bar of a tune collected in 1927. *French march* in 2/2: the drum of the soldiers as Thoinot Arbeau wrote it down in 1589, five strokes and three silent, with a foot coming down on each count

## 1.48

- **Clear, to the left of Patterns, gives a clean sheet:** one empty shape in the same metre and at the same tempo, ready for a rhythm of your own. Undo brings everything back in one step, and saved patterns are not touched. On a phone and in a narrow window it is an eraser

## 1.47

- **The dots show where the counts are.** Where a shape has more steps than counts, sixteen in 4/4 for one, the empty dots on the counts are a little larger and those between them a little smaller, so a row of dots reads as four times four at a glance. With one step to a count, and in triplets and other tuplets, all dots stay alike

## 1.46

- **Play is cream on the dark page and black on the light one,** like the large time signature. It was the same blue as the jumping square, and the two ran together
- **The clack is the colour of wood,** sand on the dark page and walnut on the light one, so that it does not match Play

## 1.45

- **Daldala is one bar of 5/8 for all three shapes.** The knock used to be written out over four bars, because the fourth had a hit less, as in the refrain of the song. The other two had one bar each and looked cut off beside it. Now all are equally long, and the knock keeps the bar it played three times out of four

## 1.44

- **Two metres side by side share their sixteenths, dot under dot.** In *Seventeen sixteenths* and *Seven sixteenths* the shapes in 4/4 have sixteen steps, the same sixteenths as the shape above them, so one sees that a bar of 4/4 is one sixteenth shorter than 17/16. *Thirteen twentieths* shares its twentieths in the same way. The hits sound as before
- **On a phone a shorter bar is always drawn shorter.** A floor with many steps used to be stretched there, so 4/4 in sixteenths came out as long as 17/16

## 1.43

- **The grey ring under the mouse is always a true circle,** exactly round the dot and clear of the line above. Until now the line cut its top off, on the first dot it was cut on one side only, and with many steps it was a tall oval
- It lies on a hit that was moved off its step, not beside it, appears and fades softly, and stays with a hit while it is being dragged
- The same for the ring one sees when going with the keyboard, and dragging with Shift no longer leaves a blue ring behind
- The patch under a number of the count is as wide as the number, and fades too

## 1.42

- **Shapes that all share one metre belong together again.** Give every shape 7/8, one after another, and a change of the large signature now changes them all. Until now it moved only one of them, though all read 7/8. As long as one shape is in another metre, the large signature stays as it is
- Shapes with the same signature but other strong beats, 2+2+3 beside 3+2+2, keep them, and each count is set on its own

## 1.41

- **The hint for *Steps* uses the numbers one sees.** Eight steps in 10/8 were *4 steps to 5 counts*, the same thing halved, though neither number is on the screen. Now they are *8 steps to 10 eighth notes*: the steps as in the field, the notes as in the time signature. So it is in every metre, 5/4 and 7/16 too

## 1.40

- **With swing every step stands where it sounds,** the empty ones too. Until now only the hits moved, and a grey dot stayed beside each late one, as if there were a step too many. Now the swing is seen along the whole track, and a tap or a drag goes by what is seen
- A hit dragged freely between the steps stays under the hand with swing too

## 1.39

- **At its limit every + and − answers.** The button is dimmed, and a press gives the number a small springy push against the wall. It is the same for steps, tempo, metre, Drift and the tempo to speed up to, for the arrow keys, and when a number out of range is typed. Hold the button down, and it happens once
- *Add a shape*, *Copy* and *Add a bar* are dimmed too when no more will fit, and a press says why

## 1.38

- **Every pill is 5% smaller,** the time signatures, Play and the tempo too. Under a finger they are as easy to hit as before, or easier
- **Pills no longer climb onto one another.** Under the mouse each grows by the same few pixels, however long it is, and the small time signature stands clear of the button that mutes the shape, also when there are many shapes
- The word on **Fine-tune** no longer seems to jump up when it is opened: it goes down together with the button
- Under the number of steps stands only the word **Steps**. Rest on it for a second, with a finger too, and a hint springs up in the colour of the shape: sixteenths, *Triplet: 3 steps to a quarter note*, or 6 steps to 5 counts
- When one more bar does not fit, the page says why: at most 32 steps, or 32 quarter notes
- The arrows of the lists under ⋯ no longer touch the edge
- Every nine seconds or so **clack** tilts a little and rocks to rest

## 1.37

- **Where the metre changes, a short line shows the bar that is playing.** It is under the time signature of that bar and glides to the next one with the music. The signatures no longer turn pale, and the line is gone when nothing plays
- **The bar you have chosen** is a little lighter on the track of the chosen shape. The number of steps and the small signature are about that bar
- Buttons in Fine-tune say what they do: *Evenly* is now **Even out**. In Ukrainian «Вирівняти», «Віддзеркалити» and «Копіювати» take the place of «Рівно», «Дзеркало» and «Копія»

## 1.36

- **A line where one bar ends and the next begins,** through the whole track, as in written music. Shapes that share the metre share the line; a shape in another metre has its own

## 1.35

- In Ukrainian, when no more bars fit, the page now says so in simpler words: «Ще один такт не влізе»

## 1.34

- **The surprise at 4/20** stays for ten seconds, as it was meant to, and then fades away. It used to vanish all at once after five

## 1.33

For practice, under ⋯ beside Silence. Everything is off until you choose it.

- **Count-in:** one or two bars are counted before the start, in the large time signature and with its strong beats. The shapes wait, and the count you hear lights up above the first arches. The page remembers this choice
- **Speeding up:** the tempo rises by one with every bar, by 2 or 5 every four bars, or by 5 or 10 every eight, exactly on the first beat of a bar, up to the tempo you set. The number at the bottom is always the tempo you hear
- When you stop, the pattern's own tempo is back. Change the tempo by hand on the way, and it goes on from there
- MIDI, WAV and links hold the pattern alone, without a count-in or a rising tempo

## 1.32

Wishes of a musician who sits down to it for the first time.

- **Nothing is lost on the way to another metre and back.** From 4/4 to 3/4 and to 4/4 again, every hit and its strength are there as before, together with what you have changed meanwhile. The page remembers it after a reload too
- **Add a shape** gives an empty row in the metre of the board, eight steps in 4/4, and the line beside it says what to do. It used to come with hits of its own
- **Metronome**, a plain one, is the first of the ready patterns
- After a change of metre the tempo is a whole number, and exactly that is played: ♩ = 88 becomes ♩. = 59, not 58.7. Back in the first metre it is 88 again
- **A press anywhere outside an open window closes it** and does nothing else. It used to change a hit on the way, and some buttons kept the window open. Only Play also plays
- **Swing** always shows a number, 50% when it is straight. Where it cannot work, the reason stands in place of the slider
- **Earlier** and **Later** say what they do under a mouse, or when a finger rests on them
- The two angles of **Drift** are smaller and softer, one after the other like a wake
- Every button springs a little under the mouse
- The line that said after how long everything repeats is gone

## 1.31

The tempo says exactly which note it counts. Nothing plays faster or slower than before, only the note and the number change.

- The note is always the beat of the large time signature: a quarter in 4/4, a half in 2/2, a dotted quarter in 6/8, 9/8 and 12/8, a dotted half in 6/4, an eighth in 3/8 and 4/8
- In uneven metres it is the short note all their beats have in common: an eighth in 5/8, 7/8, 10/8 and 9/8 = 2+2+2+3, a sixteenth in 7/16. **Jurjuna** now says ♪ = 264 instead of ♩ = 132
- A shape with a metre of its own no longer changes that note. Where the metre changes from bar to bar, the first bar gives it
- **Tap**, + and −, and a typed number count the same note
- The large time signature is a little smaller
- No digits in **Patterns**: the time signatures under the names are gone
- *Three against four* and *Five against four* are now **Triplet** and **Quintuplet**. A number in a name is always the metre shown at the top

## 1.30

- **Drift** is shown by two bold angles in the colour of the shape, in place of the plain arrow. They draw together as the shift comes near, and exactly on it run to the left, one for every step of the shift, up to four. If your system asks for less motion, they stay still

## 1.29

- The menu says at the bottom, in small grey letters, which version this is

## 1.28

What the page says and what it plays are now true to music.

- The line under the board says after how long everything repeats. It used to say that all shapes meet, which was often untrue
- **Swing** works only where steps cut a beat in two or four, and is dimmed elsewhere. Before, with four steps in 4/4 it made the second and the fourth beat late. A saved pattern with such a swing now plays it straight
- **Silence** says that it counts loops, and while it is on, the line under the board says so
- In 12/16 the tempo counts a dotted eighth. The speed is the same as before
- A long tempo, such as 117.3, is no longer cut off
- In a low window the small time signature of a shape no longer sticks to the top edge of its strip, and the strokes of the beats no longer lie on the arches
- In **Jurjuna** the quiet tick follows its beats, 3+2+2+3. It used to go in twos against them
- The window of the metre has a small heading that says whose metre it is. It used to stand among the buttons and look like one. **Same as at the top** names the metre it will bring back
- No digits in the names of patterns: *Son clave 3–2* is **Son clave**, and *Twelve-eight bell* has its own name, **Bembé**

## 1.27

A shape's own time signature is always in sight, and the large one changes only when you change it.

- The chosen shape has a small time signature of its own. Tap it to give this shape another metre. It is pale while the shape follows the large one, and **Same as at the top** brings the shape back
- A shape with its own metre keeps its small signature even when the numbers happen to be the same as at the top
- The large signature is the main metre. Steps, hits, a copy or a removed shape no longer turn 10/8 into 5/4 or 4/4 into 7/16
- Every pattern in **Patterns** shows its time signature under the name. *Three on four* and *Five on four*, which looked like 3/4 and 5/4, are now **Three against four** and **Five against four**
- 8/8 and 10/8 begin with two threes, 3+3+2 and 3+3+2+2, and 16/16 goes by four
- The large signature is a fifth smaller, and its spring is gentler

## 1.26

Drift says what it is, and the buttons in the metre window stay where they are.

- A drifting shape has the word **drift** by its name, an arrow, and a stroke for every loop until the hits move. The strokes light up towards the arrow, and the long one is the last loop before the move. Tap it to change Drift
- **Add a bar** no longer jumps away after a tap, so it can be tapped again in the same place

## 1.25

The time signature stands out, and the strokes come down to the arches.

- The time signature above everything is larger, light on the dark ground and dark on the light one
- The strokes of the beats stand right above the arches, like a scale on the track

## 1.24

Fewer numbers above the arches, and they no longer run out.

- Only the first and the last beat have a number, in every bar: 4/4 reads 1, 4, 1, 4, and 3/4 reads 1, 3, 1, 3
- To make a beat strong, tap its stroke. Under a mouse the stroke shows its number
- The surprise at 4/20 goes away after ten seconds. Before, a piece of it stayed below the signature

## 1.23

A little livelier, and a simpler metre window.

- The large time signature springs out under the pointer, and hops on the first beat while it plays
- New arches and marks spring up when you change a hit, and buttons spring when pressed
- While nothing plays, a shape hops when you touch its name or change its sound
- While it plays, the stroke of every beat shoots up for a moment
- The small bridge is gone from the metre window. To make a beat strong, tap its number above the arches: 2+2+3 becomes 3+2+2
- All of this stays still if your system asks for less motion

## 1.22

A link to Kolorytm shows a picture in messengers and social networks.

## 1.21

The metre can change from bar to bar: 4/4, then 7/8.

- Tap the metre above, then **Add a bar**, and choose its metre. There can be four bars, and an eighth is as long in all of them
- Every bar has its time signature above. While it plays, the bar you hear stands out
- Tap a signature to change that bar or to remove it. The number of steps belongs to the bar you have chosen
- Links, saved patterns, MIDI and WAV keep the bars, and a MIDI file has the time signature at every change

## 1.20

Fewer numbers above the arches.

- The count is numbered once, where a metre begins. Bars that repeat have only the strokes, and the longest stroke shows where a bar starts
- A shape in the same metre whose loop is shorter no longer has a count of its own

## 1.19

It opens without a network.

- After the first visit the page opens and plays offline. With a network you still get the newest version at once
- It can be added to the home screen of a phone, with its icon, and then opens in its own window

## 1.18

The metre stands above everything.

- One large time signature at the top, for all shapes that share it. Tap it to choose another. A shape in another metre keeps a small one of its own
- Each beat has a short stroke beside its number, longer on the strong beats, as on the scale of an old Braun device
- One time signature has a small surprise

## 1.17

On a phone, everything for the chosen shape is at hand.

- One row stays above Play: steps, sound and Fine-tune. The six sounds and Fine-tune open over it, and the chosen shape stays in sight. It used to take scrolling to find them
- Remove is now in Fine-tune, beside Copy. On a computer nothing has moved
- A phone turned on its side and back no longer shows a broken page
- Scrolling with a finger that starts on a hit no longer chooses that shape or moves the hit

## 1.16

Patterns no longer get lost, and what goes wrong says so.

- A pattern from a shared link stays after the page is reloaded. Once you change it, the one you had before goes to your saved patterns by itself
- A deleted pattern can be brought back until the window is closed, and two open tabs no longer erase each other's patterns
- In Patterns, saving and your own patterns come first
- A damaged link says that it is damaged. If the browser does not let a link be copied, the link is shown, to be copied by hand
- If the device gives no sound, the page says so instead of standing still
- Silence is off at every visit
- Short messages are no longer hidden behind an open window
- On a phone, How it works leaves out the keyboard

## 1.15

Metre, steps and tempo now speak one language, that of written notes.

- The tempo says which note it counts: a quarter, or a dotted quarter in 6/8, 9/8 and 12/8. Two patterns in 12/8 at the same tempo are now always equally fast. Choosing another metre still leaves the speed as it was
- Tapping the tempo in 6/8, 9/8 and 12/8 follows the beat you feel, two, three or four to a bar
- Beside the number of steps stands the note that one step is: a quarter, an eighth, or a triplet when three go into four
- A MIDI file opens in its own metre, 12/8 as 12/8, with eighths that are eighths
- The page opens with one bar cut three ways, instead of two metres at once
- Kolomyika is in 2/4, as it is written. *After Reich* is in plain 12/8 and a hair faster. *Seven against four* is now *Seven sixteenths*, since it is a 7/16 bar over 4/4 and not seven even hits in a bar
- Saved patterns and shared links keep working and sound the same

## 1.14

More room for the rhythm, and what 1.13 took away is back in a calmer form.

- The time signature stands once, where the count begins, as in sheet music, for all shapes that share it. A shape in another metre has its own count and signature. Tracks are longer on a computer
- Beats are marked by large numbers along the top. The lines that ran through the arches are gone
- Evenly, in Fine-tune, spreads the hits you have over the steps: three over 8 become 3+3+2
- Both numbers of a time signature can be typed, even unusual ones. 13/20 is thirteen steps, five to a beat. There is a new pattern to try it, Thirteen twentieths
- A change made right at a hit no longer sounds that hit twice, and changing the metre no longer loses a hit that has room
- If a phone puts the sound to sleep, a tap wakes it
- A first hit moved earlier has its dot where it sounds, at the end of the track. With Drift, the last arch always leads to where the next hit falls
- Dragging is lighter on slow devices, and a hit no longer follows the mouse after the button is let go outside the window
- Saved patterns and shared links keep working

## 1.13

Fewer controls, and one way to do each thing.

- Hits are set by tapping the steps, and the counter of hits is gone. Slide along empty steps to fill them all
- A new step is always an empty one at the end, and the hits you have placed keep their steps. Empty steps are easier to see
- The time signature is beside each shape only, and larger on a computer. The second one, among the controls, is gone, and so are the numbers of hits and steps under the names
- Hits are no longer spread evenly for you: tap them in, or start from a ready pattern
- Copy has moved to Fine-tune, and one button changes the language
- With a mouse, hold Shift to drop a hit between steps. The switch for it is now only on touch screens
- Saved patterns and shared links keep working and sound the same

## 1.12

Steadier sound, and nothing lost to a shared link.

- A beat is no longer skipped when the page is busy for a moment, for example while a WAV is being saved. Changes are still heard at once
- When you open a shared pattern, Undo brings back the one you were working on
- The code and the notes are shorter. It looks and sounds the same

## 1.11.1

A livelier cross.

- The cross, the shape of the "hiss" sound, leans a little to the right wherever it is drawn, and lands on its corner

## 1.11

Shorter explanations in a wider menu, and a time signature you can read among the controls.

- The lines under "How it works" are shorter and say what to do, in both languages
- The ⋯ menu is wide on a computer: settings on the left, how it works on the right, and it all fits without scrolling. On a phone they stand one under the other
- The time signature beside hits and steps is as large as their numbers, and an arrow shows that it opens. The tiny picture of the bridge is gone from it

## 1.10

A metre window that is clear at a glance.

- Ten ready time signatures, from 2/4 to 7/16, are one tap away. For any other, tap + and −, or type the numbers
- The numbers under the bridge are keys now: a raised one can take a support, and a support presses its key down
- One switch, "One metre for all shapes", takes the place of "all shapes / this one". The buttons "Supports under hits" and "Hits on supports" are gone
- The window no longer covers the signatures and the controls it belongs to
- Names and numbers beside the floor no longer run under the time signature when the browser makes small text larger

## 1.09.1

A small repair to 1.09, which lets you choose the time signature by hand.

- In the metre window the shape jumps from support to support along the arches, as on the board. In 1.09 it slid along the bridge

## 1.09

The time signature can be chosen by hand, on a bridge that stands on its strong beats.

- Tap a time signature and a window opens where the bar is a small bridge. Its arches are the groups of beats and stand on supports, the strong beats. Tap a number to move a support, and 2+2+3 becomes 3+2+2. The hits keep their places in time, and the speed stays the same
- The metre can be set for all shapes or for one only, so 7/16 can run over 4/4. One button puts supports under the hits, another puts hits on the supports
- "Metre" takes the place of the control for steps per beat and beats per loop, which was hard to understand
- An eighth is now equally long in every signature on the board. Before, two shapes of nearly the same length could show signatures as far apart as 26/32 and 15/16
- Signatures are written with a long slanting stroke. Beside each shape the signature lies in a button of its own, always the same width
- Buttons, wells and windows have more depth: light from above, a pressed state, words set into the surface. Shapes and arches stay flat
- Two-digit numbers are no longer cut off on narrow phones
- Saved patterns and shared links keep working and sound the same

## 1.08

Livelier Ukrainian wording, written by the owner.

- The Ukrainian help is now called «Як воно робе», and its lines about tapping steps and moving hits between them are shorter and more playful
- In Ukrainian an accent is now «сильний удар», a strong hit, and a soft hit is «химерний удар», a quirky one. Screen readers say the same names
- The switch for hits between steps is reworded in Ukrainian
- The English text, the sound and saved patterns are unchanged

## 1.07

A new name, Kolorytm, a new icon, and time signatures with strong and weak beats.

- Kolo is now Kolorytm, in Ukrainian Колоритм: *kolo*, "circle", and *rytm*, "rhythm". The address is the same, and saved patterns and shared links keep working
- New icon: the sun goes down between Little and Great Ararat, as seen from Armenia
- Every shape shows its own time signature, such as 4/4, 6/8 or 13/8, because its loop is its bar. It is worked out from the length and the hits, so moving hits can turn 3/4 into 6/8; the sound does not change. Unusual divisions, such as 13 steps at 5 per beat, have only their beats counted
- The count above the floor has the strong beat big, the relatively strong one bold and the weak ones pale. In uneven metres it is grouped by the hits: Tamzara is 2+2+2+3
- The beat lines no longer vanish when the loop is not a whole number of beats, for example at 13 steps
- The length says what it is in one line, "2 steps per beat" or "4 beats per loop", with a small switch under it: beats or division
- Exported MIDI and WAV files start with the new name

## 1.06

Two Armenian rhythms, and a page that keeps still.

- New in Patterns: Tamzara 9/8, counted 2+2+2+3 with the two accents at the end, and Daldala 5/8, a dance from Karin (Erzurum), with the rhythm of its refrain
- The line "All meet every…" stays in place. It used to jump sideways whenever Drift, tempo or length changed its numbers. Now it starts beside "Add a shape", and on a phone it always takes two lines
- Swing no longer changes the height of the other shapes' arches
- On a phone, the arrow of Drift and the number of hits beside a name no longer move sideways

## 1.05

Mirror turns the pattern round and moves nothing else, and the first beat has more room.

- The top buttons stay in place. Redo used to vanish after a change made straight after Undo, and Patterns and Undo jumped into its place. Now it is dimmed when there is nothing to redo
- With Drift or Swing, Mirror could make the other shapes jump higher or lower. Now they keep their height
- While a drifting shape is playing, Mirror turns round the pattern as you see it, not as it was written
- After a change, only a hit that has really just sounded lights up
- A long jump made by Drift no longer rises out of its own strip
- In wide windows the first beat stands further from the mute buttons, so the shapes no longer crowd them

## 1.04

Tidier inside, and steadier over a long practice.

- Playing for a long time in a hidden tab no longer makes the picture freeze when you come back
- After Stop the page rests completely, which saves a little battery
- The help on Drift no longer mentions the rings, which were removed in 1.03
- The drawing code is split into clear parts. It looks and sounds the same

## 1.03

Quieter drift, and a clean first beat.

- Drift no longer shows off: the rings, the coloured trails and the demonstration are gone. A hit lights up where it sounds, then its dot slides briefly to its next place
- The bar by the name takes one step a loop, and is not shown when the pattern moves in every loop
- Each track starts exactly on the first beat, and the shape appears there whole, with no fade before it
- In smaller windows the two rows of Drift line up with each other and with Volume and Swing

## 1.02

Drift you can see.

- Drift explains itself: rings show where the hits began, each hit slides to its next place right after it sounds, and a bar by the name fills until the next move
- Setting Drift while nothing plays shows the move once
- Earlier and Later have arrows, since they move the pattern one step and do not stay on
- The greeting beside the name and the note under Silence are gone

## 1.01

Loads in one go, and nothing jumps.

- The page appears once, whole, and is 18% lighter
- Controls stay still when words and numbers beside them change
- Each track ends exactly where its loop ends
- The second beat is no longer lost on a slow device
- Sound restarts after an interruption, and damaged saved data no longer stops the page from opening
- Tested in the engines of Chrome, Safari and Firefox

## 1.0

Polyrhythmic metronome, first release.
