#!/usr/bin/env python3
"""Apply reviewed fixes A-N to data/papers/ml/grammar-foreign-neurips2014.json.

Safe-write pattern (quarkfs): os.open(tmp, O_CREAT|O_WRONLY|O_EXCL) + os.write
+ os.replace. Never truncate-in-place on /data. Aborts if the target mtime
differs from the reviewed snapshot (peer-edit safety).
"""
import datetime
import json
import os
import sys

TARGET = "data/papers/ml/grammar-foreign-neurips2014.json"
EXPECTED_MTIME = "2026-12-27 15:04:21"  # UTC, reviewed snapshot

st = os.stat(TARGET)
mt = datetime.datetime.fromtimestamp(st.st_mtime, datetime.timezone.utc)
if mt.strftime("%Y-%m-%d %H:%M:%S") != EXPECTED_MTIME:
    sys.exit(f"ABORT: mtime is {mt}, expected {EXPECTED_MTIME} (peer may have edited)")

with open(TARGET, "rb") as f:
    raw = f.read()
data = json.loads(raw.decode("utf-8"))

FIXES = [
    ("A provenance",
     "Two independent parsers (BerkeleyParser and ZPar) are run over roughly 11M sentences / 250M tokens from OntoNotes v5, the English Web Treebank, and the Question Treebank; only sentences where both parsers return the identical tree are kept, and the surviving sentences are resampled so their length distribution matches WSJ. This yields a high-confidence corpus of about 11M example parses.",
     "Roughly 90K gold parses come from the public treebanks \u2014 OntoNotes v5, the English Web Treebank, and the Question Treebank. On top of that, two parsers (reimplemented BerkeleyParser and ZPar) process unlabeled sentences sampled from web news; only sentences where both return the identical tree are kept, resampled to match the WSJ sentence-length distribution. The high-confidence corpus \u2014 about 11M sentences, 250M tokens \u2014 is this agreement-filtered set plus the gold sentences."),
    ("B prior systems",
     "Training the same attention model on this corpus instead of WSJ moves the score from the high 80s to 93.3 F1 on WSJ 22, above every prior published system, including parsers trained on seven times more gold data.",
     "Training the same attention model on this corpus instead of WSJ moves the score from the high 80s to 93.3 F1 on WSJ 22, above every prior published system in Table 1, including semi-supervised ensembles such as Huang & Harper's 92.8."),
    ("C malformed rates",
     "The corpus also supplies most of the model's robustness: 1.5% of WSJ outputs are malformed trees, all unpunctuated fragments, repaired trivially by adding brackets, and a beam of width 10 suffices; greedy or width-2 decoding costs accuracy, and wider beams stop helping.",
     "The corpus also supplies most of the model's robustness: the WSJ-only model emitted malformed trees for 1.5% of development sentences and the full-corpus model for only 0.8% \u2014 all unpunctuated fragments, repaired trivially by adding brackets \u2014 and a beam of width 10 suffices; greedy or width-2 decoding costs accuracy, and wider beams stop helping."),
    ("D reading_guide",
     "Read Figure 1 and Section 2 first \u2014 the linearization example in Figure 2 is the whole idea in one picture. Then Section 3 for the architecture and the attention equations, Section 4 for the high-confidence corpus (the paper's most durable contribution), and Table 1 plus Figure 3 for what each ingredient buys. Sections 5.2-5.3 cover the attention sweep and generalization; skip the related-work cross-references unless you want the 2014 parsing landscape.",
     "Read Figure 1 and Section 2 first \u2014 the linearization example in Figure 2 is the whole idea in one picture. Then Section 3.1 for the high-confidence corpus (the paper's most durable contribution), Table 1 for the headline results, Section 3.2 for zero-shot transfer to QTB and WEB, and Section 4 for the analysis of what each ingredient buys. Section 5 is related work; skip it unless you want the 2014 parsing landscape."),
    ("E1 speed metric",
     "Parsing speed on a multi-core CPU with beam search enabled.",
     "Parsing speed on a multi-core CPU with beam size 1."),
    ("E2 speed exp",
     "and throughput is measured on a multi-core CPU with beam search.",
     "and throughput is measured on a multi-core CPU with beam size 1."),
    ("F limitations",
     "The model can emit malformed trees on 1.5% of WSJ sentences (all unpunctuated fragments, patched by adding brackets rather than decoded correctly).",
     "The model can emit malformed trees \u2014 1.5% of development sentences for the WSJ-only-trained model, 0.8% for the full-corpus model (all unpunctuated fragments, patched by adding brackets rather than decoded correctly)."),
    ("G POS tags",
     "Part-of-speech tags are drawn from a small normalized set, punctuation is a symbol of its own, and the whole alphabet of tree symbols is only 128 items, while the input side keeps a 90,000-word vocabulary.",
     "Part-of-speech tags are all replaced by a single \"XX\" symbol (the authors report about 1 F1 for this), punctuation is a symbol of its own, and the whole alphabet of tree symbols is only 128 items, while the input side keeps a 90,000-word vocabulary."),
    ("H reversal rationale",
     "The input stack is a three-layer LSTM with 256 units per layer that reads the sentence; the authors reverse the sentence first and gain a small amount of accuracy, since it puts the sentence's root region closer to where decoding begins.",
     "The input stack is a three-layer LSTM with 256 units per layer that reads the sentence; the authors reverse the sentence first and gain a small amount of accuracy, without stating a rationale \u2014 Section 4 notes that with reversed inputs the LSTM state at each step has already seen the words that come later in the sentence."),
    ("H2 walkthrough why",
     "Reversing puts the root region near where decoding starts and adds a little accuracy.",
     "No rationale is given; \u00a74 notes that reversed input lets each state carry words that come later in the sentence."),
    ("J prior ensemble",
     "93.5/92.8 ensemble F1 vs 92.5/91.8 for the best prior ensemble, with no parsing-specific components.",
     "93.5/92.8 ensemble F1 vs 92.8/92.4 for the best prior ensemble (Huang & Harper 2010), with no parsing-specific components."),
    ("K walkthrough what",
     "EVALB scores brackets; the 1.5% malformed outputs (unpunctuated fragments) get missing brackets added.",
     "EVALB scores brackets; malformed trees are rare \u2014 1.5% for the WSJ-only model, 0.8% for the full-corpus model \u2014 and all unpunctuated fragments get missing brackets added."),
    ("L self_check",
     "~11M machine parses of OntoNotes/Web/Question text kept only when BerkeleyParser and ZPar produce identical trees, then resampled to WSJ lengths. Agreement filtering trades parser bias for precision: noisy-but-diverse data would teach the model wrong structures, while agreeing parses are almost surely right, and the same model jumps from the high 80s to 93.3 F1 on it.",
     "~11M parsed sentences (250M tokens): ~90K gold parses from OntoNotes/Web/Question treebanks plus unlabeled web-news sentences parsed by BerkeleyParser and ZPar, kept only when the two trees agree, then resampled to WSJ lengths. Agreement filtering trades parser bias for precision: noisy-but-diverse data would teach the model wrong structures, while agreeing parses are almost surely right, and the same model jumps from the high 80s to 93.3 F1 on it."),
    ("M toy_example",
     "Sentence: \"Go.\" Gold tree: (S (VP VB )VP (NP NN )NP . )S. Linearized: \"(S (VP VB )VP (NP NN )NP . )S\". Step 1: encoder sees \"Go .\" reversed as \". Go\"; step 2: decoder emits \"(\", then \"S\", \"(\", \"VP\" \u2014 at each of these the attention mask still sits on \".\" and \"Go\" equally, since nothing has been consumed; step 3: after emitting the verb tag \"VB\" and its closing bracket, the mask has swept right over \"Go\", and the context now emphasizes \".\", so the next emitted symbols are \"(\", \"NP\", \"NN\", \")\", \"NP\", then \".\", then the two closing brackets \")\", \")\", \")\" for NP, VP, S. The whole run is the schematic in Figure 1: one monotonic pointer sweeping left to right while brackets open and close around the words it passes.",
     "Sentence: \"Go.\" Gold tree (Figure 1): (S (VP XX )VP . )S \u2014 every POS tag is the symbol \"XX\", so the verb is XX too. Step 1: the encoder reads the reversed sentence \". Go\"; step 2: the decoder emits \"(\", \"S\", \"(\", \"VP\" while the attention pointer still hovers over the unread part of the sentence; step 3: it emits \"XX\", the pointer sweeps right across \"Go\"; step 4: the context shifts to \".\", so the decoder emits \".\", then the closing brackets \")\", \")\", giving \"(S (VP XX )VP . )S\" and then END. That run is the schematic in Figure 1: one monotonic pointer sweeping left to right while brackets open and close around the words it passes."),
    ("N discussion Q",
     "Would a grammar-constrained decoder remove the 1.5% malformed outputs, and at what cost to the 'foreign language' simplicity?",
     "Would a grammar-constrained decoder remove the 0.8% malformed outputs, and at what cost to the 'foreign language' simplicity?"),
]


