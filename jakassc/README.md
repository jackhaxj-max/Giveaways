# freepsc

Static SSC and RRB practice site. No framework and no build tools: `index.html`, `app.js`, `styles.css`, plus JSON in `data/`.

Run it: `python3 -m http.server 4173 -d jakassc`

- `data/catalog.json` lists every test. `data/t/<id>.json` holds its questions.
- `scripts/fetch-blitz-images.mjs` runs during the Vercel build and copies the Blitz figures to `img/blitz/`. If one is missing, the page loads it from the original host.
- `passages.js` holds the typing passages.
- To rebuild the data, put the source files in `google_drive/` (not committed), run `tools/extract_html.py`, `tools/extract_pdf.py` with each of `g u v s b`, then `tools/finalize.py`.

## F64 content

`tools/f64_images.py` and `tools/f64_parse.mjs` unpack the F64 page into a working folder, and `tools/f64_extract.mjs WORKDIR` writes its tests here. These tests have `p: 1` in the catalogue and are stored as `data/t/<id>/<n>.json`, 25 questions to a file. A question can carry `h` (the Hindi parts that differ from English) and `im` (WebP pictures, referenced as `<img data-i="n">`). `passages2.js` holds the F64 typing passages.

After `finalize.py` or `f64_extract.mjs`, run `node tools/fix_keys.mjs`. It corrects answer keys that are wrong in the source files and adds a note to each one.

## Computer sections

Two PDFs supply these: the Selection Way computer PYQ e-book (3,293 questions) and the RBE Computer 3.0 book (shortcuts, functions, full forms).

```
python tools/computer_pyq.py PYQ_BOOK.pdf WORKDIR     # needs pymupdf and pillow
python tools/computer_notes.py RBE_BOOK.pdf WORKDIR
node tools/computer_build.mjs WORKDIR
node tools/fix_keys.mjs
```

Test ids: `sct-` SSC topics, `scp-` SSC by exam, `scm-` mixed practice, `nct-` NTPC topics, `ncr-` other railway exams. One-liners are in `data/one/`, diagrams in `img/pc/`. A question can appear in a topic test, an exam paper and a practice set.

## Typing

`typing.js` holds the exam formats (`FMT`), marking (`markTyping`), Hindi keyboards (`INS`, `kruti`) and pages. Passages are in `passages.js`, `passages2.js` and `passages-hi.js`; `pool()` picks and trims those that fit a format.

- SSC: error % = (full + half x 0.5) / words in the passage. Spelling and swapped letters are half mistakes.
- RRB: 5% of typed words are free, then 10 words come off for each mistake. Spelling is a full mistake. Editing keys are locked.
- `app.js` and `typing.js` share one global scope, so top-level names must not repeat.

The folder is still named `jakassc` because the Vercel project uses it as its root directory. The `jk:` storage prefix keeps saved progress.
