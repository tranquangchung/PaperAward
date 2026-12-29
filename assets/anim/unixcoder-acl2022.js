/* Guo et al. (ACL 2022, arXiv 2203.03850) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/unixcoder-acl2022.js"></script>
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
  function box(parent, x, y, w, h, color, label, fs) {
    var r = S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#141b23", stroke: color, "stroke-width": 1.6 }, parent);
    if (label) TX(parent, x + w / 2, y + h / 2 + (fs || 15) * 0.35, label,
      { "font-size": fs || 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
    return r;
  }
  function arrow(parent, x1, y1, x2, y2, color) {
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": 1.8 }, parent);
    var ang = Math.atan2(y2 - y1, x2 - x1), a1 = ang + 2.6, a2 = ang - 2.6;
    S("line", { x1: x2, y1: y2, x2: x2 + 8 * Math.cos(a1), y2: y2 + 8 * Math.sin(a1), stroke: color || C.dim, "stroke-width": 1.8 }, parent);
    S("line", { x1: x2, y1: y2, x2: x2 + 8 * Math.cos(a2), y2: y2 + 8 * Math.sin(a2), stroke: color || C.dim, "stroke-width": 1.8 }, parent);
  }

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", violet: "#c084fc"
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
  /* ============ scene 1 — the three attention masks ============ */
  function maskGrid(g, x, y, n, cell, allow) {
    var cells = [], i, j;
    for (i = 0; i < n; i++) {
      cells.push([]);
      for (j = 0; j < n; j++) {
        var ok = allow(i, j);
        var r = S("rect", { x: x + j * cell, y: y + i * cell, width: cell - 2, height: cell - 2,
          fill: ok ? C.teal : C.red, opacity: ok ? 0.75 : 0.22 }, g);
        cells[i].push(r);
      }
    }
    return cells;
  }

  step("One mask picks the mode: bidirectional, causal, or source+target",
    "M entries: 0 = attend, -inf = block; the prefix token selects which grid runs",
    function (g) {
      var n = 8, cell = 24;
      var enc = maskGrid(g, 70, 150, n, cell, function () { return true; });
      var dec = maskGrid(g, 380, 150, n, cell, function (i, j) { return j <= i; });
      var e2d = maskGrid(g, 690, 150, n, cell, function (i, j) { return i < 4 ? j < 4 : j <= i; });
      TX(g, 70, 128, "[Enc]  all zeros", { fill: C.teal, "font-size": 18, "font-weight": 700 });
      TX(g, 380, 128, "[Dec]  upper triangle blocked", { fill: C.orange, "font-size": 18, "font-weight": 700 });
      TX(g, 690, 128, "[E2D]  src bidir + tgt causal", { fill: C.blue, "font-size": 18, "font-weight": 700 });
      var notes = [
        TX(g, 70, 372, "every position sees every position", { fill: C.sub, "font-size": 14 }),
        TX(g, 380, 372, "token i sees only tokens <= i", { fill: C.sub, "font-size": 14 }),
        TX(g, 690, 372, "source rows see source only;", { fill: C.sub, "font-size": 14 }),
        TX(g, 690, 392, "target rows see source + past", { fill: C.sub, "font-size": 14 })
      ];
      var all = [];
      [enc, dec, e2d].forEach(function (grid) {
        grid.forEach(function (row) { row.forEach(function (r) { all.push(r); }); });
      });
      return {
        update: function (t) {
          var e = ease(t), k = Math.floor(e * all.length);
          all.forEach(function (r, i) { r.setAttribute("opacity", i < k ? (r.getAttribute("fill") === C.teal ? 0.75 : 0.22) : 0.06); });
          notes.forEach(function (x, i) { x.setAttribute("opacity", clamp(e * 6 - i - 2, 0, 1)); });
        }
      };
    });

  /* ============ scene 2 — bijective AST flattening ============ */
  function nodeBox(g, x, y, w, label, internal) {
    var r = S("rect", { x: x - w / 2, y: y - 14, width: w, height: 28, rx: 6,
      fill: "none", stroke: internal ? C.teal : C.orange, "stroke-width": 1.6 }, g);
    TX(g, x, y + 5, label, { fill: internal ? C.teal : C.orange, "font-size": 14, "text-anchor": "middle" });
    return r;
  }
  function edge(g, x0, y0, x1, y1) {
    return S("line", { x1: x0, y1: y0, x2: x1, y2: y1, stroke: C.line, "stroke-width": 1.4 }, g);
  }

  step("Flatten the AST: leaves keep names, internals get ::left / ::right",
    "The mapping is a bijection (Appendix A), so the tree can always be rebuilt",
    function (g) {
      var e1 = edge(g, 200, 124, 120, 176), e2 = edge(g, 200, 124, 200, 176), e3 = edge(g, 200, 124, 268, 176), e4 = edge(g, 200, 124, 340, 176);
      var e5 = edge(g, 200, 204, 200, 256), e6 = edge(g, 200, 204, 260, 256);
      var edges = [e1, e2, e3, e4, e5, e6];
      var ns = [nodeBox(g, 200, 110, 110, "function_def", true), nodeBox(g, 120, 190, 50, "def", false),
        nodeBox(g, 200, 190, 100, "parameters", true), nodeBox(g, 268, 190, 30, ":", false), nodeBox(g, 340, 190, 70, "block", true),
        nodeBox(g, 200, 270, 40, "(", false), nodeBox(g, 260, 270, 60, "data", false)];
      TX(g, 70, 330, "green = internal node, orange = leaf", { fill: C.sub, "font-size": 14 });
      var chips = [["function_def::left", 1], ["def", 0], ["parameters::left", 1], ["(", 0], ["data", 0], [")", 0], ["parameters::right", 1], [":", 0], ["block::left", 1], ["...", 0]];
      var chipEls = [], x = 430, y = 130;
      chips.forEach(function (c) {
        var w = c[0].length * 8 + 16;
        if (x + w > 940) { x = 430; y += 44; }
        var r = S("rect", { x: x, y: y, width: w, height: 30, rx: 6, fill: "none",
          stroke: c[1] ? C.teal : C.orange, "stroke-width": 1.4 }, g);
        var t = TX(g, x + w / 2, y + 20, c[0], { fill: c[1] ? C.teal : C.orange, "font-size": 13, "text-anchor": "middle" });
        chipEls.push(r, t);
        x += w + 8;
      });
      TX(g, 430, 100, "token sequence (one per node)", { fill: C.sub, "font-size": 14 });
      arrow(g, 380, 200, 420, 200, C.line);
      return {
        update: function (t) {
          var e = ease(t);
          edges.forEach(function (r, i) { r.setAttribute("opacity", clamp(e * 8 - i, 0, 1)); });
          ns.forEach(function (r, i) { r.setAttribute("opacity", clamp(e * 8 - i - 1, 0, 1)); });
          chipEls.forEach(function (r, i) { r.setAttribute("opacity", clamp(e * 22 - i - 2, 0, 1)); });
        }
      };
    });

  /* ============ scene 3 — one input sequence, shared weights ============ */
  step("One sequence: prefix + comment + flattened AST into shared weights",
    "12 layers, 768 hidden, 12 heads; the mask M is the only change to attention",
    function (g) {
      var p = S("rect", { x: 60, y: 96, width: 70, height: 34, rx: 6, fill: "none", stroke: C.violet, "stroke-width": 1.6 }, g);
      var pt = TX(g, 95, 118, "[Enc]", { fill: C.violet, "font-size": 15, "text-anchor": "middle" });
      var cm = S("rect", { x: 140, y: 96, width: 330, height: 34, rx: 6, fill: "none", stroke: C.orange, "stroke-width": 1.6 }, g);
      var ct = TX(g, 305, 118, "Return the sample arithmetic mean of data", { fill: C.orange, "font-size": 14, "text-anchor": "middle" });
      var ast = S("rect", { x: 480, y: 96, width: 420, height: 34, rx: 6, fill: "none", stroke: C.teal, "stroke-width": 1.6 }, g);
      var at = TX(g, 690, 118, "function_def::left def parameters::left ( data ) ...", { fill: C.teal, "font-size": 13, "text-anchor": "middle" });
      var inputs = [p, pt, cm, ct, ast, at];
      arrow(g, 480, 140, 480, 176, C.line);
      box(g, 300, 180, 360, 66, C.line, "shared Transformer — 12 layers");
      TX(g, 480, 415, "768 hidden · 12 heads · one weight set", { fill: C.sub, "font-size": 15, "text-anchor": "middle" });
      arrow(g, 380, 250, 190, 306, C.teal);
      arrow(g, 480, 250, 480, 306, C.blue);
      arrow(g, 580, 250, 770, 306, C.violet);
      var m1 = box(g, 90, 310, 200, 54, C.teal, "understanding");
      var m2 = box(g, 380, 310, 200, 54, C.blue, "completion");
      var m3 = box(g, 670, 310, 200, 54, C.violet, "summarization / gen.");
      var modes = [m1, m2, m3];
      TX(g, 90, 386, "[Enc] search, clone detection", { fill: C.sub, "font-size": 13 });
      TX(g, 380, 386, "[Dec] code completion", { fill: C.sub, "font-size": 13 });
      TX(g, 670, 386, "[E2D] summary, generation", { fill: C.sub, "font-size": 13 });
      return {
        update: function (t) {
          var e = ease(t);
          inputs.forEach(function (r, i) { r.setAttribute("opacity", clamp(e * 6 - i * 0.6, 0, 1)); });
          modes.forEach(function (r, i) { r.setAttribute("opacity", clamp(e * 4 - i - 1.5, 0, 1)); });
        }
      };
    });
  /* ============ scene 4 — the five pre-training losses ============ */
  step("Five losses train one parameter set: MLM, ULM, DNS, MCL, CMG",
    "Stage 1: MLM/ULM/DNS on C4 then 4.1M unimodal code; MCL/CMG on 2.3M comment pairs",
    function (g) {
      var cards = [
        ["MLM · encoder", ["loss = -Σ log p(x_i |", "      X_mask)"], C.teal],
        ["ULM · decoder", ["loss = -Σ log p(x_i |", "      x_<i)"], C.blue],
        ["DNS · enc-dec", ["loss = -Σ log p(y_i |", "  X_mask, y_<i)"], C.orange],
        ["MCL · contrastive", ["pull cos(h_i, h_i+)/τ,", "push batch negatives"], C.violet],
        ["CMG · cross-modal", ["loss = -Σ log p(w_i |", "      X, w_<i)"], C.teal]
      ];
      var els = [];
      cards.forEach(function (c, i) {
        var x = 40 + i * 180, y = 150;
        els.push(box(g, x, y, 168, 150, C.line, ""));
        els.push(TX(g, x + 84, y + 34, c[0], { fill: c[2], "font-size": 16, "font-weight": 700, "text-anchor": "middle" }));
        els.push(TX(g, x + 12, y + 78, c[1][0], { fill: C.ink, "font-size": 13 }));
        els.push(TX(g, x + 12, y + 100, c[1][1], { fill: C.ink, "font-size": 13 }));
      });
      TX(g, 40, 350, "MLM masks 15% of tokens (80% [MASK], 10% random, 10% kept); DNS masks spans of 1..2l-1", { fill: C.sub, "font-size": 14 });
      TX(g, 40, 374, "tokens (r=0.15, l=5) and copies them as [MASKk]; CMG swaps code and comment roles 50%.", { fill: C.sub, "font-size": 14 });
      TX(g, 40, 398, "MCL positives come from two hidden-dropout masks of the same input (Fig. 3).", { fill: C.sub, "font-size": 14 });
      return {
        update: function (t) {
          var e = ease(t), k = Math.floor(e * 5);
          els.forEach(function (r, i) { r.setAttribute("opacity", Math.floor(i / 4) < k ? 1 : 0.08); });
        }
      };
    });

  /* ============ scene 5 — zero-shot ablation bars ============ */
  step("Zero-shot cross-language MAP: contrastive learning is the biggest lever",
    "CodeNet ruby/python/java, 4,053 problems; dropping MCL costs 6.7 MAP points",
    function (g) {
      var rows = [
        ["UniXcoder", 20.45, C.teal],
        ["w/o cross-gen", 18.03, C.blue],
        ["w/o contras", 13.73, C.orange],
        ["w/o comment", 12.81, C.violet],
        ["GraphCodeBERT", 9.17, C.dim]
      ];
      var bars = [], vals = [];
      rows.forEach(function (r, i) {
        var y = 124 + i * 64;
        TX(g, 60, y + 22, r[0], { fill: C.ink, "font-size": 15, "font-weight": 600 });
        bars.push(S("rect", { x: 250, y: y, width: 0, height: 30, rx: 4, fill: r[2], opacity: 0.85 }, g));
        vals.push(TX(g, 258, y + 21, r[1].toFixed(2), { fill: r[2], "font-size": 15, "font-weight": 700 }));
      });
      TX(g, 250, 104, "mean average precision (%) — query language -> target language, unseen pairs", { fill: C.sub, "font-size": 14 });
      return {
        update: function (t) {
          var e = ease(t);
          rows.forEach(function (r, i) {
            var w = 620 * (r[1] / 20.45) * e;
            bars[i].setAttribute("width", Math.max(0, w));
            vals[i].setAttribute("x", 258 + w);
            vals[i].setAttribute("opacity", e > 0.5 ? 1 : 0);
          });
        }
      };
    });

  /* ============ scene 6 — headline numbers ============ */
  step("Headline numbers: best on search, completion, and clone detection",
    "Tables 1 and 4; the ablation rows show which ingredient buys which points",
    function (g) {
      TX(g, 480, 120, "One checkpoint, three modes, ten benchmarks", { fill: C.ink, "font-size": 28, "font-weight": 800, "text-anchor": "middle" });
      TX(g, 480, 160, "understanding · generation · completion · zero-shot search", { fill: C.sub, "font-size": 16, "text-anchor": "middle" });
      TX(g, 480, 230, "vs CodeT5-base / GraphCodeBERT / CodeBERT (Tables 1-4)", { fill: C.dim, "font-size": 14, "text-anchor": "middle" });
      var cnt = makeCounters(g, [
        { x: 170, c: C.teal, label: "zero-shot MAP (overall)" },
        { x: 480, c: C.blue, label: "PY150 EM" },
        { x: 790, c: C.orange, label: "POJ-104 MAP@R" }
      ]);
      return {
        update: function (t) {
          cnt.set(t > 0.5 ? ["20.45", "43.12", "90.52"] : ["", "", ""]);
        }
      };
    });  /* ============ mount ============ */
  var DUR = 2600, HOLD = 500; /* ms per step, pause between steps */

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "UniXcoder: one model, three masks", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "One shared-parameter Transformer reads code, comments, and flattened ASTs under three attention masks.",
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