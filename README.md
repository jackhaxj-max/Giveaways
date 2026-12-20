# PrepGrid

PrepGrid is a static, responsive exam-preparation workspace for **SSC** and **Railway NTPC** learners. The landing page gives both tracks equal prominence and guides a learner through:

`exam → year → exam type / level → subject → topic → practice`

## Included flows

- SSC: CGL, CHSL, CPO, MTS, GD, Stenographer and JE
- Railway NTPC: Graduate and Undergraduate levels
- Year selection for 2022–2026
- Subject maps for English, Quantitative Aptitude / Mathematics, Reasoning, General Awareness and Computer Knowledge
- Topic library with English topics such as Synonyms, Antonyms, One Word Substitution, Idioms & Phrases, Spotting Errors and more
- Short interactive practice sets with instant feedback, explanations, bookmarks and device-local progress
- Light/dark theme, responsive mobile navigation and a searchable topic library
- The existing full NTPC prediction paper is preserved at [`ntpc-graduate-2026.html`](./ntpc-graduate-2026.html)

## Local preview

This is a zero-build static site. Run any static server from the repository root, for example:

```bash
python3 -m http.server 3000 --bind 0.0.0.0
```

Then open `http://localhost:3000`.

## Existing giveaway API

The original Vercel serverless giveaway API remains in `api/giveaways.js` with its JSONBin environment variables documented in `.env.example`. Its tests continue to run with:

```bash
node --test tests/*.test.js
```

The current homepage is the PrepGrid study experience; the giveaway API is retained for existing data and deployments.
