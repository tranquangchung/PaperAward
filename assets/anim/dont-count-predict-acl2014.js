/* assets/anim/dont-count-predict-acl2014.js — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/glove-emnlp2014.js.
 * Usage: <script src="assets/anim/dont-count-predict-acl2014.js"></script>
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

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", gray: "#3d4956"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function arrow(g, x1, y1, x2, y2, col, dash) {
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2 }, g);
    if (dash) ln.setAttribute("stroke-dasharray", dash);
    var ang = Math.atan2(y2 - y1, x2 - x1), L = 9;
    var p = S("polygon", {
      points: x2 + "," + y2 + " " +
        (x2 - L * Math.cos(ang - 0.45)) + "," + (y2 - L * Math.sin(ang - 0.45)) + " " +
        (x2 - L * Math.cos(ang + 0.45)) + "," + (y2 - L * Math.sin(ang + 0.45)),
      fill: col
    }, g);
    return [ln, p];
  }
  function dot(g, x, y, r, col) { return S("circle", { cx: x, cy: y, r: r, fill: col }, g); }
  function panel(g, x, y, w, h, col) {
    return S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: "none", stroke: col || C.line, "stroke-width": 1.5 }, g);
  }
  function bar(g, x, y, w0, h, col) {
    return S("rect", { x: x, y: y, width: 0, height: h, rx: 4, fill: col }, g);
  }

  /* ============ scene 1 — one corpus, two families ============ */
  step("Step 1: the same 2.8B-token corpus (ukWaC + Wikipedia + BNC, top 300K words) feeds two rival families of embedding models.",
    "paper: Baroni, Dinu, Kruszewski, ACL 2014 · 36 count models vs. 48 predict models · 11 benchmark tasks",
    function (g) {
      var corp = S("rect", { x: 330, y: 130, width: 300, height: 64, rx: 10, fill: C.gray }, g);
      TX(g, 480, 158, "one corpus", { x: 480, y: 158, "text-anchor": "middle", fill: C.ink, "font-size": 18, "font-weight": 700 });
      TX(g, 480, 182, "2.8B tokens · 300K vocabulary", { x: 480, y: 182, "text-anchor": "middle", fill: C.sub, "font-size": 14 });
      var l1 = arrow(g, 430, 194, 250, 280, C.orange);
      var l2 = arrow(g, 530, 194, 710, 280, C.teal);
      panel(g, 90, 290, 320, 130, C.orange);
      TX(g, 250, 320, "CONTEXT-COUNTING", { x: 250, y: 320, "text-anchor": "middle", fill: C.orange, "font-size": 19, "font-weight": 800 });
      TX(g, 250, 348, "co-occurrence matrix + SVD/NMF", { x: 250, y: 348, "text-anchor": "middle", fill: C.sub, "font-size": 15 });
      TX(g, 250, 374, "36 configurations", { x: 250, y: 374, "text-anchor": "middle", fill: C.ink, "font-size": 16, "font-weight": 700 });
      TX(g, 250, 400, "DISSECT vectors, PMI/LMI scores", { x: 250, y: 400, "text-anchor": "middle", fill: C.dim, "font-size": 14 });
      panel(g, 550, 290, 320, 130, C.teal);
      TX(g, 710, 320, "CONTEXT-PREDICTING", { x: 710, y: 320, "text-anchor": "middle", fill: C.teal, "font-size": 19, "font-weight": 800 });
      TX(g, 710, 348, "neural nets guess a missing word", { x: 710, y: 348, "text-anchor": "middle", fill: C.sub, "font-size": 15 });
      TX(g, 710, 374, "48 configurations", { x: 710, y: 374, "text-anchor": "middle", fill: C.ink, "font-size": 16, "font-weight": 700 });
      TX(g, 710, 400, "word2vec CBOW, 200–500 dims", { x: 710, y: 400, "text-anchor": "middle", fill: C.dim, "font-size": 14 });
      var q = TX(g, 480, 470, "Which family represents meaning better? 11 tasks decide.", { x: 480, y: 470, "text-anchor": "middle", fill: C.ink, "font-size": 17, "font-weight": 700 });
      return {
        update: function (t) {
          var e = ease(t);
          corp.setAttribute("opacity", lerp(0.2, 1, clamp(t * 3, 0, 1)));
          l1[0].setAttribute("opacity", e); l2[0].setAttribute("opacity", e);
          q.setAttribute("opacity", clamp((t - 0.6) * 3, 0, 1));
        }
      };
    });

  /* ============ scene 2 — counting family ============ */
  step("Step 2: counting models tally context pairs in a window, score pairs with PPMI, then compress the huge sparse matrix to 200–500 dims.",
    "Tables 1–3: window 2 · PMI · SVD 300 dims · no subsampling = best count setup, mean rank 35 over 11 tasks",
    function (g) {
      TX(g, 60, 128, "1. count co-occurrences", { fill: C.ink, "font-size": 17, "font-weight": 700 });
      var words = ["river", "bank", "of", "water", "fish"];
      var i;
      for (i = 0; i < 5; i++) TX(g, 60 + i * 96, 164, words[i], { fill: i === 1 ? C.orange : C.sub, "font-size": 15, "font-weight": i === 1 ? 700 : 400 });
      var cnt = panel(g, 60, 186, 420, 96, C.line);
      var grid = [];
      for (var r = 0; r < 3; r++) for (var c2 = 0; c2 < 6; c2++) {
        grid.push(S("rect", { x: 76 + c2 * 66, y: 200 + r * 24, width: 58, height: 18, rx: 3, fill: (r === 1 && c2 === 2) ? C.orange : C.gray }, g));
      }
      TX(g, 270, 302, "X is 300K × 300K and almost all zeros", { x: 270, y: 302, "text-anchor": "middle", fill: C.dim, "font-size": 14 });
      TX(g, 60, 348, "2. PPMI reweights raw counts", { fill: C.ink, "font-size": 17, "font-weight": 700 });
      TX(g, 60, 380, "PMMI(w,c) = max{ P(w,c) / (P(w)P(c)) − 1, 0 }", { fill: C.sub, "font-size": 16 });
      TX(g, 60, 420, "3. SVD compresses:  M ≈ U_k Σ_k V_kᵀ", { fill: C.ink, "font-size": 17, "font-weight": 700 });
      panel(g, 540, 140, 380, 300, C.orange);
      TX(g, 730, 174, "best counting setup (Table 3)", { x: 730, y: 174, "text-anchor": "middle", fill: C.orange, "font-size": 17, "font-weight": 700 });
      TX(g, 730, 208, "window 2 · PPMI · SVD 300 · no sub.", { x: 730, y: 208, "text-anchor": "middle", fill: C.sub, "font-size": 15 });
      var big = TX(g, 730, 320, "35", { x: 730, y: 320, "text-anchor": "middle", fill: C.orange, "font-size": 88, "font-weight": 800 });
      TX(g, 730, 360, "mean rank over 11 tasks", { x: 730, y: 360, "text-anchor": "middle", fill: C.ink, "font-size": 17 });
      TX(g, 730, 404, "(rank 1 = best of all 84 models)", { x: 730, y: 404, "text-anchor": "middle", fill: C.dim, "font-size": 14 });
      return {
        update: function (t) {
          var e = ease(t);
          for (i = 0; i < grid.length; i++) grid[i].setAttribute("opacity", clamp(e * 2 - i / grid.length, 0, 1));
          big.setAttribute("opacity", clamp((t - 0.5) * 2, 0, 1));
        }
      };
    });

  /* ============ scene 3 — predicting family ============ */
  step("Step 3: predicting models hide a target word, read its context, and learn vectors by guessing the target — word2vec CBOW is the only predictor tested.",
    "Tables 1, 4: window 5 · 10 negative samples · subsampling on · 400 dims = best predict setup, mean rank 10",
    function (g) {
      TX(g, 60, 132, "mask the target, read the context, guess it back:", { fill: C.ink, "font-size": 17, "font-weight": 700 });
      var ctx = ["many", "fish", "swam", "upstream"];
      var i;
      for (i = 0; i < 4; i++) TX(g, 70 + i * 105, 172, ctx[i], { fill: C.sub, "font-size": 15 });
      var hidden = dot(g, 480, 250, 26, C.teal);
      TX(g, 480, 255, "h", { x: 480, y: 255, "text-anchor": "middle", fill: "#04231c", "font-size": 16, "font-weight": 800 });
      var wires = [];
      for (i = 0; i < 4; i++) wires.push(arrow(g, 70 + i * 105 + 30, 184, 462, 236, C.gray));
      var tgt = TX(g, 700, 258, "→ target:  river ?", { fill: C.ink, "font-size": 16, "font-weight": 700 });
      arrow(g, 512, 250, 620, 250, C.teal);
      TX(g, 60, 316, "softmax over 300K words (or negative sampling, k = 5 or 10)", { fill: C.sub, "font-size": 15 });
      TX(g, 60, 348, "loss trains input + output vectors; wrong guesses push weights down", { fill: C.sub, "font-size": 15 });
      panel(g, 540, 380, 380, 92, C.teal);
      TX(g, 730, 410, "best predict setup (Table 4)", { x: 730, y: 410, "text-anchor": "middle", fill: C.teal, "font-size": 16, "font-weight": 700 });
      var big = TX(g, 730, 452, "mean rank 10 of 84", { x: 730, y: 452, "text-anchor": "middle", fill: C.ink, "font-size": 20, "font-weight": 800 });
      TX(g, 60, 424, "48 predictor configs swept:", { fill: C.ink, "font-size": 16, "font-weight": 700 });
      TX(g, 60, 450, "window · hierarchical softmax vs. neg. sampling · subsampling · dims", { fill: C.dim, "font-size": 14 });
      return {
        update: function (t) {
          var e = ease(t);
          for (i = 0; i < wires.length; i++) wires[i][0].setAttribute("opacity", clamp(e * 2 - i * 0.2, 0, 1));
          tgt.setAttribute("opacity", clamp((t - 0.4) * 2.5, 0, 1));
          big.setAttribute("opacity", clamp((t - 0.55) * 2.5, 0, 1));
        }
      };
    });

  /* ============ scene 4 — task-by-task, predict wins ============ */
  step("Step 4: on most tasks the best predict setup beats the best count setup — semantic analogies jump from 43 to 67.",
    "Table 2 (best setups): rg 70→83 · TOEFL 76→86 · analogies 43→67 · count keeps only esslli and mcrae",
    function (g) {
      var tasks = [
        { n: "rg", a: 70, b: 83 },
        { n: "TOEFL", a: 76, b: 86 },
        { n: "analogies", a: 43, b: 67 },
        { n: "men", a: 72, b: 80 }
      ];
      var rows = [], i;
      TX(g, 60, 130, "best single count vs. best single predict, per task", { fill: C.ink, "font-size": 17, "font-weight": 700 });
      for (i = 0; i < tasks.length; i++) {
        var y = 170 + i * 76;
        TX(g, 60, y + 18, tasks[i].n, { fill: C.sub, "font-size": 16, "font-weight": 700 });
        var r1 = bar(g, 200, y, 0, 22, C.orange);
        var r2 = bar(g, 200, y + 26, 0, 22, C.teal);
        var v1 = TX(g, 206, y + 16, "", { fill: C.orange, "font-size": 14, "font-weight": 700 });
        var v2 = TX(g, 206, y + 42, "", { fill: C.teal, "font-size": 14, "font-weight": 700 });
        rows.push({ r1: r1, r2: r2, v1: v1, v2: v2, d: tasks[i] });
      }
      var sc = 700 / 100;
      return {
        update: function (t) {
          for (var j = 0; j < rows.length; j++) {
            var rw = rows[j], e = ease(clamp(t * 1.6 - j * 0.12, 0, 1));
            rw.r1.setAttribute("width", rw.d.a * sc * e);
            rw.r2.setAttribute("width", rw.d.b * sc * e);
            rw.v1.textContent = String(Math.round(rw.d.a * e));
            rw.v2.textContent = String(Math.round(rw.d.b * e));
            rw.v1.setAttribute("x", 206 + rw.d.a * sc * e);
            rw.v2.setAttribute("x", 206 + rw.d.b * sc * e);
          }
        }
      };
    });

  /* ============ scene 5 — robustness ============ */
  step("Step 5: yet tuning matters differently — the worst count config collapses on relatedness (rg 11) while the worst predict config barely drops.",
    "Tables 3–4: worst count rg 11 vs. best 74; worst predict rg 74 vs. best 84 — predict models are more robust",
    function (g) {
      panel(g, 70, 130, 380, 320, C.orange);
      TX(g, 260, 164, "worst vs. best COUNT (rg)", { x: 260, y: 164, "text-anchor": "middle", fill: C.orange, "font-size": 18, "font-weight": 800 });
      TX(g, 260, 196, "win-2 · LMI · NMF 400 · no sub.", { x: 260, y: 196, "text-anchor": "middle", fill: C.dim, "font-size": 14 });
      var bA = bar(g, 120, 240, 0, 30, C.orange);
      var bB = bar(g, 120, 300, 0, 30, C.orange);
      TX(g, 260, 262, "worst: rg 11", { x: 260, y: 262, "text-anchor": "middle", fill: C.ink, "font-size": 17, "font-weight": 700 });
      TX(g, 260, 322, "best: rg 74", { x: 260, y: 322, "text-anchor": "middle", fill: C.ink, "font-size": 17, "font-weight": 700 });
      var arrowD = TX(g, 260, 400, "63-point swing", { x: 260, y: 400, "text-anchor": "middle", fill: C.red, "font-size": 18, "font-weight": 800 });
      panel(g, 510, 130, 380, 320, C.teal);
      TX(g, 700, 164, "worst vs. best PREDICT (rg)", { x: 700, y: 164, "text-anchor": "middle", fill: C.teal, "font-size": 18, "font-weight": 800 });
      TX(g, 700, 196, "win-2 · hier. softmax · no sub. · 200", { x: 700, y: 196, "text-anchor": "middle", fill: C.dim, "font-size": 14 });
      TX(g, 700, 262, "worst: rg 74", { x: 700, y: 262, "text-anchor": "middle", fill: C.ink, "font-size": 17, "font-weight": 700 });
      TX(g, 700, 322, "best: rg 84", { x: 700, y: 322, "text-anchor": "middle", fill: C.ink, "font-size": 17, "font-weight": 700 });
      var arrowP = TX(g, 700, 400, "10-point swing", { x: 700, y: 400, "text-anchor": "middle", fill: C.teal, "font-size": 18, "font-weight": 800 });
      var note = TX(g, 480, 480, "esslli is the exception: worst predict 82 > best predict 77 — a 44-concept set punishes tuning", { x: 480, y: 480, "text-anchor": "middle", fill: C.dim, "font-size": 14 });
      return {
        update: function (t) {
          var e = ease(clamp(t * 1.5, 0, 1));
          bA.setAttribute("width", 60 * e); bB.setAttribute("width", 340 * e);
          arrowD.setAttribute("opacity", clamp((t - 0.5) * 2, 0, 1));
          arrowP.setAttribute("opacity", clamp((t - 0.6) * 2, 0, 1));
          note.setAttribute("opacity", clamp((t - 0.75) * 3, 0, 1));
        }
      };
    });

  /* ============ scene 6 — headline ============ */
  step("Step 6: the verdict — predict beats count. Mean rank 10 vs. 35; the gap is not a tuning accident.",
    "Tables 3–4: rank averaged over 11 tasks · best of 36 count = rank 35 · best of 48 predict = rank 10",
    function (g) {
      var bA = bar(g, 130, 200, 0, 54, C.orange);
      var bB = bar(g, 130, 300, 0, 54, C.teal);
      var vA = TX(g, 150, 236, "", { fill: C.orange, "font-size": 26, "font-weight": 800 });
      var vB = TX(g, 150, 336, "", { fill: C.teal, "font-size": 26, "font-weight": 800 });
      TX(g, 130, 186, "counting (best of 36)", { fill: C.orange, "font-size": 17, "font-weight": 700 });
      TX(g, 130, 286, "predicting (best of 48)", { fill: C.teal, "font-size": 17, "font-weight": 700 });
      var headline = TX(g, 480, 440, "DON'T COUNT — PREDICT!", { x: 480, y: 440, "text-anchor": "middle", fill: C.ink, "font-size": 40, "font-weight": 800 });
      var sub = TX(g, 480, 476, "word-vectors learned by prediction became the default for the next decade of NLP", { x: 480, y: 476, "text-anchor": "middle", fill: C.sub, "font-size": 16 });
      return {
        update: function (t) {
          var e = ease(clamp(t * 1.4, 0, 1));
          var wA = 620 * e * 0.42, wB = 620 * e * 0.12;
          bA.setAttribute("width", wA);
          bB.setAttribute("width", wB);
          vA.setAttribute("x", 130 + wA + 16);
          vB.setAttribute("x", 130 + wB + 16);
          vA.textContent = "mean rank " + Math.round(35 * e);
          vB.textContent = "mean rank " + Math.round(10 * e);
          headline.setAttribute("opacity", clamp((t - 0.55) * 2.5, 0, 1));
          sub.setAttribute("opacity", clamp((t - 0.75) * 3, 0, 1));
        }
      };
    });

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
    TX(svg, 40, 54, "36 COUNTING VS. 48 PREDICTING MODELS", { "font-size": 30, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Same 2.8B-token corpus, same 11 benchmarks: context-predicting vectors win — best mean rank 10 vs. 35", { "font-size": 17, fill: C.sub });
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