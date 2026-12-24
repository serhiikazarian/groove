# Kolorytm

Read `HANDOFF.md` first: what the project is, what was decided and why, how the code is laid out, and what a cloud session cannot do.

The page is in `src/`, in parts. `node tools/build.cjs` makes `index.html` of them, to be opened in a browser; git does not keep it. Where what is: `HANDOFF.md`, *How the code is laid out*.

## How to work

- Make ordinary choices yourself and report the result. If a step only the owner can do is unavoidable, work out everything it needs first, so that it happens once.
- Keep replies very short and in plain words. The owner is not a programmer: say what changed on the page, not in the code.
- When the look changes, check it yourself in one picture of a wide window and one of a phone-sized one.

## Tests

- `node test/core.test.cjs` needs only Node. `node test/browser.test.cjs` needs Playwright with Chromium; if it is missing, `npm install --no-save --no-package-lock playwright`.
- `node test/theory.test.cjs` holds the page to the laws of music (`test/theory.cjs`), and `node test/browser.test.cjs laws` does so after random actions; the latter runs only when named and takes some ten seconds. If one fails, the page is wrong until theory, with a source, says otherwise. Never loosen a law to get a release out. After any larger change of `src` run `WALKS=1000-1150` too: in 1.87 it alone noticed that *Even out* was broken.
- `WALKS=1000-1300 node test/browser.test.cjs laws` looks further. Do it once after changing metres, pulling, the thud, swing, drift or timing.
- While working, run only the parts you have touched, `node test/browser.test.cjs edit metre`; a wrong name lists them all. When the work is done, push: GitHub runs everything at once in the engines of Chrome, Safari and Firefox, in a minute or so, and nothing goes live without it. So the whole set need not be run here as well. If something fails there, run that part here.
- The last line but one says how long each part took. All go at once, so the longest is what one waits for: when a part takes over ten seconds here, cut it in two. `ENGINE=webkit` goes in shares, `1/3`, `2/3` and `3/3`; new parts fall into them by themselves.
- Nothing in the tests is left to chance: the same walks, the same throws of the dice. A test that fails now and then is a fault in the test or the page; find it, do not just run it again. After opening a page wait for `DRAWN`, and wait for what should come, not for so many milliseconds. Only `time` listens to the real clock and can fail on a busy computer: run it alone first.
- The tests are kept few at the owner's request. Add one only for a fault in timing, sound, editing, or saved patterns and links, never for looks and animation.

## Shipping

- Work on a branch, and touch `main` only when the owner says to ship. A push to `main` goes live by itself once GitHub's tests pass; if they fail, the site stays as it was.
- To ship: put the version and its notes at the top of `CHANGELOG.md` and the same number in the menu (`#version` in `src/page.html`; a test compares the two), push the branch, wait until all tests on GitHub pass, run `node tools/guard.cjs ship`, then push the same commit to `main`, never with force. Not earlier, or everything is tested again. GitHub makes the tag and the release. Check that the live page is the new one.
- The live page is what `tools/build.cjs` makes: one file, without comments and indents and with short names. The tests try that same page. To compare the live page with the branch, build the branch: `node tools/build.cjs /tmp/page.html`.
- Notes alone (`*.md`) need no new version: the same page is published again and no release is made.

## Several sessions at once

- The page is in parts, so two sessions may work at once if they say beforehand which folders of `src/` each of them changes, and these are not the same. `music/` and `state/` are under everything: one session at a time. Whoever is not sure takes turns.
- A new name goes with the part it belongs to. If the build says that a file reaches where it should not, move the thing or ring a `bell`; do not change the rule in `tools/build.cjs`.
- Each session has its own branch from the newest `main` and sees only what others have pushed. Before merging, bring the newest `main` in and push, so that GitHub tests it.
- `tools/guard.cjs` holds every release to this, here and on GitHub, and the site stays as it was if it says STOP: the newest `main` is in it, its number is higher than the live one, nothing from the last eight releases has gone back to what it was. Do what it says; never weaken it or go round it to get a release out.
- Never copy a whole older file over the newer one, and never bring `index.html` back into git: a branch from before 1.91 brings its changes into `src` by hand. If something is taken back on purpose, a commit message says so on a line of its own, `Undoes 1.74: why`, and only for what the owner asked for.
- The number belongs to whoever goes live first. The next one brings in `main` and takes a higher number.
- `HANDOFF.md` keeps rules, traps and choices, not their history: change the line that stands, do not add a story to it. In `CHANGELOG.md` the last eight releases or so stand in full, older ones in one line, and no heading may go.
- One session ships. The others never touch `main` or `CHANGELOG.md`; they report what their branch does.
