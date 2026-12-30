# LEO Legal Engineering — Static Site

Built from a copy of `LEO-Threshold` (`001.jpg` reference) with `LEO-60.mp4` as the header film. Original source files were left untouched.

## Current preview

- 2026-12-30 09:15 EST. All 14 portfolio tools now show animated previews and expand within the page. Verified keyboard, reduced motion, phone and desktop interactions. Verify the inline cards on the public site after deployment.

- 2026-12-30 09:06 EST. Added 14 interactive examples to Capabilities and Beyond Legal. Checked the example controls and mobile layout. Verify public pages and scripts after deployment.
- Run `node build.cjs` after changing example data. The generator reads the four `portfolio-*.js` modules for the previews. The same modules run in the browser with `portfolio.js` and `portfolio.css`. Keep all six portfolio files with the pages.
- Examples use sample records in memory. Closing an example preserves its state during the visit. Reset clears that example.

- 2026-12-30: Four revised services, six interactive product previews, shorter Approach and Beyond Legal, shared navigation. Demo links hidden.
- Contact uses Formspree. Local preview is available from index.html.

## What's here
- 7 pages: `index.html`, `leo.html`, `capabilities.html`, `beyond-legal.html`, `approach.html`, `contact.html`, `test.html`
- Generator: `build.cjs` (run `node build.cjs` after edits)
- Styles & logic: `style.css`, `site.js`
- Domain file: `CNAME` (`leolegal.engineering`)
- Web-optimized media in `assets/`:
  - `leo-60.mp4` (9.3 MB, 720p H.264 `+faststart`, encoded from `LEO-60/LEO-60.mp4`)
  - `threshold.jpg` (320 KB poster/hero, down from 2.0 MB PNG)
  - `leo-logo.png` (61 KB logo, down from 637 KB PNG)
  - `favicon.svg` + 8 supporting JPGs

## Before going live on `leolegal.engineering`
1. Confirm live Formspree delivery before promoting intake.
2. Remove `<meta name="robots" content="noindex,nofollow">` in `build.cjs` and re-run `node build.cjs`.
3. Upload this folder to Cloudflare Pages, Netlify, or GitHub Pages and point `leolegal.engineering` DNS to it.
