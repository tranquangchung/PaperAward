/* Normalizing flows & flow matching — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/f-image-generation-metrics.js.
 * Usage: <script src="assets/anim/f-flow-matching.js"></script>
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

  /* ============ scene 1 — the straight probability path ============ */
  step("The straight probability path: a point travels from noise to data as t runs 0 to 1.",
    "one noise point, one data point, a straight line between them",
    function (g) {
      var note = TX(g, 480, 112, "x_t slides linearly: halfway between noise and data at time t", { "font-size": 15, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      /* axis: value -1 (px 160) .. 4 (px 800), 128 px per unit, y = 260 */
      var ax = S("g", { opacity: 0 }, g);
      S("line", { x1: 160, y1: 260, x2: 800, y2: 260, stroke: C.line, "stroke-width": 2 }, ax);
      S("line", { x1: 160, y1: 252, x2: 160, y2: 268, stroke: C.dim, "stroke-width": 2 }, ax);
      S("line", { x1: 800, y1: 252, x2: 800, y2: 268, stroke: C.dim, "stroke-width": 2 }, ax);
      TX(ax, 160, 228, "noise", { "font-size": 15, fill: C.teal, "text-anchor": "middle" });
      TX(ax, 800, 228, "data", { "font-size": 15, fill: C.orange, "text-anchor": "middle" });
      TX(ax, 160, 296, "t = 0", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      TX(ax, 800, 296, "t = 1", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      /* ghost target marker at t = 0.3 (px 544) */
      var gh = S("g", { opacity: 0 }, g);
      S("circle", { cx: 544, cy: 260, r: 9, fill: "none", stroke: C.purple, "stroke-width": 2.5 }, gh);
      TX(gh, 544, 330, "x_t when t = 0.3", { "font-size": 14, fill: C.purple, "text-anchor": "middle" });
      /* trail + moving dot */
      var mv = S("g", { opacity: 0 }, g);
      var trail = S("line", { x1: 160, y1: 260, x2: 160, y2: 260, stroke: C.purple, "stroke-width": 3, "stroke-linecap": "round", opacity: 0.8 }, mv);
      var dot = S("circle", { cx: 160, cy: 260, r: 8, fill: C.purple }, mv);
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "start: noise x0" },
        { x: 480, c: C.purple, label: "path point x_t" },
        { x: 760, c: C.orange, label: "end: data x1" }
      ]);
      ctr.set(["-1", "0.5", "4"]);
      function update(e) {
        note.setAttribute("opacity", ap(e, 0.02));
        ax.setAttribute("opacity", ap(e, 0.12));
        var p = 160 + 384 * ease(clamp(e * 1.25, 0, 1));
        trail.setAttribute("x2", p);
        dot.setAttribute("cx", p);
        mv.setAttribute("opacity", ap(e, 0.3));
        gh.setAttribute("opacity", ap(e, 0.7));
      }
      return { update: update };
    });

  /* ============ scene 2 — training is plain regression ============ */
  step("Training is regression: at each path point the network must guess the constant target velocity.",
    "the network only ever sees one point and one time",
    function (g) {
      var note = TX(g, 480, 112, "one query per training step: how fast is the path moving here?", { "font-size": 15, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      /* target arrow: y = 190, x 200 -> 500 (60 px per unit) */
      var tG = S("g", { opacity: 0 }, g);
      var aT = makeArrow(tG, C.teal, 5);
      aT.set(200, 190, 500, 190);
      TX(tG, 200, 160, "target velocity u = x1 - x0", { "font-size": 15, fill: C.teal });
      /* prediction arrow: y = 290, x 200 -> 476 */
      var pG = S("g", { opacity: 0 }, g);
      var aP = makeArrow(pG, C.blue, 5);
      aP.set(200, 290, 476, 290);
      TX(pG, 200, 340, "prediction v at t = 0.3", { "font-size": 15, fill: C.blue });
      /* gap marker */
      var gapG = S("g", { opacity: 0 }, g);
      S("line", { x1: 500, y1: 200, x2: 500, y2: 280, stroke: C.red, "stroke-width": 2, "stroke-dasharray": "5 5" }, gapG);
      S("line", { x1: 476, y1: 240, x2: 500, y2: 240, stroke: C.red, "stroke-width": 2 }, gapG);
      TX(gapG, 512, 245, "gap 0.4", { "font-size": 14, fill: C.red });
      var ctr = makeCounters(g, [
        { x: 240, c: C.teal, label: "target u" },
        { x: 480, c: C.blue, label: "prediction v" },
        { x: 740, c: C.red, label: "loss (v - u)\u00B2" }
      ]);
      ctr.set(["5.0", "4.6", "0.16"]);
      function update(e) {
        note.setAttribute("opacity", ap(e, 0.02));
        tG.setAttribute("opacity", ap(e, 0.12));
        pG.setAttribute("opacity", ap(e, 0.34));
        gapG.setAttribute("opacity", ap(e, 0.58));
      }
      return { update: update };
    });

  /* ============ scene 3 — sampling is Euler integration ============ */
  step("Sampling is ODE integration: fixed steps along the learned velocity carry noise onto data.",
    "fixed step, constant velocity: this toy flow is exact",
    function (g) {
      var note = TX(g, 480, 112, "generation = walking the velocity field in equal steps h", { "font-size": 15, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      /* axis: z -1 (px 200) .. 4 (px 760), 112 px per unit, y = 260 */
      var ax = S("g", { opacity: 0 }, g);
      S("line", { x1: 200, y1: 260, x2: 760, y2: 260, stroke: C.line, "stroke-width": 2 }, ax);
      TX(ax, 200, 340, "t = 0", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      TX(ax, 760, 340, "t = 1", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      /* points: z0 = 200, z1 = 368, z2 = 760 */
      var pG = S("g", { opacity: 0 }, g);
      S("circle", { cx: 200, cy: 260, r: 8, fill: C.teal }, pG);
      TX(pG, 200, 228, "z0", { "font-size": 15, fill: C.teal, "text-anchor": "middle" });
      S("circle", { cx: 368, cy: 260, r: 8, fill: C.blue }, pG);
      TX(pG, 368, 228, "z1", { "font-size": 15, fill: C.blue, "text-anchor": "middle" });
      S("circle", { cx: 760, cy: 260, r: 8, fill: C.orange }, pG);
      TX(pG, 760, 228, "z2", { "font-size": 15, fill: C.orange, "text-anchor": "middle" });
      /* step arrows + labels */
      var sG = S("g", { opacity: 0 }, g);
      var a1 = makeArrow(sG, C.purple, 4);
      a1.set(212, 260, 356, 260);
      var a2 = makeArrow(sG, C.purple, 4);
      a2.set(380, 260, 748, 260);
      TX(sG, 284, 300, "+h\u00B7v = +2.5", { "font-size": 14, fill: C.purple, "text-anchor": "middle" });
      TX(sG, 564, 300, "+h\u00B7v = +2.5", { "font-size": 14, fill: C.purple, "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 240, c: C.teal, label: "start (noise)" },
        { x: 480, c: C.orange, label: "after two steps" },
        { x: 740, c: C.purple, label: "step size h" }
      ]);
      ctr.set(["-1", "4.0", "0.5"]);
      function update(e) {
        note.setAttribute("opacity", ap(e, 0.02));
        ax.setAttribute("opacity", ap(e, 0.12));
        pG.setAttribute("opacity", ap(e, 0.3));
        sG.setAttribute("opacity", ap(e, 0.52));
      }
      return { update: update };
    });

  /* ============ scene 4 — change of variables for an affine flow ============ */
  step("An affine flow stretches space by a constant factor; the Jacobian determinant stretches density back.",
    "one stretch by 2 turns one Gaussian into the other",
    function (g) {
      var i, v, px, py, d = "";
      var note = TX(g, 480, 112, "density at x = density at its image z = f(x), times the local stretch", { "font-size": 15, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var ax = S("g", { opacity: 0 }, g);
      S("line", { x1: 120, y1: 330, x2: 840, y2: 330, stroke: C.line, "stroke-width": 2 }, ax);
      /* base N(0,1): py = 330 - 110 exp(-v^2/2); pushed N(0,4): 330 - 55 exp(-v^2/8) */
      function curvePath(scale, width) {
        var s = "";
        for (i = 0; i <= 80; i++) {
          v = -4 + i * 0.1;
          px = 480 + 90 * v;
          py = 330 - scale * Math.exp(-(v * v) / (2 * width * width));
          s += (i === 0 ? "M" : "L") + px.toFixed(1) + " " + py.toFixed(1) + " ";
        }
        return s;
      }
      var bG = S("g", { opacity: 0 }, g);
      S("path", { d: curvePath(110, 1), fill: "none", stroke: C.teal, "stroke-width": 3 }, bG);
      var oG = S("g", { opacity: 0 }, g);
      S("path", { d: curvePath(55, 2), fill: "none", stroke: C.orange, "stroke-width": 3 }, oG);
      /* dashed markers: teal at x = 1 (up to base curve), orange at x = 2 (up to pushed) */
      var dG = S("g", { opacity: 0 }, g);
      S("line", { x1: 570, y1: 330, x2: 570, y2: 263, stroke: C.teal, "stroke-width": 2, "stroke-dasharray": "5 5" }, dG);
      TX(dG, 570, 248, "x = 1", { "font-size": 14, fill: C.teal, "text-anchor": "middle" });
      var oG2 = S("g", { opacity: 0 }, g);
      S("line", { x1: 660, y1: 330, x2: 660, y2: 297, stroke: C.orange, "stroke-width": 2, "stroke-dasharray": "5 5" }, oG2);
      /* legend */
      var lG = S("g", { opacity: 0 }, g);
      S("rect", { x: 140, y: 356, width: 12, height: 12, rx: 3, fill: C.teal }, lG);
      TX(lG, 158, 366, "base N(0,1)", { "font-size": 13, fill: C.sub });
      S("rect", { x: 320, y: 356, width: 12, height: 12, rx: 3, fill: C.orange }, lG);
      TX(lG, 338, 366, "pushed N(0,4)", { "font-size": 13, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 240, c: C.orange, label: "pushed density at image" },
        { x: 480, c: C.purple, label: "Jacobian |det J|" },
        { x: 720, c: C.teal, label: "base density at x" }
      ]);
      ctr.set(["0.1210", "\u00D72", "0.2420"]);
      function update(e) {
        note.setAttribute("opacity", ap(e, 0.02));
        ax.setAttribute("opacity", ap(e, 0.1));
        bG.setAttribute("opacity", ap(e, 0.22));
        oG.setAttribute("opacity", ap(e, 0.34));
        dG.setAttribute("opacity", ap(e, 0.5));
        oG2.setAttribute("opacity", ap(e, 0.6));
        lG.setAttribute("opacity", ap(e, 0.7));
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
    TX(svg, 40, 54, "Flow matching: regression, not simulation", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Toy: x0 = -1, x1 = 4, straight path; loss (4.6 - 5.0)\u00B2 = 0.16; two Euler steps land on 4.0.", { "font-size": 17, fill: C.sub });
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