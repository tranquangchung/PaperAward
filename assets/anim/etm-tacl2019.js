/* ETM: Topic Modeling in Embedding Spaces — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/replug-naacl2024.js.
 * Usage: <script src="assets/anim/etm-tacl2019.js"></script>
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
  /* arrow: horizontal line with head at right end; .grow(e) animates it 0→1 */
  function arrow(g, x, y, len, color, w) {
    var grp = S("g", {}, g);
    var ln = S("line", { x1: x, y1: y, x2: x + 2, y2: y, stroke: color, "stroke-width": w || 3 }, grp);
    var hd = S("path", { d: "M" + (x + len) + " " + y + " l-9 -5 v10 z", fill: color, opacity: 0 }, grp);
    return {
      g: grp,
      grow: function (e) {
        ln.setAttribute("x2", x + Math.max(2, len * e - 9));
        hd.setAttribute("transform", "translate(" + (-(1 - e) * len) + ",0)");
        hd.setAttribute("opacity", e > 0.03 ? 1 : 0);
      }
    };
  }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#c084fc", grey: "#3d4956"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

/* ---------- Scene 1: LDA cracks as vocab grows ---------- */
step("LDA degrades as the vocabulary grows", "Fig 4: held-out likelihood falls for LDA but stays flat for ETM", function (g) {
  var panelL = S("g", { opacity: 0 }, g);
  TX(panelL, 60, 60, "vocabulary size over corpus versions", { fill: C.ink, "font-size": 17 });
  /* two bar pairs: 20NewsGroup and NYT */
  function bar(grp, x, h, color, label) {
    S("rect", { x: x, y: 300 - h, width: 70, height: h, rx: 4, fill: color, opacity: 0.85 }, grp);
    TX(grp, x + 8, 300 - h - 10, label, { "font-size": 14, fill: C.sub });
  }
  bar(panelL, 90, 19, C.grey, "3,102");
  bar(panelL, 175, 112, C.red, "52,258");
  TX(panelL, 90, 328, "20NewsGroup", { "font-size": 14, fill: C.dim });
  bar(panelL, 300, 25, C.grey, "9,842");
  bar(panelL, 385, 150, C.red, "212,237");
  TX(panelL, 300, 328, "New York Times", { "font-size": 14, fill: C.dim });
  var axis = S("line", { x1: 60, y1: 300, x2: 480, y2: 300, stroke: C.line, "stroke-width": 2 }, panelL);

  var panelR = S("g", { opacity: 0 }, g);
  TX(panelR, 540, 60, "a typical LDA topic, large vocab", { fill: C.ink, "font-size": 17 });
  var words = ["the", "bank", "of", "money", "loan", "and", "river", "interest", "water", "said", "fish", "company"];
  for (var i = 0; i < words.length; i++) {
    var wx = 545 + (i % 4) * 95, wy = 110 + Math.floor(i / 4) * 56;
    S("rect", { x: wx, y: wy, width: 86, height: 40, rx: 8, fill: "#171c23", stroke: C.line, "stroke-width": 1 }, panelR);
    TX(panelR, wx + 10, wy + 26, words[i], { "font-size": 15, fill: i % 3 === 0 ? C.dim : C.sub });
  }
  TX(panelR, 545, 320, "stop words bleed into every topic; rare words", { "font-size": 14, fill: C.dim });
  TX(panelR, 545, 342, "get their own topics; quality drops.", { "font-size": 14, fill: C.dim });

  var i = 0;
  return {
    update: function (t) {
      panelL.setAttribute("opacity", ease(t / 0.3).toFixed(2));
      panelR.setAttribute("opacity", ease((t - 0.3) / 0.3).toFixed(2));
    }
  };
});

