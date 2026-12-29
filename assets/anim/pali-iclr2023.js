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

  // ---- Scene 1: one encoder-decoder for every task ----
  step("Architecture: one encoder-decoder for every task", "Image tokens from ViT plus a text prompt enter one encoder; the decoder generates the answer as text", function (g) {
    var o = [];
    var c1 = card(g, 60, 150, 210, 90, "Prompt", C.blue);
    line(g, 80, 205, "task instruction,", { fill: C.sub, "font-size": 14 });
    line(g, 80, 227, "question or alt-text", { fill: C.sub, "font-size": 14 });
    var c2 = card(g, 60, 270, 210, 90, "Image", C.blue);
    line(g, 80, 325, "224x224 to 588x588", { fill: C.sub, "font-size": 14 });
    line(g, 80, 347, "ViT patch tokens", { fill: C.sub, "font-size": 14 });
    var outer = card(g, 320, 140, 430, 220, "PaLI (encoder-decoder)", C.purple);
    var v = card(g, 345, 200, 115, 130, "ViT", C.purple);
    line(g, 358, 255, "up to 4B", { fill: C.sub, "font-size": 13 });
    line(g, 358, 277, "params", { fill: C.sub, "font-size": 13 });
    var e = card(g, 480, 200, 120, 130, "Encoder", C.purple);
    line(g, 492, 255, "reads image", { fill: C.sub, "font-size": 13 });
    line(g, 492, 277, "+ prompt", { fill: C.sub, "font-size": 13 });
    var d = card(g, 620, 200, 120, 130, "Decoder", C.purple);
    line(g, 632, 255, "emits answer", { fill: C.sub, "font-size": 13 });
    line(g, 632, 277, "as text", { fill: C.sub, "font-size": 13 });
    arrow(g, 460, 265, 478, 265, C.teal);
    arrow(g, 600, 265, 618, 265, C.teal);
    arrow(g, 270, 195, 318, 195, C.teal);
    arrow(g, 270, 315, 318, 315, C.teal);
    var a = card(g, 790, 200, 130, 100, "Answer", C.teal);
    line(g, 806, 255, "text out:", { fill: C.sub, "font-size": 13 });
    line(g, 806, 277, "\"Sunflowers\"", { fill: C.teal, "font-size": 13, "font-weight": "bold" });
    arrow(g, 750, 260, 788, 260, C.teal);
    line(g, 60, 430, "No task heads: captioning, VQA, OCR and grounding all become text generation.", { fill: C.sub, "font-size": 14 });
    line(g, 60, 455, "Fine-tune resolutions: 490x490 for 3B/15B, 588x588 for 17B.", { fill: C.dim, "font-size": 13 });
    var up = function (t) {
      for (var k = 0; k < o.length; k++) o[k].setAttribute("opacity", fade(t, k * 0.07));
    };
    return { update: up };
  });

  // ---- Scene 2: WebLI pretraining ----
  step("WebLI: 10B images, 109 languages", "Two-phase pretraining on 8 tasks; the vision encoder stays frozen in phase 1", function (g) {
    var o = [];
    var c1 = card(g, 60, 120, 420, 150, "WebLI dataset", C.blue);
    line(g, 80, 175, "10B images, 109 languages", { fill: C.teal, "font-size": 15, "font-weight": "bold" });
    line(g, 80, 200, "29B image-OCR pairs mined from web text", { fill: C.sub, "font-size": 14 });
    line(g, 80, 225, "keep top-10% quality: about 1B pairs", { fill: C.sub, "font-size": 14 });
    var c2 = card(g, 60, 300, 420, 160, "Two-phase pretraining", C.teal);
    line(g, 80, 355, "phase 1: 224x224, frozen ViT,", { fill: C.sub, "font-size": 14 });
    line(g, 80, 377, "1.6B examples, 1 epoch;", { fill: C.sub, "font-size": 14 });
    line(g, 80, 399, "phase 2 (17B): 588x588, all params,", { fill: C.sub, "font-size": 14 });
    line(g, 80, 421, "10k steps, 10M examples.", { fill: C.teal, "font-size": 14, "font-weight": "bold" });
    var c3 = card(g, 520, 120, 380, 150, "8 tasks, one interface", C.purple);
    line(g, 540, 175, "caption, VQA, OCR, grounding,", { fill: C.sub, "font-size": 14 });
    line(g, 540, 197, "retrieval, classification, ...", { fill: C.sub, "font-size": 14 });
    line(g, 540, 219, "prompt in, text out", { fill: C.purple, "font-size": 14, "font-weight": "bold" });
    var c4 = card(g, 520, 300, 380, 160, "Frozen vision wins early", C.orange);
    line(g, 540, 355, "short pretraining: frozen ViT", { fill: C.sub, "font-size": 14 });
    line(g, 540, 377, "139.3 vs 138.8 fine-tuned (3B);", { fill: C.sub, "font-size": 14 });
    line(g, 540, 399, "141.4 vs 140.1 (15B);", { fill: C.sub, "font-size": 14 });
    line(g, 540, 421, "longer runs may change this.", { fill: C.dim, "font-size": 13 });
    var up = function (t) {
      for (var k = 0; k < o.length; k++) o[k].setAttribute("opacity", fade(t, k * 0.07));
    };
    return { update: up };
  });

  // ---- Scene 3: scaling bars ----
  step("Scaling: vision vs language capacity", "Average score change across 7 tasks when only one side of the model grows", function (g) {
    var o = [];
    line(g, 60, 150, "Average score change across 7 tasks when one side grows (Section 4.5, Figure 2):", { fill: C.sub, "font-size": 14 });
    var bars = [];
    bars.push(barF(g, 330, 190, 400, "vision: +2B params (ViT-G -> ViT-e)", 3.2, 4, C.orange, " avg"));
    bars.push(barF(g, 330, 260, 400, "language: +12B params (mT5-L -> mT5-XXL)", 3.1, 4, C.blue, " avg"));
    bars.push(barF(g, 330, 330, 400, "high-resolution pretraining phase (17B)", 2.0, 4, C.teal, " avg"));
    line(g, 60, 430, "Per added parameter, extra vision capacity paid off more than extra language capacity.", { fill: C.sub, "font-size": 14 });
    line(g, 60, 455, "Same direction on every task in Figure 2, from COCO-Cap to OKVQA.", { fill: C.dim, "font-size": 13 });
    var up = function (t) {
      for (var k = 0; k < bars.length; k++) bars[k].__set(t);
      for (var k2 = 0; k2 < o.length; k2++) o[k2].setAttribute("opacity", fade(t, k2 * 0.07));
    };
    return { update: up };
  });

  // ---- Scene 4: headline numbers ----
  step("PaLI-17B headline numbers", "CIDEr for captioning, accuracy for VQA, top-1 for zero-shot ImageNet", function (g) {
    var o = [];
    var c1 = card(g, 60, 150, 205, 150, "COCO-Cap CIDEr", C.teal);
    line(g, 80, 230, "149.1", { fill: C.teal, "font-size": 27, "font-weight": "bold" });
    line(g, 80, 265, "Table 1; BEiT-3: 147.6", { fill: C.sub, "font-size": 13 });
    var c2 = card(g, 285, 150, 205, 150, "VQAv2 accuracy", C.teal);
    line(g, 305, 230, "84.3", { fill: C.teal, "font-size": 27, "font-weight": "bold" });
    line(g, 305, 265, "Table 3; new SOTA", { fill: C.sub, "font-size": 13 });
    var c3 = card(g, 510, 150, 205, 150, "TextCaps CIDEr", C.teal);
    line(g, 530, 230, "160.4", { fill: C.teal, "font-size": 27, "font-weight": "bold" });
    line(g, 530, 265, "Table 1; val: 160.0", { fill: C.sub, "font-size": 13 });
    var c4 = card(g, 735, 150, 205, 150, "ImageNet 0-shot", C.orange);
    line(g, 755, 230, "72.11", { fill: C.orange, "font-size": 27, "font-weight": "bold" });
    line(g, 755, 265, "Table 5; Flamingo 1-shot 71.9", { fill: C.sub, "font-size": 12 });
    line(g, 60, 380, "PaLI-17B = mT5-XXL (13B) + ViT-e (4B), fine-tuned at 588x588.", { fill: C.sub, "font-size": 14 });
    line(g, 60, 410, "PaLI-17B leads BEiT-3 and Flamingo-80B on these suites (Tables 1, 3).", { fill: C.dim, "font-size": 13 });
    var up = function (t) {
      for (var k = 0; k < o.length; k++) o[k].setAttribute("opacity", fade(t, k * 0.07));
    };
    return { update: up };
  });

  // ---- Scene 5: headline ----
  step("Headline: jointly-scaled wins", "Vision scaling per parameter beat language scaling in this study", function (g) {
    var o = [];
    var c1 = card(g, 120, 130, 330, 150, "Vision side grows", C.orange);
    line(g, 140, 210, "+3.2", { fill: C.orange, "font-size": 30, "font-weight": "bold" });
    line(g, 140, 240, "avg score gain from +2B", { fill: C.sub, "font-size": 14 });
    line(g, 140, 262, "vision params (ViT-G -> ViT-e)", { fill: C.sub, "font-size": 14 });
    var c2 = card(g, 510, 130, 330, 150, "Language side grows", C.blue);
    line(g, 530, 210, "+3.1", { fill: C.blue, "font-size": 30, "font-weight": "bold" });
    line(g, 530, 240, "avg score gain from +12B", { fill: C.sub, "font-size": 14 });
    line(g, 530, 262, "language params (mT5-L -> XXL)", { fill: C.sub, "font-size": 14 });
    var c3 = card(g, 120, 310, 720, 130, "Headline", C.teal);
    line(g, 140, 365, "Grow the eyes, not just the mouth: 2B extra vision params", { fill: C.sub, "font-size": 15 });
    line(g, 140, 387, "beat 12B extra language params on average across 7 tasks;", { fill: C.sub, "font-size": 15 });
    line(g, 140, 409, "zero-shot ImageNet 72.11 beats Flamingo-80B one-shot 71.9.", { fill: C.teal, "font-size": 15, "font-weight": "bold" });
    line(g, 60, 470, "Section 4.5 and Figure 2 of the PaLI paper.", { fill: C.dim, "font-size": 13 });
    var up = function (t) {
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
    TX(svg, 40, 54, "PaLI: one model, every task as text", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "ViT-e tokens plus a prompt feed one encoder-decoder; every task is text.", { "font-size": 17, fill: C.sub });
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