/* vl-bert-iclr2020 — animated explainer for Su, Zhu, Cao, Li, Lu, Wei, Dai,
 * ICLR 2020, "VL-BERT: Pre-training of Generic Visual-Linguistic
 * Representations" (arXiv 1908.08530).
 * Scenes: 1 the mixed input sequence; 2 Task #1 masked words with visual
 * clues; 3 Task #2 masked regions with linguistic clues; 4 the 1:1 corpus
 * mix; 5 fine-tuning readouts; 6 headline: pre-training gains.
 */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  function S(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };
  function TX(parent, x, y, str, attrs) {
    var t = S("text", Object.assign({ x: x, y: y, fill: C.sub, "font-size": 16 }, attrs || {}), parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function fade(t, a, b) { return ease((t - a) / (b - a)); }
  function lerp(a, b, t) { return a + (b - a) * t; }

  function arrow(g, x1, y1, x2, y2, col) {
    var grp = S("g", { opacity: 0 }, g);
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col || C.dim, "stroke-width": 2 }, grp);
    var a = Math.atan2(y2 - y1, x2 - x1);
    S("path", {
      d: "M" + x2 + " " + y2 + " L" + (x2 - 8 * Math.cos(a - 0.5)) + " " + (y2 - 8 * Math.sin(a - 0.5)) +
         " L" + (x2 - 8 * Math.cos(a + 0.5)) + " " + (y2 - 8 * Math.sin(a + 0.5)) + " Z",
      fill: col || C.dim
    }, grp);
    return grp;
  }
  function box(g, x, y, w, h, lines, col) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#141b23", stroke: col || C.line, "stroke-width": 2 }, g);
    var out = [];
    lines.forEach(function (ln, i) {
      out.push(TX(g, x + w / 2, y + h / 2 + (i - (lines.length - 1) / 2) * 20 + 5, ln,
        { "font-size": 15, fill: C.ink, "text-anchor": "middle" }));
    });
    return out;
  }

  function makeCounters(parent, defs) {
    var g = S("g", {}, parent);
    var bigs = defs.map(function (d) {
      var t = TX(g, d.x, 442, "0", { "font-size": 38, "font-weight": 800, fill: d.c, "text-anchor": "middle" });
      TX(g, d.x, 468, d.label, { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      return t;
    });
    return {
      set: function (vals) { bigs.forEach(function (b, i) { b.textContent = vals[i]; }); },
      hide: function (v) { bigs[v].textContent = ""; }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* shared: token strip helper. toks = [{t, kind}] kind: w | img | sp */
  function tokenStrip(g, toks, x0, y, w, gap) {
    var out = [];
    toks.forEach(function (tk, i) {
      var x = x0 + i * (w + gap);
      var col = tk.kind === "img" ? C.teal : tk.kind === "sp" ? C.grey : C.line;
      var fill = tk.kind === "mask" ? "#2a2118" : "#141b23";
      var stroke = tk.kind === "mask" ? C.orange : col;
      var r = S("rect", { x: x, y: y, width: w, height: 44, rx: 6, fill: fill, stroke: stroke, "stroke-width": tk.kind === "mask" ? 3 : 2 }, g);
      var t = TX(g, x + w / 2, y + 27, tk.t, { "font-size": 13, fill: tk.kind === "mask" ? C.orange : C.ink, "text-anchor": "middle", "font-weight": tk.kind === "mask" ? 700 : 400 });
      out.push({ r: r, t: t, x: x });
    });
    return out;
  }

  /* shared: image panel with two RoIs (cat teal, mat orange) */
  function imgPanel(g, x, y, w, h, maskCat, hiMat) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: "#141b23", stroke: C.line, "stroke-width": 2 }, g);
    if (maskCat) {
      S("rect", { x: x + 18, y: y + 20, width: 72, height: 58, rx: 4, fill: "#1a2129", stroke: C.dim, "stroke-width": 2, "stroke-dasharray": "5 4" }, g);
      S("line", { x1: x + 18, y1: y + 20, x2: x + 90, y2: y + 78, stroke: C.red, "stroke-width": 2 }, g);
      S("line", { x1: x + 90, y1: y + 20, x2: x + 18, y2: y + 78, stroke: C.red, "stroke-width": 2 }, g);
    } else {
      S("rect", { x: x + 18, y: y + 20, width: 72, height: 58, rx: 4, fill: "none", stroke: C.teal, "stroke-width": 2.5 }, g);
    }
    S("rect", { x: x + 100, y: y + 86, width: 84, height: 56, rx: 4, fill: "none", stroke: C.orange, "stroke-width": hiMat ? 3.5 : 2 }, g);
    return g;
  }

  /* ---- scene 1: one mixed sequence ---- */
  step("One sequence carries text and image regions",
    "Step 1 — input: every element = token + visual + segment + position embeddings",
    function (g) {
      imgPanel(g, 40, 130, 200, 160, false, false);
      TX(g, 94, 146, "cat", { "font-size": 12, fill: C.teal, "text-anchor": "middle" });
      TX(g, 182, 212, "mat", { "font-size": 12, fill: C.orange, "text-anchor": "middle" });
      TX(g, 140, 312, "image + Faster R-CNN RoIs", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      var a0 = arrow(g, 248, 190, 288, 172, C.dim);
      TX(g, 296, 134, "one input sequence", { "font-size": 13, fill: C.dim });
      var toks = [
        { t: "[CLS]", kind: "sp" }, { t: "the", kind: "w" }, { t: "cat", kind: "w" },
        { t: "sits", kind: "w" }, { t: "[SEP]", kind: "sp" }, { t: "[IMG]", kind: "img" },
        { t: "[IMG]", kind: "img" }, { t: "[END]", kind: "sp" }
      ];
      var strip = tokenStrip(g, toks, 296, 148, 56, 7);
      strip[2].r.setAttribute("stroke", C.teal);
      strip[2].r.setAttribute("stroke-width", 3.5);
      var a1 = arrow(g, 450, 196, 450, 236, C.teal);
      var zb = S("g", { opacity: 0 }, g);
      box(zb, 260, 244, 140, 64, ["token embedding"], C.line);
      box(zb, 422, 244, 140, 64, ["visual feature", "2048-d per region"], C.blue);
      box(zb, 584, 244, 140, 64, ["segment", "A / B / C"], C.purple);
      box(zb, 746, 244, 140, 64, ["sequence position", "1 … N"], C.orange);
      TX(zb, 411, 284, "+", { "font-size": 22, fill: C.ink, "text-anchor": "middle" });
      TX(zb, 573, 284, "+", { "font-size": 22, fill: C.ink, "text-anchor": "middle" });
      TX(zb, 735, 284, "+", { "font-size": 22, fill: C.ink, "text-anchor": "middle" });
      var a2 = arrow(g, 573, 312, 573, 336, C.dim);
      var res = S("g", { opacity: 0 }, g);
      box(res, 398, 340, 350, 48, ["x⁰ = sum of the four embeddings"], C.teal);
      var note = TX(g, 480, 442, "", { "font-size": 16, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      note.textContent = "Words attend to regions and regions attend to words — one stream, one Transformer.";
      return {
        update: function (t) {
          a0.setAttribute("opacity", fade(t, 0.05, 0.2));
          a1.setAttribute("opacity", fade(t, 0.2, 0.35));
          zb.setAttribute("opacity", fade(t, 0.3, 0.5));
          a2.setAttribute("opacity", fade(t, 0.5, 0.62));
          res.setAttribute("opacity", fade(t, 0.58, 0.72));
          note.setAttribute("opacity", fade(t, 0.72, 0.9));
        }
      };
    });

  /* ---- scene 2: Task #1 masked words, visual clues ---- */
  step("Task #1: a masked word, guessed with the picture as context",
    "Task #1 — masked language modeling with visual clues (mask 15% of words)",
    function (g) {
      TX(g, 140, 122, "the sentence still contains the image tokens:", { "font-size": 14, fill: C.dim });
      var toks = [
        { t: "[CLS]", kind: "sp" }, { t: "the", kind: "w" }, { t: "cat", kind: "w" },
        { t: "sits", kind: "w" }, { t: "on", kind: "w" }, { t: "[MASK]", kind: "mask" },
        { t: "[SEP]", kind: "sp" }, { t: "[IMG]", kind: "img" }, { t: "[IMG]", kind: "img" },
        { t: "[END]", kind: "sp" }
      ];
      tokenStrip(g, toks, 140, 134, 58, 8);
      imgPanel(g, 60, 230, 240, 160, false, true);
      TX(g, 180, 412, "the mat region stays visible", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      var a1 = arrow(g, 292, 250, 468, 184, C.orange);
      var pp = S("g", { opacity: 0 }, g);
      S("rect", { x: 340, y: 224, width: 560, height: 172, rx: 10, fill: "#141b23", stroke: C.line, "stroke-width": 2 }, pp);
      TX(pp, 360, 252, "softmax over the 30,000-word vocabulary", { "font-size": 14, fill: C.sub });
      var rows = [["mat", 0.71, C.teal], ["sofa", 0.09, C.grey], ["dog", 0.06, C.grey]];
      rows.forEach(function (r, i) {
        var y = 276 + i * 34;
        TX(pp, 360, y + 15, r[0], { "font-size": 14, fill: C.ink });
        S("rect", { x: 430, y: y, width: r[1] * 380, height: 20, rx: 4, fill: r[2] }, pp);
        TX(pp, 438 + r[1] * 380, y + 15, r[1].toFixed(2), { "font-size": 13, fill: C.sub });
      });
      var a2 = arrow(g, 499, 182, 499, 218, C.orange);
      var note = TX(g, 480, 442, "", { "font-size": 16, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      note.textContent = "Mask 15% of words — the picture supplies the missing clue.";
      return {
        update: function (t) {
          a1.setAttribute("opacity", fade(t, 0.1, 0.3));
          pp.setAttribute("opacity", fade(t, 0.3, 0.55));
          a2.setAttribute("opacity", fade(t, 0.5, 0.65));
          note.setAttribute("opacity", fade(t, 0.7, 0.9));
        }
      };
    });

  /* ---- scene 3: Task #2 masked regions, linguistic clues ---- */
  step("Task #2: a zeroed-out region, named by the sentence alone",
    "Task #2 — masked RoI classification with linguistic clues (mask 15% of RoIs)",
    function (g) {
      TX(g, 140, 122, "the full sentence stays visible:", { "font-size": 14, fill: C.dim });
      var toks = [
        { t: "[CLS]", kind: "sp" }, { t: "a", kind: "w" }, { t: "cat", kind: "w" },
        { t: "sits", kind: "w" }, { t: "on", kind: "w" }, { t: "the", kind: "w" },
        { t: "mat", kind: "w" }, { t: "[SEP]", kind: "sp" }, { t: "[IMG]?", kind: "mask" },
        { t: "[END]", kind: "sp" }
      ];
      tokenStrip(g, toks, 140, 134, 58, 8);
      imgPanel(g, 60, 230, 240, 160, true, false);
      TX(g, 180, 412, "cat pixels zeroed before Fast R-CNN", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      var a1 = arrow(g, 292, 182, 200, 226, C.orange);
      var pp = S("g", { opacity: 0 }, g);
      S("rect", { x: 340, y: 224, width: 560, height: 172, rx: 10, fill: "#141b23", stroke: C.line, "stroke-width": 2 }, pp);
      TX(pp, 360, 252, "identify the masked region from text alone", { "font-size": 14, fill: C.sub });
      var rows = [["cat", 0.83, C.teal], ["dog", 0.07, C.grey], ["sofa", 0.04, C.grey]];
      rows.forEach(function (r, i) {
        var y = 276 + i * 34;
        TX(pp, 360, y + 15, r[0], { "font-size": 14, fill: C.ink });
        S("rect", { x: 430, y: y, width: r[1] * 380, height: 20, rx: 4, fill: r[2] }, pp);
        TX(pp, 438 + r[1] * 380, y + 15, r[1].toFixed(2), { "font-size": 13, fill: C.sub });
      });
      var note = TX(g, 480, 448, "", { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      note.textContent = "Labels are Faster R-CNN's own predictions — the detector trains along with the model.";
      return {
        update: function (t) {
          a1.setAttribute("opacity", fade(t, 0.1, 0.3));
          pp.setAttribute("opacity", fade(t, 0.3, 0.55));
          note.setAttribute("opacity", fade(t, 0.7, 0.9));
        }
      };
    });

  /* ---- scene 4: the 1:1 corpus mix ---- */
  step("Pre-training corpus: image-caption pairs and plain text, 1:1 in every mini-batch",
    "250k steps · 16× Tesla V100 · Adam lr 2e-5, betas (0.9, 0.999) · warmup 8k → linear decay",
    function (g) {
      var bl = S("g", { opacity: 0 }, g);
      box(bl, 80, 150, 340, 120, ["Conceptual Captions", "~3.3M image-caption pairs"], C.blue);
      var br = S("g", { opacity: 0 }, g);
      box(br, 540, 150, 340, 120, ["BooksCorpus + Wikipedia", "text-only sequences ≤ 64 tokens"], C.purple);
      var ratio = TX(g, 480, 218, "1 : 1", { "font-size": 26, "font-weight": 800, fill: C.orange, "text-anchor": "middle", opacity: 0 });
      var a1 = arrow(g, 250, 276, 396, 318, C.blue);
      var a2 = arrow(g, 710, 276, 564, 318, C.purple);
      var mb = S("g", { opacity: 0 }, g);
      box(mb, 280, 322, 400, 80, ["mini-batch = 256", "128 image-caption pairs + 128 texts"], C.teal);
      var note = TX(g, 480, 448, "", { "font-size": 16, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      note.textContent = "Text-only batches keep the language half of the model sharp.";
      return {
        update: function (t) {
          bl.setAttribute("opacity", fade(t, 0.05, 0.25));
          br.setAttribute("opacity", fade(t, 0.15, 0.35));
          ratio.setAttribute("opacity", fade(t, 0.3, 0.45));
          a1.setAttribute("opacity", fade(t, 0.4, 0.55));
          a2.setAttribute("opacity", fade(t, 0.45, 0.6));
          mb.setAttribute("opacity", fade(t, 0.55, 0.75));
          note.setAttribute("opacity", fade(t, 0.78, 0.95));
        }
      };
    });

  /* ---- scene 5: fine-tuning readouts ---- */
  step("Fine-tuning: one pre-trained backbone, three lightweight task heads",
    "VCR, VQA v2, RefCOCO+ — each reshapes the input sequence and adds a light head",
    function (g) {
      TX(g, 480, 122, "same Transformer — different readouts", { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
      var panels = [
        { x: 50, t: "VCR", col: C.teal, lines: ["ground-truth RoIs", "[CLS] → answer softmax", "+ RoI-classification loss", "SGD lr 5e-3 · 20 epochs"] },
        { x: 345, t: "VQA", col: C.blue, lines: ["Faster R-CNN VG RoIs", "[MASK] → 3,129-answer pool", "cross-entropy loss", "Adam lr 1e-4 · 20 epochs"] },
        { x: 640, t: "RefCOCO+", col: C.orange, lines: ["score every detected RoI", "pick the highest at test", "binary: refer or not", "Adam lr 1e-4 · 20 epochs"] }
      ];
      var grps = panels.map(function (p) {
        var grp = S("g", { opacity: 0 }, g);
        S("rect", { x: p.x, y: 146, width: 270, height: 240, rx: 10, fill: "#141b23", stroke: p.col, "stroke-width": 2 }, grp);
        TX(grp, p.x + 135, 182, p.t, { "font-size": 21, "font-weight": 800, fill: p.col, "text-anchor": "middle" });
        p.lines.forEach(function (ln, i) {
          TX(grp, p.x + 22, 224 + i * 38, ln, { "font-size": 14, fill: C.ink });
        });
        return grp;
      });
      var note = TX(g, 480, 442, "", { "font-size": 16, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      note.textContent = "One set of pre-trained weights serves grounding, QA, and reasoning.";
      return {
        update: function (t) {
          grps.forEach(function (grp, i) { grp.setAttribute("opacity", fade(t, i * 0.16, 0.14 + i * 0.16)); });
          note.setAttribute("opacity", fade(t, 0.66, 0.86));
        }
      };
    });

  /* ---- scene 6: headline — pre-training gains ---- */
  step("Headline: VL-BERT-LARGE tops VCR and RefCOCO+; on VQA it trails LXMERT",
    "VL-BERT-LARGE vs the best prior model in each table (Tables 1–3)",
    function (g) {
      var lg1 = S("rect", { x: 640, y: 112, width: 15, height: 15, rx: 3, fill: C.red, opacity: 0 }, g);
      var lg1t = TX(g, 662, 125, "best prior model", { "font-size": 13, fill: C.sub, opacity: 0 });
      var lg2 = S("rect", { x: 800, y: 112, width: 15, height: 15, rx: 3, fill: C.teal, opacity: 0 }, g);
      var lg2t = TX(g, 822, 125, "VL-BERT-LARGE", { "font-size": 13, fill: C.sub, opacity: 0 });
      var base = 360, sc = 2.6;
      var groups = [
        { cx: 220, task: "VCR Q→AR test", v1: 44.0, v2: 59.7, n1: "R2C", n2: "VL-BERT" },
        { cx: 480, task: "VQA test-std", v1: 72.54, v2: 72.22, n1: "LXMERT", n2: "VL-BERT" },
        { cx: 740, task: "RefCOCO+ det val", v1: 65.33, v2: 72.59, n1: "MAttNet", n2: "VL-BERT" }
      ];
      var bars = [];
      function fmtv(v) { return v % 1 === 0 ? v.toFixed(1) : String(v); }
      groups.forEach(function (gp) {
        var b1 = S("rect", { x: gp.cx - 62, y: base, width: 56, height: 0, rx: 4, fill: C.red, opacity: 0 }, g);
        var b2 = S("rect", { x: gp.cx + 6, y: base, width: 56, height: 0, rx: 4, fill: C.teal, opacity: 0 }, g);
        var t1 = TX(g, gp.cx - 34, base - gp.v1 * sc - 8, fmtv(gp.v1), { "font-size": 14, fill: C.ink, "text-anchor": "middle", "font-weight": 700, opacity: 0 });
        var t2 = TX(g, gp.cx + 34, base - gp.v2 * sc - 8, fmtv(gp.v2), { "font-size": 14, fill: C.ink, "text-anchor": "middle", "font-weight": 700, opacity: 0 });
        var xl = TX(g, gp.cx, 388, gp.task, { "font-size": 15, fill: C.sub, "text-anchor": "middle", opacity: 0 });
        var xs = TX(g, gp.cx, 408, gp.n1 + " vs " + gp.n2, { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 });
        bars.push({ gp: gp, b1: b1, b2: b2, t1: t1, t2: t2, xl: xl, xs: xs });
      });
      S("line", { x1: 100, y1: base, x2: 880, y2: base, stroke: C.line, "stroke-width": 1 }, g);
      var counters = makeCounters(g, [
        { x: 220, c: C.teal, label: "VCR: R2C 44.0 → +15.7" },
        { x: 480, c: C.teal, label: "VQA: LXMERT 72.5 → −0.3" },
        { x: 740, c: C.teal, label: "RefCOCO+: MAttNet 65.3 → +7.3" }
      ]);
      return {
        update: function (t) {
          var gr = ease(fade(t, 0.05, 0.55));
          bars.forEach(function (b) {
            b.b1.setAttribute("opacity", gr > 0 ? 1 : 0);
            b.b2.setAttribute("opacity", gr > 0 ? 1 : 0);
            b.b1.setAttribute("height", b.gp.v1 * sc * gr);
            b.b1.setAttribute("y", base - b.gp.v1 * sc * gr);
            b.b2.setAttribute("height", b.gp.v2 * sc * gr);
            b.b2.setAttribute("y", base - b.gp.v2 * sc * gr);
            b.t1.setAttribute("opacity", fade(t, 0.3, 0.5));
            b.t2.setAttribute("opacity", fade(t, 0.35, 0.55));
            b.xl.setAttribute("opacity", fade(t, 0.15, 0.35));
            b.xs.setAttribute("opacity", fade(t, 0.15, 0.35));
          });
          lg1.setAttribute("opacity", fade(t, 0.02, 0.15));
          lg1t.setAttribute("opacity", fade(t, 0.02, 0.15));
          lg2.setAttribute("opacity", fade(t, 0.02, 0.15));
          lg2t.setAttribute("opacity", fade(t, 0.02, 0.15));
          if (t >= 0.66) counters.set([groups[0].v2, groups[1].v2, groups[2].v2]);
          else { counters.hide(0); counters.hide(1); counters.hide(2); }
        }
      };
    });

  /* ============ engine (same as the other paper animations) ============ */
  var DUR = 2800, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "VL-BERT: one sequence for text + vision", { "font-size": 32, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Su et al., ICLR 2020 — words and image-region tokens share one BERT-style Transformer",
      { "font-size": 16, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 15, fill: C.dim });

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
