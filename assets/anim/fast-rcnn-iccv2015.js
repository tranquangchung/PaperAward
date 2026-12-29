/* Fast R-CNN — Rich feature hierarchies for accurate object detection and semantic segmentation (ICCV 2015, arXiv 1504.08083).
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/fast-rcnn-iccv2015.js"></script>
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
  function seg(t, a, b) { return ease((t - a) / (b - a)); }

  /* ---------- palette (dark card, same family as FCN) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#c084fc", gold: "#facc15", slate: "#94a3b8"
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
  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": 34, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; },
      hide: function (v) { for (var i = 0; i < bigs.length; i++) bigs[i].setAttribute("opacity", v); }
    };
  }
  /* a coarse feature grid: n×n cells */
  function grid(parent, x, y, size, n, cell, fill, stroke) {
    var g = S("g", null, parent), i, j;
    for (i = 0; i < n; i++) for (j = 0; j < n; j++) {
      S("rect", {
        x: x + j * cell, y: y + i * cell, width: cell - 1, height: cell - 1,
        fill: fill, stroke: stroke, "stroke-width": 0.5
      }, g);
    }
    return g;
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ============ scene 1 — R-CNN's cost: one conv pass per crop ============ */
  step("R-CNN warps ~2000 proposals, runs a full conv forward pass on each crop alone, caches the features " +
       "to disk, then trains SVMs and a regressor on top. Every crop pays for its own convnet.",
    "~2000 crops × own conv pass · features on disk · 3-stage pipeline",
    function (g) {
      TX(g, 60, 136, "R-CNN (2014): every proposal pays for its own convnet", { "font-size": 18, "font-weight": 700, fill: C.ink });
      box(g, 60, 160, 200, 130, "#1a2430", C.slate);
      S("rect", { x: 80, y: 180, width: 62, height: 42, fill: "none", stroke: C.orange, "stroke-width": 1.5 }, g);
      S("rect", { x: 152, y: 192, width: 48, height: 58, fill: "none", stroke: C.teal, "stroke-width": 1.5 }, g);
      S("rect", { x: 96, y: 236, width: 74, height: 40, fill: "none", stroke: C.blue, "stroke-width": 1.5 }, g);
      TX(g, 160, 312, "image + ~2000 proposals", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      var a1 = arrowLine(g, 268, 225, 338, 225, C.orange);
      box(g, 342, 165, 250, 120, "#1a2430", C.orange);
      TX(g, 467, 205, "conv forward ×2000", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(g, 467, 230, "each crop re-run alone", { "font-size": 13, fill: C.red, "text-anchor": "middle" });
      TX(g, 467, 252, "no sharing between crops", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      var a2 = arrowLine(g, 596, 225, 656, 225, C.slate);
      box(g, 660, 150, 252, 44, "#1a2430", C.slate);
      TX(g, 786, 177, "features → disk (100s of GB)", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      box(g, 660, 206, 252, 40, "#1a2430", C.blue);
      TX(g, 786, 231, "train SVM classifiers", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      box(g, 660, 258, 252, 40, "#1a2430", C.purple);
      TX(g, 786, 283, "train bbox regressor", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      var ban = box(g, 60, 350, 852, 64, "#2a1c22", C.red);
      var b1 = TX(g, 486, 378, "47 sec per image  ·  multi-stage training  ·  features cached on disk", { "font-size": 18, "font-weight": 800, fill: C.red, "text-anchor": "middle" });
      var b2 = TX(g, 486, 400, "VGG16 on VOC07 test — SVMs and box regressors never update the conv layers", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      return {
        update: function (t) {
          reveal(a1, seg(t, 0.05, 0.25)); reveal(a2, seg(t, 0.3, 0.5));
          var e = seg(t, 0.55, 0.8);
          ban.setAttribute("opacity", e); b1.setAttribute("opacity", e); b2.setAttribute("opacity", e);
        }
      };
    });

  /* ============ scene 2 — the Fast R-CNN architecture ============ */
  step("Fast R-CNN's fix: run the conv layers ONCE on the whole image; each proposal is pooled out of the shared " +
       "feature map by a RoI pooling layer, then FC layers branch into a softmax over K+1 classes and box offsets.",
    "one conv pass per image · RoI pooling per proposal · two sibling heads",
    function (g) {
      TX(g, 60, 136, "Fast R-CNN: one network, two inputs — an image and a list of RoIs", { "font-size": 18, "font-weight": 700, fill: C.ink });
      box(g, 40, 170, 128, 88, "#1a2430", C.slate);
      TX(g, 104, 210, "image", { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
      TX(g, 104, 230, "+ RoI list", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
      var a1 = arrowLine(g, 172, 214, 210, 214, C.teal);
      var i, xs = [214, 282, 350, 418, 486], names = ["conv1", "conv2", "conv3", "conv4", "conv5"];
      var hull = S("rect", { x: 206, y: 162, width: 348, height: 104, rx: 8, fill: "none", stroke: C.teal, "stroke-width": 1.5 }, g);
      for (i = 0; i < 5; i++) {
        box(g, xs[i], 186, 58, 56, "#14231d", C.teal);
        TX(g, xs[i] + 29, 219, names[i], { "font-size": 13, fill: C.teal, "text-anchor": "middle" });
      }
      var note = TX(g, 380, 292, "shared conv layers — computed ONCE per image", { "font-size": 14, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      var a2 = arrowLine(g, 558, 214, 598, 214, C.blue);
      grid(g, 602, 179, 0, 7, 10, "#14231d", C.line);
      S("rect", { x: 622, y: 199, width: 40, height: 30, fill: "none", stroke: C.gold, "stroke-width": 2 }, g);
      TX(g, 637, 268, "conv map", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      var a3 = arrowLine(g, 678, 214, 714, 214, C.purple);
      box(g, 718, 184, 78, 60, "#1a2430", C.purple);
      TX(g, 757, 208, "RoI", { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
      TX(g, 757, 228, "pool", { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
      var a4 = arrowLine(g, 800, 214, 828, 214, C.orange);
      box(g, 832, 188, 52, 52, "#1a2430", C.orange);
      TX(g, 858, 219, "FC", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      var a5 = arrowLine(g, 862, 184, 872, 156, C.red);
      var a6 = arrowLine(g, 862, 244, 872, 272, C.gold);
      box(g, 876, 128, 74, 52, "#1a2430", C.red);
      TX(g, 913, 150, "softmax", { "font-size": 13, fill: C.ink, "text-anchor": "middle" });
      TX(g, 913, 168, "K+1", { "font-size": 12, fill: C.red, "text-anchor": "middle" });
      box(g, 876, 252, 74, 52, "#1a2430", C.gold);
      TX(g, 913, 274, "bbox", { "font-size": 13, fill: C.ink, "text-anchor": "middle" });
      TX(g, 913, 292, "4/class", { "font-size": 12, fill: C.gold, "text-anchor": "middle" });
      var chips = ["features never touch disk", "one joint multi-task loss", "all conv layers fine-tuned"];
      var cx = 60, cw;
      for (i = 0; i < chips.length; i++) {
        cw = 24 + chips[i].length * 7.6;
        box(g, cx, 340, cw, 40, "#1a2430", C.slate);
        TX(g, cx + cw / 2, 365, chips[i], { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
        cx += cw + 16;
      }
      var tail = TX(g, 60, 420, "Roi = (r, c, h, w); every proposal reads the same shared map — 0.32 s per image at test", { "font-size": 14, fill: C.dim });
      return {
        update: function (t) {
          reveal(a1, seg(t, 0.05, 0.2)); reveal(a2, seg(t, 0.2, 0.35)); reveal(a3, seg(t, 0.35, 0.5));
          reveal(a4, seg(t, 0.5, 0.62)); reveal(a5, seg(t, 0.62, 0.72)); reveal(a6, seg(t, 0.62, 0.72));
          var e = seg(t, 0.75, 0.9);
          note.setAttribute("opacity", e); tail.setAttribute("opacity", e);
        }
      };
    });

  /* ============ scene 3 — RoI max-pooling up close ============ */
  step("RoI max-pooling: divide the window's feature region into a 7×7 grid of sub-windows and take the max of each — " +
       "any proposal size, one fixed output. Gradients flow back only through the argmax cell that won each max.",
    "h×w window → 7×7 fixed map · backprop through the argmax only",
    function (g) {
      TX(g, 60, 136, "RoI max-pooling: any window in, fixed 7×7 out", { "font-size": 18, "font-weight": 700, fill: C.ink });
      grid(g, 60, 160, 0, 12, 15, "#1a2430", C.line);
      S("rect", { x: 105, y: 205, width: 120, height: 120, fill: "none", stroke: C.gold, "stroke-width": 2.5 }, g);
      TX(g, 165, 350, "proposal window (h×w)", { "font-size": 13, fill: C.gold, "text-anchor": "middle" });
      TX(g, 165, 372, "conv feature map", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      var a1 = arrowLine(g, 240, 260, 420, 260, C.purple);
      var alab = TX(g, 330, 244, "max per sub-window", { "font-size": 13, fill: C.purple, "text-anchor": "middle" });
      grid(g, 430, 190, 0, 7, 18, "#1a2430", C.line);
      var cells = [], i, j, x0 = 430, y0 = 190, cell = 18;
      for (i = 0; i < 7; i++) for (j = 0; j < 7; j++) {
        cells.push(S("rect", {
          x: x0 + j * cell, y: y0 + i * cell, width: cell - 1, height: cell - 1,
          fill: C.teal, opacity: 0, stroke: "none"
        }, g));
      }
      TX(g, 502, 350, "fixed 7×7 output", { "font-size": 13, fill: C.teal, "text-anchor": "middle" });
      var t1 = TX(g, 60, 410, "each output cell = max over its (h/7)×(w/7) sub-window — SPP with one pyramid level", { "font-size": 14, fill: C.sub });
      var t2 = TX(g, 60, 438, "backward: each gradient goes only through the argmax input — this is what lets conv layers fine-tune", { "font-size": 14, fill: C.sub });
      return {
        update: function (t) {
          reveal(a1, seg(t, 0.05, 0.25));
          alab.setAttribute("opacity", seg(t, 0.1, 0.3));
          for (var k = 0; k < cells.length; k++) {
            cells[k].setAttribute("opacity", 0.25 + 0.6 * seg(t, 0.25 + (k % 7) * 0.03, 0.4 + (k % 7) * 0.03));
          }
          t1.setAttribute("opacity", seg(t, 0.6, 0.8));
          t2.setAttribute("opacity", seg(t, 0.75, 0.95));
        }
      };
    });
  /* ============ scene 4 — multi-task loss + hierarchical sampling ============ */
  step("One joint loss trains everything at once: class log loss plus smooth-L1 box regression gated to foreground " +
       "RoIs. Mini-batches sample 2 images × 64 RoIs, so RoIs from one image share all forward/backward work.",
    "L = L_cls + λ[u≥1]·L_loc · N=2 images × 64 RoIs · 64× faster sampling",
    function (g) {
      TX(g, 60, 136, "Training: one multi-task loss, hierarchical mini-batches", { "font-size": 18, "font-weight": 700, fill: C.ink });
      box(g, 60, 160, 460, 92, "#1a2430", C.teal);
      TX(g, 290, 198, "L(p, u, tᵘ) = L_cls(p, u) + λ·[u ≥ 1]·L_loc(tᵘ, v)", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(g, 290, 228, "λ = 1 — class log loss + smooth-L1 box loss on foreground", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      TX(g, 560, 152, "RoI sampling per mini-batch", { "font-size": 14, fill: C.sub });
      box(g, 560, 160, 96, 64, "#1a2430", C.slate);
      S("rect", { x: 572, y: 172, width: 28, height: 20, fill: "none", stroke: C.teal, "stroke-width": 1.5 }, g);
      S("rect", { x: 610, y: 190, width: 32, height: 24, fill: "none", stroke: C.gold, "stroke-width": 1.5 }, g);
      TX(g, 608, 244, "image 1", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      box(g, 676, 160, 96, 64, "#1a2430", C.slate);
      S("rect", { x: 688, y: 174, width: 24, height: 22, fill: "none", stroke: C.gold, "stroke-width": 1.5 }, g);
      S("rect", { x: 724, y: 168, width: 34, height: 22, fill: "none", stroke: C.teal, "stroke-width": 1.5 }, g);
      TX(g, 724, 244, "image 2", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      var a1 = arrowLine(g, 608, 230, 806, 232, C.purple);
      var a2 = arrowLine(g, 742, 230, 808, 220, C.purple);
      box(g, 812, 160, 112, 72, "#1a2430", C.purple);
      TX(g, 868, 190, "N=2 × 64", { "font-size": 16, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
      TX(g, 868, 212, "RoIs / batch", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      var chips = [
        { s: "25% foreground — IoU ≥ 0.5", c: C.teal },
        { s: "75% background — max IoU ∈ [0.1, 0.5)", c: C.slate },
        { s: "horizontal flip p = 0.5", c: C.slate }
      ];
      var cx = 60, cw, i;
      for (i = 0; i < chips.length; i++) {
        cw = 24 + chips[i].s.length * 7.6;
        box(g, cx, 296, cw, 40, "#1a2430", chips[i].c);
        TX(g, cx + cw / 2, 321, chips[i].s, { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
        cx += cw + 16;
      }
      var line = TX(g, 60, 380, "RoIs of the same image share forward+backward computation", { "font-size": 14, fill: C.sub });
      var big = TX(g, 800, 440, "64×", { "font-size": 36, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      var lab = TX(g, 800, 466, "faster RoI sampling", { "font-size": 14, "text-anchor": "middle", fill: C.dim });
      return {
        update: function (t) {
          reveal(a1, seg(t, 0.05, 0.2)); reveal(a2, seg(t, 0.15, 0.3));
          line.setAttribute("opacity", seg(t, 0.35, 0.55));
          big.setAttribute("opacity", seg(t, 0.5, 0.65));
          lab.setAttribute("opacity", seg(t, 0.55, 0.7));
        }
      };
    });

  /* ============ scene 5 — the speed and accuracy payoff ============ */
  step("Shared conv turns detection around: 9× faster training, 47 s to 0.32 s per test image, and accuracy goes UP — " +
       "66.9 mAP on VOC07 vs 66.0 for R-CNN — because one joint loss trains everything, including the conv layers.",
    "9× faster training · 146× faster test · mAP 66.9 — accuracy and speed together",
    function (g) {
      TX(g, 60, 136, "Speed & accuracy: the shared-conv payoff", { "font-size": 18, "font-weight": 700, fill: C.ink });
      var data = [
        { n: "R-CNN", v: 47.0, l: "47.0 s", c: C.red }, { n: "SPPnet", v: 2.3, l: "2.3 s", c: C.slate },
        { n: "Fast R-CNN", v: 0.32, l: "0.32 s", c: C.teal }, { n: "+ SVD", v: 0.22, l: "0.22 s", c: C.gold }
      ];
      var base = 400, bx, i, bars = [], labs = [], vals = [];
      for (i = 0; i < 4; i++) {
        bx = 100 + i * 140;
        bars.push(S("rect", { x: bx, y: base, width: 92, height: 0, rx: 4, fill: data[i].c }, g));
        labs.push(TX(g, bx + 46, 424, data[i].n, { "font-size": 14, fill: C.sub, "text-anchor": "middle" }));
        vals.push(TX(g, bx + 46, 380, data[i].l, { "font-size": 16, "font-weight": 800, fill: data[i].c, "text-anchor": "middle", opacity: 0 }));
      }
      TX(g, 100, 452, "seconds per image, VOC07 test (square-root bar scale) — Table 4", { "font-size": 12, fill: C.dim });
      box(g, 680, 160, 232, 190, "#1a2430", C.teal);
      var rows = [
        ["9×", "faster training"], ["146×", "faster test"], ["213×", "faster with SVD"], ["66.9", "mAP VOC07 (> R-CNN 66.0)"]
      ];
      var r, ry = 196;
      for (r = 0; r < rows.length; r++) {
        TX(g, 700, ry, rows[r][0], { "font-size": 21, "font-weight": 800, fill: C.teal });
        TX(g, 762, ry, rows[r][1], { "font-size": 13, fill: C.sub });
        ry += 42;
      }
      var note = TX(g, 680, 380, "no features on disk · no SVM stage", { "font-size": 13, fill: C.dim });
      return {
        update: function (t) {
          for (var k = 0; k < 4; k++) {
            var e = seg(t, 0.1 + k * 0.12, 0.3 + k * 0.12);
            var h = 250 * Math.sqrt(data[k].v / 47.0);
            if (h < 10) h = 10;
            bars[k].setAttribute("height", h * e);
            bars[k].setAttribute("y", base - h * e);
            if (h > 60) {
              vals[k].setAttribute("y", base - h + 26);
              vals[k].setAttribute("fill", C.bg);
            } else {
              vals[k].setAttribute("y", base - h - 10);
            }
            vals[k].setAttribute("opacity", e);
          }
          note.setAttribute("opacity", seg(t, 0.7, 0.9));
        }
      };
    });

  /* ============ scene 6 — headline ============ */
  step("Fast R-CNN: shared conv + RoI pooling + one multi-task loss made detection fast AND accurate — the template " +
       "Faster R-CNN finished by learning the proposals themselves.",
    "One conv pass · every proposal · one joint loss",
    function (g) {
      var big = TX(g, 480, 190, "One conv pass. Every proposal. One joint loss.", { "font-size": 30, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
      var sub = TX(g, 480, 236, "Fast R-CNN = classification net + RoI pooling + multi-task training", { "font-size": 17, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      var chips = ["shared conv", "RoI pooling", "backprop through max", "hierarchical sampling", "truncated SVD"];
      var cx = 480 - 435, cw, i;
      for (i = 0; i < chips.length; i++) {
        cw = 24 + chips[i].length * 8.2;
        box(g, cx, 280, cw, 42, "#1a2430", C.slate);
        TX(g, cx + cw / 2, 306, chips[i], { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
        cx += cw + 16;
      }
      var nums = [
        { x: 220, v: "0.32 s / image", c: C.teal }, { x: 480, v: "146× faster", c: C.orange }, { x: 740, v: "66.9 mAP", c: C.gold }
      ];
      for (i = 0; i < nums.length; i++) {
        TX(g, nums[i].x, 392, nums[i].v, { "font-size": 26, "font-weight": 800, fill: nums[i].c, "text-anchor": "middle" });
      }
      var tail = TX(g, 480, 440, "next: Faster R-CNN replaces Selective Search with a learned region proposal network", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      return {
        update: function (t) {
          var e = seg(t, 0.05, 0.3);
          big.setAttribute("opacity", e); sub.setAttribute("opacity", seg(t, 0.25, 0.5));
          tail.setAttribute("opacity", seg(t, 0.6, 0.85));
        }
      };
    });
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
    TX(svg, 40, 54, "Fast R-CNN: shared conv + RoI pooling + one joint loss", { "font-size": 27, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "R-CNN's 2000 per-crop conv passes collapse into one pass per image — detection gets fast AND accurate.",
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