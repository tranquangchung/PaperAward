#!/usr/bin/env python3
"""Validate paper JSON files against SPEC.md.

Usage: python3 tools/validate.py <file.json> [more.json ...]

Checks required fields, their types, the allowed domain values, the venue
format ("<CONFERENCE NAME> <YEAR>", e.g. 'NAACL 2019'; journal names such as
IEEE/ACM TASLP are allowed; SPEC_V2 arXiv-only papers use venue "arXiv <YEAR>"
with conference "arXiv"), the optional SPEC_V2 must_read block, the award
label (null, or a short label of at
most 60 characters with no URL — every award must also be backed by an
official URL in `sources`), and that the `method` field has at least 600
words (Markdown/math syntax removed before counting). When several files are
given, also checks that no two of them share the same `id` (paper.html?id=…
resolves against data/index.json, where the first match wins).

SPEC_V2 "learning layer" fields (one_liner, walkthrough, self_check, …) are
optional during migration: a paper without them prints a warning but passes;
a paper with them has its field structure checked (errors) and SPEC_V2 length
limits applied as warnings (one_liner ≤25 words, walkthrough 4-7 steps, …).

Files under data/foundations/ are validated against SPEC_FOUNDATIONS instead
(structural problems and length caps are errors there — foundation content is
new and written to the spec from day one). Additionally, every paper file's
foundation links (keywords[].foundation, prerequisites_v2[].learn when not a
URL) are checked: a link to a foundation whose file does not exist yet prints
a warning and never fails the run.

Prints one clear error message per problem, prefixed with the file name.
Exit code 1 if any file has errors, 0 otherwise.
"""
import json
import re
import sys
from pathlib import Path

VALID_DOMAINS = {"speech", "nlp", "vision", "ml"}  # ml = general machine learning (owner: good papers welcome in any group)

# Plain string fields.
STRING_FIELDS = [
    "title", "tldr", "why_it_matters", "prerequisites", "problem", "method",
    "experiments", "limitations", "impact", "reading_guide",
]
# Fields that may be a string or null.
NULLABLE_STRING_FIELDS = ["arxiv_id", "code_url", "award"]
# Required plain-string URLs.
URL_FIELDS = ["pdf_url"]
# Fields that must be lists of strings.
STRING_LIST_FIELDS = ["authors", "tags", "discussion_questions", "sources"]
# `id` must also be a lowercase slug.
MIN_METHOD_WORDS = 600

# Venue format: "<CONFERENCE NAME> <YEAR>", e.g. "NAACL 2019". Journal venues
# are allowed too (e.g. "IEEE/ACM Transactions on Audio, Speech, and Language
# Processing 2021"): the name may be several capitalized words plus small
# function words, and must always end with the 4-digit year.
VENUE_YEAR_RE = re.compile(r"(\d{4})$")
VENUE_WORD_RE = re.compile(r"^[A-Z][A-Za-z0-9/&.'’-]*$")
VENUE_LOWER_WORDS = {"on", "and", "of", "the", "in", "for", "to", "with", "a", "an"}
# SPEC_V2 must_read: reason ≤20 words, checked date 'YYYY-MM-DD'.
MR_REASON_MAX_WORDS = 20
MR_DATE_RE = re.compile(r"\d{4}-\d{2}-\d{2}")
# Award text never belongs in `venue` — that goes in the `award` field.
AWARD_WORD_RE = re.compile(
    r"\b(award|prize|honou?rable|outstanding|best paper)\b", re.I)

# `award` must be null or a short label; URLs belong in `sources`.
AWARD_MAX_LEN = 60
AWARD_URL_RE = re.compile(r"https?://|www\.", re.I)

URL_RE = re.compile(r"https?://[^\s\)\]<>\"']+")

# --- SPEC_V2 optional "learning layer" fields -------------------------------
# A paper page renders the v2 layers when ANY of these fields is present and
# falls back to the v1 layout when none are, so missing v2 fields are only a
# warning. When some ARE present, structural/type problems are errors but
# length limits (one_liner ≤25 words, walkthrough 4-7 steps, …) are warnings,
# because v2 content is being migrated in gradually.
V2_FIELDS = [
    "keywords", "one_liner", "time_to_read", "read_first", "read_next",
    "diagram", "idea_in_5", "analogy", "toy_example", "walkthrough",
    "metrics", "results_takeaways", "remember", "self_check",
    "prerequisites_v2",
]
# SHORT FIRST caps (SPEC_V2 "SHORT FIRST — length budget"). All are warnings:
# pages are migrated gradually, so an over-long page still renders.
ONE_LINER_MAX_WORDS = 25
TLDR_MAX_WORDS = 40
IDEA5_SENTENCES = 5
IDEA5_MAX_WORDS = 80
ANALOGY_MAX_WORDS = 50
TOY_EXAMPLE_MAX_WORDS = 150
WALKTHROUGH_STEPS = (2, 30)  # owner: as many steps as the method really has
WALKWHAT_MAX_WORDS = 30
WHY_MAX_WORDS = 25
KEY_EQ_MAX = 10**6  # owner: NO limit on equations — formulas are not text
INTUITION_MAX_WORDS = 30
SYMBOLS_MAX = 20
METRICS_MAX = 3
TAKEAWAYS_MAX = 3
CLAIM_MAX_WORDS = 20
REMEMBER_COUNT = 3
REMEMBER_BULLET_MAX_WORDS = 15
SELF_CHECK_COUNT = 3
KEYWORDS_RANGE = (5, 8)
KEYWORD_MEANING_MAX_WORDS = 15
READ_LIST_MAX = 3
# Hosts that do NOT count as official award verification (paper/code mirrors
# and community sites). A denylist beats an allowlist here because official
# award pages live on many domains (thecvf.com, blog.neurips.cc, *.aclweb.org,
# 2019.naacl.org, *.emnlp.org, …) — false failures are worse than the rare miss.
UNOFFICIAL_HOST_HINTS = (
    "arxiv.org", "github.com", "github.io", "huggingface.co", "hf.co",
    "medium.com", "towardsdatascience.com", "semanticscholar.org",
    "paperswithcode.com", "wikipedia.org", "twitter.com", "x.com",
    "youtube.com", "reddit.com", "linkedin.com", "stackoverflow.com",
    "dev.to", "kaggle.com", "quora.com", "notion.so",
)


def strip_math(text: str) -> str:
    """Remove $$...$$ and $...$ spans so math does not inflate word counts."""
    text = re.sub(r"\$\$.*?\$\$", " ", text, flags=re.S)
    text = re.sub(r"\$[^$\n]*?\$", " ", text)
    return text


def strip_markdown(text: str) -> str:
    """Remove code blocks, inline code, link/image syntax and Markdown marks."""
    text = re.sub(r"```.*?```", " ", text, flags=re.S)   # fenced code
    text = re.sub(r"`[^`]*`", " ", text)                  # inline code
    text = re.sub(r"!\[([^\]]*)\]\([^)]*\)", r"\1", text)  # images -> alt
    text = re.sub(r"\[([^\]]*)\]\([^)]*\)", r"\1", text)   # links -> text
    text = re.sub(r"<[^>]+>", " ", text)                   # raw HTML
    text = re.sub(r"^\s{0,3}#{1,6}\s+", " ", text, flags=re.M)  # headings
    text = re.sub(r"[*_~>|#`]", " ", text)                 # inline marks
    return text


