# LEO Legal Engineering — Static Site

Built from a copy of `LEO-Threshold` (`001.jpg` reference) with `LEO-60.mp4` as the header film. Original source files were left untouched.

## Current preview

- 2026-12-30 10:22 EST. Approved for push. The 14 interactive tools now appear under seven tasks. Verified both generated pages against the local preview. Next, confirm the remote commit and public pages.

- 2026-12-30 10:16 EST. Grouped the local portfolio by task. Checked seven links at 1440 and 390 pixels, all 14 cards on desktop and one per group on mobile. Preserved product links. Next, review the local preview. No commit or publication.

- 2026-12-30 09:55 EST. Local industry portfolio. 14 interactive scenarios checked at 1440 and 390 pixels. Reviewed inline controls, reset, saved links and the previous cached layout. The local preview awaits content and visual review. No commit or publication.

- 2026-12-30 09:51 EST. Local portfolio review. The same 14 tools now form seven sector pairs in Beyond Legal, with ten also indexed by capability. Generator updated. Next: check interactions and saved links in a private browser. No release.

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
