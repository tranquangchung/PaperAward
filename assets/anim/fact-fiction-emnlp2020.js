/* Diffusion Models Beat GANs on Image Synthesis (Dhariwal & Nichol, NeurIPS 2021) - animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/guided-diffusion-neurips2021.js"></script>
 *        PaperAnim.mount(document.getElementById('stage'));
 * Optional: ?step=N (1-based) in the page URL opens the animation paused on that step.
 */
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
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", violet: "#c084fc", slate: "#3a4654"
  };

  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; },
      hide: function (v) { for (var i = 0; i < bigs.length; i++) bigs[i].setAttribute("opacity", v); }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function arrow(g, x1, y1, x2, y2, col, dash) {
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2.5, "stroke-dasharray": dash || "none" }, g);
    var ang = Math.atan2(y2 - y1, x2 - x1);
    S("polygon", { points: x2 + "," + y2 + " " + (x2 - 11 * Math.cos(ang - 0.4)) + "," + (y2 - 11 * Math.sin(ang - 0.4)) + " " + (x2 - 11 * Math.cos(ang + 0.4)) + "," + (y2 - 11 * Math.sin(ang + 0.4)), fill: col }, g);
  }
  /* ---------- shared drawing helpers ---------- */
  function fade(groups, t) {
    for (var i = 0; i < groups.length; i++) {
      var a = clamp((t - i * 0.16) / 0.22, 0, 1);
      groups[i].setAttribute("opacity", ease(a));
    }
  }
  step("A scientific claim arrives; the system must find the evidence and a verdict.",
    "Figure 1 · the task in one picture", function (g) {
    var gs = [];
    var cl = S("g", null, g); gs.push(cl);
    S("rect", { x: 40, y: 120, width: 560, height: 84, rx: 10, fill: "none", stroke: C.blue, "stroke-width": 2 }, cl);
    TX(cl, 60, 148, "CLAIM", { fill: C.blue, "font-size": 12.5, "font-weight": 800 });
    TX(cl, 60, 174, "Cardiac injury is common in critical cases of COViD-19.", { fill: C.ink, "font-size": 16, "font-weight": 700 });
    var ar = S("g", null, g); gs.push(ar);
    arrow(ar, 320, 210, 320, 250, C.sub);
    TX(ar, 340, 238, "fact-checker", { fill: C.sub, "font-size": 13 });
    var ev = S("g", null, g); gs.push(ev);
    S("rect", { x: 40, y: 258, width: 560, height: 150, rx: 10, fill: "none", stroke: C.line, "stroke-width": 2 }, ev);
    TX(ev, 60, 286, "retrieved abstract:", { fill: C.sub, "font-size": 13 });
    TX(ev, 60, 314, "More severe COViD-19 infection is associated with", { fill: C.ink, "font-size": 14.5 });
    TX(ev, 470, 314, "higher", { fill: C.teal, "font-size": 14.5, "font-weight": 800 });
    TX(ev, 60, 340, "mean", { fill: C.ink, "font-size": 14.5 });
    TX(ev, 108, 340, "troponin", { fill: C.teal, "font-size": 14.5, "font-weight": 800 });
    TX(ev, 185, 340, "(SMD 0.53, 95% CI 0.30 to 0.75,", { fill: C.ink, "font-size": 14.5 });
    TX(ev, 60, 366, "p < 0.001)", { fill: C.orange, "font-size": 14.5, "font-weight": 800 });
    TX(ev, 160, 366, "  <- rationale sentences", { fill: C.sub, "font-size": 13 });
    var dc = S("g", null, g); gs.push(dc);
    S("rect", { x: 640, y: 120, width: 280, height: 288, rx: 10, fill: "none", stroke: C.teal, "stroke-width": 2 }, dc);
    TX(dc, 664, 152, "DECISION", { fill: C.teal, "font-size": 12.5, "font-weight": 800 });
    TX(dc, 664, 196, "SUPPORTS", { fill: C.teal, "font-size": 30, "font-weight": 800 });
    TX(dc, 664, 232, "needs background knowledge:", { fill: C.sub, "font-size": 13 });
    TX(dc, 664, 254, "troponin marks cardiac injury;", { fill: C.ink, "font-size": 13.5 });
    TX(dc, 664, 276, "higher -> worse;  p < 0.001", { fill: C.ink, "font-size": 13.5 });
    TX(dc, 664, 298, "is statistically significant.", { fill: C.ink, "font-size": 13.5 });
    var n = S("g", null, g); gs.push(n);
    TX(n, 40, 452, "Swap 'higher' for 'lower' and the same sentence would REFUTE the claim.", { fill: C.ink, "font-size": 16, "font-weight": 800 });
    TX(n, 40, 480, "1,409 claims like this, each with the abstracts that support or refute it.", { fill: C.sub, "font-size": 14.5 });
    return { update: function (t) { fade(gs, clamp(t * 1.6, 0, 1)); } };
  });

  step("Claims are mined from citation sentences; cited and co-cited papers form the corpus.",
    "Section 3 · corpus construction from S2ORC", function (g) {
    var gs = [];
    var sd = S("g", null, g); gs.push(sd);
    S("rect", { x: 40, y: 130, width: 220, height: 90, rx: 10, fill: "none", stroke: C.blue, "stroke-width": 2 }, sd);
    TX(sd, 60, 158, "seed article", { fill: C.blue, "font-size": 14, "font-weight": 700 });
    TX(sd, 60, 182, "curated journals,", { fill: C.sub, "font-size": 13 });
    TX(sd, 60, 202, ">= 10 citations", { fill: C.sub, "font-size": 13 });
    var ct = S("g", null, g); gs.push(ct);
    arrow(ct, 265, 150, 355, 128, C.sub);
    arrow(ct, 265, 175, 355, 175, C.sub);
    arrow(ct, 265, 200, 355, 222, C.sub);
    S("rect", { x: 360, y: 104, width: 250, height: 48, rx: 8, fill: "none", stroke: C.line, "stroke-width": 1.5 }, ct);
    TX(ct, 376, 124, "citing abstracts", { fill: C.ink, "font-size": 13.5 });
    TX(ct, 376, 144, "N = 601", { fill: C.teal, "font-size": 13.5, "font-weight": 800 });
    S("rect", { x: 360, y: 158, width: 250, height: 48, rx: 8, fill: "none", stroke: C.line, "stroke-width": 1.5 }, ct);
    TX(ct, 376, 178, "co-cited (same paragraph)", { fill: C.ink, "font-size": 13.5 });
    TX(ct, 376, 198, "N = 140", { fill: C.teal, "font-size": 13.5, "font-weight": 800 });
    S("rect", { x: 360, y: 212, width: 250, height: 48, rx: 8, fill: "none", stroke: C.line, "stroke-width": 1.5 }, ct);
    TX(ct, 376, 232, "distractors (other paragraph)", { fill: C.ink, "font-size": 13.5 });
    TX(ct, 376, 252, "N = 4,259", { fill: C.orange, "font-size": 13.5, "font-weight": 800 });
    var ci = S("g", null, g); gs.push(ci);
    S("rect", { x: 650, y: 104, width: 270, height: 96, rx: 10, fill: "none", stroke: C.red, "stroke-width": 2 }, ci);
    TX(ci, 670, 130, "citation sentence (citance)", { fill: C.red, "font-size": 13, "font-weight": 700 });
    TX(ci, 670, 154, "'AgFNDHA was associated with lipid", { fill: C.ink, "font-size": 12.5 });
    TX(ci, 670, 172, "unintake... (5 seeds per citance)", { fill: C.ink, "font-size": 12.5 });
    S("rect", { x: 650, y: 216, width: 270, height: 88, rx: 10, fill: "none", stroke: C.blue, "stroke-width": 2 }, ci);
    TX(ci, 670, 242, "atomic claim", { fill: C.blue, "font-size": 13, "font-weight": 700 });
    TX(ci, 670, 266, "writers never see the cited", { fill: C.ink, "font-size": 12.5 });
    TX(ci, 670, 284, "abstract -> claims stay natural", { fill: C.ink, "font-size": 12.5 });
    var an = S("g", null, g); gs.push(an);
    TX(an, 40, 320, "5,183 abstracts  |  1,409 claims  |  556 Supports, 516 NoInfo, 337 Refutes", { fill: C.ink, "font-size": 15.5, "font-weight": 700 });
    TX(an, 40, 348, "Experts label every claim-abstract pair and mark rationale sentences;", { fill: C.sub, "font-size": 14 });
    TX(an, 40, 370, "evidence found in 63% of cited abstracts, label kappa 0.75.", { fill: C.sub, "font-size": 14 });
    return { update: function (t) { fade(gs, clamp(t * 1.6, 0, 1)); } };
  });

  step("VeriSci: retrieve, select rationales, then label - two BERT classifiers.",
    "Section 5 · the three-component pipeline", function (g) {
    var gs = [];
    var r1 = S("g", null, g); gs.push(r1);
    S("rect", { x: 40, y: 140, width: 250, height: 130, rx: 10, fill: "none", stroke: C.blue, "stroke-width": 2 }, r1);
    TX(r1, 60, 168, "1 · AbstractRetrieval", { fill: C.blue, "font-size": 14, "font-weight": 700 });
    TX(r1, 60, 194, "TF-IDF, unigram+bigram", { fill: C.ink, "font-size": 13.5 });
    TX(r1, 60, 216, "keep top-k = 3", { fill: C.teal, "font-size": 14, "font-weight": 800 });
    TX(r1, 60, 244, "of 5,183 abstracts", { fill: C.sub, "font-size": 13 });
    var r2 = S("g", null, g); gs.push(r2);
    arrow(r2, 295, 205, 345, 205, C.sub);
    S("rect", { x: 350, y: 128, width: 290, height: 154, rx: 10, fill: "none", stroke: C.violet, "stroke-width": 2 }, r2);
    TX(r2, 370, 156, "2 · RationaleSelection", { fill: C.violet, "font-size": 14, "font-weight": 700 });
    TX(r2, 370, 184, "z~ = sigma[ f(CLS([a, SEP, c])) ]", { fill: C.ink, "font-size": 13, "font-family": "monospace" });
    TX(r2, 370, 212, "keep sentences with z~ > t", { fill: C.ink, "font-size": 13.5 });
    TX(r2, 370, 234, "trained on SciFact only", { fill: C.sub, "font-size": 13 });
    TX(r2, 370, 258, "(t = 0.025 for Fever-trained)", { fill: C.sub, "font-size": 13 });
    var r3 = S("g", null, g); gs.push(r3);
    arrow(r3, 645, 205, 695, 205, C.sub);
    S("rect", { x: 700, y: 140, width: 220, height: 130, rx: 10, fill: "none", stroke: C.teal, "stroke-width": 2 }, r3);
    TX(r3, 720, 168, "3 · LabelPrediction", { fill: C.teal, "font-size": 14, "font-weight": 700 });
    TX(r3, 720, 194, "claim + rationales ->", { fill: C.ink, "font-size": 13.5 });
    TX(r3, 720, 216, "softmax 3-way", { fill: C.ink, "font-size": 13.5 });
    TX(r3, 720, 240, "Fever + SciFact training", { fill: C.sub, "font-size": 13 });
    var lb = S("g", null, g); gs.push(lb);
    TX(lb, 40, 330, "Supports   /   Refutes   /   NoInfo", { fill: C.ink, "font-size": 16, "font-weight": 800 });
    TX(lb, 40, 358, "RoBERTa-large encodes both classifiers; only rationale sentences are shown", { fill: C.sub, "font-size": 14 });
    TX(lb, 40, 380, "to the labeler, so it must reason from evidence, not abstract fluency.", { fill: C.sub, "font-size": 14 });
    return { update: function (t) { fade(gs, clamp(t * 1.6, 0, 1)); } };
  });

  step("In-domain training data beats transfer from political fact-checking.",
    "Table 3 · rationale-selection F1 on dev", function (g) {
    var gs = [];
    var n = S("g", null, g); gs.push(n);
    TX(n, 40, 140, "RationaleSelection sentence-level F1 (higher is better):", { fill: C.ink, "font-size": 16, "font-weight": 800 });
    TX(n, 40, 168, "Label accuracy peaks at 81.9 with Fever pretraining + SciFact fine-tuning.", { fill: C.sub, "font-size": 14 });
    TX(n, 40, 190, "SciBERT selects best (74.4 F1); RoBERTa-large labels best (75.7 acc); claim-only 44.5.", { fill: C.sub, "font-size": 14 });
    TX(n, 40, 212, "Takeaway: 48.4 -> 72.1 - 1.4K scientific claims beat 100K political ones.", { fill: C.sub, "font-size": 14 });
    var bars = S("g", null, g); gs.push(bars);
    var data = [["Fever", 48.4, C.slate], ["UKP Snopes", 50.5, C.slate], ["SciFact", 72.1, C.teal], ["Fever+SciFact", 69.7, C.teal]];
    var base = 470, x0 = 90, bw = 110, gap = 190;
    for (var i = 0; i < data.length; i++) {
      var hgt = data[i][1] * 3.2;
      S("rect", { x: x0 + i * gap, y: base - hgt, width: bw, height: hgt, rx: 4, fill: data[i][2] }, bars);
      TX(bars, x0 + i * gap + 20, base - hgt - 12, "" + data[i][1], { fill: C.ink, "font-size": 15, "font-weight": 800 });
      TX(bars, x0 + i * gap - 6, base + 24, data[i][0], { fill: C.sub, "font-size": 13.5 });
    }
    S("line", { x1: 60, y1: base, x2: 900, y2: base, stroke: C.line, "stroke-width": 2 }, bars);
    return { update: function (t) { fade(gs, clamp(t * 1.6, 0, 1)); } };
  });

  step("Open setting: the model must find the evidence itself - and still improves a lot.",
    "Table 4 · test-set F1, Open setting", function (g) {
    var gs = [];
    var n = S("g", null, g); gs.push(n);
    TX(n, 40, 140, "Open setting, test F1:  blue = Sentence (Selection+Label),  teal = Abstract (Label+Rationale)", { fill: C.ink, "font-size": 15, "font-weight": 700 });
    TX(n, 40, 168, "Zero-shot = the same BERT pipeline trained only on Fever.", { fill: C.sub, "font-size": 14 });
    var bars = S("g", null, g); gs.push(bars);
    var groups = [["Zero-shot", 26.9, 36.4], ["VeriSci", 39.5, 46.5], ["Oracle rationale", 63.2, 67.2]];
    var base = 450, x0 = 130, bw = 64, gap = 270;
    for (var i = 0; i < groups.length; i++) {
      var h1 = groups[i][1] * 4.2, h2 = groups[i][2] * 4.2;
      S("rect", { x: x0 + i * gap, y: base - h1, width: bw, height: h1, rx: 4, fill: C.blue }, bars);
      S("rect", { x: x0 + i * gap + bw + 14, y: base - h2, width: bw, height: h2, rx: 4, fill: C.teal }, bars);
      TX(bars, x0 + i * gap + 6, base - h1 - 10, "" + groups[i][1], { fill: C.ink, "font-size": 14, "font-weight": 800 });
      TX(bars, x0 + i * gap + bw + 20, base - h2 - 10, "" + groups[i][2], { fill: C.ink, "font-size": 14, "font-weight": 800 });
      TX(bars, x0 + i * gap - 4, base + 24, groups[i][0], { fill: C.sub, "font-size": 13.5 });
    }
    S("line", { x1: 60, y1: base, x2: 900, y2: base, stroke: C.line, "stroke-width": 2 }, bars);
    var f = S("g", null, g); gs.push(f);
    TX(f, 40, 488, "In-domain: +47% sentence / +28% abstract F1 vs Fever; oracle rationales +~20, oracle abstracts +~20 more.", { fill: C.ink, "font-size": 13.5, "font-weight": 700 });
    return { update: function (t) { fade(gs, clamp(t * 1.6, 0, 1)); } };
  });

  step("Headline: scientific claim verification works, but open-set evidence search is hard.",
    "Sections 6.3-6.4 · the paper's three numbers", function (g) {
    var gs = [];
    var h = S("g", null, g); gs.push(h);
    TX(h, 40, 170, "46.5", { fill: C.teal, "font-size": 44, "font-weight": 800 });
    TX(h, 200, 170, "open-set abstract F1", { fill: C.ink, "font-size": 18, "font-weight": 700 });
    TX(h, 40, 206, "up from 36.4 zero-shot, with 1,409 expert claims and 5,183 abstracts.", { fill: C.sub, "font-size": 15 });
    var c1 = S("g", null, g); gs.push(c1);
    S("rect", { x: 40, y: 240, width: 280, height: 130, rx: 10, fill: "none", stroke: C.orange, "stroke-width": 2 }, c1);
    TX(c1, 60, 268, "Live on COViD-19", { fill: C.orange, "font-size": 14, "font-weight": 800 });
    TX(c1, 60, 294, "23 / 36 claims deemed", { fill: C.ink, "font-size": 13.5 });
    TX(c1, 60, 314, "plausible by a medical", { fill: C.ink, "font-size": 13.5 });
    TX(c1, 60, 334, "student annotator; both sides found.", { fill: C.ink, "font-size": 13.5 });
    var c2 = S("g", null, g); gs.push(c2);
    S("rect", { x: 340, y: 240, width: 280, height: 130, rx: 10, fill: "none", stroke: C.red, "stroke-width": 2 }, c2);
    TX(c2, 360, 268, "Five missing skills", { fill: C.red, "font-size": 14, "font-weight": 800 });
    TX(c2, 360, 294, "background, direction, numerics,", { fill: C.ink, "font-size": 13.5 });
    TX(c2, 360, 314, "cause-effect, coreference -", { fill: C.ink, "font-size": 13.5 });
    TX(c2, 360, 334, "the error analysis agenda.", { fill: C.ink, "font-size": 13.5 });
    var c3 = S("g", null, g); gs.push(c3);
    S("rect", { x: 640, y: 240, width: 280, height: 130, rx: 10, fill: "none", stroke: C.teal, "stroke-width": 2 }, c3);
    TX(c3, 660, 268, "Robust", { fill: C.teal, "font-size": 14, "font-weight": 800 });
    TX(c3, 660, 294, "10,000 bootstrap test sets:", { fill: C.ink, "font-size": 13.5 });
    TX(c3, 660, 314, "every gap reported here is", { fill: C.ink, "font-size": 13.5 });
    TX(c3, 660, 334, "statistically robust.", { fill: C.ink, "font-size": 13.5 });
    var f = S("g", null, g); gs.push(f);
    TX(f, 40, 420, "SciFact made 'verify a claim against the literature' a benchmark task.", { fill: C.ink, "font-size": 16, "font-weight": 800 });
    TX(f, 40, 450, "Read next: how the pipeline's pieces were built - retrieval, selection, labeling.", { fill: C.sub, "font-size": 14 });
    return { update: function (t) { fade(gs, clamp(t * 1.6, 0, 1)); } };
  });  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Fact or Fiction: Verifying Scientific Claims", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Wadden et al. - EMNLP 2020: SciFact = 1,409 expert claims; VeriSci hits 46.5 open-set F1", { "font-size": 16, fill: C.sub });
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
      ".pwa-ctl button:active{transform:translateY(1px)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;color:#04231c}";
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
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tab-nums;white-space:nowrap;";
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
