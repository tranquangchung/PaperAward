/* Diffusion Models Beat GANs on Image Synthesis (Dhariwal & Nichol, NeurIPS 2021) - animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/guided-diffusion-neurips2021.js"></script>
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
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", violet: "#c084fc", slate: "#3a4654"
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
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; },
      hide: function (v) { for (var i = 0; i < bigs.length; i++) bigs[i].setAttribute("opacity", v); }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function arrow(g, x1, y1, x2, y2, col, dash) {
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2.5, "stroke-dasharray": dash || "none" }, g);
    var ang = Math.atan2(y2 - y1, x2 - x1);
    S("polygon", { points: x2 + "," + y2 + " " + (x2 - 11 * Math.cos(ang - 0.4)) + "," + (y2 - 11 * Math.sin(ang - 0.4)) + " " + (x2 - 11 * Math.cos(ang + 0.4)) + "," + (y2 - 11 * Math.sin(ang + 0.4)), fill: col }, g);
  }
  /* ---------- shared drawing helpers ---------- */
  function fade(groups, t) {
    for (var i = 0; i < groups.length; i++) {
      var a = clamp((t - i * 0.16) / 0.22, 0, 1);
      groups[i].setAttribute("opacity", ease(a));
    }
  }
  step("Prompting QwQ for a short answer fails: the distilled long-CoT direction wins anyway.",
    "CoT-Valve · ACL 2025 · why prompts cannot compress", function (g) {
    var gs = [];
    var q = S("g", null, g); gs.push(q);
    S("rect", { x: 40, y: 110, width: 300, height: 120, rx: 10, fill: C.slate, stroke: C.line }, q);
    TX(q, 58, 140, "Q: John goes to the market", { fill: C.ink, "font-size": 15 });
    TX(q, 58, 162, "with €100. Roast €17,", { fill: C.sub, "font-size": 14 });
    TX(q, 58, 182, "vegetables €11. Left?", { fill: C.sub, "font-size": 14 });
    TX(q, 58, 210, "(MixChain example, Fig. 1)", { fill: C.dim, "font-size": 12 });
    var ask = S("g", null, g); gs.push(ask);
    S("rect", { x: 400, y: 110, width: 240, height: 60, rx: 10, fill: "none", stroke: C.orange, "stroke-width": 2 }, ask);
    TX(ask, 416, 136, "prompt: \"answer in", { fill: C.orange, "font-size": 15 });
    TX(ask, 416, 158, "<20 tokens\"  (Table 12)", { fill: C.sub, "font-size": 14 });
    arrow(q, 340, 150, 398, 140, C.orange);
    var out = S("g", null, g); gs.push(out);
    S("rect", { x: 400, y: 190, width: 520, height: 110, rx: 10, fill: "none", stroke: C.red, "stroke-width": 2 }, out);
    TX(out, 416, 218, "model still emits 355.5 tokens", { fill: C.red, "font-size": 16, "font-weight": 700 });
    TX(out, 416, 242, "\"First, I should figure out the total amount", { fill: C.sub, "font-size": 13 });
    TX(out, 416, 260, "he spent... Let me add those up: 17 plus", { fill: C.sub, "font-size": 13 });
    TX(out, 416, 278, "11 is 28...\"  (prompt control, Han et al.)", { fill: C.dim, "font-size": 13 });
    arrow(ask, 520, 170, 520, 188, C.red);
    var note = S("g", null, g); gs.push(note);
    S("rect", { x: 40, y: 340, width: 880, height: 80, rx: 10, fill: C.slate, stroke: C.line }, note);
    TX(note, 60, 372, "Length is not a request, it is weights: the long-CoT behaviour lives in", { fill: C.ink, "font-size": 16 });
    TX(note, 60, 398, "the update θ2 − θ1 from base LLM to reasoning model. Tune that, not the prompt.", { fill: C.sub, "font-size": 16 });
    return { update: function (t) { fade(gs, clamp(t * 1.6, 0, 1)); } };
  });

  step("The valve: one parameter axis from short-CoT to long-CoT, with extrapolation beyond.",
    "θ1 ←— Δθ —→ θ2 · LoRA branch as the handle", function (g) {
    var gs = [];
    var ax = S("g", null, g); gs.push(ax);
    S("line", { x1: 100, y1: 250, x2: 880, y2: 250, stroke: C.line, "stroke-width": 3 }, ax);
    S("circle", { cx: 100, cy: 250, r: 12, fill: C.blue }, ax);
    TX(ax, 60, 290, "θ1 base LLM", { fill: C.blue, "font-size": 15 });
    TX(ax, 55, 310, "short CoT · 85 tok", { fill: C.dim, "font-size": 13 });
    S("circle", { cx: 560, cy: 250, r: 12, fill: C.violet }, ax);
    TX(ax, 500, 290, "θ2 reasoning model", { fill: C.violet, "font-size": 15 });
    TX(ax, 510, 310, "QwQ long CoT · 449 tok", { fill: C.dim, "font-size": 13 });
    TX(ax, 250, 222, "Δθ = θ2 − θ1  (distill / post-train)", { fill: C.orange, "font-size": 15, "font-weight": 700 });
    var marks = [[330, "232 tok", "Medium", C.teal], [800, "833 tok", "extrap.", C.red]];
    var i, m;
    for (i = 0; i < marks.length; i++) {
      m = S("g", null, g); gs.push(m);
      S("circle", { cx: marks[i][0], cy: 250, r: 7, fill: marks[i][3] }, m);
      TX(m, marks[i][0] - 26, 210, marks[i][1], { fill: marks[i][3], "font-size": 14, "font-weight": 700 });
      TX(m, marks[i][0] - 26, 275, marks[i][2], { fill: C.sub, "font-size": 12 });
    }
    var note = S("g", null, g); gs.push(note);
    S("rect", { x: 40, y: 350, width: 880, height: 76, rx: 10, fill: C.slate, stroke: C.line }, note);
    TX(note, 60, 380, "Evaluate at θ + αΔθ (LoRA branch): α slides between trained lengths,", { fill: C.ink, "font-size": 16 });
    TX(note, 60, 406, "α beyond the range extrapolates to unseen ones - 833 tokens here (Fig. 1).", { fill: C.sub, "font-size": 16 });
    return { update: function (t) { fade(gs, clamp(t * 1.6, 0, 1)); } };
  });

  step("MixChain: every question solved at graded lengths, each labelled with β.",
    "β = 1 − (m − m_min) / (m_max − m_min)", function (g) {
    var gs = [];
    var q = S("g", null, g); gs.push(q);
    S("rect", { x: 40, y: 110, width: 220, height: 90, rx: 10, fill: C.slate, stroke: C.line }, q);
    TX(q, 56, 140, "one question q", { fill: C.ink, "font-size": 15, "font-weight": 700 });
    TX(q, 56, 164, "correct answers kept,", { fill: C.sub, "font-size": 13 });
    TX(q, 56, 182, "wrong ones filtered", { fill: C.sub, "font-size": 13 });
    var rows = [[120, 449, 0, "β = 0", C.violet, "449 tok · longest"], [190, 232, 0.6, "β = 0.60", C.teal, "232 tok · medium"], [260, 85, 1, "β = 1 · shortest", C.blue, "85 tok"]];
    var i, r;
    for (i = 0; i < rows.length; i++) {
      r = S("g", null, g); gs.push(r);
      var w = rows[i][1] / 449 * 420;
      S("rect", { x: 320, y: rows[i][0], width: w, height: 44, rx: 8, fill: rows[i][4], opacity: 0.85 }, r);
      TX(r, 332, rows[i][0] + 28, rows[i][5], { fill: C.bg, "font-size": 14, "font-weight": 700 });
      TX(r, 320 + w + 16, rows[i][0] + 28, rows[i][3], { fill: rows[i][4], "font-size": 15, "font-weight": 700 });
      arrow(q, 260, 155, 318, rows[i][0] + 22, C.dim, "3 3");
    }
    var note = S("g", null, g); gs.push(note);
    S("rect", { x: 40, y: 330, width: 880, height: 96, rx: 10, fill: C.slate, stroke: C.line }, note);
    TX(note, 60, 362, "β marks where each solution sits on the valve, so training covers", { fill: C.ink, "font-size": 16 });
    TX(note, 60, 388, "every point of the axis (CoT-Valve++), not just the endpoints.", { fill: C.sub, "font-size": 16 });
    TX(note, 60, 412, "Built by interpolating θ1 ↔ θ2 (MixChain-Z) or from a cold-start model (MixChain-C).", { fill: C.dim, "font-size": 14 });
    return { update: function (t) { fade(gs, clamp(t * 1.6, 0, 1)); } };
  });

  step("Progressive compression: retrain toward the next-shorter path, round after round.",
    "Table 7 · QwQ-32B-Preview · GSM8K", function (g) {
    var gs = [];
    var vals = [741.1, 597.3, 458.4, 339.9, 317.1, 225.5];
    var accs = ["95.07", "95.68", "94.84", "94.84", "96.13", "94.92"];
    var sched = ["untuned", "4", "4+3", "4+3+2", "4+3+2+1", "+0"];
    var i, v, bars = S("g", null, g); gs.push(bars);
    for (i = 0; i < 6; i++) {
      v = bars;
      var h = vals[i] / 741.1 * 220;
      var x = 60 + i * 120;
      S("rect", { x: x, y: 380 - h, width: 84, height: h, rx: 6, fill: i === 5 ? C.teal : C.slate, stroke: i === 5 ? C.teal : C.line, "stroke-width": 2 }, v);
      TX(v, x + 8, 372 - h, String(vals[i]), { fill: i === 5 ? C.teal : C.ink, "font-size": 14, "font-weight": 700 });
      TX(v, x + 8, 402, sched[i], { fill: C.sub, "font-size": 12 });
      TX(v, x + 8, 420, accs[i] + "%", { fill: C.dim, "font-size": 12 });
    }
    var red = S("g", null, g); gs.push(red);
    S("rect", { x: 790, y: 306, width: 84, height: 74, rx: 6, fill: "none", stroke: C.red, "stroke-width": 2 }, red);
    TX(red, 798, 296, "250.5", { fill: C.red, "font-size": 14, "font-weight": 700 });
    TX(red, 794, 402, "direct", { fill: C.red, "font-size": 12 });
    TX(red, 794, 420, "92.19%", { fill: C.red, "font-size": 12 });
    var note = S("g", null, g); gs.push(note);
    TX(note, 60, 462, "Shortest data alone (red) reaches only 92.19; the curriculum keeps accuracy ≥ 94.84 while length falls.", { fill: C.sub, "font-size": 15 });
    return { update: function (t) { fade(gs, clamp(t * 1.6, 0, 1)); } };
  });

  step("Headline: one model, 741 → 225 tokens on GSM8K at 95.07 → 94.92.",
    "Tables 1-2 · QwQ-32B-Preview", function (g) {
    var gs = [];
    var a = S("g", null, g); gs.push(a);
    S("rect", { x: 40, y: 110, width: 420, height: 170, rx: 12, fill: C.slate, stroke: C.line }, a);
    TX(a, 64, 148, "GSM8K (easy)", { fill: C.ink, "font-size": 17, "font-weight": 700 });
    TX(a, 64, 196, "741.1 → 225.5", { fill: C.teal, "font-size": 34, "font-weight": 800 });
    TX(a, 64, 224, "tokens per answer", { fill: C.sub, "font-size": 14 });
    TX(a, 64, 258, "95.07% → 94.92% accuracy · ACU 0.40 → 1.32", { fill: C.ink, "font-size": 15 });
    var b = S("g", null, g); gs.push(b);
    S("rect", { x: 500, y: 110, width: 420, height: 170, rx: 12, fill: C.slate, stroke: C.line }, b);
    TX(b, 524, 148, "AIME 24 (hard)", { fill: C.ink, "font-size": 17, "font-weight": 700 });
    TX(b, 524, 196, "6827 → 4630", { fill: C.blue, "font-size": 34, "font-weight": 800 });
    TX(b, 524, 224, "tokens per answer", { fill: C.sub, "font-size": 14 });
    TX(b, 524, 258, "14/30 → 13/30 correct · prompt: 5562 tok", { fill: C.ink, "font-size": 15 });
    var c = S("g", null, g); gs.push(c);
    S("rect", { x: 40, y: 320, width: 880, height: 100, rx: 12, fill: "none", stroke: C.teal, "stroke-width": 2.5 }, c);
    TX(c, 64, 356, "One LoRA valve, any chain length: 225 tokens beats prompt control's", { fill: C.teal, "font-size": 17, "font-weight": 700 });
    TX(c, 64, 384, "355 tokens (93.6%) and Overthink-SimPO's 326 (94.8%) - same model.", { fill: C.sub, "font-size": 16 });
    return { update: function (t) { fade(gs, clamp(t * 1.6, 0, 1)); } };
  });  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "CoT-Valve: Length-Compressible Chain-of-Thought Tuning", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Ma et al. - ACL 2025: one parameter direction turns QwQ chains from 741 to 225 tokens", { "font-size": 16, fill: C.sub });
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
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tab-nums;white-space:nowrap;";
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
