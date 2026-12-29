/* lstm-syntax-tacl2016 — animated explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/matchnet-neurips2016.js.
 * Usage: <script src="assets/anim/lstm-syntax-tacl2016.js"></script>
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
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": defs[i].fs || 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < defs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  /* sequential fade-in for every opacity-0 element of a scene */
  function makeFader(a) {
    var n = a.length, stp = 0.9 / n;
    return function (t) {
      for (var i = 0; i < n; i++) a[i].setAttribute("opacity", clamp((t - i * stp) / 0.1, 0, 1));
    };
  }

  /* fade in every descendant of g that starts at opacity 0 */
  function fadeAll(g) {
    var list = [];
    (function walk(n) {
      if (n.getAttribute && n.getAttribute("opacity") === "0") list.push(n);
      var cs = n.childNodes || [];
      for (var i = 0; i < cs.length; i++) walk(cs[i]);
    })(g);
    return makeFader(list);
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function arrowFn(a) {
    return function (x1, y1, x2, y2, color, g) {
      var ang = Math.atan2(y2 - y1, x2 - x1);
      a.push(S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": 2, opacity: 0 }, g));
      a.push(S("path", {
        d: "M " + x2 + " " + y2 + " L " + (x2 - 10 * Math.cos(ang - 0.4)) + " " + (y2 - 10 * Math.sin(ang - 0.4)) +
           " L " + (x2 - 10 * Math.cos(ang + 0.4)) + " " + (y2 - 10 * Math.sin(ang + 0.4)) + " Z",
        fill: color, opacity: 0
      }, g));
    };
  }

  /* ============ scene 1 - the agreement problem ============ */
  step("Agreement: the verb copies its subject's number — and must ignore intervening nouns like \"cabinet\".",
        "Figure 1 · Section 1", function (g) {
      var toks = ["The", "keys", "to", "the", "cabinet", "are", "on", "the", "table"];
      var colr = [C.sub, C.teal, C.dim, C.dim, C.red, C.teal, C.dim, C.dim, C.sub];
      var x = 52;
      for (var i = 0; i < toks.length; i++) {
        var w = toks[i].length * 12.5 + 18;
        S("rect", { x: x, y: 150, width: w, height: 40, rx: 8, fill: "#151c24", stroke: colr[i], "stroke-width": 1.6, opacity: 0 }, g);
        TX(g, x + w / 2, 175, toks[i], { "font-size": 15, "font-weight": 700, "text-anchor": "middle", fill: colr[i], opacity: 0 });
        toks[i] = { x: x + w / 2, w: w };
        x += w + 10;
      }
      var kx = toks[1].x, vx = toks[5].x, cx = toks[4].x;
      S("path", { d: "M " + kx + " 200 C " + kx + " 245, " + vx + " 245, " + vx + " 200", fill: "none", stroke: C.teal, "stroke-width": 2.2, opacity: 0 }, g);
      TX(g, (kx + vx) / 2, 252, "nsubj — copy PLURAL", { "font-size": 12.5, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      S("path", { d: "M " + cx + " 200 C " + cx + " 225, " + vx + " 225, " + vx + " 202", fill: "none", stroke: C.red, "stroke-width": 2, "stroke-dasharray": "5 4", opacity: 0 }, g);
      TX(g, cx + 150, 228, "attractor — ignore (SINGULAR)", { "font-size": 12.5, "font-weight": 700, "fill": C.red, opacity: 0 });
      S("rect", { x: 120, y: 286, width: 720, height: 52, rx: 9, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 480, 308, "Last-noun heuristic: agree with the nearest noun → \"*The keys to the cabinet is\" — WRONG.", { "font-size": 13.5, "font-weight": 700, "text-anchor": "middle", fill: C.red, opacity: 0 });
      TX(g, 480, 328, "On attraction cases this strategy fails 100% of the time.", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 480, 372, "Reference points: random guessing errs 50% of the time; always answering SINGULAR errs 32%.", { "font-size": 13, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 480, 396, "To succeed, a model must know word numbers AND track which noun syntactically rules the verb.", { "font-size": 13, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 480, 432, "Can a recurrent network learn this structure-sensitive dependency from text alone?", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.orange, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 2 - the number prediction task ============ */
  step("The probe: read a sentence, predict whether the next verb is SINGULAR or PLURAL — a tiny LSTM does it.",
        "Section 2-3 · Table 1", function (g) {
      TX(g, 250, 132, "Data: auto-generated from Wikipedia", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      var rows = [["1.35M", "agreement problems total"], ["121,500", "train (9%)"], ["13,500", "validation (1%)"], ["1.21M", "test (90%) — catches rare constructions"]];
      for (var i = 0; i < 4; i++) {
        TX(g, 60, 168 + i * 30, rows[i][0], { "font-size": 15, "font-weight": 800, fill: C.teal, opacity: 0 });
        TX(g, 160, 168 + i * 30, rows[i][1], { "font-size": 12.5, fill: C.sub, opacity: 0 });
      }
      TX(g, 60, 296, "Labels come from the verb's real number;", { "font-size": 12.5, fill: C.dim, opacity: 0 });
      TX(g, 60, 316, "parsing is used only afterwards, for analysis.", { "font-size": 12.5, fill: C.dim, opacity: 0 });
      var bx = [["word → 50-d embedding", "10,000-word vocab · rare words → POS tag"], ["LSTM · 50 units", "50-dim memory holds the subject"], ["logistic classifier", "compares P(write) vs P(writes)"]];
      for (var j = 0; j < 3; j++) {
        S("rect", { x: 520, y: 140 + j * 78, width: 380, height: 56, rx: 9, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
        TX(g, 710, 164 + j * 78, bx[j][0], { "font-size": 13.5, "font-weight": 700, "text-anchor": "middle", fill: C.ink, opacity: 0 });
        TX(g, 710, 184 + j * 78, bx[j][1], { "font-size": 11.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
        if (j < 2) {
          S("line", { x1: 710, y1: 196 + j * 78, x2: 710, y2: 212 + j * 78, stroke: C.dim, "stroke-width": 2, opacity: 0 }, g);
          S("path", { d: "M 710 " + (218 + j * 78) + " L 706 " + (210 + j * 78) + " L 714 " + (210 + j * 78) + " Z", fill: C.dim, opacity: 0 }, g);
        }
      }
      TX(g, 710, 128, "Model: deliberately tiny", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      S("rect", { x: 60, y: 360, width: 840, height: 60, rx: 9, fill: C.teal, "fill-opacity": 0.12, stroke: C.teal, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 480, 384, "20 training runs, different random inits; Adam + early stopping on validation error.", { "font-size": 13, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      TX(g, 480, 406, "Evaluation: did the model prefer the verb form that actually occurred?", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 3 - the supervision ladder ============ */
  step("Four training objectives, one ladder of supervision: direct answer → pick a verb form → judge a sentence → plain LM.",
        "Table 1 · Section 5", function (g) {
      var data = [["Number prediction", "the label IS the answer", 0.83, C.teal], ["Verb inflection", "choose write vs writes", 0.8, C.blue], ["Grammaticality", "no location cue", 2.5, C.purple], ["Language model", "no signal", 6.78, C.red]];
      S("line", { x1: 260, y1: 400, x2: 900, y2: 400, stroke: C.line, "stroke-width": 2, opacity: 0 }, g);
      for (var i = 0; i < 4; i++) {
        var bh = data[i][2] * 38;
        S("rect", { x: 280 + i * 160, y: 400 - bh, width: 96, height: bh, rx: 5, fill: data[i][3], "fill-opacity": 0.8, opacity: 0 }, g);
        TX(g, 328 + i * 160, 400 - bh - 12, data[i][2] + "%", { "font-size": 16, "font-weight": 800, "text-anchor": "middle", fill: data[i][3], opacity: 0 });
        TX(g, 328 + i * 160, 424, data[i][0], { "font-size": 12.5, "font-weight": 700, "text-anchor": "middle", fill: C.ink, opacity: 0 });
        TX(g, 328 + i * 160, 444, data[i][1], { "font-size": 10.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      }
      TX(g, 150, 150, "Overall error rate", { "font-size": 14, "font-weight": 700, "fill": C.ink, opacity: 0 });
      TX(g, 150, 176, "(bar height ∝ error %)", { "font-size": 11.5, fill: C.dim, opacity: 0 });
      S("path", { d: "M 150 205 C 200 205, 200 260, 250 260", fill: "none", stroke: C.dim, "stroke-width": 1.6, opacity: 0 }, g);
      TX(g, 60, 230, "less supervision", { "font-size": 12, "fill": C.dim, opacity: 0 });
      TX(g, 60, 250, "→ more error", { "font-size": 12, "fill": C.dim, opacity: 0 });
      S("rect", { x: 60, y: 286, width: 176, height: 66, rx: 9, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 148, 310, "8× gap", { "font-size": 15, "font-weight": 800, "text-anchor": "middle", fill: C.orange, opacity: 0 });
      TX(g, 148, 332, "LM errs 8× more than", { "font-size": 11, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 148, 346, "the number predictor", { "font-size": 11, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 480, 122, "Supervision, weakest signal at right — and error grows as signal shrinks.", { "font-size": 13, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 4 - stratified results ============ */
  step("Overall error hides the story: errors explode where structure does — attractors and hidden relative clauses.",
        "Section 4 · Figure 2", function (g) {
      var data = [["none", 0.7, C.teal], ["last noun, same #", 1.0, C.teal], ["attractor (1)", 6.0, C.orange], ["4 attractors", 17.6, C.red], ["RC, overt rel.", 9.9, C.orange], ["RC, no rel.", 25.0, C.red]];
      S("line", { x1: 300, y1: 430, x2: 300, y2: 130, stroke: C.line, "stroke-width": 2, opacity: 0 }, g);
      for (var i = 0; i < data.length; i++) {
        var bw = data[i][1] * 20;
        S("rect", { x: 300, y: 140 + i * 48, width: bw, height: 26, rx: 5, fill: data[i][2], "fill-opacity": 0.8, opacity: 0 }, g);
        TX(g, 292, 158 + i * 48, data[i][0], { "font-size": 12.5, "font-weight": 700, "text-anchor": "end", fill: C.ink, opacity: 0 });
        TX(g, 310 + bw, 158 + i * 48, data[i][1] + "%", { "font-size": 13, "font-weight": 800, fill: data[i][2], opacity: 0 });
      }
      TX(g, 150, 240, "LSTM errors in", { "font-size": 13.5, "font-weight": 700, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 150, 262, "hard buckets", { "font-size": 13.5, "font-weight": 700, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 150, 292, "number prediction", { "font-size": 11.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 150, 310, "(20 runs averaged)", { "font-size": 11.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 150, 360, "Baselines:", { "font-size": 11.5, "font-weight": 700, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 150, 380, "random 50% ·", { "font-size": 11.5, "text-anchor": "middle", fill: C.red, opacity: 0 });
      TX(g, 150, 400, "majority 32% ·", { "font-size": 11.5, "text-anchor": "middle", fill: C.red, opacity: 0 });
      TX(g, 150, 420, "last-noun 100%", { "font-size": 11.5, "text-anchor": "middle", fill: C.red, opacity: 0 });
      TX(g, 620, 132, "Distance alone doesn't hurt:", { "font-size": 13, "font-weight": 700, fill: C.ink, opacity: 0 });
      TX(g, 620, 154, "error stays flat out to 15 words", { "font-size": 12, fill: C.sub, opacity: 0 });
      TX(g, 620, 174, "between subject and verb.", { "font-size": 12, fill: C.sub, opacity: 0 });
      TX(g, 620, 218, "With 4 attractors the LSTM (17.6%)", { "font-size": 12, fill: C.sub, opacity: 0 });
      TX(g, 620, 238, "still beats every noun-only baseline", { "font-size": 12, fill: C.sub, opacity: 0 });
      TX(g, 620, 258, "(up to 84% error).", { "font-size": 12, fill: C.sub, opacity: 0 });
      TX(g, 480, 462, "Surface cues matter: drop the overt relativizer and errors triple from 9.9% to 25%.", { "font-size": 12.5, "font-weight": 700, "text-anchor": "middle", fill: C.orange, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 5 - headline ============ */
  step("Headline: supervised tiny LMs learn agreement; the LM objective does not — and scale does not fix it.",
        "Section 5-6 · Figure 4", function (g) {
      var cards = [["0.83%", "number prediction", "50-unit LSTM, direct supervision", C.teal], ["6.78%", "language modeling", "same tiny model, no grammatical signal", C.red], ["28.5%", "Google LM · 1 attractor", "1.04B parameters, 1B words of training", C.red]];
      for (var i = 0; i < 3; i++) {
        S("rect", { x: 50 + i * 300, y: 130, width: 270, height: 130, rx: 10, fill: "#151c24", stroke: cards[i][3], "stroke-width": 1.6, opacity: 0 }, g);
        TX(g, 185 + i * 300, 180, cards[i][0], { "font-size": 32, "font-weight": 800, "text-anchor": "middle", fill: cards[i][3], opacity: 0 });
        TX(g, 185 + i * 300, 210, cards[i][1], { "font-size": 13.5, "font-weight": 700, "text-anchor": "middle", fill: C.ink, opacity: 0 });
        TX(g, 185 + i * 300, 234, cards[i][2], { "font-size": 11, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      }
      TX(g, 480, 300, "With 4 attractors, both unsupervised models are worse than majority-class guessing (32%).", { "font-size": 13.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 480, 330, "Targeted training on attractor-heavy dependencies helps only quantitatively: 4.1% → 3.0%.", { "font-size": 13, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      S("rect", { x: 90, y: 366, width: 780, height: 66, rx: 10, fill: C.teal, "fill-opacity": 0.14, stroke: C.teal, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 480, 394, "LM objective alone is not enough for syntax-sensitive dependencies —", { "font-size": 14.5, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      TX(g, 480, 418, "and 2,000× more parameters did not change that verdict.", { "font-size": 14.5, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      return { update: fadeAll(g) };
    });
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el && el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.background = C.bg;
    root.style.borderRadius = "14px";
    root.style.overflow = "hidden";
    if (el) el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block" }, root);
    TX(svg, 40, 54, "Assessing the Ability of LSTMs to Learn Syntax-Sensitive Dependencies", { "font-size": 15, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Tal Linzen, Emmanuel Dupoux, Yoav Goldberg · TACL 2016", { "font-size": 14, fill: C.sub });

    var scenes = STEPS.map(function (s) {
      var g = S("g", {}, svg);
      var built = s.build(g);
      g.setAttribute("opacity", 0);
      return { g: g, s: s, built: built };
    });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, STEPS[0].footer, { "font-size": 16, fill: C.dim });

    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    bar.setAttribute("style", "display:flex;align-items:center;gap:10px;padding:10px 14px;background:#0a0e12;border-top:1px solid " + C.line + ";font:14px system-ui,sans-serif;color:" + C.sub);
    function btn(txt, fn) {
      var b = document.createElement("button");
      b.textContent = txt;
      b.setAttribute("style", "background:" + C.grey + ";color:" + C.ink + ";border:0;border-radius:8px;padding:6px 14px;font:600 13px system-ui,sans-serif;cursor:pointer");
      b.onclick = fn;
      return b;
    }
    var bPlay = btn("Play", function () { playing = !playing; bPlay.textContent = playing ? "Pause" : "Play"; });
    var bPrev = btn("Prev", function () { go(idx - 1); });
    var bNext = btn("Next", function () { go(idx + 1); });
    var capTx = document.createElement("div");
    capTx.setAttribute("style", "flex:1;min-width:0;font-size:12.5px;line-height:1.35;max-height:3.9em;overflow:auto");
    var indTx = document.createElement("div");
    indTx.setAttribute("style", "font-variant-numeric:tabular-nums;white-space:nowrap");
    bar.appendChild(bPrev); bar.appendChild(bPlay); bar.appendChild(bNext); bar.appendChild(capTx); bar.appendChild(indTx);
    root.appendChild(bar);

    var idx = 0, t = 0, playing = false, last = null, raf = null;
    function go(i) {
      idx = clamp(i, 0, scenes.length - 1);
      t = 0;
      render(1);
    }
    function render(p) {
      for (var i = 0; i < scenes.length; i++) {
        var sc = scenes[i];
        var on = i === idx;
        sc.g.setAttribute("opacity", on ? 1 : 0);
        if (on) {
          if (sc.built && sc.built.update) sc.built.update(p);
          capTx.textContent = sc.s.caption;
          footerTx.textContent = sc.s.footer;
          indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
        }
      }
    }
    function tick(ts) {
      raf = null;
      if (last == null) last = ts;
      var dt = ts - last; last = ts;
      if (playing) {
        t += dt;
        if (t >= DUR + HOLD) {
          if (idx < scenes.length - 1) { idx++; t = 0; }
          else { t = DUR; playing = false; bPlay.textContent = "Play"; }
        }
      }
      render(clamp(t / DUR, 0, 1));
      if (playing) raf = requestAnimationFrame(tick);
    }
    function play() {
      if (raf == null) { last = null; raf = requestAnimationFrame(tick); }
    }
    bPlay.onclick = function () {
      playing = !playing;
      bPlay.textContent = playing ? "Pause" : "Play";
      if (playing) play();
    };

    var m = location.search.match(/[?&]step=(\d+)/);
    if (m) { idx = clamp(parseInt(m[1], 10) - 1, 0, scenes.length - 1); t = 0; }
    render(1);

    el._pwaDestroy = function () {
      if (raf != null) cancelAnimationFrame(raf);
      raf = null;
      if (el.firstChild) el.removeChild(el.firstChild);
      el._pwaDestroy = null;
    };
  }

  window.PaperAnim = { mount: mount };
})();