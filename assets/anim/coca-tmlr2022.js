/* vggt-cvpr2025 — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/vggt-cvpr2025.js"></script>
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
  }  function fade(t, d, sp) { return clamp((t - d) * (sp || 4), 0, 1); }

  // ---- Scene 1: one forward pass, two losses ----
  step("One forward pass, two losses", "Split decoder: half unimodal for contrast, half multimodal for captioning", function (g) {
    var o = [];
    var c1 = card(g, 60, 130, 180, 100, "Image", C.blue);
    line(g, 80, 188, "pixels -> patches", { fill: C.sub, "font-size": 14 });
    line(g, 80, 210, "224x224 input", { fill: C.dim, "font-size": 13 });
    var c2 = card(g, 300, 130, 180, 100, "ViT encoder", C.blue);
    line(g, 320, 188, "patch tokens", { fill: C.sub, "font-size": 14 });
    line(g, 320, 210, "+ [CLS] query", { fill: C.sub, "font-size": 14 });
    arrow(g, 240, 180, 300, 180, C.teal);
    arrow(g, 480, 165, 560, 155, C.teal);
    arrow(g, 480, 200, 560, 340, C.purple);
    var c3 = card(g, 560, 110, 340, 130, "Decoder half A (unimodal)", C.teal);
    line(g, 580, 168, "text-only self-attention,", { fill: C.sub, "font-size": 14 });
    line(g, 580, 190, "no cross-attention to image;", { fill: C.sub, "font-size": 14 });
    line(g, 580, 212, "pooler -> 1 text embedding", { fill: C.teal, "font-size": 14, "font-weight": "bold" });
    var c4 = card(g, 560, 280, 340, 140, "Decoder half B (multimodal)", C.purple);
    line(g, 580, 338, "cross-attends image tokens", { fill: C.sub, "font-size": 14 });
    line(g, 580, 360, "and previous text tokens;", { fill: C.sub, "font-size": 14 });
    line(g, 580, 382, "generates the caption", { fill: C.purple, "font-size": 14, "font-weight": "bold" });
    line(g, 60, 445, "Encoder trains from scratch — no image-only pretraining needed.", { fill: C.sub, "font-size": 14 });
    line(g, 480, 478, "L_CoCa  =  1.0 x L_Con  +  2.0 x L_Cap", { fill: C.orange, "font-size": 18, "font-weight": "bold", "text-anchor": "middle" });
    var up = function (t) {
      for (var k = 0; k < o.length; k++) o[k].setAttribute("opacity", fade(t, k * 0.07));
    };
    return { update: up };
  });

  // ---- Scene 2: unimodal half — alignment ----
  step("Half A: unimodal — alignment", "Contrastive loss matches image and text embeddings; enables zero-shot", function (g) {
    var o = [];
    var c1 = card(g, 60, 120, 300, 170, "N image-text pairs", C.blue);
    line(g, 80, 178, "in-batch: each image matches", { fill: C.sub, "font-size": 14 });
    line(g, 80, 200, "its own caption only;", { fill: C.sub, "font-size": 14 });
    line(g, 80, 222, "N-1 mismatches per row", { fill: C.sub, "font-size": 14 });
    line(g, 80, 250, "training batch: 65,536", { fill: C.teal, "font-size": 14, "font-weight": "bold" });
    var c2 = card(g, 430, 120, 470, 170, "Symmetric InfoNCE (Eq. 2)", C.teal);
    line(g, 450, 178, "pull matched image-text", { fill: C.sub, "font-size": 14 });
    line(g, 450, 200, "embeddings together, push", { fill: C.sub, "font-size": 14 });
    line(g, 450, 222, "mismatches apart;", { fill: C.sub, "font-size": 14 });
    line(g, 450, 250, "temperature sigma learned, init 0.07", { fill: C.teal, "font-size": 14, "font-weight": "bold" });
    var s1 = card(g, 60, 330, 260, 130, "Zero-shot ImageNet", C.orange);
    line(g, 80, 392, "86.3%", { fill: C.teal, "font-size": 27, "font-weight": "bold" });
    line(g, 80, 418, "top-1, no examples seen", { fill: C.sub, "font-size": 13 });
    var s2 = card(g, 350, 330, 260, 130, "MSCOCO T2I R@1", C.orange);
    line(g, 370, 392, "51.2", { fill: C.teal, "font-size": 27, "font-weight": "bold" });
    line(g, 370, 418, "CLIP baseline: 37.8", { fill: C.sub, "font-size": 13 });
    var s3 = card(g, 640, 330, 260, 130, "Flickr30K I2T R@1", C.orange);
    line(g, 660, 392, "92.5", { fill: C.teal, "font-size": 27, "font-weight": "bold" });
    line(g, 660, 418, "image -> text retrieval", { fill: C.sub, "font-size": 13 });
    var up = function (t) {
      for (var k = 0; k < o.length; k++) o[k].setAttribute("opacity", fade(t, k * 0.07));
    };
    return { update: up };
  });

  // ---- Scene 3: multimodal half — captioning ----
  step("Half B: multimodal — captioning", "Decoder attends over image tokens; captioning weight 2.0 beats 1.0", function (g) {
    var o = [];
    var c1 = card(g, 60, 120, 400, 165, "Multimodal decoder half", C.purple);
    line(g, 80, 178, "each text token attends over", { fill: C.sub, "font-size": 14 });
    line(g, 80, 200, "image tokens + earlier text", { fill: C.sub, "font-size": 14 });
    line(g, 80, 222, "tokens; caption generated", { fill: C.sub, "font-size": 14 });
    line(g, 80, 244, "token by token (Eq. 3)", { fill: C.purple, "font-size": 14, "font-weight": "bold" });
    var c2 = card(g, 500, 120, 400, 165, "Why weight 2.0? (Table 8c)", C.orange);
    line(g, 520, 178, "ratio 2:1 (Cap:Con) scored", { fill: C.sub, "font-size": 14 });
    line(g, 520, 200, "best VQA 69.0 and zero-shot", { fill: C.sub, "font-size": 14 });
    line(g, 520, 222, "71.6 at CoCa-Base scale;", { fill: C.sub, "font-size": 14 });
    line(g, 520, 244, "1:1 and 1:2 were worse", { fill: C.dim, "font-size": 13 });
    var s1 = card(g, 60, 325, 260, 135, "MSCOCO CIDEr", C.teal);
    line(g, 80, 388, "143.6", { fill: C.teal, "font-size": 27, "font-weight": "bold" });
    line(g, 80, 414, "Karpathy test split", { fill: C.sub, "font-size": 13 });
    var s2 = card(g, 350, 325, 260, 135, "NoCaps test CIDEr", C.teal);
    line(g, 370, 388, "120.6", { fill: C.teal, "font-size": 27, "font-weight": "bold" });
    line(g, 370, 414, "SOTA without CIDEr tuning", { fill: C.sub, "font-size": 13 });
    var s3 = card(g, 640, 325, 260, 135, "VQA test-dev", C.teal);
    line(g, 660, 388, "82.3", { fill: C.teal, "font-size": 27, "font-weight": "bold" });
    line(g, 660, 414, "captioning + reasoning", { fill: C.sub, "font-size": 13 });
    var up = function (t) {
      for (var k = 0; k < o.length; k++) o[k].setAttribute("opacity", fade(t, k * 0.07));
    };
    return { update: up };
  });

  // ---- Scene 4: frozen backbone + tiny pooler ----
  step("Frozen backbone + tiny pooler", "Same pretrained CoCa-2.1B transfers; only small heads are trained", function (g) {
    var o = [];
    var c1 = card(g, 60, 110, 840, 105, "Frozen evaluation setup", C.blue);
    line(g, 80, 168, "backbone weights untouched; a small pooler head trains on top.", { fill: C.sub, "font-size": 14 });
    line(g, 80, 190, "Video: mean embedding of 16 uniformly sampled frames.", { fill: C.sub, "font-size": 14 });
    var rows = [
      { lab: "ImageNet (frozen)", v: 90.6, col: C.teal },
      { lab: "ImageNet (finetuned)", v: 91.0, col: C.teal },
      { lab: "K-400 (frozen)", v: 88.0, col: C.blue },
      { lab: "K-700 (frozen)", v: 81.1, col: C.blue },
      { lab: "VQA test-dev", v: 82.3, col: C.purple }
    ];
    var bars = [];
    for (var i = 0; i < rows.length; i++) {
      line(g, 90, 268 + i * 44, rows[i].lab, { fill: C.sub, "font-size": 14 });
      var b = barF(g, 320, 254 + i * 44, 460, "", rows[i].v, 100, rows[i].col, "");
      bars.push(b);
      line(g, 800, 268 + i * 44, rows[i].v.toFixed(1), { fill: C.ink, "font-size": 14, "font-weight": "bold" });
    }
    line(g, 90, 480, "top-1 accuracy / VQA score; bars scaled 0-100", { fill: C.dim, "font-size": 12 });
    var up = function (t) {
      for (var k = 0; k < bars.length; k++) bars[k].__set(t);
      for (var k = 0; k < o.length; k++) o[k].setAttribute("opacity", fade(t, k * 0.07));
    };
    return { update: up };
  });

  // ---- Scene 5: headline — captioning subsumes classification ----
  step("Captioning subsumes classification", "91.0% ImageNet top-1 without any supervised image pretraining", function (g) {
    var o = [];
    var c1 = card(g, 60, 110, 840, 235, "ImageNet top-1, finetuned (Table 2)", C.teal);
    var rows = [
      { lab: "CoCa (finetuned)", v: 91.0, col: C.teal },
      { lab: "ViT-G", v: 90.5, col: C.grey },
      { lab: "Florence", v: 90.1, col: C.grey }
    ];
    var bars = [];
    for (var i = 0; i < rows.length; i++) {
      line(g, 100, 200 + i * 48, rows[i].lab, { fill: C.sub, "font-size": 14 });
      var b = barF(g, 300, 186 + i * 48, 460, "", rows[i].v, 100, rows[i].col, "");
      bars.push(b);
      line(g, 780, 200 + i * 48, rows[i].v.toFixed(1), { fill: C.ink, "font-size": 14, "font-weight": "bold" });
    }
    var c2 = card(g, 60, 370, 840, 115, "Why it matters", C.orange);
    line(g, 80, 428, "Captioning-only matches classification pretraining at the same scale", { fill: C.sub, "font-size": 14 });
    line(g, 80, 450, "(84.9 vs 85.1 finetuned, Table 8a); contrastive adds zero-shot 86.3%.", { fill: C.sub, "font-size": 14 });
    var up = function (t) {
      for (var k = 0; k < bars.length; k++) bars[k].__set(t);
      for (var k = 0; k < o.length; k++) o[k].setAttribute("opacity", fade(t, k * 0.07));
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
    TX(svg, 40, 54, "CoCa: one pass, two losses", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Contrastive Captioner: contrast 1.0 + captioning 2.0, one encoder-decoder", { "font-size": 17, fill: C.sub });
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