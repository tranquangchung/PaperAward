/* SlowFast (arXiv 1812.03982, ICCV 2019) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/slowfast-iccv2019.js"></script>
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
  /* ============ scene 1 — one clip, two speeds ============ */
  step("SlowFast reads one video clip at two speeds. The Slow pathway keeps full channel width but samples sparsely (every \u03C4 = 16 frames); the Fast pathway samples densely (every 2nd frame) with only \u03B2 = 1/8 of the channels.",
    "One clip, two temporal rates: Slow = 4 frames at full width C, Fast = 32 frames at \u03B2C = C/8 channels",
    function (g) {
      TX(g, 60, 136, "raw clip \u2014 64 frames", { "font-size": 14, fill: C.sub });
      var ticks = [], i;
      for (i = 0; i < 32; i++) {
        ticks.push(S("line", { x1: 60 + i * 26, y1: 148, x2: 60 + i * 26, y2: 168, stroke: C.line, "stroke-width": 3 }, g));
      }
      var slow = [], fast = [];
      var sLabels = ["t", "t+16", "t+32", "t+48"];
      for (i = 0; i < 4; i++) {
        var cx = 61 + i * 208;
        slow.push(S("line", { x1: cx, y1: 168, x2: cx, y2: 212, stroke: C.blue, "stroke-width": 1.4, opacity: 0.6 }, g));
        slow.push(box(g, cx - 38, 212, 76, 40, C.blue, sLabels[i], 12));
      }
      for (i = 0; i < 16; i++) {
        var fx = 61 + i * 52;
        fast.push(S("line", { x1: fx, y1: 168, x2: fx, y2: 322, stroke: C.teal, "stroke-width": 1, opacity: 0.35 }, g));
        fast.push(S("rect", { x: fx - 12, y: 322, width: 24, height: 24, rx: 4, fill: "#141b23", stroke: C.teal, "stroke-width": 1.4 }, g));
      }
      TX(g, 60, 284, "Slow pathway:  sample every \u03C4 = 16 frames \u2192 T = 4, full C channels", { "font-size": 14, fill: C.ink, "font-weight": 700 });
      TX(g, 60, 380, "Fast pathway:  stride 2 \u2192 \u03B1T = 32 frames, only \u03B2C = C/8 channels", { "font-size": 14, fill: C.ink });
      TX(g, 60, 416, "\u03B1 = 8 (temporal rate ratio),  \u03B2 = 1/8 (channel ratio)  \u2014  one network, two speeds", { "font-size": 13, fill: C.dim });
      return {
        update: function (t) {
          var e = ease(t);
          ticks.forEach(function (k, j) { k.setAttribute("opacity", clamp(e * 3 - j * 0.04, 0, 1)); });
          slow.forEach(function (k, j) { k.setAttribute("opacity", clamp(e * 2.4 - 0.55 - (j % 2) * 0.12, 0, 1)); });
          fast.forEach(function (k, j) { k.setAttribute("opacity", clamp(e * 2.2 - 0.95 - (j % 2) * 0.045, 0, 1)); });
        }
      };
    });

  /* ============ scene 2 — thick Slow, thin Fast (Table 5a cost) ============ */
  step("The asymmetry is the design: the Slow pathway carries the semantic capacity (32.4M params), the Fast pathway carries temporal detail with 0.53M params and 6.4 GFLOPs \u2014 under a fifth of the fused model's cost.",
    "Table 5a: Slow-only 27.3, Fast-only 6.4, fused SlowFast 36.1 GFLOPs per 256\u00B2 view",
    function (g) {
      TX(g, 60, 128, "Thick Slow, thin Fast", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      var slowR = S("rect", { x: 70, y: 150, width: 150, height: 170, rx: 8, fill: "#141b23", stroke: C.blue, "stroke-width": 1.6 }, g);
      var slowT = TX(g, 145, 242, "C", { "font-size": 22, fill: C.ink, "text-anchor": "middle", "font-weight": 800 });
      var fastR = S("rect", { x: 70, y: 350, width: 150, height: 21, rx: 5, fill: "#141b23", stroke: C.teal, "stroke-width": 1.6 }, g);
      TX(g, 236, 366, "\u03B2C  (\u03B2 = 1/8)", { "font-size": 13, fill: C.teal });
      TX(g, 70, 404, "32.4M  vs  0.53M  parameters", { "font-size": 13, fill: C.sub });
      TX(g, 480, 128, "Cost per 256\u00B2 view (Table 5a)", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      var rows = [["Slow-only", 27.3, C.blue], ["Fast-only", 6.4, C.teal], ["SlowFast", 36.1, C.orange]];
      var bars = [], vals = [];
      rows.forEach(function (r, i) {
        var y = 160 + i * 62;
        TX(g, 480, y + 22, r[0], { "font-size": 14, fill: C.sub });
        bars.push(S("rect", { x: 620, y: y, width: 0.1, height: 32, rx: 5, fill: r[2], opacity: 0.85 }, g));
        vals.push(TX(g, 620 + r[1] * 7.5 + 10, y + 22, String(r[1]), { "font-size": 14, fill: C.ink, "font-weight": 700, opacity: 0 }));
      });
      TX(g, 480, 366, "\u03B2 = 1/32 adds just 1.3 GFLOPs (\u223C5%) yet +1.6% top-1", { "font-size": 13, fill: C.sub });
      TX(g, 480, 388, "\u2014 even a nearly-empty Fast pathway helps (Table 5b)", { "font-size": 13, fill: C.dim });
      return {
        update: function (t) {
          var e = ease(t);
          slowR.setAttribute("height", 170 * clamp(e * 2, 0, 1));
          slowR.setAttribute("y", 150 + 170 * (1 - clamp(e * 2, 0, 1)));
          slowT.setAttribute("opacity", clamp(e * 2 - 0.8, 0, 1));
          fastR.setAttribute("width", 150 * clamp(e * 2 - 0.4, 0, 1));
          bars.forEach(function (b, i) {
            var k = clamp(e * 2.4 - 0.5 - i * 0.3, 0, 1);
            b.setAttribute("width", Math.max(0.1, rows[i][1] * 7.5 * k));
            vals[i].setAttribute("opacity", k > 0.95 ? 1 : 0);
          });
        }
      };
    });

  /* ============ scene 3 — lateral fusion variants (Table 5a) ============ */
  step("Where Fast's features join Slow matters. No lateral connection gives 73.5%; time-to-channel, strided sampling, and a 5\u00D71\u00D71\u00D72\u03B2C strided convolution lift it to 74.3\u201375.6%. T-conv wins and becomes the default.",
    "Table 5a: every lateral connection beats Slow-only 72.6% \u2014 T-conv reaches 75.6% top-1",
    function (g) {
      TX(g, 60, 116, "Fusing Fast into Slow \u2014 Kinetics-400 top-1 (Table 5a)", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      var rows = [
        ["Slow-only", 72.6, C.blue], ["Fast-only", 51.7, C.red], ["no lateral conn.", 73.5, C.dim],
        ["TtoC, sum", 74.5, C.blue], ["TtoC, concat", 74.3, C.blue], ["T-sample", 75.4, C.blue], ["T-conv", 75.6, C.teal]
      ];
      var bars = [], vals = [];
      rows.forEach(function (r, i) {
        var y = 134 + i * 42;
        TX(g, 60, y + 18, r[0], { "font-size": 13, fill: i === 6 ? C.teal : C.sub, "font-weight": i === 6 ? 700 : 400 });
        bars.push(S("rect", { x: 250, y: y, width: 0.1, height: 26, rx: 5, fill: r[2], opacity: i === 6 ? 1 : 0.8 }, g));
        vals.push(TX(g, 250 + (r[1] - 50) / 26 * 400 + 10, y + 18, String(r[1]), { "font-size": 13, fill: C.ink, "font-weight": 700, opacity: 0 }));
      });
      TX(g, 690, 150, "lateral connections:", { "font-size": 13, fill: C.sub });
      TX(g, 690, 174, "TtoC: reshape time \u2192 channels", { "font-size": 12, fill: C.sub });
      TX(g, 690, 194, "T-sample: strided sampling", { "font-size": 12, fill: C.sub });
      TX(g, 690, 214, "T-conv: 5\u00D71\u00D71\u00D72\u03B2C conv,", { "font-size": 12, fill: C.sub });
      TX(g, 690, 232, "stride (\u03B1,1,1)", { "font-size": 12, fill: C.sub });
      TX(g, 690, 272, "T-conv: +3.0% over Slow-only", { "font-size": 13, fill: C.teal, "font-weight": 700 });
      TX(g, 690, 292, "\u2014 the default fusion", { "font-size": 13, fill: C.teal });
      return {
        update: function (t) {
          var e = ease(t);
          bars.forEach(function (b, i) {
            var k = clamp(e * 2.6 - 0.35 - i * 0.16, 0, 1);
            b.setAttribute("width", Math.max(0.1, (rows[i][1] - 50) / 26 * 400 * k));
            vals[i].setAttribute("opacity", k > 0.95 ? 1 : 0);
          });
        }
      };
    });

  /* ============ scene 4 — accuracy / cost frontier (Fig. 2, Table 2) ============ */
  step("Plotted against inference cost, every SlowFast variant sits above its Slow-only counterpart: the Fast pathway buys up to +3.4% top-1 for a fraction of the FLOPs a temporally heavy Slow model needs.",
    "Fig. 2 / Table 2: SlowFast (green) beats Slow-only (blue) at every capacity on Kinetics-400",
    function (g) {
      function X(v) { return 110 + v / 250 * 760; }
      function Y(a) { return 430 - (a - 72) / 8.5 * 290; }
      TX(g, 110, 118, "Kinetics-400 top-1 (%)", { "font-size": 13, fill: C.dim });
      var grid = [], i;
      for (i = 0; i < 5; i++) {
        var a = 72 + i * 2, py = Y(a);
        grid.push(S("line", { x1: 110, y1: py, x2: 890, y2: py, stroke: C.line, "stroke-width": 1, opacity: 0.5 }, g));
        TX(g, 98, py + 4, String(a), { "font-size": 12, fill: C.dim, "text-anchor": "end" });
      }
      [50, 100, 150, 200, 250].forEach(function (v) {
        TX(g, X(v), 452, String(v), { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      });
      S("line", { x1: 110, y1: 430, x2: 890, y2: 430, stroke: C.dim, "stroke-width": 1.4 }, g);
      TX(g, 500, 476, "GFLOPs per 256\u00B2 view", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      TX(g, 150, 140, "\u25CF SlowFast (Table 2)", { "font-size": 13, fill: C.teal });
      TX(g, 150, 160, "\u25CF Slow-only (Table 5a)", { "font-size": 13, fill: C.blue });
      var pts = [
        [27.3, 72.6, C.blue], [36.1, 75.6, C.teal], [65.7, 77.0, C.teal],
        [106, 77.9, C.teal], [213, 78.9, C.teal], [234, 79.8, C.teal]
      ];
      var dots = pts.map(function (p) {
        return S("circle", { cx: X(p[0]), cy: Y(p[1]), r: 7, fill: p[2], opacity: 0 }, g);
      });
      var ar = S("g", { opacity: 0 }, g);
      arrow(ar, X(27.3) + 6, Y(72.6) - 6, X(36.1) - 6, Y(75.6) + 8, C.dim);
      TX(ar, X(27.3) - 14, (Y(72.6) + Y(75.6)) / 2, "+3.0", { "font-size": 12, fill: C.sub, "text-anchor": "end" });
      var l1 = TX(g, X(36.1) + 14, Y(75.6) - 4, "4\u00D716, R50", { "font-size": 11, fill: C.sub, opacity: 0 });
      var l2 = TX(g, X(234) - 14, Y(79.8) - 6, "16\u00D78, R101+NL \u2014 79.8", { "font-size": 11, fill: C.teal, "text-anchor": "end", opacity: 0 });
      return {
        update: function (t) {
          var e = ease(t);
          grid.forEach(function (k, j) { k.setAttribute("opacity", clamp(e * 3 - j * 0.2, 0, 0.5)); });
          dots.forEach(function (d, j) { d.setAttribute("opacity", clamp(e * 2.6 - 0.4 - j * 0.18, 0, 1)); });
          ar.setAttribute("opacity", clamp(e * 2.2 - 1.4, 0, 1));
          l1.setAttribute("opacity", clamp(e * 2.2 - 1.2, 0, 1));
          l2.setAttribute("opacity", clamp(e * 2.2 - 1.6, 0, 1));
        }
      };
    });

  /* ============ scene 5 — headline: 79.8% and 34.3 ============ */
  step("The payoff: 79.8% top-1 on Kinetics-400 (2.1% above the previous best, trained from scratch) and 34.3 mAP on the AVA v2.2 test set with an ensemble \u2014 at 234 GFLOPs per view.",
    "Tables 2 & 8: state of the art on Kinetics-400 and AVA v2.2 \u2014 no ImageNet pre-training, no optical flow",
    function (g) {
      TX(g, 60, 128, "Kinetics-400 top-1 by variant (Table 2)", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      var vals = [75.6, 77.0, 77.9, 78.9, 79.8];
      var labs = [["4\u00D716", "R50"], ["8\u00D78", "R50"], ["8\u00D78", "R101"], ["16\u00D78", "R101"], ["16\u00D78", "R101+NL"]];
      S("line", { x1: 60, y1: 400, x2: 610, y2: 400, stroke: C.dim, "stroke-width": 1.4 }, g);
      var bars = [], tops = [];
      vals.forEach(function (v, i) {
        var h = (v - 74) / 6 * 250, x = 72 + i * 105;
        bars.push(S("rect", { x: x, y: 400, width: 70, height: 0.1, rx: 5, fill: i === 4 ? C.teal : C.blue, opacity: i === 4 ? 1 : 0.8 }, g));
        tops.push(TX(g, x + 35, 400 - h - 8, ["75.6","77.0","77.9","78.9","79.8"][i], { "font-size": 13, fill: C.ink, "font-weight": 700, "text-anchor": "middle", opacity: 0 }));
        TX(g, x + 35, 420, labs[i][0], { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
        TX(g, x + 35, 436, labs[i][1], { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
      });
      box(g, 650, 140, 270, 236, C.line, null);
      TX(g, 785, 172, "Headline numbers", { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 670, 208, "79.8% top-1, Kinetics-400", { "font-size": 13, fill: C.teal });
      TX(g, 670, 232, "+2.1% over previous best", { "font-size": 13, fill: C.sub });
      TX(g, 670, 256, "34.3 mAP, AVA v2.2 test", { "font-size": 13, fill: C.orange });
      TX(g, 670, 280, "(SlowFast++, ensemble)", { "font-size": 12, fill: C.dim });
      TX(g, 670, 312, "trained from scratch \u2014", { "font-size": 12, fill: C.dim });
      TX(g, 670, 330, "no ImageNet, no optical flow", { "font-size": 12, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 720, c: C.teal, label: "Kinetics top-1 (%)" },
        { x: 880, c: C.orange, label: "AVA test mAP" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          bars.forEach(function (b, i) {
            var h = (vals[i] - 74) / 6 * 250, k = clamp(e * 2.4 - 0.3 - i * 0.22, 0, 1);
            b.setAttribute("height", Math.max(0.1, h * k));
            b.setAttribute("y", 400 - h * k);
            tops[i].setAttribute("opacity", k > 0.95 ? 1 : 0);
          });
          if (e > 0.6) { ctr.set(["79.8", "34.3"]); } else { ctr.set(["\u2014", "\u2014"]); }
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
    TX(svg, 40, 54, "SlowFast: two speeds, one clip", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "One clip, two temporal rates: 79.8% top-1 on Kinetics-400 and 34.3 mAP on AVA v2.2.",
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
