/* Textual Inversion (ICLR 2023) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/textual-inversion-iclr2023.js"></script>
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

  /* ---------- palette (shared with the other PaperAward anims) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#c084fc", panel: "#141b23"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function legend(parent, items, y) {
    var x = 40, i, it;
    for (i = 0; i < items.length; i++) {
      it = items[i];
      S("rect", { x: x, y: y - 11, width: 13, height: 13, rx: 3, fill: it.c }, parent);
      TX(parent, x + 19, y, it.label, { "font-size": 15 });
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
  function panel(g, x, y, w, h, title, tc) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 12, fill: C.panel, stroke: C.line }, g);
    TX(g, x + 20, y + 30, title, { "font-size": 19, "font-weight": 700, fill: tc || C.ink });
  }
  function arrow(g, x1, y1, x2, y2, color) {
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": 2 }, g);
    var a = Math.atan2(y2 - y1, x2 - x1);
    S("path", {
      d: "M " + x2 + " " + y2 + " L " + (x2 - 9 * Math.cos(a - 0.4)) + " " + (y2 - 9 * Math.sin(a - 0.4)) +
         " L " + (x2 - 9 * Math.cos(a + 0.4)) + " " + (y2 - 9 * Math.sin(a + 0.4)) + " Z",
      fill: color || C.dim
    }, g);
  }
  function box(g, x, y, w, h, str, color, fs) {
    var r = S("rect", { x: x, y: y, width: w, height: h, rx: 9, fill: "none", stroke: color || C.line, "stroke-width": 1.8 }, g);
    TX(g, x + w / 2, y + h / 2 + 5, str, { "font-size": fs || 14, fill: color || C.ink, "text-anchor": "middle" });
    return r;
  }
  function polyline(g, pts, color, wdt) {
    return S("polyline", { points: pts.join(" "), fill: "none", stroke: color, "stroke-width": wdt || 2.4 }, g);
  }
  function vbar(g, x, base, w, val, maxv, maxh, color) {
    var h = Math.max(2, val / maxv * maxh);
    S("rect", { x: x, y: base - h, width: w, height: h, rx: 4, fill: color, opacity: 0.9 }, g);
    return base - h;
  }

  /* ---------- scene 1: the missing word ---------- */
  step("A frozen 1.4B Stable Diffusion can draw a skull mug in general, but no word in its vocabulary points at your specific object. Fine-tuning would move billions of weights; Textual Inversion adds just one word instead.",
    "Frozen 1.4B model: no word describes your object",
    function (g) {
      panel(g, 40, 110, 880, 300, "Frozen latent diffusion pipeline", C.blue);
      var b1 = box(g, 70, 200, 150, 56, "your object", C.red, 15);
      var b2 = box(g, 270, 200, 150, 56, "prompt text", C.sub, 15);
      var b3 = box(g, 470, 200, 170, 56, "text encoder", C.dim, 15);
      var b4 = box(g, 690, 200, 180, 56, "denoiser eps", C.dim, 15);
      arrow(g, 220, 228, 268, 228);
      arrow(g, 420, 228, 468, 228);
      arrow(g, 640, 228, 688, 228);
      TX(g, 775, 300, "... -> image", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      var qm = TX(g, 145, 178, "?", { "font-size": 30, "font-weight": 800, fill: C.red, "text-anchor": "middle" });
      TX(g, 270, 330, "all weights frozen since LAION-400M pretraining", { "font-size": 14, fill: C.dim });
      TX(g, 270, 356, "fine-tune 1.4B weights?  too heavy, risks forgetting", { "font-size": 14, fill: C.dim });
      return {
        update: function (t) {
          qm.setAttribute("opacity", ease(clamp(t * 2 - 0.5, 0, 1)));
          b1.setAttribute("stroke", ease(t) > 0.4 ? C.red : C.line);
        }
      };
    });

  /* ---------- scene 2: one trainable vector ---------- */
  step("The prompt is tokenized into indices like 508, 701, 73 - each looks up a frozen vector. A placeholder pseudo-word S* gets its own vector v*, the only trainable parameter: tokenizer, embedding rows, BERT, denoiser and autoencoder all stay fixed.",
    "Only v* trains: the concept enters the vocabulary",
    function (g) {
      panel(g, 40, 110, 880, 300, "Token embedding lookup (Fig. 2)", C.blue);
      var toks = ["508", "701", "73", "S*"], i;
      var bars = [], i2;
      for (i = 0; i < 4; i++) {
        var x = 90 + i * 200;
        var isS = i === 3;
        box(g, x, 170, 130, 44, '"' + ["A", "photo", "of", "S*"][i] + '"', isS ? C.teal : C.sub, 15);
        arrow(g, x + 65, 216, x + 65, 252, isS ? C.teal : C.dim);
        bars.push(S("rect", { x: x, y: 254, width: 130, height: 34, rx: 6,
          fill: isS ? C.teal : C.panel, stroke: isS ? C.teal : C.line,
          "stroke-width": isS ? 2.4 : 1.5, opacity: isS ? 0.35 : 1 }, g));
        TX(g, x + 65, 276, "v" + (isS ? "*" : " (frozen)"), { "font-size": 14,
          fill: isS ? C.teal : C.dim, "text-anchor": "middle" });
      }
      arrow(g, 155, 300, 155, 336, C.dim);
      TX(g, 175, 350, "all vectors -> c_theta(y) -> denoiser (both frozen)", { "font-size": 14, fill: C.dim });
      TX(g, 690, 330, "trainable", { "font-size": 14, fill: C.teal, "font-weight": 700 });
      return {
        update: function (t) {
          for (var i = 0; i < 4; i++) {
            bars[i].setAttribute("opacity", i === 3 ? (0.2 + 0.5 * ease(clamp(t * 1.5 - 0.3, 0, 1))) : 1);
          }
        }
      };
    });

  /* ---------- scene 3: inversion loop ---------- */
  step("Inversion is just the LDM's own denoising loss minimized over v* alone: encode 3-5 photos, add noise at timestep t, predict the noise conditioned on a neutral template such as A photo of S*, and send gradients only into the placeholder vector.",
    "Minimize the LDM loss over v* only, 5,000 steps",
    function (g) {
      panel(g, 40, 110, 880, 300, "Textual inversion objective (Eq. 2)", C.teal);
      var bImg = box(g, 70, 160, 150, 50, "3-5 images x", C.orange, 15);
      var bE = box(g, 70, 250, 150, 50, "encoder E -> z", C.dim, 14);
      var bN = box(g, 270, 250, 160, 50, "+ noise eps at t", C.dim, 14);
      var bD = box(g, 480, 250, 200, 50, "eps_theta(z_t, t, c(y))", C.dim, 13);
      var bL = box(g, 480, 160, 200, 50, "L = ||eps - eps_hat||^2", C.red, 13);
      arrow(g, 145, 212, 145, 248);
      arrow(g, 222, 275, 268, 275);
      arrow(g, 432, 275, 478, 275);
      arrow(g, 580, 248, 580, 212, C.red);
      arrow(g, 478, 185, 380, 185, C.teal);
      var bV = box(g, 250, 160, 130, 50, "v*  (update!)", C.teal, 15);
      arrow(g, 315, 212, 315, 248, C.teal);
      TX(g, 250, 330, "init v* from a coarse word (e.g. \"sculpture\")", { "font-size": 14, fill: C.dim });
      TX(g, 250, 356, "context templates: \"A photo of S*\", \"A rendition of S*\"", { "font-size": 14, fill: C.dim });
      var glow = S("rect", { x: 250, y: 160, width: 130, height: 50, rx: 9, fill: C.teal, opacity: 0 }, g);
      return {
        update: function (t) {
          var pulse = 0.12 + 0.18 * Math.abs(Math.sin(t * Math.PI * 3));
          glow.setAttribute("opacity", ease(clamp(t * 2 - 0.4, 0, 1)) * pulse * 4);
          bV.setAttribute("stroke-width", ease(clamp(t * 2, 0, 1)) > 0.3 ? 3 : 1.8);
        }
      };
    });
  /* ---------- scene 4: the recipe ---------- */
  step("The recipe is deliberately small: 2xV100 GPUs, batch size 4, base learning rate 0.005 scaled to an effective 0.04, and 5,000 optimization steps - roughly two hours to learn one concept, with every model weight untouched.",
    "2xV100, batch 4, effective lr 0.04, 5,000 steps, ~2 hours",
    function (g) {
      panel(g, 40, 110, 880, 280, "One concept, two hours of training", C.orange);
      var rows = [
        ["GPUs", "2 x V100"],
        ["Batch size", "4"],
        ["Base LR -> effective LR", "0.005 -> 0.04"],
        ["Optimization steps", "5,000"],
        ["Time per concept", "~2 hours"]
      ];
      var bars = [], i, y = 180, r;
      for (i = 0; i < rows.length; i++) {
        r = rows[i];
        TX(g, 70, y, r[0], { "font-size": 16, fill: C.sub });
        bars.push(TX(g, 560, y, r[1], { "font-size": 16, fill: C.orange, "text-anchor": "end" }));
        S("line", { x1: 70, y1: y + 12, x2: 560, y2: y + 12, stroke: C.line, "stroke-width": 1 }, g);
        y += 42;
      }
      var ctr = makeCounters(g, [
        { x: 240, c: C.teal, label: "new embedding vectors" },
        { x: 480, c: C.orange, label: "gradient steps" },
        { x: 720, c: C.blue, label: "billions of weights updated" }
      ]);
      return {
        update: function (t) {
          for (var i = 0; i < bars.length; i++) {
            bars[i].setAttribute("opacity", ease(clamp(t * 2.2 - i * 0.15, 0, 1)));
          }
          if (t > 0.75) { ctr.hide(1); ctr.set(["1", "5,000", "0"]); } else ctr.hide(0);
        }
      };
    });

  /* ---------- scene 5: ablations that failed ---------- */
  step("Stress tests sharpen the design: 2- and 3-word spaces add no gain, a progressive scheme (second vector at 2,000 steps, third at 4,000) behaves the same, L2 regularization trades reconstruction for editability, per-image tokens and human captions (12 or 30 words) do worse on both axes.",
    "Single word wins: multi-word, regularized, captions all fail",
    function (g) {
      panel(g, 40, 110, 880, 300, "What did not beat one word (Sec. 5.2-5.3)", C.purple);
      var rows = [
        ["Ours: 1 word, lr 4e-2", "best point on the curve", C.teal],
        ["High-LR 2e-2 / Low-LR 1e-4", "same curve, different point", C.blue],
        ["2-word / 3-word space", "no improvement", C.dim],
        ["Progressive +2 @2,000, +3 @4,000", "no improvement", C.dim],
        ["L2-regularized", "editability up, recon. down", C.dim],
        ["Per-image tokens S_i", "fails to split concept/background", C.dim],
        ["Human captions (<=12 / <=30 words)", "worse on both axes", C.red]
      ];
      var i, y = 172, r, dots = [];
      for (i = 0; i < rows.length; i++) {
        r = rows[i];
        TX(g, 70, y, r[0], { "font-size": 15, fill: C.sub });
        dots.push(TX(g, 560, y, r[1], { "font-size": 14, fill: r[2], "text-anchor": "end" }));
        y += 30;
      }
      TX(g, 70, y + 8, "64 samples per prompt, 50 DDIM steps, CLIP cosine scores", { "font-size": 13, fill: C.dim });
      return {
        update: function (t) {
          for (var i = 0; i < dots.length; i++) {
            dots[i].setAttribute("opacity", ease(clamp(t * 2 - i * 0.1, 0, 1)));
          }
        }
      };
    });

  /* ---------- scene 6: headline ---------- */
  step("The headline: one trained word captures a unique concept from 3-5 photos, edits like ordinary vocabulary across styles, two-concept prompts and bias reduction, and a 1,200-response user study confirms the CLIP-measured trade-off.",
    "An image is worth one word: 1 vector, 3-5 photos, ~2 hours",
    function (g) {
      panel(g, 40, 110, 880, 280, "S* behaves like vocabulary", C.teal);
      var prompts = [
        ["\"A S* backpack\"", "scene transfer"],
        ["\"The streets of Paris in the style of S*\"", "style transfer (Fig. 6)"],
        ["\"Elmo holding a S*\"", "two concepts (Fig. 7)"],
        ["\"A doctor\"", "bias reduction (Fig. 8)"]
      ];
      var i, y = 175, r, items = [];
      for (i = 0; i < prompts.length; i++) {
        r = prompts[i];
        items.push(TX(g, 70, y, r[0], { "font-size": 16, fill: C.ink }));
        items.push(TX(g, 560, y, r[1], { "font-size": 14, fill: C.dim, "text-anchor": "end" }));
        y += 40;
      }
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "trainable vectors" },
        { x: 480, c: C.orange, label: "training photos" },
        { x: 760, c: C.blue, label: "user study responses" }
      ]);
      return {
        update: function (t) {
          for (var i = 0; i < items.length; i++) {
            items[i].setAttribute("opacity", ease(clamp(t * 2.2 - i * 0.12, 0, 1)));
          }
          if (t > 0.7) { ctr.hide(1); ctr.set(["1", "3-5", "1,200"]); } else ctr.hide(0);
        }
      };
    });

  /* ---------- mount / playback ---------- */
  function mount(el) {
    if (!el) return;
    if (el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border-radius:14px;padding:14px 14px 10px;font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;color:" + C.ink + ";";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;background:" + C.bg + ";border-radius:10px;" }, root);
    TX(svg, 40, 54, "Textual Inversion: a new word for an old object", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "One frozen text-to-image model + one trained embedding vector = personalization from 3-5 photos", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var stage = S("g", {}, svg);
    var scenes = STEPS.map(function (s) {
      var g = S("g", { display: "none" }, stage);
      var api = s.build(g, svg);
      return { g: g, api: api, caption: s.caption, footer: s.footer };
    });

    var bar = document.createElement("div");
    bar.style.cssText = "display:flex;align-items:center;gap:10px;margin-top:10px;";
    function btn(label, color) {
      var b = document.createElement("button");
      b.textContent = label;
      b.style.cssText = "min-height:44px;padding:0 16px;border-radius:10px;border:1px solid " + C.line + ";background:" + color + ";color:#08121a;font-weight:700;font-size:15px;cursor:pointer;";
      bar.appendChild(b);
      return b;
    }
    var bPrev = btn("◀ Prev", "#3b82f6");
    var bPlay = btn("Pause", "#2dd4bf");
    var bNext = btn("Next ▶", "#3b82f6");
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1;font-size:14px;color:" + C.sub + ";line-height:1.35;";
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:13px;color:" + C.dim + ";white-space:nowrap;";
    bar.appendChild(capTx);
    bar.appendChild(indTx);
    root.appendChild(bar);

    var idx = 0, t = 0, playing = true, last = 0, raf = 0;
    var DUR = 2600, HOLD = 500;
    var q = new URLSearchParams(location.search).get("step");
    if (q) { idx = clamp(parseInt(q, 10) - 1, 0, scenes.length - 1); t = 1; playing = false; }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      capTx.textContent = scenes[idx].caption;
      footerTx.textContent = scenes[idx].footer;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      raf = requestAnimationFrame(tick);
      if (!last) last = ts;
      var dt = ts - last;
      last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      }
      render();
    }
    bPrev.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = 0; playing = true; last = 0; };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = 0; playing = true; last = 0; };
    bPlay.onclick = function () { playing = !playing; last = 0; };
    el._pwaDestroy = function () { cancelAnimationFrame(raf); el.removeChild(root); el._pwaDestroy = null; };
    render();
    raf = requestAnimationFrame(tick);
  }
  window.PaperAnim = { mount: mount };
})();
