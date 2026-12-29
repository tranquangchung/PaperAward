/* Neural Ordinary Differential Equations — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/neural-ode-neurips2018.js"></script>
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
  /* arrow: horizontal line with head at right end; .grow(e) animates it 0→1 */
  function arrow(g, x, y, len, color, w) {
    var grp = S("g", {}, g);
    var ln = S("line", { x1: x, y1: y, x2: x + 2, y2: y, stroke: color, "stroke-width": w || 3 }, grp);
    var hd = S("path", { d: "M" + (x + len) + " " + y + " l-9 -5 v10 z", fill: color, opacity: 0 }, grp);
    return {
      g: grp,
      grow: function (e) {
        ln.setAttribute("x2", x + Math.max(2, len * e - 9));
        hd.setAttribute("transform", "translate(" + (-(1 - e) * len) + ",0)");
        hd.setAttribute("opacity", e > 0.03 ? 1 : 0);
      }
    };
  }

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };
  var UNITS = ["#f5a623", "#2dd4a7", "#5aa7f0", "#c084fc", "#f472b6", "#facc15", "#34d399", "#fb923c"];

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

function box(g, x, y, w, h, fill, stroke) {
  const r = S("rect", {x: x, y: y, width: w, height: h, rx: 8, fill: fill || "none",
    stroke: stroke || C.line, "stroke-width": 1.5}, g);
  return r;
}
function dot(g, x, y, r, c) {
  return S("circle", {cx: x, cy: y, r: r, fill: c}, g);
}
function path(g, pts, c, w, dash) {
  const d = pts.map(function (p, i) { return (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1); }).join(" ");
  const a = {d: d, stroke: c, "stroke-width": w || 2, fill: "none"};
  if (dash) a["stroke-dasharray"] = dash;
  return S("path", a, g);
}

step("A ladder of fixed steps vs a vector field you integrate anywhere", "ResNet blocks are Euler steps; the ODE is the limit", function (g) {
  const circles = [], ladder = [];
  TX(g, 210, 128, "ResNet: fixed ladder", {"text-anchor": "middle", fill: C.sub, "font-size": 15});
  for (let i = 0; i < 5; i++) ladder.push(S("line", {x1: 210, y1: 150 + i * 62, x2: 210, y2: 150 + (i + 1) * 62, stroke: C.dim, "stroke-width": 2}, g));
  for (let i = 0; i < 5; i++) circles.push(dot(g, 210, 150 + i * 62, 9, C.line));
  circles[0].setAttribute("fill", C.teal);
  TX(g, 210, 470, "h(t+1) = h(t) + f(h(t))", {"text-anchor": "middle", fill: C.dim, "font-size": 15});
  TX(g, 690, 110, "ODE-Net: one vector field", {"text-anchor": "middle", fill: C.sub, "font-size": 15});
  const trajs = [];
  for (let k = 0; k < 4; k++) {
    const pts = [];
    for (let s = 0; s <= 24; s++) {
      const y = 430 - s * 12.5;
      pts.push([560 + k * 85 + 34 * Math.sin((430 - y) / 80 + k * 1.3), y]);
    }
    trajs.push(path(g, pts, C.line, 1.5));
  }
  const mover = dot(g, 560, 430, 8, C.teal);
  const field = [];
  for (let fy = 160; fy <= 420; fy += 65) for (let fx = 545; fx <= 880; fx += 67) field.push([fx, fy]);
  field.forEach(function (p) { S("line", {x1: p[0] - 12, y1: p[1], x2: p[0] + 12, y2: p[1] - 4, stroke: C.dim, "stroke-width": 1, opacity: 0.5}, g); });
  TX(g, 690, 470, "dz/dt = f(z, t, theta)", {"text-anchor": "middle", fill: C.dim, "font-size": 15});
  return {update: function (t) {
    const lit = t * 5;
    circles.forEach(function (c, i) { c.setAttribute("fill", lit > i + 0.5 ? C.teal : C.line); });
    const s = ease(t) * 24;
    const y = 430 - s * 12.5;
    mover.setAttribute("cy", y);
    mover.setAttribute("cx", 560 + 2 * 85 + 34 * Math.sin((430 - y) / 80 + 2 * 1.3));
  }};
});

