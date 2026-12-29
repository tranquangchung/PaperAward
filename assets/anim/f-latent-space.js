/* Latent spaces & latent diffusion — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/f-image-generation-metrics.js.
 * Usage: <script src="assets/anim/f-latent-space.js"></script>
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

  /* n x n grid of cells; op(i,j) returns per-cell opacity */
  function grid(parent, x0, y0, n, cell, gap, color, op) {
    var g = S("g", {}, parent), i, j;
    for (i = 0; i < n; i++) {
      for (j = 0; j < n; j++) {
        S("rect", {
          x: x0 + i * (cell + gap), y: y0 + j * (cell + gap),
          width: cell, height: cell, rx: 2, fill: color, opacity: op(i, j)
        }, g);
      }
    }
    return g;
  }
  function hashOp(i, j) { return 0.3 + 0.7 * (((i * 73 + j * 151 + 11) % 10) / 10); }

  /* ============ scene 1 — compress, then expand ============ */
  step("An encoder squeezes an image into a tiny code; the decoder expands the code back.",
    "shrink first, do the work small, expand once",
    function (g) {
      var note = TX(g, 480, 112, "everything downstream only ever sees the small code", { "font-size": 15, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var pG = S("g", { opacity: 0 }, g);
      grid(pG, 120, 160, 8, 12, 2, C.teal, hashOp);
      TX(pG, 176, 300, "pixels", { "font-size": 14, fill: C.teal, "text-anchor": "middle" });
      var lG = S("g", { opacity: 0 }, g);
      grid(lG, 330, 180, 4, 16, 4, C.purple, hashOp);
      TX(lG, 370, 300, "code z", { "font-size": 14, fill: C.purple, "text-anchor": "middle" });
      var rG = S("g", { opacity: 0 }, g);
      grid(rG, 560, 160, 8, 12, 2, C.orange, function (i, j) { return hashOp(i + 3, j + 5); });
      TX(rG, 616, 300, "pixels again", { "font-size": 14, fill: C.orange, "text-anchor": "middle" });
      var aG = S("g", { opacity: 0 }, g);
      var a1 = makeArrow(aG, C.dim, 3);
      a1.set(252, 216, 312, 216);
      var a2 = makeArrow(aG, C.dim, 3);
      a2.set(430, 216, 540, 216);
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "image values" },
        { x: 480, c: C.purple, label: "latent values" },
        { x: 760, c: C.orange, label: "compression" }
      ]);
      ctr.set(["192", "32", "6x"]);
      function update(e) {
        note.setAttribute("opacity", ap(e, 0.02));
        pG.setAttribute("opacity", ap(e, 0.12));
        aG.setAttribute("opacity", ap(e, 0.3));
        lG.setAttribute("opacity", ap(e, 0.42));
        rG.setAttribute("opacity", ap(e, 0.62));
      }
      return { update: update };
    });

  /* ============ scene 2 — noising the code ============ */
  step("Forward diffusion on the latent: scale the clean code down, mix in noise, keep the sum.",
    "the same recipe as pixel diffusion, on a 16-cell board",
    function (g) {
      var note = TX(g, 480, 112, "a stacked bar shows signal plus noise making the noised code", { "font-size": 15, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      /* bar: x 240, y 230, h 40; scale 300 px per unit */
      var sG = S("g", { opacity: 0 }, g);
      S("rect", { x: 240, y: 230, width: 232, height: 40, fill: C.teal, opacity: 0.85 }, sG);
      var nG = S("g", { opacity: 0 }, g);
      S("rect", { x: 472, y: 230, width: 95, height: 40, fill: C.orange, opacity: 0.85 }, nG);
      var tG = S("g", { opacity: 0 }, g);
      TX(tG, 356, 214, "signal:  z0 scaled by the schedule", { "font-size": 14, fill: C.teal, "text-anchor": "middle" });
      TX(tG, 520, 300, "noise", { "font-size": 14, fill: C.orange, "text-anchor": "middle" });
      var bG = S("g", { opacity: 0 }, g);
      S("line", { x1: 240, y1: 288, x2: 567, y2: 288, stroke: C.purple, "stroke-width": 2 }, bG);
      S("line", { x1: 240, y1: 282, x2: 240, y2: 294, stroke: C.purple, "stroke-width": 2 }, bG);
      S("line", { x1: 567, y1: 282, x2: 567, y2: 294, stroke: C.purple, "stroke-width": 2 }, bG);
      TX(bG, 404, 320, "noised code z_t", { "font-size": 14, fill: C.purple, "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 220, c: C.teal, label: "signal part" },
        { x: 480, c: C.orange, label: "noise part" },
        { x: 740, c: C.purple, label: "noised latent z_t" }
      ]);
      ctr.set(["0.7746", "0.3162", "1.0908"]);
      function update(e) {
        note.setAttribute("opacity", ap(e, 0.02));
        sG.setAttribute("opacity", ap(e, 0.14));
        nG.setAttribute("opacity", ap(e, 0.34));
        tG.setAttribute("opacity", ap(e, 0.5));
        bG.setAttribute("opacity", ap(e, 0.66));
      }
      return { update: update };
    });

  /* ============ scene 3 — reverse chain, then one decode ============ */
  step("Generation walks the code backwards from noise, then decodes exactly once.",
    "all the steps happen on 16 cells, not on pixels",
    function (g) {
      var note = TX(g, 480, 112, "the expensive chain lives in the code; pixels appear once", { "font-size": 15, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var tG = S("g", { opacity: 0 }, g);
      grid(tG, 140, 180, 4, 16, 4, C.grey, hashOp);
      TX(tG, 170, 290, "z_T", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      var mG = S("g", { opacity: 0 }, g);
      grid(mG, 310, 180, 4, 16, 4, C.purple, function (i, j) { return 0.25 + 0.75 * hashOp(i, j); });
      TX(mG, 340, 290, "z_0", { "font-size": 15, fill: C.purple, "text-anchor": "middle" });
      var iG = S("g", { opacity: 0 }, g);
      grid(iG, 480, 160, 8, 12, 2, C.orange, hashOp);
      TX(iG, 528, 300, "x-hat", { "font-size": 15, fill: C.orange, "text-anchor": "middle" });
      var aG = S("g", { opacity: 0 }, g);
      var a1 = makeArrow(aG, C.dim, 3);
      a1.set(250, 216, 292, 216);
      TX(aG, 271, 190, "denoise", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      var a2 = makeArrow(aG, C.dim, 3);
      a2.set(410, 216, 462, 216);
      TX(aG, 436, 190, "decode", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 240, c: C.purple, label: "reverse steps in latent" },
        { x: 520, c: C.orange, label: "decode passes" },
        { x: 780, c: C.teal, label: "latent cells" }
      ]);
      ctr.set(["50", "1", "16"]);
      function update(e) {
        note.setAttribute("opacity", ap(e, 0.02));
        tG.setAttribute("opacity", ap(e, 0.14));
        aG.setAttribute("opacity", ap(e, 0.32));
        mG.setAttribute("opacity", ap(e, 0.44));
        iG.setAttribute("opacity", ap(e, 0.64));
      }
      return { update: update };
    });

  /* ============ scene 4 — the regularizer keeps codes near the prior ============ */
  step("The KL penalty pulls encoded codes toward a tidy prior blob, so sampling stays on-manifold.",
    "untidy codes leave holes; the penalty closes them",
    function (g) {
      var note = TX(g, 480, 112, "two views of one toy code dimension pair (mean, spread)", { "font-size": 15, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var pG = S("g", { opacity: 0 }, g);
      S("line", { x1: 240, y1: 240, x2: 560, y2: 240, stroke: C.line, "stroke-width": 1 }, pG);
      S("line", { x1: 400, y1: 120, x2: 400, y2: 360, stroke: C.line, "stroke-width": 1 }, pG);
      S("circle", { cx: 400, cy: 240, r: 55, fill: "none", stroke: C.teal, "stroke-width": 2, "stroke-dasharray": "6 6" }, pG);
      TX(pG, 400, 320, "prior N(0, I)", { "font-size": 14, fill: C.teal, "text-anchor": "middle" });
      var eG = S("g", { opacity: 0 }, g);
      var pts = [[520, 160], [560, 260], [500, 340], [300, 350], [250, 250], [290, 150]];
      var i;
      for (i = 0; i < pts.length; i++) {
        S("circle", { cx: pts[i][0], cy: pts[i][1], r: 6, fill: C.orange }, eG);
        var dx = 400 - pts[i][0], dy = 240 - pts[i][1];
        var len = Math.sqrt(dx * dx + dy * dy) || 1;
        var ar = makeArrow(eG, C.red, 2);
        ar.set(pts[i][0] + 10 * dx / len, pts[i][1] + 10 * dy / len,
          pts[i][0] + 42 * dx / len, pts[i][1] + 42 * dy / len);
      }
      TX(eG, 620, 150, "encoded codes", { "font-size": 14, fill: C.orange });
      var kG = S("g", { opacity: 0 }, g);
      S("rect", { x: 620, y: 180, width: 260, height: 120, rx: 10, fill: "none", stroke: C.line, "stroke-width": 1.5 }, kG);
      TX(kG, 750, 214, "one dim pays", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      TX(kG, 750, 246, "off-center mean", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      TX(kG, 750, 274, "wrong spread", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 240, c: C.red, label: "KL paid per dim" },
        { x: 500, c: C.orange, label: "mean of one dim" },
        { x: 760, c: C.blue, label: "spread of one dim" }
      ]);
      ctr.set(["0.3445", "0.5", "1.5"]);
      function update(e) {
        note.setAttribute("opacity", ap(e, 0.02));
        pG.setAttribute("opacity", ap(e, 0.14));
        eG.setAttribute("opacity", ap(e, 0.34));
        kG.setAttribute("opacity", ap(e, 0.6));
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
    TX(svg, 40, 54, "Latent spaces: diffuse the code", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Toy: 8x8x3 image to 4x4x2 latent (6x); z_t = 1.0908; KL 0.3445 per dim; one decode per sample.", { "font-size": 17, fill: C.sub });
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
    var bPrev = btn("\u25C0 Prev", "pwa-nav", "Previous step");
    var bPlay = btn("Pause", "pwa-play", "Play / pause");
    var bNext = btn("Next \u25B6", "pwa-nav", "Next step");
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