/* mobilenet-arxiv2017 — animated explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/bart-acl2020.js and assets/anim/score-sde-iclr2021.js.
 * Usage: <script src="assets/anim/mobilenet-arxiv2017.js"></script>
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

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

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
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ============ scene 1 — the cost bill ============ */
  step("One standard 3x3 convolution costs 462M Mult-Adds in a typical MobileNet layer; depthwise + pointwise costs 52.3M.",
    "Table 3: the same layer drops 462M → 52.3M Mult-Adds and 2.36M → 0.27M parameters",
    function (g) {
      TX(g, 60, 126, "The bill: what one 3x3 layer costs before and after factorization", { "font-size": 16, "font-weight": 700, fill: C.teal });
      /* bar rows */
      var rows = [
        { y: 180, label: "standard 3x3 conv", sub: "M in-channels, N out-channels", v: 462, c: C.red, wmax: 520 },
        { y: 268, label: "depthwise + pointwise", sub: "one filter per channel, then 1x1 mix", v: 52.3, c: C.teal, wmax: 520 }
      ];
      var bars = [];
      for (var i = 0; i < rows.length; i++) {
        var r = rows[i];
        TX(g, 60, r.y + 22, r.label, { "font-size": 16, "font-weight": 700, fill: C.ink });
        TX(g, 60, r.y + 44, r.sub, { "font-size": 13, fill: C.dim });
        bars.push({
          rect: S("rect", { x: 340, y: r.y, width: 0, height: 38, rx: 6, fill: r.c, opacity: 0.9 }, g),
          v: TX(g, 350, r.y + 25, "", { "font-size": 17, "font-weight": 800, fill: r.c, opacity: 0 }),
          max: r.v, wmax: r.wmax
        });
      }
      S("line", { x1: 340, y1: 168, x2: 340, y2: 320, stroke: C.line, "stroke-width": 1 }, g);
      /* savings badge */
      var badge = S("g", { opacity: 0 }, g);
      S("rect", { x: 350, y: 344, width: 300, height: 40, rx: 10, fill: "#1a222c", stroke: C.orange }, badge);
      TX(badge, 500, 370, "8-9x cheaper: ratio 1/N + 1/D_K²", { "font-size": 15, "font-weight": 700, "text-anchor": "middle", fill: C.orange });
      var note = TX(g, 340, 412, "Same layer, same accuracy role — only the arithmetic changed", { "font-size": 13, fill: C.dim });
      note.setAttribute("opacity", 0);
      var ctr = makeCounters(g, [
        { x: 180, label: "standard conv Mult-Adds", c: C.red },
        { x: 480, label: "separable Mult-Adds", c: C.teal },
        { x: 780, label: "params: 2.36M → 0.27M", c: C.orange }
      ]);
      return {
        update: function (t) {
          var f = ease(t * 1.4), f2 = ease(t * 1.4 - 0.35), i;
          for (i = 0; i < bars.length; i++) {
            var w = bars[i].max / 462 * bars[i].wmax * f;
            bars[i].rect.setAttribute("width", Math.max(w, 2));
            bars[i].v.setAttribute("x", 350 + w);
            bars[i].v.setAttribute("opacity", f2);
            bars[i].v.textContent = (bars[i].max * f2).toFixed(1).replace(/\.0$/, "") + "M";
          }
          badge.setAttribute("opacity", clamp(t * 2 - 1.1, 0, 1));
          note.setAttribute("opacity", clamp(t * 2 - 1.4, 0, 1));
          ctr.set([Math.round(462 * f) + "M", (52.3 * f2).toFixed(1) + "M", (2.36 - 2.09 * f2).toFixed(2) + "M"]);
        }
      };
    });

  /* ============ scene 2 — the factorization ============ */
  step("Depthwise filters each channel with its own 3x3 kernel (no mixing); a pointwise 1x1 convolution then recombines channels.",
    "Eq. 3-5: depthwise D_K·D_K·M·D_F·D_F + pointwise M·N·D_F·D_F — 94.9% of compute in 1x1 convs",
    function (g) {
      TX(g, 60, 126, "Factor one conv: filter each channel alone, then mix channels with 1x1", { "font-size": 16, "font-weight": 700, fill: C.purple });
      var defs = S("defs", null, g);
      function marker(id, color) {
        var mk = S("marker", { id: id, viewBox: "0 0 10 10", refX: 8, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto" }, defs);
        S("path", { d: "M0 0 L10 5 L0 10 z", fill: color }, mk);
      }
      marker("arrM1", C.blue); marker("arrM2", C.orange);
      var M = 5, i;
      /* input column */
      TX(g, 120, 165, "input: M channels", { "font-size": 14, "text-anchor": "middle", fill: C.blue });
      var inSq = [];
      for (i = 0; i < M; i++) {
        inSq.push(S("rect", { x: 96, y: 182 + i * 40, width: 48, height: 32, rx: 4, fill: C.blue, opacity: 0.25, stroke: C.blue }, g));
        TX(g, 120, 203 + i * 40, "ch " + (i + 1), { "font-size": 12, "text-anchor": "middle", fill: C.sub });
      }
      /* depthwise column */
      S("line", { x1: 168, y1: 280, x2: 300, y2: 280, stroke: C.blue, "stroke-width": 2, "marker-end": "url(#arrM1)", opacity: 0.9 }, g);
      TX(g, 400, 165, "depthwise: one 3x3 filter per channel", { "font-size": 14, "text-anchor": "middle", fill: C.teal });
      var dwSq = [];
      for (i = 0; i < M; i++) {
        var sq = S("g", null, g);
        S("rect", { x: 356, y: 182 + i * 40, width: 48, height: 32, rx: 4, fill: C.teal, opacity: 0.18, stroke: C.teal }, sq);
        /* 3x3 kernel hint: 9 dots inside */
        for (var dy = 0; dy < 3; dy++) for (var dx = 0; dx < 3; dx++) {
          S("circle", { cx: 368 + dx * 12, cy: 190 + i * 40 + dy * 8, r: 1.6, fill: C.teal, opacity: 0.8 }, sq);
        }
        dwSq.push(sq);
      }
      TX(g, 390, 400, "spatial only: channels never talk", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
      /* pointwise mix */
      S("line", { x1: 430, y1: 280, x2: 560, y2: 280, stroke: C.orange, "stroke-width": 2, "marker-end": "url(#arrM2)", opacity: 0.9 }, g);
      TX(g, 700, 165, "pointwise: 1x1 convs mix channels", { "font-size": 14, "text-anchor": "middle", fill: C.orange });
      var lft = [], rgt = [], ln = [];
      for (i = 0; i < M; i++) {
        lft.push({ x: 596, y: 198 + i * 40 });
        rgt.push({ x: 804, y: 198 + i * 40 });
        S("circle", { cx: 596, cy: 198 + i * 40, r: 6, fill: C.teal, opacity: 0.85 }, g);
        S("circle", { cx: 804, cy: 198 + i * 40, r: 6, fill: C.orange, opacity: 0.85 }, g);
      }
      for (i = 0; i < M; i++) for (var j = 0; j < M; j++) {
        ln.push(S("line", {
          x1: lft[i].x + 8, y1: lft[i].y, x2: rgt[j].x - 8, y2: rgt[j].y,
          stroke: C.orange, "stroke-width": 0.8, opacity: 0
        }, g));
      }
      TX(g, 710, 400, "new features: linear combos of all channels", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
      var cost = TX(g, 480, 424, "cost: D_K·D_K·M·D_F·D_F  +  M·N·D_F·D_F   vs   standard D_K·D_K·M·N·D_F·D_F", { "font-size": 14, "text-anchor": "middle", fill: C.ink });
      cost.setAttribute("opacity", 0);
      return {
        update: function (t) {
          var f2 = ease(t * 1.5 - 0.2), i;
          for (i = 0; i < dwSq.length; i++) dwSq[i].setAttribute("opacity", clamp(ease(t * 1.5 - 0.15 - i * 0.06), 0, 1) * 0.4 + 0.6);
          for (i = 0; i < ln.length; i++) ln[i].setAttribute("opacity", f2 * 0.35);
          cost.setAttribute("opacity", clamp(t * 2 - 1.2, 0, 1));
        }
      };
    });

  /* ============ scene 3 — the two multipliers ============ */
  step("Two knobs scale the net: alpha thins every channel (cost falls ~alpha for depthwise, ~alpha-squared for pointwise); rho shrinks the feature maps.",
    "Eq. 6-7 and Figures 4-5: shrinking resolution cuts compute fast while parameters stay pinned near 4.2M",
    function (g) {
      TX(g, 60, 126, "Two independent knobs: alpha thins channels, rho shrinks features", { "font-size": 16, "font-weight": 700, fill: C.orange });
      /* left panel: alpha */
      S("rect", { x: 60, y: 150, width: 400, height: 250, rx: 12, fill: "#1a222c", stroke: C.line }, g);
      TX(g, 260, 180, "alpha: width multiplier", { "font-size": 15, "font-weight": 700, "text-anchor": "middle", fill: C.blue });
      var alphas = [1.0, 0.75, 0.5, 0.25], aBars = [];
      for (var i = 0; i < 4; i++) {
        var y = 200 + i * 42;
        TX(g, 84, y + 18, "alpha = " + alphas[i].toFixed(2), { "font-size": 13, fill: C.sub });
        aBars.push({
          rect: S("rect", { x: 190, y: y, width: 0, height: 24, rx: 4, fill: C.blue, opacity: 0.85 }, g),
          v: TX(g, 196, y + 17, "", { "font-size": 12, "font-weight": 700, fill: C.ink, opacity: 0 }),
          full: alphas[i]
        });
      }
      TX(g, 260, 386, "dw cost scales with alpha, pw cost with alpha²", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
      /* right panel: rho */
      S("rect", { x: 500, y: 150, width: 400, height: 250, rx: 12, fill: "#1a222c", stroke: C.line }, g);
      TX(g, 700, 180, "rho: resolution multiplier", { "font-size": 15, "font-weight": 700, "text-anchor": "middle", fill: C.purple });
      var resolutions = [224, 192, 160, 128], rGrids = [];
      for (var j = 0; j < 4; j++) {
        var gx = 528 + j * 96, gy = 210, full = 56;
        rGrids.push({
          rect: S("rect", { x: gx, y: gy, width: full, height: full, rx: 4, fill: C.purple, opacity: 0.3, stroke: C.purple }, g),
          lab: TX(g, gx + full / 2, gy + full + 22, resolutions[j] + "²", { "font-size": 12, "text-anchor": "middle", fill: C.sub }),
          full: full, cx: gx + full / 2
        });
      }
      var pinned = S("g", { opacity: 0 }, g);
      S("rect", { x: 560, y: 330, width: 280, height: 34, rx: 8, fill: "#12241e", stroke: C.teal }, pinned);
      TX(pinned, 700, 352, "params stay 4.2M in every row", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.teal });
      TX(g, 700, 386, "features shrink: compute falls, weights do not", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 260, label: "channels at alpha", c: C.blue },
        { x: 700, label: "input side (rho)", c: C.purple },
        { x: 880, label: "params", c: C.teal }
      ]);
      return {
        update: function (t) {
          var i;
          for (i = 0; i < aBars.length; i++) {
            var sweep = ease(clamp(t * 1.6 - i * 0.22, 0, 1));
            var w = aBars[i].full * 240 * sweep;
            aBars[i].rect.setAttribute("width", Math.max(w, 0.1));
            aBars[i].v.setAttribute("x", 198 + w);
            aBars[i].v.setAttribute("opacity", sweep);
            aBars[i].v.textContent = aBars[i].full.toFixed(2);
          }
          for (i = 0; i < rGrids.length; i++) {
            var s2 = clamp(t * 1.6 - 0.3 - i * 0.22, 0, 1);
            var sz = rGrids[i].full * (1 - 0.55 * ease(s2));
            rGrids[i].rect.setAttribute("width", sz);
            rGrids[i].rect.setAttribute("height", sz);
            rGrids[i].rect.setAttribute("x", rGrids[i].cx - sz / 2);
          }
          pinned.setAttribute("opacity", clamp(t * 2 - 1.3, 0, 1));
          var ai = clamp(Math.floor(t * 4.2), 0, 3), ri = clamp(Math.floor((t - 0.25) * 4.2), 0, 3);
          ctr.set([alphas[ai].toFixed(2), resolutions[Math.max(ri, 0)] + "²", "4.2M"]);
        }
      };
    });

  /* ============ scene 4 — the width sweep ============ */
  step("Sweeping alpha trades accuracy for compute on a log-linear curve: 70.6% at 569M Mult-Adds down to 50.6% at 41M.",
    "Table 6: alpha = 1.0 / 0.75 / 0.5 / 0.25 gives 70.6 / 68.4 / 63.7 / 50.6% top-1 at 569 / 325 / 149 / 41M Mult-Adds",
    function (g) {
      TX(g, 60, 126, "The width sweep: one knob, a whole family of networks (Table 6)", { "font-size": 16, "font-weight": 700, fill: C.blue });
      var data = [
        { a: "1.00", acc: 70.6, ma: 569 },
        { a: "0.75", acc: 68.4, ma: 325 },
        { a: "0.50", acc: 63.7, ma: 149 },
        { a: "0.25", acc: 50.6, ma: 41 }
      ];
      var bars = [], x0 = 130, bw = 150, gap = 80, base = 350, hmax = 170;
      S("line", { x1: 90, y1: base, x2: 890, y2: base, stroke: C.line, "stroke-width": 1 }, g);
      for (var i = 0; i < data.length; i++) {
        var x = x0 + i * (bw + gap);
        bars.push({
          rect: S("rect", { x: x, y: base, width: bw, height: 0, rx: 6, fill: i === 0 ? C.teal : C.blue, opacity: 0.85 }, g),
          v: TX(g, x + bw / 2, base - 8, "", { "font-size": 17, "font-weight": 800, "text-anchor": "middle", fill: C.ink, opacity: 0 }),
          d: data[i], x: x
        });
        TX(g, x + bw / 2, base + 24, "alpha = " + data[i].a, { "font-size": 14, "text-anchor": "middle", fill: C.sub });
        var ma = TX(g, x + bw / 2, base + 44, "", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
        bars[i].ma = ma;
      }
      var trend = TX(g, 500, 150, "accuracy falls slowly as compute falls fast — log-linear trade-off", { "font-size": 14, "text-anchor": "middle", fill: C.orange });
      trend.setAttribute("opacity", 0);
      var ctr = makeCounters(g, [
        { x: 240, label: "top-1 at alpha 1.0", c: C.teal },
        { x: 560, label: "top-1 at alpha 0.25", c: C.blue },
        { x: 840, label: "compute range", c: C.orange }
      ]);
      return {
        update: function (t) {
          var i;
          for (i = 0; i < bars.length; i++) {
            var f = ease(clamp(t * 1.5 - i * 0.14, 0, 1));
            var h = bars[i].d.acc / 75 * hmax * f;
            bars[i].rect.setAttribute("height", h);
            bars[i].rect.setAttribute("y", base - h);
            bars[i].v.setAttribute("y", base - h - 10);
            bars[i].v.setAttribute("opacity", f);
            bars[i].v.textContent = (bars[i].d.acc * f).toFixed(1) + "%";
            bars[i].ma.textContent = Math.round(bars[i].d.ma * f) + "M Mult-Adds";
          }
          trend.setAttribute("opacity", clamp(t * 2 - 1.2, 0, 1));
          ctr.set([(70.6 * ease(t * 1.4)).toFixed(1) + "%", (50.6 * ease(t * 1.4 - 0.4)).toFixed(1) + "%", "14x"]);
        }
      };
    });

  /* ============ scene 5 — headline vs VGG16 ============ */
  step("MobileNet matches VGG16 accuracy to within ~1% on ImageNet with 32x fewer parameters and 27x less compute.",
    "Tables 8-9: 70.6% top-1 at 4.2M params / 569M Mult-Adds vs VGG16's 71.5% at 138M params / 15.3B Mult-Adds",
    function (g) {
      TX(g, 60, 126, "The headline: ~1% accuracy behind VGG16, an order of magnitude cheaper", { "font-size": 16, "font-weight": 700, fill: C.teal });
      var groups = [
        { x: 170, label: "top-1 accuracy", a: 70.6, b: 71.5, sa: "70.6%", sb: "71.5%", scale: 71.5 },
        { x: 470, label: "params (millions)", a: 4.2, b: 138, sa: "4.2M", sb: "138M", scale: 138 },
        { x: 770, label: "Mult-Adds (millions)", a: 569, b: 15300, sa: "569M", sb: "15.3B", scale: 15300 }
      ];
      var bars = [], base = 360, hmax = 150, bw = 74;
      S("line", { x1: 90, y1: base, x2: 890, y2: base, stroke: C.line, "stroke-width": 1 }, g);
      for (var i = 0; i < groups.length; i++) {
        var G = groups[i];
        bars.push({
          ra: S("rect", { x: G.x - bw - 6, y: base, width: bw, height: 0, rx: 5, fill: C.teal, opacity: 0.9 }, g),
          rb: S("rect", { x: G.x + 6, y: base, width: bw, height: 0, rx: 5, fill: C.red, opacity: 0.75 }, g),
          va: TX(g, G.x - bw / 2 - 6, base - 8, "", { "font-size": 15, "font-weight": 800, "text-anchor": "middle", fill: C.teal, opacity: 0 }),
          vb: TX(g, G.x + bw / 2 + 6, base - 8, "", { "font-size": 15, "font-weight": 800, "text-anchor": "middle", fill: C.red, opacity: 0 }),
          d: G
        });
        TX(g, G.x, base + 26, G.label, { "font-size": 14, "text-anchor": "middle", fill: C.sub });
      }
      /* legend */
      S("rect", { x: 90, y: 152, width: 14, height: 14, rx: 3, fill: C.teal }, g);
      TX(g, 112, 164, "MobileNet", { "font-size": 14, fill: C.ink });
      S("rect", { x: 230, y: 152, width: 14, height: 14, rx: 3, fill: C.red }, g);
      TX(g, 252, 164, "VGG16", { "font-size": 14, fill: C.ink });
      var badge = S("g", { opacity: 0 }, g);
      S("rect", { x: 560, y: 142, width: 340, height: 38, rx: 10, fill: "#1a222c", stroke: C.orange }, badge);
      TX(badge, 730, 167, "32x fewer params · 27x less compute", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.orange });
      var ctr = makeCounters(g, [
        { x: 240, label: "MobileNet top-1", c: C.teal },
        { x: 560, label: "VGG16 top-1", c: C.red },
        { x: 850, label: "gap", c: C.orange }
      ]);
      return {
        update: function (t) {
          var i;
          for (i = 0; i < bars.length; i++) {
            var f = ease(clamp(t * 1.4 - i * 0.15, 0, 1)), G = bars[i].d;
            var ha = G.a / G.scale * hmax * f, hb = G.b / G.scale * hmax * f;
            bars[i].ra.setAttribute("height", ha); bars[i].ra.setAttribute("y", base - ha);
            bars[i].rb.setAttribute("height", hb); bars[i].rb.setAttribute("y", base - hb);
            bars[i].va.setAttribute("y", base - ha - 8); bars[i].va.setAttribute("opacity", f);
            bars[i].vb.setAttribute("y", base - hb - 8); bars[i].vb.setAttribute("opacity", f);
            if (f > 0.5) { bars[i].va.textContent = G.sa; bars[i].vb.textContent = G.sb; }
          }
          badge.setAttribute("opacity", clamp(t * 2 - 1.2, 0, 1));
          ctr.set([(70.6 * ease(t * 1.4)).toFixed(1) + "%", (71.5 * ease(t * 1.4 - 0.2)).toFixed(1) + "%", (0.9 * (1 - ease(t * 1.4 - 0.5))).toFixed(1) + "%"]);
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
    TX(svg, 40, 54, "MobileNets: depthwise separable convolutions", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Factor one conv into filter + mix, then thin with alpha and rho — 70.6% ImageNet at 4.2M params.", { "font-size": 17, fill: C.sub });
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