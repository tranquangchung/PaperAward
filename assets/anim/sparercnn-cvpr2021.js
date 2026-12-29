/* Sparse R-CNN (CVPR 2021) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/sparercnn-cvpr2021.js"></script>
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
  /* deterministic PRNG so every visitor sees the same scene */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* shared mini "image" panel: dark rect + faint grid */
  function imagePanel(g, x, y, w, h) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 6, fill: "#16202b", stroke: C.line, "stroke-width": 1 }, g);
  }

  /* ============ scene 1 — dense anchors + NMS ============ */
  step("Classic detectors: score a dense anchor grid, then prune overlaps with NMS.",
    "Every anchor is scored and overlapping detections are discarded by NMS at inference time.",
    function (g) {
      imagePanel(g, 60, 140, 280, 210);
      /* dense anchor grid */
      var anchors = [], i, j, x0 = 70, y0 = 150, cell = 22, gap = 5;
      for (i = 0; i < 7; i++) for (j = 0; j < 10; j++)
        anchors.push(S("rect", { x: x0 + j * (cell + gap), y: y0 + i * (cell + gap), width: cell, height: cell + 4, fill: "none", stroke: C.grey, "stroke-width": 1, opacity: 0 }, g));
      TX(g, 200, 382, "score every anchor on the FPN  (H × W × k)", { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      /* arrow to NMS */
      var arr = S("line", { x1: 356, y1: 245, x2: 428, y2: 245, stroke: C.sub, "stroke-width": 2, opacity: 0 }, g);
      var head = S("polygon", { points: "428,238 444,245 428,252", fill: C.sub, opacity: 0 }, g);
      var nms = S("rect", { x: 452, y: 212, width: 92, height: 66, rx: 10, fill: "none", stroke: C.orange, "stroke-width": 2.5, opacity: 0 }, g);
      var nmsTx = TX(g, 498, 252, "NMS", { "font-size": 24, "font-weight": 800, fill: C.orange, "text-anchor": "middle", opacity: 0 });
      TX(g, 498, 302, "prunes duplicates", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var nmsSub = g.lastChild;
      /* right: duplicates fade, survivors remain */
      var dups = [
        S("rect", { x: 600, y: 180, width: 96, height: 120, fill: "none", stroke: C.red, "stroke-width": 2, opacity: 0 }, g),
        S("rect", { x: 618, y: 190, width: 96, height: 120, fill: "none", stroke: C.red, "stroke-width": 2, opacity: 0 }, g),
        S("rect", { x: 730, y: 220, width: 130, height: 80, fill: "none", stroke: C.red, "stroke-width": 2, opacity: 0 }, g)
      ];
      var surv = [
        S("rect", { x: 600, y: 180, width: 96, height: 120, fill: "none", stroke: C.teal, "stroke-width": 2.5, opacity: 0 }, g),
        S("rect", { x: 730, y: 220, width: 130, height: 80, fill: "none", stroke: C.teal, "stroke-width": 2.5, opacity: 0 }, g),
        S("rect", { x: 640, y: 300, width: 120, height: 44, fill: "none", stroke: C.teal, "stroke-width": 2.5, opacity: 0 }, g)
      ];
      TX(g, 730, 392, "only the survivors reach the output", { "font-size": 15, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var survTx = g.lastChild;
      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < anchors.length; i++)
            anchors[i].setAttribute("opacity", clamp(e * 4 - i * 0.06, 0, 1) * 0.8);
          var on = clamp(e * 3 - 1.0, 0, 1);
          arr.setAttribute("opacity", on); head.setAttribute("opacity", on);
          nms.setAttribute("opacity", on); nmsTx.setAttribute("opacity", on); nmsSub.setAttribute("opacity", on);
          var d = clamp(e * 3 - 1.2, 0, 1);
          for (i = 0; i < dups.length; i++) dups[i].setAttribute("opacity", d * 0.9);
          var s = clamp(e * 2.8 - 1.8, 0, 1);
          for (i = 0; i < surv.length; i++) surv[i].setAttribute("opacity", s);
          survTx.setAttribute("opacity", clamp(e * 3.2 - 2.2, 0, 1));
        }
      };
    });

  /* ============ scene 2 — proposals are learned parameters ============ */
  step("Sparse R-CNN: the proposals themselves are learned parameters — N = 100, d = 256.",
    "26,000 numbers replace the RPN + anchor machinery; they are trained by plain backpropagation.",
    function (g) {
      imagePanel(g, 60, 140, 280, 210);
      var rnd = mulberry32(20201112), i;
      var props = [];
      for (i = 0; i < 100; i++) {
        var w = 8 + rnd() * 14, h = 8 + rnd() * 14;
        props.push(S("rect", {
          x: 66 + rnd() * (268 - w), y: 146 + rnd() * (198 - h), width: w, height: h,
          fill: "none", stroke: C.teal, "stroke-width": 1.2, opacity: 0
        }, g));
      }
      TX(g, 200, 382, "N = 100 proposal boxes — fixed count, learned once", { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      TX(g, 420, 152, "the whole \u201Cproposal generator\u201D is:", { "font-size": 17, fill: C.sub });
      TX(g, 420, 196, "boxes:     100 × 4 = 400", { "font-size": 20, fill: C.ink, "font-family": "ui-monospace,monospace" });
      TX(g, 420, 230, "features:  100 × 256 = 25,600", { "font-size": 20, fill: C.ink, "font-family": "ui-monospace,monospace" });
      S("line", { x1: 420, y1: 252, x2: 900, y2: 252, stroke: C.line, "stroke-width": 1 }, g);
      var big = TX(g, 420, 312, "", { "font-size": 46, "font-weight": 800, fill: C.teal });
      TX(g, 420, 340, "proposal parameters in total", { "font-size": 15, fill: C.dim });
      var gone = TX(g, 420, 396, "✗ RPN    ✗ anchors    ✗ IoU heuristics", { "font-size": 19, "font-weight": 700, fill: C.red, opacity: 0 });
      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < props.length; i++)
            props[i].setAttribute("opacity", clamp(e * 3 - i * 0.024, 0, 1) * 0.75);
          big.textContent = fmt(lerp(0, 26000, clamp(e * 1.6 - 0.4, 0, 1)));
          gone.setAttribute("opacity", clamp(e * 2.2 - 1.2, 0, 1));
        }
      };
    });

  /* ============ scene 3 — six refinement stages ============ */
  step("Six refinement stages move the 100 sparse proposals onto the objects.",
    "Table 3: iterative refinement lifts 18.5 → 32.2 AP; dynamic heads add +10.1 → 42.3.",
    function (g) {
      imagePanel(g, 60, 140, 280, 210);
      /* ground-truth-style objects */
      var gt = [
        { x: 100, y: 180, w: 52, h: 100, c: C.teal, n: "person" },
        { x: 190, y: 242, w: 92, h: 58, c: C.blue, n: "vehicle" },
        { x: 250, y: 150, w: 60, h: 80, c: C.orange, n: "dog" }
      ];
      var i;
      for (i = 0; i < gt.length; i++)
        S("rect", { x: gt[i].x, y: gt[i].y, width: gt[i].w, height: gt[i].h, fill: "none", stroke: gt[i].c, "stroke-width": 1, "stroke-dasharray": "4 4", opacity: 0.55 }, g);
      /* moving proposals: each snaps during its own stage */
      var rnd = mulberry32(7), movers = [];
      for (i = 0; i < 15; i++) {
        var gi = i % 3, o = gt[gi];
        movers.push({
          el: S("rect", { x: 0, y: 0, width: 22, height: 22, fill: "none", stroke: C.teal, "stroke-width": 1.6, opacity: 0.9 }, g),
          sx: 66 + rnd() * 240, sy: 146 + rnd() * 180,
          tx: o.x + rnd() * (o.w - 22) * 0.8, ty: o.y + rnd() * (o.h - 22) * 0.8,
          stage: 1 + (i % 6)
        });
      }
      var stageTx = TX(g, 200, 128, "", { "font-size": 20, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
      /* AP ladder (Table 3) */
      TX(g, 420, 152, "AP on COCO val (Table 3):", { "font-size": 17, fill: C.sub });
      var rows = [
        { n: "sparse proposals only", v: 18.5, c: C.red, d: "" },
        { n: "+ iterative refinement", v: 32.2, c: C.orange, d: "+13.7" },
        { n: "+ dynamic interaction", v: 42.3, c: C.teal, d: "+10.1" }
      ];
      var bars = [], vals = [], lab = [];
      for (i = 0; i < rows.length; i++) {
        var y = 208 + i * 86;
        TX(g, 420, y, rows[i].n, { "font-size": 16, fill: C.ink });
        if (rows[i].d) TX(g, 880, y, rows[i].d, { "font-size": 16, "font-weight": 700, fill: rows[i].c, "text-anchor": "end" });
        S("rect", { x: 420, y: y + 10, width: 460, height: 24, rx: 4, fill: "#16202b" }, g);
        bars.push(S("rect", { x: 420, y: y + 10, width: 0, height: 24, rx: 4, fill: rows[i].c }, g));
        vals.push(TX(g, 892, y + 29, "0", { "font-size": 19, "font-weight": 800, fill: C.ink, "text-anchor": "end", opacity: 0 }));
      }
      TX(g, 420, 470, "each stage re-reads features with RoIAlign and moves every box", { "font-size": 14, fill: C.dim });
      return {
        update: function (t) {
          var e = ease(t), i;
          var stage = Math.min(6, Math.floor(e * 6) + 1);
          stageTx.textContent = "stage " + stage + " / 6";
          for (i = 0; i < movers.length; i++) {
            var m = movers[i], k = ease(clamp(e * 6 - (m.stage - 1), 0, 1));
            m.el.setAttribute("x", lerp(m.sx, m.tx, k));
            m.el.setAttribute("y", lerp(m.sy, m.ty, k));
            m.el.setAttribute("opacity", 0.35 + 0.55 * k);
          }
          for (i = 0; i < bars.length; i++) {
            var k2 = clamp(e * 3 - i * 0.6, 0, 1);
            bars[i].setAttribute("width", 460 * (rows[i].v / 45) * ease(k2));
            vals[i].setAttribute("opacity", k2);
            vals[i].textContent = (rows[i].v * ease(k2)).toFixed(1);
          }
        }
      };
    });

  /* ============ scene 4 — dynamic instance interaction ============ */
  step("Dynamic instance interaction: each proposal feature writes its own head's weights.",
    "Table 5: instance interaction adds +5.1 AP over static shared heads; self-attention adds +5.0.",
    function (g) {
      function column(cx, col, pName, tName, phase) {
        TX(g, cx, 132, pName, { "font-size": 16, "font-weight": 700, fill: col, "text-anchor": "middle" });
        var feats = [], i;
        for (i = 0; i < 8; i++)
          feats.push(S("rect", { x: cx - 84 + i * 22, y: 148, width: 16, height: 16, fill: col, opacity: 0 }, g));
        var ar1 = S("line", { x1: cx, y1: 172, x2: cx, y2: 200, stroke: C.sub, "stroke-width": 2, opacity: 0 }, g);
        var lin = S("rect", { x: cx - 78, y: 202, width: 156, height: 38, rx: 8, fill: "none", stroke: C.sub, "stroke-width": 1.6, opacity: 0 }, g);
        var linTx = TX(g, cx, 227, "Linear  W\u209A", { "font-size": 16, fill: C.ink, "text-anchor": "middle", opacity: 0 });
        var th = S("rect", { x: cx - 66, y: 262, width: 132, height: 32, rx: 8, fill: "none", stroke: col, "stroke-width": 2, opacity: 0 }, g);
        var thTx = TX(g, cx, 284, tName + "  (1×1 kernels)", { "font-size": 13, fill: col, "text-anchor": "middle", opacity: 0 });
        var ar2 = S("line", { x1: cx, y1: 296, x2: cx, y2: 318, stroke: C.sub, "stroke-width": 2, opacity: 0 }, g);
        var c1 = S("rect", { x: cx - 55, y: 320, width: 110, height: 34, rx: 8, fill: "none", stroke: C.ink, "stroke-width": 1.4, opacity: 0 }, g);
        var c1t = TX(g, cx, 342, "1×1 conv", { "font-size": 15, fill: C.ink, "text-anchor": "middle", opacity: 0 });
        var ar3 = S("line", { x1: cx, y1: 356, x2: cx, y2: 372, stroke: C.sub, "stroke-width": 2, opacity: 0 }, g);
        var rn = S("rect", { x: cx - 55, y: 374, width: 110, height: 30, rx: 8, fill: "none", stroke: C.dim, "stroke-width": 1.4, opacity: 0 }, g);
        var rnt = TX(g, cx, 394, "ReLU · Norm", { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 });
        var ar4 = S("line", { x1: cx, y1: 406, x2: cx, y2: 422, stroke: C.sub, "stroke-width": 2, opacity: 0 }, g);
        var c2 = S("rect", { x: cx - 55, y: 424, width: 110, height: 34, rx: 8, fill: "none", stroke: C.ink, "stroke-width": 1.4, opacity: 0 }, g);
        var c2t = TX(g, cx, 446, "1×1 conv", { "font-size": 15, fill: C.ink, "text-anchor": "middle", opacity: 0 });
        /* RoI feature grid feeding conv #1 */
        var roi = [];
        for (i = 0; i < 25; i++)
          roi.push(S("rect", { x: cx - 168 + (i % 5) * 9, y: 322 + Math.floor(i / 5) * 9, width: 7, height: 7, fill: C.grey, opacity: 0 }, g));
        var roiAr = S("line", { x1: cx - 116, y1: 337, x2: cx - 60, y2: 337, stroke: C.sub, "stroke-width": 1.6, opacity: 0 }, g);
        TX(g, cx - 145, 312, "RoI feat", { "font-size": 12, fill: C.dim, "text-anchor": "middle", opacity: 0 });
        var roiTx = g.lastChild;
        return { feats: feats, ar1: ar1, lin: lin, linTx: linTx, th: th, thTx: thTx, ar2: ar2, c1: c1, c1t: c1t, ar3: ar3, rn: rn, rnt: rnt, ar4: ar4, c2: c2, c2t: c2t, roi: roi, roiAr: roiAr, roiTx: roiTx, phase: phase };
      }
      var A = column(230, C.blue, "proposal: car", "θ₁", 0);
      var B = column(730, C.red, "proposal: person", "θ₂", 0.15);
      TX(g, 480, 150, "one shared Linear,", { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
      TX(g, 480, 174, "two different heads", { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
      var plus = TX(g, 480, 262, "+5.1 AP", { "font-size": 34, "font-weight": 800, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      TX(g, 480, 290, "vs static shared heads", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var plusSub = g.lastChild;
      var eq = TX(g, 480, 484, "θᵢ = Wₚ · pᵢ      F'ᵢ = ReLU(Norm(Fᵢ ⊗ θ¹ᵢ)) ⊗ θ²ᵢ", { "font-size": 16, fill: C.dim, "text-anchor": "middle", "font-family": "ui-monospace,monospace", opacity: 0 });
      function updCol(m, e) {
        var i, a;
        a = clamp(e * 4 - m.phase, 0, 1);
        for (i = 0; i < m.feats.length; i++) m.feats[i].setAttribute("opacity", clamp(a * 3 - i * 0.2, 0, 1) * 0.9);
        m.ar1.setAttribute("opacity", clamp(a * 3 - 0.6, 0, 1));
        m.lin.setAttribute("opacity", clamp(a * 3 - 0.8, 0, 1));
        m.linTx.setAttribute("opacity", clamp(a * 3 - 0.8, 0, 1));
        a = clamp(e * 4 - m.phase - 1, 0, 1);
        m.th.setAttribute("opacity", a); m.thTx.setAttribute("opacity", a);
        m.ar2.setAttribute("opacity", a);
        a = clamp(e * 4 - m.phase - 1.6, 0, 1);
        m.c1.setAttribute("opacity", a); m.c1t.setAttribute("opacity", a);
        m.ar3.setAttribute("opacity", a); m.rn.setAttribute("opacity", a); m.rnt.setAttribute("opacity", a);
        m.ar4.setAttribute("opacity", a); m.c2.setAttribute("opacity", a); m.c2t.setAttribute("opacity", a);
        for (i = 0; i < m.roi.length; i++) m.roi[i].setAttribute("opacity", clamp(a * 2, 0, 1) * 0.8);
        m.roiAr.setAttribute("opacity", a); m.roiTx.setAttribute("opacity", a);
      }
      return {
        update: function (t) {
          var e = ease(t);
          updCol(A, e); updCol(B, e);
          var last = clamp(e * 2.2 - 1.2, 0, 1);
          plus.setAttribute("opacity", last); plusSub.setAttribute("opacity", last);
          eq.setAttribute("opacity", clamp(e * 2.5 - 1.5, 0, 1));
        }
      };
    });

  /* ============ scene 5 — one-to-one Hungarian matching ============ */
  step("One-to-one Hungarian matching: every object is credited to exactly one proposal.",
    "Unmatched predictions get the no-object class — duplicates never win, so NMS is unnecessary.",
    function (g) {
      TX(g, 165, 132, "ground truth", { "font-size": 16, fill: C.teal, "text-anchor": "middle" });
      var gt = [
        { x: 100, y: 158, w: 120, h: 74, n: "person" },
        { x: 100, y: 262, w: 120, h: 74, n: "car" },
        { x: 100, y: 366, w: 120, h: 74, n: "dog" }
      ];
      var i;
      for (i = 0; i < gt.length; i++) {
        S("rect", { x: gt[i].x, y: gt[i].y, width: gt[i].w, height: gt[i].h, rx: 6, fill: "none", stroke: C.teal, "stroke-width": 2.2 }, g);
        TX(g, gt[i].x + gt[i].w / 2, gt[i].y + gt[i].h / 2 + 6, gt[i].n, { "font-size": 16, fill: C.teal, "text-anchor": "middle" });
      }
      /* 100 prediction cells */
      var cells = [], idx = [], rnd = mulberry32(100), i, j;
      for (i = 0; i < 10; i++) for (j = 0; j < 10; j++) idx.push({ i: i, j: j });
      var chosen = [17, 46, 71];
      for (i = 0; i < 100; i++) {
        var hit = chosen.indexOf(i) >= 0;
        cells.push(S("rect", {
          x: 560 + idx[i].j * 29, y: 150 + idx[i].i * 29, width: 22, height: 22, rx: 3,
          fill: hit ? C.teal : "none", stroke: hit ? C.teal : C.grey,
          "stroke-width": hit ? 2 : 1.2, opacity: 0
        }, g));
      }
      var capTx = TX(g, 705, 462, "the other 97 predictions become no-object", { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      /* matching lines */
      var lines = [];
      for (i = 0; i < 3; i++) {
        var c = chosen[i], gx = gt[i].x + gt[i].w, gy = gt[i].y + gt[i].h / 2;
        var px = 560 + idx[c].j * 29 + 11, py = 150 + idx[c].i * 29 + 11;
        var len = Math.sqrt((px - gx) * (px - gx) + (py - gy) * (py - gy));
        lines.push({
          el: S("line", { x1: gx, y1: gy, x2: px, y2: py, stroke: C.orange, "stroke-width": 2, "stroke-dasharray": len, "stroke-dashoffset": len }, g),
          len: len
        });
      }
      var m1 = TX(g, 390, 235, "exactly one", { "font-size": 18, "font-weight": 700, fill: C.orange, "text-anchor": "middle", opacity: 0 });
      var m2 = TX(g, 390, 259, "proposal per object", { "font-size": 18, "font-weight": 700, fill: C.orange, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < cells.length; i++)
            cells[i].setAttribute("opacity", clamp(e * 3 - i * 0.02, 0, 1) * (chosen.indexOf(i) >= 0 ? 1 : 0.6));
          for (i = 0; i < lines.length; i++) {
            var k = clamp(e * 2.8 - 1.0 - i * 0.3, 0, 1);
            lines[i].el.setAttribute("stroke-dashoffset", lines[i].len * (1 - ease(k)));
          }
          var m = clamp(e * 2.4 - 1.4, 0, 1);
          m1.setAttribute("opacity", m); m2.setAttribute("opacity", m);
          capTx.setAttribute("opacity", clamp(e * 2.2 - 1.2, 0, 1));
        }
      };
    });

  /* ============ scene 6 — headline results (Table 1) ============ */
  step("Headline: 45.0 AP with ResNet-50 — beating Faster R-CNN and DETR, with no NMS.",
    "Table 1, COCO val2017: 42.8 AP in 36 epochs (DETR needs 500); AP_s 26.7 vs DETR's 20.5.",
    function (g) {
      var callout = TX(g, 480, 124, "42.8 AP in 36 epochs — DETR-R50 needs 500 to reach 42.0", { "font-size": 20, "font-weight": 800, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      TX(g, 480, 152, "COCO val2017 · ResNet-50 backbones", { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      var models = [
        { n: "Faster R-CNN", ap: 40.2, meta: "36 ep · 26 FPS", c: C.grey },
        { n: "DETR", ap: 42.0, meta: "500 ep · 28 FPS", c: C.orange },
        { n: "Sparse R-CNN", ap: 42.8, meta: "36 ep · 23 FPS", c: C.teal },
        { n: "Sparse R-CNN*", ap: 45.0, meta: "36 ep (3x) · 22 FPS", c: C.teal }
      ];
      var base = 400, maxH = 210, sc = maxH / 45;
      var bars = [], vals = [];
      for (var i = 0; i < models.length; i++) {
        var cx = 150 + i * 210, m = models[i];
        S("rect", { x: cx - 60, y: base - maxH, width: 120, height: maxH, rx: 4, fill: "#16202b" }, g);
        bars.push(S("rect", { x: cx - 60, y: base, width: 120, height: 0, rx: 4, fill: m.c, opacity: i === 3 ? 1 : 0.85 }, g));
        vals.push(TX(g, cx, base - 12, "0", { "font-size": 28, "font-weight": 800, fill: C.ink, "text-anchor": "middle" }));
        TX(g, cx, base + 30, m.n, { "font-size": 16, "font-weight": 700, fill: i === 3 ? C.teal : C.ink, "text-anchor": "middle" });
        TX(g, cx, base + 52, m.meta, { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      }
      S("line", { x1: 70, y1: base, x2: 890, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < bars.length; i++) {
            var k = ease(clamp(e * 2.6 - i * 0.35, 0, 1)), h = models[i].ap * sc * k;
            bars[i].setAttribute("y", base - h);
            bars[i].setAttribute("height", h);
            vals[i].setAttribute("y", base - h - 10);
            vals[i].textContent = (models[i].ap * k).toFixed(1);
          }
          callout.setAttribute("opacity", clamp(e * 1.8 - 0.8, 0, 1));
        }
      };
    });

  /* ============ mount: scenes, controls, URL step ============ */
  function mount(el) {
    if (!el) return;
    var DUR = 2600, HOLD = 500;
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "How Sparse R-CNN detects without NMS", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "100 learned proposals refined by dynamic heads — one-to-one matching removes NMS.", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = [], apis = [], i;
    for (i = 0; i < STEPS.length; i++) {
      var gs = S("g", { display: "none" }, svg);
      scenes.push(gs);
      apis.push(STEPS[i].build(gs));
    }

    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    var st = document.createElement("style");
    st.textContent = ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;color:#e8eef4;background:#1c2530;border:1px solid #2c3947;border-radius:10px;cursor:pointer;font-family:inherit}" +
      ".pwa-ctl button:hover{background:#243040}" +
      ".pwa-nav{background:#3b82f6 !important;color:#ffffff !important;border-color:#3b82f6 !important}" +
      ".pwa-play{background:#2dd4bf !important;color:#04231c !important;border-color:#2dd4bf !important}";
    root.appendChild(st);
    var prevB = document.createElement("button"); prevB.textContent = "◀ Prev";
    var playB = document.createElement("button"); playB.textContent = "Pause"; playB.className = "pwa-play";
    var nextB = document.createElement("button"); nextB.textContent = "Next ▶"; nextB.className = "pwa-nav";
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da;";
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;";
    ctl.appendChild(prevB); ctl.appendChild(playB); ctl.appendChild(nextB); ctl.appendChild(capTx); ctl.appendChild(indTx);
    root.appendChild(ctl);

    var idx = 0, t = 0, playing = true, raf = 0, last = 0;
    var q = null;
    try { q = parseInt(new URLSearchParams(location.search).get("step"), 10); } catch (e) { q = null; }
    if (q && q >= 1 && q <= STEPS.length) { idx = q - 1; t = 1; playing = false; }
    var reduced = false;
    try { reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { }
    if (reduced) { t = 1; playing = false; }

    function render() {
      for (var i2 = 0; i2 < scenes.length; i2++) scenes[i2].setAttribute("display", i2 === idx ? "inline" : "none");
      apis[idx].update(clamp(t, 0, 1));
      footerTx.textContent = STEPS[idx].footer;
      capTx.textContent = STEPS[idx].caption;
      indTx.textContent = "step " + (idx + 1) + " / " + STEPS.length;
      playB.textContent = playing ? "Pause" : "Play";
    }
    function tick(now) {
      raf = requestAnimationFrame(tick);
      var dt = last ? now - last : 16; last = now;
      if (!playing) return;
      t += dt / DUR;
      if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % STEPS.length; }
      render();
    }
    prevB.addEventListener("click", function () { idx = (idx - 1 + STEPS.length) % STEPS.length; t = playing ? 0 : 1; render(); });
    nextB.addEventListener("click", function () { idx = (idx + 1) % STEPS.length; t = playing ? 0 : 1; render(); });
    playB.addEventListener("click", function () { playing = !playing; if (playing && t >= 1) t = 0; render(); });
    render();
    raf = requestAnimationFrame(tick);
    el._pwaDestroy = function () { cancelAnimationFrame(raf); root.remove(); };
  }

  window.PaperAnim = { mount: mount };
})();