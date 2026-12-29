/* MFCC features — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/f-in-context-learning.js.
 * Usage: <script src="assets/anim/f-mfcc-features.js"></script>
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

  /* ============ scene 1 — the pipeline in one row ============ */
  step("The whole pipeline in one row: tilt, spectrum, mel pooling, log, DCT, then 13 numbers.",
    "every stage is fixed and parameter-free; only the spectrum changes",
    function (g) {
      var note = TX(g, 480, 122, "toy: one frame of an 8 kHz utterance, 3 mel bands, 13 kept coefficients", { "font-size": 13.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var names = ["waveform", "pre-emph + FFT", "mel triangles", "log", "DCT-II", "13 MFCCs"];
      var subs = ["x[n]", "|X(k)|", "[40, 20, 2]", "[3.69, 3.00, 0.69]", "cos basis", "c0..c12"];
      var cols = [C.blue, C.blue, C.teal, C.orange, C.purple, C.teal];
      var groups = [], i;
      for (i = 0; i < 6; i++) {
        var x = 40 + i * 150;
        var bg = S("g", { opacity: 0 }, g);
        S("rect", { x: x, y: 200, width: 130, height: 56, rx: 10, fill: cols[i], opacity: 0.13, stroke: cols[i], "stroke-width": 1.5 }, bg);
        TX(bg, x + 65, 233, names[i], { "font-size": 14, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
        TX(bg, x + 65, 282, subs[i], { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" });
        groups.push(bg);
      }
      var wg = S("g", { opacity: 0 }, g);
      for (i = 0; i < 5; i++) makeArrow(wg, C.sub, 2).set(172 + i * 150, 228, 186 + i * 150, 228);
      var ctr = makeCounters(g, [
        { x: 200, c: C.orange, label: "stages per frame" },
        { x: 480, c: C.blue, label: "frame hop (ms)" },
        { x: 780, c: C.teal, label: "coefficients kept" }
      ]);
      return {
        update: function (e) {
          note.setAttribute("opacity", ap(e, 0.04));
          for (i = 0; i < 6; i++) groups[i].setAttribute("opacity", ap(e, 0.08 + i * 0.1));
          wg.setAttribute("opacity", ap(e, 0.55));
          ctr.set(["5", "25", "13"]);
        }
      };
    });

  /* ============ scene 2 — mel triangles pool the spectrum ============ */
  step("Triangular mel filters pool the toy spectrum's bins into three band energies.",
    "40 overlapping triangles is the classic recipe; 3 here keeps it readable",
    function (g) {
      var note = TX(g, 480, 122, "toy spectrum: one strong peak at 1 kHz; triangles pool neighbouring bins", { "font-size": 13.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      S("line", { x1: 120, y1: 380, x2: 860, y2: 380, stroke: C.line, "stroke-width": 1.5 }, g);
      var ticks = [[120, "0"], [300, "1k"], [480, "2k"], [660, "3k"], [840, "4k"]];
      for (var i = 0; i < 5; i++) {
        TX(g, ticks[i][0], 402, ticks[i][1], { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      }
      var sg = S("g", { opacity: 0 }, g);
      var fs = [500, 1000, 1500, 2000, 2500, 3000, 3500];
      var es = [8, 32, 8, 4, 2, 1, 0.5];
      for (i = 0; i < 7; i++) {
        var x = 120 + (fs[i] / 4000) * 720;
        S("line", { x1: x, y1: 380, x2: x, y2: 380 - es[i] * 3, stroke: C.blue, "stroke-width": 3, "stroke-linecap": "round" }, sg);
      }
      var tri = [
        { pts: "120,380 300,250 480,380", c: C.teal },
        { pts: "300,380 480,250 660,380", c: C.blue },
        { pts: "480,380 660,250 840,380", c: C.orange }
      ];
      var tgs = [];
      for (i = 0; i < 3; i++) {
        var tg = S("g", { opacity: 0 }, g);
        S("polygon", { points: tri[i].pts, fill: tri[i].c, opacity: 0.16, stroke: tri[i].c, "stroke-width": 1.5 }, tg);
        tgs.push(tg);
      }
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "top band energy" },
        { x: 480, c: C.blue, label: "bottom band energy" },
        { x: 780, c: C.orange, label: "energy ratio" }
      ]);
      return {
        update: function (e) {
          note.setAttribute("opacity", ap(e, 0.04));
          sg.setAttribute("opacity", ap(e, 0.1));
          for (i = 0; i < 3; i++) tgs[i].setAttribute("opacity", ap(e, 0.24 + i * 0.12));
          ctr.set(["40", "2", "20x"]);
        }
      };
    });

  /* ============ scene 3 — the log compresses loudness ============ */
  step("The log turns a 20x energy ratio into a 3.0 nat gap — loudness stops dominating.",
    "log compresses loudness; ratios become differences the model can add",
    function (g) {
      var note = TX(g, 480, 122, "toy: the same three bands, two views — linear power and its logarithm", { "font-size": 13.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var tt = S("g", { opacity: 0 }, g);
      TX(tt, 250, 160, "linear energy", { "font-size": 16, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      TX(tt, 650, 160, "ln energy", { "font-size": 16, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      var lh = [120, 60, 6], lv = ["40", "20", "2"];
      var rh = [120, 97, 23], rv = ["3.69", "3.00", "0.69"];
      var lg = S("g", { opacity: 0 }, g);
      for (var i = 0; i < 3; i++) {
        S("rect", { x: 190 + i * 50, y: 340 - lh[i], width: 40, height: Math.max(lh[i], 2), rx: 3, fill: C.orange, opacity: 0.8 }, lg);
        TX(lg, 210 + i * 50, 340 - lh[i] - 8, lv[i], { "font-size": 14, fill: C.orange, "text-anchor": "middle", "font-weight": 700 });
      }
      TX(lg, 250, 364, "bands 1-3", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      var aw = S("g", { opacity: 0 }, g);
      makeArrow(aw, C.sub, 2.5).set(410, 240, 560, 240);
      TX(aw, 485, 226, "ln", { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      var rg = S("g", { opacity: 0 }, g);
      for (i = 0; i < 3; i++) {
        S("rect", { x: 590 + i * 50, y: 340 - rh[i], width: 40, height: Math.max(rh[i], 2), rx: 3, fill: C.teal, opacity: 0.8 }, rg);
        TX(rg, 610 + i * 50, 340 - rh[i] - 8, rv[i], { "font-size": 14, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      }
      TX(rg, 650, 364, "bands 1-3", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 200, c: C.orange, label: "linear spread 40:2" },
        { x: 480, c: C.teal, label: "log gap 20 to 2 (nats)" },
        { x: 780, c: C.red, label: "weight updates" }
      ]);
      return {
        update: function (e) {
          note.setAttribute("opacity", ap(e, 0.04));
          tt.setAttribute("opacity", ap(e, 0.08));
          lg.setAttribute("opacity", ap(e, 0.14));
          aw.setAttribute("opacity", ap(e, 0.34));
          rg.setAttribute("opacity", ap(e, 0.42));
          ctr.set(["20x", "2.30", "0"]);
        }
      };
    });

  /* ============ scene 4 — what comes out: the envelope ============ */
  step("DCT-II output: level, tilt, then a decaying tail; ASR keeps the first 13.",
    "13 coefficients per 25 ms frame is the classic ASR front end",
    function (g) {
      var note = TX(g, 480, 122, "toy output: c0 level, c1 tilt, then a decaying tail — the envelope lives early", { "font-size": 13.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var v = [4.26, 2.594, 0.62, 0.31, 0.18, 0.11, 0.07, 0.04, 0.03, 0.02, 0.01, 0.01, 0.0];
      var groups = [];
      for (var i = 0; i < 13; i++) {
        var x = 140 + i * 52;
        var bg = S("g", { opacity: 0 }, g);
        var h = Math.max(v[i] * 25, 2);
        S("rect", { x: x, y: 340 - h, width: 40, height: h, rx: 3, fill: i < 2 ? C.teal : C.grey, opacity: i < 2 ? 0.85 : 0.6 }, bg);
        groups.push(bg);
      }
      TX(g, 160, 200, "4.26", { "font-size": 15, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 212, 240, "2.59", { "font-size": 15, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 160, 364, "c0", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      TX(g, 472, 364, "c6", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      TX(g, 784, 364, "c12", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 200, c: C.orange, label: "coefficients kept" },
        { x: 480, c: C.blue, label: "frame (ms)" },
        { x: 780, c: C.teal, label: "frames per second" }
      ]);
      return {
        update: function (e) {
          note.setAttribute("opacity", ap(e, 0.04));
          for (i = 0; i < 13; i++) groups[i].setAttribute("opacity", ap(e, 0.08 + i * 0.05));
          ctr.set(["13", "25", "100"]);
        }
      };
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
    TX(svg, 40, 54, "MFCCs: five warps, thirteen numbers", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Toy frame: bands 40 / 20 / 2 become log 3.69 / 3.00 / 0.69 and c0 4.26, c1 2.59.", { "font-size": 17, fill: C.sub });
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