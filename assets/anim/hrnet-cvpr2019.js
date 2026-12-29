/*
 * hrnet-cvpr2019.js - animated explainer for
 * "Deep High-Resolution Representation Learning for Human Pose Estimation"
 * Ke Sun, Bin Xiao, Dong Liu, Jingdong Wang - CVPR 2019 (arXiv:1902.09212)
 *
 * Usage: window.PaperAnim.mount(el) renders 6 steps inside el.
 * Append ?step=N to the page URL to render the final frame of step N.
 * Engine shared with the other PaperAward animations (S/TX/CARD/BAR helpers).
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
  function ph(t, a, b) { return ease(clamp((t - a) / (b - a), 0, 1)); }

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  /* arrow with a proper head */
  function ARR(parent, x1, y1, x2, y2, color, w) {
    var g = S("g", {}, parent);
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": w || 3, "stroke-linecap": "round" }, g);
    var ang = Math.atan2(y2 - y1, x2 - x1), L = 11, sp = 0.42;
    var p = [[x2, y2]];
    p.push([x2 - L * Math.cos(ang - sp), y2 - L * Math.sin(ang - sp)]);
    p.push([x2 - L * Math.cos(ang + sp), y2 + L * Math.sin(ang + sp) * -1]);
    var d = "M" + p[0][0].toFixed(1) + " " + p[0][1].toFixed(1) +
      " L" + p[1][0].toFixed(1) + " " + p[1][1].toFixed(1) +
      " L" + p[2][0].toFixed(1) + " " + p[2][1].toFixed(1) + " Z";
    S("path", { d: d, fill: color }, g);
    return g;
  }

  /* rounded card */
  function CARD(g, x, y, w, h, color) {
    return S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: "#131a22", stroke: color || C.line, "stroke-width": 1.5 }, g);
  }

  /* horizontal bar growing left to right */
  function BAR(g, x, y, wMax, h, color) {
    var r = S("rect", { x: x, y: y, width: 0, height: h, rx: 5, fill: color }, g);
    return {
      set: function (frac) { r.setAttribute("width", Math.max(0, wMax * frac).toFixed(1)); },
      el: r
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  /* ---- Scene 1: the multi-turn gap ---- */
  function op(el, v) { el.setAttribute("opacity", v.toFixed(3)); }
  /* ---- Scene 1: recovery vs preservation ---- */
  step(
    "Step 1: Pose heatmaps need exact pixels, but ResNet-style backbones shrink features 32x and upsample them back at the end. HRNet never drops the high resolution - it keeps it and fuses.",
    "Step 1 of 6 — the problem: recovering resolution loses precision",
    function (g) {
      var bad = S("g", {}, g);
      CARD(bad, 60, 110, 400, 168, C.red);
      TX(bad, 76, 134, "CONVENTIONAL BACKBONE", { "font-size": 12, fill: C.red });
      TX(bad, 76, 162, "256x192 -> /4 -> /8 -> /16 -> /32", { "font-size": 15.5, fill: C.ink });
      TX(bad, 76, 188, "then upsample to 'recover' detail", { "font-size": 15.5, fill: C.sub });
      TX(bad, 76, 218, "Recovery blurs exactly the spatial", { "font-size": 14, fill: C.sub });
      TX(bad, 76, 238, "precision a joint-localization heatmap needs.", { "font-size": 14, fill: C.sub });

      var good = S("g", {}, g);
      CARD(good, 500, 110, 400, 168, C.teal);
      TX(good, 516, 134, "HRNET: PRESERVE RESOLUTION", { "font-size": 12, fill: C.teal });
      TX(good, 516, 162, "high-resolution branch kept end-to-end", { "font-size": 15.5, fill: C.ink });
      TX(good, 516, 188, "low-resolution branches add semantics", { "font-size": 15.5, fill: C.sub });
      TX(good, 516, 218, "The two are fused repeatedly (8 times),", { "font-size": 14, fill: C.sub });
      TX(good, 516, 238, "so detail is enriched, never reconstructed.", { "font-size": 14, fill: C.sub });

      var note = S("g", {}, g);
      CARD(note, 60, 306, 840, 76, C.blue);
      TX(note, 76, 332, "WHY IT SHOWS UP MOST AT SMALL INPUTS", { "font-size": 12, fill: C.blue });
      TX(note, 76, 358, "HRNet beats SimpleBaseline by +6.3 AP at 128x96 but only +4.0 at 256x192 - and at 256x192", { "font-size": 15, fill: C.ink });
      TX(note, 76, 378, "it still beats SimpleBaseline at 384x288 (Figure 6).", { "font-size": 15, fill: C.ink });
      return {
        update: function (t) {
          op(bad, ph(t, 0.02, 0.2));
          op(good, ph(t, 0.26, 0.44));
          op(note, ph(t, 0.52, 0.72));
        }
      };
    }
  );

  /* ---- Scene 2: four stages, parallel subnetworks ---- */
  step(
    "Step 2: Four stages. Resolution halves and width doubles each stage; stages 2-4 keep 4 parallel subnetworks and hold 1 + 4 + 3 = 8 exchange blocks.",
    "Step 2 of 6 — architecture: 4 stages, 4 resolutions, 8 exchange blocks",
    function (g) {
      var stages = [
        { x: 70, label: "STAGE 1", sub: "4 residual units", blocks: "1 resolution" },
        { x: 290, label: "STAGE 2", sub: "1 exchange block", blocks: "4 resolutions" },
        { x: 510, label: "STAGE 3", sub: "4 exchange blocks", blocks: "4 resolutions" },
        { x: 730, label: "STAGE 4", sub: "3 exchange blocks", blocks: "4 resolutions" }
      ];
      var widths = [["32", "64", "128", "256"], ["32", "64", "128", "256"], ["32", "64", "128", "256"], ["32", "64", "128", "256"]];
      var stageGs = [];
      for (var s = 0; s < stages.length; s++) {
        var st = stages[s], grp = S("g", {}, g);
        stageGs.push(grp);
        TX(grp, st.x, 128, st.label, { "font-size": 12.5, "font-weight": 800, fill: C.ink });
        TX(grp, st.x, 148, st.sub, { "font-size": 13, fill: C.dim });
        if (s === 0) {
          var r1 = S("rect", { x: st.x, y: 164, width: 180, height: 120, rx: 8, fill: "#122621", stroke: C.teal, "stroke-width": 2 }, grp);
          TX(grp, st.x + 14, 200, "full resolution", { "font-size": 14, fill: C.teal });
          TX(grp, st.x + 14, 224, "width C = 32", { "font-size": 14, fill: C.ink });
        } else {
          var hs = [46, 30, 19, 12], ws = [180, 180, 180, 180], yy = 164;
          for (var r = 0; r < 4; r++) {
            var hh = hs[r] * 0.9 + 8;
            S("rect", { x: st.x, y: yy, width: ws[r], height: hh, rx: 5,
              fill: r === 0 ? "#122621" : "#131a22",
              stroke: r === 0 ? C.teal : C.grey, "stroke-width": r === 0 ? 2 : 1.5 }, grp);
            TX(grp, st.x + 8, yy + hh / 2 + 5, "w " + widths[s][r], { "font-size": 12, fill: r === 0 ? C.teal : C.sub });
            yy += hh + 7;
          }
        }
        if (s > 0) ARR(g, st.x - 34, 230, st.x - 8, 230, C.orange, 3);
      }
      var fusions = S("g", {}, g);
      CARD(fusions, 70, 330, 840, 62, C.orange);
      TX(fusions, 86, 356, "8 EXCHANGE BLOCKS ACROSS STAGES 2-4 (1 + 4 + 3) = 8 MULTI-SCALE FUSIONS", { "font-size": 13.5, "font-weight": 800, fill: C.orange });
      TX(fusions, 86, 380, "Each exchange block = 4 residual units; each unit runs two 3x3 convs at every resolution, then fuses.", { "font-size": 14.5, fill: C.ink });

      var rule = S("g", {}, g);
      TX(rule, 70, 432, "Design rule inherited from ResNet: per stage, resolution halves and width doubles.", { "font-size": 15.5, fill: C.sub });
      TX(rule, 70, 456, "W32 widths: 32 / 64 / 128 / 256.   W48 widths: 48 / 96 / 192 / 384.", { "font-size": 15.5, fill: C.sub });
      return {
        update: function (t) {
          for (var j = 0; j < stageGs.length; j++) {
            op(stageGs[j], ph(t, 0.02 + 0.1 * j, 0.14 + 0.1 * j));
          }
          op(fusions, ph(t, 0.52, 0.7));
          op(rule, ph(t, 0.72, 0.88));
        }
      };
    }
  );

  /* ---- Scene 3: the exchange unit ---- */
  step(
    "Step 3: One exchange unit. Every map is resampled to every other resolution and summed: down via strided 3x3 convs, up via nearest-neighbor + 1x1, identity when resolutions match.",
    "Step 3 of 6 — exchange unit: Y to the power k equals sum over i of a(X to the power i, k)",
    function (g) {
      var xs = [110, 80, 54, 36], ys = [180, 256, 314, 358];
      var inLbl = ["X^1", "X^2", "X^3", "X^4"];
      var left = S("g", {}, g);
      for (var i = 0; i < 4; i++) {
        var sz = xs[i];
        S("rect", { x: 80, y: ys[i] - sz / 2, width: sz, height: sz, rx: 4, fill: "#122621", stroke: i === 0 ? C.teal : C.grey, "stroke-width": i === 0 ? 2 : 1.5 }, left);
        TX(left, 205, ys[i] + 5, inLbl[i] + "  " + ["32ch", "64ch", "128ch", "256ch"][i], { "font-size": 13, fill: i === 0 ? C.teal : C.sub });
      }
      TX(left, 80, 112, "INPUTS (4 resolutions)", { "font-size": 11.5, fill: C.dim });

      var mid = S("g", {}, g);
      CARD(mid, 260, 136, 300, 240, C.orange);
      TX(mid, 276, 164, "EXCHANGE UNIT", { "font-size": 13, "font-weight": 800, fill: C.orange });
      TX(mid, 276, 202, "Y^k = SUM over i  a(X^i, k)", { "font-size": 23, "font-weight": 800, fill: C.ink });
      TX(mid, 276, 232, "a = resample map i to resolution k:", { "font-size": 14, fill: C.sub });
      TX(mid, 276, 256, "down: strided 3x3 conv (1 if 2x, 2 if 4x)", { "font-size": 13.5, fill: C.sub });
      TX(mid, 276, 278, "up: nearest-neighbor + 1x1 conv", { "font-size": 13.5, fill: C.sub });
      TX(mid, 276, 300, "same resolution: identity", { "font-size": 13.5, fill: C.sub });
      TX(mid, 276, 330, "outputs keep resolutions, widths,", { "font-size": 13, fill: C.dim });
      TX(mid, 276, 350, "and channel counts of the inputs", { "font-size": 13, fill: C.dim });

      var right = S("g", {}, g);
      for (var j = 0; j < 4; j++) {
        var sz2 = xs[j];
        S("rect", { x: 660, y: ys[j] - sz2 / 2, width: sz2, height: sz2, rx: 4, fill: "#122621", stroke: j === 0 ? C.teal : C.blue, "stroke-width": j === 0 ? 2 : 1.5 }, right);
        TX(right, 785, ys[j] + 5, "Y^" + (j + 1) + "  (fused)", { "font-size": 13, fill: j === 0 ? C.teal : C.blue });
      }
      TX(right, 660, 112, "OUTPUTS", { "font-size": 11.5, fill: C.dim });
      ARR(g, 225, 256, 252, 256, C.line, 3);
      ARR(g, 566, 256, 648, 256, C.line, 3);

      var note = S("g", {}, g);
      TX(note, 120, 424, "Every high-resolution cell now sees what the low-resolution maps understand -", { "font-size": 15, fill: C.ink });
      TX(note, 120, 446, "and this happens at every residual unit, 8 exchange blocks deep.", { "font-size": 15, fill: C.ink });
      return {
        update: function (t) {
          op(left, ph(t, 0.02, 0.18));
          op(mid, ph(t, 0.24, 0.44));
          op(right, ph(t, 0.5, 0.68));
          op(note, ph(t, 0.72, 0.9));
        }
      };
    }
  );

  /* ---- Scene 4: heatmaps and sub-pixel decoding ---- */
  step(
    "Step 4: Heatmaps come only from the final high-resolution map: MSE against 2D Gaussians (sigma = 1 px), flip-averaged at test, then decoded to sub-pixel accuracy with a quarter offset.",
    "Step 4 of 6 — output: sharp heatmaps, quarter-offset sub-pixel keypoints",
    function (g) {
      var hm = S("g", {}, g);
      CARD(hm, 60, 116, 260, 200, C.teal);
      TX(hm, 76, 140, "HIGH-RES HEATMAP", { "font-size": 12, fill: C.teal });
      for (var i = 0; i < 5; i++) {
        S("circle", { cx: 190, cy: 226, r: 8 + i * 9, fill: C.teal, opacity: (0.5 - i * 0.09).toFixed(2) }, hm);
      }
      S("line", { x1: 100, y1: 226, x2: 280, y2: 226, stroke: C.ink, "stroke-width": 1, "stroke-dasharray": "4 4" }, hm);
      S("line", { x1: 190, y1: 156, x2: 190, y2: 300, stroke: C.ink, "stroke-width": 1, "stroke-dasharray": "4 4" }, hm);
      TX(hm, 100, 300, "peak = joint (wrist)", { "font-size": 13, fill: C.ink });

      var tr = S("g", {}, g);
      CARD(tr, 350, 116, 260, 200, C.blue);
      TX(tr, 366, 140, "TRAIN / TEST", { "font-size": 12, fill: C.blue });
      TX(tr, 366, 168, "loss: MSE vs 2D Gaussian", { "font-size": 14.5, fill: C.ink });
      TX(tr, 366, 190, "centered on each keypoint,", { "font-size": 14, fill: C.sub });
      TX(tr, 366, 210, "standard deviation 1 pixel", { "font-size": 14, fill: C.sub });
      TX(tr, 366, 240, "test time: average the heatmap", { "font-size": 14.5, fill: C.ink });
      TX(tr, 366, 262, "of the original and flipped image", { "font-size": 14, fill: C.sub });
      TX(tr, 366, 292, "regressed only from the final", { "font-size": 14, fill: C.dim });
      TX(tr, 366, 312, "high-resolution map", { "font-size": 14, fill: C.dim });

      var dec = S("g", {}, g);
      CARD(dec, 640, 116, 260, 200, C.purple);
      TX(dec, 656, 140, "QUARTER-OFFSET DECODE", { "font-size": 12, fill: C.purple });
      for (var gx = 0; gx < 4; gx++) for (var gy = 0; gy < 3; gy++) {
        S("rect", { x: 676 + gx * 40, y: 170 + gy * 40, width: 38, height: 38, fill: "#131a22", stroke: C.line, "stroke-width": 1 }, dec);
      }
      S("circle", { cx: 775, cy: 229, r: 7, fill: C.purple }, dec);
      S("circle", { cx: 793, cy: 247, r: 4, fill: C.sub }, dec);
      ARR(dec, 779, 233, 789, 243, C.purple, 2);
      TX(dec, 656, 300, "max response + quarter pixel toward the", { "font-size": 13, fill: C.sub });
      TX(dec, 656, 318, "second-highest response = sub-pixel joint", { "font-size": 13, fill: C.sub });

      var note = S("g", {}, g);
      TX(note, 60, 366, "One backbone, one head: swap the head and the same network runs COCO detection (COCONut),", { "font-size": 15, fill: C.ink });
      TX(note, 60, 388, "multi-person pose tracking (PoseTrack), and plain ImageNet classification.", { "font-size": 15, fill: C.ink });
      return {
        update: function (t) {
          op(hm, ph(t, 0.02, 0.2));
          op(tr, ph(t, 0.26, 0.44));
          op(dec, ph(t, 0.5, 0.7));
          op(note, ph(t, 0.74, 0.9));
        }
      };
    }
  );

  /* ---- Scene 5: ablation - how much fusion? ---- */
  step(
    "Step 5: The ablation is the thesis: 1 fusion gives 70.8 AP, 3 give 71.9, the full 8-fusion HRNet gives 73.4 - and loading every subnetwork at full resolution early costs 0.9 AP.",
    "Step 5 of 6 — ablation: fusions 1 -> 3 -> 8 = 70.8 -> 71.9 -> 73.4 AP",
    function (g) {
      TX(g, 60, 126, "COCONUTS-VAL AP, 256x192, TRAINED FROM SCRATCH (TABLE 6)", { "font-size": 12, fill: C.dim });
      var rows = [
        ["(a) exchange at final block only  (1 fusion)", 70.8, C.grey],
        ["(b) + across-stage exchanges  (3 fusions)", 71.9, C.blue],
        ["(c) full HRNet-W32  (8 fusions)", 73.4, C.teal],
        ["all subnetworks at full res from the start", 72.5, C.orange]
      ];
      var base = 68, span = 6, wMax = 430;
      for (var i = 0; i < rows.length; i++) {
        var y = 148 + i * 46;
        TX(g, 60, y + 16, rows[i][0], { "font-size": 14.5, fill: C.ink });
        var b = BAR(g, 500, y, wMax, 16, rows[i][2]); b.set(0);
        var v = TX(g, 512 + wMax * ((rows[i][1] - base) / span), y + 16, String(rows[i][1]), { "font-size": 14, "font-weight": 800, fill: rows[i][2] });
        rows[i].b = b; rows[i].v = v;
      }
      TX(g, 500, 350, "(bars start at 68 AP so differences are visible)", { "font-size": 12.5, fill: C.dim });

      var take = S("g", {}, g);
      CARD(take, 60, 378, 840, 78, C.teal);
      TX(take, 76, 404, "TAKEAWAYS", { "font-size": 12, fill: C.teal });
      TX(take, 76, 428, "Repeated fusion is the lever (+2.6 AP from 1 to 8 fusions); low-level features from low-resolution branches", { "font-size": 14.5, fill: C.ink });
      TX(take, 76, 448, "are not useful, so resolution should drop gradually, not all at once.", { "font-size": 14.5, fill: C.ink });
      return {
        update: function (t) {
          for (var i = 0; i < rows.length; i++) {
            var f = ph(t, 0.04 + 0.12 * i, 0.2 + 0.12 * i);
            rows[i].b.set(f * (rows[i][1] - base) / span);
            rows[i].v.setAttribute("opacity", f.toFixed(3));
          }
          op(take, ph(t, 0.66, 0.86));
        }
      };
    }
  );

  /* ---- Scene 6: results ---- */
  step(
    "Step 6: Results: 73.4 AP val at 256x192 rising to 76.3 at 384x288; 75.5 AP test-dev with HRNet-W48 (77.0 with extra data) - the CVPR 2019 top-down record.",
    "Step 6 of 6 — results: COCO 75.5 AP test-dev, plus MPII and PoseTrack wins",
    function (g) {
      TX(g, 60, 126, "COCO KEYPOINT AP (TABLES 1-2)", { "font-size": 12, fill: C.dim });
      var rows = [
        ["W32 @ 256x192 (val)", 73.4, C.teal],
        ["W32 @ 384x288 (val)", 75.8, C.teal],
        ["W48 @ 384x288 (val)", 76.3, C.blue],
        ["W48 (test-dev)", 75.5, C.blue],
        ["W48 + AI Challenger data (test-dev)", 77.0, C.purple]
      ];
      var base = 70, span = 8, wMax = 380;
      for (var i = 0; i < rows.length; i++) {
        var y = 144 + i * 40;
        TX(g, 60, y + 15, rows[i][0], { "font-size": 14, fill: C.ink });
        var b = BAR(g, 420, y, wMax, 14, rows[i][2]); b.set(0);
        var v = TX(g, 432 + wMax * ((rows[i][1] - base) / span), y + 14, String(rows[i][1]), { "font-size": 13.5, "font-weight": 800, fill: rows[i][2] });
        rows[i].b = b; rows[i].v = v;
      }
      TX(g, 420, 352, "(bars start at 70 AP)", { "font-size": 12, fill: C.dim });

      var more = S("g", {}, g);
      CARD(more, 60, 380, 840, 84, C.orange);
      TX(more, 76, 406, "SAME BACKBONE, OTHER BENCHMARKS", { "font-size": 12, fill: C.orange });
      TX(more, 76, 430, "MPII val: 90.8 PCKh@0.5 (six-scale).   PoseTrack 2017: 74.9 mAP / 57.9 MOTA on test, 77.3 mAP on val.", { "font-size": 14.5, fill: C.ink });
      TX(more, 76, 452, "ImageNet classification from scratch: 22.1% top-1 error (W48) - the design is not pose-specific.", { "font-size": 14.5, fill: C.ink });
      return {
        update: function (t) {
          for (var i = 0; i < rows.length; i++) {
            var f = ph(t, 0.03 + 0.09 * i, 0.18 + 0.09 * i);
            rows[i].b.set(f * (rows[i][1] - base) / span);
            rows[i].v.setAttribute("opacity", f.toFixed(3));
          }
          op(more, ph(t, 0.6, 0.8));
        }
      };
    }
  );  var DUR = 2600, HOLD = 500; /* ms per step, pause between steps */

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
  TX(svg, 40, 54, "HRNet: never drop the resolution", {"font-size": 33, "font-weight": 800, fill: C.ink});
  TX(svg, 40, 84, "Multi-resolution parallel subnetworks + repeated fusion for human pose estimation (CVPR 2019)", {"font-size": 17, fill: C.sub});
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