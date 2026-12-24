// Several sessions work on this page at once. This stops a release that would run over somebody else's.
// GitHub runs it on every push and once more right before main goes live. By hand, before pushing to main: node tools/guard.cjs ship
const { execFileSync } = require('child_process');
const git = (...a) => execFileSync('git', a, { encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'pipe'] }).trimEnd();
const quiet = (...a) => {
  try {
    return git(...a);
  } catch {
    return null;
  }
};

const LOOK_BACK = 8; // releases whose changes must still be there
const PAGE = ['src', 'index.html', 'sw.js', 'app', 'font']; // index.html was the source of the page up to 1.90. Now it is made from src and not kept
const CODE = ['src', 'index.html', 'sw.js', 'app/old.js', 'test', 'tools', '.github'];

const ship = process.argv[2] === 'ship',
  onMain = ship || process.env.GITHUB_REF === 'refs/heads/main';
if (ship)
  git(
    'fetch',
    '--quiet',
    '--tags',
    ...(git('rev-parse', '--is-shallow-repository') === 'true' ? ['--unshallow'] : []),
    'origin',
    '+refs/heads/main:refs/remotes/origin/main'
  ); // a cloud session has only the last commits at first

const compare = (a, b) => {
  a = a.split('.');
  b = b.split('.');
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    const d = (+a[i] || 0) - (+b[i] || 0);
    if (d) return d;
  }
  return 0;
};
const headings = ref => [...(quiet('show', ref + ':CHANGELOG.md') || '').matchAll(/^## ([\d.]+)$/gm)].map(m => m[1]);
const versionOf = ref => headings(ref)[0] || '0';
const holds = (ref, older) => quiet('merge-base', '--is-ancestor', older, ref) !== null;
const samePage = (a, b) => quiet('diff', '--quiet', a, b, '--', ...PAGE) !== null;
const name = ref => git('log', '-1', '--format=%h "%s"', ref);

const released = git('tag', '--list', 'v[0-9]*')
  .split('\n')
  .filter(Boolean)
  .sort((a, b) => compare(a.slice(1), b.slice(1)));
const newest = released.at(-1);
if (!newest) throw Error('No releases are known here. Fetch the tags first: git fetch --tags origin');
// main as it was before this push. On a branch and by hand, main as it is
const before = process.env.BEFORE || '';
const main = onMain && !ship && /[1-9a-f]/.test(before) ? before : 'origin/main';
const version = versionOf('HEAD'),
  faults = [];

if (!onMain && compare(version, versionOf(main)) <= 0) {
  console.log(`Work in progress: ${version} is not above ${versionOf(main)} on main, so there is no release to guard yet`);
  process.exit(0);
}

// 1. Nothing on main is left out
for (const [ref, what] of [
  [main, 'main'],
  [newest, 'the newest release'],
])
  if (quiet('cat-file', '-e', ref + '^{commit}') === null)
    faults.push(`${what} (${ref}) cannot be found, so it may have been overwritten. Never push to main with force`);
  else if (!holds('HEAD', ref))
    faults.push(`${what} is not in this version: ${name(ref)} is missing. Bring the newest main in and run the tests again`);

// 2. The number is free and higher than the one that is live
if (!samePage('HEAD', newest) && compare(version, newest.slice(1)) <= 0)
  faults.push(
    `${version} ${released.includes('v' + version) ? 'is taken' : 'is too low'}: ${newest.slice(1)} is live and the page differs from it. Take a higher number in CHANGELOG.md and in the menu`
  );

// An older branch still has the page in one file. Merged so, its changes would be in a file that nobody reads
if (quiet('cat-file', '-e', 'HEAD:index.html') !== null)
  faults.push('index.html is back. The page is made from src since 1.91: bring the changes there and delete it');

// 3. Nothing that a recent release brought has gone back to what it was before. Only looked at when nothing is missing, or all of it would count as undone
if (!faults.length) {
  const lost = headings(main).filter(v => !headings('HEAD').includes(v));
  if (lost.length) faults.push('CHANGELOG.md has lost the notes of ' + lost.join(', '));
  const points = [...released.filter(v => holds('HEAD', v)).slice(-LOOK_BACK - 1), main];
  const said = git('log', '--format=%B', newest + '..HEAD');
  // the lines of a file, and where each of them stands
  const cache = new Map(),
    text = (ref, file) => {
      const key = ref + ':' + file;
      if (!cache.has(key)) {
        const lines = (quiet('show', key) ?? '').split('\n'),
          at = new Map();
        lines.forEach((l, i) => (at.has(l) ? at.get(l).push(i) : at.set(l, [i])));
        cache.set(key, { lines, at });
      }
      return cache.get(key);
    };
  const count = ({ lines, at }, block) => (at.get(block[0]) || []).filter(i => block.every((l, j) => lines[i + j] === l)).length;
  for (let p = 1; p < points.length; p++) {
    const [from, to] = [points[p - 1], points[p]],
      release = to === main ? versionOf(main) : to.slice(1),
      undone = [];
    let file;
    for (const m of git('diff', '-U0', '--no-renames', from, to, '--', ...CODE).matchAll(
      /^(?:diff --git a\/(.+) b\/\1|@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@.*)$/gm
    )) {
      if (m[1]) {
        file = m[1];
        continue;
      }
      const [old, fresh, now, here] = [text(from, file), text(to, file), text(main, file), text('HEAD', file)];
      // a file that came with the release goes back only by being gone again. Its empty past would else be found in any blank line
      if (m[2] === '0' && quiet('cat-file', '-e', from + ':' + file) === null) {
        if (quiet('cat-file', '-e', main + ':' + file) !== null && quiet('cat-file', '-e', 'HEAD:' + file) === null) undone.push(file + ' is gone');
        continue;
      }
      const [a, an, b, bn] = [+m[2], +(m[3] ?? 1), +m[4], +(m[5] ?? 1)];
      // where one side is empty, its place is known by the lines around it
      const was = old.lines.slice(...(an ? [a - 1, a - 1 + an] : [Math.max(0, a - 1), a + 1])),
        became = fresh.lines.slice(...(bn ? [b - 1, b - 1 + bn] : [Math.max(0, b - 1), b + 1]));
      if (count(now, became) > count(here, became) && count(here, was) > count(now, was))
        undone.push(
          `${file}: ${(bn ? became : was)
            .find(l => l.trim())
            ?.trim()
            .slice(0, 110)}`
        );
    }
    if (undone.length && !new RegExp(`^Undoes ${release.replaceAll('.', '\\.')}: \\S`, 'm').test(said))
      faults.push(
        `This takes back ${undone.length} of the changes that came with ${release}:\n${undone
          .slice(0, 5)
          .map(l => '    ' + l)
          .join('\n')}\n  If that is on purpose, say so in a commit message on a line of its own: "Undoes ${release}: why"`
      );
  }
}

// Not a fault yet: the first to go live keeps the number
if (!onMain)
  for (const branch of git('for-each-ref', '--format=%(refname:short)', 'refs/remotes/origin').split('\n'))
    if (
      branch.includes('/') &&
      branch !== 'origin/main' &&
      branch !== 'origin/' + process.env.GITHUB_REF_NAME &&
      versionOf(branch) === version &&
      !holds('HEAD', branch) &&
      !holds(branch, 'HEAD')
    )
      console.log(`::warning::${branch} wants to be ${version} as well`);

if (faults.length) {
  console.error(faults.map(f => 'STOP: ' + f).join('\n'));
  process.exit(1);
}
console.log(`${version} may go live: nothing is left out, the number is right, nothing is taken back`);
