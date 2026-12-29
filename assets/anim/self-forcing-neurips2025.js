/* PaperAward animation — Self Forcing: bridging the train-test gap in autoregressive video diffusion,
   id: self-forcing-neurips2025. Engine: vanilla JS + inline SVG, 5 scenes. */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  function S(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function TX(parent, x, y, str, attrs) {
    var a = { x: x, y: y, fill: "#9aa8b6", "font-size": 16 };
    for (var k in attrs) a[k] = attrs[k];
    var t = S("text", a, parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d",
    teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0", purple: "#a78bfa"
  };
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function arrow(g, x1, y1, x2, y2, col) {
    var ag = S("g", {}, g);
    var col2 = col || C.sub;
    var dx = x2 - x1, dy = y2 - y1, len = Math.sqrt(dx * dx + dy * dy) || 1;
    var ux = dx / len, uy = dy / len;
    var bx = x2 - 12 * ux, by = y2 - 12 * uy;
    S("line", { x1: x1, y1: y1, x2: bx, y2: by, stroke: col2, "stroke-width": 2 }, ag);
    var px = -uy, py = ux;
    S("path", { d: "M " + x2 + " " + y2 + " L " + (bx + 5 * px) + " " + (by + 5 * py) + " L " + (bx - 5 * px) + " " + (by - 5 * py) + " Z", fill: col2 }, ag);
    return ag;
  }
  function field(n, x0, x1, y0, y1, seed) {
    var pts = [];
    for (var i = 0; i < n; i++) {
      var a = Math.sin((i + 1) * seed) * 43758.5453;
      var b = Math.sin((i + 1) * seed * 1.7 + 3.1) * 24634.6345;
      pts.push([x0 + (a - Math.floor(a)) * (x1 - x0), y0 + (b - Math.floor(b)) * (y1 - y0)]);
    }
    return pts;
  }
  function chip(g, x, y, w, h, label, col) {
    var gg = S("g", {}, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "none", stroke: col || C.line, "stroke-width": 2 }, gg);
    TX(gg, x + w / 2, y + h / 2 + 5, label, { "font-size": 14, fill: col || C.sub, "text-anchor": "middle", "font-weight": 700 });
    return gg;
  }

  step("Teacher forcing always feeds clean ground-truth context, so training never sees the imperfect frames inference produces; errors accumulate silently.",
    "Train context (clean GT) differs from inference context (self-generated) - that gap is exposure bias.", function (g) {
    TX(g, 40, 128, "Why teacher forcing leaks", { "font-size": 22, "font-weight": 800, fill: C.ink });
    TX(g, 60, 180, "TRAINING", { "font-size": 15, "font-weight": 800, fill: C.teal });
    var r1 = [chip(g, 60, 196, 150, 42, "GT frame 1", C.teal), chip(g, 240, 196, 150, 42, "GT frame 2", C.teal)];
    r1.push(chip(g, 440, 196, 190, 42, "denoise frame 3", C.blue));
    r1.push(arrow(g, 214, 217, 236, 217, C.sub), arrow(g, 394, 217, 436, 217, C.sub));
    TX(g, 660, 222, "context = clean data", { "font-size": 15, fill: C.sub });
    TX(g, 60, 300, "INFERENCE", { "font-size": 15, "font-weight": 800, fill: C.red });
    var r2 = [chip(g, 60, 316, 150, 42, "gen frame 1 (off)", C.red)];
    r2.push(chip(g, 240, 316, 150, 42, "gen frame 2 (worse)", C.red));
    r2.push(chip(g, 440, 316, 190, 42, "denoise frame 3", C.blue));
    r2.push(arrow(g, 214, 337, 236, 337, C.red), arrow(g, 394, 337, 436, 337, C.red));
    var drift = TX(g, 660, 342, "errors compound", { "font-size": 15, fill: C.red, "font-weight": 700 });
    TX(g, 60, 410, "losses score per-frame denoising on clean context only;", { "font-size": 15, fill: C.sub });
    TX(g, 60, 432, "the joint video distribution at inference is never scored.", { "font-size": 15, fill: C.sub });
    return {
      update: function (t) {
        var o = ease(clamp(t * 1.6 - 0.4, 0, 1));
        drift.setAttribute("opacity", o);
        r2.forEach(function (e, i) { e.setAttribute("opacity", ease(clamp(t * 2 - i * 0.25, 0, 1))); });
      }
    };
  });

  step("Self Forcing rolls out the video autoregressively during training: each frame denoises from noise conditioned on the KV cache of frames it generated itself.",
    "Self-rollout: denoise, cache KV, evict oldest when full - training context matches inference context.", function (g) {
    TX(g, 40, 128, "Self-rollout with a rolling KV cache", { "font-size": 22, "font-weight": 800, fill: C.ink });
    var chips = [];
    chips.push(chip(g, 50, 180, 170, 44, "noise -> frame 1", C.blue));
    chips.push(arrow(g, 224, 202, 268, 202, C.sub));
    chips.push(chip(g, 272, 180, 170, 44, "cache KV(1)", C.purple));
    chips.push(arrow(g, 446, 202, 490, 202, C.sub));
    chips.push(chip(g, 494, 180, 170, 44, "denoise frame 2", C.blue));
    chips.push(arrow(g, 668, 202, 712, 202, C.sub));
    chips.push(chip(g, 716, 180, 190, 44, "denoise frame N", C.blue));
    var cells = [], L = 6, cw = 34;
    for (var i = 0; i < L; i++) {
      cells.push(S("rect", { x: 120 + i * (cw + 6), y: 300, width: cw, height: 40, rx: 6, fill: "none", stroke: C.line, "stroke-width": 1.5 }, g));
    }
    var kvTx = TX(g, 120, 290, "KV cache (length L = 6):", { "font-size": 14, fill: C.sub });
    var popTx = TX(g, 120, 372, "when full: pop(0), then append - memory stays bounded, no recomputation", { "font-size": 14, fill: C.dim });
    TX(g, 120, 420, "no special attention masks; plain causal rollout, exactly like inference", { "font-size": 15, fill: C.sub });
    return {
      update: function (t) {
        for (var i = 0; i < chips.length; i++) chips[i].setAttribute("opacity", clamp(t * 14 - i * 0.8, 0, 1));
        var fill = Math.floor(ease(clamp(t * 1.4 - 0.2, 0, 1)) * L);
        for (var j = 0; j < L; j++) {
          cells[j].setAttribute("fill", j < fill ? C.purple : "none");
          cells[j].setAttribute("opacity", j < fill ? 0.75 : 1);
        }
        popTx.setAttribute("opacity", fill >= L ? 1 : 0.25);
        kvTx.setAttribute("opacity", clamp(t * 6, 0, 1));
      }
    };
  });

  step("The whole self-generated video is scored at once: model and data videos are noised to a random level, and the distribution gap gives the gradient.",
    "Noise both videos at level t, match distributions video-wide: DMD, SiD, or a GAN discriminator.", function (g) {
    TX(g, 40, 128, "Holistic matching loss", { "font-size": 22, "font-weight": 800, fill: C.ink });
    var pts1 = field(26, 100, 300, 200, 320, 1.3), pts2 = field(26, 420, 640, 200, 320, 2.7);
    var dots = [];
    for (var i = 0; i < pts1.length; i++) dots.push(S("circle", { cx: pts1[i][0], cy: pts1[i][1], r: 4, fill: C.red, opacity: 0.8 }, g));
    for (var j = 0; j < pts2.length; j++) dots.push(S("circle", { cx: pts2[j][0], cy: pts2[j][1], r: 4, fill: C.teal, opacity: 0.8 }, g));
    TX(g, 200, 180, "noised model videos", { "font-size": 15, "font-weight": 700, fill: C.red, "text-anchor": "middle" });
    TX(g, 530, 180, "noised real videos", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
    var gap = arrow(g, 320, 260, 400, 260, C.orange);
    var gapTx = TX(g, 360, 244, "score gap", { "font-size": 14, fill: C.orange, "text-anchor": "middle", "font-weight": 700 });
    var objs = [chip(g, 120, 380, 200, 44, "DMD (data-free)", C.blue), chip(g, 350, 380, 200, 44, "SiD (data-free)", C.purple), chip(g, 580, 380, 220, 44, "GAN (70k synth clips)", C.red)];
    TX(g, 120, 452, "one video-level expectation over noise levels t replaces per-frame denoising losses", { "font-size": 15, fill: C.sub });
    return {
      update: function (t) {
        var o = ease(clamp(t * 1.5 - 0.3, 0, 1));
        gap.setAttribute("opacity", o); gapTx.setAttribute("opacity", o);
        for (var k = 0; k < objs.length; k++) objs[k].setAttribute("opacity", clamp(t * 8 - k * 1.2, 0, 1));
        for (var m = 0; m < dots.length; m++) {
          dots[m].setAttribute("opacity", 0.5 + 0.4 * Math.sin(t * 6.28 + m));
        }
      }
    };
  });

  step("Backprop through the full rollout is unaffordable, so gradients flow only through the last denoising step of each frame; the step index s is sampled uniformly.",
    "Truncated gradients: backprop through one step per frame; s sampled from [1, T] varies context quality.", function (g) {
    TX(g, 40, 128, "Gradient truncation", { "font-size": 22, "font-weight": 800, fill: C.ink });
    var frames = ["frame 1", "frame 2", "frame 3", "frame N"];
    var lastBoxes = [];
    for (var i = 0; i < 4; i++) {
      var x = 70 + i * 220;
      TX(g, x + 82, 180, frames[i], { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      for (var j = 0; j < 4; j++) {
        var isLast = j === 3;
        S("rect", { x: x + j * 42, y: 200, width: 36, height: 36, rx: 6,
          fill: isLast ? C.teal : "none", stroke: isLast ? C.teal : C.line, "stroke-width": isLast ? 0 : 1.5,
          opacity: isLast ? 0.8 : 1 }, g);
        TX(g, x + j * 42 + 18, 223, "s" + (4 - j), { "font-size": 12, fill: isLast ? "#04231c" : C.dim, "text-anchor": "middle" });
      }
      lastBoxes.push(S("path", { d: "M " + (x + 126) + " 248 L " + (x + 126) + " 268", stroke: C.red, "stroke-width": 2 }, g));
    }
    var bpTx = TX(g, 480, 296, "gradient flows only through the last step (teal)", { "font-size": 15, fill: C.teal, "text-anchor": "middle" });
    TX(g, 70, 350, "s ~ Uniform{1..T} per sequence per iteration:", { "font-size": 15, "font-weight": 700, fill: C.ink });
    var marks = [];
    for (var k = 0; k < 4; k++) {
      marks.push(TX(g, 90 + k * 210, 386, ["iter 1: s=1", "iter 2: s=3", "iter 3: s=4", "iter 4: s=2"][k], { "font-size": 15, fill: C.orange }));
    }
    TX(g, 70, 430, "memory stays at one step's activations; contexts vary in denoising quality across iterations", { "font-size": 15, fill: C.sub });
    return {
      update: function (t) {
        for (var i = 0; i < lastBoxes.length; i++) lastBoxes[i].setAttribute("opacity", ease(clamp(t * 2 - i * 0.2, 0, 1)));
        bpTx.setAttribute("opacity", clamp(t * 3, 0, 1));
        for (var m = 0; m < marks.length; m++) marks[m].setAttribute("opacity", ease(clamp(t * 6 - m, 0, 1)));
      }
    };
  });

  step("The payoff: a 1.3B causal model streams at 17 FPS with 0.69 s latency while matching the VBench quality of far slower many-step bidirectional models.",
    "VBench total: Self Forcing 84.31 beats Wan2.1 (84.26, 103 s) and CausVid (81.20) at 17 FPS.", function (g) {
    TX(g, 40, 128, "Speed x quality on VBench", { "font-size": 22, "font-weight": 800, fill: C.ink });
    var rows = [["Wan2.1 1.3B (50 steps)", 84.26, "0.78 FPS", C.dim],
      ["CausVid 1.3B (4 steps)", 81.20, "17 FPS", C.dim],
      ["Self Forcing chunk-wise", 84.31, "17 FPS", C.teal]];
    var base = 380, maxH = 170, bars = [], vals = [], fps = [];
    for (var i = 0; i < 3; i++) {
      var bx = 140 + i * 240;
      bars.push(S("rect", { x: bx, y: base, width: 90, height: 0, rx: 6, fill: rows[i][3], opacity: 0.9 }, g));
      vals.push([TX(g, bx + 45, base - 8, "", { "font-size": 15, fill: rows[i][3], "text-anchor": "middle", "font-weight": 700 }), rows[i][1]]);
      TX(g, bx + 45, 410, rows[i][0], { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      fps.push(TX(g, bx + 45, 434, rows[i][2], { "font-size": 14, fill: rows[i][2] === "17 FPS" ? C.teal : C.dim, "text-anchor": "middle", "font-weight": 700 }));
    }
    TX(g, 780, 200, "rolling KV", { "font-size": 15, "font-weight": 700, fill: C.ink });
    TX(g, 780, 226, "4.6 -> 16.1 FPS", { "font-size": 17, "font-weight": 800, fill: C.orange });
    TX(g, 780, 252, "on 10 s extrapolation,", { "font-size": 14, fill: C.sub });
    TX(g, 780, 272, "artifacts mitigated", { "font-size": 14, fill: C.sub });
    TX(g, 140, 180, "VBench total score (higher better)", { "font-size": 14, fill: C.sub });
    return {
      update: function (t) {
        var e = ease(t);
        for (var i = 0; i < bars.length; i++) {
          var h = (vals[i][1] - 78) / 8 * maxH * e;
          bars[i].setAttribute("height", Math.max(0, h)); bars[i].setAttribute("y", base - Math.max(0, h));
          vals[i][0].textContent = e > 0.9 ? String(vals[i][1]) : "";
          vals[i][0].setAttribute("y", base - Math.max(0, h) - 8);
          fps[i].setAttribute("opacity", e > 0.85 ? 1 : 0.2);
        }
      }
    };
  });

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Self Forcing: Bridging the Train-Test Gap in Video Diffusion", { "font-size": 27, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Train the AR video denoiser on its own rollouts, score the whole video, truncate gradients - 17 FPS streaming.", { "font-size": 16, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      return { g: g, api: st.build(g) };
    });
    var stx = document.createElement("style");
    stx.textContent =
      ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-ctl button:active{transform:translateY(1px)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;color:#04231c}";
    root.appendChild(stx);
    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    root.appendChild(ctl);
    var bPrev = document.createElement("button");
    bPrev.className = "pwa-nav"; bPrev.textContent = "◀ Prev"; bPrev.setAttribute("aria-label", "Previous step");
    var bPlay = document.createElement("button");
    bPlay.className = "pwa-play"; bPlay.textContent = "Pause"; bPlay.setAttribute("aria-label", "Play / pause");
    var bNext = document.createElement("button");
    bNext.className = "pwa-nav"; bNext.textContent = "Next ▶"; bNext.setAttribute("aria-label", "Next step");
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da;min-width:0;";
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;";
    ctl.appendChild(bPrev); ctl.appendChild(bPlay); ctl.appendChild(bNext);
    ctl.appendChild(capTx); ctl.appendChild(indTx);
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var qStep = parseInt(new URLSearchParams(location.search).get("step"), 10);
    if (!isNaN(qStep)) { idx = clamp(qStep - 1, 0, scenes.length - 1); t = 1; playing = false; }
    else if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }
    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      footerTx.textContent = STEPS[idx].footer;
      capTx.textContent = STEPS[idx].caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    var DUR = 2600, HOLD = 500;
    function tick(ts) {
      raf = requestAnimationFrame(tick);
      if (last === null) { last = ts; return; }
      var dt = ts - last; last = ts;
      if (!playing) return;
      t += dt / DUR;
      if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      render();
    }
    bPrev.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = playing ? 0 : 1; render(); };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = playing ? 0 : 1; render(); };
    bPlay.onclick = function () { playing = !playing; last = null; if (playing && t >= 1) t = 0; render(); };
    render();
    raf = requestAnimationFrame(tick);
    el._pwaDestroy = function () { cancelAnimationFrame(raf); el.innerHTML = ""; el._pwaDestroy = null; };
    return { destroy: el._pwaDestroy };
  }

  window.PaperAnim = { mount: mount };
})();