def count_words(markdown: str) -> int:
    text = strip_markdown(strip_math(markdown))
    return len(re.findall(r"\S+", text))


def count_sentences(text: str) -> int:
    """Rough sentence count: math stripped, then split on . ! ? terminators."""
    text = strip_math(text)
    return len([s for s in re.split(r"[.!?]+\s|\n+", text) if s.strip()])


def check_v2(data: dict, err, warn) -> None:
    """SPEC_V2 checks. Structural/type problems are errors; length limits
    from SPEC_V2 are warnings. Only called when at least one v2 field is
    present (the caller decides)."""

    def plain_str(field):
        """Return the value of a plain-string v2 field, or None. Missing v2
        fields are fine — v2 content is migrated paper by paper."""
        if field not in data:
            return None
        if not isinstance(data[field], str):
            err(f"'{field}' must be a string, got {type(data[field]).__name__}")
            return None
        return data[field]

    # one_liner: plain-language hero sentence, ≤25 words.
    v = plain_str("one_liner")
    if v is not None:
        n = count_words(v)
        if n > ONE_LINER_MAX_WORDS:
            warn(f"'one_liner' has {n} words (SHORT FIRST: ≤{ONE_LINER_MAX_WORDS})")

    # keywords: 5-8 chips of {term, meaning ≤15 words} under the one_liner.
    if "keywords" in data:
        value = data["keywords"]
        if not isinstance(value, list):
            err(f"'keywords' must be a list, got {type(value).__name__}")
        else:
            lo, hi = KEYWORDS_RANGE
            if not (lo <= len(value) <= hi):
                warn(f"'keywords' has {len(value)} entries "
                     f"(SHORT FIRST: {lo}-{hi})")
            for i, item in enumerate(value):
                if not isinstance(item, dict):
                    err(f"keywords[{i}] must be an object")
                    continue
                for sub in ("term", "meaning"):
                    if sub not in item:
                        err(f"keywords[{i}] missing '{sub}'")
                    elif not isinstance(item[sub], str):
                        err(f"keywords[{i}]['{sub}'] must be a string")
                meaning = item.get("meaning")
                if isinstance(meaning, str) and \
                        count_words(meaning) > KEYWORD_MEANING_MAX_WORDS:
                    warn(f"keywords[{i}]['meaning'] has more than "
                         f"{KEYWORD_MEANING_MAX_WORDS} words (SHORT FIRST)")

    # time_to_read: {quick: int, full: int} in minutes.
    if "time_to_read" in data:
        t = data["time_to_read"]
        if not isinstance(t, dict):
            err(f"'time_to_read' must be an object, got {type(t).__name__}")
        else:
            for sub in ("quick", "full"):
                if sub not in t:
                    warn(f"'time_to_read' missing '{sub}'")
                elif isinstance(t[sub], bool) or not isinstance(t[sub], (int, float)):
                    err(f"'time_to_read.{sub}' must be a number, "
                        f"got {type(t[sub]).__name__}")

    # read_first / read_next: lists of site ids, ≤3 each (null allowed inside).
    for field in ("read_first", "read_next"):
        if field not in data:
            continue
        value = data[field]
        if not isinstance(value, list):
            err(f"'{field}' must be a list, got {type(value).__name__}")
            continue
        if len(value) > READ_LIST_MAX:
            warn(f"'{field}' has {len(value)} entries (SPEC_V2: ≤{READ_LIST_MAX})")
        for i, item in enumerate(value):
            if item is not None and not isinstance(item, str):
                err(f"'{field}[{i}]' must be a string id or null, "
                    f"got {type(item).__name__}")

    # diagram: {mermaid: str starting with flowchart/graph, caption: str}.
    if "diagram" in data:
        d = data["diagram"]
        if not isinstance(d, dict):
            err(f"'diagram' must be an object, got {type(d).__name__}")
        else:
            m = d.get("mermaid")
            if not isinstance(m, str) or not m.strip():
                err("'diagram.mermaid' must be a non-empty string")
            elif not re.match(r"^\s*(flowchart|graph)\b", m):
                warn("'diagram.mermaid' should start with 'flowchart' or "
                     f"'graph', got '{m.strip().splitlines()[0][:40]}'")
            c = d.get("caption")
            if c is not None and not isinstance(c, str):
                err("'diagram.caption' must be a string or null")

    # idea_in_5: exactly 5 sentences, ≤80 words total.
    v = plain_str("idea_in_5")
    if v is not None:
        ns = count_sentences(v)
        if ns != IDEA5_SENTENCES:
            warn(f"'idea_in_5' has {ns} sentences (SHORT FIRST: exactly "
                 f"{IDEA5_SENTENCES})")
        nw = count_words(v)
        if nw > IDEA5_MAX_WORDS:
            warn(f"'idea_in_5' has {nw} words (SHORT FIRST: ≤{IDEA5_MAX_WORDS})")

    # analogy: ≤50 words. toy_example: Markdown ≤150 words.
    v = plain_str("analogy")
    if v is not None:
        n = count_words(v)
        if n > ANALOGY_MAX_WORDS:
            warn(f"'analogy' has {n} words (SHORT FIRST: ≤{ANALOGY_MAX_WORDS})")
    v = plain_str("toy_example")
    if v is not None:
        n = count_words(v)
        if n > TOY_EXAMPLE_MAX_WORDS:
            warn(f"'toy_example' has {n} words (SHORT FIRST: ≤{TOY_EXAMPLE_MAX_WORDS})")

    # walkthrough: 3-5 steps of {title, what ≤30w, why; input/output optional ≤25w}.
    if "walkthrough" in data:
        steps = data["walkthrough"]
        if not isinstance(steps, list):
            err(f"'walkthrough' must be a list, got {type(steps).__name__}")
        else:
            lo, hi = WALKTHROUGH_STEPS
            if not (lo <= len(steps) <= hi):
                warn(f"'walkthrough' has {len(steps)} steps "
                     f"(SHORT FIRST: {lo}-{hi})")
            for i, step in enumerate(steps):
                if not isinstance(step, dict):
                    err(f"walkthrough[{i}] must be an object")
                    continue
                for sub in ("title", "what", "why"):
                    if sub not in step:
                        err(f"walkthrough[{i}] missing '{sub}'")
                    elif not isinstance(step[sub], str):
                        err(f"walkthrough[{i}]['{sub}'] must be a string")
                if isinstance(step.get("what"), str) and \
                        count_words(step["what"]) > WALKWHAT_MAX_WORDS:
                    warn(f"walkthrough[{i}]['what'] has more than "
                         f"{WALKWHAT_MAX_WORDS} words (SHORT FIRST)")
                if isinstance(step.get("why"), str) and \
                        count_words(step["why"]) > WHY_MAX_WORDS:
                    warn(f"walkthrough[{i}]['why'] has more than "
                         f"{WHY_MAX_WORDS} words (SHORT FIRST)")

    # metrics: list of {name, meaning, better, context}, at most 3.
    if "metrics" in data:
        value = data["metrics"]
        if not isinstance(value, list):
            err(f"'metrics' must be a list, got {type(value).__name__}")
        else:
            if len(value) > METRICS_MAX:
                warn(f"'metrics' has {len(value)} entries "
                     f"(SHORT FIRST: ≤{METRICS_MAX})")
            for i, item in enumerate(value):
                if not isinstance(item, dict):
                    err(f"metrics[{i}] must be an object")
                    continue
                for sub in ("name", "meaning", "better", "context"):
                    if sub not in item:
                        err(f"metrics[{i}] missing '{sub}'")
                    elif not isinstance(item[sub], str):
                        err(f"metrics[{i}]['{sub}'] must be a string")

    # results_takeaways: ≤3 of {claim ≤20w, evidence, source}.
    if "results_takeaways" in data:
        value = data["results_takeaways"]
        if not isinstance(value, list):
            err(f"'results_takeaways' must be a list, got "
                f"{type(value).__name__}")
        else:
            if len(value) > TAKEAWAYS_MAX:
                warn(f"'results_takeaways' has {len(value)} entries "
                     f"(SHORT FIRST: ≤{TAKEAWAYS_MAX})")
            for i, item in enumerate(value):
                if not isinstance(item, dict):
                    err(f"results_takeaways[{i}] must be an object")
                    continue
                for sub in ("claim", "evidence", "source"):
                    if sub not in item:
                        err(f"results_takeaways[{i}] missing '{sub}'")
                    elif not isinstance(item[sub], str):
                        err(f"results_takeaways[{i}]['{sub}'] must be a string")
                claim = item.get("claim")
                if isinstance(claim, str) and \
                        count_words(claim) > CLAIM_MAX_WORDS:
                    warn(f"results_takeaways[{i}]['claim'] has more than "
                         f"{CLAIM_MAX_WORDS} words (SHORT FIRST)")

    # remember: exactly 3 bullets, each ≤15 words.
    if "remember" in data:
        value = data["remember"]
        if not isinstance(value, list):
            err(f"'remember' must be a list, got {type(value).__name__}")
        else:
            if len(value) != REMEMBER_COUNT:
                warn(f"'remember' has {len(value)} bullets (SHORT FIRST: "
                     f"exactly {REMEMBER_COUNT})")
            for i, item in enumerate(value):
                if not isinstance(item, str):
                    err(f"remember[{i}] must be a string, "
                        f"got {type(item).__name__}")
                elif count_words(item) > REMEMBER_BULLET_MAX_WORDS:
                    warn(f"remember[{i}] has more than "
                         f"{REMEMBER_BULLET_MAX_WORDS} words (SHORT FIRST)")

    # self_check: exactly 3 of {q, a}.
    if "self_check" in data:
        value = data["self_check"]
        if not isinstance(value, list):
            err(f"'self_check' must be a list, got {type(value).__name__}")
        else:
            if len(value) != SELF_CHECK_COUNT:
                warn(f"'self_check' has {len(value)} items (SHORT FIRST: "
                     f"exactly {SELF_CHECK_COUNT})")
            for i, item in enumerate(value):
                if not isinstance(item, dict):
                    err(f"self_check[{i}] must be an object")
                    continue
                for sub in ("q", "a"):
                    if sub not in item:
                        err(f"self_check[{i}] missing '{sub}'")
                    elif not isinstance(item[sub], str):
                        err(f"self_check[{i}]['{sub}'] must be a string")

    # prerequisites_v2: list of {concept, one_line, learn} where learn is a
    # site id or a URL (null = "nothing to link").
    if "prerequisites_v2" in data:
        value = data["prerequisites_v2"]
        if not isinstance(value, list):
            err(f"'prerequisites_v2' must be a list, got "
                f"{type(value).__name__}")
        else:
            for i, item in enumerate(value):
                if not isinstance(item, dict):
                    err(f"prerequisites_v2[{i}] must be an object")
                    continue
                for sub in ("concept", "one_line"):
                    if sub not in item:
                        err(f"prerequisites_v2[{i}] missing '{sub}'")
                    elif not isinstance(item[sub], str):
                        err(f"prerequisites_v2[{i}]['{sub}'] must be a string")
                if "learn" in item and item["learn"] is not None \
                        and not isinstance(item["learn"], str):
                    err(f"prerequisites_v2[{i}]['learn'] must be a string "
                        "(site id, URL) or null")

    # key_equations: v1 shape is required (checked elsewhere); v2 adds an
    # optional 'intuition' string and 'symbols' list of {symbol, meaning}.
    # SHORT FIRST: at most 2 equations shown, intuition ≤30 words, ≤5 symbols.
    value = data.get("key_equations")
    if isinstance(value, list):
        if len(value) > KEY_EQ_MAX:
            warn(f"'key_equations' has {len(value)} entries (SHORT FIRST: "
                 f"≤{KEY_EQ_MAX} on the visible page; move the rest to the "
                 "deep dive)")
        for i, item in enumerate(value):
            if not isinstance(item, dict):
                continue  # already reported by the v1 check
            if "intuition" in item:
                if not isinstance(item["intuition"], str):
                    err(f"key_equations[{i}]['intuition'] must be a string")
                elif count_words(item["intuition"]) > INTUITION_MAX_WORDS:
                    warn(f"key_equations[{i}]['intuition'] has more than "
                         f"{INTUITION_MAX_WORDS} words (SHORT FIRST)")
            if isinstance(item.get("symbols"), list) and \
                    len(item["symbols"]) > SYMBOLS_MAX:
                warn(f"key_equations[{i}] has {len(item['symbols'])} symbols "
                     f"(SHORT FIRST: ≤{SYMBOLS_MAX})")
            if "symbols" in item:
                syms = item["symbols"]
                if not isinstance(syms, list):
                    err(f"key_equations[{i}]['symbols'] must be a list, "
                        f"got {type(syms).__name__}")
                    continue
                for j, sym in enumerate(syms):
                    if not isinstance(sym, dict):
                        err(f"key_equations[{i}].symbols[{j}] must be an object")
                        continue
                    for sub in ("symbol", "meaning"):
                        if sub not in sym:
                            err(f"key_equations[{i}].symbols[{j}] missing "
                                f"'{sub}'")
                        elif not isinstance(sym[sub], str):
                            err(f"key_equations[{i}].symbols[{j}]['{sub}'] "
                                "must be a string")


