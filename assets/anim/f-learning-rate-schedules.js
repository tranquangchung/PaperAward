/* Learning-rate warmup & schedules — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/f-attention.js.
 * Usage: <script src="assets/anim/f-learning-rate-schedules.js"></script>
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
  function fmt(n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ","); }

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
        "font-size": 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ---------- chart geometry shared by the schedule scenes ---------- */
  var X0 = 150, X1 = 880, YT = 140, YB = 340;   /* plot box */
  function sx(s, T) { return X0 + (s / T) * (X1 - X0); }
  function sy(lr, ymax) { return YB - (lr / ymax) * (YB - YT); }
  function lrAt(s, W, T, e0, emin) {
    if (s < W) return e0 * s / W;
    var p = (s - W) / (T - W);
    return emin + 0.5 * (e0 - emin) * (1 + Math.cos(Math.PI * p));
  }
  function drawAxes(g, T, ymax, xticks) {
    var i;
    S("line", { x1: X0, y1: YB, x2: X1 + 20, y2: YB, stroke: C.line, "stroke-width": 1.5 }, g);
    S("line", { x1: X0, y1: YB, x2: X0, y2: YT - 15, stroke: C.line, "stroke-width": 1.5 }, g);
    for (i = 0; i < xticks.length; i++) {
      var xt = xticks[i];
      S("line", { x1: sx(xt.s, T), y1: YB, x2: sx(xt.s, T), y2: YB + 6, stroke: C.dim, "stroke-width": 1 }, g);
      TX(g, sx(xt.s, T), YB + 26, xt.label, { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
    }
    for (i = 0; i < ymax.length; i++) {
      var yv = ymax[i];
      S("line", { x1: X0 - 6, y1: sy(yv.v, yv.max), x2: X0, y2: sy(yv.v, yv.max), stroke: C.dim, "stroke-width": 1 }, g);
      TX(g, X0 - 12, sy(yv.v, yv.max) + 5, yv.label, { "font-size": 14, fill: C.dim, "text-anchor": "end" });
    }
    TX(g, X1 + 24, YB + 5, "steps", { "font-size": 14, fill: C.dim });
    TX(g, X0 - 12, YT - 24, "learning rate", { "font-size": 14, fill: C.dim, "text-anchor": "end" });
  }

  /* ============ scene 1 — why not a constant LR? ============ */
  step("A constant step size never settles: it bounces around the minimum.",
    "toy loss valley: red = constant LR oscillates forever; teal = decaying LR slides into the minimum",
    function (g) {
      var cx = 480, i;
      function vy(x) { return 395 - 0.002 * (x - cx) * (x - cx); }
      var pts = [];
      for (var x = 160; x <= 800; x += 6) pts.push(x.toFixed(0) + "," + vy(x).toFixed(1));
      S("polyline", { points: pts.join(" "), fill: "none", stroke: C.grey, "stroke-width": 3 }, g);
      TX(g, 812, vy(800) + 6, "loss", { "font-size": 15, fill: C.dim });
      /* red: constant amplitude zigzag — never settles */
      var red = [], amp = 135;
      for (i = 0; i <= 8; i++) {
        var dxr = (i % 2 ? amp : -amp);
        red.push((cx + dxr).toFixed(0) + "," + vy(cx + dxr).toFixed(1));
      }
      var redP = S("polyline", { points: red.join(" "), fill: "none", stroke: C.red, "stroke-width": 2.5, "stroke-dasharray": "7 6", opacity: 0 }, g);
      /* teal: geometrically shrinking steps — settles */
      var teq = [], ams = [225, 143, 91, 58, 37, 23, 15, 9, 6, 4, 2, 0];
      for (i = 0; i < ams.length; i++) {
        var dxt = (i % 2 ? -ams[i] : ams[i]);
        teq.push((cx + dxt).toFixed(0) + "," + vy(cx + dxt).toFixed(1));
      }
      var teqP = S("polyline", { points: teq.join(" "), fill: "none", stroke: C.teal, "stroke-width": 2.5, opacity: 0 }, g);
      TX(g, 190, 160, "red: constant LR keeps jumping the same distance", { "font-size": 16, fill: C.red });
      TX(g, 190, 134, "teal: as LR decays, each jump shrinks", { "font-size": 16, fill: C.teal });
      var ctr = makeCounters(g, [
        { x: 180, c: C.red, label: "constant LR: jump size" },
        { x: 480, c: C.teal, label: "decayed LR: final jump" },
        { x: 780, c: C.orange, label: "outcome" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          redP.setAttribute("opacity", clamp(e * 2.2, 0, 1));
          teqP.setAttribute("opacity", clamp(e * 2.2 - 0.7, 0, 1));
          ctr.set(["±135 px", e > 0.9 ? "±2 px" : "…", e > 0.9 ? "settles" : "…"]);
        }
      };
    });

  /* ============ scene 2 — warmup ============ */
  step("Warmup: grow the LR linearly from 0 to the peak over W steps.",
    "lr = 3e-4 · step/1000   →   step 0 → 0,  step 500 → 1.5e-4,  step 1000 → peak 3.0e-4   (toy)",
    function (g) {
      var T = 2000, ymax = 3.4e-4, W = 1000, e0 = 3e-4;
      drawAxes(g, T, ymax, [
        { s: 0, label: "0" }, { s: 500, label: "500" }, { s: 1000, label: "1000 = W" },
        { s: 1500, label: "1500" }, { s: 2000, label: "2000" }
      ], [{ v: 1.5e-4, max: ymax, label: "1.5e-4" }, { v: 3e-4, max: ymax, label: "3e-4" }]);
      TX(g, X0 + 8, YT + 4, "warmup", { "font-size": 16, fill: C.orange, "font-weight": 700 });
      /* faint dashed line past W showing the peak level */
      S("line", { x1: sx(W, T), y1: sy(e0, ymax), x2: X1, y2: sy(e0, ymax), stroke: C.grey, "stroke-width": 1.5, "stroke-dasharray": "5 6" }, g);
      var ramp = S("path", {
        d: "M" + sx(0, T) + " " + sy(0, ymax) + " L" + sx(W, T) + " " + sy(e0, ymax),
        stroke: C.orange, "stroke-width": 4, fill: "none", "stroke-linecap": "round"
      }, g);
      var len = ramp.getTotalLength();
      ramp.setAttribute("stroke-dasharray", len);
      ramp.setAttribute("stroke-dashoffset", len);
      var marks = [
        { s: 0, v: 0, lab: "step 0 → lr 0" },
        { s: 500, v: 1.5e-4, lab: "step 500 → 1.5e-4" },
        { s: 1000, v: 3e-4, lab: "peak 3.0e-4" }
      ], dots = [], labs = [];
      for (var i = 0; i < marks.length; i++) {
        dots.push(S("circle", { cx: sx(marks[i].s, T), cy: sy(marks[i].v, ymax), r: 7, fill: C.teal, opacity: 0 }, g));
        labs.push(TX(g, sx(marks[i].s, T) + (i === 2 ? -14 : 14), sy(marks[i].v, ymax) - 16, marks[i].lab,
          { "font-size": 16, "font-weight": 700, fill: C.teal, opacity: 0, "text-anchor": i === 2 ? "end" : "start" }));
      }
      TX(g, X0 + 8, 394, "why? at step 0 the weights are random — a big first step wastes or breaks training", { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "warmup steps W" },
        { x: 480, c: C.teal, label: "current LR" },
        { x: 780, c: C.blue, label: "shape" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), cur = lrAt(e * W, W, T, e0, 0), i2;
          ramp.setAttribute("stroke-dashoffset", len * (1 - e));
          for (i2 = 0; i2 < 3; i2++) {
            var on = clamp(e * 3.4 - i2, 0, 1);
            dots[i2].setAttribute("opacity", on);
            labs[i2].setAttribute("opacity", on);
          }
          ctr.set([fmt(W), e > 0.95 ? "3.0e-4" : cur === 0 ? "0" : (cur * 1e4).toFixed(1) + "e-5", "linear"]);
        }
      };
    });
  /* ============ scene 3 — cosine decay ============ */
  step("After warmup, cosine decay lowers the LR smoothly toward a floor.",
    "lr = 3e-5 + ½(3e-4 − 3e-5)(1 + cos(π·p)),  p = (step−1000)/9000   (toy)",
    function (g) {
      var T = 10000, W = 1000, e0 = 3e-4, emin = 3e-5, ymax = 3.4e-4, i;
      drawAxes(g, T, ymax, [
        { s: 0, label: "0" }, { s: 1000, label: "1000" }, { s: 5500, label: "5500" },
        { s: 8000, label: "8000" }, { s: 10000, label: "10000 = T" }
      ], [{ v: 1.5e-4, max: ymax, label: "1.5e-4" }, { v: 3e-4, max: ymax, label: "3e-4" }]);
      var pts = [];
      for (var s = W; s <= T; s += 100) pts.push(sx(s, T).toFixed(1) + "," + sy(lrAt(s, W, T, e0, emin), ymax).toFixed(1));
      var curve = S("path", { d: "M" + pts.join(" L"), stroke: C.blue, "stroke-width": 4, fill: "none", "stroke-linecap": "round" }, g);
      var len = curve.getTotalLength();
      curve.setAttribute("stroke-dasharray", len);
      curve.setAttribute("stroke-dashoffset", len);
      var marks = [
        { s: 3000, v: 2.68e-4, lab: "3000 → 2.68e-4" },
        { s: 5500, v: 1.65e-4, lab: "5500 → 1.65e-4" },
        { s: 8000, v: 6.2e-5, lab: "8000 → 6.2e-5" },
        { s: 10000, v: 3e-5, lab: "10000 → floor 3e-5" }
      ], dots = [], labs = [];
      for (i = 0; i < marks.length; i++) {
        dots.push(S("circle", { cx: sx(marks[i].s, T), cy: sy(marks[i].v, ymax), r: 7, fill: C.teal, opacity: 0 }, g));
        labs.push(TX(g, sx(marks[i].s, T) + 12, sy(marks[i].v, ymax) - 14, marks[i].lab,
          { "font-size": 16, "font-weight": 700, fill: C.teal, opacity: 0 }));
      }
      TX(g, X0 + 8, YT + 6, "cosine: slow at first, faster in the middle, gentle at the end", { "font-size": 16, fill: C.blue, "font-weight": 700 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "progress p" },
        { x: 480, c: C.teal, label: "LR now" },
        { x: 780, c: C.orange, label: "floor" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), s = W + e * (T - W), i2;
          curve.setAttribute("stroke-dashoffset", len * (1 - e));
          for (i2 = 0; i2 < 4; i2++) {
            var on = clamp(e * 4.6 - i2 * 1.05 - 0.35, 0, 1);
            dots[i2].setAttribute("opacity", on);
            labs[i2].setAttribute("opacity", on);
          }
          ctr.set([e.toFixed(2), (lrAt(s, W, T, e0, emin) * 1e4).toFixed(1) + "e-5", "3e-5"]);
        }
      };
    });

  /* ============ scene 4 — the full schedule ============ */
  step("Put together: warmup ramp, then cosine down to the floor.",
    "W = 1000, T = 10000, peak 3e-4, floor 3e-5 — the final LR is 10× smaller than the peak",
    function (g) {
      var T = 10000, W = 1000, e0 = 3e-4, emin = 3e-5, ymax = 3.4e-4, i;
      drawAxes(g, T, ymax, [
        { s: 0, label: "0" }, { s: 1000, label: "1000" }, { s: 5500, label: "5500" }, { s: 10000, label: "10000" }
      ], [{ v: 1.5e-4, max: ymax, label: "1.5e-4" }, { v: 3e-4, max: ymax, label: "3e-4" }]);
      var pts = [], area = "M" + sx(0, T) + " " + sy(0, ymax);
      for (var s = 0; s <= T; s += 50) {
        pts.push(sx(s, T).toFixed(1) + "," + sy(lrAt(s, W, T, e0, emin), ymax).toFixed(1));
        area += " L" + sx(s, T).toFixed(1) + " " + sy(lrAt(s, W, T, e0, emin), ymax).toFixed(1);
      }
      area += " L" + sx(T, T) + " " + sy(0, ymax) + " Z";
      var fillP = S("path", { d: area, fill: C.blue, opacity: 0 }, g);
      var lineP = S("path", { d: "M" + pts.join(" L"), stroke: C.teal, "stroke-width": 4, fill: "none", "stroke-linecap": "round" }, g);
      var len = lineP.getTotalLength();
      lineP.setAttribute("stroke-dasharray", len);
      lineP.setAttribute("stroke-dashoffset", len);
      S("line", { x1: sx(W, T), y1: YT, x2: sx(W, T), y2: YB, stroke: C.orange, "stroke-width": 1.5, "stroke-dasharray": "5 6" }, g);
      TX(g, sx(W, T) + 8, YT + 18, "warmup ends (peak)", { "font-size": 15, fill: C.orange });
      S("line", { x1: X0, y1: sy(emin, ymax), x2: X1, y2: sy(emin, ymax), stroke: C.grey, "stroke-width": 1.5, "stroke-dasharray": "4 6" }, g);
      TX(g, X1 - 4, sy(emin, ymax) - 8, "floor 3e-5", { "font-size": 15, fill: C.sub, "text-anchor": "end" });
      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "peak LR" },
        { x: 480, c: C.teal, label: "final LR" },
        { x: 780, c: C.blue, label: "peak ÷ floor" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          lineP.setAttribute("stroke-dashoffset", len * (1 - e));
          fillP.setAttribute("opacity", 0.12 * clamp(e * 1.4 - 0.4, 0, 1));
          ctr.set([e > 0.2 ? "3e-4" : "…", e > 0.95 ? "3e-5" : "…", e > 0.95 ? "10×" : "…"]);
        }
      };
    });

  /* ============ scene 5 — warm restarts (SGDR) ============ */
  step("SGDR variant: periodically jump the LR back up — 'warm restarts'.",
    "two cosine cycles of 5000 steps each; at each restart the LR snaps back to the peak to escape the current basin",
    function (g) {
      var T = 10000, ymax = 3.4e-4, e0 = 3e-4, emin = 3e-5, i;
      drawAxes(g, T, ymax, [
        { s: 0, label: "0" }, { s: 2500, label: "2500" }, { s: 5000, label: "5000" },
        { s: 7500, label: "7500" }, { s: 10000, label: "10000" }
      ], [{ v: 3e-4, max: ymax, label: "3e-4" }]);
      function cyclePts(s0, s1) {
        var pts = [], n = 120;
        for (var i = 0; i <= n; i++) {
          var s = s0 + (s1 - s0) * i / n;
          var p = i / n;
          var v = emin + 0.5 * (e0 - emin) * (1 + Math.cos(Math.PI * p));
          pts.push(sx(s, T).toFixed(1) + "," + sy(v, ymax).toFixed(1));
        }
        return "M" + pts.join(" L");
      }
      var c1 = S("path", { d: cyclePts(0, 5000), stroke: C.blue, "stroke-width": 4, fill: "none" }, g);
      var c2 = S("path", { d: cyclePts(5000, 10000), stroke: C.blue, "stroke-width": 4, fill: "none" }, g);
      var l1 = c1.getTotalLength(), l2 = c2.getTotalLength();
      c1.setAttribute("stroke-dasharray", l1); c1.setAttribute("stroke-dashoffset", l1);
      c2.setAttribute("stroke-dasharray", l2); c2.setAttribute("stroke-dashoffset", l2);
      S("line", { x1: sx(5000, T), y1: YT, x2: sx(5000, T), y2: YB, stroke: C.red, "stroke-width": 2, "stroke-dasharray": "6 6" }, g);
      var jump = TX(g, sx(5000, T) + 10, YT + 22, "restart: LR jumps back to 3e-4", { "font-size": 16, "font-weight": 700, fill: C.red, opacity: 0 });
      TX(g, X0 + 8, 396, "idea (Loshchilov & Hutter): a second chance at a better basin often beats one long decay", { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "cosine cycles" },
        { x: 480, c: C.red, label: "restart at step" },
        { x: 780, c: C.orange, label: "cycle length" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          c1.setAttribute("stroke-dashoffset", l1 * (1 - clamp(e * 2, 0, 1)));
          c2.setAttribute("stroke-dashoffset", l2 * (1 - clamp(e * 2 - 1, 0, 1)));
          jump.setAttribute("opacity", clamp(e * 2 - 1, 0, 1));
          ctr.set([e > 0.95 ? "2" : e > 0.45 ? "1" : "…", "5000", "5000"]);
        }
      };
    });
  /* ============ mount ============ */
  var DUR = 2600, HOLD = 500; /* ms per step, pause between steps */

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "How learning-rate schedules work", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Warm up from zero, decay on a cosine: small steps early, smaller steps late.", { "font-size": 17, fill: C.sub });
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