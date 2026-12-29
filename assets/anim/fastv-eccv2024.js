/* fastv-eccv2024 — animated explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/matchnet-neurips2016.js.
 * Usage: <script src="assets/anim/fastv-eccv2024.js"></script>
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

  /* ============ scene 1 - the token budget: images dominate the input ============ */
  step("A 336x336 image becomes 576 visual tokens - on average 64% of the whole LLM input, re-processed for every generated token.",
        "Sec. 3 · token types and counts", function (g) {
      TX(g, 60, 128, "ONE LVLM INPUT SEQUENCE", { "font-size": 13, "font-weight": 700, fill: C.dim, opacity: 0 });
      var groups = [
        { n: 4, c: C.red, lab: "sys · 35" },
        { n: 24, c: C.blue, lab: "img · 576" },
        { n: 8, c: C.teal, lab: "ins · 135" },
        { n: 9, c: C.purple, lab: "out · 150" }
      ];
      var x = 48, gi, i;
      for (gi = 0; gi < groups.length; gi++) {
        var gx = x;
        for (i = 0; i < groups[gi].n; i++) {
          S("rect", { x: x, y: 146, width: 15, height: 34, rx: 3, fill: groups[gi].c, opacity: 0 }, g);
          x += 19;
        }
        TX(g, gx + groups[gi].n * 19 / 2 - 9, 206, groups[gi].lab, { "font-size": 14, fill: groups[gi].c, "text-anchor": "middle", opacity: 0 });
        x += 26;
      }
      S("rect", { x: 105, y: 138, width: 452, height: 50, rx: 8, fill: "none", stroke: C.blue, "stroke-width": 2, "stroke-dasharray": "5 4", opacity: 0 }, g);
      TX(g, 330, 236, "image tokens = 64% of the input (avg)", { "font-size": 16, "font-weight": 700, fill: C.blue, "text-anchor": "middle", opacity: 0 });
      S("rect", { x: 60, y: 268, width: 810, height: 96, rx: 10, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 80, 298, "Every generated token re-reads the whole sequence, so the 576 image tokens", { "font-size": 15, fill: C.ink, opacity: 0 });
      TX(g, 80, 320, "are re-processed once per output token - at every one of the 32 layers.", { "font-size": 15, fill: C.ink, opacity: 0 });
      TX(g, 80, 348, "A video is worse: 8 frames → 2048 image tokens in Video-LLaVA.", { "font-size": 15, fill: C.sub, opacity: 0 });
      S("rect", { x: 60, y: 384, width: 810, height: 56, rx: 10, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 80, 418, "Attention and FFN cost grow with sequence length → image tokens drive inference cost.", { "font-size": 15, fill: C.orange, opacity: 0 });
      return { update: fadeAll(g) };
    });

  /* ============ scene 2 - the surprise: image tokens get starved of attention ============ */
  step("Measured over 1000 samples: after layer 2, each image token gets on average 0.21% of the system prompt's attention score.",
        "Fig. 3 · attention allocation λ and efficiency ε", function (g) {
      function panel(x0, title, rows) {
        S("rect", { x: x0, y: 116, width: 400, height: 236, rx: 10, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
        TX(g, x0 + 200, 144, title, { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
        for (var i = 0; i < rows.length; i++) {
          var y = 168 + i * 44, v = rows[i][1];
          TX(g, x0 + 20, y + 15, rows[i][0], { "font-size": 14, fill: C.sub, opacity: 0 });
          var w = 40 + 50 * Math.log10(1 + v);
          S("rect", { x: x0 + 150, y: y, width: w, height: 22, rx: 4, fill: rows[i][2], opacity: 0 }, g);
          TX(g, x0 + 158 + w, y + 16, rows[i][1] + "x", { "font-size": 14, "font-weight": 700, fill: rows[i][2], opacity: 0 });
        }
      }
      panel(40, "SHALLOW · layers 1-2", [["sys", 2, C.red], ["img", 1, C.blue], ["ins", 3, C.teal], ["out", 9, C.purple]]);
      panel(470, "DEEP · layers 3-32", [["sys", 472, C.red], ["img", 1, C.blue], ["ins", 3, C.teal], ["out", 12.8, C.purple]]);
      S("rect", { x: 40, y: 372, width: 830, height: 76, rx: 10, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 60, 402, "Attention efficiency = attention per token (bar length ∝ log score). The deep-layer system", { "font-size": 15, fill: C.ink, opacity: 0 });
      TX(g, 60, 428, "prompt earns 472x more than each image token and takes 85% of all attention scores.", { "font-size": 15, fill: C.sub, opacity: 0 });
      return { update: fadeAll(g) };
    });

  /* ============ scene 3 - why: shallow layers copy image info onto anchor tokens ============ */
  step("Why? Shallow attention spreads out and aggregates image features onto a few anchor tokens; deep layers then only re-visit those anchors.",
        "Fig. 4 · attention maps, LLaVA-1.5-7B", function (g) {
      function map(x0, title, deep) {
        TX(g, x0 + 110, 132, title, { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
        var n = 12, cell = 17;
        for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) {
          if (c > r) continue;
          var fill = C.line;
          if (deep) { if (c === 0) fill = "#f7e26b"; else if (r < 2) fill = "#2a6f63"; else fill = "#1c2733"; }
          else { fill = (r + c) % 3 === 0 ? "#2a5f74" : "#22404f"; }
          S("rect", { x: x0 + c * cell, y: 146 + r * cell, width: cell - 1, height: cell - 1, fill: fill, opacity: 0 }, g);
        }
      }
      map(70, "Layer 1 · smooth", false);
      map(420, "Layer 32 · strong line on sys", true);
      TX(g, 175, 385, "axes: sys | img | ins | out", { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var ar = arrowFn([]);
      ar(310, 250, 405, 250, C.orange, g);
      TX(g, 358, 236, "aggregated", { "font-size": 13, fill: C.orange, "text-anchor": "middle", opacity: 0 });
      S("rect", { x: 560, y: 150, width: 310, height: 200, rx: 10, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 580, 180, "A few anchor tokens hold the", { "font-size": 15, fill: C.ink, opacity: 0 });
      TX(g, 580, 202, "image content after layer 2.", { "font-size": 15, fill: C.ink, opacity: 0 });
      TX(g, 580, 236, "The remaining image tokens", { "font-size": 15, fill: C.sub, opacity: 0 });
      TX(g, 580, 258, "keep earning almost no attention", { "font-size": 15, fill: C.sub, opacity: 0 });
      TX(g, 580, 280, "for the rest of the 32 layers.", { "font-size": 15, fill: C.sub, opacity: 0 });
      TX(g, 580, 316, "→ they are the safe victims.", { "font-size": 15, "font-weight": 700, fill: C.teal, opacity: 0 });
      return { update: fadeAll(g) };
    });

  /* ============ scene 4 - the method: re-rank and filter at layer K ============ */
  step("FastV: run layers 1-K normally, then at layer K drop the R% least-attended image tokens - they skip attention and FFN forever after.",
        "Fig. 5 · re-rank and filtering", function (g) {
      TX(g, 60, 130, "input", { "font-size": 13, fill: C.dim, opacity: 0 });
      var cells = [[C.red, 3], [C.blue, 12], [C.teal, 4]];
      var x = 110, gi, i;
      for (gi = 0; gi < cells.length; gi++) {
        for (i = 0; i < cells[gi][1]; i++) { S("rect", { x: x, y: 116, width: 14, height: 22, rx: 3, fill: cells[gi][0], opacity: 0 }, g); x += 18; }
        x += 16;
      }
      var bx = 110, blocks = [
        { lab: "layer 1" }, { lab: "layer 2" },
        { lab: "layer K · filter R%", hot: true },
        { lab: "layer K+1", pruned: true }, { lab: "layer K+2", pruned: true }, { lab: "…  layer T", pruned: true }
      ];
      for (i = 0; i < blocks.length; i++) {
        var y = 160 + i * 46, b = blocks[i];
        S("rect", { x: bx, y: y, width: 420, height: 32, rx: 6, fill: b.hot ? "#3a2c12" : "#1a2430", stroke: b.hot ? C.orange : C.line, "stroke-width": b.hot ? 2 : 1, opacity: 0 }, g);
        TX(g, bx + 12, y + 21, b.lab, { "font-size": 14, fill: b.hot ? C.orange : C.sub, "font-weight": b.hot ? 700 : 400, opacity: 0 });
        var tx2 = bx + 210, k;
        for (k = 0; k < 12; k++) {
          var dead = b.pruned && k >= 6;
          S("rect", { x: tx2 + k * 17, y: y + 8, width: 12, height: 16, rx: 2,
            fill: dead ? "none" : k < 3 ? C.red : k < 9 ? C.blue : C.teal,
            stroke: dead ? C.grey : "none", "stroke-dasharray": dead ? "3 3" : "none", opacity: 0 }, g);
        }
      }
      TX(g, bx, 450, "rank image tokens by average received attention, then drop the bottom R%", { "font-size": 13, fill: C.dim, opacity: 0 });
      var ar = arrowFn([]);
      ar(320, 142, 320, 156, C.dim, g);
      S("rect", { x: 610, y: 160, width: 260, height: 272, rx: 10, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 630, 192, "K = 2,  R = 50%", { "font-size": 17, "font-weight": 800, fill: C.ink, opacity: 0 });
      TX(g, 630, 224, "12 image tokens in,", { "font-size": 14, fill: C.sub, opacity: 0 });
      TX(g, 630, 246, "6 least-attended dropped.", { "font-size": 14, fill: C.sub, opacity: 0 });
      TX(g, 630, 278, "Removed tokens skip both", { "font-size": 14, fill: C.sub, opacity: 0 });
      TX(g, 630, 300, "self-attention and FFN in all", { "font-size": 14, fill: C.sub, opacity: 0 });
      TX(g, 630, 322, "29 remaining layers, and leave", { "font-size": 14, fill: C.sub, opacity: 0 });
      TX(g, 630, 344, "no entry in the KV-cache.", { "font-size": 14, fill: C.sub, opacity: 0 });
      TX(g, 630, 386, "No training. No new weights.", { "font-size": 14, "font-weight": 700, fill: C.teal, opacity: 0 });
      TX(g, 630, 410, "K = 0: prune before the LLM.", { "font-size": 14, fill: C.teal, opacity: 0 });
      return { update: fadeAll(g) };
    });

  /* ============ scene 5 - the bill: how much compute this saves ============ */
  step("One layer costs 4nd² + 2n²d + 2ndm. Pruning early compounds: 99.3B → 54.6B FLOPs for LLaVA-1.5-7B at K=2, R=50%.",
        "Eq. 5 · FLOPs reduction ratio", function (g) {
      S("rect", { x: 60, y: 116, width: 810, height: 84, rx: 10, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 80, 148, "per layer:   4nd² + 2n²d + 2ndm        n = tokens, d = hidden size, m = FFN size", { "font-size": 16, "font-weight": 700, fill: C.ink, opacity: 0 });
      TX(g, 80, 180, "n drops from 1016 to 729 after pruning 288 image tokens at layer 2 (K=2, R=50%).", { "font-size": 14, fill: C.sub, opacity: 0 });
      function bars(y, lab, v0, v1, unit) {
        TX(g, 60, y - 8, lab, { "font-size": 14, fill: C.dim, opacity: 0 });
        S("rect", { x: 60, y: y, width: 620, height: 26, rx: 5, fill: C.grey, opacity: 0 }, g);
        S("rect", { x: 60, y: y, width: 620 * v1 / v0, height: 26, rx: 5, fill: C.teal, opacity: 0 }, g);
        TX(g, 690, y + 18, v0 + " → " + v1 + " " + unit, { "font-size": 14, "font-weight": 700, fill: C.ink, opacity: 0 });
      }
      bars(250, "LLaVA-1.5-7B · K=2, R=50% (55% FLOPs)", 99.3, 54.6, "B");
      bars(320, "LLaVA-1.5-13B · K=2, R=50% (55% FLOPs)", 154.6, 84.6, "B");
      bars(390, "QwenVL-Chat-7B · K=2, R=50% (55% FLOPs)", 71.9, 39.5, "B");
      TX(g, 60, 452, "", { opacity: 0 });
      TX(g, 700, 452, "gray = baseline · teal = FastV", { "font-size": 13, fill: C.dim, "text-anchor": "end", opacity: 0 });
      return { update: fadeAll(g) };
    });

  /* ============ scene 6 - headline results ============ */
  step("Headline: ~45% of FLOPs gone with flat scores - and a FastV 13B model answers A-OKVQA faster than a vanilla 7B, at higher quality.",
        "Tables 1, 4, 6", function (g) {
      var tiles = [
        { x: 50, big: "45%", c: C.teal, l1: "FLOPs cut at K=2, R=50%", l2: "avg score 69.7 vs 69.8 (7B)" },
        { x: 270, big: "0.341s", c: C.blue, l1: "per A-OKVQA example, FastV 13B", l2: "vs 0.344s for vanilla 7B" },
        { x: 490, big: "80.5", c: C.orange, l1: "A-OKVQA score, FastV 13B", l2: "vs 76.7 for vanilla 7B" },
        { x: 710, big: "52%", c: C.purple, l1: "Video-LLaVA FLOPs (K=2, R=50%)", l2: "TGIF acc 0.18 → 0.21" }
      ];
      for (var i = 0; i < tiles.length; i++) {
        var t = tiles[i];
        S("rect", { x: t.x, y: 130, width: 200, height: 150, rx: 12, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
        TX(g, t.x + 100, 195, t.big, { "font-size": 34, "font-weight": 800, fill: t.c, "text-anchor": "middle", opacity: 0 });
        TX(g, t.x + 100, 228, t.l1, { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 });
        TX(g, t.x + 100, 250, t.l2, { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      }
      S("rect", { x: 50, y: 310, width: 860, height: 120, rx: 10, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 70, 340, "The trade-off curve stays flat until ~65% FLOPs reduction, then falls off a cliff:", { "font-size": 15, fill: C.ink, opacity: 0 });
      TX(g, 70, 366, "K=2 R=50% → 69.7 avg · K=2 R=75% → 67.1 · K=0 R=90% → 40.4 (7B, four-benchmark average)", { "font-size": 15, fill: C.sub, opacity: 0 });
      TX(g, 70, 396, "Pruning image tokens is safe until you prune tokens that still matter.", { "font-size": 15, "font-weight": 700, fill: C.teal, opacity: 0 });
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
    TX(svg, 40, 54, "An Image is Worth 1/2 Tokens After Layer 2: FastV", { "font-size": 18, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Liang Chen, Haozhe Zhao, Tianyu Liu, et al. · Peking University / Alibaba Group · ECCV 2024", { "font-size": 17, fill: C.sub });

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