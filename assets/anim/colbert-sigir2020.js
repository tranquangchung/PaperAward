/* assets/anim/colbert-sigir2020.js — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/dpr-emnlp2020.js (word2vec/glove/longformer lineage).
 * Usage: <script src="assets/anim/colbert-sigir2020.js"></script>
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

  /* ================= scene 1 — the cross-encoder cost problem ================= */
  step(
    "A cross-encoder concatenates query and passage and runs full BERT on each of the 1000 candidates: 10,700 ms and 97T FLOPs per query. Nothing about a document is reusable - change the query and every pass repeats.",
    "1000 pairs x 1 full BERT pass = 10,700 ms and 97T FLOPs per query (Table 1)",
    function (g) {
      var i;
      TX(g, 60, 122, "THE CROSS-ENCODER PROBLEM", { "font-size": 14, fill: C.orange, "font-weight": 700 });
      S("rect", { x: 60, y: 134, width: 260, height: 34, rx: 17, fill: "#12233b", stroke: C.blue }, g);
      TX(g, 76, 156, "[Q] which hotels near Times Square?", { "font-size": 13, fill: C.ink });
      var pas = ["d1: …budget hotels near Times Square…", "d2: …hot dog stands and NY pizza…", "d3: …flights to JFK from Queens…"];
      for (i = 0; i < 3; i++) {
        S("rect", { x: 60, y: 182 + i * 40, width: 260, height: 30, rx: 6, fill: "#16202b", stroke: C.line }, g);
        TX(g, 72, 202 + i * 40, pas[i], { "font-size": 12, fill: C.sub });
      }
      TX(g, 72, 316, "… 1000 official BM25 candidates", { "font-size": 13, fill: C.dim });
      arrow(g, 326, 151, 392, 186, C.gray);
      for (i = 0; i < 3; i++) arrow(g, 326, 197 + i * 40, 392, 205, C.gray);
      S("rect", { x: 396, y: 178, width: 108, height: 56, rx: 8, fill: "#12233b", stroke: C.blue }, g);
      TX(g, 414, 202, "BERT", { "font-size": 15, fill: C.blue, "font-weight": 700 });
      TX(g, 410, 222, "per pair!", { "font-size": 12, fill: C.sub });
      /* cost card */
      S("rect", { x: 580, y: 118, width: 320, height: 150, rx: 10, fill: "#241220", stroke: C.red }, g);
      TX(g, 600, 148, "PER QUERY (Tesla V100)", { "font-size": 14, fill: C.red, "font-weight": 700 });
      var rows = [["1,000 full BERT passes", 178], ["10,700 ms latency", 208], ["97T FLOPs", 238]];
      var rws = [];
      for (i = 0; i < 3; i++) {
        rws.push(TX(g, 600, rows[i][1], rows[i][0], { "font-size": 18, "font-weight": 700, fill: C.ink }));
      }
      TX(g, 580, 300, "query and passage are fused - a document score cannot be pre-computed", { "font-size": 13, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.red, label: "BERT passes per query" },
        { x: 480, c: C.red, label: "re-rank latency, BERT_base" },
        { x: 780, c: C.orange, label: "FLOPs per query" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < 3; i++) rws[i].setAttribute("opacity", clamp(e * 3 - i * 0.6, 0, 1));
          ctr.set([e > 0.25 ? "1,000" : "—", e > 0.55 ? "10,700 ms" : "—", e > 0.85 ? "97T" : "—"]);
        }
      };
    });

  /* ================= scene 2 — two independent encoders ================= */
  step(
    "Query and passage get their own BERT pass (shared weights), a from-scratch linear layer to 128 dims, and L2 normalization. Punctuation vectors are filtered. Documents are encoded once, offline; only the query is encoded per request.",
    "documents encoded once offline (3 h for 9M passages); per query: 1 BERT pass gives 32 vectors",
    function (g) {
      var i;
      /* query side */
      TX(g, 60, 122, "QUERY SIDE (online)", { "font-size": 14, fill: C.blue, "font-weight": 700 });
      S("rect", { x: 60, y: 134, width: 230, height: 32, rx: 16, fill: "#12233b", stroke: C.blue }, g);
      TX(g, 74, 155, "[Q] which hotels near Times Sq?", { "font-size": 12.5, fill: C.ink });
      arrow(g, 296, 150, 340, 150, C.gray);
      S("rect", { x: 344, y: 128, width: 92, height: 44, rx: 8, fill: "#12233b", stroke: C.blue }, g);
      TX(g, 356, 155, "BERT", { "font-size": 14, fill: C.blue, "font-weight": 700 });
      arrow(g, 442, 150, 486, 150, C.gray);
      S("rect", { x: 490, y: 128, width: 118, height: 44, rx: 8, fill: "#121a24", stroke: C.line }, g);
      TX(g, 502, 147, "Linear → 128-d", { "font-size": 12.5, fill: C.sub });
      TX(g, 502, 164, "L2 normalize", { "font-size": 12.5, fill: C.sub });
      arrow(g, 614, 150, 658, 150, C.gray);
      var qb = [];
      for (i = 0; i < 5; i++) qb.push(dot(g, 672 + i * 26, 150, 6, C.blue));
      TX(g, 660, 182, "+ # mask tokens → 32 vectors", { "font-size": 12, fill: C.dim });
      /* passage side */
      TX(g, 60, 232, "PASSAGE SIDE (offline)", { "font-size": 14, fill: C.orange, "font-weight": 700 });
      S("rect", { x: 60, y: 244, width: 230, height: 32, rx: 16, fill: "#241d12", stroke: C.orange }, g);
      TX(g, 74, 265, "[D] …budget hotels near Times…", { "font-size": 12.5, fill: C.ink });
      arrow(g, 296, 260, 340, 260, C.gray);
      S("rect", { x: 344, y: 238, width: 92, height: 44, rx: 8, fill: "#241d12", stroke: C.orange }, g);
      TX(g, 356, 265, "BERT", { "font-size": 14, fill: C.orange, "font-weight": 700 });
      arrow(g, 442, 260, 486, 260, C.gray);
      S("rect", { x: 490, y: 238, width: 118, height: 44, rx: 8, fill: "#121a24", stroke: C.line }, g);
      TX(g, 502, 257, "Linear → 128-d", { "font-size": 12.5, fill: C.sub });
      TX(g, 502, 274, "+ Filter punct.", { "font-size": 12.5, fill: C.sub });
      arrow(g, 614, 260, 658, 260, C.gray);
      var db = [];
      for (i = 0; i < 5; i++) db.push(dot(g, 672 + i * 26, 260, 6, C.orange));
      var xp = dot(g, 672 + 5 * 26, 260, 6, C.gray);
      S("line", { x1: 672 + 5 * 26 - 6, y1: 260 - 6, x2: 672 + 5 * 26 + 6, y2: 260 + 6, stroke: C.red, "stroke-width": 2 }, g);
      S("line", { x1: 672 + 5 * 26 - 6, y1: 260 + 6, x2: 672 + 5 * 26 + 6, y2: 260 - 6, stroke: C.red, "stroke-width": 2 }, g);
      TX(g, 660, 292, "stored per token; punctuation dropped", { "font-size": 12, fill: C.dim });
      /* note */
      TX(g, 60, 344, "Nothing trainable sits between the two sides — document vectors stay valid for every future query.", { "font-size": 14, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "query vectors, N_q" },
        { x: 480, c: C.teal, label: "dims per vector" },
        { x: 780, c: C.orange, label: "index all 9M passages" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < 5; i++) {
            qb[i].setAttribute("opacity", clamp(e * 4 - 0.6 - i * 0.25, 0, 1));
            db[i].setAttribute("opacity", clamp(e * 4 - 1.4 - i * 0.25, 0, 1));
          }
          xp.setAttribute("opacity", clamp(e * 3 - 1.2, 0, 1));
          ctr.set([e > 0.4 ? "32" : "—", e > 0.6 ? "128" : "—", e > 0.8 ? "3 h" : "—"]);
        }
      };
    });

  /* ================= scene 3 — MaxSim ================= */
  step(
    "MaxSim builds the full query-by-passage similarity matrix, takes each query vector's best-matching passage vector (row max), and sums the maxima. For every query token, exactly one passage span answers it.",
    "S(q,d) = sum over 32 query vectors of max cosine over passage vectors — one dot, no parameters",
    function (g) {
      var i, j;
      var qtok = ["hotels", "near", "Times", "Square"];
      var dtok = ["budget", "hotels", "near", "times", "square", "the", "city"];
      var M = [
        [0.10, 0.90, 0.20, 0.30, 0.20, 0.05, 0.10],
        [0.10, 0.20, 0.90, 0.10, 0.20, 0.10, 0.05],
        [0.05, 0.10, 0.20, 0.85, 0.20, 0.10, 0.30],
        [0.10, 0.05, 0.20, 0.30, 0.80, 0.20, 0.10]
      ];
      var cell = 40, x0 = 170, y0 = 150;
      TX(g, 60, 126, "MAXSIM INTERACTION (toy cosines, 4 of 32 query vectors shown)", { "font-size": 14, fill: C.ink, "font-weight": 700 });
      var cells = [], best = [];
      for (i = 0; i < 4; i++) {
        TX(g, x0 - 10, y0 + i * cell + 26, qtok[i], { "font-size": 13, fill: C.blue, "text-anchor": "end" });
        for (j = 0; j < 7; j++) {
          var v = M[i][j];
          var r = S("rect", {
            x: x0 + j * cell + 1, y: y0 + i * cell + 1, width: cell - 2, height: cell - 2,
            rx: 4, fill: C.teal, opacity: 0.06 + v * 0.9
          }, g);
          cells.push(r);
          best.push(v === Math.max.apply(null, M[i]));
        }
      }
      for (j = 0; j < 7; j++)
        TX(g, x0 + j * cell + cell / 2, y0 - 10, dtok[j], { "font-size": 10, fill: C.orange, "text-anchor": "middle" });
      /* per-row maxima */
      var mx = [0.90, 0.90, 0.85, 0.80];
      TX(g, 500, 148, "row max per query vector", { "font-size": 13, fill: C.dim });
      var mvals = [];
      for (i = 0; i < 4; i++) {
        mvals.push(TX(g, 500, 176 + i * 26, "max = " + mx[i].toFixed(2), { "font-size": 15, fill: C.teal }));
        arrow(g, 452, 150 + i * cell + cell / 2, 488, 170 + i * 26, C.teal, "3 3");
      }
      S("rect", { x: 660, y: 168, width: 240, height: 110, rx: 10, fill: "#122a24", stroke: C.teal }, g);
      TX(g, 678, 198, "S(q,d) = Σ max", { "font-size": 17, fill: C.teal, "font-weight": 800 });
      TX(g, 678, 224, "0.90 + 0.90 + 0.85 + 0.80", { "font-size": 14, fill: C.sub });
      var sTot = TX(g, 678, 258, "= 3.45", { "font-size": 26, "font-weight": 800, fill: C.ink });
      TX(g, 170, 350, "each query token's max points at the passage span that satisfied it — the score explains itself", { "font-size": 13.5, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "dot products per query pair" },
        { x: 480, c: C.blue, label: "of the 61 ms: encode + MaxSim" },
        { x: 780, c: C.orange, label: "trainable params in MaxSim" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < cells.length; i++) {
            var lit = best[i] ? e > 0.15 + Math.floor(i / 7) * 0.16 : false;
            cells[i].setAttribute("stroke", lit ? C.ink : "none");
            cells[i].setAttribute("stroke-width", lit ? 2 : 0);
          }
          for (i = 0; i < 4; i++) mvals[i].setAttribute("opacity", clamp(e * 4 - 0.6 - i * 0.5, 0, 1));
          sTot.setAttribute("opacity", clamp(e * 3 - 1.8, 0, 1));
          ctr.set([e > 0.4 ? "32 × |D|" : "—", e > 0.65 ? "13 ms" : "—", e > 0.85 ? "0" : "—"]);
        }
      };
    });

  /* ================= scene 4 — re-ranking cost, Table 1 ================= */
  step(
    "On MS MARCO Dev, re-ranking the official BM25 top-1000: ColBERT scores 34.9 MRR@10 in 61 ms and 7B FLOPs; the BERT_base cross-encoder needs 36.0 but pays 10,700 ms and 97T FLOPs. Within 1.1 points - at 170x less latency.",
    "34.9 MRR@10 in 61 ms vs 36.0 in 10,700 ms — the paper calls it 170x faster, 14,000x fewer FLOPs",
    function (g) {
      var i;
      TX(g, 60, 126, "RE-RANK OFFICIAL BM25 TOP-1000 — MS MARCO DEV (latency, log scale)", { "font-size": 15, fill: C.ink, "font-weight": 700 });
      var rows = [
        { y: 160, name: "ColBERT (BERT_base)", v: 61, c: C.teal, note: "34.9 MRR@10 · 7B FLOPs" },
        { y: 248, name: "BERT_base cross-encoder", v: 10700, c: C.gray, note: "36.0 MRR@10 · 97T FLOPs" }
      ];
      var X0 = 330, W = 500, bars = [], vls = [];
      function w(v) { return W * Math.log10(v + 10) / Math.log10(10710); }
      for (i = 0; i < 2; i++) {
        TX(g, X0 - 14, rows[i].y + 26, rows[i].name, { "font-size": 15, fill: C.sub, "text-anchor": "end" });
        S("rect", { x: X0, y: rows[i].y, width: W, height: 36, rx: 6, fill: "#121a24" }, g);
        bars.push(S("rect", { x: X0, y: rows[i].y, width: 0, height: 36, rx: 6, fill: rows[i].c }, g));
        vls.push(TX(g, X0, rows[i].y + 25, "", { "font-size": 17, "font-weight": 800, fill: rows[i].c === C.gray ? C.sub : rows[i].c }));
        TX(g, X0, rows[i].y + 60, rows[i].note, { "font-size": 14, fill: C.dim });
      }
      TX(g, 60, 360, "48 of ColBERT's 61 ms is data movement: only 13 ms is query encoding + MaxSim itself.", { "font-size": 14, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "ColBERT MRR@10, Dev" },
        { x: 480, c: C.teal, label: "re-rank latency (V100)" },
        { x: 780, c: C.orange, label: "faster · 14,000x fewer FLOPs" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < 2; i++) {
            var f = clamp((e - 0.08 - i * 0.22) * 2.2, 0, 1);
            var bw = w(rows[i].v) * f;
            bars[i].setAttribute("width", bw);
            vls[i].setAttribute("x", X0 + bw + 10);
            vls[i].textContent = f > 0.95 ? rows[i].v + " ms" : "";
          }
          ctr.set([e > 0.5 ? "34.9" : "—", e > 0.7 ? "61 ms" : "—", e > 0.88 ? "170×" : "—"]);
        }
      };
    });

  /* ================= scene 5 — end-to-end over 8.8M passages ================= */
  step(
    "Skip BM25 entirely: index EVERY passage vector with faiss IVFPQ (P=2000 partitions, probe p=10, each vector cut into s=16 one-byte sub-vectors). ColBERT retrieves from all 8.8M passages in 458 ms — and its Recall@50 beats BM25's Recall@1000.",
    "end-to-end ColBERT: 8.8M passages, 458 ms, MRR@10 36.0 — R@50 82.9 vs BM25 R@1000 81.4",
    function (g) {
      var i;
      TX(g, 60, 124, "END-TO-END PIPELINE (no first stage)", { "font-size": 14, fill: C.teal, "font-weight": 700 });
      S("rect", { x: 60, y: 136, width: 150, height: 32, rx: 16, fill: "#12233b", stroke: C.blue }, g);
      TX(g, 76, 157, "query → 32 vectors", { "font-size": 12.5, fill: C.ink });
      arrow(g, 216, 152, 258, 152, C.gray);
      S("rect", { x: 262, y: 126, width: 210, height: 52, rx: 8, fill: "#122a24", stroke: C.teal }, g);
      TX(g, 278, 148, "faiss IVFPQ index", { "font-size": 14, fill: C.teal, "font-weight": 700 });
      TX(g, 278, 168, "P=2000, probe p=10, s=16 × 1 B", { "font-size": 10.5, fill: C.sub });
      arrow(g, 478, 152, 520, 152, C.gray);
      S("rect", { x: 524, y: 126, width: 190, height: 52, rx: 8, fill: "#121a24", stroke: C.line }, g);
      TX(g, 540, 148, "exact MaxSim on", { "font-size": 13.5, fill: C.sub });
      TX(g, 540, 168, "candidate passages", { "font-size": 13.5, fill: C.sub });
      arrow(g, 720, 152, 762, 152, C.teal);
      TX(g, 770, 158, "top-k", { "font-size": 15, fill: C.teal, "font-weight": 700 });
      var chips = [["8.8M", "passages indexed"], ["154 GiB", "L2, 2 bytes/vector"], ["3 h", "index time, 4 GPUs"]];
      for (i = 0; i < 3; i++) {
        var cx = 60 + i * 240;
        S("rect", { x: cx, y: 208, width: 220, height: 52, rx: 10, fill: "#121a24", stroke: C.line }, g);
        TX(g, cx + 16, 232, chips[i][0], { "font-size": 17, "font-weight": 800, fill: C.ink });
        TX(g, cx + 16, 252, chips[i][1], { "font-size": 12.5, fill: C.dim });
      }
      /* recall comparison */
      TX(g, 60, 294, "RECALL: CAN THIS REPLACE BM25? (MS MARCO, 8.8M docs)", { "font-size": 14, fill: C.ink, "font-weight": 700 });
      var base = 368, bars = [], vls = [];
      var R = [[81.4, C.gray, "BM25 @1000"], [82.9, C.teal, "ColBERT @50"]];
      for (i = 0; i < 2; i++) {
        var bx = 90 + i * 200;
        bars.push(S("rect", { x: bx, y: base, width: 70, height: 0, rx: 4, fill: R[i][1] }, g));
        vls.push(TX(g, bx + 35, base - 8, "", { "font-size": 16, "font-weight": 700, fill: R[i][1] === C.gray ? C.sub : C.teal, "text-anchor": "middle" }));
        TX(g, bx + 35, base + 18, R[i][2], { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
      }
      TX(g, 520, 330, "a 50-doc learned list already covers more", { "font-size": 14, fill: C.sub });
      TX(g, 520, 352, "relevant passages than BM25's 1000.", { "font-size": 14, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "end-to-end MRR@10" },
        { x: 480, c: C.blue, label: "query latency (8.8M docs)" },
        { x: 780, c: C.orange, label: "Recall@50" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < 2; i++) {
            var f = clamp((e - 0.25 - i * 0.2) * 2.4, 0, 1);
            var h = (R[i][0] - 70) / 20 * 60 * f;
            bars[i].setAttribute("height", h);
            bars[i].setAttribute("y", base - h);
            vls[i].setAttribute("y", base - h - 8);
            vls[i].textContent = f > 0.95 ? R[i][0].toFixed(1) : "";
          }
          ctr.set([e > 0.5 ? "36.0" : "—", e > 0.7 ? "458 ms" : "—", e > 0.88 ? "82.9" : "—"]);
        }
      };
    });

  /* ================= scene 6 — headline ================= */
  step(
    "Bottom line: token-level BERT matching without paying for it per query. ColBERT re-ranks at 34.9 MRR@10 in 61 ms, indexes 9M passages in 3 hours on one server, and runs end-to-end at 36.0 MRR@10 — the template for modern multi-vector retrieval.",
    "late interaction: cross-encoder accuracy at retrieval cost — the template for multi-vector search",
    function (g) {
      var i;
      TX(g, 60, 130, "THE HEADLINE (MS MARCO)", { "font-size": 15, fill: C.ink, "font-weight": 700 });
      var cards = [
        ["170×", "faster re-ranking", "61 ms vs 10,700 ms", C.teal],
        ["14,000×", "fewer FLOPs", "7B vs 97T per query", C.blue],
        ["34.9", "MRR@10 re-rank", "vs 36.0 cross-encoder", C.orange],
        ["36.0", "MRR@10 end-to-end", "8.8M docs in 458 ms", C.teal]
      ];
      for (i = 0; i < 4; i++) {
        var cx = 60 + i * 218;
        S("rect", { x: cx, y: 150, width: 200, height: 128, rx: 12, fill: "#121a24", stroke: C.line }, g);
        TX(g, cx + 100, 200, cards[i][0], { "font-size": 34, "font-weight": 800, fill: cards[i][3], "text-anchor": "middle" });
        TX(g, cx + 100, 228, cards[i][1], { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
        TX(g, cx + 100, 252, cards[i][2], { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
      }
      TX(g, 60, 320, "and it compresses: 24 dims at 2 bytes fits the whole collection in 27 GiB (MRR@10 34.9 to 33.9)", { "font-size": 14, fill: C.sub });
      TX(g, 60, 348, "one caveat to remember: interaction has no trainable parameters, so it stays ~1 MRR point under a tuned cross-encoder", { "font-size": 13.5, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "index time, 9M passages" },
        { x: 480, c: C.teal, label: "storage @ 24-dim × 2 B" },
        { x: 780, c: C.blue, label: "R@50 beats BM25 R@1000" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          ctr.set([e > 0.3 ? "3 h" : "—", e > 0.55 ? "27 GiB" : "—", e > 0.8 ? "82.9 > 81.4" : "—"]);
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
    TX(svg, 40, 54, "COLBERT: LATE INTERACTION OVER BERT", { "font-size": 26, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Two BERT encoders emit bags of 128-d vectors; MaxSim re-ranks 1000 passages in 61 ms", { "font-size": 16, fill: C.sub });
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