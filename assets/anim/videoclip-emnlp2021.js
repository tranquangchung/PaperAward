/* VideoCLIP (arXiv 2109.14084, EMNLP 2021) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/videoclip-emnlp2021.js"></script>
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
  /* ============ scene 1 — the problem ============ */
  step("One pre-trained checkpoint must serve four video tasks with no task labels.",
    "The baseline recipe - aligned clips plus random negatives - only learns coarse video-text association.",
    function (g) {
      TX(g, 480, 148, "Zero-shot video-text understanding", { "font-size": 19, fill: C.teal, "font-weight": 800, "text-anchor": "middle" });
      S("rect", { x: 80, y: 176, width: 300, height: 130, rx: 10, fill: "#12181f", stroke: C.line }, g);
      TX(g, 230, 206, "pre-training data", { "font-size": 15, fill: C.ink, "font-weight": 800, "text-anchor": "middle" });
      TX(g, 230, 234, "HowTo100M: 1.1M narrated", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      TX(g, 230, 256, "instructional videos,", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      TX(g, 230, 278, "~110 clip-text pairs each", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      S("line", { x1: 380, y1: 240, x2: 452, y2: 240, stroke: C.dim, "stroke-width": 1.5 }, g);
      TX(g, 700, 168, "tasks at inference, no training", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      var chips = S("g", {}, g);
      var names = [["text \u2194 video retrieval", 470, 180], ["video QA", 710, 180], ["step recognition", 470, 236], ["temporal segmentation", 710, 236]];
      for (var i = 0; i < names.length; i++) {
        S("rect", { x: names[i][1], y: names[i][2], width: 220, height: 42, rx: 8, fill: "#12181f", stroke: C.violet }, chips);
        TX(chips, names[i][1] + 110, names[i][2] + 27, names[i][0], { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
      }
      TX(g, 480, 344, "baseline recipe (MIL-NCE): exactly aligned clips + random in-batch negatives", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      TX(g, 480, 372, "\u2192 coarse association \u2192 weak transfer: Youcook2 zero-shot R@1 only 15.1", { "font-size": 14, fill: C.red, "text-anchor": "middle" });
      TX(g, 480, 416, "VideoCLIP fixes the positives and the negatives - two techniques, one recipe.", { "font-size": 13.5, fill: C.dim, "text-anchor": "middle" });
      return { update: function (t) { chips.setAttribute("opacity", ease(t)); } };
    });

  /* ============ scene 2 — pipeline ============ */
  step("Frozen S3D tokens and BERT words meet in two towers, pooled and contrasted.",
    "Average pooling (not [CLS]) keeps token states alive for segmentation-style tasks.",
    function (g) {
      function box(x, y, w, label, col) {
        S("rect", { x: x, y: y, width: w, height: 44, rx: 8, fill: "#12181f", stroke: col }, g);
        TX(g, x + w / 2, y + 28, label, { "font-size": 13, fill: C.ink, "text-anchor": "middle" });
      }
      function arrow(x1, x2, y) { S("line", { x1: x1, y1: y, x2: x2, y2: y, stroke: C.dim, "stroke-width": 1.5 }, g); }
      TX(g, 120, 132, "video", { "font-size": 14, fill: C.orange, "font-weight": 800 });
      box(60, 142, 120, "clip", C.line); arrow(180, 208, 164);
      box(210, 142, 140, "S3D frozen", C.orange); arrow(350, 368, 164);
      box(370, 142, 140, "stopgrad+MLP", C.line); arrow(510, 528, 164);
      box(530, 142, 130, "6-layer VT", C.line); arrow(660, 678, 164);
      box(680, 142, 150, "AvgPool \u2192 z_v", C.teal);
      TX(g, 120, 226, "text", { "font-size": 14, fill: C.blue, "font-weight": 800 });
      box(60, 236, 120, "caption", C.line); arrow(180, 208, 258);
      box(210, 236, 140, "BERT lookup", C.blue); arrow(350, 368, 258);
      box(370, 236, 130, "12-layer TT", C.line); arrow(500, 518, 258);
      box(520, 236, 150, "AvgPool \u2192 z_t", C.teal);
      S("line", { x1: 755, y1: 186, x2: 600, y2: 330, stroke: C.dim, "stroke-width": 1.5 }, g);
      S("line", { x1: 595, y1: 280, x2: 570, y2: 330, stroke: C.dim, "stroke-width": 1.5 }, g);
      S("rect", { x: 380, y: 332, width: 300, height: 50, rx: 10, fill: "#12181f", stroke: C.violet }, g);
      TX(g, 530, 363, "symmetric InfoNCE, \u03c4 = 1.0", { "font-size": 15, fill: C.violet, "font-weight": 800, "text-anchor": "middle" });
      TX(g, 480, 424, "shared-tower ablation loses 0.8 R@1; [CLS] pooling loses 0.6 - design choices are measured.", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      TX(g, 480, 450, "512 pairs per batch, 16 pairs per video, temperature 1.0.", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
      return { update: function () {} };
    });

  /* ============ scene 3 — overlapped vs strict ============ */
  step("Positive pairs: strictly aligned clips fail on noisy narration; loose overlap works.",
    "Sample a text clip, then grow the video clip around a timestamp inside it, up to ~32 s.",
    function (g) {
      TX(g, 265, 140, "strict alignment", { "font-size": 16, fill: C.red, "font-weight": 800, "text-anchor": "middle" });
      S("rect", { x: 95, y: 160, width: 340, height: 24, rx: 5, fill: "#12181f", stroke: C.line }, g);
      S("rect", { x: 235, y: 160, width: 60, height: 24, rx: 5, fill: "none", stroke: C.orange, "stroke-width": 2 }, g);
      S("rect", { x: 95, y: 214, width: 340, height: 24, rx: 5, fill: "#12181f", stroke: C.line }, g);
      S("rect", { x: 235, y: 214, width: 60, height: 24, rx: 5, fill: "none", stroke: C.blue, "stroke-width": 2 }, g);
      TX(g, 95, 152, "video", { "font-size": 12, fill: C.dim });
      TX(g, 95, 254, "text", { "font-size": 12, fill: C.dim });
      TX(g, 265, 292, "visual: person speaking", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      TX(g, 265, 314, "narration: \u201Ccook fried rice\u201D", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      TX(g, 265, 352, "unrelated content forced to match", { "font-size": 13, fill: C.red, "text-anchor": "middle" });
      TX(g, 700, 140, "overlapped clips", { "font-size": 16, fill: C.teal, "font-weight": 800, "text-anchor": "middle" });
      S("rect", { x: 530, y: 160, width: 340, height: 24, rx: 5, fill: "#12181f", stroke: C.line }, g);
      S("rect", { x: 590, y: 160, width: 220, height: 24, rx: 5, fill: "none", stroke: C.orange, "stroke-width": 2 }, g);
      S("rect", { x: 530, y: 214, width: 340, height: 24, rx: 5, fill: "#12181f", stroke: C.line }, g);
      S("rect", { x: 680, y: 214, width: 80, height: 24, rx: 5, fill: "none", stroke: C.blue, "stroke-width": 2 }, g);
      var ov = S("rect", { x: 680, y: 160, width: 80, height: 78, fill: C.violet, opacity: 0.22 }, g);
      TX(g, 700, 258, "video window \u2283 timestamp", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      TX(g, 700, 292, "loose overlap = richer association", { "font-size": 13, fill: C.teal, "text-anchor": "middle" });
      TX(g, 700, 314, "random duration, centered on the caption time", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      TX(g, 480, 396, "Ablation, Youcook2 zero-shot R@1: aligned clips + loss 16.1 \u2192 full VideoCLIP 22.7.", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle" });
      TX(g, 480, 424, "Removing overlap and retrieval together drops R@1 to 12.4.", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
      return { update: function (t) { ov.setAttribute("opacity", 0.22 * ease(t)); } };
    });
  /* ============ scene 4 — retrieval-augmented batches ============ */
  step("Once per epoch, videos are clustered by embedding similarity; batches come from clusters.",
    "Negatives that look like the anchor force finer discrimination than random in-batch negatives.",
    function (g) {
      TX(g, 250, 140, "per epoch (Algorithm 1)", { "font-size": 15, fill: C.teal, "font-weight": 800, "text-anchor": "middle" });
      var lines = ["1. fingerprint z_V = mean(z_v + z_t)", "2. insert all 1.1M into dense index", "3. fetch 2k nearest neighbors", "4. sample k = 32 \u2192 one cluster"];
      for (var i = 0; i < lines.length; i++) {
        TX(g, 80, 176 + i * 26, lines[i], { "font-size": 13, fill: C.sub });
      }
      S("line", { x1: 80, y1: 268, x2: 420, y2: 268, stroke: C.line, "stroke-width": 1 }, g);
      TX(g, 250, 296, "sample from 2k beats direct kNN:", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
      TX(g, 250, 318, "pure kNN clusters are too uniform (22.5 vs 22.7 R@1).", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
      var cl = S("g", {}, g);
      var pts = [[560, 180], [600, 165], [640, 190], [585, 210], [625, 220]];
      for (var j = 0; j < pts.length; j++) {
        S("circle", { cx: pts[j][0], cy: pts[j][1], r: 13, fill: "#12181f", stroke: C.orange, "stroke-width": 2 }, cl);
      }
      TX(cl, 600, 258, "cluster: mutually similar videos", { "font-size": 12.5, fill: C.orange, "text-anchor": "middle" });
      var pts2 = [[760, 170], [800, 158], [840, 178], [785, 200], [825, 208]];
      for (var m = 0; m < pts2.length; m++) {
        S("circle", { cx: pts2[m][0], cy: pts2[m][1], r: 13, fill: "#12181f", stroke: C.blue, "stroke-width": 2 }, cl);
      }
      TX(cl, 800, 240, "another cluster", { "font-size": 12.5, fill: C.blue, "text-anchor": "middle" });
      S("rect", { x: 540, y: 290, width: 340, height: 46, rx: 8, fill: "#12181f", stroke: C.violet }, cl);
      TX(cl, 710, 319, "batch of 512 pairs drawn within clusters", { "font-size": 13, fill: C.violet, "font-weight": 800, "text-anchor": "middle" });
      S("line", { x1: 600, y1: 268, x2: 640, y2: 288, stroke: C.dim, "stroke-width": 1.5 }, cl);
      S("line", { x1: 800, y1: 250, x2: 780, y2: 288, stroke: C.dim, "stroke-width": 1.5 }, cl);
      TX(g, 480, 400, "Hard negatives are worth +4.2 zero-shot R@1 on Youcook2 (18.5 \u2192 22.7).", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle" });
      TX(g, 480, 428, "Both techniques combined: ~50% relative recall improvement.", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
      return { update: function (t) { cl.setAttribute("opacity", ease(t)); } };
    });

  /* ============ scene 5 — retrieval results ============ */
  step("Youcook2 text-to-video retrieval: zero-shot VideoCLIP beats MIL-NCE by 1.5x.",
    "Fine-tuned VideoCLIP (32.2 R@1) also beats every supervised model.",
    function (g) {
      TX(g, 480, 138, "Youcook2 R@1 (higher is better)", { "font-size": 16, fill: C.ink, "font-weight": 800, "text-anchor": "middle" });
      var rows = [["HowTo100M (ZS)", 6.1, C.dim, "6.1"], ["MIL-NCE (ZS)", 15.1, C.red, "15.1"], ["VideoCLIP (ZS)", 22.7, C.teal, "22.7"], ["VideoCLIP (FT)", 32.2, C.orange, "32.2"]];
      var bars = [];
      for (var i = 0; i < rows.length; i++) {
        var y = 168 + i * 54;
        TX(g, 230, y + 24, rows[i][0], { "font-size": 13.5, fill: C.sub, "text-anchor": "end" });
        S("rect", { x: 240, y: y, width: 640, height: 34, rx: 6, fill: "#12181f", stroke: C.line }, g);
        var b = S("rect", { x: 240, y: y, width: 0, height: 34, rx: 6, fill: rows[i][2] }, g);
        bars.push(b);
        var vt = TX(g, 240 + rows[i][1] * 19 + 8, y + 24, rows[i][3], { "font-size": 14, fill: C.ink, "font-weight": 800 });
        bars.push(vt);
      }
      TX(g, 480, 408, "Zero-shot already surpasses the best supervised model on Youcook2 (22.2).", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle" });
      TX(g, 480, 436, "Same pattern on MSR-VTT, DiDeMo, QA, COIN, CrossTask.", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
      return {
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < rows.length; i++) {
            bars[i * 2].setAttribute("width", String(rows[i][1] * 19 * e));
            bars[i * 2 + 1].setAttribute("opacity", String(e));
          }
        }
      };
    });

  /* ============ scene 6 — headline numbers ============ */
  step("Four numbers that say it: strong zero-shot everywhere, best fine-tuned results too.",
    "One checkpoint, four task families, no task-specific training.",
    function (g) {
      TX(g, 480, 160, "What zero-shot already achieves", { "font-size": 16, fill: C.teal, "font-weight": 800, "text-anchor": "middle" });
      TX(g, 480, 196, "Youcook2 retrieval R@1 22.7 \u00b7 MSR-VTT QA 73.9 \u00b7 COIN frames 58.9 \u00b7 CrossTask 33.9", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      TX(g, 480, 250, "After fine-tuning on each task", { "font-size": 16, fill: C.orange, "font-weight": 800, "text-anchor": "middle" });
      TX(g, 480, 286, "32.2 R@1 \u00b7 92.1 QA \u00b7 68.7 COIN \u00b7 47.3 CrossTask - each above the previous best", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      TX(g, 480, 386, "the four numbers to remember", { "font-size": 15, fill: C.ink, "font-weight": 800, "text-anchor": "middle" });
      var counters = makeCounters(g, [
        { x: 120, c: C.teal, label: "Youcook2 R@1, zero-shot" },
        { x: 360, c: C.orange, label: "QA accuracy, fine-tuned" },
        { x: 600, c: C.violet, label: "COIN frame acc, fine-tuned" },
        { x: 840, c: C.blue, label: "CrossTask recall, fine-tuned" }
      ]);
      counters.set(["22.7", "92.1", "68.7", "47.3"]);
      return { update: function (t) { counters.hide(ease(t)); } };
    });  var DUR = 2600, HOLD = 500; /* ms per step, pause between steps */

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "VideoCLIP: one checkpoint, four tasks", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Frozen S3D + two BERT towers, overlapped clips, retrieval-hardened negatives: zero-shot video-text.",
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