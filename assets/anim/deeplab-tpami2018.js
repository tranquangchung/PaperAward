/* deeplab-tpami2018 — animated explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/fastspeech-neurips2019.js.
 * Usage: <script src="assets/anim/deeplab-tpami2018.js"></script>
 *        PaperAnim.mount(document.getElementById('stage'));
 * Optional: ?step=N (1-based) opens paused on that step.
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

  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ============ scene 1 — the dense-prediction dilemma ============ */
  step("Step 1 — segmentation needs fine detail AND global context. FCN keeps detail by dropping downsampling, but then every pixel sees too little.",
    "FCN drops downsampling for resolution but loses context; atrous conv keeps both (Fig. 1, Fig. 3).",
    function (g) {
      var i, r, c, a = [], rnd = mulberry32(5);
      /* left: FCN-style pipeline */
      a.push(S("rect", { x: 60, y: 116, width: 400, height: 200, rx: 10, fill: "rgba(244,88,122,0.05)", stroke: C.red, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 80, 144, "FCN: REMOVE DOWNSAMPLING", { "font-size": 14, fill: C.red, opacity: 0 }));
      for (i = 0; i < 6; i++) {
        var w = 96 - i * 14;
        a.push(S("rect", { x: 84 + i * 62, y: 168, width: 40, height: w, rx: 4, fill: "rgba(90,167,240,0.15)", stroke: C.blue, "stroke-width": 1.2, opacity: 0 }, g));
      }
      a.push(TX(g, 84, 250, "down 32x -> drop layers -> upsample", { "font-size": 13.5, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 84, 272, "fine output, but tiny receptive field:", { "font-size": 13.5, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 84, 292, "coarse context disappears with it", { "font-size": 13.5, fill: C.red, opacity: 0 }));
      /* right: atrous keeps both */
      a.push(S("rect", { x: 500, y: 116, width: 400, height: 200, rx: 10, fill: "rgba(45,212,167,0.06)", stroke: C.teal, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 520, 144, "DEEPLAB: ATRUS CONVOLUTION", { "font-size": 14, fill: C.teal, opacity: 0 }));
      for (r = 0; r < 9; r++) for (c = 0; c < 9; c++) {
        a.push(S("rect", { x: 524 + c * 10, y: 164 + r * 10, width: 8, height: 8, rx: 1, fill: C.teal, "fill-opacity": 0.10 + rnd() * 0.25, opacity: 0 }, g));
      }
      var taps = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 0], [0, 1], [1, -1], [1, 0], [1, 1]];
      for (i = 0; i < taps.length; i++) {
        a.push(S("rect", {
          x: 564 + taps[i][1] * 24 - 4, y: 204 + taps[i][0] * 24 - 4, width: 8, height: 8, rx: 1,
          fill: taps[i][0] === 0 && taps[i][1] === 0 ? C.red : C.orange, opacity: 0
        }, g));
      }
      a.push(TX(g, 640, 200, "3x3 kernel, taps spaced by r", { "font-size": 13.5, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 640, 222, "sees 25x25 at rate 12", { "font-size": 13.5, fill: C.teal, opacity: 0 }));
      a.push(TX(g, 640, 244, "same 9 weights, no downsampling", { "font-size": 13.5, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 520, 292, "score map stays at 1/8 of the image (32x in FCN)", { "font-size": 13.5, fill: C.dim, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.red, label: "FCN downsampling" },
        { x: 480, c: C.teal, label: "DeepLab score map" },
        { x: 760, c: C.orange, label: "FOV of 3x3 at r=12" }
      ]);
      return {
        update: function (t) {
          var n = a.length, stp = 0.9 / n;
          for (i = 0; i < n; i++) a[i].setAttribute("opacity", clamp((t - i * stp) / 0.1, 0, 1));
          cnt.set(t > 0.9 ? ["32x", "8x", "25x25"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 2 — atrous convolution, the rate dial ============ */
  step("Step 2 — one dial, the atrous rate r, stretches a 3x3 kernel over k+(k-1)(r-1) pixels; Table 1 prices the trade.",
    "Table 1: 3x3 r=12 matches the 7x7 adaptation (67.64) at 3.36x speed, 20.5M vs 134.3M params.",
    function (g) {
      var i, r, c, a = [], cell = 4.4, ox = 70, oy = 130, N = 25, taps = [];
      /* pixel grid */
      for (r = 0; r < N; r++) for (c = 0; c < N; c++) {
        a.push(S("rect", { x: ox + c * cell, y: oy + r * cell, width: cell - 0.8, height: cell - 0.8, fill: C.grey, "fill-opacity": 0.55, opacity: 0 }, g));
      }
      /* tap squares (9), repositioned each frame */
      for (i = 0; i < 9; i++) {
        taps.push(S("rect", { x: 0, y: 0, width: cell - 0.6, height: cell - 0.6, rx: 1, fill: C.orange, opacity: 0 }, g));
      }
      var ctr = S("rect", { x: ox + 12 * cell, y: oy + 12 * cell, width: cell - 0.6, height: cell - 0.6, rx: 1, fill: C.red, opacity: 0 }, g);
      a.push(ctr);
      var rateTx = TX(g, ox, oy + N * cell + 24, "", { "font-size": 16, fill: C.teal, "font-weight": 700, opacity: 0 });
      var fovTx = TX(g, ox, oy + N * cell + 48, "", { "font-size": 14, fill: C.sub, opacity: 0 });
      a.push(rateTx, fovTx);
      /* right: Table 1 */
      a.push(TX(g, 380, 132, "TABLE 1 — fc6 field-of-view trade (val mIOU bef/aft CRF)", { "font-size": 14, fill: C.sub, opacity: 0 }));
      var rows = [
        ["7x7  r=4", "134.3M", "1.44", "64.38 / 67.64", C.grey],
        ["4x4  r=4", "65.1M", "2.90", "59.80 / 63.74", C.grey],
        ["4x4  r=8", "65.1M", "2.90", "63.41 / 67.14", C.grey],
        ["3x3  r=12", "20.5M", "4.84", "62.25 / 67.64", C.teal]
      ];
      for (i = 0; i < 4; i++) {
        a.push(S("rect", { x: 380, y: 148 + i * 44, width: 520, height: 38, rx: 6, fill: rows[i][4] === C.teal ? "rgba(45,212,167,0.10)" : "rgba(238,243,248,0.03)", stroke: rows[i][4], "stroke-width": 1.2, opacity: 0 }, g));
        a.push(TX(g, 396, 172 + i * 44, rows[i][0], { "font-size": 15, fill: rows[i][4], "font-weight": 700, opacity: 0 }));
        a.push(TX(g, 520, 172 + i * 44, rows[i][1], { "font-size": 15, fill: C.ink, opacity: 0 }));
        a.push(TX(g, 620, 172 + i * 44, rows[i][2] + " img/s", { "font-size": 15, fill: C.ink, opacity: 0 }));
        a.push(TX(g, 740, 172 + i * 44, rows[i][3], { "font-size": 15, fill: rows[i][4], opacity: 0 }));
      }
      a.push(TX(g, 380, 340, "same accuracy as the 7x7 stack: context, not parameters,", { "font-size": 14, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 380, 362, "is the binding constraint. CRF adds 3-5 more on top.", { "font-size": 14, fill: C.dim, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.teal, label: "params (vs 134.3M for 7x7)" },
        { x: 480, c: C.blue, label: "training speed (img/s)" },
        { x: 760, c: C.orange, label: "val mIOU after CRF" }
      ]);
      return {
        update: function (t) {
          var n = a.length, stp = 0.9 / n, off = Math.round(1 + 11 * ease(clamp((t - 0.15) / 0.6, 0, 1)));
          for (i = 0; i < n; i++) a[i].setAttribute("opacity", clamp((t - i * stp) / 0.1, 0, 1));
          for (i = 0; i < 9; i++) {
            var dx = (i % 3) - 1, dy = Math.floor(i / 3) - 1;
            taps[i].setAttribute("x", ox + (12 + dx * off) * cell);
            taps[i].setAttribute("y", oy + (12 + dy * off) * cell);
            taps[i].setAttribute("fill", dx === 0 && dy === 0 ? C.red : C.orange);
            taps[i].setAttribute("opacity", clamp((t - 0.12 - i * 0.02) / 0.1, 0, 1));
          }
          rateTx.textContent = "r = " + off;
          fovTx.textContent = "FOV = 3 + 2*(r-1) = " + (3 + 2 * (off - 1));
          cnt.set(t > 0.9 ? ["20.5M", "4.84", "67.64"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 3 — ASPP: four scales at once ============ */
  step("Step 3 — ASPP reads the same center pixel through four parallel 3x3 atrous filters (rates 6/12/18/24): multi-scale context in one layer.",
    "Fig. 4 + Table 3: four parallel rates give multi-scale context; ASPP-L lifts val 65.76 to 68.96.",
    function (g) {
      var i, a = [], cx = 220, cy = 230, rates = [6, 12, 18, 24], cols = [C.orange, C.teal, C.blue, C.purple];
      /* concentric FOV rings + corner taps */
      for (i = 0; i < 4; i++) {
        var h = rates[i] * 3.2;
        a.push(S("rect", { x: cx - h, y: cy - h, width: 2 * h, height: 2 * h, rx: 4, fill: "none", stroke: cols[i], "stroke-width": 1.6, opacity: 0 }, g));
        var corners = [[-h, -h], [h, -h], [-h, h], [h, h]];
        for (var k = 0; k < 4; k++) {
          a.push(S("rect", { x: cx + corners[k][0] - 4, y: cy + corners[k][1] - 4, width: 8, height: 8, rx: 1, fill: cols[i], opacity: 0 }, g));
        }
        a.push(TX(g, 312, 168 + i * 26, "r=" + rates[i], { "font-size": 13, fill: cols[i], opacity: 0 }));
      }
      a.push(S("rect", { x: cx - 5, y: cy - 5, width: 10, height: 10, rx: 2, fill: C.red, opacity: 0 }, g));
      a.push(TX(g, 60, 380, "center pixel (red) described at four scales at once", { "font-size": 13.5, fill: C.dim, opacity: 0 }));
      /* right: Table 3 */
      a.push(TX(g, 500, 140, "TABLE 3 — val mIOU, bef / aft CRF", { "font-size": 14, fill: C.sub, opacity: 0 }));
      var rows = [["LargeFOV", "65.76", "69.84", C.grey], ["ASPP-S (2,4,8,12)", "66.98", "69.73", C.grey], ["ASPP-L (6,12,18,24)", "68.96", "71.57", C.teal]];
      for (i = 0; i < 3; i++) {
        a.push(S("rect", { x: 500, y: 156 + i * 46, width: 400, height: 40, rx: 6, fill: rows[i][3] === C.teal ? "rgba(45,212,167,0.10)" : "rgba(238,243,248,0.03)", stroke: rows[i][3], "stroke-width": 1.2, opacity: 0 }, g));
        a.push(TX(g, 516, 181 + i * 46, rows[i][0], { "font-size": 15, fill: rows[i][3], "font-weight": 700, opacity: 0 }));
        a.push(TX(g, 730, 181 + i * 46, rows[i][1], { "font-size": 15, fill: C.ink, opacity: 0 }));
        a.push(TX(g, 810, 181 + i * 46, rows[i][2], { "font-size": 15, fill: rows[i][3], "font-weight": 700, opacity: 0 }));
      }
      a.push(TX(g, 500, 320, "one scale sees a wheel; four see the whole bike (Fig. 8)", { "font-size": 14, fill: C.dim, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.orange, label: "parallel atrous branches" },
        { x: 480, c: C.teal, label: "val gain bef CRF (65.76->68.96)" },
        { x: 760, c: C.blue, label: "ASPP-L val aft CRF" }
      ]);
      return {
        update: function (t) {
          var n = a.length, stp = 0.9 / n;
          for (i = 0; i < n; i++) a[i].setAttribute("opacity", clamp((t - i * stp) / 0.1, 0, 1));
          cnt.set(t > 0.9 ? ["4", "+3.2", "71.57"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 4 — the CRF snaps boundaries ============ */
  step("Step 4 — a fully connected CRF re-estimates every pixel's label from all others (position + color kernel); mean-field iterations sharpen the map.",
    "Fig. 5: mean-field iterations snap scores to true edges; the CRF adds 2.6 to 5.4 mIOU across the ablations (Tables 1 and 3).",
    function (g) {
      var i, r, c, a = [], panels = [], seeds = [31, 32, 33], sig = [0.38, 0.16, 0.04];
      var labels = ["DCNN score map", "CRF iter 2", "CRF iter 10"];
      for (var p = 0; p < 3; p++) {
        var rnd = mulberry32(seeds[p]), ox = 70 + p * 210, oy = 140, cell = 6, N = 17;
        a.push(TX(g, ox, 128, labels[p], { "font-size": 14, fill: p === 2 ? C.teal : C.sub, "font-weight": p === 2 ? 700 : 400, opacity: 0 }));
        panels.push([]);
        for (r = 0; r < N; r++) for (c = 0; c < N; c++) {
          var dx = c - 8, dy = r - 8;
          var inside = (Math.abs(dy) <= 2 && Math.abs(dx) <= 7) || (Math.abs(dy) <= 6 && Math.abs(dx) <= 2) || (Math.abs(dy) <= 7 && Math.abs(dx) <= 1);
          var keep = inside ? rnd() < 1 - sig[p] : rnd() < sig[p] * 0.55;
          panels[p].push(S("rect", {
            x: ox + c * cell, y: oy + r * cell, width: cell - 1, height: cell - 1, rx: 1,
            fill: keep ? C.teal : "#1a222c", opacity: 0
          }, g));
        }
      }
      a.push(TX(g, 70, 268, "Eq. 3: theta_ij = mu * [ w1 exp(-|pi-pj|^2/2sa^2 - |Ii-Ij|^2/2sb^2) + w2 exp(-|pi-pj|^2/2sg^2) ]", { "font-size": 13.5, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 70, 292, "nearby look-alike pixels are pushed together, but the Potts gate mu stops merging across a color edge", { "font-size": 13.5, fill: C.dim, opacity: 0 }));
      a.push(S("rect", { x: 70, y: 316, width: 400, height: 46, rx: 8, fill: "rgba(45,212,167,0.08)", stroke: C.teal, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 90, 344, "10 mean-field iterations, < 0.5 s / image", { "font-size": 14, fill: C.teal, opacity: 0 }));
      a.push(S("rect", { x: 500, y: 316, width: 400, height: 46, rx: 8, fill: "rgba(90,167,240,0.08)", stroke: C.blue, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 520, 344, "+3.3 to +5.4 mIOU on every Table 1 variant", { "font-size": 14, fill: C.blue, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.teal, label: "CRF mIOU gain (absolute)" },
        { x: 480, c: C.orange, label: "mean-field iterations" },
        { x: 760, c: C.blue, label: "CRF cost per image" }
      ]);
      return {
        update: function (t) {
          var q, p, i2, n = a.length, stp = 0.5 / n;
          for (q = 0; q < n; q++) a[q].setAttribute("opacity", clamp((t - q * stp) / 0.1, 0, 1));
          /* panels appear left to right, rows cascading inside each */
          for (p = 0; p < 3; p++) for (i2 = 0; i2 < panels[p].length; i2++) {
            panels[p][i2].setAttribute("opacity", clamp((t - 0.05 - p * 0.22 - Math.floor(i2 / 17) * 0.004) / 0.1, 0, 1));
          }
          cnt.set(t > 0.9 ? ["+3-5", "10", "<0.5 s"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 5 — headline: first place on VOC 2012 test ============ */
  step("Step 5 — headline: the full stack (ResNet-101 + multi-scale + COCO + ASPP + CRF) tops the VOC 2012 test server at 79.7% mIOU.",
    "Table 5: 1st on VOC 2012 test, 79.7 mIOU; same stack wins on Context, Person-Part, Cityscapes.",
    function (g) {
      var i, a = [], bars = [], vals = [];
      var rows = [
        ["DeepLab-CRF (ResNet-101)", 79.7, C.teal],
        ["Adelaide_VeryDeep_FCN_VOC", 79.1, C.grey],
        ["Context CRF + Guidance CRF", 78.1, C.grey],
        ["Oxford_TVG_HO_CRF", 77.9, C.grey],
        ["DPN", 77.5, C.grey]
      ];
      var X = 300, SC = 26; /* axis starts at 70 */
      a.push(TX(g, 60, 126, "PASCAL VOC 2012 test server, mIOU (Table 5)", { "font-size": 14, fill: C.dim, opacity: 0 }));
      for (i = 0; i < 5; i++) {
        var y = 146 + i * 40;
        a.push(TX(g, 60, y + 16, rows[i][0], { "font-size": 14, fill: i === 0 ? C.teal : C.dim, "font-weight": i === 0 ? 700 : 400, opacity: 0 }));
        bars.push(S("rect", { x: X, y: y, width: 0, height: 22, rx: 3, fill: rows[i][2], opacity: 0 }, g));
        vals.push(TX(g, X + (rows[i][1] - 70) * SC + 10, y + 16, String(rows[i][1]), { "font-size": 13.5, fill: i === 0 ? C.teal : C.dim, "font-weight": i === 0 ? 700 : 400, opacity: 0 }));
      }
      a.push(TX(g, 60, 356, "axis starts at 70 — the 0.6-point gap to the runner-up is the leaderboard", { "font-size": 13.5, fill: C.dim, opacity: 0 }));
      a.push(S("rect", { x: 60, y: 374, width: 400, height: 30, rx: 8, fill: "rgba(90,167,240,0.08)", stroke: C.blue, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 80, 394, "Cityscapes test 70.4 (2nd) · PASCAL-Context 45.7", { "font-size": 14, fill: C.blue, opacity: 0 }));
      a.push(S("rect", { x: 490, y: 374, width: 410, height: 30, rx: 8, fill: "rgba(45,212,167,0.08)", stroke: C.teal, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 510, 394, "Table 4: 68.72 -> 77.69 val, one ingredient at a time", { "font-size": 14, fill: C.teal, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.teal, label: "VOC 2012 test mIOU" },
        { x: 480, c: C.orange, label: "leaderboard rank" },
        { x: 760, c: C.blue, label: "Cityscapes test mIOU" }
      ]);
      return {
        update: function (t) {
          var n = a.length, stp = 0.9 / n;
          for (i = 0; i < n; i++) a[i].setAttribute("opacity", clamp((t - i * stp) / 0.1, 0, 1));
          for (i = 0; i < 5; i++) {
            var p = ease(clamp((t - 0.12 - i * 0.06) / 0.3, 0, 1));
            bars[i].setAttribute("width", (rows[i][1] - 70) * SC * p);
            bars[i].setAttribute("opacity", clamp((t - 0.08 - i * 0.06) / 0.08, 0, 1));
            vals[i].setAttribute("opacity", clamp((p - 0.9) / 0.1, 0, 1));
          }
          cnt.set(t > 0.9 ? ["79.7", "1st", "70.4"] : ["", "", ""]);
        }
      };
    });

  /* ============ mount ============ */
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
    TX(svg, 40, 54, "DeepLab: see far, stay dense, snap to edges", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Chen, Papandreou, Kokkinos, Murphy, Yuille · TPAMI 2018 | atrous convolution + ASPP + fully connected CRF", { "font-size": 17, fill: C.sub });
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