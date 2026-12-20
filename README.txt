THE KATHMANDU - RESTAURANT & BAR
Local source and assets export | Final prototype, version 12

QUICK START (WINDOWS)
1. Right-click the ZIP and choose Extract All. Extract the entire archive.
2. Open the extracted The_Kathmandu folder.
3. Double-click Start-Windows.bat.
4. The Python launcher opens your default browser. If using Node.js,
   open the URL printed in the command window, usually http://127.0.0.1:8000/.
5. Leave that command window open while presenting. Press Ctrl+C to stop.

You need Python 3 (recommended, https://www.python.org/downloads/) or
Node.js 18+ (https://nodejs.org/). Either is sufficient; no npm install,
database, configuration, API key, or internet connection is needed to
run the application once the chosen runtime is installed.

MAC / LINUX / TERMINAL ALTERNATIVES
Open a terminal in the extracted project folder and run:
    python3 serve.py
Or, with Node.js 18+:
    npm start
The launcher uses port 8000 by default and tries another port if that
one is busy. Open the exact address printed in the terminal.
For Python on Windows, you can also run: py -3 serve.py
Use Ctrl+C in the terminal to stop the server.

PROJECT STRUCTURE
    dist/index.html        Application entry point
    dist/style.css         Base typography, foundations, layout and components
    dist/experience.css    Guest experience and final UI refinements
    dist/app.js            Sample content, CMS and core application logic
    dist/experience.js     Guest interactions, ordering, floor plan, slideshow
    dist/icons.js          Local icon definitions
    dist/assets/           All original site images, fonts and license files
    dist/404.html          Branded page for unknown addresses (GitHub Pages)
    dist/.nojekyll         Stops Jekyll from processing the published folder
    dist/robots.txt        Crawler instructions
    serve.py               Zero-dependency Python local server
    server.mjs             Zero-dependency Node.js local server
    package.json           npm start command
    Start-Windows.bat      Windows launcher
    Start-Mac-Linux.sh     macOS/Linux shell launcher

HOW TO EDIT
This is plain HTML, CSS and vanilla JavaScript. Open the project folder
in VS Code or another code editor. Edit the files in dist/ and refresh
the browser. There is no compile or build step. Replace image files
in dist/assets/ or update the references in the JavaScript.
The included source is the exact finalized website version, with only
the separate local server and convenience launchers added.

PUBLISHING TO GITHUB PAGES (CLIENT REVIEW LINK)
The site is published from the dist/ folder by the workflow in
.github/workflows/deploy-pages.yml. You need a GitHub account and a
free repository; no other setup, build step or paid service is required.

FIRST-TIME SETUP
1. Create a new repository on GitHub (for example "the-kathmandu"),
   then connect this folder to it from a terminal in the project folder:
       git remote add origin https://github.com/<your-name>/<repo>.git
       git push -u origin main
   This folder is already a git repository on the main branch with an
   initial commit. If you start again from a fresh copy of the ZIP, run
   "git init", "git add ." and "git commit -m ..." before the push.
2. In the repository open Settings > Pages and set Source to
   "GitHub Actions". The deploy workflow runs automatically.
3. When the workflow finishes (Actions tab), the site is live at
       https://<your-name>.github.io/<repo>/
   or https://<your-name>.github.io/ if you named the repository
   <your-name>.github.io.
4. Share that address with the client. The link preview shows the
   restaurant card because the published address is stamped into the
   social preview tags during deployment.

UPDATING THE SITE
- Edit the files in dist/, commit and push. GitHub Pages redeploys
  automatically on every push to main.
- Visitor edits made in the Staff CMS stay in the visitor's own browser.
  They never change the published site. To change the published content,
  edit the seed content in dist/app.js (the "defaults" object) and push.
- dist/robots.txt asks search engines not to index the site, which suits a
  review prototype. If the restaurant later wants the site found on
  Google, change "Disallow: /" to "Allow: /".
- A custom domain can be added later in Settings > Pages > Custom
  domain. No code change is required.

DEMO DATA AND LIMITATIONS
- Orders, table availability, reservation requests, offers and CMS
  changes are simulated; they are not transmitted to a restaurant.
- Demo content and settings persist in the current browser's local
  storage; the selected table and active session are browser-local.
  A new device, profile or localhost port starts with its own demo
  data. Existing data from the hosted site's browser origin is not
  included. You can reset demo content from Staff CMS.
- The Staff CMS is a client-side demonstration, not a secured backend.
  There are no real logins, live table synchronization, payment APIs,
  email notifications or delivery integrations.
- Social media links require the restaurant's official URLs.
- External links (for example map directions) may require internet;
  all website imagery, fonts, icon definitions and code are local.
- For the most reliable browser storage, use the local server instead
  of opening dist/index.html directly via file://.
- The server binds only to 127.0.0.1 (your own computer). This package
  is suitable for local client presentations, not production hosting.

All included original fonts and icon components have their applicable
license files in dist/assets/. Restaurant imagery is illustrative.
Site hosting credentials, deployment metadata and Git history are not
included because they are unnecessary for local operation.

Source revision: 41775e49c4fe98e90522a725de722d08fdd7d406
