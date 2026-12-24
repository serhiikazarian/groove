/* Puts the parts in `src` together into the one page that is published.
     node tools/build.cjs             writes index.html beside this folder, to be opened in a browser. Git does not keep it
     node tools/build.cjs FILE        writes it there
     node tools/build.cjs FILE full   with all comments and indents, to look for a fault in it
   Nothing has to be installed. Every file of code says at its top what it takes from others, `import { mod } from '../music/numbers.js';`, and `export` stands before what others may take. Here these words are dropped and the files stand one after another in one script, each after those it needs.

   What keeps the parts apart is checked every time, and the page is not built if one of these does not hold:
   - the folders stand one above another, in the order of FOLDERS, and a file takes only from its own folder and from those before it, never in a circle;
   - every name that another file has is taken openly, and what is taken is used;
   - no two files have the same name for two things: it once took the place of another without a word, and Even out wiped the hits;
   - only the file that has a name gives it another value. */
const fs = require('fs'), path = require('path'), vm = require('vm');
const { piecesOf, slimPage, slimScript, slimStyles } = require('./slim.cjs');

const SRC = path.join(__dirname, '../src');
/** The first two are the core: arithmetic and sounds, without a page. It is a script of its own, for the tests and the worker that writes WAV use it alone. */
const FOLDERS = ['music', 'sound', 'page', 'state', 'player', 'editing', 'picture', 'board', 'controls', '.'], CORE = 2;

const read = file => fs.readFileSync(path.join(SRC, file), 'utf8');
const folderOf = file => path.dirname(file);
const levelOf = file => FOLDERS.indexOf(folderOf(file));

/** One file: its code without `import` and `export`, what it takes, and the names it has. */
function load(file) {
  const text = read(file), takes = [];
  const code = text
    .replace(/^import '([^']+)';\n/gm, (_, from) => {
      takes.push({ from: path.join(folderOf(file), from), names: [] });
      return '';
    })
    .replace(/^import \{([^}]*)\} from '([^']+)';\n/gm, (_, names, from) => {
      takes.push({ from: path.join(folderOf(file), from), names: names.split(',').map(n => n.trim()).filter(Boolean) });
      return '';
    })
    .replace(/^export (?=(?:async )?(?:const|let|function)\b)/gm, '');
  if (/^(?:import|export)\b/m.test(code)) throw Error(`${file}: only \`import { … } from '…';\`, \`import '…';\` and \`export const, let, function\` can be used`);
  const gives = namesIn(text.match(/^export .*$/gm)?.map(l => l.slice(7)).join('\n') || ''), own = namesIn(code);
  return { file, code, takes, gives, own };
}
/** The names that stand at the left edge of a file. `const a = 1, b = 2;` gives both, if they are on one line. */
function namesIn(code) {
  const names = [];
  for (const [, kind, rest] of code.matchAll(/^(?:async )?(function\*?|const|let|class) (.*)$/gm)) {
    if (!/const|let/.test(kind)) { names.push(rest.match(/^[\w$]+/)[0]); continue; }
    let depth = 0, atName = true;
    for (const { text } of piecesOf(rest.replace(/`[^`]*$|\/\*.*$/, ''))) {
      if (/^[([{]$/.test(text)) depth++;
      else if (/^[)\]}]$/.test(text)) depth--;
      else if (!depth && atName && /^[\w$]+$/.test(text)) names.push(text);
      atName = !depth && text === ',';
    }
  }
  return names;
}

/** The files that `entries` need, each after those it takes something from. */
function inOrder(entries, files = new Map()) {
  const visit = (file, way) => {
    if (way.includes(file)) throw Error('the files take from each other in a circle: ' + [...way, file].join(' → '));
    if (files.has(file)) return;
    const part = load(file);
    for (const { from } of part.takes) {
      if (levelOf(from) > levelOf(file)) throw Error(`${file} takes from ${from}, but ${folderOf(from)} stands above ${folderOf(file)}`);
      visit(from, [...way, file]);
    }
    files.set(file, part);
  };
  for (const file of entries) visit(file, []);
  return files;
}

