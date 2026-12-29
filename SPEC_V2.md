# PaperAward SPEC v2 — from "accurate summary" to "lesson you actually understand"

Why v2: two usability testers (reviews/ux_newbie.md, reviews/ux_junior.md) and the coordinator (reviews/coordinator_review.md)
found the v1 pages accurate but not understandable: ~4,000-word walls of text, zero figures, hyperparameter dumps,
jargon TL;DRs, no worked example, glossary at the bottom, home page with no starting point.
v2 keeps every v1 field and every rule in SPEC.md (anti-hallucination rules still apply), and ADDS a learning layer on top.

## Page = 3 layers
1. **Understand in 5 minutes** (everyone): one_liner → diagram → idea_in_5 → toy_example → remember.
2. **Understand enough to present it at a lab meeting** (PhD students): walkthrough → key_equations (term by term)
   → results_takeaways → self_check → limitations.
3. **Deep dive** (collapsed by default): v1 method, experiments, impact, reading_guide, discussion_questions, sources.
Glossary terms become tooltips at first use (site feature) and a short "Terms on this page" box at the top.

## New fields (all English, plain words, short sentences, define every term on first use)
```jsonc
{
  "one_liner": "≤ 25 words, NO jargon. What problem + what idea + why it matters. Used on home cards.",
  "time_to_read": {"quick": 5, "full": 25},           // minutes, layer 1 / layers 1+2
  "read_first": ["attention-neurips2017"],             // ids on this site to read before (0-3); [] if none
  "read_next":  ["hubert-taslp2021"],                  // ids on this site that build on it (0-3)
  "diagram": {
    "mermaid": "flowchart LR\n  A[Raw audio 16 kHz] --> B[CNN encoder]\n  ...",  // Mermaid flowchart, 5-12 nodes
    "caption": "One sentence: how to read the picture."
  },
  "idea_in_5": "Exactly 5 short plain sentences: the problem, the old way, the key idea, why it works, the result. ≤ 120 words. At most 1 technical term, explained in the same sentence.",
  "analogy": "One everyday analogy (≤ 50 words) and where it breaks down (1 sentence).",
  "toy_example": "Markdown ≤ 300 words. ONE tiny concrete example with real small numbers, followed step by step through the core idea (e.g. 3 words with scores 2,1,0 → softmax weights → weighted sum; 1 s of audio = 16,000 samples → 49 frames → mask ~half → pick the true unit among 101 candidates). Numbers that describe the method's sizes must come from the paper; toy values must be clearly labeled as made up.",
  "walkthrough": [                                      // 4-7 steps, the method as a pipeline
    {"title": "Step name", "what": "1-3 plain sentences", "input": "what goes in (+ shape)", "output": "what comes out (+ shape)", "why": "the design reason / what breaks without it (1-2 sentences)"}
  ],
  "key_equations": [                                    // v1 fields + 2 new ones
    {"latex": "...", "explanation": "...", "intuition": "ONE plain sentence: what this equation is really saying",
     "symbols": [{"symbol": "\\mathbf{c}_t", "meaning": "Transformer output at time step t"}]}
  ],
  "metrics": [ {"name": "WER", "meaning": "word error rate: % of words wrong", "better": "lower",
                "context": "How to read the numbers on this page, using baselines FROM THE PAPER (e.g. 'the previous best on test-other was X')."} ],
  "results_takeaways": [                                // 3-5, each = one table/figure in plain words
    {"claim": "This proves …", "evidence": "the numbers from the paper that show it", "source": "Table 2"}
  ],
  "remember": ["3 bullets, ≤ 20 words each: what to remember a week later"],
  "self_check": [                                       // 3-4 learner questions WITH answers (not reviewer questions)
    {"q": "Why does the model need the diversity loss?", "a": "2-4 sentence answer."}
  ],
  "prerequisites_v2": [                                 // replaces the checklist: one line each + where to learn it
    {"concept": "CTC", "one_line": "a loss that aligns frame-level outputs to a transcript without knowing which frame said which letter",
     "learn": "ctc-icml2006"}                           // site id, or a URL, or null
  ]
}
```
Also rewrite:
- `tldr`: 2 sentences max, ≤ 50 words, ≤ 2 technical terms; numbers allowed only with meaning ("1.8% of words wrong").
- `reading_guide`: ≤ 100 words, site-relative ("First pass: read layer 1 (5 min). Skip on first pass: …"); never "read the paper's Section 3 first".

