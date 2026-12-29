/* TriviaQA: A Large Scale Distantly Supervised Challenge Dataset (Joshi et al. — ACL 2017, P17-1147) — 6 scenes.
   All numbers from the paper (aclanthology.org/P17-1147.pdf): Tables 5–8, Sections 3–6. */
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

  /* ---------- Scene 1: the problem — decouple questions from evidence ---------- */
  step(
    "Crowdsourced QA datasets leak: writers mimic the passages they annotate, and models copy instead of reasoning. TriviaQA takes questions from trivia enthusiasts who never saw the evidence.",
    "Joshi et al., ACL 2017 — TRIVIAQA: reading comprehension over independently gathered evidence.",
    function (g) {
      heading(g, "Why another reading-comprehension dataset?");

      var left = card(g, 50, 165, 320, 175, C.blue, "Crowdsourced RC (e.g. SQuAD)", [
        "Questions written while looking at",
        "the passage — phrasing leaks.",
        "Models learn surface matching;",
        "leaderboards hit near-human fast."
      ]);
      var arr = arrow(g, 388, 252, 470, 252, C.teal);
      var arrTx = TX(g, 429, 232, "decouple", { "font-size": 14, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });

      var right = card(g, 486, 165, 424, 175, C.teal, "TriviaQA", [
        "Questions authored by trivia fans on 14",
        "trivia / quiz-league sites, for fun.",
        "Evidence documents gathered afterwards,",
        "independently, from the web + Wikipedia."
      ]);

      /* stat chips */
      var chips = [
        [110, "95,956", "QA pairs"],
        [355, "662,659", "evidence docs"],
        [590, "40,478", "unique answers"],
        [815, "14 tokens", "avg question"]
      ];
      var chipEls = [];
      for (var i = 0; i < chips.length; i++) {
        var cg = S("g", null, g);
        S("rect", { x: chips[i][0] - 85, y: 385, width: 170, height: 62, rx: 10, fill: "#141a22", stroke: C.line, "stroke-width": 1.5 }, cg);
        TX(cg, chips[i][0], 414, chips[i][1], { "font-size": 19, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
        TX(cg, chips[i][0], 436, chips[i][2], { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
        cg.setAttribute("opacity", 0);
        chipEls.push(cg);
      }

      return {
        update: function (t) {
          var e = ease(t);
          left.setAttribute("opacity", clamp(t * 3, 0, 1));
          right.setAttribute("opacity", clamp((t - 0.15) * 3, 0, 1));
          arrTx.setAttribute("opacity", clamp((t - 0.3) * 3, 0, 1));
          for (var i = 0; i < chipEls.length; i++) {
            chipEls[i].setAttribute("opacity", clamp((t - 0.45 - i * 0.1) * 4, 0, 1));
          }
          arr[0].setAttribute("stroke-dasharray", Math.round(82 * e) + " 200");
        }
      };
    }
  );

  /* ---------- Scene 2: the collection pipeline ---------- */
  step(
    "Questions go to the Bing API without the answer; the top web pages (and TAGME-linked Wikipedia pages) become evidence, then a containment filter turns them into 650K training triples.",
    "Collection: trivia sites → search / entity-link → crawl → answer-in-document filter.",
    function (g) {
      heading(g, "Evidence is gathered after the questions are written");

      var n1 = node(g, 100, 230, 34, "14 trivia\nsites", C.blue);
      TX(g, 100, 225, "14", { "font-size": 17, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
      TX(g, 100, 245, "sites", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      var n2 = node(g, 250, 230, 34, "95,956", C.blue);
      TX(g, 250, 222, "QA", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      TX(g, 250, 242, "pairs", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });

      /* branch: web (top) + wikipedia (bottom) */
      var n3 = node(g, 445, 165, 36, "Bing API", C.teal);
      TX(g, 445, 158, "top 50", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      TX(g, 445, 176, "URLs", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      var n4 = node(g, 445, 315, 36, "TAGME", C.orange);
      TX(g, 445, 308, "link Q", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      TX(g, 445, 326, "entities", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });

      var n5 = node(g, 625, 165, 38, "crawl", C.teal);
      TX(g, 625, 158, "top 10", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      TX(g, 625, 176, "pages", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      var n6 = node(g, 625, 315, 38, "Wikipedia", C.orange);
      TX(g, 625, 308, "pages", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      TX(g, 625, 326, "pooled", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });

      var n7 = node(g, 800, 240, 44, "filter", C.red);
      TX(g, 800, 232, "answer", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      TX(g, 800, 250, "in doc?", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });

      var a1 = arrow(g, 136, 230, 212, 230, C.dim);
      var a2 = arrow(g, 282, 212, 408, 172, C.teal);
      var a3 = arrow(g, 282, 248, 408, 306, C.orange);
      var a4 = arrow(g, 483, 165, 583, 165, C.teal);
      var a5 = arrow(g, 483, 315, 583, 315, C.orange);
      var a6 = arrow(g, 663, 178, 762, 228, C.red);
      var a7 = arrow(g, 663, 302, 762, 252, C.red);

      var outTx = TX(g, 800, 330, "650K web + 78K Wiki", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      outTx.setAttribute("opacity", 0);
      var note = TX(g, 800, 356, "question sent, answer hidden", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
      note.setAttribute("opacity", 0);

      var nodes = [n1, n2, n3, n4, n5, n6, n7];
      var arrows = [a1, a2, a3, a4, a5, a6, a7];

      return {
        update: function (t) {
          for (var i = 0; i < nodes.length; i++) {
            nodes[i].setAttribute("opacity", clamp((t - i * 0.09) * 5, 0, 1));
          }
          for (var j = 0; j < arrows.length; j++) {
            arrows[j][0].setAttribute("stroke-dasharray", Math.round(120 * clamp((t - 0.1 - j * 0.08) * 4, 0, 1)) + " 300");
            arrows[j][1].setAttribute("opacity", clamp((t - 0.1 - j * 0.08) * 4, 0, 1));
          }
          outTx.setAttribute("opacity", clamp((t - 0.75) * 4, 0, 1));
          note.setAttribute("opacity", clamp((t - 0.8) * 4, 0, 1));
        }
      };
    }
  );

  /* ---------- Scene 3: distant supervision ---------- */
  step(
    "The distant-supervision trick: if a document's text contains the answer string, keep it as gold evidence. Humans verify the rule holds 75% of the time — good enough for 650K free labels.",
    "Distant supervision: a ∈ d  ⇒  d answers q. Valid 75% of the time.",
    function (g) {
      heading(g, "Free labels from one substring test");

      var q = card(g, 50, 140, 400, 108, C.blue, "Question", [
        "“The Guns of Navarone is set on a",
        "fictional island — which country",
        "invaded it in WWII?”   answer: Germany"
      ]);

      var doc1 = card(g, 50, 278, 400, 152, C.teal, "Film article (web evidence)", [
        "“…the Germans invaded Keros and the",
        "Italians held Antiparos… The film opens",
        "with Major Grimaldi… Germany's invasion…”"
      ]);
      var keepTx = TX(g, 250, 410, "contains “Germany” → KEEP  ✓", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      keepTx.setAttribute("opacity", 0);

      var doc2 = card(g, 490, 278, 420, 152, C.red, "Unrelated page (search result)", [
        "…a travel blog about Mediterranean",
        "islands, no mention of the answer…",
        ""
      ]);
      var dropTx = TX(g, 700, 410, "no answer string → DISCARD  ✗", { "font-size": 15, "font-weight": 700, fill: C.red, "text-anchor": "middle" });
      dropTx.setAttribute("opacity", 0);

      var stat1 = card(g, 490, 140, 420, 108, C.orange, "Scale after filtering", [
        "650K web examples (1 combined doc each)",
        "78K Wikipedia examples (~1.8 docs/question)",
        "rule holds 75% of the time (annotated check)"
      ]);

      var ar1 = arrow(g, 250, 250, 250, 272, C.dim);
      var ar2 = arrow(g, 700, 250, 700, 272, C.dim);

      return {
        update: function (t) {
          q.setAttribute("opacity", clamp(t * 4, 0, 1));
          stat1.setAttribute("opacity", clamp((t - 0.1) * 4, 0, 1));
          doc1.setAttribute("opacity", clamp((t - 0.25) * 4, 0, 1));
          doc2.setAttribute("opacity", clamp((t - 0.4) * 4, 0, 1));
          keepTx.setAttribute("opacity", clamp((t - 0.6) * 4, 0, 1));
          dropTx.setAttribute("opacity", clamp((t - 0.72) * 4, 0, 1));
        }
      };
    }
  );

  /* ---------- Scene 4: why it is hard (Table 5) ---------- */
  step(
    "Hand-annotation of 100 question-evidence pairs: 69% force syntactic variation, 41% synonym swaps, and 40% reasoning across sentences — three times the multi-sentence rate of SQuAD.",
    "Table 5: reasoning categories between question and evidence.",
    function (g) {
      heading(g, "The questions force reasoning the evidence never copies");

      var rows = [
        ["Syntactic variation   (web 65%)", 69, "69%", C.blue],
        ["Synonym variation   (web 39%)", 41, "41%", C.blue],
        ["Multi-sentence reasoning   (web 35%)", 40, "40%", C.orange],
        ["World knowledge   (web 17%)", 17, "17%", C.blue]
      ];
      var bars = [];
      for (var i = 0; i < rows.length; i++) {
        bars.push(hbar(g, 60, 168 + i * 62, 430, 18, rows[i][3], rows[i][0], rows[i][2]));
      }

      var side = card(g, 545, 155, 365, 178, C.teal, "Answer types (Table 4)", [
        "92.85% are Wikipedia titles",
        "40% misc · 32% person · 23% location · 5% org",
        "4.17% numerical · 2.98% free text",
        "9% of questions ask comparisons"
      ]);

      var note = TX(g, 275, 432, "Multi-sentence reasoning is 3× as frequent as in SQuAD", { "font-size": 15, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
      note.setAttribute("opacity", 0);

      return {
        update: function (t) {
          for (var i = 0; i < bars.length; i++) {
            var bt = clamp((t - i * 0.12) * 3, 0, 1);
            bars[i].set(bt * (rows[i][1] / 100), bt >= 1);
          }
          side.setAttribute("opacity", clamp((t - 0.2) * 3, 0, 1));
          note.setAttribute("opacity", clamp((t - 0.6) * 4, 0, 1));
        }
      };
    }
  );

  /* ---------- Scene 5: the two baselines ---------- */
  step(
    "Two 2017 baselines bracket the task: a LambdaMART ranker over Wikipedia-title n-grams, and BiDAF reading each document's first 800 words, with confidences summed across documents.",
    "Baselines: learning-to-rank entity classifier vs. bidirectional-attention span reader.",
    function (g) {
      heading(g, "Two ways to attack 650K free labels");

      var left = card(g, 50, 150, 420, 196, C.blue, "Entity classifier (LambdaMART)", [
        "Candidates: every 1–5-gram in sentences",
        "sharing a question word that is a",
        "Wikipedia title (train on 50,000 questions)",
        "",
        "Learn:  score(a⁺ | q, D)  >  score(a⁻ | q, D)"
      ]);
      var right = card(g, 490, 150, 420, 196, C.teal, "Neural reader (BiDAF)", [
        "Bidirectional-attention RNN outputs a",
        "start / end span. Long documents",
        "truncated to the first 800 words",
        "",
        "Multi-doc:  score(A) = Σₖ c(i,k)"
      ]);

      var res = card(g, 250, 388, 460, 72, C.orange, "Test EM — Wikipedia", [
        "Classifier 22.45      ·      BiDAF 40.32"
      ]);

      var r1 = arrow(g, 260, 350, 400, 384, C.dim);
      var r2 = arrow(g, 700, 350, 560, 384, C.dim);

      return {
        update: function (t) {
          left.setAttribute("opacity", clamp(t * 3, 0, 1));
          right.setAttribute("opacity", clamp((t - 0.2) * 3, 0, 1));
          res.setAttribute("opacity", clamp((t - 0.55) * 3, 0, 1));
          r1[1].setAttribute("opacity", clamp((t - 0.55) * 3, 0, 1));
          r2[1].setAttribute("opacity", clamp((t - 0.55) * 3, 0, 1));
        }
      };
    }
  );

  /* ---------- Scene 6: headline result ---------- */
  step(
    "Test-set exact match: even BiDAF — strong on SQuAD — reaches only 40 EM, while a careful human scores 79.7. On the certified 'verified' subsets BiDAF climbs to 44.9 (Wiki) and 49.5 (web).",
    "Test EM (Wiki): Random 12.74 · Classifier 22.45 · BiDAF 40.32 · Human 79.7 — the dataset held for years.",
    function (g) {
      heading(g, "State of the art trails humans by ~40 points");

      var rows = [
        ["Random entity", 12.74, "12.74", C.dim],
        ["Entity classifier", 22.45, "22.45", C.blue],
        ["BiDAF", 40.32, "40.32", C.teal],
        ["Human", 79.7, "79.7", C.orange]
      ];
      var bars = [];
      for (var i = 0; i < rows.length; i++) {
        bars.push(hbar(g, 60, 165 + i * 66, 360, 20, rows[i][3], rows[i][0], rows[i][1] + " EM"));
      }

      var side = card(g, 545, 152, 365, 190, C.red, "Top errors — 100 wrong BiDAF preds", [
        "29  paraphrase / lexical mismatch",
        "19  evidence missing entirely",
        "18  multi-sentence reasoning",
        "15  answer beyond 800-word clip",
        "11  distractor entities"
      ]);

      var note = TX(g, 275, 448, "Verified subsets:  BiDAF EM 44.86 (Wiki) · 49.54 (Web)", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      note.setAttribute("opacity", 0);

      return {
        update: function (t) {
          for (var i = 0; i < bars.length; i++) {
            var bt = clamp((t - i * 0.13) * 3, 0, 1);
            bars[i].set(bt * (rows[i][1] / 100), bt >= 1);
          }
          side.setAttribute("opacity", clamp((t - 0.25) * 3, 0, 1));
          note.setAttribute("opacity", clamp((t - 0.65) * 4, 0, 1));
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
    TX(svg, 40, 54, "TriviaQA: distant supervision at scale", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Joshi et al., ACL 2017 — 650K QA-evidence triples from independently gathered evidence; BiDAF 40% EM vs human 79.7%.",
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