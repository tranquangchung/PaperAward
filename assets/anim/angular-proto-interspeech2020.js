/* assets/anim/angular-proto-interspeech2020.js - animated explainer for
   In Defence of Metric Learning for Speaker Recognition (Interspeech
   2020, Chung et al.). Shared engine lineage.
 * Usage: <script src="assets/anim/angular-proto-interspeech2020.js"></script>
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

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#a78bfa", gray: "#3d4956"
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
      set: function (vals) { for (var i = 0; i < defs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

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

  /* local helpers for this paper's scenes */
  function hbar(g, x, y, w, h, col) {
    return S("rect", { x: x, y: y, width: Math.max(2, w), height: h, rx: 4, fill: col }, g);
  }
  function ring(g, x, y, r, col) {
    S("circle", { cx: x, cy: y, r: r, fill: "none", stroke: col, "stroke-width": 2.5 }, g);
  }

  /* ================= scene 1 — open-set geometry ================= */
  step(
    "Open-set speaker verification scores an unseen speaker's query embedding against every trained speaker. It works only when same-speaker distances (intra) are much smaller than different-speaker distances (inter) - the geometry every loss below is trying to create.",
    "Query vs 5,994 trained speakers: intra small, inter large",
    function (g) {
      var aDots = [[190, 190], [240, 175], [215, 225], [265, 205], [235, 250]];
      var bDots = [[600, 180], [655, 170], [630, 225], [700, 195], [675, 245]];
      var i;
      for (i = 0; i < aDots.length; i++) dot(g, aDots[i][0], aDots[i][1], 8, C.teal);
      for (i = 0; i < bDots.length; i++) dot(g, bDots[i][0], bDots[i][1], 8, C.blue);
      TX(g, 480, 122, "Open-set scoring: the query's speaker was never trained on", { "font-size": 15, "text-anchor": "middle", fill: C.orange, "font-weight": 700 });
      dot(g, 320, 220, 10, C.orange);
      TX(g, 320, 248, "query (unseen)", { "font-size": 12, "text-anchor": "middle", fill: C.orange });
      arrow(g, 306, 213, 274, 208, C.teal);
      TX(g, 296, 178, "intra: small", { "font-size": 12, "text-anchor": "middle", fill: C.teal });
      arrow(g, 334, 214, 586, 186, C.red);
      TX(g, 462, 172, "inter: large", { "font-size": 13, "text-anchor": "middle", fill: C.red });
      TX(g, 228, 292, "speaker A (trained)", { "font-size": 13, "text-anchor": "middle", fill: C.teal });
      TX(g, 650, 292, "speaker B (trained)", { "font-size": 13, "text-anchor": "middle", fill: C.blue });
      TX(g, 480, 345, "Embeddings succeed when intra << inter - every loss below optimises exactly this", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "speakers in training" },
        { x: 480, c: C.orange, label: "test speakers seen" },
        { x: 760, c: C.blue, label: "pair scores per trial" }
      ]);
      ctr.set(["5,994", "0", "100"]);
    }
  );

  /* ================= scene 2 — margin softmax brittleness ================= */
  step(
    "Classification losses gain a margin: AM-Softmax subtracts m from the target cosine, AAM-Softmax adds m inside the cosine, both scaled by s. Powerful but brittle - AAM with m=0.3, s=30 diverges (EER 10.55 on Thin ResNet-34) unless the margin is ramped from 0.1 after 100 epochs.",
    "Margins sharpen but can diverge; curriculum rescues m=0.3",
    function (g) {
      TX(g, 480, 122, "Margin softmax: sharper targets, brittle at large m", { "font-size": 15, "text-anchor": "middle", fill: C.orange, "font-weight": 700 });
      arrow(g, 150, 270, 288, 182, C.teal);
      arrow(g, 150, 270, 298, 254, C.blue);
      dot(g, 150, 270, 4, C.gray);
      TX(g, 296, 174, "W_true", { "font-size": 13, fill: C.teal });
      TX(g, 306, 262, "x_i", { "font-size": 13, fill: C.blue });
      TX(g, 232, 232, "theta", { "font-size": 13, fill: C.sub });
      TX(g, 225, 315, "AM:  cos theta - m", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
      TX(g, 225, 337, "AAM:  cos(theta + m)", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
      TX(g, 225, 362, "grid: m in {0.1..0.4} x s in {15,30,50}", { "font-size": 12, "text-anchor": "middle", fill: C.dim });
      var rows = [
        ["AAM m=0.3 s=30", 10.55, C.red],
        ["AAM + curriculum", 2.39, C.teal],
        ["AM m=0.2 s=30", 2.40, C.blue]
      ];
      var i, y;
      for (i = 0; i < rows.length; i++) {
        y = 180 + i * 46;
        TX(g, 555, y + 13, rows[i][0], { "font-size": 13, "text-anchor": "end", fill: C.sub });
        hbar(g, 565, y, rows[i][1] * 30, 18, rows[i][2]);
        TX(g, 565 + rows[i][1] * 30 + 10, y + 14, rows[i][1].toFixed(2), { "font-size": 14, "font-weight": 700, fill: rows[i][2] });
      }
      TX(g, 720, 148, "EER % - Thin ResNet-34", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
      TX(g, 720, 345, "m=0.3 diverges from random init", { "font-size": 12, "text-anchor": "middle", fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 200, c: C.red, label: "EER diverged (Thin)" },
        { x: 480, c: C.teal, label: "EER with curriculum" },
        { x: 760, c: C.orange, label: "margin ramp at epoch 100" }
      ]);
      ctr.set(["10.55", "2.39", "0.1->0.3"]);
    }
  );

  /* ================= scene 3 — triplet + hard negative mining ================= */
  step(
    "Triplet loss pulls an anchor toward a same-speaker positive and pushes it from a negative by margin m. Curriculum hard negative mining switches on after 100 epochs and keeps only the hardest 1% of negatives - vanilla triplet with m=0.2 matches tuned AM-Softmax.",
    "Vanilla triplet (m=0.2) ~= tuned margin softmax",
    function (g) {
      TX(g, 480, 122, "Triplet loss: pull positives, push the hardest negative", { "font-size": 15, "text-anchor": "middle", fill: C.orange, "font-weight": 700 });
      dot(g, 170, 240, 10, C.orange);
      TX(g, 170, 272, "anchor", { "font-size": 12, "text-anchor": "middle", fill: C.orange });
      dot(g, 280, 180, 9, C.teal);
      TX(g, 285, 158, "positive (same speaker)", { "font-size": 12, "text-anchor": "middle", fill: C.teal });
      arrow(g, 182, 230, 268, 190, C.teal);
      TX(g, 212, 196, "pull", { "font-size": 12, fill: C.teal });
      dot(g, 430, 270, 9, C.blue);
      TX(g, 430, 300, "hardest negative (1%)", { "font-size": 12, "text-anchor": "middle", fill: C.blue });
      arrow(g, 184, 248, 416, 266, C.red);
      TX(g, 296, 238, "push", { "font-size": 12, fill: C.red });
      var nd = [[600, 180], [660, 230], [720, 180], [680, 285]];
      var i;
      for (i = 0; i < nd.length; i++) dot(g, nd[i][0], nd[i][1], 7, C.dim);
      TX(g, 660, 322, "other negatives: ignored after CHNM", { "font-size": 12, "text-anchor": "middle", fill: C.dim });
      TX(g, 480, 365, "max(0,  ||a - p||^2 - ||a - n||^2 + m)", { "font-size": 15, "text-anchor": "middle", fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "best triplet margin" },
        { x: 480, c: C.blue, label: "hardest negatives kept" },
        { x: 760, c: C.orange, label: "epochs before mining on" }
      ]);
      ctr.set(["0.2", "1%", "100"]);
    }
  );

  /* ================= scene 4 — prototypical centroids ================= */
  step(
    "Prototypical networks average M-1 support utterances into a centroid and classify the reserved query with a softmax over squared distances to all N centroids. Matching M to the test scenario removes a hyperparameter; the softmax auto-mines hard negatives.",
    "Softmax over centroid distances = automatic hard mining",
    function (g) {
      var cols = [[180, C.teal, "speaker A"], [450, C.blue, "speaker B"], [720, C.purple, "speaker C"]];
      var i, x, col;
      TX(g, 480, 122, "Prototypical: classify a query by distance to speaker centroids", { "font-size": 15, "text-anchor": "middle", fill: C.orange, "font-weight": 700 });
      for (i = 0; i < cols.length; i++) {
        x = cols[i][0]; col = cols[i][1];
        dot(g, x - 22, 255, 8, col);
        dot(g, x + 22, 255, 8, col);
        ring(g, x, 215, 13, col);
        TX(g, x + 20, 204, "centroid", { "font-size": 11, fill: col });
        TX(g, x, 300, cols[i][2] + " - M=2", { "font-size": 12, "text-anchor": "middle", fill: C.sub });
      }
      dot(g, 180, 140, 9, C.orange);
      TX(g, 148, 136, "query", { "font-size": 12, "text-anchor": "end", fill: C.orange });
      arrow(g, 180, 152, 180, 198, C.teal);
      TX(g, 196, 170, "S_jj", { "font-size": 12, fill: C.teal });
      arrow(g, 190, 144, 434, 206, C.red, "5 4");
      arrow(g, 190, 140, 704, 204, C.red, "5 4");
      TX(g, 312, 162, "S_jk", { "font-size": 12, fill: C.red });
      TX(g, 566, 158, "S_jk", { "font-size": 12, fill: C.red });
      TX(g, 480, 340, "centroid = mean of M-1 supports; query = last utterance", { "font-size": 12, "text-anchor": "middle", fill: C.dim });
      TX(g, 480, 365, "softmax over distances -> hardest centroid dominates gradients", { "font-size": 12, "text-anchor": "middle", fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "EER proto M=2 (Thin)" },
        { x: 480, c: C.purple, label: "EER proto (VGG)" },
        { x: 760, c: C.orange, label: "M matched to test" }
      ]);
      ctr.set(["2.34", "4.59", "M"]);
    }
  );

  /* ================= scene 5 — angular prototypical ================= */
  step(
    "The paper's angular prototypical loss replaces squared distance with cosine similarity, scaled by learnable w and shifted by learnable b - scale-invariant, so training converges stably without any margin. Bigger batches help: EER falls 2.37 to 2.21 as batch grows 200 to 800.",
    "Cosine + learnable (w, b): stable, margin-free, batch-scalable",
    function (g) {
      TX(g, 480, 122, "Angular prototypical: cosine + learnable scale, no margins", { "font-size": 15, "text-anchor": "middle", fill: C.orange, "font-weight": 700 });
      arrow(g, 140, 280, 298, 210, C.teal);
      arrow(g, 140, 280, 283, 264, C.orange);
      dot(g, 140, 280, 4, C.gray);
      TX(g, 306, 205, "c_k", { "font-size": 13, fill: C.teal });
      TX(g, 292, 272, "x_jM", { "font-size": 13, fill: C.orange });
      TX(g, 238, 248, "theta", { "font-size": 13, fill: C.sub });
      TX(g, 220, 322, "S_jk = w * cos(x, c_k) + b", { "font-size": 15, "text-anchor": "middle", fill: C.sub, "font-weight": 700 });
      TX(g, 220, 348, "cosine => scale-invariant => stable convergence", { "font-size": 12, "text-anchor": "middle", fill: C.dim });
      var rows = [
        ["batch 200", 2.37, C.blue],
        ["batch 400", 2.31, C.blue],
        ["batch 600", 2.32, C.blue],
        ["batch 800", 2.21, C.teal]
      ];
      var i, y;
      for (i = 0; i < rows.length; i++) {
        y = 180 + i * 42;
        TX(g, 555, y + 13, rows[i][0], { "font-size": 13, "text-anchor": "end", fill: C.sub });
        hbar(g, 565, y, (rows[i][1] - 2.0) * 130 + 40, 18, rows[i][2]);
        TX(g, 565 + (rows[i][1] - 2.0) * 130 + 48, y + 14, rows[i][1].toFixed(2), { "font-size": 14, "font-weight": 700, fill: rows[i][2] });
      }
      TX(g, 720, 148, "EER % vs batch size - Thin", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
      TX(g, 720, 372, "only metric losses improve with batch", { "font-size": 12, "text-anchor": "middle", fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 200, c: C.purple, label: "learnable scale & bias" },
        { x: 480, c: C.teal, label: "EER batch 800 (Thin)" },
        { x: 760, c: C.orange, label: "margin hyperparameters" }
      ]);
      ctr.set(["w, b", "2.21", "0"]);
    }
  );

  /* ================= scene 6 — headline result ================= */
  step(
    "Under identical trunks, data and budget (over 20,000 GPU-hours), angular prototypical M=2 wins on all three networks - EER 2.21 on Thin ResNet-34 vs 2.36 best classification, 2.52 GE2E, 2.60 triplet and 5.82 plain softmax.",
    "Angular prototypical: 2.21 / 4.29 / 2.22 EER across trunks",
    function (g) {
      var rows = [
        ["Angular proto M=2", 2.21, C.teal],
        ["Prototypical M=2", 2.34, C.purple],
        ["AAM-Softmax 0.2/30", 2.36, C.blue],
        ["GE2E M=3", 2.52, C.orange],
        ["Triplet m=0.2", 2.60, C.gray],
        ["Softmax", 5.82, C.dim]
      ];
      var i, y;
      TX(g, 480, 122, "The verdict: on every trunk, angular prototypical is best", { "font-size": 15, "text-anchor": "middle", fill: C.orange, "font-weight": 700 });
      for (i = 0; i < rows.length; i++) {
        y = 150 + i * 40;
        TX(g, 250, y + 14, rows[i][0], { "font-size": 13, "text-anchor": "end", fill: C.sub });
        hbar(g, 262, y, rows[i][1] * 92, 19, rows[i][2]);
        TX(g, 262 + rows[i][1] * 92 + 10, y + 15, rows[i][1].toFixed(2), { "font-size": 14, "font-weight": 700, fill: rows[i][2] });
      }
      TX(g, 480, 392, "EER on VoxCeleb1, Thin ResNet-34 - shorter is better; same trunk, data, budget", { "font-size": 12, "text-anchor": "middle", fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "EER Thin (angular)" },
        { x: 480, c: C.purple, label: "EER VGG (angular)" },
        { x: 760, c: C.orange, label: "GPU-hours compared" }
      ]);
      ctr.set(["2.21", "4.29", "20,000+"]);
    }
  );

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
    TX(svg, 40, 54, "IN DEFENCE OF METRIC LEARNING FOR SPEAKER RECOGNITION", { "font-size": 23, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Same trunks, same data: angular prototypical wins, EER 2.21 on VoxCeleb1 vs 2.40 margin softmax", { "font-size": 16, fill: C.sub });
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
    bNext.onclick = function () { idx = (idx + scenes.length - 1) % scenes.length; t = playing ? 0 : 1; render(); };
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