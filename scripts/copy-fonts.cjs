#!/usr/bin/env node
'use strict';

const fs = require('node:fs');
const path = require('node:path');

const FONT_FILES = [
  {
    packagePath: '@fontsource-variable/newsreader/files/newsreader-latin-opsz-normal.woff2',
    filename: 'newsreader-latin-opsz-normal.woff2',
  },
  {
    packagePath: '@fontsource-variable/dm-sans/files/dm-sans-latin-opsz-normal.woff2',
    filename: 'dm-sans-latin-opsz-normal.woff2',
  },
  {
    packagePath: '@fontsource-variable/jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2',
    filename: 'jetbrains-mono-latin-wght-normal.woff2',
  },
];

/**
 * Copy all shared local variable .woff2 fonts into destDir.
 * Existing files in destDir are cleared first so stale font files never linger.
 */
function copyFonts(destDir) {
  if (!destDir || typeof destDir !== 'string') {
    throw new Error('copyFonts requires a destination directory path.');
  }

  const resolvedDest = path.resolve(destDir);
  fs.rmSync(resolvedDest, { recursive: true, force: true });
  fs.mkdirSync(resolvedDest, { recursive: true });

  const copied = [];
  for (const font of FONT_FILES) {
    const src = require.resolve(font.packagePath, { paths: [__dirname, process.cwd()] });
    const target = path.join(resolvedDest, font.filename);
    fs.copyFileSync(src, target);
    copied.push(target);
  }

  return copied;
}

if (require.main === module) {
  const destArg = process.argv[2] || 'public/assets/fonts';
  const copied = copyFonts(destArg);
  console.log(`Copied ${copied.length} font file(s) to ${path.resolve(destArg)}.`);
}

module.exports = { FONT_FILES, copyFonts };
