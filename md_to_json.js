/**
 * Markdown to JSON converter
 *
 * Converts a Markdown article into JSON blocks consumable by generate.js.
 *
 * Usage:
 *   node md_to_json.js <input.md> <output.json> [--date=05/09]
 *
 * Avatar and author name are loaded from config.json (set up via setup.js).
 *
 * Markdown rules:
 *   # heading        -> { type: "title", text: "..." }    (only one per article)
 *   ## heading       -> { type: "heading", text: "..." }
 *   ![alt](src)      -> { type: "image", src, alt }
 *   other text       -> { type: "p", text: "..." }
 *
 * Auto-filtered:
 *   - sections titled "信息源注释 / 引用 / Sources / References" (and everything below)
 *   - blank lines (used as paragraph separator)
 *   - list markers (-, *, 1.) are stripped, content kept
 *   - **bold** markers are stripped (small-screen layouts ignore weight)
 */

const fs = require('fs');

const args = process.argv.slice(2);
const positional = args.filter(a => !a.startsWith('--'));
const inputFile = positional[0];
const outputFile = positional[1];

const getFlag = (name, def) => {
  const arg = args.find(a => a.startsWith(`--${name}=`));
  return arg ? arg.split('=').slice(1).join('=') : def;
};

if (!inputFile || !outputFile) {
  console.error('Usage: node md_to_json.js <input.md> <output.json> [--date=05/09]');
  process.exit(1);
}

if (!fs.existsSync(inputFile)) {
  console.error(`Input file not found: ${inputFile}`);
  process.exit(1);
}

const postDate = getFlag('date', new Date().toLocaleDateString('en-US', { month: '2-digit', day: '2-digit' }));

const md = fs.readFileSync(inputFile, 'utf-8');
const lines = md.split('\n');

const blocks = [];
let currentParagraph = [];
let skipSection = false;

const cleanText = (s) =>
  s.replace(/^\s*[-*]\s+/, '')
   .replace(/^\s*\d+\.\s+/, '')
   .replace(/\*\*(.+?)\*\*/g, '$1')
   .trim();

const flushParagraph = () => {
  if (currentParagraph.length > 0) {
    const text = currentParagraph.join(' ').trim();
    if (text) blocks.push({ type: 'p', text: cleanText(text) });
    currentParagraph = [];
  }
};

for (const rawLine of lines) {
  const line = rawLine.trimEnd();

  // H1
  const h1 = line.match(/^#\s+(.+)$/);
  if (h1) {
    flushParagraph();
    skipSection = false;
    blocks.push({ type: 'title', text: h1[1].trim() });
    continue;
  }

  // H2
  const h2 = line.match(/^##\s+(.+)$/);
  if (h2) {
    flushParagraph();
    const title = h2[1].trim();
    if (/信息源|注释|引用|来源|参考资料|sources?|references?/i.test(title)) {
      skipSection = true;
      continue;
    }
    skipSection = false;
    blocks.push({ type: 'heading', text: title });
    continue;
  }

  // H3+: downgrade to paragraph (template only supports 2 heading levels)
  const hx = line.match(/^#{3,}\s+(.+)$/);
  if (hx) {
    flushParagraph();
    if (!skipSection) blocks.push({ type: 'p', text: hx[1].trim() });
    continue;
  }

  if (skipSection) continue;

  // Image
  const imgMatch = line.match(/^!\[([^\]]*)\]\(([^)]+)\)\s*$/);
  if (imgMatch) {
    flushParagraph();
    blocks.push({ type: 'image', src: imgMatch[2].trim(), alt: imgMatch[1].trim() });
    continue;
  }

  // Blank line
  if (line.trim() === '') {
    flushParagraph();
    continue;
  }

  currentParagraph.push(line.trim());
}
flushParagraph();

const content = {
  postDate,
  blocks,
};

fs.writeFileSync(outputFile, JSON.stringify(content, null, 2) + '\n', 'utf-8');

console.log(`Converted: ${inputFile} -> ${outputFile}`);
console.log(`  ${blocks.length} blocks`);
console.log(`  title: ${blocks.filter(b => b.type === 'title').length}`);
console.log(`  heading: ${blocks.filter(b => b.type === 'heading').length}`);
console.log(`  paragraph: ${blocks.filter(b => b.type === 'p').length}`);
console.log(`  image: ${blocks.filter(b => b.type === 'image').length}`);
