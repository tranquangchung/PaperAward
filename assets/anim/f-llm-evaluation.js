/* LLM evaluation — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/f-llm-evaluation.js"></script>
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


  /* ============ scene 1 — four rulers on one model ============ */
  step("Four rulers, one model: each scores the same outputs on a different question.",
    "a single number hides all of this — report the whole panel",
    function (g) {
      TX(g, 40, 118, "Same outputs, four questions, four scores.", { "font-size": 16 });
      var cards = [
        { x: 50, name: "Exact match", q1: "Was the answer", q2: "exactly right?", score: "0.75", note: "3 of 4 items", col: C.teal },
        { x: 270, name: "Perplexity", q1: "How surprised was", q2: "the model, per token?", score: "2.52", note: "lower is better", col: C.blue },
        { x: 490, name: "Win rate", q1: "Did people prefer", q2: "its answers?", score: "0.50", note: "8W · 4T · 8L", col: C.orange },
        { x: 710, name: "pass@1", q1: "Did one sample", q2: "pass the tests?", score: "0.67", note: "code tasks", col: C.purple }
      ];
      var groups = cards.map(function (cd) {
        var gp = S("g", { opacity: 0 }, g);
        S("rect", { x: cd.x, y: 150, width: 200, height: 190, rx: 12, fill: "#141b22", stroke: cd.col, "stroke-width": 2 }, gp);
        TX(gp, cd.x + 100, 184, cd.name, { "font-size": 18, "font-weight": 800, "text-anchor": "middle", fill: cd.col });
        TX(gp, cd.x + 100, 212, cd.q1, { "font-size": 12.5, "text-anchor": "middle", fill: C.sub });
        TX(gp, cd.x + 100, 230, cd.q2, { "font-size": 12.5, "text-anchor": "middle", fill: C.sub });
        TX(gp, cd.x + 100, 292, cd.score, { "font-size": 40, "font-weight": 800, "text-anchor": "middle", fill: C.ink });
        TX(gp, cd.x + 100, 320, cd.note, { "font-size": 12, "text-anchor": "middle", fill: C.dim });
        return gp;
      });
      var warn = S("g", { opacity: 0 }, g);
      S("rect", { x: 200, y: 362, width: 560, height: 34, rx: 8, fill: "#141b22", stroke: C.red, "stroke-width": 1.5 }, warn);
      TX(warn, 480, 384, "Contamination audit: are any test items already in the training data?", { "font-size": 13, "text-anchor": "middle", fill: C.red });
      var cnt = makeCounters(g, [
        { label: "rulers used", c: C.sub, x: 260 },
        { label: "questions answered", c: C.teal, x: 500 },
        { label: "safe if un-audited", c: C.red, x: 740 }
      ]);
      cnt.set(["4", "4", "0"]);
      return {
        update: function (t) {
          groups.forEach(function (gp, i) {
            gp.setAttribute("opacity", ease(clamp((t - 0.08 - i * 0.12) * 4, 0, 1)).toFixed(2));
          });
          warn.setAttribute("opacity", ease(clamp((t - 0.62) * 4, 0, 1)).toFixed(2));
        }
      };
    });

  /* ============ scene 2 — perplexity from token surprise ============ */
  step("Perplexity: score every token, average the surprise, exponentiate.",
    "PPL 2.52 means the model was as unsure as if it chose between ~2.5 tokens each step",
    function (g) {
      TX(g, 40, 118, "Text 'the cat sat' — the model's probability for each token is known.", { "font-size": 16 });
      var toks = [
        { x: 120, w: "the", p: 0.5, s: 0.693 },
        { x: 300, w: "cat", p: 0.25, s: 1.386 },
        { x: 480, w: "sat", p: 0.5, s: 0.693 }
      ];
      var BASE = 340;
      toks.forEach(function (tk) {
        var gp = S("g", {}, g);
        S("rect", { x: tk.x, y: 150, width: 140, height: 44, rx: 10, fill: "#141b22", stroke: C.line, "stroke-width": 2 }, gp);
        TX(gp, tk.x + 70, 178, '"' + tk.w + '"', { "font-size": 16, "font-weight": 700, "text-anchor": "middle", fill: C.ink });
        TX(gp, tk.x + 70, 218, "p = " + tk.p, { "font-size": 13, "text-anchor": "middle", fill: C.sub });
        var h = tk.s * 55;
        S("rect", { x: tk.x + 25, y: BASE - h, width: 90, height: h, rx: 4, fill: C.blue }, gp);
        TX(gp, tk.x + 70, BASE - h - 8, "−ln p = " + tk.s.toFixed(2), { "font-size": 12.5, "font-weight": 700, "text-anchor": "middle", fill: C.blue });
      });
      S("line", { x1: 100, y1: BASE, x2: 640, y2: BASE, stroke: C.line, "stroke-width": 2 }, g);
      TX(g, 370, 366, "bar height = −ln p (surprise in nats)", { "font-size": 12, "text-anchor": "middle", fill: C.dim });
      /* right: the two-step math */
      var card = S("g", { opacity: 0 }, g);
      S("rect", { x: 690, y: 150, width: 230, height: 190, rx: 12, fill: "#141b22", stroke: C.line, "stroke-width": 2 }, card);
      TX(card, 805, 182, "average the surprises", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
      TX(card, 805, 214, "(0.69+1.39+0.69)/3", { "font-size": 14, "text-anchor": "middle", fill: C.ink });
      TX(card, 805, 244, "= 0.92", { "font-size": 18, "font-weight": 800, "text-anchor": "middle", fill: C.ink });
      TX(card, 805, 278, "PPL = exp(0.92)", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
      TX(card, 805, 318, "2.52", { "font-size": 34, "font-weight": 800, "text-anchor": "middle", fill: C.teal });
      var cnt = makeCounters(g, [
        { label: "tokens scored", c: C.sub, x: 260 },
        { label: "mean −ln p", c: C.blue, x: 500 },
        { label: "PPL = exp(mean)", c: C.teal, x: 740 }
      ]);
      cnt.set(["3", "0.92", "2.52"]);
      return {
        update: function (t) {
          card.setAttribute("opacity", ease(clamp((t - 0.55) * 3, 0, 1)).toFixed(2));
        }
      };
    });

  /* ============ scene 3 — win rate with ties ============ */
  step("Win rate: model A vs model B, judged twice per matchup — a tie is half a win.",
    "each pair is shown in both orders so position bias cancels out",
    function (g) {
      TX(g, 40, 118, "20 battles between A and B. Colors: teal = A wins, grey = tie, red = B wins.", { "font-size": 16 });
      var rows = ["WLLTWLWTLW", "WLTLLWTWLW"];
      var colmap = { W: C.teal, T: C.grey, L: C.red };
      var cells = [];
      rows.forEach(function (r, ri) {
        for (var ci = 0; ci < r.length; ci++) {
          var gp = S("g", { opacity: 0 }, g);
          var x = 160 + ci * 36, y = 170 + ri * 44;
          S("rect", { x: x, y: y, width: 28, height: 28, rx: 6, fill: colmap[r[ci]], opacity: 0.9 }, gp);
          cells.push({ gp: gp, i: ri * 10 + ci });
        }
      });
      /* legend */
      var leg = S("g", { opacity: 0 }, g);
      [["W: A wins", C.teal, 300], ["T: tie", C.grey, 430], ["L: B wins", C.red, 540]].forEach(function (L) {
        S("rect", { x: L[2], y: 276, width: 14, height: 14, rx: 3, fill: L[1] }, leg);
        TX(leg, L[2] + 20, 288, L[0], { "font-size": 13, fill: C.sub });
      });
      var formula = S("g", { opacity: 0 }, g);
      S("rect", { x: 250, y: 316, width: 460, height: 52, rx: 10, fill: "#141b22", stroke: C.orange, "stroke-width": 2 }, formula);
      TX(formula, 480, 348, "W = (8 + ½·4) / 20 = 10/20 = 0.50", { "font-size": 18, "font-weight": 800, "text-anchor": "middle", fill: C.ink });
      var cnt = makeCounters(g, [
        { label: "A wins", c: C.teal, x: 260 },
        { label: "ties (counted as ½)", c: C.grey, x: 500 },
        { label: "B wins", c: C.red, x: 740 }
      ]);
      cnt.set(["8", "4", "8"]);
      return {
        update: function (t) {
          cells.forEach(function (c) {
            c.gp.setAttribute("opacity", ease(clamp((t * 1.6 - c.i * 0.035) * 4, 0, 1)).toFixed(2));
          });
          leg.setAttribute("opacity", ease(clamp((t - 0.6) * 4, 0, 1)).toFixed(2));
          formula.setAttribute("opacity", ease(clamp((t - 0.72) * 4, 0, 1)).toFixed(2));
        }
      };
    });

  /* ============ scene 4 — pass@1 without bias ============ */
  step("pass@k, done honestly: pass@1 is the chance a random single sample passes.",
    "draw 3 samples, keep 2 passing — the unbiased estimate is 2 of 3 subsets, not c/n",
    function (g) {
      TX(g, 40, 118, "One coding problem. Draw n = 3 samples: two pass the tests (✓), one fails (✗).", { "font-size": 16 });
      var samples = [
        { y: 160, ok: true, lab: "sample 1: ✓ passes tests" },
        { y: 214, ok: true, lab: "sample 2: ✓ passes tests" },
        { y: 268, ok: false, lab: "sample 3: ✗ fails tests" }
      ];
      var srows = samples.map(function (sp) {
        var gp = S("g", { opacity: 0 }, g);
        S("rect", { x: 60, y: sp.y, width: 330, height: 42, rx: 10, fill: "#141b22", stroke: sp.ok ? C.teal : C.red, "stroke-width": 2 }, gp);
        TX(gp, 80, sp.y + 27, sp.lab, { "font-size": 14.5, "font-weight": 700, fill: sp.ok ? C.teal : C.red });
        return gp;
      });
      /* right: the three possible k=1 draws */
      TX(g, 640, 150, "draw k = 1 sample — 3 possible draws:", { "font-size": 14, fill: C.sub });
      var draws = [
        { y: 170, lab: "draw {1} → ✓", col: C.teal },
        { y: 214, lab: "draw {2} → ✓", col: C.teal },
        { y: 258, lab: "draw {3} → ✗", col: C.red }
      ];
      var drows = draws.map(function (d) {
        var gp = S("g", { opacity: 0 }, g);
        S("rect", { x: 620, y: d.y, width: 300, height: 36, rx: 8, fill: "#141b22", stroke: d.col, "stroke-width": 1.5 }, gp);
        TX(gp, 770, d.y + 24, d.lab, { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.ink });
        return gp;
      });
      var res = S("g", { opacity: 0 }, g);
      S("rect", { x: 620, y: 312, width: 300, height: 52, rx: 10, fill: "#141b22", stroke: C.purple, "stroke-width": 2 }, res);
      TX(res, 770, 336, "pass@1 = 1 − C(1,1)/C(3,1)", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
      TX(res, 770, 358, "= 1 − 1/3 = 0.67", { "font-size": 16, "font-weight": 800, "text-anchor": "middle", fill: C.purple });
      var note = TX(g, 480, 396, "Same data, simpler wrong answer: 2/3 here — but for pass@5 with n=10, c/n badly overstates what 5 draws achieve.", { "font-size": 12.5, "text-anchor": "middle", fill: C.dim });
      var cnt = makeCounters(g, [
        { label: "samples drawn (n)", c: C.sub, x: 260 },
        { label: "passing (c)", c: C.teal, x: 500 },
        { label: "pass@1 estimate", c: C.purple, x: 740 }
      ]);
      cnt.set(["3", "2", "0.67"]);
      return {
        update: function (t) {
          srows.forEach(function (gp, i) {
            gp.setAttribute("opacity", ease(clamp((t - 0.06 - i * 0.1) * 4, 0, 1)).toFixed(2));
          });
          drows.forEach(function (gp, i) {
            gp.setAttribute("opacity", ease(clamp((t - 0.3 - i * 0.1) * 4, 0, 1)).toFixed(2));
          });
          res.setAttribute("opacity", ease(clamp((t - 0.68) * 4, 0, 1)).toFixed(2));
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
    TX(svg, 40, 54, "LLM evaluation: one model, many rulers", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Accuracy, perplexity, win rate, pass@k — each ruler answers a different question, and each fails differently.", { "font-size": 17, fill: C.sub });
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