/* ---------- Scene 2: topics live in embedding space ---------- */
step("ETM places topics as points in embedding space", "each word w has a vector ρw; each topic k is a point αk", function (g) {
  var grp = S("g", { opacity: 0 }, g);
  /* finance cluster, left */
  var fin = [[170, 160, "bank"], [235, 130, "money"], [215, 200, "loan"], [150, 225, "interest"]];
  var nat = [[610, 150, "river"], [675, 120, "water"], [655, 190, "fish"], [590, 215, "trees"]];
  var pts = fin.concat(nat);
  for (var i = 0; i < pts.length; i++) {
    S("circle", { cx: pts[i][0], cy: pts[i][1], r: 6, fill: i < 4 ? C.teal : C.blue }, grp);
    TX(grp, pts[i][0] + 11, pts[i][1] + 5, pts[i][2], { "font-size": 15, fill: C.ink });
  }
  /* topic points */
  S("circle", { cx: 195, cy: 175, r: 9, fill: "none", stroke: C.orange, "stroke-width": 2.5 }, grp);
  TX(grp, 148, 268, "α finance", { "font-size": 15, fill: C.orange });
  S("circle", { cx: 635, cy: 165, r: 9, fill: "none", stroke: C.purple, "stroke-width": 2.5 }, grp);
  TX(grp, 590, 258, "α nature", { "font-size": 15, fill: C.purple });
  TX(grp, 60, 90, "300-dimensional embedding space (schematic)", { "font-size": 14, fill: C.dim });
  /* inner product annotation */
  var a1 = arrow(grp, 265, 300, 150, C.orange);
  var a2 = arrow(grp, 265, 330, 150, C.purple);
  var lab = TX(grp, 265, 292, "", { "font-size": 15, fill: C.ink });
  lab.textContent = "";
  var ann = TX(grp, 430, 336, "score(w, k) = ρw · αk", { "font-size": 16, fill: C.ink });
  ann.setAttribute("opacity", 0);
  var sub = TX(grp, 60, 380, "words near αfinance score high on finance; the geometry replaces the free word–topic matrix", { "font-size": 14, fill: C.dim });
  sub.setAttribute("opacity", 0);

  return {
    update: function (t) {
      grp.setAttribute("opacity", ease(t / 0.25).toFixed(2));
      a1.grow(ease((t - 0.35) / 0.25));
      a2.grow(ease((t - 0.45) / 0.25));
      ann.setAttribute("opacity", ease((t - 0.6) / 0.2).toFixed(2));
      sub.setAttribute("opacity", ease((t - 0.7) / 0.2).toFixed(2));
    }
  };
});

/* ---------- Scene 3: softmax of inner products ---------- */
step("topic word distributions = softmax of inner products", "βkw ∝ exp(ρw · αk); toy numbers from the walkthrough", function (g) {
  var grp = S("g", { opacity: 0 }, g);
  TX(grp, 60, 66, "p(w | k) for a tiny 2-topic model", { fill: C.ink, "font-size": 17 });
  /* left: finance topic */
  var finRows = [["bank", 0.261], ["money", 0.236], ["loan", 0.214]];
  var natRows = [["water", 0.263], ["river", 0.238], ["fish", 0.216]];
  function rows(x0, color, title, data) {
    TX(grp, x0, 100, title, { "font-size": 15, fill: color });
    var out = [];
    for (var i = 0; i < data.length; i++) {
      var y = 130 + i * 46;
      TX(grp, x0, y + 16, data[i][0], { "font-size": 15, fill: C.sub });
      var bar = S("rect", { x: x0 + 70, y: y, width: 0, height: 22, rx: 4, fill: color, opacity: 0.85 }, grp);
      var num = TX(grp, x0 + 70 + data[i][1] * 620 + 8, y + 16, data[i][1].toFixed(3), { "font-size": 14, fill: C.ink });
      num.setAttribute("opacity", 0);
      out.push({ bar: bar, num: num, w: data[i][1] * 620, x0: x0 });
    }
    return out;
  }
  var b1 = rows(60, C.teal, "topic: finance", finRows);
  var b2 = rows(480, C.purple, "topic: nature", natRows);
  var note = TX(grp, 60, 300, "bank scores 0.261 on finance but only 0.139 on a 70/30 finance/nature document", { "font-size": 14, fill: C.dim });
  note.setAttribute("opacity", 0);
  var note2 = TX(grp, 60, 324, "river scores 0.139 overall — mixing two topics sharpens each distribution", { "font-size": 14, fill: C.dim });
  note2.setAttribute("opacity", 0);

  return {
    update: function (t) {
      grp.setAttribute("opacity", ease(t / 0.2).toFixed(2));
      var all = b1.concat(b2);
      for (var i = 0; i < all.length; i++) {
        var e = ease((t - 0.15 - i * 0.06) / 0.3);
        all[i].bar.setAttribute("width", (all[i].w * e).toFixed(1));
        all[i].num.setAttribute("opacity", e > 0.9 ? 1 : 0);
      }
      note.setAttribute("opacity", ease((t - 0.7) / 0.15).toFixed(2));
      note2.setAttribute("opacity", ease((t - 0.78) / 0.15).toFixed(2));
    }
  };
});

