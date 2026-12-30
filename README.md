# LEO Legal Engineering — Static Site

Built from a copy of `LEO-Threshold` (`001.jpg` reference) with `LEO-60.mp4` as the header film. Original source files were left untouched.

## What's here
- 6 pages: `index.html`, `leo.html`, `capabilities.html`, `approach.html`, `contact.html`, `test.html`
- Generator: `build.cjs` (run `node build.cjs` after edits)
- Styles & logic: `style.css`, `site.js`
- Domain file: `CNAME` (`leolegal.engineering`)
- Web-optimized media in `assets/`:
  - `leo-60.mp4` (9.3 MB, 720p H.264 `+faststart`, encoded from `LEO-60/LEO-60.mp4`)
  - `threshold.jpg` (320 KB poster/hero, down from 2.0 MB PNG)
  - `leo-logo.png` (61 KB logo, down from 637 KB PNG)
  - `favicon.svg` + 8 supporting JPGs

## Before going live on `leolegal.engineering`
1. Connect a real form destination on `contact.html` (right now it saves drafts locally in `localStorage`).
2. Remove `<meta name="robots" content="noindex,nofollow">` in `build.cjs` and re-run `node build.cjs`.
3. Upload this folder to Cloudflare Pages, Netlify, or GitHub Pages and point `leolegal.engineering` DNS to it.
