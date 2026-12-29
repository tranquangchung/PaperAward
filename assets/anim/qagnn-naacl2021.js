/* qagnn-naacl2021 — animated explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/qagnn-naacl2021.js"></script>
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
  /* staggered window: 0 before a, 0..1 inside, 1 after b */
  function win(t, a, b) { return ease(clamp((t - a) / (b - a), 0, 1)); }

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  var DUR = 2600, HOLD = 500;

  /* ---------- scene registry ---------- */
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function head(g, str) { TX(g, 40, 148, str, { "font-size": 22, "font-weight": 700, fill: C.ink }); }

  /* rounded card with title + body lines; returns the group */
  function card(g, x, y, w, h, title, color) {
    var grp = S("g", { opacity: 0 }, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: "#161d26", stroke: color, "stroke-width": 1.5 }, grp);
    TX(grp, x + 12, y + 24, title, { fill: color, "font-size": 15, "font-weight": 700 });
    return grp;
  }
  function line(g, x, y, str, attrs) {
    var a = { "font-size": 14, fill: C.sub };
    if (attrs) for (var k in attrs) a[k] = attrs[k];
    a.x = x; a.y = y;
    return TX(g, x, y, str, a);
  }
  function arrow(g, x1, y1, x2, y2, color) {
    return S("path", {
      d: "M" + x1 + " " + y1 + " L" + x2 + " " + y2, stroke: color || C.dim,
      "stroke-width": 2, fill: "none", "marker-end": "url(#qagnnArr)"
    }, g);
  }
  /* node circle + label */
  function node(g, x, y, r, fill, stroke, label, labColor) {
    var n = S("g", { opacity: 0 }, g);
    S("circle", { cx: x, cy: y, r: r, fill: fill, stroke: stroke, "stroke-width": 2 }, n);
    TX(n, x, y + r + 16, label, { fill: labColor || C.sub, "font-size": 13, "text-anchor": "middle", "font-weight": 700 });
    return n;
  }

  /* ============ scene 1: the problem ============ */
  step("Step 1 — an LM reads question + choice as flat text; the retrieved KG subgraph is noisy (off-topic “holiday”, “river bank”).",
    "Text-only LM misses KG structure: 54.2 on negation questions vs 68.7 overall (IH test).",
    function (g) {
      head(g, "1 · The problem: flat text + a noisy subgraph");

      var lm = card(g, 40, 180, 300, 140, "LM-only reasoning", C.blue);
      line(lm, 54, 228, "“What person is likely to…?”", { "font-size": 13, fill: C.ink });
      line(lm, 54, 250, "+ 4 choices → plain token string", { "font-size": 13 });
      line(lm, 54, 272, "no explicit structure, no logic", { "font-size": 13 });
      line(lm, 54, 300, "negation questions: 54.2%", { "font-size": 13, fill: C.red });

      TX(g, 372, 196, "retrieved KG subgraph (2–3 hop)", { fill: C.orange, "font-size": 14, "font-weight": 700 });
      var sub = [
        [430, 250, "travel", 1], [560, 230, "door", 1], [500, 320, "security", 1],
        [640, 300, "bank", 1], [760, 240, "holiday", 0], [790, 340, "river", 0]
      ];
      var edges = [[430, 250, 560, 230], [430, 250, 500, 320], [560, 230, 640, 300],
                   [640, 300, 760, 240], [640, 300, 790, 340], [500, 320, 790, 340]];
      var eG = S("g", { opacity: 0 }, g);
      for (var i = 0; i < edges.length; i++) {
        var e = edges[i];
        var bad = e[2] >= 760 || (e[0] >= 640 && e[3] >= 340);
        S("path", { d: "M" + e[0] + " " + e[1] + " L" + e[2] + " " + e[3],
          stroke: bad ? C.red : C.grey, "stroke-width": 1.6, fill: "none",
          "stroke-dasharray": bad ? "4 4" : "none" }, eG);
      }
      var nG = [];
      for (var j = 0; j < sub.length; j++) {
        var s = sub[j];
        var n = node(g, s[0], s[1], 16, s[3] ? "#173229" : "#33202a", s[3] ? C.teal : C.red, s[2], s[3] ? C.teal : C.red);
        nG.push(n);
      }
      TX(g, 430, 400, "red dashed = irrelevant under this QA context", { fill: C.dim, "font-size": 13 });

      var st = card(g, 40, 350, 300, 110, "why it hurts", C.red);
      line(st, 54, 398, "FB15k Hit@3 (Table 2):", { "font-size": 13 });
      line(st, 54, 420, "LM-only 15  →  QA-GNN 40", { "font-size": 14, fill: C.ink, "font-weight": 700 });
      line(st, 54, 444, "prior LM+KG models barely fix it", { "font-size": 13, fill: C.dim });

      return {
        update: function (t) {
          var wl = win(t, 0.02, 0.16);
          lm.setAttribute("opacity", wl);
          eG.setAttribute("opacity", win(t, 0.2, 0.4));
          for (var j = 0; j < nG.length; j++) {
            var w = win(t, 0.24 + j * 0.05, 0.38 + j * 0.05);
            nG[j].setAttribute("opacity", w);
          }
          st.setAttribute("opacity", win(t, 0.66, 0.84));
        }
      };
    });

  /* ============ scene 2: relevance scoring ============ */
  step("Step 2 — relevance scoring (Eq. 1): the LM scores each KG node conditioned on the QA context; off-topic nodes fade, top-200 kept.",
    "ρv = fhead(fenc([text(z); text(v)])) — LM scores each entity text given QA context; keep top-200 of >400 nodes.",
    function (g) {
      head(g, "2 · KG node relevance scoring (§3.2)");

      var zc = card(g, 40, 176, 340, 96, "QA context z", C.purple);
      line(zc, 54, 224, "question + answer choice text", { "font-size": 13, fill: C.ink });
      line(zc, 54, 246, "“…likely to go through a ___”", { "font-size": 13, fill: C.dim });

      var eq = card(g, 420, 176, 500, 96, "relevance score (Eq. 1)", C.teal);
      line(eq, 434, 224, "ρv = fhead( fenc( [text(z); text(v)] ) )", { "font-size": 15, fill: C.ink, "font-weight": 700 });
      line(eq, 434, 248, "probability the LM assigns to the entity after z", { "font-size": 13 });

      TX(g, 40, 306, "same subgraph as scene 1, now shaded by ρv", { fill: C.sub, "font-size": 14 });
      var rows = [
        ["security", 0.9, 1, "relevant"], ["travel", 0.72, 1, "relevant"],
        ["door", 0.55, 1, "relevant"], ["bank", 0.4, 1, "relevant"],
        ["river bank", 0.14, 0, "off-topic"], ["holiday", 0.08, 0, "off-topic"]
      ];
      var bars = [];
      for (var i = 0; i < rows.length; i++) {
        var r = rows[i], y = 322 + i * 26;
        var grp = S("g", { opacity: 0 }, g);
        TX(grp, 40, y + 14, r[0], { fill: r[2] ? C.ink : C.dim, "font-size": 14, "font-weight": r[2] ? 700 : 400 });
        S("rect", { x: 170, y: y, width: 300, height: 16, rx: 4, fill: "#161d26", stroke: C.line }, grp);
        var fill = S("rect", { x: 170, y: y, width: 0, height: 16, rx: 4,
          fill: r[2] ? C.teal : C.red, opacity: r[2] ? 0.9 : 0.55 }, grp);
        TX(grp, 484, y + 14, r[3], { fill: r[2] ? C.teal : C.red, "font-size": 13, "font-weight": 700 });
        bars.push({ g: grp, fill: fill, w: r[1] * 300 });
      }
      var pr = card(g, 560, 322, 360, 96, "pruning", C.orange);
      line(pr, 574, 370, "3-hop ConceptNet: |Vsub| > 400 on average", { "font-size": 13 });
      line(pr, 574, 392, "keep top-200 by ρv → cleaner graph", { "font-size": 13, fill: C.ink });
      line(pr, 574, 414, "ablation: no scoring 75.56 vs 76.54", { "font-size": 13, fill: C.dim });

      return {
        update: function (t) {
          var wz = win(t, 0.02, 0.14);
          zc.setAttribute("opacity", wz);
          var we = win(t, 0.14, 0.28);
          eq.setAttribute("opacity", we);
          for (var i = 0; i < bars.length; i++) {
            var w = win(t, 0.3 + i * 0.07, 0.42 + i * 0.07);
            bars[i].g.setAttribute("opacity", w);
            bars[i].fill.setAttribute("width", bars[i].w * w);
          }
          pr.setAttribute("opacity", win(t, 0.76, 0.9));
        }
      };
    });

  /* ============ scene 3: the QA context joins the graph ============ */
  step("Step 3 — the QA context z joins the pruned subgraph as a node, initialized by the LM embedding and wired to the question entities.",
    "Figure 4: elevator / basement (Q) → building (O) → office building (A) — the right answer via the graph.",
    function (g) {
      head(g, "3 · The QA context joins the working graph");

      /* edges first (under nodes) */
      var eZE = arrow(g, 128, 286, 253, 226, C.purple);
      var eZB = arrow(g, 128, 314, 253, 374, C.purple);
      var eEB = arrow(g, 288, 226, 412, 290, C.blue);
      var eBB = arrow(g, 288, 374, 412, 310, C.blue);
      var eBA = arrow(g, 444, 288, 549, 210, C.orange);
      var edges = [eZE, eZB, eEB, eBB, eBA];
      for (var i = 0; i < edges.length; i++) edges[i].setAttribute("opacity", 0);

      var nz = node(g, 110, 300, 22, "#2a1f3d", C.purple, "z", C.purple);
      var nE = node(g, 270, 215, 17, "#16283c", C.blue, "elevator", C.blue);
      var nB = node(g, 270, 385, 17, "#16283c", C.blue, "basement", C.blue);
      var nO = node(g, 430, 300, 17, "#1a222c", C.grey, "building", C.dim);
      var nA = node(g, 565, 195, 19, "#3a2c14", C.orange, "office building", C.orange);

      var lg = card(g, 620, 176, 300, 140, "legend — Figure 4", C.dim);
      var legs = [
        [C.purple, "Z — QA context node"],
        [C.blue, "Q — question entities"],
        [C.orange, "A — answer candidates"],
        [C.grey, "O — other KG nodes"]
      ];
      for (var j = 0; j < legs.length; j++) {
        var ly = 224 + j * 22;
        S("circle", { cx: 640, cy: ly - 4, r: 5, fill: legs[j][0] }, lg);
        TX(lg, 654, ly, legs[j][1], { fill: C.sub, "font-size": 13 });
      }

      var nt = card(g, 620, 336, 300, 120, "z joins as a node", C.purple);
      line(nt, 634, 384, "z starts as the LM embedding", { "font-size": 13 });
      line(nt, 634, 404, "z\u1d38\u1d39 = f_enc(text(z))", { "font-size": 13, fill: C.ink });
      line(nt, 634, 428, "r_zq edges link z to question entities", { "font-size": 13 });

      return {
        update: function (t) {
          nz.setAttribute("opacity", win(t, 0.02, 0.14));
          var w1 = win(t, 0.16, 0.32);
          nE.setAttribute("opacity", w1); nB.setAttribute("opacity", w1);
          eZE.setAttribute("opacity", w1); eZB.setAttribute("opacity", w1);
          var w2 = win(t, 0.36, 0.5);
          nO.setAttribute("opacity", w2);
          eEB.setAttribute("opacity", w2); eBB.setAttribute("opacity", w2);
          var w3 = win(t, 0.54, 0.68);
          nA.setAttribute("opacity", w3); eBA.setAttribute("opacity", w3);
          lg.setAttribute("opacity", win(t, 0.7, 0.84));
          nt.setAttribute("opacity", win(t, 0.78, 0.92));
        }
      };
    });

  /* ============ scene 4: score-aware GNN ============ */
  step("Step 4 — five GNN layers pass score-aware, attention-weighted messages between LM and KG nodes; every update keeps a residual link.",
    "Ablations (IH test): removing z\u2013KG edges 76.5 \u2192 74.8; removing relevance scoring 76.54 \u2192 75.56; L = 5 layers works best.",
    function (g) {
      head(g, "4 · Five GNN layers with score-aware attention");

      var e1 = card(g, 40, 176, 430, 104, "node update (residual)", C.teal);
      TX(e1, 54, 228, "h(t+1) = f_n( \u03a3 \u03b1st \u00b7 mst ) + h(t)", { fill: C.ink, "font-size": 17, "font-weight": 700 });
      line(e1, 54, 256, "aggregate weighted messages, then add the old state back", { "font-size": 13 });

      var e2 = card(g, 40, 296, 430, 128, "score-aware attention", C.teal);
      TX(e2, 54, 346, "\u03b3st = q_s\u1d40 k_t / \u221aD    \u03b1st = softmax(\u03b3st)", { fill: C.ink, "font-size": 16, "font-weight": 700 });
      line(e2, 54, 372, "query and key come from the two endpoint states;", { "font-size": 13 });
      line(e2, 54, 392, "irrelevant neighbors get small attention weights.", { "font-size": 13 });

      var st = card(g, 520, 176, 400, 130, "GNN stack", C.blue);
      line(st, 534, 228, "L = 5 layers \u00b7 D = 200 \u00b7 dropout 0.2", { "font-size": 14, fill: C.ink });
      var chips = [];
      for (var i = 0; i < 5; i++) {
        var cx = 570 + i * 70;
        var cg = S("g", { opacity: 0 }, st);
        S("circle", { cx: cx, cy: 264, r: 14, fill: "#16283c", stroke: C.blue, "stroke-width": 2 }, cg);
        TX(cg, cx, 269, String(i + 1), { fill: C.blue, "font-size": 13, "font-weight": 700, "text-anchor": "middle" });
        if (i < 4) S("path", { d: "M" + (cx + 16) + " 264 L" + (cx + 52) + " 264", stroke: C.dim, "stroke-width": 2 }, cg);
        chips.push(cg);
      }

      var ab = card(g, 520, 326, 400, 140, "ablations — IH test", C.orange);
      line(ab, 534, 374, "\u2212 z\u2013KG edges:  76.5 \u2192 74.8", { "font-size": 13 });
      line(ab, 534, 396, "\u2212 relevance scoring:  76.54 \u2192 75.56", { "font-size": 13 });
      line(ab, 534, 418, "L = 5 beats shallower and deeper stacks", { "font-size": 13, fill: C.ink });

      return {
        update: function (t) {
          e1.setAttribute("opacity", win(t, 0.02, 0.18));
          e2.setAttribute("opacity", win(t, 0.2, 0.4));
          st.setAttribute("opacity", win(t, 0.44, 0.56));
          for (var i = 0; i < chips.length; i++) {
            chips[i].setAttribute("opacity", win(t, 0.52 + i * 0.045, 0.6 + i * 0.045));
          }
          ab.setAttribute("opacity", win(t, 0.78, 0.92));
        }
      };
    });

  /* ============ scene 5: readout ============ */
  step("Step 5 — the readout concatenates the untouched LM embedding, the GNN-updated QA-context state, and graph pooling; an MLP scores each answer.",
    "p(a|q) \u221d exp(MLP(z\u1d38\u1d39, z\u1d33\u1d3a\u1d3a, g)): graph reasoning augments the LM representation instead of replacing it.",
    function (g) {
      head(g, "5 · Readout: LM + GNN + graph evidence");

      var s1 = card(g, 40, 180, 300, 84, "z\u1d38\u1d39 — LM embedding", C.blue);
      line(s1, 54, 234, "original f_enc(text(z)), kept as-is", { "font-size": 13 });
      var s2 = card(g, 40, 280, 300, 84, "z\u1d33\u1d3a\u1d3a — GNN-updated node", C.teal);
      line(s2, 54, 334, "QA-context state after L = 5 layers", { "font-size": 13 });
      var s3 = card(g, 40, 380, 300, 84, "g — graph pooling", C.purple);
      line(s3, 54, 434, "pooled state of all graph nodes", { "font-size": 13 });

      var a1 = arrow(g, 340, 222, 414, 300, C.blue);
      var a2 = arrow(g, 340, 322, 414, 322, C.teal);
      var a3 = arrow(g, 340, 422, 414, 344, C.purple);
      var a4 = arrow(g, 640, 322, 694, 322, C.orange);
      var arrows = [a1, a2, a3, a4];
      for (var i = 0; i < arrows.length; i++) arrows[i].setAttribute("opacity", 0);

      var ml = card(g, 420, 280, 220, 84, "MLP", C.orange);
      line(ml, 434, 334, "MLP(z\u1d38\u1d39, z\u1d33\u1d3a\u1d3a, g)", { "font-size": 13, fill: C.ink });

      var out = card(g, 700, 270, 220, 104, "prediction", C.teal);
      line(out, 714, 318, "p(a|q) \u221d exp(MLP(\u00b7))", { "font-size": 14, fill: C.ink, "font-weight": 700 });
      line(out, 714, 344, "argmax \u2192 answer choice", { "font-size": 13 });

      return {
        update: function (t) {
          s1.setAttribute("opacity", win(t, 0.02, 0.14));
          s2.setAttribute("opacity", win(t, 0.16, 0.28));
          s3.setAttribute("opacity", win(t, 0.3, 0.42));
          var wa = win(t, 0.46, 0.6);
          a1.setAttribute("opacity", wa); a2.setAttribute("opacity", wa); a3.setAttribute("opacity", wa);
          ml.setAttribute("opacity", win(t, 0.56, 0.7));
          a4.setAttribute("opacity", win(t, 0.7, 0.8));
          out.setAttribute("opacity", win(t, 0.74, 0.88));
        }
      };
    });

  /* ============ scene 6: headline results ============ */
  step("Step 6 — joint LM + KG reasoning tops CommonsenseQA and finally fixes negation questions, where earlier LM+KG systems barely moved.",
    "CommonsenseQA IH test: QA-GNN 73.41 vs MHGRN 71.11 vs RoBERTa 68.69; negation questions +4.6 (54.2 \u2192 58.8).",
    function (g) {
      head(g, "6 · Headline: joint reasoning wins");

      var rows = [
        ["RoBERTa-large (no KG)", 68.69, C.grey],
        ["+ MHGRN", 71.11, C.blue],
        ["+ QA-GNN", 73.41, C.teal]
      ];
      var bars = [];
      for (var i = 0; i < rows.length; i++) {
        var r = rows[i], y = 190 + i * 52, w = r[1] / 75 * 300;
        TX(g, 40, y + 18, r[0], { fill: C.ink, "font-size": 14, "font-weight": i === 2 ? 700 : 400 });
        S("rect", { x: 240, y: y, width: 300, height: 26, rx: 5, fill: "#161d26", stroke: C.line }, g);
        var fill = S("rect", { x: 240, y: y, width: 0, height: 26, rx: 5, fill: r[2], opacity: 0.9 }, g);
        var val = TX(g, 240 + w + 10, y + 18, r[1].toFixed(2), { fill: r[2], "font-size": 14, "font-weight": 700, opacity: 0 });
        bars.push({ fill: fill, w: w, val: val });
      }

      var neg = card(g, 620, 180, 300, 178, "negation questions — IH test", C.red);
      line(neg, 634, 230, "RoBERTa-large   54.2", { "font-size": 14 });
      line(neg, 634, 258, "+ MHGRN   54.8  (+0.6)", { "font-size": 14 });
      line(neg, 634, 286, "+ QA-GNN   58.8  (+4.6)", { "font-size": 14, fill: C.ink, "font-weight": 700 });
      line(neg, 634, 322, "structured reasoning fixed", { "font-size": 13, fill: C.dim });

      var more = card(g, 40, 384, 880, 92, "also on the board", C.orange);
      line(more, 54, 434, "OpenBookQA (AristoRoBERTa): 78.40 \u2192 82.77 vs MHGRN 80.6 \u00b7 MedQA (SapBERT): 37.2 \u2192 38.0", { "font-size": 13 });
      line(more, 54, 458, "single-model leaderboard: RoBERTa + QA-GNN 76.1 vs MHGRN 75.4", { "font-size": 13 });

      return {
        update: function (t) {
          for (var i = 0; i < bars.length; i++) {
            var w = win(t, 0.05 + i * 0.12, 0.17 + i * 0.12);
            bars[i].fill.setAttribute("width", bars[i].w * w);
            bars[i].val.setAttribute("opacity", w);
          }
          neg.setAttribute("opacity", win(t, 0.55, 0.75));
          more.setAttribute("opacity", win(t, 0.78, 0.92));
        }
      };
    });

  /* ---------- mount ---------- */
  function mount(el) {
    if (el._pwaDestroy) { try { el._pwaDestroy(); } catch (e) {} }
    var root = document.createElement("div");
    root.style.background = C.bg;
    root.style.borderRadius = "14px";
    root.style.overflow = "hidden";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", role: "img" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    var defs = S("defs", null, svg);
    var mk = S("marker", { id: "qagnnArr", viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse" }, defs);
    S("path", { d: "M0 0 L10 5 L0 10 z", fill: C.dim }, mk);
    TX(svg, 40, 54, "QA-GNN: Reasoning with Language Models and Knowledge Graphs for Question Answering", { fill: C.ink, "font-size": 17, "font-weight": 800 });
    TX(svg, 40, 84, "Yasunaga \u00b7 Ren \u00b7 Bosselut \u00b7 Liang \u00b7 Leskovec \u2014 NAACL 2021 \u00b7 joint LM + KG reasoning for question answering", { "font-size": 15 });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { fill: C.dim, "font-size": 14 });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      var api = st.build(g);
      return { g: g, st: st, api: api };
    });

    var style = document.createElement("style");
    style.textContent =
      ".pwa-ctl{display:flex;align-items:center;gap:10px;padding:10px 14px;background:#11161d;border-top:1px solid " + C.line + ";font:14px/1.4 system-ui,sans-serif;color:" + C.sub + "}" +
      ".pwa-ctl button{min-height:44px;padding:8px 16px;border-radius:8px;border:1px solid " + C.line + ";background:#1a222c;color:" + C.ink + ";font-size:14px;cursor:pointer}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;border-color:#3b82f6;color:#fff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;border-color:#2dd4bf;color:#04211a}" +
      ".pwa-ctl .pwa-cap{flex:1 1 240px;min-width:0}" +
      ".pwa-ctl .pwa-ind{white-space:nowrap;color:" + C.dim + "}";
    document.head.appendChild(style);
    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    bar.innerHTML =
      '<button class="pwa-nav" type="button">◀ Prev</button>' +
      '<button class="pwa-play" type="button">Pause</button>' +
      '<button class="pwa-nav" type="button">Next ▶</button>' +
      '<div class="pwa-cap"></div><div class="pwa-ind"></div>';
    root.appendChild(bar);
    var bPrev = bar.children[0], bPlay = bar.children[1], bNext = bar.children[2];
    var capTx = bar.querySelector(".pwa-cap"), indTx = bar.querySelector(".pwa-ind");

    var qs = new URLSearchParams(location.search);
    var q = parseInt(qs.get("step"), 10);
    var idx = (!isNaN(q) && q >= 1 && q <= scenes.length) ? q - 1 : 0;
    var t = 1, playing = false, last = 0, raf = 0;
    if (!isNaN(q)) playing = false;
    else if (!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches)) playing = true;

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? null : "none");
      var sc = scenes[idx];
      sc.api.update(clamp(t, 0, 1));
      footerTx.textContent = sc.st.footer;
      capTx.textContent = sc.st.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
    }
    function tick(ts) {
      raf = requestAnimationFrame(tick);
      if (!last) last = ts;
      var dt = ts - last; last = ts;
      if (!playing) return;
      t += dt / DUR;
      if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      render();
    }
    bPlay.addEventListener("click", function () {
      playing = !playing; last = 0;
      bPlay.textContent = playing ? "Pause" : "Play";
    });
    bPrev.addEventListener("click", function () { idx = (idx - 1 + scenes.length) % scenes.length; t = 1; render(); });
    bNext.addEventListener("click", function () { idx = (idx + 1) % scenes.length; t = 1; render(); });

    render();
    raf = requestAnimationFrame(tick);

    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      if (style.parentNode) style.parentNode.removeChild(style);
      if (root.parentNode) root.parentNode.removeChild(root);
      el._pwaDestroy = null;
    };
  }

  window.PaperAnim = { mount: mount };
})();