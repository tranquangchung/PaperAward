/* GANs — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/f-attention.js.
 * Usage: <script src="assets/anim/f-gan.js"></script>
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

  /* ---------- scene 1 — the game loop ---------- */
  step("Scene 1 — the loop: noise z enters the generator, the forger's fake goes to the detective, and the detective's verdict flows back as gradients. Every box improves only by beating the other.",
    "One training loop, two players — this is why GAN training feels like coaching a rivalry.",
    function (g) {
      TX(g, 40, 128, "one round of the game", { "font-size": 17, fill: C.ink, "font-weight": 700 });
      var gA = S("g", { opacity: 0 }, g);
      /* z */
      S("circle", { cx: 110, cy: 230, r: 30, fill: C.bg, stroke: C.purple, "stroke-width": 2.5 }, gA);
      TX(gA, 110, 237, "z", { "font-size": 22, fill: C.purple, "text-anchor": "middle", "font-family": MONO, "font-weight": 700 });
      TX(gA, 110, 290, "z ~ N(0, 1)", { "font-size": 14, fill: C.purple, "text-anchor": "middle", "font-family": MONO });
      /* arrow z -> G */
      S("line", { x1: 146, y1: 230, x2: 250, y2: 230, stroke: C.dim, "stroke-width": 2.5 }, gA);
      S("polygon", { points: "250,224 264,230 250,236", fill: C.dim }, gA);
      /* G */
      S("rect", { x: 268, y: 190, width: 150, height: 80, rx: 10, fill: C.bg, stroke: C.orange, "stroke-width": 2.5 }, gA);
      TX(gA, 343, 224, "Generator", { "font-size": 17, fill: C.orange, "text-anchor": "middle", "font-weight": 700 });
      TX(gA, 343, 248, "the forger", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      /* arrow G -> fake */
      S("line", { x1: 422, y1: 230, x2: 500, y2: 230, stroke: C.dim, "stroke-width": 2.5 }, gA);
      S("polygon", { points: "500,224 514,230 500,236", fill: C.dim }, gA);
      /* fake sample */
      S("rect", { x: 518, y: 195, width: 70, height: 70, rx: 8, fill: C.grey, opacity: 0.5 }, gA);
      S("line", { x1: 518, y1: 265, x2: 588, y2: 195, stroke: C.sub, "stroke-width": 1.5 }, gA);
      S("line", { x1: 518, y1: 230, x2: 553, y2: 195, stroke: C.sub, "stroke-width": 1.5 }, gA);
      TX(gA, 553, 290, "fake G(z)", { "font-size": 14, fill: C.sub, "text-anchor": "middle", "font-family": MONO });
      /* arrow fake -> D */
      S("line", { x1: 592, y1: 230, x2: 668, y2: 230, stroke: C.dim, "stroke-width": 2.5 }, gA);
      S("polygon", { points: "668,224 682,230 668,236", fill: C.dim }, gA);
      /* D */
      S("rect", { x: 686, y: 190, width: 160, height: 80, rx: 10, fill: C.bg, stroke: C.blue, "stroke-width": 2.5 }, gA);
      TX(gA, 766, 224, "Discriminator", { "font-size": 16, fill: C.blue, "text-anchor": "middle", "font-weight": 700 });
      TX(gA, 766, 248, "the detective", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      /* verdict gauge */
      TX(gA, 766, 300, "P(real) = 0.3", { "font-size": 15, fill: C.blue, "text-anchor": "middle", "font-family": MONO, "font-weight": 700 });
      /* loop back */
      S("path", { d: "M 766 316 L 766 360 L 343 360 L 343 278", fill: "none", stroke: C.teal, "stroke-width": 2.5, "stroke-dasharray": "6 5" }, gA);
      S("polygon", { points: "337,278 343,264 349,278", fill: C.teal }, gA);
      TX(gA, 555, 350, "gradients: make fakes harder to catch", { "font-size": 14, fill: C.teal, "text-anchor": "middle" });
      var cnt = makeCounters(g, [
        { x: 180, label: "input: pure noise", c: C.purple },
        { x: 480, label: "forger's output", c: C.orange },
        { x: 780, label: "detective's verdict", c: C.blue }
      ]);
      cnt.set(["z", "G(z)", "0.3"]);
      return {
        update: function (t) {
          var p = ease(t);
          gA.setAttribute("opacity", clamp(p * 1.6, 0, 1));
        }
      };
    });
/* ---------- scene 2 — one round with toy numbers ---------- */
  step("Scene 2 — the same round with numbers. The detective gives real 0.8 and the fake 0.3: its own loss is 0.580, while the forger's non-saturating loss is 1.204 — huge precisely because it is losing, which keeps its gradients alive.",
    "A losing forger still gets strong gradients — that is why practice uses the non-saturating form.",
    function (g) {
      TX(g, 40, 128, "toy scores: real → 0.8,  fake → 0.3", { "font-size": 17, fill: C.ink, "font-weight": 700, "font-family": MONO });
      var gB = S("g", { opacity: 0 }, g);
      function gauge(y, label, val, col) {
        TX(gB, 60, y + 5, label, { "font-size": 15, fill: C.sub, "font-family": MONO });
        S("rect", { x: 220, y: y - 14, width: 300, height: 22, rx: 6, fill: C.grey, opacity: 0.5 }, gB);
        S("rect", { x: 220, y: y - 14, width: 300 * val, height: 22, rx: 6, fill: col }, gB);
        TX(gB, 536, y + 4, val.toFixed(1), { "font-size": 17, fill: col, "font-family": MONO, "font-weight": 700 });
      }
      gauge(180, "real  →", 0.8, C.teal);
      gauge(230, "fake  →", 0.3, C.orange);
      S("line", { x1: 60, y1: 268, x2: 900, y2: 268, stroke: C.line, "stroke-width": 1.5 }, gB);
      TX(gB, 60, 300, "detective's loss:  −[ln 0.8 + ln(1 − 0.3)] = 0.223 + 0.357", { "font-size": 15, fill: C.blue, "font-family": MONO });
      TX(gB, 60, 330, "forger's loss (practical):  −ln 0.3  = 1.204", { "font-size": 15, fill: C.orange, "font-family": MONO });
      TX(gB, 60, 360, "forger's loss (original):   −ln(1 − 0.3) = 0.357", { "font-size": 15, fill: C.dim, "font-family": MONO });
      var cnt = makeCounters(g, [
        { x: 180, label: "detective's loss", c: C.blue },
        { x: 480, label: "forger: non-saturating", c: C.orange },
        { x: 780, label: "forger: original", c: C.dim }
      ]);
      cnt.set(["0.580", "1.204", "0.357"]);
      return {
        update: function (t) {
          var p = ease(t);
          gB.setAttribute("opacity", clamp(p * 1.6, 0, 1));
        }
      };
    });

  /* ---------- scene 3 — the tug of war toward 0.5 ---------- */
  step("Scene 3 — training as a chase. Early on the detective dominates (0.9 real-detection, fakes scored 0.1); the forger catches up epoch by epoch; at equilibrium both sit at 0.5 and the detective is guessing at chance.",
    "You want the loser to catch up, not the winner to win harder — a runaway detective kills the game.",
    function (g) {
      TX(g, 40, 128, "scores through training", { "font-size": 17, fill: C.ink, "font-weight": 700 });
      var gC = S("g", { opacity: 0 }, g);
      function xv(e) { return 140 + e * 72; }
      function yv(p) { return 380 - p * 220; }
      var i;
      for (i = 0; i <= 4; i++) {
        S("line", { x1: 120, y1: yv(i / 4), x2: 880, y2: yv(i / 4), stroke: C.line, "stroke-width": 1 }, gC);
        TX(gC, 108, yv(i / 4) + 5, (i / 4).toFixed(2), { "font-size": 12, fill: C.dim, "text-anchor": "end", "font-family": MONO });
      }
      S("line", { x1: xv(0), y1: 140, x2: xv(0), y2: 386, stroke: C.line, "stroke-width": 1.5 }, gC);
      TX(gC, xv(0), 404, "epoch", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      TX(gC, xv(10), 404, "10", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      S("line", { x1: 120, y1: yv(0.5), x2: 880, y2: yv(0.5), stroke: C.purple, "stroke-width": 1.5, "stroke-dasharray": "7 6" }, gC);
      TX(gC, 876, yv(0.5) - 8, "equilibrium: 0.5 — chance", { "font-size": 13, fill: C.purple, "text-anchor": "end", "font-family": MONO });
      var dPts = [[0, 0.9], [2, 0.75], [4, 0.65], [6, 0.6], [8, 0.55], [10, 0.5]];
      var gPts = [[0, 0.1], [2, 0.2], [4, 0.3], [6, 0.4], [8, 0.45], [10, 0.5]];
      function poly(pts, col) {
        var s = "";
        for (var j = 0; j < pts.length; j++) s += xv(pts[j][0]) + "," + yv(pts[j][1]) + " ";
        S("polyline", { points: s, fill: "none", stroke: col, "stroke-width": 3 }, gC);
        for (var j = 0; j < pts.length; j++) S("circle", { cx: xv(pts[j][0]), cy: yv(pts[j][1]), r: 4, fill: col }, gC);
      }
      poly(dPts, C.blue);
      poly(gPts, C.orange);
      TX(gC, xv(0) + 8, yv(0.9) - 12, "detective: catches fakes", { "font-size": 14, fill: C.blue, "font-family": MONO });
      TX(gC, xv(1) + 8, yv(0.13) + 24, "forger: fools the detective", { "font-size": 14, fill: C.orange, "font-family": MONO });
      var cnt = makeCounters(g, [
        { x: 180, label: "detective at epoch 0", c: C.blue },
        { x: 480, label: "fake's score at epoch 0", c: C.orange },
        { x: 780, label: "equilibrium for both", c: C.purple }
      ]);
      cnt.set(["0.9", "0.1", "0.5"]);
      return {
        update: function (t) {
          var p = ease(t);
          gC.setAttribute("opacity", clamp(p * 1.6, 0, 1));
        }
      };
    });
/* ---------- scene 4 — mode collapse ---------- */
  step("Scene 4 — the failure mode: mode collapse. A healthy generator covers the whole distribution; a collapsed one finds one trick the detective can't catch and prints it forever. Every sample looks real — and they are all the same sample.",
    "Diversity is not a luxury: a GAN that collapsed still scores 'real' while teaching you nothing new.",
    function (g) {
      TX(g, 40, 128, "healthy coverage vs one trick", { "font-size": 17, fill: C.ink, "font-weight": 700 });
      var gD = S("g", { opacity: 0 }, g);
      var cols = [C.teal, C.blue, C.orange, C.purple, C.red, "#7dd3fc"];
      var i, j;
      TX(gD, 240, 158, "healthy generator", { "font-size": 15, fill: C.teal, "text-anchor": "middle", "font-family": MONO, "font-weight": 700 });
      for (i = 0; i < 16; i++) {
        var cx1 = 120 + (i % 4) * 80, cy1 = 185 + Math.floor(i / 4) * 48;
        S("rect", { x: cx1, y: cy1, width: 56, height: 38, rx: 6, fill: C.bg, stroke: C.line, "stroke-width": 1.5 }, gD);
        var kind = i % 3, col = cols[i % cols.length];
        if (kind === 0) S("circle", { cx: cx1 + 28, cy: cy1 + 19, r: 6 + (i % 4) * 2, fill: col }, gD);
        else if (kind === 1) S("rect", { x: cx1 + 16, y: cy1 + 9, width: 24, height: 20, rx: 3, fill: col }, gD);
        else S("polygon", { points: (cx1 + 28) + "," + (cy1 + 5) + " " + (cx1 + 42) + "," + (cy1 + 32) + " " + (cx1 + 14) + "," + (cy1 + 32), fill: col }, gD);
      }
      TX(gD, 720, 158, "mode collapse", { "font-size": 15, fill: C.red, "text-anchor": "middle", "font-family": MONO, "font-weight": 700 });
      for (i = 0; i < 16; i++) {
        var cx2 = 600 + (i % 4) * 80, cy2 = 185 + Math.floor(i / 4) * 48;
        S("rect", { x: cx2, y: cy2, width: 56, height: 38, rx: 6, fill: C.bg, stroke: C.line, "stroke-width": 1.5 }, gD);
        S("circle", { cx: cx2 + 28, cy: cy2 + 19, r: 10, fill: C.teal }, gD);
      }
      TX(gD, 240, 396, "many shapes, many colors — the data's range", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      TX(gD, 720, 396, "16 outputs, one identical trick", { "font-size": 14, fill: C.red, "text-anchor": "middle" });
      var cnt = makeCounters(g, [
        { x: 180, label: "healthy: variety", c: C.teal },
        { x: 480, label: "collapsed: variety", c: C.red },
        { x: 780, label: "detective still says…", c: C.blue }
      ]);
      cnt.set(["6 kinds", "1 kind", "'real'"]);
      return {
        update: function (t) {
          var p = ease(t);
          gD.setAttribute("opacity", clamp(p * 1.6, 0, 1));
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
    TX(svg, 40, 54, "GANs: the forger and the detective", { "font-size": 30, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Two networks in one game — each one gets better only by beating the other.", { "font-size": 17, fill: C.sub });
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