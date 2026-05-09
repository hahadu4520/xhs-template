/**
 * Xiaohongshu Image Generator (XHS Template)
 *
 * Usage:
 *   node generate.js <content.json> [outputDir]
 *
 * Reads:
 *   - content.json (content blocks)
 *   - config.json  (avatar + author name + chosen theme)
 *   - themes/<theme>.json
 *
 * Outputs:
 *   - PNG images in outputDir (default: ./output)
 */

const puppeteer = require('puppeteer');
const path = require('path');
const fs = require('fs');

(async () => {
  const contentFile = process.argv[2] || 'content.json';
  const outputDir = process.argv[3] || './output';

  if (!fs.existsSync(contentFile)) {
    console.error(`Content file not found: ${contentFile}`);
    console.error(`Run: node md_to_json.js <article.md> <content.json>`);
    process.exit(1);
  }

  // Load config (avatar, author name, theme)
  const configPath = path.resolve(__dirname, 'config.json');
  if (!fs.existsSync(configPath)) {
    console.error(`Config file not found: ${configPath}`);
    console.error(`Run: node setup.js`);
    process.exit(1);
  }
  const config = JSON.parse(fs.readFileSync(configPath, 'utf-8'));

  // Load theme
  const themePath = path.resolve(__dirname, 'themes', `${config.theme}.json`);
  if (!fs.existsSync(themePath)) {
    console.error(`Theme not found: ${themePath}`);
    console.error(`Available themes: ${fs.readdirSync(path.resolve(__dirname, 'themes')).join(', ')}`);
    process.exit(1);
  }
  const theme = JSON.parse(fs.readFileSync(themePath, 'utf-8'));

  const content = JSON.parse(fs.readFileSync(contentFile, 'utf-8'));

  // Merge config into content (avatar + name + date all come from config except date which is per-article)
  const finalContent = {
    avatar: config.avatar,
    authorName: config.authorName,
    postDate: content.postDate || new Date().toLocaleDateString('en-US', { month: '2-digit', day: '2-digit' }),
    blocks: content.blocks || [],
  };

  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  // Resolve avatar to absolute path
  const avatarAbsPath = path.resolve(__dirname, finalContent.avatar);
  if (!fs.existsSync(avatarAbsPath)) {
    console.error(`Avatar file not found: ${avatarAbsPath}`);
    process.exit(1);
  }

  // Resolve image block paths
  const contentDir = path.dirname(path.resolve(contentFile));
  const resolvedBlocks = finalContent.blocks.map(b => {
    if (b.type === 'image' && b.src && !/^https?:\/\//.test(b.src)) {
      const abs = path.resolve(contentDir, b.src);
      if (!fs.existsSync(abs)) {
        console.error(`Image not found: ${abs}`);
        process.exit(1);
      }
      return { ...b, src: abs };
    }
    return b;
  });

  const browser = await puppeteer.launch({ headless: true });
  const browserPage = await browser.newPage();
  await browserPage.setViewport({ width: 1080, height: 1440, deviceScaleFactor: 1 });

  const templatePath = path.resolve(__dirname, 'template.html');
  await browserPage.goto(`file://${templatePath}`, { waitUntil: 'networkidle0' });

  const injected = { ...finalContent, avatar: avatarAbsPath, blocks: resolvedBlocks };
  await browserPage.evaluate((data, themeData) => {
    window.__CONTENT__ = data;
    window.__THEME__ = themeData;
    window.dispatchEvent(new Event('DOMContentLoaded'));
  }, injected, theme);

  await browserPage.waitForFunction('window.__pageCount > 0', { timeout: 10000 });
  const pageCount = await browserPage.evaluate(() => window.__pageCount);
  console.log(`Auto-paginated into ${pageCount} pages (theme: ${theme.displayName})`);

  const pageList = await browserPage.$$eval('.page', els =>
    els.map(el => {
      const r = el.getBoundingClientRect();
      return { id: el.id, x: r.x, y: r.y, width: r.width, height: r.height };
    })
  );

  for (const p of pageList) {
    const filename = `${p.id}.png`;
    const filepath = path.resolve(outputDir, filename);
    await browserPage.screenshot({
      path: filepath,
      type: 'png',
      clip: { x: p.x, y: p.y, width: p.width, height: p.height },
    });
    console.log(`  ${filename} (${p.width}x${p.height})`);
  }

  await browser.close();
  console.log(`\nDone! ${pageCount} images saved to ${path.resolve(outputDir)}/`);
})();
