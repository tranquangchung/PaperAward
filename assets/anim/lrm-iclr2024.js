/* LRM (ICLR 2024) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/lrm-iclr2024.js"></script>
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
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette (dark card, same family as the other pages) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#c084fc", gold: "#facc15", slate: "#94a3b8",
    panel: "#141b23"
  };

  function box(parent, x, y, w, h, fill, stroke, rx) {
    return S("rect", {
      x: x, y: y, width: w, height: h, rx: rx == null ? 6 : rx,
      fill: fill, stroke: stroke, "stroke-width": 1.5
    }, parent);
  }
  function arrowLine(parent, x1, y1, x2, y2, color, wdt) {
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": wdt || 2 }, parent);
    ln.__len = Math.hypot(x2 - x1, y2 - y1);
    return ln;
  }
  function reveal(ln, e) {
    var len = ln.__len || (ln.__len = ln.getTotalLength());
    ln.setAttribute("stroke-dasharray", len);
    ln.setAttribute("stroke-dashoffset", len * (1 - clamp(e, 0, 1)));
  }
  function fadeGroup(items, e) {
    for (var i = 0; i < items.length; i++) items[i].setAttribute("opacity", clamp(e * 2.4 - i * 0.12, 0, 1));
  }
  function revealLines(lns, e) {
    for (var i = 0; i < lns.length; i++) reveal(lns[i], clamp(e * 2.2 - i * 0.1, 0, 1));
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ============ scene 1 — the old way vs one pass ============ */
  step("Before LRM, single-image 3D was slow: Point-E and Shap-E diffused point clouds or implicit functions, then " +
       "optimized a NeRF per object — minutes each. LRM asks instead: can one big transformer do it in one pass?",
    "LRM: 500M parameters, trained end-to-end on ~1M objects — reconstruction becomes feed-forward",
    function (g) {
      var i;
      TX(g, 480, 132, "the old way (per-object, minutes)", { "font-size": 15, "font-weight": 700, fill: C.red, "text-anchor": "middle" });
      var stages = ["photo", "diffusion", "points", "diffusion", "NeRF opt."];
      var sb = [], sa = [];
      for (i = 0; i < 5; i++) {
        sb.push(box(g, 60 + i * 172, 150, 130, 44, "#1a2430", C.slate, 8));
        TX(g, 125 + i * 172, 178, stages[i], { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
        if (i < 4) sa.push(arrowLine(g, 192 + i * 172, 172, 226 + i * 172, 172, C.slate));
      }
      TX(g, 830, 178, "\u2026", { "font-size": 20, fill: C.dim });
      TX(g, 240, 218, "Point-E / Shap-E / One-2-3-45 \u2014 slow, and still heavy per scene", { "font-size": 13, fill: C.dim });
      /* divider */
      S("line", { x1: 40, y1: 252, x2: 920, y2: 252, stroke: C.line, "stroke-width": 1 }, g);
      TX(g, 480, 286, "LRM: one pass", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      var photo = box(g, 90, 310, 80, 80, "#1a2430", C.gold, 6);
      TX(g, 130, 304, "one photo", { "font-size": 13, fill: C.gold, "text-anchor": "middle" });
      var tf = box(g, 260, 306, 240, 88, "#12291f", C.teal, 10);
      TX(g, 380, 342, "one transformer", { "font-size": 17, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      TX(g, 380, 368, "500M params \u00b7 feed-forward", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      var mesh = box(g, 600, 316, 110, 68, "#221c33", C.purple, 10);
      TX(g, 655, 356, "3D mesh", { "font-size": 15, fill: C.purple, "text-anchor": "middle", "font-weight": 700 });
      var l1 = arrowLine(g, 174, 350, 254, 350, C.teal);
      var l2 = arrowLine(g, 504, 350, 594, 350, C.teal);
      TX(g, 748, 344, "< 5 seconds", { "font-size": 22, "font-weight": 800, fill: C.gold });
      TX(g, 748, 370, "on one A100", { "font-size": 13, fill: C.sub });
      /* punchline */
      TX(g, 480, 442, "Scale the data, scale the model, train end-to-end \u2014", { "font-size": 18, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(g, 480, 468, "and single-image 3D becomes a 2D-style vision problem.", { "font-size": 18, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      var all = [photo, tf, mesh];
      return { update: function (t) {
        var e = ease(t);
        revealLines(sa, clamp(e * 3 - 0.4, 0, 1));
        revealLines([l1, l2], clamp(e * 2.2 - 0.8, 0, 1));
        fadeGroup(all, clamp(e * 2.4 - 0.6, 0, 1));
      } };
    });

  /* ============ scene 2 — encode the photo with DINO ============ */
  step("The 512\u00d7512 background-removed photo enters a pretrained DINO ViT-B/16: 1024 patch tokens plus one " +
       "[CLS], each of dimension 768. The paper picks DINO over ResNet and CLIP for its fine structural and texture detail.",
    "Image encoder: DINO ViT-B/16 \u2014 1025 tokens, dim 768",
    function (g) {
      var i;
      /* photo thumbnail */
      var ph = box(g, 70, 170, 150, 150, "#1a2430", C.gold, 8);
      S("circle", { cx: 145, cy: 232, r: 34, fill: "none", stroke: C.gold, "stroke-width": 2 }, g);
      S("ellipse", { cx: 145, cy: 282, rx: 46, ry: 16, fill: "none", stroke: C.gold, "stroke-width": 1.5 }, g);
      TX(g, 145, 346, "512\u00d7512 photo", { "font-size": 14, fill: C.gold, "text-anchor": "middle" });
      TX(g, 145, 366, "(background removed)", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      /* patch grid */
      var pg = box(g, 290, 190, 110, 110, "#1a2430", C.slate, 4);
      for (i = 1; i < 4; i++) {
        S("line", { x1: 290 + i * 27.5, y1: 190, x2: 290 + i * 27.5, y2: 300, stroke: C.line, "stroke-width": 1 }, g);
        S("line", { x1: 290, y1: 190 + i * 27.5, x2: 400, y2: 190 + i * 27.5, stroke: C.line, "stroke-width": 1 }, g);
      }
      TX(g, 345, 326, "16\u00d716 patches", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
      var la = arrowLine(g, 224, 245, 284, 245, C.gold);
      /* DINO box */
      var dino = box(g, 470, 180, 200, 130, "#2b2113", C.orange, 10);
      TX(g, 570, 226, "DINO ViT-B/16", { "font-size": 19, "font-weight": 800, fill: C.orange, "text-anchor": "middle" });
      TX(g, 570, 254, "pretrained, self-distilled", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      var lb = arrowLine(g, 404, 245, 464, 245, C.orange);
      /* token strip */
      var toks = [];
      for (i = 0; i < 12; i++) toks.push(box(g, 470 + i * 18, 348, 14, 40, "#221c33", C.purple, 2));
      TX(g, 562, 412, "1025 tokens \u00d7 dim 768  (1024 patches + [CLS])", { "font-size": 14, fill: C.purple, "text-anchor": "middle" });
      var lc = arrowLine(g, 570, 314, 566, 342, C.purple);
      /* why DINO note */
      TX(g, 740, 200, "why DINO?", { "font-size": 14, "font-weight": 700, fill: C.ink });
      TX(g, 740, 224, "keeps the fine structural", { "font-size": 13.5, fill: C.sub });
      TX(g, 740, 244, "and texture detail that", { "font-size": 13.5, fill: C.sub });
      TX(g, 740, 264, "reconstruction needs \u2014", { "font-size": 13.5, fill: C.sub });
      TX(g, 740, 284, "more than ResNet or CLIP.", { "font-size": 13.5, fill: C.sub });
      var all = [ph, pg, dino];
      return { update: function (t) {
        var e = ease(t);
        revealLines([la, lb, lc], clamp(e * 2.2, 0, 1));
        fadeGroup(all, clamp(e * 2.6, 0, 1));
        for (i = 0; i < toks.length; i++) toks[i].setAttribute("opacity", clamp(e * 3 - i * 0.18, 0, 1));
      } };
    });

  /* ============ scene 3 — normalize the camera ============ */
  step("The camera's translation and FOV vary wildly across Objaverse and MVImgNet, so LRM normalizes the view direction " +
       "and field of view and feeds the camera through modulation. Table 8: PSNR on GSO climbs 15.3 \u2192 18.0 \u2192 19.0.",
    "Camera conditioning: normalize pose + FOV, inject via Modulated LayerNorm",
    function (g) {
      var i;
      /* three raw cameras */
      TX(g, 150, 140, "raw cameras", { "font-size": 14, "font-weight": 700, fill: C.red, "text-anchor": "middle" });
      for (i = 0; i < 3; i++) {
        var cx = 80 + i * 60, cy = 200 + (i % 2) * 18;
        var ang = [0.4, -0.5, 0.9][i];
        var cam = S("g", { transform: "translate(" + cx + "," + cy + ") rotate(" + (ang * 57) + ")" }, g);
        box(cam, -14, -10, 28, 20, "#241a20", C.red, 4);
        S("polygon", { points: "14,-6 26,0 14,6", fill: C.red }, cam);
      }
      /* arrow to normalized */
      var la = arrowLine(g, 268, 210, 330, 210, C.gold);
      TX(g, 299, 196, "normalize", { "font-size": 12.5, fill: C.gold, "text-anchor": "middle" });
      TX(g, 430, 140, "one canonical direction", { "font-size": 14, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      var cam2 = S("g", { transform: "translate(430,210)" }, g);
      box(cam2, -16, -12, 32, 24, "#12291f", C.teal, 4);
      S("polygon", { points: "16,-7 30,0 16,7", fill: C.teal }, cam2);
      /* ModLN equation */
      var eqBox = box(g, 560, 160, 340, 100, C.panel, C.line, 10);
      TX(g, 730, 196, "f \u2190 LN(f) \u00b7 (1 + \u03b3) + \u03b2", { "font-size": 22, "font-weight": 700, fill: C.ink, "text-anchor": "middle", "font-family": "Georgia,serif" });
      TX(g, 730, 228, "camera-conditioned \u03b3, \u03b2 from an MLP", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle" });
      TX(g, 730, 248, "rescale every LayerNorm in the decoder", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
      /* PSNR ablation bars (Table 8) */
      TX(g, 120, 316, "Table 8 \u2014 camera handling \u2192 PSNR (GSO)", { "font-size": 14, "font-weight": 700, fill: C.ink });
      var rows = [["raw", 15.3, C.red], ["random", 18.0, C.orange], ["normalized", 19.0, C.teal]];
      var bars = [];
      for (i = 0; i < 3; i++) {
        var w = rows[i][1] * 16;
        TX(g, 240, 351 + i * 40, rows[i][0], { "font-size": 13, fill: C.sub, "text-anchor": "end" });
        bars.push(box(g, 250, 334 + i * 40, w, 24, rows[i][2], rows[i][2], 4));
        TX(g, 262 + w, 351 + i * 40, rows[i][1].toFixed(1) + " dB", { "font-size": 13, "font-weight": 700, fill: C.ink });
      }
      var all = [cam2, eqBox];
      return { update: function (t) {
        var e = ease(t);
        reveal(la, clamp(e * 2.4 - 0.3, 0, 1));
        fadeGroup(all, clamp(e * 2.2, 0, 1));
        for (i = 0; i < bars.length; i++) {
          var target = rows[i][1] * 16;
          var cur = target * clamp(e * 2.4 - i * 0.35, 0, 1);
          bars[i].setAttribute("width", Math.max(1, cur));
        }
      } };
    });

  /* ============ scene 4 — paint the triplane ============ */
  step("A 16-layer transformer decoder cross-attends 3072 latent queries (3 planes \u00d7 32 \u00d7 32) against the image " +
       "tokens, then deconvolves the result to 3 \u00d7 64 \u00d7 64 \u00d7 80. The whole object now lives in one triplane.",
    "Decoder: image-to-triplane cross-attention \u2014 the object as 3 orthogonal feature planes",
    function (g) {
      var i;
      /* three iso planes */
      function triPlane(px, py, color, name) {
        var w = 120, h = 120, sk = 0.55;
        var pts = [
          [px, py], [px + w, py], [px + w + h * sk, py - h * sk], [px + h * sk, py - h * sk],
          [px, py], [px, py + h], [px + h * sk, py - h * sk + h], [px + w + h * sk, py - h * sk + h],
          [px + w, py], [px + w, py + h], [px, py + h]
        ].map(function (p) { return p.join(","); });
        S("polygon", { points: pts[0] + " " + pts[1] + " " + pts[2] + " " + pts[3], fill: color, "fill-opacity": 0.16, stroke: color, "stroke-width": 1.5 }, g);
        S("line", { x1: px, y1: py, x2: px, y2: py + h, stroke: color, "stroke-width": 1.5 }, g);
        S("line", { x1: px + w, y1: py, x2: px + w, y2: py + h, stroke: color, "stroke-width": 1.5 }, g);
        S("line", { x1: px, y1: py + h, x2: px + w, y2: py + h, stroke: color, "stroke-width": 1.5 }, g);
        S("line", { x1: px + w, y1: py + h, x2: px + w + h * sk, y2: py + h - h * sk, stroke: color, "stroke-width": 1.5 }, g);
        S("line", { x1: px, y1: py + h, x2: px + h * sk, y2: py + h - h * sk, stroke: color, "stroke-width": 1.5 }, g);
        S("line", { x1: px + w, y1: py + h, x2: px + w + h * sk, y2: py - h * sk + h, stroke: color, "stroke-width": 1.5 }, g);
        S("line", { x1: px + h * sk, y1: py - h * sk + h, x2: px + w + h * sk, y2: py - h * sk + h, stroke: color, "stroke-width": 1.5 }, g);
        TX(g, px + w / 2 + h * sk / 2, py + h + 26, name, { "font-size": 14, "font-weight": 700, fill: color, "text-anchor": "middle" });
      }
      /* image token strip on the left */
      var imgTok = box(g, 60, 150, 60, 180, "#221c33", C.purple, 6);
      TX(g, 90, 352, "image", { "font-size": 13, fill: C.purple, "text-anchor": "middle" });
      TX(g, 90, 370, "tokens", { "font-size": 13, fill: C.purple, "text-anchor": "middle" });
      /* cross-attention arrows */
      var arrows = [];
      arrows.push(arrowLine(g, 124, 200, 280, 230, C.purple));
      arrows.push(arrowLine(g, 124, 240, 470, 250, C.purple));
      arrows.push(arrowLine(g, 124, 280, 650, 265, C.purple));
      TX(g, 480, 178, "cross-attention \u00b7 3072 query tokens (3 \u00d7 32 \u00d7 32)", { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
      /* triplanes */
      triPlane(300, 260, C.teal, "XY");
      triPlane(490, 260, C.blue, "XZ");
      triPlane(680, 260, C.orange, "YZ");
      /* deconv note */
      var dec = box(g, 240, 420, 480, 52, C.panel, C.line, 10);
      TX(g, 480, 443, "deconv 3 \u00d7 64 \u00d7 64 \u00d7 80", { "font-size": 16, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      TX(g, 480, 463, "then a 10-layer NeRF MLP (dim 64) queries it \u2192 RGB + density", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      var all = [imgTok, dec];
      return { update: function (t) {
        var e = ease(t);
        revealLines(arrows, clamp(e * 2 - 0.3, 0, 1));
        fadeGroup(all, clamp(e * 2.4, 0, 1));
      } };
    });

  /* ============ scene 5 — training on ~1M objects ============ */
  step("Training is plain photometric supervision: render 4 random views, compare to ground truth with MSE + 2.0 \u00d7 LPIPS " +
       "(Eq. 6). The data: 730,648 Objaverse renders plus 220,219 MVImgNet video frames \u2014 about a million objects. " +
       "128 A100s, batch 1024, 30 epochs, roughly 3 days.",
    "No 3D supervision \u2014 just pixels: MSE + 2.0\u00d7LPIPS on 4 views, ~1M objects, ~3 days on 128 A100s",
    function (g) {
      var i;
      /* data mix */
      TX(g, 70, 148, "the data \u2014 ~1M objects", { "font-size": 15, "font-weight": 700, fill: C.ink });
      var b1 = box(g, 70, 168, 430, 40, "#12291f", C.teal, 6);
      TX(g, 84, 194, "730,648 Objaverse object renders", { "font-size": 15, fill: C.teal });
      var b2 = box(g, 70, 220, 430, 40, "#2b2113", C.orange, 6);
      TX(g, 84, 246, "220,219 MVImgNet real-video frames", { "font-size": 15, fill: C.orange });
      /* training config */
      var cfg = box(g, 560, 160, 340, 108, C.panel, C.line, 10);
      TX(g, 730, 190, "128 A100s \u00b7 batch 1024", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(g, 730, 216, "30 epochs \u00b7 ~3 days", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      TX(g, 730, 244, "no 3D labels anywhere", { "font-size": 14, fill: C.gold, "text-anchor": "middle" });
      /* 4 views + loss */
      TX(g, 70, 316, "one batch: 4 random views per object", { "font-size": 14, fill: C.sub });
      var views = [], los = [];
      for (i = 0; i < 4; i++) {
        views.push(box(g, 70 + i * 84, 336, 64, 64, "#1a2430", C.slate, 6));
        TX(g, 102 + i * 84, 374, "view " + (i + 1), { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" });
      }
      var lossBox = box(g, 440, 336, 460, 64, "#221c33", C.red, 10);
      TX(g, 670, 362, "loss = MSE(render, GT) + 2.0 \u00d7 LPIPS(render, GT)", { "font-size": 16, "font-weight": 700, fill: C.red, "text-anchor": "middle" });
      TX(g, 670, 388, "Eq. 6 \u2014 photometric only, backprop flows straight through NeRF", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      var la = arrowLine(g, 412, 368, 434, 368, C.red);
      /* punchline */
      TX(g, 480, 452, "With enough data and a big enough model, 3D reconstruction just becomes \u201cpredict the triplane.\u201d",
        { "font-size": 17, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      return { update: function (t) {
        var e = ease(t);
        fadeGroup([b1, b2, cfg], clamp(e * 2.2, 0, 1));
        for (i = 0; i < views.length; i++) views[i].setAttribute("opacity", clamp(e * 3 - i * 0.25, 0, 1));
        reveal(la, clamp(e * 2.4 - 0.8, 0, 1));
        lossBox.setAttribute("opacity", clamp(e * 2.6 - 0.9, 0, 1));
      } };
    });

  /* ============ scene 6 — headline result (Table 1) ============ */
  step("The payoff, Table 1 on Google Scanned Objects (100 objects, 20 reference views): LRM posts FID 31.44, CLIP-Sim " +
       "0.902, PSNR 19.60, LPIPS 0.163 and Chamfer 0.053 \u2014 beating every baseline, and running in under 5 seconds " +
       "per object on a single A100.",
    "GSO benchmark \u2014 LRM wins every metric; the fastest of all (Table 1)",
    function (g) {
      var i;
      /* PSNR bars (main) */
      TX(g, 70, 146, "PSNR (dB) \u2014 higher is better", { "font-size": 15, "font-weight": 700, fill: C.ink });
      var rows = [
        ["One-2-3-45", 12.42, C.slate],
        ["Shap-E", 14.36, C.slate],
        ["Point-E", 15.60, C.slate],
        ["LRM (ours)", 19.60, C.teal]
      ];
      var bars = [];
      for (i = 0; i < rows.length; i++) {
        var y = 164 + i * 42;
        TX(g, 168, y + 19, rows[i][0], { "font-size": 14, fill: rows[i][2], "text-anchor": "end", "font-weight": i === 3 ? 800 : 400 });
        bars.push(box(g, 180, y, rows[i][1] * 26, 26, rows[i][2], rows[i][2], 4));
      }
      var vals = [];
      for (i = 0; i < rows.length; i++) {
        vals.push(TX(g, 192 + rows[i][1] * 26, 164 + i * 42 + 19, rows[i][1].toFixed(2),
          { "font-size": 14, "font-weight": 700, fill: i === 3 ? C.teal : C.sub }));
      }
      /* FID / Chamfer side stats */
      TX(g, 760, 158, "FID", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      TX(g, 760, 182, "31.44", { "font-size": 20, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      TX(g, 760, 202, "vs 97.05 best", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" });
      TX(g, 760, 234, "baseline", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      TX(g, 760, 252, "(Shap-E)", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      S("line", { x1: 840, y1: 150, x2: 840, y2: 250, stroke: C.line, "stroke-width": 1 }, g);
      TX(g, 900, 158, "CLIP", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      TX(g, 900, 182, "0.902", { "font-size": 20, "font-weight": 800, fill: C.gold, "text-anchor": "middle" });
      TX(g, 900, 202, "vs 0.805 best", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" });
      TX(g, 900, 234, "baseline", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      TX(g, 900, 252, "(Shap-E)", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      /* speed badge */
      var badge = box(g, 230, 356, 500, 64, "#221c33", C.gold, 12);
      TX(g, 480, 382, "< 5 s per object \u2014 one A100", { "font-size": 20, "font-weight": 800, fill: C.gold, "text-anchor": "middle" });
      TX(g, 480, 406, "Point-E / Shap-E / One-2-3-45 all need per-scene optimization", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      /* punchline */
      TX(g, 480, 462, "One feed-forward transformer, better quality than optimization-based pipelines \u2014 in seconds.",
        { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      return { update: function (t) {
        var e = ease(t);
        for (i = 0; i < bars.length; i++) {
          var target = rows[i][1] * 26;
          bars[i].setAttribute("width", Math.max(1, target * clamp(e * 2.4 - i * 0.3, 0, 1)));
          vals[i].setAttribute("opacity", clamp(e * 2.6 - i * 0.3, 0, 1));
        }
        badge.setAttribute("opacity", clamp(e * 2.2 - 0.9, 0, 1));
      } };
    });

  /* ============ mount ============ */
  var DUR = 2800, HOLD = 500; /* ms per step, pause between steps */

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "LRM: one photo in, one mesh out", { "font-size": 31, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "A 500M-parameter transformer reconstructs 3D in a single pass — triplane, NeRF, and ~1M objects of training data.",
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
    var bPrev = btn("\u25c0 Prev", "pwa-nav", "Previous step");
    var bPlay = btn("Pause", "pwa-play", "Play / pause");
    var bNext = btn("Next \u25b6", "pwa-nav", "Next step");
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