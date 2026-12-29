/* Deep Leakage from Gradients (Zhu, Liu, Han — NeurIPS 2019) — 7 scenes.
   All numbers from arXiv 1906.08935 (Tables 1–3, Figs 5–6). */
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
  function lerp(a, b, t) { return t < a ? a : t > b ? b : a + (b - a) * t; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  var DUR = 2600, HOLD = 500;
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function heading(g, str) { TX(g, 480, 118, str, { fill: C.ink, "font-size": 17, "font-weight": "600", "text-anchor": "middle", "font-family": "system-ui, sans-serif" }); }

  /* horizontal bar with label above + value at end */
  function hbar(g, x, y, w, h, col, label, valueText) {
    var grp = S("g", null, g);
    TX(grp, x, y - 7, label, { "font-size": 15, fill: C.sub });
    S("rect", { x: x, y: y, width: w, height: h, rx: 5, fill: C.line }, grp);
    var fill = S("rect", { x: x, y: y, width: 0, height: h, rx: 5, fill: col }, grp);
    var val = TX(grp, x + w + 10, y + h - 6, valueText, { "font-size": 15, "font-weight": 700, fill: col });
    val.setAttribute("opacity", 0);
    return {
      set: function (frac, showVal) {
        fill.setAttribute("width", Math.max(0, w * frac));
        if (showVal) val.setAttribute("opacity", 1);
      }
    };
  }

  /* ---------- Scene 1: the shared-gradient setting ---------- */
  step(
    "Federated and distributed training share only average gradients — everyone assumed those gradients hide the data.",
    "Eq. (2): the server only ever sees the average gradient of the batch.",
    function (g) {
      heading(g, "Scene 1 — training shares gradients, not data");
      /* client box */
      var cl = S("g", null, g);
      S("rect", { x: 80, y: 170, width: 250, height: 200, rx: 12, fill: "#141b22", stroke: C.line }, cl);
      TX(cl, 205, 205, "Client i", { "font-size": 19, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(cl, 205, 245, "private batch (xᵢ, yᵢ)", { "text-anchor": "middle", fill: C.teal });
      TX(cl, 205, 285, "model weights Wₜ", { "text-anchor": "middle" });
      TX(cl, 205, 325, "local gradient ∇Wₜ,ᵢ", { "text-anchor": "middle", fill: C.sub });
      /* server box */
      var sv = S("g", null, g);
      S("rect", { x: 630, y: 170, width: 250, height: 200, rx: 12, fill: "#141b22", stroke: C.line }, sv);
      TX(sv, 755, 205, "Server", { "font-size": 19, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(sv, 755, 250, "sees only ∇Wₜ", { "text-anchor": "middle", fill: C.teal });
      TX(sv, 755, 295, "never sees (x, y)", { "text-anchor": "middle" });
      TX(sv, 755, 335, "\"gradients are safe\"", { "text-anchor": "middle", fill: C.dim, "font-style": "italic" });
      /* arrow */
      S("line", { x1: 340, y1: 270, x2: 612, y2: 270, stroke: C.dim, "stroke-width": 2 }, g);
      S("path", { d: "M 612 270 l -12 -6 v 12 z", fill: C.dim }, g);
      TX(g, 480, 210, "∇Wₜ = (1/N) Σⱼ ∇Wₜ,ⱼ", { "font-size": 18, fill: C.ink, "text-anchor": "middle", "font-weight": 600 });
      TX(g, 480, 240, "(Eq. 2 — averaged over the batch)", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      var dot = S("circle", { cx: 340, cy: 270, r: 6, fill: C.orange }, g);
      TX(g, 480, 420, "Assumption: a gradient is a number — it cannot reveal pixels or words.", { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
      return {
        update: function (t) {
          var e = ease(t);
          dot.setAttribute("cx", lerp(345, 600, e));
          cl.setAttribute("opacity", clamp(t * 4, 0, 1));
          sv.setAttribute("opacity", clamp(t * 4 - 1, 0, 1));
        }
      };
    }
  );

  /* ---------- Scene 2: dummy data init ---------- */
  step(
    "The attacker starts from pure noise: dummy images x′ and dummy labels y′, both drawn from N(0,1).",
    "Algorithm 1: dummy data ~ N(0,1); the model weights W are public, so only x′ and y′ are optimized.",
    function (g) {
      heading(g, "Scene 2 — steps 1–3: start from pure noise");
      /* 5x5 noise grid */
      var gx = 130, gy = 180, cell = 26;
      for (var i = 0; i < 5; i++) {
        for (var j = 0; j < 5; j++) {
          var v = ((i * 7 + j * 13) % 17) / 17;
          S("rect", {
            x: gx + j * cell, y: gy + i * cell, width: cell - 2, height: cell - 2,
            fill: "rgb(" + Math.round(40 + v * 160) + "," + Math.round(50 + v * 150) + "," + Math.round(60 + v * 140) + ")"
          }, g);
        }
      }
      TX(g, gx + 65, gy + 150 + 26, "x′ ← N(0,1)", { "text-anchor": "middle", fill: C.teal, "font-weight": 600 });
      TX(g, gx + 65, gy + 150 + 52, "dummy image", { "text-anchor": "middle", fill: C.dim, "font-size": 14 });
      /* forward box */
      var fb = S("g", null, g);
      S("rect", { x: 380, y: 185, width: 230, height: 150, rx: 12, fill: "#141b22", stroke: C.line }, fb);
      TX(fb, 495, 218, "Forward pass", { "text-anchor": "middle", "font-weight": 700, fill: C.ink });
      TX(fb, 495, 252, "loss ℓ(F(x′, W), y′)", { "text-anchor": "middle", "font-size": 15 });
      TX(fb, 495, 284, "W is public", { "text-anchor": "middle", fill: C.dim, "font-size": 14 });
      S("path", { d: "M 620 260 l 26 0 m -8 -6 l 8 6 l -8 6", stroke: C.dim, "stroke-width": 2, fill: "none" }, g);
      /* gradient box */
      var gb = S("g", null, g);
      S("rect", { x: 656, y: 185, width: 230, height: 150, rx: 12, fill: "#141b22", stroke: C.line }, gb);
      TX(gb, 771, 218, "Its gradient", { "text-anchor": "middle", "font-weight": 700, fill: C.ink });
      TX(gb, 771, 252, "∇W′ = ∂ℓ/∂W", { "text-anchor": "middle", fill: C.teal, "font-size": 17, "font-weight": 600 });
      TX(gb, 771, 284, "(Eq. 3)", { "text-anchor": "middle", fill: C.dim, "font-size": 14 });
      TX(g, 480, 430, "The real client sent ∇W (Eq. 1–2). Here the attacker computes a fake one, ∇W′, from noise.", { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
      return {
        update: function (t) {
          fb.setAttribute("opacity", clamp(t * 3 - 0.6, 0, 1));
          gb.setAttribute("opacity", clamp(t * 3 - 1.4, 0, 1));
        }
      };
    }
  );

  /* ---------- Scene 3: the gradient-matching loop ---------- */
  step(
    "Optimize the dummy data until its gradient matches the real one — L-BFGS drives both MSE curves to (nearly) zero.",
    "Eq. (4): minimize ‖W′ − W‖² over x′, y′; the paper runs 1200 iterations for images, 100 for text.",
    function (g) {
      heading(g, "Scene 3 — steps 4–6: iterate until the gradients match");
      TX(g, 480, 152, "min ‖W′ − W‖²  over (x′, y′)   (Eq. 4)   ·   solver: L-BFGS, lr = 1, history 100",
        { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      /* axes */
      var px = 130, py = 195, pw = 560, ph = 235;
      S("line", { x1: px, y1: py + ph, x2: px + pw, y2: py + ph, stroke: C.dim, "stroke-width": 1.5 }, g);
      S("line", { x1: px, y1: py, x2: px, y2: py + ph, stroke: C.dim, "stroke-width": 1.5 }, g);
      TX(g, px + pw / 2, py + ph + 32, "L-BFGS iterations", { "text-anchor": "middle", "font-size": 14, fill: C.dim });
      TX(g, px - 14, py + ph / 2, "MSE", { "text-anchor": "middle", "font-size": 14, fill: C.dim, transform: "rotate(-90 " + (px - 14) + " " + (py + ph / 2) + ")" });
      /* curves: exponential decay */
      function decayPath(delay, amp) {
        var pts = [];
        for (var k = 0; k <= 40; k++) {
          var x = k / 40;
          var y = ph - 8 - (ph - 20) * amp * Math.exp(-4.2 * Math.max(0, x - delay));
          pts.push((px + 6 + x * (pw - 14)).toFixed(1) + "," + (py + y).toFixed(1));
        }
        return "M " + pts.join(" L ");
      }
      var p1 = S("path", { d: decayPath(0, 1), stroke: C.teal, "stroke-width": 3, fill: "none", "stroke-dasharray": 900, "stroke-dashoffset": 900 }, g);
      var p2 = S("path", { d: decayPath(0.12, 0.98), stroke: C.orange, "stroke-width": 3, fill: "none", "stroke-dasharray": 900, "stroke-dashoffset": 900 }, g);
      /* legend */
      S("line", { x1: 720, y1: 215, x2: 752, y2: 215, stroke: C.teal, "stroke-width": 3 }, g);
      TX(g, 760, 220, "gradient MSE (Fig. 5)", { "font-size": 14 });
      S("line", { x1: 720, y1: 245, x2: 752, y2: 245, stroke: C.orange, "stroke-width": 3 }, g);
      TX(g, 760, 250, "image MSE", { "font-size": 14 });
      TX(g, 720, 300, "images: 1200 iters", { "font-size": 14, fill: C.dim });
      TX(g, 720, 328, "text: 100 iters", { "font-size": 14, fill: C.dim });
      TX(g, 720, 372, "gradient match ⇒", { "font-size": 14, fill: C.dim });
      TX(g, 720, 396, "data match", { "font-size": 14, fill: C.dim });
      var head = S("circle", { cx: px, cy: py + ph - 8, r: 5, fill: C.teal }, g);
      return {
        update: function (t) {
          var e = ease(t);
          p1.setAttribute("stroke-dashoffset", 900 * (1 - e));
          p2.setAttribute("stroke-dashoffset", 900 * (1 - clamp(t * 1.15 - 0.15, 0, 1)));
          var hx = px + 6 + e * (pw - 14);
          head.setAttribute("cx", hx);
          head.setAttribute("cy", py + ph - 8 - (ph - 20) * Math.exp(-4.2 * e));
        }
      };
    }
  );

  /* ---------- Scene 4: per-sample batch fix (Table 1) ---------- */
  step(
    "For a batch of N samples the gradients are averaged, so DLG leaks sample i by attacking position i mod N alone — Table 1: iteration counts grow with batch size.",
    "Eq. (5): per-sample update rule; ResNet-20 on CIFAR — 270 iters for batch 1 up to 2711 for batch 8.",
    function (g) {
      heading(g, "Scene 4 — batch fix: leak one sample at a time");
      TX(g, 480, 152, "x′ᵢ mod N  ←  x′ᵢ mod N − ∇ₓ′𝔻   (Eq. 5, per-sample gradient of the loss 𝔻)",
        { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      TX(g, 300, 185, "L-BFGS iterations to recover one image (ResNet-20, CIFAR — Table 1)", { "font-size": 15, fill: C.sub });
      var rows = [["batch size 1", 270, C.teal], ["batch size 2", 602, C.teal], ["batch size 4", 1173, C.orange], ["batch size 8", 2711, C.orange]];
      var bars = rows.map(function (r, i) {
        return hbar(g, 300, 220 + i * 55, (r[1] / 2711) * 440, 18, r[2], r[0], String(r[1]));
      });
      TX(g, 300, 452, "DLG still recovers 64×64 images at batch 8 — averaging hides nothing.", { "font-size": 15, fill: C.dim });
      return {
        update: function (t) {
          bars.forEach(function (b, i) {
            var local = clamp(t * 2.2 - i * 0.35, 0, 1);
            b.set(ease(local), local > 0.85);
          });
        }
      };
    }
  );

  /* ---------- Scene 5: masked-language leakage (Table 2) ---------- */
  step(
    "The same attack leaks text: with BERT and 15% of tokens masked, dummy embeddings converge to the real sentence within 30 iterations (Table 2, example 3).",
    "Table 2: iter 0 meaningless; iter 20 'annual conference' appears; iter 30 nearly complete.",
    function (g) {
      heading(g, "Scene 5 — language: masked tokens come back");
      TX(g, 480, 150, "Backbone: BERT · 15% of tokens replaced with [MASK] · 3 sentences from the NeurIPS page (Table 2)",
        { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      /* recovered sentence, word by word */
      TX(g, 80, 205, "Recovered (iter 30):", { "font-size": 14, fill: C.teal, "font-weight": 700 });
      var words = "we invite submissions for the thirty - third annual conference on neural information processing systems .".split(" ");
      var wTxs = words.map(function (w, i) {
        var t2 = TX(g, 80, 240, "", { "font-size": 15, fill: C.ink });
        t2.textContent = w + " ";
        var xoff = 0;
        return { node: t2, i: i };
      });
      /* lay out words on one line with measured cumulative width */
      var cx = 80;
      wTxs.forEach(function (w) {
        var len = w.node.getComputedTextLength ? w.node.getComputedTextLength() : w.node.textContent.length * 8;
        w.node.setAttribute("x", cx);
        cx += len + 4;
      });
      /* original */
      TX(g, 80, 300, "Original:", { "font-size": 14, fill: C.dim, "font-weight": 700 });
      TX(g, 80, 330, "We invite submissions for the Thirty-Third Annual Conference on Neural Information Processing Systems.",
        { "font-size": 15, fill: C.dim });
      /* timeline */
      S("line", { x1: 120, y1: 400, x2: 840, y2: 400, stroke: C.line, "stroke-width": 2 }, g);
      var marks = [[120, "iter 0: meaningless"], [360, "iter 10: fragments"], [600, "iter 20: partial words"], [840, "iter 30: nearly complete"]];
      marks.forEach(function (m, i) {
        S("circle", { cx: m[0], cy: 400, r: 5, fill: C.teal }, g);
        TX(g, m[0], 432, m[1], { "font-size": 13, fill: C.dim, "text-anchor": i === 3 ? "end" : (i === 0 ? "start" : "middle") });
      });
      var dot2 = S("circle", { cx: 120, cy: 400, r: 8, fill: "none", stroke: C.orange, "stroke-width": 2 }, g);
      return {
        update: function (t) {
          var shown = Math.floor(ease(clamp(t * 1.4, 0, 1)) * (wTxs.length + 1));
          wTxs.forEach(function (w) { w.node.setAttribute("opacity", w.i < shown ? 1 : 0); });
          dot2.setAttribute("cx", lerp(120, 840, ease(t)));
        }
      };
    }
  );

  /* ---------- Scene 6: defence sweep (Table 3) ---------- */
  step(
    "Defences barely help: Gaussian noise on the gradient needs variance above 1e-2 to stop DLG, and it costs 31 accuracy points to do so (Table 3).",
    "Table 3 (76.3% clean): noise 1e-2 → 45.3%, 1e-1 → ≤1%; int-8 → 53.7%; pruning ≥ ~20% blocks.",
    function (g) {
      heading(g, "Scene 6 — defences: only heavy noise protects");
      TX(g, 300, 152, "Model accuracy with countermeasures (Table 3)", { "font-size": 15, fill: C.sub });
      var rows = [
        ["Original (no attack)", 76.3, C.teal, "76.3%"],
        ["gradient noise var 1e-4", 75.6, C.teal, "75.6%"],
        ["gradient noise var 1e-3", 73.3, C.teal, "73.3%"],
        ["gradient noise var 1e-2", 45.3, C.orange, "45.3%"],
        ["gradient noise var 1e-1", 1.0, C.red, "≤1%"]
      ];
      var bars = rows.map(function (r, i) {
        return hbar(g, 300, 190 + i * 52, (r[1] / 80) * 420, 18, r[2], r[0], r[3]);
      });
      TX(g, 130, 460, "Also blocked: int-8 (53.7% acc), pruning ≥ ~20%, error compensation (>300× slower).",
        { "font-size": 14, fill: C.dim });
      return {
        update: function (t) {
          bars.forEach(function (b, i) {
            var local = clamp(t * 2.0 - i * 0.3, 0, 1);
            b.set(ease(local), local >= 0.8);
          });
        }
      };
    }
  );

  /* ---------- Scene 7: headline MSE comparison ---------- */
  step(
    "Headline result: DLG reconstructs the exact training data — pixel MSE below 0.03 versus above 0.2 for every prior attack (Fig. 6).",
    "Fig. 6: DLG drives image MSE under 0.03 while prior gradient attacks stay above 0.2 — the data is effectively public.",
    function (g) {
      heading(g, "Scene 7 — headline: the batch is recoverable");
      var tiles = [
        [170, "<0.03", C.teal, "DLG pixel MSE", "images fully recovered", 1200],
        [480, ">0.2", C.red, "prior attacks", "only blobs emerge", 0.55],
        [790, "1200", C.orange, "L-BFGS iterations", "for one image batch", 0.7]
      ];
      tiles.forEach(function (tile, i) {
        var big = TX(g, tile[0], 270, tile[1], {
          "font-size": 58, "font-weight": 800, fill: tile[2], "text-anchor": "middle"
        });
        big.setAttribute("opacity", 0);
        var l1 = TX(g, tile[0], 312, tile[3], { "font-size": 16, fill: C.ink, "text-anchor": "middle", "font-weight": 600 });
        l1.setAttribute("opacity", 0);
        var l2 = TX(g, tile[0], 340, tile[4], { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
        l2.setAttribute("opacity", 0);
        S("line", { x1: tile[0] - 110, y1: 292, x2: tile[0] + 110, y2: 292, stroke: C.line }, g);
        tile[5] = { big: big, l1: l1, l2: l2 };
      });
      TX(g, 480, 420, "Same gradient, same model — and the private training batch comes back pixel by pixel.",
        { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
      return {
        update: function (t) {
          [0, 1, 2].forEach(function (i) {
            var local = clamp(t * 2.4 - i * 0.4, 0, 1);
            var els = tiles[i][5];
            els.big.setAttribute("opacity", ease(local));
            els.big.setAttribute("font-size", 40 + 18 * ease(local));
            els.l1.setAttribute("opacity", clamp(local * 2 - 1, 0, 1));
            els.l2.setAttribute("opacity", clamp(local * 2 - 1.4, 0, 1));
          });
        }
      };
    }
  );

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Deep Leakage from Gradients in seven scenes", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Zhu et al., NeurIPS 2019 — one shared gradient hands back the client's exact training batch.",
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