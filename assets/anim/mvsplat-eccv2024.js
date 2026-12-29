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
// ===== Scene 1: the problem =====
step(
  "Sparse posed photos in, a renderable 3D scene out - but naive regression leaves floaters.",
  "The problem: feed-forward 3DGS without geometry",
  function (g) {
    var grp = S("g", {}, g);
    var views = [];
    for (var v = 0; v < 2; v++) {
      var fr = S("rect", { x: 60 + v * 150, y: 130, width: 130, height: 90, rx: 6, fill: "#1b2530", stroke: C.blue, "stroke-width": 2 }, grp);
      var lb = TX(grp, 125 + v * 150, 240, v === 0 ? "view 1" : "view 2", { fill: C.sub, "font-size": 14, "text-anchor": "middle" });
      views.push([fr, lb]);
    }
    var pose = TX(grp, 170, 118, "poses P = K[R|t]", { fill: C.dim, "font-size": 13, "text-anchor": "middle" });
    var bad = S("g", {}, grp);
    var blobs = [];
    var rnd = 0.42;
    function r() { rnd = (rnd * 16807) % 2147483647; return rnd / 2147483647; }
    for (var b = 0; b < 26; b++) {
      var cx = 400 + r() * 130, cy = 140 + r() * 80;
      blobs.push(S("circle", { cx: cx, cy: cy, r: 3 + r() * 7, fill: C.red, opacity: 0.25 + r() * 0.4 }, bad));
    }
    var badLbl = TX(grp, 465, 245, "probabilistic depth: floating Gaussians", { fill: C.red, "font-size": 14, "text-anchor": "middle" });
    arrow(grp, 350, 175, 395, 175, C.red);
    var good = S("rect", { x: 610, y: 120, width: 290, height: 140, rx: 10, fill: "#12251f", stroke: C.teal, "stroke-width": 2 }, grp);
    var g1 = TX(grp, 755, 152, "MVSplat goal", { fill: C.teal, "font-size": 17, "text-anchor": "middle", "font-weight": "bold" });
    var g2 = TX(grp, 755, 182, "clean Gaussians, one pass", { fill: C.ink, "font-size": 14, "text-anchor": "middle" });
    var g3 = TX(grp, 755, 210, "26.39 PSNR - 12M params - 0.044 s", { fill: C.sub, "font-size": 14, "text-anchor": "middle" });
    var g4 = TX(grp, 755, 238, "zero-shot to new datasets", { fill: C.sub, "font-size": 14, "text-anchor": "middle" });
    var cost = TX(grp, 480, 320, "pixelSplat: 125M params, 0.104 s, blur + floaters, needs 50K-step fine-tune", { fill: C.sub, "font-size": 15, "text-anchor": "middle" });
    var cost2 = TX(grp, 480, 348, "Its features live at absolute scale: new dataset -> collapse.", { fill: C.dim, "font-size": 14, "text-anchor": "middle" });
    var note = TX(grp, 480, 420, "Question: can explicit stereo geometry (a cost volume) replace learned depth regression?", { fill: C.orange, "font-size": 16, "text-anchor": "middle" });
    return {
      update: function (t) {
        var e = ease(clamp(t * 1.6, 0, 1));
        for (var i = 0; i < blobs.length; i++) {
          blobs[i].setAttribute("opacity", (0.15 + 0.35 * Math.abs(Math.sin(t * 6 + i))) * e);
        }
        g1.setAttribute("opacity", ease(clamp(t * 3 -0.4, 0, 1)));
        g2.setAttribute("opacity", ease(clamp(t * 3 -0.7, 0, 1)));
        g3.setAttribute("opacity", ease(clamp(t * 3 -1.0, 0, 1)));
        g4.setAttribute("opacity", ease(clamp(t * 3 -1.3, 0, 1)));
        good.setAttribute("opacity", 0.4 + 0.6 * ease(clamp(t * 3 -0.4, 0, 1)));
        cost.setAttribute("opacity", e);
        cost2.setAttribute("opacity", ease(clamp(t * 3 -0.6, 0, 1)));
        note.setAttribute("opacity", ease(clamp(t * 1.8 - 1.1, 0, 1)));
        badLbl.setAttribute("opacity", e);
      }
    };
  }
);

