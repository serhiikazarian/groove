// The page as it is sent: index.html without its comments, which are for those who work on it and made up a seventh of its weight. The tests try this very page, and GitHub publishes it.
// Spaces at the start of a line go too, so no string in backticks may run over a line; if one does, this stops. Nothing else is touched. A comment is taken out only where it cannot be anything else: one that fills whole lines, or one after six spaces at the end of a line, as they are written here. Those about a licence stay.
// By hand: node tools/slim.cjs FILE rewrites that file.
const fs = require('fs');
const slim = page => page
  .replace(/^[ \t]*(?:\/\*(?:(?!\*\/)[^])*\*\/|<!--(?:(?!-->)[^])*-->)[ \t]*\n/gm, all => /licen[sc]e/i.test(all) ? all : '')
  .replace(/^[ \t]*\/\/.*\n/gm, '')
  .replace(/ {6}(?:\/\/.*|\/\*(?:(?!\*\/).)*\*\/)$/gm, '')
  .replace(/^.*$/gm, line => { if (line.split('`').length % 2 === 0) throw Error('a string in backticks runs over a line: ' + line.slice(0, 80)); return line.trimStart(); });
module.exports = { slim };
if (require.main === module) { const file = process.argv[2]; fs.writeFileSync(file, slim(fs.readFileSync(file, 'utf8'))); }
