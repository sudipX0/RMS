# The Kathmandu Restaurant & Bar — Website Prototype

**Client review prototype (v12).** A working front-end concept for the restaurant website, built as plain HTML, CSS and vanilla JavaScript with no build step, no dependencies and no backend.

**Live preview:** https://sudipx0.github.io/RMS/

---

## What you can try

- Browse the public site: menu, offers, catering, private events, ambience, about, reservations and contact.
- Order from your table — pick a table on the floor plan, add dishes to the cart, apply the promo code `KATHMANDU10` and send the order to the kitchen.
- Request a reservation and choose a time slot.
- Open the **Staff CMS preview** (the "Staff CMS" link in the header, or `#admin`) to edit menu items, offers, gallery images, page copy and contact details, then reset the demo data.

## How to run it locally

Requires Python 3 or Node.js 18+. Nothing to install.

```
python3 serve.py
# or
npm start
```

Then open the address printed in the terminal. Windows users can double-click `Start-Windows.bat`, macOS and Linux users can run `Start-Mac-Linux.sh`. Full instructions are in [README.txt](README.txt).

## Project layout

| Path | Purpose |
|---|---|
| `dist/` | The website itself — this is what gets published |
| `dist/index.html` | Entry point; loads the icon set, core app and guest experience scripts |
| `dist/style.css` | Base typography, foundations, layout and components |
| `dist/experience.css` | Guest experience layer and final UI refinements |
| `dist/app.js` | Seed content, the content model, Staff CMS, routing and rendering |
| `dist/experience.js` | Guest interactions: cart, table ordering, reservations, floor plan, slideshow |
| `dist/icons.js` | Local SVG icon definitions |
| `dist/assets/` | Original site images, fonts and their licence files |
| `serve.py` / `server.mjs` | Zero-dependency local static servers (Python and Node) |

## Important notes about this prototype

- All orders, reservations, enquiries and CMS changes are **simulated in the browser**. Nothing is transmitted to the restaurant, and there are no real logins, payment or email integrations.
- Demo content is stored in the visitor's own browser (`localStorage`), so every visitor starts from the same original content and their changes stay on their own device.
- The Staff CMS is a **client-side demonstration of the proposed backend experience** — it is not a secured system.
- Menu content, prices, offers, imagery and contact details are illustrative placeholders pending client approval.
- `dist/robots.txt` asks search engines not to index the site while it is under review.

## For developers and AI agents

- [AGENTS.md](AGENTS.md) — architecture, code style, testing notes and deployment details for AI coding agents and contributors.
- [README.txt](README.txt) — end-user run and launch instructions.
- Publishing: pushing to `main` deploys `dist/` to GitHub Pages through `.github/workflows/deploy-pages.yml`.
