/* Grounding Image Matching in 3D with MASt3R
   Leroy, Cabon, Revaud (NAVER LABS Europe) - ECCV 2024 - 5 scenes.
   All numbers from the paper (arxiv 2406.09756): Tables 1-5, Figs 2-3, 12, Sec 3-4. */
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
  // ---- Scene 1: two worlds of matching ----
  step(
    "Two established approaches each solved half of the problem.",
    "Leroy, Cabon & Revaud - NAVER LABS Europe, ECCV 2024",
    function (g) {
      var a = card(g, 55, 120, 390, 240, C.line, "Keypoint matchers", [
        "SuperPoint+SuperGlue, LoFTR, DKM",
        "pixel matches - but no 3D, no scale",
        "pose needs PnP/RANSAC + calibration",
        "fail past ~90 deg viewpoint change"
      ]);
      var b = card(g, 515, 120, 390, 240, C.line, "DUSt3R", [
        "regresses dense pointmaps X in R^(HxWx3)",
        "calibration + 3D reconstruction at once",
        "matches via NN search in the 3D points",
        "imprecise: regression is noisy"
      ]);
      var badge = TX(g, 480, 415, "", { "text-anchor": "middle", fill: C.teal, "font-size": 17, "font-weight": "bold" });
      var sub = TX(g, 480, 448, "", { "text-anchor": "middle", fill: C.sub, "font-size": 14 });
      var vs = TX(g, 480, 240, "vs", { "text-anchor": "middle", fill: C.dim, "font-size": 22, "font-weight": "bold" });
      return {
        update: function (tt) {
          var k = clamp(tt / 1.2, 0, 1);
          badge.textContent = k > 0.5 ? "MASt3R  =  both worlds in one network" : "";
          sub.textContent = k > 0.8 ? "pointmaps + dense 24-dim features + a matching loss" : "";
        }
      };
    }
  );

  // ---- Scene 2: architecture ----
  step(
    "One Siamese transformer network regresses four outputs per image - then matches them.",
    "Fig. 2 - contributions over DUSt3R in blue",
    function (g) {
      var rows = [
        { y: 130, img: "I1", tag: "1" },
        { y: 285, img: "I2", tag: "2" }
      ];
      var boxes = [];
      rows.forEach(function (r) {
        boxes.push(S("rect", { x: 30, y: r.y, width: 64, height: 96, rx: 8, fill: C.bg, stroke: C.sub, "stroke-width": 1.5 }, g));
        TX(g, 62, r.y + 52, r.img, { "text-anchor": "middle", fill: C.ink, "font-size": 15, "font-weight": "bold" });
        boxes.push(S("rect", { x: 122, y: r.y, width: 108, height: 96, rx: 8, fill: C.bg, stroke: C.sub, "stroke-width": 1.5 }, g));
        TX(g, 176, r.y + 42, "ViT encoder", { "text-anchor": "middle", fill: C.ink, "font-size": 13 });
        TX(g, 176, r.y + 62, "(shared)", { "text-anchor": "middle", fill: C.dim, "font-size": 11 });
        boxes.push(S("rect", { x: 258, y: r.y, width: 122, height: 96, rx: 8, fill: C.bg, stroke: C.sub, "stroke-width": 1.5 }, g));
        TX(g, 319, r.y + 36, "Transformer", { "text-anchor": "middle", fill: C.ink, "font-size": 13 });
        TX(g, 319, r.y + 54, "decoder", { "text-anchor": "middle", fill: C.ink, "font-size": 13 });
        TX(g, 319, r.y + 74, "cross-attn", { "text-anchor": "middle", fill: C.dim, "font-size": 11 });
        boxes.push(S("rect", { x: 408, y: r.y, width: 118, height: 44, rx: 8, fill: C.bg, stroke: C.sub, "stroke-width": 1.5 }, g));
        TX(g, 467, r.y + 27, "Head 3D", { "text-anchor": "middle", fill: C.ink, "font-size": 13 });
        boxes.push(S("rect", { x: 408, y: r.y + 52, width: 118, height: 44, rx: 8, fill: C.bg, stroke: C.blue, "stroke-width": 2 }, g));
        TX(g, 467, r.y + 79, "Head desc", { "text-anchor": "middle", fill: C.blue, "font-size": 13, "font-weight": "bold" });
        boxes.push(S("rect", { x: 556, y: r.y, width: 172, height: 44, rx: 8, fill: C.bg, stroke: C.line, "stroke-width": 1.5 }, g));
        TX(g, 642, r.y + 19, "pointmap X, conf C", { "text-anchor": "middle", fill: C.sub, "font-size": 12 });
        TX(g, 642, r.y + 35, "(H x W x 3)", { "text-anchor": "middle", fill: C.dim, "font-size": 11 });
        boxes.push(S("rect", { x: 556, y: r.y + 52, width: 172, height: 44, rx: 8, fill: C.bg, stroke: C.line, "stroke-width": 1.5 }, g));
        TX(g, 642, r.y + 71, "features D (H x W x 24)", { "text-anchor": "middle", fill: C.blue, "font-size": 12 });
        arrow(g, 94, r.y + 48, 122, r.y + 48, C.dim);
        arrow(g, 230, r.y + 48, 258, r.y + 48, C.dim);
        arrow(g, 380, r.y + 22, 408, r.y + 22, C.dim);
        arrow(g, 380, r.y + 74, 408, r.y + 74, C.dim);
        arrow(g, 526, r.y + 22, 556, r.y + 22, C.dim);
        arrow(g, 526, r.y + 74, 556, r.y + 74, C.blue);
      });
      arrow(g, 319, 226, 319, 285, C.sub);
      arrow(g, 380, 333, 380, 178, C.sub);
      var nn = S("rect", { x: 770, y: 200, width: 150, height: 110, rx: 10, fill: C.bg, stroke: C.blue, "stroke-width": 2 }, g);
      TX(g, 845, 244, "Fast NN", { "text-anchor": "middle", fill: C.blue, "font-size": 15, "font-weight": "bold" });
      TX(g, 845, 266, "reciprocal", { "text-anchor": "middle", fill: C.sub, "font-size": 12 });
      TX(g, 845, 282, "matcher", { "text-anchor": "middle", fill: C.sub, "font-size": 12 });
      arrow(g, 728, 207, 770, 235, C.dim);
      arrow(g, 728, 362, 770, 280, C.blue);
      var out = TX(g, 845, 345, "", { "text-anchor": "middle", fill: C.teal, "font-size": 13, "font-weight": "bold" });
      return {
        update: function (tt) {
          var k = clamp(tt / 2.0, 0, 1);
          boxes.forEach(function (b, i) {
            b.setAttribute("opacity", clamp(k * (boxes.length + 2) - i * 0.7, 0.15, 1));
          });
          nn.setAttribute("opacity", k > 0.75 ? 1 : 0.15);
          out.textContent = k > 0.9 ? "dense matches" : "";
        }
      };
    }
  );

  // ---- Scene 3: matching = classification ----
  step(
    "The new loss turns matching into pixel classification: a near-miss pays nothing.",
    "Eqs. 8-12 - d = 24, unit-norm, tau = 0.07, beta = 1",
    function (g) {
      card(g, 45, 115, 400, 210, C.line, "InfoNCE over true matches", [
        "s(i,j) = exp(-tau * D_i . D_j)",
        "features unit-norm -> dot = cosine",
        "true pair (i,j): softmax must win",
        "all other pixels: the negatives"
      ]);
      var tot = TX(g, 245, 365, "L_total = L_conf + beta * L_match", { "text-anchor": "middle", fill: C.teal, "font-size": 18, "font-weight": "bold" });
      var pi = S("rect", { x: 520, y: 150, width: 120, height: 60, rx: 8, fill: C.bg, stroke: C.sub, "stroke-width": 1.5 }, g);
      TX(g, 580, 176, "pixel i", { "text-anchor": "middle", fill: C.ink, "font-size": 14, "font-weight": "bold" });
      TX(g, 580, 196, "in image 1", { "text-anchor": "middle", fill: C.dim, "font-size": 11 });
      var good = S("rect", { x: 730, y: 120, width: 180, height: 56, rx: 8, fill: C.bg, stroke: C.teal, "stroke-width": 2 }, g);
      TX(g, 820, 144, "true match j", { "text-anchor": "middle", fill: C.teal, "font-size": 14, "font-weight": "bold" });
      TX(g, 820, 163, "same 3D point", { "text-anchor": "middle", fill: C.sub, "font-size": 11 });
      var bad = S("rect", { x: 730, y: 200, width: 180, height: 56, rx: 8, fill: C.bg, stroke: C.red, "stroke-width": 2 }, g);
      TX(g, 820, 224, "neighbour pixel j'", { "text-anchor": "middle", fill: C.red, "font-size": 14, "font-weight": "bold" });
      TX(g, 820, 243, "close in the image", { "text-anchor": "middle", fill: C.sub, "font-size": 11 });
      arrow(g, 640, 165, 730, 148, C.teal);
      arrow(g, 640, 195, 730, 228, C.red);
      var r1 = TX(g, 45, 398, "", { fill: C.teal, "font-size": 15, "font-weight": "bold" });
      var r2 = TX(g, 45, 424, "", { fill: C.sub, "font-size": 13 });
      var reg = TX(g, 45, 448, "", { fill: C.dim, "font-size": 13 });
      return {
        update: function (tt) {
          var k = clamp(tt / 1.6, 0, 1);
          r1.textContent = k > 0.4 ? "regression: nearby pixel = partial credit" : "";
          r2.textContent = k > 0.7 ? "InfoNCE: only the exact pixel scores" : "";
          reg.textContent = k > 0.9 ? "GT matches = reciprocal NNs of the GT pointmaps (4096 per pair)" : "";
          good.setAttribute("opacity", 0.5 + 0.5 * Math.abs(Math.sin(tt * 2)));
        }
      };
    }
  );

  // ---- Scene 4: fast reciprocal matching ----
  step(
    "Matching every pixel pair costs O(W^2 H^2). Bouncing k seeds instead costs O(kWH) - and filters outliers.",
    "Sec. 3.3, Fig. 3 - converged points leave the game",
    function (g) {
      var xs = [60, 190, 320, 450];
      var labs = ["U0", "V1", "U2", "V2"];
      var cells = [];
      labs.forEach(function (l, i) {
        var y = i % 2 === 0 ? 120 : 200;
        cells.push(S("rect", { x: xs[i], y: y, width: 92, height: 56, rx: 8, fill: i % 2 === 0 ? C.bg : C.bg, stroke: i % 2 === 0 ? C.sub : C.orange, "stroke-width": 1.5 }, g));
        TX(g, xs[i] + 46, y + 33, l, { "text-anchor": "middle", fill: C.ink, "font-size": 15, "font-weight": "bold" });
        if (i < 3) arrow(g, xs[i] + 92, y + 28, xs[i + 1], (i + 1) % 2 === 0 ? 228 : 148, C.dim);
      });
      arrow(g, 505, 228, 560, 160, C.teal);
      var cyc = TX(g, 545, 300, "", { fill: C.teal, "font-size": 14, "font-weight": "bold" });
      var note = TX(g, 60, 320, "", { fill: C.sub, "font-size": 13 });
      // active-set collapse bars
      var vals = [1.0, 0.9, 0.32, 0.13, 0.03, 0.005];
      var bars = [];
      vals.forEach(function (v, i) {
        bars.push({ r: S("rect", { x: 90 + i * 62, y: 470 - v * 100, width: 44, height: v * 100, rx: 4, fill: C.blue }, g) });
        TX(g, 112 + i * 62, 490, "t=" + i, { "text-anchor": "middle", fill: C.dim, "font-size": 11 });
      });
      TX(g, 70, 360, "active points in U_t", { fill: C.dim, "font-size": 12 });
      var stat = TX(g, 640, 380, "", { fill: C.orange, "font-size": 15, "font-weight": "bold" });
      var stat2 = TX(g, 640, 408, "", { fill: C.sub, "font-size": 13 });
      return {
        update: function (tt) {
          var k = clamp(tt / 2.2, 0, 1);
          cyc.textContent = k > 0.3 ? "cycle  U = U'  ->  match" : "";
          note.textContent = k > 0.55 ? "converged pixels are removed; ~5 iterations empty the set" : "";
          bars.forEach(function (b, i) {
            var grow = clamp(k * vals.length * 1.4 - i * 0.55, 0, 1);
            var v = vals[i] * 100 * grow;
            b.r.setAttribute("y", 470 - v);
            b.r.setAttribute("height", v);
          });
          stat.textContent = k > 0.75 ? "64x faster  @  k = 49K seeds" : "";
          stat2.textContent = k > 0.9 ? "accuracy goes UP - stuck seeds are the outliers" : "";
        }
      };
    }
  );

  // ---- Scene 5: headline ----
  step(
    "Map-free test: metric pointmaps take localization from 63% to 93%.",
    "Table 2 - VCRE AUC (< 90 px)",
    function (g) {
      var data = [
        ["LoFTR + KBR", 0.634, C.dim],
        ["DUSt3R", 0.697, C.dim],
        ["MASt3R + DPT", 0.726, C.sub],
        ["MASt3R (auto)", 0.933, C.teal],
        ["MASt3R direct", 0.941, C.teal]
      ];
      var x0 = 300, W = 420, y0 = 140, sp = 52, h = 20;
      var bars = [];
      data.forEach(function (d, i) {
        TX(g, x0 - 12, y0 + i * sp + 15, d[0], { "text-anchor": "end", fill: d[2] === C.dim ? C.sub : C.ink, "font-size": 14 });
        bars.push({
          r: S("rect", { x: x0, y: y0 + i * sp, width: 0, height: h, rx: 4, fill: d[2] }, g),
          t: TX(g, x0 + 8, y0 + i * sp + 15, "", { fill: C.ink, "font-size": 13, "font-weight": "bold" }),
          v: d[1], c: d[2]
        });
      });
      var big = TX(g, 480, 460, "", { "text-anchor": "middle", fill: C.teal, "font-size": 20, "font-weight": "bold" });
      var sub = TX(g, 480, 492, "", { "text-anchor": "middle", fill: C.sub, "font-size": 14 });
      return {
        update: function (tt) {
          var k = clamp(tt / 2.0, 0, 1);
          bars.forEach(function (b, i) {
            var grow = clamp(k * (bars.length + 1) - i * 0.5, 0, 1);
            b.r.setAttribute("width", b.v * W * grow);
            b.t.setAttribute("x", x0 + b.v * W * grow + 8);
            b.t.textContent = grow > 0.95 ? (b.v * 100).toFixed(1) + "%" : "";
          });
          big.textContent = k > 0.9 ? "+30 points absolute over the previous best" : "";
          sub.textContent = k > 0.95 ? "median translation error: 36 cm  (vs ~2 m before)" : "";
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
    TX(svg, 40, 54, "Grounding Image Matching in 3D with MASt3R", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Leroy et al., ECCV 2024 — DUSt3R pointmaps plus a dense feature head and an InfoNCE matching loss; fast reciprocal matching takes Map-free to 93.3% VCRE AUC.",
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