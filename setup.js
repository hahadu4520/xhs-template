/**
 * Interactive setup script
 *
 * Run on first install:
 *   node setup.js
 *
 * Generates config.json with:
 *   - avatar path
 *   - author name
 *   - chosen theme
 */

const fs = require('fs');
const path = require('path');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

const ask = (question) => new Promise(resolve => rl.question(question, resolve));

const themesDir = path.resolve(__dirname, 'themes');
const configPath = path.resolve(__dirname, 'config.json');

(async () => {
  console.log('\n========================================');
  console.log('  XHS Template — First-time Setup');
  console.log('========================================\n');

  if (fs.existsSync(configPath)) {
    const ans = await ask('config.json already exists. Overwrite? (y/N): ');
    if (ans.trim().toLowerCase() !== 'y') {
      console.log('Setup cancelled.');
      rl.close();
      return;
    }
  }

  // Step 1: Author name
  console.log('Step 1/3: Author Info');
  console.log('---------------------');
  const authorName = (await ask('Your display name (shown on every image): ')).trim() || 'Anonymous';

  // Step 2: Avatar
  console.log('\nStep 2/3: Avatar');
  console.log('----------------');
  console.log('Place your avatar image (jpg/png, square, ideally 280x280+) in this directory.');
  const avatarInput = (await ask('Avatar filename (default: avatar.png): ')).trim() || 'avatar.png';
  const avatarPath = path.resolve(__dirname, avatarInput);
  if (!fs.existsSync(avatarPath)) {
    console.log(`\n  Warning: ${avatarInput} not found.`);
    console.log(`  A placeholder avatar will be used. Replace it later by overwriting this file:`);
    console.log(`  ${avatarPath}\n`);
  }

  // Step 3: Theme
  console.log('\nStep 3/3: Choose a Theme');
  console.log('------------------------');
  const themeFiles = fs.readdirSync(themesDir).filter(f => f.endsWith('.json'));
  const themes = themeFiles.map(f => {
    const t = JSON.parse(fs.readFileSync(path.join(themesDir, f), 'utf-8'));
    return { file: f, name: t.name, displayName: t.displayName, description: t.description };
  });

  themes.forEach((t, i) => {
    console.log(`\n  ${i + 1}. ${t.displayName}`);
    console.log(`     ${t.description}`);
  });

  console.log('');
  let themeChoice;
  while (true) {
    const ans = (await ask(`Pick a theme (1-${themes.length}, default 1): `)).trim() || '1';
    const idx = parseInt(ans, 10) - 1;
    if (idx >= 0 && idx < themes.length) {
      themeChoice = themes[idx];
      break;
    }
    console.log(`  Invalid choice. Enter a number between 1 and ${themes.length}.`);
  }

  // Save config
  const config = {
    authorName,
    avatar: avatarInput,
    theme: themeChoice.name,
  };

  fs.writeFileSync(configPath, JSON.stringify(config, null, 2) + '\n', 'utf-8');

  console.log('\n========================================');
  console.log('  Setup Complete');
  console.log('========================================');
  console.log(`\n  Author: ${authorName}`);
  console.log(`  Avatar: ${avatarInput}`);
  console.log(`  Theme:  ${themeChoice.displayName}`);
  console.log(`\n  Config saved to: config.json`);
  console.log('\nNext steps:');
  console.log('  1. Write your article in articles/your-article.md');
  console.log('  2. node md_to_json.js articles/your-article.md content.json');
  console.log('  3. node generate.js content.json ./output');
  console.log('\nTo change theme later: edit "theme" in config.json');
  console.log('Available themes: ' + themes.map(t => t.name).join(', '));
  console.log('');

  rl.close();
})();
