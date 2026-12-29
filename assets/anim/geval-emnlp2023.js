/* G-Eval (EMNLP 2023) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/geval-emnlp2023.js"></script>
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

  /* ---------- palette (shared with the other PaperAward anims) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#c084fc", panel: "#141b23"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function panel(g, x, y, w, h, title, tc) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 12, fill: C.panel, stroke: C.line }, g);
    TX(g, x + 20, y + 30, title, { "font-size": 19, "font-weight": 700, fill: tc || C.ink });
  }
  function arrow(g, x1, y1, x2, y2, color) {
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": 2 }, g);
    var a = Math.atan2(y2 - y1, x2 - x1);
    S("path", {
      d: "M " + x2 + " " + y2 + " L " + (x2 - 9 * Math.cos(a - 0.4)) + " " + (y2 - 9 * Math.sin(a - 0.4)) +
         " L " + (x2 - 9 * Math.cos(a + 0.4)) + " " + (y2 - 9 * Math.sin(a + 0.4)) + " Z",
      fill: color || C.dim
    }, g);
    return ln;
  }
  function box(g, x, y, w, h, str, color, fs) {
    var r = S("rect", { x: x, y: y, width: w, height: h, rx: 9, fill: "none", stroke: color || C.line, "stroke-width": 1.8 }, g);
    TX(g, x + w / 2, y + h / 2 + 5, str, { "font-size": fs || 14, fill: color || C.ink, "text-anchor": "middle" });
    return r;
  }

  /* the toy score distribution used in scenes 4-5 (matches the paper's Figure 1) */
  var SCORES = [1, 2, 3, 4, 5];
  var PROBS = [0.16, 0.29, 0.40, 0.10, 0.05];

  /* ---------- scene 1: prompt = task introduction + evaluation criteria ---------- */
  step("Every G-Eval prompt starts with two human-written fields: a task introduction naming what is being judged, and evaluation criteria saying what quality means. Nothing else is supplied by hand.",
    "§2 Method — the only human-supplied content in the pipeline",
    function (g) {
      var gi = S("g", { opacity: 0 }, g);
      panel(gi, 40, 110, 400, 170, "Task Introduction", C.blue);
      TX(gi, 60, 175, "“Evaluate the coherence of a summary", { "font-size": 15, fill: C.ink });
      TX(gi, 60, 200, "with respect to its source article.”", { "font-size": 15, fill: C.ink });
      TX(gi, 60, 235, "names the NLG task being judged", { "font-size": 13, fill: C.dim });
      var gc = S("g", { opacity: 0 }, g);
      panel(gc, 520, 110, 400, 170, "Evaluation Criteria", C.purple);
      TX(gc, 540, 175, "“The summation should be consistent", { "font-size": 15, fill: C.ink });
      TX(gc, 540, 200, "and coherent with the source.”", { "font-size": 15, fill: C.ink });
      TX(gc, 540, 235, "define what quality means here", { "font-size": 13, fill: C.dim });
      var ga = S("g", { opacity: 0 }, g);
      arrow(ga, 240, 285, 420, 355, C.blue);
      arrow(ga, 720, 285, 540, 355, C.purple);
      box(ga, 380, 360, 200, 64, "GPT-4, temperature 0", C.teal, 16);
      TX(ga, 480, 460, "−Description ablation: avg ρ 0.514 → 0.479", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      return { update: function (t) {
        gi.setAttribute("opacity", ease(clamp(t * 3, 0, 1)));
        gc.setAttribute("opacity", ease(clamp(t * 3 - 0.7, 0, 1)));
        ga.setAttribute("opacity", ease(clamp(t * 3 - 1.5, 0, 1)));
      } };
    });

  /* ---------- scene 2: auto-CoT — the judge writes its own steps ---------- */
  step("Instead of a hand-written rubric, G-Eval asks the LLM to write the evaluation procedure itself: detailed steps that apply each criterion in order. The steps are generated once per task and cached.",
    "§2.2 Auto Chain-of-Thought — remove them and SummEval avg ρ drops 0.514 → 0.500",
    function (g) {
      box(g, 60, 180, 190, 80, "GPT-4", C.teal, 20);
      TX(g, 155, 290, "sees only the intro", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      TX(g, 155, 310, "+ the criteria", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      var rows = [];
      var txt = ["1. Verify every claim against the source article",
                 "2. Check flow, cohesion and coverage",
                 "3. Assign a coherence score from 1 to 5"];
      for (var i = 0; i < 3; i++) {
        var gr = S("g", { opacity: 0 }, g);
        S("rect", { x: 320, y: 140 + i * 78, width: 580, height: 60, rx: 10, fill: C.panel, stroke: C.line }, gr);
        TX(gr, 345, 177 + i * 78, txt[i], { "font-size": 16, fill: C.ink });
        rows.push(gr);
      }
      var ar = S("g", { opacity: 0 }, g);
      arrow(ar, 255, 220, 310, 170, C.teal);
      arrow(ar, 255, 220, 310, 248, C.teal);
      arrow(ar, 255, 220, 310, 326, C.teal);
      var note = TX(g, 610, 440, "“Evaluation Steps” — a chain-of-thought written by the judge itself", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      return { update: function (t) {
        ar.setAttribute("opacity", ease(clamp(t * 3, 0, 1)));
        for (var i = 0; i < 3; i++) {
          var e = ease(clamp(t * 2.6 - 0.4 - i * 0.5, 0, 1));
          rows[i].setAttribute("opacity", e);
          rows[i].setAttribute("transform", "translate(" + (30 * (1 - e)) + ",0)");
        }
        note.setAttribute("opacity", ease(clamp(t * 2 - 1.4, 0, 1)));
      } };
    });

  /* ---------- scene 3: form-filling — one call scores one output ---------- */
  step("The scoring prompt is assembled as intro + criteria + steps + input context + input target, ending in a form to fill. Unlike GPTScore's conditional likelihoods, form-filling works with any instruction-following LLM.",
    "§2.3 Scoring function — form-filling paradigm",
    function (g) {
      var inputs = [];
      var lab = ["Intro + Criteria + Auto-CoT steps", "Input Context: source article", "Input Target: candidate summary"];
      var col = [C.teal, C.blue, C.orange];
      for (var i = 0; i < 3; i++) {
        var gi = S("g", { opacity: 0 }, g);
        box(gi, 50, 130 + i * 95, 330, 70, lab[i], col[i], 15);
        inputs.push(gi);
      }
      var gf = S("g", { opacity: 0 }, g);
      panel(gf, 450, 110, 250, 290, "Evaluation Form", C.purple);
      TX(gf, 470, 185, "Coherence:", { "font-size": 16, fill: C.sub });
      var field = S("rect", { x: 470, y: 200, width: 210, height: 54, rx: 8, fill: "none", stroke: C.teal, "stroke-width": 2 }, gf);
      var qm = TX(gf, 575, 238, "?", { "font-size": 26, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      TX(gf, 470, 295, "scale: 1 … 5", { "font-size": 14, fill: C.dim });
      TX(gf, 470, 320, "one score per output", { "font-size": 14, fill: C.dim });
      var ga = S("g", { opacity: 0 }, g);
      arrow(ga, 385, 165, 445, 200, C.dim);
      arrow(ga, 385, 260, 445, 250, C.dim);
      arrow(ga, 385, 355, 445, 300, C.dim);
      var gl = S("g", { opacity: 0 }, g);
      arrow(gl, 705, 250, 765, 250, C.teal);
      box(gl, 770, 210, 150, 80, "G-Eval", C.teal, 18);
      TX(gl, 845, 320, "scores any NLG output:", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      TX(gl, 845, 340, "summaries, dialogues, …", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      return { update: function (t) {
        for (var i = 0; i < 3; i++) {
          var e = ease(clamp(t * 2.8 - i * 0.45, 0, 1));
          inputs[i].setAttribute("opacity", e);
          inputs[i].setAttribute("transform", "translate(" + (-40 * (1 - e)) + ",0)");
        }
        gf.setAttribute("opacity", ease(clamp(t * 2.5 - 0.9, 0, 1)));
        ga.setAttribute("opacity", ease(clamp(t * 2.5 - 1.2, 0, 1)));
        gl.setAttribute("opacity", ease(clamp(t * 2.5 - 1.8, 0, 1)));
        qm.setAttribute("opacity", 0.55 + 0.45 * Math.abs(Math.sin(t * 6)));
      } };
    });
  /* ---------- scene 4: read the distribution, not the greedy digit ---------- */
  step("Direct scoring fails in two ways: one digit dominates the output, and integer-only answers tie. G-Eval instead reads the token probabilities of every possible score and keeps the whole distribution.",
    "Token probabilities come from the API's logprobs at the score position",
    function (g) {
      var base = 430, maxH = 250, x0 = 160, gap = 130, bw = 74;
      var bars = [], labs = [], vls = [];
      for (var i = 0; i < 5; i++) {
        var x = x0 + i * gap;
        var r = S("rect", { x: x, y: base, width: bw, height: 0, rx: 6, fill: i === 2 ? C.teal : C.blue, opacity: i === 2 ? 1 : 0.75 }, g);
        bars.push(r);
        labs.push(TX(g, x + bw / 2, base + 28, String(SCORES[i]), { "font-size": 17, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
        vls.push(TX(g, x + bw / 2, base - 12, "p=" + PROBS[i].toFixed(2), { "font-size": 13, fill: i === 2 ? C.teal : C.dim, "text-anchor": "middle", opacity: 0 }));
      }
      S("line", { x1: x0 - 40, y1: base, x2: x0 + 4 * gap + bw + 40, y2: base, stroke: C.line, "stroke-width": 2 }, g);
      var hd = S("g", { opacity: 0 }, g);
      TX(hd, 300, 130, "score = 3", { "font-size": 20, fill: C.dim, "text-anchor": "middle", "text-decoration": "line-through" });
      TX(hd, 640, 130, "G-Eval keeps all five probabilities", { "font-size": 17, fill: C.ink, "text-anchor": "middle" });
      var note = TX(g, 480, 490, "argmax (teal) = 3 — but 0.40 is barely above 0.29", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      return { update: function (t) {
        for (var i = 0; i < 5; i++) {
          var e = ease(clamp(t * 2.4 - i * 0.16, 0, 1));
          var h = (PROBS[i] / 0.40) * maxH * e;
          bars[i].setAttribute("height", h);
          bars[i].setAttribute("y", base - h);
          labs[i].setAttribute("opacity", e > 0.85 ? 1 : 0);
          vls[i].setAttribute("opacity", e > 0.85 ? e : 0);
          vls[i].setAttribute("y", base - h - 12);
        }
        hd.setAttribute("opacity", ease(clamp(t * 2 - 0.6, 0, 1)));
        note.setAttribute("opacity", ease(clamp(t * 2 - 1.5, 0, 1)));
      } };
    });

  /* ---------- scene 5: Eq. (1) — probability-weighted sum ---------- */
  step("Equation 1 turns the distribution into one continuous number: each possible score is multiplied by its probability and the products are summed. Two nearly-tied summaries now get different scores.",
    "Eq. (1):  score = Σ p(sᵢ) · sᵢ",
    function (g) {
      TX(g, 480, 140, "score = Σ p(sᵢ) · sᵢ", { "font-size": 30, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 480, 172, "the paper's only equation", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      var terms = [];
      var tstr = ["0.16·1", "0.29·2", "0.40·3", "0.10·4", "0.05·5"];
      var plus = ["+", "+", "+", "+"];
      for (var i = 0; i < 5; i++) {
        var gx = 145 + i * 150;
        terms.push(TX(g, gx, 260, tstr[i], { "font-size": 22, fill: i === 2 ? C.teal : C.ink, "text-anchor": "middle", opacity: 0 }));
        if (i < 4) terms.push(TX(g, gx + 75, 260, plus[i], { "font-size": 20, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      }
      var res = S("g", { opacity: 0 }, g);
      S("rect", { x: 330, y: 300, width: 300, height: 66, rx: 12, fill: "none", stroke: C.teal, "stroke-width": 2.4 }, res);
      TX(res, 480, 344, "= 2.59", { "font-size": 32, fill: C.teal, "text-anchor": "middle", "font-weight": 800 });
      var cmp = S("g", { opacity: 0 }, g);
      TX(cmp, 480, 415, "summary B:  p = (0.11, 0.43, 0.38, 0.06, 0.02)  →  2.45", { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
      TX(cmp, 480, 442, "B ties A on the greedy digit, but the weighted sums separate them", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      return { update: function (t) {
        for (var i = 0; i < terms.length; i++) {
          terms[i].setAttribute("opacity", ease(clamp(t * 3 - 0.3 - i * 0.22, 0, 1)));
        }
        res.setAttribute("opacity", ease(clamp(t * 2.4 - 1.4, 0, 1)));
        cmp.setAttribute("opacity", ease(clamp(t * 2.4 - 1.9, 0, 1)));
      } };
    });

  /* ---------- scene 6: Figure 2 — the judge prefers its own family ---------- */
  step("Meta-evaluation exposed a bias: G-Eval-3.5 (backed by GPT-3.5) scores GPT-3.5 summaries higher than humans do in all three preference groups, even when it ranks quality directionally right.",
    "§4 Analysis — Figure 2: self-preference risk for LLM-as-judge",
    function (g) {
      var base = 420, top = 170, vmin = 3.75, span = 0.25;
      function yOf(v) { return base - ((v - vmin) / span) * (base - top); }
      var ticks = [3.75, 3.8, 3.85, 3.9, 3.95, 4.0];
      for (var k = 0; k < ticks.length; k++) {
        S("line", { x1: 110, y1: yOf(ticks[k]), x2: 880, y2: yOf(ticks[k]), stroke: C.line, "stroke-width": 1, opacity: 0.6 }, g);
        TX(g, 100, yOf(ticks[k]) + 5, ticks[k].toFixed(2), { "font-size": 13, fill: C.dim, "text-anchor": "end" });
      }
      S("line", { x1: 110, y1: base, x2: 880, y2: base, stroke: C.line, "stroke-width": 2 }, g);
      var groups = [
        { cx: 250, lab: "Human summary\nis better", hu: 3.87, ll: 3.95 },
        { cx: 480, lab: "LLM summary\nis better", hu: 3.83, ll: 3.97 },
        { cx: 710, lab: "Equally good", hu: 3.90, ll: 3.96 }
      ];
      var bars = [];
      for (var i = 0; i < 3; i++) {
        var gr = groups[i];
        var parts = gr.lab.split("\n");
        for (var j = 0; j < 2; j++) {
          var x = gr.cx - 62 + j * 68;
          bars.push({ r: S("rect", { x: x, y: base, width: 56, height: 0, rx: 5, fill: j === 0 ? C.teal : C.orange }, g), v: j === 0 ? gr.hu : gr.ll, i: i, j: j });
        }
        TX(g, gr.cx, base + 26, parts[0], { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
        if (parts[1]) TX(g, gr.cx, base + 44, parts[1], { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      }
      var lg = S("g", {}, g);
      S("rect", { x: 620, y: 122, width: 16, height: 16, rx: 4, fill: C.teal }, lg);
      TX(lg, 644, 135, "human summaries", { "font-size": 14, fill: C.sub });
      S("rect", { x: 770, y: 122, width: 16, height: 16, rx: 4, fill: C.orange }, lg);
      TX(lg, 794, 135, "GPT-3.5 summaries", { "font-size": 14, fill: C.sub });
      var warn = S("g", { opacity: 0 }, g);
      TX(warn, 480, 490, "orange bars sit above teal in ALL three groups → self-reinforcement risk as an RLHF reward", { "font-size": 15, fill: C.red, "text-anchor": "middle", "font-weight": 700 });
      return { update: function (t) {
        for (var n = 0; n < bars.length; n++) {
          var b = bars[n];
          var e = ease(clamp(t * 2.2 - b.i * 0.25 - b.j * 0.12, 0, 1));
          var h = (b.v - vmin) / span * (base - top) * e;
          b.r.setAttribute("height", h);
          b.r.setAttribute("y", base - h);
        }
        warn.setAttribute("opacity", ease(clamp(t * 2 - 1.5, 0, 1)));
      } };
    });

  /* ---------- mount ---------- */
  function mount(el) {
    if (!el) return;
    if (el._pwaDestroy) el._pwaDestroy();

    var root = document.createElement("div");
    root.style.background = C.bg;
    root.style.borderRadius = "14px";
    root.style.padding = "14px 14px 10px";
    root.style.fontFamily = "'Inter','Segoe UI',system-ui,sans-serif";

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%" }, null);
    root.appendChild(svg);

    TX(svg, 40, 54, "G-Eval: GPT-4 grades NLG with its own rubric", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Auto-CoT steps + probability-weighted scoring turn integer verdicts into continuous scores", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var stage = S("g", {}, svg);
    var scenes = STEPS.map(function (s) {
      var g = S("g", { display: "none" }, stage);
      var api = s.build(g, svg) || { update: function () {} };
      return { g: g, api: api, caption: s.caption, footer: s.footer };
    });

    var bar = document.createElement("div");
    bar.style.cssText = "display:flex;align-items:center;gap:10px;margin-top:10px;";
    root.appendChild(bar);
    function btn(label, color) {
      var b = document.createElement("button");
      b.textContent = label;
      b.style.cssText = "min-height:44px;padding:0 18px;border-radius:10px;border:1px solid " + color +
        ";background:transparent;color:" + color + ";font-size:15px;font-weight:600;cursor:pointer;";
      bar.appendChild(b);
      return b;
    }
    var bPrev = btn("◀ Prev", "#3b82f6");
    var bPlay = btn("Pause", "#2dd4bf");
    var bNext = btn("Next ▶", "#3b82f6");
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1;font-size:14px;color:" + C.sub + ";line-height:1.45;";
    bar.appendChild(capTx);
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:13px;color:" + C.dim + ";white-space:nowrap;";
    bar.appendChild(indTx);

    var idx = 0, t = 0, playing = true, last = 0, raf = 0;
    var DUR = 2600, HOLD = 500;
    var q = new URLSearchParams(location.search).get("step");
    if (q) { idx = clamp(parseInt(q, 10) - 1, 0, scenes.length - 1); t = 1; playing = false; }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      capTx.textContent = scenes[idx].caption;
      footerTx.textContent = scenes[idx].footer;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      raf = requestAnimationFrame(tick);
      if (!last) last = ts;
      var dt = ts - last; last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      }
      render();
    }
    bPrev.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = 0; playing = true; last = 0; render(); };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = 0; playing = true; last = 0; render(); };
    bPlay.onclick = function () { playing = !playing; last = 0; render(); };

    el._pwaDestroy = function () { cancelAnimationFrame(raf); el.removeChild(root); el._pwaDestroy = null; };
    el.appendChild(root);
    render();
    raf = requestAnimationFrame(tick);
  }

  window.PaperAnim = { mount: mount };
})();