# PaperAward

A static website that helps PhD students worldwide **read and deeply understand**
valuable papers from top AI conferences — award winners plus must-read classics
in **Speech**, **NLP**, and **Vision**. All UI text and analyses are in clear,
precise English.

No build step, no dependencies: plain HTML/CSS/JS plus JSON data files.
Markdown is rendered with [marked.js](https://cdn.jsdelivr.net/npm/marked@12.0.2/marked.min.js)
and math with [KaTeX](https://katex.org/) (both loaded from a CDN).

## Run the site

```bash
cd PaperAward
python3 -m http.server 8765
# open http://localhost:8765/index.html
```

Any static file server works (`npx serve`, nginx, GitHub Pages, …); the site
must be served over HTTP(S), not opened as `file://`, because it loads JSON
with `fetch`.

- `index.html` — card grid with filters (domain, conference, year, award
  winners only), search (title / authors / tags), and sorting by year or
  title. Press `/` to jump to the search box; the current filters live in the
  URL, so any view can be bookmarked or shared.
- `paper.html?id=<slug>` — one paper, rendered from its JSON file: sticky
  table of contents, arXiv/PDF/code links, key equations (KaTeX), glossary,
  discussion questions, sources, and prev/next links to the neighbouring
  papers (newest ↔ oldest).
- `about.html` — the site's purpose (deep explanations of top-venue papers
  for PhD students worldwide), how content is verified against the real
  paper text, and the arXiv link that serves as ground truth.

Light/dark mode follows the OS preference (applied before the first paint, so
there is no flash of the wrong theme); the button in the header overrides and
remembers your choice. Paper pages also print cleanly (Ctrl/Cmd+P). The theme
button and every UI icon are inline SVG, so the site never depends on an
emoji font; card TL;DRs and the “Why this paper matters” sections render
inline Markdown (bold/italic) with KaTeX math.

## Project layout

```
index.html  paper.html  about.html  site pages
assets/style.css  assets/app.js   site code (only the SITE worker edits these)
data/papers/<domain>/<id>.json    one file per paper (domain workers write only
                                 in their own folder: speech/ nlp/ vision/)
data/index.json                   GENERATED — do not edit by hand
tools/build_index.py              scans data/papers/*/*.json → data/index.json
tools/validate.py                 schema + quality checks per SPEC.md
SPEC.md                           shared spec: schema, anti-hallucination rules
```

## Add a paper

1. **Read `SPEC.md` first.** It defines the JSON schema and the mandatory
   anti-hallucination rules (fetch real arXiv metadata, read the paper body,
   every number must appear in the paper text, verify awards with a source).
2. Create `data/papers/<domain>/<id>.json` where `<id>` is a lowercase slug
   matching the file name (e.g. `resnet-cvpr2016.json` has
   `"id": "resnet-cvpr2016"`). `<domain>` is `speech`, `nlp`, or `vision`.
3. Validate the file:

   ```bash
   python3 -m json.tool data/papers/vision/resnet-cvpr2016.json > /dev/null
   python3 tools/validate.py data/papers/vision/resnet-cvpr2016.json
   ```

   `validate.py` checks required fields, types, the `id`/file-name match,
   valid domain, difficulty 1–5, that `venue` has the form
   `<CONFERENCE NAME> <YEAR>` (e.g. `NAACL 2019`; journal names like
   IEEE/ACM TASLP are allowed), that `award` is null or a short label
   (≤ 60 chars, no URL) backed by an official URL in `sources`, and that
   `method` has ≥ 600 words (Markdown/math stripped before counting).
   It exits 1 on any error.
4. Rebuild the index so the site picks the paper up:

   ```bash
   python3 tools/build_index.py
   ```

   Broken or unparseable files are skipped with a warning on stderr.

## Tools

| Command | Purpose |
| --- | --- |
| `python3 tools/build_index.py` | Regenerate `data/index.json` from all paper files; warns (stderr) about unparseable files, empty summary fields and duplicate ids. |
| `python3 tools/validate.py <file.json> [...]` | Validate one or more paper files against the SPEC (schema, venue format, short award labels + official source URL, method depth); with 2+ files also checks that no two share an `id`. |
| `node --check assets/app.js` | Syntax-check the site JavaScript (optional). |