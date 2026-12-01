# Facts Over Feed (Mowoshy fork)

Mobile-first awareness site about GLP-1 posts on social media.

## Structure
- All site files live in `/docs`. Pages: `index.html` (home), `facts.html`, `quiz.html`, `scroll-smarter.html`; shared `styles.css` and `script.js`. Header, menu, footer and floating quiz button are duplicated in each page, so change all four together.
- Structure is modelled on the-proof.ca: bold home statement, facts page, private quiz with a result scale, tips page. Content comes from the team's proposal and MVP package.
- Every factual claim needs a numbered reference (`<sup><a href="#ref-N">`) in that page's References list. Only cite sources whose link has been checked.
- Plain HTML/CSS/JS. No build step, no package manager, no frameworks.
- Design mobile-first: base styles target phones, add wider layouts with `min-width` media queries.

## Deploying
- GitHub Pages serves from branch `main`, folder `/docs`.
- Live site: https://mowoshy.github.io/factsoverfeed/
- Pushing to `main` deploys; the site updates about a minute later.
- Tooling: Git and GitHub CLI (`gh`) in PowerShell. The user works entirely in Claude Code / PowerShell, not VS Code.

## Remotes
- `origin`: Mowoshy/factsoverfeed (this fork; push here).
- `upstream`: ashuthegoat6/factsoverfeed (the original design). Pull from it only when asked.
