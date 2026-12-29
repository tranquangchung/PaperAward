/* Multi-task learning — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/f-multitask-learning.js"></script>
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

  /* ============ scene 1 — slide the window ============ */
  /* ============ scene 1 — one trunk, many heads ============ */
  function box(g, x, y, w, h, l1, l2, col) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: "#141b22", stroke: col, "stroke-width": 2 }, g);
    TX(g, x + w / 2, y + (l2 ? h / 2 - 4 : h / 2 + 6), l1, { "font-size": 17, "font-weight": 700, "text-anchor": "middle", fill: C.ink });
    if (l2) TX(g, x + w / 2, y + h / 2 + 18, l2, { "font-size": 14, "text-anchor": "middle", fill: C.sub });
  }
  function arrow(g, x1, y1, x2, y2, col, dash) {
    var a = { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2 };
    if (dash) a["stroke-dasharray"] = dash;
    S("line", a, g);
    var ang = Math.atan2(y2 - y1, x2 - x1), s = 9;
    var p1 = [x2 - s * Math.cos(ang - 0.42), y2 - s * Math.sin(ang - 0.42)];
    var p2 = [x2 - s * Math.cos(ang + 0.42), y2 - s * Math.sin(ang + 0.42)];
    S("polygon", { points: x2 + "," + y2 + " " + p1[0] + "," + p1[1] + " " + p2[0] + "," + p2[1], fill: col }, g);
  }

  step("One trunk is trained by every task; heads stay small and task-specific.",
    "2 separate models ≈ 24.2M params  →  one shared model ≈ 12.2M",
    function (g) {
      TX(g, 40, 120, "Shared trunk + two heads; both losses flow back through the same weights.", { "font-size": 16 });
      box(g, 60, 230, 110, 64, "input x", null, C.line);
      box(g, 260, 218, 190, 88, "shared trunk", "12M params", C.purple);
      box(g, 560, 150, 170, 60, "head A · POS", null, C.teal);
      box(g, 560, 314, 170, 60, "head B · NER", null, C.blue);
      arrow(g, 170, 262, 258, 262, C.dim);
      arrow(g, 450, 240, 558, 185, C.teal);
      arrow(g, 450, 285, 558, 340, C.blue);
      TX(g, 762, 187, "L_A", { "font-size": 18, "font-weight": 700, fill: C.teal });
      TX(g, 762, 351, "L_B", { "font-size": 18, "font-weight": 700, fill: C.blue });
      arrow(g, 730, 195, 660, 218, C.dim, "5 4");
      arrow(g, 730, 343, 660, 300, C.dim, "5 4");
      arrow(g, 355, 165, 355, 214, C.orange, "5 4");
      TX(g, 370, 152, "Σ λL backprop into trunk", { "font-size": 14, fill: C.orange });
      var dot = S("circle", { cx: 60, cy: 262, r: 5, fill: C.orange }, g);
      var cnt = makeCounters(g, [
        { label: "two separate models", c: C.sub, x: 260 },
        { label: "one shared model", c: C.teal, x: 500 },
        { label: "parameters saved", c: C.ink, x: 740 }
      ]);
      cnt.set(["24.2M", "12.2M", "≈ ½"]);
      return {
        update: function (t) {
          var e = ease(clamp(t * 1.4, 0, 1));
          dot.setAttribute("cx", lerp(70, 450, e).toFixed(1));
          dot.setAttribute("opacity", t > 0.85 ? 0 : 1);
        }
      };
    });

  /* ============ scene 2 — helpful vs conflicting ============ */
  var GA = [0.9, 0.1], GBh = [0.1, 0.9], GBc = [-0.8, 0.2];

  function vecPanel(g, cx, cy, title, col) {
    TX(g, cx, 148, title, { "font-size": 17, "font-weight": 700, "text-anchor": "middle", fill: col });
    S("line", { x1: cx - 150, y1: cy, x2: cx + 150, y2: cy, stroke: C.line }, g);
    S("line", { x1: cx, y1: cy - 115, x2: cx, y2: cy + 115, stroke: C.line }, g);
  }
  function vec(g, cx, cy, v, col, dash, phase) {
    var s = 120;
    var ln = S("line", { x1: cx, y1: cy, x2: cx, y2: cy, stroke: col, "stroke-width": 3 }, g);
    if (dash) ln.setAttribute("stroke-dasharray", dash);
    var head = S("polygon", { points: "0,0 0,0 0,0", fill: col }, g);
    return { ln: ln, head: head, v: v, cx: cx, cy: cy, s: s, phase: phase || 0 };
  }
  function drawVec(v, t) {
    var lt = ease(clamp((t - v.phase) * 2, 0, 1));
    var ex = v.cx + v.v[0] * v.s * lt, ey = v.cy - v.v[1] * v.s * lt;
    v.ln.setAttribute("x2", ex.toFixed(1));
    v.ln.setAttribute("y2", ey.toFixed(1));
    var ang = Math.atan2(ey - v.cy, ex - v.cx), sz = 10;
    if (lt < 0.05) { v.head.setAttribute("points", "0,0 0,0 0,0"); return; }
    var p1 = [ex - sz * Math.cos(ang - 0.42), ey - sz * Math.sin(ang - 0.42)];
    var p2 = [ex - sz * Math.cos(ang + 0.42), ey - sz * Math.sin(ang + 0.42)];
    v.head.setAttribute("points", ex + "," + ey + " " + p1[0] + "," + p1[1] + " " + p2[0] + "," + p2[1]);
  }

  step("Related tasks pull the trunk the same way; clashing tasks cancel it out.",
    "helpful: cos = 0.22  ·  conflict: cos = −0.94, average norm collapses 0.91 → 0.16",
    function (g) {
      TX(g, 40, 120, "Task gradients on the shared trunk, drawn in 2-D.", { "font-size": 16 });
      vecPanel(g, 250, 270, "related tasks", C.teal);
      vecPanel(g, 700, 270, "conflicting tasks", C.red);
      var vs = [
        vec(g, 250, 270, GA, C.teal, null, 0),
        vec(g, 250, 270, GBh, C.blue, null, 0.1),
        vec(g, 250, 270, [0.5, 0.5], C.orange, "6 4", 0.3),
        vec(g, 700, 270, GA, C.teal, null, 0.45),
        vec(g, 700, 270, GBc, C.red, null, 0.55),
        vec(g, 700, 270, [0.05, 0.15], C.dim, "6 4", 0.75)
      ];
      TX(g, 368, 250, "g_A", { "font-size": 15, fill: C.teal });
      TX(g, 280, 168, "g_B", { "font-size": 15, fill: C.blue });
      TX(g, 324, 214, "avg (0.5, 0.5)", { "font-size": 14, fill: C.orange });
      TX(g, 818, 250, "g_A", { "font-size": 15, fill: C.teal });
      TX(g, 556, 232, "g_B = (−0.8, 0.2)", { "font-size": 14, fill: C.red });
      TX(g, 716, 240, "avg — tiny", { "font-size": 13, fill: C.dim });
      var cnt = makeCounters(g, [
        { label: "cos left (helpful)", c: C.teal, x: 260 },
        { label: "cos right (conflict)", c: C.red, x: 500 },
        { label: "avg norm right", c: C.ink, x: 740 }
      ]);
      cnt.set(["0.22", "−0.94", "0.16"]);
      return { update: function (t) { for (var i = 0; i < vs.length; i++) drawVec(vs[i], t); } };
    });

  /* ============ scene 3 — PCGrad surgery ============ */
  step("When two gradients fight, PCGrad deletes one task's conflicting component.",
    "cos −0.94 → 0.00; the surviving g_A′ no longer cancels g_B",
    function (g) {
      TX(g, 40, 120, "Surgery on the shared trunk: strip the part of g_A that cancels g_B.", { "font-size": 16 });
      vecPanel(g, 250, 270, "before: clash", C.red);
      vecPanel(g, 700, 270, "after: PCGrad", C.teal);
      var vs = [
        vec(g, 250, 270, GA, C.teal, null, 0),
        vec(g, 250, 270, GBc, C.red, null, 0.05),
        vec(g, 250, 270, [0.05, 0.15], C.dim, "6 4", 0.15),
        vec(g, 700, 270, GA, C.dim, "5 5", 0),
        vec(g, 700, 270, GBc, C.red, null, 0.05)
      ];
      TX(g, 368, 250, "g_A", { "font-size": 15, fill: C.teal });
      TX(g, 100, 234, "g_B = (−0.8, 0.2)", { "font-size": 14, fill: C.red });
      TX(g, 268, 296, "naive avg (0.05, 0.15)", { "font-size": 13, fill: C.dim });
      TX(g, 556, 232, "g_B = (−0.8, 0.2)", { "font-size": 14, fill: C.red });
      TX(g, 818, 250, "was g_A", { "font-size": 13, fill: C.dim });
      TX(g, 724, 224, "g_A′ = (0.08, 0.31)", { "font-size": 14, fill: C.teal });
      var path = S("line", { x1: 808, y1: 258, x2: 709, y2: 233, stroke: C.teal, "stroke-width": 1.5, "stroke-dasharray": "4 4", opacity: 0 }, g);
      var surg = S("line", { x1: 700, y1: 270, x2: 808, y2: 258, stroke: C.teal, "stroke-width": 3 }, g);
      var surgHead = S("polygon", { points: "0,0 0,0 0,0", fill: C.teal }, g);
      var cosTx = TX(g, 850, 175, "cos = −0.94", { "font-size": 15, "text-anchor": "end", fill: C.ink });
      var cnt = makeCounters(g, [
        { label: "cos before", c: C.red, x: 260 },
        { label: "cos after", c: C.teal, x: 500 },
        { label: "‖g_A′‖ after", c: C.ink, x: 740 }
      ]);
      cnt.set(["−0.94", "0.00", "0.32"]);
      return {
        update: function (t) {
          var i;
          for (i = 0; i < vs.length; i++) drawVec(vs[i], t);
          var e = ease(clamp((t - 0.3) * 1.7, 0, 1));
          var vx = 0.9 + (0.076 - 0.9) * e, vy = 0.1 + (0.306 - 0.1) * e;
          var ex = 700 + vx * 120, ey = 270 - vy * 120;
          surg.setAttribute("x2", ex.toFixed(1));
          surg.setAttribute("y2", ey.toFixed(1));
          var ang = Math.atan2(ey - 270, ex - 700), sz = 10;
          var p1 = [ex - sz * Math.cos(ang - 0.42), ey - sz * Math.sin(ang - 0.42)];
          var p2 = [ex - sz * Math.cos(ang + 0.42), ey - sz * Math.sin(ang + 0.42)];
          surgHead.setAttribute("points", ex + "," + ey + " " + p1[0] + "," + p1[1] + " " + p2[0] + "," + p2[1]);
          path.setAttribute("opacity", Math.min(1, e * 2).toFixed(2));
          var d = vx * -0.8 + vy * 0.2;
          var n = Math.sqrt(vx * vx + vy * vy) * Math.sqrt(0.68);
          cosTx.textContent = "cos = " + (d / n).toFixed(2);
        }
      };
    });

  /* ============ scene 4 — uncertainty weighting ============ */
  step("Uncertainty weighting: a learned σ shrinks the noisy task's share of the trunk.",
    "raw losses 2.00 vs 0.30 (6.7× apart)  →  weighted shares 0.51 vs 0.50",
    function (g) {
      TX(g, 40, 120, "Kendall–Gal: weight each loss by 1/(2σ²); σ is learned with the model.", { "font-size": 16 });
      var base = 350;
      S("line", { x1: 180, y1: base, x2: 800, y2: base, stroke: C.line }, g);
      function bar(x, h, col) {
        var r = S("rect", { x: x, y: base, width: 70, height: 0, rx: 4, fill: col }, g);
        return { r: r, h: h };
      }
      var gAraw = bar(225, 2.00 * 90, C.grey);
      var gAt = bar(315, 0.510 * 90, C.teal);
      var gBraw = bar(585, 0.30 * 90, C.grey);
      var gBt = bar(675, 0.496 * 90, C.teal);
      var l1 = TX(g, 260, 162, "L_A = 2.00", { "font-size": 15, "text-anchor": "middle", fill: C.sub });
      var l2 = TX(g, 350, 296, "0.51", { "font-size": 15, "font-weight": 700, "text-anchor": "middle", fill: C.teal });
      var l3 = TX(g, 710, 297, "0.50", { "font-size": 15, "font-weight": 700, "text-anchor": "middle", fill: C.teal });
      var eq = S("line", { x1: 315, y1: 304, x2: 745, y2: 304, stroke: C.teal, "stroke-width": 1.5, "stroke-dasharray": "5 5", opacity: 0 }, g);
      var eqTx = TX(g, 530, 294, "both ≈ 0.50", { "font-size": 14, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      TX(g, 305, 375, "task A · L = 2.00", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
      TX(g, 305, 394, "σ = 1.4 → weight ×0.255", { "font-size": 12, "text-anchor": "middle", fill: C.dim });
      TX(g, 665, 375, "task B · L = 0.30", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
      TX(g, 665, 394, "σ = 0.55 → weight ×1.653", { "font-size": 12, "text-anchor": "middle", fill: C.dim });
      var cnt = makeCounters(g, [
        { label: "A weighted share", c: C.teal, x: 260 },
        { label: "B weighted share", c: C.teal, x: 500 },
        { label: "balance", c: C.ink, x: 740 }
      ]);
      cnt.set(["0.51", "0.50", "≈ 1:1"]);
      function grow(b, e) {
        var h = b.h * e;
        b.r.setAttribute("y", (base - h).toFixed(1));
        b.r.setAttribute("height", h.toFixed(1));
      }
      return {
        update: function (t) {
          var e1 = ease(clamp(t * 1.6, 0, 1));
          var e2 = ease(clamp((t - 0.3) * 1.6, 0, 1));
          grow(gAraw, e1); grow(gBraw, e1);
          grow(gAt, e2); grow(gBt, e2);
          l1.setAttribute("opacity", e1.toFixed(2));
          l2.setAttribute("opacity", e2.toFixed(2));
          l3.setAttribute("opacity", e2.toFixed(2));
          var f = clamp((t - 0.7) * 3, 0, 1);
          eq.setAttribute("opacity", f.toFixed(2));
          eqTx.setAttribute("opacity", f.toFixed(2));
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
    TX(svg, 40, 54, "Multi-task learning: one trunk, many heads", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Every task trains the same features — and clashing gradients can cancel the whole update.", { "font-size": 17, fill: C.sub });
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