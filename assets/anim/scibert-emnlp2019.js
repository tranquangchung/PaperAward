/* SciBERT: A Pretrained Language Model for Scientific Text (Beltagy, Lo & Cohan - EMNLP-IJCNLP 2019) - 6 scenes.
   All numbers from the paper (arXiv 1903.10676 / ACL D19-1371): Tables 1-2, Sections 2-5. */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";

  /* ---------- tiny DOM/SVG helpers ---------- */
  function S(tag, attrs, parent) {
    var n = document.createElementNS(NS, tag);
    if (attrs) for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function TX(parent, x, y, str, attrs) {
    var a = { x: x, y: y, fill: C.sub, "font-size": 16 };
    if (attrs) for (var k in attrs) a[k] = attrs[k];
    var n = S("text", a, parent);
    n.textContent = str;
    return n;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * (t < 0 ? 0 : t > 1 ? 1 : t); }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  var DUR = 2600, HOLD = 500;
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function heading(g, str) { TX(g, 480, 118, str, { fill: C.ink, "font-size": 17, "font-weight": 600, "text-anchor": "middle", "font-family": "system-ui, sans-serif" }); }

  /* horizontal bar with label above + value at end */
  function hbar(g, x, y, w, h, col, label, valueText) {
    var grp = S("g", null, g);
    TX(grp, x, y - 7, label, { "font-size": 15, fill: C.sub });
    S("rect", { x: x, y: y, width: w, height: h, rx: 5, fill: C.line }, grp);
    var fill = S("rect", { x: x, y: y, width: 0, height: h, rx: 5, fill: col }, grp);
    var val = TX(grp, x + w + 10, y + h - 6, valueText, { "font-size": 15, "font-weight": 700, fill: col });
    val.setAttribute("opacity", 0);
    return {
      set: function (frac, showVal) {
        fill.setAttribute("width", Math.max(0, w * frac));
        if (showVal) val.setAttribute("opacity", 1);
      }
    };
  }

  /* card box with title + lines; returns group (for fading) */
  function card(g, x, y, w, h, col, title, lines) {
    var grp = S("g", null, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: "#141a22", stroke: col, "stroke-width": 1.5 }, grp);
    TX(grp, x + w / 2, y + 26, title, { "font-size": 16, "font-weight": 700, fill: col, "text-anchor": "middle" });
    for (var i = 0; i < lines.length; i++) {
      TX(grp, x + 14, y + 54 + i * 22, lines[i], { "font-size": 13.5, fill: C.sub });
    }
    return grp;
  }

  /* arrow with head from (x1,y1) to (x2,y2) */
  function arrow(g, x1, y1, x2, y2, col) {
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col || C.dim, "stroke-width": 2 }, g);
    var ang = Math.atan2(y2 - y1, x2 - x1);
    var p = S("polygon", {
      points: x2 + "," + y2 + " " +
        (x2 - 9 * Math.cos(ang - 0.45)) + "," + (y2 - 9 * Math.sin(ang - 0.45)) + " " +
        (x2 - 9 * Math.cos(ang + 0.45)) + "," + (y2 - 9 * Math.sin(ang + 0.45)),
      fill: col || C.dim
    }, g);
    return [ln, p];
  }

  /* graph node: circle + label */
  function node(g, cx, cy, r, label, col, fillCol) {
    var grp = S("g", null, g);
    S("circle", { cx: cx, cy: cy, r: r, fill: fillCol || "#141a22", stroke: col, "stroke-width": 2 }, grp);
    TX(grp, cx, cy + r + 20, label, { "font-size": 13.5, fill: C.ink, "text-anchor": "middle", "font-weight": 600 });
    return grp;
  }
  /* ---- scene 1: the problem ---- */
  step("Scientific NLP needs expert annotations, so labeled data is scarce - and BERT/ELMo were pretrained on news and Wikipedia.",
    "NER, relation extraction, citation intents: every task needs domain-labeled examples that experts must produce.",
    function (g) {
      heading(g, "Scientific text, general-domain models");
      var c1 = card(g, 60, 150, 400, 145, C.red, "Annotation is expensive", [
        "quality labels need domain experts;", "crowdsourcing does not work", "for gene names or PICO spans;", "so scientific corpora stay small"]);
      var c2 = card(g, 500, 150, 400, 145, C.blue, "Pretrained models look away", [
        "ELMo, GPT, BERT: trained on", "news + Wikipedia (3.3B tokens);", "scientists' most frequent words", "are barely in BASEVOCAB"]);
      arrow(g, 466, 222, 494, 222, C.teal);
      var note = TX(g, 480, 370, "Fix: pretraining on unlabeled text is cheap - so just pretrain on scientific text instead.",
        { fill: C.sub, "font-size": 15, "text-anchor": "middle" });
      var note2 = TX(g, 480, 400, "Question: how much comes from the corpus, and how much from a scientific vocabulary?",
        { fill: C.dim, "font-size": 14, "text-anchor": "middle" });
      return { update: function (t) {
        c1.setAttribute("opacity", ease(clamp(t / 0.4, 0, 1)));
        c2.setAttribute("opacity", ease(clamp((t - 0.3) / 0.4, 0, 1)));
        note.setAttribute("opacity", ease(clamp((t - 0.6) / 0.4, 0, 1)));
        note2.setAttribute("opacity", ease(clamp((t - 0.8) / 0.2, 0, 1)));
      } };
    });

  /* ---- scene 2: two ingredients ---- */
  step("Two changes, everything else identical to BERT: the corpus (1.14M full-text papers) and the vocabulary (SCIVOCAB, 30K tokens).",
    "Only 42% of SCIVOCAB tokens overlap BERT's BASEVOCAB - scientists really do use language differently.",
    function (g) {
      heading(g, "Ingredient 1: corpus. Ingredient 2: vocabulary.");
      var c1 = card(g, 60, 150, 400, 170, C.teal, "Corpus: Semantic Scholar", [
        "1.14M papers, FULL text", "18% CS / 82% biomedical", "avg 154 sentences (2,769 tokens)", "3.17B tokens (BERT: 3.3B)", "sentences split with ScispaCy"]);
      var c2 = card(g, 500, 150, 400, 170, C.orange, "Vocabulary: SCIVOCAB", [
        "new 30K WordPiece vocab", "(matches BASEVOCAB size)", "cased + uncased versions", "token overlap: only 42%", "\"we propose\", \"kinase\" get rows"]);
      var note = TX(g, 480, 390, "New embeddings = new untrained rows, so SCIVOCAB models must be trained from scratch; BASEVOCAB models start from BERT-Base.",
        { fill: C.dim, "font-size": 14, "text-anchor": "middle" });
      return { update: function (t) {
        c1.setAttribute("opacity", ease(clamp(t / 0.4, 0, 1)));
        c2.setAttribute("opacity", ease(clamp((t - 0.35) / 0.4, 0, 1)));
        note.setAttribute("opacity", ease(clamp((t - 0.7) / 0.3, 0, 1)));
      } };
    });

  /* ---- scene 3: the recipe ---- */
  step("The recipe: BERT-Base architecture, masked-LM + NSP objectives, one TPU v3 for a week - producing four SciBERT variants.",
    "5 days at max length 128, then 2 more at 512; the two BASEVOCAB variants save 2 days by finetuning from BERT-Base.",
    function (g) {
      heading(g, "From-scratch pretraining, same objective");
      var s1 = card(g, 40, 160, 205, 140, C.blue, "Masked LM", [
        "predict randomly", "masked tokens from", "full bidirectional", "context"]);
      var s2 = card(g, 275, 160, 205, 140, C.blue, "Next sentence", [
        "binary: does B", "follow A? teaches", "how paper prose", "flows: claim to result"]);
      var s3 = card(g, 510, 160, 205, 140, C.teal, "Train 1 week", [
        "single TPU v3, 8 cores;", "5d @ len 128,", "then 2d @ len 512;", "(BERT-Large: 40-70 days)"]);
      var s4 = card(g, 745, 160, 175, 140, C.orange, "4 variants", [
        "cased / uncased", "x SCIVOCAB /", "BASEVOCAB;", "2 trained from scratch"]);
      var ar = [
        arrow(g, 249, 230, 271, 230, C.dim),
        arrow(g, 484, 230, 506, 230, C.dim),
        arrow(g, 719, 230, 741, 230, C.dim)
      ];
      var note = card(g, 240, 350, 480, 105, C.teal, "Then, per task", [
        "finetune: linear/CRF/biaffine head, lr 2e-5,", "dropout 0.1, 2-4 epochs",
        "or freeze BERT: BiLSTM + MLP head, lr 0.001"]);
      return { update: function (t) {
        [s1, s2, s3, s4].forEach(function (s, i) {
          s.setAttribute("opacity", ease(clamp((t - 0.16 * i) / 0.25, 0, 1)));
        });
        ar.forEach(function (a, i) {
          a.forEach(function (el) { el.setAttribute("opacity", ease(clamp((t - 0.16 * i - 0.1) / 0.25, 0, 1))); });
        });
        note.setAttribute("opacity", ease(clamp((t - 0.75) / 0.25, 0, 1)));
      } };
    });

  /* ---- scene 4: main results ---- */
  step("Average over all ten datasets (Table 1): finetuned SciBERT reaches 79.27 F1 - +2.11 over finetuned BERT-Base.",
    "Bold SOTA on BC5CDR, EBM-NLP, ChemProt, SciERC-NER, ACL-ARC, SciCite; frozen SciBERT also beats frozen BERT (+2.43).",
    function (g) {
      heading(g, "Average F1 across 10 scientific datasets");
      var rows = [
        ["BERT-Base frozen", 73.58, C.dim],
        ["SciBERT frozen", 76.01, C.blue],
        ["BERT-Base finetune", 77.16, C.blue],
        ["SciBERT finetune", 79.27, C.teal]
      ];
      var bars = [];
      for (var i = 0; i < rows.length; i++) {
        bars.push(hbar(g, 280, 158 + i * 48, 450, 16, rows[i][2], rows[i][0],
          rows[i][1].toFixed(2)));
      }
      var note = TX(g, 480, 380, "Per domain (finetuned): CS +3.55 F1, biomedical +1.92, multi +0.49 - biggest jumps where general BERT knows least.",
        { fill: C.sub, "font-size": 14, "text-anchor": "middle" });
      return { update: function (t) {
        for (var i = 0; i < 4; i++) {
          var f = ease(clamp((t - 0.12 * i) / 0.25, 0, 1));
          bars[i].set((rows[i][1] - 60) / 25 * f, t > 0.3 + 0.12 * i);
        }
        note.setAttribute("opacity", ease(clamp((t - 0.75) / 0.25, 0, 1)));
      } };
    });

  /* ---- scene 5: the two ablations ---- */
  step("The paper's real lesson: swapping in the scientific vocabulary buys only +0.60 F1; finetuning the weights buys +3.25.",
    "On every dataset except BC5CDR and SciCite, finetuned BERT-Base matches or beats frozen SciBERT.",
    function (g) {
      heading(g, "Where do the gains come from?");
      var c1 = card(g, 60, 150, 400, 150, C.orange, "Ablation: vocabulary", [
        "SCIVOCAB vs BASEVOCAB, finetuned:", "all +0.60 F1; bio +0.76,", "CS +0.61, multi +0.11", "-> helpful, but small"]);
      var c2 = card(g, 500, 150, 400, 150, C.teal, "Ablation: finetuning", [
        "finetune vs frozen embeddings:", "+3.25 F1 (SciBERT), +3.58 (BERT)", "wins on 8 of 10 datasets", "(exception: BC5CDR, SciCite)"]);
      var note = TX(g, 480, 380, "Conclusion (Sec 5.2): \"SCIBERT benefits most from the scientific corpus pretraining\" - not the vocabulary.",
        { fill: C.sub, "font-size": 15, "text-anchor": "middle" });
      var note2 = TX(g, 480, 410, "vs BioBERT (18B bio tokens): SciBERT still wins BC5CDR 90.01 and ChemProt 83.64 (Table 2).",
        { fill: C.dim, "font-size": 14, "text-anchor": "middle" });
      return { update: function (t) {
        c1.setAttribute("opacity", ease(clamp(t / 0.35, 0, 1)));
        c2.setAttribute("opacity", ease(clamp((t - 0.3) / 0.35, 0, 1)));
        note.setAttribute("opacity", ease(clamp((t - 0.6) / 0.3, 0, 1)));
        note2.setAttribute("opacity", ease(clamp((t - 0.8) / 0.2, 0, 1)));
      } };
    });

  /* ---- scene 6: headline ---- */
  step("Headline: domain pretraining + a thin task head beats both general BERT and frozen domain embeddings.",
    "SciBERT became the template for domain BERTs everywhere: BioBERT, ClinicalBERT, and dozens more.",
    function (g) {
      heading(g, "What the paper leaves behind");
      var h1 = card(g, 36, 155, 272, 165, C.teal, "+2.11 F1 average", [
        "79.27 vs 77.16 finetuned;", "76.01 vs 73.58 frozen;", "new SOTA on 6 datasets", "(Table 1)"]);
      var h2 = card(g, 344, 155, 272, 165, C.orange, "Corpus >> vocab", [
        "corpus pretraining: +2.11 F1;", "new vocabulary: only +0.60 F1;", "train the domain model,", "not just re-tokenize"]);
      var h3 = card(g, 652, 155, 272, 165, C.blue, "Finetune the weights", [
        "frozen domain embeddings", "lose to finetuned general", "BERT on 8 of 10 sets;", "+3.25 F1 from adapting"]);
      var h4 = card(g, 240, 345, 480, 110, C.teal, "One TPU, one week", [
        "domain pretraining became cheap -", "the recipe every domain-BERT copied", "(Sec 3.3, footnote 5)"]);
      return { update: function (t) {
        h1.setAttribute("opacity", ease(clamp(t / 0.3, 0, 1)));
        h2.setAttribute("opacity", ease(clamp((t - 0.25) / 0.3, 0, 1)));
        h3.setAttribute("opacity", ease(clamp((t - 0.5) / 0.3, 0, 1)));
        h4.setAttribute("opacity", ease(clamp((t - 0.75) / 0.25, 0, 1)));
      } };
    }
  );  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "SciBERT: BERT for Scientific Text", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Beltagy, Lo & Cohan, EMNLP 2019 — pretrain BERT on 1.14M papers; +2.11 F1, SOTA on six scientific tasks.",
      { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      var api = st.build(g);
      return { g: g, api: api, caption: st.caption, footer: st.footer };
    });

    /* controls */
    var st = document.createElement("style");
    st.textContent =
      ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;" +
      "border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-play{background:" + C.teal + ";color:#08302a}" +
      ".pwa-nav{background:#1b2530;color:" + C.sub + "}";
    root.appendChild(st);
    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    root.appendChild(bar);
    function btn(label, cls, title) {
      var b = document.createElement("button");
      b.textContent = label; b.title = title; b.className = cls;
      bar.appendChild(b);
      return b;
    }
    var bPrev = btn("◀ Prev", "pwa-nav", "Previous step");
    var bPlay = btn("Pause", "pwa-play", "Play / pause");
    var bNext = btn("Next ▶", "pwa-nav", "Next step");
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da;min-width:0;";
    bar.appendChild(capTx);
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;";
    bar.appendChild(indTx);

    /* state */
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var qs = new URLSearchParams(location.search);
    var qStep = parseInt(qs.get("step"), 10);
    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!isNaN(qStep) && qStep >= 1) { idx = clamp(qStep - 1, 0, scenes.length - 1); t = 1; playing = false; }
    else if (reduced) { t = 1; playing = false; }

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      var sc = scenes[idx];
      sc.api.update(clamp(t, 0, 1));
      footerTx.textContent = sc.footer;
      footerTx.setAttribute("font-size", sc.footer.length > 100 ? 14 : 16);
      capTx.textContent = sc.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
      bPlay.title = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      raf = requestAnimationFrame(tick);
      if (last == null) last = ts;
      var dt = ts - last; last = ts;
      if (!playing) return;
      t += dt / DUR;
      if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      render();
    }
    bPrev.onclick = function () { idx = (idx + scenes.length - 1) % scenes.length; t = playing ? 0 : 1; render(); };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = playing ? 0 : 1; render(); };
    bPlay.onclick = function () { playing = !playing; last = null; if (playing && t >= 1) t = 0; render(); };

    render();
    raf = requestAnimationFrame(tick);

    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      el.innerHTML = "";
      el._pwaDestroy = null;
    };
    return { destroy: el._pwaDestroy };
  }

  window.PaperAnim = { mount: mount };
})();