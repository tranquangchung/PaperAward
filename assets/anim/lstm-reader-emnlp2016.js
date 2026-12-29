/* LSTM Reader (EMNLP 2016)
 * — Cheng, Dong & Lapata (University of Edinburgh).
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with the site's other paper animations.
 * Usage: <script src="assets/anim/lstm-reader-emnlp2016.js"></script>
 *        PaperAnim.mount(document.getElementById("stage"));
 * Optional: ?step=N (1-based) in the page URL opens the animation paused on that step.
 */(function () {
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
  function lerp(a, b, t) { return a < b ? a + (b - a) * t : a - (a - b) * t; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  /* arrow: horizontal line with head at right end; .grow(e) animates it 0→1 */
  function arrow(g, x, y, len, color, w) {
    var grp = S("g", {}, g);
    var ln = S("line", { x1: x, y1: y, x2: x + 2, y2: y, stroke: color, "stroke-width": w || 3 }, grp);
    var hd = S("path", { d: "M" + (x + len) + " " + y + " l-9 -5 v10 z", fill: color, opacity: 0 }, grp);
    return {
      g: grp,
      grow: function (e) {
        ln.setAttribute("x2", x + Math.max(2, len * e - 9));
        hd.setAttribute("transform", "translate(" + (-(1 - e) * len) + ",0)");
        hd.setAttribute("opacity", e > 0.03 ? 1 : 0);
      }
    };
  }
  /* straight arrow from (x1,y1) to (x2,y2); .grow(e) animates it */
  function sarr(g, x1, y1, x2, y2, color, w) {
    var grp = S("g", {}, g);
    var ln = S("line", { x1: x1, y1: y1, x2: x1, y2: y1, stroke: color, "stroke-width": w || 2.5 }, grp);
    var ang = Math.atan2(y2 - y1, x2 - x1);
    var hd = S("path", {
      d: "M" + x2 + " " + y2 + " l" + (-10 * Math.cos(ang - 0.45)) + " " + (-10 * Math.sin(ang - 0.45)) +
         " l" + (6 * Math.cos(ang)) + " " + (6 * Math.sin(ang)) + " l" + (6 * Math.cos(ang)) + " " + (6 * Math.sin(ang)) + " z",
      fill: color, opacity: 0
    }, grp);
    return {
      g: grp,
      grow: function (e) {
        ln.setAttribute("x2", x1 + (x2 - x1) * e);
        ln.setAttribute("y2", y1 + (y2 - y1) * e);
        hd.setAttribute("opacity", e > 0.9 ? 1 : 0);
      }
    };
  }

  /* ---------- palette (shared engine palette) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  /* ---------- shared pieces ---------- */
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  /* generic rounded panel with optional title */
  function panel(g, x, y, w, h, opts) {
    var o = opts || {};
    var p = S("g", {}, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: o.rx || 10,
      fill: o.fill || "#141b23", stroke: o.stroke || C.line, "stroke-width": 1.5 }, p);
    if (o.title) TX(p, x + w / 2, y + 26, o.title, { "font-size": 16, "font-weight": 700,
      "text-anchor": "middle", fill: o.tcolor || C.ink });
    return p;
  }
  /* tiny math-text renderer: parts = [{t:"x"},{t:"cGAN",m:"sub"},{t:"2",m:"sup"}] */
  function eqLine(g, x, y, parts, attrs) {
    var a = { x: x, y: y, fill: C.ink, "font-size": 18 };
    if (attrs) for (var k in attrs) a[k] = attrs[k];
    var t = S("text", a, g);
    var cur = 0;
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i];
      var tgt = p.m === "sub" ? 5 : (p.m === "sup" ? -8 : 0);
      var ts = S("tspan", {}, t);
      if (tgt !== 0) ts.setAttribute("font-size", a["font-size"] * 0.68);
      if (tgt !== cur) ts.setAttribute("dy", tgt - cur);
      ts.textContent = p.t;
      cur = tgt;
    }
    return t;
  }
  /* ---------- scene 1: the Markovian fold ---------- */
  step("A vanilla LSTM reads left to right and folds every token into one state: the next state sees only the previous state.",
    "the fold is Markovian - long-range relations get compressed away",
    function (g) {
      var pA = panel(g, 40, 110, 430, 350, { title: "One cell, one state" });
      var toks = [], states = [], i;
      for (i = 0; i < 5; i++) {
        var tx = 66 + i * 78;
        toks.push(S("rect", { x: tx, y: 150, width: 58, height: 30, rx: 6, fill: "#1b2530", stroke: C.line }, pA));
        TX(pA, tx + 29, 170, "x" + (i + 1), { "font-size": 14, "text-anchor": "middle", fill: C.sub });
        var cx = 92 + i * 78;
        states.push(S("circle", { cx: cx, cy: 268, r: 20, fill: "#1b2530", stroke: C.line, "stroke-width": 1.5 }, pA));
        TX(pA, cx, 273, "s" + (i + 1), { "font-size": 13, "text-anchor": "middle", fill: C.sub });
        sarr(pA, tx + 29, 182, cx, 246, C.dim, 1.2);
        if (i > 0) sarr(pA, 92 + (i - 1) * 78 + 20, 268, cx - 20, 268, C.blue, 1.6);
      }
      var dead = S("path", { d: "M 95 182 C 95 226, 404 226, 404 246", fill: "none", stroke: C.red,
        "stroke-width": 1.6, "stroke-dasharray": "5 5", opacity: 0 }, pA);
      var deadTx = TX(pA, 300, 218, "long-range link: gone", { "font-size": 13, "text-anchor": "middle", fill: C.red, opacity: 0 });
      TX(pA, 255, 330, "each step sees only the state before it", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
      TX(pA, 255, 356, "relations are buried in the blend", { "font-size": 14, "text-anchor": "middle", fill: C.sub });

      var pB = panel(g, 500, 110, 420, 350, { title: "Why it hurts", tcolor: C.orange });
      var lines = [
        "One vector must carry everything:",
        "  - who did what, to whom,",
        "  - how words relate across the sentence.",
        "",
        "Gated variants (stacked, depth-gated,",
        "feedback) improve information flow...",
        "...but none of them stores past tokens.",
        "",
        "Question: keep reading like a human -",
        "left to right - yet look back at any",
        "earlier word when it matters."
      ];
      var lts = lines.map(function (s, k) {
        return TX(pB, 528, 176 + k * 26, s, { "font-size": 15, fill: k === 0 ? C.ink : C.sub, opacity: 0 });
      });
      return {
        update: function (t) {
          var e = ease(t);
          dead.setAttribute("opacity", String(clamp((e - 0.55) * 2.4, 0, 1)));
          deadTx.setAttribute("opacity", String(clamp((e - 0.65) * 3, 0, 1)));
          for (var k = 0; k < lts.length; k++) {
            lts[k].setAttribute("opacity", String(clamp((e - 0.12 * k) * 3, 0, 1)));
          }
        }
      };
    });

  /* ---------- scene 2: two tapes + intra-attention ---------- */
  step("Replace the single cell with two tapes: hidden and memory, one slot per token. Attention scores every slot against the current token.",
    "softmax over relevance scores - not recency",
    function (g) {
      var p = panel(g, 40, 110, 880, 350, { title: "Long Short-Term Memory-Network: two tapes" });
      var cur = S("rect", { x: 70, y: 250, width: 74, height: 44, rx: 8, fill: "#3a2430", stroke: C.red, "stroke-width": 2 }, p);
      TX(p, 107, 277, "x_t", { "font-size": 17, "text-anchor": "middle", fill: C.red, "font-weight": 700 });
      var hs = [], cs = [], fan = [], i;
      for (i = 0; i < 6; i++) {
        var sx = 190 + i * 88;
        hs.push(S("rect", { x: sx, y: 160, width: 66, height: 34, rx: 6, fill: "#16324a", stroke: C.blue, opacity: 0.25 }, p));
        TX(p, sx + 33, 182, "h" + (i + 1), { "font-size": 13, "text-anchor": "middle", fill: C.ink, opacity: 0.4 });
        cs.push(S("rect", { x: sx, y: 330, width: 66, height: 34, rx: 6, fill: "#16324a", stroke: C.blue, opacity: 0.25 }, p));
        TX(p, sx + 33, 352, "c" + (i + 1), { "font-size": 13, "text-anchor": "middle", fill: C.ink, opacity: 0.4 });
        var w = [3.4, 1, 2.6, 1, 1.6, 3][i];
        fan.push(sarr(p, 144, 262, sx + 33, i < 3 ? 196 : 328, C.blue, w));
      }
      TX(p, 250, 150, "hidden tape", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
      TX(p, 460, 386, "memory tape", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
      var p2 = panel(g, 700, 160, 200, 210, { title: "softmax" });
      var bars = [], hts = [60, 14, 96, 12, 30, 74];
      for (i = 0; i < 6; i++) {
        bars.push(S("rect", { x: 722 + i * 28, y: 330, width: 16, height: 0, fill: C.teal }, p2));
      }
      TX(p2, 800, 352, "weights s_t", { "font-size": 12, "text-anchor": "middle", fill: C.dim });
      var note = TX(p, 460, 430, "attention = a soft, differentiable look back over everything read so far",
        { "font-size": 15, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      return {
        update: function (t) {
          var e = ease(t);
          for (var k = 0; k < 6; k++) {
            var a = clamp((e - 0.06 * k) * 2.2, 0, 1);
            fan[k].grow(a);
            var act = [0.9, 0.25, 0.7, 0.25, 0.45, 0.95][k];
            hs[k].setAttribute("opacity", String(0.25 + 0.6 * act * a));
            cs[k].setAttribute("opacity", String(0.25 + 0.6 * act * a));
            bars[k].setAttribute("height", String(hts[k] * a));
            bars[k].setAttribute("y", String(330 - hts[k] * a));
          }
          note.setAttribute("opacity", String(clamp((e - 0.7) * 3, 0, 1)));
        }
      };
    });

  /* ---------- scene 3: the non-Markovian update ---------- */
  step("The attention summaries feed the familiar gates, but the forget gate now acts on a summary of ALL past memories - one update can reach any earlier token.",
    "c_t = f_t * (summary of memories) + i_t * candidate",
    function (g) {
      var boxes = [
        { x: 50, t: "summaries", s: "h_hat_t , c_hat_t", c: C.blue },
        { x: 250, t: "gates", s: "i_t  f_t  o_t  g_t", c: C.orange },
        { x: 450, t: "update", s: "see equation below", c: C.teal },
        { x: 650, t: "readout", s: "h_t = o_t * tanh(c_t)", c: C.blue }
      ];
      var i;
      for (i = 0; i < boxes.length; i++) {
        var b = boxes[i];
        panel(g, b.x, 120, 170, 74, { title: b.t, tcolor: b.c });
        TX(g, b.x + 85, 176, b.s, { "font-size": 13, "text-anchor": "middle", fill: C.sub });
        if (i < 3) sarr(g, b.x + 170, 157, b.x + 196, 157, C.dim, 1.6);
      }
      var eqg = panel(g, 160, 224, 640, 66, { fill: "#101820" });
      eqLine(eqg, 200, 265, [
        { t: "c" }, { t: "t", m: "sub" }, { t: "  =  f" }, { t: "t", m: "sub" }, { t: " \u2299  c" },
        { t: "hat", m: "sup" }, { t: "t", m: "sub" }, { t: "  +  i" }, { t: "t", m: "sub" },
        { t: " \u2299  g" }, { t: "t", m: "sub" }
      ]);
      TX(eqg, 640, 265, "non-Markov", { "font-size": 14, fill: C.teal, "font-weight": 700 });
      /* growing tape */
      var tape = panel(g, 120, 320, 720, 120, { title: "tapes keep growing - new slot per token" });
      var slots = [], slotTxs = [], k;
      for (k = 0; k < 6; k++) {
        var nx = 170 + k * 100;
        var isNew = k === 5;
        slots.push(S("rect", { x: nx, y: 366, width: 76, height: 40, rx: 6,
          fill: isNew ? "#123528" : "#1b2530", stroke: isNew ? C.teal : C.line,
          "stroke-width": isNew ? 2 : 1.5, opacity: isNew ? 0 : 1 }, tape));
        slotTxs.push(TX(tape, nx + 38, 391, "slot " + (k + 1), { "font-size": 12, "text-anchor": "middle",
          fill: isNew ? C.teal : C.dim, opacity: isNew ? 0 : 1 }));
      }
      var loop = sarr(g, 780, 386, 866, 250, C.teal, 1.6);
      var loopTx = TX(g, 856, 320, "next token", { "font-size": 12, fill: C.teal });
      return {
        update: function (t) {
          var e = ease(t);
          var a = clamp((e - 0.5) * 2.2, 0, 1);
          slots[5].setAttribute("opacity", String(a));
          slotTxs[5].setAttribute("opacity", String(a));
          loop.grow(clamp((e - 0.65) * 3, 0, 1));
          loopTx.setAttribute("opacity", String(clamp((e - 0.7) * 3, 0, 1)));
        }
      };
    });  /* ---------- scene 4: deep fusion over two sequences ---------- */
  step("For two sequences - premise and hypothesis, source and target - inter-attention reviews the source at every step, and deep fusion gates those summaries into the target memory tape.",
    "shallow fusion keeps inter-attention separate; deep fusion writes it into memory",
    function (g) {
      var pS = panel(g, 40, 110, 400, 190, { title: "source tape (premise)" });
      var pT = panel(g, 520, 110, 400, 190, { title: "target tape (hypothesis)" });
      var i, sSlots = [], tSlots = [];
      for (i = 0; i < 4; i++) {
        sSlots.push(S("rect", { x: 70 + i * 92, y: 160, width: 68, height: 36, rx: 6, fill: "#16324a", stroke: C.blue }, pS));
        TX(pS, 104 + i * 92, 183, "s" + (i + 1), { "font-size": 13, "text-anchor": "middle", fill: C.ink });
        tSlots.push(S("rect", { x: 550 + i * 92, y: 160, width: 68, height: 36, rx: 6, fill: "#16324a", stroke: C.blue }, pT));
        TX(pT, 584 + i * 92, 183, "t" + (i + 1), { "font-size": 13, "text-anchor": "middle", fill: C.ink });
      }
      var curT = S("rect", { x: 700, y: 226, width: 100, height: 40, rx: 8, fill: "#3a2430", stroke: C.red, "stroke-width": 2 }, pT);
      TX(pT, 750, 251, "target x_t", { "font-size": 13, "text-anchor": "middle", fill: C.red });
      var fans = [], widths = [4, 1.2, 2.4, 1.2];
      for (i = 0; i < 4; i++) {
        fans.push(sarr(g, 700, 240, 104 + i * 92, 198, C.teal, widths[i]));
      }
      var gate = panel(g, 300, 330, 360, 66, { fill: "#101820" });
      eqLine(gate, 330, 371, [
        { t: "write " }, { t: "r" }, { t: "t", m: "sub" }, { t: " \u2299 a" }, { t: "t", m: "sub" },
        { t: "  into target memory" }
      ]);
      var feed = sarr(g, 720, 268, 560, 328, C.teal, 1.6);
      var note = TX(g, 480, 436, "the decoder recurrently reviews the source instead of reading it once per step",
        { "font-size": 15, "text-anchor": "middle", fill: C.ink });
      var note2 = TX(g, 480, 462, "stacked layers add multi-hop relational reasoning",
        { "font-size": 14, "text-anchor": "middle", fill: C.sub });
      return {
        update: function (t) {
          var e = ease(t);
          for (var k = 0; k < fans.length; k++) {
            fans[k].grow(clamp((e - 0.05 * k) * 2, 0, 1));
          }
          gate.setAttribute("opacity", String(clamp((e - 0.5) * 2.5, 0, 1)));
          feed.grow(clamp((e - 0.4) * 2.5, 0, 1));
          note.setAttribute("opacity", String(clamp((e - 0.6) * 3, 0, 1)));
          note2.setAttribute("opacity", String(clamp((e - 0.72) * 3, 0, 1)));
        }
      };
    });

  /* ---------- scene 5: results ---------- */
  step("Same architecture, three tasks: the memory tapes win on language modeling, help on sentiment, and reach state-of-the-art inference - with more parameters.",
    "Table 1 (PTB perplexity) and Table 3 (SNLI accuracy) from the paper",
    function (g) {
      function bars(gx, title, vals, labels, scale, colorLast, unit) {
        var p = panel(g, gx, 110, 425, 350, { title: title });
        var baseY = 400, maxH = 210, xs = gx + 42, pitch = 92, i;
        var rects = [], vts = [];
        for (i = 0; i < vals.length; i++) {
          var bx = xs + i * pitch;
          rects.push(S("rect", { x: bx, y: baseY, width: 56, height: 0, rx: 4,
            fill: colorLast && i === vals.length - 1 ? C.teal : "#33404e" }, p));
          vts.push(TX(p, bx + 28, baseY - 8, String(vals[i]), { "font-size": 14, "text-anchor": "middle", fill: C.ink, opacity: 0 }));
          TX(p, bx + 28, baseY + 24, labels[i], { "font-size": 12, "text-anchor": "middle", fill: C.sub });
        }
        S("line", { x1: gx + 24, y1: baseY, x2: gx + 400, y2: baseY, stroke: C.line, "stroke-width": 1.5 }, p);
        TX(p, gx + 212, baseY + 52, unit, { "font-size": 12, "text-anchor": "middle", fill: C.dim });
        return { rects: rects, vts: vts, vals: vals, scale: scale, baseY: baseY };
      }
      var lm = bars(40, "PTB perplexity - lower is better",
        [141, 115, 108, 102], ["KN5", "LSTM", "LSTMN", "LSTMN x3"],
        function (v) { return (v / 150) * 210; }, true, "memory size 300 for all models");
      var snli = bars(495, "SNLI accuracy - higher is better",
        [77.6, 83.5, 86.1, 86.3], ["LSTM", "L-att", "mLSTM", "deep fusion"],
        function (v) { return ((v - 70) / 25) * 210; }, true, "deep fusion uses the most parameters");
      function setGroup(gr, t) {
        var e = ease(t), i;
        for (i = 0; i < gr.rects.length; i++) {
          var a = clamp((e - 0.08 * i) * 1.8, 0, 1);
          var h = gr.scale(gr.vals[i]) * a;
          gr.rects[i].setAttribute("height", String(h));
          gr.rects[i].setAttribute("y", String(gr.baseY - h));
          gr.vts[i].setAttribute("opacity", String(a));
          gr.vts[i].setAttribute("y", String(gr.baseY - h - 8));
        }
      }
      return {
        update: function (t) { setGroup(lm, t); setGroup(snli, t); }
      };
    });

  /* ---------- scene 6: headline ---------- */
  step("The LSTMN keeps the LSTM's gates but gives every token a permanent slot - attention inside the cell, relations without supervision.",
    "Cheng, Dong & Lapata - EMNLP 2016",
    function (g) {
      TX(g, 480, 170, "A memory network inside every LSTM cell",
        { "font-size": 30, "text-anchor": "middle", "font-weight": 800, fill: C.ink });
      TX(g, 480, 208, "attention over long-term memories makes the state update non-Markovian",
        { "font-size": 16, "text-anchor": "middle", fill: C.sub });
      var tiles = [
        { t: "two tapes", s: "hidden + memory,\none slot per token", c: C.blue },
        { t: "look back", s: "attention picks the\nrelevant slots", c: C.teal },
        { t: "no supervision", s: "relations induced by\nthe task gradient", c: C.orange },
        { t: "ahead of time", s: "attention over stored\npositions, pre-transformer", c: C.red }
      ];
      var i, els = [];
      for (i = 0; i < 4; i++) {
        var tx = 52 + i * 222;
        var p = panel(g, tx, 250, 200, 150, { tcolor: tiles[i].c });
        TX(p, tx + 100, 288, tiles[i].t, { "font-size": 17, "text-anchor": "middle", "font-weight": 700, fill: tiles[i].c });
        var parts = tiles[i].s.split("\n");
        TX(p, tx + 100, 322, parts[0], { "font-size": 13, "text-anchor": "middle", fill: C.sub });
        TX(p, tx + 100, 344, parts[1], { "font-size": 13, "text-anchor": "middle", fill: C.sub });
        els.push(p);
      }
      var foot = TX(g, 480, 448, "Cheng, Dong & Lapata - EMNLP 2016 - arXiv 1601.06733",
        { "font-size": 14, "text-anchor": "middle", fill: C.dim });
      return {
        update: function (t) {
          var e = ease(t);
          for (var k = 0; k < els.length; k++) {
            els[k].setAttribute("opacity", String(clamp((e - 0.1 * k) * 2.5, 0, 1)));
          }
          foot.setAttribute("opacity", String(clamp((e - 0.5) * 2.5, 0, 1)));
        }
      };
    });  function mount(el) {
    var DUR = 2600, HOLD = 500;
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 52, "LSTM Reader", { "font-size": 27, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 82, "Cheng, Dong & Lapata — EMNLP 2016 — an LSTM cell with a memory network inside: attention over long-term memory", { "font-size": 14, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var gr = S("g", { display: "none" }, svg);
      return { g: gr, api: st.build(gr) };
    });
    var style = document.createElement("style");
    style.textContent =
      ".pwa-ctl{display:flex;align-items:center;gap:10px;margin-top:12px;flex-wrap:wrap;}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;border:none;border-radius:10px;cursor:pointer;font-family:inherit;}" +
      ".pwa-nav{background:#3b82f6;color:#fff;}" +
      ".pwa-play{background:#2dd4bf;color:#04231c;}" +
      ".pwa-cap{flex:1 1 240px;font-size:15px;color:#c6d0da;}" +
      ".pwa-ind{font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;}";
    root.appendChild(style);
    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    root.appendChild(bar);
    function btn(label, cls, title) {
      var b = document.createElement("button");
      b.className = cls;
      if (title) b.title = title;
      bar.appendChild(b);
      return b;
    }
    var bPrev = btn("◀ Prev", "pwa-nav", "Previous step");
    var bPlay = btn("Pause", "pwa-play", "Play / pause");
    var bNext = btn("Next ▶", "pwa-nav", "Next step");
    var capTx = document.createElement("div");
    capTx.className = "pwa-cap";
    bar.appendChild(capTx);
    var indTx = document.createElement("div");
    indTx.className = "pwa-ind";
    bar.appendChild(indTx);
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var q = new URLSearchParams(location.search).get("step");
    if (q !== null) {
      idx = clamp((parseInt(q, 10) || 1) - 1, 0, scenes.length - 1);
      t = 1;
      playing = false;
    }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      t = 1;
      playing = false;
    }
    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      footerTx.textContent = STEPS[idx].footer;
      capTx.textContent = STEPS[idx].caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      if (last === null) last = ts;
      var dt = ts - last;
      last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) {
          t = 0;
          idx = (idx + 1) % scenes.length;
        }
      }
      render();
      raf = requestAnimationFrame(tick);
    }
    bPrev.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = playing ? 0 : 1; render(); };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = playing ? 0 : 1; render(); };
    bPlay.onclick = function () { playing = !playing; last = null; render(); };
    render();
    raf = requestAnimationFrame(tick);
    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      root.remove();
    };
  }

  window.PaperAnim = { mount: mount };
})();
