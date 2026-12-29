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
  /* ---------- Scene 1: dense retrieval setup & the negative question ---------- */
  step(
    "Dense retrieval scores a query and a document by dot product of two transformer embeddings. Learning needs negatives - irrelevant documents to push away. Which ones?",
    "Setup: f(q,d) = sim(g(q;θ), g(d;θ)) - one shared RoBERTa dual encoder",
    function (g) {
      var g1 = S("g", {}, g);
      TX(g1, 40, 122, "Query", { "font-size": 14, fill: C.dim });
      var qbox = S("rect", { x: 40, y: 132, width: 200, height: 58, rx: 9, fill: "#131a22", stroke: C.blue, "stroke-width": 1.5 }, g1);
      TX(g1, 54, 156, "\"when did Idris Elba start", { "font-size": 13, fill: C.ink });
      TX(g1, 54, 176, "in Harrow?\"", { "font-size": 13, fill: C.ink });

      TX(g1, 40, 224, "Document (one of |C| = millions)", { "font-size": 14, fill: C.dim });
      var dbox = S("rect", { x: 40, y: 234, width: 200, height: 52, rx: 9, fill: "#131a22", stroke: C.line, "stroke-width": 1.5 }, g1);
      TX(g1, 54, 256, "Idris Elba - Wikipedia...", { "font-size": 13, fill: C.sub });
      TX(g1, 54, 274, "+ (D−) irrelevant docs", { "font-size": 12, fill: C.dim });

      var enc = S("rect", { x: 300, y: 160, width: 170, height: 80, rx: 10, fill: "#182230", stroke: C.violet, "stroke-width": 1.5 }, g1);
      TX(g1, 318, 192, "g(·; θ)", { "font-size": 20, "font-weight": 700, fill: C.ink });
      TX(g1, 318, 218, "shared RoBERTa", { "font-size": 13, fill: C.sub });

      arrow(g1, 244, 161, 296, 185, C.blue);
      arrow(g1, 244, 260, 296, 218, C.sub);

      var vq = S("circle", { cx: 520, cy: 172, r: 12, fill: C.blue }, g1);
      var vd = S("circle", { cx: 560, cy: 210, r: 12, fill: C.teal }, g1);
      arrow(g1, 474, 190, 506, 176, C.blue);
      arrow(g1, 474, 212, 546, 209, C.teal);
      TX(g1, 500, 150, "g(q;θ)", { "font-size": 13, fill: C.blue });
      TX(g1, 576, 232, "g(d;θ)", { "font-size": 13, fill: C.teal });

      var score = S("g", {}, g1);
      var sbox = S("rect", { x: 620, y: 150, width: 300, height: 92, rx: 10, fill: "#131a22", stroke: C.line }, score);
      TX(score, 640, 180, "score  f(q,d) = q · d", { "font-size": 17, "font-weight": 700, fill: C.ink });
      TX(score, 640, 206, "dot product → ANN search", { "font-size": 13, fill: C.sub });
      TX(score, 640, 228, "11.6 ms per query (Table 5)", { "font-size": 13, fill: C.teal });

      var panel = S("g", {}, g1);
      var pbox = S("rect", { x: 40, y: 320, width: 880, height: 108, rx: 10, fill: "#182230", stroke: C.orange, "stroke-width": 1.5 }, panel);
      TX(panel, 60, 350, "The catch: the ideal loss pushes away EVERY irrelevant document (Eq 2) - millions of them.", { "font-size": 15, fill: C.ink });
      TX(panel, 60, 376, "So negatives are sampled (Eq 3). The usual choices:", { "font-size": 14, fill: C.sub });
      TX(panel, 60, 404, "random in batch", { "font-size": 14, fill: C.dim });
      TX(panel, 210, 404, "·", { "font-size": 14, fill: C.dim });
      TX(panel, 230, 404, "hardest in batch", { "font-size": 14, fill: C.dim });
      TX(panel, 396, 404, "·", { "font-size": 14, fill: C.dim });
      TX(panel, 416, 404, "BM25 top-100", { "font-size": 14, fill: C.dim });
      TX(panel, 556, 404, "→ all leave DR stuck near BM25", { "font-size": 14, "font-weight": 700, fill: C.red });

      var nodes = [qbox, dbox, enc, score, panel].concat([vq, vd]);
      return {
        update: function (t) {
          var kids = g1.childNodes;
          for (var i = 0; i < kids.length; i++) {
            kids[i].setAttribute("opacity", ease(clamp((t - i * 0.02) / 0.35, 0, 1)));
          }
        }
      };
    }
  );

  /* ---------- Scene 2: diagnosis - easy negatives have vanishing gradients ---------- */
  step(
    "Why do local negatives fail? Negatives the model already ranks last have near-zero loss, and near-zero loss means near-zero gradient (Eq 12) - nothing to learn.",
    "Theory: sample ∝ gradient norm² (Eq 10); P(batch contains a hard negative) = b|D−*|/|C|² ≈ 0",
    function (g) {
      var g1 = S("g", {}, g);

      /* left: embedding space (Fig 1 style) */
      var frame = S("rect", { x: 40, y: 116, width: 400, height: 300, rx: 10, fill: "#131a22", stroke: C.line }, g1);
      TX(g1, 60, 142, "embedding space (Fig 1, t-SNE)", { "font-size": 14, "font-weight": 700, fill: C.ink });
      TX(g1, 60, 162, "where do the negatives live?", { "font-size": 12, fill: C.dim });

      var qx = 200, qy = 260, i;
      /* relevant docs + DR Neg near query */
      var rel = [[170, 230], [205, 225], [235, 240], [180, 255]];
      for (i = 0; i < rel.length; i++) TX(g1, rel[i][0], rel[i][1], "+", { "font-size": 15, fill: C.teal });
      var drn = [[150, 245], [175, 285], [230, 275], [255, 255], [200, 300]];
      for (i = 0; i < drn.length; i++) TX(g1, drn[i][0], drn[i][1], "▾", { "font-size": 14, fill: C.blue });
      TX(g1, qx, qy + 6, "★", { "font-size": 18, fill: C.red });
      TX(g1, 208, 268, "q", { "font-size": 12, fill: C.red });
      TX(g1, 300, 200, "★ q   + relevant", { "font-size": 11, fill: C.sub });
      TX(g1, 300, 218, "▾ DR Neg (test)", { "font-size": 11, fill: C.blue });
      TX(g1, 300, 236, "▸ BM25 Neg", { "font-size": 11, fill: C.orange });
      TX(g1, 300, 254, "● Rand Neg", { "font-size": 11, fill: C.dim });

      /* far-away sampled negatives */
      var seed = 7;
      function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
      var randG = S("g", {}, g1), bm25G = S("g", {}, g1);
      for (i = 0; i < 26; i++) TX(randG, 70 + rnd() * 340, 330 + rnd() * 65, "●", { "font-size": 9, fill: C.slate === C.slate ? "#57646f" : C.dim });
      for (i = 0; i < 5; i++) TX(bm25G, 62 + rnd() * 30, 300 + rnd() * 70, "▸", { "font-size": 12, fill: C.orange });

      /* right: gradient vanishing chain */
      var card = S("g", {}, g1);
      var cbox = S("rect", { x: 480, y: 116, width: 440, height: 150, rx: 10, fill: "#182230", stroke: C.line }, card);
      TX(card, 500, 146, "The vanishing-gradient chain (Eq 12)", { "font-size": 15, "font-weight": 700, fill: C.ink });
      TX(card, 500, 178, "easy negative:  l(d⁺,d⁻) → 0", { "font-size": 16, fill: C.sub });
      TX(card, 500, 206, "⇒  gradient ‖∇l‖² → 0   (Eq 11-12)", { "font-size": 16, fill: C.red });
      TX(card, 500, 238, "⇒ contributes nothing to convergence", { "font-size": 14, fill: C.sub });

      var card2 = S("g", {}, g1);
      var c2 = S("rect", { x: 480, y: 286, width: 440, height: 130, rx: 10, fill: "#182230", stroke: C.line }, card2);
      TX(card2, 500, 316, "Why batches miss them (p ≈ 0)", { "font-size": 15, "font-weight": 700, fill: C.ink });
      TX(card2, 500, 346, "p = b·|D−*| / |C|²", { "font-size": 18, fill: C.orange });
      TX(card2, 500, 374, "b = 8 ≪ |C| = millions,  hard set |D−*| tiny", { "font-size": 13, fill: C.sub });
      TX(card2, 500, 398, "oracle: sample ∝ ‖∇l‖² - only hard docs qualify (Eq 10)", { "font-size": 13, fill: C.teal });

      var banner = S("g", {}, g1);
      var bb = S("rect", { x: 40, y: 432, width: 880, height: 44, rx: 9, fill: "#1a1420", stroke: C.red, "stroke-width": 1.2 }, banner);
      TX(banner, 60, 460, "Bottleneck = negative construction, not the encoder. Fix: search the WHOLE corpus.", { "font-size": 14.5, "font-weight": 700, fill: C.ink });

      var kids = g1.childNodes;
      return {
        update: function (t) {
          var phases = [0, 0.08, 0.2, 0.32, 0.44, 0.56];
          var groups = [g1.childNodes];
          /* stagger major blocks: frame, rel/dr, rand/bm25, card, card2, banner */
          var blocks = [];
          for (var j = 0; j < kids.length; j++) blocks.push(kids[j]);
          for (var j = 0; j < blocks.length; j++) {
            blocks[j].setAttribute("opacity", ease(clamp((t - phases[Math.min(j, phases.length - 1)]) / 0.25, 0, 1)));
          }
        }
      };
    }
  );  /* ---------- Scene 3: ANCE rule - mine negatives globally with the ANN index ---------- */
  step(
    "ANCE (Eq 13): D−ANCE = ANN top results for the query, minus the positives. These are the hardest negatives the corpus offers for the CURRENT model - high loss, high gradient.",
    "1 negative sampled per positive from ANN top-200 · Faiss IndexFlatIP · index rebuild: 10 s (Table 5)",
    function (g) {
      var g1 = S("g", {}, g);

      /* corpus cloud */
      var corpus = S("g", {}, g1);
      TX(g1, 40, 128, "corpus  C", { "font-size": 15, "font-weight": 700, fill: C.ink });
      var seed = 13;
      function rnd() { seed = (seed * 48271) % 2147483647; return seed / 2147483647; }
      for (var i = 0; i < 60; i++) {
        S("circle", { cx: 48 + rnd() * 130, cy: 148 + rnd() * 200, r: 2.2, fill: "#3d4a58" }, corpus);
      }

      /* ANN index box */
      var ann = S("g", {}, g1);
      var abox = S("rect", { x: 230, y: 170, width: 170, height: 92, rx: 10, fill: "#182230", stroke: C.violet, "stroke-width": 1.5 }, ann);
      TX(ann, 248, 200, "ANN index", { "font-size": 16, "font-weight": 700, fill: C.ink });
      TX(ann, 248, 222, "Faiss IndexFlatIP", { "font-size": 12, fill: C.sub });
      TX(ann, 248, 244, "built in 10 s", { "font-size": 12, fill: C.dim });
      arrow(g1, 186, 220, 226, 214, C.violet);

      /* query */
      var qg = S("g", {}, g1);
      var qbox = S("rect", { x: 230, y: 320, width: 170, height: 46, rx: 9, fill: "#131a22", stroke: C.blue, "stroke-width": 1.5 }, qg);
      TX(qg, 246, 348, "query q (embedded)", { "font-size": 13, fill: C.ink });
      arrow(g1, 315, 318, 315, 268, C.blue);

      /* top-200 list */
      var list = S("g", {}, g1);
      var lbox = S("rect", { x: 470, y: 130, width: 200, height: 230, rx: 10, fill: "#131a22", stroke: C.line }, list);
      TX(list, 488, 156, "ANN top-200 for q", { "font-size": 14, "font-weight": 700, fill: C.ink });
      var rows = [
        { t: "1  Idris Elba filmography", hard: true },
        { t: "2  Elba at Fright Night 2010", hard: true },
        { t: "3  Luthor (character) page", hard: true },
        { t: "4  Idris Elba (BM25 Neg)", hard: true },
        { t: "5  ...", hard: true },
        { t: "...", hard: false },
        { t: "200  sports scores", hard: false }
      ];
      for (var r = 0; r < rows.length; r++) {
        TX(list, 488, 182 + r * 22, rows[r].t, { "font-size": 12.5, fill: rows[r].hard ? C.orange : C.dim });
      }
      arrow(g1, 404, 210, 466, 210, C.orange);

      /* drop positives, sample one */
      var pick = S("g", {}, g1);
      var pbox = S("rect", { x: 470, y: 376, width: 200, height: 44, rx: 9, fill: "#101c17", stroke: C.teal, "stroke-width": 1.5 }, pick);
      TX(pick, 486, 403, "− positives D⁺", { "font-size": 14, "font-weight": 700, fill: C.teal });
      var samp = S("g", {}, g1);
      var sbox = S("rect", { x: 710, y: 170, width: 210, height: 150, rx: 10, fill: "#182230", stroke: C.teal, "stroke-width": 1.5 }, samp);
      TX(samp, 728, 200, "training triple", { "font-size": 14, "font-weight": 700, fill: C.ink });
      TX(samp, 728, 226, "(q, d⁺, d⁻)", { "font-size": 15, fill: C.ink });
      TX(samp, 728, 252, "d⁻ = 1 sample from", { "font-size": 12.5, fill: C.sub });
      TX(samp, 728, 272, "top of the pool", { "font-size": 12.5, fill: C.sub });
      TX(samp, 728, 300, "high loss ⇒ high ‖∇l‖²", { "font-size": 13, "font-weight": 700, fill: C.teal });
      arrow(g1, 674, 240, 706, 235, C.teal);

      var banner = S("g", {}, g1);
      var bb = S("rect", { x: 40, y: 438, width: 880, height: 42, rx: 9, fill: "#101c17", stroke: C.teal, "stroke-width": 1.2 }, banner);
      TX(banner, 60, 465, "By construction D−ANCE ≈ D−* : the set the oracle distribution (Eq 10) would pick.", { "font-size": 14.5, "font-weight": 700, fill: C.ink });

      var blocks = g1.childNodes;
      return {
        update: function (t) {
          for (var j = 0; j < blocks.length; j++) {
            blocks[j].setAttribute("opacity", ease(clamp((t - j * 0.03) / 0.22, 0, 1)));
          }
        }
      };
    }
  );

  /* ---------- Scene 4: asynchronous Trainer / Inferencer (Fig 2) ---------- */
  step(
    "The model changes every batch, so a fresh index would need constant corpus re-encoding. ANCE splits GPUs 1:1: the Trainer never waits; the Inferencer refreshes the index every m = 10k batches.",
    "Fig 2: negatives are at most m batches stale - appendix shows the 1:1 Trainer:Inferencer split is enough",
    function (g) {
      var g1 = S("g", {}, g);
      var x0 = 90, ck = [150, 450, 750], i;

      /* Inferencer lane (top) */
      var lane = S("g", {}, g1);
      TX(lane, 40, 130, "Inferencer", { "font-size": 14, "font-weight": 700, fill: C.blue });
      S("line", { x1: 40, y1: 150, x2: 920, y2: 150, stroke: C.blue, "stroke-width": 2, "stroke-dasharray": "7 6" }, lane);
      var infer1 = S("rect", { x: ck[0], y: 143, width: 0, height: 14, rx: 6, fill: C.blue }, lane);
      var infer2 = S("rect", { x: ck[1], y: 143, width: 0, height: 14, rx: 6, fill: C.blue }, lane);
      TX(lane, ck[0] + 20, 136, "re-encode corpus with fk", { "font-size": 12, fill: C.blue });

      var ibox1 = S("g", {}, lane);
      var i1 = S("rect", { x: ck[0] + 190, y: 108, width: 130, height: 34, rx: 8, fill: "#1a1220", stroke: C.red, "stroke-width": 1.4 }, ibox1);
      TX(ibox1, ck[0] + 204, 130, "Index & Search", { "font-size": 12.5, "font-weight": 700, fill: C.red });
      arrow(g1, ck[0] + 255, 146, ck[0] + 255, 186, C.red);

      /* Trainer lane (bottom) */
      var tline = S("g", {}, g1);
      TX(tline, 40, 448, "Trainer", { "font-size": 14, "font-weight": 700, fill: C.teal });
      S("rect", { x: 90, y: 452, width: 830, height: 8, rx: 4, fill: C.teal }, tline);
      var labels = ["checkpoint fk−1", "checkpoint fk", "checkpoint fk+1"];
      for (i = 0; i < 3; i++) {
        S("circle", { cx: ck[i], cy: 456, r: 6, fill: C.bg, stroke: C.teal, "stroke-width": 2.5 }, tline);
        TX(tline, ck[i] - 52, 484, labels[i], { "font-size": 12, fill: C.dim });
      }

      /* training batches under each checkpoint */
      var batchLabels = [
        ["(q, d⁺, D−fk−2)", "(q, d⁺, D−fk−2)"],
        ["(q, d⁺, D−fk−1)", "(q, d⁺, D−fk−1)"],
        ["(q, d⁺, D−fk)", "(q, d⁺, D−fk)"]
      ];
      var batches = S("g", {}, g1);
      for (i = 0; i < 3; i++) {
        var bx = ck[i] + 8;
        for (var b = 0; b < 2; b++) {
          var bb = S("rect", { x: bx, y: 200 + b * 62, width: 128, height: 48, rx: 8, fill: "#131a22", stroke: C.line }, batches);
          TX(batches, bx + 10, 220 + b * 62, "q", { "font-size": 12, fill: C.blue });
          TX(batches, bx + 34, 220 + b * 62, "d⁺", { "font-size": 12, fill: C.teal });
          TX(batches, bx + 10, 240 + b * 62, batchLabels[i][b], { "font-size": 11, fill: C.orange });
        }
      }

      /* notes */
      var note = S("g", {}, g1);
      var nb = S("rect", { x: 40, y: 340, width: 880, height: 96, rx: 10, fill: "#182230", stroke: C.line }, note);
      TX(note, 60, 372, "Why async works", { "font-size": 14.5, "font-weight": 700, fill: C.ink });
      TX(note, 60, 400, "·  inferencer: 4.5 ms per doc, 10 h per corpus pass", { "font-size": 12.5, fill: C.sub });
      TX(note, 60, 422, "·  trainer: 19 ms backprop + 72 ms neg mining / batch", { "font-size": 12.5, fill: C.sub });
      TX(note, 470, 411, "·  stale negatives still ≈ hardest available", { "font-size": 12.5, fill: C.teal });

      var kids = g1.childNodes;
      return {
        update: function (t) {
          infer1.setAttribute("width", 300 * ease(clamp(t / 0.5, 0, 1)));
          infer2.setAttribute("width", 300 * ease(clamp((t - 0.35) / 0.5, 0, 1)));
          for (var j = 0; j < kids.length; j++) {
            kids[j].setAttribute("opacity", ease(clamp((t - j * 0.05) / 0.25, 0, 1)));
          }
        }
      };
    }
  );  /* ---------- Scene 5: evidence - training negatives overlap testing negatives only with ANCE ---------- */
  step(
    "Proof the negatives are right: near convergence, ANCE's training negatives cover 100% of the testing negatives - the score curves interleave. Every other recipe stays separated (0-7%).",
    "Fig 3: overlap between testing and training negatives near convergence, 10 TREC DL test queries",
    function (g) {
      var g1 = S("g", {}, g);

      function panel(px, py, w, h, title, pct, pctCol, interleave, seedN) {
        var pg = S("g", {}, g1);
        S("rect", { x: px, y: py, width: w, height: h, rx: 10, fill: "#131a22", stroke: C.line }, pg);
        TX(pg, px + 12, py + 22, title, { "font-size": 13.5, "font-weight": 700, fill: C.ink });
        TX(pg, px + w - 12, py + 22, pct, { "font-size": 15, "font-weight": 800, fill: pctCol, "text-anchor": "end" });
        /* axes */
        S("line", { x1: px + 14, y1: py + h - 24, x2: px + w - 14, y2: py + h - 24, stroke: C.dim, "stroke-width": 1 }, pg);
        S("line", { x1: px + 14, y1: py + 34, x2: px + 14, y2: py + h - 24, stroke: C.dim, "stroke-width": 1 }, pg);
        var s = seedN;
        function rnd() { s = (s * 48271) % 2147483647; return s / 2147483647; }
        var n = 9, k;
        for (k = 0; k < n; k++) {
          var base = interleave ? 0.35 + 0.3 * rnd() : (k < 4 ? 0.16 + 0.09 * rnd() : 0.55 + 0.3 * rnd());
          var pts = [], x, y;
          for (x = 0; x <= 10; x++) {
            var fx = x / 10;
            var v = base + (interleave ? (rnd() - 0.5) * 0.10 : 0) - 0.12 * fx;
            if (!interleave) v = base - 0.06 * fx;
            pts.push((px + 16 + fx * (w - 32)) + "," + (py + 36 + clamp(v, 0.02, 0.95) * (h - 66)));
          }
          S("polyline", { points: pts.join(" "), fill: "none", stroke: C.red, "stroke-width": 1.4, opacity: 0.85 }, pg);
        }
        /* positives */
        for (k = 0; k < 3; k++) {
          var pv = interleave ? 0.3 + 0.35 * rnd() : 0.1 + 0.12 * rnd();
          var ppts = [], x2;
          for (x2 = 0; x2 <= 10; x2++) {
            var fx2 = x2 / 10;
            var v2 = pv + (rnd() - 0.5) * (interleave ? 0.09 : 0.03) - 0.10 * fx2;
            ppts.push((px + 16 + fx2 * (w - 32)) + "," + (py + 36 + clamp(v2, 0.02, 0.95) * (h - 66)));
          }
          S("polyline", { points: ppts.join(" "), fill: "none", stroke: C.teal, "stroke-width": 1.4, "stroke-dasharray": "4 3" }, pg);
        }
        return pg;
      }

      var w = 430, h = 150;
      var p1 = panel(40, 110, w, h, "(a) ANCE FirstP", "100%", C.teal, true, 3);
      var p2 = panel(490, 110, w, h, "(b) NCE Neg (in-batch)", "0%", C.red, false, 5);
      var p3 = panel(40, 278, w, h, "(c) Rand Neg", "0%", C.red, false, 9);
      var p4 = panel(490, 278, w, h, "(d) BM25+Rand", "7%", C.orange, false, 11);

      var note = S("g", {}, g1);
      TX(note, 40, 462, "red = negatives at rank 1..200 · teal dashes = positives · only ANCE learns the boundaries the test set probes", { "font-size": 13, fill: C.dim });

      var kids = g1.childNodes;
      return {
        update: function (t) {
          for (var j = 0; j < kids.length; j++) {
            kids[j].setAttribute("opacity", ease(clamp((t - j * 0.04) / 0.2, 0, 1)));
          }
        }
      };
    }
  );

  /* ---------- Scene 6: headline results ---------- */
  step(
    "Headline: ANCE's dual encoder nearly matches - and on documents exceeds - the interaction-based BERT reranker, while answering each query in 11.6 ms instead of seconds.",
    "Table 1 DL Doc MRR@10 (axis from 0.60) · Table 5 latency · Table 3 production +14-18% relative",
    function (g) {
      var g1 = S("g", {}, g);

      /* left: DL Doc MRR bars */
      TX(g1, 40, 124, "TREC DL Document MRR@10", { "font-size": 16, "font-weight": 800, fill: C.ink });
      var rows = [
        { name: "BM25 Neg", v: 0.626, c: C.slate, lab: "#57646f" },
        { name: "DPR", v: 0.629, c: C.blue, lab: C.blue },
        { name: "ANCE (FirstP)", v: 0.641, c: C.teal, lab: C.teal },
        { name: "ANCE (MaxP)", v: 0.671, c: C.teal, lab: C.teal }
      ];
      var bx = 210, scale = 3600, i;
      var bars = [];
      for (i = 0; i < rows.length; i++) {
        var y = 150 + i * 44;
        TX(g1, 52, y + 18, rows[i].name, { "font-size": 13.5, fill: C.sub });
        var bw = (rows[i].v - 0.60) * scale;
        var r = S("rect", { x: bx, y: y, width: 0, height: 24, rx: 5, fill: rows[i].lab }, g1);
        bars.push({ r: r, w: bw });
        var vt = TX(g1, bx + 8, y + 17, "", { "font-size": 14, "font-weight": 700, fill: C.ink });
        bars[i].vt = vt; bars[i].val = rows[i].v;
      }
      /* reranker dashed line */
      var rx = bx + (0.646 - 0.60) * scale;
      var rline = S("line", { x1: rx, y1: 140, x2: rx, y2: 330, stroke: C.orange, "stroke-width": 2, "stroke-dasharray": "6 5" }, g1);
      var rlab = TX(g1, rx - 6, 350, "BERT Reranker 0.646", { "font-size": 12.5, fill: C.orange });
      TX(g1, 52, 350, "axis starts at 0.60", { "font-size": 11, fill: C.dim });

      /* right: latency panel */
      var panel = S("g", {}, g1);
      var pb = S("rect", { x: 520, y: 108, width: 400, height: 250, rx: 10, fill: "#131a22", stroke: C.line }, panel);
      TX(panel, 540, 138, "Query latency (Table 5)", { "font-size": 16, "font-weight": 800, fill: C.ink });
      var lat = [
        { name: "Sparse IR total", w: 300, lab: "1.42 s", c: "#57646f" },
        { name: "BERT Rerank", w: 243, lab: "1.15 s", c: C.orange },
        { name: "ANCE dense total", w: 5, lab: "11.6 ms", c: C.teal }
      ];
      for (i = 0; i < lat.length; i++) {
        var ly = 165 + i * 58;
        TX(panel, 540, ly + 16, lat[i].name, { "font-size": 13, fill: C.sub });
        S("rect", { x: 540, y: ly + 24, width: lat[i].w, height: 18, rx: 4, fill: lat[i].c }, panel);
        TX(panel, 540 + lat[i].w + 10, ly + 39, lat[i].lab, { "font-size": 14, "font-weight": 700, fill: lat[i].c });
      }
      TX(panel, 540, 344, "≈ 100× faster than BERT rerank", { "font-size": 13.5, "font-weight": 700, fill: C.teal });

      /* bottom banner */
      var banner = S("g", {}, g1);
      var bb = S("rect", { x: 40, y: 392, width: 880, height: 46, rx: 9, fill: "#101c17", stroke: C.teal, "stroke-width": 1.2 }, banner);
      TX(banner, 60, 421, "Production: +18.4% / +14.2% / +15.5% relative gain, up to 8B docs (Table 3) · NQ coverage 81.9 vs 78.4", { "font-size": 14, "font-weight": 700, fill: C.ink });

      var kids = g1.childNodes;
      return {
        update: function (t) {
          for (var j = 0; j < bars.length; j++) {
            var a = ease(clamp((t - 0.15 - j * 0.12) / 0.3, 0, 1));
            bars[j].r.setAttribute("width", bars[j].w * a);
            bars[j].vt.setAttribute("x", bx + bars[j].w * a + 8);
            bars[j].vt.setAttribute("opacity", a);
            bars[j].vt.textContent = bars[j].val.toFixed(3);
          }
          rline.setAttribute("opacity", ease(clamp((t - 0.5) / 0.2, 0, 1)));
          rlab.setAttribute("opacity", ease(clamp((t - 0.5) / 0.2, 0, 1)));
          for (var j2 = 0; j2 < kids.length; j2++) {
            kids[j2].setAttribute("opacity", ease(clamp((t - j2 * 0.025) / 0.25, 0, 1)));
          }
        }
      };
    }
  );  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "ANCE: hard negatives from the whole corpus", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Xiong et al., ICLR 2021 - mine negatives with an asynchronously refreshed ANN index", { "font-size": 16, fill: C.sub });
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
