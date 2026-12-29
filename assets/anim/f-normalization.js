/* Batch norm & layer norm — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/f-rnn-lstm.js.
 * Usage: <script src="assets/anim/f-normalization.js"></script>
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

  /* ============ scene 1 — center on the mean, divide by the std ============ */
  step("Four raw values on one channel: center them on the mean, then divide by the std.",
    "the centered batch has mean 0 and variance 1 by construction",
    function (g) {
      var note = TX(g, 480, 112, "one channel, four values: subtract the mean, then divide by the std", { "font-size": 15, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var g1 = S("g", { opacity: 0 }, g);
      S("line", { x1: 160, y1: 240, x2: 800, y2: 240, stroke: C.line, "stroke-width": 2 }, g1);
      var raw = [30, 90, 90, 30];
      var xs = [220, 380, 540, 700];
      var b1 = [], i;
      for (i = 0; i < 4; i++) {
        b1.push(S("rect", { x: xs[i], y: 240, width: 70, height: 0, rx: 4, fill: C.blue, opacity: 0.85 }, g1));
      }
      S("line", { x1: 160, y1: 180, x2: 800, y2: 180, stroke: C.teal, "stroke-width": 2, "stroke-dasharray": "7 6" }, g1);
      TX(g1, 808, 185, "mean", { "font-size": 14, fill: C.teal });
      var g2 = S("g", { opacity: 0 }, g);
      S("line", { x1: 160, y1: 350, x2: 800, y2: 350, stroke: C.line, "stroke-width": 2 }, g2);
      TX(g2, 808, 355, "0", { "font-size": 14, fill: C.dim });
      var cen = [-1, 1, 1, -1];
      var b2 = [];
      for (i = 0; i < 4; i++) {
        var up = cen[i] > 0;
        b2.push(S("rect", { x: xs[i], y: up ? 320 : 350, width: 70, height: 0, rx: 4, fill: up ? C.teal : C.red }, g2));
      }
      var ctr = makeCounters(g, [
        { x: 240, c: C.teal, label: "mean subtracted" },
        { x: 500, c: C.blue, label: "std divided by" },
        { x: 760, c: C.purple, label: "values in the group" }
      ]);
      ctr.set(["2", "1", "4"]);
      function update(e) {
        note.setAttribute("opacity", ap(e, 0.02));
        var r1 = ease(ap(e, 0.14));
        g1.setAttribute("opacity", r1);
        for (i = 0; i < 4; i++) {
          b1[i].setAttribute("height", raw[i] * r1);
          b1[i].setAttribute("y", 240 - raw[i] * r1);
        }
        var r2 = ease(ap(e, 0.36));
        g2.setAttribute("opacity", r2);
        for (i = 0; i < 4; i++) {
          b2[i].setAttribute("height", 30 * r2);
          b2[i].setAttribute("y", cen[i] > 0 ? 350 - 30 * r2 : 350);
        }
      }
      return { update: update };
    });

  /* ============ scene 2 — learned scale and shift ============ */
  step("γ and β are learned: the net can re-open the spread or shrink it, nothing is lost.",
    "one multiply and one add per channel, both trainable",
    function (g) {
      var note = TX(g, 480, 112, "one learned multiply and add per channel restores any spread the net wants", { "font-size": 15, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var i0;
      var lG = S("g", { opacity: 0 }, g);
      S("line", { x1: 180, y1: 300, x2: 430, y2: 300, stroke: C.line, "stroke-width": 2 }, lG);
      var lx = [200, 260, 320, 380];
      var lv = [-1, 1, 1, -1];
      for (i0 = 0; i0 < 4; i0++) {
        var lup = lv[i0] > 0;
        S("rect", { x: lx[i0], y: lup ? 260 : 300, width: 40, height: 40, rx: 4, fill: lup ? C.teal : C.red }, lG);
      }
      TX(lG, 305, 368, "centered values", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      var aG = S("g", { opacity: 0 }, g);
      makeArrow(aG, C.purple, 2.5).set(450, 240, 530, 240);
      TX(aG, 490, 220, "y = γ x̂ + β", { "font-size": 15, fill: C.purple, "text-anchor": "middle" });
      var rG = S("g", { opacity: 0 }, g);
      S("line", { x1: 550, y1: 300, x2: 800, y2: 300, stroke: C.line, "stroke-width": 2 }, rG);
      var rx = [570, 630, 690, 750];
      var rv = [-1, 3, 3, -1];
      for (i0 = 0; i0 < 4; i0++) {
        var rup = rv[i0] > 0;
        S("rect", { x: rx[i0], y: rup ? 300 - rv[i0] * 40 : 300, width: 40, height: rup ? rv[i0] * 40 : 40, rx: 4, fill: rup ? C.teal : C.red }, rG);
      }
      TX(rG, 675, 368, "after scale and shift", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 240, c: C.teal, label: "γ scale learned" },
        { x: 500, c: C.orange, label: "β shift learned" },
        { x: 760, c: C.purple, label: "middle output" }
      ]);
      ctr.set(["2", "1", "3"]);
      function update(e) {
        note.setAttribute("opacity", ap(e, 0.02));
        lG.setAttribute("opacity", ap(e, 0.14));
        aG.setAttribute("opacity", ap(e, 0.34));
        rG.setAttribute("opacity", ap(e, 0.5));
      }
      return { update: update };
    });

  /* ============ scene 3 — two axes: batch vs layer ============ */
  step("Batch norm reads statistics across the batch; layer norm reads them within one example.",
    "same formula, different axis — transformers prefer layer norm",
    function (g) {
      var note = TX(g, 480, 112, "the same standardization on two different axes of one activation grid", { "font-size": 15, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var g3 = S("g", { opacity: 0 }, g);
      var i, j;
      for (i = 0; i < 4; i++) {
        for (j = 0; j < 4; j++) {
          S("rect", { x: 200 + j * 44, y: 170 + i * 44, width: 36, height: 36, rx: 4, fill: C.line }, g3);
        }
      }
      S("rect", { x: 244, y: 170, width: 36, height: 176, rx: 4, fill: C.teal, opacity: 0.3 }, g3);
      makeArrow(g3, C.teal, 2).set(262, 158, 262, 358);
      TX(g3, 262, 384, "batch norm", { "font-size": 15, fill: C.teal, "text-anchor": "middle" });
      TX(g3, 262, 404, "stats across the batch", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      var g4 = S("g", { opacity: 0 }, g);
      for (i = 0; i < 4; i++) {
        for (j = 0; j < 4; j++) {
          S("rect", { x: 560 + j * 44, y: 170 + i * 44, width: 36, height: 36, rx: 4, fill: C.line }, g4);
        }
      }
      S("rect", { x: 560, y: 214, width: 176, height: 36, rx: 4, fill: C.blue, opacity: 0.3 }, g4);
      makeArrow(g4, C.blue, 2).set(548, 232, 748, 232);
      TX(g4, 648, 384, "layer norm", { "font-size": 15, fill: C.blue, "text-anchor": "middle" });
      TX(g4, 648, 404, "stats within one example", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 240, c: C.purple, label: "cells in each grid" },
        { x: 500, c: C.blue, label: "axes shown here" },
        { x: 760, c: C.teal, label: "group layer norm uses" }
      ]);
      ctr.set(["16", "2", "1"]);
      function update(e) {
        note.setAttribute("opacity", ap(e, 0.02));
        g3.setAttribute("opacity", ap(e, 0.16));
        g4.setAttribute("opacity", ap(e, 0.36));
      }
      return { update: update };
    });

  /* ============ scene 4 — test time: running statistics ============ */
  step("At test time the batch is gone: batch norm swaps in running averages of the statistics.",
    "layer norm needs no such trick at all",
    function (g) {
      var note = TX(g, 480, 112, "test time has no batch: batch norm falls back on numbers it kept from training", { "font-size": 15, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var i1;
      var lG = S("g", { opacity: 0 }, g);
      var pts = [[200, 200], [240, 240], [280, 190], [320, 250], [360, 210], [400, 260], [260, 280], [340, 170]];
      for (i1 = 0; i1 < 8; i1++) {
        S("circle", { cx: pts[i1][0], cy: pts[i1][1], r: 7, fill: C.orange }, lG);
      }
      TX(lG, 300, 320, "one train minibatch", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      var aG = S("g", { opacity: 0 }, g);
      makeArrow(aG, C.teal, 2.5).set(450, 230, 560, 230);
      TX(aG, 505, 212, "swap in", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      var rG = S("g", { opacity: 0 }, g);
      S("rect", { x: 580, y: 180, width: 220, height: 100, rx: 10, fill: "none", stroke: C.teal, "stroke-width": 2.5 }, rG);
      TX(rG, 690, 214, "running mean,", { "font-size": 15, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      TX(rG, 690, 236, "variance", { "font-size": 15, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      TX(rG, 690, 262, "kept during training", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      TX(rG, 690, 330, "layer norm: unchanged", { "font-size": 14, fill: C.blue, "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 240, c: C.orange, label: "values in one minibatch" },
        { x: 500, c: C.teal, label: "numbers kept for test" },
        { x: 760, c: C.purple, label: "trick batch norm needs" }
      ]);
      ctr.set(["8", "2", "1"]);
      function update(e) {
        note.setAttribute("opacity", ap(e, 0.02));
        lG.setAttribute("opacity", ap(e, 0.14));
        aG.setAttribute("opacity", ap(e, 0.34));
        rG.setAttribute("opacity", ap(e, 0.54));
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
    TX(svg, 40, 54, "Normalization: rescale, then re-learn", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Toy: values [1, 3, 3, 1] give mean 2, std 1; after γ=2, β=1 the outputs are [-1, 3, 3, -1].", { "font-size": 17, fill: C.sub });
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