def walk(obj, old, new, counter):
    if isinstance(obj, str):
        if old in obj:
            counter[0] += obj.count(old)
            return obj.replace(old, new)
        return obj
    if isinstance(obj, list):
        return [walk(x, old, new, counter) for x in obj]
    if isinstance(obj, dict):
        return {k: walk(v, old, new, counter) for k, v in obj.items()}
    return obj


missing = []
for label, old, new in FIXES:
    c = [0]
    data = walk(data, old, new, c)
    print(f"{label}: {c[0]} replacement(s)")
    if c[0] == 0:
        missing.append(label)
if missing:
    sys.exit(f"ABORT: no match for {missing}")

# I: results_tables sources (targeted by title)
i_fixed = 0
for entry in data.get("results_tables", []):
    title = entry.get("title", "")
    src = entry.get("source", "")
    if title.startswith("What each ingredient contributes") and src == "Section 5 (ablations)":
        entry["source"] = "Section 2.3"
        i_fixed += 1
    elif title.startswith("Zero-shot transfer") and src == "Section 5 (generalization)":
        entry["source"] = "Section 3.2"
        i_fixed += 1
print(f"I results_tables sources: {i_fixed}/2 fixed")
if i_fixed != 2:
    sys.exit("ABORT: results_tables source fixes not fully applied")

mw = len(data["method"].split())
print(f"method word count: {mw}")
if mw < 600:
    sys.exit("ABORT: method below 600 words")

if b"\n  \"" in raw[:200]:
    out = json.dumps(data, ensure_ascii=False, indent=2)
else:
    out = json.dumps(data, ensure_ascii=False)
blob = out.encode("utf-8")
if raw.endswith(b"\n"):
    blob += b"\n"

tmp = TARGET + ".tmp"
fd = os.open(tmp, os.O_CREAT | os.O_WRONLY | os.O_EXCL, 0o644)
os.write(fd, blob)
os.close(fd)
os.replace(tmp, TARGET)
print(f"WROTE {TARGET} ({len(blob)} bytes)")