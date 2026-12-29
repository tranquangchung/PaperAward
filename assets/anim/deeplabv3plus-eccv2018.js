/* DeepLabv3+ (arXiv 1802.02611, ECCV 2018) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/deeplabv3plus-eccv2018.js"></script>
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
  /* ============ scene 1 — why a decoder (Table 3) ============ */
  step("DeepLabv3 upsamples a 1/16 map 16\u00D7 \u2014 fine detail is gone. The fix is almost embarrassingly simple: a small decoder that fuses the coarse semantic map with the encoder's low-level, high-resolution features.",
    "Table 3: the decoder lifts Pascal VOC val mIOU from 77.21% to 78.85% for ~20B extra Multiply-Adds",
    function (g) {
      var qL = S("g", {}, g), qR = S("g", {}, g);
      var ys = [144, 190, 236, 282, 328];
      box(qL, 40, 108, 430, 268, C.line, null);
      box(qR, 510, 108, 430, 268, C.line, null);
      TX(qL, 58, 128, "DeepLabv3 \u2014 encoder only", { "font-size": 14, fill: C.ink, "font-weight": 700 });
      TX(qR, 528, 128, "DeepLabv3+ \u2014 + a simple decoder", { "font-size": 14, fill: C.teal, "font-weight": 700 });
      var LL = ["Image (H\u00D7W)", "encoder: ResNet-101", "coarse map (1/16)", "\u00D716 bilinear upsample", "output \u2014 77.21% mIOU"];
      var LR = [C.dim, C.dim, C.orange, C.orange, C.red];
      var RL = ["coarse map (1/16)", "\u00D74 bilinear upsample", "concat + low-level feats", "Conv 1\u00D71 (48) \u2192 [3\u00D73,256]\u00D72", "output \u2014 78.85% (+1.64)"];
      var RR = [C.dim, C.blue, C.blue, C.blue, C.teal];
      var rowsL = [], rowsR = [];
      function chain(q, x, labels, strokes, acc) {
        for (var i = 0; i < labels.length; i++) {
          var r = S("g", {}, q);
          box(r, x, ys[i], 200, 30, strokes[i], labels[i], 11.5);
          if (i > 0) arrow(r, x + 100, ys[i - 1] + 30, x + 100, ys[i], C.dim);
          acc.push(r);
        }
      }
      chain(qL, 58, LL, LR, rowsL);
      chain(qR, 528, RL, RR, rowsR);
      TX(qL, 278, 208, "stretching 1/16 \u2192 1\u00D7 cannot", { "font-size": 11, fill: C.dim });
      TX(qL, 278, 224, "bring detail back", { "font-size": 11, fill: C.dim });
      TX(qR, 756, 236, "low-level features", { "font-size": 11, fill: C.sub });
      TX(qR, 756, 252, "carry the fine detail", { "font-size": 11, fill: C.sub });
      TX(qR, 756, 328, "cost: ~20B extra", { "font-size": 11, fill: C.dim });
      TX(qR, 756, 344, "Multiply-Adds", { "font-size": 11, fill: C.dim });
      return {
        update: function (t) {
          qL.setAttribute("opacity", clamp(ease(t) * 2, 0, 1));
          qR.setAttribute("opacity", clamp(ease(t) * 2 - 0.5, 0, 1));
          rowsL.forEach(function (r, i) { r.setAttribute("opacity", clamp(ease(t) * 2.6 - 0.2 - i * 0.22, 0, 1)); });
          rowsR.forEach(function (r, i) { r.setAttribute("opacity", clamp(ease(t) * 2.6 - 0.5 - i * 0.22, 0, 1)); });
        }
      };
    });

  /* ============ scene 2 — atrous convolution rates (eq 1) ============ */
  step("Atrous convolution inserts r\u22121 holes between kernel taps: a 3\u00D73 kernel with rate r sees a (2r+1)\u00D7(2r+1) region \u2014 the same 9 weights, a much wider field of view.",
    "Eq. 1: y[i\u2080] = \u03A3\u2096 x[i\u2080 + r\u00B7k]\u00B7w[k] \u2014 output stride controlled with zero extra parameters",
    function (g) {
      var q = S("g", {}, g);
      TX(q, 60, 122, "y[i\u2080] = \u03A3\u2096 x[i\u2080 + r\u00B7k] \u00B7 w[k]   \u2014 9 weights per channel, holes of size r\u22121 between taps", { "font-size": 13.5, fill: C.ink, "font-weight": 700 });
      var taps = [];
      function grid(x0, rate, ttl, sub) {
        var n = 7, cs = 20, c = 3, y0 = 158;
        TX(q, x0 + 70, y0 - 12, ttl, { "font-size": 13, fill: C.teal, "font-weight": 800, "text-anchor": "middle" });
        for (var i = 0; i < n; i++) {
          for (var j = 0; j < n; j++) {
            var di = i - c, dj = j - c;
            var tap = (di === 0 || di === -rate || di === rate) && (dj === 0 || dj === -rate || dj === rate);
            var rc = S("rect", { x: x0 + j * cs, y: y0 + i * cs, width: cs - 2, height: cs - 2, rx: 3, fill: tap ? "#123c37" : "#141b23", stroke: tap ? C.teal : C.line, "stroke-width": 1.2 }, q);
            if (tap) taps.push({ r: rc, d: taps.length });
          }
        }
        TX(q, x0 + 70, y0 + n * cs + 20, sub, { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      }
      grid(90, 1, "rate r = 1", "3\u00D73 field of view");
      grid(400, 2, "rate r = 2", "5\u00D75 field of view");
      grid(710, 3, "rate r = 3", "7\u00D77 field of view");
      TX(q, 60, 356, "Same 9 weights in all three \u2014 only the tap spacing changes. DeepLab picks r per layer so features stay at output stride 16.", { "font-size": 12.5, fill: C.sub });
      TX(q, 60, 378, "That is how a deep ResNet reaches 1/16 resolution without extra downsampling cost.", { "font-size": 12.5, fill: C.teal, "font-weight": 700 });
      return {
        update: function (t) {
          q.setAttribute("opacity", clamp(ease(t) * 1.8, 0, 1));
          taps.forEach(function (tp, i) {
            tp.r.setAttribute("opacity", clamp(ease(t) * 2.4 - 0.3 - (i % 9) * 0.06, 0, 1));
          });
        }
      };
    });

  /* ============ scene 3 — ASPP: parallel scales (Fig. 2) ============ */
  step("ASPP runs the same feature map through parallel branches with different atrous rates \u2014 plus global image pooling \u2014 so the network sees context at many scales at once.",
    "Fig. 2: branches at rate 6 / 12 / 18 + image-level feature, concatenated then 1\u00D71-projected",
    function (g) {
      var q = S("g", {}, g);
      TX(q, 50, 120, "ASPP: parallel atrous branches + image pooling", { "font-size": 14, fill: C.ink, "font-weight": 700 });
      box(q, 50, 180, 150, 140, C.blue, null);
      TX(q, 125, 244, "encoder features", { "font-size": 12.5, fill: C.ink, "font-weight": 700, "text-anchor": "middle" });
      TX(q, 125, 264, "output stride 16", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
      var bl = ["1\u00D71 conv", "3\u00D73 atrous \u2014 rate 6", "3\u00D73 atrous \u2014 rate 12", "3\u00D73 atrous \u2014 rate 18", "image-level avg pool"];
      var bc = [C.blue, C.teal, C.teal, C.teal, C.violet];
      var brs = [];
      for (var i = 0; i < 5; i++) {
        var y = 140 + i * 48;
        var r = S("g", {}, q);
        arrow(r, 200, 250, 280, y + 17, C.dim);
        box(r, 280, y, 210, 34, bc[i], bl[i], 12);
        arrow(r, 490, y + 17, 555, 255, C.dim);
        brs.push(r);
      }
      var cg = S("g", {}, q);
      box(cg, 555, 200, 90, 110, C.orange, null);
      TX(cg, 600, 252, "concat", { "font-size": 12.5, fill: C.ink, "font-weight": 700, "text-anchor": "middle" });
      arrow(cg, 645, 255, 700, 255, C.dim);
      box(cg, 700, 225, 190, 60, C.teal, null);
      TX(cg, 795, 250, "1\u00D71 conv (256)", { "font-size": 12.5, fill: C.ink, "font-weight": 700, "text-anchor": "middle" });
      TX(cg, 795, 270, "\u2192 ASPP output", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
      TX(q, 60, 380, "Small objects rely on rate 6; large ones on rate 12/18; the pooled vector adds object-level context \u2014 all at full 1/16 resolution.", { "font-size": 12, fill: C.sub });
      return {
        update: function (t) {
          q.setAttribute("opacity", clamp(ease(t) * 1.8, 0, 1));
          brs.forEach(function (r, i) { r.setAttribute("opacity", clamp(ease(t) * 2.6 - 0.3 - i * 0.2, 0, 1)); });
          cg.setAttribute("opacity", clamp(ease(t) * 2.6 - 1.2, 0, 1));
        }
      };
    });

  /* ============ scene 4 — ingredient build-up (Tables 1, 2, 5) ============ */
  step("Every ingredient earns its place on Pascal VOC val: the decoder, separable convs (33\u201341% fewer Multiply-Adds), COCO pretraining (+2%) and JFT (+0.8\u20131%) stack up.",
    "Tables 1, 2, 5: 48-channel concat and two [3\u00D73, 256] blocks are the decoder sweet spot",
    function (g) {
      var q = S("g", {}, g);
      box(q, 40, 108, 460, 272, C.line, null);
      TX(q, 58, 132, "VOC val mIOU \u2014 build-up on Xception-65 (Table 5)", { "font-size": 13, fill: C.ink, "font-weight": 700 });
      var bars = [
        { lab: "Xception", v: 79.17, col: "#3f7fbf" },
        { lab: "+dec", v: 79.93, col: "#3f7fbf" },
        { lab: "+SC+COCO", v: 82.20, col: "#1c9e8f" },
        { lab: "+JFT", v: 83.03, col: "#1c9e8f" }
      ];
      var by = 330, bs = [];
      S("line", { x1: 58, y1: by, x2: 480, y2: by, stroke: C.dim, "stroke-width": 1.2 }, q);
      bars.forEach(function (b, i) {
        var h = (b.v - 78) * 34, x = 70 + i * 104;
        var r = S("rect", { x: x, y: by - h, width: 80, height: h, rx: 4, fill: b.col }, q);
        var tv = TX(q, x + 40, by - h - 6, b.v.toFixed(2), { "font-size": 11, fill: C.ink, "font-weight": 800, "text-anchor": "middle" });
        TX(q, x + 40, by + 18, b.lab, { "font-size": 10.5, fill: C.sub, "text-anchor": "middle" });
        bs.push({ r: r, h: h, tv: tv });
      });
      TX(q, 58, 370, "SC: 33\u201341% fewer MACs \u00B7 COCO: +2% \u00B7 JFT: +0.8\u20131%", { "font-size": 11.5, fill: C.teal, "font-weight": 700 });
      box(q, 540, 108, 380, 272, C.line, null);
      TX(q, 558, 132, "Decoder sweet spots (Tables 1\u20132)", { "font-size": 13, fill: C.ink, "font-weight": 700 });
      TX(q, 558, 160, "channels after concat \u2014 Table 1", { "font-size": 11.5, fill: C.sub });
      var chs = ["8 \u2192 77.61", "16 \u2192 77.92", "32 \u2192 78.16", "48 \u2192 78.21  \u2714", "64 \u2192 77.94"];
      chs.forEach(function (s, i) {
        TX(q, 570, 184 + i * 24, s, { "font-size": 12, fill: i === 3 ? C.teal : C.sub, "font-weight": i === 3 ? 800 : 400 });
      });
      TX(q, 558, 312, "[3\u00D73, 256] blocks \u2014 Table 2:", { "font-size": 11.5, fill: C.sub });
      TX(q, 558, 334, "\u00D71 \u2192 78.21    \u00D72 \u2192 78.85 \u2714    \u00D73 \u2192 78.02", { "font-size": 11.5, fill: C.teal, "font-weight": 700 });
      TX(q, 558, 360, "48 ch + two 3\u00D73 blocks: more is not better.", { "font-size": 11, fill: C.dim });
      return {
        update: function (t) {
          q.setAttribute("opacity", clamp(ease(t) * 1.8, 0, 1));
          bs.forEach(function (b, i) {
            var k = clamp(ease(t) * 2.4 - 0.3 - i * 0.25, 0, 1);
            var h = b.h * k;
            b.r.setAttribute("height", Math.max(h, 0.1));
            b.r.setAttribute("y", by - h);
            b.tv.setAttribute("y", by - h - 6);
            b.tv.setAttribute("opacity", k > 0.95 ? 1 : 0);
          });
        }
      };
    });

  /* ============ scene 5 — headline: SOTA on two benchmarks ============ */
  step("The final recipe \u2014 output stride 8, frozen BN, strongest backbone \u2014 takes Pascal VOC test to 89.0% mIOU and Cityscapes test to 82.1%, state of the art at the time.",
    "Tables 6, 7(b): DeepLabv3+ (Xception, JFT) 89.0 VOC test \u00B7 82.1 Cityscapes test mIOU",
    function (g) {
      var q = S("g", {}, g);
      TX(q, 60, 124, "Pascal VOC test mIOU (Table 6)", { "font-size": 15, fill: C.ink, "font-weight": 800 });
      var bars = [
        { lab: "ResNet-38", v: 84.9, col: "#3f7fbf" },
        { lab: "PSPNet", v: 85.4, col: "#3f7fbf" },
        { lab: "DeepLabv3", v: 85.7, col: "#3f7fbf" },
        { lab: "DLv3+", v: 87.8, col: "#1c9e8f" },
        { lab: "DLv3+ JFT", v: 89.0, col: "#c084fc" }
      ];
      var by = 340, bs = [];
      S("line", { x1: 60, y1: by, x2: 730, y2: by, stroke: C.dim, "stroke-width": 1.2 }, q);
      bars.forEach(function (b, i) {
        var h = (b.v - 83) * 30, x = 70 + i * 136;
        var r = S("rect", { x: x, y: by - h, width: 104, height: h, rx: 4, fill: b.col }, q);
        var tv = TX(q, x + 52, by - h - 7, b.v.toFixed(1), { "font-size": 13, fill: C.ink, "font-weight": 800, "text-anchor": "middle" });
        TX(q, x + 52, by + 18, b.lab, { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
        bs.push({ r: r, h: h, tv: tv });
      });
      TX(q, 762, 180, "Cityscapes test:", { "font-size": 12.5, fill: C.sub });
      TX(q, 762, 206, "82.1 mIOU", { "font-size": 21, fill: C.teal, "font-weight": 800 });
      TX(q, 762, 230, "state of the art", { "font-size": 12, fill: C.teal, "font-weight": 700 });
      TX(q, 762, 272, "trimap boundary loss:", { "font-size": 12.5, fill: C.sub });
      TX(q, 762, 294, "+4.8 / +5.4 mIOU", { "font-size": 13.5, fill: C.orange, "font-weight": 800 });
      TX(q, 762, 312, "ResNet / Xception (Fig. 5a)", { "font-size": 10.5, fill: C.dim });
      var ctr = makeCounters(q, [
        { x: 300, c: "#c084fc", label: "VOC test mIOU (Table 6)" },
        { x: 660, c: C.teal, label: "Cityscapes test mIOU (Table 7b)" }
      ]);
      return {
        update: function (t) {
          q.setAttribute("opacity", clamp(ease(t) * 1.6, 0, 1));
          bs.forEach(function (b, i) {
            var k = clamp(ease(t) * 2.2 - 0.3 - i * 0.15, 0, 1);
            var h = b.h * k;
            b.r.setAttribute("height", Math.max(h, 0.1));
            b.r.setAttribute("y", by - h);
            b.tv.setAttribute("y", by - h - 7);
            b.tv.setAttribute("opacity", k > 0.95 ? 1 : 0);
          });
          ctr.set(["89.0", "82.1"]);
          if (ease(t) > 0.75) { ctr.hide(false); }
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
    TX(svg, 40, 54, "DeepLabv3+: a small decoder, crisp edges", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Atrous convs, multi-scale pooling, and a simple decoder: 89.0% mIOU on Pascal VOC test.",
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