# --- SPEC_FOUNDATIONS: data/foundations/<id>.json ---------------------------
# AI Foundation pages are new content written against the spec, so the caps
# there are hard errors (unlike the gradually-migrated paper v2 fields).
# Papers referencing a foundation whose file is not written yet is only a
# warning — writer workers add the files over time.
ROOT = Path(__file__).resolve().parent.parent
FOUNDATIONS_DIR = ROOT / "data" / "foundations"

FOUNDATION_GROUPS = {"Core math", "NLP", "Architectures", "Training",
                     "Generative", "Speech", "Metrics", "Vision", "LLM", "Efficiency"}
FO_ONE_LINER_MAX_WORDS = 25
FO_KEYWORDS_RANGE = (3, 6)
FO_KEYWORD_MEANING_MAX_WORDS = 15
FO_KEY_IDEA_MAX_WORDS = 80
FO_TOY_MAX_WORDS = 150
FO_CODE_LINES = (8, 20)
FO_CODE_CAPTION_MAX_WORDS = 20
FO_EQ_MAX = 10**6  # owner: NO limit on equations
FO_INTUITION_MAX_WORDS = 30
FO_SYMBOLS_MAX = 20
FO_REMEMBER_COUNT = 3
FO_REMEMBER_MAX_WORDS = 15
FO_PITFALLS_MAX = 3
FO_PITFALL_MAX_WORDS = 20
FO_LEARN_MORE_RANGE = (1, 3)
FO_LEARN_MORE_TYPES = {"article", "video", "course"}
FO_DIAGRAM_MAX_NODES = 8

