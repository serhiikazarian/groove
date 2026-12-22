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

## GitHub

- A push to `main` goes live at once, even if the tests fail.
- To ship a version, add it with its notes at the top of `CHANGELOG.md` and push to `main`. Once the tests pass, GitHub makes the tag and the release itself.
- Cloud sessions get a 403 when making or editing releases directly, or editing the repository's description and website. Those need `gh` on the owner's computer.
