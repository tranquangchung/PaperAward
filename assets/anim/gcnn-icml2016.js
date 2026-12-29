/* gcnn-icml2016 — animated explainer for Cohen & Welling, ICML 2016,
 * "Group Equivariant Convolutional Networks" (arXiv 1602.07576).
 * Scenes: 1 planar CNNs miss rotations; 2 p4 orbits; 3 G-correlation;
 * 4 split-group trick (one planar conv); 5 equivariant layers stack;
 * 6 headline — rotated MNIST + CIFAR-10.
 */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  function S(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };
  function TX(parent, x, y, str, attrs) {
    var t = S("text", Object.assign({ x: x, y: y, fill: C.sub, "font-size": 16 }, attrs || {}), parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function fade(t, a, b) { return ease((t - a) / (b - a)); }
  function lerp(a, b, t) { return a + (b - a) * t; }

  function arrow(g, x1, y1, x2, y2, col) {
    var grp = S("g", { opacity: 0 }, g);
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col || C.dim, "stroke-width": 2 }, grp);
    var a = Math.atan2(y2 - y1, x2 - x1);
    S("path", {
      d: "M" + x2 + " " + y2 + " L" + (x2 - 8 * Math.cos(a - 0.5)) + " " + (y2 - 8 * Math.sin(a - 0.5)) +
         " L" + (x2 - 8 * Math.cos(a + 0.5)) + " " + (y2 - 8 * Math.sin(a + 0.5)) + " Z",
      fill: col || C.dim
    }, grp);
    return grp;
  }
  function box(g, x, y, w, h, lines, col) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#141b23", stroke: col || C.line, "stroke-width": 2 }, g);
    var out = [];
    lines.forEach(function (ln, i) {
      out.push(TX(g, x + w / 2, y + h / 2 + (i - (lines.length - 1) / 2) * 20 + 5, ln,
        { "font-size": 15, fill: C.ink, "text-anchor": "middle" }));
    });
    return out;
  }
  function curve(g, pts, col, wdt) {
    var d = "M" + pts.map(function (p) { return p[0] + " " + p[1]; }).join(" L");
    return S("path", { d: d, fill: "none", stroke: col, "stroke-width": wdt || 3, "stroke-linecap": "round" }, g);
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ---- scene 1: translation yes, rotation no ---- */
  step("A planar CNN shifts with the image — but a rotated digit breaks it",
    "CNNs are translation-equivariant, not rotation-equivariant.",
    function (g) {
      var gL = S("g", { opacity: 0 }, g);
      TX(gL, 70, 138, "translation → feature shifts along (eq 8)", { fill: C.teal, "font-size": 16 });
      S("rect", { x: 70, y: 165, width: 90, height: 90, rx: 4, fill: "#141b23", stroke: C.line, "stroke-width": 2 }, gL);
      [[95, 190], [122, 205], [100, 232], [130, 235]].forEach(function (p) {
        S("circle", { cx: p[0], cy: p[1], r: 4, fill: C.orange }, gL);
      });
      var aT = arrow(gL, 172, 210, 216, 210, C.dim); aT.setAttribute("opacity", 1);
      TX(gL, 188, 200, "t", { fill: C.sub, "font-size": 15 });
      S("rect", { x: 226, y: 165, width: 90, height: 90, rx: 4, fill: "#141b23", stroke: C.line, "stroke-width": 2 }, gL);
      [[251, 190], [278, 205], [256, 232], [286, 235]].forEach(function (p) {
        S("circle", { cx: p[0], cy: p[1], r: 4, fill: C.orange }, gL);
      });
      TX(gL, 70, 285, "same filter", { fill: C.dim, "font-size": 13 });
      S("rect", { x: 70, y: 300, width: 90, height: 90, rx: 4, fill: "#141b23", stroke: C.line, "stroke-width": 2 }, gL);
      S("circle", { cx: 98, cy: 330, r: 12, fill: C.teal, opacity: 0.85 }, gL);
      S("rect", { x: 226, y: 300, width: 90, height: 90, rx: 4, fill: "#141b23", stroke: C.line, "stroke-width": 2 }, gL);
      S("circle", { cx: 254, cy: 330, r: 12, fill: C.teal, opacity: 0.85 }, gL);
      TX(gL, 70, 425, "✓ output shifts with the input", { fill: C.teal, "font-size": 14 });

      var gR = S("g", { opacity: 0 }, g);
      TX(gR, 540, 138, "rotation → response does NOT follow (eq 9)", { fill: C.red, "font-size": 16 });
      S("rect", { x: 540, y: 165, width: 90, height: 90, rx: 4, fill: "#141b23", stroke: C.line, "stroke-width": 2 }, gR);
      [[565, 235], [592, 220], [570, 192], [600, 190]].forEach(function (p) {
        S("circle", { cx: p[0], cy: p[1], r: 4, fill: C.orange }, gR);
      });
      S("path", { d: "M 655 195 A 34 34 0 0 1 668 232", fill: "none", stroke: C.red, "stroke-width": 2.5 }, gR);
      S("path", { d: "M 668 232 L 660 224 M 668 232 L 672 221", stroke: C.red, "stroke-width": 2.5, fill: "none" }, gR);
      TX(gR, 672, 205, "r", { fill: C.red, "font-size": 15 });
      var aR = arrow(gR, 585, 265, 585, 292, C.dim); aR.setAttribute("opacity", 1);
      S("rect", { x: 540, y: 300, width: 90, height: 90, rx: 4, fill: "#141b23", stroke: C.line, "stroke-width": 2 }, gR);
      S("circle", { cx: 568, cy: 330, r: 12, fill: C.teal, opacity: 0.85 }, gR);
      TX(gR, 650, 340, "blob did not rotate", { fill: C.red, "font-size": 14 });
      TX(gR, 540, 425, "→ one filter per orientation, or none of it", { fill: C.red, "font-size": 14 });

      return {
        update: function (t) {
          gL.setAttribute("opacity", fade(t, 0, 0.3));
          gR.setAttribute("opacity", fade(t, 0.35, 0.75));
        }
      };
    });

  /* ---- scene 2: p4 orbits ---- */
  step("One p4 filter produces an orbit: 4 rotated patches, integer parameterised",
    "p4 feature maps live on the group: orbits of rotated patches.",
    function (g) {
      var cx = 230, cy = 300, R = 95, ps = 56;
      var pos = [[cx, cy - R], [cx + R, cy], [cx, cy + R], [cx - R, cy]];
      var lbl = ["e", "r", "r²", "r³"];
      var bars = [
        [[-14, -8, 28, 6]], [[8, -14, 6, 28]], [[-14, 2, 28, 6]], [[-14, -14, 6, 28]]
      ];
      var pg = [];
      pos.forEach(function (p, i) {
        var q = S("g", { opacity: 0 }, g);
        S("rect", { x: p[0] - ps / 2, y: p[1] - ps / 2, width: ps, height: ps, rx: 4, fill: "#141b23", stroke: C.teal, "stroke-width": 2 }, q);
        bars[i].forEach(function (b) {
          S("rect", { x: p[0] + b[0], y: p[1] + b[1], width: b[2], height: b[3], fill: C.orange }, q);
        });
        TX(q, p[0], p[1] - ps / 2 - 8, lbl[i], { fill: C.ink, "font-size": 14, "text-anchor": "middle" });
        pg.push(q);
      });
      TX(g, cx, cy + 4, "4 rotations", { fill: C.dim, "font-size": 13, "text-anchor": "middle" });
      TX(g, cx, cy + 22, "× Z² shifts", { fill: C.dim, "font-size": 13, "text-anchor": "middle" });
      var ag = [];
      [[255, 235, 300, 272], [302, 328, 258, 366], [202, 366, 158, 328], [158, 272, 203, 234]].forEach(function (a) {
        var w = arrow(g, a[0], a[1], a[2], a[3], C.red);
        ag.push(w);
      });
      var card = S("g", { opacity: 0 }, g);
      box(card, 430, 160, 490, 190, [
        "p4 = translations ∘ 90° rotations",
        "g = (r, u, v): 4 orientations × integer shifts",
        "one planar filter → whole orbit (Figure 1)",
        "p4m adds mirror m → 8 elements (Figure 2)",
        "rotate the input = permute the output"
      ], C.teal);
      TX(card, 430, 390, "integer parameterisation — no interpolation artefacts", { fill: C.dim, "font-size": 14 });
      return {
        update: function (t) {
          pg.forEach(function (q, i) { q.setAttribute("opacity", fade(t, 0.05 + i * 0.1, 0.2 + i * 0.1)); });
          ag.forEach(function (w, i) { w.setAttribute("opacity", fade(t, 0.35 + i * 0.06, 0.45 + i * 0.06)); });
          card.setAttribute("opacity", fade(t, 0.6, 0.85));
        }
      };
    });

  /* ---- scene 3: G-correlation ---- */
  step("G-correlation: slide over group elements, get an orbit out",
    "G-correlation slides the filter over the group — eq 10/11.",
    function (g) {
      TX(g, 70, 132, "first layer: planar in → orbit out (eq 10); deeper layers: all on G (eq 11)",
        { fill: C.sub, "font-size": 15 });
      var left = S("g", { opacity: 0 }, g);
      TX(left, 70, 168, "image f (planar)", { fill: C.dim, "font-size": 13 });
      S("rect", { x: 70, y: 180, width: 100, height: 100, rx: 4, fill: "#141b23", stroke: C.line, "stroke-width": 2 }, left);
      [[95, 205], [130, 215], [105, 250], [140, 255]].forEach(function (p) {
        S("circle", { cx: p[0], cy: p[1], r: 4, fill: C.orange }, left);
      });
      TX(left, 70, 318, "filter ψ (planar)", { fill: C.dim, "font-size": 13 });
      S("rect", { x: 70, y: 330, width: 60, height: 60, rx: 4, fill: "#141b23", stroke: C.teal, "stroke-width": 2 }, left);
      S("rect", { x: 82, y: 352, width: 36, height: 6, fill: C.orange }, left);
      var eq = S("g", { opacity: 0 }, g);
      var ae = arrow(eq, 185, 250, 235, 250, C.dim); ae.setAttribute("opacity", 1);
      TX(eq, 245, 240, "[f ⋆ ψ](g) = Σₕ f(h) ψ(g⁻¹h)", { fill: C.ink, "font-size": 17 });
      TX(eq, 245, 268, "Σₕ runs over the whole group G", { fill: C.dim, "font-size": 13 });
      var oa = arrow(eq, 500, 252, 606, 266, C.dim); oa.setAttribute("opacity", 1);
      var ocx = 645, ocy = 300, oR = 78, ops = 48;
      var opos = [[ocx, ocy - oR], [ocx + oR, ocy], [ocx, ocy + oR], [ocx - oR, ocy]];
      var opg = [];
      opos.forEach(function (p, i) {
        var q = S("g", { opacity: 0 }, g);
        S("rect", { x: p[0] - ops / 2, y: p[1] - ops / 2, width: ops, height: ops, rx: 4, fill: "#141b23", stroke: C.teal, "stroke-width": 2 }, q);
        S("circle", { cx: p[0], cy: p[1], r: 7, fill: C.orange, opacity: 0.85 }, q);
        TX(q, p[0] + ops / 2 + 6, p[1] + 4, lbl3(i), { fill: C.dim, "font-size": 12 });
        opg.push(q);
      });
      var band = S("g", { opacity: 0 }, g);
      TX(band, 70, 452, "equivariance by substitution:  [L_g f] ⋆ ψ = L_g [f ⋆ ψ]   (eq 12)",
        { fill: C.teal, "font-size": 16 });
      return {
        update: function (t) {
          left.setAttribute("opacity", fade(t, 0, 0.2));
          eq.setAttribute("opacity", fade(t, 0.2, 0.4));
          opg.forEach(function (q, i) { q.setAttribute("opacity", fade(t, 0.45 + i * 0.08, 0.6 + i * 0.08)); });
          band.setAttribute("opacity", fade(t, 0.85, 1));
        }
      };
      function lbl3(i) { return ["e", "r", "r²", "r³"][i]; }
    });

  /* ---- scene 4: split group trick ---- */
  step("Stabiliser copies + one planar conv = G-conv at planar cost",
    "Split g = t·s keeps the cost of a planar convolution.",
    function (g) {
      var filt = S("g", { opacity: 0 }, g);
      TX(filt, 80, 215, "filter ψ", { fill: C.dim, "font-size": 13 });
      S("rect", { x: 80, y: 230, width: 70, height: 70, rx: 4, fill: "#141b23", stroke: C.teal, "stroke-width": 2 }, filt);
      S("rect", { x: 94, y: 258, width: 42, height: 6, fill: C.orange }, filt);
      var copies = [], arrows = [];
      var ys = [140, 225, 310, 395];
      ys.forEach(function (y, i) {
        var q = S("g", { opacity: 0 }, g);
        S("rect", { x: 280, y: y, width: 50, height: 50, rx: 4, fill: "#141b23", stroke: C.teal, "stroke-width": 1.5 }, q);
        if (i === 0) S("rect", { x: 292, y: y + 22, width: 26, height: 5, fill: C.orange }, q);
        if (i === 1) S("rect", { x: 302, y: y + 12, width: 5, height: 26, fill: C.orange }, q);
        if (i === 2) S("rect", { x: 292, y: y + 22, width: 26, height: 5, fill: C.orange }, q);
        if (i === 3) S("rect", { x: 302, y: y + 12, width: 5, height: 26, fill: C.orange }, q);
        TX(q, 342, y + 30, "ψ∘" + ["e", "r", "r²", "r³"][i], { fill: C.dim, "font-size": 12 });
        copies.push(q);
        var w = arrow(g, 155, 262, 272, y + 25, C.dim);
        arrows.push(w);
      });
      var conv = S("g", { opacity: 0 }, g);
      var ac = arrow(conv, 400, 288, 452, 288, C.dim); ac.setAttribute("opacity", 1);
      box(conv, 458, 238, 190, 100, ["planar conv", "on bank F⁺ (eq 18)"], C.teal);
      var card = S("g", { opacity: 0 }, g);
      box(card, 690, 170, 230, 150, [
        "split  g = t·s",
        "t shift, s stabiliser",
        "transform = index shuffle",
        "cost ≈ planar conv"
      ], C.line);
      return {
        update: function (t) {
          filt.setAttribute("opacity", fade(t, 0, 0.15));
          copies.forEach(function (q, i) { q.setAttribute("opacity", fade(t, 0.15 + i * 0.08, 0.28 + i * 0.08)); });
          arrows.forEach(function (w, i) { w.setAttribute("opacity", fade(t, 0.4 + i * 0.04, 0.5 + i * 0.04)); });
          conv.setAttribute("opacity", fade(t, 0.6, 0.75));
          card.setAttribute("opacity", fade(t, 0.8, 0.95));
        }
      };
    });

  /* ---- scene 5: layers commute ---- */
  step("Every layer commutes with L, so depth costs no equivariance",
    "Conv, ReLU and pooling all commute with the group action.",
    function (g) {
      TX(g, 70, 135, "each layer commutes with L — deep stacks stay equivariant",
        { fill: C.sub, "font-size": 16 });
      var bs = [], aw = [];
      var defs = [[70, ["Lᵤ f", "group action (eq 4)"]], [300, ["G-conv ⋆", "commutes (eq 12)"]],
                  [530, ["ReLU ν", "ν∘L = L∘ν (eq 15)"]], [760, ["pool P", "cosets G/H (eq 17)"]]];
      defs.forEach(function (d, i) {
        var q = S("g", { opacity: 0 }, g);
        box(q, d[0], 200, i === 3 ? 160 : 180, 80, d[1], C.line);
        bs.push(q);
      });
      [[252, 240, 296, 240], [482, 240, 526, 240], [712, 240, 756, 240]].forEach(function (a) {
        var w = arrow(g, a[0], a[1], a[2], a[3], C.dim);
        aw.push(w);
      });
      var band = S("g", { opacity: 0 }, g);
      box(band, 70, 340, 850, 90, [
        "coset pooling over subgroup H → invariant maps on G/H",
        "stack as deep as you like: equivariance survives every layer"
      ], C.teal);
      return {
        update: function (t) {
          bs.forEach(function (q, i) { q.setAttribute("opacity", fade(t, 0.05 + i * 0.1, 0.18 + i * 0.1)); });
          aw.forEach(function (w, i) { w.setAttribute("opacity", fade(t, 0.2 + i * 0.1, 0.3 + i * 0.1)); });
          band.setAttribute("opacity", fade(t, 0.65, 0.9));
        }
      };
    });

  /* ---- scene 6: headline results ---- */
  step("Rotated MNIST: 2.28% error, and CIFAR-10 improves too",
    "Rotation robustness for free — and better CIFAR-10 numbers.",
    function (g) {
      TX(g, 70, 132, "rotated MNIST — test error (%)", { fill: C.sub, "font-size": 18 });
      TX(g, 920, 132, "CIFAR-10: All-CNN 9.44 → 7.59 (p4m)", { fill: C.sub, "font-size": 14, "text-anchor": "end" });
      TX(g, 920, 154, "ResNet44 9.45 → 6.46; wide ResNet 4.19% @ 7.2M", { fill: C.dim, "font-size": 13, "text-anchor": "end" });
      S("line", { x1: 70, y1: 440, x2: 830, y2: 440, stroke: C.line, "stroke-width": 2 }, g);
      var data = [
        { x: 90, v: 10.38, col: C.grey, lab: "Larochelle", val: "10.38" },
        { x: 250, v: 3.98, col: C.grey, lab: "Schmidt & Roth", val: "3.98" },
        { x: 410, v: 5.03, col: C.blue, lab: "Z2CNN", val: "5.03" },
        { x: 570, v: 3.21, col: C.teal, lab: "P4CNN + pool", val: "3.21" },
        { x: 730, v: 2.28, col: C.teal, lab: "P4CNN", val: "2.28" }
      ];
      var bars = [], vals = [];
      data.forEach(function (d) {
        var r = S("rect", { x: d.x, y: 440, width: 80, height: 0, rx: 3, fill: d.col }, g);
        bars.push({ r: r, v: d.v });
        var t = TX(g, d.x + 40, 430, d.val, { fill: C.ink, "font-size": 14, "text-anchor": "middle", opacity: 0 });
        vals.push(t);
        TX(g, d.x + 40, 462, d.lab, { fill: C.dim, "font-size": 12, "text-anchor": "middle" });
      });
      var note = TX(g, 70, 488, "one G-CNN beats every hand-built rotation-augmented pipeline",
        { fill: C.sub, "font-size": 14 });
      return {
        update: function (t) {
          bars.forEach(function (b, i) {
            var f = fade(t, 0.05 + i * 0.12, 0.2 + i * 0.12);
            var h = b.v * 26 * f;
            b.r.setAttribute("height", h);
            b.r.setAttribute("y", 440 - h);
            vals[i].setAttribute("opacity", f);
            vals[i].setAttribute("y", 440 - h - 10);
          });
          note.setAttribute("opacity", fade(t, 0.75, 0.95));
        }
      };
    });

  var DUR = 2800, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Group Equivariant Convolutional Networks", { "font-size": 32, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Cohen & Welling — ICML 2016 (arXiv 1602.07576)",
      { "font-size": 16, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 15, fill: C.dim });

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