DATASETS_DIR = ROOT / "data" / "datasets"
PAPERS_DIR = ROOT / "data" / "papers"
DATASET_GROUPS = {"speech", "nlp", "vision", "ml"}  # accepted case-insensitively
DS_ONE_LINER_MAX_WORDS = 25
DS_WHY_MAX_WORDS = 60
DS_PITFALLS_MAX = 3
DS_PITFALL_MAX_WORDS = 20
DS_SOTA_MAX = 5
DS_GET_IT_RANGE = (1, 3)


def check_foundation(data: dict, err, warn) -> None:
    """SPEC_FOUNDATIONS checks for one data/foundations/<id>.json. Structural
    problems and the spec length caps are errors; only the approximation of
    'diagram has at most 8 nodes' is a warning."""

    def plain_str(field, required=True):
        if field not in data:
            if required:
                err(f"missing required field '{field}'")
            return None
        if not isinstance(data[field], str):
            err(f"'{field}' must be a string, got {type(data[field]).__name__}")
            return None
        return data[field]

    # id: lowercase slug (the caller verifies it matches the file name).
    fid = plain_str("id")
    if isinstance(fid, str) and \
            not re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", fid):
        err(f"'id' must be a lowercase slug (a-z, 0-9, hyphens), got '{fid}'")

    # title / group.
    plain_str("title")
    group = data.get("group")
    if group not in FOUNDATION_GROUPS:
        err(f"'group' must be one of {sorted(FOUNDATION_GROUPS)}, "
            f"got {group!r}")

    # one_liner: ≤25 words.
    v = plain_str("one_liner")
    if isinstance(v, str):
        n = count_words(v)
        if n > FO_ONE_LINER_MAX_WORDS:
            err(f"'one_liner' has {n} words (SPEC_FOUNDATIONS: "
                f"≤{FO_ONE_LINER_MAX_WORDS})")

    # keywords: 3-6 of {term, meaning ≤15 words}.
    keywords = data.get("keywords")
    if not isinstance(keywords, list):
        err("'keywords' must be a list")
    else:
        lo, hi = FO_KEYWORDS_RANGE
        if not (lo <= len(keywords) <= hi):
            err(f"'keywords' has {len(keywords)} entries "
                f"(SPEC_FOUNDATIONS: {lo}-{hi})")
        for i, item in enumerate(keywords):
            if not isinstance(item, dict):
                err(f"keywords[{i}] must be an object")
                continue
            for sub in ("term", "meaning"):
                if sub not in item:
                    err(f"keywords[{i}] missing '{sub}'")
                elif not isinstance(item[sub], str):
                    err(f"keywords[{i}]['{sub}'] must be a string")
            meaning = item.get("meaning")
            if isinstance(meaning, str) and \
                    count_words(meaning) > FO_KEYWORD_MEANING_MAX_WORDS:
                err(f"keywords[{i}]['meaning'] has more than "
                    f"{FO_KEYWORD_MEANING_MAX_WORDS} words")

    # diagram: {mermaid: "flowchart TD …", caption}; ≤8 nodes, TD direction.
    diagram = data.get("diagram")
    if not isinstance(diagram, dict):
        err("'diagram' must be an object")
    else:
        m = diagram.get("mermaid")
        if not isinstance(m, str) or not m.strip():
            err("'diagram.mermaid' must be a non-empty string")
        else:
            if not re.match(r"^\s*(flowchart|graph)\b", m):
                err("'diagram.mermaid' must start with 'flowchart' or 'graph'")
            elif not re.match(r"^\s*(flowchart|graph)\s+TD\b", m):
                warn("'diagram.mermaid' should use 'TD' (top-down) "
                     "per SPEC_FOUNDATIONS")
            arrows = m.count("-->")
            brackets = len(re.findall(r"\[[^\]\n]*\]", m))
            nodes = max(arrows + 1, brackets)
            if nodes > FO_DIAGRAM_MAX_NODES:
                warn(f"'diagram.mermaid' looks like ~{nodes} nodes "
                     f"(SPEC_FOUNDATIONS: ≤{FO_DIAGRAM_MAX_NODES})")
        c = diagram.get("caption")
        if c is not None and not isinstance(c, str):
            err("'diagram.caption' must be a string or null")

    # animation (optional): {src, caption}.
    anim = data.get("animation")
    if anim is not None:
        if not isinstance(anim, dict):
            err("'animation' must be an object or null")
        else:
            if not isinstance(anim.get("src"), str) or not anim["src"].strip():
                err("'animation.src' must be a non-empty string")
            if "caption" in anim and not isinstance(anim["caption"], str):
                err("'animation.caption' must be a string or null")

    # key_idea ≤80 words, toy_example ≤150 words (Markdown).
    v = plain_str("key_idea")
    if isinstance(v, str):
        n = count_words(v)
        if n > FO_KEY_IDEA_MAX_WORDS:
            err(f"'key_idea' has {n} words (SPEC_FOUNDATIONS: "
                f"≤{FO_KEY_IDEA_MAX_WORDS})")
    v = plain_str("toy_example")
    if isinstance(v, str):
        n = count_words(v)
        if n > FO_TOY_MAX_WORDS:
            err(f"'toy_example' has {n} words (SPEC_FOUNDATIONS: "
                f"≤{FO_TOY_MAX_WORDS})")

    # pseudocode: {lang, code 8-20 lines, caption ≤20 words}.
    pc = data.get("pseudocode")
    if not isinstance(pc, dict):
        err("'pseudocode' must be an object")
    else:
        lang = pc.get("lang")
        if not isinstance(lang, str) or not lang.strip():
            err("'pseudocode.lang' must be a non-empty string")
        code = pc.get("code")
        if not isinstance(code, str) or not code.strip():
            err("'pseudocode.code' must be a non-empty string")
        else:
            nlines = len(code.rstrip("\n").split("\n"))
            lo, hi = FO_CODE_LINES
            if not (lo <= nlines <= hi):
                err(f"'pseudocode.code' has {nlines} lines "
                    f"(SPEC_FOUNDATIONS: {lo}-{hi})")
        cap = pc.get("caption")
        if isinstance(cap, str) and \
                count_words(cap) > FO_CODE_CAPTION_MAX_WORDS:
            err(f"'pseudocode.caption' has more than "
                f"{FO_CODE_CAPTION_MAX_WORDS} words")

    # key_equations: 0-2 of {latex, intuition ≤30 words, symbols
    # [{symbol, meaning}]}.
    eqs = data.get("key_equations")
    if not isinstance(eqs, list):
        err("'key_equations' must be a list (use [] if none)")
    else:
        if len(eqs) > FO_EQ_MAX:
            err(f"'key_equations' has {len(eqs)} entries "
                f"(SPEC_FOUNDATIONS: 0-{FO_EQ_MAX})")
        for i, item in enumerate(eqs):
            if not isinstance(item, dict):
                err(f"key_equations[{i}] must be an object")
                continue
            for sub in ("latex", "intuition"):
                if sub not in item:
                    err(f"key_equations[{i}] missing '{sub}'")
                elif not isinstance(item[sub], str):
                    err(f"key_equations[{i}]['{sub}'] must be a string")
            intuition = item.get("intuition")
            if isinstance(intuition, str) and \
                    count_words(intuition) > FO_INTUITION_MAX_WORDS:
                err(f"key_equations[{i}]['intuition'] has more than "
                    f"{FO_INTUITION_MAX_WORDS} words")
            syms = item.get("symbols")
            if not isinstance(syms, list):
                err(f"key_equations[{i}]['symbols'] must be a list")
                continue
            if len(syms) > FO_SYMBOLS_MAX:
                err(f"key_equations[{i}] has {len(syms)} symbols "
                    f"(SPEC_FOUNDATIONS: ≤{FO_SYMBOLS_MAX})")
            for j, sym in enumerate(syms):
                if not isinstance(sym, dict):
                    err(f"key_equations[{i}].symbols[{j}] must be an object")
                    continue
                for sub in ("symbol", "meaning"):
                    if sub not in sym:
                        err(f"key_equations[{i}].symbols[{j}] missing '{sub}'")
                    elif not isinstance(sym[sub], str):
                        err(f"key_equations[{i}].symbols[{j}]['{sub}'] "
                            "must be a string")

    # remember: exactly 3 bullets, each ≤15 words.
    remember = data.get("remember")
    if not isinstance(remember, list):
        err("'remember' must be a list")
    else:
        if len(remember) != FO_REMEMBER_COUNT:
            err(f"'remember' has {len(remember)} bullets "
                f"(SPEC_FOUNDATIONS: exactly {FO_REMEMBER_COUNT})")
        for i, item in enumerate(remember):
            if not isinstance(item, str):
                err(f"remember[{i}] must be a string, "
                    f"got {type(item).__name__}")
            elif count_words(item) > FO_REMEMBER_MAX_WORDS:
                err(f"remember[{i}] has more than "
                    f"{FO_REMEMBER_MAX_WORDS} words")

    # pitfalls: 0-3, each ≤20 words.
    pitfalls = data.get("pitfalls")
    if not isinstance(pitfalls, list):
        err("'pitfalls' must be a list (use [] if none)")
    else:
        if len(pitfalls) > FO_PITFALLS_MAX:
            err(f"'pitfalls' has {len(pitfalls)} entries "
                f"(SPEC_FOUNDATIONS: 0-{FO_PITFALLS_MAX})")
        for i, item in enumerate(pitfalls):
            if not isinstance(item, str):
                err(f"pitfalls[{i}] must be a string, "
                    f"got {type(item).__name__}")
            elif count_words(item) > FO_PITFALL_MAX_WORDS:
                err(f"pitfalls[{i}] has more than "
                    f"{FO_PITFALL_MAX_WORDS} words")

    # origin: {paper, url} — where the concept was introduced (real URL).
    origin = data.get("origin")
    if not isinstance(origin, dict):
        err("'origin' must be an object")
    else:
        paper = origin.get("paper")
        if not isinstance(paper, str) or not paper.strip():
            err("'origin.paper' must be a non-empty string")
        url = origin.get("url")
        if not isinstance(url, str) or not re.match(r"^https?://\S+$", url.strip()):
            err("'origin.url' must be an http(s) URL")

    # learn_more: 1-3 of {title, url, type: article|video|course}.
    lm = data.get("learn_more")
    if not isinstance(lm, list):
        err("'learn_more' must be a list")
    else:
        lo, hi = FO_LEARN_MORE_RANGE
        if not (lo <= len(lm) <= hi):
            err(f"'learn_more' has {len(lm)} entries "
                f"(SPEC_FOUNDATIONS: {lo}-{hi})")
        for i, item in enumerate(lm):
            if not isinstance(item, dict):
                err(f"learn_more[{i}] must be an object")
                continue
            if not isinstance(item.get("title"), str) or not item["title"].strip():
                err(f"learn_more[{i}]['title'] must be a non-empty string")
            url = item.get("url")
            if not isinstance(url, str) or not re.match(r"^https?://\S+$",
                                                         url.strip()):
                err(f"learn_more[{i}]['url'] must be an http(s) URL")
            if item.get("type") not in FO_LEARN_MORE_TYPES:
                err(f"learn_more[{i}]['type'] must be one of "
                    f"{sorted(FO_LEARN_MORE_TYPES)}, got {item.get('type')!r}")


