(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  function S(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function TX(parent, x, y, str, attrs) {
    var a = attrs || {};
    var t = S("text", { x: x, y: y, fill: a.fill || "#9aa8b6", "font-size": a.size || 16,
      "font-weight": a.weight || 400, "text-anchor": a.anchor || "start",
      "letter-spacing": a.ls || "0" }, parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function ramp(t, a, sp) { return ease((t - a) * (sp || 3)); }
  var C = { bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc" };

  function card(parent, x, y, w, h, title, accent) {
    var grp = S("g", {}, parent);
    S("rect", { x: x, y: y, width: w, height: h, rx: 12,
      fill: "rgba(255,255,255,0.03)", stroke: C.line, "stroke-width": 1.5 }, grp);
    if (title) TX(grp, x + 20, y + 30, title, { size: 15, weight: 800, fill: accent || C.ink, ls: "0.5" });
    return grp;
  }

  function arrow(parent, x1, y1, x2, y2, color) {
    var grp = S("g", {}, parent);
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.sub, "stroke-width": 2 }, grp);
    var ang = Math.atan2(y2 - y1, x2 - x1);
    var hx = x2 - 10 * Math.cos(ang), hy = y2 - 10 * Math.sin(ang);
    var a1x = x2 - 10 * Math.cos(ang - 0.5), a1y = y2 - 10 * Math.sin(ang - 0.5);
    var a2x = x2 - 10 * Math.cos(ang + 0.5), a2y = y2 - 10 * Math.sin(ang + 0.5);
    S("polygon", { points: x2 + "," + y2 + " " + a1x + "," + a1y + " " + a2x + "," + a2y,
      fill: color || C.sub }, grp);
    return grp;
  }

  function hbar(parent, x, y, w, label, value, max, color) {
    var g = S("g", {}, parent);
    TX(g, x, y - 8, label, { size: 14 });
    S("rect", { x: x, y: y, width: w, height: 18, rx: 6, fill: C.grey, opacity: 0.35 }, g);
    var fill = S("rect", { x: x, y: y, width: 0, height: 18, rx: 6, fill: color || C.teal }, g);
    var vt = TX(g, x + w + 12, y + 14, "0", { size: 14, weight: 700, fill: C.ink });
    return { g: g, __set: function (v) {
      fill.setAttribute("width", Math.max(0, w * v / max));
      vt.textContent = (Math.round(v * 100) / 100).toFixed(2);
    } };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  var DUR = 2600, HOLD = 500;

  // ---------------- Scene 1: the KV-cache bottleneck ----------------
  step("The KV-cache bottleneck: every token, every head stores keys and values",
    "DeepSeek-V2: 236B total params, 21B activated - serving cost is the real fight",
    function (g) {
      var els = [];
      var c1 = card(g, 40, 120, 420, 340, "Standard MHA cache", C.red);
      var grid = [];
      for (var r = 0; r < 10; r++) {
        for (var c = 0; c < 16; c++) {
          var rect = S("rect", { x: 68 + c * 23, y: 160 + r * 28, width: 18, height: 22, rx: 3,
            fill: C.red, opacity: 0 }, c1);
          grid.push({ el: rect, i: r * 16 + c });
        }
      }
      var t1 = TX(c1, 68, 452, "per head x per token x context length", { size: 13, fill: C.dim });
      els.push(t1);

      var c2 = card(g, 500, 120, 420, 340, "Why it hurts", C.orange);
      var lines = [
        ["Long context = huge cache", 0.15],
        ["GPU memory fills up", 0.35],
        ["Bandwidth throttles decoding", 0.55],
        ["Dense scaling = pricey training too", 0.75],
      ];
      lines.forEach(function (L) {
        var tx = TX(c2, 524, 180 + lines.indexOf(L) * 52, "", { size: 16 });
        tx.textContent = L[0];
        tx.setAttribute("opacity", 0);
        S("circle", { cx: 532, cy: 174 + lines.indexOf(L) * 52, r: 4, fill: C.orange,
          opacity: 0 }, c2);
        els.push({ el: tx, a: L[1] });
      });
      // mark circles too
      var dots = c2.querySelectorAll("circle");
      var t2 = TX(c2, 524, 420, "attack both: shrink the cache AND the compute", { size: 14, fill: C.teal });
      t2.setAttribute("opacity", 0);

      return { update: function (t) {
        grid.forEach(function (cell) {
          var a = 0.05 + 0.85 * ramp(t, 0.05 + (cell.i / 160) * 0.5, 4);
          cell.el.setAttribute("opacity", a);
        });
        els.forEach(function (e) {
          if (e.el && e.a !== undefined) e.el.setAttribute("opacity", ramp(t, e.a, 4));
        });
        Array.prototype.forEach.call(dots, function (d, i) {
          d.setAttribute("opacity", ramp(t, 0.15 + i * 0.2, 4));
        });
        t2.setAttribute("opacity", ramp(t, 0.8, 5));
      } };
    });

  // ---------------- Scene 2: MLA latent compression ----------------
  step("MLA: cache one 512-dim latent per token, rebuild keys/values on the fly",
    "KV cache shrinks 93.3% - equal to GQA with 2.25 groups, stronger than MHA",
    function (g) {
      var c1 = card(g, 40, 120, 460, 340, "Compressed path (per layer)", C.teal);
      // h_t -> down -> c -> up -> k,v
      var h = S("g", {}, c1);
      S("rect", { x: 70, y: 170, width: 110, height: 44, rx: 8, fill: "none",
        stroke: C.blue, "stroke-width": 2 }, h);
      TX(h, 125, 197, "h (hidden)", { size: 15, anchor: "middle", fill: C.ink });
      var d1 = arrow(c1, 125, 218, 125, 258, C.sub); d1.setAttribute("opacity", 0);
      TX(c1, 145, 244, "down-proj", { size: 13, fill: C.dim }).setAttribute("opacity", 0);
      var lat = S("g", {}, c1);
      S("rect", { x: 60, y: 262, width: 130, height: 52, rx: 8, fill: "rgba(45,212,167,0.12)",
        stroke: C.teal, "stroke-width": 2.5 }, lat);
      var latTx = TX(lat, 125, 284, "c (latent)", { size: 15, weight: 700, anchor: "middle", fill: C.teal });
      var latTx2 = TX(lat, 125, 304, "dim 512 - CACHED", { size: 12, anchor: "middle", fill: C.sub });
      lat.setAttribute("opacity", 0);
      var d2 = arrow(c1, 125, 318, 125, 352, C.sub); d2.setAttribute("opacity", 0);
      var kv = S("g", {}, c1);
      S("rect", { x: 60, y: 356, width: 60, height: 40, rx: 8, fill: "none",
        stroke: C.purple, "stroke-width": 2 }, kv);
      TX(kv, 90, 381, "keys", { size: 13, anchor: "middle", fill: C.ink });
      S("rect", { x: 130, y: 356, width: 60, height: 40, rx: 8, fill: "none",
        stroke: C.purple, "stroke-width": 2 }, kv);
      TX(kv, 160, 381, "values", { size: 13, anchor: "middle", fill: C.ink });
      kv.setAttribute("opacity", 0);
      var note = TX(c1, 210, 292, "up-projections absorbed into",
        { size: 13, fill: C.dim });
      var noteB = TX(c1, 210, 310, "W_Q and W_O at inference - nearly free",
        { size: 13, fill: C.dim });
      note.setAttribute("opacity", 0);
      noteB.setAttribute("opacity", 0);
      var note2 = TX(c1, 70, 430, "queries compressed the same way (training efficiency)", { size: 13, fill: C.dim });
      note2.setAttribute("opacity", 0);

      var c2 = card(g, 540, 120, 380, 340, "KV cache per token", C.orange);
      var b1 = hbar(c2, 566, 190, 240, "MHA (per-head K+V)", 1.0, 1.0, C.red);
      var b2 = hbar(c2, 566, 260, 240, "MLA (latent + shared)", 0.067, 1.0, C.teal);
      var save = TX(c2, 566, 320, "-93.3% vs DeepSeek 67B", { size: 17, weight: 800, fill: C.teal });
      save.setAttribute("opacity", 0);
      var note3 = TX(c2, 566, 350, "= GQA with 2.25 groups, beats MHA quality", { size: 13, fill: C.dim });
      note3.setAttribute("opacity", 0);

      return { update: function (t) {
        var a1 = ramp(t, 0.1, 5), a2 = ramp(t, 0.3, 4), a3 = ramp(t, 0.5, 4);
        d1.setAttribute("opacity", a1);
        lat.setAttribute("opacity", a2);
        d2.setAttribute("opacity", a2);
        kv.setAttribute("opacity", a3);
        note.setAttribute("opacity", ramp(t, 0.55, 4));
        noteB.setAttribute("opacity", ramp(t, 0.6, 4));
        note2.setAttribute("opacity", ramp(t, 0.6, 4));
        b1.__set(1.0 * ramp(t, 0.1, 3));
        b2.__set(0.067 * ramp(t, 0.45, 3));
        save.setAttribute("opacity", ramp(t, 0.65, 4));
        note3.setAttribute("opacity", ramp(t, 0.75, 5));
      } };
    });

  // ---------------- Scene 3: decoupled RoPE ----------------
  step("Decoupled RoPE: positions cannot ride inside the compressed latent",
    "One shared 64-dim key carries position; YaRN extends it to 128K context",
    function (g) {
      var c1 = card(g, 40, 120, 430, 340, "Why not inside MLA?", C.orange);
      var l1 = TX(c1, 64, 180, "RoPE rotates queries and keys by", { size: 15 });
      var l2 = TX(c1, 64, 204, "position-dependent angles...", { size: 15 });
      var l3 = TX(c1, 64, 240, "...and rotations do NOT commute", { size: 15, fill: C.red, weight: 700 });
      var l4 = TX(c1, 64, 264, "with the low-rank up-projection", { size: 15, fill: C.red, weight: 700 });
      [l1, l2, l3, l4].forEach(function (l) { l.setAttribute("opacity", 0); });
      var fix = S("g", {}, c1);
      S("rect", { x: 60, y: 300, width: 390, height: 110, rx: 10, fill: "rgba(45,212,167,0.08)",
        stroke: C.teal, "stroke-width": 1.5 }, fix);
      var f1 = TX(fix, 80, 330, "Fix: a DECOUPLED branch", { size: 15, weight: 800, fill: C.teal });
      var f2 = TX(fix, 80, 356, "one small key shared by all heads,", { size: 14 });
      var f3 = TX(fix, 80, 378, "dim 64, standard RoPE, negligible cache", { size: 14 });
      fix.setAttribute("opacity", 0);

      var c2 = card(g, 510, 120, 410, 340, "Attention input assembly", C.blue);
      var boxes = [
        ["content: rebuilt K, V from latent", 190, C.teal],
        ["position: shared k (RoPE)", 260, C.orange],
        ["queries: compressed + rotated", 330, C.blue],
      ];
      var bxs = [];
      boxes.forEach(function (b) {
        var grp = S("g", {}, c2);
        S("rect", { x: 534, y: b[1], width: 360, height: 48, rx: 8, fill: "rgba(255,255,255,0.03)",
          stroke: b[2], "stroke-width": 1.5 }, grp);
        TX(grp, 550, b[1] + 30, b[0], { size: 14 });
        bxs.push(grp);
      });
      var attn = S("g", {}, c2);
      S("rect", { x: 614, y: 400, width: 200, height: 40, rx: 8, fill: "rgba(90,167,240,0.15)",
        stroke: C.blue, "stroke-width": 2 }, attn);
      TX(attn, 714, 426, "attention", { size: 15, weight: 700, anchor: "middle", fill: C.ink });
      attn.setAttribute("opacity", 0);
      var ar = arrow(c2, 714, 382, 714, 396, C.sub); ar.setAttribute("opacity", 0);

      return { update: function (t) {
        [l1, l2].forEach(function (l, i) { l.setAttribute("opacity", ramp(t, 0.08 + i * 0.08, 5)); });
        [l3, l4].forEach(function (l, i) { l.setAttribute("opacity", ramp(t, 0.25 + i * 0.08, 5)); });
        fix.setAttribute("opacity", ramp(t, 0.45, 4));
        bxs.forEach(function (b, i) { b.setAttribute("opacity", ramp(t, 0.1 + i * 0.15, 4)); });
        attn.setAttribute("opacity", ramp(t, 0.6, 4));
        ar.setAttribute("opacity", ramp(t, 0.6, 4));
      } };
    });

  // ---------------- Scene 4: DeepSeekMoE routing ----------------
  step("DeepSeekMoE: 2 shared experts always on, router picks top-6 of 160 routed",
    "236B total parameters, but only 21B activated per token",
    function (g) {
      var c1 = card(g, 40, 120, 880, 340, "One MoE layer", C.purple);
      var u = S("g", {}, c1);
      S("rect", { x: 66, y: 250, width: 100, height: 50, rx: 8, fill: "none",
        stroke: C.blue, "stroke-width": 2 }, u);
      TX(u, 116, 280, "u (hidden)", { size: 14, anchor: "middle", fill: C.ink });
      var ar1 = arrow(c1, 170, 275, 220, 275, C.sub); ar1.setAttribute("opacity", 0);

      // shared experts
      var sh = S("g", {}, c1);
      S("rect", { x: 224, y: 170, width: 130, height: 42, rx: 8, fill: "rgba(45,212,167,0.15)",
        stroke: C.teal, "stroke-width": 2 }, sh);
      TX(sh, 289, 196, "shared x2 (always)", { size: 13, anchor: "middle", fill: C.teal });
      S("rect", { x: 224, y: 340, width: 130, height: 42, rx: 8, fill: "rgba(45,212,167,0.15)",
        stroke: C.teal, "stroke-width": 2 }, sh);
      TX(sh, 289, 366, "shared (always)", { size: 13, anchor: "middle", fill: C.teal });
      var ar2 = arrow(c1, 220, 262, 220, 200, C.sub); ar2.setAttribute("opacity", 0);
      var ar2b = arrow(c1, 220, 288, 220, 350, C.sub); ar2b.setAttribute("opacity", 0);

      // router
      var rt = S("g", {}, c1);
      S("rect", { x: 380, y: 250, width: 110, height: 50, rx: 8, fill: "rgba(245,166,35,0.12)",
        stroke: C.orange, "stroke-width": 2 }, rt);
      TX(rt, 435, 280, "router", { size: 14, anchor: "middle", fill: C.orange });
      var ar3 = arrow(c1, 358, 275, 376, 275, C.sub); ar3.setAttribute("opacity", 0);

      // routed experts grid 16 x ... show 4 rows of 4 = 16 cells representing 160
      var cells = [];
      var hot = [1, 5, 6, 10, 12, 14];
      for (var i = 0; i < 16; i++) {
        var r = Math.floor(i / 4), c = i % 4;
        var cell = S("rect", { x: 540 + c * 62, y: 165 + r * 55, width: 50, height: 42, rx: 6,
          fill: i === 0 ? C.purple : C.grey, opacity: 0.25,
          stroke: "rgba(255,255,255,0.08)", "stroke-width": 1 }, c1);
        cells.push({ el: cell, hot: hot.indexOf(i) >= 0 });
      }
      var moreTx = TX(c1, 540, 405, "160 routed experts (grid = 16 shown), width 1536 each", { size: 13, fill: C.dim });
      moreTx.setAttribute("opacity", 0);
      var ar4 = arrow(c1, 494, 262, 536, 200, C.orange); ar4.setAttribute("opacity", 0);

      var stat = S("g", {}, g);
      var s1 = TX(stat, 60, 434, "", { size: 15, weight: 800, fill: C.teal });
      s1.setAttribute("opacity", 0);

      return { update: function (t) {
        u.setAttribute("opacity", ramp(t, 0.05, 5));
        ar1.setAttribute("opacity", ramp(t, 0.15, 5));
        ar2.setAttribute("opacity", ramp(t, 0.15, 5));
        ar2b.setAttribute("opacity", ramp(t, 0.15, 5));
        sh.setAttribute("opacity", ramp(t, 0.2, 4));
        ar3.setAttribute("opacity", ramp(t, 0.35, 5));
        rt.setAttribute("opacity", ramp(t, 0.4, 4));
        ar4.setAttribute("opacity", ramp(t, 0.5, 5));
        cells.forEach(function (cell, i) {
          var base = 0.25, lit = cell.hot ? 0.95 : 0.2;
          var a = lerp(base, lit, ramp(t, 0.55 + (i % 4) * 0.04, 4));
          cell.el.setAttribute("opacity", a);
          if (cell.hot) cell.el.setAttribute("fill", C.purple);
        });
        moreTx.setAttribute("opacity", ramp(t, 0.65, 4));
        s1.textContent = "Each token: 2 shared + top-6 of 160 routed -> 21B of 236B";
        s1.setAttribute("opacity", ramp(t, 0.75, 5));
      } };
    });

  // ---------------- Scene 5: headline results ----------------
  step("The payoff: cheap to train, fast to serve, top-tier benchmarks",
    "arXiv 2405.04434 - DeepSeek-V2",
    function (g) {
      var c1 = card(g, 40, 120, 430, 340, "Training cost (K GPU-h / T tokens)", C.teal);
      var b1 = hbar(c1, 66, 180, 250, "DeepSeek 67B (dense)", 300.6, 300.6, C.grey);
      var b2 = hbar(c1, 66, 250, 250, "DeepSeek-V2 (MoE)", 172.8, 300.6, C.teal);
      var pct = TX(c1, 66, 310, "-42.5% training cost", { size: 16, weight: 800, fill: C.teal });
      pct.setAttribute("opacity", 0);

      var c2 = card(g, 500, 120, 420, 340, "Serving vs DeepSeek 67B", C.blue);
      var b3 = hbar(c2, 526, 180, 230, "KV cache reduction", 0.933, 1.0, C.purple);
      var b4 = hbar(c2, 526, 250, 230, "generation throughput x", 5.76, 6.0, C.blue);
      var tps = TX(c2, 526, 320, ">50K tokens/s on one 8xH800 node", { size: 14, fill: C.dim });
      tps.setAttribute("opacity", 0);

      var bench = S("g", {}, g);
      var bl = ["MMLU 78.5", "BBH 78.9", "DROP 80.1", "ARC-C 92.4"];
      bl.forEach(function (s, i) {
        TX(bench, 70 + i * 225, 492, s, { size: 15, weight: 700, fill: C.ink });
      });
      TX(bench, 70, 474, "Table 3: matches dense 70B-class open models", { size: 13, fill: C.dim });
      bench.setAttribute("opacity", 0);

      return { update: function (t) {
        b1.__set(300.6 * ramp(t, 0.05, 3));
        b2.__set(172.8 * ramp(t, 0.2, 3));
        pct.setAttribute("opacity", ramp(t, 0.4, 4));
        b3.__set(0.933 * ramp(t, 0.3, 3));
        b4.__set(5.76 * ramp(t, 0.45, 3));
        tps.setAttribute("opacity", ramp(t, 0.6, 4));
        bench.setAttribute("opacity", ramp(t, 0.65, 4));
      } };
    });

  // ---------------- mount ----------------
  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "DeepSeek-V2: MLA + fine-grained MoE", { size: 33, weight: 800, fill: C.ink });
    TX(svg, 40, 84, "Compressed KV cache + sparse experts · 236B total, 21B activated · DeepSeek-AI 2024", { size: 16, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { size: 16, fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      var api = st.build(g);
      return { g: g, api: api, caption: st.caption, footer: st.footer };
    });

    /* controls */
    var stl = document.createElement("style");
    stl.textContent =
      ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;" +
      "border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-ctl button:active{transform:translateY(1px)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;color:#04231c}";
    root.appendChild(stl);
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