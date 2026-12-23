# jakassc

Static SSC and RRB practice site. No framework and no build tools: `index.html`, `app.js`, `styles.css`, plus JSON in `data/`.

Run it: `python3 -m http.server 4173 -d jakassc`

- `data/catalog.json` lists every test. `data/t/<id>.json` holds its questions.
- `scripts/fetch-blitz-images.mjs` runs during the Vercel build and copies the Blitz figures to `img/blitz/`. If one is missing, the page loads it from the original host.
- `passages.js` holds the typing passages.
- To rebuild the data, put the source files in `google_drive/` (not committed), run `tools/extract_html.py`, `tools/extract_pdf.py` with each of `g u v s b`, then `tools/finalize.py`.
