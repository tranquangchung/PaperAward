/* EDM — Equivariant Diffusion for Molecule Generation in 3D (ICML 2022) — animated explainer.

 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/edmdiff-icml2022.js"></script>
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
  /* deterministic PRNG so every visitor sees the same clip */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  /* ---------- shared pieces ---------- */
  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }
  function legend(parent, items, y, x0) {
    var x = x0 || 40, i, it;
    for (i = 0; i < items.length; i++) {
      it = items[i];
      S("rect", { x: x, y: y - 11, width: 13, height: 13, rx: 3, fill: it.c }, parent);
      var t = TX(parent, x + 19, y, it.label, { "font-size": 15 });
      x += 19 + it.label.length * 7.6 + 26;
    }
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  step("1. Pack the molecule: coordinates x plus one-hot atom type h",
    "QM9 features are scaled to [x, 0.25·h_onehot, 0.1·h_charge] before any noise is added",
    function (g) {
      TX(g, 480, 128, "one molecule = one unordered point cloud", { "font-size": 17, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      S("line", { x1: 196, y1: 320, x2: 150, y2: 372, stroke: C.sub, "stroke-width": 3 }, g);
      S("line", { x1: 284, y1: 320, x2: 330, y2: 372, stroke: C.sub, "stroke-width": 3 }, g);
      S("circle", { cx: 240, cy: 288, r: 30, fill: C.red, opacity: 0.9 }, g);
      TX(g, 240, 294, "O", { "font-size": 20, fill: C.ink, "text-anchor": "middle", "font-weight": 800 });
      S("circle", { cx: 150, cy: 380, r: 18, fill: C.ink }, g);
      TX(g, 150, 386, "H", { "font-size": 15, fill: "#0e1217", "text-anchor": "middle", "font-weight": 800 });
      S("circle", { cx: 330, cy: 380, r: 18, fill: C.ink }, g);
      TX(g, 330, 386, "H", { "font-size": 15, fill: "#0e1217", "text-anchor": "middle", "font-weight": 800 });
      TX(g, 240, 440, "x in 3D: atom positions", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      S("rect", { x: 430, y: 165, width: 470, height: 250, rx: 10, fill: "#182029", stroke: C.line, "stroke-width": 1.4 }, g);
      TX(g, 455, 200, "node features, then scaled:", { "font-size": 16, fill: C.sub });
      TX(g, 455, 240, "x        coordinates      ×1.00", { "font-size": 17, fill: C.ink, "font-family": "monospace" });
      var c1 = TX(g, 455, 280, "h_onehot   atom type        ×0.25", { "font-size": 17, fill: C.blue, "font-family": "monospace" });
      var c2 = TX(g, 455, 320, "h_charge   partial charge   ×0.10", { "font-size": 17, fill: C.blue, "font-family": "monospace" });
      TX(g, 455, 372, "scaling lets positions denoise before types", { "font-size": 15, fill: C.dim });
      TX(g, 455, 398, "(Table 10: mol stability 46.9% -> 82.0%)", { "font-size": 15, fill: C.orange });
      return { update: function (t) {
        var k = Math.floor(t * 2.999);
        c1.setAttribute("fill", k >= 1 ? C.orange : C.blue);
        c2.setAttribute("fill", k >= 2 ? C.orange : C.blue);
      } };
    });

  step("2. Noising: z_t = alpha_t·[x, h] + sigma_t·epsilon",
    "alpha_t shrinks the molecule while sigma_t swells the noise, over T = 1000 steps",
    function (g) {
      TX(g, 480, 128, "z_t  =  alpha_t · [x, h]  +  sigma_t · epsilon ,    epsilon ~ N(0, I)", { "font-size": 17, fill: C.ink, "text-anchor": "middle", "font-family": "monospace" });
      var rng = mulberry32(7), cols = [], i, j;
      var sArr = [0, 0.3, 0.6, 0.9, 1.3], tLab = ["t = 0", "t = 250", "t = 500", "t = 750", "t = T = 1000"];
      var base = [[0, -12], [-46, 34], [46, 34]];
      for (i = 0; i < 5; i++) {
        var cx = 130 + i * 175, atoms = [];
        for (j = 0; j < 3; j++) {
          var nx = (rng() - 0.5) * 2, ny = (rng() - 0.5) * 2;
          var ax = cx + base[j][0] + nx * sArr[i] * 62, ay = 265 + base[j][1] + ny * sArr[i] * 62;
          var r = j === 0 ? 13 : 8;
          var cc = S("circle", { cx: ax, cy: ay, r: r, fill: j === 0 ? C.red : C.ink, opacity: 1 - sArr[i] * 0.45 }, g);
          atoms.push({ n: cc, bx: ax, by: ay, nx: nx, ny: ny, s: sArr[i] });
        }
        TX(g, cx, 400, tLab[i], { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
        cols.push({ x: cx, atoms: atoms });
      }
      var hl = S("rect", { x: 70, y: 150, width: 122, height: 268, rx: 10, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
      TX(g, 480, 452, "alpha_t falls,  sigma_t rises  ->  data becomes pure noise", { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      return { update: function (t) {
        var k = Math.min(4, Math.floor(t * 5));
        hl.setAttribute("x", cols[k].x - 61);
      } };
    });

  step("3. The equivariant denoiser EGNN predicts the noise epsilon-hat",
    "residual = EGNN output minus input; the loss is the mean squared error of the noise",
    function (g) {
      var rng = mulberry32(21), atoms = [], i;
      var base = [[0, -14], [-52, 38], [52, 38]];
      for (i = 0; i < 3; i++) {
        var ax = 210 + base[i][0] + (rng() - 0.5) * 70, ay = 260 + base[i][1] + (rng() - 0.5) * 70;
        atoms.push([ax, ay]);
        S("circle", { cx: ax, cy: ay, r: i === 0 ? 14 : 9, fill: i === 0 ? C.red : C.ink }, g);
      }
      var edges = [];
      for (i = 0; i < 3; i++) for (var j = i + 1; j < 3; j++)
        edges.push(S("line", { x1: atoms[i][0], y1: atoms[i][1], x2: atoms[j][0], y2: atoms[j][1], stroke: C.teal, "stroke-width": 1.4, opacity: 0.3 }, g));
      TX(g, 210, 150, "z_t (noisy cloud)", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      S("line", { x1: 320, y1: 260, x2: 372, y2: 260, stroke: C.sub, "stroke-width": 2 }, g);
      S("polygon", { points: "382,260 368,253 368,267", fill: C.sub }, g);
      S("rect", { x: 386, y: 200, width: 200, height: 120, rx: 10, fill: "#182029", stroke: C.teal, "stroke-width": 1.6 }, g);
      TX(g, 486, 245, "EGNN", { "font-size": 21, fill: C.teal, "text-anchor": "middle", "font-weight": 800 });
      TX(g, 486, 272, "9 layers · 256 features", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      TX(g, 486, 296, "message passing on all pairs", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      S("line", { x1: 586, y1: 260, x2: 640, y2: 260, stroke: C.sub, "stroke-width": 2 }, g);
      S("polygon", { points: "650,260 636,253 636,267", fill: C.sub }, g);
      TX(g, 790, 170, "epsilon (true noise)", { "font-size": 15, fill: C.red, "text-anchor": "middle" });
      S("line", { x1: 700, y1: 190, x2: 880, y2: 190, stroke: C.red, "stroke-width": 2.4 }, g);
      S("polygon", { points: "890,190 874,183 874,197", fill: C.red }, g);
      TX(g, 790, 240, "epsilon-hat (predicted)", { "font-size": 15, fill: C.teal, "text-anchor": "middle" });
      var pred = S("line", { x1: 700, y1: 260, x2: 700, y2: 260, stroke: C.teal, "stroke-width": 2.4 }, g);
      var predHead = S("polygon", { points: "700,260 700,260 700,260", fill: C.teal }, g);
      TX(g, 480, 390, "L_t = || epsilon - epsilon-hat ||^2        weight w(t) = 1", { "font-size": 19, fill: C.ink, "text-anchor": "middle", "font-family": "monospace" });
      TX(g, 480, 424, "the whole variational bound collapses to one noise MSE per atom", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      return { update: function (t) {
        var e = ease(t), x2 = 700 + 180 * e;
        pred.setAttribute("x2", x2);
        predHead.setAttribute("points", x2 + ",260 " + (x2 - 16) + ",253 " + (x2 - 16) + ",267");
        for (var i = 0; i < edges.length; i++) edges[i].setAttribute("opacity", 0.25 + 0.45 * Math.abs(Math.sin(t * 3 + i)));
      } };
    });
  step("4. Sampling: start from static z_T and denoise step by step",
    "each reverse step re-injects sigma(t to s)·epsilon, so chains stay stochastic until t ~ 0",
    function (g) {
      var rows = [175, 290, 405], i, j, r, s, chains = [];
      var base = [[0, -13], [-46, 34], [46, 34]];
      var stages = [150, 380, 610, 840];
      var labs = ["z_T ~ N(0, I)", "denoise", "denoise", "z_0 -> molecule"];
      for (i = 0; i < 4; i++) TX(g, stages[i], 120, labs[i], { "font-size": 15, fill: i === 0 ? C.orange : i === 3 ? C.teal : C.sub, "text-anchor": "middle" });
      for (r = 0; r < 3; r++) {
        TX(g, 46, rows[r] + 5, "chain " + (r + 1), { "font-size": 14, fill: C.dim });
        for (i = 0; i < 3; i++) {
          S("line", { x1: stages[i] + 78, y1: rows[r], x2: stages[i + 1] - 78, y2: rows[r], stroke: C.line, "stroke-width": 1.6 }, g);
          S("polygon", { points: (stages[i + 1] - 66) + "," + rows[r] + " " + (stages[i + 1] - 80) + "," + (rows[r] - 6) + " " + (stages[i + 1] - 80) + "," + (rows[r] + 6), fill: C.line }, g);
        }
        var bonds = [];
        for (j = 0; j < 3; j++) {
          var b1 = base[j], b2 = base[(j + 1) % 3];
          bonds.push(S("line", { x1: stages[3] + b1[0], y1: rows[r] + b1[1], x2: stages[3] + b2[0], y2: rows[r] + b2[1], stroke: C.sub, "stroke-width": 2.4, opacity: 0 }, g));
        }
        var rng = mulberry32(100 + r * 13), atoms = [];
        for (j = 0; j < 3; j++) {
          var rx = stages[0] + base[j][0] + (rng() - 0.5) * 80, ry = rows[r] + base[j][1] + (rng() - 0.5) * 80;
          var mx = stages[3] + base[j][0], my = rows[r] + base[j][1];
          var chain = [];
          for (s = 0; s < 4; s++) {
            var e = s / 3;
            var cc = S("circle", { cx: lerp(rx, mx, e), cy: lerp(ry, my, e), r: j === 0 ? 11 : 7, fill: j === 0 ? C.red : C.ink, opacity: 0.4 + 0.6 * e }, g);
            chain.push({ n: cc, rx: rx, ry: ry, mx: mx, my: my, e: e });
          }
          atoms.push(chain);
        }
        chains.push({ atoms: atoms, bonds: bonds });
      }
      return { update: function (t) {
        var e0 = ease(t);
        for (var k = 0; k < 3; k++) {
          var ch = chains[k].atoms;
          for (var j = 0; j < 3; j++) for (var s2 = 0; s2 < 4; s2++) {
            var a = ch[j][s2], ee = a.e * e0;
            a.n.setAttribute("cx", lerp(a.rx, a.mx, ee));
            a.n.setAttribute("cy", lerp(a.ry, a.my, ee));
            a.n.setAttribute("opacity", 0.4 + 0.6 * ee);
          }
          for (var b = 0; b < 3; b++) chains[k].bonds[b].setAttribute("opacity", e0 * 0.9);
        }
      } };
    });

  step("5. Equivariance: rotate the input, every intermediate rotates with it",
    "p(Rx, h) = p(x, h): rotating the molecule leaves its likelihood unchanged",
    function (g) {
      TX(g, 250, 130, "p(x, h)", { "font-size": 17, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 710, 130, "p(Rx, h)  —  same value", { "font-size": 17, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      function mol(cx, cy, ang) {
        var gg = S("g", {}, g);
        var rad = ang * Math.PI / 180, co = Math.cos(rad), si = Math.sin(rad);
        var pts = [[0, -40], [-70, 48], [70, 48]];
        for (var i = 0; i < 3; i++) {
          var x = cx + pts[i][0] * co - pts[i][1] * si, y = cy + pts[i][0] * si + pts[i][1] * co;
          if (i > 0) S("line", { x1: cx, y1: cy, x2: x, y2: y, stroke: C.sub, "stroke-width": 3 }, gg);
        }
        S("circle", { cx: cx, cy: cy, r: 20, fill: C.red }, gg);
        S("circle", { cx: cx + pts[1][0] * co - pts[1][1] * si, cy: cy + pts[1][0] * si + pts[1][1] * co, r: 12, fill: C.ink }, gg);
        S("circle", { cx: cx + pts[2][0] * co - pts[2][1] * si, cy: cy + pts[2][0] * si + pts[2][1] * co, r: 12, fill: C.ink }, gg);
        var rng = mulberry32(5), k;
        for (k = 0; k < 10; k++) {
          var a = rng() * 6.283, rr = 85 + rng() * 25;
          S("circle", { cx: cx + Math.cos(a) * rr, cy: cy + Math.sin(a) * rr, r: 2.4, fill: C.dim, opacity: 0.7 }, gg);
        }
        return gg;
      }
      var gl = mol(250, 285, 0), gr = mol(710, 285, 35);
      S("path", { d: "M 400 285 A 80 80 0 0 1 560 285", fill: "none", stroke: C.orange, "stroke-width": 2.2 }, g);
      S("polygon", { points: "560,285 548,276 546,290", fill: C.orange }, g);
      TX(g, 480, 225, "rotate by R", { "font-size": 16, fill: C.orange, "text-anchor": "middle" });
      TX(g, 480, 420, "noise eps rotates too, so every z_t follows the molecule", { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      return { update: function (t) {
        var a = 40 * ease(t);
        gl.setAttribute("transform", "rotate(" + a + " 250 285)");
        gr.setAttribute("transform", "rotate(" + a + " 710 285)");
      } };
    });

  step("6. Headline: EDM dominates QM9 on stability and likelihood",
    "Table 1: molecule stability over 10000 samples; EDM beats E-NF 16x at half the training time",
    function (g) {
      TX(g, 480, 126, "QM9 molecule stability (%) — higher is better", { "font-size": 18, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      var data = [["E-NF", 4.9, C.red], ["GDM", 63.2, C.blue], ["G-Schnet", 68.1, C.blue], ["GDM-aug", 71.6, C.blue], ["EDM", 82.0, C.teal], ["Data", 95.2, C.sub]];
      var bars = [], i;
      S("line", { x1: 90, y1: 430, x2: 900, y2: 430, stroke: C.line, "stroke-width": 1.6 }, g);
      for (i = 0; i < 6; i++) {
        var x = 118 + i * 133, v = data[i][1];
        var rect = S("rect", { x: x, y: 430, width: 78, height: 0, rx: 4, fill: data[i][2] }, g);
        var vt = TX(g, x + 39, 420, "0.0", { "font-size": 17, fill: data[i][2], "text-anchor": "middle", "font-weight": 800 });
        TX(g, x + 39, 456, data[i][0], { "font-size": 14, fill: i === 4 ? C.teal : C.sub, "text-anchor": "middle", "font-weight": i === 4 ? 800 : 400 });
        bars.push({ rect: rect, vt: vt, v: v });
      }
      TX(g, 480, 486, "NLL: EDM -110.7 vs E-NF -59.7 · G-Schnet not available (Table 1)", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      return { update: function (t) {
        var e = ease(t);
        for (var i = 0; i < 6; i++) {
          var h = bars[i].v * 2.9 * e;
          bars[i].rect.setAttribute("height", h);
          bars[i].rect.setAttribute("y", 430 - h);
          bars[i].vt.setAttribute("y", 430 - h - 8);
          bars[i].vt.textContent = (bars[i].v * e).toFixed(1);
        }
      } };
    });

  /* ============ mount ============ */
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
TX(svg, 40, 54, "EDM: Equivariant Diffusion for Molecules in 3D", { "font-size": 33, fill: C.ink });
    TX(svg, 40, 84, "Hoogeboom et al. · ICML 2022 · denoising diffusion on rotation-equivariant point clouds", { "font-size": 16, fill: C.sub });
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
