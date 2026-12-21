// Puts this folder's index.html on the trial page, /trial/, without touching the live one.
//   node tools/trial.cjs "What changed"         test, then publish
//   node tools/trial.cjs --dry "What changed"   test and build the commit, publish nothing
const fs = require('fs'), os = require('os'), path = require('path');
const { execFileSync } = require('child_process');
const root = path.join(__dirname, '..');
const args = process.argv.slice(2), dry = args.includes('--dry'), message = args.find(a => a !== '--dry');
if (!message) { console.error('Say what changed: node tools/trial.cjs "What changed"'); process.exit(1); }

for (const t of ['core', 'browser']) {
  try { execFileSync('node', [path.join(root, 'test', t + '.test.cjs')], { stdio: 'pipe' }); }
  catch (e) { console.error(`${t} tests failed, nothing published\n${e.stdout}${e.stderr}`); process.exit(1); }
}

// The trial copy keeps its own saved patterns, stays out of search engines and wears a badge.
let page = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const swap = (from, to, times) => {
  const n = page.split(from).length - 1;
  if (n !== times) throw new Error(`Expected ${times} of ${from} in index.html, found ${n}`);
  page = page.replaceAll(from, () => to);
};
swap("'kolo.' + k", "'kolo-trial.' + k", 2);
swap('<title>Kolo</title>', `<title>Kolo</title>
<meta name="robots" content="noindex">
<style>body::after { content: 'ПРОБА · TRIAL'; position: fixed; left: 50%; top: 0; transform: translateX(-50%); z-index: 99; padding: 2px 10px; font: 600 11px/1.5 sans-serif; color: #fff; background: #b3261e; pointer-events: none; }</style>`, 1);

// Commit straight onto main, changing trial/index.html alone. The working folder and branch stay as they are.
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'kolo-')), env = { ...process.env, GIT_INDEX_FILE: path.join(tmp, 'index') };
const git = (a, input) => execFileSync('git', a, { cwd: root, env, input, encoding: 'utf8' }).trim();
try {
  git(['fetch', '-q', 'origin', 'main']);
  const main = git(['rev-parse', 'FETCH_HEAD']);
  git(['read-tree', main]);
  git(['update-index', '--add', '--cacheinfo', `100644,${git(['hash-object', '-w', '--stdin'], page)},trial/index.html`]);
  const tree = git(['write-tree']);
  if (tree === git(['rev-parse', main + '^{tree}'])) console.log('The trial page already has this version.');
  else {
    const commit = git(['commit-tree', tree, '-p', main], `Trial: ${message}\n`);
    if (dry) console.log(`Ready, not published: ${commit}`);
    else { git(['push', '-q', 'origin', `${commit}:refs/heads/main`]); console.log('Published. Online in a minute or two at /trial/'); }
  }
} finally { fs.rmSync(tmp, { recursive: true, force: true }); }
