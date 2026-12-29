/* ICLR 2026 Pi3 (Wang et al., Shanghai AI Lab & ZJU). Permutation-equivariant
 * feed-forward visual geometry: no reference view, no frame-index tokens, so
 * shuffling the inputs shuffles the outputs identically. Frozen DINOv2 encoder,
 * 36 alternating view-wise/global attention layers, 3 per-view decoders, 959M
 * params. Relative supervision: optimal global scale (ROE solver) + per-pair
 * relative pose (geodesic rotation, Huber translation). Table 1: RE10K pose
 * 99.99/95.62/85.90, Sintel ATE 0.074 vs VGGT 0.167. Table 6: order std
 * 0.003/0.006/0.000 vs VGGT 0.033+, FLARE up to 1.346. Fig 2: reference-frame
 * error 0.12 vs VGGT 0.96. All numbers from the paper.
 * Animated explainer for PaperAward.
 * Usage: <script src="assets/anim/pi3-iclr2026.js"></script>
 *        PaperAnim.mount(document.getElementById('stage'));
 */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";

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

  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  function ARW(parent, x1, y1, x2, y2, color, dash) {
    var op = dash ? 0.6 : 0.95;
    var at = { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": 1.5, opacity: op };
    if (dash) at["stroke-dasharray"] = "4 4";
    var ln = S("line", at, parent);
    var ang = Math.atan2(y2 - y1, x2 - x1), s = 7;
    var hd = S("path", {
      d: "M" + x2 + "," + y2 +
         " L" + (x2 - s * Math.cos(ang - 0.4)).toFixed(1) + "," + (y2 - s * Math.sin(ang - 0.4)).toFixed(1) +
         " L" + (x2 - s * Math.cos(ang + 0.4)).toFixed(1) + "," + (y2 - s * Math.sin(ang + 0.4)).toFixed(1) + " Z",
      fill: color, opacity: op
    }, parent);
    return [ln, hd];
  }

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

  /* ============ scene 1 — the anchor problem ============ */
  step("Feed-forward geometry models such as DUSt3R, VGGT and FLARE anchor their output to one reference view: poses, depths and point maps are all expressed in that frame. Pick a blurry or occluded reference and the error contaminates the whole reconstruction. The authors probe this directly: sweeping which frame is the reference, VGGT's average error is 0.96, and even a DINO-based frame selector cannot fix it.",
    "The reference view is a single point of failure.",
    function (g) {
      var els = [], i;
      els.push(S("rect", { x: 60, y: 116, width: 330, height: 224, rx: 8, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
      els.push(TX(g, 80, 146, "input views (any order)", { "font-size": 15, "font-weight": 700, fill: C.ink }));
      var cols = [C.teal, C.red, C.blue, C.orange];
      for (i = 0; i < 4; i++) {
        els.push(S("rect", { x: 84 + i * 74, y: 164, width: 62, height: 46, rx: 4, fill: "#1a2430", stroke: cols[i], opacity: 0 }, g));
        els.push(TX(g, 115 + i * 74, 228, "V" + (i + 1), { "font-size": 12, fill: cols[i], "text-anchor": "middle" }));
      }
      els.push(S("circle", { cx: 189, cy: 187, r: 14, fill: "none", stroke: C.red, "stroke-dasharray": "3 3", opacity: 0 }, g));
      els.push(TX(g, 189, 254, "blurry!", { "font-size": 12, fill: C.red, "text-anchor": "middle" }));
      els.push(TX(g, 84, 292, "VGGT-style models must pick", { "font-size": 13, fill: C.sub }));
      els.push(TX(g, 84, 310, "one of these as the anchor", { "font-size": 13, fill: C.sub }));
      els.push.apply(els, ARW(g, 402, 228, 458, 228, C.red));
      els.push(S("rect", { x: 470, y: 116, width: 430, height: 224, rx: 8, fill: "#141b23", stroke: C.red, opacity: 0 }, g));
      els.push(TX(g, 490, 146, "everything in V2's coordinates", { "font-size": 15, "font-weight": 700, fill: C.red }));
      els.push(TX(g, 490, 176, "bad anchor  ->  bad geometry everywhere", { "font-size": 13, fill: C.sub }));
      els.push.apply(els, ARW(g, 560, 250, 610, 230, C.red, true));
      els.push.apply(els, ARW(g, 640, 260, 660, 236, C.red, true));
      els.push.apply(els, ARW(g, 740, 250, 710, 232, C.red, true));
      els.push(S("circle", { cx: 680, cy: 210, r: 26, fill: "none", stroke: C.red, "stroke-dasharray": "4 4", opacity: 0 }, g));
      els.push(TX(g, 680, 300, "errors from the anchor", { "font-size": 12, fill: C.red, "text-anchor": "middle" }));
      els.push(TX(g, 490, 322, "reorder the inputs -> different output", { "font-size": 13, fill: C.sub }));
      els.push(TX(g, 480, 380, "Measured (Figure 2): sweeping the reference frame, VGGT averages 0.96 error - even with DINO-based selection.", { "font-size": 14, fill: C.dim, "text-anchor": "middle" }));
      return {
        update: function (t) {
          var e = ease(t), kk, st = 1.15 / els.length;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * st, 0, 1));
        }
      };
    });

  /* ============ scene 2 — the design contract ============ */
  step("Pi3 replaces the anchor with a contract: for any permutation of the input images, permuting the outputs must equal permuting the network's result - phi(P(S)) = P(phi(S)). Each image carries its own pose and point map, so shuffling the inputs simply shuffles the answers. No frame-index positional embeddings, no reference-view token: nothing in the model knows which view came first.",
    "Equivariance by construction, not by regularization.",
    function (g) {
      var els = [], i;
      els.push(TX(g, 80, 132, "inputs, order A", { "font-size": 14, "font-weight": 700, fill: C.ink }));
      var cols = [C.teal, C.blue, C.orange, C.red];
      var orderA = ["V1", "V2", "V3", "V4"], orderB = ["V3", "V1", "V4", "V2"];
      for (i = 0; i < 4; i++) {
        els.push(S("rect", { x: 84 + i * 96, y: 148, width: 72, height: 52, rx: 5, fill: "#1a2430", stroke: cols[i], opacity: 0 }, g));
        els.push(TX(g, 120 + i * 96, 180, orderA[i], { "font-size": 14, fill: cols[i], "text-anchor": "middle" }));
      }
      els.push(TX(g, 80, 246, "permutation P", { "font-size": 14, "font-weight": 700, fill: C.orange }));
      els.push.apply(els, ARW(g, 208, 240, 260, 174, C.orange, true));
      els.push(TX(g, 406, 230, "phi  (the network)", { "font-size": 14, fill: C.sub, "text-anchor": "middle" }));
      els.push.apply(els, ARW(g, 300, 240, 512, 240, C.teal));
      els.push(TX(g, 560, 132, "outputs, same order A", { "font-size": 14, "font-weight": 700, fill: C.ink }));
      var outs = ["pose+map V1", "pose+map V2", "pose+map V3", "pose+map V4"];
      for (i = 0; i < 4; i++) {
        els.push(S("rect", { x: 564 + i * 96, y: 148, width: 84, height: 52, rx: 5, fill: "#123529", stroke: cols[i], opacity: 0 }, g));
        els.push(TX(g, 606 + i * 96, 172, outs[i].split(" ")[0], { "font-size": 12, fill: cols[i], "text-anchor": "middle" }));
        els.push(TX(g, 606 + i * 96, 190, "in its own frame", { "font-size": 9, fill: C.dim, "text-anchor": "middle" }));
      }
      els.push.apply(els, ARW(g, 620, 268, 560, 330, C.orange, true));
      els.push(TX(g, 80, 342, "inputs, order B (shuffled)", { "font-size": 14, "font-weight": 700, fill: C.ink }));
      for (i = 0; i < 4; i++) {
        els.push(S("rect", { x: 84 + i * 96, y: 356, width: 72, height: 42, rx: 5, fill: "#1a2430", stroke: cols[i], opacity: 0 }, g));
        els.push(TX(g, 120 + i * 96, 382, orderB[i], { "font-size": 13, fill: cols[i], "text-anchor": "middle" }));
      }
      els.push(TX(g, 560, 342, "outputs, shuffled identically", { "font-size": 14, "font-weight": 700, fill: C.ink }));
      var outs2 = ["pose+map V3", "pose+map V1", "pose+map V4", "pose+map V2"];
      for (i = 0; i < 4; i++) {
        els.push(S("rect", { x: 564 + i * 96, y: 356, width: 84, height: 42, rx: 5, fill: "#123529", stroke: cols[i], opacity: 0 }, g));
        els.push(TX(g, 606 + i * 96, 382, outs2[i], { "font-size": 12, fill: cols[i], "text-anchor": "middle" }));
      }
      els.push(TX(g, 480, 416, "Same scene, same geometry - only the order of answers moves.", { "font-size": 14, fill: C.dim, "text-anchor": "middle" }));
      return {
        update: function (t) {
          var e = ease(t), kk, st = 1.15 / els.length;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * st, 0, 1));
        }
      };
    });

  /* ============ scene 3 — architecture without an anchor ============ */
  step("Architecture: a frozen DINOv2 ViT embeds each image into patch tokens - frame-wise, so no token ever knows the view index. Tokens flow through 36 layers alternating view-wise and global self-attention (VGGT uses 48), then three separate 5-layer decoders, one per task, emit each view's point map, confidence and camera pose (a Reloc3r-style head whose 9D rotation is orthogonalized via SVD). 959M parameters, one forward pass.",
    "Per-image tokens in, per-image geometry out.",
    function (g) {
      var els = [], i, j;
      els.push(TX(g, 60, 130, "frozen DINOv2", { "font-size": 14, "font-weight": 700, fill: C.ink }));
      els.push(TX(g, 60, 150, "per image", { "font-size": 12, fill: C.dim }));
      els.push(S("rect", { x: 60, y: 162, width: 120, height: 130, rx: 8, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
      els.push(TX(g, 120, 222, "ViT", { "font-size": 15, "font-weight": 700, fill: C.sub, "text-anchor": "middle" }));
      els.push(TX(g, 120, 244, "frozen", { "font-size": 11, fill: C.dim, "text-anchor": "middle" }));
      els.push.apply(els, ARW(g, 190, 228, 236, 228, C.teal));
      els.push(TX(g, 250, 130, "patch tokens per view", { "font-size": 14, "font-weight": 700, fill: C.ink }));
      var cols = [C.teal, C.blue, C.orange, C.red];
      for (i = 0; i < 4; i++) {
        for (j = 0; j < 5; j++) {
          els.push(S("rect", { x: 250 + j * 18, y: 152 + i * 22, width: 14, height: 14, rx: 2, fill: "#1a2430", stroke: cols[i], opacity: 0 }, g));
        }
        els.push(TX(g, 356, 164 + i * 22, "V" + (i + 1), { "font-size": 12, fill: cols[i] }));
      }
      els.push(TX(g, 250, 252, "no ref token, no frame index", { "font-size": 12, fill: C.red }));
      els.push.apply(els, ARW(g, 400, 228, 446, 228, C.teal));
      els.push(S("rect", { x: 456, y: 140, width: 190, height: 176, rx: 8, fill: "#141b23", stroke: C.blue, opacity: 0 }, g));
      els.push(TX(g, 551, 176, "attention x 36", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" }));
      els.push(S("rect", { x: 476, y: 196, width: 150, height: 34, rx: 5, fill: "#10161d", stroke: C.blue, opacity: 0 }, g));
      els.push(TX(g, 551, 218, "view-wise attention", { "font-size": 12, fill: C.blue, "text-anchor": "middle" }));
      els.push(S("rect", { x: 476, y: 244, width: 150, height: 34, rx: 5, fill: "#10161d", stroke: C.teal, opacity: 0 }, g));
      els.push(TX(g, 551, 266, "global attention", { "font-size": 12, fill: C.teal, "text-anchor": "middle" }));
      els.push(TX(g, 551, 300, "alternating", { "font-size": 11, fill: C.dim, "text-anchor": "middle" }));
      els.push.apply(els, ARW(g, 656, 228, 702, 228, C.teal));
      els.push(TX(g, 716, 130, "3 decoders x 5 layers", { "font-size": 14, "font-weight": 700, fill: C.ink }));
      var decs = [
        { y: 152, lab: "point map", c: C.teal },
        { y: 200, lab: "confidence", c: C.orange },
        { y: 248, lab: "camera pose", c: C.blue }
      ];
      for (i = 0; i < decs.length; i++) {
        els.push(S("rect", { x: 716, y: decs[i].y, width: 180, height: 38, rx: 6, fill: "#10161d", stroke: decs[i].c, opacity: 0 }, g));
        els.push(TX(g, 806, decs[i].y + 25, decs[i].lab, { "font-size": 13, fill: decs[i].c, "text-anchor": "middle" }));
      }
      els.push(TX(g, 806, 312, "each in its own frame", { "font-size": 11, fill: C.dim, "text-anchor": "middle" }));
      els.push(TX(g, 480, 380, "959M params; pose head: 9D rotation output orthogonalized with SVD (Reloc3r-style).", { "font-size": 14, fill: C.dim, "text-anchor": "middle" }));
      return {
        update: function (t) {
          var e = ease(t), kk, st = 1.15 / els.length;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * st, 0, 1));
        }
      };
    });

  /* ============ scene 4 — relative supervision ============ */
  step("Without an anchor, supervision must be relative too. Point maps live in each view's own frame, so training first solves one optimal global scale s* per sequence - a depth-weighted L1 fit (the ROE solver from MoGe) - then applies the point-map, normal and confidence losses at that scale. Cameras are supervised pairwise: compose the predicted relative transform T_ij = T_i^-1 T_j and compare rotation with a geodesic angle loss and the scale-corrected translation with a Huber loss, averaged over every pair.",
    "One shared scale ties motion to geometry.",
    function (g) {
      var els = [], i;
      els.push(S("rect", { x: 60, y: 116, width: 390, height: 240, rx: 8, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
      els.push(TX(g, 80, 146, "point maps: per-view frames", { "font-size": 15, "font-weight": 700, fill: C.ink }));
      var cols = [C.teal, C.blue, C.orange, C.red];
      for (i = 0; i < 4; i++) {
        els.push(S("rect", { x: 84 + i * 88, y: 166, width: 72, height: 50, rx: 5, fill: "#1a2430", stroke: cols[i], opacity: 0 }, g));
        els.push(TX(g, 120 + i * 88, 196, "map " + (i + 1), { "font-size": 12, fill: cols[i], "text-anchor": "middle" }));
      }
      els.push(TX(g, 84, 248, "solve ONE global scale s*", { "font-size": 13, fill: C.orange }));
      els.push(TX(g, 84, 270, "min sum (1/z) * || s * x_hat - x ||_1", { "font-size": 13, fill: C.sub }));
      els.push(TX(g, 84, 292, "depth-weighted L1, ROE solver (MoGe)", { "font-size": 12, fill: C.dim }));
      els.push(TX(g, 84, 322, "+ normal loss + confidence (BCE)", { "font-size": 12, fill: C.dim }));
      els.push.apply(els, ARW(g, 462, 236, 512, 236, C.teal));
      els.push(TX(g, 520, 130, "shared scale s* ->", { "font-size": 13, fill: C.orange }));
      els.push(TX(g, 520, 152, "relative pose loss", { "font-size": 15, "font-weight": 700, fill: C.ink }));
      var cam = [[560, 220], [700, 190], [840, 230], [680, 320]];
      var pairs = [[0, 1], [1, 2], [0, 3], [2, 3], [1, 3]];
      for (i = 0; i < pairs.length; i++) {
        var a = cam[pairs[i][0]], b = cam[pairs[i][1]];
        els.push(S("line", { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: C.blue, "stroke-width": 1.2, opacity: 0.5 }, g));
      }
      for (i = 0; i < cam.length; i++) {
        els.push(S("circle", { cx: cam[i][0], cy: cam[i][1], r: 14, fill: "#10161d", stroke: cols[i], "stroke-width": 2, opacity: 0 }, g));
        els.push(TX(g, cam[i][0], cam[i][1] + 4, "C" + (i + 1), { "font-size": 11, fill: cols[i], "text-anchor": "middle" }));
      }
      els.push(TX(g, 700, 258, "T_ij = T_i^-1 T_j", { "font-size": 14, fill: C.blue, "text-anchor": "middle" }));
      els.push(TX(g, 520, 372, "rotation: geodesic angle loss", { "font-size": 12, fill: C.sub }));
      els.push(TX(g, 760, 372, "translation: Huber (scaled)", { "font-size": 12, fill: C.sub }));
      els.push(TX(g, 480, 416, "Every ordered pair is supervised; no global frame is ever named.", { "font-size": 14, fill: C.dim, "text-anchor": "middle" }));
      return {
        update: function (t) {
          var e = ease(t), kk, st = 1.15 / els.length;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * st, 0, 1));
        }
      };
    });

  /* ============ scene 5 — order stress test ============ */
  step("The contract gets its own benchmark: feed each sequence in every possible input ordering and measure the spread. On DTU accuracy, the standard deviation across orderings is 0.003 for pi3, 0.033 for VGGT, 0.578 for Fast3R and 0.720 for FLARE - and FLARE's completion std reaches 1.346 while pi3 stays at 0.000-0.006 everywhere (Table 6). Anchored models are a lottery of orderings; pi3 is not.",
    "Anchored models change their output with input order.",
    function (g) {
      var els = [], i;
      els.push(TX(g, 80, 132, "std across all input orderings - DTU accuracy (Table 6)", { "font-size": 15, "font-weight": 700, fill: C.ink }));
      var bars = [
        { x: 130, v: 0.003, c: C.teal, lab: "0.003", t: "pi3" },
        { x: 300, v: 0.033, c: C.dim, lab: "0.033", t: "VGGT" },
        { x: 470, v: 0.578, c: C.red, lab: "0.578", t: "Fast3R" },
        { x: 640, v: 0.720, c: C.orange, lab: "0.720", t: "FLARE" }
      ];
      els.push(S("line", { x1: 100, y1: 350, x2: 760, y2: 350, stroke: C.line, opacity: 0 }, g));
      for (i = 0; i < bars.length; i++) {
        var b = bars[i];
        var hh = Math.max(b.v * 250, 3);
        els.push(S("rect", { x: b.x, y: 350 - hh, width: 70, height: hh, rx: 3, fill: b.c, opacity: 0 }, g));
        els.push(TX(g, b.x + 35, 342 - hh, b.lab, { "font-size": 15, "font-weight": 700, fill: b.c, "text-anchor": "middle" }));
        els.push(TX(g, b.x + 35, 374, b.t, { "font-size": 13, fill: C.sub, "text-anchor": "middle" }));
      }
      els.push(TX(g, 800, 200, "pi3 over Acc /", { "font-size": 13, fill: C.teal }));
      els.push(TX(g, 800, 218, "Comp / N.C.:", { "font-size": 13, fill: C.teal }));
      els.push(TX(g, 800, 240, "0.003 /", { "font-size": 13, fill: C.ink }));
      els.push(TX(g, 800, 258, "0.006 /", { "font-size": 13, fill: C.ink }));
      els.push(TX(g, 800, 276, "0.000", { "font-size": 13, fill: C.ink }));
      els.push(TX(g, 480, 416, "VGGT: 0.033 / 0.054 / 0.049 - its output already drifts with the input order.", { "font-size": 14, fill: C.dim, "text-anchor": "middle" }));
      return {
        update: function (t) {
          var e = ease(t), kk, st = 1.15 / els.length;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * st, 0, 1));
        }
      };
    });

  /* ============ scene 6 — headline results ============ */
  step("The payoff: π³ reports the best numbers on these benchmarks while being order-free. RealEstate10K pose accuracy 99.99 RRA / 95.62 RTA (vs VGGT 93.13), Sintel ATE 0.074 (vs 0.167), best video depth on Sintel/Bonn/KITTI, and 57.4 FPS on one A800 - faster than VGGT's 43.2 (Tables 1 and 4). Reference-frame error holds at 0.12 no matter which frame you pick.",
    "Drop the reference view, still beat the anchored models.",
    function (g) {
      var els = [], i;
      els.push(S("rect", { x: 140, y: 108, width: 680, height: 64, rx: 8, fill: "#123529", stroke: C.teal, opacity: 0 }, g));
      els.push(TX(g, 480, 146, "Any order in  ->  same geometry out  ·  959M  ·  57.4 FPS", { "font-size": 18, "font-weight": 700, fill: C.teal, "text-anchor": "middle" }));
      var cards = [
        { x: 90, big: "99.99", small: "RRA on RealEstate10K", t: "VGGT: 93.13 (Table 1)" },
        { x: 380, big: "0.074", small: "Sintel ATE", t: "VGGT: 0.167 (Table 1)" },
        { x: 670, big: "0.12", small: "ref-frame error (any order)", t: "VGGT avg: 0.96 (Fig 2)" }
      ];
      for (i = 0; i < cards.length; i++) {
        var cd = cards[i];
        els.push(S("rect", { x: cd.x, y: 200, width: 200, height: 150, rx: 8, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
        els.push(TX(g, cd.x + 100, 268, cd.big, { "font-size": 40, "font-weight": 800, fill: C.teal, "text-anchor": "middle" }));
        els.push(TX(g, cd.x + 100, 296, cd.small, { "font-size": 13, fill: C.sub, "text-anchor": "middle" }));
        els.push(TX(g, cd.x + 100, 328, cd.t, { "font-size": 12, fill: C.dim, "text-anchor": "middle" }));
      }
      els.push(TX(g, 480, 396, "Plus best video depth (0.038 Abs Rel on KITTI) and near-zero spread across all input orderings.", { "font-size": 14, fill: C.dim, "text-anchor": "middle" }));
      return {
        update: function (t) {
          var e = ease(t), kk, st = 1.15 / els.length;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * st, 0, 1));
        }
      };
    });

  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.cssText = "width:100%;background:" + C.bg + ";border-radius:12px;overflow:hidden;font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", xmlns: NS }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Pi3: Geometry Without a Reference View", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Wang et al. (ICLR 2026): permutation-equivariant feed-forward reconstruction - shuffle the inputs, nothing changes", { "font-size": 16, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.sub });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { style: "display:none" }, svg);
      return { g: g, build: st.build(g) };
    });

    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    ctl.style.cssText = "display:flex;align-items:center;gap:10px;padding:10px 14px;background:#0b0e12;border-top:1px solid " + C.line + ";";
    root.appendChild(ctl);
    var btnCss = "background:#141b23;color:#eef3f8;border:1px solid " + C.line + ";border-radius:8px;padding:6px 14px;font-size:14px;cursor:pointer;";
    var prevB = document.createElement("button"); prevB.textContent = "Prev"; prevB.style.cssText = btnCss;
    var playB = document.createElement("button"); playB.textContent = "Pause"; playB.style.cssText = btnCss;
    var nextB = document.createElement("button"); nextB.textContent = "Next"; nextB.style.cssText = btnCss;
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1;color:" + C.sub + ";font-size:14px;";
    var indTx = document.createElement("div");
    indTx.style.cssText = "color:" + C.dim + ";font-size:13px;white-space:nowrap;";
    ctl.appendChild(prevB); ctl.appendChild(playB); ctl.appendChild(nextB); ctl.appendChild(capTx); ctl.appendChild(indTx);

    var qStep = parseInt((location.search.match(/[?&]step=(\d+)/) || [])[1], 10);
    var state = {
      idx: isFinite(qStep) ? clamp(qStep - 1, 0, scenes.length - 1) : 0,
      t: 1,
      playing: false,
      last: 0,
      raf: 0
    };
    var mq = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq && mq.matches && !isFinite(qStep)) { state.t = 1; state.playing = false; }
    else if (!isFinite(qStep)) state.playing = true;

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.style.display = (i === state.idx) ? "" : "none";
      scenes[state.idx].build.update(clamp(state.t, 0, 1));
      footerTx.textContent = STEPS[state.idx].footer;
      capTx.textContent = STEPS[state.idx].caption;
      indTx.textContent = "step " + (state.idx + 1) + " / " + scenes.length;
      playB.textContent = state.playing ? "Pause" : "Play";
    }

    function tick(ts) {
      if (!state.last) state.last = ts;
      var dt = ts - state.last;
      state.last = ts;
      if (state.playing) {
        state.t += dt / DUR;
        if (state.t >= 1 + HOLD / DUR) { state.t = 0; state.idx = (state.idx + 1) % scenes.length; }
      }
      render();
      state.raf = requestAnimationFrame(tick);
    }

    prevB.onclick = function () { state.idx = (state.idx - 1 + scenes.length) % scenes.length; state.t = 1; state.playing = false; render(); };
    nextB.onclick = function () { state.idx = (state.idx + 1) % scenes.length; state.t = 1; state.playing = false; render(); };
    playB.onclick = function () { state.playing = !state.playing; state.last = 0; render(); };

    state.raf = requestAnimationFrame(tick);
    render();

    el._pwaDestroy = function () {
      cancelAnimationFrame(state.raf);
      root.innerHTML = "";
      el._pwaDestroy = null;
    };
  }

  window.PaperAnim = { mount: mount };
})();