## Writing rules
- Picture and intuition BEFORE formula; "why" before "how"; concrete before abstract.
- Paragraphs ≤ 4 sentences; sentences ≤ 25 words where possible; one idea per sentence.
- Every term defined at first use (or in glossary → tooltip). Every number has a meaning or a comparison.
- No hyperparameter lists in layers 1-2 (they stay in the deep dive).
- Non-native readers: simple words, no idioms.
- Keep all v1 facts accurate; never invent numbers (SPEC.md rules). Made-up toy values are labeled "(toy numbers)".

## SHORT FIRST — length budget (owner's rule: "long pages nobody reads; the main idea and the keywords matter most")
- New field `keywords`: 5-8 items `{"term": "...", "meaning": "≤ 15 words"}` — the words a reader must know to talk about this paper. Shown as chips right under the one_liner.
- Visible page (layers 1-2) must read in ≤ 5 minutes, ~800 words total. Hard caps:
  - one_liner ≤ 25 words; tldr ≤ 40 words; idea_in_5 ≤ 80 words; analogy ≤ 50 words; toy_example ≤ 150 words.
  - walkthrough: as many steps as the method REALLY has (owner: "is it always 5?") — 2 to ~15, each `what` ≤ 30 words, `why` ≤ 25 words.
  - key_equations: NO LIMIT — include EVERY equation that matters (owner: "don't restrict formulas, many things are important"). Formulas are not text. intuition ≤ 30 words; explain every symbol.
  - metrics ≤ 3; results_takeaways ≤ 3 (claim ≤ 20 words); remember exactly 3 (≤ 15 words each); self_check 3.
