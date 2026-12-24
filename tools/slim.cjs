// The page as it is sent: index.html without its comments, which are for those who work on it and made up a seventh of its weight. The tests try this very page, and GitHub publishes it.
// Nothing else is touched. A comment is taken out only where it cannot be anything else: one that fills whole lines, or one after six spaces at the end of a line, as they are written here. Those about a licence stay.
// By hand: node tools/slim.cjs FILE rewrites that file.
const fs = require('fs');
const slim = page => page
  .replace(/^[ \t]*(?:\/\*(?:(?!\*\/)[^])*\*\/|<!--(?:(?!-->)[^])*-->)[ \t]*\n/gm, all => /licen[sc]e/i.test(all) ? all : '')
  .replace(/^[ \t]*\/\/.*\n/gm, '')
  .replace(/ {6}(?:\/\/.*|\/\*(?:(?!\*\/).)*\*\/)$/gm, '');
module.exports = { slim };
if (require.main === module) { const file = process.argv[2]; fs.writeFileSync(file, slim(fs.readFileSync(file, 'utf8'))); }
