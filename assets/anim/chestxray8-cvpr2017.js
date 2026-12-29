/* ChestX-ray8: Hospital-Scale Chest X-Ray Database and Benchmarks
   Wang, Peng, Lu, Lu, Bagheri & Summers - CVPR 2017 - 5 scenes.
   All numbers from the paper (arxiv 1705.02315): Tables 3-4; Tables 16-17; Figures 2-7. */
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
  function lerp(a, b, t) { return a + (b - a) * (t < 0 ? 0 : t > 1 ? 1 : t); }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  var DUR = 2600, HOLD = 500;
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function heading(g, str) { TX(g, 480, 118, str, { fill: C.ink, "font-size": 17, "font-weight": 600, "text-anchor": "middle", "font-family": "system-ui, sans-serif" }); }

  /* horizontal bar with label above + value at end */
  function hbar(g, x, y, w, h, col, label, valueText) {
    var grp = S("g", null, g);
    TX(grp, x, y - 7, label, { "font-size": 15, fill: C.sub });
    S("rect", { x: x, y: y, width: w, height: h, rx: 5, fill: C.line }, grp);
    var fill = S("rect", { x: x, y: y, width: 0, height: h, rx: 5, fill: col }, grp);
    var val = TX(grp, x + w + 10, y + h - 6, valueText, { "font-size": 15, "font-weight": 700, fill: col });
    val.setAttribute("opacity", 0);
    return {
      set: function (frac, showVal) {
        fill.setAttribute("width", Math.max(0, w * frac));
        if (showVal) val.setAttribute("opacity", 1);
      }
    };
  }

  /* card box with title + lines; returns group (for fading) */
  function card(g, x, y, w, h, col, title, lines) {
    var grp = S("g", null, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: "#141a22", stroke: col, "stroke-width": 1.5 }, grp);
    TX(grp, x + w / 2, y + 26, title, { "font-size": 16, "font-weight": 700, fill: col, "text-anchor": "middle" });
    for (var i = 0; i < lines.length; i++) {
      TX(grp, x + 14, y + 54 + i * 22, lines[i], { "font-size": 13.5, fill: C.sub });
    }
    return grp;
  }

  /* arrow with head from (x1,y1) to (x2,y2) */
  function arrow(g, x1, y1, x2, y2, col) {
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col || C.dim, "stroke-width": 2 }, g);
    var ang = Math.atan2(y2 - y1, x2 - x1);
    var p = S("polygon", {
      points: x2 + "," + y2 + " " +
        (x2 - 9 * Math.cos(ang - 0.45)) + "," + (y2 - 9 * Math.sin(ang - 0.45)) + " " +
        (x2 - 9 * Math.cos(ang + 0.45)) + "," + (y2 - 9 * Math.sin(ang + 0.45)),
      fill: col || C.dim
    }, g);
    return [ln, p];
  }

  /* graph node: circle + label */
  function node(g, cx, cy, r, label, col, fillCol) {
    var grp = S("g", null, g);
    S("circle", { cx: cx, cy: cy, r: r, fill: fillCol || "#141a22", stroke: col, "stroke-width": 2 }, grp);
    TX(grp, cx, cy + r + 20, label, { "font-size": 13.5, fill: C.ink, "text-anchor": "middle", "font-weight": 600 });
    return grp;
  }
  /* ---- scene 1: the database ---- */
  step("ChestX-ray8: labels mined from reports, for free", "A hospital-scale X-ray database built with zero annotation cost.",
    function (g, t) {
      heading(g, "Where 108,948 labels come from");
      card(g, 60, 160, 260, 180, C.blue, "The scale", [
        "108,948 frontal X-rays",
        "32,717 unique patients",
        "collected 1992-2015",
        "from NIH Clinical",
        "Center's PACS archive"
      ]);
      card(g, 350, 160, 260, 180, C.teal, "The mining", [
        "DNorm + MetaMap read",
        "Findings/Impression text",
        "negations stripped:",
        "'no pneumothorax' adds",
        "no label. Free weak labels"
      ]);
      card(g, 640, 160, 260, 180, C.orange, "The composition", [
        "24,636 images carry",
        "1+ of 8 diseases:",
        "Atelectasis, Cardiomegaly,",
        "Effusion, Infiltration,",
        "Mass, Nodule, Pneumonia..."
      ]);
      TX(g, 60, 400, "84,312 images are Normal cases. Only 983 images with 1,600 hand-drawn boxes",
        { fill: C.dim, "font-size": 15 });
      TX(g, 60, 428, "are kept aside - to EVALUATE localization, never to train.",
        { fill: C.dim, "font-size": 15 });
      TX(g, 60, 480, "Mined co-occurrences match radiology: Infiltration pairs with Atelectasis and Effusion.",
        { fill: C.dim, "font-size": 15 });
      return { update: function (tt) { } };
    });
  /* ---- scene 2: the unified framework ---- */
  step("One framework, four backbones, two outputs", "Classification and localization from the same network.",
    function (g, t) {
      heading(g, "The recipe");
      card(g, 60, 160, 260, 180, C.blue, "Transfer backbone", [
        "AlexNet / GoogLeNet /",
        "VGG-16 / ResNet-50,",
        "ImageNet-pretrained,",
        "frozen. A transition",
        "layer reshapes to SxSxD"
      ]);
      card(g, 350, 160, 260, 180, C.teal, "Balanced loss", [
        "labels are sparse:",
        "far more 0s than 1s,",
        "so W-CEL up-weights",
        "positives by",
        "(|P|+|N|)/|P| per batch"
      ]);
      card(g, 640, 160, 260, 180, C.orange, "Free localization", [
        "prediction weights",
        "x transition activations",
        "= heatmaps (32x32)",
        "threshold 60/180,",
        "boxes fall out"
      ]);
      TX(g, 60, 400, "Pooling is a real design choice: LSE pooling slides between average and max,",
        { fill: C.dim, "font-size": 15 });
      TX(g, 60, 428, "bottoms at r=5, peaks at r=10 - and r=10 beats both standard poolings.",
        { fill: C.dim, "font-size": 15 });
      TX(g, 60, 480, "SGD, batch x iter = 80, ~10,000 iterations for ResNet-50, on 4 Titan X GPUs.",
        { fill: C.dim, "font-size": 15 });
      return { update: function (tt) { } };
    });
  /* ---- scene 3: headline AUCs ---- */
  step("Benchmark AUCs: ResNet-50 + W-CEL on 8 diseases", "ROC-AUC per class, 20% test split (Table 3).",
    function (g, t) {
      heading(g, "Who is detectable from a chest X-ray?");
      var bars = [
        ["Cardiomegaly", 0.8141, C.teal],
        ["Pneumothorax", 0.7891, C.blue],
        ["Effusion", 0.7362, C.blue],
        ["Nodule", 0.7164, C.blue],
        ["Atelectasis", 0.7069, C.blue],
        ["Pneumonia", 0.6333, C.orange],
        ["Infiltration", 0.6128, C.orange],
        ["Mass", 0.5609, C.red]
      ];
      var ups = [];
      var x0 = 340, W = 420, y0 = 156, h = 24, sp = 33, SCALE = 1.0;
      for (var i = 0; i < bars.length; i++) {
        var y = y0 + i * sp;
        TX(g, x0 - 14, y + 17, bars[i][0], { "text-anchor": "end", "font-size": 15, fill: C.ink });
        S("rect", { x: x0, y: y, width: W, height: h, rx: 4, fill: C.sub, opacity: 0.15 }, g);
        var r = S("rect", { x: x0, y: y, width: 0, height: h, rx: 4, fill: bars[i][2] }, g);
        var v = TX(g, x0 + W + 14, y + 17, "", { "font-size": 14, "font-weight": 700, fill: bars[i][2] });
        (function (r, v, val, idx) {
          ups.push(function (tt) {
            var e = ease(clamp((tt - 0.08 - idx * 0.06) / 0.35, 0, 1));
            r.setAttribute("width", W * val / SCALE * e);
            v.textContent = val.toFixed(4);
          });
        })(r, v, bars[i][1], i);
      }
      TX(g, 60, 444, "Big, obvious diseases are easy (Cardiomegaly 0.8141); small or rare ones are hard",
        { fill: C.dim, "font-size": 15 });
      TX(g, 60, 470, "(Mass 0.5609; Pneumonia <1% of patients). Weaker backbones trail by 5-20 points.",
        { fill: C.dim, "font-size": 15 });
      return { update: function (tt) { for (var j = 0; j < ups.length; j++) ups[j](tt); } };
    });
  /* ---- scene 4: the balanced-loss rescue ---- */
  step("W-CEL rescues the rare classes", "Same ResNet-50, plain vs balanced loss (Table 3, rows 5-6).",
    function (g, t) {
      heading(g, "What the balancing factor buys");
      var rows = [
        ["Cardiomegaly", 0.7262, 0.8141, "+0.0879"],
        ["Pneumonia", 0.5164, 0.6333, "+0.1169"],
        ["Pneumothorax", 0.7665, 0.7891, "+0.0226"],
        ["Effusion", 0.7351, 0.7362, "+0.0011"]
      ];
      var x0 = 300, W = 380, y0 = 165, h = 20, sp = 52, SCALE = 1.0;
      for (var i = 0; i < rows.length; i++) {
        var y = y0 + i * sp;
        TX(g, x0 - 14, y + 12, rows[i][0], { "text-anchor": "end", "font-size": 15, fill: C.ink });
        S("rect", { x: x0, y: y, width: W * rows[i][1] / SCALE, height: h, rx: 4, fill: C.dim, opacity: 0.7 }, g);
        S("rect", { x: x0, y: y + 24, width: W * rows[i][2] / SCALE, height: h, rx: 4, fill: C.teal }, g);
        TX(g, x0 + W * rows[i][1] / SCALE + 10, y + 15, "CEL " + rows[i][1].toFixed(4),
          { "font-size": 13, fill: C.dim });
        TX(g, x0 + W * rows[i][2] / SCALE + 10, y + 39, "W-CEL " + rows[i][2].toFixed(4),
          { "font-size": 13, fill: C.teal });
        TX(g, 830, y + 26, rows[i][3], { "text-anchor": "end", "font-size": 16, "font-weight": 700,
          fill: parseFloat(rows[i][3]) > 0.05 ? C.teal : C.sub });
      }
      TX(g, 60, 452, "The rarer the disease, the bigger the rescue - Pneumonia gains 11.7 AUC points.",
        { fill: C.dim, "font-size": 15 });
      TX(g, 60, 478, "Localization tells the same story: Cardiomegaly 0.9931 Acc. vs Nodule 0.1645.",
        { fill: C.dim, "font-size": 15 });
      return { update: function (tt) { } };
    });
  /* ---- scene 5: legacy ---- */
  step("From benchmark to field", "What ChestX-ray8 seeded.",
    function (g, t) {
      heading(g, "The medical-imaging ImageNet moment");
      card(g, 60, 160, 260, 180, C.blue, "ChestX-ray14", [
        "extended to 112,120",
        "images and 14 diseases",
        "(+Consolidation, Edema,",
        "Emphysema, Fibrosis...",
        "Hernia best: AUC 0.8717"
      ]);
      card(g, 350, 160, 260, 180, C.teal, "A standard testbed", [
        "report-mined labels +",
        "ImageNet transfer +",
        "balanced loss became",
        "the default recipe for",
        "medical CNNs for years"
      ]);
      card(g, 640, 160, 260, 180, C.orange, "Honest caveats", [
        "labels are noisy by",
        "construction; 983 GT",
        "boxes is a thin",
        "localization eval;",
        "image-level split leaks"
      ]);
      TX(g, 60, 390, "Opportunistic clinical data can train medical AI: the reports patients already",
        { fill: C.ink, "font-size": 17, "font-weight": 700 });
      TX(g, 60, 425, "have are a dataset. The label noise this exposed became a subfield of its own.",
        { fill: C.dim, "font-size": 15 });
      TX(g, 60, 453, "NIH Clinical Center + NLM - the paper that put chest X-rays on the deep learning map.",
        { fill: C.dim, "font-size": 15 });
      return { update: function (tt) { } };
    }  );  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "ChestX-ray8: Hospital-Scale Chest X-Ray Database", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Wang et al., CVPR 2017 — mine disease labels from radiology reports with NLP, then train and localize 8 thoracic diseases from 108,948 X-rays; the medical-imaging ImageNet moment.",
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
      ".pwa-play{background:" + C.teal + ";color:#08302a}" +
      ".pwa-nav{background:#1b2530;color:" + C.sub + "}";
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
      footerTx.setAttribute("font-size", sc.footer.length > 100 ? 14 : 16);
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