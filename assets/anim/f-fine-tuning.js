/* Pre-training & fine-tuning — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/f-attention.js.
 * Usage: <script src="assets/anim/f-fine-tuning.js"></script>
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

  /* ---------- scene 1 — the two stages, and where the parameters live ---------- */
  step("Scene 1 — stage one is expensive but the data is free: 12M-parameter backbone trained on millions of unlabeled examples. Stage two is cheap: a 2,000-parameter head on 1,000 labeled examples, backbone adapted gently.",
    "Most of the model is already trained before your task labels ever appear.",
    function (g) {
      TX(g, 40, 128, "stage 1: pre-train", { "font-size": 16, fill: C.blue, "font-weight": 700, "font-family": MONO });
      TX(g, 500, 128, "stage 2: fine-tune", { "font-size": 16, fill: C.teal, "font-weight": 700, "font-family": MONO });
      var gA = S("g", { opacity: 0 }, g), gB = S("g", { opacity: 0 }, g);
      /* stage 1: unlabeled data pile + backbone */
      var i;
      for (i = 0; i < 60; i++) {
        S("circle", { cx: 60 + (i % 10) * 22, cy: 165 + Math.floor(i / 10) * 20, r: 4, fill: C.grey }, gA);
      }
      TX(gA, 160, 305, "millions unlabeled", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      S("line", { x1: 300, y1: 225, x2: 340, y2: 225, stroke: C.dim, "stroke-width": 2 }, gA);
      S("polygon", { points: "340,219 354,225 340,231", fill: C.dim }, gA);
      S("rect", { x: 362, y: 160, width: 60, height: 130, rx: 8, fill: C.bg, stroke: C.blue, "stroke-width": 2.5 }, gA);
      for (i = 0; i < 4; i++) S("rect", { x: 370, y: 170 + i * 30, width: 44, height: 20, rx: 4, fill: C.blue, opacity: 0.75 }, gA);
      TX(gA, 392, 310, "backbone", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      TX(gA, 392, 328, "12,000,000 params", { "font-size": 13, fill: C.blue, "text-anchor": "middle", "font-family": MONO });
      /* stage 2: same backbone (teal = pre-trained) + tiny head + labels */
      for (i = 0; i < 10; i++) S("circle", { cx: 460 + i * 11, cy: 165, r: 4, fill: C.orange }, gB);
      TX(gB, 515, 192, "1,000 labeled", { "font-size": 13, fill: C.orange, "text-anchor": "middle" });
      S("line", { x1: 522, y1: 225, x2: 560, y2: 225, stroke: C.dim, "stroke-width": 2 }, gB);
      S("polygon", { points: "560,219 574,225 560,231", fill: C.dim }, gB);
      S("rect", { x: 582, y: 160, width: 60, height: 130, rx: 8, fill: C.bg, stroke: C.teal, "stroke-width": 2.5 }, gB);
      for (i = 0; i < 4; i++) S("rect", { x: 590, y: 170 + i * 30, width: 44, height: 20, rx: 4, fill: C.teal, opacity: 0.75 }, gB);
      S("rect", { x: 660, y: 205, width: 26, height: 40, rx: 5, fill: C.orange }, gB);
      TX(gB, 700, 212, "head", { "font-size": 13, fill: C.orange, "text-anchor": "start" });
      TX(gB, 700, 232, "2,000", { "font-size": 13, fill: C.orange, "text-anchor": "start", "font-family": MONO });
      TX(gB, 700, 250, "params", { "font-size": 13, fill: C.orange, "text-anchor": "start" });
      S("line", { x1: 648, y1: 225, x2: 656, y2: 225, stroke: C.sub, "stroke-width": 2 }, gB);
      TX(gB, 730, 330, "backbone kept, head new, train gently:", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      TX(gB, 730, 352, "freeze it all and only 0.0167% of parameters move.", { "font-size": 14, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      var cnt = makeCounters(g, [
        { x: 180, label: "backbone params", c: C.blue },
        { x: 480, label: "head params", c: C.orange },
        { x: 780, label: "share trained if frozen", c: C.teal, fs: 34 }
      ]);
      cnt.set(["12M", "2,000", "0.0167%"]);
      return {
        update: function (t) {
          var p = ease(t);
          gA.setAttribute("opacity", clamp(p * 2, 0, 1));
          gB.setAttribute("opacity", clamp(p * 2 - 0.8, 0, 1));
        }
      };
    });
/* ---------- scene 2 — the label budget: 10x less annotation ---------- */
  step("Scene 2 — where the saving shows up: labels. A from-scratch model of the same accuracy wanted ~10,000 labeled examples; the fine-tuned recipe needed ~1,000. Each dot below is 100 labels.",
    "Labels are the scarce resource — pre-training moves the cost from labels to unlabeled compute.",
    function (g) {
      TX(g, 40, 128, "labels needed for the same accuracy", { "font-size": 17, fill: C.ink, "font-weight": 700 });
      var gD = S("g", { opacity: 0 }, g);
      var i, j;
      TX(gD, 60, 172, "from scratch:", { "font-size": 15, fill: C.red, "font-family": MONO });
      for (i = 0; i < 100; i++) {
        S("circle", { cx: 250 + (i % 10) * 24, cy: 158 + Math.floor(i / 10) * 17, r: 6, fill: C.red, opacity: 0.85 }, gD);
      }
      TX(gD, 250 + 4 * 24, 344, "10,000 labels (each dot = 100)", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      TX(gD, 60, 380, "fine-tuned:", { "font-size": 15, fill: C.teal, "font-family": MONO });
      for (i = 0; i < 10; i++) S("circle", { cx: 250 + i * 24, cy: 376, r: 6, fill: C.teal }, gD);
      TX(gD, 250 + 9 * 24 + 16, 381, "1,000 labels", { "font-size": 14, fill: C.sub, "text-anchor": "start" });
      S("rect", { x: 600, y: 180, width: 260, height: 90, rx: 12, fill: C.bg, stroke: C.teal, "stroke-width": 2 }, gD);
      TX(gD, 730, 218, "10× less", { "font-size": 26, fill: C.teal, "text-anchor": "middle", "font-weight": 800 });
      TX(gD, 730, 248, "annotation work", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      var cnt = makeCounters(g, [
        { x: 180, label: "from scratch", c: C.red },
        { x: 480, label: "fine-tuned", c: C.teal },
        { x: 780, label: "label saving", c: C.orange }
      ]);
      cnt.set(["10,000", "1,000", "10×"]);
      return {
        update: function (t) {
          var p = ease(t);
          gD.setAttribute("opacity", clamp(p * 1.6, 0, 1));
        }
      };
    });

  /* ---------- scene 3 — freeze, gentle, or too hard ---------- */
  step("Scene 3 — three ways to run stage two. Freeze the backbone: nothing moves but the head (0.0167% updated). Adapt everything with a small learning rate. Or crank the rate up and watch catastrophic forgetting erase the pre-trained knowledge.",
    "The pre-trained weights are the asset — stage two should spend them gently, not blow them up.",
    function (g) {
      TX(g, 40, 128, "how hard should stage two push?", { "font-size": 17, fill: C.ink, "font-weight": 700 });
      var gC = S("g", { opacity: 0 }, g);
      function model(x, backCol, headCol, name) {
        var i;
        for (i = 0; i < 4; i++) {
          S("rect", { x: x, y: 160 + i * 42, width: 110, height: 32, rx: 5, fill: C.bg, stroke: backCol, "stroke-width": 2 }, gC);
          S("rect", { x: x + 8, y: 166 + i * 42, width: 94, height: 20, rx: 4, fill: backCol, opacity: backCol === C.grey ? 0.35 : 0.75 }, gC);
        }
        S("rect", { x: x + 25, y: 340, width: 60, height: 30, rx: 5, fill: headCol }, gC);
        TX(gC, x + 55, 392, name, { "font-size": 14, fill: C.sub, "text-anchor": "middle", "font-family": MONO });
      }
      model(80, C.grey, C.orange, "frozen");
      model(400, C.teal, C.orange, "gentle");
      model(688, C.red, C.orange, "too hard");
      TX(gC, 210, 178, "Δθ = 0", { "font-size": 14, fill: C.dim, "font-family": MONO });
      TX(gC, 210, 200, "only the head", { "font-size": 13, fill: C.dim });
      TX(gC, 210, 220, "trains", { "font-size": 13, fill: C.dim });
      TX(gC, 530, 178, "small lr,", { "font-size": 14, fill: C.teal, "font-family": MONO });
      TX(gC, 530, 200, "few epochs,", { "font-size": 14, fill: C.teal, "font-family": MONO });
      TX(gC, 530, 220, "knowledge kept", { "font-size": 13, fill: C.dim });
      S("polyline", { points: "672,170 684,186 672,202 684,218 672,234", fill: "none", stroke: C.red, "stroke-width": 2.5 }, gC);
      TX(gC, 822, 178, "forgetting:", { "font-size": 14, fill: C.red, "font-family": MONO });
      TX(gC, 822, 200, "grammar & syntax", { "font-size": 13, fill: C.dim });
      TX(gC, 822, 220, "erased fast", { "font-size": 13, fill: C.dim });
      var cnt = makeCounters(g, [
        { x: 180, label: "frozen: share updated", c: C.blue, fs: 34 },
        { x: 480, label: "gentle: safe default", c: C.teal },
        { x: 780, label: "too-hard: outcome", c: C.red }
      ]);
      cnt.set(["0.0167%", "keep", "forget!"]);
      return {
        update: function (t) {
          var p = ease(t);
          gC.setAttribute("opacity", clamp(p * 1.6, 0, 1));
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
    TX(svg, 40, 54, "Pre-training & fine-tuning", { "font-size": 30, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Spend once on millions of free unlabeled examples — then spend almost nothing to adapt.", { "font-size": 17, fill: C.sub });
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