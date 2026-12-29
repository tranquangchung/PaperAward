/* PaperAward animation — Self-Attention Generative Adversarial Networks (ICML 2019), id: sagan-icml2019
   Engine: vanilla JS + inline SVG, no libraries. 6 scenes. */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  function S(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function TX(parent, x, y, str, attrs) {
    var a = { x: x, y: y, fill: "#9aa8b6", "font-size": 16 };
    for (var k in attrs) a[k] = attrs[k];
    var t = S("text", a, parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d",
    teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0", purple: "#a78bfa"
  };
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function arrow(g, x1, y1, x2, y2, col) {
    var ag = S("g", {}, g);
    var col2 = col || C.sub;
    var dx = x2 - x1, dy = y2 - y1, len = Math.sqrt(dx * dx + dy * dy) || 1;
    var ux = dx / len, uy = dy / len;
    var bx = x2 - 12 * ux, by = y2 - 12 * uy;
    S("line", { x1: x1, y1: y1, x2: bx, y2: by, stroke: col2, "stroke-width": 2 }, ag);
    var px = -uy, py = ux;
    S("path", { d: "M " + x2 + " " + y2 + " L " + (bx + 5 * px) + " " + (by + 5 * py) + " L " + (bx - 5 * px) + " " + (by - 5 * py) + " Z", fill: col2 }, ag);
    return ag;
  }
  function chip(g, x, y, w, str, col, op) {
    S("rect", { x: x, y: y, width: w, height: 36, rx: 9, fill: "#131c26", stroke: C.line, "stroke-width": 1 }, g);
    return TX(g, x + 14, y + 24, str, { "font-size": 14, "font-weight": 700, fill: col || C.ink, opacity: op === undefined ? 1 : op });
  }

  /* Scene 1 — the problem: a local window cannot see the whole animal */
  step("A convolutional generator paints each pixel from a small local window, so two legs on opposite sides of the frame can never agree.",
    "Local receptive fields grow slowly — distant parts must negotiate through many diluting layers.",
    function (g) {
      TX(g, 40, 132, "Local windows miss the big picture", { "font-size": 20, "font-weight": 700, fill: C.ink });
      TX(g, 40, 160, "Drawing a dog at 128×128: the front paw is drawn without ever seeing the hind legs.", { "font-size": 15, fill: C.dim });
      var frame = S("g", { opacity: 0 }, g);
      S("rect", { x: 56, y: 186, width: 380, height: 268, rx: 10, fill: "#131c26", stroke: C.line, "stroke-width": 1.5 }, frame);
      var dog = S("g", { opacity: 0 }, g);
      S("ellipse", { cx: 250, cy: 288, rx: 118, ry: 46, fill: "none", stroke: C.teal, "stroke-width": 2.5 }, dog);
      S("circle", { cx: 382, cy: 248, r: 26, fill: "none", stroke: C.teal, "stroke-width": 2.5 }, dog);
      [[150, 320], [182, 326], [320, 322], [352, 326]].forEach(function (p) {
        S("rect", { x: p[0], y: p[1], width: 15, height: 78, rx: 6, fill: "none", stroke: C.teal, "stroke-width": 2.5 }, dog);
      });
      var win = S("g", { opacity: 0 }, g);
      S("rect", { x: 302, y: 306, width: 56, height: 56, rx: 4, fill: "rgba(245,166,35,0.12)", stroke: C.orange, "stroke-width": 2.5 }, win);
      TX(win, 300, 300, "3×3 window", { "font-size": 13, "font-weight": 700, fill: C.orange });
      var far = S("g", { opacity: 0 }, g);
      S("line", { x1: 310, y1: 366, x2: 168, y2: 372, stroke: C.red, "stroke-width": 2, "stroke-dasharray": "6 6" }, far);
      TX(far, 190, 420, "✗ no signal from here", { "font-size": 14, "font-weight": 700, fill: C.red });
      var bullets = [
        { t: "conv sees only a few pixels away", y: 220 },
        { t: "consistency needs many stacked layers — diluted", y: 268 },
        { t: "result: duplicated, missing or bent limbs", y: 316 },
        { t: "no direct path between distant positions", y: 364 }
      ].map(function (b) {
        var grp = S("g", { opacity: 0 }, g);
        S("circle", { cx: 486, cy: b.y - 6, r: 4, fill: C.orange }, grp);
        TX(grp, 500, b.y, b.t, { "font-size": 16, fill: C.sub });
        return grp;
      });
      var c1 = chip(g, 470, 400, 450, "more layers = bigger receptive field, blurrier signal", C.ink, 0);
      return {
        update: function (t) {
          frame.setAttribute("opacity", ease(clamp(t / 0.15, 0, 1)));
          dog.setAttribute("opacity", ease(clamp((t - 0.12) / 0.2, 0, 1)));
          win.setAttribute("opacity", ease(clamp((t - 0.38) / 0.18, 0, 1)));
          far.setAttribute("opacity", ease(clamp((t - 0.55) / 0.18, 0, 1)));
          bullets.forEach(function (b, i) { b.setAttribute("opacity", ease(clamp((t - 0.3 - i * 0.1) / 0.18, 0, 1))); });
          c1.setAttribute("opacity", t > 0.82 ? 1 : 0);
        }
      };
    });

  /* Scene 2 — the self-attention module (Fig. 2) */
  step("The fix is one module: project to query/key/value with 1×1 convolutions, score every pair, softmax the scores, mix the values, and add back through a learnable gate.",
    "Fig. 2: ⊗ is matrix multiplication; softmax runs on each row. One layer now connects the whole feature map.",
    function (g) {
      var colX = [40, 224, 420, 616, 796], bw = [150, 150, 168, 150, 124];
      function box(ci, y, h, lines, col) {
        var grp = S("g", { opacity: 0 }, g);
        S("rect", { x: colX[ci], y: y, width: bw[ci], height: h, rx: 10, fill: "#131c26", stroke: col || C.line, "stroke-width": col ? 2 : 1.5 }, grp);
        lines.forEach(function (ln, li) {
          TX(grp, colX[ci] + 12, y + 24 + li * 20, ln.t, { "font-size": ln.s || 14, "font-weight": ln.w ? 800 : 400, fill: ln.c || C.sub });
        });
        return grp;
      }
      var xBox = box(0, 250, 66, [{ t: "x", s: 18, w: 1, c: C.ink }, { t: "feature map" }, { t: "32×32 × C" }], C.blue);
      var fBox = box(1, 168, 60, [{ t: "f — query", w: 1, c: C.ink }, { t: "1×1 conv, C/8" }], C.orange);
      var gBox = box(1, 252, 60, [{ t: "g — key", w: 1, c: C.ink }, { t: "1×1 conv, C/8" }], C.purple);
      var hBox = box(1, 336, 60, [{ t: "h — value", w: 1, c: C.ink }, { t: "1×1 conv, C/8" }], C.teal);
      var sBox = box(2, 210, 106, [{ t: "sⱼ,ᵢ = f(xᵢ)ᵀ g(xⱼ)", w: 1, c: C.ink }, { t: "score every pair" }, { t: "softmax over i  →  β", c: C.orange }], C.orange);
      var oBox = box(3, 228, 74, [{ t: "o = v( Σ β·h )", w: 1, c: C.ink }, { t: "β-weighted average", c: C.teal }, { t: "of values, via v", c: C.teal }], C.teal);
      var yBox = box(4, 228, 74, [{ t: "y = γ·o + x", w: 1, c: C.ink }, { t: "γ learnable,", c: C.purple }, { t: "init 0", c: C.purple }], C.purple);
      var arrows = [
        arrow(g, colX[0] + bw[0], 268, colX[1] - 6, 198, C.dim),
        arrow(g, colX[0] + bw[0], 283, colX[1] - 6, 282, C.dim),
        arrow(g, colX[0] + bw[0], 298, colX[1] - 6, 366, C.dim),
        arrow(g, colX[1] + bw[1], 198, colX[2] - 6, 238, C.dim),
        arrow(g, colX[1] + bw[1], 282, colX[2] - 6, 263, C.dim),
        arrow(g, colX[1] + bw[1], 366, colX[3] - 6, 285, C.dim),
        arrow(g, colX[2] + bw[2], 263, colX[3] - 6, 255, C.dim),
        arrow(g, colX[3] + bw[3], 265, colX[4] - 6, 258, C.dim),
        arrow(g, colX[0] + bw[0] / 2, 316, colX[0] + bw[0] / 2, 430, C.dim),
        arrow(g, colX[0] + bw[0] / 2, 430, colX[4] + bw[4] / 2, 430, C.dim),
        arrow(g, colX[4] + bw[4] / 2, 430, colX[4] + bw[4] / 2, 308, C.dim)
      ];
      arrows.forEach(function (a) { a.setAttribute("opacity", 0); });
      TX(g, 430, 458, "skip path: local conv output flows straight through", { "font-size": 13, fill: C.dim, opacity: 0 });
      var skipTx = g.lastChild;
      return {
        update: function (t) {
          var seq = [xBox, fBox, gBox, hBox, sBox, oBox, yBox];
          seq.forEach(function (b, i) { b.setAttribute("opacity", ease(clamp((t - i * 0.09) / 0.16, 0, 1))); });
          arrows.forEach(function (a, i) { a.setAttribute("opacity", ease(clamp((t - 0.5 - i * 0.03) / 0.15, 0, 1))); });
          skipTx.setAttribute("opacity", t > 0.85 ? 1 : 0);
        }
      };
    });

  /* Scene 3 — softmax weights in action: the paw that checks the other paws */
  step("Concretely: the front-left paw's query scores every position; the strongest matches are the other paws and spine, and their values are averaged into the new paw.",
    "Eq. 1–2: weights come from learned similarities, not distance — attention follows structure, not adjacency.",
    function (g) {
      TX(g, 40, 132, "One query, a vote over the whole map", { "font-size": 20, "font-weight": 700, fill: C.ink });
      TX(g, 40, 160, "Generating the front-left paw on a 32×32 map (shown as 8×8 dots).", { "font-size": 15, fill: C.dim });
      var ox = 70, oy = 196, cell = 34;
      var grid = S("g", {}, g);
      var pos = {};
      for (var r = 0; r < 8; r++) {
        for (var c = 0; c < 8; c++) {
          S("circle", { cx: ox + c * cell, cy: oy + r * cell, r: 4, fill: C.line }, grid);
          pos[r + "," + c] = [ox + c * cell, oy + r * cell];
        }
      }
      function dot(key, col, rad, label, lx, ly) {
        var d = S("g", { opacity: 0 }, g);
        S("circle", { cx: pos[key][0], cy: pos[key][1], r: rad, fill: col }, d);
        if (label) TX(d, pos[key][0] + (lx || 10), pos[key][1] + (ly || -10), label, { "font-size": 13, "font-weight": 700, fill: col });
        return d;
      }
      var q = dot("6,6", C.orange, 8, "query: front paw", 12, -12);
      var m1 = dot("1,1", C.teal, 7, "hind paw", -46, -14);
      var m2 = dot("1,5", C.teal, 7, "tail base", -24, -14);
      var m3 = dot("3,0", C.blue, 6, "spine", 12, 4);
      function arc(a, b, cx, cy, col, wlbl, lx, ly) {
        var A = pos[a], B = pos[b];
        var p = S("path", { d: "M " + A[0] + " " + A[1] + " Q " + cx + " " + cy + " " + B[0] + " " + B[1], fill: "none", stroke: col, "stroke-width": 2.5, opacity: 0 }, g);
        var tx = TX(g, lx, ly, wlbl, { "font-size": 14, "font-weight": 800, fill: col, opacity: 0 });
        return [p, tx];
      }
      var a1 = arc("6,6", "1,1", 130, 320, C.teal, "β = 0.31", 186, 338);
      var a2 = arc("6,6", "1,5", 316, 316, C.teal, "β = 0.24", 300, 300);
      var a3 = arc("6,6", "3,0", 120, 420, C.blue, "β = 0.19", 128, 424);
      var rest = S("g", { opacity: 0 }, g);
      TX(rest, 380, 250, "everything else:", { "font-size": 13, fill: C.dim });
      TX(rest, 380, 272, "β ≈ 0.0004 each", { "font-size": 13, fill: C.dim });
      var bars = S("g", { opacity: 0 }, g);
      S("rect", { x: 560, y: 196, width: 340, height: 190, rx: 12, fill: "#131c26", stroke: C.line, "stroke-width": 1.5 }, bars);
      TX(bars, 580, 226, "softmax row: the paw's vote", { "font-size": 15, "font-weight": 700, fill: C.ink });
      var rows = [
        { n: "hind paw", w: 0.31, col: C.teal },
        { n: "tail base", w: 0.24, col: C.teal },
        { n: "spine", w: 0.19, col: C.blue },
        { n: "other 1021", w: 0.26, col: C.dim }
      ];
      var bl = rows.map(function (r, i) {
        var y = 246 + i * 32;
        TX(bars, 580, y + 16, r.n, { "font-size": 13, fill: C.sub });
        var rect = S("rect", { x: 700, y: y + 4, width: 0, height: 16, rx: 4, fill: r.col }, bars);
        var vt = TX(bars, 700, y + 17, r.w.toFixed(2), { "font-size": 13, "font-weight": 700, fill: C.ink, opacity: 0 });
        return { rect: rect, vt: vt, w: r.w * 520 };
      });
      var c1 = chip(g, 560, 404, 340, "paw inherits leg length & stance", C.ink, 0);
      return {
        update: function (t) {
          q.setAttribute("opacity", ease(clamp(t / 0.14, 0, 1)));
          m1.setAttribute("opacity", ease(clamp((t - 0.14) / 0.14, 0, 1)));
          m2.setAttribute("opacity", ease(clamp((t - 0.22) / 0.14, 0, 1)));
          m3.setAttribute("opacity", ease(clamp((t - 0.3) / 0.14, 0, 1)));
          rest.setAttribute("opacity", ease(clamp((t - 0.34) / 0.14, 0, 1)));
          [a1, a2, a3].forEach(function (a, i) {
            var e = ease(clamp((t - 0.42 - i * 0.08) / 0.14, 0, 1));
            a[0].setAttribute("opacity", e); a[1].setAttribute("opacity", e);
          });
          var be = ease(clamp((t - 0.5) / 0.2, 0, 1));
          bars.setAttribute("opacity", be);
          bl.forEach(function (b, i) {
            var e = ease(clamp((t - 0.55 - i * 0.06) / 0.16, 0, 1));
            b.rect.setAttribute("width", b.w * e);
            b.vt.setAttribute("opacity", e > 0.9 ? 1 : 0);
          });
          c1.setAttribute("opacity", t > 0.88 ? 1 : 0);
        }
      };
    });

  /* Scene 4 — the gamma gate: safe adoption */
  step("The attended output never arrives all at once: y = γ·o + x with a learnable γ initialized at 0 means the block starts as the exact identity map.",
    "Eq. 3: training grows γ only where attention helps — no initialization tricks, no destabilized start.",
    function (g) {
      TX(g, 40, 132, "A gate that starts closed", { "font-size": 20, "font-weight": 700, fill: C.ink });
      TX(g, 40, 160, "Why the module can be dropped into any GAN without breaking training.", { "font-size": 15, fill: C.dim });
      var form = S("g", { opacity: 0 }, g);
      TX(form, 300, 248, "y  =  γ · o  +  x", { "font-size": 34, "font-weight": 800, fill: C.ink });
      TX(form, 300, 278, "local path + gated global signal", { "font-size": 14, fill: C.dim });
      var track = S("g", { opacity: 0 }, g);
      S("rect", { x: 120, y: 330, width: 560, height: 8, rx: 4, fill: C.line }, track);
      var knob = S("circle", { cx: 120, cy: 334, r: 13, fill: C.purple }, g);
      var gTx = TX(g, 96, 376, "γ = 0.00", { "font-size": 20, "font-weight": 800, fill: C.purple });
      var cL = chip(g, 90, 404, 320, "γ = 0  →  block is the identity", C.ink, 0);
      var cR = chip(g, 430, 404, 320, "γ grows only where it helps", C.ink, 0);
      var cB = chip(g, 480, 176, 440, "residual block feat8: FID 42.13 vs 22.98", C.orange, 0);
      return {
        update: function (t) {
          form.setAttribute("opacity", ease(clamp(t / 0.16, 0, 1)));
          track.setAttribute("opacity", ease(clamp((t - 0.12) / 0.16, 0, 1)));
          knob.setAttribute("opacity", ease(clamp((t - 0.12) / 0.16, 0, 1)));
          var ge = ease(clamp((t - 0.25) / 0.45, 0, 1));
          var gv = ge * 0.62;
          knob.setAttribute("cx", 120 + 560 * ge);
          gTx.textContent = "γ = " + gv.toFixed(2);
          cL.setAttribute("opacity", t > 0.2 ? 1 : 0);
          cR.setAttribute("opacity", ge > 0.95 ? 1 : 0);
          cB.setAttribute("opacity", t > 0.8 ? 1 : 0);
        }
      };
    });

  /* Scene 5 — stabilization: SN on both nets + TTUR */
  step("Stabilization ablation at 1:1 updates: the baseline collapses; SN on G and D fixes early collapse but quality dips at 260k; TTUR keeps improving to 1M iterations.",
    "§4: lr_D = 4e-4, lr_G = 1e-4 (Adam) — no 5:1 discriminator-to-generator update ratio needed.",
    function (g) {
      TX(g, 40, 132, "Three recipes, one million iterations", { "font-size": 20, "font-weight": 700, fill: C.ink });
      TX(g, 40, 160, "FID over training, all with 1:1 balanced updates. Lower is better.", { "font-size": 15, fill: C.dim });
      function chart(x0, title, pts, col, note, labEnd) {
        var grp = S("g", {}, g);
        S("rect", { x: x0, y: 190, width: 272, height: 210, rx: 12, fill: "#131c26", stroke: C.line, "stroke-width": 1.5 }, grp);
        TX(grp, x0 + 16, 220, title, { "font-size": 15, "font-weight": 700, fill: C.ink });
        var pl = S("polyline", { fill: "none", stroke: col, "stroke-width": 2.5, points: "" }, grp);
        var dots = pts.map(function (p) {
          return S("circle", { cx: x0 + 26 + p[0] * 220, cy: 0, r: 4.5, fill: col, opacity: 0 }, grp);
        });
        TX(grp, x0 + 16, 384, note, { "font-size": 12.5, fill: C.dim });
        return { grp: grp, pl: pl, dots: dots, pts: pts, x0: x0, labEnd: labEnd };
      }
      function yf(fid) { return 356 - clamp(fid, 0, 200) / 200 * 116; }
      function px(c, p) { return [c.x0 + 26 + p[0] * 220, yf(p[1])]; }
      var cA = chart(40, "baseline: SN on D only", [[0, 181.84], [0.18, 195], [0.36, 168], [0.52, 199], [0.68, 172], [0.84, 192], [1, 186]], C.red, "FID 181.84 @10k — never settles", false);
      var cB = chart(344, "SN on G/D", [[0, 93.52], [0.55, 33.39], [0.9, 72.41]], C.orange, "dips to 33.39 @160k, then degrades", true);
      var cC = chart(648, "SN on G/D + TTUR", [[0, 99.04], [0.35, 40.96], [0.62, 34.62], [1, 22.96]], C.teal, "monotonic to 1M — FID 22.96", true);
      var charts = [cA, cB, cC];
      function labelFor(c, p) {
        var q = px(c, p);
        return TX(c.grp, q[0] + 8, q[1] - 8, p[1].toFixed(1).replace(".0", ""), { "font-size": 11.5, "font-weight": 700, fill: C.sub, opacity: 0 });
      }
      var labs = [];
      charts.forEach(function (c) {
        labs.push([labelFor(c, c.pts[0]), c, c.pts[0]]);
        if (c.labEnd) {
          var pEnd = c.pts[c.pts.length - 1];
          labs.push([labelFor(c, pEnd), c, pEnd]);
        }
      });
      return {
        update: function (t) {
          charts.forEach(function (c, ci) {
            var e = ease(clamp((t - ci * 0.1) / 0.5, 0, 1));
            var n = Math.max(2, Math.round(e * c.pts.length));
            var str = c.pts.slice(0, n).map(function (p) { var q = px(c, p); return q[0] + "," + q[1]; }).join(" ");
            c.pl.setAttribute("points", str);
            c.dots.forEach(function (d, di) {
              var q = px(c, c.pts[di]);
              d.setAttribute("cy", q[1]);
              d.setAttribute("opacity", di < n ? 1 : 0);
            });
          });
          labs.forEach(function (L, i) {
            var q = px(L[1], L[2]);
            L[0].setAttribute("x", q[0] + 8);
            L[0].setAttribute("y", q[1] - 8);
            L[0].setAttribute("opacity", t > 0.62 + i * 0.04 ? 1 : 0);
          });
        }
      };
    });

  /* Scene 6 — headline: state of the art on ImageNet 128×128 */
  step("Headline result: class-conditional ImageNet 128×128 generation — Inception score jumps from 36.8 to 52.52 while FID drops from 27.62 to 18.65.",
    "Table 2: best IS, FID and intra FID of its time; SNGAN-projection FID from officially released weights.",
    function (g) {
      TX(g, 40, 132, "ImageNet 128×128: new state of the art", { "font-size": 20, "font-weight": 700, fill: C.ink });
      TX(g, 40, 160, "Inception Score (higher better), 50k samples per model.", { "font-size": 15, fill: C.dim });
      var yb = 430, x0 = 90, bw = 110, gap = 60, sc = 4.6;
      var data = [
        { n: "AC-GAN", v: 28.5, col: C.dim },
        { n: "SNGAN-proj", v: 36.8, col: C.sub },
        { n: "SAGAN", v: 52.52, col: C.teal }
      ];
      S("line", { x1: 60, y1: yb, x2: 520, y2: yb, stroke: C.line, "stroke-width": 1.5 }, g);
      var bars = data.map(function (d, i) {
        var x = x0 + i * (bw + gap), h = d.v * sc;
        var r = S("rect", { x: x, y: yb, width: bw, height: 0, rx: 6, fill: d.col }, g);
        var vt = TX(g, x, yb - 10, String(d.v), { "font-size": 20, "font-weight": 800, fill: i === 2 ? C.teal : C.ink, opacity: 0 });
        TX(g, x + 8, yb + 28, d.n, { "font-size": 14, "font-weight": 700, fill: i === 2 ? C.ink : C.sub });
        return [r, vt, h, i];
      });
      var p1 = S("g", { opacity: 0 }, g);
      S("rect", { x: 560, y: 196, width: 350, height: 190, rx: 12, fill: "#131c26", stroke: C.line, "stroke-width": 1.5 }, p1);
      TX(p1, 582, 228, "also better, same models", { "font-size": 15, "font-weight": 700, fill: C.ink });
      TX(p1, 582, 264, "FID:  27.62  →  18.65", { "font-size": 18, "font-weight": 800, fill: C.teal });
      TX(p1, 582, 298, "intra FID:  92.4  →  83.7", { "font-size": 18, "font-weight": 800, fill: C.teal });
      TX(p1, 582, 336, "gains on structured classes:", { "font-size": 13, fill: C.dim });
      TX(p1, 582, 358, "goldfish 44.4 vs 58.1 · St Bernard 35.7 vs 55.3", { "font-size": 13, fill: C.dim });
      var c1 = chip(g, 560, 404, 350, "one attention layer + two training tricks", C.ink, 0);
      return {
        update: function (t) {
          bars.forEach(function (b) {
            var e = ease(clamp((t - b[3] * 0.14) / 0.34, 0, 1));
            b[0].setAttribute("height", b[2] * e);
            b[0].setAttribute("y", yb - b[2] * e);
            b[1].setAttribute("y", yb - b[2] * e - 10);
            b[1].setAttribute("opacity", e > 0.9 ? 1 : 0);
          });
          p1.setAttribute("opacity", ease(clamp((t - 0.55) / 0.22, 0, 1)));
          c1.setAttribute("opacity", t > 0.85 ? 1 : 0);
        }
      };
    });

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Self-Attention Generative Adversarial Networks", { "font-size": 27, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "One attention layer lets every pixel query the whole image — long-range structure for GANs.", { "font-size": 16, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      return { g: g, api: st.build(g) };
    });
    var stx = document.createElement("style");
    stx.textContent =
      ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-ctl button:active{transform:translateY(1px)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;color:#04231c}";
    root.appendChild(stx);
    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    root.appendChild(ctl);
    var bPrev = document.createElement("button");
    bPrev.className = "pwa-nav"; bPrev.textContent = "◀ Prev"; bPrev.setAttribute("aria-label", "Previous step");
    var bPlay = document.createElement("button");
    bPlay.className = "pwa-play"; bPlay.textContent = "Pause"; bPlay.setAttribute("aria-label", "Play / pause");
    var bNext = document.createElement("button");
    bNext.className = "pwa-nav"; bNext.textContent = "Next ▶"; bNext.setAttribute("aria-label", "Next step");
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da;min-width:0;";
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;";
    ctl.appendChild(bPrev); ctl.appendChild(bPlay); ctl.appendChild(bNext);
    ctl.appendChild(capTx); ctl.appendChild(indTx);
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var qStep = parseInt(new URLSearchParams(location.search).get("step"), 10);
    if (!isNaN(qStep)) { idx = clamp(qStep - 1, 0, scenes.length - 1); t = 1; playing = false; }
    else if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }
    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      footerTx.textContent = STEPS[idx].footer;
      capTx.textContent = STEPS[idx].caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    var DUR = 2600, HOLD = 500;
    function tick(ts) {
      raf = requestAnimationFrame(tick);
      if (last === null) { last = ts; return; }
      var dt = ts - last; last = ts;
      if (!playing) return;
      t += dt / DUR;
      if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      render();
    }
    bPrev.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = playing ? 0 : 1; render(); };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = playing ? 0 : 1; render(); };
    bPlay.onclick = function () { playing = !playing; last = null; if (playing && t >= 1) t = 0; render(); };
    render();
    raf = requestAnimationFrame(tick);
    el._pwaDestroy = function () { cancelAnimationFrame(raf); el.innerHTML = ""; el._pwaDestroy = null; };
    return { destroy: el._pwaDestroy };
  }

  window.PaperAnim = { mount: mount };
})();