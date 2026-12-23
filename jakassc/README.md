# jakassc

Static SSC and RRB practice site. No framework and no build tools: `index.html`, `app.js`, `styles.css`, plus JSON in `data/`.

Run it: `python3 -m http.server 4173 -d jakassc`

- `data/catalog.json` lists every test. `data/t/<id>.json` holds its questions.
- `scripts/fetch-blitz-images.mjs` runs during the Vercel build and copies the Blitz figures to `img/blitz/`. If one is missing, the page loads it from the original host.
- `passages.js` holds the typing passages.
- To rebuild the data, put the source files in `google_drive/` (not committed), run `tools/extract_html.py`, `tools/extract_pdf.py` with each of `g u v s b`, then `tools/finalize.py`.

## F64 content

`tools/f64_images.py` and `tools/f64_parse.mjs` unpack the F64 page into a working folder, and `tools/f64_extract.mjs WORKDIR` writes its tests here. These tests have `p: 1` in the catalogue and are stored as `data/t/<id>/<n>.json`, 25 questions to a file. A question can carry `h` (the Hindi parts that differ from English) and `im` (WebP pictures, referenced as `<img data-i="n">`). `passages2.js` holds the F64 typing passages.

After `finalize.py` or `f64_extract.mjs`, run `node tools/fix_keys.mjs`. It corrects answer keys that are wrong in the source files and adds a note to each one.
