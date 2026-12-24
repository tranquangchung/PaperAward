/* segment-anything-iccv2023 — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/OUTsegment-anything-iccv2023.js"></script>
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

    /* ============ scene 1 — any prompt in, valid mask out ============ */
  step("Click a point, drag a box, type a phrase — SAM answers with three masks ranked by confidence.",
    "no categories, no training per dataset — one model for the open world",
    function (g) {
      S("rect", { x: 60, y: 130, width: 320, height: 240, rx: 10, fill: "#1a222c", stroke: C.line }, g);
      TX(g, 76, 156, "the photo", { "font-size": 14, fill: C.dim });
      S("ellipse", { cx: 210, cy: 260, rx: 110, ry: 70, fill: "#2a3644" }, g);
      S("circle", { cx: 300, cy: 200, r: 34, fill: "#2a3644" }, g);
      var dot = S("circle", { cx: 220, cy: 270, r: 7, fill: C.teal, opacity: 0 }, g);
      S("circle", { cx: 220, cy: 270, r: 14, fill: "none", stroke: C.teal, "stroke-width": 2, opacity: 0.5 }, g);
      TX(g, 400, 160, "one click", { "font-size": 16, "font-weight": 700, fill: C.teal });
      var masks = [
        ["whole dog", C.teal, 1], ["part", C.blue, 0.55], ["subpart", C.grey, 0.25]
      ];
      var els = [], i;
      for (i = 0; i < 3; i++) {
        var x = 400 + i * 165;
        els.push(S("rect", { x: x, y: 190, width: 140, height: 105, rx: 8, fill: "#1a222c", stroke: C.line, opacity: 0 }, g));
        els.push(S("ellipse", { cx: x + 70, cy: 242, rx: 52 * masks[i][2], ry: 34 * masks[i][2], fill: masks[i][1], opacity: 0 }, g));
        els.push(TX(g, x, 322, masks[i][0], { "font-size": 15, fill: masks[i][1], opacity: 0 }));
      }
      TX(g, 400, 356, "3 masks \u00b7 IoU head ranks them", { "font-size": 15, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "prompt types" },
        { x: 480, c: C.blue, label: "masks per prompt" },
        { x: 780, c: C.orange, label: "decoder time" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          dot.setAttribute("opacity", clamp(e * 8, 0, 1));
          for (i = 0; i < els.length; i++) els[i].setAttribute("opacity", clamp(e * 8 - 1 - i * 0.5, 0, 1));
          ctr.set(["any", "3", "~50 ms"]);
        }
      };
    });

  /* ============ scene 2 — the cost split ============ */
  step("Cost is split: one heavy ViT-H encodes the image once; the tiny decoder answers each prompt in ~50 ms.",
    "the embedding is reused — the next click never touches the encoder",
    function (g) {
      S("rect", { x: 60, y: 140, width: 300, height: 90, rx: 10, fill: "#1a222c", stroke: C.purple }, g);
      TX(g, 84, 174, "ViT-H/16 encoder", { "font-size": 18, "font-weight": 700, fill: C.purple });
      TX(g, 84, 200, "1024 \u00d7 1024 image \u00b7 runs ONCE", { "font-size": 14, fill: C.sub });
      S("rect", { x: 60, y: 260, width: 300, height: 56, rx: 8, fill: "#241b33", stroke: C.purple }, g);
      TX(g, 84, 294, "image embedding 64\u00d764\u00d7256", { "font-size": 15, fill: C.ink });
      S("line", { x1: 210, y1: 230, x2: 210, y2: 256, stroke: C.purple, "stroke-width": 2, "marker-end": "url(#arr)" }, g);
      var d1 = S("rect", { x: 520, y: 150, width: 220, height: 64, rx: 10, fill: "#1a222c", stroke: C.teal }, g);
      TX(g, 544, 178, "tiny decoder", { "font-size": 16, "font-weight": 700, fill: C.teal });
      TX(g, 544, 200, "click 1 \u00b7 ~50 ms", { "font-size": 14, fill: C.sub });
      var d2 = S("rect", { x: 520, y: 250, width: 220, height: 64, rx: 10, fill: "#1a222c", stroke: C.teal }, g);
      TX(g, 544, 278, "tiny decoder", { "font-size": 16, "font-weight": 700, fill: C.teal });
      TX(g, 544, 300, "click 2 \u00b7 ~50 ms", { "font-size": 14, fill: C.sub });
      S("line", { x1: 516, y1: 182, x2: 364, y2: 280, stroke: C.dim, "stroke-width": 2, "marker-end": "url(#arr)" }, g);
      S("line", { x1: 516, y1: 282, x2: 364, y2: 288, stroke: C.dim, "stroke-width": 2, "marker-end": "url(#arr)" }, g);
      TX(g, 420, 160, "reads the", { "font-size": 14, fill: C.dim });
      TX(g, 420, 180, "same embed", { "font-size": 14, fill: C.dim });
      TX(g, 60, 360, "both clicks share one encoding \u2014 no re-run, no fine-tune", { "font-size": 15, fill: C.ink });
      var ctr = makeCounters(g, [
        { x: 180, c: C.purple, label: "encoder runs per image" },
        { x: 480, c: C.teal, label: "per prompt (CPU)" },
        { x: 780, c: C.orange, label: "masks out" }
      ]);
      return { update: function (t) { ctr.set(["1", "~50 ms", "3"]); } };
    });

  /* ============ scene 3 — inside the decoder ============ */
  step("Two decoder layers let prompt tokens and image embedding read each other; an MLP scores the three masks.",
    "prompt tokens attend to the image and back — twice",
    function (g) {
      S("rect", { x: 80, y: 150, width: 200, height: 150, rx: 10, fill: "#132638", stroke: C.blue }, g);
      TX(g, 100, 180, "prompt tokens", { "font-size": 15, "font-weight": 700, fill: C.blue });
      S("circle", { cx: 130, cy: 230, r: 10, fill: C.blue }, g);
      S("circle", { cx: 180, cy: 230, r: 10, fill: C.blue }, g);
      S("circle", { cx: 230, cy: 230, r: 10, fill: C.blue }, g);
      TX(g, 100, 280, "point \u00b7 box \u00b7 CLIP text", { "font-size": 14, fill: C.sub });
      S("rect", { x: 400, y: 150, width: 200, height: 150, rx: 10, fill: "#241b33", stroke: C.purple }, g);
      TX(g, 420, 180, "image embedding", { "font-size": 15, "font-weight": 700, fill: C.purple });
      var i, j;
      for (i = 0; i < 4; i++) for (j = 0; j < 5; j++)
        S("rect", { x: 420 + j * 34, y: 200 + i * 22, width: 28, height: 16, rx: 2, fill: C.purple, opacity: 0.5 }, g);
      S("line", { x1: 284, y1: 210, x2: 396, y2: 210, stroke: C.teal, "stroke-width": 2, "marker-end": "url(#arr)" }, g);
      S("line", { x1: 396, y1: 240, x2: 284, y2: 240, stroke: C.teal, "stroke-width": 2, "marker-end": "url(#arr)" }, g);
      TX(g, 296, 196, "\u00d7 2 layers", { "font-size": 14, fill: C.teal });
      S("line", { x1: 604, y1: 225, x2: 680, y2: 225, stroke: C.dim, "stroke-width": 2, "marker-end": "url(#arr)" }, g);
      TX(g, 690, 200, "MLP \u2192", { "font-size": 15, fill: C.sub });
      TX(g, 690, 222, "3 masks", { "font-size": 15, fill: C.sub });
      TX(g, 690, 244, "+ IoU", { "font-size": 15, fill: C.sub });
      TX(g, 690, 266, "scores", { "font-size": 15, fill: C.sub });
      var rows = [["whole", 0.93, C.teal], ["part", 0.71, C.blue], ["subpart", 0.44, C.grey]];
      var bars = [];
      for (i = 0; i < 3; i++) {
        TX(g, 80, 356 + i * 0, "", {});
      }
      TX(g, 80, 350, "IoU head (toy scores):", { "font-size": 15, fill: C.ink });
      for (i = 0; i < 3; i++) {
        TX(g, 300, 352 + i * 0, "", {});
      }
      var ys = [348, 348, 348];
      for (i = 0; i < 3; i++) {
        TX(g, 300 + i * 200, 352, rows[i][0] + " " + rows[i][1].toFixed(2), { "font-size": 15, "font-weight": 700, fill: rows[i][2] });
      }
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "decoder layers" },
        { x: 480, c: C.blue, label: "output tokens" },
        { x: 780, c: C.orange, label: "best IoU (toy)" }
      ]);
      return { update: function (t) { ctr.set(["2", "3", "0.93"]); } };
    });

  /* ============ scene 4 — the data engine ============ */
  step("SAM\u2019s training data was grown by the model itself: assisted labeling bootstraps into full automation.",
    "11M images \u00b7 1.1 billion masks \u00b7 SA-1B",
    function (g) {
      var stages = [
        ["1  assisted manual", "model proposes,\nhumans fix", C.blue, 0.22],
        ["2  assisted auto", "model proposes,\nhumans pick", C.teal, 0.55],
        ["3  fully automatic", "no humans\n11M images", C.purple, 1]
      ];
      var bars = [], i;
      for (i = 0; i < 3; i++) {
        var x = 80 + i * 290;
        S("rect", { x: x, y: 140, width: 250, height: 96, rx: 10, fill: "#1a222c", stroke: stages[i][2] }, g);
        TX(g, x + 18, 168, stages[i][0], { "font-size": 16, "font-weight": 700, fill: stages[i][2] });
        var lines = stages[i][1].split("\n");
        TX(g, x + 18, 192, lines[0], { "font-size": 14, fill: C.sub });
        TX(g, x + 18, 212, lines[1], { "font-size": 14, fill: C.sub });
        if (i < 2) S("line", { x1: x + 254, y1: 188, x2: x + 286, y2: 188, stroke: C.dim, "stroke-width": 2, "marker-end": "url(#arr)" }, g);
        bars.push(S("rect", { x: x, y: 260, width: 250 * stages[i][3], height: 26, rx: 5, fill: stages[i][2], opacity: 0.8 }, g));
      }
      TX(g, 80, 312, "masks per image \u2192", { "font-size": 14, fill: C.dim });
      S("rect", { x: 80, y: 330, width: 800, height: 56, rx: 10, fill: "#12352c", stroke: C.teal }, g);
      TX(g, 104, 366, "SA-1B:  11M images  \u00b7  1.1B masks  \u00b7  8.4 \u00d7 more masks per image than prior sets", { "font-size": 16, "font-weight": 700, fill: C.teal });
      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "stages" },
        { x: 480, c: C.purple, label: "images" },
        { x: 780, c: C.orange, label: "masks" }
      ]);
      return { update: function (t) { ctr.set(["3", "11M", "1.1B"]); } };
    });

  /* ============ scene 5 — zero-shot results ============ */
  step("Prompted with boxes from ViTDet, zero-shot SAM nearly matches fully supervised models it never trained on.",
    "SAM saw neither COCO nor LVIS annotations \u2014 the masks came from prompts alone",
    function (g) {
      var pairs = [
        ["COCO AP", 51.0, C.grey, 46.5, C.teal],
        ["LVIS AP", 46.6, C.grey, 44.7, C.teal]
      ];
      var bars = [], i;
      for (i = 0; i < 2; i++) {
        var y0 = 160 + i * 110;
        TX(g, 60, y0, pairs[i][0], { "font-size": 16, "font-weight": 700, fill: C.ink });
        bars.push(S("rect", { x: 260, y: y0 - 22, width: 0, height: 30, rx: 5, fill: pairs[i][2] }, g));
        bars.push(S("rect", { x: 260, y: y0 + 16, width: 0, height: 30, rx: 5, fill: pairs[i][4] }, g));
        TX(g, 260, y0 + 66, "", { "font-size": 14, fill: C.dim });
      }
      var l1 = TX(g, 0, 0, "", { "font-size": 15, "font-weight": 700, fill: C.sub });
      var l2 = TX(g, 0, 0, "", { "font-size": 15, "font-weight": 700, fill: C.teal });
      var l3 = TX(g, 0, 0, "", { "font-size": 15, "font-weight": 700, fill: C.sub });
      var l4 = TX(g, 0, 0, "", { "font-size": 15, "font-weight": 700, fill: C.teal });
      TX(g, 260, 380, "top bar: ViTDet-H (supervised)   \u00b7   bottom: SAM (zero-shot)", { "font-size": 15, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "COCO AP zero-shot" },
        { x: 480, c: C.purple, label: "LVIS AP zero-shot" },
        { x: 780, c: C.orange, label: "training masks seen" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          var w1 = 51.0 * 9 * clamp(e * 4, 0, 1), w2 = 46.5 * 9 * clamp(e * 4 - 0.5, 0, 1);
          var w3 = 46.6 * 9 * clamp(e * 4 - 1, 0, 1), w4 = 44.7 * 9 * clamp(e * 4 - 1.5, 0, 1);
          bars[0].setAttribute("width", w1); bars[1].setAttribute("width", w2);
          bars[2].setAttribute("width", w3); bars[3].setAttribute("width", w4);
          l1.setAttribute("x", 268 + w1); l1.setAttribute("y", 152); l1.textContent = "51.0";
          l2.setAttribute("x", 268 + w2); l2.setAttribute("y", 190); l2.textContent = "46.5";
          l3.setAttribute("x", 268 + w3); l3.setAttribute("y", 262); l3.textContent = "46.6";
          l4.setAttribute("x", 268 + w4); l4.setAttribute("y", 300); l4.textContent = "44.7";
          ctr.set(["46.5", "44.7", "0"]);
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
    TX(svg, 40, 54, "How SAM segments anything from any prompt", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "One heavy encoder per image, a tiny decoder per click \u2014 trained on 1.1B masks, it transfers zero-shot to new domains.", { "font-size": 17, fill: C.sub });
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