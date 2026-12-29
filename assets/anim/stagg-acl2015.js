/* STAGG: Semantic Parsing via Staged Query Graph Generation (Yih et al. — ACL 2015, P15-1128) — 6 scenes.
   All numbers from the paper (aclanthology.org/P15-1128.pdf): Tables 1–3, Figures 1–3, 6, 8. */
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
  function lerp(a, b, t) { return a + (b - a) * (t < 0 ? 0 : t > 1 ? 1 : t); }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  var DUR = 2600, HOLD = 500;
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function heading(g, str) { TX(g, 480, 118, str, { fill: C.ink, "font-size": 17, "font-weight": 600, "text-anchor": "middle", "font-family": "system-ui, sans-serif" }); }

  /* horizontal bar with label above + value at end */
  function hbar(g, x, y, w, h, col, label, valueText) {
    var grp = S("g", null, g);
    TX(grp, x, y - 7, label, { "font-size": 15, fill: C.sub });
    S("rect", { x: x, y: y, width: w, height: h, rx: 5, fill: C.line }, grp);
    var fill = S("rect", { x: x, y: y, width: 0, height: h, rx: 5, fill: col }, grp);
    var val = TX(grp, x + w + 10, y + h - 6, valueText, { "font-size": 15, "font-weight": 700, fill: col });
    val.setAttribute("opacity", 0);
    return {
      set: function (frac, showVal) {
        fill.setAttribute("width", Math.max(0, w * frac));
        if (showVal) val.setAttribute("opacity", 1);
      }
    };
  }

  /* card box with title + lines; returns group (for fading) */
  function card(g, x, y, w, h, col, title, lines) {
    var grp = S("g", null, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: "#141a22", stroke: col, "stroke-width": 1.5 }, grp);
    TX(grp, x + w / 2, y + 26, title, { "font-size": 16, "font-weight": 700, fill: col, "text-anchor": "middle" });
    for (var i = 0; i < lines.length; i++) {
      TX(grp, x + 14, y + 54 + i * 22, lines[i], { "font-size": 13.5, fill: C.sub });
    }
    return grp;
  }

  /* arrow with head from (x1,y1) to (x2,y2) */
  function arrow(g, x1, y1, x2, y2, col) {
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col || C.dim, "stroke-width": 2 }, g);
    var ang = Math.atan2(y2 - y1, x2 - x1);
    var p = S("polygon", {
      points: x2 + "," + y2 + " " +
        (x2 - 9 * Math.cos(ang - 0.45)) + "," + (y2 - 9 * Math.sin(ang - 0.45)) + " " +
        (x2 - 9 * Math.cos(ang + 0.45)) + "," + (y2 - 9 * Math.sin(ang + 0.45)),
      fill: col || C.dim
    }, g);
    return [ln, p];
  }

  /* graph node: circle + label */
  function node(g, cx, cy, r, label, col, fillCol) {
    var grp = S("g", null, g);
    S("circle", { cx: cx, cy: cy, r: r, fill: fillCol || "#141a22", stroke: col, "stroke-width": 2 }, grp);
    TX(grp, cx, cy + r + 20, label, { "font-size": 13.5, fill: C.ink, "text-anchor": "middle", "font-weight": 600 });
    return grp;
  }

  /* ---------- Scene 1: the problem — meaning, not keywords ---------- */
  step(
    "Keyword search cannot answer 'who first voiced Meg on Family Guy?' — STAGG parses it into a graph over KB predicates that Freebase can execute.",
    "Yih et al., ACL 2015 — WEBQUESTIONS: open-domain questions answered by semantic parsing over Freebase.",
    function (g) {
      heading(g, "The question needs a meaning representation, not keywords");

      var q = card(g, 50, 190, 290, 130, C.blue, "Question", ["\u201CWho first voiced Meg", "on Family Guy?\u201D"]);
      var mid = arrow(g, 356, 255, 446, 255, C.blue);
      var midTx = TX(g, 401, 235, "parse into", { "font-size": 13.5, fill: C.blue, "text-anchor": "middle" });
      var midTx2 = TX(g, 401, 285, "a KB-shaped graph", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });

      /* KB subgraph (Figure 1 style) */
      var rg = S("g", null, g);
      var e1 = arrow(rg, 585, 260, 668, 305, C.dim);
      TX(rg, 605, 268, "cast", { "font-size": 13, fill: C.sub });
      var e2 = arrow(rg, 712, 315, 800, 270, C.dim);
      TX(rg, 760, 310, "actor", { "font-size": 13, fill: C.sub });
      var e3 = arrow(rg, 700, 330, 760, 415, C.dim);
      TX(rg, 690, 380, "from", { "font-size": 13, fill: C.sub });
      var n1 = node(rg, 560, 245, 16, "FamilyGuy", C.teal);
      var n2 = node(rg, 690, 315, 13, "y (cvt)", C.dim);
      var n3 = node(rg, 820, 260, 16, "x = answer", C.orange, "#2a2416");
      var n4 = node(rg, 775, 435, 13, "date", C.dim);
      var note = TX(g, 480, 478, "Every parse edge must be a real KB predicate — so the parse is directly executable.",
        { "font-size": 15, fill: C.dim, "text-anchor": "middle" });

      return {
        update: function (t) {
          var e1o = ease(clamp(t / 0.2, 0, 1)); q.setAttribute("opacity", e1o);
          var e2o = ease(clamp((t - 0.2) / 0.2, 0, 1));
          for (var k = 0; k < mid.length; k++) mid[k].setAttribute("opacity", e2o);
          midTx.setAttribute("opacity", e2o); midTx2.setAttribute("opacity", e2o);
          var e3o = ease(clamp((t - 0.4) / 0.35, 0, 1));
          rg.setAttribute("opacity", e3o);
          note.setAttribute("opacity", ease(clamp((t - 0.7) / 0.3, 0, 1)));
        }
      };
    }
  );

  /* ---------- Scene 2: Stage 1 — link the topic entity ---------- */
  step(
    "Stage 1: a surface-form-lexicon linker suggests only 9,147 entities for the whole training set (half of Freebase API's 19,485) and covers 99.8% of questions.",
    "The linking score of the topic entity is itself a feature of the final reward.",
    function (g) {
      heading(g, "Stage 1 — ground the question on the topic entity");

      /* question with highlight */
      var qtx = TX(g, 480, 175, "Who first voiced Meg on Family Guy?", { "font-size": 18, fill: C.ink, "text-anchor": "middle", "font-weight": 600 });
      S("rect", { x: 546, y: 158, width: 98, height: 24, rx: 5, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
      TX(g, 595, 205, "mention \u2192 topic entity", { "font-size": 13, fill: C.teal, "text-anchor": "middle" });

      var c1 = card(g, 80, 250, 330, 150, C.blue, "entity linker", [
        "surface-form lexicons + KB mentions",
        "9,147 entities suggested (training set)",
        "98.8% \u2192 99.8% of questions covered",
        "gold topic entity: 81.2% \u2192 87.8%"
      ]);
      var ar = arrow(g, 430, 325, 530, 325, C.dim);
      var n1 = node(g, 620, 325, 22, "FamilyGuy", C.teal);
      var lab = TX(g, 760, 250, "state  \u03C6 \u2192 S\u2091", { "font-size": 15, fill: C.sub });
      var note = TX(g, 480, 470, "Grounding first prunes stage 2: only predicates reachable from FamilyGuy are candidates.",
        { "font-size": 15, fill: C.dim, "text-anchor": "middle" });

      return {
        update: function (t) {
          var e0 = ease(clamp(t / 0.2, 0, 1)); qtx.setAttribute("opacity", e0);
          var e1 = ease(clamp((t - 0.15) / 0.25, 0, 1)); c1.setAttribute("opacity", e1);
          var e2 = ease(clamp((t - 0.45) / 0.25, 0, 1));
          for (var k = 0; k < ar.length; k++) ar[k].setAttribute("opacity", e2);
          n1.setAttribute("opacity", e2); lab.setAttribute("opacity", ease(clamp((t - 0.6) / 0.2, 0, 1)));
          note.setAttribute("opacity", ease(clamp((t - 0.7) / 0.3, 0, 1)));
        }
      };
    }
  );

  /* ---------- Scene 3: Stage 2 — core chains scored by Siamese CNNs ---------- */
  step(
    "Stage 2: from FamilyGuy only three chains start here; a Siamese character-CNN scores wording vs. predicate sequence by cosine — PatChain: 0.7.",
    "CNN: 15K letter-trigram hashing \u2192 1000 conv (window 3) \u2192 max-pool 300 \u2192 semantic layer.",
    function (g) {
      heading(g, "Stage 2 — pick the core inferential chain");

      var c1 = card(g, 60, 180, 260, 130, C.blue, "chains from FamilyGuy", [
        "cast \u2013 actor   (2 steps, via cvt)",
        "writer \u2013 start",
        "genre"
      ]);

      /* Siamese towers */
      var tg = S("g", null, g);
      var t1 = S("rect", { x: 380, y: 175, width: 210, height: 52, rx: 8, fill: "#141a22", stroke: C.teal, "stroke-width": 1.5 }, tg);
      TX(tg, 485, 197, "pattern", { "font-size": 13, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      TX(tg, 485, 216, "Who first voiced \u27E8e\u27E9 on ___?", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      var t2 = S("rect", { x: 380, y: 285, width: 210, height: 52, rx: 8, fill: "#141a22", stroke: C.teal, "stroke-width": 1.5 }, tg);
      TX(tg, 485, 307, "predicate sequence", { "font-size": 13, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      TX(tg, 485, 326, "cast \u2013 actor", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      TX(tg, 485, 265, "same CNN, twin weights", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
      var cosA = arrow(tg, 600, 201, 668, 258, C.orange);
      var cosB = arrow(tg, 600, 311, 668, 254, C.orange);
      var cosTx = TX(tg, 745, 250, "cos = 0.7", { "font-size": 16, fill: C.orange, "text-anchor": "middle", "font-weight": 700 });
      TX(tg, 745, 275, "(PatChain feature)", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });

      var note = TX(g, 480, 470, "No lexical overlap needed: 'first voiced' aligns with cast\u2013actor in latent space.",
        { "font-size": 15, fill: C.dim, "text-anchor": "middle" });

      return {
        update: function (t) {
          var e1 = ease(clamp(t / 0.25, 0, 1)); c1.setAttribute("opacity", e1);
          var e2 = ease(clamp((t - 0.25) / 0.25, 0, 1)); tg.setAttribute("opacity", e2);
          var e3 = ease(clamp((t - 0.55) / 0.2, 0, 1)); cosTx.setAttribute("opacity", e3);
          note.setAttribute("opacity", ease(clamp((t - 0.75) / 0.25, 0, 1)));
        }
      };
    }
  );
  /* ---------- Scene 4: Stage 3 — constraints & aggregation ---------- */
  step(
    "Stage 3: attach constraints and aggregations — character(MegGriffin) because 'Meg' is in the question, argmin over 'from' because of 'first'.",
    "Actions A\u2090 and A\u1D04 may repeat: the graph grows in S\u209A until the parse is complete.",
    function (g) {
      heading(g, "Stage 3 — constraints and aggregations");

      var rg = S("g", null, g);
      var e1 = arrow(rg, 330, 320, 418, 320, C.dim); TX(rg, 355, 310, "cast", { "font-size": 13, fill: C.sub });
      var e2 = arrow(rg, 462, 320, 550, 320, C.dim); TX(rg, 486, 310, "actor", { "font-size": 13, fill: C.sub });
      var e3 = arrow(rg, 440, 298, 440, 225, C.orange); TX(rg, 452, 260, "character", { "font-size": 13, fill: C.orange });
      var n1 = node(rg, 300, 320, 16, "FamilyGuy", C.teal);
      var n2 = node(rg, 440, 320, 13, "y (cvt)", C.dim);
      var n3 = node(rg, 570, 320, 16, "x = answer", C.orange, "#2a2416");
      var n4 = node(rg, 440, 200, 14, "MegGriffin", C.blue);
      var arg = S("polygon", { points: "620,295 660,320 620,345 580,320", fill: "none", stroke: C.red, "stroke-width": 2 }, rg);
      TX(rg, 700, 325, "argmin(from)  \u2190 \u201Cfirst\u201D", { "font-size": 14, fill: C.red });

      var c2 = card(g, 50, 128, 240, 150, C.blue, "why constraints", [
        "bare chain: every",
        "Family Guy actor",
        "+character(Meg) \u2192",
        "voice actors only",
        "argmin \u2192 earliest date"
      ]);
      var note = TX(g, 480, 470, "50% of training questions need no constraints at all — the chain alone answers them (F1 = 1).",
        { "font-size": 15, fill: C.dim, "text-anchor": "middle" });

      return {
        update: function (t) {
          var e0 = ease(clamp(t / 0.25, 0, 1)); rg.setAttribute("opacity", e0);
          var e1 = ease(clamp((t - 0.2) / 0.3, 0, 1)); c2.setAttribute("opacity", e1);
          arg.setAttribute("opacity", ease(clamp((t - 0.5) / 0.2, 0, 1)));
          note.setAttribute("opacity", ease(clamp((t - 0.7) / 0.3, 0, 1)));
        }
      };
    }
  );

  /* ---------- Scene 5: staged search — a finite state machine ---------- */
  step(
    "The whole parse is a finite-state machine \u03C6 \u2192 S\u2091 \u2192 S\u209A \u2192 S\u1D04, explored best-first; each state is scored by a log-linear reward trained with LambdaRank.",
    "Ranking by retrieved-answer F1 lets partially correct parses still win training signal.",
    function (g) {
      heading(g, "Staged search over states \u03C6, S\u2091, S\u209A, S\u1D04");

      var xs = [170, 380, 590, 800], names = ["\u03C6", "S\u2091", "S\u209A", "S\u1D04"], labs = ["start", "entity", "chain", "constraints"];
      var dots = [], labels = [];
      for (var i = 0; i < 4; i++) {
        dots.push(S("circle", { cx: xs[i], cy: 250, r: 24, fill: "#141a22", stroke: C.teal, "stroke-width": 2 }, g));
        labels.push(TX(g, xs[i], 305, names[i] + " \u00b7 " + labs[i], { "font-size": 14.5, fill: C.ink, "text-anchor": "middle" }));
      }
      var al = [];
      var acts = ["A\u2091", "A\u209A", "A\u2090 / A\u1D04"];
      for (var j = 0; j < 3; j++) {
        al.push(arrow(g, xs[j] + 30, 250, xs[j + 1] - 30, 250, C.dim));
        TX(g, (xs[j] + xs[j + 1]) / 2, 235, acts[j], { "font-size": 13.5, fill: C.sub, "text-anchor": "middle" });
      }
      /* self loop on Sc */
      S("path", { d: "M 815 232 A 26 26 0 1 1 785 232", fill: "none", stroke: C.dim, "stroke-width": 2 }, g);
      TX(g, 800, 190, "A\u2090 / A\u1D04 again", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });

      var eq = TX(g, 480, 375, "\u03B3(s) = w\u1D40 \u03C6(s)   \u2014   active features incl. linking score, 3 CNN scores, node count",
        { "font-size": 15.5, fill: C.sub, "text-anchor": "middle" });
      var note = TX(g, 480, 440, "Best-first: the queue always expands the highest-reward partial graph.",
        { "font-size": 15, fill: C.dim, "text-anchor": "middle" });

      return {
        update: function (t) {
          for (var i = 0; i < 4; i++) {
            var o = ease(clamp((t - i * 0.15) / 0.2, 0, 1));
            dots[i].setAttribute("opacity", o); labels[i].setAttribute("opacity", o);
          }
          var alO = ease(clamp((t - 0.3) / 0.3, 0, 1));
          for (var k = 0; k < al.length; k++) { al[k][0].setAttribute("opacity", alO); al[k][1].setAttribute("opacity", alO); }
          eq.setAttribute("opacity", ease(clamp((t - 0.6) / 0.2, 0, 1)));
          note.setAttribute("opacity", ease(clamp((t - 0.75) / 0.25, 0, 1)));
        }
      };
    }
  );

  /* ---------- Scene 6: headline — execute, then 52.5 F1 ---------- */
  step(
    "Execute the winner: argmin picks Lacey Chabert over Mila Kunis — and STAGG reaches 52.5 F1 on WEBQUESTIONS, 7.2 points past the prior best.",
    "Chain-only ablation: PatChain 49.6 \u2192 +QuesEP 50.9 \u2192 +ClueWeb 51.8 — chain matching carries the system.",
    function (g) {
      heading(g, "52.5 F1 — seven points past prior systems");

      var chip = card(g, 60, 150, 330, 96, C.teal, "answer", ["FamilyGuy cast\u2013actor argmin(from)", "\u2192  LaceyChabert  \u2713"]);
      var c2 = card(g, 60, 270, 330, 96, C.orange, "chain-only ablation (F1)", ["PatChain 49.6   +QuesEP 50.9", "+ClueWeb 51.8   full: 52.5"]);
      var c3 = card(g, 60, 390, 330, 72, C.red, "linker swap", ["Freebase API linker: F1 48.4 (\u22124.1)"]);

      var rows = [
        ["Yao & Van Durme 2014", 33.0, C.blue],
        ["Berant et al. 2013", 35.7, C.blue],
        ["Berant & Liang 2014", 39.9, C.blue],
        ["Yang et al. 2014", 41.3, C.blue],
        ["Wang et al. 2014", 45.3, C.blue],
        ["STAGG", 52.5, C.teal]
      ];
      var bars = [];
      for (var i = 0; i < rows.length; i++) {
        bars.push(hbar(g, 480, 155 + i * 52, 300, 20, rows[i][2], rows[i][0], rows[i][1].toFixed(1)));
      }
      TX(g, 790, 470, "F1 (%) \u2014 axis starts at 25", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });

      return {
        update: function (t) {
          chip.setAttribute("opacity", ease(clamp(t / 0.2, 0, 1)));
          c2.setAttribute("opacity", ease(clamp((t - 0.15) / 0.2, 0, 1)));
          c3.setAttribute("opacity", ease(clamp((t - 0.3) / 0.2, 0, 1)));
          for (var i = 0; i < bars.length; i++) {
            var f = ease(clamp((t - 0.3 - i * 0.09) / 0.18, 0, 1));
            bars[i].set((rows[i][1] - 25) / 30 * f, f > 0.95);
          }
        }
      };
    }
  );

  /* ---------- mount ---------- */
  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "STAGG: staged query graph generation", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Yih et al., ACL 2015 — parse the question into a KB-shaped graph; 52.5 F1 on WEBQUESTIONS.",
      { "font-size": 17, fill: C.sub });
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
      ".pwa-play{background:" + C.teal + ";color:#08302a}" +
      ".pwa-nav{background:#1b2530;color:" + C.sub + "}";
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
      footerTx.setAttribute("font-size", sc.footer.length > 100 ? 14 : 16);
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