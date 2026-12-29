'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const preset = require('../tailwind.preset.cjs');
const { FONT_FILES, copyFonts } = require('../scripts/copy-fonts.cjs');

const rootDir = path.resolve(__dirname, '..');

test('tailwind preset exposes darkMode class, carbon palette, accent tokens, and font families', () => {
  assert.equal(preset.darkMode, 'class');
  assert.ok(preset.theme?.extend?.colors?.accent?.DEFAULT);
  assert.ok(preset.theme?.extend?.colors?.accent?.hover);
  assert.ok(preset.theme?.extend?.colors?.accent?.fg);
  assert.ok(preset.theme?.extend?.colors?.carbon?.[950]);
  assert.ok(preset.theme?.extend?.colors?.carbon?.[50]);
  assert.match(preset.theme.extend.fontFamily.display.join(' '), /Newsreader/);
  assert.match(preset.theme.extend.fontFamily.sans.join(' '), /DM Sans/);
  assert.match(preset.theme.extend.fontFamily.mono.join(' '), /JetBrains Mono/);
});

test('copyFonts copies all local variable fonts and removes stale files', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'local-suite-ui-'));
  try {
    const stale = path.join(tmpDir, 'old-font.woff2');
    fs.writeFileSync(stale, 'stale');

    const copied = copyFonts(tmpDir);
    assert.equal(copied.length, FONT_FILES.length);
    assert.equal(fs.existsSync(stale), false);

    for (const font of FONT_FILES) {
      const target = path.join(tmpDir, font.filename);
      const stat = fs.statSync(target);
      assert.ok(stat.size > 10000, `Expected non-empty woff2 for ${font.filename}`);
    }
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('base.css references all 3 fonts and respects repository style rules', () => {
  const baseCss = fs.readFileSync(path.join(rootDir, 'styles', 'base.css'), 'utf8');
  for (const font of FONT_FILES) {
    assert.ok(baseCss.includes(`./fonts/${font.filename}`), `Missing font ref: ${font.filename}`);
  }
  assert.ok(baseCss.includes('.mls-header'));
  assert.ok(baseCss.includes('.mls-pillar-banner'));
  assert.ok(baseCss.includes('.mls-card'));
  assert.ok(baseCss.includes('.mls-dropzone'));

  const emDash = String.fromCharCode(0x2014);
  const filesToCheck = [
    'package.json',
    'tailwind.preset.cjs',
    'styles/base.css',
    'scripts/copy-fonts.cjs',
    'README.md',
  ];

  for (const rel of filesToCheck) {
    const content = fs.readFileSync(path.join(rootDir, rel), 'utf8');
    assert.equal(content.includes(emDash), false, `${rel} contains forbidden em-dash`);
    assert.equal(/\bslate-[0-9a-zA-Z]+/.test(content), false, `${rel} contains forbidden slate- class`);
    assert.equal(
      /cdn\.jsdelivr|unpkg\.com|cdnjs\.cloudflare|fonts\.googleapis|fonts\.gstatic/i.test(content),
      false,
      `${rel} contains external CDN URL`
    );
  }
});
