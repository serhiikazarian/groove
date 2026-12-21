# Kolo

Read `HANDOFF.md` first: what the project is, what was decided and why, how the code is laid out.

## How to work

- Make ordinary choices yourself and report the result. No pointless questions.
- Keep replies very short and in plain words.
- If a step only the owner can do is unavoidable, work out everything it needs first, so that it happens once.

## Tests

- `node test/core.test.cjs` needs only Node.
- `node test/browser.test.cjs` needs Playwright with Chromium. If it is missing, use `npm install --no-save --no-package-lock playwright` and do not commit `node_modules`.
- GitHub runs both on every push, on any branch (`.github/workflows/tests.yml`).
- The browser parts `time`, `silence` and `drag` depend on real time and can fail on a slow or busy computer. Run a failed part alone before looking for a bug, and trust the run on GitHub.

## Trial first, then live

A push to `main` goes live at once, even if the tests fail. So any change to `index.html` goes this way:

1. Work on a branch.
2. `node tools/trial.cjs "What changed"` runs the tests and puts the page at <https://serhiikazarian.github.io/groove/trial/>. The live page does not change. Give the owner that link.
3. When the owner says it is good and the tests on GitHub have passed for the branch, merge it into `main`.

Never edit `trial/index.html` by hand.

## GitHub

- Cloud sessions get a 403 when editing release notes or the repository's description and website. Those edits need `gh` on the owner's computer.
