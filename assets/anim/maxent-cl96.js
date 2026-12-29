/* A Maximum Entropy Approach to NLP (CL 1996) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/ollda-nips2010.js"></script>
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
  /* ============ scene 1 — the `in` puzzle ============ */
  step("One conditional distribution per task: which French phrase renders the word `in`?",
    "Berger, Della Pietra & Della Pietra, Computational Linguistics 22(1), 1996 · ACL 2021 Test-of-Time",
    function (g) {
      TX(g, 40, 126, "Translate `in` — five candidate French phrases (context-free EM, Table 2):",
        { "font-size": 17, fill: C.ink, "font-weight": 700 });
      var cands = [["dans", 0.3004], ["à", 0.2275], ["de", 0.1428], ["en", 0.1361], ["pendant", 0.0044]];
      var bars = [], vals = [], i;
      for (i = 0; i < cands.length; i++) {
        var y = 170 + i * 40;
        TX(g, 250, y + 16, cands[i][0], { "font-size": 17, fill: C.ink, "text-anchor": "end" });
        bars.push(S("rect", { x: 270, y: y, width: 0, height: 22, rx: 4,
          fill: cands[i][0] === "en" ? C.red : C.blue, opacity: 0.9 }, g));
        var v = TX(g, 276, y + 16, "", { "font-size": 15, fill: C.sub });
        vals.push(v);
      }
      var note = TX(g, 270, 388, "The right phrase depends on context — but EM gives `en` the same 0.1361 everywhere.",
        { "font-size": 16, fill: C.orange });
      var counters = makeCounters(g, [
        { x: 160, c: C.blue, label: "candidates" },
        { x: 480, c: C.teal, label: "top probability" },
        { x: 800, c: C.orange, label: "context words used" }
      ]);
      counters.set(["5", "0.3004", "0"]);
      return { update: function (t) {
        for (var i = 0; i < cands.length; i++) {
          var e = ease(clamp(t * 1.7 - i * 0.13, 0, 1));
          bars[i].setAttribute("width", String(1250 * cands[i][1] * e));
          vals[i].setAttribute("x", String(278 + 1250 * cands[i][1] * e));
          vals[i].textContent = e > 0.05 ? cands[i][1].toFixed(4) : "";
        }
        note.setAttribute("opacity", String(ease(clamp((t - 0.75) * 4, 0, 1))));
      } };
    });

  /* ============ scene 2 — constraints carve the simplex ============ */
  step("Stated facts shrink the set of possible models — Ω is the space of all distributions.",
    "Figure 1 of the paper · constraints C1, C2 are linear in p",
    function (g) {
      var panels = [];
      var defs = [
        ["(a) no constraints", "all p ∈ Ω allowable"],
        ["(b) one constraint C1", "models on a line"],
        ["(c) two consistent", "one model: p ∈ C1 ∩ C2"],
        ["(d) inconsistent", "Ω ∩ C3 = ∅ — nothing fits"]
      ];
      for (var i = 0; i < 4; i++) {
        var px = 55 + i * 225, grp = S("g", {}, g);
        TX(grp, px + 90, 136, defs[i][0], { "font-size": 16, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
        S("polygon", { points: (px) + ",330 " + (px + 90) + ",160 " + (px + 180) + ",330",
          fill: "#151d26", stroke: C.sub, "stroke-width": 1.5 }, grp);
        if (i === 1) S("line", { x1: px + 25, y1: 305, x2: px + 155, y2: 195,
          stroke: C.teal, "stroke-width": 5, "stroke-linecap": "round" }, grp);
        if (i === 2) {
          S("line", { x1: px + 25, y1: 305, x2: px + 155, y2: 195, stroke: C.teal, "stroke-width": 3, opacity: 0.5 }, grp);
          S("line", { x1: px + 20, y1: 210, x2: px + 160, y2: 290, stroke: C.blue, "stroke-width": 3, opacity: 0.5 }, grp);
          S("circle", { cx: px + 90, cy: 250, r: 8, fill: C.teal }, grp);
        }
        if (i === 3) {
          S("line", { x1: px + 15, y1: 300, x2: px + 105, y2: 175, stroke: C.red, "stroke-width": 4, "stroke-linecap": "round" }, grp);
          S("line", { x1: px + 65, y1: 325, x2: px + 155, y2: 200, stroke: C.orange, "stroke-width": 4, "stroke-linecap": "round" }, grp);
          TX(grp, px + 150, 325, "∅", { "font-size": 36, fill: C.red, "text-anchor": "middle", "font-weight": 800 });
        }
        TX(grp, px + 90, 366, defs[i][1], { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
        panels.push(grp);
      }
      var msg = TX(g, 480, 412, "Inconsistent facts are detected, not hidden — the feasible set is simply empty.",
        { "font-size": 16, fill: C.orange, "text-anchor": "middle" });
      return { update: function (t) {
        for (var i = 0; i < 4; i++)
          panels[i].setAttribute("opacity", String(ease(clamp((t - i * 0.2) * 3.2, 0, 1))));
        msg.setAttribute("opacity", String(ease(clamp((t - 0.85) * 6, 0, 1))));
      } };
    });

  /* ============ scene 3 — entropy picks the log-linear model ============ */
  step("Among all models honoring the facts, take the one with maximum entropy — it invents nothing.",
    "Eqs. 5-7, 10-14 · the entropy principle selects a distinguished point in the feasible set",
    function (g) {
      TX(g, 60, 140, "Constraint set (e.g. a line in Ω):", { "font-size": 16, fill: C.sub });
      S("line", { x1: 60, y1: 280, x2: 460, y2: 280, stroke: C.sub, "stroke-width": 2 }, g);
      var dots = [[130, "p₁", C.dim], [255, "p₂", C.teal], [390, "p₃", C.dim]];
      var els = [];
      for (var i = 0; i < 3; i++) {
        var c = S("circle", { cx: dots[i][0], cy: 280, r: 7, fill: dots[i][2] }, g);
        var lab = TX(g, dots[i][0], 252, dots[i][1], { "font-size": 16, fill: dots[i][2], "text-anchor": "middle" });
        els.push([c, lab]);
      }
      var pick = TX(g, 255, 330, "p̄ = argmax H(p)   (Eq. 6)", { "font-size": 18, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      var box = S("g", {}, g);
      S("rect", { x: 510, y: 150, width: 400, height: 180, rx: 10, fill: "#131a22", stroke: C.line }, box);
      TX(box, 530, 186, "Solving the Lagrangian (Eq. 7):", { "font-size": 15, fill: C.sub });
      TX(box, 530, 222, "pλ(y|x) = exp( Σi λi fi(x,y) ) / Zλ(x)", { "font-size": 18, fill: C.ink, "font-weight": 700 });
      TX(box, 530, 254, "λi = price of honoring fact i", { "font-size": 15, fill: C.sub });
      TX(box, 530, 284, "Zλ(x) = normalizer over all y (Eq. 12)", { "font-size": 15, fill: C.sub });
      var eq14 = TX(g, 710, 372, "Φ(λ) = L(f̃)(pλ)  —  max entropy ≡ max likelihood",
        { "font-size": 17, fill: C.orange, "text-anchor": "middle", "font-weight": 700 });
      return { update: function (t) {
        for (var i = 0; i < 3; i++) {
          var e = ease(clamp(t * 2.4 - i * 0.25, 0, 1));
          els[i][0].setAttribute("r", String(7 + (i === 1 ? 6 * ease(clamp((t - 0.45) * 3, 0, 1)) : 0)));
          els[i][0].setAttribute("opacity", String(e));
          els[i][1].setAttribute("opacity", String(e));
        }
        pick.setAttribute("opacity", String(ease(clamp((t - 0.55) * 3, 0, 1))));
        box.setAttribute("opacity", String(ease(clamp((t - 0.6) * 3, 0, 1))));
        eq14.setAttribute("opacity", String(ease(clamp((t - 0.8) * 4, 0, 1))));
      } };
    });

  /* ============ scene 4 — IIS drives residuals to zero ============ */
  step("Training: iterative scaling nudges each λ until every constraint residual is zero.",
    "Eqs. 15-18 · the dual Φ(λ) is concave, so IIS / Newton converge to the global optimum",
    function (g) {
      var rows = [["f₁  (y=dans & speech)", 0.85], ["f₂  (en & the)", 0.6], ["f₃  (au cours de & year)", 0.4]];
      var emp = [], mod = [], res = [];
      for (var i = 0; i < 3; i++) {
        var y = 150 + i * 76;
        TX(g, 40, y + 14, rows[i][0], { "font-size": 16, fill: C.ink });
        TX(g, 40, y + 36, "empirical f̃(fᵢ)", { "font-size": 13, fill: C.blue });
        S("rect", { x: 260, y: y, width: 420 * rows[i][1], height: 16, rx: 4, fill: C.blue, opacity: 0.85 }, g);
        TX(g, 40, y + 58, "model pλ(fᵢ)", { "font-size": 13, fill: C.orange });
        mod.push(S("rect", { x: 260, y: y + 42, width: 0, height: 16, rx: 4, fill: C.orange, opacity: 0.9 }, g));
        res.push(TX(g, 700, y + 56, "", { "font-size": 15, fill: C.red }));
      }
      var cnt = makeCounters(g, [{ x: 300, c: C.teal, label: "constraints matched" },
                                 { x: 660, c: C.blue, label: "objective" }]);
      return { update: function (t) {
        var prog = ease(clamp(t * 1.3, 0, 1));
        var matched = Math.round(prog * 3);
        for (var i = 0; i < 3; i++) {
          var grow = ease(clamp(t * 1.6 - i * 0.18, 0, 1));
          mod[i].setAttribute("width", String(420 * rows[i][1] * grow));
          var r = rows[i][1] * (1 - grow);
          res[i].textContent = grow > 0.97 ? "residual 0 ✓" : "residual " + r.toFixed(2);
          res[i].setAttribute("fill", grow > 0.97 ? C.teal : C.red);
        }
        cnt.set([matched + "/3", prog > 0.99 ? "Φ(λ) max" : "Φ(λ) ↑"]);
      } };
    });

  /* ============ scene 5 — greedy feature selection ============ */
  step("Feature selection: freeze λ, line-search the new feature's weight α — pick the biggest gain.",
    "Eqs. 23-26 & Figure 3 · the `in` model grew from −2.9674 to −2.7792 bits (Table 5)",
    function (g) {
      TX(g, 60, 136, "G(α): approximate gain of one new feature", { "font-size": 16, fill: C.sub });
      S("line", { x1: 60, y1: 360, x2: 460, y2: 360, stroke: C.sub, "stroke-width": 1.5 }, g);
      S("line", { x1: 60, y1: 360, x2: 60, y2: 150, stroke: C.sub, "stroke-width": 1.5 }, g);
      TX(g, 465, 384, "α", { "font-size": 15, fill: C.sub });
      TX(g, 34, 158, "G", { "font-size": 15, fill: C.sub });
      var path = S("path", { d: "M 60 350 Q 260 120 460 350", fill: "none", stroke: C.teal, "stroke-width": 3 }, g);
      var mark = S("circle", { cx: 60, cy: 350, r: 8, fill: C.orange }, g);
      var peak = TX(g, 260, 300, "α* → add “y=dans and speech”", { "font-size": 16, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      var gain = TX(g, 260, 326, "predicted gain 0.019059 bits", { "font-size": 15, fill: C.teal, "text-anchor": "middle" });
      var rows = [["start", "L = −2.9674"], ["+ speech feature", "−2.8703 → −2.8525"], ["actual increase", "+0.0178 bits"], ["final model", "L = −2.7792"]];
      var tr = [];
      for (var i = 0; i < 4; i++) {
        TX(g, 540, 170 + i * 46, rows[i][0], { "font-size": 16, fill: C.sub });
        tr.push(TX(g, 730, 170 + i * 46, rows[i][1], { "font-size": 16, fill: C.ink, "font-weight": 700 }));
      }
      var cnt = makeCounters(g, [{ x: 200, c: C.teal, label: "predicted gain" },
                                 { x: 500, c: C.orange, label: "actual ΔL" },
                                 { x: 800, c: C.blue, label: "L after" }]);
      cnt.set(["0.019059", "+0.0178", "−2.8525"]);
      return { update: function (t) {
        var tm = ease(clamp(t * 1.35, 0, 1)) * 0.5; /* slide to the curve's peak */
        var x = (1 - tm) * (1 - tm) * 60 + 2 * (1 - tm) * tm * 260 + tm * tm * 460;
        var y = (1 - tm) * (1 - tm) * 350 + 2 * (1 - tm) * tm * 120 + tm * tm * 350;
        mark.setAttribute("cx", String(x)); mark.setAttribute("cy", String(y));
        peak.setAttribute("opacity", String(ease(clamp((t - 0.7) * 4, 0, 1))));
        gain.setAttribute("opacity", String(ease(clamp((t - 0.8) * 4, 0, 1))));
        for (var i = 0; i < 4; i++)
          tr[i].setAttribute("opacity", String(ease(clamp((t - 0.15 - i * 0.18) * 4, 0, 1))));
      } };
    });

  /* ============ scene 6 — one recipe, three tasks ============ */
  step("The same machinery — features, constraints, IIS, greedy selection — serves three Candide tasks.",
    "Hansard data: 3.6M aligned sentence pairs, < 100M words per language",
    function (g) {
      var rows = [];
      function row(y, title, body, color) {
        var grp = S("g", {}, g);
        S("rect", { x: 40, y: y - 26, width: 6, height: 62, rx: 3, fill: color }, grp);
        TX(grp, 62, y - 6, title, { "font-size": 18, fill: C.ink, "font-weight": 700 });
        TX(grp, 62, y + 22, body, { "font-size": 15, fill: C.sub });
        rows.push(grp);
        return grp;
      }
      row(150, "Word translation", "context features pick the right French phrase per sentence (Figs. 5-6, Tables 2, 5)", C.blue);
      var seg = row(238, "Sentence segmentation", "a rift model scores cut points; a dynamic program splits into ≤ 10-word segments (Figs. 9-11)", C.teal);
      TX(seg, 62, 288, "Le gouvernement a annoncé | la nouvelle | hier soir au | Parlement", { "font-size": 15, fill: C.teal });
      row(326, "Reordering NOUN de NOUN", "swap the French order when p(interchange | x) > 0.5 (Fig. 12, Table 9)", C.orange);
      return { update: function (t) {
        for (var i = 0; i < 3; i++) {
          var e = ease(clamp((t - i * 0.28) * 3, 0, 1));
          rows[i].setAttribute("opacity", String(e));
          rows[i].setAttribute("transform", "translate(" + String((1 - e) * -30) + ",0)");
        }
      } };
    });

  /* ============ scene 7 — headline: Table 9 ============ */
  step("Headline result: learned word order lifts accuracy on 71,555 unseen phrases (Table 9).",
    "Reordering model trained on 10,000 events ends with 358 constraints · ACL 2021 Test-of-Time",
    function (g) {
      TX(g, 40, 136, "NOUN de NOUN reordering — accuracy on the test corpus", { "font-size": 17, fill: C.ink, "font-weight": 700 });
      var defs = [["simple model", 70.2, C.blue, 190], ["MaxEnt model", 80.4, C.teal, 260]];
      var bars = [], vals = [];
      for (var i = 0; i < 2; i++) {
        TX(g, 240, defs[i][3] + 20, defs[i][0], { "font-size": 17, fill: C.sub, "text-anchor": "end" });
        bars.push(S("rect", { x: 260, y: defs[i][3], width: 0, height: 30, rx: 5, fill: defs[i][2] }, g));
        vals.push(TX(g, 266, defs[i][3] + 21, "", { "font-size": 17, fill: C.ink, "font-weight": 700 }));
      }
      var sub = TX(g, 260, 340, "The hard part — interchanged phrases — goes from 0% to 49.2% correct.",
        { "font-size": 16, fill: C.orange });
      var cnt = makeCounters(g, [{ x: 160, c: C.blue, label: "simple model" },
                                 { x: 480, c: C.teal, label: "MaxEnt model" },
                                 { x: 800, c: C.ink, label: "test phrases" }]);
      cnt.set(["70.2%", "80.4%", "71,555"]);
      return { update: function (t) {
        for (var i = 0; i < 2; i++) {
          var e = ease(clamp(t * 1.5 - i * 0.2, 0, 1));
          bars[i].setAttribute("width", String(6.4 * defs[i][1] * e));
          vals[i].setAttribute("x", String(268 + 6.4 * defs[i][1] * e));
          vals[i].textContent = e > 0.05 ? defs[i][1].toFixed(1) + "%" : "";
        }
        sub.setAttribute("opacity", String(ease(clamp((t - 0.7) * 4, 0, 1))));
      } };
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
    TX(svg, 40, 54, "Maximum entropy: facts in, model out", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "A Maximum Entropy Approach to NLP — Berger, Della Pietra & Della Pietra, CL 1996 · ACL 2021 Test-of-Time",
      { "font-size": 16, fill: C.sub });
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