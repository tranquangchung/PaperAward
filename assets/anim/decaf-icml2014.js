/* DeCAF (ICML 2014) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/decaf-icml2014.js"></script>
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
  /* deterministic PRNG so every visitor sees the same clip */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  /* dropout mask for the 4,096-dim feature row (deterministic, ~50% kept) */
  var NDOTS = 40;
  var DROPOUT = (function () {
    var r = mulberry32(7), keep = [], i;
    for (i = 0; i < NDOTS; i++) keep.push(r() < 0.5);
    return keep;
  })();

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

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

  /* the frozen AlexNet stack: 5 conv + fc6 + fc7 + fc8 */
  function layerStack(g, x0, y, w, h, gap, opts) {
    opts = opts || {};
    var names = ["conv 1", "conv 2", "conv 3", "conv 4", "conv 5", "fc 6", "fc 7", "fc 8"];
    var out = [], i, x, kind, fill, stroke, tx;
    for (i = 0; i < 8; i++) {
      x = x0 + i * (w + gap);
      kind = i < 5 ? "conv" : "fc";
      if (opts.dimLast && i === 7) { fill = "#141b23"; stroke = C.dim; tx = C.dim; }
      else if (kind === "conv") { fill = "#152a41"; stroke = C.blue; tx = C.blue; }
      else { fill = "#123528"; stroke = C.teal; tx = C.teal; }
      S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: fill, stroke: stroke,
        "stroke-width": 1.5, opacity: 0 }, g);
      var t1 = TX(g, x + w / 2, y + h / 2 - (opts.sub ? 6 : -6), names[i],
        { "font-size": opts.small ? 13 : 15, "font-weight": 700, fill: tx,
          "text-anchor": "middle", opacity: 0 });
      var items = [{ r: g.children[g.children.length - 2], t: t1 }];
      if (opts.sub) {
        var t2 = TX(g, x + w / 2, y + h / 2 + 16, opts.sub[i] || "",
          { "font-size": 11, fill: C.dim, "text-anchor": "middle", opacity: 0 });
        items.push({ r: t2, t: t2 });
      }
      out.push({ rect: items[0].r, texts: items.map(function (it) { return it.t; }) });
    }
    return out;
  }

  /* ============ scene 1 — a CNN trained once, then frozen ============ */
  step("One CNN, trained once on ImageNet — then frozen forever.",
    "AlexNet (Krizhevsky 2012): 5 conv + 3 fully-connected layers over 224×224 images",
    function (g) {
      /* image thumbnail */
      var img = S("g", { opacity: 0 }, g);
      S("rect", { x: 62, y: 178, width: 150, height: 150, rx: 10, fill: "#1a232e",
        stroke: C.line, "stroke-width": 1.5 }, img);
      S("circle", { cx: 105, cy: 218, r: 14, fill: C.orange, opacity: 0.9 }, img);
      S("path", { d: "M70 312 L118 252 L150 292 L172 268 L204 312 Z", fill: "#2c3a49" }, img);
      TX(g, 137, 358, "224 × 224 crop", { "font-size": 15, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      var imgCap = g.children[g.children.length - 1];

      /* arrow image → stack */
      var arr = S("path", { d: "M228 253 L282 253 M272 245 L284 253 L272 261", fill: "none",
        stroke: C.sub, "stroke-width": 2, opacity: 0 }, g);

      /* frozen badge */
      var badge = S("g", { opacity: 0 }, g);
      S("rect", { x: 420, y: 128, width: 320, height: 36, rx: 18, fill: "#241d10",
        stroke: C.orange, "stroke-width": 1.5 }, badge);
      TX(badge, 580, 152, "weights frozen · no updates", { "font-size": 16, "font-weight": 700,
        fill: C.orange, "text-anchor": "middle" });

      var stack = layerStack(g, 292, 200, 62, 110, 12,
        { dimLast: true, sub: ["", "", "", "", "", "", "", "dropped"] });

      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "input pixels" },
        { x: 480, c: C.teal, label: "frozen layers" },
        { x: 780, c: C.orange, label: "weights updated" }
      ]);
      ctr.set(["224 × 224", "8", "0"]);
      ctr.hide(0);

      return {
        update: function (t) {
          img.setAttribute("opacity", clamp(t / 0.15, 0, 1));
          imgCap.setAttribute("opacity", clamp(t / 0.15, 0, 1));
          arr.setAttribute("opacity", clamp((t - 0.15) / 0.1, 0, 1));
          for (var i = 0; i < stack.length; i++) {
            var o = clamp((t - 0.22 - i * 0.05) / 0.12, 0, 1);
            stack[i].rect.setAttribute("opacity", o);
            for (var j = 0; j < stack[i].texts.length; j++) stack[i].texts[j].setAttribute("opacity", o);
          }
          badge.setAttribute("opacity", clamp((t - 0.7) / 0.12, 0, 1));
          ctr.hide(clamp((t - 0.75) / 0.15, 0, 1));
        }
      };
    });

  /* ============ scene 2 — slice out DeCAF 5 / 6 / 7 ============ */
  step("Slice the activations: DeCAF 5, 6 and 7 — no fine-tuning.",
    "DeCAF 7 = final hidden layer (fc7) · DeCAF 6 = fc6 · DeCAF 5 = last conv layer",
    function (g) {
      var stack = layerStack(g, 90, 190, 74, 84, 16, { small: true });
      var i, x;
      for (i = 0; i < 8; i++) {
        x = 90 + i * 90 + 37;
        if (i < 7) S("path", { d: "M" + (x + 8) + " 232 L" + (x + 24) + " 232", stroke: C.dim,
          "stroke-width": 1.5, opacity: 0 }, g);
      }
      /* tap rings on conv5 / fc6 / fc7 */
      var taps = [
        { i: 4, label: "DeCAF 5 — last conv layer (12,544-d)", y: 316, c: C.blue },
        { i: 5, label: "DeCAF 6 — first FC layer (4,096-d)", y: 352, c: C.teal },
        { i: 6, label: "DeCAF 7 — final hidden layer (4,096-d)", y: 388, c: C.orange }
      ];
      var tapEls = [];
      for (i = 0; i < taps.length; i++) {
        x = 90 + taps[i].i * 90 + 37;
        var grp = S("g", { opacity: 0 }, g);
        S("rect", { x: 90 + taps[i].i * 90 - 5, y: 185, width: 84, height: 94, rx: 12,
          fill: "none", stroke: taps[i].c, "stroke-width": 3 }, grp);
        S("line", { x1: x, y1: 283, x2: x, y2: taps[i].y - 26, stroke: taps[i].c,
          "stroke-width": 1.5, "stroke-dasharray": "4 4" }, grp);
        TX(grp, 40, taps[i].y, taps[i].label, { "font-size": 16, "font-weight": 700, fill: taps[i].c });
        tapEls.push(grp);
      }
      var note = TX(g, 920, 160, "features straight off the shelf —",
        { "font-size": 16, "text-anchor": "end", fill: C.sub, opacity: 0 });
      var note2 = TX(g, 920, 184, "the CNN never sees your task labels",
        { "font-size": 16, "text-anchor": "end", fill: C.sub, opacity: 0 });

      var ctr = makeCounters(g, [
        { x: 220, c: C.blue, label: "DeCAF 5 dims" },
        { x: 480, c: C.teal, label: "DeCAF 6 dims" },
        { x: 740, c: C.orange, label: "DeCAF 7 dims" }
      ]);
      ctr.set([fmt(12544), fmt(4096), fmt(4096)]);
      ctr.hide(0);

      return {
        update: function (t) {
          for (var k = 0; k < stack.length; k++) {
            var o = clamp((t - k * 0.04) / 0.12, 0, 1);
            stack[k].rect.setAttribute("opacity", o);
            for (var j = 0; j < stack[k].texts.length; j++) stack[k].texts[j].setAttribute("opacity", o);
          }
          for (var m = 0; m < tapEls.length; m++)
            tapEls[m].setAttribute("opacity", clamp((t - 0.35 - m * 0.12) / 0.12, 0, 1));
          var no = clamp((t - 0.6) / 0.15, 0, 1);
          note.setAttribute("opacity", no); note2.setAttribute("opacity", no);
          ctr.hide(clamp((t - 0.7) / 0.15, 0, 1));
        }
      };
    });

  /* ============ scene 3 — dropout on the 4,096-dim feature ============ */
  step("Dropout on the feature vector: zero half the units at train time.",
    "train: zero ≈50% of the 4,096 activations · test: multiply everything by 0.5",
    function (g) {
      var i, x;
      TX(g, 60, 168, "TRAIN — dropout mask zeroes ≈half the units", { "font-size": 16, "font-weight": 700, fill: C.ink, opacity: 0 });
      var labTrain = g.children[g.children.length - 1];
      var dots = [], zeros = 0;
      for (i = 0; i < NDOTS; i++) {
        x = 60 + i * 21.5;
        dots.push(S("circle", { cx: x, cy: 196, r: 8, fill: C.teal, opacity: 0 }, g));
        if (!DROPOUT[i]) zeros++;
      }
      var capT = TX(g, 480, 240, fmt(zeros) + " of " + NDOTS + " shown units zeroed (≈2,048 of 4,096)",
        { "font-size": 15, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 60, 296, "TEST — every unit survives, scaled by 0.5", { "font-size": 16, "font-weight": 700, fill: C.ink, opacity: 0 });
      var labTest = g.children[g.children.length - 1];
      var dots2 = [];
      for (i = 0; i < NDOTS; i++) {
        x = 60 + i * 21.5;
        dots2.push(S("circle", { cx: x, cy: 324, r: 8, fill: C.orange, opacity: 0 }, g));
      }
      var tag = TX(g, 480, 368, "h_test = 0.5 × h_train", { "font-size": 15, "text-anchor": "middle", fill: C.sub, opacity: 0 });

      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "feature dims" },
        { x: 480, c: C.red, label: "zeroed at train" },
        { x: 760, c: C.orange, label: "scale at test" }
      ]);
      ctr.set([fmt(4096), "≈" + fmt(2048), "×0.5"]);
      ctr.hide(0);

      return {
        update: function (t) {
          var o0 = clamp(t / 0.12, 0, 1);
          labTrain.setAttribute("opacity", o0);
          for (var i = 0; i < NDOTS; i++) {
            var o = clamp((t - 0.08 - i * 0.004) / 0.08, 0, 1);
            dots[i].setAttribute("opacity", o);
            /* mask snaps on between t=0.45 and t=0.65 */
            var m = clamp((t - 0.45) / 0.2, 0, 1);
            dots[i].setAttribute("fill", (!DROPOUT[i] && m > 0.5) ? "#2a3542" : C.teal);
            dots[i].setAttribute("stroke", (!DROPOUT[i] && m > 0.5) ? C.dim : "none");
            dots[i].setAttribute("stroke-width", "1.5");
          }
          capT.setAttribute("opacity", clamp((t - 0.6) / 0.12, 0, 1));
          var o1 = clamp((t - 0.62) / 0.12, 0, 1);
          labTest.setAttribute("opacity", o1);
          for (var j = 0; j < NDOTS; j++)
            dots2[j].setAttribute("opacity", clamp((t - 0.66 - j * 0.004) / 0.08, 0, 1));
          tag.setAttribute("opacity", clamp((t - 0.82) / 0.1, 0, 1));
          ctr.hide(clamp((t - 0.8) / 0.15, 0, 1));
        }
      };
    });

  /* ============ scene 4 — only a tiny linear head is learned ============ */
  step("Everything except a tiny linear head stays frozen.",
    "Only the classifier is learned — with 30 labeled images per class it already wins",
    function (g) {
      var body = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 160, width: 520, height: 180, rx: 12, fill: "#141b23",
        stroke: C.line, "stroke-width": 1.5, "stroke-dasharray": "6 6" }, body);
      TX(body, 320, 236, "frozen AlexNet", { "font-size": 22, "font-weight": 800,
        fill: C.sub, "text-anchor": "middle" });
      TX(body, 320, 266, "DeCAF 5 / 6 / 7 features — identical weights for every task",
        { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      var arr = S("path", { d: "M592 250 L648 250 M636 242 L650 250 L636 258", fill: "none",
        stroke: C.sub, "stroke-width": 2.5, opacity: 0 }, g);
      var head = S("g", { opacity: 0 }, g);
      S("rect", { x: 662, y: 200, width: 238, height: 100, rx: 12, fill: "#123528",
        stroke: C.teal, "stroke-width": 2 }, head);
      TX(head, 781, 242, "linear head", { "font-size": 21, "font-weight": 800,
        fill: C.teal, "text-anchor": "middle" });
      TX(head, 781, 270, "SVM or logistic regression", { "font-size": 14,
        fill: C.sub, "text-anchor": "middle" });
      var note = TX(g, 480, 388, "the only learned part of the whole system",
        { "font-size": 16, "text-anchor": "middle", fill: C.orange, opacity: 0 });

      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "labels per class (Caltech-101)" },
        { x: 480, c: C.blue, label: "images / s on 8-core CPU" },
        { x: 760, c: C.orange, label: "fine-tuning steps" }
      ]);
      ctr.set(["30", "≈40", "0"]);
      ctr.hide(0);

      return {
        update: function (t) {
          body.setAttribute("opacity", clamp(t / 0.2, 0, 1));
          arr.setAttribute("opacity", clamp((t - 0.3) / 0.15, 0, 1));
          head.setAttribute("opacity", clamp((t - 0.45) / 0.2, 0, 1));
          note.setAttribute("opacity", clamp((t - 0.68) / 0.14, 0, 1));
          ctr.hide(clamp((t - 0.72) / 0.15, 0, 1));
        }
      };
    });

  /* ============ scene 5 — headline results ============ */
  step("Frozen features win: 86.9% on Caltech-101, 94.8% across domains.",
    "mean per-class accuracy · DeCAF 6 + SVM + dropout · Office Dslr→Webcam, no adaptation",
    function (g) {
      var base = 360, scale = 2.0; /* px per accuracy point */
      function bar(x, val, color, lab, best) {
        var grp = S("g", { opacity: 0 }, g);
        var h = val * scale;
        S("rect", { x: x, y: base - h, width: 64, height: h, rx: 4, fill: color,
          opacity: best ? 1 : 0.85 }, grp);
        TX(grp, x + 32, base - h - 10, (best ? "" : "") + val.toFixed(2) + "%",
          { "font-size": 16, "font-weight": 800, fill: best ? color : C.sub, "text-anchor": "middle" });
        TX(grp, x + 32, base + 24, lab, { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
        return grp;
      }
      TX(g, 236, 120, "Caltech-101 · 30 train / class", { "font-size": 17, "font-weight": 700,
        fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var tA = g.children[g.children.length - 1];
      var b1 = bar(80, 63.29, C.blue, "DeCAF 5");
      var b2 = bar(176, 84.30, C.blue, "DeCAF 6");
      var b3 = bar(272, 86.91, C.teal, "+ SVM + dropout", true);
      var prior = S("g", { opacity: 0 }, g);
      S("line", { x1: 70, y1: base - 84.3 * scale, x2: 348, y2: base - 84.3 * scale,
        stroke: C.red, "stroke-width": 1.5, "stroke-dasharray": "5 5" }, prior);
      TX(prior, 352, base - 84.3 * scale + 5, "prior best 84.3", { "font-size": 13, fill: C.red });

      TX(g, 700, 120, "Office · Dslr → Webcam", { "font-size": 17, "font-weight": 700,
        fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var tB = g.children[g.children.length - 1];
      var c1 = bar(580, 46.32, C.red, "SURF");
      var c2 = bar(700, 94.79, C.teal, "DeCAF 6 SVM", true);

      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "Caltech-101 best" },
        { x: 480, c: C.teal, label: "Office Dslr → Webcam" },
        { x: 760, c: C.orange, label: "fine-tuning" }
      ]);
      ctr.set(["86.91%", "94.79%", "none"]);
      ctr.hide(0);

      return {
        update: function (t) {
          tA.setAttribute("opacity", clamp(t / 0.12, 0, 1));
          tB.setAttribute("opacity", clamp((t - 0.3) / 0.12, 0, 1));
          var bs = [b1, b2, b3, prior, c1, c2];
          for (var i = 0; i < bs.length; i++)
            bs[i].setAttribute("opacity", clamp((t - 0.08 - i * 0.09) / 0.12, 0, 1));
          ctr.hide(clamp((t - 0.72) / 0.15, 0, 1));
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
    TX(svg, 40, 54, "DeCAF: freeze a CNN, get universal features", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Freeze AlexNet after ImageNet: hidden activations + a linear head beat hand-crafted features.",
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