step("The solver picks the steps: easy inputs take few, hard inputs take many", "adaptive RK4(5) with a tolerance — NFE counts vector-field calls", function (g) {
  TX(g, 140, 176, "easy input", {"text-anchor": "start", fill: C.sub, "font-size": 15});
  TX(g, 140, 311, "hard input", {"text-anchor": "start", fill: C.sub, "font-size": 15});
  path(g, [[140, 200], [860, 200]], C.line, 2);
  path(g, [[140, 335], [400, 320], [520, 350], [700, 310], [860, 335]], C.line, 2);
  const easy = [], hard = [];
  for (let i = 0; i <= 6; i++) easy.push(dot(g, 140 + i * 120, 200, 6, C.teal));
  const hx = [140, 220, 260, 340, 380, 460, 520, 560, 640, 700, 780, 860];
  hx.forEach(function (x, i) { hard.push(dot(g, x, 335 - 12 * Math.sin(i / 2), 6, C.orange)); });
  const ctr = makeCounters(g, [{x: 330, c: C.teal, label: "NFE - easy"}, {x: 640, c: C.orange, label: "NFE - hard"}]);
  return {update: function (t) {
    const ne = Math.floor(t * 6.999), nh = Math.floor(t * 11.999);
    easy.forEach(function (d, i) { d.setAttribute("opacity", i <= ne ? 1 : 0.15); });
    hard.forEach(function (d, i) { d.setAttribute("opacity", i <= nh ? 1 : 0.15); });
    ctr.set([fmt(Math.round(t * 6)), fmt(Math.round(t * 12))]);
  }};
});

step("The adjoint runs one ODE backwards: gradients without storing the forward pass", "da/dt = -a^T df/dz  ·  memory O(1) in depth", function (g) {
  TX(g, 90, 205, "forward", {"text-anchor": "end", fill: C.blue, "font-size": 15});
  TX(g, 90, 385, "adjoint", {"text-anchor": "end", fill: C.red, "font-size": 15});
  const fwd = [], adj = [];
  for (let s = 0; s <= 30; s++) {
    const x = 140 + s * 22.6;
    fwd.push([x, 250 - 90 * Math.sin(Math.PI * s / 30)]);
    adj.push([x, 380 + 70 * Math.sin(Math.PI * s / 30)]);
  }
  path(g, fwd, C.blue, 2.5);
  path(g, adj, C.red, 2.5);
  for (let i = 0; i <= 4; i++) {
    dot(g, 140 + i * 170, 250 - 90 * Math.sin(Math.PI * i * 7.5 / 30), 5, C.blue);
    dot(g, 140 + i * 170, 380 + 70 * Math.sin(Math.PI * i * 7.5 / 30), 5, C.red);
  }
  S("line", { x1: 830, y1: 300, x2: 768, y2: 300, stroke: C.red, "stroke-width": 2.5 }, g);
  S("path", { d: "M760 300 l9 -5 v10 z", fill: C.red }, g);
  TX(g, 795, 288, "t runs backwards", {"text-anchor": "middle", fill: C.red, "font-size": 13});
  const bF = dot(g, 140, 250, 8, C.blue), bA = dot(g, 820, 380, 8, C.red);
  return {update: function (t) {
    const s = ease(t) * 30;
    const i = Math.min(29, Math.floor(s)), fr = s - i;
    const xf = 140 + s * 22.6;
    bF.setAttribute("cx", xf);
    bF.setAttribute("cy", 250 - 90 * Math.sin(Math.PI * s / 30));
    bA.setAttribute("cx", 820 - s * 22.6);
    bA.setAttribute("cy", 380 + 70 * Math.sin(Math.PI * s / 30));
  }};
});

step("Continuous change of variables: the trace replaces every log-determinant", "d log p / dt = -tr(df/dz) — forward scores data, backward samples", function (g) {
  const rnd = mulberry32(7);
  const N = 110, gz = [], mn = [];
  for (let i = 0; i < N; i++) {
    const u1 = (rnd() + rnd() + rnd() - 1.5) * 60, u2 = (rnd() + rnd() + rnd() - 1.5) * 60;
    gz.push([250 + u1, 290 + u2]);
    if (i % 2 === 0) { const a = Math.PI * (i / N) * 2; mn.push([640 + 78 * Math.cos(a), 300 + 78 * Math.sin(a) * 0.9]); }
    else { const a = Math.PI + Math.PI * ((i - 1) / N) * 2; mn.push([700 + 78 * Math.cos(a), 320 - 78 * Math.sin(a) * 0.9]); }
  }
  TX(g, 250, 150, "noise  p(z0)", {"text-anchor": "middle", fill: C.sub, "font-size": 15});
  TX(g, 670, 150, "data  p(z1)", {"text-anchor": "middle", fill: C.sub, "font-size": 15});
  gz.slice(0, 60).forEach(function (p) { dot(g, p[0], p[1], 3, C.dim).setAttribute("opacity", 0.35); });
  const ds = gz.map(function (p) { return dot(g, p[0], p[1], 3, C.orange); });
  const aF = arrow(g, 420, 290, 90, C.teal, 2.5); aF.grow(1);
  TX(g, 465, 272, "integrate backwards", {"text-anchor": "middle", fill: C.teal, "font-size": 13});
  TX(g, 480, 462, "log p(z1) = log p(z0) - integral of tr(df/dz) dt", {"text-anchor": "middle", fill: C.dim, "font-size": 15});
  return {update: function (t) {
    const e = ease(t);
    ds.forEach(function (d, i) {
      d.setAttribute("cx", lerp(gz[i][0], mn[i][0], e));
      d.setAttribute("cy", lerp(gz[i][1], mn[i][1], e));
    });
  }};
});

