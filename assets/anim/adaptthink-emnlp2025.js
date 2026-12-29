/* assets/anim/adaptthink-emnlp2025.js — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/gpt3-neurips2020.js.
 * Usage: <script src="assets/anim/adaptthink-emnlp2025.js"></script>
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
  function seg(t, a, b) { return clamp((t - a) / (b - a), 0, 1); }

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", gray: "#8b98a5"
  };

  /* scene fade helper: element visible between t=a and t=b (then stays) */
  function A(el, a, b) {
    el._fa = a; el._fb = b;
    return el;
  }
  function fadeAll(list, t) {
    for (var i = 0; i < list.length; i++) {
      var e = list[i];
      if (!e._fa) continue;
      e.setAttribute("opacity", ease(seg(t, e._fa, e._fb)));
    }
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ============ scene 1 — the thinking tax ============ */
  step(
    "Figure 2 pilot: at MATH level 1, NoThinking matches Thinking accuracy (95.6 vs 94.9) with 300 tokens instead of 2,033.",
    "On easy problems, thinking changes nothing and costs 6.8x the tokens.",
    function (g) {
      var F = [];
      var think = [2033, 2182, 2807, 3774, 5727];
      var noth = [300, 392, 522, 719, 1038];
      var accT = ["94.9", "94.6", "97.6", "91.7", "82.6"];
      var accN = ["95.6", "91.3", "91.1", "75.8", "57.6"];
      var base = 400, scale = 0.0436;
      var head = A(TX(g, 40, 118, "The thinking tax (Figure 2, DeepSeek-R1-Distill-Qwen-7B)", { "font-size": 17, "font-weight": 700, fill: C.ink }), 0.0, 0.1);
      /* legend */
      var lg1 = S("rect", { x: 620, y: 104, width: 14, height: 14, rx: 3, fill: C.blue }, g);
      var lg1t = TX(g, 640, 116, "Thinking", { "font-size": 13, fill: C.sub });
      var lg2 = S("rect", { x: 750, y: 104, width: 14, height: 14, rx: 3, fill: C.teal }, g);
      var lg2t = TX(g, 770, 116, "NoThinking", { "font-size": 13, fill: C.sub });
      F.push(lg1, lg1t, lg2, lg2t);
      /* axis */
      var axis = S("line", { x1: 70, y1: base, x2: 890, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
      F.push(axis);
      var bars = [];
      for (var i = 0; i < 5; i++) {
        var cx = 145 + i * 160;
        var hT = Math.round(think[i] * scale), hN = Math.round(noth[i] * scale);
        var bT = S("rect", { x: cx - 52, y: base - hT, width: 46, height: hT, rx: 3, fill: C.blue, opacity: 0.85 }, g);
        var bN = S("rect", { x: cx + 6, y: base - hN, width: 46, height: hN, rx: 3, fill: C.teal, opacity: 0.95 }, g);
        bars.push(A(bT, 0.08 + i * 0.09, 0.16 + i * 0.09), A(bN, 0.12 + i * 0.09, 0.2 + i * 0.09));
        var vT = A(TX(g, cx - 29, base - hT - 8, accT[i], { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" }), 0.16 + i * 0.09, 0.24 + i * 0.09);
        var vN = A(TX(g, cx + 29, base - hN - 8, accN[i], { "font-size": 12.5, fill: C.teal, "text-anchor": "middle" }), 0.2 + i * 0.09, 0.28 + i * 0.09);
        bars.push(vT, vN);
        var lvT = A(TX(g, cx, base + 24, "MATH " + (i + 1), { "font-size": 13.5, fill: C.dim, "text-anchor": "middle" }), 0.08 + i * 0.09, 0.16 + i * 0.09);
        bars.push(lvT);
      }
      var co = A(TX(g, 480, 152, "level 1: same accuracy (95.6 vs 94.9) for 6.8x fewer tokens", { "font-size": 15, fill: C.orange, "font-weight": 700, "text-anchor": "middle" }), 0.6, 0.72);
      var note = A(TX(g, 480, 462, "label above bars: accuracy · bar height: response length in tokens", { "font-size": 13, fill: C.dim, "text-anchor": "middle" }), 0.78, 0.9);
      F.push(head, co, note);
      for (var j = 0; j < bars.length; j++) F.push(bars[j]);
      function upd(t) { fadeAll(F, t); }
      return { update: upd };
    }
  );

  /* ============ scene 2 — one token decides ============ */
  step(
    "Every rollout starts with a 50/50 coin flip on the first token, so both modes get gradients; the skip bonus enters the advantage.",
    "One bonus token reward makes the router learnable by plain RL.",
    function (g) {
      var F = [];
      var head = A(TX(g, 40, 118, "The router is a single token (importance-sampling rollout, Eq. 8)", { "font-size": 17, "font-weight": 700, fill: C.ink }), 0.0, 0.08);
      /* problem box */
      var pB = S("rect", { x: 395, y: 134, width: 170, height: 40, rx: 10, fill: "#1a2430", stroke: C.blue, "stroke-width": 1.5 }, g);
      var pTx = TX(g, 480, 160, "problem  x", { "font-size": 15, fill: C.blue, "text-anchor": "middle" });
      var a0 = S("line", { x1: 480, y1: 174, x2: 480, y2: 192, stroke: C.dim, "stroke-width": 2 }, g);
      /* decision diamond */
      var dia = S("polygon", { points: "480,194 645,238 480,282 315,238", fill: "#141b23", stroke: C.line, "stroke-width": 1.5 }, g);
      var dT1 = TX(g, 480, 234, "first token:", { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
      var dT2 = TX(g, 480, 254, "sampled 50/50 by pi-IS", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      /* branches */
      var l1 = S("line", { x1: 325, y1: 246, x2: 235, y2: 298, stroke: C.teal, "stroke-width": 2 }, g);
      var r1 = S("line", { x1: 635, y1: 246, x2: 725, y2: 298, stroke: C.blue, "stroke-width": 2 }, g);
      var lTx = A(TX(g, 205, 268, "</think>", { "font-size": 14, fill: C.teal, "font-family": "ui-monospace, Menlo, monospace" }), 0.3, 0.4);
      var rTx = A(TX(g, 645, 268, "thinking start", { "font-size": 14, fill: C.blue }), 0.3, 0.4);
      /* mode boxes */
      var mL = S("rect", { x: 120, y: 300, width: 220, height: 58, rx: 10, fill: "#0e2b22", stroke: C.teal, "stroke-width": 2 }, g);
      var mLt = TX(g, 230, 324, "NoThinking", { "font-size": 15, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      var mLs = TX(g, 230, 344, "direct answer, no chain-of-thought", { "font-size": 11.5, fill: C.sub, "text-anchor": "middle" });
      var mR = S("rect", { x: 620, y: 300, width: 230, height: 58, rx: 10, fill: "#12202e", stroke: C.blue, "stroke-width": 2 }, g);
      var mRt = TX(g, 735, 324, "Thinking", { "font-size": 15, "font-weight": 800, fill: C.blue, "text-anchor": "middle" });
      var mRs = TX(g, 735, 344, "CoT, up to 12,000 tokens", { "font-size": 11.5, fill: C.sub, "text-anchor": "middle" });
      /* arrows to reward */
      var al = S("line", { x1: 230, y1: 358, x2: 405, y2: 396, stroke: C.dim, "stroke-width": 1.5 }, g);
      var ar = S("line", { x1: 735, y1: 358, x2: 555, y2: 396, stroke: C.dim, "stroke-width": 1.5 }, g);
      var rB = S("rect", { x: 340, y: 398, width: 280, height: 40, rx: 10, fill: "#141b23", stroke: C.line, "stroke-width": 1.5 }, g);
      var rTx2 = TX(g, 480, 423, "verifiable reward  R(x, y)", { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
      /* advantage formula */
      var fB = S("rect", { x: 130, y: 452, width: 700, height: 38, rx: 9, fill: "#10161d", stroke: C.orange, "stroke-width": 1.5 }, g);
      var fTx = S("text", { x: 480, y: 477, fill: C.orange, "text-anchor": "middle", "font-family": "ui-monospace, Menlo, monospace", "font-size": 15.5 }, g);
      fTx.textContent = "A(x,y) = 1[y1 = </think>] · delta + R(x,y) - R";
      var fSub = S("tspan", { "font-size": 11, "baseline-shift": "-15%" }, fTx);
      fSub.textContent = "ref";
      var grp = [pB, pTx, a0, dia, dT1, dT2, l1, r1, lTx, rTx, mL, mLt, mLs, mR, mRt, mRs, al, ar, rB, rTx2, fB, fTx];
      F.push(A(head, 0.0, 0.08), A(pB, 0.04, 0.12), A(pTx, 0.04, 0.12), A(a0, 0.1, 0.16));
      F.push(A(dia, 0.14, 0.22), A(dT1, 0.16, 0.24), A(dT2, 0.16, 0.24));
      F.push(A(l1, 0.28, 0.36), A(r1, 0.28, 0.36), lTx, rTx);
      F.push(A(mL, 0.34, 0.44), A(mLt, 0.34, 0.44), A(mLs, 0.36, 0.46), A(mR, 0.34, 0.44), A(mRt, 0.34, 0.44), A(mRs, 0.36, 0.46));
      F.push(A(al, 0.5, 0.58), A(ar, 0.5, 0.58), A(rB, 0.5, 0.58), A(rTx2, 0.52, 0.6));
      F.push(A(fB, 0.66, 0.78), A(fTx, 0.66, 0.78));
      for (var k = 0; k < grp.length; k++) { if (F.indexOf(grp[k]) < 0) F.push(grp[k]); }
      function upd(t) { fadeAll(F, t); }
      return { update: upd };
    }
  );

  /* ============ scene 3 — the rule it learns + Figure 3 ratios ============ */
  step(
    "The trained router compares each mode's reference reward against the other plus the bonus delta, producing difficulty-aware routing.",
    "Skip when the direct answer is nearly as good; think when it is not.",
    function (g) {
      var F = [];
      var head = A(TX(g, 40, 118, "What the model learns to decide (Eq. 10-11)", { "font-size": 17, "font-weight": 700, fill: C.ink }), 0.0, 0.1);
      var box = S("rect", { x: 90, y: 132, width: 780, height: 68, rx: 10, fill: "#141b23", stroke: C.line }, g);
      var rule = S("text", { x: 480, y: 161, fill: C.ink, "text-anchor": "middle", "font-family": "ui-monospace, Menlo, monospace", "font-size": 16 }, g);
      rule.textContent = "skip  iff  R";
      var r1 = S("tspan", { "font-size": 11, "baseline-shift": "-15%" }, rule); r1.textContent = "nt";
      rule.textContent += "";
      var r2 = document.createTextNode(" + delta  >  R");
      rule.appendChild(r2);
      var r3 = S("tspan", { "font-size": 11, "baseline-shift": "-15%" }, rule); r3.textContent = "th";
      rule.appendChild(document.createTextNode("   and   R"));
      var r4 = S("tspan", { "font-size": 11, "baseline-shift": "-15%" }, rule); r4.textContent = "nt";
      rule.appendChild(document.createTextNode(" + delta  >  R"));
      var r5 = S("tspan", { "font-size": 11, "baseline-shift": "-15%" }, rule); r5.textContent = "ref";
      F.push(A(head, 0.0, 0.1), A(box, 0.08, 0.16), A(rule, 0.1, 0.2));
      var leg = A(TX(g, 480, 188, "R_nt, R_th, R_ref: mean reward of each mode on the reference model (K = 16) · delta = 0.05", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" }), 0.18, 0.28);
      F.push(leg);
      /* ratio bars (Figure 3, AdaptThink-7B) */
      var cap3 = A(TX(g, 90, 248, "AdaptThink-7B: share of NoThinking responses by MATH level (Figure 3)", { "font-size": 14.5, fill: C.sub }), 0.34, 0.44);
      F.push(cap3);
      var pcts = [97.7, 95.6, 84.8, 76.6, 50.7];
      var barsG = [], valsG = [];
      for (var i = 0; i < 5; i++) {
        var y = 278 + i * 38;
        S("rect", { x: 150, y: y - 6, width: 580, height: 12, rx: 6, fill: "#1a2330" }, g);
        var bar = S("rect", { x: 150, y: y - 6, width: 0, height: 12, rx: 6, fill: C.teal }, g);
        barsG.push(bar);
        var lb = TX(g, 138, y + 5, "L" + (i + 1), { "font-size": 14, fill: C.sub, "text-anchor": "end" });
        var val = TX(g, 746, y + 5, pcts[i] + "% skip", { "font-size": 14, fill: C.teal, "font-weight": 700 });
        valsG.push(A(lb, 0.44 + i * 0.07, 0.52 + i * 0.07), A(val, 0.44 + i * 0.07, 0.52 + i * 0.07));
      }
      var note = A(TX(g, 480, 472, "easy problems: skip almost always · hardest level: still thinks half the time", { "font-size": 14, fill: C.orange, "text-anchor": "middle" }), 0.82, 0.92);
      F.push(note);
      for (var k = 0; k < valsG.length; k++) F.push(valsG[k]);
      function upd(t) {
        fadeAll(F, t);
        for (var i = 0; i < 5; i++) {
          var w = (pcts[i] / 100) * 580 * ease(seg(t, 0.4 + i * 0.07, 0.56 + i * 0.07));
          barsG[i].setAttribute("width", w);
        }
      }
      return { update: upd };
    }
  );

  /* ============ scene 4 — learned in ~100 steps ============ */
  step(
    "AdaptThink's NoThinking ratio climbs to about 0.8 within ~100 steps while naive GRPO stays pinned at zero.",
    "The router emerges from outcome rewards alone — no mode labels anywhere.",
    function (g) {
      var F = [];
      var head = A(TX(g, 40, 118, "Training dynamics on MATH500 (Figure 4)", { "font-size": 17, "font-weight": 700, fill: C.ink }), 0.0, 0.1);
      var x0 = 110, x1 = 620, y0 = 420, yTop = 160;
      /* grid + axes */
      var gv = [0, 0.25, 0.5, 0.75, 1.0];
      for (var i = 0; i < gv.length; i++) {
        var gy = y0 - gv[i] * (y0 - yTop);
        S("line", { x1: x0, y1: gy, x2: x1, y2: gy, stroke: C.line, "stroke-width": 1, opacity: gv[i] === 0 ? 0 : 0.5 }, g);
        var gl = TX(g, x0 - 10, gy + 4, gv[i].toFixed(gv[i] % 1 === 0 ? 1 : 2), { "font-size": 12, fill: C.dim, "text-anchor": "end" });
        F.push(A(gl, 0.06, 0.14));
      }
      S("line", { x1: x0, y1: y0, x2: x1, y2: y0, stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: x0, y1: yTop, x2: x0, y2: y0, stroke: C.line, "stroke-width": 1.5 }, g);
      var xt = [0, 100, 200, 314];
      for (var j = 0; j < xt.length; j++) {
        var tx = x0 + (xt[j] / 314) * (x1 - x0);
        var tl = TX(g, tx, y0 + 22, xt[j] === 314 ? "314 steps" : String(xt[j]), { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
        F.push(A(tl, 0.06, 0.14));
      }
      var ylab = A(TX(g, 52, yTop - 14, "NoThinking ratio", { "font-size": 13, fill: C.sub }), 0.08, 0.16);
      F.push(ylab);
      /* GRPO flat line */
      var grpo = A(S("line", { x1: x0, y1: y0, x2: x1, y2: y0, stroke: C.red, "stroke-width": 2.5, "stroke-dasharray": "7 6" }, g), 0.1, 0.2);
      var grpoL = A(TX(g, 340, y0 - 12, "naive GRPO: never emits </think> first", { "font-size": 13, fill: C.red }), 0.62, 0.74);
      F.push(grpo, grpoL);
      /* AdaptThink curve */
      var pts = [[0, 0.0], [30, 0.0], [50, 0.05], [70, 0.3], [90, 0.6], [110, 0.76], [150, 0.8], [314, 0.82]];
      var d = "M";
      for (var p = 0; p < pts.length; p++) {
        var px = x0 + (pts[p][0] / 314) * (x1 - x0);
        var py = y0 - pts[p][1] * (y0 - yTop);
        d += (p === 0 ? "" : " L") + px.toFixed(1) + "," + py.toFixed(1);
      }
      var curve = A(S("path", { d: d, fill: "none", stroke: C.teal, "stroke-width": 3, "stroke-linecap": "round" }, g), 0.12, 0.2);
      var clen = curve.getTotalLength ? curve.getTotalLength() : 600;
      curve.setAttribute("stroke-dasharray", String(clen));
      var annT = A(TX(g, 400, 196, "AdaptThink: ~0.8 by step ~100", { "font-size": 13.5, fill: C.teal, "font-weight": 700 }), 0.72, 0.84);
      F.push(curve, annT);
      /* right card */
      var card = A(S("rect", { x: 660, y: 150, width: 262, height: 216, rx: 12, fill: "#141b23", stroke: C.line }, g), 0.44, 0.56);
      var cT = A(TX(g, 682, 182, "MATH500 response length", { "font-size": 14.5, "font-weight": 700, fill: C.ink }), 0.5, 0.6);
      var c1 = A(TX(g, 682, 216, "naive GRPO -> ~3,500 tokens,", { "font-size": 12.5, fill: C.red }), 0.56, 0.66);
      var c2 = A(TX(g, 692, 234, "then creeping back up", { "font-size": 12.5, fill: C.red }), 0.58, 0.68);
      var c3 = A(TX(g, 682, 268, "AdaptThink -> under 2,000", { "font-size": 12.5, fill: C.teal }), 0.64, 0.74);
      var c4 = A(TX(g, 692, 286, "tokens, and staying there", { "font-size": 12.5, fill: C.teal }), 0.66, 0.76);
      var c5 = A(TX(g, 682, 326, "same reward, one extra token", { "font-size": 12, fill: C.dim }), 0.7, 0.8);
      var c6 = A(TX(g, 692, 344, "is all the router needs", { "font-size": 12, fill: C.dim }), 0.72, 0.82);
      F.push(card, cT, c1, c2, c3, c4, c5, c6);
      function upd(t) {
        fadeAll(F, t);
        var e = ease(seg(t, 0.14, 0.7));
        curve.setAttribute("stroke-dashoffset", String(clen * (1 - e)));
      }
      return { update: upd };
    }
  );

  // ---- Scene 5: headline results --------------------------------------------------
  step(
    "Across GSM8K, MATH500 and AIME 2024, AdaptThink is shorter and more accurate than always-thinking and never-thinking.",
    "AdaptThink: same or better accuracy, 40-53% fewer tokens, per problem.",
    function (g) {
      var cards = [
        { x: 75, name: "GSM8K", num: "91.0", vs: "vs 87.9 always-thinking" },
        { x: 370, name: "MATH500", num: "92.0", vs: "vs 90.2 always-thinking" },
        { x: 665, name: "AIME 2024", num: "55.6", vs: "vs 53.5 always-thinking" }
      ];
      var cardEls = cards.map(function (cd, i) {
        var cg = S("g", {}, g);
        S("rect", { x: cd.x, y: 170, width: 230, height: 120, rx: 12, fill: "#12241f", stroke: C.teal, "stroke-width": 1.5 }, cg);
        TX(cg, cd.x + 115, 202, cd.name, { "text-anchor": "middle", fill: C.sub, "font-size": 14, "letter-spacing": "1px" });
        TX(cg, cd.x + 115, 252, cd.num, { "text-anchor": "middle", fill: C.teal, "font-size": 42, "font-weight": 800 });
        TX(cg, cd.x + 115, 276, cd.vs, { "text-anchor": "middle", fill: C.dim, "font-size": 12 });
        return cg;
      });
      var chips = ["+2.3 avg accuracy", "-40.1% avg length", "MMLU +6.5 (1.5B)"];
      var chipEls = [];
      var cx = 179;
      chips.forEach(function (txt) {
        var w = 34 + txt.length * 8.4;
        var cg = S("g", {}, g);
        S("rect", { x: cx, y: 320, width: w, height: 34, rx: 17, fill: "#152029", stroke: C.line }, cg);
        TX(cg, cx + w / 2, 342, txt, { "text-anchor": "middle", fill: C.ink, "font-size": 15 });
        cx += w + 40;
        chipEls.push(cg);
      });
      var strip = S("g", {}, g);
      S("rect", { x: 140, y: 398, width: 680, height: 52, rx: 10, fill: "#121a22", stroke: C.line }, strip);
      TX(strip, 480, 430, "One GSM8K problem:  3,303 thinking tokens  →  empty think + 222-token answer",
        { "text-anchor": "middle", fill: C.sub, "font-size": 14.5 });
      var srcTx = TX(g, 480, 478, "AdaptThink-7B  ·  Table 1 and Figure 6", { "text-anchor": "middle", fill: C.dim, "font-size": 13 });
      var headTx = TX(g, 480, 132, "Reasoning models can learn WHEN to think.",
        { "text-anchor": "middle", fill: C.ink, "font-size": 30, "font-weight": 800 });
      cardEls.forEach(function (el, i) { A(el, 0.05 + i * 0.1, 0.2 + i * 0.1); });
      chipEls.forEach(function (el, i) { A(el, 0.4 + i * 0.05, 0.55 + i * 0.05); });
      A(strip, 0.55, 0.7);
      A(srcTx, 0.6, 0.72);
      A(headTx, 0.72, 0.88);
      var all = cardEls.concat(chipEls, [strip, srcTx, headTx]);
      function upd(t) { fadeAll(all, t); }
      return { update: upd };
    }
  );

  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "AdaptThink: Learning When to Think", { fill: C.ink, "font-size": 28, "font-weight": 800 });
    TX(svg, 40, 84, "The first generated token decides: think, or skip straight to the answer", { fill: C.sub, "font-size": 17 });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { fill: C.dim, "font-size": 16 });
    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      var api = st.build(g) || {};
      return { g: g, api: api };
    });
    var stg = document.createElement("style");
    stg.textContent = ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;border:none;border-radius:10px;padding:8px 16px;font-size:15px;cursor:pointer;font-weight:600}" +
      ".pwa-nav{background:#3b82f6;color:#ffffff}.pwa-play{background:#2dd4bf;color:#04231c}";
    root.appendChild(stg);
    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    root.appendChild(bar);
    function btn(label, cls, aria) {
      var b = document.createElement("button");
      b.textContent = label; b.className = cls; b.setAttribute("aria-label", aria);
      bar.appendChild(b);
      return b;
    }
    var bPrev = btn("◀ Prev", "pwa-nav", "Previous step");
    var bPlay = btn("Pause", "pwa-play", "Play / pause");
    var bNext = btn("Next ▶", "pwa-nav", "Next step");
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da;";
    bar.appendChild(capTx);
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:13px;color:" + C.dim + ";font-variant-numeric:tabular-nums;";
    bar.appendChild(indTx);
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var q = new URLSearchParams(location.search).get("step");
    if (q) { idx = clamp(parseInt(q, 10) - 1, 0, scenes.length - 1); t = 1; playing = false; }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }
    function render() {
      scenes.forEach(function (sc, i) { sc.g.setAttribute("display", i === idx ? "inline" : "none"); });
      if (scenes[idx].api.update) scenes[idx].api.update(clamp(t, 0, 1));
      footerTx.textContent = STEPS[idx].footer;
      capTx.textContent = STEPS[idx].caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      if (last == null) last = ts;
      var dt = ts - last;
      last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      }
      render();
      raf = requestAnimationFrame(tick);
    }
    bPrev.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = 0; last = null; render(); };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = 0; last = null; render(); };
    bPlay.onclick = function () { playing = !playing; last = null; render(); };
    render();
    raf = requestAnimationFrame(tick);
    el._pwaDestroy = function () { cancelAnimationFrame(raf); el.innerHTML = ""; el._pwaDestroy = null; };
    return { destroy: el._pwaDestroy };
  }

  window.PaperAnim = { mount: mount };
})();