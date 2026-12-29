/* assets/anim/stack-lstm-acl2015.js — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/glove-emnlp2014.js.
 * Usage: <script src="assets/anim/stack-lstm-acl2015.js"></script>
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

  /* ---------- shared pieces ---------- */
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

  /* word box: rounded rect + centered word */
  function wordBox(g, x, y, w, text, style) {
    var h = 42, st = style || {};
    S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: st.fill || "#151c24",
      stroke: st.hl ? C.teal : C.line, "stroke-width": st.hl ? 2.5 : 1.5 }, g);
    TX(g, x + w / 2, y + 27, text, { "text-anchor": "middle",
      fill: st.dim ? C.dim : C.ink, "font-size": st.fs || 17, "font-weight": 700 });
  }
  function chip(g, x, y, w, text, col) {
    var c = S("g", {}, g);
    S("rect", { x: x, y: y, width: w, height: 30, rx: 15, fill: "none",
      stroke: col, "stroke-width": 1.5 }, c);
    TX(c, x + w / 2, y + 20, text, { "text-anchor": "middle", fill: col, "font-size": 14, "font-weight": 700 });
    return c;
  }
  function fade(nodes, on) {
    for (var i = 0; i < nodes.length; i++) nodes[i].setAttribute("opacity", on ? 1 : 0);
  }
  /* collect everything added between marks into an array */
  function grp(g) { var n = S("g", {}, g); return n; }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* =====================================================================
   * Scene 1 — setup: three stacks
   * =================================================================== */
  step("Setup: three stacks. The buffer (B) holds the sentence in reverse with ROOT at the bottom; " +
    "the tree stack (S) and action-history stack (A) each start with an empty-stack token. " +
    "Every stack is a two-layer LSTM whose top hidden state summarizes everything on it.",
    "The buffer is pre-loaded in reverse; tree and history stacks each start with one empty-stack token.",
    function (g) {
      var xs = [90, 415, 720], labs = ["BUFFER (B)", "TREE (S)", "HISTORY (A)"];
      var items = [
        [{ t: "the", hl: 1 }, { t: "cat" }, { t: "slept." }, { t: "ROOT", dim: 1 }],
        [{ t: "∅  (empty)", dim: 1, hl: 1 }],
        [{ t: "∅  (empty)", dim: 1, hl: 1 }]
      ];
      for (var s = 0; s < 3; s++) {
        TX(g, xs[s] + 65, 126, labs[s], { "text-anchor": "middle", "font-size": 15,
          "font-weight": 800, fill: s === 0 ? C.blue : s === 1 ? C.teal : C.orange });
        for (var i = 0; i < items[s].length; i++) wordBox(g, xs[s], 140 + i * 52, 130, items[s][i].t, items[s][i]);
      }
      TX(g, 90, 380, "buffer is pre-loaded in reverse — the first word ends up on top");
      TX(g, 90, 404, "ROOT sits at the bottom of the buffer");
      TX(g, 415, 220, "S starts with one token:");
      TX(g, 415, 244, "an empty stack ∅");
      TX(g, 720, 220, "A records every action —");
      TX(g, 720, 244, "push-only, never rewritten");
      TX(g, 90, 440, "each stack = 2-layer LSTM; its top hidden state is the stack’s summary", { fill: C.dim });
      return { update: function () { } };
    });

  /* =====================================================================
   * Scene 2 — two shifts: words move buffer -> tree stack
   * =================================================================== */
  step("Two shift actions. Each shift pops the top buffer word and pushes it onto the tree stack; " +
    "the B and S stack-LSTM hidden states update automatically, and the action is appended to history.",
    "Shift moves the top buffer word onto the tree stack — both stack-LSTM summaries update as it lands.",
    function (g) {
      TX(g, 155, 126, "BUFFER (B)", { "text-anchor": "middle", "font-size": 15, "font-weight": 800, fill: C.blue });
      TX(g, 480, 126, "TREE (S)", { "text-anchor": "middle", "font-size": 15, "font-weight": 800, fill: C.teal });
      TX(g, 785, 126, "HISTORY (A)", { "text-anchor": "middle", "font-size": 15, "font-weight": 800, fill: C.orange });
      /* static final-state boxes for B (slept., ROOT rise) handled by moving groups */
      var gB = grp(g), gS = grp(g), gA = grp(g);
      /* moving words: the, cat, slept., ROOT — each a group with a box inside */
      function mover(x, y, w, txt, st) {
        var m = S("g", { transform: "translate(" + x + "," + y + ")" }, g);
        wordBox(m, 0, 0, w, txt, st);
        return m;
      }
      var the = mover(90, 140, 130, "the", { hl: 1 });
      var cat = mover(90, 192, 130, "cat", {});
      var slept = mover(90, 244, 130, "slept.", {});
      var root = mover(90, 292, 130, "ROOT", { dim: 1 });
      /* history chips */
      var a1 = chip(g, 720, 140, 130, "shift", C.orange);
      var a2 = chip(g, 720, 192, 130, "shift", C.orange);
      /* summary chips */
      var sigB = chip(g, 250, 150, 60, "Σ_B", C.blue);
      var sigS = chip(g, 575, 150, 60, "Σ_S", C.teal);
      var noteB = TX(g, 250, 210, "buffer summary", { "font-size": 13, fill: C.dim });
      var noteS = TX(g, 575, 210, "tree summary", { "font-size": 13, fill: C.dim });
      var note = TX(g, 415, 380, "shift = move top buffer word onto the tree stack", { fill: C.sub });
      var note2 = TX(g, 415, 404, "Σ_B and Σ_S are the top hidden states of the B and S stack-LSTMs", { fill: C.dim });
      function setM(el, x, y) { el.setAttribute("transform", "translate(" + x + "," + y + ")"); }
      return {
        update: function (t) {
          var e = ease(t);
          /* the -> S slot2 (415,192); cat -> S slot1 (415,140); slept -> (90,140); ROOT -> (90,192) */
          setM(the, lerp(90, 415, e), lerp(140, 192, e));
          setM(cat, lerp(90, 415, e), lerp(192, 140, e));
          setM(slept, lerp(90, 90, e), lerp(244, 140, e));
          setM(root, lerp(90, 90, e), lerp(292, 192, e));
          fade([a1], t > 0.15); fade([a2], t > 0.45);
          fade([sigB, sigS, noteB, noteS], t > 0.7);
          fade([note, note2], t > 0.55);
          /* highlight top of S after landing */
        }
      };
    });

  /* =====================================================================
   * Scene 3 — parser state -> softmax over actions
   * =================================================================== */
  step("Choosing an action: the three summaries are concatenated and passed through a linear layer plus " +
    "ReLU to give the parser state p_t; a softmax scores every legal transition and the top one is executed.",
    "One state vector p_t encodes the whole parse so far; softmax over the legal actions picks the next one.",
    function (g) {
      var g1 = grp(g);
      wordBox(g1, 60, 150, 190, "s_t  (Σ of tree)", { hl: 1, fs: 15 });
      wordBox(g1, 60, 210, 190, "b_t  (Σ of buffer)", { fs: 15 });
      wordBox(g1, 60, 270, 190, "a_t  (Σ of history)", { fs: 15 });
      var g2 = grp(g);
      arrow(g2, 250, 171, 300, 220, C.line);
      arrow(g2, 250, 231, 300, 231, C.line);
      arrow(g2, 250, 291, 300, 242, C.line);
      wordBox(g2, 300, 210, 170, "concatenate", { fs: 15 });
      var g3 = grp(g);
      arrow(g3, 470, 231, 520, 231, C.teal);
      wordBox(g3, 520, 196, 150, "W·[·] + d", { fs: 15 });
      wordBox(g3, 520, 252, 150, "ReLU → p_t", { hl: 1, fs: 15 });
      TX(g3, 60, 360, "p_t = max{0, W·[s_t ; b_t ; a_t] + d}", { "font-size": 18, "font-weight": 700, fill: C.ink });
      TX(g3, 60, 388, "p_t encodes every decision made so far — a fully conditioned policy", { fill: C.dim, "font-size": 14 });
      /* softmax bars */
      var g4 = grp(g);
      TX(g4, 700, 140, "softmax over legal actions", { "text-anchor": "middle", "font-size": 15, "font-weight": 800, fill: C.sub });
      var bars = [
        { lab: "shift", p: 0.18, col: C.gray },
        { lab: "reduce-left", p: 0.52, col: C.teal },
        { lab: "reduce-right", p: 0.24, col: C.gray },
        { lab: "reduce", p: 0.06, col: C.gray }
      ];
      var rects = [], txts = [];
      for (var i = 0; i < bars.length; i++) {
        var y = 160 + i * 46;
        TX(g4, 700, y + 18, bars[i].lab, { "font-size": 14, fill: C.sub });
        rects.push(S("rect", { x: 700, y: y + 24, width: 0, height: 12, rx: 4, fill: bars[i].col }, g4));
        txts.push(TX(g4, 830, y + 18, "", { "font-size": 13, fill: C.dim }));
      }
      var chosen = TX(g4, 880, 224, "← chosen", { "font-size": 14, "font-weight": 700, fill: C.teal });
      return {
        update: function (t) {
          fade([g1], t > 0.02); fade([g2], t > 0.2); fade([g3], t > 0.4);
          fade([g4], t > 0.5);
          var e = ease((t - 0.5) / 0.5);
          for (var i = 0; i < bars.length; i++) {
            rects[i].setAttribute("width", Math.max(0, bars[i].p * 220 * e));
            txts[i].textContent = e > 0.3 ? bars[i].p.toFixed(2) : "";
          }
          chosen.setAttribute("opacity", t > 0.8 ? 1 : 0);
        }
      };
    });

  /* =====================================================================
   * Scene 4 — reduce-left: first attachment + composition
   * =================================================================== */
  step("Reduce-left: the top word (cat) becomes the head of the one below (the), creating the det arc. " +
    "The pair is popped and replaced by a composed fragment — a tanh blend of the two hidden states " +
    "and an embedding of the reduce action.",
    "Reduce-left makes the top word the head of the one below; the fragment is composed with tanh, not copied.",
    function (g) {
      var gL = grp(g);
      TX(gL, 155, 136, "tree stack (S)", { "text-anchor": "middle", "font-size": 14, "font-weight": 800, fill: C.teal });
      wordBox(gL, 90, 160, 130, "cat", { hl: 1 });
      wordBox(gL, 90, 212, 130, "the", {});
      chip(gL, 90, 290, 130, "reduce-left", C.orange);
      TX(gL, 90, 360, "u = cat (top), v = the", { "font-size": 14, fill: C.dim });
      var gM = grp(g);
      arrow(gM, 240, 220, 330, 220, C.line);
      wordBox(gM, 340, 199, 190, "fragment gr(cat,the)", { hl: 1, fs: 14 });
      TX(gM, 340, 290, "c = tanh(U·[h_t ; d ; r] + e)", { "font-size": 18, "font-weight": 700, fill: C.ink });
      TX(gM, 340, 318, "h_t, d = hidden states of u, v;", { "font-size": 14, fill: C.dim });
      TX(gM, 340, 340, "r = 16-d action embedding", { "font-size": 14, fill: C.dim });
      TX(gM, 340, 356, "composition matters: −composition drops English LAS", { "font-size": 14, fill: C.sub });
      TX(gM, 340, 378, "90.9 → 89.6 on the test set", { "font-size": 14, fill: C.sub });
      var gR = grp(g);
      wordBox(gR, 740, 170, 110, "cat", { hl: 1 });
      wordBox(gR, 600, 300, 110, "the", {});
      arrow(gR, 780, 212, 675, 296, C.teal);
      TX(gR, 700, 250, "det", { "font-size": 15, "font-weight": 800, fill: C.teal });
      TX(gR, 600, 380, "cat is the head; the depends on it", { "font-size": 14, fill: C.dim });
      return {
        update: function (t) {
          fade([gL], t > 0.02); fade([gM], t > 0.3); fade([gR], t > 0.6);
        }
      };
    });

  /* =====================================================================
   * Scene 5 — shift the verb, then reduce-left again
   * =================================================================== */
  step("Shift slept. onto the tree stack, then reduce-left again: the subject fragment is attached " +
    "under the verb with an nsubj arc. The buffer is now empty — one reduce left to close the tree.",
    "Shift the verb, then reduce-left hangs the subject fragment under it: cat → slept (nsubj).",
    function (g) {
      var gL = grp(g);
      TX(gL, 185, 146, "after shift", { "text-anchor": "middle", "font-size": 14, "font-weight": 800, fill: C.teal });
      wordBox(gL, 100, 170, 170, "slept.", { hl: 1 });
      wordBox(gL, 100, 222, 170, "fragment (cat+the)", { fs: 13 });
      TX(gL, 100, 320, "buffer B is now empty", { "font-size": 14, fill: C.sub });
      TX(gL, 100, 344, "history A = shift, shift, reduce-left,", { "font-size": 13, fill: C.dim });
      TX(gL, 100, 364, "shift, reduce-left", { "font-size": 13, fill: C.dim });
      var gA = grp(g);
      arrow(gA, 300, 220, 420, 220, C.orange);
      TX(gA, 360, 205, "reduce-left", { "text-anchor": "middle", "font-size": 14, "font-weight": 700, fill: C.orange });
      var gR = grp(g);
      wordBox(gR, 700, 160, 130, "slept.", { hl: 1 });
      wordBox(gR, 590, 280, 120, "cat", {});
      wordBox(gR, 480, 380, 110, "the", {});
      arrow(gR, 730, 202, 665, 276, C.teal);
      TX(gR, 715, 235, "nsubj", { "font-size": 15, "font-weight": 800, fill: C.teal });
      arrow(gR, 630, 322, 555, 376, C.blue);
      TX(gR, 615, 345, "det", { "font-size": 15, "font-weight": 800, fill: C.blue });
      TX(gR, 480, 452, "arcs point head → dependent", { "font-size": 13, fill: C.dim });
      return {
        update: function (t) {
          fade([gL], t > 0.02); fade([gA], t > 0.35); fade([gR], t > 0.55);
        }
      };
    });

  /* =====================================================================
   * Scene 6 — final reduce: complete tree
   * =================================================================== */
  step("The final reduce closes the tree: ROOT attaches to slept.. Parsing ends when the buffer is " +
    "empty and the tree stack holds the finished tree plus the empty token. Arc-standard order is " +
    "bottom-up, so a fragment is never invalidated by a later decision.",
    "The final reduce closes the tree: ROOT attaches to slept. — buffer empty, tree stack holds one tree.",
    function (g) {
      var nodes = [], arcs = [];
      function node(x, y, w, txt, st) { var n = grp(g); wordBox(n, x, y, w, txt, st); nodes.push(n); return n; }
      node(430, 140, 100, "ROOT", { dim: 1 });
      node(420, 240, 120, "slept.", { hl: 1 });
      node(290, 340, 120, "cat", {});
      node(170, 420, 100, "the", {});
      var a1 = grp(g); arrow(a1, 480, 182, 480, 236, C.gray);
      TX(a1, 492, 215, "root", { "font-size": 14, "font-weight": 700, fill: C.sub });
      var a2 = grp(g); arrow(a2, 445, 282, 372, 336, C.teal);
      TX(a2, 385, 305, "nsubj", { "font-size": 14, "font-weight": 700, fill: C.teal });
      var a3 = grp(g); arrow(a3, 330, 382, 245, 416, C.blue);
      TX(a3, 262, 396, "det", { "font-size": 14, "font-weight": 700, fill: C.blue });
      arcs.push(a1, a2, a3);
      var gT = grp(g);
      TX(gT, 600, 180, "parsing ends when B is empty and S holds");
      TX(gT, 600, 204, "the finished tree + the empty token ∅");
      TX(gT, 600, 250, "A kept the full action sequence — the");
      TX(gT, 600, 274, "policy is evaluated left to right,");
      TX(gT, 600, 298, "one action at a time.", {});
      TX(gT, 600, 350, "bottom-up arc-standard order means a");
      TX(gT, 600, 374, "composed fragment is never invalidated");
      TX(gT, 600, 398, "by a later decision.", {});
      return {
        update: function (t) {
          fade([nodes[0], a1], t > 0.05); fade([nodes[1], a2], t > 0.25);
          fade([nodes[2], a3], t > 0.45); fade([nodes[3]], t > 0.6);
          fade([gT], t > 0.75);
        }
      };
    });

  /* =====================================================================
   * Scene 7 — headline results
   * =================================================================== */
  step("Headline results (test sets): the stack-LSTM parser beats the S-RNN baseline and Chen & Manning " +
    "2014 on both English (WSJ, SD) and Chinese (CTB5). Ablations: −POS hurts Chinese most (82.2/79.1); " +
    "English −POS stays near the full model (92.7/90.3).",
    "Test set: English 93.1 UAS / 90.9 LAS; Chinese 87.2 / 85.7 — ahead of S-RNN and Chen & Manning 2014.",
    function (g) {
      var rows = [];
      function table(x, title, data) {
        var gt = grp(g);
        TX(gt, x, 140, title, { "font-size": 18, "font-weight": 800, fill: C.ink });
        TX(gt, x, 175, "System", { "font-size": 14, "font-weight": 700, fill: C.dim });
        TX(gt, x + 260, 175, "UAS", { "font-size": 14, "font-weight": 700, fill: C.dim });
        TX(gt, x + 360, 175, "LAS", { "font-size": 14, "font-weight": 700, fill: C.dim });
        S("line", { x1: x, y1: 184, x2: x + 420, y2: 184, stroke: C.line, "stroke-width": 1 }, gt);
        for (var i = 0; i < data.length; i++) {
          var y = 212 + i * 36, d = data[i];
          TX(gt, x, y, d[0], { "font-size": 16, "font-weight": d[3] ? 800 : 400, fill: d[3] ? C.teal : (d[4] ? C.red : C.sub) });
          TX(gt, x + 260, y, d[1], { "font-size": 16, "font-weight": d[3] ? 800 : 400, fill: d[3] ? C.teal : (d[4] ? C.red : C.ink) });
          TX(gt, x + 360, y, d[2], { "font-size": 16, "font-weight": d[3] ? 800 : 400, fill: d[3] ? C.teal : (d[4] ? C.red : C.ink) });
          rows.push(gt);
        }
        return gt;
      }
      var t1 = table(70, "English (WSJ, test, SD)", [
        ["S-LSTM (this paper)", "93.1", "90.9", 1, 0],
        ["S-RNN", "92.3", "90.1", 0, 0],
        ["Chen & Manning 2014", "91.8", "89.6", 0, 0]
      ]);
      var t2 = table(510, "Chinese (CTB5, test)", [
        ["S-LSTM (this paper)", "87.2", "85.7", 1, 0],
        ["S-RNN", "86.1", "84.6", 0, 0],
        ["Chen & Manning 2014", "83.9", "82.4", 0, 0],
        ["S-LSTM −POS", "82.2", "79.1", 0, 1]
      ]);
      var gN = grp(g);
      TX(gN, 70, 390, "Every piece helps (English test): −composition 92.2/89.6, −pretraining 92.4/90.0.");
      TX(gN, 70, 416, "−POS hurts Chinese most; English with predicted POS stays near the full model.");
      TX(gN, 70, 442, "First transition-based neural parser to beat the prior best on both languages.", { fill: C.dim });
      return {
        update: function (t) {
          fade([t1], t > 0.05); fade([t2], t > 0.3); fade([gN], t > 0.6);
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
    TX(svg, 40, 54, "STACK-LSTM: PARSING AS A SEQUENCE OF ACTIONS", { "font-size": 30, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Three stack LSTMs summarize buffer, tree, and action history — one softmax picks the next transition", { "font-size": 17, fill: C.sub });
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