/* Context Encoders: Feature Learning by Inpainting
   Pathak, Krähenbühl, Donahue, Darrell & Efros - CVPR 2016 - 5 scenes.
   All numbers from the paper (arxiv 1604.07379): Tables 1-2; Figures 2-9. */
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
  /* ---- scene 1: the pretext ---- */
  step("The pretext: guess the missing pixels", "An autoencoder whose job is only the hole.",
    function (g, t) {
      heading(g, "Context Encoders, in one picture");
      card(g, 60, 160, 260, 170, C.blue, "1. Corrupt", [
        "Mask a region of the",
        "image (up to 1/4 of",
        "pixels) and zero it.",
        "The network sees only",
        "the visible context"
      ]);
      card(g, 350, 160, 260, 170, C.teal, "2. Generate", [
        "Encoder + 4000-unit",
        "channel-wise bottleneck",
        "+ decoder must output",
        "the FULL image - the",
        "hole included"
      ]);
      card(g, 640, 160, 260, 170, C.orange, "3. Score twice", [
        "masked L2 vs the true",
        "pixels (structure), and",
        "a discriminator that",
        "never sees the mask",
        "(realism)"
      ]);
      arrow(g, 322, 245, 348, 245, C.ink);
      arrow(g, 612, 245, 638, 245, C.ink);
      TX(g, 60, 390, "No labels anywhere - just pixels. To fill a hole credibly, the encoder must",
        { fill: C.dim, "font-size": 15 });
      TX(g, 60, 418, "understand what the scene contains, not just its low-level statistics.",
        { fill: C.dim, "font-size": 15 });
      TX(g, 60, 470, "Pathak, Krähenbühl, Donahue, Darrell & Efros - CVPR 2016, UC Berkeley.",
        { fill: C.dim, "font-size": 15 });
      return { update: function (tt) { } };
    });
  /* ---- scene 2: mask strategies ---- */
  step("The mask is the curriculum", "Where you cut the hole decides what features survive.",
    function (g, t) {
      heading(g, "Three ways to hide pixels");
      card(g, 60, 160, 260, 170, C.red, "Central region", [
        "One big square in",
        "the middle. Great for",
        "inpainting, but",
        "features latch onto",
        "the fixed mask edge"
      ]);
      card(g, 350, 160, 260, 170, C.blue, "Random blocks", [
        "Several smaller",
        "possibly overlapping",
        "squares, up to 1/4",
        "of the image.",
        "Edges move around"
      ]);
      card(g, 640, 160, 260, 170, C.teal, "Random region", [
        "Irregular shapes from",
        "VOC masks, deformed",
        "and pasted anywhere.",
        "No straight edge to",
        "memorize - best of all"
      ]);
      TX(g, 60, 390, "Region and block features significantly outperform central-region features",
        { fill: C.dim, "font-size": 15 });
      TX(g, 60, 418, "on every transfer task, so random-region dropout trains all feature experiments.",
        { fill: C.dim, "font-size": 15 });
      TX(g, 60, 470, "Same trick MAE would later scale: the mask rate and shape are hyperparameters.",
        { fill: C.dim, "font-size": 15 });
      return { update: function (tt) { } };
    });
  /* ---- scene 3: blurry vs sharp ---- */
  step("L2 blurs, GAN sharpens, joint wins", "Mean L1 error inside the mask on Paris StreetView (Table 1).",
    function (g, t) {
      heading(g, "Why two losses?");
      var bars = [
        ["NN-inpaint (HOG)", 19.92, C.red],
        ["NN-inpaint (ours)", 15.10, C.orange],
        ["Joint L2 + adv", 9.37, C.teal]
      ];
      var SCALE = 20, x0 = 340, W = 420, y0 = 165, h = 32, sp = 50;
      var ups = [];
      for (var i = 0; i < bars.length; i++) {
        var y = y0 + i * sp;
        TX(g, x0 - 14, y + 22, bars[i][0], { "text-anchor": "end", "font-size": 14, fill: C.ink });
        S("rect", { x: x0, y: y, width: W, height: h, rx: 4, fill: C.sub, opacity: 0.15 }, g);
        var r = S("rect", { x: x0, y: y, width: 0, height: h, rx: 4, fill: bars[i][2] }, g);
        var v = TX(g, x0 + W + 16, y + 22, "", { "font-size": 14, "font-weight": 700, fill: bars[i][2] });
        (function (r, v, val, idx) {
          ups.push(function (tt) {
            var e = ease(clamp((tt - 0.1 - idx * 0.14) / 0.35, 0, 1));
            r.setAttribute("width", W * val / SCALE * e);
            v.textContent = val.toFixed(2) + "%";
          });
        })(r, v, bars[i][1], i);
      }
      TX(g, 60, 340, "L2 alone predicts the mean of all plausible fills: coherent but blurry.",
        { fill: C.dim, "font-size": 15 });
      TX(g, 60, 368, "Adversarial alone picks one mode: sharp but sometimes a mosque in a dog.",
        { fill: C.dim, "font-size": 15 });
      TX(g, 60, 396, "Joint (0.999 rec + 0.001 adv): aligned AND sharp - 18.58 dB PSNR vs 12.79.",
        { fill: C.ink, "font-size": 15 });
      TX(g, 60, 460, "Shorter bar = better. Bars scale to 20% mean L1 error.", { fill: C.dim, "font-size": 13 });
      return { update: function (tt) { for (var j = 0; j < ups.length; j++) ups[j](tt); } };
    });
  /* ---- scene 4: transfer ---- */
  step("Unlabeled pixels vs everything else", "VOC 2007 classification mAP after fine-tuning (Table 2).",
    function (g, t) {
      heading(g, "Do the features transfer?");
      var bars = [
        ["ImageNet (supervised)", 78.2, C.dim],
        ["Wang (motion)", 58.7, C.blue],
        ["Ours (inpainting)", 56.5, C.teal],
        ["Doersch (context)", 55.3, C.blue],
        ["Autoencoder", 53.8, C.orange],
        ["Random init", 53.3, C.red]
      ];
      var SCALE = 100, x0 = 340, W = 420, y0 = 160, h = 28, sp = 44;
      var ups = [];
      for (var i = 0; i < bars.length; i++) {
        var y = y0 + i * sp;
        TX(g, x0 - 14, y + 20, bars[i][0], { "text-anchor": "end", "font-size": 14, fill: C.ink });
        S("rect", { x: x0, y: y, width: W, height: h, rx: 4, fill: C.sub, opacity: 0.15 }, g);
        var r = S("rect", { x: x0, y: y, width: 0, height: h, rx: 4, fill: bars[i][2] }, g);
        var v = TX(g, x0 + W + 16, y + 20, "", { "font-size": 14, "font-weight": 700, fill: bars[i][2] });
        (function (r, v, val, idx) {
          ups.push(function (tt) {
            var e = ease(clamp((tt - 0.08 - idx * 0.1) / 0.35, 0, 1));
            r.setAttribute("width", W * val / SCALE * e);
            v.textContent = val.toFixed(1) + "%";
          });
        })(r, v, bars[i][1], i);
      }
      TX(g, 60, 448, "14 unlabeled hours beat 4 weeks of relative-context (55.3) and every autoencoder.",
        { fill: C.dim, "font-size": 15 });
      TX(g, 60, 474, "Segmentation is the clearest win: 30.0 vs 19.8 random / 25.2 autoencoder.",
        { fill: C.dim, "font-size": 15 });
      return { update: function (tt) { for (var j = 0; j < ups.length; j++) ups[j](tt); } };
    });
  /* ---- scene 5: legacy ---- */
  step("From 2016 to MAE", "What this paper seeded.",
    function (g, t) {
      heading(g, "The line it started");
      card(g, 60, 160, 260, 170, C.teal, "Inpainting tool", [
        "Joint L2+GAN inpainting",
        "became the standard",
        "recipe in image editing",
        "and GAN-based editors"
      ]);
      card(g, 350, 160, 260, 170, C.blue, "Sharpness fix", [
        "The blurry-mean insight",
        "(L2 averages modes, GAN",
        "picks one) generalizes",
        "to every pixel predictor"
      ]);
      card(g, 640, 160, 260, 170, C.orange, "Masked pretraining", [
        "BEiT and MAE mask image",
        "patches and predict them",
        "- direct descendants of",
        "'guess the dropped pixels'"
      ]);
      TX(g, 60, 390, "Prediction as supervision: hide part of the input, make the model guess it,",
        { fill: C.ink, "font-size": 17, "font-weight": 700 });
      TX(g, 60, 425, "and unlabeled data becomes a training signal. BERT did it for words;",
        { fill: C.dim, "font-size": 15 });
      TX(g, 60, 453, "this paper did it for pixels - and MAE proved it at scale in 2022.",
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
    TX(svg, 40, 54, "Context Encoders: Feature Learning by Inpainting", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Pathak et al., CVPR 2016 — train a CNN to fill holes in images, and it learns label-free features that beat autoencoders; the ancestor of MAE.",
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