/* MAPPO: PPO Wins in Cooperative MARL — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/ppo-mas-neurips2022.js"></script>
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
  return S("rect", {x: x, y: y, width: w, height: h, rx: 8, fill: fill || "none",
    stroke: stroke || C.line, "stroke-width": 1.5}, g);
}
function dot(g, x, y, r, c) {
  return S("circle", {cx: x, cy: y, r: r, fill: c}, g);
}

step("Every agent learns at once, so everyone's world keeps moving", "Cooperative MARL: n agents, one shared reward R(s, A)", function (g) {
  box(g, 60, 130, 320, 310);
  TX(g, 220, 158, "the world (MPE-like)", {"text-anchor": "middle", fill: C.sub, "font-size": 14});
  for (let i = 1; i < 4; i++) S("line", {x1: 60 + i * 80, y1: 170, x2: 60 + i * 80, y2: 440, stroke: C.line, "stroke-width": 0.5, opacity: 0.5}, g);
  const marks = [[140, 250], [300, 210], [220, 380], [330, 330]];
  marks.forEach(function (m) { dot(g, m[0], m[1], 7, C.orange); });
  const cols = [C.teal, C.blue, C.red];
  const ags = cols.map(function (c, i) { return dot(g, 110 + i * 60, 300 + i * 30, 9, c); });
  TX(g, 660, 168, "Why on-policy MARL was written off", {"text-anchor": "middle", fill: C.ink, "font-size": 19});
  const lines = [
    "All agents update simultaneously:",
    "  the environment each agent faces never sits still",
    "Stale Q-targets and old data compound the drift",
    "PPO got the blame: 'too sample-inefficient, too fragile'"
  ];
  const tx = lines.map(function (s, i) {
    return TX(g, 460, 225 + i * 46, s, {"text-anchor": "start", fill: i === 3 ? C.red : C.sub, "font-size": 15});
  });
  const punch = TX(g, 460, 430, "This paper: PPO was just badly implemented.", {"text-anchor": "start", fill: C.teal, "font-size": 17});
  return {update: function (t) {
    ags.forEach(function (a, i) {
      const ph = t * 6.28 + i * 2.1;
      a.setAttribute("cx", 160 + i * 55 + 60 * Math.sin(ph));
      a.setAttribute("cy", 300 + i * 25 + 55 * Math.cos(ph * 0.8));
    });
    tx.forEach(function (n, i) { n.setAttribute("opacity", clamp(t * 5 - i * 1.1, 0, 1)); });
    punch.setAttribute("opacity", clamp(t * 5 - 4.2, 0, 1));
  }};
});

step("MAPPO: actors stay local; only the critic sees the global state", "Centralized training, decentralized execution (CTDE)", function (g) {
  box(g, 560, 115, 340, 150);
  TX(g, 730, 140, "global state s(t)", {"text-anchor": "middle", fill: C.sub, "font-size": 14});
  for (let i = 1; i < 4; i++) S("line", {x1: 560 + i * 85, y1: 150, x2: 560 + i * 85, y2: 265, stroke: C.line, "stroke-width": 0.5, opacity: 0.5}, g);
  dot(g, 640, 200, 6, C.orange); dot(g, 820, 230, 6, C.orange);
  const wags = [dot(g, 620, 240, 7, C.teal), dot(g, 720, 180, 7, C.blue), dot(g, 800, 245, 7, C.red)];
  const chips = ["o(1)", "o(2)", "o(3)"];
  chips.forEach(function (c, i) {
    box(g, 60 + i * 90, 300, 70, 40);
    TX(g, 95 + i * 90, 326, c, {"text-anchor": "middle", fill: C.ink, "font-size": 15});
    S("line", {x1: 95 + i * 90, y1: 340, x2: 95 + i * 90, y2: 395, stroke: C.dim, "stroke-width": 1.5}, g);
  });
  S("line", {x1: 95, y1: 395, x2: 490, y2: 395, stroke: C.dim, "stroke-width": 1.5}, g);
  S("line", {x1: 490, y1: 395, x2: 490, y2: 373, stroke: C.dim, "stroke-width": 1.5}, g);
  S("path", {d: "M490 365 l-5 9 h10 z", fill: C.dim}, g);
  box(g, 420, 300, 140, 64, "rgba(45,212,167,0.08)", C.teal);
  TX(g, 490, 328, "actor", {"text-anchor": "middle", fill: C.teal, "font-size": 16});
  TX(g, 490, 350, "pi_theta", {"text-anchor": "middle", fill: C.sub, "font-size": 13});
  S("line", {x1: 570, y1: 350, x2: 618, y2: 350, stroke: C.teal, "stroke-width": 2}, g);
  S("path", {d: "M626 350 l-9 -5 v10 z", fill: C.teal}, g);
  TX(g, 668, 355, "actions a(1..3)", {"text-anchor": "start", fill: C.sub, "font-size": 14});
  box(g, 620, 415, 220, 55, "rgba(90,167,240,0.08)", C.blue);
  TX(g, 730, 438, "critic V_phi(s)", {"text-anchor": "middle", fill: C.blue, "font-size": 15});
  TX(g, 730, 458, "training only", {"text-anchor": "middle", fill: C.dim, "font-size": 12});
  S("line", {x1: 730, y1: 272, x2: 730, y2: 405, stroke: C.blue, "stroke-width": 2}, g);
  S("path", {d: "M730 415 l-5 -9 h10 z", fill: C.blue}, g);
  S("line", {x1: 648, y1: 413, x2: 648, y2: 315, stroke: C.blue, "stroke-width": 2}, g);
  S("line", {x1: 648, y1: 315, x2: 568, y2: 315, stroke: C.blue, "stroke-width": 2}, g);
  S("path", {d: "M560 315 l9 -5 v10 z", fill: C.blue}, g);
  TX(g, 604, 305, "A-hat", {"text-anchor": "middle", fill: C.blue, "font-size": 13});
  TX(g, 240, 430, "actors: local observations only", {"text-anchor": "middle", fill: C.dim, "font-size": 14});
  return {update: function (t) {
    wags.forEach(function (a, i) {
      const ph = t * 6.28 + i * 1.7;
      a.setAttribute("cx", 640 + i * 80 + 50 * Math.sin(ph));
      a.setAttribute("cy", 210 + 35 * Math.cos(ph));
    });
  }};
});

step("The critic's input is the real design choice", "Critic-input schemes from Figures 3-4", function (g) {
  TX(g, 480, 118, "How much may the centralized critic see?", {"text-anchor": "middle", fill: C.ink, "font-size": 18});
  const rows = [
    ["CL", "concatenate every agent's local observation", "dimension grows with n; hides facts nobody saw", "fails on many agents", C.red],
    ["EP", "the environment-provided global state", "misses agent id, own actions, own cards", "subpar on hard maps", C.orange],
    ["AS", "EP + agent i's own observation", "global state and local facts in one input", "strong", C.teal],
    ["FP", "AS minus duplicated features", "same information, compact input", "strongest", C.teal]
  ];
  const nodes = rows.map(function (r, i) {
    const y = 165 + i * 76;
    const grp = S("g", {}, g);
    box(grp, 70, y - 26, 830, 56);
    TX(grp, 100, y + 8, r[0], {"text-anchor": "middle", fill: C.ink, "font-size": 18});
    TX(grp, 150, y - 2, r[1], {"text-anchor": "start", fill: C.sub, "font-size": 14});
    TX(grp, 150, y + 20, r[2], {"text-anchor": "start", fill: C.dim, "font-size": 13});
    TX(grp, 890, y + 8, r[3], {"text-anchor": "end", fill: r[4], "font-size": 15});
    return grp;
  });
  return {update: function (t) {
    nodes.forEach(function (n, i) { n.setAttribute("opacity", clamp(t * 6 - i * 1.3, 0.15, 1)); });
    const hot = t > 0.72 ? 1 : 0;
    nodes[2].setAttribute("opacity", hot ? 1 : clamp(t * 6 - 2.6, 0.15, 1));
    nodes[3].setAttribute("opacity", hot ? 1 : clamp(t * 6 - 3.9, 0.15, 1));
  }};
});

step("Five implementation fixes decide whether PPO works in MARL", "Section 5: value norm, value inputs, epochs, mini-batches, clipping", function (g) {
  TX(g, 480, 118, "The recipe: five factors, each with a failure mode", {"text-anchor": "middle", fill: C.ink, "font-size": 18});
  const items = [
    ["1", "Normalize value targets with running stats (PopArt)", "never hurt; Spread collapses without it"],
    ["2", "Agent-specific global critic input (AS / FP)", "CL and EP fail on many-agent / hard maps"],
    ["3", "Few epochs: 15 easy, 5 or 10 hard", "15 epochs plateaus on hard SMAC maps"],
    ["4", "At most 2 mini-batches - often just 1", "4 mini-batches solve none of the maps"],
    ["5", "Clipping epsilon below 0.2, large batch", "0.2-0.5 often suboptimal; small batch starves"]
  ];
  const rows = items.map(function (it, i) {
    const y = 170 + i * 62;
    const grp = S("g", {}, g);
    S("circle", {cx: 95, cy: y, r: 17, fill: "none", stroke: C.teal, "stroke-width": 1.5}, grp);
    TX(grp, 95, y + 6, it[0], {"text-anchor": "middle", fill: C.teal, "font-size": 16});
    TX(grp, 130, y - 2, it[1], {"text-anchor": "start", fill: C.ink, "font-size": 16});
    TX(grp, 130, y + 20, it[2], {"text-anchor": "start", fill: C.dim, "font-size": 13});
    return grp;
  });
  return {update: function (t) {
    rows.forEach(function (r, i) { r.setAttribute("opacity", clamp(t * 6 - i * 1.1, 0, 1)); });
  }};
});

step("SMAC: on-policy MAPPO matches or beats the off-policy state of the art", "Win rate over 32 eval games, 10M steps (Table 1)", function (g) {
  const base = 430, sc = 2.9;
  S("line", {x1: 120, y1: base, x2: 900, y2: base, stroke: C.line, "stroke-width": 2}, g);
  TX(g, 90, base + 4, "0%", {"text-anchor": "end", fill: C.dim, "font-size": 13});
  TX(g, 90, base - 100 * sc + 4, "100%", {"text-anchor": "end", fill: C.dim, "font-size": 13});
  S("line", {x1: 120, y1: base - 100 * sc, x2: 900, y2: base - 100 * sc, stroke: C.line, "stroke-width": 1, "stroke-dasharray": "4 4"}, g);
  const groups = [
    {x: 250, label: "27m_vs_30m", vals: [39.1, 93.8]},
    {x: 560, label: "corridor", vals: [84.4, 100.0]}
  ];
  const bars = [], labs = [];
  groups.forEach(function (gp) {
    TX(g, gp.x + 63, base + 26, gp.label, {"text-anchor": "middle", fill: C.sub, "font-size": 15});
    gp.vals.forEach(function (v, j) {
      const x = gp.x + j * 90;
      bars.push({el: S("rect", {x: x, y: base, width: 56, height: 0, rx: 4, fill: j ? C.teal : C.red}, g), v: v, x: x});
      labs.push({el: TX(g, x + 28, base - 10, "", {"text-anchor": "middle", fill: C.ink, "font-size": 15}), v: v});
    });
  });
  TX(g, 760, 150, "QMix (off-policy)", {"text-anchor": "start", fill: C.red, "font-size": 14});
  S("rect", {x: 736, y: 140, width: 14, height: 14, rx: 3, fill: C.red}, g);
  TX(g, 760, 180, "MAPPO(FP)", {"text-anchor": "start", fill: C.teal, "font-size": 14});
  S("rect", {x: 736, y: 170, width: 14, height: 14, rx: 3, fill: C.teal}, g);
  TX(g, 480, 480, "MAPPO is comparable to or superior to RODE in 10 of 14 maps", {"text-anchor": "middle", fill: C.sub, "font-size": 15});
  return {update: function (t) {
    const e = ease(t);
    bars.forEach(function (b) {
      const h = b.v * sc * e;
      b.el.setAttribute("height", h);
      b.el.setAttribute("y", base - h);
    });
    labs.forEach(function (l) {
      l.el.textContent = (l.v * e).toFixed(1) + "%";
      l.el.setAttribute("y", base - l.v * sc * e - 10);
    });
  }};
});

step("One recipe, four testbeds: no domain-specific tweaks anywhere", "Headline results from Tables 1-3 and Figure 1", function (g) {
  const tiles = [
    {x: 50, y: 125, label: "SMAC 3s5z - win rate", val: 96.9, suf: "%", note: "ties IPPO; QMix reaches 88.3"},
    {x: 490, y: 125, label: "GRF 3v.1 - match success", val: 88.03, suf: "%", note: "QMix: 8.12; no pretraining used"},
    {x: 50, y: 280, label: "Hanabi 5-player - score / 25", val: 23.04, suf: "", note: "IPPO 20.75; margin grows with team size"},
    {x: 490, y: 280, label: "MPE final returns", val: null, note: "MAPPO matches QMix, beats MADDPG; IPPO competitive too"}
  ];
  const nums = [];
  tiles.forEach(function (tl) {
    box(g, tl.x, tl.y, 420, 130);
    TX(g, tl.x + 22, tl.y + 32, tl.label, {"text-anchor": "start", fill: C.sub, "font-size": 15});
    if (tl.val === null) {
      TX(g, tl.x + 22, tl.y + 84, "= QMix", {"text-anchor": "start", fill: C.teal, "font-size": 36});
    } else {
      nums.push({el: TX(g, tl.x + 22, tl.y + 84, "0", {"text-anchor": "start", fill: C.teal, "font-size": 36}), tl: tl});
    }
    TX(g, tl.x + 22, tl.y + 112, tl.note, {"text-anchor": "start", fill: C.dim, "font-size": 13});
  });
  const punch = TX(g, 480, 462, "On-policy PPO was never the problem - the implementation was.", {"text-anchor": "middle", fill: C.ink, "font-size": 18});
  return {update: function (t) {
    const e = ease(clamp(t * 1.3, 0, 1));
    nums.forEach(function (n) {
      const dec = String(n.tl.val).split(".")[1] ? String(n.tl.val).split(".")[1].length : 0;
      n.el.textContent = (n.tl.val * e).toFixed(dec) + n.tl.suf;
    });
    punch.setAttribute("opacity", clamp(t * 2 - 1, 0, 1));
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
    TX(svg, 40, 54, "MAPPO: PPO Wins in Cooperative MARL", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "The Surprising Effectiveness of PPO in Cooperative, Multi-Agent Games — Yu et al., NeurIPS 2022", { "font-size": 17, fill: C.sub });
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