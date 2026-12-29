/* Mixed precision — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/f-mixed-precision.js"></script>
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
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  function fmt(n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
  /* deterministic PRNG so every visitor sees the same clip */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  /* ---------- shared pieces ---------- */
  function legend(parent, items, y) {
    var x = 40, i, it;
    for (i = 0; i < items.length; i++) {
      it = items[i];
      S("rect", { x: x, y: y - 11, width: 13, height: 13, rx: 3, fill: it.c }, parent);
      var t = TX(parent, x + 19, y, it.label, { "font-size": 15 });
      x += 19 + it.label.length * 7.6 + 26;
    }
  }
  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; },
      hide: function (v) { for (var i = 0; i < bigs.length; i++) bigs[i].setAttribute("opacity", v); }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }


  /* ---------- shared scene helpers ---------- */
  function box(g, x, y, w, h, l1, l2, col) {
    var grp = S("g", {}, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: "#141b22", stroke: col, "stroke-width": 2 }, grp);
    TX(grp, x + w / 2, y + (l2 ? h / 2 - 4 : h / 2 + 6), l1, { "font-size": 16, "font-weight": 700, "text-anchor": "middle", fill: C.ink });
    if (l2) TX(grp, x + w / 2, y + h / 2 + 18, l2, { "font-size": 13, "text-anchor": "middle", fill: C.sub });
    return grp;
  }
  function arrow(g, x1, y1, x2, y2, col, dash) {
    var grp = S("g", {}, g);
    var a = { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2 };
    if (dash) a["stroke-dasharray"] = dash;
    S("line", a, grp);
    var ang = Math.atan2(y2 - y1, x2 - x1), s = 9;
    var p1 = [x2 - s * Math.cos(ang - 0.42), y2 - s * Math.sin(ang - 0.42)];
    var p2 = [x2 - s * Math.cos(ang + 0.42), y2 - s * Math.sin(ang + 0.42)];
    S("polygon", { points: x2 + "," + y2 + " " + p1[0] + "," + p1[1] + " " + p2[0] + "," + p2[1], fill: col }, grp);
    return grp;
  }
  /* position along a polyline at fraction u of its total length */
  function pathPos(pts, u) {
    var segs = [], total = 0, i, dx, dy, L, d;
    for (i = 0; i < pts.length - 1; i++) {
      dx = pts[i + 1][0] - pts[i][0]; dy = pts[i + 1][1] - pts[i][1];
      L = Math.sqrt(dx * dx + dy * dy); segs.push(L); total += L;
    }
    d = u * total;
    for (i = 0; i < segs.length; i++) {
      if (d <= segs[i]) {
        var f = segs[i] ? d / segs[i] : 0;
        return [lerp(pts[i][0], pts[i + 1][0], f), lerp(pts[i][1], pts[i + 1][1], f)];
      }
      d -= segs[i];
    }
    return pts[pts.length - 1];
  }

  /* ============ scene 1 — bit layouts ============ */
  step("Same value, three layouts: fp16 is precise but narrow, bf16 is wide but coarse.",
    "fp16 = 1+5+10 bits · bf16 = 1+8+7 bits · fp32 = 1+8+23 bits",
    function (g) {
      TX(g, 40, 120, "Bit layout decides both the range and the precision of every number.", { "font-size": 16 });
      var rows = [
        { name: "fp16 · sign 1 + exp 5 + mantissa 10", y: 150, s: 1, e: 5, m: 10, note: "max 65,504 · min normal 6.1e-5 · roundoff 4.9e-4" },
        { name: "bf16 · sign 1 + exp 8 + mantissa 7", y: 230, s: 1, e: 8, m: 7, note: "max 3.4e38 · min normal 1.2e-38 · roundoff 3.9e-3" },
        { name: "fp32 · sign 1 + exp 8 + mantissa 23", y: 310, s: 1, e: 8, m: 23, note: "max 3.4e38 · min normal 1.2e-38 · roundoff 6e-8" }
      ];
      var bits = [], i, r, x, col;
      for (var k = 0; k < rows.length; k++) {
        r = rows[k];
        TX(g, 120, r.y - 10, r.name, { "font-size": 15, fill: C.ink, "font-weight": 700 });
        x = 120;
        for (i = 0; i < r.s + r.e + r.m; i++) {
          col = i < r.s ? C.red : i < r.s + r.e ? C.orange : C.teal;
          bits.push({ n: S("rect", { x: x, y: r.y, width: 20, height: 26, rx: 3, fill: col, opacity: 0 }, g), i: i, k: k });
          x += 22;
        }
        r.noteTx = TX(g, 120, r.y + 46, r.note, { "font-size": 14, fill: C.sub, opacity: 0 });
      }
      var cnt = makeCounters(g, [
        { label: "fp16 roundoff", c: C.teal, x: 260 },
        { label: "bf16 roundoff", c: C.orange, x: 500 },
        { label: "fp32 roundoff", c: C.blue, x: 740 }
      ]);
      cnt.set(["4.9e-4", "3.9e-3", "6e-8"]);
      return {
        update: function (t) {
          var i2;
          for (i2 = 0; i2 < bits.length; i2++) {
            bits[i2].n.setAttribute("opacity", t > bits[i2].k * 0.15 + (bits[i2].i + 1) * 0.02 ? 1 : 0);
          }
          var e = ease(clamp((t - 0.9) * 10, 0, 1));
          for (i2 = 0; i2 < rows.length; i2++) rows[i2].noteTx.setAttribute("opacity", e);
        }
      };
    });

  /* ============ scene 2 — underflow and loss scaling ============ */
  function panelAxis(g, x0, w, labels) {
    var i, x;
    S("line", { x1: x0, y1: 260, x2: x0 + w, y2: 260, stroke: C.sub, "stroke-width": 2 }, g);
    for (i = 0; i < labels.length; i++) {
      x = x0 + w * (i / (labels.length - 1));
      S("line", { x1: x, y1: 260, x2: x, y2: 268, stroke: C.sub, "stroke-width": 1.5 }, g);
      TX(g, x, 286, labels[i], { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
    }
  }
  step("Small gradients vanish unscaled: fp16 snaps 2.0e-7 to a tick, losing 10.6%.",
    "multiply the loss by 1024 — gradients land in the normal range, then divide back",
    function (g) {
      TX(g, 40, 120, "fp16 subnormals sit 5.96e-8 apart — a 2e-7 gradient cannot fit between them.", { "font-size": 16 });
      /* left: unscaled */
      TX(g, 90, 160, "unscaled fp16", { "font-size": 17, "font-weight": 700, fill: C.ink });
      panelAxis(g, 90, 330, ["0", "6e-8", "1.2e-7", "1.8e-7", "2.4e-7"]);
      var ln = S("line", { x1: 354, y1: 196, x2: 354, y2: 196, stroke: C.teal, "stroke-width": 2.5 }, g);
      var hd = S("polygon", { points: "354,252 349,242 359,242", fill: C.teal, opacity: 0 }, g);
      TX(g, 354, 186, "true g = 2.0e-7", { "font-size": 13, fill: C.teal, "text-anchor": "middle" });
      var dot = S("circle", { cx: 326, cy: 260, r: 6, fill: C.orange, opacity: 0 }, g);
      var snapTx = TX(g, 326, 312, "snaps to 1.79e-7", { "font-size": 13, fill: C.orange, "text-anchor": "middle", opacity: 0 });
      /* right: scaled */
      TX(g, 540, 160, "fp16, loss × 1024", { "font-size": 17, "font-weight": 700, fill: C.ink });
      panelAxis(g, 540, 330, ["0", "6e-5", "1.2e-4", "1.8e-4", "2.4e-4"]);
      var ln2 = S("line", { x1: 810, y1: 196, x2: 810, y2: 196, stroke: C.teal, "stroke-width": 2.5 }, g);
      var hd2 = S("polygon", { points: "810,252 805,242 815,242", fill: C.teal, opacity: 0 }, g);
      TX(g, 795, 186, "true g×S = 2.048e-4", { "font-size": 13, fill: C.teal, "text-anchor": "middle" });
      var dot2 = S("circle", { cx: 810, cy: 260, r: 6, fill: C.teal, opacity: 0 }, g);
      var okTx = TX(g, 810, 312, "lands on a tick", { "font-size": 13, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      S("line", { x1: 480, y1: 150, x2: 480, y2: 330, stroke: C.line, "stroke-width": 1, "stroke-dasharray": "4 5" }, g);
      var cnt = makeCounters(g, [
        { label: "fp16 unscaled error", c: C.red, x: 240 },
        { label: "fp16 scaled error", c: C.teal, x: 500 },
        { label: "bf16 raw error", c: C.orange, x: 760 }
      ]);
      cnt.set(["10.6%", "0.00076%", "0.12%"]);
      return {
        update: function (t) {
          var e1 = ease(clamp(t * 2.2, 0, 1));
          ln.setAttribute("y2", (196 + 48 * e1).toFixed(1));
          hd.setAttribute("opacity", e1 > 0.95 ? 1 : 0);
          dot.setAttribute("opacity", ease(clamp((t - 0.4) * 4, 0, 1)));
          snapTx.setAttribute("opacity", ease(clamp((t - 0.5) * 4, 0, 1)));
          var e2 = ease(clamp((t - 0.6) * 2.8, 0, 1));
          ln2.setAttribute("y2", (196 + 48 * e2).toFixed(1));
          hd2.setAttribute("opacity", e2 > 0.95 ? 1 : 0);
          dot2.setAttribute("opacity", ease(clamp((t - 0.82) * 6, 0, 1)));
          okTx.setAttribute("opacity", ease(clamp((t - 0.88) * 8, 0, 1)));
        }
      };
    });

  /* ============ scene 3 — overflow guard ============ */
  step("One activation above 65,504 becomes infinity — the guard kills the whole step.",
    "the scale is halved so the next pass stays inside fp16's range",
    function (g) {
      TX(g, 40, 120, "Overflow is silent too: 70000 rounds to ∞, and ∞ poisons every weight it touches.", { "font-size": 16 });
      var b1 = box(g, 60, 200, 170, 64, "activation", "70000", C.grey);
      var b2 = box(g, 290, 200, 170, 64, "cast fp16", "max 65,504", C.blue);
      var b3 = box(g, 520, 200, 170, 64, "overflow", "70000 → ∞", C.red);
      var b4 = box(g, 750, 200, 150, 64, "guard", "skip step", C.orange);
      var a1 = arrow(g, 232, 232, 286, 232, C.dim);
      var a2 = arrow(g, 462, 232, 516, 232, C.dim);
      var a3 = arrow(g, 692, 232, 746, 232, C.red);
      var sTx = TX(g, 825, 306, "S = 1024", { "font-size": 17, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
      var sTx2 = TX(g, 825, 330, "next step: S = 512", { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var bf = TX(g, 60, 306, "bf16 max = 3.4e38 — 70000 is fine, no skip needed", { "font-size": 15, fill: C.teal });
      var el = [b1, a1, b2, a2, b3, a3, b4];
      var flashR = S("rect", { x: 520, y: 200, width: 170, height: 64, rx: 10, fill: C.red, opacity: 0 }, g);
      var cnt = makeCounters(g, [
        { label: "fp16 result", c: C.red, x: 300 },
        { label: "optimizer step", c: C.orange, x: 540 },
        { label: "loss scale after", c: C.ink, x: 780 }
      ]);
      cnt.set(["∞", "SKIP", "1024 → 512"]);
      return {
        update: function (t) {
          var i, e;
          for (i = 0; i < el.length; i++) {
            e = ease(clamp((t - i * 0.09) * 6, 0, 1));
            el[i].setAttribute("opacity", e);
          }
          var flash = t > 0.55 && t < 0.85 ? 0.5 + 0.5 * Math.sin((t - 0.55) * 60) : 0;
          flashR.setAttribute("opacity", (flash * 0.22).toFixed(3));
          sTx2.setAttribute("opacity", ease(clamp((t - 0.75) * 5, 0, 1)));
          bf.setAttribute("opacity", ease(clamp((t - 0.85) * 6, 0, 1)));
        }
      };
    });

  /* ============ scene 4 — the full AMP step ============ */
  step("The full AMP loop: fp16 does the heavy math, fp32 masters keep the updates honest.",
    "cast · scale · backward · guard · unscale · fp32 update — repeat every step",
    function (g) {
      TX(g, 40, 120, "One optimizer step, seven stages — the dot traces a single iteration.", { "font-size": 16 });
      var P = [];
      P.push(box(g, 50, 150, 170, 60, "fp32 masters", "source of truth", C.purple));
      P.push(box(g, 285, 150, 170, 60, "cast → fp16", "weights + acts", C.blue));
      P.push(box(g, 520, 150, 170, 60, "forward", "loss × S", C.teal));
      P.push(box(g, 755, 150, 170, 60, "backward", "fp16 grads", C.teal));
      P.push(box(g, 755, 290, 170, 60, "guard", "inf? skip", C.orange));
      P.push(box(g, 520, 290, 170, 60, "unscale", "g′ ÷ S", C.teal));
      P.push(box(g, 285, 290, 170, 60, "fp32 update", "clip + step", C.purple));
      arrow(g, 222, 180, 281, 180, C.dim);
      arrow(g, 457, 180, 516, 180, C.dim);
      arrow(g, 692, 180, 751, 180, C.dim);
      arrow(g, 840, 212, 840, 286, C.dim);
      arrow(g, 753, 320, 694, 320, C.dim);
      arrow(g, 518, 320, 459, 320, C.dim);
      arrow(g, 290, 296, 165, 216, C.dim, "5 4");
      TX(g, 200, 262, "next step", { "font-size": 13, fill: C.dim });
      var dot = S("circle", { cx: 135, cy: 180, r: 7, fill: C.orange }, g);
      var cnt = makeCounters(g, [
        { label: "loss scale S", c: C.orange, x: 260 },
        { label: "stored gradient error", c: C.teal, x: 500 },
        { label: "master weights", c: C.purple, x: 740 }
      ]);
      cnt.set(["1024", "0.00076%", "fp32"]);
      var pts = [
        [135, 180], [370, 180], [605, 180], [840, 180], [840, 320],
        [605, 320], [370, 320], [135, 320], [135, 250]
      ];
      return {
        update: function (t) {
          var p = pathPos(pts, clamp(t, 0, 1));
          dot.setAttribute("cx", p[0].toFixed(1));
          dot.setAttribute("cy", p[1].toFixed(1));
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
    TX(svg, 40, 54, "Mixed precision: fp16 math, fp32 safety", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "16-bit math is fast but narrow — loss scaling and an overflow guard keep it honest.", { "font-size": 17, fill: C.sub });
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