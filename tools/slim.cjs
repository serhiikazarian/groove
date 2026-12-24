/* Makes a part of the page as light as it is sent: without comments, indents and needless spaces, which are for those who work on it. Names and everything else stay as they are written.
   The tests try the page so, and GitHub publishes it so. */

const WORD = /[\w$\u0080-\uffff]/;
/** After one of these a slash begins a pattern, `/like this/`, and does not divide. */
const BEFORE_PATTERN = /(?:^|[-+*/%=<>!&|^~?:;,({[])$|(?:^|[^\w$.])(?:return|typeof|case|in|of|do|else|void|delete|await)$/;

/** Where the text that begins at `i` with a quote ends. In backticks there may be code, and in it again text. */
function endOfText(code, i) {
  const quote = code[i];
  for (i++; code[i] !== quote; i++) {
    if (i >= code.length) throw Error('a text without an end');
    if (code[i] === '\\') i++;
    else if (quote === '`' && code.startsWith('${', i)) {
      let depth = 1;
      for (i += 2; depth; i++) {
        if (/['"`]/.test(code[i])) i = endOfText(code, i) - 1;
        else if (code[i] === '{') depth++;
        else if (code[i] === '}') depth--;
      }
      i--;
    }
  }
  return i + 1;
}
function endOfPattern(code, i) {
  for (let inClass = false; ;) {
    i++;
    if (code[i] === '\\') i++;
    else if (code[i] === '[') inClass = true;
    else if (code[i] === ']') inClass = false;
    else if (code[i] === '/' && !inClass) break;
    else if (code[i] === '\n' || i >= code.length) throw Error('a pattern without an end');
  }
  while (/[a-z]/.test(code[i + 1] || '')) i++;
  return i + 1;
}
/** A script in its smallest pieces: words, numbers, texts, patterns and signs, one by one. `gap` tells that something stood before the piece, a space or a comment, and `line` that it went over the end of a line. */
function* piecesOf(code) {
  let before = '',
    gap = false,
    line = false;
  for (let i = 0, end; i < code.length; i = end) {
    const c = code[i];
    end = i;
    if (/\s/.test(c)) end = i + 1;
    else if (code.startsWith('//', i)) end = (code + '\n').indexOf('\n', i);
    else if (code.startsWith('/*', i)) end = code.indexOf('*/', i) + 2;
    if (end > i) {
      gap = true;
      line ||= code.slice(i, end).includes('\n');
      continue;
    }
    if (/['"`]/.test(c)) end = endOfText(code, i);
    else if (c === '/' && BEFORE_PATTERN.test(before)) end = endOfPattern(code, i);
    else
      for (
        end = i + 1;
        (WORD.test(c) && WORD.test(code[end] || '')) || (/[\d.]/.test(c) && /^[\d.]+$/.test(code.slice(i, end + 1)) && end < code.length);
      )
        end++;
    const text = code.slice(i, end);
    yield { text, gap, line };
    before = (before + text).slice(-20);
    if (WORD.test(text.at(-1)) && !WORD.test(text[0])) before = ')'; // after a text or a pattern a slash divides
    gap = line = false;
  }
}
/** A space stays between two words and between two signs that would become another one. A new line stays where it may be the end of a statement. */
function slimScript(code) {
  let out = '';
  for (const { text, gap, line } of piecesOf(code)) {
    const a = out.at(-1) || '',
      b = text[0];
    if (line && !/[;,{([=?:&|+\-*<>.!]/.test(a || ';') && !/[;,)\]}.?:&|=*<>]/.test(b)) out += '\n';
    else if ((WORD.test(a) && WORD.test(b)) || (gap && ((a === b && /[-+/]/.test(a)) || (/\d/.test(a) && b === '.')))) out += ' ';
    out += text;
  }
  return out;
}
/** Styles. A colon keeps the space before it, for `a :hover` is not `a:hover`; a comma keeps the one after it, for app/old.js looks for `light-dark(#fff, #000)`. */
const slimStyles = css =>
  css
    .replace(/("[^"]*"|'[^']*'|url\([^)"']*\))|(?:\/\*[^]*?\*\/|\s)+/g, (all, text) => text || ' ')
    .replace(/("[^"]*"|'[^']*'|url\([^)"']*\))| ?([{};]) ?|(:) /g, (all, text, sign, colon) => text || sign || colon)
    .replace(/;}/g, '}')
    .trim();
const slimPage = html => html.replace(/<!--[^]*?-->/g, '').replace(/^\s+/gm, '');

module.exports = { piecesOf, slimPage, slimScript, slimStyles };
