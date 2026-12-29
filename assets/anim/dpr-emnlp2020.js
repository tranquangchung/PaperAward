/* assets/anim/dpr-emnlp2020.js — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/longformer-arxiv2020.js (word2vec/glove lineage).
 * Usage: <script src="assets/anim/dpr-emnlp2020.js"></script>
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

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", gray: "#3d4956"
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

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function arrow(g, x1, y1, x2, y2, col, dash) {
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2 }, g);
    if (dash) ln.setAttribute("stroke-dasharray", dash);
    var ang = Math.atan2(y2 - y1, x2 - x1), L = 9;
    var p = S("polygon", {
      points: x2 + "," + y2 + " " +
        (x2 - L * Math.cos(ang - 0.45)) + "," + (y2 - L * Math.sin(ang - 0.45)) + " " +
        (x2 - L * Math.cos(ang + 0.45)) + "," + (y2 - L * Math.sin(ang + 0.45)),
      fill: col
    }, g);
    return [ln, p];
  }
  function dot(g, x, y, r, col) { return S("circle", { cx: x, cy: y, r: r, fill: col }, g); }

  /* ================= scene 1 — the lexical gap ================= */
  step(
    "BM25 matches tokens, and a paraphrase shares none: \"bad guy\" vs \"villain Sauron\" has zero overlap. DPR embeds both sides into one space, where the answer passage is simply nearby.",
    "paraphrase: zero token overlap, yet the answer passage is one inner product away",
    function (g) {
      var i;
      TX(g, 60, 122, "QUESTION", { "font-size": 14, fill: C.blue, "font-weight": 700 });
      TX(g, 60, 148, "“Who is the bad guy in lord of the rings?”", { "font-size": 17, fill: C.ink });
      var qt = ["who", "is", "the", "bad", "guy", "lord", "rings"];
      for (i = 0; i < qt.length; i++)
        TX(g, 60 + i * 62, 176, qt[i], { "font-size": 14, fill: C.sub });
      TX(g, 60, 226, "PASSAGE (contains the answer)", { "font-size": 14, fill: C.orange, "font-weight": 700 });
      TX(g, 60, 252, "“Sala Baker is best known for portraying the villain Sauron…”", { "font-size": 15, fill: C.ink });
      var pt = ["sala", "baker", "villain", "sauron", "portraying"];
      for (i = 0; i < pt.length; i++)
        TX(g, 60 + i * 74, 280, pt[i], { "font-size": 14, fill: C.sub });
      var ov = TX(g, 60, 316, "shared tokens: 0  →  BM25 score ≈ 0", { "font-size": 15, fill: C.red });
      /* vector-space panel */
      var px = 640, py = 210;
      TX(g, px - 60, 122, "ONE 768-D SPACE", { "font-size": 14, fill: C.teal, "font-weight": 700 });
      S("rect", { x: px - 80, y: 136, width: 320, height: 190, rx: 10, fill: "#121a24", stroke: C.line }, g);
      var scatter = [[80, 60], [230, 40], [120, 150], [260, 130], [60, 110], [200, 165], [280, 80]];
      var sd = [];
      for (i = 0; i < scatter.length; i++)
        sd.push(dot(g, px - 80 + scatter[i][0], 136 + scatter[i][1], 4, C.gray));
      var qd = dot(g, px + 60, 136 + 90, 6, C.blue);
      var pd = dot(g, px + 60, 136 + 90, 6, C.teal);
      var lbl = TX(g, px + 74, 136 + 96, "villain passage", { "font-size": 13, fill: C.teal });
      var near = TX(g, px - 70, 350, "sim(q,p) = E_Q(q)·E_P(p)  —  nearest point wins", { "font-size": 14, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 180, c: C.red, label: "shared tokens (BM25)" },
        { x: 480, c: C.teal, label: "DPR top-20 (NQ)" },
        { x: 780, c: C.gray, label: "BM25 top-20 (NQ)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          ov.setAttribute("opacity", clamp(e * 3, 0, 1));
          pd.setAttribute("cx", px + 60 + (1 - clamp(e * 2, 0, 1)) * 90);
          pd.setAttribute("cy", 136 + 90 + (1 - clamp(e * 2, 0, 1)) * 60);
          lbl.setAttribute("opacity", clamp(e * 2 - 0.8, 0, 1));
          ctr.set([e > 0.2 ? "0" : "—", e > 0.5 ? "78.4" : "—", e > 0.7 ? "59.1" : "—"]);
        }
      };
    });

  /* ================= scene 2 — dual encoder + MIPS index ================= */
  step(
    "Offline: every one of the 21,015,324 passages goes through encoder E_P once and into a FAISS HNSW index. Online: one E_Q pass for the question, then a nearest-neighbour search returns the top-k.",
    "passage side computed once offline; question side = 1 BERT pass + MIPS lookup",
    function (g) {
      var i;
      /* passage side */
      TX(g, 60, 122, "OFFLINE — CORPUS SIDE", { "font-size": 14, fill: C.orange, "font-weight": 700 });
      for (i = 0; i < 5; i++)
        S("rect", { x: 60, y: 136 + i * 30, width: 150, height: 22, rx: 4, fill: "#16202b", stroke: C.line }, g),
        TX(g, 70, 152 + i * 30, "passage " + (i + 1) + " (100w)", { "font-size": 12, fill: C.sub });
      arrow(g, 218, 200, 268, 200, C.gray);
      S("rect", { x: 272, y: 176, width: 96, height: 48, rx: 8, fill: "#12233b", stroke: C.blue }, g);
      TX(g, 288, 205, "E_P BERT", { "font-size": 15, fill: C.blue, "font-weight": 700 });
      arrow(g, 372, 200, 422, 200, C.gray);
      S("rect", { x: 426, y: 168, width: 150, height: 64, rx: 8, fill: "#122a24", stroke: C.teal }, g);
      TX(g, 440, 194, "FAISS HNSW", { "font-size": 15, fill: C.teal, "font-weight": 700 });
      TX(g, 440, 214, "21,015,324 vecs", { "font-size": 12, fill: C.sub });
      /* question side */
      TX(g, 60, 292, "ONLINE — QUERY SIDE", { "font-size": 14, fill: C.blue, "font-weight": 700 });
      S("rect", { x: 60, y: 304, width: 150, height: 30, rx: 15, fill: "#16202b", stroke: C.line }, g);
      TX(g, 74, 324, "“8th Dalai Lama?”", { "font-size": 13, fill: C.ink });
      arrow(g, 218, 319, 268, 319, C.gray);
      S("rect", { x: 272, y: 295, width: 96, height: 48, rx: 8, fill: "#12233b", stroke: C.blue }, g);
      TX(g, 288, 324, "E_Q BERT", { "font-size": 15, fill: C.blue, "font-weight": 700 });
      arrow(g, 372, 319, 422, 319, C.gray);
      var vq = dot(g, 440, 319, 7, C.blue);
      TX(g, 456, 324, "v_q (768-d)", { "font-size": 13, fill: C.blue });
      arrow(g, 440, 306, 470, 236, C.teal, "4 3");
      arrow(g, 580, 200, 660, 200, C.teal);
      S("rect", { x: 664, y: 172, width: 236, height: 56, rx: 8, fill: "#122a24", stroke: C.teal }, g);
      TX(g, 680, 196, "top-k passages", { "font-size": 15, fill: C.teal, "font-weight": 700 });
      TX(g, 680, 216, "→ reader (cross-attention)", { "font-size": 12, fill: C.sub });
      var flow = [];
      for (i = 0; i < 6; i++) flow.push(dot(g, 0, 0, 3, C.teal));
      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "passages indexed" },
        { x: 480, c: C.blue, label: "dims per vector" },
        { x: 780, c: C.teal, label: "questions / second" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < flow.length; i++) {
            var ph = (e * 1.6 + i / 6) % 1;
            var x, y;
            if (ph < 0.5) { x = 218 + ph * 2 * 154; y = 200; }
            else { x = 526 + (ph - 0.5) * 2 * 134; y = 200; }
            flow[i].setAttribute("cx", x);
            flow[i].setAttribute("cy", y);
            flow[i].setAttribute("opacity", 0.9);
          }
          ctr.set([e > 0.3 ? "21M" : "—", e > 0.55 ? "768" : "—", e > 0.8 ? "995" : "—"]);
        }
      };
    });

  /* ================= scene 3 — in-batch negatives ================= */
  step(
    "Training scores every question against every passage in its batch. The diagonal holds the gold answer; each question gets the other 127 passages as negatives — 16,384 scored pairs per step of 128, at zero annotation cost.",
    "every other pair in the batch is a free negative — 127 per question, no annotation",
    function (g) {
      var i, j, n = 8, cell = 28, x0 = 100, y0 = 150;
      TX(g, 60, 128, "S = QPᵀ  —  one batch of 8 shown", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      var cells = [], diag = [];
      for (i = 0; i < n; i++) {
        for (j = 0; j < n; j++) {
          var r = S("rect", {
            x: x0 + j * cell + 1, y: y0 + i * cell + 1, width: cell - 2, height: cell - 2,
            rx: 3, fill: "#16202b"
          }, g);
          cells.push(r);
          diag.push(i === j);
        }
      }
      TX(g, x0, y0 + n * cell + 24, "rows = questions · cols = passages of the same batch", { "font-size": 13, fill: C.dim });
      var rx = 430;
      S("rect", { x: rx - 22, y: 148, width: 18, height: 18, rx: 3, fill: C.teal }, g);
      TX(g, rx + 6, 163, "diagonal = gold passage (positive)", { "font-size": 15, fill: C.ink });
      S("rect", { x: rx - 22, y: 180, width: 18, height: 18, rx: 3, fill: C.red }, g);
      TX(g, rx + 6, 195, "every other cell = negative", { "font-size": 15, fill: C.ink });
      TX(g, rx, 240, "One softmax per row: question i must rank its", { "font-size": 14, fill: C.sub });
      TX(g, rx, 262, "own passage above the other 127.", { "font-size": 14, fill: C.sub });
      TX(g, rx, 300, "128 × 128 = 16,384 pairs scored per step —", { "font-size": 14, fill: C.sub });
      TX(g, rx, 322, "negatives come for free from the batch.", { "font-size": 14, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "pairs scored per batch" },
        { x: 480, c: C.red, label: "negatives per question" },
        { x: 780, c: C.blue, label: "batch size B" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < cells.length; i++) {
            var lit = diag[i] ? e > 0.12 : e > 0.3 + (Math.floor(i / n) / n) * 0.55;
            cells[i].setAttribute("fill", lit ? (diag[i] ? C.teal : C.red) : "#16202b");
          }
          ctr.set([e > 0.55 ? "16,384" : "—", e > 0.75 ? "127" : "—", e > 0.9 ? "128" : "—"]);
        }
      };
    });

  /* ================= scene 4 — shared BM25 hard negative ================= */
  step(
    "Random in-batch negatives are easy; BM25's top hits are near-misses. Adding one shared BM25 hard negative per question lifts NQ top-5 from 55.8 (128 in-batch gold passages) to 65.8 (Table 3).",
    "one shared BM25 hard negative per question: NQ top-5 climbs 55.8 → 65.8",
    function (g) {
      var i;
      TX(g, 60, 128, "THE HARD-NEGATIVE TRICK", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      var n = 6, cell = 24, x0 = 70, y0 = 152;
      for (i = 0; i < n; i++)
        for (var j = 0; j < n; j++)
          S("rect", {
            x: x0 + j * cell + 1, y: y0 + i * cell + 1, width: cell - 2, height: cell - 2,
            rx: 3, fill: i === j ? C.teal : "#3a2530"
          }, g);
      var hcol = [];
      for (i = 0; i < n; i++)
        hcol.push(S("rect", { x: x0 + n * cell + 10, y: y0 + i * cell + 1, width: cell - 2, height: cell - 2, rx: 3, fill: C.orange }, g));
      arrow(g, x0 + n * cell + 60, y0 + 40, x0 + n * cell + 34, y0 + 60, C.orange);
      TX(g, x0 + n * cell + 66, y0 + 30, "1 hard negative", { "font-size": 13, fill: C.orange });
      TX(g, x0 + n * cell + 66, y0 + 50, "shared by the batch", { "font-size": 13, fill: C.orange });
      TX(g, x0, y0 + n * cell + 26, "teal = gold · dark red = random in-batch", { "font-size": 13, fill: C.dim });
      TX(g, x0, y0 + n * cell + 46, "orange = BM25 near-miss, same for all rows", { "font-size": 13, fill: C.dim });
      /* bars: NQ dev top-5 */
      var vals = [42.6, 51.1, 55.8, 65.8];
      var labs = [["7 gold,", "no hard"], ["7 gold", "+1 BM25"], ["127 gold", "+BM25"], ["127+128", "gold+BM25"]];
      var base = 360, bars = [], vls = [];
      TX(g, 540, 128, "NQ DEV TOP-5 (%)", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      for (i = 0; i < 4; i++) {
        var bx = 556 + i * 88;
        bars.push(S("rect", { x: bx, y: base, width: 56, height: 0, rx: 4, fill: i === 3 ? C.teal : C.gray }, g));
        vls.push(TX(g, bx + 28, base - 8, "", { "font-size": 15, "font-weight": 700, fill: i === 3 ? C.teal : C.sub, "text-anchor": "middle" }));
        TX(g, bx + 28, base + 20, labs[i][0], { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
        TX(g, bx + 28, base + 36, labs[i][1], { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      }
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "best top-5 (NQ dev)" },
        { x: 480, c: C.orange, label: "top-5 lift, +BM25 hard" },
        { x: 780, c: C.blue, label: "shared hard neg / question" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < 4; i++) {
            var f = clamp((e - 0.15 - i * 0.16) * 2.4, 0, 1);
            var h = vals[i] / 70 * 200 * f;
            bars[i].setAttribute("height", h);
            bars[i].setAttribute("y", base - h);
            vls[i].setAttribute("y", base - h - 8);
            vls[i].textContent = f > 0.95 ? vals[i].toFixed(1) : "";
          }
          for (i = 0; i < n; i++) hcol[i].setAttribute("opacity", e > 0.1 + i * 0.05 ? 1 : 0.15);
          ctr.set([e > 0.7 ? "65.8" : "—", e > 0.82 ? "+10.0" : "—", e > 0.92 ? "1" : "—"]);
        }
      };
    });

  /* ================= scene 5 — efficiency ================= */
  step(
    "Retrieval is offline-indexed and online-cheap: 21M passages embedded once (8.8 hours on 8 GPUs), indexed in FAISS in 8.5 hours, then 995 questions per second on CPU (top-100); the paper gives 23.7 questions per second per thread for Lucene BM25.",
    "995.0 q/s for top-100 on CPU vs 23.7 q/s per thread for Lucene BM25 (paper's numbers)",
    function (g) {
      var i;
      TX(g, 60, 128, "TOP-100 RETRIEVAL SPEED (QUERIES / SECOND)", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      var rows = [
        { y: 158, name: "DPR + FAISS (CPU)", v: 995.0, c: C.teal },
        { y: 218, name: "Lucene BM25 (per thread)", v: 23.7, c: C.gray }
      ];
      var X0 = 320, W = 520, bars = [], vls = [];
      for (i = 0; i < 2; i++) {
        TX(g, X0 - 14, rows[i].y + 26, rows[i].name, { "font-size": 15, fill: C.sub, "text-anchor": "end" });
        S("rect", { x: X0, y: rows[i].y, width: W, height: 36, rx: 6, fill: "#121a24" }, g);
        bars.push(S("rect", { x: X0, y: rows[i].y, width: 0, height: 36, rx: 6, fill: rows[i].c }, g));
        vls.push(TX(g, X0, rows[i].y + 25, "", { "font-size": 17, "font-weight": 800, fill: rows[i].c }));
      }
      var chips = [
        ["Embed 21M passages", "8.8 h (8 GPUs)"],
        ["Build FAISS HNSW index", "8.5 h (one server)"],
      ];
      for (i = 0; i < 3; i++) {
        var cx = 60 + i * 292;
        S("rect", { x: cx, y: 300, width: 272, height: 58, rx: 10, fill: "#121a24", stroke: C.line }, g);
        TX(g, cx + 16, 324, chips[i][0], { "font-size": 14, fill: C.sub });
        TX(g, cx + 16, 346, chips[i][1], { "font-size": 16, "font-weight": 700, fill: C.ink });
      }
      TX(g, 60, 392, "cost is paid once; every query then hits the in-memory index", { "font-size": 13, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "DPR queries / second" },
        { x: 480, c: C.gray, label: "BM25 queries / second" },
        { x: 780, c: C.orange, label: "faster than BM25" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < 2; i++) {
            var f = clamp((e - 0.1 - i * 0.2) * 2.2, 0, 1);
            var w = rows[i].v / 1000 * W * f;
            bars[i].setAttribute("width", w);
            vls[i].setAttribute("x", X0 + w + 10);
            vls[i].textContent = f > 0.95 ? rows[i].v.toFixed(1) : "";
          }
          ctr.set([e > 0.55 ? "995.0" : "—", e > 0.75 ? "23.7" : "—", e > 0.9 ? "42×" : "—"]);
        }
      };
    });

  /* ================= scene 6 — headline ================= */
  step(
    "The headline: dense retrieval jumps top-20 accuracy from 59.1 to 78.4 on NQ, and the reader turns that into 41.5 EM — ahead of BM25+reader (32.6), ORQA (33.3) and REALM (40.4).",
    "DPR: 78.4 top-20 on NQ (BM25: 59.1) and 41.5 EM — ahead of REALM (40.4) and ORQA (33.3)",
    function (g) {
      var i, base = 356;
      TX(g, 60, 128, "RETRIEVAL: TOP-20 (NQ)", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      TX(g, 560, 128, "QA: END-TO-END EM (NQ)", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      var L = [[59.1, C.gray, "BM25"], [78.4, C.teal, "DPR"], [76.6, C.blue, "BM25+DPR"]];
      var R = [[32.6, C.gray, ["BM25", "+reader"]], [33.3, C.gray, ["ORQA"]], [40.4, C.orange, ["REALM"]], [41.5, C.teal, ["DPR"]]];
      var lb = [], lv = [], rb = [], rv = [];
      for (i = 0; i < 3; i++) {
        var lx = 90 + i * 110;
        lb.push(S("rect", { x: lx, y: base, width: 60, height: 0, rx: 4, fill: L[i][1] }, g));
        lv.push(TX(g, lx + 30, base - 8, "", { "font-size": 15, "font-weight": 700, fill: L[i][1] === C.gray ? C.sub : L[i][1], "text-anchor": "middle" }));
        TX(g, lx + 30, base + 22, L[i][2], { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
      }
      for (i = 0; i < 4; i++) {
        var rx2 = 560 + i * 86;
        rb.push(S("rect", { x: rx2, y: base, width: 52, height: 0, rx: 4, fill: R[i][1] }, g));
        rv.push(TX(g, rx2 + 26, base - 8, "", { "font-size": 15, "font-weight": 700, fill: R[i][1] === C.gray ? C.sub : R[i][1], "text-anchor": "middle" }));
        for (var k = 0; k < R[i][2].length; k++)
          TX(g, rx2 + 26, base + 22 + k * 16, R[i][2][k], { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
      }
      S("line", { x1: 500, y1: 140, x2: 500, y2: 400, stroke: C.line, "stroke-width": 1 }, g);
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "DPR top-20 (NQ)" },
        { x: 480, c: C.teal, label: "DPR EM (NQ)" },
        { x: 780, c: C.orange, label: "top-20 gain vs BM25" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < 3; i++) {
            var f = clamp((e - 0.08 - i * 0.12) * 2.4, 0, 1);
            var h = L[i][0] / 100 * 210 * f;
            lb[i].setAttribute("height", h);
            lb[i].setAttribute("y", base - h);
            lv[i].setAttribute("y", base - h - 8);
            lv[i].textContent = f > 0.95 ? L[i][0].toFixed(1) : "";
          }
          for (i = 0; i < 4; i++) {
            var f2 = clamp((e - 0.2 - i * 0.12) * 2.4, 0, 1);
            var h2 = R[i][0] / 100 * 210 * f2;
            rb[i].setAttribute("height", h2);
            rb[i].setAttribute("y", base - h2);
            rv[i].setAttribute("y", base - h2 - 8);
            rv[i].textContent = f2 > 0.95 ? R[i][0].toFixed(1) : "";
          }
          ctr.set([e > 0.6 ? "78.4" : "—", e > 0.78 ? "41.5" : "—", e > 0.92 ? "9–19%" : "—"]);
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
    TX(svg, 40, 54, "DPR: DENSE PASSAGE RETRIEVAL WITH A DUAL BERT", { "font-size": 26, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Two BERT towers, one 768-d space: in-batch + BM25 hard negatives beat BM25 by 9–19% top-20", { "font-size": 16, fill: C.sub });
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