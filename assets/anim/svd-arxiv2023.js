/* structured-forests-iccv2013.js — animation for "Structured Forests for Fast
   Edge Detection" — Dollár & Zitnick — ICCV 2013. 6 scenes: teaser tradeoff ->
   lookup features -> masks as pair vectors + medoid -> training -> dense
   inference -> BSDS500 headline. */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";

  function S(tag, attrs, parent) {
    var n = document.createElementNS(NS, tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function TX(parent, x, y, str, attrs) {
    var t = S("text", Object.assign({ x: x, y: y }, attrs || {}), parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }

  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  var STEPS = [];
  function step(caption, footer, build) {
    STEPS.push({ caption: caption, footer: footer, build: build });
  }

  function arrowHead(x, y, dir, color, parent) {
    var d = { r: "M 0 -5 L 8 0 L 0 5 Z", l: "M 0 -5 L -8 0 L 0 5 Z", u: "M -5 0 L 0 -8 L 5 0 Z", d: "M -5 0 L 0 8 L 5 0 Z" }[dir];
    return S("path", { d: d, fill: color, transform: "translate(" + x + "," + y + ")" }, parent);
  }
  function strip(g, y, txt, color) {
    S("rect", { x: 40, y: y, width: 880, height: 34, fill: "#1a222c", rx: 5, stroke: color || C.line, "stroke-opacity": 0.55 }, g);
    TX(g, 480, y + 22, txt, { "font-size": 13, "font-weight": 600, fill: color === C.line ? C.sub : color, "text-anchor": "middle" });
  }
  function card(g, x, y, w, h, color) {
    S("rect", { x: x, y: y, width: w, height: h, fill: "#151c25", rx: 6, stroke: color || C.line }, g);
  }
  function dot(g, x, y, r, color, label, lx, ly) {
    S("circle", { cx: x, cy: y, r: r, fill: color, stroke: C.bg, "stroke-width": 1.5 }, g);
    TX(g, lx, ly, label, { "font-size": 14, "font-weight": 700, fill: color, "text-anchor": "middle" });
  }
  function hbar(g, x, y, wmax, frac, color, valTxt) {
    S("rect", { x: x, y: y, width: Math.round(wmax * frac), height: 16, fill: color, rx: 3 }, g);
    TX(g, x + Math.round(wmax * frac) + 8, y + 13, valTxt, { "font-size": 13, "font-weight": 700, fill: color });
  }
  function numDot(g, x, y, r, color, label) {
    S("circle", { cx: x, cy: y, r: r, fill: color }, g);
    TX(g, x, y + 4.5, label, { "font-size": 13, "font-weight": 700, fill: "#0e1217", "text-anchor": "middle" });
  }
  function blob(g, x, y, rx, ry, rot, color) {
    S("ellipse", { cx: x, cy: y, rx: rx, ry: ry, fill: color, opacity: 0.85, transform: "rotate(" + rot + " " + x + " " + y + ")" }, g);
  }
  function vgrid(g, x, y, w, h, cols, rows, on) {
    var cw = w / cols, ch = h / rows, i, j;
    for (i = 0; i < cols; i++) for (j = 0; j < rows; j++) {
      var lit = on && on.indexOf(i + "-" + j) >= 0;
      S("rect", { x: x + i * cw, y: y + j * ch, width: cw - 1.5, height: ch - 1.5,
        fill: lit ? C.teal : "#1b2430", stroke: C.line, "stroke-opacity": 0.8 }, g);
    }
  }

  /* edge-mask patterns on a 16x16 grid */
  var PAT_A = [], PAT_B = [], PAT_C = [], _i, _j;
  for (_i = 0; _i < 16; _i++) PAT_A.push(_i + "-" + _i);
  for (_i = 0; _i < 16; _i++) { PAT_B.push(_i + "-" + _i); PAT_B.push(_i + "-11"); }
  for (_j = 0; _j < 16; _j++) PAT_C.push("3-" + _j);
  PAT_B = PAT_B.concat(PAT_C);

  /* ============ Scene 1: raw web video is dirty ============ */
  step("Raw web video teaches the wrong lessons", "Sec. 3 — cuts, static scenes and bad captions pollute training data", function (g) {
    card(g, 40, 106, 250, 210, C.blue);
    TX(g, 165, 134, "LVD COLLECTION", { "font-size": 13, "font-weight": 800, fill: C.blue, "text-anchor": "middle" });
    TX(g, 165, 174, "577M", { "font-size": 30, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
    TX(g, 165, 196, "annotated clips", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
    TX(g, 165, 226, "212.09 years of video", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
    TX(g, 165, 250, "mean clip 11.58 s, 325 frames", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" });
    TX(g, 165, 272, "(Table 1)", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });

    var bad = [
      [330, "Cuts and fades", "one 'clip' contains several shots — the model learns to emit jump cuts", C.red],
      [540, "Static scenes", "slideshows and near-frozen clips — the model learns almost no motion", C.orange],
      [750, "Text and captions", "overlay text, watermarks, misaligned captions — the model copies the noise", C.purple]
    ];
    for (var i = 0; i < bad.length; i++) {
      var x = bad[i][0];
      card(g, x, 106, 175, 200, bad[i][3]);
      TX(g, x + 87, 136, bad[i][1], { "font-size": 15, "font-weight": 800, fill: bad[i][3], "text-anchor": "middle" });
      var words = bad[i][2].split(" ");
      var line = "", yy = 168;
      for (var w = 0; w < words.length; w++) {
        if ((line + " " + words[w]).length > 24) { TX(g, x + 87, yy, line, { "font-size": 12, fill: C.sub, "text-anchor": "middle" }); line = words[w]; yy += 19; }
        else line = line ? line + " " + words[w] : words[w];
      }
      TX(g, x + 87, yy, line, { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    }
    strip(g, 340, "The fix is not more video — it is filtering what the model never sees", C.orange);
    strip(g, 390, "Elo-ranked ablations: curated LVD beats 4x larger WebVid-10M / InternVid-10M", C.teal);
  });

  /* ============ Scene 2: annotation pipeline ============ */
  step("Every clip gets four kinds of annotation", "Sec. 3.1-3.2 — cut detection plus captions, motion, text area and CLIP scores", function (g) {
    numDot(g, 60, 124, 13, C.blue, "1");
    TX(g, 85, 130, "Long videos in", { "font-size": 15, "font-weight": 700, fill: C.ink });
    arrowHead(230, 124, "r", C.line, g);
    numDot(g, 265, 124, 13, C.blue, "2");
    TX(g, 290, 118, "Cut detection cascade", { "font-size": 14, "font-weight": 700, fill: C.ink });
    TX(g, 290, 140, "PySceneDetect, 3 FPS levels — ~4x more clips", { "font-size": 11.5, fill: C.dim });
    arrowHead(565, 124, "r", C.line, g);
    numDot(g, 600, 124, 13, C.blue, "3");
    TX(g, 625, 130, "Annotate every clip", { "font-size": 15, "font-weight": 700, fill: C.ink });

    var ann = [
      [40, "Captions x3", "CoCa (mid-frame), V-BLIP (clip), LLM summary", C.teal],
      [262, "Motion score", "dense optical flow @ 2 FPS, Farneback, 16px short side, averaged", C.orange],
      [484, "Text area", "OCR coverage — catches watermarks and overlay text", C.purple],
      [706, "CLIP scores", "aesthetics + text-image similarity from frames 1 / mid / last", C.blue]
    ];
    for (var i = 0; i < ann.length; i++) {
      var x = ann[i][0];
      card(g, x, 170, 214, 150, ann[i][3]);
      TX(g, x + 107, 200, ann[i][1], { "font-size": 14.5, "font-weight": 800, fill: ann[i][3], "text-anchor": "middle" });
      var words = ann[i][2].split(" "), line = "", yy = 230;
      for (var w = 0; w < words.length; w++) {
        if ((line + " " + words[w]).length > 26) { TX(g, x + 107, yy, line, { "font-size": 11.5, fill: C.sub, "text-anchor": "middle" }); line = words[w]; yy += 18; }
        else line = line ? line + " " + words[w] : words[w];
      }
      TX(g, x + 107, yy, line, { "font-size": 11.5, fill: C.sub, "text-anchor": "middle" });
    }
    strip(g, 356, "Output: Large Video Dataset (LVD) — 577M clips, 212.09 years, all four annotation families", C.teal);
    strip(g, 406, "No off-the-shelf video representation exists — so filtering thresholds need human votes", C.orange);
  });

  /* ============ Scene 3: Elo-calibrated filtering ============ */
  step("Throw away the bottom — thresholds picked by humans", "Sec. 3.3 — drop 12.5/25/50% per axis, train small models, rank by Elo on 64 prompts", function (g) {
    card(g, 40, 106, 430, 260, C.red);
    TX(g, 255, 134, "LVD-10M  (9.8M random clips)", { "font-size": 14, "font-weight": 800, fill: C.red, "text-anchor": "middle" });
    var drops = [
      ["most static (motion score)", "drop 25%", C.orange],
      ["lowest aesthetics (CLIP)", "drop 25%", C.purple],
      ["lowest text-image similarity", "drop 50%", C.blue],
      ["largest OCR text area", "drop 25%", C.red]
    ];
    for (var i = 0; i < drops.length; i++) {
      var y = 164 + i * 46;
      TX(g, 60, y, drops[i][0], { "font-size": 13, fill: C.ink });
      TX(g, 448, y, drops[i][1], { "font-size": 13, "font-weight": 800, fill: drops[i][2], "text-anchor": "end" });
      S("line", { x1: 60, y1: y + 10, x2: 448, y2: y + 10, stroke: C.line, "stroke-width": 1 }, g);
    }
    arrowHead(486, 236, "r", C.teal, g);
    card(g, 510, 176, 180, 120, C.teal);
    TX(g, 600, 216, "LVD-F", { "font-size": 20, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
    TX(g, 600, 244, "152M clips", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    TX(g, 600, 268, "(Table 1)", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" });

    card(g, 714, 106, 206, 260, C.blue);
    TX(g, 817, 134, "Caption sampling", { "font-size": 13.5, "font-weight": 800, fill: C.blue, "text-anchor": "middle" });
    TX(g, 817, 170, "CoCa: p = 0.5", { "font-size": 13.5, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    TX(g, 817, 192, "V-BLIP: p = 0.25", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
    TX(g, 817, 214, "LLM: p = 0.25", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
    TX(g, 817, 250, "CoCa captions ranked", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" });
    TX(g, 817, 268, "best in the vote study,", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" });
    TX(g, 817, 286, "so they get half the mass", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" });

    strip(g, 396, "Method: for each axis drop bottom 12.5 / 25 / 50%, train an identical 8-frame model, rank by human-preference Elo", C.orange);
    strip(g, 446, "Gain persists after 50k finetuning steps on high-quality data (Fig. 4e) — curation changes what is learned", C.teal);
  });

  /* ============ Scene 4: three training stages ============ */
  step("Three stages, one shifting noise schedule", "Sec. 4 + App. D — image pretraining, video pretraining on LVD-F, high-quality finetuning", function (g) {
    var stages = [
      [40, "I  Image pretraining", C.blue, [
        "SD 2.1 + continuous EDM noise",
        "log sigma ~ N(-1.2, 1^2)",
        "31k iters: 1k frozen (512^2)",
        "then 30k all layers, 256x384"
      ]],
      [345, "II  Video pretraining", C.orange, [
        "LVD-F, 14 frames, 256x384",
        "150k iters, batch 1536",
        "then 320x576: +100k iters",
        "P_mean 0, motion micro-cond."
      ]],
      [650, "III  High-quality", C.teal, [
        "~1M curated clips",
        "576x1024, 50k iters",
        "batch 768, lr 3e-5",
        "P_mean 0.5, P_std 1.4, EMA .9999"
      ]]
    ];
    for (var i = 0; i < stages.length; i++) {
      var x = stages[i][0];
      card(g, x, 106, 270, 250, stages[i][2]);
      TX(g, x + 135, 136, stages[i][1], { "font-size": 15, "font-weight": 800, fill: stages[i][2], "text-anchor": "middle" });
      for (var l = 0; l < stages[i][3].length; l++) {
        TX(g, x + 135, 176 + l * 34, stages[i][3][l], { "font-size": 12, fill: l === 0 ? C.ink : C.sub, "text-anchor": "middle", "font-weight": l === 0 ? 700 : 400 });
      }
      if (i < 2) arrowHead(x + 288, 230, "r", C.line, g);
    }
    strip(g, 386, "SD 2.1 + temporal layers inserted after every spatial layer: +656M params, 1521M total — all layers trainable", C.orange);
    strip(g, 436, "Noise distribution shifts with resolution and quality: P_mean -1.2 -> 0 -> 0.5 (higher res needs more noise)", C.teal);
  });

  /* ============ Scene 5: one base, many capabilities ============ */
  step("One base model, five small finetunes", "Sec. 4.5 + App. D — each capability is a finetune, not a new architecture", function (g) {
    var caps = [
      [40, "Text-to-video", "Stage III model: prompt in, 576x1024 video out", C.blue],
      [218, "Image-to-video", "CLIP image embedding + noise-augmented frame concat; guidance ramps linearly across frames", C.teal],
      [396, "Camera LoRAs", "rank-16 LoRA in temporal attention, 5k iters on horizontal / zooming / static subsets", C.purple],
      [574, "Interpolation", "5 frames; first and last conditioned via mask embedding; 10k iters", C.orange],
      [752, "SVD-MV", "21-frame 360-degree orbits, elevation conditioning; 12k iters, 8xA100, ~16 h", C.red]
    ];
    for (var i = 0; i < caps.length; i++) {
      var x = caps[i][0];
      card(g, x, 106, 168, 280, caps[i][3]);
      TX(g, x + 84, 138, caps[i][1], { "font-size": 13.5, "font-weight": 800, fill: caps[i][3], "text-anchor": "middle" });
      var words = caps[i][2].split(" "), line = "", yy = 172;
      for (var w = 0; w < words.length; w++) {
        if ((line + " " + words[w]).length > 20) { TX(g, x + 84, yy, line, { "font-size": 11.5, fill: C.sub, "text-anchor": "middle" }); line = words[w]; yy += 17; }
        else line = line ? line + " " + words[w] : words[w];
      }
      TX(g, x + 84, yy, line, { "font-size": 11.5, fill: C.sub, "text-anchor": "middle" });
    }
    strip(g, 416, "SVD-MV turns the video prior into a 3D prior: an orbiting camera over an object is just a video", C.teal);
    strip(g, 456, "I2V wins human votes over GEN-2 and PikaLabs on visual quality (Fig. 6)", C.orange);
  });

  /* ============ Scene 6: headline result ============ */
  step("Headline: FVD 242.02 on UCF-101, zero-shot", "Table 2 — Fréchet Video Distance, 16 frames @ 25 FPS, I3D features (lower is better)", function (g) {
    var rows = [
      ["CogVideo (ZH)", 751.34, "751.34", C.grey],
      ["CogVideo (EN)", 701.59, "701.59", C.grey],
      ["MagicVideo", 655.00, "655.00", C.grey],
      ["Video LDM", 550.61, "550.61", C.grey],
      ["Make-A-Video", 367.23, "367.23", C.grey],
      ["PYOCO", 355.20, "355.20", C.grey],
      ["SVD (T2V)", 242.02, "242.02", C.teal]
    ];
    var x0 = 230, wmax = 560, vmax = 760;
    for (var i = 0; i < rows.length; i++) {
      var y = 116 + i * 44;
      var hot = rows[i][3] === C.teal;
      TX(g, x0 - 12, y + 14, rows[i][0], { "font-size": 13.5, "font-weight": hot ? 800 : 600, fill: hot ? C.teal : C.sub, "text-anchor": "end" });
      hbar(g, x0, y, wmax, rows[i][1] / vmax, rows[i][3], rows[i][2]);
    }
    strip(g, 448, "Curated 152M clips beat every larger uncurated collection — and the gap survives 50k extra finetuning steps", C.teal);
  });  /* ================= engine ================= */
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border-radius:14px;padding:8px;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Stable Video Diffusion: Scaling Latent Video Diffusion Models to Large Datasets", { "font-size": 17, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Blattmann, Dockhorn, Kulal, et al. — arXiv 2023 — curation beats architecture for video diffusion", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      var api = st.build(g);
      return { g: g, api: api, caption: st.caption, footer: st.footer };
    });

    var stl = document.createElement("style");
    stl.textContent =
      ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;" +
      "border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-ctl button:active{transform:translateY(1px)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;color:#04231c}";
    root.appendChild(stl);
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