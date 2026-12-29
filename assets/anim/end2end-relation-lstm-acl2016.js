/* assets/anim/end2end-relation-lstm-acl2016.js — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/glove-emnlp2014.js.
 * Usage: <script src="assets/anim/end2end-relation-lstm-acl2016.js"></script>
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

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", gray: "#3d4956"
  };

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
  function panel(g, x, y, w, h, col) {
    return S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: "none", stroke: col || C.line, "stroke-width": 1.5 }, g);
  }
  function bar(g, x, y, w0, h, col) {
    return S("rect", { x: x, y: y, width: 0, height: h, rx: 4, fill: col }, g);
  }
  function fade(el, t01) { el.setAttribute("opacity", String(clamp(t01, 0, 1))); }

  var SENT = ["In", "1909", ",", "Sidney", "Yates", "was", "born", "in", "Chicago", "."];

  /* ============ scene 1 — one sentence, one parse ============ */
  step("Step 1 — embed and parse: every word gets a 200-d word2vec vector (Wikipedia), and a frozen Stanford neural parser draws the dependency tree. Nothing here is learned by the model itself.",
    "Miwa & Bansal, ACL 2016 · arXiv 1601.00770 · \"In 1909, Sidney Yates was born in Chicago.\"",
    function (g) {
      var y = 300, xs = [], wBoxes = [], arcs = [];
      var widths = [46, 62, 30, 88, 74, 56, 66, 34, 100, 30];
      var x = 60;
      for (var i = 0; i < SENT.length; i++) {
        var w = widths[i];
        var b = S("rect", { x: x, y: y, width: w, height: 44, rx: 8, fill: "#151c25", stroke: C.line, "stroke-width": 1.5 }, g);
        var t = TX(g, x + w / 2, y + 28, SENT[i], { "text-anchor": "middle", fill: C.ink, "font-size": 18, "font-weight": 600 });
        xs.push(x + w / 2); wBoxes.push([b, t]);
        x += w + 26;
      }
      TX(g, 480, 400, "word2vec embeddings, 200-d, fine-tuned during training", { "text-anchor": "middle", "font-size": 15, fill: C.dim });
      function depArc(i, j, label, col, h) {
        var x1 = xs[i], x2 = xs[j], mid = (x1 + x2) / 2, top = y - h;
        var pth = S("path", {
          d: "M " + x1 + " " + (y - 4) + " Q " + mid + " " + (top - 26) + " " + x2 + " " + (y - 4),
          fill: "none", stroke: col, "stroke-width": 2
        }, g);
        var lb = TX(g, mid, top - 30, label, { "text-anchor": "middle", "font-size": 14, fill: col });
        arcs.push([pth, lb]);
      }
      depArc(6, 4, "nsubjpass", C.orange, 90);
      depArc(6, 7, "prep", C.teal, 60);
      depArc(7, 8, "pobj", C.blue, 46);
      var entP = panel(g, xs[3] - 62, y - 8, 190, 60, C.teal);
      var entL = panel(g, xs[8] - 58, y - 8, 168, 60, C.blue);
      var eTx1 = TX(g, xs[3] + 28, y + 78, "entity: Sidney Yates (PER)", { "text-anchor": "middle", "font-size": 15, fill: C.teal });
      var eTx2 = TX(g, xs[8] + 22, y + 78, "entity: Chicago (LOC)", { "text-anchor": "middle", "font-size": 15, fill: C.blue });
      fade(entP, 0); fade(entL, 0); fade(eTx1, 0); fade(eTx2, 0);
      return {
        update: function (t) {
          for (var i = 0; i < wBoxes.length; i++) fade(wBoxes[i][0], (t * 10 - i * 0.6) * 2);
          var a = (t - 0.45) / 0.25;
          for (var k = 0; k < arcs.length; k++) fade(arcs[k][0], a * 2 - k * 0.5), fade(arcs[k][1], a * 2 - k * 0.5);
          var e = ease((t - 0.8) / 0.2);
          fade(entP, e); fade(entL, e); fade(eTx1, e); fade(eTx2, e);
        }
      };
    });

  /* ============ scene 2 — greedy entity head ============ */
  step("Step 2 — a bidirectional LSTM reads left-to-right and right-to-left; a small entity head turns each state into a BILOU tag, fed by the previous tag so decoding commits greedily, left to right.",
    "Tags: B-PER, L-PER over Sidney Yates · B-LOC, L-LOC over Chicago (BILOU chunk scheme)",
    function (g) {
      var y = 330, xs = [], w = 78;
      for (var i = 0; i < SENT.length; i++) {
        var x = 40 + i * (w + 12);
        xs.push(x + w / 2);
        S("rect", { x: x, y: y, width: w, height: 40, rx: 8, fill: "#151c25", stroke: C.line, "stroke-width": 1.5 }, g);
        TX(g, x + w / 2, y + 26, SENT[i], { "text-anchor": "middle", fill: C.ink, "font-size": 16 });
      }
      /* bidirectional arrows */
      arrow(g, 70, 268, 880, 268, C.blue);
      TX(g, 475, 258, "left → right LSTM", { "text-anchor": "middle", "font-size": 14, fill: C.blue });
      arrow(g, 880, 292, 70, 292, C.teal);
      TX(g, 475, 312, "right → left LSTM", { "text-anchor": "middle", "font-size": 14, fill: C.teal });
      /* state boxes */
      var states = [];
      for (var j = 0; j < SENT.length; j++) {
        var sq = S("rect", { x: xs[j] - 16, y: 386, width: 32, height: 22, rx: 4, fill: C.gray }, g);
        states.push(sq);
      }
      TX(g, 480, 436, "sequence states s_t (100-d, stacked)", { "text-anchor": "middle", "font-size": 14, fill: C.dim });
      /* entity tags appear greedily */
      var tags = [[3, "B-PER", C.teal], [4, "L-PER", C.teal], [7, "B-LOC", C.blue], [8, "L-LOC", C.blue]];
      var tagEls = [];
      for (var k = 0; k < tags.length; k++) {
        var tx = TX(g, xs[tags[k][0]], 168, tags[k][1], { "text-anchor": "middle", "font-size": 17, "font-weight": 700, fill: tags[k][2] });
        arrow(g, xs[tags[k][0]], 178, xs[tags[k][0]], 380, tags[k][2], "3 4");
        tagEls.push(tx);
      }
      TX(g, 480, 130, "entity head: softmax over BILOU tags", { "text-anchor": "middle", "font-size": 15, fill: C.sub });
      var fb = arrow(g, xs[4] + 30, 200, xs[7] - 34, 200, C.orange, "5 4");
      var fbTx = TX(g, (xs[4] + xs[7]) / 2, 192, "previous entity-label embedding feeds the next word", { "text-anchor": "middle", "font-size": 13, fill: C.orange });
      fade(fb[0], 0); fade(fb[1], 0); fade(fbTx, 0);
      return {
        update: function (t) {
          for (var i = 0; i < states.length; i++) fade(states[i], (t * 5 - i * 0.3) * 2);
          for (var k = 0; k < tagEls.length; k++) fade(tagEls[k], (t - 0.25 - k * 0.16) * 6);
          var f = ease((t - 0.85) / 0.15);
          fade(fb[0], f); fade(fb[1], f); fade(fbTx, f);
        }
      };
    });

  /* ============ scene 3 — shortest dependency path ============ */
  step("Step 3 — take each entity pair and keep only the shortest path between them in the dependency tree (the SPTree variant): Yates – was – born – in – Chicago.",
    "Any tree beats no tree; which tree you pick barely matters (relation F1 0.492–0.521 on ACE05 dev)",
    function (g) {
      /* tree nodes along the path */
      var nodes = ["Yates", "was", "born", "in", "Chicago"];
      var edges = ["nsubjpass", "auxpass", "prep", "pobj"];
      var cols = [C.teal, C.gray, C.teal, C.blue];
      var xs = [110, 290, 470, 650, 840], y = 260;
      var nEls = [], eEls = [];
      for (var i = 0; i < nodes.length; i++) {
        var b = S("rect", { x: xs[i] - 58, y: y - 26, width: 116, height: 52, rx: 10, fill: "#151c25", stroke: C.line, "stroke-width": 1.5 }, g);
        var t = TX(g, xs[i], y + 7, nodes[i], { "text-anchor": "middle", fill: C.ink, "font-size": 18, "font-weight": 600 });
        nEls.push([b, t]);
      }
      for (var j = 0; j < edges.length; j++) {
        var a = arrow(g, xs[j] + 58, y, xs[j + 1] - 62, y, cols[j]);
        var lb = TX(g, (xs[j] + xs[j + 1]) / 2, y - 14, edges[j], { "text-anchor": "middle", "font-size": 14, fill: cols[j] });
        eEls.push([a[0], a[1], lb]);
      }
      /* entity pair callout */
      var pair = TX(g, 480, 160, "entity pair:  (Yates , Chicago)", { "text-anchor": "middle", "font-size": 22, "font-weight": 700, fill: C.ink });
      var note = TX(g, 480, 340, "drop everything else in the sentence — one tree per pair, read by a tree-LSTM", { "text-anchor": "middle", "font-size": 15, fill: C.sub });
      var best = TX(g, 480, 400, "SPTree 0.518  ·  SubTree 0.515  ·  FullTree 0.521  ·  Child-Sum 0.506  ·  no tree (SPSeq) 0.511", { "text-anchor": "middle", "font-size": 14, fill: C.dim });
      fade(note, 0); fade(best, 0);
      return {
        update: function (t) {
          for (var i = 0; i < nEls.length; i++) fade(nEls[i][0], (t * 6 - i * 0.5) * 2), fade(nEls[i][1], (t * 6 - i * 0.5) * 2);
          for (var j = 0; j < eEls.length; j++) {
            var f = (t - 0.3 - j * 0.12) * 5;
            fade(eEls[j][0], f); fade(eEls[j][1], f); fade(eEls[j][2], f);
          }
          fade(note, (t - 0.7) * 4);
          fade(best, (t - 0.82) * 6);
          fade(pair, t * 3);
        }
      };
    });

  /* ============ scene 4 — typed tree-LSTM → relation ============ */
  step("Step 4 — a bidirectional tree-LSTM reads the path bottom-up and top-down; every child edge type gets its own weight matrix U_m, so the model learns how syntax feeds the relation decision.",
    "Relation vector d_p = [ up-state(Yates) ; down-state(born) ; down-state(in) ] → softmax → PHYS",
    function (g) {
      var y = 240;
      /* path: Yates - was - born - in - Chicago, born is root (center) */
      var nodes = [[130, "Yates", C.teal], [300, "was", C.blue], [480, "born", C.orange], [660, "in", C.blue], [830, "Chicago", C.blue]];
      var nEls = [];
      for (var i = 0; i < nodes.length; i++) {
        var c = S("circle", { cx: nodes[i][0], cy: y, r: 34, fill: "#151c25", stroke: nodes[i][2], "stroke-width": 2 }, g);
        var t = TX(g, nodes[i][0], y + 6, nodes[i][1], { "text-anchor": "middle", fill: C.ink, "font-size": 15, "font-weight": 600 });
        nEls.push([c, t]);
      }
      var edges = [[0, 1, "nsubjpass", C.teal], [1, 2, "auxpass", C.blue], [2, 3, "prep", C.orange], [3, 4, "pobj", C.blue]];
      var eEls = [];
      for (var j = 0; j < edges.length; j++) {
        var e = edges[j];
        var up = arrow(g, nodes[e[0]][0] + 30, y - 12, nodes[e[1]][0] - 34, y - 12, C.teal);
        var dn = arrow(g, nodes[e[1]][0] - 34, y + 12, nodes[e[0]][0] + 30, y + 12, C.blue);
        var lb = TX(g, (nodes[e[0]][0] + nodes[e[1]][0]) / 2, y - 46, e[2], { "text-anchor": "middle", "font-size": 13, fill: e[3] });
        eEls.push([up[0], up[1], dn[0], dn[1], lb]);
      }
      var lgt = TX(g, 480, 150, "teal = bottom-up pass   blue = top-down pass", { "text-anchor": "middle", "font-size": 15, fill: C.sub });
      var typed = TX(g, 480, 340, "input gate:  i_t = σ( W^i x_t + Σ_l  U_{m(l)}^i h_{tl} + b^i )   — one U per edge type", { "text-anchor": "middle", "font-size": 16, fill: C.ink });
      var dp = TX(g, 480, 384, "d_p = [ ↑h̄(Yates) ; ↓h̄(born) ; ↓h̄(in) ]", { "text-anchor": "middle", "font-size": 16, fill: C.teal });
      var out = S("g", {}, g);
      panel(out, 380, 412, 200, 54, C.teal);
      TX(out, 480, 446, "PHYS", { "text-anchor": "middle", "font-size": 22, "font-weight": 800, fill: C.teal });
      TX(out, 480, 490, "relation classifier on d_p (100-d hidden layer)", { "text-anchor": "middle", "font-size": 13, fill: C.dim });
      fade(typed, 0); fade(dp, 0); fade(out, 0);
      return {
        update: function (t) {
          for (var i = 0; i < nEls.length; i++) fade(nEls[i][0], (t * 6 - i * 0.4) * 2), fade(nEls[i][1], (t * 6 - i * 0.4) * 2);
          for (var j = 0; j < eEls.length; j++) {
            var f = (t - 0.3 - j * 0.1) * 5;
            fade(eEls[j][0], f); fade(eEls[j][1], f); fade(eEls[j][2], f); fade(eEls[j][3], f); fade(eEls[j][4], f);
          }
          fade(lgt, (t - 0.55) * 4);
          fade(typed, (t - 0.62) * 4);
          fade(dp, (t - 0.72) * 5);
          fade(out, (t - 0.82) * 6);
        }
      };
    });

  /* ============ scene 5 — training levers (ablation, ACE05 dev) ============ */
  step("Step 5 — train in stages: first a neural tagger pretrains the word vectors and the shared LSTM, then scheduled sampling replaces gold tags with the model's own predictions, decaying over epochs.",
    "ACE05 dev, relation F1 — remove entity pretraining and the model loses 2.6 points (p < 0.05)",
    function (g) {
      var rows = [
        ["Full model", 0.518, C.teal],
        ["− entity pretraining", 0.492, C.red],
        ["− scheduled sampling", 0.505, C.orange],
        ["− label embedding", 0.505, C.orange],
        ["− shared LSTM", 0.510, C.orange]
      ];
      var x0 = 320, maxW = 540, bh = 42, gap = 18, y0 = 150;
      var scale = function (v) { return (v - 0.45) / (0.53 - 0.45) * maxW; };
      var bars = [], vals = [];
      TX(g, x0 - 20, 130, "ACE05 dev — relation F1", { "text-anchor": "end", "font-size": 15, fill: C.dim });
      for (var i = 0; i < rows.length; i++) {
        var y = y0 + i * (bh + gap);
        TX(g, x0 - 20, y + 28, rows[i][0], { "text-anchor": "end", "font-size": 16, fill: C.sub });
        var b = bar(g, x0, y, scale(rows[i][1]), bh, rows[i][2]);
        var v = TX(g, x0 + scale(rows[i][1]) + 12, y + 28, rows[i][1].toFixed(3) + (i === 1 ? "  *" : ""), { "font-size": 17, "font-weight": 700, fill: rows[i][2] });
        bars.push(b); vals.push(v);
      }
      var sched = TX(g, 620, 470, "scheduled sampling:  ε_i = k / (k + e^{i/k})   — gold-tag injection decays across epochs", { "text-anchor": "middle", "font-size": 15, fill: C.sub });
      fade(sched, 0);
      return {
        update: function (t) {
          for (var i = 0; i < bars.length; i++) {
            var f = ease((t - i * 0.1) / 0.3);
            bars[i].setAttribute("width", String(scale(rows[i][1]) * f));
            fade(vals[i], (t - 0.25 - i * 0.1) * 4);
          }
          fade(sched, (t - 0.75) * 5);
        }
      };
    });

  /* ============ scene 6 — headline: ACE05 test results ============ */
  step("Step 6 — on the ACE 2005 joint task the end-to-end model cuts relation error by 12.1% relative (F1 0.495 → 0.556), almost all of it from recall: 0.398 → 0.540.",
    "Miwa & Bansal, ACL 2016 · Table 1 · ACE05 test set · entity F1 0.808 → 0.834",
    function (g) {
      var x0 = 170, maxW = 460, y = 0;
      TX(g, 400, 118, "Relation F1 (ACE05 test)", { "text-anchor": "middle", "font-size": 16, fill: C.sub });
      var groups = [
        ["Li & Ji 2014", 0.495, C.gray, 132],
        ["Ours", 0.556, C.teal, 190]
      ];
      var bars = [], vals = [];
      for (var i = 0; i < groups.length; i++) {
        var w = groups[i][1] / 0.6 * maxW;
        var b = bar(g, x0, groups[i][3], w, 46, groups[i][2]);
        var v = TX(g, x0 + w + 12, groups[i][3] + 31, groups[i][1].toFixed(3), { "font-size": 20, "font-weight": 800, fill: groups[i][2] === C.gray ? C.sub : C.teal });
        var lb = TX(g, 150, groups[i][3] + 30, groups[i][0], { "text-anchor": "end", "font-size": 16, fill: C.sub });
        bars.push(b); vals.push(v); vals.push(lb);
      }
      TX(g, 400, 260, "Entity F1 (ACE05 test)", { "text-anchor": "middle", "font-size": 16, fill: C.sub });
      var ent = [["Li & Ji 2014", 0.808, C.gray, 274], ["Ours", 0.834, C.blue, 332]];
      for (var j = 0; j < ent.length; j++) {
        var we = (ent[j][1] - 0.7) / 0.2 * maxW;
        bars.push(bar(g, x0, ent[j][3], we, 46, ent[j][2]));
        vals.push(TX(g, x0 + we + 12, ent[j][3] + 31, ent[j][1].toFixed(3), { "font-size": 20, "font-weight": 800, fill: ent[j][2] === C.gray ? C.sub : C.blue }));
        vals.push(TX(g, 150, ent[j][3] + 30, ent[j][0], { "text-anchor": "end", "font-size": 16, fill: C.sub }));
      }
      var recall = TX(g, 480, 452, "relation recall  0.398 → 0.540   — the syntax-aware tree is what finds the missing links", { "text-anchor": "middle", "font-size": 17, fill: C.ink });
      var hl = TX(g, 480, 486, "12.1% relative error reduction on ACE05  ·  5.7% on ACE04", { "text-anchor": "middle", "font-size": 16, "font-weight": 700, fill: C.teal });
      fade(recall, 0); fade(hl, 0);
      /* capture target widths (bar() starts at width 0, so use the spec arrays) */
      var targets = [groups[0][1] / 0.6 * maxW, groups[1][1] / 0.6 * maxW,
        (ent[0][1] - 0.7) / 0.2 * maxW, (ent[1][1] - 0.7) / 0.2 * maxW];
      return {
        update: function (t) {
          for (var k = 0; k < bars.length; k++) {
            bars[k].setAttribute("width", String(targets[k] * ease((t - k * 0.08) / 0.3)));
          }
          for (var q = 0; q < vals.length; q++) fade(vals[q], (t - 0.35) * 4);
          fade(recall, (t - 0.6) * 4);
          fade(hl, (t - 0.75) * 5);
        }
      };
    });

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
    TX(svg, 40, 54, "END-TO-END NER + RELATIONS, ONE NETWORK", { "font-size": 30, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "A bidirectional LSTM tags entities; a typed tree-LSTM over the shortest dependency path classifies the relations", { "font-size": 17, fill: C.sub });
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