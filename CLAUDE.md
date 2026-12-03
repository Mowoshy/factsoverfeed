# Facts Over Feed (Mowoshy fork)

Mobile-first awareness site about GLP-1 posts on social media.

## Structure
- All site files live in `/docs`. Pages: `index.html` (home), `facts.html`, `quiz.html`, `scroll-smarter.html`, `our-posts.html` (Instagram preview); shared `styles.css` and `script.js`. Header, menu and footer are duplicated in each page, so change all five together.
- Visual style is "dreamy sky": sky-blue heroes with clouds, twinkles and a peeling page corner, Plus Jakarta Sans for all text (no cursive or rounded "bubbly" fonts: the team wants it legible and not childish), lavender accents and the "grocery basket" look from the social posts: die-cut sticker groceries (white outline, drawn by `script.js` into `[data-grocery]`), white check pills, and zigzag-edged receipt cards (`.receipt`). The home page's four questions are a tappable basket plus receipt; the quiz and post-check results are receipts too. Keep the logo blues; lavender is only an accent. Clouds and twinkles are injected by `script.js` into `[data-clouds]` / `[data-twinkles]`.
- Mascot "Factie" (code names use `fofo`): an original glossy periwinkle cat-ghost (inspired by, not copied from, a soft 3D character style the team liked). `script.js` draws it into every `<button class="fofo-btn" data-pose="wave|phone|magnifier|heart|star|sleep">`; optional `data-greet` shows a starting speech bubble, and tapping hops and shows a tip from `FOFO_TIPS` (advice only, no factual claims, so no citations needed).
- Home hero: headline and buttons on the left, 3D logo card on the right (stacked on phones). The card (`#spinner`, texture `logo-3d.png`) that spins on drag, arrow keys, idle and scroll. The page structure follows the-proof.ca's landing page.
- Scroll animation: `script.js` writes `--p` (0→1, eased and smoothed) onto `[data-scroll]` elements; CSS uses it with individual `translate`/`rotate`/`scale` properties. Always keep the `prefers-reduced-motion` fallbacks.
- Structure is modelled on the-proof.ca: bold home statement, facts page, private quiz with a result scale, tips page. Content comes from the team's proposal and MVP package.
- Every factual claim needs an APA in-text citation before the full stop: `<span class="cite">(<a href="#ref-N">Author, Year</a>)</span>`, linking to that page's References list. Same author and year twice on a page → 2026a/2026b (or n.d.-a/n.d.-b), and the reference entry shows the same date. Only cite sources whose link has been checked.
- Plain HTML/CSS/JS. No build step, no package manager, no frameworks.
- Design mobile-first: base styles target phones, add wider layouts with `min-width` media queries.
- Side margins: everything lines up on `--gutter` (20px on phones, 32px from 760px; content max 1100px). `.wrap`, inset blue/lavender panels (`--inset`) and `.wrap.narrow` reading columns (same left edge, 680px line length) all use it, so don't add other side paddings. The top bar is the exception: it spans the full screen width (just `--gutter` from each edge).

## Deploying
- GitHub Pages serves from branch `main`, folder `/docs`.
- Live site: https://mowoshy.github.io/factsoverfeed/
- Pushing to `main` deploys; the site updates about a minute later.
- GitHub Pages lets browsers cache files for 10 minutes. Every page loads `styles.css?v=…` and `script.js?v=…`: bump that version on all five pages whenever CSS or JS changes, or phones keep showing the old look.
- Tooling: Git and GitHub CLI (`gh`) in PowerShell. The user works entirely in Claude Code / PowerShell, not VS Code.

## Social posts
- `social/posts.html` is the design file for Instagram/TikTok graphics in the site's style (open it in a browser to see them all). `social/export.ps1` saves each post to `social/png/` with headless Edge. `social/captions.md` has captions, hashtags, alt text and sources.
- `social/basket.html` is a single grocery-basket checklist post; `social/export-basket.ps1` saves it to `social/png/post-basket.png`.
- `social/route.html` is a single "scroll smarter: the route" post (winding paper strip of 10 steps); `social/export-route.ps1` saves it to `social/png/post-route.png`.
- `social/seamless.html` holds 3 seamless carousels (each one 4320×1350 panorama); `social/export-seamless.ps1` cuts them into 1080×1350 slides in `social/png/seamless/`.
- `social/mascot.html` draws Factie for print (same code as the site); `social/export-mascot.ps1` saves all 6 poses to `social/png/mascot/` as 2400×2520 transparent PNGs (8 in wide at 300 dpi), plain and with a white sticker outline. `social/pill.html` + `social/export-pill.ps1` save the "factoverfeed" handle pill there too (`factoverfeed-pill.png` for print, `-shadow` for digital).
- `social/` is outside `/docs`, so it is not published on the website. `docs/our-posts.html` shows the posts as an Instagram mock-up (profile grid, post viewer, story viewer) using compressed copies in `docs/posts/*.jpg` (75% size, JPEG quality 82). After re-exporting a post, refresh its JPG there too; captions on that page are copied from `captions.md` with linked citations.
- Team-made posts: the "transformation post" carousel (originals in `social/png/transformation/`) and four reels in `docs/posts/reels/` (`reel-*.mp4`, kept at original quality as the user chose, about 160 MB; `reel-*.jpg` are the grid covers). A reel's `<article>` holds a `<video>` instead of `<img>`s; the viewer plays it at 9:16, and the profile's Reels tab filters the grid to `li.reel`.

## Remotes
- `origin`: Mowoshy/factsoverfeed (this fork; push here).
- `upstream`: ashuthegoat6/factsoverfeed (the original design). Pull from it only when asked.
