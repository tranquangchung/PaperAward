/* SCAFFOLD (ICML 2020) — animated explainer.
 *
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/scaffold-icml2020.js"></script>
 *        PaperAnim.mount(document.getElementById('stage'));
 * Optional: ?step=N (1-based) in the page URL opens the animation paused on that step.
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
  /* deterministic PRNG so every visitor sees the same clip */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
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
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }
  function legend(parent, items, y, x0) {
    var x = x0 || 40, i, it;
    for (i = 0; i < items.length; i++) {
      it = items[i];
      S("rect", { x: x, y: y - 11, width: 13, height: 13, rx: 3, fill: it.c }, parent);
      var t = TX(parent, x + 19, y, it.label, { "font-size": 15 });
      x += 19 + it.label.length * 7.6 + 26;
    }
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  step("Setup: one server, 100 clients, each with its own skewed data", "Each round: sample 20% of clients, broadcast (x, c), run K local steps, aggregate deltas", function (g) { var clients = [], i, cx, cy; S("circle", { cx: 150, cy: 250, r: 48, fill: "#182029", stroke: C.teal, "stroke-width": 2 }, g); TX(g, 150, 246, "server", { "font-size": 18, fill: C.ink, "text-anchor": "middle", "font-weight": 700 }); TX(g, 150, 272, "x, c", { "font-size": 16, fill: C.teal, "text-anchor": "middle" }); S("line", { x1: 205, y1: 225, x2: 528, y2: 178, stroke: C.teal, "stroke-width": 2 }, g); S("polygon", { points: "536,176 519,177 526,190", fill: C.teal }, g); TX(g, 268, 178, "broadcast (x, c)", { "font-size": 15, fill: C.teal }); S("line", { x1: 528, y1: 330, x2: 212, y2: 285, stroke: C.orange, "stroke-width": 2 }, g); S("polygon", { points: "204,283 220,281 214,295", fill: C.orange }, g); TX(g, 268, 348, "deltas (Δy_i, Δc_i)", { "font-size": 15, fill: C.orange }); for (i = 0; i < 12; i++) { cx = 570 + (i % 4) * 100; cy = 165 + Math.floor(i / 4) * 100; clients.push(S("circle", { cx: cx, cy: cy, r: 27, fill: "#182029", stroke: C.blue, "stroke-width": 1.6 }, g)); TX(g, cx, cy + 5, "i", { "font-size": 15, fill: C.sub, "text-anchor": "middle" }); } TX(g, 60, 402, "each client keeps its own control variate c_i", { "font-size": 14, fill: C.dim }); var ct = makeCounters(g, [{ x: 250, c: C.blue, label: "clients per round (N = 100)" }, { x: 500, c: C.teal, label: "local steps per epoch" }, { x: 750, c: C.orange, label: "server step η_g" }]); ct.set(["20%", "K = 5", "1"]); function update(t) { var cyc = Math.floor(t / 1.1) % 3, j, on; for (j = 0; j < clients.length; j++) { on = (j % 4) === cyc; clients[j].setAttribute("stroke", on ? C.teal : C.blue); clients[j].setAttribute("stroke-width", on ? 3.2 : 1.6); clients[j].setAttribute("fill", on ? "#16302a" : "#182029"); } } return { update: update }; });
  step("FedAvg: local steps drift to each client — the server update aims at the mean", "N = 2 clients · K = 3 local steps per round · the client-drift picture from Figure 1", function (g) { var y0 = 368, B = function (p, q, r, u) { return [(1 - u) * (1 - u) * p[0] + 2 * (1 - u) * u * q[0] + u * u * r[0], (1 - u) * (1 - u) * p[1] + 2 * (1 - u) * u * q[1] + u * u * r[1]]; }; S("line", { x1: 140, y1: y0, x2: 880, y2: y0, stroke: C.line, "stroke-width": 2 }, g); function sq(x, col) { S("rect", { x: x - 8, y: y0 - 8, width: 16, height: 16, fill: col }, g); } sq(345, C.ink); sq(565, C.blue); sq(765, C.blue); TX(g, 345, y0 + 32, "x*", { "font-size": 17, fill: C.ink, "text-anchor": "middle", "font-weight": 700 }); TX(g, 565, y0 + 32, "x₁*", { "font-size": 17, fill: C.blue, "text-anchor": "middle", "font-weight": 700 }); TX(g, 765, y0 + 32, "x₂*", { "font-size": 17, fill: C.blue, "text-anchor": "middle", "font-weight": 700 }); S("path", { d: "M 225 368 Q 395 212 565 368", fill: "none", stroke: C.blue, "stroke-width": 2, "stroke-dasharray": "1 8", "stroke-linecap": "round" }, g); S("path", { d: "M 225 368 Q 505 126 765 368", fill: "none", stroke: C.blue, "stroke-width": 2, "stroke-dasharray": "1 8", "stroke-linecap": "round" }, g); TX(g, 150, 128, "start x", { "font-size": 14, fill: C.dim }); S("circle", { cx: 225, cy: y0, r: 5, fill: C.sub }, g); S("line", { x1: 232, y1: y0 + 44, x2: 652, y2: y0 + 44, stroke: C.red, "stroke-width": 2.6 }, g); S("polygon", { points: "664,412 646,405 646,419", fill: C.red }, g); TX(g, 452, y0 + 76, "FedAvg target = mean of client optima — not x*", { "font-size": 15, fill: C.red, "text-anchor": "middle" }); var d1 = S("circle", { cx: 225, cy: y0, r: 7, fill: C.blue }, g); var d2 = S("circle", { cx: 225, cy: y0, r: 7, fill: C.blue }, g); var ds = S("circle", { cx: 225, cy: y0 + 44, r: 7, fill: C.red }, g); TX(g, 400, 238, "client 1", { "font-size": 14, fill: C.blue }); TX(g, 585, 150, "client 2", { "font-size": 14, fill: C.blue }); function update(t) { var u = ease(clamp((t % 4) / 3.2, 0, 1)), p1 = B([225, 368], [395, 212], [565, 368], u), p2 = B([225, 368], [505, 126], [765, 368], u); d1.setAttribute("cx", p1[0]); d1.setAttribute("cy", p1[1]); d2.setAttribute("cx", p2[0]); d2.setAttribute("cy", p2[1]); ds.setAttribute("cx", lerp(225, 664, u)); } return { update: update }; });
  step("SCAFFOLD: the correction c − c_i cancels the drift — every step aims at x*", "y ← y − η_l ( g_i(y) − c_i + c )  ·  c_i remembers client i, c is the server average", function (g) { TX(g, 480, 148, "y ← y − η_l ( g_i(y) − c_i + c )", { "font-size": 22, fill: C.ink, "text-anchor": "middle", "font-weight": 700 }); TX(g, 480, 180, "the drift term c − c_i is what FedAvg is missing", { "font-size": 15, fill: C.dim, "text-anchor": "middle" }); var y0 = 368, px = 520, py = 320; S("line", { x1: 140, y1: y0, x2: 880, y2: y0, stroke: C.line, "stroke-width": 2 }, g); S("rect", { x: 252, y: y0 - 8, width: 16, height: 16, fill: C.ink }, g); TX(g, 260, y0 + 32, "x*", { "font-size": 17, fill: C.ink, "text-anchor": "middle", "font-weight": 700 }); S("rect", { x: 692, y: y0 - 8, width: 16, height: 16, fill: C.blue }, g); TX(g, 700, y0 + 32, "x₁*", { "font-size": 17, fill: C.blue, "text-anchor": "middle", "font-weight": 700 }); S("circle", { cx: px, cy: py, r: 7, fill: C.sub }, g); TX(g, px, py - 16, "y_i", { "font-size": 14, fill: C.sub, "text-anchor": "middle" }); S("line", { x1: px + 14, y1: py - 6, x2: 686, y2: 292, stroke: C.sub, "stroke-width": 2, "stroke-dasharray": "6 6" }, g); S("polygon", { points: "694,288 676,290 684,302", fill: C.sub }, g); TX(g, 704, 284, "g_i(y): pulls to x₁*", { "font-size": 14, fill: C.sub }); var rc = S("line", { x1: px - 14, y1: py + 10, x2: 352, y2: 354, stroke: C.red, "stroke-width": 2.4 }, g); S("polygon", { points: "344,358 362,356 354,344", fill: C.red }, g); TX(g, 330, 318, "correction c − c_i", { "font-size": 15, fill: C.red }); S("line", { x1: px - 10, y1: py + 6, x2: 272, y2: 350, stroke: C.teal, "stroke-width": 2.6 }, g); TX(g, 150, 300, "corrected step → x*", { "font-size": 15, fill: C.teal }); var dt = S("circle", { cx: px, cy: py, r: 6, fill: C.teal }, g); var dg = S("circle", { cx: px, cy: py, r: 6, fill: C.sub }, g); function update(t) { var u = (t % 3) / 3, a = [px + 14, py - 6], b = [694, 288], c3 = [px - 10, py + 6], d3 = [268, 350]; dg.setAttribute("cx", lerp(a[0], b[0], u)); dg.setAttribute("cy", lerp(a[1], b[1], u)); dt.setAttribute("cx", lerp(c3[0], d3[0], u)); dt.setAttribute("cy", lerp(c3[1], d3[1], u)); rc.setAttribute("stroke-opacity", 0.45 + 0.55 * Math.abs(Math.sin(t * 2.4))); } return { update: update }; });
  step("One round of SCAFFOLD (Algorithm 1): five moves, clients stay stateful", "c_i survives between rounds — the correction only works because clients remember", function (g) { var defs = [[60, 170, 210, 76, "1 · broadcast", "(x, c) to sampled clients"], [320, 170, 300, 76, "2 · K local steps", "y ← y − η_l ( g_i − c_i + c )"], [660, 170, 245, 76, "3 · refresh c_i", "c_i ← c_i − c + (x − y_i)/(K η_l)"], [670, 330, 230, 76, "4 · send deltas", "(Δy_i, Δc_i) back to server"], [60, 330, 560, 76, "5 · server update", "average: x += η_g · Δx,  c += (|S|/N) · Δc"]], boxes = [], i, d; for (i = 0; i < 5; i++) { d = defs[i]; boxes.push(S("rect", { x: d[0], y: d[1], width: d[2], height: d[3], rx: 10, fill: "#182029", stroke: C.line, "stroke-width": 1.4 }, g)); TX(g, d[0] + d[2] / 2, d[1] + 32, d[4], { "font-size": 16, fill: C.ink, "text-anchor": "middle", "font-weight": 700 }); TX(g, d[0] + d[2] / 2, d[1] + 56, d[5], { "font-size": 13.5, fill: C.dim, "text-anchor": "middle" }); } S("line", { x1: 272, y1: 208, x2: 312, y2: 208, stroke: C.sub, "stroke-width": 2 }, g); S("polygon", { points: "320,208 304,201 304,215", fill: C.sub }, g); S("line", { x1: 622, y1: 208, x2: 652, y2: 208, stroke: C.sub, "stroke-width": 2 }, g); S("polygon", { points: "660,208 644,201 644,215", fill: C.sub }, g); S("line", { x1: 782, y1: 248, x2: 782, y2: 322, stroke: C.sub, "stroke-width": 2 }, g); S("polygon", { points: "782,330 775,314 789,314", fill: C.sub }, g); S("line", { x1: 668, y1: 368, x2: 628, y2: 368, stroke: C.sub, "stroke-width": 2 }, g); S("polygon", { points: "620,368 636,361 636,375", fill: C.sub }, g); S("line", { x1: 165, y1: 328, x2: 165, y2: 254, stroke: C.sub, "stroke-width": 2 }, g); S("polygon", { points: "165,246 158,262 172,262", fill: C.sub }, g); TX(g, 480, 452, "clients are stateful: c_i is kept between rounds — like momentum", { "font-size": 15, fill: C.dim, "text-anchor": "middle" }); function update(t) { var act = Math.floor(t * 1.3) % 5, j; for (j = 0; j < 5; j++) { boxes[j].setAttribute("stroke", j === act ? C.teal : C.line); boxes[j].setAttribute("stroke-width", j === act ? 2.6 : 1.4); } } return { update: update }; });
  step("Why it is faster: FedAvg slows as heterogeneity G grows, SCAFFOLD does not", "simulated quadratics · error vs rounds · curves drawn left to right", function (g) { var paths = [], defs = [[4, C.teal], [1.2, C.blue], [0.55, C.orange], [0.25, C.red]], i, j, rate, col, pts, dstr, p, L; S("line", { x1: 170, y1: 430, x2: 890, y2: 430, stroke: C.line, "stroke-width": 2 }, g); S("line", { x1: 170, y1: 430, x2: 170, y2: 140, stroke: C.line, "stroke-width": 2 }, g); TX(g, 530, 462, "rounds r", { "font-size": 14, fill: C.dim, "text-anchor": "middle" }); TX(g, 170, 124, "error  f(x_r) − f(x*)", { "font-size": 14, fill: C.dim, "text-anchor": "middle" }); legend(g, [{ c: C.teal, label: "SCAFFOLD (any G)" }, { c: C.blue, label: "FedAvg G = 1" }, { c: C.orange, label: "G = 10" }, { c: C.red, label: "G = 100" }], 118, 260); for (i = 0; i < 4; i++) { rate = defs[i][0]; col = defs[i][1]; pts = []; for (j = 0; j <= 48; j++) { pts.push((170 + j * 15) + "," + (430 - 270 * Math.exp(-rate * j / 48))); } dstr = "M " + pts.join(" L "); p = S("path", { d: dstr, fill: "none", stroke: col, "stroke-width": 2.4 }, g); L = p.getTotalLength(); if (!L || L < 10) L = 1200; p.setAttribute("stroke-dasharray", L + " " + L); p.setAttribute("stroke-dashoffset", L); paths.push({ p: p, L: L }); } TX(g, 530, 486, "simulated quadratics: K = 2 → ≈ 2× SGD · K = 10 → ≈ 5× SGD · SCAFFOLD rate independent of G", { "font-size": 14, fill: C.dim, "text-anchor": "middle" }); function update(t) { var u = clamp(t / 1.0, 0, 1), k; for (k = 0; k < paths.length; k++) { paths[k].p.setAttribute("stroke-dashoffset", paths[k].L * (1 - u)); } } return { update: update }; });
  step("Headline: under full heterogeneity only SCAFFOLD gets there fast", "rounds to reach 0.5 test accuracy · EMNIST · 0% data similarity · 20 epochs · Table 3", function (g) { var base = 430, bars = [], labs = [], defs = [[230, 317, C.blue, "SGD"], [420, 1050, C.dim, "FedAvg"], [610, 1050, C.dim, "FedProx"], [800, 266, C.teal, "SCAFFOLD"]], i, d, scale = 240 / 1050; TX(g, 480, 126, "Rounds to reach 0.5 test accuracy — EMNIST, 0% similarity, 20 epochs", { "font-size": 20, fill: C.ink, "text-anchor": "middle", "font-weight": 700 }); TX(g, 480, 154, "Table 3 · fully non-IID (label-sorted shards) · 1k+ = not reached in budget", { "font-size": 14, fill: C.dim, "text-anchor": "middle" }); for (i = 0; i < 4; i++) { d = defs[i]; bars.push(S("rect", { x: d[0] - 48, y: base, width: 96, height: 0, fill: d[2], rx: 4 }, g)); labs.push(TX(g, d[0], base - d[1] * scale - 10, d[1] === 1050 ? "1k+" : String(d[1]), { "font-size": 22, fill: d[2], "text-anchor": "middle", "font-weight": 800 })); TX(g, d[0], base + 28, d[3], { "font-size": 16, fill: C.sub, "text-anchor": "middle" }); } TX(g, 480, 478, "SGD 317 · FedAvg and FedProx: 1k+ rounds · SCAFFOLD 266 — fastest under skew", { "font-size": 15, fill: C.ink, "text-anchor": "middle" }); function update(t) { var u = ease(clamp(t / 1.5, 0, 1)), k; for (k = 0; k < bars.length; k++) { bars[k].setAttribute("y", base - defs[k][1] * scale * u); bars[k].setAttribute("height", defs[k][1] * scale * u); labs[k].setAttribute("opacity", u); } } return { update: update }; });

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
TX(svg, 40, 54, "SCAFFOLD: Correcting Client Drift", { "font-size": 33, fill: C.ink });
    TX(svg, 40, 84, "Karimireddy et al. · EPFL / Google Research · ICML 2020 · control variates cancel FedAvg's client drift", { "font-size": 16, fill: C.sub });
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