def check_foundation_file(path: Path):
    """Return (errors, warnings) for one data/foundations/<id>.json."""
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
    except Exception as exc:  # noqa: BLE001
        return [f"cannot parse JSON: {exc}"], []
    if not isinstance(data, dict):
        return ["top-level value is not a JSON object"], []

    errors = []
    warnings = []

    def err(msg):
        errors.append(msg)

    def warn(msg):
        warnings.append(msg)

    check_foundation(data, err, warn)

    # id must match the file name (foundation.html?id=<stem> resolves here).
    fid = data.get("id")
    if isinstance(fid, str) and fid != path.stem:
        err(f"'id' ('{fid}') does not match file name ('{path.stem}.json')")

    return errors, warnings


def check_dataset(data: dict, err, warn) -> None:
    """SPEC_DATASETS.md rules for one data/datasets/<id>.json."""
    def plain_str(field, required=True):
        v = data.get(field)
        if v is None:
            if required:
                err(f"'{field}' is missing")
            return None
        if not isinstance(v, str) or not v.strip():
            err(f"'{field}' must be a non-empty string")
            return None
        return v

    fid = plain_str("id")
    if fid is not None:
        if not re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", fid):
            err(f"id '{fid}' must be a lowercase slug (letters/digits, dashes)")
        if not plain_str("title"):
            pass
    group = data.get("group")
    if not isinstance(group, str) or group.strip().lower() not in DATASET_GROUPS:
        err(f"'group' must be one of Speech/NLP/Vision/ML (got {group!r})")

    aliases = data.get("aliases")
    if not isinstance(aliases, list) or not aliases or not all(
            isinstance(a, str) and a.strip() for a in aliases):
        err("'aliases' must be a non-empty list of strings")

    one_liner = plain_str("one_liner")
    if one_liner is not None:
        n = count_words(one_liner)
        if n > DS_ONE_LINER_MAX_WORDS:
            err(f"one_liner has {n} words (max {DS_ONE_LINER_MAX_WORDS})")

    facts = data.get("facts")
    if facts is not None and not isinstance(facts, dict):
        err("'facts' must be a JSON object (keys optional)")
    elif isinstance(facts, dict):
        for k, v in facts.items():
            if not isinstance(v, (str, int, float)):
                err(f"facts.{k} must be a string or number")

    # Owner 2026-12-28: no why_it_matters / sota_snapshot / pitfalls on dataset pages
    # ("tao ghét cái template này"): honest facts and sizes only.
    for k in ("why_it_matters", "sota_snapshot", "pitfalls"):
        if k in data:
            err(f"'{k}' was removed by the owner: delete it (facts and sizes only)")

    origin = data.get("origin")
    if not isinstance(origin, dict):
        err("'origin' must be an object with 'paper' and 'url'")
    else:
        paper = origin.get("paper")
        if not isinstance(paper, str) or not paper.strip():
            err("origin.paper must be a non-empty string")
        url = origin.get("url")
        if not isinstance(url, str) or not re.match(r"^https?://\S+$", url.strip()):
            err("origin.url must be an http(s) URL")

    get_it = data.get("get_it")
    lo, hi = DS_GET_IT_RANGE
    if not isinstance(get_it, list) or not (lo <= len(get_it) <= hi):
        err(f"'get_it' must be a list of {lo}-{hi} entries")
    elif isinstance(get_it, list):
        for i, g in enumerate(get_it):
            # writers vary: plain "https://..." strings or {title, url} objects
            if isinstance(g, str):
                if not re.match(r"^https?://\S+$", g.strip()):
                    err(f"get_it[{i}] must be an http(s) URL string")
            elif isinstance(g, dict):
                url = g.get("url")
                if not isinstance(url, str) or not re.match(r"^https?://\S+$", url.strip()):
                    err(f"get_it[{i}].url must be an http(s) URL")
                if not isinstance(g.get("title"), str) or not g["title"].strip():
                    warn(f"get_it[{i}] has no 'title' (spec suggests one)")
            else:
                err(f"get_it[{i}] must be a URL string or an object with 'url'")