// ===== Scene 2: pipeline overview =====
step(
  "Five stages, all 2D convs + attention - no 3D convolutions anywhere.",
  "Pipeline: features -> cost volume -> depth -> Gaussians",
  function (g) {
    var boxes = [
      { x: 45, w: 150, t: ["CNN 4x down", "+ Swin", "transformer", "(6 layers)"], sub: "features F" },
      { x: 235, w: 165, t: ["plane sweep", "128 depths,", "correlate"], sub: "cost volume C" },
      { x: 440, w: 160, t: ["2D U-Net", "refine + x-view", "attn, upsample"], sub: "C-tilde -> Chat" },
      { x: 640, w: 130, t: ["softmax", "depth", "+ refine"], sub: "V (H x W)" },
      { x: 810, w: 120, t: ["unproject", "+ union"], sub: "Gaussians" }
    ];
    var cols = [C.blue, C.red, C.violet, C.teal, C.orange];
    var nodes = [];
    for (var i = 0; i < boxes.length; i++) {
      var b = boxes[i];
      var rect = S("rect", { x: b.x, y: 140, width: b.w, height: 110, rx: 10, fill: "#1b2530", stroke: cols[i], "stroke-width": 2 }, g);
      var ttl = TX(g, b.x + b.w / 2, 128, b.sub, { fill: cols[i], "font-size": 14, "text-anchor": "middle", "font-weight": "bold" });
      var lines = [];
      for (var j = 0; j < b.t.length; j++) {
        lines.push(TX(g, b.x + b.w / 2, 175 + j * 22, b.t[j], { fill: C.ink, "font-size": 14, "text-anchor": "middle" }));
      }
      nodes.push([rect, ttl].concat(lines));
      if (i < boxes.length - 1) arrow(g, b.x + b.w + 4, 195, boxes[i + 1].x - 8, 195, C.sub);
    }
    var inI = TX(g, 120, 108, "K posed images", { fill: C.sub, "font-size": 14, "text-anchor": "middle" });
    var out = TX(g, 870, 108, "H x W x K Gaussians", { fill: C.sub, "font-size": 14, "text-anchor": "middle" });
    var xattn = TX(g, 520, 290, "cross-view attention at the U-Net bottleneck:", { fill: C.sub, "font-size": 15, "text-anchor": "middle" });
    var xattn2 = TX(g, 520, 318, "each view attends to all others -> any number of views works", { fill: C.ink, "font-size": 15, "text-anchor": "middle" });
    var eff = TX(g, 480, 400, "Purely 2D design: encoder 0.043 s (pixelSplat 0.102 s), 12M params (pixelSplat 125M)", { fill: C.teal, "font-size": 16, "text-anchor": "middle" });
    return {
      update: function (t) {
        for (var i = 0; i < nodes.length; i++) {
          var o = ease(clamp(t * 2.2 - i * 0.22, 0, 1));
          for (var j = 0; j < nodes[i].length; j++) nodes[i][j].setAttribute("opacity", o);
        }
        xattn.setAttribute("opacity", ease(clamp(t * 3 -1.0, 0, 1)));
        xattn2.setAttribute("opacity", ease(clamp(t * 3 -1.2, 0, 1)));
        eff.setAttribute("opacity", ease(clamp(t * 3 -1.5, 0, 1)));
      }
    };
  }
);// ===== Scene 3: plane sweep + cost volume =====
step(
  "At each of 128 depth guesses, warp view 2 into view 1 and ask: do the features agree?",
  "The cost volume: matching score per pixel per depth",
  function (g) {
    var v1 = S("rect", { x: 55, y: 135, width: 120, height: 84, rx: 6, fill: "#1b2530", stroke: C.blue, "stroke-width": 2 }, g);
    var v1l = TX(g, 115, 238, "view 1: F", { fill: C.blue, "font-size": 14, "text-anchor": "middle" });
    var v2 = S("rect", { x: 55, y: 265, width: 120, height: 84, rx: 6, fill: "#1b2530", stroke: C.violet, "stroke-width": 2 }, g);
    var v2l = TX(g, 115, 368, "view 2: F", { fill: C.violet, "font-size": 14, "text-anchor": "middle" });
    var warp = S("g", {}, g);
    var w2 = S("rect", { x: 235, y: 265, width: 120, height: 84, rx: 6, fill: "#241b30", stroke: C.violet, "stroke-width": 2 }, warp);
    var w2l = TX(warp, 295, 368, "warped at d_m", { fill: C.violet, "font-size": 14, "text-anchor": "middle" });
    arrow(g, 180, 307, 230, 307, C.violet);
    var names = ["d1", "d2", "d33", "d55", "d77", "d99", "d128"];
    var formula = TX(g, 560, 150, "C(d_m) = ( F . F_warped ) / sqrt(C)", { fill: C.ink, "font-size": 17, "text-anchor": "middle", "font-weight": "bold" });
    var formula2 = TX(g, 560, 178, "averaged over all other views -> works for any K", { fill: C.dim, "font-size": 14, "text-anchor": "middle" });
    // cost volume cube drawn as slices
    var vol = S("g", {}, g);
    var slices = [];
    var x0 = 400, y0 = 210, wS = 44, hS = 150;
    var peak = 3; // which slice matches
    for (var s = 0; s < 7; s++) {
      var sk = S("g", {}, vol);
      var sx = x0 + s * wS + (6 - s) * 8;
      var r0 = S("rect", { x: sx, y: y0 + (6 - s) * 6, width: wS, height: hS, rx: 3, fill: "#131c26", stroke: C.line, "stroke-width": 1.5 }, sk);
      // score bars inside slice
      var bars = [];
      for (var p = 0; p < 6; p++) {
        var isPeak = (s === peak && p === 2);
        var hgt = isPeak ? hS * 0.75 : hS * (0.1 + 0.25 * Math.abs(Math.sin(p * 2.1 + s)));
        bars.push(S("rect", { x: sx + 5, y: y0 + (6 - s) * 6 + hS - hgt, width: wS - 10, height: hgt, fill: isPeak ? C.teal : C.blue, opacity: isPeak ? 0.95 : 0.4, rx: 2 }, sk));
      }
      var lbl = TX(sk, sx + wS / 2, y0 + (6 - s) * 6 + hS + 20, names[s], { fill: C.sub, "font-size": 12, "text-anchor": "middle" });
      slices.push({ r0: r0, bars: bars, lbl: lbl, sk: sk });
    }
    var volLbl = TX(g, 620, 428, "cost volume: R^(H/4 x W/4 x 128) per view", { fill: C.sub, "font-size": 14, "text-anchor": "middle" });
    var peakLbl = TX(g, 640, 200, "the surface really sits here", { fill: C.teal, "font-size": 14, "text-anchor": "middle" });
    arrow(g, 640, 206, 560, 260, C.teal);
    var ab = TX(g, 220, 452, "ablation: remove the volume -> PSNR 26.12 -> 22.83,", { fill: C.red, "font-size": 14, "text-anchor": "middle" });
    var ab2 = TX(g, 220, 474, "render degenerates to an overlay of the two inputs", { fill: C.red, "font-size": 14, "text-anchor": "middle" });
    return {
      update: function (t) {
        var e = ease(clamp(t * 2, 0, 1));
        w2.setAttribute("opacity", e);
        formula.setAttribute("opacity", ease(clamp(t * 3 -0.2, 0, 1)));
        formula2.setAttribute("opacity", ease(clamp(t * 3 -0.4, 0, 1)));
        for (var i = 0; i < slices.length; i++) {
          var o = ease(clamp(t * 2.4 - i * 0.18, 0, 1));
          slices[i].sk.setAttribute("opacity", o);
        }
        var pulse = 0.6 + 0.4 * Math.abs(Math.sin(t * 5));
        for (var p2 = 0; p2 < slices[peak].bars.length; p2++) {
          slices[peak].bars[p2].setAttribute("opacity", 0.95 * pulse * ease(clamp(t * 3 -1.2, 0, 1)));
        }
        volLbl.setAttribute("opacity", ease(clamp(t * 3 -1.0, 0, 1)));
        peakLbl.setAttribute("opacity", ease(clamp(t * 3 -1.4, 0, 1)));
        ab.setAttribute("opacity", ease(clamp(t * 3 -1.6, 0, 1)));
        ab2.setAttribute("opacity", ease(clamp(t * 3 -1.7, 0, 1)));
      }
    };
  }
);

