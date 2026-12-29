(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  function S(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  var C = { bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0", purple: "#a78bfa" };
  function TX(parent, x, y, str, attrs) {
    var t = S("text", Object.assign({ x: x, y: y, "font-size": 16, fill: C.sub, "font-family": "system-ui,sans-serif" }, attrs || {}), parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t * t * (3 - 2 * t); }
  function fadeIn(parts, t, a, b) {
    var p = clamp((t - a) / (b - a), 0, 1);
    parts.forEach(function (el) { el.setAttribute("opacity", p); });
    return p;
  }
  function arrow(g, x1, y1, x2, y2, col, w) {
    var line = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": w || 2 }, g);
    var ang = Math.atan2(y2 - y1, x2 - x1), hl = 9;
    var head = S("polygon", {
      points: x2 + "," + y2 + " " + (x2 - hl * Math.cos(ang - 0.4)) + "," + (y2 - hl * Math.sin(ang - 0.4)) + " " + (x2 - hl * Math.cos(ang + 0.4)) + "," + (y2 - hl * Math.sin(ang + 0.4)),
      fill: col
    }, g);
    return [line, head];
  }
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  // ---- Scene 1: one standard API ----
  step("Old Gym mixed two questions into one flag; Gymnasium splits them into a 5-tuple step.",
    "NeurIPS 2025 Datasets & Benchmarks — Gymnasium: one reset/step contract for every environment.",
    function (g) {
      var parts = [];
      var boxL = S("rect", { x: 60, y: 180, width: 380, height: 150, rx: 10, fill: "#241318", stroke: C.red, "stroke-width": 1.5 }, g);
      TX(g, 80, 212, "Old OpenAI Gym", { fill: C.red, "font-size": 18, "font-weight": 700 });
      TX(g, 80, 246, "obs, reward, done, info", { fill: C.ink, "font-size": 17, "font-family": "monospace" });
      TX(g, 80, 276, "done: episode over — or just the", { fill: C.sub, "font-size": 14 });
      TX(g, 80, 296, "time limit? one boolean for both.", { fill: C.sub, "font-size": 14 });
      parts.push(boxL);
      var boxR = S("rect", { x: 520, y: 180, width: 380, height: 150, rx: 10, fill: "#123a30", stroke: C.teal, "stroke-width": 1.5 }, g);
      TX(g, 540, 212, "Gymnasium", { fill: C.teal, "font-size": 18, "font-weight": 700 });
      TX(g, 540, 246, "obs, reward, terminated,", { fill: C.ink, "font-size": 17, "font-family": "monospace" });
      TX(g, 540, 268, "  truncated, info", { fill: C.ink, "font-size": 17, "font-family": "monospace" });
      TX(g, 540, 296, "two honest signals, one step call.", { fill: C.sub, "font-size": 14 });
      parts.push(boxR);
      var ar = arrow(g, 450, 255, 510, 255, C.orange, 3);
      var note = TX(g, 480, 400, "same code runs on any environment, unchanged", { fill: C.orange, "font-size": 18, "font-weight": 700, "text-anchor": "middle" });
      return {
        update: function (t) {
          fadeIn([boxL], t, 0.05, 0.25);
          fadeIn(parts.slice(1, 2), t, 0.3, 0.5);
          var p = ease(clamp((t - 0.3) / 0.2, 0, 1));
          ar[0].setAttribute("x2", 450 + 60 * p);
          fadeIn([ar[1]], t, 0.48, 0.55);
          fadeIn([note], t, 0.65, 0.9);
        }
      };
    });

  // ---- Scene 2: the reset/step loop ----
  step("Every environment follows one loop: reset gives an obs, step returns the 5-tuple.",
    "Section 3: env.reset() and env.step(action) are the only interface an algorithm ever needs.",
    function (g) {
      var ag = S("rect", { x: 110, y: 235, width: 200, height: 90, rx: 12, fill: "#16202b", stroke: C.blue, "stroke-width": 2 }, g);
      TX(g, 210, 275, "AGENT", { fill: C.blue, "font-size": 22, "font-weight": 800, "text-anchor": "middle" });
      TX(g, 210, 302, "policy", { fill: C.dim, "font-size": 14, "text-anchor": "middle" });
      var en = S("rect", { x: 650, y: 235, width: 200, height: 90, rx: 12, fill: "#123a30", stroke: C.teal, "stroke-width": 2 }, g);
      TX(g, 750, 275, "ENVIRONMENT", { fill: C.teal, "font-size": 20, "font-weight": 800, "text-anchor": "middle" });
      TX(g, 750, 302, "any of the suites", { fill: C.dim, "font-size": 14, "text-anchor": "middle" });
      var aTop = arrow(g, 320, 258, 640, 258, C.orange, 2.5);
      TX(g, 480, 244, "action  →", { fill: C.orange, "font-size": 17, "text-anchor": "middle", "font-weight": 700 });
      var aBot = arrow(g, 640, 302, 320, 302, C.blue, 2.5);
      TX(g, 480, 352, "← obs, reward, terminated, truncated, info", { fill: C.blue, "font-size": 16, "text-anchor": "middle", "font-weight": 700 });
      var rTop = TX(g, 480, 190, "if terminated or truncated:  env.reset()", { fill: C.sub, "font-size": 15, "text-anchor": "middle", "font-family": "monospace" });
      var dot = S("circle", { cx: 330, cy: 258, r: 7, fill: C.orange }, g);
      var dot2 = S("circle", { cx: 630, cy: 302, r: 7, fill: C.blue }, g);
      return {
        update: function (t) {
          fadeIn([ag, en], t, 0.02, 0.2);
          var p = (t * 2.2) % 1;
          dot.setAttribute("cx", 330 + 300 * ease(p));
          dot.setAttribute("opacity", p > 0.92 ? 0 : 1);
          var q = (t * 2.2 + 0.5) % 1;
          dot2.setAttribute("cx", 630 - 300 * ease(q));
          dot2.setAttribute("opacity", q > 0.92 ? 0 : 1);
          fadeIn([aTop[1], aBot[1], rTop], t, 0.4, 0.6);
        }
      };
    });

  // ---- Scene 3: termination vs truncation ----
  step("Termination ends the episode for real; truncation just hits the time limit — Eq. 1 masks only the former.",
    "Section 4.2, Eqs. (1)-(2): a truncated episode still bootstraps its next-state value.",
    function (g) {
      function lane(y, lab, col, sub, truncated) {
        TX(g, 70, y - 28, lab, { fill: col, "font-size": 18, "font-weight": 700 });
        TX(g, 70, y - 8, sub, { fill: C.dim, "font-size": 13 });
        var x0 = 250, dx = 100, ln = S("line", { x1: x0, y1: y, x2: x0 + 4 * dx, y2: y, stroke: C.line, "stroke-width": 3 }, g);
        var dots = [];
        for (var i = 0; i < 5; i++) dots.push(S("circle", { cx: x0 + i * dx, cy: y, r: 7, fill: C.blue }, g));
        var ex = x0 + 4 * dx;
        var endTx, dashed = null;
        if (truncated) {
          S("line", { x1: ex, y1: y, x2: ex + dx, y2: y, stroke: C.line, "stroke-width": 3, "stroke-dasharray": "6 6" }, g);
          dots.push(S("circle", { cx: ex + dx, cy: y, r: 7, fill: C.blue }, g));
          S("rect", { x: ex - 3, y: y - 22, width: 6, height: 44, fill: C.orange }, g);
          endTx = TX(g, ex, y + 44, "Truncated — keep going", { fill: C.orange, "font-size": 14, "text-anchor": "middle" });
        } else {
          endTx = TX(g, ex, y + 44, "Terminated — absorbing state", { fill: C.red, "font-size": 14, "text-anchor": "middle" });
          var xm = S("line", { x1: ex - 10, y1: y - 10, x2: ex + 10, y2: y + 10, stroke: C.red, "stroke-width": 4 }, g);
          var xm2 = S("line", { x1: ex - 10, y1: y + 10, x2: ex + 10, y2: y - 10, stroke: C.red, "stroke-width": 4 }, g);
          dots.endParts = [xm, xm2];
        }
        return { dots: dots, endTx: endTx, parts: dots.endParts || [] };
      }
      var A = lane(210, "Termination", C.red, "agent truly cannot continue", false);
      var B = lane(360, "Truncation", C.orange, "time limit reached", true);
      var eq = TX(g, 480, 470, "V(s_t) = r_t + gamma · (not terminated_t) · V(s_t+1)", { fill: C.ink, "font-size": 20, "text-anchor": "middle", "font-family": "monospace", "font-weight": 700 });
      var hi = S("rect", { x: 444, y: 452, width: 216, height: 26, rx: 6, fill: "none", stroke: C.orange, "stroke-width": 1.5, opacity: 0 }, g);
      var eqL = 0;
      try { eqL = eq.getComputedTextLength(); } catch (e) { eqL = 0; }
      if (!eqL) { eqL = 52 * 12; }
      var eqCw = eqL / 52;
      hi.setAttribute("x", 480 - eqL / 2 + 23 * eqCw - 2);
      hi.setAttribute("width", 18 * eqCw + 4);
      return {
        update: function (t) {
          fadeIn([A.endTx].concat(A.dots.slice(4)), t, 0.1, 0.3);
          fadeIn(B.dots.slice(5).concat([B.endTx]), t, 0.25, 0.45);
          fadeIn(A.dots.slice(0, 5), t, 0.05, 0.2);
          fadeIn(B.dots.slice(0, 5), t, 0.15, 0.3);
          A.parts.forEach(function (el) { fadeIn([el], t, 0.3, 0.45); });
          fadeIn([eq, hi], t, 0.6, 0.85);
        }
      };
    });

  // ---- Scene 4: autoreset modes (Fig 4) ----
  step("Vector sub-environments must be reset when episodes end — Gymnasium offers three autoreset modes.",
    "Section 4.3, Figure 4: white = reset observation, bold = final observation; dashed arrows = resets.",
    function (g) {
      var modes = [
        { name: "next-step", tag: "default — fastest", desc: "reset comes with next step()", col: C.teal, style: "next" },
        { name: "same-step", tag: "old Gym default", desc: "reset rides with the final obs", col: C.blue, style: "same" },
        { name: "disabled", tag: "explicit control", desc: "you call reset(mask) yourself", col: C.purple, style: "off" }
      ];
      var lanes = [];
      modes.forEach(function (m, i) {
        var y = 190 + i * 95;
        TX(g, 60, y + 6, m.name, { fill: m.col, "font-size": 18, "font-weight": 700 });
        TX(g, 60, y + 28, m.tag, { fill: C.dim, "font-size": 13 });
        var circles = [], arrows = [];
        for (var j = 0; j < 2; j++) {
          var cx = 260 + j * 200;
          circles.push(S("circle", { cx: cx, cy: y, r: 12, fill: "none", stroke: C.ink, "stroke-width": 2 }, g));
          var bold = S("circle", { cx: cx + 90, cy: y, r: 12, fill: C.ink, stroke: C.ink, "stroke-width": 4 }, g);
          circles.push(bold);
          arrows.push(arrow(g, cx + 14, y, cx + 74, y, C.dim, 2));
          if (j === 0) arrows.push(arrow(g, cx + 104, y, cx + 186, y, m.col, 2));
        }
        TX(g, 690, y + 6, m.desc, { fill: C.sub, "font-size": 14 });
        lanes.push({ circles: circles, arrows: arrows, col: m.col, y: y });
      });
      TX(g, 260, 160, "step  →        step  →        (reset shown dashed-colored)", { fill: C.dim, "font-size": 13 });
      var pulse = S("circle", { cx: 0, cy: 0, r: 18, fill: "none", stroke: C.orange, "stroke-width": 2.5, opacity: 0 }, g);
      return {
        update: function (t) {
          lanes.forEach(function (L, i) {
            var p = clamp((t - i * 0.12) / 0.35, 0, 1);
            L.circles.forEach(function (c) { c.setAttribute("opacity", clamp(p * 2, 0, 1)); });
            L.arrows.forEach(function (a) { a.forEach(function (el) { el.setAttribute("opacity", clamp(p * 2 - 0.6, 0, 1)); }); });
          });
          var ph = (t * 1.5) % 3;
          var li = Math.min(2, Math.floor(ph)), f = ph - li;
          var L = lanes[li];
          pulse.setAttribute("cx", 350 + (Math.floor(f * 2) % 2) * 200);
          pulse.setAttribute("cy", L.y);
          pulse.setAttribute("opacity", f < 0.9 ? 0.9 : 0);
        }
      };
    });

  // ---- Scene 5: vectorization benchmark (Fig 3) ----
  step("Vectorization is hardware-dependent: Async wins on a big machine, Sync wins on weak hardware.",
    "Figure 3: Lunar Lander, 10,000 total env steps; bar heights read from the paper's curves.",
    function (g) {
      function panel(x, title, sub, bars) {
        TX(g, x + 170, 178, title, { fill: C.ink, "font-size": 17, "font-weight": 700, "text-anchor": "middle" });
        TX(g, x + 170, 198, sub, { fill: C.dim, "font-size": 13, "text-anchor": "middle" });
        var base = 430, hmax = 190, out = [];
        bars.forEach(function (b, i) {
          var bx = x + 45 + i * 125;
          var rect = S("rect", { x: bx, y: base, width: 84, height: 0, rx: 6, fill: b.col }, g);
          var val = TX(g, bx + 42, base - 10, "", { fill: C.ink, "font-size": 16, "font-weight": 700, "text-anchor": "middle" });
          TX(g, bx + 42, base + 24, b.lab, { fill: C.sub, "font-size": 14, "text-anchor": "middle" });
          out.push({ rect: rect, val: val, b: b, hmax: hmax, base: base });
        });
        S("line", { x1: x + 20, y1: base, x2: x + 330, y2: base, stroke: C.line, "stroke-width": 2 }, g);
        return out;
      }
      var A = panel(60, "M3 MacBook Pro", "128 GB RAM — parallelism pays off", [
        { lab: "Async", col: C.orange, v: 90, sub: "~90k steps/s" },
        { lab: "Sync", col: C.blue, v: 50, sub: "~50k steps/s" }
      ]);
      var B = panel(560, "Google Colab", "weaker hardware — subprocess overhead", [
        { lab: "Sync", col: C.blue, v: 14, sub: "~14k steps/s" },
        { lab: "Async", col: C.orange, v: 4, sub: "~4k steps/s" }
      ]);
      var note = TX(g, 480, 490, "Custom NumPy vectorization of CartPole: ~10x faster than either built-in mode", { fill: C.teal, "font-size": 16, "font-weight": 700, "text-anchor": "middle" });
      function grow(list, t, off) {
        list.forEach(function (o, i) {
          var p = ease(clamp((t - off - i * 0.12) / 0.4, 0, 1));
          var h = o.b.v / 90 * o.hmax * p;
          o.rect.setAttribute("height", h);
          o.rect.setAttribute("y", o.base - h);
          o.val.textContent = p > 0.85 ? o.b.sub : "";
          o.val.setAttribute("y", o.base - h - 10);
        });
      }
      return { update: function (t) { grow(A, t, 0.05); grow(B, t, 0.2); fadeIn([note], t, 0.7, 0.9); } };
    });

  // ---- Scene 6: headline ----
  step("One API standardizes RL environments — algorithms run anywhere, vectorization stays swappable.",
    "Gymnasium: the community standard for RL environments, NeurIPS 2025 Datasets & Benchmarks Track.",
    function (g) {
      var big = TX(g, 480, 235, "One API. One ecosystem.", { fill: C.ink, "font-size": 40, "font-weight": 800, "text-anchor": "middle" });
      var stats = [
        { n: "5-tuple", d: "one reset/step contract", col: C.blue },
        { n: "22", d: "built-in testbeds", col: C.teal },
        { n: "3", d: "swappable vector modes", col: C.orange }
      ];
      var cards = [];
      stats.forEach(function (s, i) {
        var x = 130 + i * 250;
        var card = S("rect", { x: x, y: 290, width: 210, height: 96, rx: 10, fill: "#16202b", stroke: s.col, "stroke-width": 1.5 }, g);
        var n = TX(g, x + 105, 332, s.n, { fill: s.col, "font-size": 30, "font-weight": 800, "text-anchor": "middle" });
        var d = TX(g, x + 105, 362, s.d, { fill: C.sub, "font-size": 14, "text-anchor": "middle" });
        cards.push([card, n, d]);
      });
      var fin = TX(g, 480, 452, "Write the algorithm once — swap environments and hardware without touching code.", { fill: C.teal, "font-size": 18, "font-weight": 700, "text-anchor": "middle" });
      return {
        update: function (t) {
          fadeIn([big], t, 0.02, 0.2);
          cards.forEach(function (c, i) { fadeIn(c, t, 0.25 + i * 0.12, 0.45 + i * 0.12); });
          fadeIn([fin], t, 0.7, 0.9);
        }
      };
    });

  var TITLE = "Gymnasium: One API for RL Environments";
  var SUBTITLE = "A standardized reset/step contract, honest termination vs truncation, and swappable vectorization.";

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.textContent = "";
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border-radius:14px;padding:8px;font-family:system-ui,sans-serif;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, TITLE, { "font-size": 30, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, SUBTITLE, { "font-size": 16, fill: C.sub });
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      TX(g, 40, 118, st.caption, { "font-size": 17, fill: C.ink });
      var api = st.build(g);
      return { st: st, g: g, api: api };
    });
    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    bar.style.cssText = "display:flex;align-items:center;gap:10px;margin-top:8px;";
    root.appendChild(bar);
    function btn(label, cls, fn) {
      var b = document.createElement("button");
      b.textContent = label;
      b.style.cssText = "cursor:pointer;border:none;border-radius:8px;padding:7px 14px;color:#fff;background:" + cls + ";font-size:14px;";
      b.addEventListener("click", fn);
      bar.appendChild(b);
      return b;
    }
    btn("◀ Prev", "#3b82f6", function () { idx = (idx - 1 + scenes.length) % scenes.length; t = 0; render(); });
    var bPlay = btn("Pause", "#2dd4bf", function () { playing = !playing; render(); });
    btn("Next ▶", "#3b82f6", function () { idx = (idx + 1) % scenes.length; t = 0; render(); });
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1;color:" + C.sub + ";font-size:13px;margin-left:8px;";
    bar.appendChild(capTx);
    var indTx = document.createElement("div");
    indTx.style.cssText = "color:" + C.dim + ";font-size:13px;white-space:nowrap;";
    bar.appendChild(indTx);
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var qs = new URLSearchParams(location.search);
    if (qs.has("step")) { idx = clamp(parseInt(qs.get("step"), 10) - 1, 0, scenes.length - 1); t = 1; playing = false; }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }
    function render() {
      scenes.forEach(function (sc, i) { sc.g.setAttribute("display", i === idx ? "" : "none"); });
      var sc = scenes[idx];
      sc.api.update(clamp(t, 0, 1));
      footerTx.textContent = sc.st.footer;
      capTx.textContent = sc.st.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      if (last === null) last = ts;
      var dt = ts - last; last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      }
      render();
      raf = requestAnimationFrame(tick);
    }
    render();
    raf = requestAnimationFrame(tick);
    el._pwaDestroy = function () { cancelAnimationFrame(raf); root.remove(); };
    return { destroy: el._pwaDestroy };
  }
  var DUR = 2600, HOLD = 500;
  window.PaperAnim = { mount: mount };
})();