- PICTURE FIRST (learned from popular LinkedIn explainers): the diagram is the centerpiece — big, right under one_liner + keywords; the text explains the picture. Each walkthrough step = one line: what it does + on what data. No formulas before the picture.
- METHOD = PSEUDOCODE (owner's rule: "code over text"): field `pseudocode` {"lang": "python", "code": "...", "caption": "≤ 20 words"} — 8-20 lines of Python-like pseudocode of the core method, one short `#` comment per line with the real sizes/hyper-parameters from the paper. Section "Step-by-step method" shows BOTH: the short numbered steps (walkthrough: title + one-line what, ≤ 20 words; why ≤ 15 words) and the pseudocode, whose comments are marked '# Step N' to match. Code does not count toward the word budget.
- Figures, animations and tables do NOT count toward the word budget — prefer them over prose for numbers.
- Results = ONE section "Results": a one-line metric meaning (e.g. "WER = % of words wrong, lower is better") + a `results_table` {"caption": "...", "columns": ["Setting","Previous best","This paper"], "rows": [[...]], "source": "Table 1"} with ≤ 6 rows of real paper numbers + ≤ 3 short claims (results_takeaways). No prose paragraphs of numbers.
- If something is not needed to get the main idea, cut it. When in doubt, cut.
- NO deep-dive layer (owner's rule): for details the page just links to the paper. v2 pages end with "Want the details? Read the paper" + arXiv / PDF / code links. Old v1 long fields (method, experiments, …) stay in the JSON but are NOT rendered on v2 pages.

## Site changes (SITE worker)
- Render layers 1-2 as described with visual blocks: one-liner hero, Mermaid diagram (mermaid@10 from CDN, render client-side,
  dark-mode aware), idea_in_5 box, analogy box, toy example card, walkthrough as numbered step cards (input → output, "why" callout),
  equations with a symbol table and one-line intuition, metrics chips, "This proves" takeaway cards, "Remember" box,
  self-check with click-to-reveal answers, prerequisites with links, read_first / read_next links, time-to-read badges.
- Layer 3 inside <details> blocks ("Deep dive: full method", "All results", …). Glossary tooltips at first use + "Terms on this page" box.
- Pages without v2 fields still render the v1 layout (gradual migration).
- Home: "Start here" learning paths from data/paths.json (e.g. NLP: attention → bert → gpt3 → instructgpt → dpo; Speech: ctc → las → wav2vec2 → hubert → whisper;
  Vision: resnet → vit → clip → mae → segment-anything), cards show one_liner (fallback tldr), default sort = learning order then year,
  difficulty explained ("1 = undergrad with one ML course … 5 = specialist").
- validate.py: v2 fields optional, but if present: types, lengths (one_liner ≤ 25 words, idea_in_5 = 5 sentences, tldr ≤ 50 words, 4-7 walkthrough steps, 3-4 self_check, mermaid starts with "flowchart" or "graph").

## Must-read papers (no award needed)
- Field `must_read`: {"reason": "≤ 20 words why every PhD student should know it", "citations": <int from Semantic Scholar>, "citations_source": "https://api.semanticscholar.org/graph/v1/paper/arXiv:<id>?fields=citationCount", "checked": "YYYY-MM-DD"} — citation count fetched with curl, never guessed.
- venue: the real peer-reviewed venue "<CONF> <YEAR>" if it has one (check DBLP / proceedings); arXiv-only papers use "arXiv <YEAR>" and conference "arXiv".
- award stays null unless officially confirmed (SPEC.md rules).
- New papers are written directly in the full v2 format (same as the gold sample), plus all v1 required fields for validate.py.

## FIGURES FIRST — use the paper's own figures (owner, 2026-12-24)
Owner: "read the paper and present it — you don't have to follow the template; your template has no illustrations while every paper has many figures".
- READ the paper. Its own figures are the main explanation. Crop them with tools/figcrop.py (LOOK at every crop, fix with --recrop).
- "paper_figures": up to 8 entries {file, label, section, what_to_see (<=35 words), caption (ORIGINAL caption, verbatim and complete — never shorten or reword)}.
  section: "idea" (inside Understand in 5 minutes), "method" (top of Step-by-step method), "results" (inside Results),
  or "story" (own section "The paper in figures": the figures in the paper's reading order, each with what_to_see).
- Use as many figures as genuinely help (overview, architecture, training/inference procedure, key plots, qualitative examples). Skip clutter.
- Template text fields stay SHORT; when a figure explains something, shorten the text that repeats it. Required fields stay (validator), but they may be brief.
- what_to_see: only facts visible in the figure or stated in the paper. Credit/link is added by the site automatically.

## RESULTS — several tables allowed (owner, 2026-12-24: "is Results always just one table?")
"results_tables": [ {caption, columns, rows, source}, ... ] — one table per key experiment the paper reports
(main benchmark, ablation, scaling, efficiency, human eval ...). Every number copied from the paper (cite "Table N").
The old single "results_table" still works; when results_tables exists it is used instead.
Plots of results: use the paper's own figure in paper_figures with section "results".

## v3 FREESTYLE PAGE (owner-approved direction, 2026-12-24)
Page = hero (one_liner, keywords, animation) → **Understand in 5 minutes** (The key idea, An analogy, A tiny worked example, Remember — owner's favourite part, ALWAYS keep) → **article** → Results tables → Check your understanding → Read the paper.
article rules (owner: "cut the text a bit more, keep it tight, but everyone must understand"):
- Prose 400-600 words (figures, equations, code, tables NOT counted). Short sentences, plain words, ≤ 3 sentences per paragraph.
- Follow the paper's own logic: problem → why old methods fail → key insight → method → why it works → evidence → limits. Headings fit the paper.
- Do not repeat what The key idea / analogy / toy example already said — build on them.
- Figures [[fig:N]] with VERBATIM captions, ALL important equations ($$, each symbol explained once), code where it clarifies.

## CONFERENCE FIELD — bare venue name only (owner request)
`conference` = the short venue name with NO year: "Interspeech", "ICASSP", "ICLR", "NeurIPS" (also for NIPS-era papers), "CVPR", "ACL", "TACL", "TASLP", "arXiv".
Never "Interspeech 2023", never the long official name. The year lives in `year`; the full name + year may go in `venue`.

## PDF-EXTRACTION GLYPH TRAP
PDF text often turns a hat accent into a stray letter: $\hat{d}$ → "bd", $\hat{s}_k$ → "bs_k", $\hat{y}$ → "by". Check every symbol against the paper's typeset equation; write `\hat{d}`, never "bd". In code use `d_hat`.

## SYMBOLS ARE LaTeX
`key_equations[].symbols[].symbol` is rendered by KaTeX. Write `t_{\text{model stop}}`, `\hat{X}`, `\pi_{\theta}`, `D_{\mathrm{KL}}`, `A_{ij}` — never plain `t_model_stop`, `X_hat`, `pi_theta` (KaTeX shows t_model_stop as t subscript m + "odel_stop"). Use the same notation as the `latex` field.

## ANIMATION FIELD FORMAT
`"animation": {"src": "assets/anim/<id>.js", "caption": "..."}` — exactly this shape. Not a bare string, not {"file": ...}.

## WRITER LESSONS FROM AUDITS (v1, 2026-12-26: distilled from 76 strict audit comments; re-read before every paper)
1. Every number comes from the exact sentence or table cell that defines it. Read the row label, column header and markers (‡, *, pretraining, resolution, dev/test) first. Copy values exactly (83.3, not 83.4; 118.8M, not 118M).
2. Every number keeps its unit and its baseline: "16.5 points" (absolute) vs "16.5%" (relative); write the baseline first and divide by it. Name the setting (standard vs CoT, test-clean AND test-other, with SVD, excluding proposal time).
3. Headline ratios from the abstract (e.g. "10,000x") must be checked against the table; if they differ, give both.
4. Never invent: no system names the paper does not use, no latencies, dimensions, compute or size words ("small", "standard a decade later") the paper does not state. If a detail is unknown, say it is unknown or drop it.
5. No "This proves". Use the paper's own hedge and the scope of the evidence ("on MATH", "on dev", "average over 7 languages"). Claim per-item wins only after reading every row.
6. A value the paper only suggests (a threshold, a recommended setting) is a suggestion, not a result.
7. Figures: render the page and LOOK before describing a shape or quoting axis values. A figure without printed values gives no numeric labels.
8. Toy numbers: label EVERY illustrative value as toy (bars, counters, cells). Tie a toy to the real mechanism ("0.5 = the paper's half-step residual") and use the paper's real hyperparameters when it has a table for them.
9. Define every table marker and every coined term ("curse of multilinguality") once, where first used. Define N for each average ("model-level = over 17 systems").
10. Say when ablation rows are cumulative (each row removes one more thing), so readers do not read them as independent effects.
11. State the paper's own caveats (tiny test set, single dataset, features from an ImageNet model).
12. No repetition: each number appears once. Long multi-model or multi-benchmark results go in a small table, not a paragraph. Check the tldr is 40 words or fewer BEFORE validating.
13. Awards come from an award source, not the PDF. Animation usage path is exactly `assets/anim/<id>.js` (no "OUT", no ".js.js").

## NO HAND-DRAWN ANIMATIONS (owner, 2026-12-26) — overrides every earlier animation rule
The hand-drawn SVG animations (assets/anim/<id>.js) looked templated and ugly; the site no longer shows them. Do NOT write new assets/anim files and do NOT add an "animation" field. Spend that effort on paper_figures instead: crop the paper's best overview figure (usually Figure 1 or the architecture figure, section "idea" or "method") with its verbatim caption — it is the page's hero picture. The figanim team animates on that figure later.
