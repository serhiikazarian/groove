/* Puts the parts in `src` together into the one page that is published.
     node tools/build.cjs             writes index.html beside this folder, to be opened in a browser. Git does not keep it
     node tools/build.cjs FILE        writes it there
     node tools/build.cjs FILE full   with all comments and indents, to look for a fault in it
   Nothing has to be installed. Every file of code says at its top what it takes from others, `import { mod } from '../music/numbers.js';`, and `export` stands before what others may take. Here these words are dropped and the files stand one after another in one script, each after those it needs.

   What keeps the parts apart is checked every time, and the page is not built if one of these does not hold:
   - the folders stand one above another, in the order of FOLDERS, and a file takes only from its own folder and from those before it, never in a circle;
   - every name that another file gives is taken openly, what is taken is used, and what is given is taken (from the core the tests take things too);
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
  const code = text.replace(/^import (?:\{([^}]*)\} from )?'([^']+)';\n/gm, (_, names = '', from) => {
    takes.push({ from: path.join(folderOf(file), from), names: names.split(',').map(n => n.trim()).filter(Boolean) });
    return '';
  });
  if (/^import\b|^export (?!(?:async )?(?:const|let|function)\b)/m.test(code)) throw Error(`${file}: only \`import { … } from '…';\`, \`import '…';\` and \`export const, let, function\` can be used`);
  return { file, takes, ...namesOf(code), code: code.replace(/^export /gm, '') };
}
/** The names that stand outside of everything in a file: its `own`, and which of them it `gives`. `const a = 1, b = 2;` are two. */
function namesOf(code) {
  const own = [], gives = [];
  let depth = 0, isGiven = false, isList = false, before = '';
  for (const { text } of piecesOf(code)) {
    if (/^[([{]$/.test(text)) depth++;
    else if (/^[)\]}]$/.test(text)) depth--;
    else if (!depth) {
      if (text === 'export') isGiven = true;
      else if (/^(?:const|let)$/.test(text)) isList = true;
      else if (/^(?:const|let|function|class)$/.test(before) || isList && before === ',') {
        own.push(text);
        if (isGiven) gives.push(text);
      }
      if (text === ';' || before === 'function') isGiven = isList = false;
      before = text;
    }
  }
  return { own, gives };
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
  const faults = [], home = new Map(), givenBy = new Map();
  for (const { file, own, gives } of parts) {
    for (const name of own) {
      if (home.has(name)) faults.push(`${name} is in ${home.get(name)} and in ${file}`);
      home.set(name, file);
    }
    for (const name of gives) givenBy.set(name, file);
  }
  for (const { file, code, takes, own } of parts) {
    const taken = new Set(takes.flatMap(t => t.names)), used = new Set(), pieces = [...piecesOf(code)].map(p => p.text), fault = text => faults.push(`${file} ${text}`);
    for (const { from, names } of takes) for (const name of names) if (givenBy.get(name) !== from) fault(`takes ${name}, which ${from} does not give`);
    pieces.forEach((name, i) => {
      const [before2, before, next, next2] = [i - 2, i - 1, i + 1, i + 2].map(j => pieces[j] || '');
      if (!givenBy.has(name) || own.includes(name) || before === '.' && before2 !== '.' || next === ':' && /^[{,]$/.test(before)) return;      // the last two are names of properties
      used.add(name);
      const from = givenBy.get(name);
      if (!taken.has(name)) {
        // a file of the core cannot see those above it, and may use the same names for things of its own
        if (levelOf(file) >= CORE || levelOf(from) < CORE) fault(`uses ${name} of ${from} without taking it`);
      } else if (next === '=' && !/^[=>]$/.test(next2) || /^[-+*/|&?]$/.test(next) && next2 === '=' || /^[-+]$/.test(next) && next2 === next) fault(`changes ${name} of ${from}`);
    });
    // a text in backticks is one piece, so what is in it is looked through as well
    const inTexts = new Set(pieces.filter(t => t[0] === '`').join(' ').match(/[\w$]+/g));
    for (const name of taken) if (!used.has(name) && !inTexts.has(name)) fault(`takes ${name} and does not use it`);
  }
  const wanted = new Set(parts.flatMap(p => p.takes.flatMap(t => t.names)));
  for (const { file, gives } of parts) if (levelOf(file) >= CORE) for (const name of gives) if (!wanted.has(name)) faults.push(`${file} gives ${name}, which no other file takes`);
  if (faults.length) throw Error([...new Set(faults)].join('\n'));
}

/** The two scripts, and the `names` that the files of the second one have. */
function scripts() {
  const inFolders = FOLDERS.slice(0, CORE).flatMap(f => fs.readdirSync(path.join(SRC, f)).sort().map(n => path.join(f, n)));
  const core = inOrder(inFolders), n = core.size, all = inOrder(['main.js'], core), parts = [...all.values()];
  for (const folder of FOLDERS.slice(CORE, -1)) for (const name of fs.readdirSync(path.join(SRC, folder))) if (name.endsWith('.js') && !all.has(path.join(folder, name))) throw Error(`${folder}/${name} is in no part of the page`);
  check(parts);
  const text = some => some.map(p => `/* ${p.file} */\n${p.code.trim()}\n`).join('\n');
  return { core: text(parts.slice(0, n)), app: text(parts.slice(n)), names: parts.slice(n).flatMap(p => p.own) };
}
const styles = () => fs.readdirSync(path.join(SRC, 'styles')).sort().map(f => read('styles/' + f)).join('\n');

/** The names of the files in the page get two letters each, so clear names cost nothing where the page is loaded. A name keeps its letters if somewhere it is also that of a property, `{ view }`, or stands in a text in backticks. Names inside functions stay, and so do those of the core, by which the tests and the worker know it. */
function shortNames(app, own, core) {
  const pieces = [...piecesOf(app)], open = [], fixed = new Set(), keys = new Set(), wordsIn = text => text.match(/[\w$]+/g) || [];
  /** Whether brackets begin at a piece and a body follows them: `{ show() { … } }`. */
  const isMethod = i => {
    if (pieces[i]?.text !== '(') return false;
    let depth = 0;
    do depth += { '(': 1, ')': -1 }[pieces[i++].text] || 0; while (depth);
    return pieces[i].text === '{';
  };
  pieces.forEach(({ text }, i) => {
    const [before2, before, next] = [i - 2, i - 1, i + 1].map(j => pieces[j]?.text || ''), startsItem = open.at(-1) === '{' && /^[{,]$/.test(before);
    if (/^[([{]$/.test(text)) open.push(text);
    else if (/^[)\]}]$/.test(text)) open.pop();
    else if (text[0] === '`') for (const word of wordsIn(text)) fixed.add(word);
    else if (before === '.' && before2 !== '.' || startsItem && next === ':') keys.add(i);
    else if (startsItem && (/^[,}=]$/.test(next) || isMethod(i + 1)) || /^[gs]et$/.test(before) && isMethod(i + 1)) fixed.add(text);
  });
  const taken = new Set([...wordsIn(app), ...wordsIn(core)]), short = new Map();
  let n = 0;
  for (const name of own) if (name.length > 3 && !fixed.has(name)) {
    let to;
    do to = String.fromCharCode(97 + n % 26) + Math.floor(n++ / 26).toString(36); while (taken.has(to));
    short.set(name, to);
  }
  return pieces.map(({ text, gap, line }, i) => (line ? '\n' : gap ? ' ' : '') + (!keys.has(i) && short.get(text) || text)).join('');
}

/** The page. `full` leaves comments, indents and names as they are. */
function build({ full = false } = {}) {
  const script = full ? s => s : slimScript, { core, app, names } = scripts(), fill = {
    styles: full ? styles() : slimStyles(styles()),
    typeface: read('typeface.css').trim(),
    early: script(read('early.js')).trim(),
    core: script(core).trim(),
    // a function, for in a mere block Safari up to 17.3 does not find these names (bugs.webkit.org/163209)
    app: `(() => {\n${script(full ? app : shortNames(app, names, core)).trim()}\n})();`,
  };
  for (const name of ['early', 'core', 'app']) new vm.Script(fill[name], { filename: name });      // a slip of the pen stops it here
  const html = read('page.html');
  return (full ? html : slimPage(html)).replace(/\{\{(\w+)\}\}/g, (_, name) => fill[name]);
}

module.exports = { build, scripts };
if (require.main === module) fs.writeFileSync(process.argv[2] || path.join(__dirname, '../index.html'), build({ full: process.argv[3] === 'full' }));
