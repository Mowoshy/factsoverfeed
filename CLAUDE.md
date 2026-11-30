# Facts Over Feed (Mowoshy fork)

Mobile-first awareness site about GLP-1 posts on social media.

## Structure
- All site files live in `/docs`: `index.html`, `styles.css`, `script.js`.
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
