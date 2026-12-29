/* mask-rcnn-iccv2017 — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/mask-rcnn-iccv2017.js"></script>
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
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  function fmt(n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
  /* deterministic PRNG so every visitor sees the same clip */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  /* ---------- shared pieces ---------- */
  function legend(parent, items, y) {
    var x = 40, i, it;
    for (i = 0; i < items.length; i++) {
      it = items[i];
      S("rect", { x: x, y: y - 11, width: 13, height: 13, rx: 3, fill: it.c }, parent);
      var t = TX(parent, x + 19, y, it.label, { "font-size": 15 });
      x += 19 + it.label.length * 7.6 + 26;
    }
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

    /* ============ scene 1 — propose 1000 boxes ============ */
  step("The RPN scans the feature pyramid and proposes 1,000 candidate boxes.",
    "RPN on the FPN pyramid: 1,000 proposals per image; boxes overlap the objects of interest",
    function (g) {
      S("rect", { x: 50, y: 140, width: 420, height: 260, rx: 8, fill: "#141a21", stroke: C.line }, g);
      var r = mulberry32(21), els = [], i;
      for (i = 0; i < 60; i++)
        els.push(S("rect", {
          x: 60 + r() * 380, y: 150 + r() * 230, width: 30 + r() * 70, height: 25 + r() * 60,
          rx: 2, fill: "none", stroke: C.teal, "stroke-width": 1.4, opacity: 0
        }, g));
      S("rect", { x: 150, y: 200, width: 90, height: 150, rx: 2, fill: "none", stroke: C.orange, "stroke-width": 2.5 }, g);
      TX(g, 195, 372, "person (toy)", { "font-size": 15, "text-anchor": "middle", fill: C.orange });
      var steps = [["C4", "backbone"], ["C5", ""], ["P2…P6", "pyramid"]];
      for (i = 0; i < 3; i++) {
        S("rect", { x: 520 + i * 60, y: 300 - i * 40, width: 50, height: 20 + i * 10, rx: 3, fill: C.blue, opacity: 0.7 }, g);
        TX(g, 545 + i * 60, 340, steps[i][0], { "font-size": 15, "text-anchor": "middle", fill: C.dim });
      }
      TX(g, 520, 170, "feature pyramid", { "font-size": 17, fill: C.sub });
      TX(g, 520, 200, "RPN proposes on every level", { "font-size": 16, fill: C.dim });
      TX(g, 520, 230, "then merges by size", { "font-size": 16, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "proposals per image" },
        { x: 480, c: C.orange, label: "COCO classes" },
        { x: 780, c: C.blue, label: "pyramid levels used" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (i = 0; i < els.length; i++) els[i].setAttribute("opacity", clamp(e * 64 - i, 0, 1) * 0.5);
          ctr.set([fmt(1000), fmt(80), "5"]);
        }
      };
    });

  /* ============ scene 2 — RoIAlign vs RoIPool ============ */
  step("RoIAlign samples features without rounding — RoIPool's quantization wrecks masks.",
    "RoIPool rounds bin corners; RoIAlign bilinear-samples 4 points per corner — up to +50% mask gain",
    function (g) {
      var i, j;
      function grid(x0) {
        for (i = 0; i < 64; i++)
          S("rect", { x: x0 + (i % 8) * 20, y: 160 + Math.floor(i / 8) * 20, width: 19, height: 19, rx: 2, fill: "#1a222c", stroke: C.line, "stroke-width": 0.6 }, g);
      }
      grid(60); grid(520);
      TX(g, 140, 140, "RoIPool — rounds", { "font-size": 17, "text-anchor": "middle", fill: C.red });
      TX(g, 600, 140, "RoIAlign — interpolates", { "font-size": 17, "text-anchor": "middle", fill: C.teal });
      /* RoIPool: true bin edge at 3.4 cells, quantized to 3 */
      S("line", { x1: 60 + 3.4 * 20, y1: 155, x2: 60 + 3.4 * 20, y2: 290, stroke: C.orange, "stroke-width": 1.5, "stroke-dasharray": "4 3" }, g);
      var q = S("line", { x1: 60 + 3 * 20, y1: 155, x2: 60 + 3 * 20, y2: 290, stroke: C.red, "stroke-width": 2 }, g);
      S("path", { d: "M" + (60 + 3.4 * 20) + " 150 L" + (60 + 3 * 20 + 2) + " 150", stroke: C.red, "stroke-width": 2 }, g);
      TX(g, 60, 340, "bin edge 3.4 → rounded to 3:", { "font-size": 15, fill: C.dim });
      TX(g, 60, 363, "features taken from the wrong cells", { "font-size": 15, fill: C.red });
      /* RoIAlign: 4 bilinear sample points per bin corner */
      var dots = [];
      for (i = 1; i < 3; i++)
        for (j = 1; j < 3; j++) {
          dots.push(S("circle", { cx: 520 + i * 60 + 7, cy: 160 + j * 60 + 7, r: 3.5, fill: C.teal, opacity: 0 }, g));
          dots.push(S("circle", { cx: 520 + i * 60 - 7, cy: 160 + j * 60 + 7, r: 3.5, fill: C.teal, opacity: 0 }, g));
          dots.push(S("circle", { cx: 520 + i * 60 + 7, cy: 160 + j * 60 - 7, r: 3.5, fill: C.teal, opacity: 0 }, g));
          dots.push(S("circle", { cx: 520 + i * 60 - 7, cy: 160 + j * 60 - 7, r: 3.5, fill: C.teal, opacity: 0 }, g));
        }
      S("rect", { x: 573, y: 213, width: 74, height: 74, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
      TX(g, 520, 340, "exact bin corners, 4 samples each;", { "font-size": 15, fill: C.dim });
      TX(g, 520, 363, "one 7×7 pooled grid per proposal", { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.red, label: "RoIPool corner shift" },
        { x: 480, c: C.teal, label: "samples per bin corner" },
        { x: 780, c: C.orange, label: "relative mask-accuracy gain" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          q.setAttribute("opacity", clamp(e * 2, 0, 1));
          for (i = 0; i < dots.length; i++) dots[i].setAttribute("opacity", clamp(e * 40 - i, 0, 1));
          ctr.set(["quantized", fmt(4), "+50%"]);
        }
      };
    });

  /* ============ scene 3 — two heads ============ */
  step("One pooled feature grid feeds two heads: box classification + a mask branch (toy 0.93).",
    "box head: class + refined box; mask head: 4 conv 256-d + deconv → one k×k mask per RoI",
    function (g) {
      var pool = [], i;
      for (i = 0; i < 49; i++)
        pool.push(S("rect", { x: 60 + (i % 7) * 16, y: 190 + Math.floor(i / 7) * 16, width: 14, height: 14, rx: 2, fill: C.blue, opacity: 0 }, g));
      TX(g, 116, 320, "RoIAlign 7×7", { "font-size": 15, "text-anchor": "middle", fill: C.dim });
      S("path", { d: "M180 210 Q240 170 290 165", stroke: C.orange, fill: "none", "stroke-width": 1.6 }, g);
      S("path", { d: "M180 260 Q240 300 290 305", stroke: C.teal, fill: "none", "stroke-width": 1.6 }, g);
      S("rect", { x: 290, y: 140, width: 220, height: 60, rx: 8, fill: "#1a222c", stroke: C.orange }, g);
      TX(g, 400, 165, "box head", { "text-anchor": "middle", fill: C.orange });
      TX(g, 400, 188, "person · 0.93 (toy)", { "text-anchor": "middle", fill: C.sub, "font-size": 15 });
      S("rect", { x: 290, y: 275, width: 220, height: 60, rx: 8, fill: "#1a222c", stroke: C.teal }, g);
      TX(g, 400, 300, "mask head (FCN)", { "text-anchor": "middle", fill: C.teal });
      TX(g, 400, 323, "14×14 logits (FPN: 28×28)", { "text-anchor": "middle", fill: C.sub, "font-size": 15 });
      /* person mask on a 14x14 grid */
      var mask = [
        ".....####......", "....######....", "....######....", ".....####.....",
        "...########...", "..############", "..##.####.##..", "..##.####.##..",
        "..##.####.##..", ".....####.....", "....##..##....", "....##..##....",
        "....##..##....", "...###..###..."
      ];
      var mels = [];
      for (i = 0; i < 196; i++)
        mels.push(S("rect", {
          x: 560 + (i % 14) * 14, y: 150 + Math.floor(i / 14) * 14, width: 13, height: 13, rx: 2,
          fill: mask[Math.floor(i / 14)][i % 14] === "#" ? C.teal : "#1a222c", opacity: 0
        }, g));
      TX(g, 658, 368, "mask for the person box", { "font-size": 15, "text-anchor": "middle", fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "class score (toy)" },
        { x: 480, c: C.teal, label: "mask grid" },
        { x: 780, c: C.blue, label: "pooled features" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (i = 0; i < 49; i++) pool[i].setAttribute("opacity", clamp(e * 53 - i, 0, 1) * 0.9);
          for (i = 0; i < 196; i++) mels[i].setAttribute("opacity", clamp(e * 2 * 196 - i, 0, 1));
          ctr.set(["0.93", "14×14", "7×7"]);
        }
      };
    });

  /* ============ scene 4 — decoupled masks ============ */
  step("Masks use per-class sigmoids — no competition between classes; only the GT class trains.",
    "K = 80 binary masks via sigmoid + BCE; class loss stays in the box head; binarize at 0.5",
    function (g) {
      var chips = [], i;
      for (i = 0; i < 80; i++)
        chips.push(S("rect", {
          x: 60 + (i % 20) * 24, y: 150 + Math.floor(i / 20) * 40, width: 20, height: 30, rx: 3,
          fill: i === 13 ? C.teal : "#1a222c", stroke: C.line, opacity: 0
        }, g));
      TX(g, 60, 350, "80 mask channels — sigmoid per class, not softmax", { "font-size": 16, fill: C.sub });
      TX(g, 60, 378, "the 'person' chip is the only one trained on person boxes", { "font-size": 15, fill: C.dim });
      S("rect", { x: 560, y: 170, width: 320, height: 12, rx: 6, fill: C.line }, g);
      var knob = S("circle", { cx: 560, cy: 176, r: 10, fill: C.teal }, g);
      TX(g, 560, 210, "0.0", { "font-size": 15, fill: C.dim });
      TX(g, 880, 210, "1.0", { "font-size": 15, fill: C.dim, "text-anchor": "end" });
      TX(g, 720, 210, "threshold 0.5 → binary", { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
      TX(g, 560, 260, "L = L_cls + L_box + L_mask", { "font-size": 17, fill: C.ink });
      TX(g, 560, 292, "L_mask touches only the ground-truth channel", { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "mask channels (K)" },
        { x: 480, c: C.orange, label: "binarize at" },
        { x: 780, c: C.blue, label: "classes competing in mask head" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (i = 0; i < 80; i++) chips[i].setAttribute("opacity", clamp(e * 84 - i, 0, 1));
          knob.setAttribute("cx", lerp(560, 720, ease(clamp((t - 0.5) / 0.5, 0, 1))));
          ctr.set([fmt(80), "0.5", fmt(0)]);
        }
      };
    });

  /* ============ scene 5 — results ============ */
  step("Mask R-CNN beats the COCO 2016 challenge winners; 35.7 Mask AP with ResNet-101-FPN.",
    "COCO test-dev Mask AP: 33.1 (C4) / 35.7 (FPN) / 37.1 (ResNeXt-FPN) vs 24.6 MNC, 33.6 FCIS",
    function (g) {
      var rows = [
        ["MNC (2015 winner)", 24.6, C.grey], ["FCIS+++ (2016 winner)", 33.6, C.grey],
        ["Mask R-CNN C4", 33.1, C.blue], ["Mask R-CNN FPN", 35.7, C.teal], ["Mask R-CNN ResNeXt-FPN", 37.1, C.orange]
      ];
      var bars = [], labs = [], i;
      for (i = 0; i < rows.length; i++) {
        TX(g, 40, 156 + i * 46, rows[i][0], { "font-size": 16, fill: C.sub });
        bars.push(S("rect", { x: 320, y: 142 + i * 46, width: 0, height: 20, rx: 4, fill: rows[i][2] }, g));
        labs.push(TX(g, 330, 158 + i * 46, rows[i][1].toFixed(1), { "font-size": 17, "font-weight": 700, fill: rows[i][2], opacity: 0 }));
      }
      TX(g, 40, 400, "instance segmentation, COCO test-dev Mask AP", { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "best Mask AP" },
        { x: 480, c: C.teal, label: "Mask AP · ResNet-101-FPN" },
        { x: 780, c: C.blue, label: "COCO tasks: beats prior winners" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (i = 0; i < bars.length; i++) {
            var w = (rows[i][1] - 20) * 12 * clamp(e * 6 - i, 0, 1);
            bars[i].setAttribute("width", w);
            labs[i].setAttribute("x", 330 + w);
            labs[i].setAttribute("opacity", clamp(e * 6 - i - 0.4, 0, 1));
          }
          ctr.set(["37.1", "35.7", "3 / 3"]);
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
    TX(svg, 40, 54, "How Mask R-CNN segments instances", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Faster R-CNN plus one parallel branch that paints a pixel mask per box \u2014 RoIAlign keeps features aligned.", { "font-size": 17, fill: C.sub });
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