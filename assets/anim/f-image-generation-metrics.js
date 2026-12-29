/* Image generation metrics (FID, IS, CLIP score) — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/f-streaming-asr.js.
 * Usage: <script src="assets/anim/f-image-generation-metrics.js"></script>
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
  /* reveal helper: element starts appearing at e = s, fully on by s + 0.25 */
  function ap(e, s) { return clamp((e - s) * 4, 0, 1); }

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  /* ---------- shared pieces ---------- */
  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < defs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) {
    STEPS.push({ caption: caption, footer: footer, build: build });
  }

  /* arrow: line + triangular head; set(ox,oy,px,py) moves the tip to (px,py) */
  function makeArrow(parent, color, width) {
    var line = S("line", { stroke: color, "stroke-width": width, "stroke-linecap": "round" }, parent);
    var head = S("polygon", { fill: color }, parent);
    return {
      el: line,
      set: function (ox, oy, px, py) {
        line.setAttribute("x1", ox); line.setAttribute("y1", oy);
        line.setAttribute("x2", px); line.setAttribute("y2", py);
        var dx = px - ox, dy = py - oy, len = Math.sqrt(dx * dx + dy * dy) || 1;
        var ux = dx / len, uy = dy / len;
        var bx = px - 13 * ux, by = py - 13 * uy;
        var nx = -uy, ny = ux;
        head.setAttribute("points",
          px + "," + py + " " + (bx + 5.5 * nx) + "," + (by + 5.5 * ny) + " " +
          (bx - 5.5 * nx) + "," + (by - 5.5 * ny));
      }
    };
  }

  /* ============ scene 1 — two clouds of features ============ */
  step("Every metric first maps images to vectors: FID compares the two clouds of pooled features.",
    "toy set of 64 images per side, 2048 pooled Inception dimensions each",
    function (g) {
      var i;
      var note = TX(g, 480, 112, "images become vectors; the two clouds are what the score sees", { "font-size": 15, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var pG = S("g", { opacity: 0 }, g);
      S("rect", { x: 140, y: 140, width: 680, height: 240, rx: 10, fill: "none", stroke: C.line, "stroke-width": 1.5 }, pG);
      var rPts = [[-40, -20], [-10, -45], [20, -30], [45, -10], [30, 25], [0, 40], [-30, 30], [-50, 5], [10, 10], [50, 30]];
      var gPts = [[-90, -10], [-60, -30], [-20, -40], [20, -25], [60, -35], [90, -5], [70, 20], [30, 35], [-10, 30], [-50, 20], [0, 0], [40, 10]];
      for (i = 0; i < rPts.length; i++) S("circle", { cx: 360 + rPts[i][0], cy: 260 + rPts[i][1], r: 4, fill: C.teal, opacity: 0.85 }, pG);
      for (i = 0; i < gPts.length; i++) S("circle", { cx: 600 + gPts[i][0], cy: 240 + gPts[i][1], r: 4, fill: C.orange, opacity: 0.85 }, pG);
      var eG = S("g", { opacity: 0 }, g);
      S("ellipse", { cx: 360, cy: 260, rx: 70, ry: 70, fill: "none", stroke: C.teal, "stroke-width": 1.5, "stroke-dasharray": "5 5", opacity: 0.8 }, eG);
      S("ellipse", { cx: 600, cy: 240, rx: 130, ry: 45, fill: "none", stroke: C.orange, "stroke-width": 1.5, "stroke-dasharray": "5 5", opacity: 0.8 }, eG);
      var xG = S("g", { opacity: 0 }, g);
      S("line", { x1: 352, y1: 260, x2: 368, y2: 260, stroke: C.ink, "stroke-width": 2.5 }, xG);
      S("line", { x1: 360, y1: 252, x2: 360, y2: 268, stroke: C.ink, "stroke-width": 2.5 }, xG);
      S("line", { x1: 592, y1: 240, x2: 608, y2: 240, stroke: C.ink, "stroke-width": 2.5 }, xG);
      S("line", { x1: 600, y1: 232, x2: 600, y2: 248, stroke: C.ink, "stroke-width": 2.5 }, xG);
      var lG = S("g", { opacity: 0 }, g);
      S("rect", { x: 160, y: 338, width: 12, height: 12, rx: 3, fill: C.teal }, lG);
      TX(lG, 178, 348, "real cloud", { "font-size": 13, fill: C.sub });
      S("rect", { x: 160, y: 358, width: 12, height: 12, rx: 3, fill: C.orange }, lG);
      TX(lG, 178, 368, "generated cloud", { "font-size": 13, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "real images in set" },
        { x: 480, c: C.orange, label: "generated images in set" },
        { x: 760, c: C.purple, label: "Inception dims per image" }
      ]);
      ctr.set(["64", "64", "2048"]);
      function update(e) {
        note.setAttribute("opacity", ap(e, 0.02));
        pG.setAttribute("opacity", ap(e, 0.12));
        eG.setAttribute("opacity", ap(e, 0.34));
        xG.setAttribute("opacity", ap(e, 0.5));
        lG.setAttribute("opacity", ap(e, 0.66));
      }
      return { update: update };
    });

  /* ============ scene 2 — FID splits into mean gap and covariance gap ============ */
  step("FID adds two pieces: the squared distance between the means, plus a trace term for the covariance gap.",
    "toy features: real N(0, I), generated mean (0.5, 0) and diag(2, 0.5) covariances",
    function (g) {
      var i;
      var note = TX(g, 480, 112, "one Gaussian per set: the score lives in (mean, covariance) space", { "font-size": 15, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var aG = S("g", { opacity: 0 }, g);
      S("ellipse", { cx: 300, cy: 240, rx: 80, ry: 80, fill: "none", stroke: C.teal, "stroke-width": 2 }, aG);
      S("line", { x1: 292, y1: 240, x2: 308, y2: 240, stroke: C.teal, "stroke-width": 2.5 }, aG);
      S("line", { x1: 300, y1: 232, x2: 300, y2: 248, stroke: C.teal, "stroke-width": 2.5 }, aG);
      TX(aG, 300, 350, "real Gaussian", { "font-size": 14, fill: C.teal, "text-anchor": "middle" });
      var bG = S("g", { opacity: 0 }, g);
      S("ellipse", { cx: 640, cy: 240, rx: 140, ry: 40, fill: "none", stroke: C.orange, "stroke-width": 2 }, bG);
      S("line", { x1: 632, y1: 240, x2: 648, y2: 240, stroke: C.orange, "stroke-width": 2.5 }, bG);
      S("line", { x1: 640, y1: 232, x2: 640, y2: 248, stroke: C.orange, "stroke-width": 2.5 }, bG);
      TX(bG, 640, 310, "generated Gaussian", { "font-size": 14, fill: C.orange, "text-anchor": "middle" });
      var mG = S("g", { opacity: 0 }, g);
      var ar = makeArrow(mG, C.ink, 2);
      ar.set(316, 240, 622, 240);
      TX(mG, 470, 224, "mean term", { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
      var cG = S("g", { opacity: 0 }, g);
      TX(cG, 640, 340, "cov term: trace of the sqrt gap", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      TX(cG, 300, 380, "round blob = isotropic covariance", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "mean term: squared gap" },
        { x: 480, c: C.orange, label: "covariance trace term" },
        { x: 760, c: C.purple, label: "FID total" }
      ]);
      ctr.set(["0.25", "0.2574", "0.5074"]);
      function update(e) {
        note.setAttribute("opacity", ap(e, 0.02));
        aG.setAttribute("opacity", ap(e, 0.12));
        bG.setAttribute("opacity", ap(e, 0.26));
        mG.setAttribute("opacity", ap(e, 0.44));
        cG.setAttribute("opacity", ap(e, 0.62));
      }
      return { update: update };
    });

  /* ============ scene 3 — IS: sharp posteriors, far from the marginal ============ */
  step("Inception score: average KL between each image's class posterior and the set marginal, then exponentiate.",
    "toy: 3 images over 2 classes; marginals (0.5, 0.5); KLs 0.6931, 0, 0.6931",
    function (g) {
      var i;
      var note = TX(g, 480, 112, "confident rows far from the grey marginal row push the score up", { "font-size": 15, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var X0 = 300, SC = 400;
      var rows = [
        { y: 170, p: [1, 0], lab: "img 1", kl: "KL 0.6931" },
        { y: 240, p: [0.5, 0.5], lab: "img 2", kl: "KL 0" },
        { y: 310, p: [0, 1], lab: "img 3", kl: "KL 0.6931" }
      ];
      var bG = S("g", { opacity: 0 }, g);
      for (i = 0; i < rows.length; i++) {
        var r = rows[i];
        TX(bG, X0 - 12, r.y + 16, r.lab, { "font-size": 14, fill: C.sub, "text-anchor": "end" });
        var x = X0;
        for (var k = 0; k < 2; k++) {
          var w = r.p[k] * SC;
          if (w > 0) {
            S("rect", { x: x, y: r.y, width: w, height: 24, rx: 3, fill: k === 0 ? C.teal : C.blue, opacity: 0.85 }, bG);
            x += w;
          }
        }
        TX(bG, x + 12, r.y + 17, r.kl, { "font-size": 13, fill: C.ink });
      }
      var mG = S("g", { opacity: 0 }, g);
      TX(mG, X0 - 12, 136, "marginal", { "font-size": 14, fill: C.dim, "text-anchor": "end" });
      S("rect", { x: X0, y: 120, width: 0.5 * SC, height: 24, rx: 3, fill: C.grey }, mG);
      S("rect", { x: X0 + 0.5 * SC, y: 120, width: 0.5 * SC, height: 24, rx: 3, fill: C.grey, opacity: 0.6 }, mG);
      TX(mG, X0 + SC + 12, 137, "(0.5, 0.5)", { "font-size": 13, fill: C.dim });
      var lG = S("g", { opacity: 0 }, g);
      S("rect", { x: 620, y: 352, width: 12, height: 12, rx: 3, fill: C.teal }, lG);
      TX(lG, 638, 362, "class A share", { "font-size": 13, fill: C.sub });
      S("rect", { x: 620, y: 372, width: 12, height: 12, rx: 3, fill: C.blue }, lG);
      TX(lG, 638, 382, "class B share", { "font-size": 13, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 320, c: C.blue, label: "mean KL over images" },
        { x: 640, c: C.purple, label: "Inception score = exp of it" }
      ]);
      ctr.set(["0.4621", "1.5874"]);
      function update(e) {
        note.setAttribute("opacity", ap(e, 0.02));
        bG.setAttribute("opacity", ap(e, 0.14));
        mG.setAttribute("opacity", ap(e, 0.4));
        lG.setAttribute("opacity", ap(e, 0.62));
      }
      return { update: update };
    });

  /* ============ scene 4 — CLIP score: mean cosine per pair ============ */
  step("CLIP score: one cosine between image and caption embeddings per pair, then the mean over pairs.",
    "toy pairs with cosines 0.8, 0.6 and 0.9; the set score is their mean",
    function (g) {
      var note = TX(g, 480, 112, "S_CLIP = (0.8 + 0.6 + 0.9) / 3", { "font-size": 16, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var axG = S("g", { opacity: 0 }, g);
      S("line", { x1: 300, y1: 380, x2: 780, y2: 380, stroke: C.line, "stroke-width": 1.5 }, axG);
      S("line", { x1: 300, y1: 160, x2: 300, y2: 380, stroke: C.line, "stroke-width": 1.5 }, axG);
      TX(axG, 292, 384, "0", { "font-size": 12, fill: C.dim, "text-anchor": "end" });
      TX(axG, 292, 184, "1", { "font-size": 12, fill: C.dim, "text-anchor": "end" });
      var vals = [0.8, 0.6, 0.9], xs = [340, 500, 660];
      var bG = S("g", { opacity: 0 }, g);
      for (var i = 0; i < 3; i++) {
        var h = 200 * vals[i];
        S("rect", { x: xs[i], y: 380 - h, width: 80, height: h, rx: 4, fill: C.blue, opacity: 0.8 }, bG);
        TX(bG, xs[i] + 40, 380 - h - 10, String(vals[i]), { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
        TX(bG, xs[i] + 40, 402, "pair " + (i + 1), { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      }
      var mG = S("g", { opacity: 0 }, g);
      var ym = 380 - 200 * 0.7667;
      S("line", { x1: 300, y1: ym, x2: 760, y2: ym, stroke: C.teal, "stroke-width": 1.5, "stroke-dasharray": "6 5" }, mG);
      TX(mG, 768, ym + 5, "mean", { "font-size": 13, fill: C.teal });
      var ctr = makeCounters(g, [
        { x: 480, c: C.purple, label: "S_CLIP for the toy set" }
      ]);
      ctr.set(["0.7667"]);
      function update(e) {
        note.setAttribute("opacity", ap(e, 0.02));
        axG.setAttribute("opacity", ap(e, 0.1));
        bG.setAttribute("opacity", ap(e, 0.24));
        mG.setAttribute("opacity", ap(e, 0.56));
      }
      return { update: update };
    });

  var DUR = 2600, HOLD = 500; /* ms per step, pause between steps */

  /* ---------- mount ---------- */
  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Image metrics: FID, IS, CLIP score", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Toy sets: 64 images, 2048-dim features; FID 0.5074; IS 1.5874; CLIP score 0.7667.", { "font-size": 17, fill: C.sub });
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