# AGENTS.md

The Kathmandu Restaurant & Bar — a client-review prototype of a restaurant website (v12). Plain HTML, CSS and vanilla JavaScript served by a zero-dependency local static server. No build step, no package installs, no backend.

## Setup commands

- Install deps: none — the project has zero dependencies and no lockfile; `npm install` is not required
- Start dev:    `python3 serve.py` (or `npm start` → `node server.mjs`); `--port 9000` if 8000 is busy
- Build:        none — edit the files in `dist/` and refresh the browser
- Test:         none — no automated suite; verify manually in the browser
- Lint:         none configured — match the surrounding style instead
- Typecheck:    none — plain JavaScript, no TypeScript

## Project layout

- `dist/` — the website; this directory is the static server's document root
  - `dist/index.html` — entry point; loads `icons.js`, `app.js`, `experience.js` in that order
  - `dist/style.css` — base typography, foundations, layout, components and the Staff CMS design system
  - `dist/experience.css` — guest experience layer and final UI refinements; loaded after `style.css`
  - `dist/app.js` — seed content, the `defaults` data model, Staff CMS, routing and rendering
  - `dist/experience.js` — guest interactions: cart, table ordering, reservations, floor plan, slideshow
  - `dist/icons.js` — local SVG icon definitions plus the `icon()` helper
  - `dist/assets/` — site images (`.webp`), fonts (`.woff`) and their license files
  - `dist/404.html` — branded fallback served by GitHub Pages for unknown addresses
  - `dist/.nojekyll` — stops Jekyll from processing the published folder
  - `dist/assets/favicon.svg`, `dist/assets/og-image.png`, `dist/assets/apple-touch-icon.png` — tab icon, 1200x630 social preview image, iOS icon
- `.github/workflows/deploy-pages.yml` — GitHub Pages deployment; publishes `dist/` on every push to `main`
- `.gitignore` — editor/OS exclusions; `dist/` must stay committed
- `serve.py` — zero-dependency Python static server (prefers `python3` on macOS/Linux)
- `server.mjs` — zero-dependency Node static server (`npm start`)
- `Start-Windows.bat`, `Start-Mac-Linux.sh` — one-click launchers
- `README.txt` — end-user instructions; keep in sync when run/launch steps change

## Architecture notes

- Hash routing: `#home`, `#menu`, `#offers`, `#catering`, `#parties`, `#ambience`, `#about`, `#reserve`, `#contact`, and `#admin/<section>` for the CMS. `navigate()` reads `location.hash`; `render()` rewrites `#app`.innerHTML and sets `body[data-mode=public|admin]`.
- **Script load order is load-bearing.** `experience.js` loads last and therefore wins for the names it redefines: `home`, `menuPage`, `reservePage`, `render`, `navigate`, `offer`, `food`, `foodDetail`, `offerDetail`, `dashboard`, `adminContent`. Before moving a function between `app.js` and `experience.js`, check which definition currently takes effect.
- One mutable `db` object holds all content, persisted to `localStorage` under `kathmandu-demo-v4`; the cart uses `kt-cart-v3`; per-session state uses `kt-dining-table`, `kt-last-order`, `kt-offer-seen`.
- `defaults` in `app.js` is the seed content and the reset source of truth. `save()` persists `db`; `initExperienceData()` in `experience.js` runs versioned migrations via `db.experienceVersion` — bump that version when the stored shape changes.
- Everything is browser-local demo state. There is no real login, no server storage, no payment or email integration; the Staff CMS is a client-side demonstration only. Never describe it as secured.

## Deployment

- `dist/` is the publish root. The workflow uploads that folder as the Pages artifact; nothing outside `dist/` is published.
- The workflow resolves the published address from `github.repository_owner` and the repository name, then rewrites the placeholder `https://the-kathmandu.github.io` in `dist/index.html` and `dist/404.html` before upload. Keep that placeholder string intact in both files, otherwise social previews and the 404 link break.
- One-time repository setup: Settings > Pages > Source must be set to "GitHub Actions". A push to `main` (or a manual workflow run) then publishes the site.
- The site is fully path-relative, so it works at a user site (`user.github.io`) and at a project sub-path (`user.github.io/repo/`) without changes. Do not introduce absolute `/`-rooted asset paths.
- GitHub Pages serves files over HTTPS and case-sensitively. Asset names must match the files on disk exactly.

## Code style

- No Prettier/ESLint config exists — preserve each file's existing hand-written style.
- JavaScript: `"use strict"`, semicolons, global scope with no modules; handlers are exposed as global functions and wired through inline `onclick` attributes. Use modern built-ins already present in the code (`?.`, `??`, `structuredClone`, `Object.fromEntries`).
- `app.js`/`experience.js` use double quotes for HTML attributes; `server.mjs`/`serve.py` use single quotes.
- HTML is assembled by string concatenation. Every dynamic value must pass through `esc()`; `imgURL()` restricts image sources to `assets/`, `http(s)` or `data:image/`.
- CSS: kebab-case class names, design tokens as custom properties in `:root`. `style.css` owns the base tokens plus the `--a-*` admin tokens; `experience.css` re-declares `:root` to theme the public guest experience. Keep the compact one-rule-per-line formatting.
- Responsive breakpoints are `1180px`, `1000px`, `740px`, `400px`. Respect `prefers-reduced-motion`, keep `aria-*` labels, and preserve the modal focus trap and keyboard handling.

## Testing instructions

- No automated tests exist. Verify changes by running the server and exercising the affected flow in the browser.
- Minimum manual pass: every hash route renders; the cart adds, adjusts, applies a promo code and checks out; a table is selected from the floor plan and an order is sent; a Staff CMS record is edited, saved and visible on the public site; the demo reset restores original content.
- Check the browser console for errors and re-check the layout at 740px and 400px widths when touching CSS.
- Changes are live on refresh — there is no compilation step to forget.

## Commit conventions

- The folder arrived without git history and is initialised locally for GitHub Pages. Branch from `main`, never commit to it directly, and use conventional commit messages (`feat:`, `fix:`, `docs:`, `refactor:`, `chore:`).
- `dist/` is the published site and must be committed with every change; the Pages workflow deploys what is in the repository.
- Open pull requests with `gh pr create` once CI is green.

## Security

- Never commit secrets, API keys or hosting credentials; the prototype needs none. Keep `.env` and similar files out of version control.
- The server binds to `127.0.0.1` only and must stay local-only. `server.mjs` rejects path traversal via `realpath` plus a root-prefix check, allows only `GET`/`HEAD`, and sends `X-Content-Type-Options: nosniff` — preserve those guards.
- All site imagery, fonts and icons are local. Do not add CDN links, analytics, tracking pixels or outbound network calls unless explicitly requested.
- Escape all user-supplied values with `esc()` before inserting them into HTML strings; keep `imgURL()`'s source allowlist intact.
