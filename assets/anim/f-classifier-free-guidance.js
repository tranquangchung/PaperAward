/* Classifier-free guidance — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/f-attention.js.
 * Usage: <script src="assets/anim/f-classifier-free-guidance.js"></script>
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

  /* ---------- scene 1 — one model, two forward passes ---------- */
  step("Scene 1 — the same network is queried twice per step: once with the prompt, once with the null token. Training dropped the prompt ~15% of the time so both branches work.",
    "Condition dropout during training gives one model two personalities: prompted and blank.",
    function (g) {
      TX(g, 40, 128, "one network, two forward passes", { "font-size": 17, fill: C.ink, "font-weight": 700 });
      var gIn = S("g", { opacity: 0 }, g);
      var gMod = S("g", { opacity: 0 }, g);
      var gOut = S("g", { opacity: 0 }, g);
      /* inputs */
      S("rect", { x: 90, y: 168, width: 210, height: 44, rx: 10, fill: "none", stroke: C.blue, "stroke-width": 2 }, gIn);
      TX(gIn, 195, 196, "prompt: 'a red car'", { "font-size": 15, fill: C.blue, "text-anchor": "middle", "font-family": MONO });
      S("rect", { x: 90, y: 268, width: 210, height: 44, rx: 10, fill: "none", stroke: C.teal, "stroke-width": 2 }, gIn);
      TX(gIn, 195, 296, "null token  (no prompt)", { "font-size": 15, fill: C.teal, "text-anchor": "middle", "font-family": MONO });
      /* arrows into model */
      S("line", { x1: 300, y1: 190, x2: 372, y2: 218, stroke: C.blue, "stroke-width": 2 }, gIn);
      S("line", { x1: 300, y1: 290, x2: 372, y2: 262, stroke: C.teal, "stroke-width": 2 }, gIn);
      /* model box */
      S("rect", { x: 380, y: 178, width: 200, height: 124, rx: 12, fill: C.grey, opacity: 0.55 }, gMod);
      S("rect", { x: 380, y: 178, width: 200, height: 124, rx: 12, fill: "none", stroke: C.ink, "stroke-width": 2 }, gMod);
      TX(gMod, 480, 226, "diffusion model", { "font-size": 16, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      TX(gMod, 480, 252, "one set of weights", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      TX(gMod, 480, 276, "trained with dropout", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      /* arrows out + predictions */
      S("line", { x1: 580, y1: 218, x2: 652, y2: 190, stroke: C.blue, "stroke-width": 2 }, gOut);
      S("line", { x1: 580, y1: 262, x2: 652, y2: 290, stroke: C.teal, "stroke-width": 2 }, gOut);
      S("rect", { x: 660, y: 168, width: 210, height: 44, rx: 10, fill: "none", stroke: C.blue, "stroke-width": 2 }, gOut);
      TX(gOut, 765, 196, "eps_c = -0.2", { "font-size": 16, fill: C.blue, "text-anchor": "middle", "font-family": MONO, "font-weight": 700 });
      S("rect", { x: 660, y: 268, width: 210, height: 44, rx: 10, fill: "none", stroke: C.teal, "stroke-width": 2 }, gOut);
      TX(gOut, 765, 296, "eps_u = +0.4", { "font-size": 16, fill: C.teal, "text-anchor": "middle", "font-family": MONO, "font-weight": 700 });
      TX(g, 40, 350, "the gap eps_c - eps_u = -0.6 is the direction the prompt adds:", { "font-size": 15, fill: C.sub });
      TX(g, 40, 376, "'make this image more like a red car' — guidance will stretch it.", { "font-size": 15, fill: C.sub });
      var cnt = makeCounters(g, [
        { x: 180, label: "shared model", c: C.ink, fs: 34 },
        { x: 480, label: "forward passes per step", c: C.blue },
        { x: 780, label: "gap eps_c - eps_u", c: C.teal }
      ]);
      cnt.set(["1", "2", "-0.6"]);
      return {
        update: function (t) {
          var p = ease(t);
          gIn.setAttribute("opacity", clamp(p * 3, 0, 1));
          gMod.setAttribute("opacity", clamp(p * 3 - 0.8, 0, 1));
          gOut.setAttribute("opacity", clamp(p * 3 - 1.6, 0, 1));
        }
      };
    });

  /* ---------- scene 2 — extrapolation on the number line ---------- */
  step("Scene 2 — eps_u = +0.4 and eps_c = -0.2 sit on a line. The guided prediction eps_t = eps_u + w (eps_c - eps_u) slides from w=0 to w=1 along the gap — and keeps going past it for larger w.",
    "w > 1 extrapolates: each extra unit of w adds another -0.6 to the prediction.",
    function (g) {
      TX(g, 40, 128, "extrapolate along the red-car direction", { "font-size": 17, fill: C.ink, "font-weight": 700 });
      /* value -> x mapping: x = 120 + (0.6 - v) * 138.46 */
      function xv(v) { return 120 + (0.6 - v) * 138.46; }
      var xU = xv(0.4), xC = xv(-0.2), x3 = xv(-1.4), x75 = xv(-4.1);
      S("line", { x1: 100, y1: 250, x2: 860, y2: 250, stroke: C.grey, "stroke-width": 2 }, g);
      TX(g, 100, 282, "+0.6", { "font-size": 13, fill: C.dim, "font-family": MONO });
      TX(g, 838, 282, "-4.6", { "font-size": 13, fill: C.dim, "font-family": MONO });
      var gA = S("g", { opacity: 0 }, g);
      /* gap bracket between eps_u and eps_c */
      S("line", { x1: xU, y1: 236, x2: xC, y2: 236, stroke: C.purple, "stroke-width": 2 }, gA);
      S("line", { x1: xU, y1: 230, x2: xU, y2: 242, stroke: C.purple, "stroke-width": 2 }, gA);
      S("line", { x1: xC, y1: 230, x2: xC, y2: 242, stroke: C.purple, "stroke-width": 2 }, gA);
      TX(gA, xC + 12, 230, "gap = -0.6", { "font-size": 14, fill: C.purple, "font-family": MONO });
      /* eps_u dot */
      S("circle", { cx: xU, cy: 250, r: 9, fill: C.teal }, gA);
      TX(gA, xU, 216, "w = 0:  +0.4", { "font-size": 14, fill: C.teal, "text-anchor": "middle", "font-family": MONO });
      TX(gA, xU, 300, "eps_u (null token)", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      /* eps_c dot */
      S("circle", { cx: xC, cy: 250, r: 9, fill: C.blue }, gA);
      TX(gA, xC + 6, 330, "w = 1:  -0.2", { "font-size": 14, fill: C.blue, "font-family": MONO });
      TX(gA, xC + 6, 352, "eps_c (prompted)", { "font-size": 14, fill: C.sub });
      /* guided dots slide out from eps_c */
      var d3 = S("circle", { cx: xC, cy: 250, r: 9, fill: C.orange, opacity: 0 }, g);
      var t3 = TX(g, x3, 216, "w = 3:  -1.4", { "font-size": 14, fill: C.orange, "text-anchor": "middle", "font-family": MONO, opacity: 0 });
      var d75 = S("circle", { cx: xC, cy: 250, r: 9, fill: C.red, opacity: 0 }, g);
      var t75 = TX(g, x75, 216, "w = 7.5:  -4.1", { "font-size": 14, fill: C.red, "text-anchor": "middle", "font-family": MONO, opacity: 0 });
      var f = TX(g, 120, 384, "eps_t = 0.4 + w * (-0.6):   w=3 -> -1.4,   w=7.5 -> -4.1", { "font-size": 15, fill: C.ink, "font-family": MONO });
      var cnt = makeCounters(g, [
        { x: 180, label: "gap eps_c - eps_u", c: C.purple },
        { x: 480, label: "guided at w = 3", c: C.orange },
        { x: 780, label: "guided at w = 7.5", c: C.red }
      ]);
      cnt.set(["-0.6", "-1.4", "-4.1"]);
      return {
        update: function (t) {
          var p = ease(t);
          gA.setAttribute("opacity", clamp(p * 2.4, 0, 1));
          var q = clamp(p * 1.6 - 0.5, 0, 1);
          d3.setAttribute("cx", xC + (x3 - xC) * q);
          d3.setAttribute("opacity", q > 0 ? 1 : 0);
          t3.setAttribute("opacity", q > 0.85 ? 1 : 0);
          var r = clamp(p * 1.6 - 0.9, 0, 1);
          d75.setAttribute("cx", xC + (x75 - xC) * r);
          d75.setAttribute("opacity", r > 0 ? 1 : 0);
          t75.setAttribute("opacity", r > 0.85 ? 1 : 0);
        }
      };
    });

  /* ---------- scene 3 — guided denoising, two rows ---------- */
  step("Scene 3 — both rows start from the same noise and run the same 3-step schedule; with w = 7.5 the sample lands on the prompt ('a red car'), with w = 0 it lands on the generic prior.",
    "Guidance does not change the schedule — it changes where each step's prediction points.",
    function (g) {
      TX(g, 40, 128, "same noise, same schedule — different destination", { "font-size": 17, fill: C.ink, "font-weight": 700 });
      var rows = [
        { y: 140, lab: "w = 0", lc: C.teal, fin: C.teal, mid: "#3f5a55", cap: "'a car' (generic)" },
        { y: 260, lab: "w = 7.5", lc: C.red, fin: C.red, mid: "#6b4a55", cap: "'a RED car' (on prompt)" }
      ];
      var xs = [170, 400, 630], W = 110, H = 100;
      var dots = [[14, 20], [40, 66], [70, 30], [90, 78], [26, 84], [58, 14], [84, 50], [10, 50]];
      var cols = [], r, c, i, fx, fy;
      for (r = 0; r < 2; r++) cols.push([S("g", { opacity: 0 }, g), S("g", { opacity: 0 }, g), S("g", { opacity: 0 }, g)]);
      for (r = 0; r < 2; r++) {
        var row = rows[r];
        TX(g, 56, row.y + 56, row.lab, { "font-size": 17, fill: row.lc, "font-family": MONO, "font-weight": 700 });
        for (c = 0; c < 3; c++) {
          fx = xs[c]; fy = row.y;
          var fill = c === 0 ? C.grey : c === 1 ? row.mid : row.fin;
          S("rect", { x: fx, y: fy, width: W, height: H, rx: 8, fill: fill, opacity: c === 2 ? 0.85 : 0.55 }, cols[r][c]);
          if (c === 0) for (i = 0; i < dots.length; i++) {
            S("circle", { cx: fx + dots[i][0], cy: fy + dots[i][1], r: 3, fill: C.dim }, cols[r][c]);
          }
          if (c < 2) TX(cols[r][c], fx + W + 42, fy + 58, "->", { "font-size": 24, fill: C.sub, "text-anchor": "middle", "font-family": MONO });
          if (c === 2) TX(cols[r][c], fx + W + 14, fy + 56, row.cap, { "font-size": 14, fill: row.lc });
        }
      }
      TX(g, 40, 388, "identical start noise and step sizes — only w changes where the steps aim.", { "font-size": 15, fill: C.sub });
      var cnt = makeCounters(g, [
        { x: 180, label: "shared seed noise", c: C.ink, fs: 34 },
        { x: 480, label: "denoising steps", c: C.blue },
        { x: 780, label: "guided row vs plain row", c: C.red, fs: 30 }
      ]);
      cnt.set(["1 seed", "3", "w = 7.5"]);
      return {
        update: function (t) {
          var p = ease(t);
          for (c = 0; c < 3; c++) for (r = 0; r < 2; r++) {
            cols[r][c].setAttribute("opacity", clamp(p * 3.4 - c * 1.0, 0, 1));
          }
        }
      };
    });

  /* ---------- scene 4 — adherence vs diversity trade-off ---------- */
  step("Scene 4 — the trade-off: small w keeps diversity but drifts off-prompt; large w nails the prompt but collapses to one mode. Rescaled CFG pulls the variance back without losing adherence.",
    "Typical image w is 3–12; past ~15 colors oversaturate — rescale or lower w.",
    function (g) {
      TX(g, 40, 128, "the adherence–diversity trade-off", { "font-size": 17, fill: C.ink, "font-weight": 700 });
      S("line", { x1: 160, y1: 350, x2: 880, y2: 350, stroke: C.grey, "stroke-width": 2 }, g);
      S("line", { x1: 160, y1: 140, x2: 160, y2: 350, stroke: C.grey, "stroke-width": 2 }, g);
      TX(g, 520, 376, "prompt adherence  →", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      TX(g, 60, 158, "↑", { "font-size": 16, fill: C.dim });
      TX(g, 44, 178, "diversity", { "font-size": 14, fill: C.dim });
      TX(g, 60, 198, "of", { "font-size": 14, fill: C.dim });
      TX(g, 44, 218, "samples", { "font-size": 14, fill: C.dim });
      var gT = S("g", { opacity: 0 }, g), gR = S("g", { opacity: 0 }, g), gO = S("g", { opacity: 0 }, g);
      var teal = [[240, 190], [300, 250], [215, 300], [330, 170], [275, 215], [350, 280]];
      var red = [[770, 300], [790, 315], [755, 285], [800, 305], [775, 295]];
      var orange = [[660, 230], [700, 280], [640, 200], [720, 255], [680, 300]];
      var i;
      for (i = 0; i < teal.length; i++) S("circle", { cx: teal[i][0], cy: teal[i][1], r: 7, fill: C.teal }, gT);
      for (i = 0; i < red.length; i++) S("circle", { cx: red[i][0], cy: red[i][1], r: 7, fill: C.red }, gR);
      for (i = 0; i < orange.length; i++) S("circle", { cx: orange[i][0], cy: orange[i][1], r: 7, fill: C.orange, opacity: 0.9 }, gO);
      TX(gT, 390, 152, "● w = 0:  diverse, off-prompt", { "font-size": 15, fill: C.teal, "font-family": MONO });
      TX(gR, 390, 176, "● w = 7.5:  on-prompt, collapsed", { "font-size": 15, fill: C.red, "font-family": MONO });
      TX(gO, 390, 200, "● rescaled CFG:  both", { "font-size": 15, fill: C.orange, "font-family": MONO });
      var cnt = makeCounters(g, [
        { x: 180, label: "w — many modes", c: C.teal, fs: 34 },
        { x: 480, label: "w — one mode", c: C.red, fs: 34 },
        { x: 780, label: "rescaled CFG blend", c: C.orange, fs: 34 }
      ]);
      cnt.set(["0", "7.5", "φ < 1"]);
      return {
        update: function (t) {
          var p = ease(t);
          gT.setAttribute("opacity", clamp(p * 3, 0, 1));
          gR.setAttribute("opacity", clamp(p * 3 - 0.9, 0, 1));
          gO.setAttribute("opacity", clamp(p * 3 - 1.8, 0, 1));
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
    TX(svg, 40, 54, "Classifier-free guidance: what w really does", { "font-size": 30, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "One condition-dropout model predicts twice; guidance extrapolates along the gap.", { "font-size": 17, fill: C.sub });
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