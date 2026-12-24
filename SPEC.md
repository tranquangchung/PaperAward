# PaperAward — Shared spec for all workers

Goal: a static website that helps PhD students **worldwide** read and deeply understand valuable papers from top AI conferences.
All UI text and all analysis are written in clear, precise **English** (accessible to non-native speakers: short sentences, define jargon).

## Scope
- Domain: `speech`, `nlp`, `vision`.
- Conferences: Speech: Interspeech, ICASSP, ASRU, SLT · NLP: ACL, EMNLP, NAACL, COLM · Vision: CVPR, ICCV, ECCV ·
  general: NeurIPS, ICML, ICLR, AAAI (only papers in the 3 domains above).
- Selection: (1) Best Paper / Outstanding / Honorable mention / Test-of-time award winners, (2) must-read classics.
  Mix classics with recent award winners (2023–2026).

## Directory layout (fixed)
```
index.html  paper.html  assets/style.css  assets/app.js   # site (only the SITE worker edits these)
data/papers/<domain>/<id>.json                            # one file per paper (each domain worker writes only in its own folder)
data/index.json                                           # generated: python3 tools/build_index.py
tools/build_index.py  tools/validate.py                   # (written by SITE worker)
```

## Paper file schema `data/papers/<domain>/<id>.json`
`id` = lowercase slug, e.g. `wav2vec2-neurips2020`. Long text fields are **Markdown**, math is LaTeX `$...$` / `$$...$$`
(escape backslashes in JSON: `"\\frac{a}{b}"`).
```json
{
  "id": "wav2vec2-neurips2020",
  "title": "wav2vec 2.0: A Framework for Self-Supervised Learning of Speech Representations",
  "authors": ["Alexei Baevski", "Henry Zhou", "Abdelrahman Mohamed", "Michael Auli"],
  "year": 2020,
  "conference": "NeurIPS",
  "venue": "NeurIPS 2020",
  "domain": "speech",
  "award": null,                       // e.g. "Best Paper Award", "Outstanding Paper", "Test of Time Award" — only if verified
  "tags": ["self-supervised", "ASR", "contrastive learning"],
  "difficulty": 3,                     // 1 (easy) … 5 (very hard)
  "arxiv_id": "2006.11477",
  "pdf_url": "https://arxiv.org/pdf/2006.11477",
  "code_url": "https://github.com/...", // or null
  "tldr": "1–2 sentence summary.",
  "why_it_matters": "Why this paper matters and how it changed the field.",
  "prerequisites": "Markdown: background needed, each concept briefly explained.",
  "problem": "Markdown: the problem and the limits of prior approaches.",
  "method": "Markdown: THOROUGH step-by-step explanation of the method, with intuition and examples. Longest field (>= 600 words).",
  "key_equations": [ { "latex": "\\mathcal{L} = ...", "explanation": "Explain every symbol and what the equation means." } ],
  "experiments": "Markdown: data, setup, main results (Markdown tables ok). NUMBERS MUST COME FROM THE PAPER.",
  "limitations": "Markdown: limitations and open debates.",
  "impact": "Markdown: follow-up work and influence.",
  "reading_guide": "Markdown: which sections to read first, what to skip on a first pass.",
  "discussion_questions": ["Question for a reading group", "..."],
  "glossary": [ { "term": "Quantization", "explanation": "Plain-English explanation" } ],
  "sources": ["https://arxiv.org/abs/2006.11477", "..."],
  "verified": true                     // true only if the real paper text (abstract + body) was read
}
```

## Anti-hallucination rules (MANDATORY)
1. Before writing, fetch real metadata: `curl -s "https://export.arxiv.org/api/query?id_list=<ID>"` (title, authors, abstract).
   If the arXiv id is unknown: `curl -s "https://export.arxiv.org/api/query?search_query=ti:%22<title words>%22&max_results=3"`.
2. Read the paper body: `curl -sL https://arxiv.org/html/<ID>` (recent papers) or download the PDF and use `pdftotext` / python, or `tvly extract`.
   Save text under `.cache/` and read it in chunks with head/sed/grep.
3. Every number (WER, BLEU, accuracy, parameter counts…) must appear in the paper text. If unsure, omit it.
4. Awards: set `award` only with a source (conference page / official blog); add that URL to `sources`.
5. Title, authors and year must match arXiv / the proceedings.

## Per-paper workflow
metadata → read paper → write JSON (create the file with the first fields, then add each long field with Edit; never write the whole file in one call) →
`python3 -m json.tool <file> > /dev/null` → (once it exists) `python3 tools/validate.py <file>`.
