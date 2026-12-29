/* video-prompting-eccv2022 — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/video-prompting-eccv2022.js"></script>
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
  /* ---------- local scene helpers: card / line / arrow / barF ---------- */
  function card(parent, x, y, w, h, title, accent) {
    var grp = S("g", {}, parent);
    S("rect", { x: x, y: y, width: w, height: h, rx: 12, fill: "rgba(255,255,255,0.03)", stroke: C.line, "stroke-width": 1.5 }, grp);
    if (title) TX(grp, x + 20, y + 32, title, { "font-size": 16, "font-weight": 800, fill: accent || C.ink, "letter-spacing": "0.5" });
    return grp;
  }
  function line(parent, x, y, str, attrs) {
    return TX(parent, x, y, str, attrs || { "font-size": 15 });
  }
  function arrow(parent, x1, y1, x2, y2, color) {
    var grp = S("g", {}, parent);
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": 2 }, grp);
    var dx = x2 - x1, dy = y2 - y1, L = Math.sqrt(dx * dx + dy * dy) || 1;
    var ux = dx / L, uy = dy / L, px = -uy, py = ux;
    var ax = x2 - ux * 10, ay = y2 - uy * 10;
    S("polygon", {
      points: x2 + "," + y2 + " " + (ax + px * 5) + "," + (ay + py * 5) + " " + (ax - px * 5) + "," + (ay - py * 5),
      fill: color || C.dim
    }, grp);
    return grp;
  }
  function barF(parent, x, y, w, label, value, max, color, unit) {
    var grp = S("g", {}, parent);
    if (label) TX(grp, x, y - 8, label, { "font-size": 14 });
    S("rect", { x: x, y: y, width: w, height: 20, rx: 6, fill: "rgba(255,255,255,0.05)", stroke: C.line }, grp);
    var fill = S("rect", { x: x, y: y, width: 0, height: 20, rx: 6, fill: color }, grp);
    var vt = TX(grp, x + w + 12, y + 15, "", { "font-size": 15, "font-weight": 700, fill: color });
    function __set(t) {
      var v = value * clamp(t, 0, 1);
      fill.setAttribute("width", Math.max(0, w * v / max));
      if (unit === "%") vt.textContent = Math.round(v) + "%";
      else if (unit === "") vt.textContent = "";
      else if (unit) vt.textContent = v.toFixed(1) + unit;
      else vt.textContent = v.toFixed(2);
    }
    return { g: grp, __set: __set, tx: vt };
  }
  function mkbar(parent, x, y, w, value, color, max) {
    var m = max || 100;
    S("rect", { x: x, y: y, width: w, height: 11, rx: 4, fill: "rgba(255,255,255,0.05)", stroke: C.line, "stroke-width": 0.75 }, parent);
    var fill = S("rect", { x: x, y: y, width: 0, height: 11, rx: 4, fill: color }, parent);
    var vt = TX(parent, x + w + 10, y + 10, "", { "font-size": 13, "font-weight": 700, fill: color });
    return {
      __set: function (t) {
        var v = value * clamp(t, 0, 1);
        fill.setAttribute("width", Math.max(0, w * v / m));
        vt.textContent = v.toFixed(2);
      }
    };
  }  /* ============ video-prompting-eccv2022 scenes ============ */
  function fade(t, d, sp) { return clamp((t - d) * (sp || 4), 0, 1); }

  /* ---- step 1: pipeline ---- */
  step("Frames go through a FROZEN CLIP image encoder; a tiny 2-layer Transformer adds temporal mixing. The text side wraps the class name in learnable prompt vectors.",
    "Video prompting: adapt CLIP without touching CLIP — ECCV 2022, Ju et al.",
    function (g) {
      var o = [];
      /* frames */
      var fg = S("g", {}, g); o.push(fg);
      line(fg, 52, 128, "16 frames @ 30 fps", { "font-size": 15, fill: C.sub });
      for (var i = 0; i < 5; i++) {
        S("rect", { x: 52 + i * 26, y: 142, width: 22, height: 15, rx: 3, fill: i % 2 ? "#1d2733" : "#232f3d", stroke: C.line }, fg);
      }
      line(fg, 52, 180, "…", { "font-size": 15, fill: C.dim });
      var c1 = card(g, 52, 200, 190, 96, "Frozen CLIP", C.sub); o.push(c1);
      line(c1, 72, 258, "image encoder", { "font-size": 15, fill: C.sub });
      line(c1, 72, 280, "(ViT-B/16, frozen)", { "font-size": 14, fill: C.dim });
      o.push(arrow(g, 110, 190, 130, 198, C.dim));
      var c2 = card(g, 52, 320, 190, 96, "2-layer temporal", C.teal); o.push(c2);
      line(c2, 72, 378, "Transformer (trainable)", { "font-size": 14, fill: C.teal });
      line(c2, 72, 400, "~5M params total", { "font-size": 13, fill: C.dim });
      o.push(arrow(g, 130, 298, 138, 318, C.teal));
      line(g, 262, 386, "temporal video rep v̄", { "font-size": 14, fill: C.teal });
      /* text side */
      var tg = S("g", {}, g); o.push(tg);
      line(tg, 560, 128, "“a photo of a [archery] video?”", { "font-size": 16, fill: C.ink });
      var c3 = card(g, 545, 150, 260, 96, "prompt vectors", C.orange); o.push(c3);
      line(c3, 565, 208, "[P]×16 + [archery] + [P]×16", { "font-size": 14, fill: C.orange });
      line(c3, 565, 230, "the ONLY trainable text params", { "font-size": 13, fill: C.dim });
      o.push(arrow(g, 660, 248, 668, 268, C.orange));
      var c4 = card(g, 545, 270, 260, 96, "Frozen text encoder", C.sub); o.push(c4);
      line(c4, 565, 328, "→ class embedding c", { "font-size": 15, fill: C.sub });
      line(c4, 565, 350, "(frozen — prompts steer it)", { "font-size": 13, fill: C.dim });
      /* match */
      var mg = S("g", {}, g); o.push(mg);
      line(mg, 560, 420, "match v̄ against every class c", { "font-size": 15, fill: C.ink });
      line(mg, 560, 444, "one frozen CLIP → recognition, retrieval, localisation", { "font-size": 14, fill: C.sub });
      var up = function (t) {
        for (var i = 0; i < o.length; i++) o[i].setAttribute("opacity", fade(t, i * 0.09));
      };
      return { update: up };
    });

  /* ---- step 2: prompt wrap ---- */
  step("The class name stays fixed; 16 vectors on each side are learned. Swapping prompts swaps classifiers — no retraining of CLIP.",
    "Prompts: 16 + X + 16, init N(0, 0.01), max 7 text tokens per class",
    function (g) {
      var o = [];
      /* token strip */
      var y0 = 150, x0 = 90, bw = 44, i;
      line(g, 90, 128, "input to frozen text encoder (one class = one sequence):", { "font-size": 15, fill: C.sub }); o.push(g.lastChild);
      for (i = 0; i < 6; i++) {
        S("rect", { x: x0 + i * (bw + 4), y: y0, width: bw, height: 46, rx: 8, fill: "rgba(245,166,35,0.15)", stroke: C.orange }, g);
        TX(g, x0 + i * (bw + 4) + bw / 2, y0 + 29, "P", { "font-size": 16, fill: C.orange, "text-anchor": "middle", "font-weight": 700 });
      }
      o.push(g.lastChild);
      var mx = x0 + 6 * (bw + 4);
      S("rect", { x: mx, y: y0, width: 150, height: 46, rx: 8, fill: "rgba(90,167,240,0.15)", stroke: C.blue }, g);
      TX(g, mx + 75, y0 + 29, "archery", { "font-size": 17, fill: C.blue, "text-anchor": "middle", "font-weight": 800 });
      o.push(g.lastChild);
      for (i = 0; i < 6; i++) {
        S("rect", { x: mx + 158 + i * (bw + 4), y: y0, width: bw, height: 46, rx: 8, fill: "rgba(245,166,35,0.15)", stroke: C.orange }, g);
        TX(g, mx + 158 + i * (bw + 4) + bw / 2, y0 + 29, "P", { "font-size": 16, fill: C.orange, "text-anchor": "middle", "font-weight": 700 });
      }
      line(g, mx + 158 + 6 * (bw + 4) + 10, y0 + 29, "…×16", { "font-size": 15, fill: C.dim });
      o.push(g.lastChild);
      /* annotations */
      var a1 = S("g", {}, g); o.push(a1);
      line(a1, 90, 240, "orange = learnable prompt vectors (only thing trained on this side)", { "font-size": 14, fill: C.orange });
      line(a1, 90, 264, "blue = the real class word, unchanged", { "font-size": 14, fill: C.blue });
      /* swap idea */
      var c1 = card(g, 90, 300, 380, 150, "Same CLIP, new prompts", C.teal); o.push(c1);
      line(c1, 112, 358, "“archery” → c₁      “rowing” → c₂", { "font-size": 16, fill: C.ink });
      line(c1, 112, 384, "… 400 classifiers for K-400,", { "font-size": 15, fill: C.sub });
      line(c1, 112, 406, "built from 16K-ish learned tokens,", { "font-size": 15, fill: C.sub });
      line(c1, 112, 428, "zero text-encoder updates.", { "font-size": 15, fill: C.sub });
      /* cost card */
      var c2 = card(g, 500, 300, 370, 150, "Why it works", C.purple); o.push(c2);
      line(c2, 522, 358, "CLIP already aligns text↔image;", { "font-size": 15, fill: C.ink });
      line(c2, 522, 384, "prompt tuning steers that alignment", { "font-size": 15, fill: C.sub });
      line(c2, 522, 406, "to the video-action gap without", { "font-size": 15, fill: C.sub });
      line(c2, 522, 428, "catastrophically forgetting CLIP.", { "font-size": 15, fill: C.sub });
      var up = function (t) {
        for (var i = 0; i < o.length; i++) o[i].setAttribute("opacity", fade(t, i * 0.1));
      };
      return { update: up };
    });

  /* ---- step 3: training ---- */
  step("Training is one contrastive loss: pull the video toward its class embedding at temperature τ = 0.07, push all others away. Batch 64, AdamW, lr 1e-4.",
    "Noise-contrastive loss · 16 frames · CLIP ViT-B/16 frozen end-to-end",
    function (g) {
      var o = [];
      var c1 = card(g, 60, 120, 400, 180, "One training step", C.teal); o.push(c1);
      line(c1, 82, 180, "video v̄  ↔  correct class c⁺", { "font-size": 16, fill: C.ink });
      line(c1, 82, 206, "video v̄  ↔  wrong classes c⁻ ×400", { "font-size": 16, fill: C.sub });
      line(c1, 82, 234, "score = cos(v̄, c) / τ,   τ = 0.07", { "font-size": 16, fill: C.teal });
      line(c1, 82, 262, "NCE over all classes in the batch", { "font-size": 14, fill: C.dim });
      /* param budget */
      var c2 = card(g, 500, 120, 400, 180, "What actually trains", C.orange); o.push(c2);
      line(c2, 522, 180, "prompt vectors   ~tens of K", { "font-size": 15, fill: C.orange });
      line(c2, 522, 206, "2-layer temporal TF ~few M", { "font-size": 15, fill: C.orange });
      line(c2, 522, 234, "≈ 5M trainable in total", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      line(c2, 522, 262, "CLIP image + text encoders: frozen", { "font-size": 14, fill: C.dim });
      /* retrieval/localisation note */
      var c3 = card(g, 60, 330, 840, 130, "Same recipe, three tasks", C.blue); o.push(c3);
      line(c3, 82, 388, "recognition: v̄ vs class prompts (K-400 etc.)", { "font-size": 15, fill: C.sub });
      line(c3, 82, 412, "retrieval: query prompt vs frame-pooling prompts (MS-RVTT R@1 36.7)", { "font-size": 15, fill: C.sub });
      line(c3, 82, 436, "localisation: frame–sentence matching (THUMOS14 mAP 34.5)", { "font-size": 15, fill: C.sub });
      var up = function (t) {
        for (var i = 0; i < o.length; i++) o[i].setAttribute("opacity", fade(t, i * 0.12));
      };
      return { update: up };
    });

  /* ---- step 4: ablation chart ---- */
  step("The ablation says prompts do the heavy lifting: learned prompts beat hand-crafted ones by 18.1 pts and a linear probe by 4.4 pts — with only 16K trainable prompt params.",
    "K-700 AVG (Table 1) · A3 = 16+X+16 learned prompts · A4 adds 1 temporal Transformer layer",
    function (g) {
      var bars = [], i;
      var c = card(g, 100, 118, 760, 330, "Kinetics-700 AVG over 10 clips (Table 1)", C.ink);
      var rows = [
        ["Baseline-I — hand-crafted prompts", 52.4, C.grey, "52.4"],
        ["Baseline-II — linear probe on frames", 66.1, C.blue, "66.1"],
        ["A3 — learned prompts 16+X+16 (16K params)", 70.5, C.teal, "70.5"],
        ["A4 — prompts + 1 temporal TF layer", 75.8, C.orange, "75.8"]
      ];
      for (i = 0; i < rows.length; i++) {
        var y = 180 + i * 62;
        var b = barF(c, 190, y, 480, rows[i][0], rows[i][1], 100, rows[i][2], "");
        b.tx.textContent = rows[i][3];
        bars.push(b);
      }
      line(g, 100, 480, "On K-400, learned prompts alone reach 79.5 AVG (A3); one temporal layer lifts it to 84.4 (A4).", { "font-size": 15, fill: C.sub });
      var up = function (t) {
        c.setAttribute("opacity", fade(t, 0));
        for (i = 0; i < bars.length; i++) bars[i].__set(clamp((t - 0.1 - i * 0.08) * 3, 0, 1));
      };
      return { update: up };
    });

  /* ---- step 5: low-data + caveat ---- */
  step("Low data is where prompts shine: 5-shot K-400 jumps to 96.4. But zero-shot K-700 exposes a split: prompts help (58.4 vs 52.4), the temporal Transformer HURTS (45.5).",
    "5-way 5-shot K-400 (Table 4) · zero-shot K-700 (Table 5)",
    function (g) {
      var bars = [], i;
      var c1 = card(g, 60, 118, 400, 300, "5-shot, K-400 (Table 4)", C.teal);
      var rows1 = [
        ["TRX (baseline)", 85.9, C.grey],
        ["Baseline-I hand-crafted", 95.1, C.blue],
        ["Ours, prompt-only", 96.4, C.teal]
      ];
      for (i = 0; i < rows1.length; i++) {
        var b = barF(c1, 90, 182 + i * 64, 260, rows1[i][0], rows1[i][1], 100, rows1[i][2], "");
        b.tx.textContent = rows1[i][1].toFixed(1);
        bars.push(b);
      }
      var c2 = card(g, 500, 118, 400, 300, "Zero-shot, K-700 (Table 5)", C.orange);
      var rows2 = [
        ["Baseline-I hand-crafted", 52.4, C.grey],
        ["C2 — 16+X+16 prompts", 58.4, C.teal],
        ["C5 — same prompts + 2-TFM", 45.5, C.red]
      ];
      for (i = 0; i < rows2.length; i++) {
        var b2 = barF(c2, 530, 182 + i * 64, 260, rows2[i][0], rows2[i][1], 100, rows2[i][2], "");
        b2.tx.textContent = rows2[i][1].toFixed(1);
        bars.push(b2);
      }
      line(g, 500, 452, "Red = temporal TF hurts on zero-shot K-700: 45.5 < 58.4.", { "font-size": 14, fill: C.red });
      var up = function (t) {
        c1.setAttribute("opacity", fade(t, 0)); c2.setAttribute("opacity", fade(t, 0.05));
        for (i = 0; i < bars.length; i++) bars[i].__set(clamp((t - 0.1 - i * 0.06) * 3, 0, 1));
      };
      return { update: up };
    });

  /* ---- step 6: headline ---- */
  step("One frozen CLIP, ~5M trainable params, three video tasks: recognition 76.6% K-400, 93.6% UCF-101; 96.4% in 5-shot; retrieval and localisation from the same recipe.",
    "“Video Prompting” — Ju, Han, Zheng, Zhang, Xie · ECCV 2022 · arXiv:2112.04478",
    function (g) {
      var o = [];
      var defs = [
        { x: 180, c: C.teal, big: "~5M", lab: "trainable params" },
        { x: 480, c: C.orange, big: "+18.1", lab: "K-700 AVG pts vs hand-crafted prompts" },
        { x: 780, c: C.blue, big: "3", lab: "tasks from one frozen CLIP" }
      ];
      for (var i = 0; i < defs.length; i++) {
        var d = defs[i];
        var cg = card(g, d.x - 130, 130, 260, 150, null, null); o.push(cg);
        TX(g, d.x, 210, d.big, { "font-size": 44, "font-weight": 800, fill: d.c, "text-anchor": "middle" });
        TX(g, d.x, 244, d.lab, { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      }
      var l1 = S("g", {}, g); o.push(l1);
      line(l1, 480, 330, "K-400  76.6 / 93.3      UCF-101  93.6 / 99.0      K-700 zero-shot  58.4", { "font-size": 16, fill: C.ink, "text-anchor": "middle" });
      line(l1, 480, 358, "(TOP-1 / TOP-5, Tables 2, 5)", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      var l2 = S("g", {}, g); o.push(l2);
      line(l2, 480, 410, "Lesson: for video, don't retrain the backbone —", { "font-size": 17, fill: C.sub, "text-anchor": "middle" });
      line(l2, 480, 438, "retrain the prompt and add two thin attention layers.", { "font-size": 17, fill: C.sub, "text-anchor": "middle" });
      var up = function (t) {
        for (var i = 0; i < o.length; i++) o[i].setAttribute("opacity", fade(t, i * 0.1));
      };
      return { update: up };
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
    TX(svg, 40, 54, "Video prompting: adapt CLIP by prompting", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Learned prompt vectors + a 2-layer temporal Transformer → recognition, retrieval, localisation", { "font-size": 17, fill: C.sub });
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