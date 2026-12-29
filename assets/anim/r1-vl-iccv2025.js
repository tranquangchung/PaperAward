/* r1-vl-iccv2025 — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/r1-vl-iccv2025.js"></script>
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
  /* ---------- local scene helpers: card / line / arrow / barF ---------- */
  function card(parent, x, y, w, h, title, accent) {
    var grp = S("g", {}, parent);
    S("rect", { x: x, y: y, width: w, height: h, rx: 12, fill: "rgba(255,255,255,0.03)", stroke: C.line, "stroke-width": 1.5 }, grp);
    if (title) TX(grp, x + 20, y + 32, title, { "font-size": 16, "font-weight": 800, fill: accent || C.ink, "letter-spacing": "0.5" });
    return grp;
  }
  function line(parent, x, y, str, attrs) {
    return TX(parent, x, y, str, attrs || { "font-size": 15 });
  }
  function arrow(parent, x1, y1, x2, y2, color) {
    var grp = S("g", {}, parent);
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": 2 }, grp);
    var dx = x2 - x1, dy = y2 - y1, L = Math.sqrt(dx * dx + dy * dy) || 1;
    var ux = dx / L, uy = dy / L, px = -uy, py = ux;
    var ax = x2 - ux * 10, ay = y2 - uy * 10;
    S("polygon", {
      points: x2 + "," + y2 + " " + (ax + px * 5) + "," + (ay + py * 5) + " " + (ax - px * 5) + "," + (ay - py * 5),
      fill: color || C.dim
    }, grp);
    return grp;
  }
  function barF(parent, x, y, w, label, value, max, color, unit) {
    var grp = S("g", {}, parent);
    if (label) TX(grp, x, y - 8, label, { "font-size": 14 });
    S("rect", { x: x, y: y, width: w, height: 20, rx: 6, fill: "rgba(255,255,255,0.05)", stroke: C.line }, grp);
    var fill = S("rect", { x: x, y: y, width: 0, height: 20, rx: 6, fill: color }, grp);
    var vt = TX(grp, x + w + 12, y + 15, "", { "font-size": 15, "font-weight": 700, fill: color });
    function __set(t) {
      var v = value * clamp(t, 0, 1);
      fill.setAttribute("width", Math.max(0, w * v / max));
      if (unit === "%") vt.textContent = Math.round(v) + "%";
      else if (unit === "") vt.textContent = "";
      else if (unit) vt.textContent = v.toFixed(1) + unit;
      else vt.textContent = v.toFixed(2);
    }
    return { g: grp, __set: __set, tx: vt };
  }
  function mkbar(parent, x, y, w, value, color, max) {
    var m = max || 100;
    S("rect", { x: x, y: y, width: w, height: 11, rx: 4, fill: "rgba(255,255,255,0.05)", stroke: C.line, "stroke-width": 0.75 }, parent);
    var fill = S("rect", { x: x, y: y, width: 0, height: 11, rx: 4, fill: color }, parent);
    var vt = TX(parent, x + w + 10, y + 10, "", { "font-size": 13, "font-weight": 700, fill: color });
    return {
      __set: function (t) {
        var v = value * clamp(t, 0, 1);
        fill.setAttribute("width", Math.max(0, w * v / m));
        vt.textContent = v.toFixed(2);
      }
    };
  }  function fade(t, d, sp) { return clamp((t - d) * (sp || 4), 0, 1); }

  /* ---- scene 1: the problem - sparse outcome reward, GRPO degrades ---- */
  step("Vanilla GRPO scores each rollout 0 or 1 - most paths score 0, so the group signal is sparse and RL can even hurt.",
    "Table 1: Qwen2-VL-7B-GRPO drops the 8-benchmark AVG from 53.3 to 51.4.",
    function (g) {
      var o = [], i;
      var c1 = card(g, 40, 110, 430, 320, "VANILLA GRPO - OUTCOME REWARD", C.orange);
      o.push(c1);
      var rows = [["rollout 1", "1", C.teal], ["rollout 2", "0", C.red], ["rollout 3", "0", C.red], ["rollout 4", "0", C.red]];
      for (i = 0; i < 4; i++) {
        var y = 170 + i * 52;
        var rg = S("g", {}, g);
        TX(rg, 64, y + 17, rows[i][0], { "font-size": 15 });
        S("rect", { x: 180, y: y, width: 150, height: 24, rx: 6, fill: "rgba(255,255,255,0.05)", stroke: C.line }, rg);
        TX(rg, 348, y + 17, "r = " + rows[i][1], { "font-size": 14, "font-weight": 700, fill: rows[i][2] });
        o.push(rg);
      }
      var note = TX(g, 64, 405, "paper: only a few paths get positive rewards", { "font-size": 14, fill: C.dim });
      o.push(note);
      var c2 = card(g, 500, 110, 420, 320, "8-BENCHMARK AVG (TABLE 1)", C.ink);
      o.push(c2);
      var bars = [
        barF(g, 524, 180, 300, "Qwen2-VL-7B (SFT)", 53.3, 60, C.grey, " "),
        barF(g, 524, 260, 300, "Qwen2-VL-7B + vanilla GRPO", 51.4, 60, C.red, " ")
      ];
      o.push(bars[0].g, bars[1].g);
      var delta = TX(g, 524, 345, "-1.9 AVG: GRPO degraded the model", { "font-size": 15, "font-weight": 700, fill: C.red });
      o.push(delta);
      var up = function (t) {
        var e = ease(t), j;
        bars[0].__set(e); bars[1].__set(e);
        for (j = 0; j < o.length; j++) o[j].setAttribute("opacity", fade(t, j * 0.075));
      };
      return { update: up };
    });

  /* ---- scene 2: two phases - warm-up SFT then step-wise online RL ---- */
  step("StepGRPO phase 1: warm up with SFT on Mulberry-260k CoT paths so the policy reasons step by step before RL.",
    "Table 2: warm-up alone lifts MathVista from 58.2 to 61.2 (Qwen2-VL-7B).",
    function (g) {
      var o = [], i;
      var cA = card(g, 40, 110, 430, 320, "PHASE 1 - WARM-UP SFT", C.blue);
      o.push(cA);
      var rA = ["Data: Mulberry-260k CoT paths", "Batch 128; lr 1e-5 (2B) / 5e-6 (7B)", "Objective: standard SFT loss (Eq. 1)"];
      for (i = 0; i < 3; i++) {
        var ra = S("g", {}, g);
        TX(ra, 64, 180 + i * 40, rA[i], { "font-size": 15 });
        o.push(ra);
      }
      var stA = S("g", {}, g);
      TX(stA, 64, 350, "MathVista: 58.2 -> 61.2", { "font-size": 22, "font-weight": 800, fill: C.teal });
      TX(stA, 64, 385, "warm-up alone (Table 2)", { "font-size": 14, fill: C.dim });
      o.push(stA);
      o.push(arrow(g, 472, 265, 498, 265, C.teal));
      var cB = card(g, 500, 110, 420, 320, "PHASE 2 - STEP-WISE ONLINE RL", C.orange);
      o.push(cB);
      var rB = ["Data: 10K problems (from Mulberry-260k)", "M = 4 rollouts/question, temp 1.2", "Reward: StepRAR + StepRVR", "lr 1e-6; batch 4; max length 1024"];
      for (i = 0; i < 4; i++) {
        var rb = S("g", {}, g);
        TX(rb, 524, 180 + i * 40, rB[i], { "font-size": 15 });
        o.push(rb);
      }
      var stB = S("g", {}, g);
      TX(stB, 524, 350, "dense credit every step", { "font-size": 22, "font-weight": 800, fill: C.orange });
      TX(stB, 524, 385, "fixes the sparse-reward issue", { "font-size": 14, fill: C.dim });
      o.push(stB);
      var up = function (t) {
        var j;
        for (j = 0; j < o.length; j++) o[j].setAttribute("opacity", fade(t, j * 0.06));
      };
      return { update: up };
    });

  /* ---- scene 3: the two rewards and the group advantage ---- */
  step("Phase 2 detail: score each of M = 4 paths with StepRAR (step accuracy) + StepRVR (structure), then group-relative advantage.",
    "Eq. 4: advantage = reward minus the mean reward of the group of M = 4 paths.",
    function (g) {
      var o = [];
      var cA = card(g, 40, 110, 430, 150, "STEP-RAR - STEP ACCURACY", C.orange);
      o.push(cA);
      TX(g, 64, 180, "match sampled steps to key steps (GPT-4-extracted)", { "font-size": 15 });
      TX(g, 64, 208, "k = |matched steps| / |total steps|", { "font-size": 15, "font-weight": 700, fill: C.ink });
      TX(g, 64, 236, "match score weighted by alpha = 0.1", { "font-size": 14, fill: C.dim });
      var cB = card(g, 40, 285, 430, 150, "STEP-RVR - STRUCTURE VALIDITY", C.blue);
      o.push(cB);
      TX(g, 64, 355, "well-formed reasoning structure?", { "font-size": 15 });
      TX(g, 64, 383, "binary score: 0 or 1", { "font-size": 15, "font-weight": 700, fill: C.ink });
      TX(g, 64, 411, "added on top of the accuracy reward", { "font-size": 14, fill: C.dim });
      var cC = card(g, 500, 150, 420, 240, "GROUP RELATIVE UPDATE", C.teal);
      o.push(cC);
      TX(g, 524, 215, "r = StepRAR + StepRVR per path", { "font-size": 16, "font-weight": 700, fill: C.ink });
      TX(g, 524, 250, "M = 4 paths per question (temp 1.2)", { "font-size": 15 });
      TX(g, 524, 285, "advantage = r - mean(rewards in group)", { "font-size": 15 });
      TX(g, 524, 320, "(Eq. 4: the group mean is the baseline)", { "font-size": 14, fill: C.dim });
      o.push(arrow(g, 472, 185, 498, 230, C.orange));
      o.push(arrow(g, 472, 360, 498, 300, C.blue));
      var tk = TX(g, 40, 470, "grade the steps, not just the answer - dense credit", { "font-size": 17, fill: C.sub });
      o.push(tk);
      var up = function (t) {
        var j;
        for (j = 0; j < o.length; j++) o[j].setAttribute("opacity", fade(t, j * 0.12));
      };
      return { update: up };
    });

  /* ---- scene 4: results ---- */
  step("Dense step-wise credit wins: 63.5 vs 62.3 (outcome-level) on MathVista; 57.1 AVG overall for R1-VL-7B.",
    "Table 4 (MathVista) and Table 1 (8-benchmark AVG), Qwen2-VL-7B.",
    function (g) {
      var o = [];
      var cA = card(g, 40, 110, 460, 330, "MATHVISTA - QWEN2-VL-7B (TABLE 4)", C.ink);
      o.push(cA);
      var rows = [["warm-up only", "61.7", C.sub], ["+ outcome-level reward", "62.3", C.orange], ["+ step-wise reward (ours)", "63.5", C.teal]];
      for (var i = 0; i < 3; i++) {
        var y = 180 + i * 60;
        var rg = S("g", {}, g);
        TX(rg, 64, y + 16, rows[i][0], { "font-size": 16 });
        TX(rg, 460, y + 18, rows[i][1], { "font-size": 22, "font-weight": 800, fill: rows[i][2], "text-anchor": "end" });
        S("rect", { x: 64, y: y + 30, width: 396, height: 6, rx: 3, fill: "rgba(255,255,255,0.05)", stroke: C.line, "stroke-width": 0.75 }, rg);
        var w = 396 * (parseFloat(rows[i][1]) - 60) / 5;
        S("rect", { x: 64, y: y + 30, width: w, height: 6, rx: 3, fill: rows[i][2] }, rg);
        o.push(rg);
      }
      o.push(TX(g, 64, 400, "paper: step-wise reward achieves better performance", { "font-size": 14, fill: C.dim }));
      var cB = card(g, 520, 110, 400, 330, "8-BENCHMARK AVG (TABLE 1)", C.ink);
      o.push(cB);
      var bars = [
        barF(g, 544, 175, 270, "R1-VL-7B (ours)", 57.1, 60, C.teal, " "),
        barF(g, 544, 245, 270, "Qwen2-VL-7B (SFT)", 53.3, 60, C.grey, " "),
        barF(g, 544, 315, 270, "Qwen2-VL-7B + GRPO", 51.4, 60, C.red, " ")
      ];
      o.push(bars[0].g, bars[1].g, bars[2].g);
      o.push(TX(g, 544, 398, "+3.8 AVG over the SFT baseline", { "font-size": 15, "font-weight": 700, fill: C.teal }));
      var up = function (t) {
        var e = ease(t), j;
        bars[0].__set(e); bars[1].__set(e); bars[2].__set(e);
        for (j = 0; j < o.length; j++) o[j].setAttribute("opacity", fade(t, j * 0.075));
      };
      return { update: up };
    });

  /* ---- scene 5: headline ---- */
  step("R1-VL: +4.6 AVG over Qwen2-VL-2B, +3.8 over Qwen2-VL-7B - step-wise rewards fix the sparse-reward failure.",
    "Paper: 4.6% improvement over Qwen2-VL-2B and 3.8% over Qwen2-VL-7B.",
    function (g) {
      var o = [];
      o.push(TX(g, 480, 190, "R1-VL", { "font-size": 64, "font-weight": 800, fill: C.ink, "text-anchor": "middle" }));
      o.push(TX(g, 480, 235, "StepGRPO: step-wise rewards for multimodal reasoning", { "font-size": 19, fill: C.sub, "text-anchor": "middle" }));
      o.push(card(g, 120, 275, 330, 150, "QWEN2-VL-2B", C.ink));
      o.push(TX(g, 285, 375, "+4.6", { "font-size": 40, "font-weight": 800, fill: C.teal, "text-anchor": "middle" }));
      o.push(TX(g, 285, 403, "41.2 -> 45.8 AVG (Table 1)", { "font-size": 15, fill: C.dim, "text-anchor": "middle" }));
      o.push(card(g, 510, 275, 330, 150, "QWEN2-VL-7B", C.ink));
      o.push(TX(g, 675, 375, "+3.8", { "font-size": 40, "font-weight": 800, fill: C.teal, "text-anchor": "middle" }));
      o.push(TX(g, 675, 403, "53.3 -> 57.1 AVG (Table 1)", { "font-size": 15, fill: C.dim, "text-anchor": "middle" }));
      o.push(TX(g, 480, 470, "dense credit per step fixes the sparse-reward failure of outcome-level GRPO", { "font-size": 16, fill: C.dim, "text-anchor": "middle" }));
      var up = function (t) {
        var j;
        for (j = 0; j < o.length; j++) o[j].setAttribute("opacity", fade(t, j * 0.08));
      };
      return { update: up };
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
    TX(svg, 40, 54, "R1-VL: reward every reasoning step", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Outcome-only GRPO can degrade a VLM; StepGRPO grades steps for dense credit", { "font-size": 17, fill: C.sub });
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