function check(parts) {
  const faults = [], home = new Map();
  for (const { file, own } of parts) for (const name of own) {
    if (home.has(name)) faults.push(`${name} is in ${home.get(name)} and in ${file}`);
    home.set(name, file);
  }
  const given = new Map(parts.map(p => [p.file, p.gives]));
  for (const { file, code, takes, own } of parts) {
    const taken = new Set(takes.flatMap(t => t.names)), used = new Set();
    for (const { from, names } of takes) for (const n of names) if (!given.get(from).includes(n)) faults.push(`${file} takes ${n}, which ${from} does not give`);
    const all = [...piecesOf(code)].map(p => p.text);
    all.forEach((name, i) => {
      if (all[i - 1] === '.' && all[i - 2] !== '.' || !home.has(name) || own.includes(name)) return;
      if (all[i + 1] === ':' && /[{,]/.test(all[i - 1])) return;      // the name of a property
      used.add(name);
      // a file of the core cannot see those above it, and may have the same names inside
      if (!taken.has(name)) { if (levelOf(home.get(name)) <= Math.max(levelOf(file), CORE - 1) || levelOf(file) >= CORE) faults.push(`${file} uses ${name} of ${home.get(name)} without taking it`); }
      else if (/^=$/.test(all[i + 1]) && !/[=>]/.test(all[i + 2]) || /^[-+*/|&?]$/.test(all[i + 1]) && (all[i + 2] === '=' || all[i + 2] === all[i + 1] && /[-+=]/.test(all[i + 3] === '=' ? '=' : all[i + 1]) && /[-+]/.test(all[i + 1]) && !/^[\w$(]/.test(all[i + 3] || ''))) faults.push(`${file} changes ${name} of ${home.get(name)}`);
    });
    // a text in backticks is one piece, so what is in it is looked through as well
    const inTexts = all.filter(t => t[0] === '`').join(' ');
    for (const name of taken) if (!used.has(name) && !new RegExp(`(?<![\\w$.])${name.replace('$', '\\$')}(?![\\w$])`).test(inTexts)) faults.push(`${file} takes ${name} and does not use it`);
  }
  if (faults.length) throw Error([...new Set(faults)].join('\n'));
}

/** The two scripts, as { core, app }. */
function scripts() {
  const inFolders = FOLDERS.slice(0, CORE).flatMap(f => fs.readdirSync(path.join(SRC, f)).sort().map(n => path.join(f, n)));
  const core = inOrder(inFolders), n = core.size, all = inOrder(['main.js'], core), parts = [...all.values()];
  for (const folder of FOLDERS.slice(CORE, -1)) for (const name of fs.readdirSync(path.join(SRC, folder))) if (name.endsWith('.js') && !all.has(path.join(folder, name))) throw Error(`${folder}/${name} is in no part of the page`);
  check(parts);
  const text = some => some.map(p => `/* ${p.file} */\n${p.code.trim()}\n`).join('\n');
  return { core: text(parts.slice(0, n)), app: text(parts.slice(n)) };
}
const styles = () => fs.readdirSync(path.join(SRC, 'styles')).sort().map(f => read('styles/' + f)).join('\n');

/** The page. `full` leaves comments and indents in. */
function build({ full = false } = {}) {
  const script = full ? s => s : slimScript, { core, app } = scripts(), fill = {
    styles: full ? styles() : slimStyles(styles()),
    typeface: read('typeface.css').trim(),
    early: script(read('early.js')).trim(),
    core: script(core).trim(),
    // a function, for in a mere block Safari up to 17.3 does not find these names (bugs.webkit.org/163209)
    app: `(() => {\n${script(app).trim()}\n})();`,
  };
  for (const name of ['early', 'core', 'app']) new vm.Script(fill[name], { filename: name });      // a slip of the pen stops it here
  const html = read('page.html');
  return (full ? html : slimPage(html)).replace(/\{\{(\w+)\}\}/g, (_, name) => fill[name]);
}

module.exports = { build, scripts };
if (require.main === module) fs.writeFileSync(process.argv[2] || path.join(__dirname, '../index.html'), build({ full: process.argv[3] === 'full' }));
