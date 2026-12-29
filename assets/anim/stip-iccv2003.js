/* Space-Time Interest Points (Laptev & Lindeberg, ICCV 2003) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/stip-iccv2003.js"></script>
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
  function fmt(n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };
  var CLUSTER = [C.teal, C.orange, C.blue, "#c084fc"];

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
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; },
      hide: function (v) { for (var i = 0; i < bigs.length; i++) bigs[i].setAttribute("opacity", v); }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ============ scene 1 — the video cube ============ */
  step("A video is a 3-D cube: an event lives at a spot in space AND time.",
    "Interest point = a corner of the (x, y, t) volume, found from derivatives alone",
    function (g) {
      /* stacked frames (fake perspective) */
      var i, fr = [];
      for (i = 0; i < 5; i++) {
        var ox = 60 + i * 26, oy = 120 + i * 14;
        var rect = S("path", {
          d: "M" + ox + " " + oy + " l150 0 l22 -16 l-150 0 z m0 0 l0 110 l150 0 l0 -110 z",
          fill: "none", stroke: C.line, "stroke-width": 1.5, opacity: 0
        }, g);
        /* leg trace inside each frame: an oscillating blob position */
        var lx = 135 + Math.sin(i * 0.9) * 42;
        var dot = S("circle", { cx: ox + 75 + (lx - 135) * 0.9, cy: oy + 62, r: 7, fill: C.teal, opacity: 0 }, g);
        fr.push({ rect: rect, dot: dot });
      }
      /* space-time slice: leg position vs time, extrema marked */
      var d = "", x;
      for (x = 0; x <= 380; x += 2) d += (x === 0 ? "M" : "L") + (460 + x) + " " + (240 + Math.sin(x * 0.03) * 70).toFixed(1);
      var slice = S("path", { d: d, fill: "none", stroke: C.sub, "stroke-width": 2 }, g);
      var len = slice.getTotalLength();
      slice.setAttribute("stroke-dasharray", len);
      var marks = [1, 2, 3, 4, 5, 6].map(function (k) {
        return S("circle", { cx: 460 + k * 63, cy: 240 + Math.sin(k * 63 * 0.03) * 70, r: 6, fill: C.orange, opacity: 0 }, g);
      });
      TX(g, 460, 350, "space-time slice through one point", { "font-size": 15, fill: C.dim });
      TX(g, 60, 258, "frames t = 1 … 5", { "font-size": 15, fill: C.dim, opacity: 0 });
      var framesTx = TX(g, 60, 316, "frames in time →", { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "dimensions of one pixel's world" },
        { x: 480, c: C.orange, label: "extrema on the slice = events" },
        { x: 780, c: C.blue, label: "supervision labels — just derivatives" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2;
          for (i2 = 0; i2 < fr.length; i2++) {
            fr[i2].rect.setAttribute("opacity", clamp(e * 6 - i2, 0, 1));
            fr[i2].dot.setAttribute("opacity", clamp(e * 6 - i2 - 0.4, 0, 1));
          }
          slice.setAttribute("stroke-dashoffset", len * (1 - clamp(e * 1.5 - 0.3, 0, 1)));
          for (i2 = 0; i2 < marks.length; i2++)
            marks[i2].setAttribute("opacity", clamp(e * 7 - 3.2 - i2 * 0.5, 0, 1));
          framesTx.setAttribute("opacity", e);
          ctr.set(["3  (x, y, t)", String(Math.max(0, Math.min(marks.length, Math.floor(e * 7 - 3.2)))).replace(/^\d+$/, "6"), "0"]);
        }
      };
    });

  /* ============ scene 2 — anisotropic scale-space ============ */
  step("Smooth with TWO knobs: σl² for space, τl² for time.",
    "Eqs. 5–6: separable Gaussian — space blur σl² and time blur τl² set independently (non-causal)",
    function (g) {
      TX(g, 60, 130, "raw leg motion: jittery", { "font-size": 16, fill: C.sub });
      var raw = "", x;
      for (x = 0; x <= 360; x += 3) {
        var y = 170 + Math.sin(x * 0.045) * 34 + Math.sin(x * 0.42) * 7;
        raw += (x === 0 ? "M" : "L") + (60 + x) + " " + y.toFixed(1);
      }
      S("path", { d: raw, fill: "none", stroke: C.dim, "stroke-width": 2 }, g);
      TX(g, 60, 240, "after smoothing: motion events stay, jitter dies", { "font-size": 16, fill: C.sub });
      var sm = "", first = true;
      for (x = 0; x <= 360; x += 3) {
        var y2 = 280 + Math.sin(x * 0.045) * 34;
        if (first) { sm = "M" + (60 + x) + " " + y2.toFixed(1); first = false; }
        else sm += " L" + (60 + x) + " " + y2.toFixed(1);
      }
      var smoothPath = S("path", { d: sm, fill: "none", stroke: C.teal, "stroke-width": 3 }, g);
      var len = smoothPath.getTotalLength();
      smoothPath.setAttribute("stroke-dasharray", len);
      /* scale knobs */
      var knobA = S("rect", { x: 480, y: 180, width: 200, height: 14, rx: 7, fill: "#1a222c" }, g);
      var knobAfill = S("rect", { x: 480, y: 180, width: 0, height: 14, rx: 7, fill: C.blue }, g);
      var knobBfill = S("rect", { x: 480, y: 250, width: 0, height: 14, rx: 7, fill: C.orange }, g);
      S("rect", { x: 480, y: 250, width: 200, height: 14, rx: 7, fill: "#1a222c" }, g);
      TX(g, 480, 170, "σl² — spatial blur (how big an event)", { "font-size": 15, fill: C.sub });
      TX(g, 480, 240, "τl² — temporal blur (how long an event)", { "font-size": 15, fill: C.sub });
      TX(g, 480, 300, "a fast hand wave: small τl²,  a slow stride: large τl²", { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "spatial scale knob" },
        { x: 480, c: C.orange, label: "temporal scale knob" },
        { x: 780, c: C.teal, label: "smoothing passes (x, y, t)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          smoothPath.setAttribute("stroke-dashoffset", len * (1 - clamp(e * 1.4, 0, 1)));
          knobAfill.setAttribute("width", 200 * (0.35 + 0.3 * e));
          knobBfill.setAttribute("width", 200 * (0.15 + 0.5 * e));
          ctr.set(["grows", "grows", "3"]);
        }
      };
    });
  /* ============ scene 3 — the 3x3 second-moment matrix ============ */
  step("Nine derivative products fill a 3x3 matrix μ per point.",
    "Eq. 7: μ holds Lx², LxLy, LxLt, Ly², LyLt, Lt² — averaged over a Gaussian window",
    function (g) {
      /* 3x3 grid */
      var names = [["Lx²", "LxLy", "LxLt"], ["LxLy", "Ly²", "LyLt"], ["LxLt", "LyLt", "Lt²"]];
      var cells = [], r, c;
      for (r = 0; r < 3; r++) for (c = 0; c < 3; c++) {
        var rect = S("rect", {
          x: 80 + c * 74, y: 150 + r * 74, width: 66, height: 66, rx: 8,
          fill: r === c ? "#1a222c" : "#151b23", stroke: C.line, opacity: 0
        }, g);
        var tx = TX(g, 113 + c * 74, 190 + r * 74, names[r][c], {
          "font-size": 16, "text-anchor": "middle", fill: r === c ? C.teal : C.sub, opacity: 0
        });
        cells.push({ rect: rect, tx: tx });
      }
      TX(g, 264, 400, "μ (Eq. 7)", { "font-size": 17, fill: C.sub, "text-anchor": "middle" });
      /* eigenvalue bars */
      var base = 352, hMax = 190;
      var vals = [1.0, 0.45, 0.12], labels = ["λ1", "λ2", "λ3"];
      var bars = vals.map(function (v, i) {
        var x = 430 + i * 90;
        return {
          el: S("rect", { x: x, y: base, width: 54, height: 0, rx: 4, fill: i === 0 ? C.teal : (i === 1 ? C.blue : C.dim) }, g),
          x: x, h: v * hMax, lab: TX(g, x + 27, base - v * hMax - 10, labels[i], { "font-size": 17, "text-anchor": "middle", fill: C.ink, opacity: 0 })
        };
      });
      S("line", { x1: 410, y1: base, x2: 720, y2: base, stroke: C.line, "stroke-width": 1 }, g);
      TX(g, 565, 392, "eigenvalues of μ — large in 3 → a space-time event", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      TX(g, 410, 130, "variation along x, y AND t:", { "font-size": 16, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "derivative products" },
        { x: 480, c: C.blue, label: "eigenvalues" },
        { x: 780, c: C.orange, label: "matrix size" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < cells.length; i++) {
            var on = clamp(e * 9 - i, 0, 1);
            cells[i].rect.setAttribute("opacity", on);
            cells[i].tx.setAttribute("opacity", on);
          }
          var grow = ease(clamp((t - 0.5) / 0.4, 0, 1));
          for (i = 0; i < bars.length; i++) {
            bars[i].el.setAttribute("height", bars[i].h * grow);
            bars[i].el.setAttribute("y", base - bars[i].h * grow);
            bars[i].lab.setAttribute("opacity", grow);
          }
          ctr.set(["6 unique", String(3), "3 × 3"]);
        }
      };
    });

  /* ============ scene 4 — the corner score H ============ */
  step("Corner score H: big when μ varies strongly in every direction.",
    "Eq. 8: H = λ1³ (αβ − k(1+α+β)³) with α = λ2/λ1, β = λ3/λ1; k ≤ 1/27. Toy values, k = 0.01",
    function (g) {
      var base = 350, cases = [
        { name: "event\n(2, 1, 1)", h: 1.36, col: C.teal },
        { name: "blob\n(1, 1, 1)", h: 0.73, col: C.blue },
        { name: "edge\n(1, 1, 0)", h: -0.08, col: C.dim },
        { name: "flat\n(1, 0, 0)", h: -0.01, col: C.dim }
      ];
      var pitch = 150, bw = 84, x0 = 150, scale = 115;
      var bars = cases.map(function (cs, i) {
        var x = x0 + i * pitch;
        var h = Math.abs(cs.h) * scale;
        var y = cs.h >= 0 ? base - h : base;
        return {
          el: S("rect", { x: x, y: y, width: bw, height: 0, rx: 5, fill: cs.col }, g),
          cs: cs, x: x, h: h, y: y
        };
      });
      S("line", { x1: 100, y1: base, x2: 860, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 90, base + 5, "0", { "font-size": 15, fill: C.dim, "text-anchor": "end" });
      cases.forEach(function (cs, i) {
        var lines = cs.name.split("\n");
        TX(g, x0 + i * pitch + bw / 2, base + 26, lines[0], { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
        TX(g, x0 + i * pitch + bw / 2, base + 46, lines[1] + " (λ1, λ2, λ3)", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      });
      var valTx = bars.map(function (b) {
        return TX(g, b.x + bw / 2, 0, "", { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      });
      TX(g, 480, 134, "k ≤ 1/27 keeps blobs at ≈ 0 — only genuine events score positive",
        { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "corner threshold k" },
        { x: 480, c: C.orange, label: "eigenvalue homogeneity" },
        { x: 780, c: C.blue, label: "dimensions compared (x, y, t)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < bars.length; i++) {
            var b = bars[i], on = clamp(e * 5 - i, 0, 1);
            var h = b.h * on;
            b.el.setAttribute("height", h);
            b.el.setAttribute("y", b.cs.h >= 0 ? base - h : base);
            valTx[i].textContent = (b.cs.h >= 0 ? "+" : "") + (b.cs.h * on).toFixed(2);
            valTx[i].setAttribute("y", (b.cs.h >= 0 ? base - h : base + h) - 10);
            valTx[i].setAttribute("opacity", on);
          }
          ctr.set(["1/27", "yes", "3"]);
        }
      };
    });

  /* ============ scene 5 — scale selection ============ */
  step("Scale selection: each event picks its own (σ, τ) from the normalized Laplacian.",
    "Eqs. 9–10: extremum of σ²τ^(1/2)(Lxx + Lyy) + στ^(3/2)Ltt — fast wave → small τ, slow stride → large τ",
    function (g) {
      /* two response curves over temporal scale */
      var base = 340, x0 = 90, w = 340;
      function curve(freq, peakFrac) {
        var d = "", x;
        for (x = 0; x <= w; x += 4) {
          var u = x / w;
          var v = Math.exp(-Math.pow((u - peakFrac) * freq, 2)) + 0.05;
          d += (x === 0 ? "M" : "L") + (x0 + x) + " " + (base - v * 150).toFixed(1);
        }
        return d;
      }
      var fast = S("path", { d: curve(2.6, 0.22), fill: "none", stroke: C.orange, "stroke-width": 2.5 }, g);
      var slow = S("path", { d: curve(2.6, 0.72), fill: "none", stroke: C.teal, "stroke-width": 2.5 }, g);
      S("line", { x1: x0, y1: base, x2: x0 + w, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, x0, base + 28, "temporal scale τ  →", { "font-size": 15, fill: C.dim });
      TX(g, 60, 150, "normalized Laplacian response", { "font-size": 15, fill: C.sub });
      var mkFast = S("circle", { cx: x0 + 0.22 * w, cy: base - 155, r: 7, fill: C.orange, opacity: 0 }, g);
      var mkSlow = S("circle", { cx: x0 + 0.72 * w, cy: base - 155, r: 7, fill: C.teal, opacity: 0 }, g);
      TX(g, x0 + 0.22 * w, 130, "fast hand wave", { "font-size": 15, fill: C.orange, "text-anchor": "middle", opacity: 0 });
      TX(g, x0 + 0.72 * w, 130, "slow stride", { "font-size": 15, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      var lf = fast.getTotalLength(), ls = slow.getTotalLength();
      fast.setAttribute("stroke-dasharray", lf);
      slow.setAttribute("stroke-dasharray", ls);
      /* right: iterate position + scale */
      TX(g, 560, 160, "Harris–Laplace loop:", { "font-size": 16, fill: C.sub });
      var loopLines = [
        "1. candidate point",
        "2. select scale (extremum)",
        "3. re-estimate position",
        "4. repeat until stable"
      ].map(function (s, i) {
        return TX(g, 560, 196 + i * 28, s, { "font-size": 15, fill: C.dim, opacity: 0 });
      });
      var loopTx = loopLines[0];
      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "τ chosen for a fast wave" },
        { x: 480, c: C.teal, label: "τ chosen for a slow stride" },
        { x: 780, c: C.blue, label: "Laplacian params (a, b, c, d)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          fast.setAttribute("stroke-dashoffset", lf * (1 - clamp(e * 1.6 - 0.2, 0, 1)));
          slow.setAttribute("stroke-dashoffset", ls * (1 - clamp(e * 1.6 - 0.4, 0, 1)));
          mkFast.setAttribute("opacity", clamp(e * 2 - 1.1, 0, 1));
          mkSlow.setAttribute("opacity", clamp(e * 2 - 1.5, 0, 1));
          for (var li = 0; li < loopLines.length; li++)
            loopLines[li].setAttribute("opacity", clamp(e * 1.6 - 0.3 - li * 0.2, 0, 1));
          ctr.set(["small", "large", "(1, ¼, ½, ¾)"]);
        }
      };
    });
  /* ============ scene 6 — jets → k-means → Mahalanobis ============ */
  step("Each point becomes a 19-number jet; k-means groups them by motion type.",
    "19 scale-normalized derivatives (3rd-order Taylor + μ); new points classified by Mahalanobis distance d² to cluster means",
    function (g) {
      var rnd = mulberry32(40), i;
      /* 2-D scatter of jets */
      var cx = 300, cy = 260, spread = [52, 46, 40, 44];
      var centers = [
        [cx - 70, cy - 60], [cx + 85, cy - 45], [cx - 45, cy + 75], [cx + 95, cy + 65]
      ];
      var pts = [], noise = [];
      for (i = 0; i < 46; i++) {
        var c = i % 4, p = centers[c];
        pts.push({
          x: p[0] + (rnd() + rnd() - 1) * spread[c], y: p[1] + (rnd() + rnd() - 1) * spread[c],
          col: CLUSTER[c], c: c
        });
      }
      for (i = 0; i < 16; i++) noise.push({ x: 80 + rnd() * 440, y: 150 + rnd() * 230 });
      var noiseEls = noise.map(function (p) {
        return S("circle", { cx: p.x.toFixed(1), cy: p.y.toFixed(1), r: 3.5, fill: C.dim, opacity: 0 }, g);
      });
      var jetTxs = pts.map(function (p) {
        return S("circle", { cx: p.x.toFixed(1), cy: p.y.toFixed(1), r: 5, fill: p.col, opacity: 0 }, g);
      });
      /* new-sequence points on the right */
      var newPts = [
        { x: 660, y: 190 }, { x: 700, y: 210 }, { x: 680, y: 250 }, { x: 730, y: 230 }, { x: 710, y: 300 }
      ];
      var newEls = newPts.map(function (p) {
        return S("circle", { cx: p.x, cy: p.y, r: 6, fill: "none", stroke: C.red, "stroke-width": 2, opacity: 0 }, g);
      });
      TX(g, 560, 150, "new sequence:", { "font-size": 16, fill: C.sub });
      /* dashed Mahalanobis ellipses (approximate: use ellipses around centers) */
      var els = centers.map(function (p, c) {
        return S("ellipse", {
          cx: p[0], cy: p[1], rx: spread[c] * 1.25, ry: spread[c] * 0.85,
          fill: "none", stroke: CLUSTER[c], "stroke-width": 1.5, "stroke-dasharray": "5 5", opacity: 0
        }, g);
      });
      TX(g, cx, cy + 130, "4 of the 15 clusters shown",
        { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      TX(g, 660, 336, "d = (X − μᶜ)ᵀ Σ⁻¹ (X − μᶜ)", { "font-size": 15, fill: C.dim });
      TX(g, 660, 358, "→ nearest cluster mean wins", { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "numbers per point (jet)" },
        { x: 480, c: C.teal, label: "clusters (paper: k = 15)" },
        { x: 740, c: C.red, label: "new points classified" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < noiseEls.length; i++) noiseEls[i].setAttribute("opacity", clamp(e * 2, 0, 1) * 0.7);
          for (i = 0; i < jetTxs.length; i++)
            jetTxs[i].setAttribute("opacity", clamp(e * 2.2 - (i / jetTxs.length) * 1.1, 0, 1));
          for (i = 0; i < els.length; i++) els[i].setAttribute("opacity", clamp(e * 2 - 1.1, 0, 1));
          for (i = 0; i < newEls.length; i++) newEls[i].setAttribute("opacity", clamp(e * 2 - 1.4, 0, 1));
          ctr.set(["19", "15", "any sequence"]);
        }
      };
    });

  /* ============ scene 7 — headline: walking-model matching ============ */
  step("Recognition without tracking: a walking model is fitted directly to the video.",
    "State X = (x, y, θ, s, vx, vy, vs); fit with a recency factor — ~2 s per sequence, Helmholtz Prize 2017",
    function (g) {
      /* feature track: teal dots along a path (data) */
      var i;
      var track = [], fx0 = 120, fx1 = 820, n = 26;
      for (i = 0; i < n; i++) {
        var u = i / (n - 1);
        var x = fx0 + u * (fx1 - fx0);
        var y = 250 + Math.sin(u * Math.PI * 6) * 60;
        track.push(S("circle", { cx: x.toFixed(1), cy: y.toFixed(1), r: 4.5, fill: C.teal, opacity: 0 }, g));
      }
      /* stick-figure model sliding to align */
      var model = S("g", { opacity: 0 }, g);
      var body = S("path", {
        d: "M0 -46 a12 12 0 1 1 0.01 0 M0 -34 L0 8 M0 -24 L-26 0 M0 -24 L26 0 M0 8 L-20 52 M0 8 L20 52",
        fill: "none", stroke: C.orange, "stroke-width": 3.5, "stroke-linecap": "round"
      }, model);
      var fitTx = TX(g, 480, 400, "", { "font-size": 17, "font-weight": 700, fill: C.orange, "text-anchor": "middle", opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "sequence length ≈" },
        { x: 480, c: C.orange, label: "gait periods matched" },
        { x: 780, c: C.blue, label: "state parameters (x, y, θ, s, vx, vy, vs)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < track.length; i++)
            track[i].setAttribute("opacity", clamp(e * 2 - (i / track.length) * 0.9, 0, 1));
          /* model starts offset (left + down), slides onto the track */
          var slide = ease(clamp((t - 0.35) / 0.5, 0, 1));
          var mx = lerp(140, 470, slide), my = lerp(340, 250, slide);
          model.setAttribute("opacity", clamp(e * 2.5 - 0.4, 0, 1));
          model.setAttribute("transform", "translate(" + mx.toFixed(1) + " " + my.toFixed(1) + ")");
          fitTx.textContent = slide > 0.95 ? "fit achieved — re-initialized each frame" : "";
          fitTx.setAttribute("opacity", slide > 0.95 ? 1 : 0);
          ctr.set(["2 s", "3", "7"]);
        }
      };
    });

  /* ================= mount / player ================= */
  function mount(el) {
    var DUR = 2600, HOLD = 500;
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;font-family:inherit;color:" + C.ink + ";";
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;" });
    root.appendChild(svg);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "How space-time interest points find motion events", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "One video volume, two smoothing knobs, one corner score — and a walker recognized from its jets.", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      return { g: g, def: st, api: st.build(g) };
    });

    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    ctl.style.cssText = "display:flex;align-items:center;gap:10px;margin-top:10px;flex-wrap:wrap;";
    root.appendChild(ctl);

    function btn(label, color) {
      var b = document.createElement("button");
      b.textContent = label;
      b.style.cssText = "background:" + color + ";color:#0b0f14;border:none;border-radius:9px;padding:10px 18px;font-size:15px;font-weight:700;cursor:pointer;min-height:44px;";
      ctl.appendChild(b);
      return b;
    }
    var bPrev = btn("← Prev", "#3b82f6"), bPlay = btn("Pause", "#2dd4bf"), bNext = btn("Next →", "#3b82f6");
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1 1 260px;font-size:15px;color:" + C.sub + ";min-width:200px;";
    ctl.appendChild(capTx);
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";white-space:nowrap;";
    ctl.appendChild(indTx);

    var idx = 0, t = 0, playing = true, last = 0, raf = 0;
    var q = new URLSearchParams(location.search);
    if (q.has("step")) {
      var s1 = parseInt(q.get("step"), 10);
      if (s1 >= 1 && s1 <= scenes.length) { idx = s1 - 1; playing = false; t = 1; }
    }
    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) { playing = false; t = 1; }

    function render() {
      for (var i = 0; i < scenes.length; i++)
        scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      footerTx.textContent = scenes[idx].def.footer;
      capTx.textContent = scenes[idx].def.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
      scenes[idx].api.update(t);
    }
    function tick(ts) {
      raf = requestAnimationFrame(tick);
      if (!last) last = ts;
      var dt = ts - last; last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) {
          if (idx < scenes.length - 1) { idx++; t = 0; }
          else { t = 1 + HOLD / DUR; playing = false; }
        }
      }
      render();
    }
    bPrev.onclick = function () { idx = Math.max(0, idx - 1); t = 0; playing = true; };
    bNext.onclick = function () { idx = Math.min(scenes.length - 1, idx + 1); t = 0; playing = true; };
    bPlay.onclick = function () { playing = !playing; last = 0; if (playing && t >= 1 + HOLD / DUR) { t = 0; if (idx === scenes.length - 1) { idx = 0; } } };
    el._pwaDestroy = function () { cancelAnimationFrame(raf); el.innerHTML = ""; };
    el.innerHTML = "";
    el.appendChild(root);
    render();
    raf = requestAnimationFrame(tick);
  }

  window.PaperAnim = { mount: mount };
})();