/* ---------- Scene 4: amortized inference ---------- */
step("a neural network infers each document's topic mix", "q(θd | xd) = N(μd, Σd), pushed through softmax → logistic normal", function (g) {
  var grp = S("g", { opacity: 0 }, g);
  function box(x, y, w, h, title, sub, color) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: "#171c23", stroke: color, "stroke-width": 1.5 }, grp);
    TX(grp, x + 14, y + 26, title, { "font-size": 15, fill: color });
    if (sub) TX(grp, x + 14, y + 50, sub, { "font-size": 13, fill: C.dim });
  }
  box(50, 140, 190, 76, "document xd", "bag-of-words xd, L2-normalized", C.blue);
  box(300, 130, 220, 96, "inference NN (MLP)", "3 hidden layers → μd, Σd", C.teal);
  box(580, 140, 200, 76, "θd ~ logistic normal", "softmax(δd), δd ~ N(μd, Σd)", C.purple);
  box(580, 260, 200, 70, "topic z ~ Cat(θd)", "one topic per word token", C.orange);
  var a1 = arrow(grp, 244, 178, 52, C.dim);
  var a2 = arrow(grp, 524, 178, 52, C.dim);
  var a3 = S("path", { d: "M680 220 L680 252 M674 246 L680 256 L686 246", stroke: C.dim, "stroke-width": 3, fill: "none", opacity: 0 }, grp);
  var note = TX(grp, 50, 320, "amortized: one forward pass per document — no per-document sampling loop", { "font-size": 14, fill: C.dim });
  note.setAttribute("opacity", 0);
  var note2 = TX(grp, 50, 344, "θd keeps full covariance, so topics can co-occur within one document", { "font-size": 14, fill: C.dim });
  note2.setAttribute("opacity", 0);

  return {
    update: function (t) {
      grp.setAttribute("opacity", ease(t / 0.2).toFixed(2));
      a1.grow(ease((t - 0.25) / 0.2));
      a2.grow(ease((t - 0.45) / 0.2));
      a3.setAttribute("opacity", ease((t - 0.6) / 0.15).toFixed(2));
      note.setAttribute("opacity", ease((t - 0.7) / 0.15).toFixed(2));
      note2.setAttribute("opacity", ease((t - 0.8) / 0.15).toFixed(2));
    }
  };
});