def check_dataset_file(path: Path):
    """Return (errors, warnings) for one data/datasets/<id>.json."""
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
    except Exception as exc:  # noqa: BLE001
        return [f"cannot parse JSON: {exc}"], []
    if not isinstance(data, dict):
        return ["top-level value is not a JSON object"], []

    errors = []
    warnings = []

    def err(msg):
        errors.append(msg)

    def warn(msg):
        warnings.append(msg)

    check_dataset(data, err, warn)

    # id must match the file name (dataset.html?id=<stem> resolves here).
    fid = data.get("id")
    if isinstance(fid, str) and fid != path.stem:
        err(f"'id' ('{fid}') does not match file name ('{path.stem}.json')")

    return errors, warnings


def check_arena(data, err, warn):
    """One Arena leaderboard file (data/arena/<id>.json)."""
    def plain_str(field, required=True):
        val = data.get(field)
        if val is None:
            if required:
                err(f"'{field}' is missing")
            return ""
        if not isinstance(val, str) or not val.strip():
            err(f"'{field}' must be a non-empty string")
            return ""
        return val.strip()

    fid = plain_str("id")
    if fid and not re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", fid):
        err(f"'id' ('{fid}') is not a slug (lowercase letters, digits, hyphens)")

    plain_str("dataset")
    domain = plain_str("domain")
    if domain and domain.lower() not in DATASET_GROUPS:
        warn(f"'domain' ('{domain}') is not one of speech/nlp/vision/ml")
    plain_str("title")
    plain_str("metric")
    better = plain_str("better")
    if better and better not in ("lower", "higher"):
        err(f"'better' must be 'lower' or 'higher' (got '{better}')")
    setting = plain_str("setting")
    if setting and count_words(setting) > 30:
        err(f"'setting' is longer than 30 words ({count_words(setting)})")

    entries = data.get("entries")
    if entries is None:
        err("'entries' is missing")
        return
    if not isinstance(entries, list):
        err("'entries' must be a list")
        return
    if not entries:
        err("'entries' is empty")
    elif len(entries) < 5:
        warn(f"board has only {len(entries)} entries (aim for at least 5)")

    for i, e in enumerate(entries):
        tag = f"entries[{i}]"
        if not isinstance(e, dict):
            err(f"{tag} is not an object")
            continue
        system = e.get("system")
        if not isinstance(system, str) or not system.strip():
            err(f"{tag}: 'system' must be a non-empty string")
        value = e.get("value")
        if isinstance(value, bool) or not isinstance(value, (int, float)):
            err(f"{tag}: 'value' must be a number (got {value!r})")
        year = e.get("year")
        if year is not None and not isinstance(year, int):
            warn(f"{tag}: 'year' is {year!r} (expected an integer year or null)")
        paper_id = e.get("paper_id")
        if paper_id is not None:
            if not isinstance(paper_id, str) or not paper_id.strip():
                err(f"{tag}: 'paper_id' must be a string or null")
            elif not list(PAPERS_DIR.glob(f"*/{paper_id.strip()}.json")):
                err(f"{tag}: 'paper_id' ('{paper_id}') does not match any paper in data/papers/")
        url = e.get("url")
        if paper_id is None:
            if isinstance(url, str) and re.match(r"^https?://\S+$", url.strip()):
                pass
            elif url is None:
                warn(f"{tag}: no 'paper_id' and no 'url' (entry has no paper link)")
            else:
                err(f"{tag}: 'url' must be an http(s) URL when there is no paper_id")
        verified = e.get("verified")
        if verified is not None and verified not in ("pdf", "pwc"):
            err(f"{tag}: 'verified' must be 'pdf', 'pwc' or omitted (got '{verified}')")
        for opt in ("source", "notes"):
            v = e.get(opt)
            if v is not None and not isinstance(v, str):
                err(f"{tag}: '{opt}' must be a string or omitted")


