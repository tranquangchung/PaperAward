/* MACE: Higher Order Equivariant Message Passing (Batatia et al. — NeurIPS 2022) — 7 scenes.
   All numbers from arXiv 2206.07697 (Tables 1–3, training details). */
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

  /* staggered bar animation: bars = [{bar, f}, ...] */
  function runBars(bars, t) {
    for (var i = 0; i < bars.length; i++) {
      var e = ease(clamp((t - i * 0.12) / 0.45, 0, 1));
      bars[i].bar.set(bars[i].f * e, e >= 0.8);
    }
  }

  /* ---------- Scene 1: depth vs body order ---------- */
  step(
    "Standard message-passing nets stack five or six layers to reach three-body geometry; MACE gets there in two, because the body order lives inside the message, not the depth.",
    "Eq. (7): body order comes from the messages, so MACE needs only L = 2 layers.",
    function (g) {
      heading(g, "Scene 1 — depth vs body order");
      /* left: typical MPNN */
      S("rect", { x: 70, y: 160, width: 330, height: 250, rx: 12, fill: "#141b22", stroke: C.line }, g);
      TX(g, 235, 195, "typical MPNNs", { "font-size": 19, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      var lc = [], la = [];
      for (var i = 0; i < 6; i++) {
        if (i > 0) la.push(S("line", { x1: 125 + (i - 1) * 46, y1: 265, x2: 110 + i * 46 - 17, y2: 265, stroke: C.dim, "stroke-width": 2 }, g));
        lc.push(S("circle", { cx: 110 + i * 46, cy: 265, r: 15, fill: "#141b22", stroke: C.sub, "stroke-width": 2 }, g));
        TX(g, 110 + i * 46, 270, String(i + 1), { "text-anchor": "middle", "font-size": 13, fill: C.sub });
      }
      TX(g, 235, 320, "5–6 iterations", { "text-anchor": "middle", fill: C.sub, "font-weight": 600 });
      TX(g, 235, 350, "to reach 3-body geometry", { "text-anchor": "middle", fill: C.dim, "font-size": 14 });
      TX(g, 235, 380, "receptive field up to 30 Å", { "text-anchor": "middle", fill: C.dim, "font-size": 14 });
      /* right: MACE */
      S("rect", { x: 560, y: 160, width: 330, height: 250, rx: 12, fill: "#141b22", stroke: C.line }, g);
      TX(g, 725, 195, "MACE", { "font-size": 19, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      var rc = [];
      rc.push(S("line", { x1: 700, y1: 265, x2: 750, y2: 265, stroke: C.teal, "stroke-width": 2 }, g));
      rc.push(S("circle", { cx: 680, cy: 265, r: 17, fill: "#141b22", stroke: C.teal, "stroke-width": 2 }, g));
      rc.push(S("circle", { cx: 770, cy: 265, r: 17, fill: "#141b22", stroke: C.teal, "stroke-width": 2 }, g));
      TX(g, 725, 320, "2 iterations", { "text-anchor": "middle", fill: C.teal, "font-weight": 600 });
      TX(g, 725, 350, "3-body order from tensor products", { "text-anchor": "middle", fill: C.dim, "font-size": 14 });
      TX(g, 725, 380, "4–5 Å cutoff is enough", { "text-anchor": "middle", fill: C.dim, "font-size": 14 });
      TX(g, 480, 450, "Same target: accurate forces. Different route: order in the message, not depth.", { "text-anchor": "middle", fill: C.sub, "font-size": 15 });
      return {
        update: function (t) {
          for (var i = 0; i < 6; i++) {
            var o = clamp((t - 0.04 - i * 0.1) * 9, 0, 1);
            lc[i].setAttribute("opacity", o);
            if (la[i - 1]) la[i - 1].setAttribute("opacity", o);
          }
          var o2 = clamp((t - 0.68) * 7, 0, 1);
          rc[0].setAttribute("opacity", o2);
          rc[1].setAttribute("opacity", o2);
          rc[2].setAttribute("opacity", clamp((t - 0.8) * 7, 0, 1));
        }
      };
    }
  );

  /* ---------- Scene 2: A-features ---------- */
  step(
    "For every neighbour pair MACE builds A-features: a radial Bessel basis times spherical harmonics of the direction, coupled with Clebsch–Gordan coefficients into l channels.",
    "Eq. (8–9): A-features = radial basis × spherical harmonics, coupled by Clebsch–Gordan.",
    function (g) {
      heading(g, "Scene 2 — A-features: the message ingredients");
      /* molecule pair */
      S("line", { x1: 195, y1: 245, x2: 765, y2: 205, stroke: C.dim, "stroke-width": 2, "stroke-dasharray": "6 5" }, g);
      S("circle", { cx: 170, cy: 250, r: 21, fill: "#141b22", stroke: C.teal, "stroke-width": 2.5 }, g);
      TX(g, 170, 256, "i", { "text-anchor": "middle", "font-size": 17, "font-weight": 700, fill: C.teal });
      S("circle", { cx: 790, cy: 200, r: 21, fill: "#141b22", stroke: C.blue, "stroke-width": 2.5 }, g);
      TX(g, 790, 206, "j", { "text-anchor": "middle", "font-size": 17, "font-weight": 700, fill: C.blue });
      TX(g, 480, 200, "rᵢⱼ = |rᵢ − rⱼ|,  direction r̂ᵢⱼ", { "text-anchor": "middle", fill: C.sub, "font-size": 15 });
      /* three ingredient boxes */
      var bx = [95, 365, 635], bw = 230, by = 285, bh = 95;
      var titles = ["Radial basis", "Spherical harmonics", "Clebsch–Gordan ⊗"];
      var subs1 = ["Aₙ(rᵢⱼ): 8 Bessel funcs", "Yₗₘ(r̂ᵢⱼ)", "couples l₁ × l₂ → l"];
      var subs2 = ["× smooth cutoff at 5 Å", "encodes the direction", "keeps rotation symmetry"];
      var grps = [];
      for (var i = 0; i < 3; i++) {
        var grp = S("g", null, g);
        S("rect", { x: bx[i], y: by, width: bw, height: bh, rx: 10, fill: "#141b22", stroke: C.line }, grp);
        TX(grp, bx[i] + bw / 2, by + 26, titles[i], { "text-anchor": "middle", "font-size": 16, "font-weight": 700, fill: C.ink });
        TX(grp, bx[i] + bw / 2, by + 52, subs1[i], { "text-anchor": "middle", "font-size": 14, fill: C.teal });
        TX(grp, bx[i] + bw / 2, by + 76, subs2[i], { "text-anchor": "middle", "font-size": 13, fill: C.dim });
        S("line", { x1: bx[i] + bw / 2, y1: by + bh, x2: 400 + i * 80, y2: 428, stroke: C.dim, "stroke-width": 1.5 }, grp);
        grps.push(grp);
      }
      /* result box */
      var res = S("g", null, g);
      S("rect", { x: 310, y: 430, width: 340, height: 46, rx: 10, fill: "#12241e", stroke: C.teal, "stroke-width": 1.5 }, res);
      TX(res, 480, 459, "A⁽ˡ⁾ₙ,ᵢⱼ  features  (Eq. 8–9)", { "text-anchor": "middle", "font-size": 16, "font-weight": 700, fill: C.teal });
      return {
        update: function (t) {
          for (var i = 0; i < 3; i++) {
            grps[i].setAttribute("opacity", clamp((t - 0.08 - i * 0.16) * 7, 0, 1));
          }
          res.setAttribute("opacity", clamp((t - 0.6) * 5, 0, 1));
        }
      };
    }
  );

  /* ---------- Scene 3: symmetrised tensor product ---------- */
  step(
    "The symmetrised tensor product multiplies two A-features, clears the result with sparse Clebsch–Gordan coefficients and keeps exact rotational equivariance at pairwise cost.",
    "Eq. (10): symmetrised tensor product mixes two A-features into B, cost stays ~pairwise.",
    function (g) {
      heading(g, "Scene 3 — symmetrised tensor product (Eq. 10)");
      var boxes = [
        { x: 70, y: 200, w: 165, h: 66, t: "A-feature 1", s: "channel n₁", col: C.teal },
        { x: 70, y: 320, w: 165, h: 66, t: "A-feature 2", s: "channel n₂", col: C.blue },
        { x: 305, y: 260, w: 175, h: 70, t: "⊗ tensor product", s: "all l pairs", col: C.orange },
        { x: 545, y: 260, w: 165, h: 70, t: "sparse CG", s: "clean coefficients", col: C.orange },
        { x: 775, y: 260, w: 140, h: 70, t: "B-features", s: "rotate exactly", col: C.teal }
      ];
      for (var i = 0; i < boxes.length; i++) {
        var b = boxes[i];
        S("rect", { x: b.x, y: b.y, width: b.w, height: b.h, rx: 10, fill: "#141b22", stroke: b.col, "stroke-width": 1.5 }, g);
        TX(g, b.x + b.w / 2, b.y + 28, b.t, { "text-anchor": "middle", "font-size": 15, "font-weight": 700, fill: C.ink });
        TX(g, b.x + b.w / 2, b.y + 52, b.s, { "text-anchor": "middle", "font-size": 13, fill: C.sub });
      }
      var arrows = [
        { x1: 235, y1: 233, x2: 303, y2: 278 }, { x1: 235, y1: 353, x2: 303, y2: 308 },
        { x1: 480, y1: 295, x2: 543, y2: 295 }, { x1: 710, y1: 295, x2: 773, y2: 295 }
      ];
      for (var k = 0; k < arrows.length; k++) {
        S("line", { x1: arrows[k].x1, y1: arrows[k].y1, x2: arrows[k].x2, y2: arrows[k].y2, stroke: C.dim, "stroke-width": 2 }, g);
      }
      var pulse = S("circle", { cx: 235, cy: 295, r: 6, fill: C.orange }, g);
      TX(g, 480, 415, "Symmetrisation removes redundant channels —", { "text-anchor": "middle", fill: C.sub, "font-size": 15 });
      TX(g, 480, 440, "the cost stays ≈ pairwise, the output rotates exactly.", { "text-anchor": "middle", fill: C.sub, "font-size": 15 });
      return {
        update: function (t) {
          var e = ease(clamp((t - 0.25) / 0.65, 0, 1));
          pulse.setAttribute("cx", lerp(235, 773, e));
          pulse.setAttribute("opacity", t > 0.2 && t < 0.98 ? 1 : 0);
        }
      };
    }
  );
  /* ---------- Scene 4: body order in one layer ---------- */
  step(
    "Each layer's message sums B-features across channels and body orders ν = 1, 2, 3, so two layers already carry three-body information to every atom.",
    "Eq. (11): one layer sums body orders ν = 1, 2, 3 — two layers reach 3-body geometry.",
    function (g) {
      heading(g, "Scene 4 — body order in one layer");
      var cx = 430, cy = 290, R = 145;
      var chips = [];
      for (var i = 0; i < 6; i++) {
        var a = (i * 60 - 90) * Math.PI / 180;
        var px = cx + R * Math.cos(a), py = cy + R * Math.sin(a);
        var grp = S("g", null, g);
        S("rect", { x: px - 52, y: py - 17, width: 104, height: 34, rx: 8, fill: "#141b22", stroke: C.line }, grp);
        TX(grp, px, py + 5, "B (ν=" + (1 + (i % 3)) + ")", { "text-anchor": "middle", "font-size": 14, fill: C.sub });
        S("line", { x1: cx + (R - 30) * Math.cos(a), y1: cy + (R - 30) * Math.sin(a), x2: cx + 34 * Math.cos(a), y2: cy + 34 * Math.sin(a), stroke: C.dim, "stroke-width": 1.5 }, grp);
        chips.push(grp);
      }
      var core = S("circle", { cx: cx, cy: cy, r: 26, fill: "#141b22", stroke: C.teal, "stroke-width": 2.5 }, g);
      TX(g, cx, cy + 6, "i", { "text-anchor": "middle", "font-size": 18, "font-weight": 700, fill: C.teal });
      TX(g, 665, 210, "mᵢ = Σₙ Wₙ Σν B⁽ν⁾", { "font-size": 20, "font-weight": 700, fill: C.ink });
      TX(g, 665, 240, "(Eq. 11 — one message per atom)", { "font-size": 14, fill: C.dim });
      TX(g, 665, 290, "ν = 1, 2, 3 body orders / layer", { "font-size": 15, fill: C.teal });
      TX(g, 665, 320, "2 layers ⇒ 3-body at every atom", { "font-size": 15, fill: C.sub });
      TX(g, 665, 350, "3BPA: 3-body spans ~9 Å;", { "font-size": 14, fill: C.dim });
      TX(g, 665, 374, "5 Å cutoff is enough", { "font-size": 14, fill: C.dim });
      return {
        update: function (t) {
          for (var i = 0; i < 6; i++) {
            chips[i].setAttribute("opacity", clamp((t - 0.05 - i * 0.09) * 7, 0, 1));
          }
          core.setAttribute("stroke-width", 2.5 + 1.5 * Math.sin(t * Math.PI));
        }
      };
    }
  );

  /* ---------- Scene 5: 3BPA latency ---------- */
  step(
    "Latency per MD step on 3BPA: MACE with two layers runs at 24.3 ms versus 101.2 ms for BOTNet and 103.5 ms for NequIP — about four times faster.",
    "Table 2: 3BPA latency per step — MACE L = 2 is 24.3 ms vs 101.2 ms (BOTNet).",
    function (g) {
      heading(g, "Scene 5 — 3BPA latency per MD step (ms, lower is better)");
      var defs = [
        { label: "NequIP (mace code)", v: 103.5, col: C.orange },
        { label: "BOTNet", v: 101.2, col: C.red },
        { label: "MACE, L = 2", v: 24.3, col: C.teal },
        { label: "MACE, L = 1", v: 17.5, col: C.teal },
        { label: "MACE, L = 0", v: 10.5, col: C.teal }
      ];
      var bars = [];
      for (var i = 0; i < defs.length; i++) {
        var f = defs[i].v / 103.5;
        bars.push({
          bar: hbar(g, 230, 175 + i * 55, 450, 22, defs[i].col, defs[i].label, defs[i].v.toFixed(1) + " ms"),
          f: f
        });
      }
      TX(g, 480, 470, "MACE L = 2: 24.3 ms ≈ 4× faster than BOTNet / NequIP", { "text-anchor": "middle", "font-size": 15, fill: C.teal, "font-weight": 600 });
      return { update: function (t) { runBars(bars, t); } };
    }
  );
  /* ---------- Scene 6: rMD17 with N = 50 ---------- */
  step(
    "With only 50 training structures per molecule, MACE beats NequIP force errors on all ten rMD17 molecules — e.g. aspirin 43.9 vs 52.0 meV/Å.",
    "Table 1 (N = 50): MACE has the lowest force error on all ten rMD17 molecules.",
    function (g) {
      heading(g, "Scene 6 — rMD17 force error with N = 50 (meV/Å, lower better)");
      var groups = [
        { name: "Aspirin", y: 170, mace: 43.9, neq: 52.0 },
        { name: "Uracil", y: 270, mace: 25.9, neq: 40.1 },
        { name: "Malonaldehyde", y: 370, mace: 43.3, neq: 52.5 }
      ];
      var bars = [];
      var scale = 430 / 52.5;
      for (var i = 0; i < groups.length; i++) {
        var gr = groups[i];
        TX(g, 70, gr.y + 16, gr.name, { "font-size": 16, "font-weight": 700, fill: C.ink });
        bars.push({ bar: hbar(g, 250, gr.y, 430, 20, C.teal, "MACE", gr.mace.toFixed(1)), f: gr.mace * scale / 430 });
        bars.push({ bar: hbar(g, 250, gr.y + 46, 430, 20, C.orange, "NequIP", gr.neq.toFixed(1)), f: gr.neq * scale / 430 });
      }
      TX(g, 480, 468, "MACE wins on all ten rMD17 molecules at N = 50 (Table 1)", { "text-anchor": "middle", "font-size": 15, fill: C.teal, "font-weight": 600 });
      return { update: function (t) { runBars(bars, t); } };
    }
  );

  /* ---------- Scene 7: headline ---------- */
  step(
    "Headline: on the 3BPA test set at 1200 K, MACE reaches 29.8 meV energy RMSE — better than NequIP (38.5), BOTNet (39.1) and Allegro (42.57) — with aspirin trained in ~30 min on one A100.",
    "Table 2: 29.8 meV energy RMSE at 1200 K — best of every model compared.",
    function (g) {
      heading(g, "Scene 7 — headline: 3BPA energy RMSE at 1200 K (meV)");
      var defs = [
        { label: "MACE, L = 2", v: 29.8, vs: "29.8", col: C.teal },
        { label: "NequIP", v: 38.5, vs: "38.5", col: C.orange },
        { label: "BOTNet", v: 39.1, vs: "39.1", col: C.red },
        { label: "Allegro", v: 42.57, vs: "42.57", col: C.blue }
      ];
      var bars = [];
      for (var i = 0; i < defs.length; i++) {
        bars.push({
          bar: hbar(g, 240, 170 + i * 52, 430, 20, defs[i].col, defs[i].label, defs[i].vs),
          f: defs[i].v / 42.57
        });
      }
      /* stat tiles */
      var tiles = [
        { x: 65, big: "2 layers", sub: "not 5–6 for 3-body" },
        { x: 345, big: "29.8 meV", sub: "energy RMSE @ 1200 K" },
        { x: 625, big: "~30 min", sub: "aspirin training, 1 A100" }
      ];
      for (var k = 0; k < tiles.length; k++) {
        var tl = tiles[k];
        var grp = S("g", null, g);
        S("rect", { x: tl.x, y: 390, width: 270, height: 70, rx: 12, fill: "#141b22", stroke: C.line }, grp);
        TX(grp, tl.x + 135, 420, tl.big, { "text-anchor": "middle", "font-size": 22, "font-weight": 800, fill: C.teal });
        TX(grp, tl.x + 135, 446, tl.sub, { "text-anchor": "middle", "font-size": 13, fill: C.sub });
        grp.setAttribute("opacity", 0);
        tiles[k].grp = grp;
      }
      return {
        update: function (t) {
          runBars(bars, t);
          for (var k = 0; k < tiles.length; k++) {
            tiles[k].grp.setAttribute("opacity", clamp((t - 0.6 - k * 0.1) * 6, 0, 1));
          }
        }
      };
    }
  );

  /* ---------- mount ---------- */
  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "MACE: two layers, every body order", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Batatia et al., NeurIPS 2022 — equivariant message passing that needs only two layers.",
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