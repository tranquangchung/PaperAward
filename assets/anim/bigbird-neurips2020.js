/* assets/anim/bigbird-neurips2020.js — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/bigbird-neurips2020.js"></script>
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
    blue: "#5aa7f0", gray: "#3d4956"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* pseudo-random with fixed seed, so the pattern is stable across reloads */
  function mulberry(seed) {
    return function () {
      seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
      var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ============ scene 1 — the quadratic problem ============ */
  step("Step 1: full self-attention scores every token pair. At n = 4096 tokens that is 16.8M query-key scores per layer — cost grows with n squared.",
    "paper: O(n²) attention is the bottleneck — dense BERT tops out near 512 tokens on a 16GB chip",
    function (g) {
      var cells = [];
      var mx = 90, my = 130, ms = 280, N = 40;
      var r, c;
      for (r = 0; r < N; r++) for (c = 0; c < N; c++) {
        cells.push(S("rect", {
          x: mx + c * (ms / N), y: my + r * (ms / N), width: ms / N - 0.6, height: ms / N - 0.6,
          fill: C.red, opacity: 0
        }, g));
      }
      var lab = TX(g, mx + ms / 2, my + ms + 34, "all pairs: n × n", { "font-size": 15, "text-anchor": "middle", fill: C.dim });
      var big = TX(g, 470, 250, "0", { "font-size": 56, "font-weight": 800, fill: C.red });
      var sub = TX(g, 470, 292, "query-key scores per layer at n = 4096", { "font-size": 17 });
      var pts = [
        TX(g, 470, 340, "512 tokens   →   0.26M scores", { "font-size": 18, fill: C.ink, opacity: 0 }),
        TX(g, 470, 372, "1024 tokens  →   1.05M scores", { "font-size": 18, fill: C.ink, opacity: 0 }),
        TX(g, 470, 404, "4096 tokens  →  16.8M scores", { "font-size": 18, fill: C.ink, opacity: 0 })
      ];
      var note = TX(g, 470, 452, "double the length, quadruple the scores", { "font-size": 16, fill: C.dim, opacity: 0 });
      return {
        update: function (t) {
          var i;
          for (i = 0; i < cells.length; i++) {
            cells[i].setAttribute("opacity", 0.30 * ease(clamp(t * 1.6 - (i % N) * 0.008, 0, 1)));
          }
          big.textContent = (16.8 * ease(t)).toFixed(1) + "M";
          for (i = 0; i < pts.length; i++) pts[i].setAttribute("opacity", ease(clamp(t * 2 - 0.4 - i * 0.15, 0, 1)));
          lab.setAttribute("opacity", ease(t * 3));
          note.setAttribute("opacity", ease(clamp(t * 2 - 1.2, 0, 1)));
          sub.setAttribute("opacity", 1);
        }
      };
    });

  /* ============ scene 2 — the three edge types ============ */
  step("Step 2: BigBird keeps three kinds of edges — a sliding window of w neighbors, r random keys, and g global tokens everyone reads.",
    "ITC-base at n = 4096: w = 192 · r = 192 · g = 128 global tokens (ETC adds g = 256 fresh tokens)",
    function (g) {
      var N = 64, cs = 4.6, mx = 120, my = 120, cells = [], rnd = mulberry(42), i;
      var winG = S("g", {}, g), rndG = S("g", {}, g), globG = S("g", {}, g);
      var rng = mulberry(7);
      for (i = 0; i < N * N; i++) {
        var rr = Math.floor(i / N), cc = i % N;
        var x = mx + cc * cs, y = my + rr * cs;
        var inWin = Math.abs(rr - cc) <= 4;
        var isGlob = cc < 3 || rr < 3;
        var rect;
        if (inWin) rect = S("rect", { x: x, y: y, width: cs - 0.5, height: cs - 0.5, fill: C.teal, opacity: 0 }, winG);
        else if (isGlob) rect = S("rect", { x: x, y: y, width: cs - 0.5, height: cs - 0.5, fill: C.orange, opacity: 0 }, globG);
        else if (rng() < 0.06) rect = S("rect", { x: x, y: y, width: cs - 0.5, height: cs - 0.5, fill: C.blue, opacity: 0 }, rndG);
        if (rect) cells.push(rect);
      }
      /* legend */
      var items = [
        { c: C.teal, label: "sliding window  (w = 192)" },
        { c: C.blue, label: "random keys  (r = 192)" },
        { c: C.orange, label: "global tokens  (g = 128)" }
      ];
      var lx = 520, ly = 160, i2;
      for (i2 = 0; i2 < items.length; i2++) {
        S("rect", { x: lx, y: ly + i2 * 36 - 13, width: 15, height: 15, rx: 3, fill: items[i2].c }, g);
        TX(g, lx + 24, ly + i2 * 36, items[i2].label, { "font-size": 17, fill: C.ink });
      }
      var why = [
        TX(g, lx, ly + 140, "window: language is local", { "font-size": 16, fill: C.sub }),
        TX(g, lx, ly + 166, "random: expander paths, log(n) hops", { "font-size": 16, fill: C.sub }),
        TX(g, lx, ly + 192, "globals: where long-distance facts collect", { "font-size": 16, fill: C.sub })
      ];
      why.forEach(function (w) { w.setAttribute("opacity", 0); });
      TX(g, mx + (N * cs) / 2, my + N * cs + 40, "attention pattern A(i, j) — one layer, n = 4096", { "font-size": 15, "text-anchor": "middle", fill: C.dim });
      var qtx = TX(g, mx - 10, my + (N * cs) / 2, "q", { "font-size": 15, fill: C.dim, "text-anchor": "middle", transform: "rotate(-90 " + (mx - 10) + " " + (my + (N * cs) / 2) + ")" });
      var ktx = TX(g, mx + (N * cs) / 2, my - 14, "k", { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      return {
        update: function (t) {
          var n = cells.length, i3;
          for (i3 = 0; i3 < n; i3++) {
            var d = (i3 % 12) * 0.04;
            cells[i3].setAttribute("opacity", 0.85 * ease(clamp(t * 1.8 - d, 0, 1)));
          }
          var wo = ease(clamp(t * 2 - 1, 0, 1));
          why.forEach(function (w) { w.setAttribute("opacity", wo); });
        }
      };
    });
  /* ============ scene 3 — linear cost math ============ */
  step("Step 3: only w + r + g keys per query are scored — 384 of 4096, just 9.4%. Total attention cost drops from 16.8M to 1.57M scores per layer.",
    "384 / 4096 keys = 9.4% — 10.7× fewer scores, cost now linear in n",
    function (g) {
      var bx = 300, bw0 = 460, by = 180, bh = 46;
      TX(g, 120, by + 30, "full", { "font-size": 19, fill: C.ink, "font-weight": 700 });
      var b1 = S("rect", { x: bx, y: by, width: 0, height: bh, rx: 6, fill: C.red }, g);
      var v1 = TX(g, bx + bw0 + 16, by + 30, "", { "font-size": 19, fill: C.red, "font-weight": 700 });
      var b2 = S("rect", { x: bx, y: by + 90, width: 0, height: bh, rx: 6, fill: C.teal }, g);
      var v2 = TX(g, bx + Math.round(bw0 * (1.57 / 16.8)) + 16, by + 120, "", { "font-size": 19, fill: C.teal, "font-weight": 700 });
      TX(g, 120, by + 120, "BigBird", { "font-size": 19, fill: C.ink, "font-weight": 700 });
      var f1 = TX(g, 120, by + 230, "12 layers  →  1.57M × 12 scores per attention layer", { "font-size": 17, fill: C.sub });
      var f2 = TX(g, 120, by + 262, "w + r + g = 192 + 192 + 128 = 384 keys per query", { "font-size": 17, fill: C.sub });
      var f3 = TX(g, 120, by + 294, "cost O(n·(w+r+g)) — linear in sequence length", { "font-size": 17, fill: C.ink, "font-weight": 700 });
      f1.setAttribute("opacity", 0); f2.setAttribute("opacity", 0); f3.setAttribute("opacity", 0);
      return {
        update: function (t) {
          var e = ease(t);
          b1.setAttribute("width", bw0 * e);
          b2.setAttribute("width", bw0 * (1.57 / 16.8) * e);
          v1.textContent = (16.8 * e).toFixed(1) + "M";
          v2.textContent = (1.57 * e).toFixed(2) + "M";
          f1.setAttribute("opacity", ease(clamp(t * 2 - 0.5, 0, 1)));
          f2.setAttribute("opacity", ease(clamp(t * 2 - 0.8, 0, 1)));
          f3.setAttribute("opacity", ease(clamp(t * 2 - 1.1, 0, 1)));
        }
      };
    });

  /* ============ scene 4 — ablation @512 ============ */
  step("Step 4: at 512 tokens the pieces stack up. Random + window alone (62.7 MLM) still trail full BERT (64.2) — global tokens close the gap.",
    "Table 1: building-block comparison @512 — MLM / SQuAD / MNLI; full model adds the g global tokens on top",
    function (g) {
      var rows = [
        { name: "BERT-base", col: C.gray, v: 64.2, squad: 88.5, mnli: 83.4 },
        { name: "random (R)", col: C.blue, v: 60.1, squad: 83.0, mnli: 80.2 },
        { name: "window (W)", col: C.teal, v: 58.3, squad: 76.4, mnli: 73.1 },
        { name: "R + W", col: C.orange, v: 62.7, squad: 85.1, mnli: 80.5 }
      ];
      var lx = 90, bx = 300, scale = 340 / 100, y0 = 170, dh = 34, gap = 62;
      TX(g, lx, 130, "model", { "font-size": 15, fill: C.dim });
      TX(g, bx, 130, "MLM", { "font-size": 15, fill: C.dim });
      TX(g, 690, 130, "SQuAD", { "font-size": 15, fill: C.dim });
      TX(g, 810, 130, "MNLI", { "font-size": 15, fill: C.dim });
      var bars = [], labs = [], vals = [];
      rows.forEach(function (r, i) {
        var y = y0 + i * gap;
        TX(g, lx, y + 24, r.name, { "font-size": 18, fill: C.ink, "font-weight": 700 });
        bars.push(S("rect", { x: bx, y: y, width: 0, height: dh, rx: 5, fill: r.col }, g));
        labs.push(TX(g, bx + 10, y + 24, "", { "font-size": 17, fill: C.ink, "font-weight": 700 }));
        var sq = TX(g, 690, y + 24, String(r.squad), { "font-size": 17, fill: C.sub });
        var mn = TX(g, 810, y + 24, String(r.mnli), { "font-size": 17, fill: C.sub });
        vals.push([sq, mn]);
      });
      return {
        update: function (t) {
          rows.forEach(function (r, i) {
            var e = ease(clamp(t * 1.8 - i * 0.18, 0, 1));
            bars[i].setAttribute("width", r.v * scale * e);
            labs[i].textContent = r.v.toFixed(1);
            labs[i].setAttribute("opacity", e);
            vals[i][0].setAttribute("opacity", e);
            vals[i][1].setAttribute("opacity", e);
          });
        }
      };
    });

  /* ============ scene 5 — 8x longer on same hardware ============ */
  step("Step 5: on the same 16GB-per-chip TPUv3, BigBird runs 8× longer sequences than dense BERT — up to 4096 tokens for QA, >3000 for summarization, DNA tokenized at ~8.78 bp per token.",
    "DNA tokenized at ~8.78 bp per BPE token; summarization inputs >3000 tokens",
    function (g) {
      var bx = 320, bw0 = 500, by = 190, bh = 52;
      TX(g, 90, by + 34, "dense BERT", { "font-size": 20, fill: C.ink, "font-weight": 700 });
      var b1 = S("rect", { x: bx, y: by, width: 0, height: bh, rx: 7, fill: C.gray }, g);
      var v1 = TX(g, bx + 16, by + 35, "", { "font-size": 20, fill: C.ink, "font-weight": 700 });
      TX(g, 90, by + 130, "BigBird", { "font-size": 20, fill: C.ink, "font-weight": 700 });
      var b2 = S("rect", { x: bx, y: by + 96, width: 0, height: bh, rx: 7, fill: C.teal }, g);
      var v2 = TX(g, bx + 16, by + 131, "", { "font-size": 20, fill: C.ink, "font-weight": 700 });
      var mult = TX(g, 560, 380, "8× longer", { "font-size": 40, "font-weight": 800, fill: C.orange, opacity: 0 });
      var n1 = TX(g, 90, 420, "same 16GB TPUv3 chip per core, 8 chips per model", { "font-size": 17, fill: C.sub });
      n1.setAttribute("opacity", 0);
      return {
        update: function (t) {
          var e = ease(t);
          b1.setAttribute("width", bw0 * (512 / 4096) * e);
          b2.setAttribute("width", bw0 * e);
          v1.textContent = Math.round(512 * e) + " tokens";
          v2.textContent = Math.round(4096 * e) + " tokens";
          mult.setAttribute("opacity", ease(clamp(t * 2 - 0.9, 0, 1)));
          n1.setAttribute("opacity", ease(clamp(t * 2 - 1.1, 0, 1)));
        }
      };
    });

  /* ============ scene 6 — headline QA results ============ */
  step("Step 6: BIGBIRD-ETC hits new SOTA on three QA test sets — NQ long-answer 77.8, TriviaQA 84.5, WikiHop-Verified 92.4 — plus 4096-token summarization.",
    "BigBird beats Longformer on TriviaQA (84.5 vs 77.3) and WikiHop (92.4 vs 85.3) — with linear cost",
    function (g) {
      var data = [
        { task: "HotpotQA", sub: "joint", v: 73.6, col: C.blue },
        { task: "NaturalQ", sub: "long-answer", v: 77.8, col: C.teal },
        { task: "TriviaQA", sub: "full wiki", v: 84.5, col: C.teal },
        { task: "WikiHop", sub: "verified", v: 92.4, col: C.orange }
      ];
      var base = 400, hmax = 240, bw = 110, x0 = 120, gap = 200;
      var bars = [], vl = [];
      data.forEach(function (d, i) {
        var x = x0 + i * gap, h = hmax * (d.v / 100);
        bars.push(S("rect", { x: x, y: base, width: bw, height: 0, rx: 6, fill: d.col }, g));
        vl.push({
          v: TX(g, x + bw / 2, base - 12, "", { "font-size": 22, "font-weight": 800, fill: d.col, "text-anchor": "middle" }),
          h: h, x: x
        });
        TX(g, x + bw / 2, base + 30, d.task, { "font-size": 17, fill: C.ink, "font-weight": 700, "text-anchor": "middle" });
        TX(g, x + bw / 2, base + 54, d.sub, { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      });
      S("line", { x1: 80, y1: base, x2: 900, y2: base, stroke: C.line, "stroke-width": 1 }, g);
      TX(g, 120, 140, "BIGBIRD-ETC — test set scores", { "font-size": 19, fill: C.ink, "font-weight": 700 });
      return {
        update: function (t) {
          data.forEach(function (d, i) {
            var e = ease(clamp(t * 1.7 - i * 0.16, 0, 1));
            var h = vl[i].h * e;
            bars[i].setAttribute("height", h);
            bars[i].setAttribute("y", base - h);
            vl[i].v.textContent = (d.v * e).toFixed(1);
            vl[i].v.setAttribute("y", base - h - 12);
          });
        }
      };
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
    TX(svg, 40, 54, "BIGBIRD: SPARSE ATTENTION THAT SCALES LINEARLY", { "font-size": 30, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "window + random + global attention — linear in n, universal approximator", { "font-size": 17, fill: C.sub });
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