// ===== Scene 4: softmax depth + Gaussian assembly =====
step(
  "Softmax turns each column into a depth; unprojection places every Gaussian on the surface.",
  "From depth map to pixel-aligned Gaussians",
  function (g) {
    // left: softmax column
    var colx = 90, colw = 90;
    var hdr = TX(g, colx + colw / 2, 130, "scores at one pixel", { fill: C.sub, "font-size": 14, "text-anchor": "middle" });
    var bars = [];
    var heights = [0.12, 0.2, 0.85, 0.3, 0.15, 0.25];
    for (var i = 0; i < 6; i++) {
      var isPeak = i === 2;
      bars.push(S("rect", { x: colx + i * 15, y: 300 - heights[i] * 150, width: 12, height: heights[i] * 150, fill: isPeak ? C.teal : C.blue, opacity: isPeak ? 1 : 0.45, rx: 2 }, g));
    }
    var smx = TX(g, colx + colw / 2, 330, "softmax -> V = sum p(d) * d", { fill: C.ink, "font-size": 14, "text-anchor": "middle" });
    var conf = TX(g, colx + colw / 2, 356, "max p = matching", { fill: C.dim, "font-size": 13, "text-anchor": "middle" });
    var conf2 = TX(g, colx + colw / 2, 374, "confidence = opacity", { fill: C.dim, "font-size": 13, "text-anchor": "middle" });
    arrow(g, 200, 230, 260, 230, C.teal);
    // middle: depth map -> unproject
    var dmap = S("g", {}, g);
    var dm = S("rect", { x: 270, y: 165, width: 150, height: 130, rx: 6, fill: "#1b2530", stroke: C.teal, "stroke-width": 2 }, dmap);
    var dml = TX(dmap, 345, 315, "per-view depth V", { fill: C.teal, "font-size": 14, "text-anchor": "middle" });
    var up = TX(g, 480, 212, "unproject with P", { fill: C.sub, "font-size": 14, "text-anchor": "middle" });
    arrow(g, 430, 230, 530, 230, C.orange);
    // right: point clouds union
    var cl = S("g", {}, g);
    var pts = [];
    var rnd = 0.77;
    function r() { rnd = (rnd * 16807) % 2147483647; return rnd / 2147483647; }
    for (var q = 0; q < 40; q++) {
      var ang = r() * Math.PI * 2, rad = 20 + r() * 55;
      var cx = 640 + Math.cos(ang) * rad * 1.15, cy = 225 + Math.sin(ang) * rad * 0.75;
      pts.push(S("circle", { cx: cx, cy: cy, r: 2.5, fill: r() > 0.5 ? C.blue : C.violet, opacity: 0.8 }, cl));
    }
    var cl2 = S("g", {}, g);
    for (var q2 = 0; q2 < 40; q2++) {
      var ang2 = r() * Math.PI * 2, rad2 = 20 + r() * 55;
      var cx2 = 640 + Math.cos(ang2) * rad2 * 1.15, cy2 = 225 + Math.sin(ang2) * rad2 * 0.75;
      cl2.appendChild(S("circle", { cx: cx2 + 4, cy: cy2 - 3, r: 2.5, fill: C.teal, opacity: 0.8 }));
    }
    var clLbl = TX(g, 640, 320, "per-view clouds -> deterministic union", { fill: C.sub, "font-size": 14, "text-anchor": "middle" });
    arrow(g, 740, 225, 800, 225, C.orange);
    var ga = S("g", {}, g);
    var ell = S("ellipse", { cx: 855, cy: 215, rx: 40, ry: 22, fill: C.teal, opacity: 0.25, transform: "rotate(-18 855 215)" }, ga);
    var ell2 = S("ellipse", { cx: 855, cy: 215, rx: 26, ry: 13, fill: C.teal, opacity: 0.6, transform: "rotate(-18 855 215)" }, ga);
    var gaLbl = TX(ga, 855, 270, "one Gaussian", { fill: C.teal, "font-size": 14, "text-anchor": "middle" });
    var gaLbl2 = TX(ga, 855, 290, "per pixel, per view", { fill: C.dim, "font-size": 13, "text-anchor": "middle" });
    // bottom: params row
    var p1 = TX(g, 130, 420, "mu: unprojected center", { fill: C.ink, "font-size": 14, "text-anchor": "middle" });
    var p2 = TX(g, 330, 420, "alpha: softmax max, 2 conv", { fill: C.ink, "font-size": 14, "text-anchor": "middle" });
    var p3 = TX(g, 570, 420, "Sigma = R(q)^T diag(s) R(q)", { fill: C.ink, "font-size": 14, "text-anchor": "middle" });
    var p4 = TX(g, 810, 420, "color: spherical harmonics", { fill: C.ink, "font-size": 14, "text-anchor": "middle" });
    var tot = TX(g, 480, 458, "total: H x W x K Gaussians, trained with only L2 + 0.05 x LPIPS on rendered views", { fill: C.orange, "font-size": 15, "text-anchor": "middle" });
    return {
      update: function (t) {
        var e = ease(clamp(t * 2, 0, 1));
        for (var i = 0; i < bars.length; i++) {
          bars[i].setAttribute("opacity", (i === 2 ? 1 : 0.45) * ease(clamp(t * 2.4 - i * 0.1, 0, 1)));
        }
        smx.setAttribute("opacity", e);
        conf.setAttribute("opacity", ease(clamp(t * 3 -0.5, 0, 1)));
        conf2.setAttribute("opacity", ease(clamp(t * 3 -0.6, 0, 1)));
        dmap.setAttribute("opacity", ease(clamp(t * 3 -0.7, 0, 1)));
        up.setAttribute("opacity", ease(clamp(t * 3 -0.9, 0, 1)));
        cl.setAttribute("opacity", ease(clamp(t * 3 -1.0, 0, 1)));
        cl2.setAttribute("opacity", ease(clamp(t * 3 -1.2, 0, 1)));
        clLbl.setAttribute("opacity", ease(clamp(t * 3 -1.2, 0, 1)));
        ga.setAttribute("opacity", ease(clamp(t * 3 -1.4, 0, 1)));
        var spin = 0.2 + 0.08 * Math.sin(t * 4);
        ell.setAttribute("opacity", spin * ease(clamp(t * 3 -1.4, 0, 1)));
        p1.setAttribute("opacity", ease(clamp(t * 3 -1.5, 0, 1)));
        p2.setAttribute("opacity", ease(clamp(t * 3 -1.6, 0, 1)));
        p3.setAttribute("opacity", ease(clamp(t * 3 -1.7, 0, 1)));
        p4.setAttribute("opacity", ease(clamp(t * 3 -1.8, 0, 1)));
        tot.setAttribute("opacity", ease(clamp(t * 3 -1.9, 0, 1)));
      }
    };
  }
);// ===== Scene 5: headline result =====
step(
  "Best of everything: higher PSNR than pixelSplat at a tenth of the parameters, 2.4x faster.",
  "Table 1: RealEstate10K PSNR (2 input views)",
  function (g) {
    var ctr = makeCounters(g, [
      { x: 240, c: C.teal, label: "PSNR (RE10K)" },
      { x: 480, c: C.blue, label: "seconds / scene" },
      { x: 720, c: C.orange, label: "params (M)" }
    ]);
    ctr.hide(1);
    var rows = [
      ["pixelNeRF", 20.43],
      ["GPNR", 24.11],
      ["AttnRend", 24.78],
      ["pixelSplat", 25.89],
      ["MuRF", 26.10],
      ["MVSplat (ours)", 26.39]
    ];
    var lo = 19, hi = 27, wMax = 380, x0 = 330, y0 = 136, rh = 34;
    var bars = [], lbls = [], nms = [];
    for (var i = 0; i < rows.length; i++) {
      var ours = (i === rows.length - 1);
      var col = ours ? C.teal : C.blue;
      nms.push(TX(g, x0 - 12, y0 + i * rh + 17, rows[i][0], {
        fill: ours ? C.ink : C.sub, "font-size": 15, "text-anchor": "end",
        "font-weight": ours ? "bold" : "normal"
      }));
      bars.push(S("rect", { x: x0, y: y0 + i * rh, width: 0.1, height: 22, rx: 3, fill: col, opacity: ours ? 0.95 : 0.4 }, g));
      var lbl = TX(g, x0 + 10, y0 + i * rh + 17, "", {
        fill: ours ? C.teal : C.sub, "font-size": 15, "font-weight": ours ? "bold" : "normal"
      });
      lbls.push(lbl);
      lbl.setAttribute("opacity", 0);
    }
    var acid = TX(g, 480, 358, "zero-shot ACID: 28.15 - above pixelSplat's model trained on ACID (28.14)", {
      fill: C.ink, "font-size": 15, "text-anchor": "middle", opacity: 0
    });
    var note = TX(g, 480, y0 + rows.length * rh + 44, "encoder 0.043s vs 0.102s - render 0.0015s vs 0.0025s (~500 FPS)", {
      fill: C.dim, "font-size": 14, "text-anchor": "middle", opacity: 0
    });
    return {
      update: function (t) {
        ctr.hide(ease(clamp(t * 2.6 - 1.2, 0, 1)));
        var e = ease(clamp(t * 1.4, 0, 1));
        for (var i = 0; i < rows.length; i++) {
          var w = (rows[i][1] - lo) / (hi - lo) * wMax * ease(clamp(t * 1.8 - i * 0.12, 0, 1));
          bars[i].setAttribute("width", Math.max(w, 0.1));
          lbls[i].setAttribute("x", x0 + Math.max(w, 0.1) + 8);
          lbls[i].setAttribute("opacity", ease(clamp(t * 1.8 - i * 0.12, 0, 1)));
          lbls[i].textContent = rows[i][1].toFixed(2);
        }
        acid.setAttribute("opacity", ease(clamp(t * 3 -1.0, 0, 1)));
        note.setAttribute("opacity", ease(clamp(t * 3 -1.3, 0, 1)));
        if (e > 0.95) ctr.set(["26.39", "0.044", "12.0"]);
      }
    };
  }
);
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
    TX(svg, 40, 54, "MVSplat: feed-forward 3D Gaussians", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Plane-swept cost volumes turn sparse posed photos into clean Gaussians - 12M params, 0.044 s per scene.",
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