step("MNIST: about the same error as ResNet-110, with flat memory (Table 1)", "error (%) — bar height; params and memory scaling under each bar", function (g) {
  const models = [["1-L MLP", 1.60, "0.24M", "-"], ["ResNet-110", 0.41, "0.60M", "O(L)"],
                  ["RK-Net", 0.47, "0.22M", "O(L~)"], ["ODE-Net", 0.42, "0.22M", "O(1)"]];
  const bars = [];
  S("line", {x1: 130, y1: 420, x2: 880, y2: 420, stroke: C.line, "stroke-width": 2}, g);
  models.forEach(function (m, i) {
    const x = 200 + i * 180, h = m[1] * 160;
    const b = S("rect", {x: x - 45, y: 420, width: 90, height: 0, rx: 4,
      fill: i === 3 ? C.teal : C.blue, opacity: i === 3 ? 1 : 0.55}, g);
    bars.push([b, h, i]);
    TX(g, x, 420 - h - 12, m[1].toFixed(2) + "%", {"text-anchor": "middle", fill: C.ink, "font-size": 16});
    TX(g, x, 444, m[0], {"text-anchor": "middle", fill: C.sub, "font-size": 14});
    TX(g, x, 464, m[2] + " params · mem " + m[3], {"text-anchor": "middle", fill: C.dim, "font-size": 12});
  });
  return {update: function (t) {
    bars.forEach(function (e) {
      const gr = ease(clamp(t * 1.4 - e[2] * 0.12));
      e[0].setAttribute("height", (e[1] * gr).toFixed(1));
      e[0].setAttribute("y", (420 - e[1] * gr).toFixed(1));
    });
  }};
});

step("Headline: the ODE decoder interpolates the gaps in sparse series (Table 2, Fig 8)", "rotating spirals observed at 30 of 100 time points", function (g) {
  function spiral(cx, cy, sc) {
    const pts = [];
    for (let s = 0; s <= 60; s++) {
      const th = s * 0.22, r = (6 + th * 9) * sc;
      pts.push([cx + r * Math.cos(th), cy + r * Math.sin(th) * 0.85]);
    }
    return pts;
  }
  TX(g, 260, 132, "RNN", {"text-anchor": "middle", fill: C.sub, "font-size": 16});
  TX(g, 700, 132, "Latent ODE", {"text-anchor": "middle", fill: C.sub, "font-size": 16});
  const spL = spiral(260, 280, 0.85), spR = spiral(700, 280, 0.85);
  const obs = [];
  for (let i = 0; i <= 12; i++) obs.push(spR[Math.round(i * 5)]);
  const obsL = obs.map(function (p, i) { return spL[i * 5]; });
  path(g, spL, C.line, 1.5);
  const rnnLine = path(g, obsL, C.red, 2.5);
  const odeLine = path(g, spR, C.teal, 2.5);
  const obsDots = obs.map(function (p) { return dot(g, p[0], p[1], 5, C.orange); });
  const obsDotsL = obs.map(function (p, i) { return dot(g, spL[i * 5][0], spL[i * 5][1], 5, C.orange); });
  TX(g, 480, 462, "RMSE 0.1642 vs 0.3937 at 30/100 obs · 0.42% MNIST at O(1) memory", {"text-anchor": "middle", fill: C.ink, "font-size": 16});
  return {update: function (t) {
    rnnLine.setAttribute("opacity", clamp(t * 2));
    odeLine.setAttribute("opacity", clamp(t * 2 - 0.4));
    obsDots.forEach(function (d, i) { d.setAttribute("opacity", clamp(t * 3 - i * 0.15)); });
    obsDotsL.forEach(function (d, i) { d.setAttribute("opacity", clamp(t * 3 - i * 0.15)); });
  }};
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
    TX(svg, 40, 54, "Neural Ordinary Differential Equations", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Chen et al., NeurIPS 2018 — ResNets as Euler steps, solved by an ODE solver", { "font-size": 17, fill: C.sub });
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