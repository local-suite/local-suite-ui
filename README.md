# local-suite-ui

Shared design system for all Local Suite self-hosted apps (`media-tools`, `pdf-tools`, and future tools).

Zero external CDN dependencies: ships the Tailwind v3 preset, base CSS tokens/components, and local variable `.woff2` fonts (`Newsreader`, `DM Sans`, `JetBrains Mono`).

## What is included

- `local-suite-ui/tailwind-preset`: Tailwind v3 preset (`carbon` palette, `accent` CSS-variable tokens, `display`/`sans`/`mono` fonts, `darkMode: 'class'`).
- `local-suite-ui/base.css`: `@font-face` rules, surface/theme tokens, `.mls-header`, `.mls-pillar-banner`, `.mls-card`, `.mls-btn*`, `.mls-input`, `.mls-label`, `.mls-chip*`, `.mls-dropzone`, `.mls-range`, and animations.
- `local-suite-ui/copy-fonts`: `copyFonts(destDir)` helper and `local-suite-copy-fonts <destDir>` CLI that cleans `destDir` and copies all 3 `.woff2` fonts.

## Usage in an app

Install from a GitHub tag tarball (works cleanly in Docker `npm ci` without `git` or SSH keys):

```bash
npm install --save-dev https://github.com/local-suite/local-suite-ui/archive/refs/tags/v1.0.0.tar.gz
```

Configure `tailwind.config.js`:

```js
import localSuitePreset from 'local-suite-ui/tailwind-preset';

export default {
  presets: [localSuitePreset],
  content: ['./public/**/*.html', './public/assets/**/*.js'],
};
```

Import base styles and override only your app's accent colors in `src/styles/input.css`:

```css
@import "local-suite-ui/styles/base.css";

@layer base {
  :root {
    --accent-rgb: 190 24 93;
    --accent-hover-rgb: 157 23 77;
    --accent-fg: #ffffff;
    --header-bg: #be185d;
    --header-border: #9d174d;
  }

  .dark {
    --accent-rgb: 244 114 182;
    --accent-hover-rgb: 249 168 212;
    --accent-fg: #0c0c0e;
    --header-bg: #831843;
    --header-border: #500724;
  }
}
```

Copy the fonts during your asset build:

```js
import { copyFonts } from 'local-suite-ui/copy-fonts';
copyFonts('public/assets/fonts');
```

## Updating all apps after a font or style change

1. Edit `local-suite-ui`, run `npm test`.
2. Commit, push, and create a new Git tag (for example `v1.1.0`).
3. Bump `v1.0.0` to `v1.1.0` in each app's `package.json` tarball URL, run `npm install`, rebuild, and push.
