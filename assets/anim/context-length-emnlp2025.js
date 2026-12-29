/* Context Length Alone Hurts LLM Performance Despite Perfect Retrieval (Findings of EMNLP 2025)
 * — Du, Tian, Ronanki, Rongali, Bodapati, Galstyan, Wells, Schwartz, Huerta, Peng.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with the site's other paper animations.
 * Usage: <script src="assets/anim/context-length-emnlp2025.js"></script>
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
  /* ---------- scene 1: the claim under test ---------- */
  step("Prior work blames long-context failures on retrieval: the model loses the evidence. This paper splits the two - can the model recite the evidence (exact match), and can it then solve the task? As context grows, the answers diverge.",
    "two questions, measured separately: recite it, then use it",
    function (g) {
      var pA = panel(g, 40, 110, 430, 340, { title: "The usual story", tcolor: C.red });
      var la = [
        "\"Lost in the middle\": models",
        "miss evidence buried in long",
        "inputs, so accuracy falls.",
        "",
        "Implied diagnosis: long-context",
        "failures are retrieval failures.",
        "Fix retrieval, fix accuracy."
      ];
      var lts = la.map(function (s, k) {
        return TX(pA, 70, 175 + k * 26, s, { "font-size": 15, fill: k === 0 ? C.ink : C.sub, opacity: 0 });
      });
      var pB = panel(g, 490, 110, 430, 340, { title: "This paper's test", tcolor: C.teal });
      var lb = [
        "Probe 1 - retrieval: recite the",
        "evidence verbatim, scored by",
        "exact match, 1 or 0.",
        "",
        "Probe 2 - solving: answer the",
        "real task (GSM8K, MMLU,",
        "HumanEval, VarSum).",
        "",
        "Grow the input; compare."
      ];
      var ltb = lb.map(function (s, k) {
        return TX(pB, 520, 175 + k * 26, s, { "font-size": 15, fill: k === 4 ? C.teal : C.sub, opacity: 0 });
      });
      var a1 = sarr(g, 470, 280, 490, 280, C.dim, 3);
      return {
        update: function (t) {
          var e = ease(t);
          for (var k = 0; k < lts.length; k++) lts[k].setAttribute("opacity", String(clamp((e - 0.05 * k) * 3, 0, 1)));
          for (var m = 0; m < ltb.length; m++) ltb[m].setAttribute("opacity", String(clamp((e - 0.3 - 0.05 * m) * 3, 0, 1)));
          a1.grow(clamp((e - 0.25) * 2, 0, 1));
        }
      };
    });

  /* ---------- scene 2: benchmark construction [E][D][Q] ---------- */
  step("Every input is built the same way: evidence block E, then D distraction tokens, then the question Q at the end. Distraction is a Paul Graham essay, pure whitespace, or attention masking; length sweeps 0 to 30000 tokens on Llama-3.1-8B and Mistral-v0.3-7B.",
    "x = [E] [D] [Q] — evidence first, question last",
    function (g) {
      var p = panel(g, 40, 108, 880, 96, {});
      var bE = S("rect", { x: 60, y: 128, width: 150, height: 56, rx: 8, fill: "#123328", stroke: C.teal, "stroke-width": 2 }, p);
      TX(p, 135, 152, "E evidence", { "font-size": 15, "text-anchor": "middle", fill: C.teal, "font-weight": 700 });
      TX(p, 135, 172, "the needed facts", { "font-size": 12, "text-anchor": "middle", fill: C.sub });
      var bD = S("rect", { x: 222, y: 128, width: 470, height: 56, rx: 8, fill: "#1a222c", stroke: C.orange, "stroke-width": 2, "stroke-dasharray": "6 4" }, p);
      TX(p, 457, 152, "D distraction — grows with context length", { "font-size": 15, "text-anchor": "middle", fill: C.orange, "font-weight": 700 });
      TX(p, 457, 172, "0 / 7500 / 15000 / 30000 tokens", { "font-size": 12, "text-anchor": "middle", fill: C.sub });
      var bQ = S("rect", { x: 704, y: 128, width: 196, height: 56, rx: 8, fill: "#152638", stroke: C.blue, "stroke-width": 2 }, p);
      TX(p, 802, 152, "Q question", { "font-size": 15, "text-anchor": "middle", fill: C.blue, "font-weight": 700 });
      TX(p, 802, 172, "the actual task", { "font-size": 12, "text-anchor": "middle", fill: C.sub });
      var kinds = [
        ["Essay filler", "Paul Graham essays", "real words, real distraction", C.blue],
        ["Whitespace", "25000 spaces at 30K", "minimal distraction, max length", C.orange],
        ["Attention masking", "masks D from attention", "forces the model to look away", C.red]
      ];
      var cards = [];
      for (var i = 0; i < 3; i++) {
        var tx = 40 + i * 300;
        var cp = panel(g, tx, 240, 280, 150, { title: kinds[i][0], tcolor: kinds[i][3] });
        var cts = [kinds[i][1], kinds[i][2]].map(function (s, k) {
          return TX(cp, tx + 140, 300 + k * 30, s, { "font-size": 14, "text-anchor": "middle", fill: k === 0 ? C.ink : C.sub, opacity: 0 });
        });
        cards.push(cts);
      }
      var note = TX(g, 480, 440, "evidence sits in one consecutive block at the start; the question is always last", { "font-size": 15, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      var note2 = TX(g, 480, 468, "a control swaps evidence after the question - the degradation barely moves", { "font-size": 14, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      return {
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < 3; i++) {
            for (var k = 0; k < cards[i].length; k++) {
              cards[i][k].setAttribute("opacity", String(clamp((e - 0.25 - 0.12 * i - 0.06 * k) * 3, 0, 1)));
            }
          }
          note.setAttribute("opacity", String(clamp((e - 0.65) * 3, 0, 1)));
          note2.setAttribute("opacity", String(clamp((e - 0.75) * 3, 0, 1)));
        }
      };
    });

  /* ---------- scene 3: the headline collapse ---------- */
  step("The headline: retrieval stays near-perfect while accuracy craters. Llama retrieves 970 of 1000 MMLU evidence items exactly at 30K tokens, yet its MMLU accuracy drops 24.2%; Llama's VarSum score falls 59 points with only 8 lost recitations.",
    "retrieval: 970 of 1000 exact — accuracy: -24.2%",
    function (g) {
      var pL = panel(g, 40, 110, 430, 240, { title: "Retrieval (exact match)", tcolor: C.teal });
      TX(pL, 255, 158, "misses stay <= 8.2%", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
      var ptsR = [[80, 300], [170, 296], [260, 299], [350, 303], [440, 310]];
      var rline = S("polyline", { points: ptsR.map(function (q) { return q.join(","); }).join(" "), fill: "none", stroke: C.teal, "stroke-width": 3, opacity: 0 }, pL);
      TX(pL, 90, 330, "0", { "font-size": 12, fill: C.dim });
      TX(pL, 410, 330, "30000 tokens", { "font-size": 12, fill: C.dim, "text-anchor": "end" });
      var pR = panel(g, 490, 110, 430, 240, { title: "Accuracy (solving)", tcolor: C.red });
      TX(pR, 705, 158, "taller bar = more degradation", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
      var bars = [[570, 26, C.dim], [650, 60, C.dim], [730, 92, C.dim], [810, 120, C.red]];
      var blabs = ["0", "7500", "15000", "30000"];
      var rects = [];
      for (var i = 0; i < 4; i++) {
        var r = S("rect", { x: bars[i][0], y: 310 - bars[i][1], width: 56, height: bars[i][1], rx: 4, fill: bars[i][2], opacity: 0 }, pR);
        var bt = TX(pR, bars[i][0] + 28, 330, blabs[i], { "font-size": 12, "text-anchor": "middle", fill: C.dim });
        rects.push([r, bt]);
      }
      var tile = panel(g, 40, 372, 880, 96, {});
      var big = TX(tile, 480, 415, "-59 points on VarSum", { "font-size": 30, "text-anchor": "middle", fill: C.red, "font-weight": 800, opacity: 0 });
      var sub = TX(tile, 480, 448, "with only 8 lost exact recitations — 13.9%-85% degradation across 5 models, most of it inside the first 7k tokens", { "font-size": 14, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      return {
        update: function (t) {
          var e = ease(t);
          rline.setAttribute("opacity", String(clamp(e * 1.6, 0, 1)));
          for (var i = 0; i < 4; i++) {
            var gg = clamp((e - 0.15 * i - 0.2) * 3, 0, 1);
            rects[i][0].setAttribute("opacity", String(gg));
            rects[i][0].setAttribute("height", String(bars[i][1] * gg));
            rects[i][0].setAttribute("y", String(310 - bars[i][1] * gg));
            rects[i][1].setAttribute("opacity", String(gg));
          }
          big.setAttribute("opacity", String(clamp((e - 0.6) * 2.5, 0, 1)));
          sub.setAttribute("opacity", String(clamp((e - 0.72) * 2.5, 0, 1)));
        }
      };
    });  /* ---------- scene 4: whitespace and masking still hurt ---------- */
  step("Is it only the essay's meaning? No. Pure whitespace - zero semantic distraction - still costs Llama 48 points of VarSum at 30000 tokens, and attention masking drives Llama's HumanEval down 50% against 19.4% with whitespace. Even evidence moved after the question still degrades up to 20%.",
    "the length itself is the problem, not the filler",
    function (g) {
      var pA = panel(g, 40, 110, 430, 210, { title: "Whitespace filler", tcolor: C.orange });
      var la = [
        "25000 spaces at 30000 tokens:",
        "Llama VarSum -48, Mistral",
        "GSM8K -30, and every model",
        "task loses >= 7%.",
        "",
        "No words to mislead -",
        "only raw length."
      ];
      var lts = la.map(function (s, k) {
        return TX(pA, 70, 172 + k * 21, s, { "font-size": 14, fill: k === 1 ? C.orange : C.sub, opacity: 0 });
      });
      var pB = panel(g, 490, 110, 430, 210, { title: "Attention masking", tcolor: C.red });
      var lb = [
        "Masks D from attention:",
        ">= 7.9% degradation at 30000",
        "for both models.",
        "Llama HumanEval -50% masked",
        "vs 19.4% with whitespace.",
        "Can't hide the filler either -",
        "it still hurts."
      ];
      var ltb = lb.map(function (s, k) {
        return TX(pB, 520, 172 + k * 21, s, { "font-size": 14, fill: k === 3 ? C.red : C.sub, opacity: 0 });
      });
      var tile = panel(g, 40, 350, 880, 110, {});
      var t1 = TX(tile, 250, 396, "control: evidence after Q", { "font-size": 15, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
      var t2 = TX(tile, 250, 424, "swap E and Q order:", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
      var t3 = TX(tile, 250, 444, "still up to 20% / 17%", { "font-size": 15, "text-anchor": "middle", fill: C.orange, "font-weight": 700 });
      var t4 = TX(tile, 690, 396, "position is not the story", { "font-size": 15, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
      var t5 = TX(tile, 690, 424, "length alone degrades", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
      var t6 = TX(tile, 690, 444, "performance across 5 models", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
      var tt = [t1, t2, t3, t4, t5, t6].map(function (n) { n.setAttribute("opacity", 0); return n; });
      return {
        update: function (t) {
          var e = ease(t);
          for (var k = 0; k < lts.length; k++) lts[k].setAttribute("opacity", String(clamp((e - 0.05 * k) * 3, 0, 1)));
          for (var m = 0; m < ltb.length; m++) ltb[m].setAttribute("opacity", String(clamp((e - 0.25 - 0.05 * m) * 3, 0, 1)));
          for (var q = 0; q < tt.length; q++) tt[q].setAttribute("opacity", String(clamp((e - 0.7 - 0.04 * q) * 3, 0, 1)));
        }
      };
    });

  /* ---------- scene 5: closed models ---------- */
  step("Closed models are not immune, just differently shaped. With whitespace filler at 30000 tokens, GPT-4o and Gemini hold VarSum at 100.0 with zero drop, and Gemini even gains 8.6 points on GSM8K - but Claude-3.5's MMLU accuracy collapses by 67.6 points.",
    "GPT-4o and Gemini: VarSum intact — Claude-3.5 MMLU -67.6",
    function (g) {
      var rows = [
        ["GPT-4o", "100.0", "0.0", "GPT-4o"],
        ["Claude-3.5", "90.2", "-67.6", "Claude-3.5"],
        ["Gemini", "100.0", "-3.9", "Gemini"]
      ];
      TX(g, 200, 148, "model", { "font-size": 14, fill: C.dim });
      TX(g, 560, 148, "VarSum at 30000", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      TX(g, 790, 148, "MMLU drop at 30000", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      var rowEls = [];
      for (var i = 0; i < 3; i++) {
        var y = 165 + i * 52;
        var rp = panel(g, 40, y, 880, 44, {});
        var isBad = rows[i][0] === "Claude-3.5";
        var n1 = TX(rp, 70, y + 29, rows[i][0], { "font-size": 16, fill: C.ink, "font-weight": 700, opacity: 0 });
        var n2 = TX(rp, 560, y + 29, rows[i][1], { "font-size": 16, "text-anchor": "middle", fill: C.teal, opacity: 0 });
        var n3 = TX(rp, 790, y + 29, rows[i][2], { "font-size": 16, "text-anchor": "middle", fill: isBad ? C.red : C.sub, "font-weight": isBad ? 800 : 400, opacity: 0 });
        rowEls.push([n1, n2, n3]);
      }
      var note = TX(g, 480, 360, "whitespace filler, whitespace columns of Table 2 - 0.0 means no change from the short-input baseline", { "font-size": 14, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      var tile = panel(g, 40, 388, 880, 82, {});
      var big = TX(tile, 480, 425, "Gemini gains +8.6 on GSM8K", { "font-size": 22, "text-anchor": "middle", fill: C.teal, "font-weight": 800, opacity: 0 });
      var sub = TX(tile, 480, 452, "longer context is not automatically worse - and not automatically safe either", { "font-size": 14, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      return {
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < 3; i++) {
            for (var k = 0; k < 3; k++) {
              rowEls[i][k].setAttribute("opacity", String(clamp((e - 0.1 * i - 0.06 * k) * 3, 0, 1)));
            }
          }
          note.setAttribute("opacity", String(clamp((e - 0.55) * 3, 0, 1)));
          big.setAttribute("opacity", String(clamp((e - 0.65) * 2.5, 0, 1)));
          sub.setAttribute("opacity", String(clamp((e - 0.78) * 2.5, 0, 1)));
        }
      };
    });

  /* ---------- scene 6: headline — retrieve, then recite ---------- */
  step("The fix follows the diagnosis: if retrieval is fine and solving is what breaks, shrink what the solver sees. A two-call retrieve-then-recite prompt lifts Mistral's GSM8K at 26250 tokens from 35.5 to 66.7 - up to 31.2 points - and adds up to 4% on RULER, against degradations of 13.9%-85% without it.",
    "shrink the input: 35.5 -> 66.7 at 26250 tokens",
    function (g) {
      var pA = panel(g, 40, 110, 400, 180, { title: "Before", tcolor: C.red });
      TX(pA, 240, 190, "35.5", { "font-size": 40, "text-anchor": "middle", fill: C.red, "font-weight": 800 });
      TX(pA, 240, 222, "Mistral GSM8K at 26250 tokens,", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
      TX(pA, 240, 242, "full essay in context", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
      var pB = panel(g, 520, 110, 400, 180, { title: "After: retrieve, then recite", tcolor: C.teal });
      TX(pB, 720, 190, "66.7", { "font-size": 40, "text-anchor": "middle", fill: C.teal, "font-weight": 800 });
      TX(pB, 720, 222, "call 1 quotes the evidence E,", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
      TX(pB, 720, 242, "call 2 solves [E'] [Q] - a tiny prompt", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
      var a1 = sarr(g, 440, 200, 520, 200, C.teal, 4);
      var tiles = [
        ["+31.2", "max points recovered,", "gap under 10% of baseline", C.teal],
        ["+4%", "on RULER QA for GPT-4o,", "from 128K down to 4K", C.blue],
        ["13.9%-85%", "degradation without it,", "across all 5 models", C.red]
      ];
      var cardEls = [];
      for (var i = 0; i < 3; i++) {
        var tx = 40 + i * 300;
        var cp = panel(g, tx, 320, 280, 130, {});
        var n1 = TX(cp, tx + 140, 362, tiles[i][0], { "font-size": 26, "text-anchor": "middle", fill: tiles[i][3], "font-weight": 800, opacity: 0 });
        var n2 = TX(cp, tx + 140, 392, tiles[i][1], { "font-size": 13, "text-anchor": "middle", fill: C.sub, opacity: 0 });
        var n3 = TX(cp, tx + 140, 412, tiles[i][2], { "font-size": 13, "text-anchor": "middle", fill: C.sub, opacity: 0 });
        cardEls.push([n1, n2, n3]);
      }
      return {
        update: function (t) {
          var e = ease(t);
          a1.grow(clamp(e * 2, 0, 1));
          for (var i = 0; i < 3; i++) {
            for (var k = 0; k < 3; k++) {
              cardEls[i][k].setAttribute("opacity", String(clamp((e - 0.3 - 0.1 * i - 0.05 * k) * 3, 0, 1)));
            }
          }
        }
      };
    });function mount(el) {
    var DUR = 2600, HOLD = 500;
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 52, "Context Length Alone", { "font-size": 27, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 82, "Du, Tian et al. — Findings of EMNLP 2025 — perfect retrieval still cannot save a long prompt", { "font-size": 14, fill: C.sub });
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
