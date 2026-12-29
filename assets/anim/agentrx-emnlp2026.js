/* AgentRx: Diagnosing Agent Failures — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/agentrx-emnlp2026.js"></script>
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
function ramp(t, t0, d) { return clamp((t - t0) / d, 0, 1); }
function chip(g, x, y, w, h, label, color, fs) {
  box(g, x, y, w, h, "#1a222c", color);
  return TX(g, x + w / 2, y + h / 2 + 5, label, {"text-anchor": "middle", fill: color,
    "font-size": fs || 14});
}
function arrow(g, x1, y1, x2, y2, color) {
  const col = color || C.sub;
  const grp = S("g", {}, g);
  S("line", {x1: x1, y1: y1, x2: x2, y2: y2 - 6, stroke: col, "stroke-width": 2}, grp);
  S("polygon", {points: (x2 - 4) + "," + (y2 - 8) + " " + x2 + "," + y2 + " " + (x2 + 4) + "," + (y2 - 8),
    fill: col}, grp);
  return grp;
}
function flatify(els) {
  const flat = [];
  els.forEach(e => { if (Array.isArray(e[0])) e[0].forEach(el => flat.push([el, e[1]])); else flat.push(e); });
  return flat;
}
step("The agent failed. Where?", "long runs bury the failure - prompts guess", function (g) {
  const els = [];
  els.push([box(g, 70, 126, 380, 130, "#141b23", C.red), 0.04]);
  els.push([TX(g, 90, 154, "LONG, MESSY TRAJECTORIES", {fill: C.red, "font-size": 14, "font-weight": 700}), 0.08]);
  els.push([TX(g, 90, 182, "Magentic-One: median 33 steps,", {fill: C.ink, "font-size": 13}), 0.1]);
  els.push([TX(g, 90, 204, "tail reaches 130; 295 failures total,", {fill: C.sub, "font-size": 13}), 0.12]);
  els.push([TX(g, 90, 226, "68% of runs fail twice or more", {fill: C.sub, "font-size": 13}), 0.14]);
  els.push([box(g, 510, 126, 380, 130, "#141b23", C.orange), 0.18]);
  els.push([TX(g, 530, 154, "PROMPTING GUESSES", {fill: C.orange, "font-size": 14, "font-weight": 700}), 0.22]);
  els.push([TX(g, 530, 182, "Who&When*: LLM reads whole log,", {fill: C.ink, "font-size": 13}), 0.24]);
  els.push([TX(g, 530, 204, "answers 'somewhere near step X'", {fill: C.sub, "font-size": 13}), 0.26]);
  els.push([TX(g, 530, 226, "no evidence, no failure vocabulary", {fill: C.sub, "font-size": 13}), 0.28]);
  els.push([arrow(g, 450, 191, 505, 191, C.dim), 0.34]);
  els.push([TX(g, 70, 300, "On tau-bench, the baseline finds the critical step only 18.8% of the time.", {fill: C.ink, "font-size": 15}), 0.42]);
  els.push([chip(g, 70, 396, 400, 40, "Which step? Which kind of wrong?", C.orange, 13), 0.6]);
  els.push([chip(g, 490, 396, 400, 40, "And show me the receipts", C.teal, 13), 0.66]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});
step("Checks before the crash", "constraints from policy, schema, and instruction", function (g) {
  const els = [];
  els.push([chip(g, 70, 130, 250, 40, "tool schema", C.blue, 13), 0.04]);
  els.push([chip(g, 70, 186, 250, 40, "domain policy", C.blue, 13), 0.08]);
  els.push([chip(g, 70, 242, 250, 40, "instruction I", C.blue, 13), 0.12]);
  els.push([arrow(g, 325, 150, 395, 200, C.dim), 0.18]);
  els.push([arrow(g, 325, 206, 395, 210, C.dim), 0.2]);
  els.push([arrow(g, 325, 262, 395, 224, C.dim), 0.22]);
  els.push([box(g, 400, 150, 230, 96, "#141b23", C.teal), 0.26]);
  els.push([TX(g, 515, 186, "global C_G", {"text-anchor": "middle", fill: C.teal, "font-size": 15, "font-weight": 700}), 0.3]);
  els.push([TX(g, 515, 212, "holds everywhere", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.32]);
  els.push([box(g, 400, 266, 230, 96, "#141b23", C.orange), 0.36]);
  els.push([TX(g, 515, 302, "dynamic C_k^D", {"text-anchor": "middle", fill: C.orange, "font-size": 15, "font-weight": 700}), 0.4]);
  els.push([TX(g, 515, 328, "per step k", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.42]);
  els.push([TX(g, 70, 400, "C_k = C_G union C_k^D   -   e.g. tshirt_count_matches:", {fill: C.ink, "font-size": 14}), 0.52]);
  els.push([TX(g, 70, 428, "'the count the agent states must equal the count in the tool result'", {fill: C.sub, "font-size": 13}), 0.58]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});step("Guard, check, log", "only relevant constraints run; hits keep evidence", function (g) {
  const els = [];
  els.push([box(g, 70, 130, 240, 70, "#141b23", C.blue), 0.04]);
  els.push([TX(g, 190, 160, "step k arrives", {"text-anchor": "middle", fill: C.ink, "font-size": 13}), 0.08]);
  els.push([arrow(g, 190, 200, 190, 236, C.dim), 0.12]);
  els.push([box(g, 70, 240, 240, 70, "#141b23", C.orange), 0.16]);
  els.push([TX(g, 190, 268, "guard G_C applies?", {"text-anchor": "middle", fill: C.orange, "font-size": 13}), 0.2]);
  els.push([TX(g, 190, 292, "0 -> SKIP, 1 -> run check", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.22]);
  els.push([arrow(g, 315, 275, 385, 275, C.dim), 0.28]);
  els.push([box(g, 390, 240, 200, 70, "#141b23", C.teal), 0.32]);
  els.push([TX(g, 490, 268, "python / nl check", {"text-anchor": "middle", fill: C.teal, "font-size": 13}), 0.36]);
  els.push([TX(g, 490, 292, "SAT or VIOL + evidence", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.38]);
  els.push([arrow(g, 595, 275, 660, 275, C.dim), 0.44]);
  els.push([box(g, 665, 216, 225, 118, "#141b23", C.red), 0.48]);
  els.push([TX(g, 777, 244, "validation log V", {"text-anchor": "middle", fill: C.red, "font-size": 14, "font-weight": 700}), 0.52]);
  els.push([TX(g, 777, 272, "(7, tshirt_count_matches,", {"text-anchor": "middle", fill: C.ink, "font-size": 12}), 0.56]);
  els.push([TX(g, 777, 294, "'stated 11, tool said 9')", {"text-anchor": "middle", fill: C.ink, "font-size": 12}), 0.58]);
  els.push([TX(g, 70, 386, "Every entry is a triple: step, constraint, evidence - a receipt a human can audit.", {fill: C.ink, "font-size": 15}), 0.66]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});
step("The judge reads receipts", "step first or all-at-once; overrides allowed", function (g) {
  const els = [];
  els.push([chip(g, 70, 140, 260, 44, "normalized trajectory", C.blue, 13), 0.04]);
  els.push([chip(g, 70, 204, 260, 44, "validation log V", C.red, 13), 0.08]);
  els.push([chip(g, 70, 268, 260, 44, "taxonomy checklist", C.orange, 13), 0.12]);
  els.push([arrow(g, 335, 162, 420, 210, C.dim), 0.18]);
  els.push([arrow(g, 335, 226, 420, 226, C.dim), 0.2]);
  els.push([arrow(g, 335, 290, 420, 244, C.dim), 0.22]);
  els.push([box(g, 425, 180, 210, 92, "#141b23", C.teal), 0.26]);
  els.push([TX(g, 530, 216, "LLM judge", {"text-anchor": "middle", fill: C.teal, "font-size": 15, "font-weight": 700}), 0.3]);
  els.push([TX(g, 530, 244, "GPT-5, n=3 runs", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.32]);
  els.push([arrow(g, 640, 226, 705, 226, C.dim), 0.38]);
  els.push([chip(g, 710, 172, 180, 44, "critical step s_hat", C.teal, 13), 0.44]);
  els.push([chip(g, 710, 236, 180, 44, "category y_hat", C.orange, 13), 0.48]);
  els.push([TX(g, 70, 368, "May override a flagged violation as benign; may answer inconclusive.", {fill: C.ink, "font-size": 15}), 0.56]);
  els.push([TX(g, 70, 396, "Nine categories: plan adherence, invention, invalid call, ... system failure.", {fill: C.sub, "font-size": 14}), 0.62]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});
step("What the receipts buy", "ablation on tau-bench, step-by-step, n=3", function (g) {
  const els = [];
  els.push([TX(g, 70, 150, "Step-index accuracy (%)", {fill: C.ink, "font-size": 14, "font-weight": 700}), 0.04]);
  els.push([box(g, 70, 166, 180, 46, "#1a222c", C.dim), 0.08]);
  els.push([TX(g, 160, 195, "Baseline: 29.9", {"text-anchor": "middle", fill: C.sub, "font-size": 13}), 0.1]);
  els.push([box(g, 70, 226, 258, 46, "#1a222c", C.teal), 0.16]);
  els.push([TX(g, 199, 255, "+violations: 42.7", {"text-anchor": "middle", fill: C.teal, "font-size": 13}), 0.18]);
  els.push([arrow(g, 350, 212, 350, 246, C.dim), 0.22]);
  els.push([TX(g, 70, 310, "Avg. step distance:  5.4  ->  3.8", {fill: C.ink, "font-size": 15}), 0.28]);
  els.push([TX(g, 500, 150, "Category accuracy (%)", {fill: C.ink, "font-size": 14, "font-weight": 700}), 0.34]);
  els.push([box(g, 500, 166, 180, 46, "#1a222c", C.dim), 0.38]);
  els.push([TX(g, 590, 195, "Baseline: 30.8", {"text-anchor": "middle", fill: C.sub, "font-size": 13}), 0.4]);
  els.push([box(g, 500, 226, 258, 46, "#1a222c", C.orange), 0.44]);
  els.push([TX(g, 629, 255, "+checklist+vio: 47", {"text-anchor": "middle", fill: C.orange, "font-size": 13}), 0.46]);
  els.push([TX(g, 70, 372, "Violations win localization; the checklist wins categorization;", {fill: C.ink, "font-size": 15}), 0.54]);
  els.push([TX(g, 70, 400, "one-shot constraint generation is worse - and much worse on long runs.", {fill: C.sub, "font-size": 14}), 0.6]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});
step("Headline: receipts across 4 benchmarks", "AgentRx vs W&W*, step accuracy, mean over 3 runs", function (g) {
  const els = [];
  const base = 400;
  const rows = [["tau-bench", 18.8, 42.7], ["Magentic", 22.7, 36.4], ["Flash", 64.3, 82.5], ["RelWork", 32.6, 61.5]];
  rows.forEach((r, i) => {
    const y = 140 + i * 66;
    els.push([TX(g, 70, y + 14, r[0], {fill: C.ink, "font-size": 14}), 0.04 + i * 0.04]);
    els.push([box(g, 200, y, r[1] * 5.5, 22, "#22303c", C.dim), 0.08 + i * 0.04]);
    els.push([TX(g, 208 + r[1] * 5.5, y + 16, r[1].toFixed(1), {fill: C.sub, "font-size": 12}), 0.1 + i * 0.04]);
    els.push([box(g, 200, y + 26, r[2] * 5.5, 22, "#123529", C.teal), 0.14 + i * 0.04]);
    els.push([TX(g, 208 + r[2] * 5.5, y + 42, r[2].toFixed(1), {fill: C.teal, "font-size": 12}), 0.16 + i * 0.04]);
  });
  els.push([chip(g, 200, 392, 250, 36, "W&W*  vs  AgentRx", C.blue, 13), 0.36]);
  els.push([chip(g, 470, 392, 240, 36, "+75% avg localization", C.orange, 13), 0.42]);
  els.push([TX(g, 70, 456, "170 audited failures - kappa 0.89 - $0.18 per trajectory diagnosis", {fill: C.sub, "font-size": 13}), 0.5]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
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
    TX(svg, 40, 54, "AgentRx: Diagnosing Agent Failures", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Constraints, a validation log, a judge with receipts - EMNLP 2026", { "font-size": 17, fill: C.sub });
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