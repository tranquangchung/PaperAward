/* Diffusion Models Beat GANs on Image Synthesis (Dhariwal & Nichol, NeurIPS 2021) - animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/guided-diffusion-neurips2021.js"></script>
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
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", violet: "#c084fc", slate: "#3a4654"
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

  function arrow(g, x1, y1, x2, y2, col, dash) {
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2.5, "stroke-dasharray": dash || "none" }, g);
    var ang = Math.atan2(y2 - y1, x2 - x1);
    S("polygon", { points: x2 + "," + y2 + " " + (x2 - 11 * Math.cos(ang - 0.4)) + "," + (y2 - 11 * Math.sin(ang - 0.4)) + " " + (x2 - 11 * Math.cos(ang + 0.4)) + "," + (y2 - 11 * Math.sin(ang + 0.4)), fill: col }, g);
  }
  /* ---------- shared drawing helpers ---------- */
  function fade(groups, t) {
    for (var i = 0; i < groups.length; i++) {
      var a = clamp((t - i * 0.16) / 0.22, 0, 1);
      groups[i].setAttribute("opacity", ease(a));
    }
  }
  /* ---------- scene 1: the AU-ROC / AU-PR blind spot ---------- */
  step("Strong-aug SSL pre-training: on MVTec-AD PaDiM scores 94.5 AU-ROC but only 59.9 AU-PR - small defects become false alarms.",
    "scene 1 | the blind spot of global-invariance pre-training",
    function (g) {
      var g1 = S("g", {}, g), g2 = S("g", {}, g);
      var bars = [];
      function bar(x, v, col, name) {
        var h = v * 3.0;
        var r = S("rect", { x: x, y: 400, width: 86, height: 0, fill: col, rx: 6 }, g1);
        var vt = TX(g1, x + 43, 400 - h - 12, String(v), { "font-size": 20, "font-weight": 800, fill: col, "text-anchor": "middle" });
        TX(g1, x + 43, 426, name, { "font-size": 15, "text-anchor": "middle", fill: C.sub });
        bars.push({ r: r, h: h, vt: vt });
      }
      bar(180, 94.5, C.teal, "AU-ROC");
      bar(330, 59.9, C.red, "AU-PR");
      TX(g2, 298, 292, "34.6", { "font-size": 18, "font-weight": 800, fill: C.red, "text-anchor": "middle" });
      TX(g2, 470, 150, "PaDiM on MVTec-AD, same SSL features", { "font-size": 16, "font-weight": 700, fill: C.ink });
      TX(g2, 470, 182, "AU-ROC is inflated by large, easy defects", { "font-size": 16 });
      TX(g2, 470, 210, "AU-PR punishes false alarms on subtle ones", { "font-size": 16 });
      TX(g2, 470, 250, "So the encoder must learn where defects are,", { "font-size": 16, fill: C.teal });
      TX(g2, 470, 276, "not just ignore crops and colors.", { "font-size": 16, fill: C.teal });
      return {
        update: function (t) {
          var e = ease(clamp(t / 0.5, 0, 1));
          for (var i = 0; i < bars.length; i++) {
            bars[i].r.setAttribute("height", bars[i].h * e);
            bars[i].r.setAttribute("y", 400 - bars[i].h * e);
            bars[i].vt.setAttribute("opacity", ease(clamp((t - 0.4) / 0.2, 0, 1)));
          }
          g2.setAttribute("opacity", ease(clamp((t - 0.55) / 0.25, 0, 1)));
        }
      };
    });

  /* ---------- scene 2: spot the difference ---------- */
  step("The idea in one puzzle: attract the weak view, repel the locally blended twin - the only cue left is the patch.",
    "scene 2 | spot-the-difference instead of crop-and-color contrast",
    function (g) {
      var g1 = S("g", {}, g), g2 = S("g", {}, g), g3 = S("g", {}, g);
      function frame(x, y, w, h) {
        S("rect", { x: x, y: y, width: w, height: h, fill: "#16202b", stroke: C.line, "stroke-width": 2, rx: 8 }, g1);
      }
      frame(410, 110, 140, 100);
      frame(200, 290, 140, 100);
      frame(620, 290, 140, 100);
      TX(g1, 480, 232, "anchor", { "font-size": 15, "text-anchor": "middle", fill: C.sub });
      TX(g1, 270, 412, "weak view | SPD positive", { "font-size": 15, "text-anchor": "middle", fill: C.teal });
      TX(g1, 690, 412, "SmoothBlend view | SPD negative", { "font-size": 15, "text-anchor": "middle", fill: C.red });
      arrow(g2, 440, 218, 310, 282, C.teal);
      TX(g2, 340, 240, "attract", { "font-size": 15, "font-weight": 700, fill: C.teal });
      arrow(g2, 520, 218, 650, 282, C.red, "6 5");
      TX(g2, 590, 240, "repel", { "font-size": 15, "font-weight": 700, fill: C.red });
      S("rect", { x: 694, y: 316, width: 26, height: 20, fill: C.orange, opacity: 0.75 }, g3);
      S("circle", { cx: 707, cy: 326, r: 20, fill: "none", stroke: C.red, "stroke-width": 2.5 }, g3);
      TX(g3, 480, 452, "positive and negative share global augmentation | the only systematic cue is the local patch",
        { "font-size": 16, "font-style": "italic", "text-anchor": "middle", fill: C.dim });
      var gs = [g1, g2, g3];
      return { update: function (t) { fade(gs, t); } };
    });

  /* ---------- scene 3: SmoothBlend ---------- */
  step("SmoothBlend builds the negative: one small color-jittered patch, blurred edges, pasted at a random spot.",
    "scene 3 | SmoothBlend: a pseudo-defect per image",
    function (g) {
      var g1 = S("g", {}, g), g2 = S("g", {}, g), g3 = S("g", {}, g);
      S("rect", { x: 110, y: 150, width: 170, height: 120, fill: "#16202b", stroke: C.line, "stroke-width": 2, rx: 8 }, g1);
      TX(g1, 195, 292, "anchor x", { "font-size": 15, "text-anchor": "middle", fill: C.sub });
      TX(g1, 480, 125, "x̄ = (1 − α) ⊙ x + α ⊙ u", { "font-size": 26, "font-weight": 700, "text-anchor": "middle", fill: C.ink });
      arrow(g1, 290, 210, 650, 210, C.dim);
      TX(g1, 470, 240, "one blurred patch | blend with alpha mask", { "font-size": 14, "text-anchor": "middle", fill: C.dim });
      S("rect", { x: 660, y: 150, width: 170, height: 120, fill: "#16202b", stroke: C.line, "stroke-width": 2, rx: 8 }, g2);
      S("rect", { x: 706, y: 176, width: 62, height: 52, fill: "none", stroke: C.orange, "stroke-width": 1.5, opacity: 0.18, rx: 10 }, g2);
      S("rect", { x: 714, y: 184, width: 46, height: 38, fill: "none", stroke: C.orange, "stroke-width": 1.5, opacity: 0.35, rx: 8 }, g2);
      S("rect", { x: 722, y: 192, width: 30, height: 24, fill: C.orange, opacity: 0.75, "stroke-dasharray": "4 3", stroke: C.red, "stroke-width": 1.5 }, g2);
      TX(g2, 745, 292, "SmoothBlend negative", { "font-size": 15, "text-anchor": "middle", fill: C.sub });
      TX(g3, 140, 356, "- one patch per image | area 0.5% - 1% of the image", { "font-size": 15 });
      TX(g3, 140, 384, "- aspect ratio between 0.3 and 3 | random location", { "font-size": 15 });
      TX(g3, 140, 412, "- mask blurred with Gaussian sigma (8,8) | soft edges", { "font-size": 15 });
      TX(g3, 140, 440, "- patch content: color-jittered copy of the image itself", { "font-size": 15 });
      var gs = [g1, g2, g3];
      return { update: function (t) { fade(gs, t); } };
    });

  /* ---------- scene 4: SPD training graph ---------- */
  step("Training graph: three views share encoder f and head g; InfoNCE keeps invariance, the SPD cosine margin adds local sensitivity.",
    "scene 4 | one forward pass feeds both losses",
    function (g) {
      var g1 = S("g", {}, g), g2 = S("g", {}, g), g3 = S("g", {}, g);
      var rows = [[150, "negative", C.red], [250, "anchor", C.blue], [350, "positive", C.teal]];
      for (var i = 0; i < rows.length; i++) {
        var y = rows[i][0];
        S("rect", { x: 90, y: y - 28, width: 80, height: 56, fill: "#16202b", stroke: C.line, "stroke-width": 2, rx: 6 }, g1);
        TX(g1, 40, y + 5, rows[i][1], { "font-size": 15, fill: C.sub });
        arrow(g1, 175, y, 255, y, C.dim);
        S("rect", { x: 260, y: y - 28, width: 80, height: 56, fill: C.slate, stroke: C.line, "stroke-width": 2, rx: 6 }, g1);
        TX(g1, 300, y + 6, "f(·)", { "font-size": 16, "font-weight": 700, "text-anchor": "middle", fill: C.ink });
        arrow(g1, 345, y, 425, y, C.dim);
        S("rect", { x: 430, y: y - 28, width: 70, height: 56, fill: C.slate, stroke: C.line, "stroke-width": 2, rx: 6 }, g1);
        TX(g1, 465, y + 6, "g(·)", { "font-size": 16, "font-weight": 700, "text-anchor": "middle", fill: C.ink });
        arrow(g1, 505, y, 585, y, C.dim);
        S("rect", { x: 590, y: y - 28, width: 26, height: 56, fill: rows[i][2], opacity: 0.55, rx: 4 }, g2);
      }
      TX(g2, 632, 156, "z⁻", { "font-size": 16, fill: C.red });
      TX(g2, 632, 256, "z", { "font-size": 16, fill: C.blue });
      TX(g2, 632, 356, "z⁺", { "font-size": 16, fill: C.teal });
      arrow(g2, 668, 162, 668, 232, C.red, "6 5");
      TX(g2, 700, 200, "repel", { "font-size": 14, "font-weight": 700, fill: C.red });
      arrow(g2, 668, 268, 668, 338, C.teal);
      TX(g2, 700, 310, "attract", { "font-size": 14, "font-weight": 700, fill: C.teal });
      TX(g3, 760, 200, "L_SPD", { "font-size": 17, "font-weight": 800, fill: C.ink });
      TX(g3, 760, 226, "= cos(z, z⁻)", { "font-size": 15 });
      TX(g3, 760, 248, "- cos(z, z⁺)", { "font-size": 15 });
      TX(g3, 480, 436, "L = L_NCE + 0.1 · L_SPD   |   shared f and g for both losses",
        { "font-size": 17, "font-style": "italic", "text-anchor": "middle", fill: C.dim });
      var gs = [g1, g2, g3];
      return { update: function (t) { fade(gs, t); } };
    });

  /* ---------- scene 5: eta ablation ---------- */
  step("Ablation on VisA 1-class classification AU-PR: eta = 0.1 wins; CutPaste and a cross-entropy negative actively hurt.",
    "scene 5 | how much SPD? (SimSiam + PaDiM, VisA cls AU-PR)",
    function (g) {
      var data = [["base", 80.2, C.slate], ["eta=0.1", 82.8, C.teal], ["eta=0.5", 80.5, C.slate],
        ["eta=1.0", 81.5, C.slate], ["CutPaste", 78.8, C.slate], ["Xent", 71.4, C.red]];
      var g1 = S("g", {}, g), g2 = S("g", {}, g);
      TX(g1, 480, 132, "VisA classification AU-PR | higher is better", { "font-size": 16, "font-weight": 700, "text-anchor": "middle", fill: C.ink });
      TX(g1, 480, 160, "eta = 0.1 keeps the best balance of invariance and local sensitivity", { "font-size": 15, "text-anchor": "middle", fill: C.dim });
      var bars = [];
      for (var i = 0; i < data.length; i++) {
        var x = 110 + i * 125, h = (data[i][1] - 68) * 13;
        var r = S("rect", { x: x, y: 400, width: 78, height: 0, fill: data[i][2], rx: 6 }, g2);
        var vt = TX(g2, x + 39, 400 - h - 10, String(data[i][1]), { "font-size": 16, "font-weight": 700, "text-anchor": "middle", fill: C.ink });
        TX(g2, x + 39, 424, data[i][0], { "font-size": 14, "text-anchor": "middle", fill: C.sub });
        bars.push({ r: r, h: h, vt: vt });
      }
      return {
        update: function (t) {
          fade([g1], t);
          var e = ease(clamp((t - 0.15) / 0.5, 0, 1));
          for (var i = 0; i < bars.length; i++) {
            bars[i].r.setAttribute("height", bars[i].h * e);
            bars[i].r.setAttribute("y", 400 - bars[i].h * e);
            bars[i].vt.setAttribute("opacity", ease(clamp((t - 0.55) / 0.2, 0, 1)));
          }
        }
      };
    });

  /* ---------- scene 6: headline cards ---------- */
  step("Headline results: SPD helps supervised and self-supervised pre-training alike, on detection and segmentation, without hurting ImageNet.",
    "scene 6 | what SPD buys you",
    function (g) {
      var g1 = S("g", {}, g);
      function card(x, y, big, col, l1, l2) {
        S("rect", { x: x, y: y, width: 390, height: 120, fill: "#131a22", stroke: C.line, "stroke-width": 1.5, rx: 12 }, g1);
        TX(g1, x + 24, y + 56, big, { "font-size": 36, "font-weight": 800, fill: col });
        TX(g1, x + 24, y + 84, l1, { "font-size": 15, fill: C.sub });
        TX(g1, x + 24, y + 106, l2, { "font-size": 14, fill: C.dim });
      }
      card(70, 120, "71.9", C.teal, "VisA 2-class seg AU-PR | Sup+SPD", "+6.8 over supervised pre-training");
      card(500, 120, "59.7", C.blue, "VisA 2-class seg AU-PR | SimSiam+SPD", "+5.9 over plain SimSiam");
      card(70, 260, "22.1", C.orange, "VisA 5-shot seg AU-PR | MoCo+SPD", "supervised counterpart: 17.8");
      card(500, 260, "76.4", C.violet, "ImageNet top-1 | ResNet-50", "76.1 to 76.4: local sensitivity is free");
      TX(g1, 480, 436, "One extra loss, shared encoder: better anomaly detection AND better ImageNet accuracy.",
        { "font-size": 17, "font-style": "italic", "text-anchor": "middle", fill: C.dim });
      return { update: function (t) { fade([g1], t); } };
    });  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "SPot-the-Difference Self-supervised Pre-training for Anomaly Detection", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Zou, Jeong, Pemula, Zhang, Dabeer (ECCV 2022) | VisA + MVTec-AD | detection and segmentation", { "font-size": 16, fill: C.sub });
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
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tab-nums;white-space:nowrap;";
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
