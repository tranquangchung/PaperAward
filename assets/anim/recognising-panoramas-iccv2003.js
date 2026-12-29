/* DCGAN (arXiv 1511.06434, ICLR 2016) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/dcgan-iclr2016.js"></script>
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
  function box(parent, x, y, w, h, color, label, fs) {
    var r = S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#141b23", stroke: color, "stroke-width": 1.6 }, parent);
    if (label) TX(parent, x + w / 2, y + h / 2 + (fs || 15) * 0.35, label,
      { "font-size": fs || 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
    return r;
  }
  function arrow(parent, x1, y1, x2, y2, color) {
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": 1.8 }, parent);
    var ang = Math.atan2(y2 - y1, x2 - x1), a1 = ang + 2.6, a2 = ang - 2.6;
    S("line", { x1: x2, y1: y2, x2: x2 + 8 * Math.cos(a1), y2: y2 + 8 * Math.sin(a1), stroke: color || C.dim, "stroke-width": 1.8 }, parent);
    S("line", { x1: x2, y1: y2, x2: x2 + 8 * Math.cos(a2), y2: y2 + 8 * Math.sin(a2), stroke: color || C.dim, "stroke-width": 1.8 }, parent);
  }

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", violet: "#c084fc"
  };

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
  /* ============ scene 1 — pipeline overview ============ */
  step("An unordered photo folder sorts itself: features find overlaps, a binomial test accepts pairs, components become panoramas.",
    "I SIFT → II k-d tree → III verify → IV components → V bundle adjust → blend",
    function (g) {
      TX(g, 60, 122, "The panoramic-recognition pipeline (Sec. 6, Algorithm box)", { "font-size": 19, fill: C.ink, "font-weight": 800 });
      var st = [
        { l: "n images", s: "unordered, mixed", c: C.dim },
        { l: "I. SIFT", s: "DoG + descriptors", c: C.blue },
        { l: "II. k-d tree", s: "4-NN, O(n log n)", c: C.blue },
        { l: "III. verify", s: "m=6 · RANSAC · binomial", c: C.orange }
      ];
      var bs = [], i;
      for (i = 0; i < st.length; i++) {
        var x = 35 + i * 230;
        var b = box(g, x, 160, 190, 74, st[i].c, "", 14);
        TX(g, x + 95, 192, st[i].l, { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
        TX(g, x + 95, 216, st[i].s, { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
        bs.push(b);
        if (i < st.length - 1) arrow(g, x + 194, 197, x + 226, 197, st[i + 1].c);
      }
      arrow(g, 885, 240, 885, 268, C.orange);
      var st2 = [
        { l: "IV. components", s: "panoramas + noise", c: C.violet },
        { l: "V. bundle adj.", s: "4 params / image", c: C.teal },
        { l: "blend", s: "2 bands, 2 px split", c: C.teal },
        { l: "panorama(s)", s: "seamless 360°", c: C.red }
      ];
      for (i = 0; i < st2.length; i++) {
        var x2 = 700 - i * 230;
        var b2 = box(g, x2, 272, 190, 74, st2[i].c, "", 14);
        TX(g, x2 + 95, 304, st2[i].l, { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
        TX(g, x2 + 95, 328, st2[i].s, { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
        bs.push(b2);
        if (i < st2.length - 1) arrow(g, x2 - 4, 309, x2 - 36, 309, st2[i + 1].c);
      }
      TX(g, 480, 396, "Every stage is automatic: no ordering, no user picks, no seam fixing — noise images simply stay unmatched",
        { "font-size": 13.5, fill: C.sub, "text-anchor": "middle" });
      TX(g, 480, 424, "rotating camera ⇒ pure-rotation homography ⇒ only 4 unknowns per image",
        { "font-size": 13.5, fill: C.dim, "text-anchor": "middle" });
      return {
        update: function (t) {
          var e = ease(t);
          bs.forEach(function (b, k) { b.setAttribute("opacity", clamp(e * 8 - k, 0.15, 1)); });
        }
      };
    });

  /* ============ scene 2 — feature matching and candidates ============ */
  step("SIFT features are matched through a k-d tree; only the m = 6 images with the most matches become candidate partners.",
    "Fig. 1 pair: 247 correct matches · 517 × 374 px inputs",
    function (g) {
      TX(g, 60, 122, "Matches find the neighbours worth checking", { "font-size": 19, fill: C.ink, "font-weight": 800 });
      S("rect", { x: 50, y: 150, width: 250, height: 170, fill: "#141b23", stroke: C.line, "stroke-width": 1.4, rx: 8 }, g);
      S("rect", { x: 350, y: 150, width: 250, height: 170, fill: "#141b23", stroke: C.line, "stroke-width": 1.4, rx: 8 }, g);
      TX(g, 175, 140, "image i", { "font-size": 14, fill: C.sub, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 475, 140, "image j", { "font-size": 14, fill: C.sub, "text-anchor": "middle", "font-weight": 700 });
      S("path", { d: "M 60 300 L 130 240 L 190 270 L 260 210", fill: "none", stroke: C.dim, "stroke-width": 1.6 }, g);
      S("path", { d: "M 360 300 L 430 240 L 490 270 L 560 210", fill: "none", stroke: C.dim, "stroke-width": 1.6 }, g);
      var pa = [[130, 240], [190, 270], [260, 210], [100, 200], [230, 300]];
      var pb = [[430, 240], [490, 270], [560, 210], [400, 200], [530, 300]];
      var lines = [], k;
      for (k = 0; k < pa.length; k++) {
        S("circle", { cx: pa[k][0], cy: pa[k][1], r: 3.2, fill: C.blue }, g);
        S("circle", { cx: pb[k][0], cy: pb[k][1], r: 3.2, fill: C.blue }, g);
        lines.push(S("line", { x1: pa[k][0], y1: pa[k][1], x2: pb[k][0], y2: pb[k][1], stroke: C.teal, "stroke-width": 1.4 }, g));
      }
      TX(g, 325, 350, "4-NN matches via k-d tree", { "font-size": 13, fill: C.teal, "text-anchor": "middle" });
      TX(g, 700, 152, "match counts to image i", { "font-size": 14, fill: C.ink, "font-weight": 700, "text-anchor": "middle" });
      var cnt = [247, 182, 141, 96, 61, 34, 7, 2];
      var bars = [];
      cnt.forEach(function (v, k2) {
        var h = v / 247 * 150;
        var col = k2 < 6 ? C.teal : C.dim;
        bars.push(S("rect", { x: 640 + k2 * 34, y: 330 - h, width: 24, height: h, rx: 3, fill: col, opacity: k2 < 6 ? 0.95 : 0.45 }, g));
      });
      S("line", { x1: 630, y1: 330, x2: 920, y2: 330, stroke: C.dim, "stroke-width": 1.4 }, g);
      TX(g, 640, 352, "top m = 6 kept (teal)", { "font-size": 13, fill: C.teal, "font-weight": 700 });
      TX(g, 830, 352, "rest dropped", { "font-size": 13, fill: C.dim });
      TX(g, 480, 402, "quadratic all-pairs matching becomes near-linear: each image only checks its 6 richest neighbours",
        { "font-size": 13.5, fill: C.sub, "text-anchor": "middle" });
      return {
        update: function (t) {
          var e = ease(t);
          lines.forEach(function (l, k3) { l.setAttribute("opacity", clamp(e * 6 - k3, 0, 1)); });
          bars.forEach(function (b, k4) { b.setAttribute("opacity", clamp(e * 9 - k4, 0.1, k4 < 6 ? 0.95 : 0.45)); });
        }
      };
    });

  /* ============ scene 3 — binomial verification ============ */
  step("RANSAC inliers alone can fool you; the binomial test asks how many inliers a true match would produce.",
    "accept iff  ni > 5.9 + 0.22 nf   (p1 = 0.7, p0 = 0.01, pmin = 0.97)",
    function (g) {
      TX(g, 60, 122, "Is this match real?", { "font-size": 19, fill: C.ink, "font-weight": 800 });
      S("rect", { x: 50, y: 150, width: 400, height: 220, fill: "#141b23", stroke: C.line, "stroke-width": 1.4, rx: 8 }, g);
      S("line", { x1: 70, y1: 340, x2: 430, y2: 180, stroke: C.orange, "stroke-width": 1.4, "stroke-dasharray": "6 5" }, g);
      var inl = [[110, 322], [170, 296], [230, 268], [290, 240], [350, 214], [410, 187], [140, 300], [260, 258], [320, 228], [380, 200]];
      var out = [[90, 200], [200, 340], [300, 330], [420, 300], [160, 180]];
      var dots = [];
      inl.forEach(function (p) { dots.push(S("circle", { cx: p[0], cy: p[1], r: 4, fill: C.teal }, g)); });
      out.forEach(function (p) { dots.push(S("circle", { cx: p[0], cy: p[1], r: 4, fill: C.red }, g)); });
      TX(g, 250, 392, "teal = RANSAC inliers on the homography · red = outliers", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      TX(g, 700, 168, "likelihood-ratio rule (Sec. 3.1)", { "font-size": 15, fill: C.ink, "font-weight": 700, "text-anchor": "middle" });
      TX(g, 700, 204, "ni  >  5.9 + 0.22 nf", { "font-size": 19, fill: C.violet, "text-anchor": "middle", "font-family": "ui-monospace, monospace", "font-weight": 700 });
      var ex1 = TX(g, 700, 252, "nf = 100, ni = 61  →  accept (need > 27.9)", { "font-size": 14, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      var ex2 = TX(g, 700, 280, "nf = 100, ni = 20  →  reject", { "font-size": 14, fill: C.red, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 700, 322, "a false pair keeps almost no inliers (p0 = 0.01),", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle" });
      TX(g, 700, 344, "a true pair keeps ~70% (p1 = 0.7) — the counts", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle" });
      TX(g, 700, 366, "separate cleanly under the binomial model", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle" });
      return {
        update: function (t) {
          var e = ease(t);
          dots.forEach(function (d, k) { d.setAttribute("opacity", clamp(e * 11 - k, 0.15, 1)); });
          ex1.setAttribute("opacity", clamp(e * 2 - 0.6, 0, 1));
          ex2.setAttribute("opacity", clamp(e * 2 - 1.1, 0, 1));
        }
      };
    });

  /* ============ scene 4 — components + bundle adjustment ============ */
  step("Verified matches form a graph: each connected component is one panorama, leftovers are noise; bundle adjustment closes the loop.",
    "4 × 80 = 320 parameters refined jointly · 360° ends meet",
    function (g) {
      TX(g, 60, 122, "Graph splitting and joint refinement", { "font-size": 19, fill: C.ink, "font-weight": 800 });
      var compA = [[90, 180], [170, 180], [250, 180], [330, 180]];
      var compB = [[90, 260], [170, 260], [250, 260]];
      var noise = [[560, 180], [660, 260]];
      var edges = [], k;
      for (k = 0; k < 3; k++) edges.push(S("line", { x1: compA[k][0] + 14, y1: 180, x2: compA[k + 1][0] - 14, y2: 180, stroke: C.teal, "stroke-width": 2 }, g));
      for (k = 0; k < 2; k++) edges.push(S("line", { x1: compB[k][0] + 14, y1: 260, x2: compB[k + 1][0] - 14, y2: 260, stroke: C.violet, "stroke-width": 2 }, g));
      compA.forEach(function (p) { S("circle", { cx: p[0], cy: p[1], r: 13, fill: "none", stroke: C.teal, "stroke-width": 2.2 }, g); });
      compB.forEach(function (p) { S("circle", { cx: p[0], cy: p[1], r: 13, fill: "none", stroke: C.violet, "stroke-width": 2.2 }, g); });
      noise.forEach(function (p) {
        S("circle", { cx: p[0], cy: p[1], r: 13, fill: "none", stroke: C.dim, "stroke-width": 2, opacity: 0.7 }, g);
        S("line", { x1: p[0] - 8, y1: p[1] - 8, x2: p[0] + 8, y2: p[1] + 8, stroke: C.red, "stroke-width": 2 }, g);
        S("line", { x1: p[0] - 8, y1: p[1] + 8, x2: p[0] + 8, y2: p[1] - 8, stroke: C.red, "stroke-width": 2 }, g);
      });
      TX(g, 210, 140, "component 1 → panorama 1", { "font-size": 13.5, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 170, 300, "component 2 → panorama 2", { "font-size": 13.5, fill: C.violet, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 610, 140, "unmatched → noise, dropped", { "font-size": 13.5, fill: C.red, "text-anchor": "middle", "font-weight": 700 });
      S("path", { d: "M 90 400 L 170 372 L 250 408 L 330 376 L 400 402", fill: "none", stroke: C.dim, "stroke-width": 2, "stroke-dasharray": "6 5" }, g);
      TX(g, 245, 432, "chaining pairwise H: drift, loop never closes", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      S("path", { d: "M 560 390 C 600 360, 700 360, 740 390 C 780 420, 680 436, 620 428 C 570 421, 545 410, 560 390", fill: "none", stroke: C.teal, "stroke-width": 2.4 }, g);
      TX(g, 650, 452, "joint LM: 360° ends constrained to meet", { "font-size": 13, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      return {
        update: function (t) {
          var e = ease(t);
          edges.forEach(function (l, k2) { l.setAttribute("opacity", clamp(e * 6 - k2, 0.15, 1)); });
        }
      };
    });

  /* ============ scene 5 — headline: blending + numbers ============ */
  step("Headline: multi-band blending hides exposure seams; the whole loop runs unattended in minutes on a 2003-era PC.",
    "83 s and 197 s on a 2GHz PC · ICCV 2017 Helmholtz Prize",
    function (g) {
      TX(g, 60, 122, "Why the seams disappear", { "font-size": 19, fill: C.ink, "font-weight": 800 });
      S("rect", { x: 60, y: 150, width: 330, height: 170, fill: "#141b23", stroke: C.line, "stroke-width": 1.4, rx: 8 }, g);
      S("rect", { x: 100, y: 175, width: 150, height: 120, fill: "#1a2530", stroke: C.dim, "stroke-width": 1.4 }, g);
      S("rect", { x: 200, y: 175, width: 150, height: 120, fill: "#1a2530", stroke: C.dim, "stroke-width": 1.4, opacity: 0.8 }, g);
      S("path", { d: "M 110 250 L 160 210 L 210 250", fill: "none", stroke: C.ink, "stroke-width": 2 }, g);
      S("path", { d: "M 214 254 L 264 214 L 314 254", fill: "none", stroke: C.ink, "stroke-width": 2, opacity: 0.55 }, g);
      S("line", { x1: 202, y1: 175, x2: 202, y2: 295, stroke: C.red, "stroke-width": 1.6, "stroke-dasharray": "5 4" }, g);
      TX(g, 225, 340, "plain average: ghost roof + visible seam", { "font-size": 13, fill: C.red, "text-anchor": "middle" });
      arrow(g, 410, 235, 470, 235, C.orange);
      TX(g, 440, 218, "2-band blend", { "font-size": 12.5, fill: C.orange, "text-anchor": "middle", "font-weight": 700 });
      S("rect", { x: 490, y: 150, width: 410, height: 170, fill: "#141b23", stroke: C.teal, "stroke-width": 1.6, rx: 8 }, g);
      S("path", { d: "M 510 260 L 600 200 L 690 260 L 780 205 L 880 260", fill: "none", stroke: C.ink, "stroke-width": 2.2 }, g);
      S("line", { x1: 510, y1: 285, x2: 880, y2: 285, stroke: C.dim, "stroke-width": 1.4 }, g);
      TX(g, 695, 340, "low freq blended wide · high freq from one image: seamless", { "font-size": 13, fill: C.teal, "text-anchor": "middle" });
      var chips = [
        { t: "83 s", s: "2 panoramas + 5 noise, split exactly" },
        { t: "197 s", s: "80 images, 320 params, no user input" },
        { t: "2 px", s: "wavelength split between the two bands" }
      ];
      chips.forEach(function (c, k) {
        var x = 90 + k * 280;
        S("rect", { x: x, y: 372, width: 250, height: 62, fill: "#141b23", stroke: C.line, "stroke-width": 1.2, rx: 10 }, g);
        TX(g, x + 22, 398, c.t, { "font-size": 17, fill: C.teal, "font-weight": 800 });
        TX(g, x + 22, 422, c.s, { "font-size": 12, fill: C.sub });
      });
      var strip = TX(g, 480, 474, "unordered photos in, seamless panoramas out — fully automatic · ICCV 2017 Helmholtz Prize",
        { "font-size": 14, fill: C.ink, "text-anchor": "middle", "font-weight": 600 });
      return {
        update: function (t) {
          var e = ease(t);
          strip.setAttribute("opacity", clamp(e * 2 - 1, 0, 1));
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
    TX(svg, 40, 54, "Recognising Panoramas, fully automatic", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Brown & Lowe, ICCV 2003 — fully automatic stitching: SIFT → verify → adjust → blend.",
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