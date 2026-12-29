/* uniter-eccv2020 — animated explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/matchnet-neurips2016.js.
 * Usage: <script src="assets/anim/uniter-eccv2020.js"></script>
 *        PaperAnim.mount(document.getElementById('stage'));
 * Optional: ?step=N (1-based) opens paused on that step.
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
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": defs[i].fs || 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < defs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  /* sequential fade-in for every opacity-0 element of a scene */
  function makeFader(a) {
    var n = a.length, stp = 0.9 / n;
    return function (t) {
      for (var i = 0; i < n; i++) a[i].setAttribute("opacity", clamp((t - i * stp) / 0.1, 0, 1));
    };
  }

  /* fade in every descendant of g that starts at opacity 0 */
  function fadeAll(g) {
    var list = [];
    (function walk(n) {
      if (n.getAttribute && n.getAttribute("opacity") === "0") list.push(n);
      var cs = n.childNodes || [];
      for (var i = 0; i < cs.length; i++) walk(cs[i]);
    })(g);
    return makeFader(list);
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function arrowFn(a) {
    return function (x1, y1, x2, y2, color, g) {
      var ang = Math.atan2(y2 - y1, x2 - x1);
      a.push(S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": 2, opacity: 0 }, g));
      a.push(S("path", {
        d: "M " + x2 + " " + y2 + " L " + (x2 - 10 * Math.cos(ang - 0.4)) + " " + (y2 - 10 * Math.sin(ang - 0.4)) +
           " L " + (x2 - 10 * Math.cos(ang + 0.4)) + " " + (y2 - 10 * Math.sin(ang + 0.4)) + " Z",
        fill: color, opacity: 0
      }, g));
    };
  }

  /* ============ scene 1 - one stream for both modalities ============ */
  step("Image regions and word tokens become one sequence; a single Transformer lets every token attend to every other.",
        "Fig. 1 · Sec. 3.1", function (g) {
      S("rect", { x: 40, y: 116, width: 250, height: 170, rx: 10, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 60, 142, "Image Embedder", { "font-size": 13, "font-weight": 700, fill: C.ink, opacity: 0 });
      S("rect", { x: 60, y: 156, width: 100, height: 34, rx: 6, fill: C.blue, "fill-opacity": 0.3, stroke: C.blue, opacity: 0 }, g);
      TX(g, 110, 177, "R-CNN regions", { "font-size": 11, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      S("rect", { x: 170, y: 156, width: 100, height: 34, rx: 6, fill: C.orange, "fill-opacity": 0.3, stroke: C.orange, opacity: 0 }, g);
      TX(g, 220, 170, "7-dim loc", { "font-size": 11, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 220, 184, "x1y1x2y2wh", { "font-size": 9.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      S("rect", { x: 60, y: 202, width: 210, height: 30, rx: 6, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 165, 221, "FC(ROI) + FC(loc) → sum → LN", { "font-size": 11, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 60, 258, "pooled region features + where", { "font-size": 11, fill: C.sub, opacity: 0 });
      S("rect", { x: 630, y: 116, width: 250, height: 170, rx: 10, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 650, 142, "Text Embedder", { "font-size": 13, "font-weight": 700, fill: C.ink, opacity: 0 });
      S("rect", { x: 650, y: 156, width: 210, height: 34, rx: 6, fill: C.teal, "fill-opacity": 0.25, stroke: C.teal, opacity: 0 }, g);
      TX(g, 755, 177, "WordPiece tokens", { "font-size": 11, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      S("rect", { x: 650, y: 202, width: 210, height: 30, rx: 6, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 755, 221, "+ position + modality → LN", { "font-size": 11, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 650, 258, "one vocabulary for words", { "font-size": 11, fill: C.sub, opacity: 0 });
      var ar = arrowFn([]);
      ar(300, 200, 340, 200, C.dim, g);
      ar(620, 200, 580, 200, C.dim, g);
      S("rect", { x: 350, y: 150, width: 220, height: 100, rx: 10, fill: C.grey, "fill-opacity": 0.5, stroke: C.line, opacity: 0 }, g);
      TX(g, 460, 186, "Transformer", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 460, 208, "12 layers · base (86M)", { "font-size": 11, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 460, 226, "24 layers · large (303M)", { "font-size": 11, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      var seq = [["[CLS]", C.grey], ["reg", C.blue], ["reg", C.blue], ["reg", C.blue], ["a", C.teal], ["man", C.teal], ["with", C.teal], ["his", C.teal], ["dog", C.teal], ["couch", C.teal]];
      for (var i = 0; i < seq.length; i++) {
        S("rect", { x: 60 + i * 82, y: 330, width: 74, height: 34, rx: 6, fill: seq[i][1], "fill-opacity": 0.35, stroke: seq[i][1], opacity: 0 }, g);
        TX(g, 97 + i * 82, 352, seq[i][0], { "font-size": 12, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      }
      ar(460, 260, 460, 310, C.dim, g);
      TX(g, 470, 292, "concatenate + segment emb", { "font-size": 11, fill: C.sub, opacity: 0 });
      S("rect", { x: 40, y: 400, width: 880, height: 44, rx: 8, fill: C.teal, "fill-opacity": 0.15, stroke: C.teal, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 480, 428, "one stream: every word and region attends to every other token in the same layers.", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 2 - four pre-training tasks ============ */
  step("Four self-supervised tasks, sampled one per mini-batch: MLM, MRM, ITM and word-region alignment.",
        "Sec. 3.2 · Eq. 1-4", function (g) {
      var cards = [
        [40, 116, C.teal, "MLM", "mask 15% of words (80% [MASK])", "predict from unmasked words + full image", "−E log P(w_m | w, v)"],
        [480, 116, C.blue, "MRM", "zero 15% of regions", "reconstruct from sentence + remaining regions", "MRFR L2 · MRC class CE · MRC-kl KL"],
        [40, 266, C.orange, "ITM", "[CLS] + FC + sigmoid", "does this sentence really pair with this image?", "binary cross-entropy, hard negatives"],
        [480, 266, C.purple, "WRA", "optimal transport words ↔ regions", "cheapest plan under cosine word-region cost", "min_T Σ_ij T_ij · c(w_i, v_j)"]
      ];
      for (var i = 0; i < 4; i++) {
        var c = cards[i];
        S("rect", { x: c[0], y: c[1], width: 400, height: 130, rx: 10, fill: "#151c24", stroke: c[2], "stroke-opacity": 0.6, opacity: 0 }, g);
        TX(g, c[0] + 20, c[1] + 30, c[3], { "font-size": 16, "font-weight": 700, fill: c[2], opacity: 0 });
        TX(g, c[0] + 20, c[1] + 56, c[4], { "font-size": 12, fill: C.ink, opacity: 0 });
        TX(g, c[0] + 20, c[1] + 76, c[5], { "font-size": 12, fill: C.sub, opacity: 0 });
        TX(g, c[0] + 20, c[1] + 106, c[6], { "font-size": 12.5, "font-weight": 700, fill: C.sub, opacity: 0 });
      }
      S("rect", { x: 40, y: 420, width: 880, height: 44, rx: 8, fill: C.teal, "fill-opacity": 0.15, stroke: C.teal, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 480, 448, "exactly one task per mini-batch — gradients still flow into the same encoder weights.", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 3 - conditional masking ============ */
  step("Conditional masking: mask only the modality the task targets; the conditioning modality stays fully observed.",
        "Sec. 3.2 · Table 2 row 12", function (g) {
      S("rect", { x: 40, y: 116, width: 420, height: 250, rx: 10, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 60, 144, "MLM — words masked, image intact", { "font-size": 13.5, "font-weight": 700, fill: C.teal, opacity: 0 });
      var wl = ["a", "man", "[MASK]", "his", "dog"];
      for (var i = 0; i < wl.length; i++) {
        var m = wl[i] === "[MASK]";
        S("rect", { x: 60 + i * 76, y: 162, width: 68, height: 32, rx: 6, fill: m ? C.teal : C.grey, "fill-opacity": m ? 0.5 : 0.4, stroke: m ? C.teal : C.line, opacity: 0 }, g);
        TX(g, 94 + i * 76, 183, wl[i], { "font-size": 12, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      }
      var rg = [C.blue, C.orange, C.purple, C.red];
      for (var j = 0; j < 4; j++) {
        S("rect", { x: 60 + j * 76, y: 216, width: 68, height: 48, rx: 6, fill: rg[j], "fill-opacity": 0.45, stroke: rg[j], opacity: 0 }, g);
      }
      TX(g, 60, 292, "all four regions fully observed", { "font-size": 12, fill: C.sub, opacity: 0 });
      TX(g, 60, 314, "the picture is the hint for the blank", { "font-size": 12, fill: C.sub, opacity: 0 });
      S("rect", { x: 480, y: 116, width: 420, height: 250, rx: 10, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 500, 144, "MRM — regions masked, sentence intact", { "font-size": 13.5, "font-weight": 700, fill: C.blue, opacity: 0 });
      for (var k = 0; k < 4; k++) {
        var z = k === 1;
        S("rect", { x: 500 + k * 76, y: 162, width: 68, height: 48, rx: 6, fill: z ? C.grey : rg[k], "fill-opacity": z ? 0.25 : 0.45, stroke: z ? C.dim : rg[k], "stroke-dasharray": z ? "4 3" : "none", opacity: 0 }, g);
        if (z) TX(g, 610, 190, "0", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      }
      TX(g, 500, 240, "a man with his dog on a couch", { "font-size": 12.5, fill: C.ink, opacity: 0 });
      TX(g, 500, 292, "the full sentence is the hint for the blank", { "font-size": 12, fill: C.sub, opacity: 0 });
      TX(g, 500, 314, "targets: L2 feature / class / KL", { "font-size": 12, fill: C.sub, opacity: 0 });
      S("rect", { x: 40, y: 400, width: 880, height: 44, rx: 8, fill: C.teal, "fill-opacity": 0.15, stroke: C.teal, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 480, 428, "joint random masking destroys the context; conditional masking keeps it — +4.4 Meta-Sum.", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      return { update: fadeAll(g) };
    });  /* ============ scene 4 - what each loss demands ============ */
  step("Each task writes its loss into the same embedding: two cross-entropies, one reconstruction, one transport cost.",
        "Eq. 1-4", function (g) {
      var rows = [
        ["MLM", C.teal, "L = −E[ log P(w_m | w_rest, v) ]", "masked-word cross-entropy over the vocabulary"],
        ["MRM", C.blue, "L = E[ f(v_m | v_rest, w) ]", "f = L2 to ROI feature · class CE · KL to detector"],
        ["ITM", C.orange, "L = −E[ y log s + (1−y) log(1−s) ]", "binary CE on sigmoid(FC([CLS]))"],
        ["WRA", C.purple, "L = min over T in Π(a,b) of Σ T_ij c(w_i, v_j)", "optimal-transport cost, IPOT solver"]
      ];
      for (var i = 0; i < 4; i++) {
        var y = 130 + i * 66;
        S("rect", { x: 40, y: y, width: 880, height: 54, rx: 8, fill: "#151c24", stroke: rows[i][1], "stroke-opacity": 0.4, opacity: 0 }, g);
        TX(g, 60, y + 33, rows[i][0], { "font-size": 15, "font-weight": 700, fill: rows[i][1], opacity: 0 });
        TX(g, 130, y + 33, rows[i][2], { "font-size": 13.5, "font-weight": 700, fill: C.ink, opacity: 0 });
        TX(g, 560, y + 33, rows[i][3], { "font-size": 12, fill: C.sub, opacity: 0 });
      }
      S("rect", { x: 40, y: 404, width: 880, height: 44, rx: 8, fill: C.teal, "fill-opacity": 0.15, stroke: C.teal, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 480, 432, "OT plan is self-normalized and sparse (2r−1 nonzeros) — cheap, exact word-region matching.", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 5 - data and tasks both pay ============ */
  step("Pre-training pairs per dataset, and the Meta-Sum score as tasks and data are added one by one.",
        "Table 1 · Table 2", function (g) {
      var ds = [["VG Dense Captions", 5.06, "5.06M"], ["Conceptual Captions", 3.0, "3.0M"], ["SBU Captions", 0.99, "990K"], ["COCO Captions", 0.533, "533K"]];
      for (var i = 0; i < 4; i++) {
        var y = 130 + i * 40;
        TX(g, 190, y + 17, ds[i][0], { "font-size": 12, "text-anchor": "end", fill: C.sub, opacity: 0 });
        S("rect", { x: 200, y: y, width: Math.max(6, ds[i][1] * 63), height: 24, rx: 4, fill: C.blue, "fill-opacity": 0.5, opacity: 0 }, g);
        TX(g, 208 + ds[i][1] * 63, y + 17, ds[i][2], { "font-size": 11.5, "font-weight": 700, fill: C.ink, opacity: 0 });
      }
      var ladder = [["text-only MLM", "346.24"], ["MLM + ITM", "385.29"], ["+ MRM & WRA", "400.93"], ["+ SBU/CC data", "405.24"]];
      var ar = arrowFn([]);
      for (var j = 0; j < 4; j++) {
        var x = 60 + j * 175;
        S("rect", { x: x, y: 330, width: 150, height: 56, rx: 8, fill: "#151c24", stroke: C.teal, "stroke-opacity": 0.5, opacity: 0 }, g);
        TX(g, x + 75, 352, ladder[j][0], { "font-size": 11.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
        TX(g, x + 75, 374, ladder[j][1], { "font-size": 15, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
        if (j < 3) ar(x + 154, 358, x + 171, 358, C.dim, g);
      }
      TX(g, 60, 424, "in-domain = COCO + VG; out-of-domain adds SBU + Conceptual Captions (Table 1).", { "font-size": 12.5, fill: C.sub, opacity: 0 });
      TX(g, 60, 448, "Meta-Sum column of Table 2, UNITER-base; every step lifts all five benchmarks.", { "font-size": 12.5, fill: C.sub, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 6 - state of the art on ten benchmarks ============ */
  step("UNITER-base (86M) already beats the larger two-stream models; UNITER-large tops all ten benchmarks.",
        "Table 3 · Sec. 4.3", function (g) {
      TX(g, 60, 130, "VQA test-dev accuracy (%)", { "font-size": 13, "font-weight": 700, fill: C.ink, opacity: 0 });
      var bars = [["ViLBERT", 70.55, C.grey], ["VL-BERT", 71.79, C.grey], ["LXMERT (183M)", 72.42, C.blue], ["UNITER-base (86M)", 72.7, C.teal], ["UNITER-large (303M)", 73.82, C.teal]];
      for (var i = 0; i < 5; i++) {
        var y = 150 + i * 44;
        TX(g, 250, y + 18, bars[i][0], { "font-size": 12.5, "text-anchor": "end", fill: C.sub, opacity: 0 });
        var w = (bars[i][1] - 69) * 112;
        S("rect", { x: 260, y: y, width: w, height: 26, rx: 4, fill: bars[i][2], "fill-opacity": 0.55, opacity: 0 }, g);
        TX(g, 268 + w, y + 18, bars[i][1].toFixed(2), { "font-size": 12.5, "font-weight": 700, fill: C.ink, opacity: 0 });
      }
      TX(g, 60, 396, "Also new SOTA: VCR Q→AR 62.80 · NLVR2 test-P 79.98 · SNLI-VE 79.39 · zero-shot IR R@1 68.74.", { "font-size": 12.5, fill: C.sub, opacity: 0 });
      TX(g, 60, 420, "One recipe, one encoder: pre-train on four image-text datasets, fine-tune a thin head.", { "font-size": 12.5, fill: C.sub, opacity: 0 });
      S("rect", { x: 40, y: 440, width: 880, height: 40, rx: 8, fill: C.teal, "fill-opacity": 0.15, stroke: C.teal, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 480, 466, "86M parameters beat 183M and 221M two-stream models on every benchmark.", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      return { update: fadeAll(g) };
    });
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el && el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.background = C.bg;
    root.style.borderRadius = "14px";
    root.style.overflow = "hidden";
    if (el) el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block" }, root);
    TX(svg, 40, 54, "UNITER: UNiversal Image-TExt Representation Learning", { "font-size": 18, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Yen-Chun Chen, Linjie Li, Licheng Yu, et al. · Microsoft Dynamics 365 AI Research · ECCV 2020", { "font-size": 17, fill: C.sub });

    var scenes = STEPS.map(function (s) {
      var g = S("g", {}, svg);
      var built = s.build(g);
      g.setAttribute("opacity", 0);
      return { g: g, s: s, built: built };
    });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, STEPS[0].footer, { "font-size": 16, fill: C.dim });

    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    bar.setAttribute("style", "display:flex;align-items:center;gap:10px;padding:10px 14px;background:#0a0e12;border-top:1px solid " + C.line + ";font:14px system-ui,sans-serif;color:" + C.sub);
    function btn(txt, fn) {
      var b = document.createElement("button");
      b.textContent = txt;
      b.setAttribute("style", "background:" + C.grey + ";color:" + C.ink + ";border:0;border-radius:8px;padding:6px 14px;font:600 13px system-ui,sans-serif;cursor:pointer");
      b.onclick = fn;
      return b;
    }
    var bPlay = btn("Play", function () { playing = !playing; bPlay.textContent = playing ? "Pause" : "Play"; });
    var bPrev = btn("Prev", function () { go(idx - 1); });
    var bNext = btn("Next", function () { go(idx + 1); });
    var capTx = document.createElement("div");
    capTx.setAttribute("style", "flex:1;min-width:0;font-size:12.5px;line-height:1.35;max-height:3.9em;overflow:auto");
    var indTx = document.createElement("div");
    indTx.setAttribute("style", "font-variant-numeric:tabular-nums;white-space:nowrap");
    bar.appendChild(bPrev); bar.appendChild(bPlay); bar.appendChild(bNext); bar.appendChild(capTx); bar.appendChild(indTx);
    root.appendChild(bar);

    var idx = 0, t = 0, playing = false, last = null, raf = null;
    function go(i) {
      idx = clamp(i, 0, scenes.length - 1);
      t = 0;
      render(1);
    }
    function render(p) {
      for (var i = 0; i < scenes.length; i++) {
        var sc = scenes[i];
        var on = i === idx;
        sc.g.setAttribute("opacity", on ? 1 : 0);
        if (on) {
          if (sc.built && sc.built.update) sc.built.update(p);
          capTx.textContent = sc.s.caption;
          footerTx.textContent = sc.s.footer;
          indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
        }
      }
    }
    function tick(ts) {
      raf = null;
      if (last == null) last = ts;
      var dt = ts - last; last = ts;
      if (playing) {
        t += dt;
        if (t >= DUR + HOLD) {
          if (idx < scenes.length - 1) { idx++; t = 0; }
          else { t = DUR; playing = false; bPlay.textContent = "Play"; }
        }
      }
      render(clamp(t / DUR, 0, 1));
      if (playing) raf = requestAnimationFrame(tick);
    }
    function play() {
      if (raf == null) { last = null; raf = requestAnimationFrame(tick); }
    }
    bPlay.onclick = function () {
      playing = !playing;
      bPlay.textContent = playing ? "Pause" : "Play";
      if (playing) play();
    };

    var m = location.search.match(/[?&]step=(\d+)/);
    if (m) { idx = clamp(parseInt(m[1], 10) - 1, 0, scenes.length - 1); t = 0; }
    render(1);

    el._pwaDestroy = function () {
      if (raf != null) cancelAnimationFrame(raf);
      raf = null;
      if (el.firstChild) el.removeChild(el.firstChild);
      el._pwaDestroy = null;
    };
  }

  window.PaperAnim = { mount: mount };
})();