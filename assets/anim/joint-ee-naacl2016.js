/* joint-ee-naacl2016: Joint Event Extraction via Recurrent Neural Networks
 * (Nguyen, Cho, Grishman — NAACL 2016) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/joint-ee-naacl2016.js"></script>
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

  /* ---------- palette (same family as the site's other anims) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#c084fc", yellow: "#facc15"
  };

  /* ---------- shared pieces ---------- */
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* fade-list helper: items [[el, t0, t1], ...] -> update(t) */
  function fades(items) {
    return function (t) {
      for (var i = 0; i < items.length; i++) {
        var it = items[i];
        it[0].setAttribute("opacity", clamp((t - it[1]) / (it[2] - it[1]), 0, 1));
      }
    };
  }

  function chip(parent, x, y, w, h, label, fill, stroke, txFill, fs) {
    var b = S("rect", { x: x, y: y, width: w, height: h, rx: 5, fill: fill, stroke: stroke, "stroke-width": 1.2 }, parent);
    var t = TX(parent, x + w / 2, y + h / 2 + (fs || 13) * 0.35, label, {
      "font-size": fs || 13, fill: txFill || C.ink, "text-anchor": "middle", "font-weight": 600
    });
    return { box: b, tx: t };
  }
  function arrow(parent, x1, y1, x2, y2, color) {
    return S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": 1.6, "marker-end": "url(#mArr)" }, parent);
  }
  function box(parent, x, y, w, h, label, sub, stroke) {
    var g = S("g", {}, parent);
    S("rect", { x: x, y: y, width: w, height: h, rx: 9, fill: "#141b23", stroke: stroke || C.line, "stroke-width": 1.4 }, g);
    TX(g, x + w / 2, y + 24, label, { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    if (sub) TX(g, x + w / 2, y + 44, sub, { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
    return g;
  }

  /* growing vertical bar helper: bars [{x,w,yBase,val,vMin,vMax,fill,t0}] */
  function growBars(parent, bars, labelFs) {
    var items = [];
    for (var i = 0; i < bars.length; i++) {
      var b = bars[i];
      var hMax = b.yBase - 120;
      var h = (b.val - b.vMin) / (b.vMax - b.vMin) * hMax;
      b.rect = S("rect", { x: b.x, y: b.yBase, width: b.w, height: 0, rx: 3, fill: b.fill }, parent);
      b.hMax = h; b.hBase = b.yBase;
      var ly = b.yBase + 20;
      if (b.sub) { TX(parent, b.x + b.w / 2, ly, b.sub, { "font-size": labelFs || 12, fill: C.sub, "text-anchor": "middle" }); ly += 16; }
      b.vt = TX(parent, b.x + b.w / 2, b.yBase - h - 8, b.val.toFixed(1), { "font-size": 13, "font-weight": 700, fill: b.fill, "text-anchor": "middle" });
      items.push(b);
    }
    return {
      bars: items,
      update: function (t) {
        for (var i = 0; i < items.length; i++) {
          var b = items[i];
          var p = ease((t - b.t0) / 0.12);
          var h = b.hMax * p;
          b.rect.setAttribute("height", h);
          b.rect.setAttribute("y", b.hBase - h);
          b.vt.setAttribute("y", b.hBase - h - 8);
          b.vt.setAttribute("opacity", p);
        }
      }
    };
  }

  var TOK = ["a", "man", "died", "when", "a", "tank", "fired", "in", "Baghdad"];
  function tokenRow(parent, y, activeIdx) {
    var cells = [], x = 42;
    for (var i = 0; i < TOK.length; i++) {
      var stroke = C.line, txFill = C.sub;
      if (TOK[i] === "man") { stroke = C.purple; txFill = C.purple; }
      if (TOK[i] === "Baghdad") { stroke = C.red; txFill = C.red; }
      if (TOK[i] === "died") { stroke = C.teal; txFill = C.teal; }
      if (TOK[i] === "fired") { stroke = C.orange; txFill = C.orange; }
      if (i === activeIdx) { stroke = C.yellow; txFill = C.yellow; }
      cells.push(chip(parent, x, y, 92, 34, TOK[i], "#141b23", stroke, txFill, 14));
      x += 98;
    }
    return cells;
  }

  /* ============ scene 1 — the task: triggers + roles on one sentence ============ */
  step("The task, from the paper's own example: in \"a man died when a tank fired in Baghdad\", entity mentions (man, Baghdad — heads given) are known. The model must decide, per token, one of 33 event subtypes or Other, and, per mention, one of 36 roles or Other — all jointly, in one pass.",
    "ACE: 8 event types, 33 subtypes, 36 roles total",
    function (g) {
      var items = [];
      TX(g, 40, 120, "\"a man died when a tank fired in Baghdad\"", { "font-size": 17, "font-style": "italic", fill: C.ink });
      var cells = tokenRow(g, 140);
      for (var i = 0; i < cells.length; i++) items.push([cells[i].box, 0.05 + i * 0.03, 0.12 + i * 0.03]);
      var lg = S("g", {}, g);
      TX(lg, 60, 235, "Entity mentions (given as input):", { "font-size": 15, "font-weight": 700, fill: C.ink });
      var l1 = chip(lg, 60, 250, 90, 30, "man", "#141b23", C.purple, C.purple, 13);
      var l2 = chip(lg, 165, 250, 110, 30, "Baghdad", "#141b23", C.red, C.red, 13);
      TX(lg, 300, 270, "each gets an entity-type embedding + BIO label at its head", { "font-size": 13, fill: C.sub });
      var c1 = box(lg, 60, 310, 380, 130, "Per-token decision", "trigger head", C.teal);
      TX(lg, 250, 370, "every token i picks", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle" });
      TX(lg, 250, 396, "t_i \u2208 33 subtypes  \u222A  {Other}", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      TX(lg, 250, 420, "\u201Cdied\u201D \u2192 Die   \u00B7   \u201Cfired\u201D \u2192 Attack", { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
      var c2 = box(lg, 480, 310, 380, 130, "Per-mention decision", "argument head", C.orange);
      TX(lg, 670, 370, "every mention e_j picks a role for its trigger:", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle" });
      TX(lg, 670, 396, "a_ij \u2208 36 roles  \u222A  {Other}", { "font-size": 15, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
      TX(lg, 670, 420, "man \u2192 Victim(Die)   \u00B7   Baghdad \u2192 Place(Die)", { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
      items.push([c1, 0.5, 0.62], [c2, 0.62, 0.74]);
      var punch = TX(g, 480, 478, "Triggers and roles are coupled: knowing \u201Cdied\u201D fired changes which roles are plausible.", { "font-size": 15, "font-weight": 800, fill: C.yellow, "text-anchor": "middle" });
      items.push([punch, 0.8, 0.92]);
      return { update: fades(items) };
    });

  /* ============ scene 2 — one encoding: embeddings + BiRNN ============ */
  step("Every token gets one input vector x_i: a 300-d pre-trained word embedding (Gigaword, C-CBOW), a 50-d entity-type embedding (randomly initialized, from the BIO labels of mention heads), and a binary dependency-relation vector. No position features. A BiRNN of GRU units, 300 per direction, reads the sentence once and produces the state h_i that every head uses.",
    "x_i = [word emb 300 | entity-type emb 50 | dep-rel]  \u2192  h_i = [\u03B1_i ; \u03B1′_i], 300+300",
    function (g) {
      var items = [];
      TX(g, 40, 120, "Token i = \u201Cdied\u201D (position 3):", { "font-size": 15, fill: C.sub });
      var parts = [
        { y: 150, h: 96, fill: C.blue, lab: "word embedding w_i", sub: "300-d, pre-trained (C-CBOW)" },
        { y: 254, h: 44, fill: C.purple, lab: "entity-type embedding", sub: "50-d, random init (BIO)" },
        { y: 306, h: 44, fill: C.teal, lab: "dependency relations", sub: "binary" }
      ];
      for (var i = 0; i < parts.length; i++) {
        var p = parts[i];
        var r = S("rect", { x: 60, y: p.y, width: 260, height: p.h, rx: 6, fill: "#141b23", stroke: p.fill, "stroke-width": 1.6 }, g);
        TX(g, 190, p.y + p.h / 2 - 2, p.lab, { "font-size": 14, "font-weight": 700, fill: p.fill, "text-anchor": "middle" });
        TX(g, 190, p.y + p.h / 2 + 16, p.sub, { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
        items.push([r, 0.05 + i * 0.1, 0.15 + i * 0.1]);
      }
      var brace = TX(g, 340, 250, "\u2192 x_i", { "font-size": 18, "font-weight": 800, fill: C.ink });
      items.push([brace, 0.35, 0.45]);
      var fwd = box(g, 420, 150, 200, 90, "forward GRU", "300 units \u2192 \u03B1_i", C.blue);
      var bwd = box(g, 420, 270, 200, 90, "backward GRU", "300 units \u2192 \u03B1′_i", C.purple);
      items.push([fwd, 0.45, 0.55], [bwd, 0.52, 0.62]);
      var ar1 = arrow(g, 355, 240, 412, 195, C.dim);
      var ar2 = arrow(g, 355, 260, 412, 315, C.dim);
      items.push([ar1, 0.5, 0.58], [ar2, 0.55, 0.63]);
      var hbox = box(g, 700, 205, 190, 100, "h_i", "[\u03B1_i ; \u03B1′_i]  = 600-d", C.yellow);
      var ar3 = arrow(g, 625, 195, 692, 235, C.dim);
      var ar4 = arrow(g, 625, 315, 692, 285, C.dim);
      items.push([hbox, 0.62, 0.72], [ar3, 0.66, 0.74], [ar4, 0.68, 0.76]);
      var note = TX(g, 480, 430, "One BiRNN pass for the whole sentence \u2014 the same h_i feeds the trigger head and every argument head.", { "font-size": 14.5, fill: C.sub, "text-anchor": "middle" });
      items.push([note, 0.78, 0.9]);
      return { update: fades(items) };
    });

  /* ============ scene 3 — the joint prediction loop at token i ============ */
  step("At each token the model fires two heads. Trigger head: h_i + the local window (d = 2 tokens each side) + memory G^trg_{i-1} \u2192 feed-forward (hidden 600) \u2192 softmax over 33 subtypes + Other. Argument head (only for non-Other tokens): per mention, h_i, the mention head h_ij, windows, a binary vector V_ij, and per-mention memories \u2192 another feed-forward (600) \u2192 role softmax. One recurrent memory update per token.",
    "trigger head F^trg (600) \u00B7 argument head F^arg (600) \u00B7 window d = 2",
    function (g) {
      var items = [];
      var hbx = chip(g, 60, 240, 130, 46, "h_i (600-d)", "#141b23", C.yellow, C.yellow, 14);
      items.push([hbx.box, 0.02, 0.1]);
      var win = box(g, 250, 130, 240, 84, "local window", "tokens i\u22122 \u2026 i+2  (d = 2)", C.blue);
      var mem = box(g, 250, 310, 240, 84, "memory from step i\u22121", "G^trg, G^arg, G^arg/^trg", C.purple);
      items.push([win, 0.1, 0.2], [mem, 0.16, 0.26]);
      var trg = box(g, 570, 110, 190, 84, "F^trg  (600)", "softmax \u2192 34 classes", C.teal);
      var arg = box(g, 570, 300, 190, 84, "F^arg  (600)", "role softmax per mention", C.orange);
      items.push([trg, 0.26, 0.36], [arg, 0.32, 0.42]);
      var a1 = arrow(g, 195, 252, 244, 180, C.dim), a2 = arrow(g, 195, 275, 244, 345, C.dim);
      var a3 = arrow(g, 494, 172, 564, 152, C.dim), a4 = arrow(g, 494, 352, 564, 342, C.dim);
      items.push([a1, 0.14, 0.22], [a2, 0.2, 0.28], [a3, 0.3, 0.38], [a4, 0.36, 0.44]);
      var o1 = TX(g, 800, 140, "\u201Cdied\u201D \u2192 Die", { "font-size": 16, "font-weight": 800, fill: C.teal });
      var o2 = TX(g, 800, 175, "confidence: argmax", { "font-size": 12.5, fill: C.dim });
      var o3 = TX(g, 800, 330, "man \u2192 Victim", { "font-size": 16, "font-weight": 800, fill: C.orange });
      var o4 = TX(g, 800, 365, "Baghdad \u2192 Place", { "font-size": 13.5, fill: C.sub });
      var a5 = arrow(g, 764, 150, 790, 140, C.teal), a6 = arrow(g, 764, 340, 790, 330, C.orange);
      items.push([o1, 0.44, 0.54], [o2, 0.48, 0.56], [o3, 0.54, 0.64], [o4, 0.58, 0.66], [a5, 0.44, 0.52], [a6, 0.54, 0.62]);
      var upd = box(g, 160, 418, 640, 56, "memory update: G\u2081 \u2190 f(G\u2080, decisions at i)", "(sticky bits, zero-initialized)", C.line);
      items.push([upd, 0.68, 0.78]);
      var punch = TX(g, 480, 108, "Loop: for i = 1\u2026n  \u2192  trigger score, role scores, memory update.", { "font-size": 15.5, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
      items.push([punch, 0.82, 0.94]);
      return { update: fades(items) };
    });

  /* ============ scene 4 — sticky binary memory G^arg/trg ============ */
  step("The memory that matters: G^arg/trg, one bit per (mention, subtype). When a token fires subtype t, bit (j, t) turns on for every mention j and stays on. So when \u201Cfired\u201D arrives, the model already sees that Die fired earlier in the sentence \u2014 which is exactly when a second event (Attack) becomes plausible. The paper's ablation shows this is the only memory combination that helps.",
    "bit (j, t) = 1 iff some earlier token fired trigger t \u2014 sticky, zero-initialized",
    function (g) {
      var items = [];
      var cells = tokenRow(g, 120, -1);
      var hi = { "man": 1, "died": 2, "fired": 6 };
      /* memory grid: rows = mentions, cols = subtypes seen so far */
      var gx = 120, gy = 220, cw = 120, ch = 40;
      TX(g, gx, gy - 14, "G^arg/trg  (mention \u00D7 trigger subtype)", { "font-size": 15, "font-weight": 700, fill: C.ink });
      var cols = ["Die", "Attack"];
      for (var c = 0; c < cols.length; c++) {
        TX(g, gx + 190 + c * cw + cw / 2, gy + ch / 2 + 5, cols[c], { "font-size": 14, "font-weight": 700, fill: c === 0 ? C.teal : C.orange, "text-anchor": "middle" });
      }
      var rows = ["man", "tank", "Baghdad"];
      var grid = [];
      for (var r = 0; r < rows.length; r++) {
        TX(g, gx + 90, gy + 40 + r * ch + ch / 2 + 5, rows[r], { "font-size": 14, "font-weight": 600, fill: r === 0 ? C.purple : r === 1 ? C.sub : C.red, "text-anchor": "middle" });
        for (var c2 = 0; c2 < cols.length; c2++) {
          var cell = S("rect", { x: gx + 190 + c2 * cw + 14, y: gy + 40 + r * ch, width: cw - 28, height: ch - 8, rx: 5, fill: "#141b23", stroke: C.line, "stroke-width": 1.2 }, g);
          var zero = TX(g, gx + 190 + c2 * cw + cw / 2, gy + 40 + r * ch + ch / 2 + 5, "0", { "font-size": 14, "font-weight": 700, fill: C.dim, "text-anchor": "middle" });
          grid.push({ cell: cell, zero: zero, r: r, c: c2 });
        }
      }
      items.push([grid[0].cell, 0.05, 0.15]);
      /* after "died": Die column turns on */
      var dieOn = [];
      for (var r2 = 0; r2 < rows.length; r2++) {
        var gg = grid[r2 * 2];
        gg.cell.setAttribute("fill", "#12352c"); gg.cell.setAttribute("stroke", C.teal);
        gg.zero.textContent = "1"; gg.zero.setAttribute("fill", C.teal);
        dieOn.push([gg.cell, 0.3, 0.42]);
      }
      var mark1 = TX(g, 300, 168, "\u201Cdied\u201D fires Die", { "font-size": 14, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      items.push([mark1, 0.25, 0.35]);
      /* after "fired": Attack column starts flipping */
      var atk = [];
      for (var r3 = 0; r3 < rows.length; r3++) {
        var ga = grid[r3 * 2 + 1];
        ga.cell.setAttribute("fill", "#3a2a17"); ga.cell.setAttribute("stroke", C.orange);
        ga.zero.textContent = "1"; ga.zero.setAttribute("fill", C.orange);
        atk.push([ga.cell, 0.55, 0.68]);
      }
      var mark2 = TX(g, 690, 168, "\u201Cfired\u201D sees Die already on \u2192 Attack likely", { "font-size": 14, "font-weight": 800, fill: C.orange, "text-anchor": "middle" });
      items.push([mark2, 0.5, 0.6]);
      var note = TX(g, 480, 452, "Bits are sticky: once an event subtype has fired, every later token can condition on it. This is what links decisions across the sentence.", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      items.push([note, 0.74, 0.86]);
      for (var k = 0; k < grid.length; k++) items.push([grid[k].cell, 0.02 + k * 0.01, 0.1 + k * 0.01]);
      return { update: fades(items) };
    });

  /* ============ scene 5 — memory ablation (Table 1, dev F1) ============ */
  step("Memory is not free. Table 1 (dev F1, 8 configurations, C-CBOW embeddings): trigger memory alone drops trigger F1 (67.9 \u2192 63.8 with no argument memory), and stacking argument memories on top of it mostly hurts argument F1. Only the argument\u2194trigger memory G^arg/trg adds a clear gain (55.2 \u2192 56.6 with trigger memory; 55.6 \u2192 58.1 without). The final model keeps exactly G^trg + G^arg/trg.",
    "Table 1 (dev): only the arg\u2194trigger memory helps \u2014 final model = G^trg + G^arg/trg",
    function (g) {
      var items = [];
      TX(g, 40, 116, "Dev F1 by memory configuration (Table 1). Teal = trigger F1, orange = argument F1.", { "font-size": 14.5, fill: C.sub });
      var conf = [
        { sub: "none", t: 67.9, a: 55.6 },
        { sub: "+arg/trg", t: 68.0, a: 58.1 },
        { sub: "+arg", t: 64.6, a: 55.2 },
        { sub: "+both", t: 64.2, a: 53.1 },
        { sub: "trg", t: 63.8, a: 55.2 },
        { sub: "trg+arg/trg", t: 61.0, a: 56.6 },
        { sub: "trg+arg", t: 61.3, a: 54.7 },
        { sub: "trg+both", t: 66.8, a: 53.6 }
      ];
      var bars = [], x = 90;
      for (var i = 0; i < conf.length; i++) {
        bars.push({ x: x, w: 26, yBase: 400, val: conf[i].t, vMin: 45, vMax: 72, fill: C.teal, t0: 0.08 + i * 0.05, sub: conf[i].sub });
        bars.push({ x: x + 30, w: 26, yBase: 400, val: conf[i].a, vMin: 45, vMax: 72, fill: C.orange, t0: 0.10 + i * 0.05 });
        x += 100;
      }
      var gb = growBars(g, bars, 11.5);
      var base = S("line", { x1: 70, y1: 400, x2: 900, y2: 400, stroke: C.line, "stroke-width": 1.4 }, g);
      var lg1 = chip(g, 700, 104, 18, 18, "", C.teal, C.teal, C.ink, 10);
      var lg1t = TX(g, 726, 118, "trigger F1", { "font-size": 13, fill: C.sub });
      var lg2 = chip(g, 820, 104, 18, 18, "", C.orange, C.orange, C.ink, 10);
      var lg2t = TX(g, 846, 118, "arg F1", { "font-size": 13, fill: C.sub });
      items.push([base, 0.02, 0.1], [lg1.box, 0.02, 0.1], [lg1t, 0.02, 0.1], [lg2.box, 0.02, 0.1], [lg2t, 0.02, 0.1]);
      var punch = TX(g, 480, 470, "Only G^arg/trg earns its place: dev argument F1 55.2 \u2192 56.6 with trigger memory (55.6 \u2192 58.1 without).", { "font-size": 15, "font-weight": 800, fill: C.yellow, "text-anchor": "middle" });
      items.push([punch, 0.8, 0.92]);
      return { update: function (t) { gb.update(t); } };
    });

  /* ============ scene 6 — headline: blind test vs the best baselines ============ */
  step("On the ACE 2005 blind test (Table 3), JRNN beats the best previous neural system (DMCNN, CNN + structured parse features): argument role F1 55.4 vs 53.5, trigger ID+class F1 69.3 vs 69.1. The styles differ: JRNN trades a little precision (68.5 vs 80.4) for much better recall (75.7 vs 67.7) \u2014 and on multi-event sentences the gap is widest: trigger F1 64.8 vs 50.9 (Table 4).",
    "ACE blind test: arg role F1 55.4 (best) \u00B7 trigger recall 75.7 \u00B7 multi-event sentences 64.8 vs 50.9",
    function (g) {
      var items = [];
      TX(g, 40, 116, "Blind-test F1 (Table 3), teal = trigger ID+class, orange = arg role.", { "font-size": 14.5, fill: C.sub });
      var sys = [
        { name: "Li & Riloff (structured)", t: 67.5, a: 52.7, fill: C.dim },
        { name: "DMCNN (best neural)", t: 69.1, a: 53.5, fill: C.blue },
        { name: "JRNN (this paper)", t: 69.3, a: 55.4, fill: C.teal }
      ];
      var bars = [], x = 110;
      for (var i = 0; i < sys.length; i++) {
        TX(g, x + 56, 425, sys[i].name, { "font-size": 12.5, "font-weight": 600, fill: sys[i].fill === C.dim ? C.sub : sys[i].fill, "text-anchor": "middle" });
        bars.push({ x: x, w: 34, yBase: 405, val: sys[i].t, vMin: 40, vMax: 75, fill: C.teal, t0: 0.08 + i * 0.1 });
        bars.push({ x: x + 44, w: 34, yBase: 405, val: sys[i].a, vMin: 40, vMax: 75, fill: C.orange, t0: 0.12 + i * 0.1 });
        x += 170;
      }
      var gb = growBars(g, bars, 12.5);
      var base = S("line", { x1: 80, y1: 405, x2: 620, y2: 405, stroke: C.line, "stroke-width": 1.4 }, g);
      items.push([base, 0.02, 0.1]);
      var side = S("g", {}, g);
      TX(side, 680, 160, "Precision vs recall (triggers):", { "font-size": 14.5, "font-weight": 700, fill: C.ink });
      TX(side, 680, 192, "JRNN:  P 68.5  \u00B7  R 75.7", { "font-size": 14, fill: C.teal, "font-weight": 700 });
      TX(side, 680, 218, "DMCNN:  P 80.4  \u00B7  R 67.7", { "font-size": 14, fill: C.blue });
      TX(side, 680, 244, "\u2192 JRNN catches far more true triggers", { "font-size": 13, fill: C.sub });
      var box2 = box(side, 660, 280, 250, 120, "Multi-event sentences", "trigger F1, Table 4 (1/N)", C.yellow);
      TX(side, 785, 348, "JRNN  64.8", { "font-size": 15, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      TX(side, 785, 374, "DMCNN  50.9", { "font-size": 15, "font-weight": 700, fill: C.sub, "text-anchor": "middle" });
      items.push([side, 0.4, 0.55]);
      var punch = TX(g, 480, 470, "Joint + recurrent: best arg-role F1, biggest wins where coupling matters \u2014 multi-event sentences.", { "font-size": 15, "font-weight": 800, fill: C.yellow, "text-anchor": "middle", "font-size": 13.5 });
      items.push([punch, 0.78, 0.9]);
      return { update: function (t) { gb.update(t); } };
    });

  /* ============ mount / player ============ */
  function mount(el) {
    if (!el) return;
    el.innerHTML = "";
    var root = document.createElement("div");
    root.setAttribute("cssText", "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;color:" + C.ink + ";font-family:inherit;");
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;max-width:960px;margin:0 auto;" });
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Joint Event Extraction via RNNs", { "font-size": 29, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Nguyen, Cho & Grishman (NAACL 2016): one BiRNN pass, token-by-token trigger + role heads, sticky binary memory.", { "font-size": 16, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 15, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var gg = S("g", { display: "none" }, svg);
      var api = st.build(gg);
      return { st: st, g: gg, api: api };
    });
    var defs = S("defs", {}, svg);
    var mk = S("marker", { id: "mArr", viewBox: "0 0 8 8", refX: 7, refY: 4, markerWidth: 6, markerHeight: 6, orient: "auto-start-reverse" }, defs);
    S("path", { d: "M0,0 L8,4 L0,8 z", fill: C.dim }, mk);
    var ctl = document.createElement("div");
    ctl.setAttribute("class", "pwa-ctl");
    ctl.setAttribute("cssText", "display:flex;align-items:center;gap:10px;margin-top:10px;flex-wrap:wrap;");
    var btnCss = "background:#1b2230;color:#c6d0da;border:1px solid #2a3542;border-radius:8px;padding:5px 12px;font-size:14px;cursor:pointer;";
    var bPrev = document.createElement("button"); bPrev.textContent = "\u25C0 Prev"; bPrev.setAttribute("cssText", btnCss);
    var bPlay = document.createElement("button"); bPlay.textContent = "Pause"; bPlay.setAttribute("cssText", btnCss);
    var bNext = document.createElement("button"); bNext.textContent = "Next \u25B6"; bNext.setAttribute("cssText", btnCss);
    var capTx = document.createElement("span");
    capTx.setAttribute("cssText", "flex:1 1 240px;font-size:14px;color:#c6d0da;min-width:200px;");
    var indTx = document.createElement("span");
    indTx.setAttribute("cssText", "font-size:13px;color:#66737f;white-space:nowrap;");
    ctl.appendChild(bPrev); ctl.appendChild(bPlay); ctl.appendChild(bNext); ctl.appendChild(capTx); ctl.appendChild(indTx);
    root.appendChild(svg); root.appendChild(ctl); el.appendChild(root);
    var DUR = 2600, HOLD = 500;
    var idx = 0, t = 1, playing = false, last = 0, holdLeft = 0;
    var m = location.search.match(/[?&]step=(\d+)/);
    if (m) { idx = clamp(parseInt(m[1], 10) - 1, 0, scenes.length - 1); t = 1; playing = false; }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }
    function render() {
      var i;
      for (i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "" : "none");
      var sc = scenes[idx];
      sc.api.update(clamp(t, 0, 1));
      footerTx.textContent = sc.st.footer;
      capTx.textContent = sc.st.caption;
      indTx.textContent = (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    function tick(now) {
      if (!last) last = now;
      var dt = now - last; last = now;
      if (playing) {
        if (t < 1) { t += dt / DUR; if (t > 1) { t = 1; holdLeft = HOLD; } }
        else if (holdLeft > 0) { holdLeft -= dt; if (holdLeft <= 0 && idx < scenes.length - 1) { idx++; t = 0; } else if (holdLeft <= 0) { playing = false; } }
        else { idx = (idx + 1) % scenes.length; t = 0; }
        render();
      }
      requestAnimationFrame(tick);
    }
    bPrev.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = 1; playing = false; render(); };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = 1; playing = false; render(); };
    bPlay.onclick = function () { playing = !playing; if (playing && t >= 1) { t = 0; holdLeft = 0; } last = 0; render(); };
    if (el._pwaDestroy) el._pwaDestroy();
    el._pwaDestroy = function () { playing = false; };
    render();
    requestAnimationFrame(tick);
  }
  window.PaperAnim = { mount: mount };
})();