def check_arena_file(path):
    """Parse and validate one data/arena/<id>.json leaderboard file."""
    errors, warnings = [], []

    def err(msg):
        errors.append(msg)

    def warn(msg):
        warnings.append(msg)

    try:
        data = json.loads(path.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as exc:
        return [f"cannot parse JSON: {exc}"], []

    if not isinstance(data, dict):
        return ["top-level value is not a JSON object"], []

    check_arena(data, err, warn)

    fid = data.get("id")
    if isinstance(fid, str) and fid != path.stem:
        err(f"'id' ('{fid}') does not match file name ('{path.stem}.json')")

    return errors, warnings


def paper_foundation_refs(data: dict):
    """Foundation ids a paper links to: keywords[].foundation plus
    prerequisites_v2[].learn when the value is not a URL."""
    refs = set()
    keywords = data.get("keywords")
    if isinstance(keywords, list):
        for kw in keywords:
            if isinstance(kw, dict) and isinstance(kw.get("foundation"), str) \
                    and kw["foundation"].strip():
                refs.add(kw["foundation"].strip())
    prereqs = data.get("prerequisites_v2")
    if isinstance(prereqs, list):
        for pre in prereqs:
            if isinstance(pre, dict):
                learn = pre.get("learn")
                if isinstance(learn, str) and learn.strip() \
                        and not learn.strip().lower().startswith(
                            ("http://", "https://")):
                    refs.add(learn.strip())
    return refs


def check_file(path: Path):
    """Return (errors, warnings) for one paper file. Warnings never fail the
    run — they cover missing v2 fields and SPEC_V2 length limits."""
    errors = []
    warnings = []

    def err(msg):
        errors.append(msg)

    def warn(msg):
        warnings.append(msg)

    try:
        data = json.loads(path.read_text(encoding="utf-8"))
    except Exception as exc:  # noqa: BLE001
        return [f"cannot parse JSON: {exc}"], []

    if not isinstance(data, dict):
        return ["top-level value is not a JSON object"], []

    # Required plain-string fields.
    for field in STRING_FIELDS:
        if field not in data:
            err(f"missing required field '{field}'")
        elif not isinstance(data[field], str):
            err(f"'{field}' must be a string, got {type(data[field]).__name__}")

    # Nullable string fields (may be null, must be string otherwise).
    for field in NULLABLE_STRING_FIELDS:
        if field not in data:
            err(f"missing required field '{field}' (use null if not applicable)")
        elif data[field] is not None and not isinstance(data[field], str):
            err(f"'{field}' must be a string or null, got {type(data[field]).__name__}")

    # URL fields: must be strings.
    for field in URL_FIELDS:
        if field not in data:
            err(f"missing required field '{field}'")
        elif not isinstance(data[field], str):
            err(f"'{field}' must be a string, got {type(data[field]).__name__}")

    # id: string, lowercase slug.
    if "id" not in data:
        err("missing required field 'id'")
    elif not isinstance(data["id"], str):
        err("'id' must be a string")
    else:
        if not re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", data["id"]):
            err(f"'id' must be a lowercase slug (a-z, 0-9, hyphens), got '{data['id']}'")
        if data["id"] != path.stem:
            err(f"'id' ('{data['id']}') does not match file name ('{path.stem}.json')")

    # year: int, plausible range.
    if "year" not in data:
        err("missing required field 'year'")
    elif isinstance(data["year"], bool) or not isinstance(data["year"], int):
        err(f"'year' must be an integer, got {type(data['year']).__name__}")
    elif not (1900 <= data["year"] <= 2100):
        err(f"'year' looks out of range: {data['year']}")

    # difficulty: int 1..5.
    if "difficulty" not in data:
        err("missing required field 'difficulty'")
    elif isinstance(data["difficulty"], bool) or not isinstance(data["difficulty"], int):
        err(f"'difficulty' must be an integer 1-5, got {type(data['difficulty']).__name__}")
    elif not (1 <= data["difficulty"] <= 5):
        err(f"'difficulty' must be 1-5, got {data['difficulty']}")

    # domain: one of the allowed values.
    if "domain" not in data:
        err("missing required field 'domain'")
    elif data["domain"] not in VALID_DOMAINS:
        err(f"'domain' must be one of {sorted(VALID_DOMAINS)}, got '{data['domain']}'")

    # verified: boolean.
    if "verified" not in data:
        err("missing required field 'verified'")
    elif not isinstance(data["verified"], bool):
        err(f"'verified' must be a boolean, got {type(data['verified']).__name__}")

    # conference / venue: strings.
    for field in ("conference", "venue"):
        if field not in data:
            err(f"missing required field '{field}'")
        elif not isinstance(data[field], str):
            err(f"'{field}' must be a string, got {type(data[field]).__name__}")

    # venue: "<CONFERENCE NAME> <YEAR>", e.g. "NAACL 2019". No URLs; name
    # words must be capitalized (small function words allowed for journal
    # names); the trailing year must match the `year` field.
    venue = data.get("venue")
    if isinstance(venue, str) and venue:
        if URL_RE.search(venue):
            err("'venue' must not contain a URL")
        m = VENUE_YEAR_RE.search(venue)
        if not m:
            err("'venue' must end with a 4-digit year, e.g. 'NAACL 2019', "
                f"got '{venue}'")
        else:
            year_field = data.get("year")
            if isinstance(year_field, int) and not isinstance(year_field, bool) \
                    and int(m.group(1)) != year_field:
                err(f"'venue' ends with {m.group(1)} but 'year' is {year_field}")
            name = venue[: m.start()].strip()
            if not name:
                err(f"'venue' has no conference name before the year: '{venue}'")
            # SPEC_V2: arXiv-only papers use venue "arXiv <YEAR>" with
            # conference "arXiv" — the lowercase brand spelling is allowed.
            elif name != "arXiv":
                for word in re.split(r"[\s,]+", name):
                    if word and not VENUE_WORD_RE.match(word) \
                            and word.lower() not in VENUE_LOWER_WORDS:
                        err(f"'venue' name word '{word}' is not capitalized "
                            "(expected '<CONFERENCE> <YEAR>', e.g. 'NAACL 2019')")
        if AWARD_WORD_RE.search(venue):
            err("'venue' must contain only the venue name and year — "
                "award text belongs in the 'award' field")

    # award: null, or a short human-readable label. Long strings with
    # embedded URLs (e.g. "(verified at https://…)") blow the badge out of
    # the card, so they are rejected here; the UI strips such parentheticals
    # defensively, but the data must stay clean.
    award = data.get("award")
    has_award = isinstance(award, str) and bool(award.strip())
    if has_award:
        if len(award) > AWARD_MAX_LEN:
            err(f"'award' is {len(award)} characters (max {AWARD_MAX_LEN}); "
                "use a short label like 'ACL 2020 Best Paper Award' and put "
                "verification URLs in 'sources'")
        if AWARD_URL_RE.search(award):
            err("'award' must not contain a URL; put it in 'sources' instead")

    # Every award claim needs an official verification URL in `sources`
    # (the conference's own site or official blog — arXiv, GitHub,
    # HuggingFace and community sites do not count).
    if has_award:
        sources = data.get("sources")
        official = False
        if isinstance(sources, list):
            for item in sources:
                if not isinstance(item, str):
                    continue
                for url in URL_RE.findall(item):
                    host = url.split("//", 1)[-1].split("/", 1)[0].lower()
                    if not any(hint in host for hint in UNOFFICIAL_HOST_HINTS):
                        official = True
                        break
                if official:
                    break
        if not official:
            err("'award' is set but 'sources' contains no official "
                "verification URL (e.g. the conference's award-announcement "
                "page); arXiv/GitHub/HuggingFace links do not count")

    # must_read (SPEC_V2, optional): {reason ≤20 words, citations int from
    # Semantic Scholar, citations_source URL, checked YYYY-MM-DD}. Papers may
    # omit it entirely; when present it must be complete and honest.
    mr = data.get("must_read")
    if mr is not None:
        if not isinstance(mr, dict):
            err("'must_read' must be an object (or omitted)")
        else:
            reason = mr.get("reason")
            if not isinstance(reason, str) or not reason.strip():
                err("'must_read.reason' must be a non-empty string")
            elif count_words(reason) > MR_REASON_MAX_WORDS:
                err(f"'must_read.reason' has more than "
                    f"{MR_REASON_MAX_WORDS} words")
            cites = mr.get("citations")
            if not isinstance(cites, int) or isinstance(cites, bool) \
                    or cites < 0:
                err("'must_read.citations' must be a non-negative integer "
                    "(from Semantic Scholar, never guessed)")
            src = mr.get("citations_source")
            if not isinstance(src, str) or not re.match(r"^https?://\S+$",
                                                         src.strip()):
                err("'must_read.citations_source' must be an http(s) URL")
            elif "semanticscholar.org" not in src:
                warn("'must_read.citations_source' should be the Semantic "
                     "Scholar API URL from SPEC_V2")
            checked = mr.get("checked")
            if not isinstance(checked, str) \
                    or not MR_DATE_RE.fullmatch(checked.strip()):
                err("'must_read.checked' must be 'YYYY-MM-DD'")

    # String lists.
    for field in STRING_LIST_FIELDS:
        if field not in data:
            err(f"missing required field '{field}'")
            continue
        value = data[field]
        if not isinstance(value, list):
            err(f"'{field}' must be a list, got {type(value).__name__}")
            continue
        if not value:
            err(f"'{field}' must not be empty")
        for i, item in enumerate(value):
            if not isinstance(item, str):
                err(f"'{field}[{i}]' must be a string, got {type(item).__name__}")

    # key_equations: list of {latex: str, explanation: str}.
    if "key_equations" not in data:
        err("missing required field 'key_equations' (use [] if none)")
    else:
        value = data["key_equations"]
        if not isinstance(value, list):
            err(f"'key_equations' must be a list, got {type(value).__name__}")
        else:
            for i, item in enumerate(value):
                if not isinstance(item, dict):
                    err(f"key_equations[{i}] must be an object")
                    continue
                for sub in ("latex", "explanation"):
                    if sub not in item:
                        err(f"key_equations[{i}] missing '{sub}'")
                    elif not isinstance(item[sub], str):
                        err(f"key_equations[{i}]['{sub}'] must be a string")

    # glossary: list of {term: str, explanation: str}.
    if "glossary" not in data:
        err("missing required field 'glossary'")
    else:
        value = data["glossary"]
        if not isinstance(value, list):
            err(f"'glossary' must be a list, got {type(value).__name__}")
        else:
            for i, item in enumerate(value):
                if not isinstance(item, dict):
                    err(f"glossary[{i}] must be an object")
                    continue
                for sub in ("term", "explanation"):
                    if sub not in item:
                        err(f"glossary[{i}] missing '{sub}'")
                    elif not isinstance(item[sub], str):
                        err(f"glossary[{i}]['{sub}'] must be a string")

    # method must be at least 600 words.
    if isinstance(data.get("method"), str):
        words = count_words(data["method"])
        if words < MIN_METHOD_WORDS:
            err(f"'method' has {words} words; SPEC requires at least {MIN_METHOD_WORDS}")

    # SHORT FIRST: the visible page stays short — tldr is ≤40 words on every
    # page, v2 or v1.
    if isinstance(data.get("tldr"), str):
        words = count_words(data["tldr"])
        if words > TLDR_MAX_WORDS:
            warn(f"'tldr' has {words} words (SHORT FIRST: ≤{TLDR_MAX_WORDS})")

    # SPEC_V2 learning-layer fields: optional. Absent -> warning only (the
    # paper page falls back to the v1 layout); present -> check structure
    # (errors) and SHORT FIRST length limits (warnings).
    if any(field in data for field in V2_FIELDS):
        check_v2(data, err, warn)
        if "keywords" not in data:
            warn("no 'keywords' field (SHORT FIRST: 5-8 term/meaning chips "
                 "under the one_liner)")
    else:
        warn("no SPEC_V2 learning-layer fields (keywords, one_liner, "
             "walkthrough, …); page will render with the v1 layout until "
             "migrated")

    return errors, warnings


def main(argv) -> int:
    if len(argv) < 2:
        print("usage: python3 tools/validate.py <file.json> [more.json ...]",
              file=sys.stderr)
        return 1

    failed = 0
    for arg in argv[1:]:
        path = Path(arg)
        if not path.is_file():
            print(f"{path}: error: file not found", file=sys.stderr)
            failed += 1
            continue
        if path.parent.name == "foundations":
            errors, warnings = check_foundation_file(path)
        elif path.parent.name == "datasets":
            errors, warnings = check_dataset_file(path)
        elif path.parent.name == "arena":
            errors, warnings = check_arena_file(path)
        else:
            errors, warnings = check_file(path)
            # Foundation links from this paper: a link to a foundation whose
            # file is not written yet is only a warning (writers add files
            # over time — the site degrades gracefully until then).
            try:
                data = json.loads(path.read_text(encoding="utf-8"))
            except Exception:  # noqa: BLE001 - parse errors reported above
                data = None
            if isinstance(data, dict):
                for fid in sorted(paper_foundation_refs(data)):
                    if not (FOUNDATIONS_DIR / (fid + ".json")).is_file():
                        warnings.append(
                            f"foundation '{fid}' is linked but "
                            f"data/foundations/{fid}.json is not written yet")
        if errors:
            failed += 1
            print(f"{path}: {len(errors)} error(s):", file=sys.stderr)
            for msg in errors:
                print(f"  - {msg}", file=sys.stderr)
        else:
            print(f"{path}: OK")
        for msg in warnings:
            print(f"{path}: warning: {msg}", file=sys.stderr)

    # Cross-file check: two paper files must not share an id, because
    # paper.html?id=<id> resolves against data/index.json (first match wins).
    if len(argv) > 2:
        seen = {}
        for arg in argv[1:]:
            path = Path(arg)
            try:
                data = json.loads(path.read_text(encoding="utf-8"))
            except Exception:  # noqa: BLE001 - parse errors reported above
                continue
            if isinstance(data, dict) and isinstance(data.get("id"), str):
                pid = data["id"]
                if pid in seen:
                    print(f"{path}: error: duplicate id '{pid}' "
                          f"(already used by {seen[pid]})", file=sys.stderr)
                    failed += 1
                else:
                    seen[pid] = str(path)

    if failed:
        print(f"\n{failed} file(s) failed validation.", file=sys.stderr)
        return 1
    print(f"\nAll {len(argv) - 1} file(s) passed.")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))