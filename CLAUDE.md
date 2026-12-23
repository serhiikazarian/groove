# Kolorytm

Read `HANDOFF.md` first: what the project is, what was decided and why, how the code is laid out, and what a cloud session cannot do.

## How to work

- Make ordinary choices yourself and report the result. No pointless questions.
- Keep replies very short and in plain words. The owner is not a programmer: say what changed on the page, not in the code.
- If a step only the owner can do is unavoidable, work out everything it needs first, so that it happens once.
- When the look changes, check it yourself in one picture of a wide window and one of a phone-sized one before saying it is done.

## Tests

- `node test/core.test.cjs` needs only Node.
- `node test/theory.test.cjs` holds the page to the laws of music (`test/theory.cjs`), and `node test/browser.test.cjs laws` does so after random actions; the latter runs only when named and takes some fifteen seconds. If one fails, the page is wrong until theory, with a source, says otherwise. Never loosen a law to get a release out.
- `WALKS=1000-1300 node test/browser.test.cjs laws` looks further. Do it once after changing metres, pulling, the thud, swing, drift or timing.
- `node test/browser.test.cjs` needs Playwright with Chromium. If it is missing, use `npm install --no-save --no-package-lock playwright`.
- `core` and `browser` take from seven to thirty seconds together and print one line each. Run them once, when the work is done; while fixing, run only the part that failed, `node test/browser.test.cjs edit`.
- GitHub runs both on every push, in the engines of Chrome and Safari (`.github/workflows/tests.yml`). Wait for it only when shipping.
- The tests are kept few on purpose, at the owner's request. Add one only for a fault in timing, sound, editing, or saved patterns and links. Looks and animation get no tests.
- The part `time` depends on real time and can fail on a busy computer. Run it alone before looking for a bug.

## Shipping

- A push to `main` goes live by itself once GitHub's tests pass; if they fail, the site stays as it was. This needs Settings → Pages → Source set to GitHub Actions; with a branch as the source it goes live at once, tested or not. Either way, work on a branch, and touch `main` only when the owner says to ship.
- To ship: put the version and its notes at the top of `CHANGELOG.md` and the same number in the menu (`#version` in `index.html`; a test compares the two), push the branch, wait until all tests on GitHub pass, then push the same commit to `main`. The tests are not repeated there if that very commit has passed on its branch, so do not push to `main` before they finish, or everything is tested again. GitHub makes the tag and the release itself. Check that the live page is the new one.

## Several sessions at once

- Almost everything is in `index.html`, so two sessions changing it at the same time will collide. Give parallel sessions work that does not meet there (looking for faults, research, tests, notes), or let them take turns.
- Each session has its own branch and starts from the newest `main`. It sees only what others have pushed.
- One session ships. The others never touch `main` or `CHANGELOG.md`; they report what their branch does.
- Before merging a branch, bring the newest `main` into it and run the tests once.
