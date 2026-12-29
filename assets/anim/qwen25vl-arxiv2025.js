/* PaperAward animation: qwen25vl-arxiv2025 — Qwen2.5-VL Technical Report (arXiv 2025) */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  var C = {bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"};
  var DUR = 2600, HOLD = 500;
  var TITLE = "Qwen2.5-VL (arXiv 2025)";
  var SUBTITLE = "native-resolution windowed ViT, absolute-time MRoPE, and absolute-coordinate grounding — in open 3B/7B/72B weights";

  function S(tag, attrs, parent) {
    var el = document.createElementNS(NS, tag);
    for (var k in attrs) el.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(el);
    return el;
  }
  function TX(parent, x, y, str, o) {
    o = o || {};
    var el = S("text", {x: x, y: y, "font-size": o.fs || 16, "font-weight": o.w || 400, "text-anchor": o.anchor || "start", fill: o.fill || C.ink, "font-family": "ui-sans-serif, system-ui, sans-serif"}, parent);
    el.textContent = str;
    return el;
  }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function seg(t, a, b) { return clamp((t - a) / (b - a), 0, 1); }

  function chip(parent, x, y, w, h, str, col) {
    var gg = S("g", {}, parent);
    S("rect", {x: x, y: y, width: w, height: h, rx: h / 2, fill: "#1a2330", stroke: col || C.line, "stroke-width": 1}, gg);
    TX(gg, x + w / 2, y + h / 2 + 4, str, {fs: 12, anchor: "middle", fill: col || C.sub});
    return gg;
  }
  function arrow(parent, x1, y1, x2, y2, col) {
    return S("line", {x1: x1, y1: y1, x2: x2, y2: y2, stroke: col || C.dim, "stroke-width": 2, "marker-end": "url(#pwaArr)"}, parent);
  }
  function heading(parent, str) {
    TX(parent, 480, 118, str, {fs: 20, w: 700, fill: C.sub, anchor: "middle"});
  }
  function panel(parent, x, y, w, h, title, col) {
    var gg = S("g", {}, parent);
    S("rect", {x: x, y: y, width: w, height: h, rx: 12, fill: "#131a22", stroke: C.line, "stroke-width": 1}, gg);
    if (title) TX(gg, x + 14, y + 24, title, {fs: 15, w: 700, fill: col || C.teal});
    return gg;
  }
  function fade(el, t, a, b) { el.setAttribute("opacity", ease(seg(t, a, b))); }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({caption: caption, footer: footer, build: build}); }

  var g, svg, capTx, indTx, footerTx, t0 = 0, stepIx = 0, current = null, playing = false, playBtn, style, raf;

  /* ---------- scene 1 — architecture at a glance ---------- */
  function buildPipeline(parent) {
    heading(parent, "the whole model: three components, one open pipeline");
    var boxes = [
      {x: 40, w: 170, t: "ViT", s: ["trained from scratch", "14×14 patches, 2D-RoPE", "28 window-attn layers", "4 full-attn layers"], col: C.blue},
      {x: 290, w: 170, t: "MLP merger", s: ["4 patch features →", "concatenate →", "2-layer MLP →", "1 LLM token"], col: C.purple},
      {x: 540, w: 180, t: "Qwen2.5 LLM", s: ["MRoPE with", "absolute-time", "temporal IDs", "3B · 7B · 72B"], col: C.teal},
      {x: 800, w: 130, t: "Output", s: ["caption /", "markdown /", "boxes, points,", "timestamps"], col: C.orange}
    ];
    var panels = [];
    boxes.forEach(function (b, i) {
      var p = panel(parent, b.x, 160, b.w, 170, b.t, b.col);
      b.s.forEach(function (ln, j) { TX(p, b.x + 14, 214 + j * 26, ln, {fs: 13, fill: j === 0 ? C.ink : C.sub}); });
      panels.push(p);
      if (i < boxes.length - 1) panels.push(arrow(parent, b.x + b.w + 6, 245, boxes[i + 1].x - 6, 245, C.dim));
    });
    var p2 = panel(parent, 40, 356, 890, 108, "why redesign the ViT at all", C.red);
    TX(p2, 58, 400, "fixed-size resizing destroys tiny text and small objects; full attention on high-res grids is quadratic", {fs: 13, fill: C.ink});
    TX(p2, 58, 426, "the fix: keep native resolution (pad to multiples of 28) and make attention mostly local", {fs: 13, fill: C.ink});
    TX(p2, 58, 452, "same ViT backbone (hidden 1280, 32 layers) is shared by all three model sizes", {fs: 12, fill: C.dim});
    return { update: function (t) {
      panels.forEach(function (p, i) { fade(p, t, 0.03 + i * 0.07, 0.12 + i * 0.07); });
      fade(p2, t, 0.5, 0.65);
    } };
  }

  /* ---------- scene 2 — window attention ---------- */
  function buildWindow(parent) {
    heading(parent, "window attention: most layers see only a 112×112-pixel tile");
    var p1 = panel(parent, 60, 148, 400, 250, "full attention: every patch vs every patch", C.red);
    var cells = [];
    for (var r = 0; r < 8; r++) for (var c = 0; c < 8; c++) {
      cells.push(S("rect", {x: 90 + c * 42, y: 190 + r * 24, width: 38, height: 20, rx: 3, fill: C.grey}, p1));
    }
    TX(p1, 90, 390, "cost grows with the square of patch count n²", {fs: 12, fill: C.red});
    var p2 = panel(parent, 500, 148, 400, 250, "windowed attention: local tiles only", C.teal);
    var wins = [];
    for (var r2 = 0; r2 < 4; r2++) for (var c2 = 0; c2 < 4; c2++) {
      wins.push(S("rect", {x: 530 + c2 * 84, y: 190 + r2 * 48, width: 78, height: 42, rx: 4, fill: "#132a24", stroke: C.teal, "stroke-width": 1}, p2));
    }
    TX(p2, 530, 390, "window = 112 px = 8×8 patches (64 pairs); cost scales linearly", {fs: 12, fill: C.teal});
    var p3 = panel(parent, 60, 412, 840, 60, null, null);
    TX(p3, 80, 436, "only 4 of 32 layers (indexes 7, 15, 23, 31) run full self-attention to connect tiles — 2D-RoPE inside, no padding tricks", {fs: 14, fill: C.ink});
    TX(p3, 80, 460, "a 4K screenshot becomes affordable: the quadratic bill only applies to a quarter of the layers", {fs: 12, fill: C.dim});
    return { update: function (t) {
      cells.forEach(function (cl, i) { fade(cl, t, 0.02 + (i % 16) * 0.01, 0.1 + (i % 16) * 0.01); });
      wins.forEach(function (w, i) { fade(w, t, 0.3 + i * 0.02, 0.38 + i * 0.02); });
      fade(p3, t, 0.6, 0.75);
    } };
  }

  /* ---------- scene 3 — merger ---------- */
  function buildMerger(parent) {
    heading(parent, "the merger folds four adjacent patches into one LLM-ready token");
    var p1 = panel(parent, 60, 158, 300, 200, "input: 4 patch features", C.blue);
    var quad = [];
    [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(function (q, i) {
      quad.push(S("rect", {x: 90 + q[0] * 120, y: 200 + q[1] * 66, width: 108, height: 54, rx: 6, fill: "#182636", stroke: C.blue, "stroke-width": 1}, p1));
      TX(p1, 144 + q[0] * 120, 232 + q[1] * 66, "patch " + (i + 1), {fs: 12, anchor: "middle", fill: C.sub});
    });
    var a1 = arrow(p1, 310, 258, 372, 258, C.dim);
    var p2 = panel(parent, 380, 158, 220, 200, "concatenate", C.purple);
    TX(p2, 400, 216, "flatten the four", {fs: 13, fill: C.ink});
    TX(p2, 400, 242, "2×2 spatial neighbors", {fs: 13, fill: C.ink});
    TX(p2, 400, 268, "into one vector", {fs: 13, fill: C.ink});
    var a2 = arrow(p2, 610, 258, 672, 258, C.dim);
    var p3 = panel(parent, 680, 158, 220, 200, "2-layer MLP", C.teal);
    TX(p3, 700, 216, "project into the LLM", {fs: 13, fill: C.ink});
    TX(p3, 700, 242, "embedding dimension:", {fs: 13, fill: C.ink});
    TX(p3, 700, 268, "2048 / 3584 / 8192", {fs: 13, fill: C.teal, w: 700});
    var p4 = panel(parent, 60, 380, 840, 90, "4× fewer visual tokens", C.orange);
    TX(p4, 80, 418, "a 2800×1400 image = 20,000 patches, but only 5,000 tokens reach the LLM", {fs: 14, fill: C.ink});
    TX(p4, 80, 446, "length-agnostic interface: any resolution or aspect ratio enters the same way", {fs: 13, fill: C.sub});
    return { update: function (t) {
      quad.forEach(function (q, i) { fade(q, t, 0.03 + i * 0.05, 0.11 + i * 0.05); });
      fade(a1, t, 0.25, 0.35); fade(p2, t, 0.3, 0.42); fade(a2, t, 0.42, 0.52); fade(p3, t, 0.47, 0.6);
      fade(p4, t, 0.65, 0.8);
    } };
  }

  /* ---------- scene 4 — absolute-time MRoPE ---------- */
  function buildMRoPE(parent) {
    heading(parent, "MRoPE: temporal position IDs follow the clock, not the frame counter");
    var p1 = panel(parent, 60, 158, 840, 110, "Qwen2-VL style: IDs = frame index", C.red);
    var ids1 = [];
    for (var i = 0; i < 10; i++) ids1.push(chip(p1, 90 + i * 82, 208, 70, 30, "id " + i, C.red));
    TX(p1, 90, 256, "resample the video and the numbering — not the content — changes", {fs: 12, fill: C.dim});
    var p2 = panel(parent, 60, 284, 840, 110, "Qwen2.5-VL: IDs aligned to absolute time", C.teal);
    var marks = [["00:00", "id 0"], ["00:30", "id 30"], ["01:00", "id 60"], ["37:12", "id 2232"]];
    var ids2 = [];
    marks.forEach(function (m, i) {
      var gg = S("g", {}, p2);
      S("rect", {x: 90 + i * 205, y: 320, width: 180, height: 44, rx: 8, fill: "#132a24", stroke: C.teal, "stroke-width": 1}, gg);
      TX(gg, 180 + i * 205, 338, m[0], {fs: 13, anchor: "middle", fill: C.teal, w: 700});
      TX(gg, 180 + i * 205, 356, m[1] + " · sampled", {fs: 11, anchor: "middle", fill: C.sub});
      ids2.push(gg);
    });
    var p3 = panel(parent, 60, 410, 840, 60, null, null);
    TX(p3, 80, 434, "MRoPE splits IDs into (time, height, width); time reads the timestamp, so 0.5 fps and 2 fps agree on 'minute 30'", {fs: 13, fill: C.ink});
    TX(p3, 80, 458, "enables second-level event localization in videos up to tens of hours (evaluation capped at 768 frames / 24,576 tokens)", {fs: 12, fill: C.dim});
    return { update: function (t) {
      ids1.forEach(function (c, i) { fade(c, t, 0.03 + i * 0.03, 0.11 + i * 0.03); });
      ids2.forEach(function (c, i) { fade(c, t, 0.35 + i * 0.06, 0.45 + i * 0.06); });
      fade(p3, t, 0.65, 0.8);
    } };
  }

  /* ---------- scene 5 — results ---------- */
  function buildResults(parent) {
    heading(parent, "long video is the clearest gap: LVBench, no subtitles");
    var models = [
      {n: "GPT-4o", v: 30.8, col: C.grey},
      {n: "Gemini 1.5-Pro", v: 33.1, col: C.grey},
      {n: "Qwen2.5-VL-3B", v: 43.3, col: C.teal, dim: 0.45},
      {n: "Qwen2.5-VL-7B", v: 45.3, col: C.teal, dim: 0.7},
      {n: "Qwen2.5-VL-72B", v: 47.3, col: C.teal}
    ];
    var X0 = 110, baseY = 420, scale = 240 / 50;
    S("line", {x1: X0 - 20, y1: baseY, x2: 920, y2: baseY, stroke: C.line, "stroke-width": 1.5}, parent);
    var bars = [], labs = [];
    models.forEach(function (m, i) {
      var x = X0 + i * 165;
      var b = S("rect", {x: x, y: baseY, width: 80, height: 0, rx: 5, fill: m.col, opacity: m.dim || 1}, parent);
      b._h = m.v * scale;
      labs.push(TX(parent, x + 40, baseY - m.v * scale - 8, m.v.toFixed(1), {fs: 14, anchor: "middle", fill: m.dim ? C.sub : C.teal, w: 700}));
      labs.push(TX(parent, x + 40, baseY + 24, m.n, {fs: 12, anchor: "middle", fill: C.sub}));
      bars.push(b);
    });
    var p2 = panel(parent, 60, 448, 410, 40, null, null);
    TX(p2, 76, 473, "DocVQA test: 96.4 (72B) vs 95.2 Claude-3.5, 91.1 GPT-4o — Table 5", {fs: 12, fill: C.sub});
    var p3 = panel(parent, 490, 448, 410, 40, null, null);
    TX(p3, 506, 473, "Charades-STA mIoU: 50.9 vs 35.7 GPT-4o — Table 8", {fs: 12, fill: C.sub});
    return { update: function (t) {
      bars.forEach(function (b, i) {
        var e = ease(seg(t, 0.08 + i * 0.1, 0.28 + i * 0.1));
        b.setAttribute("height", b._h * e);
        b.setAttribute("y", baseY - b._h * e);
      });
      labs.forEach(function (l, i) { fade(l, t, 0.2 + i * 0.06, 0.34 + i * 0.06); });
      fade(p2, t, 0.7, 0.83); fade(p3, t, 0.78, 0.9);
    } };
  }

  /* ---------- scene 6 — headline ---------- */
  function buildHeadline(parent) {
    TX(parent, 480, 176, "Native resolution, hour-long video, precise pixels.", {fs: 26, w: 800, anchor: "middle"});
    TX(parent, 480, 226, "windowed ViT + 4× merger + absolute-time MRoPE + absolute-coordinate grounding — 3B / 7B / 72B", {fs: 15, anchor: "middle", fill: C.teal, w: 600});
    var items = [
      "72B matches or beats GPT-4o and Claude-3.5 Sonnet on several reported rows, and leads on documents",
      "Long video is the standout: LVBench 47.3 vs 30.8 GPT-4o; Charades-STA 50.9 vs 35.7 mIoU",
      "Grounding outputs real pixel coordinates as XML/JSON — drops straight into tool pipelines",
      "GUI agent: 87.1 ScreenSpot, 43.6 ScreenSpot Pro, 67.36 HighEM on Android Control",
      "The caveat: self-reported tech report — no ablation separates the three contributions"
    ];
    var chips = [];
    items.forEach(function (s, i) {
      var gg = S("g", {}, parent);
      S("circle", {cx: 150, cy: 290 + i * 34, r: 4, fill: i === 4 ? C.orange : C.teal}, gg);
      TX(gg, 168, 295 + i * 34, s, {fs: 15, fill: C.ink});
      chips.push(gg);
    });
    var cite = TX(parent, 480, 470, "Qwen Team — arXiv 2502.13923; weights and code at github.com/QwenLM/Qwen2.5-VL", {fs: 13, anchor: "middle", fill: C.dim});
    return { update: function (t) {
      chips.forEach(function (c, i) { fade(c, t, 0.12 + i * 0.09, 0.27 + i * 0.09); });
      fade(cite, t, 0.62, 0.82);
    } };
  }

  step("Qwen2.5-VL is a three-component pipeline: a from-scratch windowed ViT, an MLP merger, and a Qwen2.5 LLM with absolute-time MRoPE — in 3B, 7B, and 72B sizes.", "the ViT backbone is shared across all sizes: hidden 1280, 32 layers, 14×14 patches", buildPipeline);
  step("Window attention keeps cost linear: each layer attends only within 112×112-pixel tiles (8×8 patches), and just layers 7, 15, 23, 31 run full attention to connect tiles.", "native resolution stays affordable — no quadratic bill for high-res images", buildWindow);
  step("The merger concatenates four adjacent patch features and projects them through a two-layer MLP: 20,000 patches become 5,000 LLM tokens, at any resolution.", "4× compression with a length-agnostic interface", buildMerger);
  step("MRoPE temporal IDs follow absolute timestamps instead of frame indexes: 'minute 30' stays put under any sampling rate — enabling second-level video localization.", "Qwen2-VL numbered frames; Qwen2.5-VL reads the clock", buildMRoPE);
  step("Results: LVBench 47.3 vs 30.8 (GPT-4o); DocVQA test 96.4; Charades-STA 50.9 vs 35.7 mIoU — 72B matches or beats GPT-4o and Claude-3.5 Sonnet on several rows.", "verified against Tables 5 and 8 of the report", buildResults);
  step("Open weights, native resolution, hour-long video, pixel-precise grounding — with the honest caveat that this is a self-reported tech report.", "Qwen2.5-VL Technical Report, arXiv 2025", buildHeadline);

  function show(ix) {
    stepIx = clamp(ix, 0, STEPS.length - 1);
    while (g.firstChild) g.removeChild(g.firstChild);
    S("rect", {x: 0, y: 0, width: 960, height: 540, fill: C.bg}, g);
    S("line", {x1: 0, y1: 496, x2: 960, y2: 496, stroke: C.line, "stroke-width": 1}, g);
    TX(g, 40, 54, TITLE, {fs: 25, w: 800});
    TX(g, 40, 84, SUBTITLE, {fs: 14, fill: C.sub});
    current = STEPS[stepIx].build(g);
    footerTx = TX(g, 40, 522, STEPS[stepIx].footer, {fs: 14, fill: C.dim});
    indTx.textContent = (stepIx + 1) + " / " + STEPS.length;
    capTx.textContent = STEPS[stepIx].caption;
    t0 = 0;
    if (!playing) current.update(1);
  }
  function frame(now) {
    if (!t0) t0 = now;
    var t = clamp((now - t0) / DUR, 0, 1);
    if (current) current.update(playing ? t : 1);
    if (playing && t >= 1) {
      if (now - t0 > DUR + HOLD) {
        if (stepIx < STEPS.length - 1) show(stepIx + 1);
        else { playing = false; playBtn.textContent = "Play"; }
      }
    }
    raf = requestAnimationFrame(frame);
  }
  var CSS = ".pwa-wrap{background:#0e1217;border-radius:12px;overflow:hidden}" +
    ".pwa-cap{padding:8px 40px;font-size:14px;color:#9aa8b6;min-height:20px}" +
    ".pwa-ctl{display:flex;gap:8px;padding:4px 40px 16px;align-items:center}" +
    ".pwa-ctl button{background:#1a2330;color:#eef3f8;border:1px solid #27313d;border-radius:8px;padding:4px 14px;font-size:13px;cursor:pointer}" +
    ".pwa-ind{font-size:12px;color:#66737f;margin-left:auto}";
  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    style = document.createElement("style");
    style.textContent = CSS;
    document.head.appendChild(style);
    var wrap = document.createElement("div");
    wrap.className = "pwa-wrap";
    svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", "0 0 960 540");
    svg.setAttribute("width", "100%");
    var defs = S("defs", {}, svg);
    var mk = S("marker", {id: "pwaArr", viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse"}, defs);
    S("path", {d: "M 0 0 L 10 5 L 0 10 z", fill: C.dim}, mk);
    g = S("g", {}, svg);
    wrap.appendChild(svg);
    var capEl = document.createElement("div");
    capEl.className = "pwa-cap";
    capTx = capEl;
    wrap.appendChild(capEl);
    var ctlEl = document.createElement("div");
    ctlEl.className = "pwa-ctl";
    var prevBtn = document.createElement("button"); prevBtn.textContent = "Prev";
    playBtn = document.createElement("button"); playBtn.textContent = "Play";
    var nextBtn = document.createElement("button"); nextBtn.textContent = "Next";
    var ind = document.createElement("span"); ind.className = "pwa-ind"; indTx = ind;
    ctlEl.appendChild(prevBtn); ctlEl.appendChild(playBtn); ctlEl.appendChild(nextBtn);
    wrap.appendChild(ctlEl);
    el.appendChild(wrap);
    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var q = new URLSearchParams(location.search).get("step");
    playing = !reduced && !q;
    show(q ? parseInt(q, 10) - 1 : 0);
    prevBtn.onclick = function () { show(stepIx - 1); };
    nextBtn.onclick = function () { show(stepIx + 1); };
    playBtn.onclick = function () {
      playing = !playing;
      playBtn.textContent = playing ? "Pause" : "Play";
      if (playing) t0 = 0;
    };
    raf = requestAnimationFrame(frame);
    function destroy() {
      cancelAnimationFrame(raf);
      if (wrap.parentNode) wrap.parentNode.removeChild(wrap);
      if (style.parentNode) style.parentNode.removeChild(style);
      el._pwaDestroy = null;
    }
    el._pwaDestroy = destroy;
    return {destroy: destroy};
  }

  window.PaperAnim = {mount: mount};
})();