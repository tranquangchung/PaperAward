/* Least Squares Generative Adversarial Networks (LSGAN)
   Mao, Li, Xie, Lau, Wang & Smolley - ICCV 2017 - 5 scenes.
   All numbers from the paper (arxiv 1611.04076): Sec 3-4, Figs 1-2, 7-9. */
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
  function lerp(a, b, t) { return a + (b - a) * (t < 0 ? 0 : t > 1 ? 1 : t); }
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
  function heading(g, str) { TX(g, 480, 118, str, { fill: C.ink, "font-size": 17, "font-weight": 600, "text-anchor": "middle", "font-family": "system-ui, sans-serif" }); }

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

  /* card box with title + lines; returns group (for fading) */
  function card(g, x, y, w, h, col, title, lines) {
    var grp = S("g", null, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: "#141a22", stroke: col, "stroke-width": 1.5 }, grp);
    TX(grp, x + w / 2, y + 26, title, { "font-size": 16, "font-weight": 700, fill: col, "text-anchor": "middle" });
    for (var i = 0; i < lines.length; i++) {
      TX(grp, x + 14, y + 54 + i * 22, lines[i], { "font-size": 13.5, fill: C.sub });
    }
    return grp;
  }

  /* arrow with head from (x1,y1) to (x2,y2) */
  function arrow(g, x1, y1, x2, y2, col) {
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col || C.dim, "stroke-width": 2 }, g);
    var ang = Math.atan2(y2 - y1, x2 - x1);
    var p = S("polygon", {
      points: x2 + "," + y2 + " " +
        (x2 - 9 * Math.cos(ang - 0.45)) + "," + (y2 - 9 * Math.sin(ang - 0.45)) + " " +
        (x2 - 9 * Math.cos(ang + 0.45)) + "," + (y2 - 9 * Math.sin(ang + 0.45)),
      fill: col || C.dim
    }, g);
    return [ln, p];
  }

  /* graph node: circle + label */
  function node(g, cx, cy, r, label, col, fillCol) {
    var grp = S("g", null, g);
    S("circle", { cx: cx, cy: cy, r: r, fill: fillCol || "#141a22", stroke: col, "stroke-width": 2 }, grp);
    TX(grp, cx, cy + r + 20, label, { "font-size": 13.5, fill: C.ink, "text-anchor": "middle", "font-weight": 600 });
    return grp;
  }
  // ---- Scene 1: the problem and the one-line fix ----
  step(
    "Regular GANs train D as a sigmoid classifier - and that quietly starves the generator.",
    "Mao, Li, Xie, Lau, Wang & Smolley - ICCV 2017",
    function (g) {
      card(g, 45, 110, 390, 250, C.line, "Regular GAN (sigmoid cross-entropy)", [
        "D = sigmoid classifier, target 0 / 1",
        "fake on the correct side -> error ~ 0",
        "sigmoid saturates there -> grad ~ 0",
        "G gets no signal to move fakes",
        "severe mode collapse without BN"
      ]);
      card(g, 515, 110, 390, 250, C.teal, "LSGAN (least squares)", [
        "D = regression onto target labels",
        "penalty = (score - label)^2",
        "distance, not correctness, drives loss",
        "fakes pulled toward the boundary",
        "gradients never vanish"
      ]);
      var vs = TX(g, 480, 235, "vs", { "text-anchor": "middle", fill: C.dim, "font-size": 22, "font-weight": "bold" });
      var badge = TX(g, 480, 415, "", { "text-anchor": "middle", fill: C.teal, "font-size": 17, "font-weight": "bold" });
      var sub = TX(g, 480, 448, "", { "text-anchor": "middle", fill: C.sub, "font-size": 14 });
      return {
        update: function (tt) {
          var k = clamp(tt / 1.2, 0, 1);
          badge.textContent = k > 0.5 ? "one loss-function change - same DCGAN nets" : "";
          sub.textContent = k > 0.8 ? "labels: a = fake, b = real, c = what G wants for its fakes" : "";
        }
      };
    }
  );

  // ---- Scene 2: decision boundaries (Fig. 1) ----
  step(
    "Fig. 1: the same fakes (orange) sit correctly-classified but far from the real cloud (teal).",
    "Sec. 3.1 - Fig. 1",
    function (g) {
      // panel axes
      S("line", { x1: 95, y1: 260, x2: 455, y2: 260, stroke: C.dim, "stroke-width": 1 }, g);
      S("line", { x1: 275, y1: 135, x2: 275, y2: 440, stroke: C.dim, "stroke-width": 1 }, g);
      var sig = S("line", { x1: 95, y1: 260, x2: 455, y2: 260, stroke: C.red, "stroke-width": 2.5 }, g);
      var ls = S("line", { x1: 120, y1: 415, x2: 405, y2: 130, stroke: C.teal, "stroke-width": 2.5 }, g);
      for (var i = 0; i < 40; i++) {
        var cx = -3 + (i % 10) * 0.7 + ((i * 13) % 5) * 0.06;
        var cy = cx + (((i * 37) % 7) - 3) * 0.55;
        S("circle", { cx: 275 + cx * 18, cy: 260 - cy * 18, r: 3.2, fill: C.teal, opacity: 0.85 }, g);
      }
      var fakes = [[4.5, -6.5], [5.8, -7.8], [3.4, -8.2], [6.4, -6.2], [5.0, -9.0], [2.8, -6.8]];
      var arrows = [];
      for (var j = 0; j < fakes.length; j++) {
        var fx = 275 + fakes[j][0] * 18, fy = 260 - fakes[j][1] * 18;
        S("circle", { cx: fx, cy: fy, r: 4, fill: C.orange }, g);
        var t = (fakes[j][0] + fakes[j][1]) / 2;
        arrows.push(arrow(g, fx, fy, 275 + t * 18, 260 - t * 18, C.orange));
      }
      var l1 = TX(g, 275, 470, "", { "text-anchor": "middle", fill: C.red, "font-size": 14, "font-weight": "bold" });
      var l2 = TX(g, 275, 492, "", { "text-anchor": "middle", fill: C.teal, "font-size": 14, "font-weight": "bold" });
      var r1 = TX(g, 700, 160, "", { "text-anchor": "middle", fill: C.sub, "font-size": 15 });
      var r2 = TX(g, 700, 250, "", { "text-anchor": "middle", fill: C.sub, "font-size": 15 });
      var r3 = TX(g, 700, 340, "", { "text-anchor": "middle", fill: C.teal, "font-size": 16, "font-weight": "bold" });
      return {
        update: function (tt) {
          var k = clamp(tt / 1.6, 0, 1);
          l1.textContent = k > 0.2 ? "(b) sigmoid: fakes on the right side earn ~0 error" : "";
          l2.textContent = k > 0.55 ? "(c) least squares: distance is penalized" : "";
          r1.textContent = k > 0.3 ? "correct side is not enough:" : "";
          r2.textContent = k > 0.5 ? "squared loss still sees the distance" : "";
          r3.textContent = k > 0.75 ? "fakes pulled onto the real manifold" : "";
        }
      };
    }
  );

  // ---- Scene 3: loss curves (Fig. 2) ----
  step(
    "Fig. 2: the sigmoid curve flattens exactly where GAN gradients die; the parabola never does.",
    "Sec. 3.2.1 - Fig. 2",
    function (g) {
      var d1 = "", d2 = "";
      for (var i = 0; i <= 20; i++) {
        var x = -10 + i;
        var v1 = 10 / (1 + Math.exp(x * 0.9));
        d1 += (i ? " L " : "M ") + (90 + i * 18) + " " + (380 - v1 * 22).toFixed(1);
        var x2 = -3 + i * 0.4, v2 = x2 * x2;
        d2 += (i ? " L " : "M ") + (540 + i * 18) + " " + (380 - Math.min(v2, 16) * 14).toFixed(1);
      }
      S("line", { x1: 70, y1: 380, x2: 470, y2: 380, stroke: C.dim, "stroke-width": 1 }, g);
      S("line", { x1: 90, y1: 100, x2: 90, y2: 390, stroke: C.dim, "stroke-width": 1 }, g);
      S("path", { d: d1, fill: "none", stroke: C.red, "stroke-width": 2.5 }, g);
      S("line", { x1: 520, y1: 380, x2: 920, y2: 380, stroke: C.dim, "stroke-width": 1 }, g);
      S("line", { x1: 540, y1: 100, x2: 540, y2: 390, stroke: C.dim, "stroke-width": 1 }, g);
      S("path", { d: d2, fill: "none", stroke: C.teal, "stroke-width": 2.5 }, g);
      var t1 = TX(g, 270, 130, "sigmoid cross-entropy", { "text-anchor": "middle", fill: C.red, "font-size": 15, "font-weight": "bold" });
      var t2 = TX(g, 720, 130, "least squares", { "text-anchor": "middle", fill: C.teal, "font-size": 15, "font-weight": "bold" });
      var n1 = TX(g, 270, 430, "", { "text-anchor": "middle", fill: C.sub, "font-size": 14 });
      var n2 = TX(g, 720, 430, "", { "text-anchor": "middle", fill: C.sub, "font-size": 14 });
      var n3 = TX(g, 480, 480, "", { "text-anchor": "middle", fill: C.teal, "font-size": 16, "font-weight": "bold" });
      return {
        update: function (tt) {
          var k = clamp(tt / 1.4, 0, 1);
          n1.textContent = k > 0.3 ? "flat for |x| large: slope ~ 0" : "";
          n2.textContent = k > 0.6 ? "slope grows with distance: signal stays" : "";
          n3.textContent = k > 0.85 ? "saturation was the vanishing-gradient problem" : "";
        }
      };
    }
  );

  // ---- Scene 4: objective and the Pearson chi-squared result ----
  step(
    "With labels a = -1, b = 1, c = 0 the objective provably minimizes a Pearson chi-squared divergence.",
    "Sec. 3.2.2-3.2.3 - Eqs. 2, 7-9",
    function (g) {
      card(g, 45, 105, 430, 215, C.line, "LSGAN objective (Eq. 9, used in practice)", [
        "min_D  1/2 E[(D(x) - 1)^2]   real -> 1",
        "       1/2 E[(D(G(z)))^2]    fake -> 0",
        "min_G  1/2 E[(D(G(z)) - 1)^2]",
        "c = b: G chases the real score",
        "(a=-1, b=1, c=0 of Eq. 8 works too)"
      ]);
      card(g, 515, 105, 400, 215, C.line, "Proof sketch (Eqs. 4-7)", [
        "optimal D: (b p_d + a p_g)/(p_d + p_g)",
        "plug back in -> one integral",
        "conditions b - c = 1, b - a = 2",
        "objective = Pearson chi-squared",
        "between p_d + p_g and 2 p_g"
      ]);
      var ar = arrow(g, 480, 350, 480, 385, C.teal);
      var big = TX(g, 480, 415, "", { "text-anchor": "middle", fill: C.teal, "font-size": 18, "font-weight": "bold" });
      var sub = TX(g, 480, 448, "", { "text-anchor": "middle", fill: C.sub, "font-size": 14 });
      return {
        update: function (tt) {
          var k = clamp(tt / 1.4, 0, 1);
          big.textContent = k > 0.5 ? "min LSGAN  =>  min Pearson chi^2 divergence" : "";
          sub.textContent = k > 0.8 ? "chi^2 punishes missing modes - no hiding in safe ones" : "";
        }
      };
    }
  );

  // ---- Scene 5: headline evidence ----
  step(
    "Stress test (Sec. 4.3): remove batch norm from the generator and re-run everything.",
    "Sec. 4.3 - Figs. 7-8",
    function (g) {
      var rows = [
        ["Regular GANs", 0, C.red],
        ["LSGANs (this paper)", 5, C.teal]
      ];
      var x0 = 330, W = 420, y0 = 170, sp = 64, hi = 10;
      S("line", { x1: x0, y1: y0 - 25, x2: x0, y2: y0 + sp + 25, stroke: C.dim, "stroke-width": 1 }, g);
      var title = TX(g, 480, 115, "successful runs out of 10 (no BN in G, Adam)", { "text-anchor": "middle", fill: C.sub, "font-size": 15 });
      for (var i = 0; i < rows.length; i++) {
        var y = y0 + i * sp;
        TX(g, x0 - 15, y + 18, rows[i][0], { "text-anchor": "end", fill: C.ink, "font-size": 15 });
        var w = Math.max(rows[i][1] / hi * W, rows[i][1] > 0 ? 6 : 0);
        if (w > 0) S("rect", { x: x0, y: y, width: w, height: 30, rx: 4, fill: rows[i][2], opacity: 0.85 }, g);
        TX(g, x0 + w + 12, y + 20, rows[i][1] + " / 10 runs", { fill: rows[i][2], "font-size": 15, "font-weight": "bold" });
      }
      var big = TX(g, 480, 400, "", { "text-anchor": "middle", fill: C.teal, "font-size": 20, "font-weight": "bold" });
      var sub = TX(g, 480, 435, "", { "text-anchor": "middle", fill: C.sub, "font-size": 14 });
      var sub2 = TX(g, 480, 462, "", { "text-anchor": "middle", fill: C.sub, "font-size": 14 });
      return {
        update: function (tt) {
          var k = clamp(tt / 1.5, 0, 1);
          big.textContent = k > 0.4 ? "one loss change: 0/10 -> 5/10" : "";
          sub.textContent = k > 0.7 ? "2-D toy: regular GAN collapses at step 15k; LSGAN keeps all 8 modes to 40k" : "";
          sub2.textContent = k > 0.9 ? "LSUN bedroom: sharper, more varied than DCGAN and EBGAN samples" : "";
        }
      };
    }  );  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Least Squares GANs: Kill the Vanishing Gradient", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Mao et al., ICCV 2017 — least squares pulls fakes onto the data manifold; 5/10 vs 0/10 without BN.",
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
      ".pwa-play{background:" + C.teal + ";color:#08302a}" +
      ".pwa-nav{background:#1b2530;color:" + C.sub + "}";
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