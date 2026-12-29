/* Transformer Feed-Forward Layers Are Key-Value Memories (EMNLP 2020)
 * Animated explainer for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/geva-emnlp2020.js"></script>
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
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  function seg(t, a, b) { return ease(clamp((t - a) / (b - a), 0, 1)); }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function heading(g, str) { TX(g, 480, 118, str, { fill: C.ink, "font-size": 17, "font-weight": "600", "text-anchor": "middle", "font-family": "system-ui, sans-serif" }); }

  /* rounded chip with centered label */
  function chip(g, cx, cy, w, h, label, col, fs) {
    var grp = S("g", null, g);
    S("rect", { x: cx - w / 2, y: cy - h / 2, width: w, height: h, rx: h / 2,
      fill: "none", stroke: col, "stroke-width": 1.6 }, grp);
    TX(grp, cx, cy + (fs || 14) * 0.36, label, { "font-size": fs || 14, fill: col,
      "text-anchor": "middle", "font-weight": "600" });
    return grp;
  }

  /* panel with title inside a rounded rect */
  function panel(g, x, y, w, h, title, col) {
    var grp = S("g", null, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: 12, fill: "#131a22",
      stroke: col, "stroke-width": 1.6 }, grp);
    TX(grp, x + w / 2, y + 26, title, { "font-size": 16, "font-weight": "700",
      fill: col, "text-anchor": "middle" });
    return grp;
  }

  /* arrow with marker */
  function arrow(g, x1, y1, x2, y2, col, dash) {
    var a = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col || C.dim,
      "stroke-width": 2.2, "marker-end": "url(#pwaArr)" }, g);
    if (dash) a.setAttribute("stroke-dasharray", dash);
    return a;
  }

  /* horizontal bar; width animates via set(frac) */
  function hbar(g, x, y, wFull, h, col) {
    var r = S("rect", { x: x, y: y, width: 0, height: h, rx: 4, fill: col }, g);
    return { el: r, set: function (frac) { r.setAttribute("width", Math.max(0, wFull * clamp(frac, 0, 1))); } };
  }

  /* ============ step 1 - FFN layer is a key-value memory ============ */
  step("A feed-forward layer is 4,096 memories. The input activates keys by similarity; the matched values, distributions over the vocabulary, are summed into the output.",
    "FF(x) = sum_i  f(x·k_i) · v_i   with 65,536 keys/values per model (16 layers x 4,096).",
    function (g) {
      heading(g, "One memory = one key vector + one value vector");
      /* input chip */
      var xIn = chip(g, 120, 250, 150, 46, "hidden state x", C.blue, 15);
      /* memory bank */
      var bank = panel(g, 320, 150, 280, 240, "memory bank: 4,096 slots", C.line);
      var mRows = [];
      var labels = [["k_1 → v_1", C.teal], ["k_2 → v_2", C.orange], ["k_3 → v_3", C.red], ["…", C.dim], ["k_4096 → v_4096", C.teal]];
      labels.forEach(function (r, i) {
        var grp = S("g", { opacity: 0 }, bank);
        var y = 217 + i * 36;
        S("rect", { x: 346, y: y - 17, width: 8, height: 24, rx: 3, fill: r[1] }, grp);
        TX(grp, 368, y, r[0], { "font-size": i === 4 ? 13 : 15, "font-weight": "600", fill: C.ink });
        TX(grp, 574, y, "key · value", { "font-size": 12, fill: C.dim, "text-anchor": "end" });
        mRows.push(grp);
      });
      /* similarity stage */
      var sim = chip(g, 690, 185, 150, 44, "x · k_i  (match)", C.orange, 15);
      var coef = chip(g, 690, 255, 170, 44, "activation f(x·k_i)", C.blue, 14);
      /* output */
      var out = panel(g, 640, 320, 280, 100, "FF output", C.teal);
      TX(out, 780, 384, "sum of matched values", { "font-size": 15, "font-weight": "600", fill: C.teal, "text-anchor": "middle" });
      TX(out, 780, 404, "= prediction signal for next token", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      var a1 = arrow(g, 196, 250, 316, 250, C.dim);
      var a2 = arrow(g, 600, 200, 612, 188, C.dim);
      var a3 = arrow(g, 690, 208, 690, 231, C.dim);
      var a4 = arrow(g, 600, 300, 640, 330, C.dim);
      var note = TX(g, 480, 470, "Keys are tuned to fire on patterns in the input; values carry what to predict when they fire.",
        { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      note.setAttribute("opacity", 0);
      return {
        update: function (t) {
          xIn.setAttribute("opacity", 0.4 + 0.6 * seg(t, 0, 0.15));
          mRows.forEach(function (grp, i) { grp.setAttribute("opacity", seg(t, 0.1 + i * 0.06, 0.22 + i * 0.06)); });
          sim.setAttribute("opacity", seg(t, 0.42, 0.55));
          coef.setAttribute("opacity", seg(t, 0.55, 0.68));
          out.setAttribute("opacity", seg(t, 0.66, 0.8));
          a1.setAttribute("opacity", seg(t, 0.18, 0.3));
          a2.setAttribute("opacity", seg(t, 0.4, 0.52));
          a3.setAttribute("opacity", seg(t, 0.52, 0.62));
          a4.setAttribute("opacity", seg(t, 0.62, 0.74));
          note.setAttribute("opacity", seg(t, 0.78, 0.9));
        }
      };
    });

  /* ============ step 2 - keys are interpretable patterns ============ */
  step("Annotators read each key and describe the pattern it fires on. Shallow layers catch surface forms; deep layers catch semantics. Only 10 of 4,096 keys per layer get a description.",
    "65–80% of analyzed keys are describable; average 3.6 patterns per key; agreement across annotators is high.",
    function (g) {
      heading(g, "Reading the keys: 10 per layer, all 16 layers analyzed");
      /* layer axis */
      var ax = S("g", null, g);
      S("line", { x1: 80, y1: 300, x2: 880, y2: 300, stroke: C.line, "stroke-width": 2 }, ax);
      TX(ax, 80, 330, "layer 1", { "font-size": 13, fill: C.dim });
      TX(ax, 880, 330, "layer 16", { "font-size": 13, fill: C.dim, "text-anchor": "end" });
      /* vertical bars: share of describable keys, rising with depth (illustrative) */
      var bars = [];
      for (var i = 0; i < 8; i++) {
        var frac = lerp(0.45, 0.95, i / 7);
        var full = 14 + frac * 110;
        var r = S("rect", { x: 100 + i * 100, y: 286, width: 56, height: 2, rx: 4,
          fill: i < 4 ? C.orange : C.teal }, g);
        bars.push({ r: r, base: 300, full: full });
      }
      var zoneA = TX(g, 270, 150, "shallow: surface patterns", { "font-size": 15, "font-weight": "600", fill: C.orange, "text-anchor": "middle" });
      var zoneB = TX(g, 690, 150, "deep: semantic patterns", { "font-size": 15, "font-weight": "600", fill: C.teal, "text-anchor": "middle" });
      /* example keys */
      var exA = chip(g, 270, 380, 300, 40, "e.g.  'each' fires on 'each'", C.orange, 14);
      var exB = chip(g, 690, 380, 340, 40, "e.g.  NER key fires on location names", C.teal, 14);
      var stat = TX(g, 480, 445, "keys fire on single words, multi-word spans, syntax, or whole-world knowledge",
        { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      zoneA.setAttribute("opacity", 0); zoneB.setAttribute("opacity", 0);
      exA.setAttribute("opacity", 0); exB.setAttribute("opacity", 0);
      stat.setAttribute("opacity", 0);
      return {
        update: function (t) {
          bars.forEach(function (o, i) {
            var hh = Math.max(2, o.full * seg(t, 0.05 + i * 0.05, 0.2 + i * 0.05));
            o.r.setAttribute("height", hh);
            o.r.setAttribute("y", o.base - hh);
          });
          zoneA.setAttribute("opacity", seg(t, 0.35, 0.5));
          zoneB.setAttribute("opacity", seg(t, 0.5, 0.65));
          exA.setAttribute("opacity", seg(t, 0.55, 0.7));
          exB.setAttribute("opacity", seg(t, 0.68, 0.82));
          stat.setAttribute("opacity", seg(t, 0.82, 0.95));
        }
      };
    });

  /* ============ step 3 - values are vocabulary distributions ============ */
  step("Each value vector is projected into a distribution over the ~28k vocabulary. In deep layers that distribution often names the very token the memory fired for - the model 'agrees' with itself.",
    "Agreement rate: 0.0004% by chance; 3.5% in layer 16 - deep memories predict the token that triggered them.",
    function (g) {
      heading(g, "Values = predictions over the vocabulary");
      /* left: one memory firing */
      var pL = panel(g, 40, 150, 400, 300, "A deep-layer memory fires", C.line);
      var kRow = S("g", { opacity: 0 }, pL);
      S("rect", { x: 70, y: 196, width: 10, height: 24, rx: 3, fill: C.teal }, kRow);
      TX(kRow, 90, 213, "key: pattern 'each' detected", { "font-size": 15, "font-weight": "600", fill: C.ink });
      var vRow = S("g", { opacity: 0 }, pL);
      S("rect", { x: 70, y: 232, width: 10, height: 24, rx: 3, fill: C.orange }, vRow);
      TX(vRow, 90, 249, "value v_i → logits over 28k words", { "font-size": 15, "font-weight": "600", fill: C.ink });
      /* vocab distribution */
      var words = [["each", 0.82, C.teal], ["one", 0.10, C.blue], ["the", 0.06, C.blue], ["other", 0.02, C.blue]];
      var wBars = [];
      words.forEach(function (w, i) {
        var y = 272 + i * 36;
        TX(pL, 70, y + 13, w[0], { "font-size": 15, "font-weight": "600", fill: w[2] });
        var b = hbar(pL, 125, y, 230, 16, w[2]);
        wBars.push({ b: b, f: w[1] });
      });
      var agree = S("g", { opacity: 0 }, pL);
      TX(agree, 240, 416, "agreement: value's top word", { "font-size": 13, "font-weight": "700", fill: C.teal, "text-anchor": "middle" });
      TX(agree, 240, 436, "= the token that fired the key", { "font-size": 13, "font-weight": "700", fill: C.teal, "text-anchor": "middle" });
      /* right: agreement growth (horizontal bars per layer) */
      var pR = panel(g, 500, 150, 420, 300, "Agreement grows with depth", C.line);
      var layers = ["L1", "L4", "L8", "L12", "L16"];
      var fr = [0.02, 0.08, 0.22, 0.6, 1.0];
      var pct = ["", "", "", "", "3.5%"];
      var aBars = [];
      layers.forEach(function (L, i) {
        var y = 210 + i * 42;
        TX(pR, 520, y + 15, L, { "font-size": 14, "font-weight": "600", fill: i === 4 ? C.teal : C.sub });
        var b = hbar(pR, 562, y, 270, 20, i === 4 ? C.teal : C.blue);
        var lab = TX(pR, 845, y + 15, pct[i], { "font-size": 14, "font-weight": "700", fill: C.teal });
        aBars.push({ b: b, f: fr[i], lab: lab });
      });
      var chance = S("g", { opacity: 0 }, pR);
      TX(chance, 710, 436, "chance level: 0.0004%", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      return {
        update: function (t) {
          kRow.setAttribute("opacity", seg(t, 0, 0.12));
          vRow.setAttribute("opacity", seg(t, 0.1, 0.22));
          wBars.forEach(function (o, i) { o.b.set(o.f * seg(t, 0.2 + i * 0.06, 0.34 + i * 0.06)); });
          agree.setAttribute("opacity", seg(t, 0.48, 0.62));
          aBars.forEach(function (o, i) {
            var s = seg(t, 0.15 + i * 0.08, 0.3 + i * 0.08);
            o.b.set(o.f * s);
            o.lab.setAttribute("opacity", s);
          });
          chance.setAttribute("opacity", seg(t, 0.6, 0.75));
        }
      };
    });

  /* ============ step 4 - outputs compose bottom-up ============ */
  step("Only 10-50% of memories fire on a typical input, and their outputs compose into the final prediction. Tracing 4,000 prefixes shows most next-token choices are decided by the joint output of several layers.",
    "Composition test: switch off the active memories; in >=68% of cases the top token changes - memories act jointly.",
    function (g) {
      heading(g, "Many memories fire, and their outputs add up");
      /* layer stack with active fractions */
      var pL = panel(g, 40, 150, 420, 300, "Active memories per layer", C.line);
      var rows = [["L1-9  shallow", 0.12, C.orange], ["L10-16 deep", 0.45, C.teal]];
      rows.forEach(function (r, i) {
        var y = 220 + i * 70;
        TX(pL, 64, y - 8, r[0], { "font-size": 15, "font-weight": "600", fill: C.ink });
        var b = hbar(pL, 64, y + 4, 360, 20, r[2]);
        TX(pL, 340, y - 8, i === 0 ? "10-25%" : "25-50%", { "font-size": 14, "font-weight": "700", fill: r[2] });
        if (i === 0) rows[0].bar = b, rows[0].f = r[1];
        else rows[1].bar = b, rows[1].f = r[1];
      });
      var note = S("g", { opacity: 0 }, pL);
      TX(note, 250, 380, "per token, per layer: a minority of the", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      TX(note, 250, 400, "4,096 memories is active", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      /* composition test */
      var pR = panel(g, 500, 150, 420, 300, "Composition test (4,000 prefixes)", C.line);
      var full = S("g", null, pR);
      TX(full, 710, 216, "full model → top token", { "font-size": 15, "font-weight": "600", fill: C.ink, "text-anchor": "middle" });
      var tok = chip(pR, 710, 252, 190, 44, "'each' → 'one'", C.teal, 16);
      var ab = S("g", { opacity: 0 }, pR);
      arrow(pR, 710, 276, 710, 300, C.dim, "5 4");
      TX(ab, 710, 318, "switch off all active memories", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      var tok2 = chip(ab, 710, 352, 276, 44, "prediction collapses / changes", C.red, 15);
      var res = S("g", { opacity: 0 }, pR);
      S("rect", { x: 530, y: 388, width: 360, height: 20, rx: 4, fill: "none", stroke: C.teal, "stroke-width": 1.6 }, res);
      var fill = S("rect", { x: 532, y: 390, width: 0, height: 16, rx: 3, fill: C.teal, opacity: 0.85 }, res);
      TX(res, 710, 432, "top token changed in >=68% of cases", { "font-size": 15, "font-weight": "700", fill: C.teal, "text-anchor": "middle" });
      return {
        update: function (t) {
          rows.forEach(function (r) { if (r.bar) r.bar.set(r.f * seg(t, 0.05, 0.25)); });
          note.setAttribute("opacity", seg(t, 0.25, 0.4));
          tok.setAttribute("opacity", seg(t, 0.4, 0.55));
          ab.setAttribute("opacity", seg(t, 0.55, 0.7));
          res.setAttribute("opacity", seg(t, 0.7, 0.82));
          fill.setAttribute("width", 356 * 0.68 * seg(t, 0.72, 0.9));
        }
      };
    });

  /* ============ step 5 - residual connections refine ============ */
  step("The final prediction is not the last layer alone. Residual connections let every layer's memories keep contributing, and deep layers can veto or compromise shallow guesses.",
    "About 1/3 of tokens are already decided by shallow layers; residual match rises 3% -> 86% from layer 1 to 16 (Figure 9).",
    function (g) {
      heading(g, "Residual connections: a pipeline of partial decisions");
      /* horizontal stack of layers with growing confidence */
      var n = 7;
      var lab = ["L1", "L3", "L5", "L8", "L10", "L13", "L16"];
      var conf = [0.15, 0.25, 0.35, 0.5, 0.65, 0.8, 1.0];
      var cells = [];
      for (var i = 0; i < n; i++) {
        var x = 70 + i * 100;
        var grp = S("g", { opacity: 0 }, g);
        S("rect", { x: x, y: 200, width: 88, height: 64, rx: 10, fill: "#131a22",
          stroke: i < 3 ? C.orange : C.teal, "stroke-width": 1.6 }, grp);
        TX(grp, x + 44, 226, lab[i], { "font-size": 15, "font-weight": "700",
          fill: i < 3 ? C.orange : C.teal, "text-anchor": "middle" });
        TX(grp, x + 44, 248, Math.round(conf[i] * 100) + "%", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
        cells.push(grp);
      }
      var resLine = S("path", { d: "M70 300 H900", fill: "none", stroke: C.blue, "stroke-width": 2.5 }, g);
      TX(g, 480, 326, "residual stream: each layer adds its memories to the running sum",
        { "font-size": 14, fill: C.blue, "text-anchor": "middle" });
      var early = S("g", { opacity: 0 }, g);
      TX(early, 230, 170, "~1/3 decided early", { "font-size": 15, "font-weight": "700", fill: C.orange, "text-anchor": "middle" });
      var veto = S("g", { opacity: 0 }, g);
      TX(veto, 700, 170, "deep layers: refine or veto", { "font-size": 15, "font-weight": "700", fill: C.teal, "text-anchor": "middle" });
      var out = chip(g, 840, 232, 140, 50, "final logits", C.ink, 16);
      var m = TX(g, 480, 400, "residual prediction match: 3% at L1 → 86% at L16",
        { "font-size": 15, "font-weight": "600", fill: C.ink, "text-anchor": "middle" });
      return {
        update: function (t) {
          cells.forEach(function (grp, i) { grp.setAttribute("opacity", seg(t, 0.05 + i * 0.07, 0.16 + i * 0.07)); });
          resLine.setAttribute("opacity", seg(t, 0.5, 0.65));
          early.setAttribute("opacity", seg(t, 0.6, 0.72));
          veto.setAttribute("opacity", seg(t, 0.7, 0.82));
          out.setAttribute("opacity", seg(t, 0.78, 0.9));
          m.setAttribute("opacity", seg(t, 0.85, 0.97));
        }
      };
    });

  /* ---------- mount ---------- */
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    var defs = S("defs", null, svg);
    var mk = S("marker", { id: "pwaArr", viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse" }, defs);
    S("path", { d: "M0 0 L10 5 L0 10 z", fill: C.dim }, mk);
    TX(svg, 40, 54, "Feed-Forward Layers Are Key-Value Memories", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Geva et al., EMNLP 2020 - 65,536 interpretable memories; values predict vocabulary distributions.",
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