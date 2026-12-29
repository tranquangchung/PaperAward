/* Autoencoders & VAEs — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/f-attention.js.
 * Usage: <script src="assets/anim/f-autoencoder-vae.js"></script>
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
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": defs[i].fs || 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  var MONO = "ui-monospace,SFMono-Regular,Menlo,monospace";

  /* ---------- scene 1 — squeeze through the bottleneck ---------- */
  step("Scene 1 — a plain autoencoder copies the input through a narrow code: here x = (3, 1) squeezes to one number z = 2, and the decoder rebuilds x̂ = (2, 2).",
    "The bottleneck is the whole game: a wide code copies, a narrow code must understand.",
    function (g) {
      TX(g, 40, 128, "copy the input through a narrow bottleneck", { "font-size": 17, fill: C.ink, "font-weight": 700 });
      var gIn = S("g", { opacity: 0 }, g), gEnc = S("g", { opacity: 0 }, g);
      var gCode = S("g", { opacity: 0 }, g), gDec = S("g", { opacity: 0 }, g);
      /* input square with a 2-point pattern */
      S("rect", { x: 100, y: 160, width: 120, height: 120, rx: 8, fill: C.grey, opacity: 0.55 }, gIn);
      S("rect", { x: 100, y: 160, width: 120, height: 120, rx: 8, fill: "none", stroke: C.ink, "stroke-width": 2 }, gIn);
      S("circle", { cx: 130, cy: 190, r: 6, fill: C.blue }, gIn);
      S("circle", { cx: 190, cy: 250, r: 6, fill: C.orange }, gIn);
      TX(gIn, 160, 306, "input x = (3, 1)", { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-family": MONO });
      /* encoder funnel */
      S("polygon", { points: "260,160 400,205 400,235 260,280", fill: C.grey, opacity: 0.5 }, gEnc);
      S("polygon", { points: "260,160 400,205 400,235 260,280", fill: "none", stroke: C.ink, "stroke-width": 2 }, gEnc);
      TX(gEnc, 330, 190, "encoder", { "font-size": 14, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      S("line", { x1: 222, y1: 220, x2: 256, y2: 220, stroke: C.sub, "stroke-width": 2 }, gIn);
      /* code chip */
      S("rect", { x: 430, y: 200, width: 90, height: 40, rx: 8, fill: "none", stroke: C.orange, "stroke-width": 2 }, gCode);
      TX(gCode, 475, 226, "z = 2", { "font-size": 17, fill: C.orange, "text-anchor": "middle", "font-family": MONO, "font-weight": 700 });
      TX(gCode, 475, 264, "bottleneck", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      /* decoder funnel */
      S("polygon", { points: "560,205 560,235 700,280 700,160", fill: C.grey, opacity: 0.5 }, gDec);
      S("polygon", { points: "560,205 560,235 700,280 700,160", fill: "none", stroke: C.ink, "stroke-width": 2 }, gDec);
      TX(gDec, 630, 190, "decoder", { "font-size": 14, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      S("line", { x1: 522, y1: 220, x2: 556, y2: 220, stroke: C.sub, "stroke-width": 2 }, gCode);
      S("line", { x1: 702, y1: 220, x2: 726, y2: 220, stroke: C.sub, "stroke-width": 2 }, gDec);
      /* rebuild */
      S("rect", { x: 730, y: 160, width: 120, height: 120, rx: 8, fill: C.teal, opacity: 0.4 }, gDec);
      S("rect", { x: 730, y: 160, width: 120, height: 120, rx: 8, fill: "none", stroke: C.teal, "stroke-width": 2 }, gDec);
      S("circle", { cx: 760, cy: 210, r: 6, fill: C.teal }, gDec);
      S("circle", { cx: 820, cy: 210, r: 6, fill: C.teal }, gDec);
      TX(gDec, 790, 306, "x̂ = (2, 2)", { "font-size": 15, fill: C.teal, "text-anchor": "middle", "font-family": MONO });
      TX(g, 100, 352, "rebuild error ‖x − x̂‖ = √(1² + 1²) = 1.414 — the code dropped one degree of freedom.", { "font-size": 15, fill: C.sub });
      var cnt = makeCounters(g, [
        { x: 180, label: "input", c: C.ink, fs: 34 },
        { x: 480, label: "code z (one number)", c: C.orange },
        { x: 780, label: "rebuild error", c: C.teal }
      ]);
      cnt.set(["(3, 1)", "2", "1.414"]);
      return {
        update: function (t) {
          var p = ease(t);
          gIn.setAttribute("opacity", clamp(p * 4, 0, 1));
          gEnc.setAttribute("opacity", clamp(p * 4 - 0.8, 0, 1));
          gCode.setAttribute("opacity", clamp(p * 4 - 1.6, 0, 1));
          gDec.setAttribute("opacity", clamp(p * 4 - 2.4, 0, 1));
        }
      };
    });

  /* ---------- scene 2 — the code is a distribution ---------- */
  step("Scene 2 — a VAE's encoder outputs a distribution instead of a point: mean μ = 2, spread σ = 0.5. Sampling z = μ + σ·ε with ε = 0.8 lands the code at 2.4.",
    "The reparameterization trick: randomness enters through ε, so gradients still flow to μ and σ.",
    function (g) {
      TX(g, 40, 128, "the code is a bell curve, not a point", { "font-size": 17, fill: C.ink, "font-weight": 700 });
      function xv(z) { return 140 + (z + 1) * 113.3; }
      S("line", { x1: 140, y1: 280, x2: 820, y2: 280, stroke: C.grey, "stroke-width": 2 }, g);
      var tv = [-1, 0, 1, 2, 3, 4, 5], i;
      for (i = 0; i < tv.length; i++) {
        S("line", { x1: xv(tv[i]), y1: 274, x2: xv(tv[i]), y2: 286, stroke: C.grey, "stroke-width": 2 }, g);
        TX(g, xv(tv[i]), 302, String(tv[i]), { "font-size": 13, fill: C.dim, "text-anchor": "middle", "font-family": MONO });
      }
      var gQ = S("g", { opacity: 0 }, g), gS = S("g", { opacity: 0 }, g);
      S("rect", { x: xv(1.5), y: 200, width: xv(2.5) - xv(1.5), height: 80, fill: C.teal, opacity: 0.15 }, gQ);
      var pts = [], z;
      for (z = -1; z <= 5.001; z += 0.1) pts.push(xv(z).toFixed(1) + "," + (280 - 120 * Math.exp(-((z - 2) * (z - 2)) / 0.5)).toFixed(1));
      S("polyline", { points: pts.join(" "), fill: "none", stroke: C.teal, "stroke-width": 3 }, gQ);
      S("line", { x1: xv(2), y1: 150, x2: xv(2), y2: 280, stroke: C.teal, "stroke-width": 2, "stroke-dasharray": "5 4" }, gQ);
      TX(gQ, xv(2), 140, "μ = 2", { "font-size": 15, fill: C.teal, "text-anchor": "middle", "font-family": MONO, "font-weight": 700 });
      TX(gQ, xv(1.5) - 8, 220, "σ = 0.5", { "font-size": 14, fill: C.sub, "text-anchor": "end", "font-family": MONO });
      /* the sampled code */
      S("circle", { cx: xv(2.4), cy: 280, r: 9, fill: C.red }, gS);
      TX(gS, xv(2.4) - 14, 262, "z = 2.4", { "font-size": 15, fill: C.red, "text-anchor": "end", "font-family": MONO, "font-weight": 700 });
      S("line", { x1: xv(2.4) + 10, y1: 288, x2: xv(2.4) + 26, y2: 312, stroke: C.red, "stroke-width": 1.5 }, gS);
      TX(gS, xv(2.4) + 30, 322, "ε = 0.8", { "font-size": 13, fill: C.red, "font-family": MONO });
      TX(g, 150, 344, "z = μ + σ·ε = 2 + 0.5 × 0.8 = 2.4", { "font-size": 16, fill: C.ink, "font-family": MONO });
      TX(g, 150, 374, "a fresh ε each training step means the decoder sees a whole cloud of codes, not one point.", { "font-size": 15, fill: C.sub });
      var cnt = makeCounters(g, [
        { x: 180, label: "posterior mean μ", c: C.teal },
        { x: 480, label: "posterior spread σ", c: C.blue },
        { x: 780, label: "sampled code (ε = 0.8)", c: C.red }
      ]);
      cnt.set(["2", "0.5", "2.4"]);
      return {
        update: function (t) {
          var p = ease(t);
          gQ.setAttribute("opacity", clamp(p * 2.2, 0, 1));
          gS.setAttribute("opacity", clamp(p * 2.2 - 1.1, 0, 1));
        }
      };
    });

  /* ---------- scene 3 — the KL price ---------- */
  step("Scene 3 — the KL term compares the encoder's posterior q (μ = 2, σ = 0.5) with the simple prior p = N(0, 1). For this code the price is 2.318 nats.",
    "KL pulls means toward 0 and spreads toward 1 — that pressure is what makes the space samplable.",
    function (g) {
      TX(g, 40, 128, "the KL term: the price of a samplable code", { "font-size": 17, fill: C.ink, "font-weight": 700 });
      function xv(z) { return 160 + (z + 3) * 85; }
      S("line", { x1: 160, y1: 300, x2: 840, y2: 300, stroke: C.grey, "stroke-width": 2 }, g);
      var tv = [-3, -2, -1, 0, 1, 2, 3, 4, 5], i;
      for (i = 0; i < tv.length; i++) {
        TX(g, xv(tv[i]), 322, String(tv[i]), { "font-size": 13, fill: C.dim, "text-anchor": "middle", "font-family": MONO });
      }
      var gP = S("g", { opacity: 0 }, g), gQ = S("g", { opacity: 0 }, g);
      var pp = [], qp = [], z;
      for (z = -3; z <= 5.001; z += 0.1) {
        pp.push(xv(z).toFixed(1) + "," + (300 - 130 * Math.exp(-(z * z) / 2)).toFixed(1));
        qp.push(xv(z).toFixed(1) + "," + (300 - 130 * Math.exp(-((z - 2) * (z - 2)) / 0.5)).toFixed(1));
      }
      S("polyline", { points: pp.join(" "), fill: "none", stroke: C.purple, "stroke-width": 3 }, gP);
      S("line", { x1: xv(0), y1: 170, x2: xv(0), y2: 300, stroke: C.purple, "stroke-width": 2, "stroke-dasharray": "5 4" }, gP);
      TX(gP, xv(0), 152, "p: N(0, 1)", { "font-size": 15, fill: C.purple, "text-anchor": "middle", "font-family": MONO, "font-weight": 700 });
      S("polyline", { points: qp.join(" "), fill: "none", stroke: C.teal, "stroke-width": 3 }, gQ);
      S("line", { x1: xv(2), y1: 170, x2: xv(2), y2: 300, stroke: C.teal, "stroke-width": 2, "stroke-dasharray": "5 4" }, gQ);
      TX(gQ, xv(2), 152, "q: μ = 2, σ = 0.5", { "font-size": 15, fill: C.teal, "text-anchor": "middle", "font-family": MONO, "font-weight": 700 });
      TX(g, 160, 356, "KL = 0.5 (μ² + σ² − 1 − 2 ln σ) = 0.5 (4 + 0.25 − 1 + 1.386) = 2.318", { "font-size": 16, fill: C.ink, "font-family": MONO });
      TX(g, 160, 384, "the prior talks: means pulled to 0, spreads to 1 — the price of a samplable space.", { "font-size": 15, fill: C.sub });
      var cnt = makeCounters(g, [
        { x: 180, label: "KL(q ‖ p) for this code", c: C.orange },
        { x: 480, label: "mean pulled toward prior", c: C.purple, fs: 34 },
        { x: 780, label: "spread pulled toward prior", c: C.teal, fs: 34 }
      ]);
      cnt.set(["2.318", "μ → 0", "σ → 1"]);
      return {
        update: function (t) {
          var p = ease(t);
          gP.setAttribute("opacity", clamp(p * 2.2, 0, 1));
          gQ.setAttribute("opacity", clamp(p * 2.2 - 1.0, 0, 1));
        }
      };
    });

  /* ---------- scene 4 — generate from the prior ---------- */
  step("Scene 4 — at generation time the encoder is gone: draw z from the standard normal, decode, and get a new sample the model invented.",
    "This only works because the KL term kept neighboring codes meaning neighboring images.",
    function (g) {
      TX(g, 40, 128, "generate: forget the encoder, sample the prior", { "font-size": 17, fill: C.ink, "font-weight": 700 });
      var gZ = S("g", { opacity: 0 }, g), gD = S("g", { opacity: 0 }, g);
      S("line", { x1: 100, y1: 210, x2: 420, y2: 210, stroke: C.grey, "stroke-width": 2 }, gZ);
      TX(gZ, 260, 160, "z ~ N(0, 1)", { "font-size": 16, fill: C.teal, "text-anchor": "middle", "font-family": MONO, "font-weight": 700 });
      var zs = [-1.4, -0.5, 0.4, 1.2], i;
      for (i = 0; i < zs.length; i++) {
        S("circle", { cx: 260 + zs[i] * 80, cy: 210, r: 8, fill: C.teal }, gZ);
        TX(gZ, 260 + zs[i] * 80, 240, String(zs[i]), { "font-size": 13, fill: C.dim, "text-anchor": "middle", "font-family": MONO });
      }
      S("line", { x1: 430, y1: 210, x2: 486, y2: 210, stroke: C.sub, "stroke-width": 2 }, gD);
      S("polygon", { points: "486,204 500,210 486,216", fill: C.sub }, gD);
      TX(gD, 465, 190, "decoder", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      var sq = [[510, 140, C.teal], [610, 140, C.blue], [510, 240, C.purple], [610, 240, C.orange]];
      for (i = 0; i < 4; i++) {
        S("rect", { x: sq[i][0], y: sq[i][1], width: 80, height: 80, rx: 8, fill: sq[i][2], opacity: 0.6 }, gD);
        S("rect", { x: sq[i][0], y: sq[i][1], width: 80, height: 80, rx: 8, fill: "none", stroke: sq[i][2], "stroke-width": 2 }, gD);
      }
      TX(gD, 600, 348, "new samples", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      TX(g, 100, 380, "the decoder has never seen these codes — the KL term kept the space smooth enough to cope.", { "font-size": 15, fill: C.sub });
      var cnt = makeCounters(g, [
        { x: 180, label: "prior at generation", c: C.teal, fs: 30 },
        { x: 480, label: "codes sampled", c: C.blue },
        { x: 780, label: "encoder calls", c: C.dim }
      ]);
      cnt.set(["N(0, 1)", "4", "0"]);
      return {
        update: function (t) {
          var p = ease(t);
          gZ.setAttribute("opacity", clamp(p * 2.4, 0, 1));
          gD.setAttribute("opacity", clamp(p * 2.4 - 1.1, 0, 1));
        }
      };
    });

  /* ---------- timing + mount ---------- */
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Autoencoders & VAEs: squeeze, sample, rebuild", { "font-size": 30, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Compress to a code, rebuild it — then make the code a distribution so you can sample new ones.", { "font-size": 17, fill: C.sub });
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