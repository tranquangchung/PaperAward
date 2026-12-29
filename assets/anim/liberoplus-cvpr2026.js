/* LIBERO-Plus: A Progressive Robustness Benchmark for Visual-Language-Action Models
   Fei, Wang, Shi et al. - CVPR 2026 - 5 scenes.
   All numbers from the paper (arxiv 2510.13626): Tables 1-2, Fig 4 gaps, Eqs 1-8. */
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
  /* ---- scene 1: the seven axes ---- */
  step("Break the robot kitchen into seven controllable axes", "21 sub-components, every parameter explicit.",
    function (g, t) {
      heading(g, "LIBERO-Plus: seven perturbation dimensions");
      var dims = [
        ["1 · Object layout", ["+1..5 distractor objects", "goal object repositioned"], C.blue],
        ["2 · Camera view", ["dist 1.01× – 2.00×", "sphere cones 15° – 75°", "yaw/pitch/roll 2° – 10°"], C.teal],
        ["3 · Robot init", ["joint qpos offset", "0.1 – 0.5 before start"], C.orange],
        ["4 · Language", ["LLM rewrites, 3 styles:", "distraction / commonsense", "reasoning chain"], C.blue],
        ["5 · Light", ["diffuse / directional", "specular / shadowed (XML)"], C.orange],
        ["6 · Background", ["950 curated textures", "or altered surfaces"], C.teal],
        ["7 · Sensor noise", ["blur / Gaussian / fog / glass", "5 kinds × levels L1 – L5"], C.blue]
      ];
      var i, x, y;
      for (i = 0; i < 4; i++) {
        x = 45 + i * 228; y = 150;
        card(g, x, y, 213, 118, dims[i][2], dims[i][0], dims[i][1]);
      }
      for (i = 0; i < 3; i++) {
        x = 159 + i * 228; y = 288;
        card(g, x, y, 213, 118, dims[4 + i][2], dims[4 + i][0], dims[4 + i][1]);
      }
      TX(g, 480, 448, "Same benchmark, ten open VLA models — now the environment can fight back.",
        { fill: C.dim, "font-size": 15, "text-anchor": "middle" });
      return { update: function (tt) { } };
    });
  /* ---- scene 2: the collapse ---- */
  step("97% on clean LIBERO — then every axis takes a bite", "Table 1: success rates of OpenVLA-OFT (%).",
    function (g, t) {
      heading(g, "OpenVLA-OFT: one score, seven ways to break it");
      var bars = [
        { label: "Original (clean)", val: 97.1, color: C.teal },
        { label: "Background", val: 92.4, color: C.blue },
        { label: "Light", val: 85.8, color: C.blue },
        { label: "Language", val: 81.5, color: C.blue },
        { label: "Layout", val: 77.1, color: C.blue },
        { label: "Noise", val: 76.7, color: C.blue },
        { label: "Camera", val: 59.7, color: C.orange },
        { label: "Robot init", val: 37.2, color: C.red }
      ];
      var ups = [];
      (function () {
        var x0 = 250, W = 560, SCALE = 100, y0 = 168, sp = 38, h = 16;
        for (var j = 0; j < bars.length; j++) {
          (function (jj) {
            var y = y0 + jj * sp;
            TX(g, x0 - 14, y + 13, bars[jj].label, { fill: C.sub, "font-size": 14, "text-anchor": "end" });
            var b = hbar(g, x0, y, W, h, bars[jj].color, "", "");
            var vt = TX(g, 0, y + 13, "", { fill: bars[jj].color, "font-size": 14, "font-weight": "bold" });
            vt.setAttribute("opacity", 0);
            ups.push(function (tt) {
              var f = clamp(tt * 1.6 - jj * 0.06, 0, 1);
              b.set(f * bars[jj].val / SCALE, f > 0.9);
              vt.textContent = bars[jj].val.toFixed(1);
              vt.setAttribute("x", x0 + W * bars[jj].val / SCALE * f + 8);
              vt.setAttribute("opacity", f > 0.9 ? 1 : 0);
            });
          })(j);
        }
      })();
      TX(g, 480, 492, "OpenVLA falls 76.5 → 1.1 under camera shifts; the abstract's headline: 95% → below 30%.",
        { fill: C.dim, "font-size": 14.5, "text-anchor": "middle" });
      return { update: function (tt) { for (var j = 0; j < ups.length; j++) ups[j](tt); } };
    });
  /* ---- scene 3: language is optional ---- */
  step("Remove the words: on simple suites, nothing changes", "Two probes show language is mostly decorative.",
    function (g, t) {
      heading(g, "Probe 1: delete the instruction. Probe 2: swap the goal.");
      /* left panel: instruction removed */
      card(g, 55, 150, 400, 160, C.teal, "(a) instruction removed", [
        "Object suite: success ≈ unchanged",
        "Long suite: drops — it needs planning"
      ]);
      function vbar(x, base, hgt, col, lab) {
        S("rect", { x: x, y: base - hgt, width: 54, height: hgt, rx: 4, fill: col }, g);
        TX(g, x + 27, base + 20, lab, { fill: C.sub, "font-size": 12.5, "text-anchor": "middle" });
      }
      vbar(130, 430, 95, C.dim, "with words");
      vbar(230, 430, 92, C.teal, "no words");
      /* right panel: goal swapped */
      card(g, 505, 150, 400, 160, C.red, "(b) goal substituted", [
        "\"pick up the alphabet soup\" → \"tomato sauce\"",
        "success collapses toward 0"
      ]);
      vbar(580, 430, 95, C.dim, "real goal");
      vbar(700, 430, 8, C.red, "swapped");
      TX(g, 480, 480, "Finding 7–8: models act out learned image→action habits; the sentence is decoration.",
        { fill: C.dim, "font-size": 14.5, "text-anchor": "middle" });
      return { update: function (tt) { } };
    });
  /* ---- scene 4: compositionality gap ---- */
  step("Pair them up: failures interfere, they don't add", "Δ = joint success − independence prediction (pp).",
    function (g, t) {
      heading(g, "The compositionality gap: all 15 pairs are negative");
      TX(g, 480, 152, "Δij = Cov(Di, Dj | Y=1) = p(Di=1, Dj=1 | Y=1) − p(Di=1 | Y=1)·p(Dj=1 | Y=1)",
        { fill: C.sub, "font-size": 14.5, "text-anchor": "middle" });
      var pairs = [
        ["Camera × Background", -1.62],
        ["Background × Noise", -1.26],
        ["Robot × Noise", -1.22],
        ["Light × Camera", -1.12],
        ["Layout × Noise", -0.99],
        ["Layout × Camera", -0.90],
        ["Robot × Camera", -0.86],
        ["Light × Layout", -0.35]
      ];
      var zeroX = 620, SCALE = 240, y0 = 185, sp = 34, h = 15;
      S("line", { x1: zeroX, y1: 170, x2: zeroX, y2: y0 + pairs.length * sp, stroke: C.dim, "stroke-width": 1.5 }, g);
      TX(g, zeroX, 165, "0", { fill: C.dim, "font-size": 12, "text-anchor": "middle" });
      var ups = [];
      (function () {
        for (var j = 0; j < pairs.length; j++) {
          (function (jj) {
            var y = y0 + jj * sp;
            TX(g, 222, y + 12, pairs[jj][0], { fill: C.sub, "font-size": 13.5, "text-anchor": "end" });
            var wpx = -pairs[jj][1] * SCALE;
            var rect = S("rect", { x: zeroX, y: y, width: 0, height: h, rx: 4, fill: C.red }, g);
            var vt = TX(g, zeroX + 12, y + 12, "", { fill: C.red, "font-size": 13.5, "font-weight": "bold" });
            vt.setAttribute("opacity", 0);
            ups.push(function (tt) {
              var f = clamp(tt * 1.6 - jj * 0.05, 0, 1);
              rect.setAttribute("width", Math.max(1, wpx * f));
              rect.setAttribute("x", zeroX - wpx * f);
              vt.textContent = pairs[jj][1].toFixed(2);
              vt.setAttribute("opacity", f > 0.9 ? 1 : 0);
            });
          })(j);
        }
      })();
      TX(g, 480, 495, "OpenVLA-OFT, 6 dimensions, 2000 trials per cell, χ²-tested — Δ < 0 everywhere: combined shifts corrupt a shared feature space.",
        { fill: C.dim, "font-size": 13.5, "text-anchor": "middle" });
      return { update: function (tt) { for (var j = 0; j < ups.length; j++) ups[j](tt); } };
    });
  /* ---- scene 5: the fix ---- */
  step("Diagnosis becomes a recipe: fine-tune on the perturbations", "Table 2: LIBERO-Plus total success (%).",
    function (g, t) {
      heading(g, "Post-training on 20k perturbed trajectories works");
      var bars = [
        { label: "OpenVLA (base model)", val: 15.6, color: C.red },
        { label: "WorldVLA", val: 25.0, color: C.red },
        { label: "π0", val: 53.6, color: C.orange },
        { label: "OpenVLA-OFT", val: 69.6, color: C.blue },
        { label: "OFT_m (best baseline)", val: 67.9, color: C.blue },
        { label: "Ours (+ PT)", val: 79.5, color: C.teal }
      ];
      var ups = [];
      (function () {
        var x0 = 250, W = 430, SCALE = 100, y0 = 175, sp = 42, h = 18;
        for (var j = 0; j < bars.length; j++) {
          (function (jj) {
            var y = y0 + jj * sp;
            TX(g, x0 - 14, y + 14, bars[jj].label, { fill: C.sub, "font-size": 14, "text-anchor": "end" });
            var b = hbar(g, x0, y, W, h, bars[jj].color, "", "");
            var vt = TX(g, 0, y + 14, "", { fill: bars[jj].color, "font-size": 14, "font-weight": "bold" });
            vt.setAttribute("opacity", 0);
            ups.push(function (tt) {
              var f = clamp(tt * 1.6 - jj * 0.06, 0, 1);
              b.set(f * bars[jj].val / SCALE, f > 0.9);
              vt.textContent = bars[jj].val.toFixed(1);
              vt.setAttribute("x", x0 + W * bars[jj].val / SCALE * f + 8);
              vt.setAttribute("opacity", f > 0.9 ? 1 : 0);
            });
          })(j);
        }
      })();
      card(g, 700, 175, 225, 150, C.teal, "Biggest jump", [
        "camera robustness",
        "55.6 → 92.8",
        "(+37.2 points)",
        "noise +10.7, layout +8.9"
      ]);
      TX(g, 480, 480, "10,030 tasks, five difficulty levels L1–L5 — and diverse simulated noise is a trainable signal.",
        { fill: C.dim, "font-size": 14.5, "text-anchor": "middle" });
      return { update: function (tt) { for (var j = 0; j < ups.length; j++) ups[j](tt); } };
    }  );  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "LIBERO-Plus: A Progressive Robustness Benchmark for VLA Models", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Fei et al., CVPR 2026 — seven perturbation axes break ten VLA models; negative compositionality gaps and a 20k-trajectory fix.",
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