/* ---------- Scene 5: training loop ---------- */
step("training = maximize the ELBO with stochastic gradient ascent", "Algorithm 1: minibatches of 1000 documents, Adam, learning rate 0.002", function (g) {
  var grp = S("g", { opacity: 0 }, g);
  var steps = [
    ["βk = softmax(ρT αk)", "induced topic word distributions", C.teal],
    ["sample batch of 1000 docs", "compute embeddings and θd posteriors", C.blue],
    ["score ELBO = E[log p] − KL", "reparameterized, one sample per doc", C.purple],
    ["Adam update ρ, α, NN weights", "local lr 0.002, L2 wd 1.2e-6", C.orange]
  ];
  var boxes = [];
  for (var i = 0; i < steps.length; i++) {
    var y = 90 + i * 78;
    var b = S("g", { opacity: 0 }, grp);
    S("rect", { x: 80, y: y, width: 430, height: 60, rx: 10, fill: "#171c23", stroke: steps[i][2], "stroke-width": 1.5 }, b);
    TX(b, 100, y + 26, (i + 1) + ". " + steps[i][0], { "font-size": 16, fill: C.ink });
    TX(b, 100, y + 48, steps[i][1], { "font-size": 13, fill: C.dim });
    boxes.push(b);
  }
  /* loop arrow back up */
  var loop = S("path", { d: "M540 340 C620 340 620 120 540 120 M548 114 L536 120 L548 126", stroke: C.dim, "stroke-width": 2.5, fill: "none", opacity: 0 }, grp);
  TX(grp, 640, 230, "repeat", { "font-size": 15, fill: C.dim });
  TX(grp, 640, 252, "until converged", { "font-size": 13, fill: C.dim });

  return {
    update: function (t) {
      grp.setAttribute("opacity", ease(t / 0.15).toFixed(2));
      for (var i = 0; i < boxes.length; i++) boxes[i].setAttribute("opacity", ease((t - 0.1 - i * 0.16) / 0.18).toFixed(2));
      loop.setAttribute("opacity", ease((t - 0.75) / 0.2).toFixed(2));
    }
  };
});

/* ---------- Scene 6: headline result ---------- */
step("ETM recovers more coherent topics than LDA at scale", "Table 3: quality 0.0405 vs 0.0173 — a 2.3× gain on 1.8M NYT documents", function (g) {
  var grp = S("g", { opacity: 0 }, g);
  var rows = [
    ["LDA", 0.0173, C.grey],
    ["Δ-NVDM", 0.0187, C.blue],
    ["Labeled ETM", 0.0405, C.teal]
  ];
  TX(grp, 80, 76, "topic quality (higher is better), Table 3", { fill: C.ink, "font-size": 17 });
  var bars = [];
  for (var i = 0; i < rows.length; i++) {
    var y = 120 + i * 84;
    var row = S("g", { opacity: 0 }, grp);
    TX(row, 80, y + 24, rows[i][0], { "font-size": 16, fill: C.sub });
    var bar = S("rect", { x: 240, y: y, width: 0, height: 34, rx: 5, fill: rows[i][2], opacity: 0.9 }, row);
    var num = TX(row, 240 + rows[i][1] * 13000 + 10, y + 24, rows[i][1].toFixed(4), { "font-size": 15, fill: C.ink });
    bars.push({ row: row, bar: bar, num: num, w: rows[i][1] * 13000 });
  }
  var note = TX(grp, 80, 400, "coherence 0.13 → 0.18, diversity 0.14 → 0.22: every column improves", { "font-size": 14, fill: C.dim });
  note.setAttribute("opacity", 0);
  var note2 = TX(grp, 80, 424, "and unlike LDA, ETM stays stable when vocabulary grows 3,102 → 212,237", { "font-size": 14, fill: C.dim });
  note2.setAttribute("opacity", 0);

  return {
    update: function (t) {
      grp.setAttribute("opacity", ease(t / 0.15).toFixed(2));
      for (var i = 0; i < bars.length; i++) {
        var e = ease((t - 0.1 - i * 0.18) / 0.25);
        bars[i].row.setAttribute("opacity", e.toFixed(2));
        bars[i].bar.setAttribute("width", (bars[i].w * e).toFixed(1));
        bars[i].num.setAttribute("opacity", e > 0.95 ? 1 : 0);
      }
      note.setAttribute("opacity", ease((t - 0.75) / 0.15).toFixed(2));
      note2.setAttribute("opacity", ease((t - 0.83) / 0.15).toFixed(2));
    }
  };
});  var DUR = 2600, HOLD = 500; /* ms per step, pause between steps */

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "ETM: topics in embedding space", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Topics are points in a word-embedding space; a neural network infers each document's mix.", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none", transform: "translate(0,46)" }, svg);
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