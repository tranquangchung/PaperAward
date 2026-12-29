(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  function S(tag, attrs, parent) {
    var el = document.createElementNS(NS, tag);
    for (var k in attrs) el.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(el);
    return el;
  }
  function TX(parent, x, y, str, attrs) {
    var a = attrs || {};
    a.x = x; a.y = y;
    var el = S("text", a, parent);
    el.textContent = str;
    return el;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function seg(t, a, b) { return clamp((t - a) / (b - a), 0, 1); }
  var C = { bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0", gray: "#8b98a5", green: "#3fbf7f" };
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ---------- Scene 1: the MLE dull loop ---------- */
  step(
    "A seq2seq trained by maximum likelihood learned the safe reply \"I'm 16.\" The conversation dies after 2.68 turns on average - likelihood says nothing about long-term quality.",
    "MLE maximises the probability of one reply - it has no idea what happens three turns later.",
    function (g) {
      var F = [];
      function A(el, a, b) { F.push([el, a, b]); return el; }
      A(TX(g, 60, 130, "Stage 0: MLE-trained seq2seq on 80M subtitle pairs", { "font-size": 16, fill: C.sub }), 0, 0.12);
      function bub(x, y, w, str, col) {
        var r = S("rect", { x: x, y: y, width: w, height: 40, rx: 10, fill: "#16202b", stroke: col, "stroke-width": 1.4 }, g);
        var t = TX(g, x + w / 2, y + 26, str, { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
        return [r, t];
      }
      var b1 = bub(90, 165, 200, "How old are you?", C.blue);
      var b2 = bub(130, 225, 160, "I'm 16.", C.teal);
      var defs = S("defs", {}, g);
      var mk = S("marker", { id: "d1a", viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto" }, defs);
      S("path", { d: "M 0 0 L 10 5 L 0 10 z", fill: C.gray }, mk);
      var loop = A(S("path", { d: "M 300 245 C 375 250 375 180 300 185", stroke: C.gray, "stroke-width": 2, fill: "none", "marker-end": "url(#d1a)" }, g), 0.25, 0.4);
      A(TX(g, 395, 208, "safe, boring,", { "font-size": 13, fill: C.dim }), 0.35, 0.5);
      A(TX(g, 395, 226, "dead end", { "font-size": 13, fill: C.dim }), 0.35, 0.5);
      var b3 = bub(90, 305, 200, "How old are you?", C.blue);
      var b4 = bub(130, 365, 160, "I'm 16.", C.teal);
      A(b1[0], 0.05, 0.15); A(b1[1], 0.05, 0.15);
      A(b2[0], 0.15, 0.25); A(b2[1], 0.15, 0.25);
      A(b3[0], 0.42, 0.52); A(b3[1], 0.42, 0.52);
      A(b4[0], 0.5, 0.6); A(b4[1], 0.5, 0.6);
      A(S("rect", { x: 590, y: 165, width: 310, height: 210, rx: 12, fill: "#121a23", stroke: C.line, "stroke-width": 1.5 }, g), 0.55, 0.7);
      A(TX(g, 745, 205, "the MLE chatbot's fate", { "font-size": 14, fill: C.dim, "text-anchor": "middle" }), 0.6, 0.72);
      A(TX(g, 745, 285, "2.68", { "font-size": 64, "font-weight": 800, fill: C.red, "text-anchor": "middle" }), 0.65, 0.82);
      A(TX(g, 745, 320, "avg turns per simulated dialogue", { "font-size": 14, fill: C.sub, "text-anchor": "middle" }), 0.75, 0.9);
      A(TX(g, 745, 350, "likelihood-safe replies end the chat", { "font-size": 13, fill: C.dim, "text-anchor": "middle" }), 0.85, 1);
      return {
        update: function (t) {
          for (var j = 0; j < F.length; j++) F[j][0].setAttribute("opacity", ease(seg(t, F[j][1], F[j][2])));
          loop.setAttribute("stroke-dasharray", "6 5");
        }
      };
    });

  /* ---------- Scene 2: self-play simulation of two agents ---------- */
  step(
    "The policy is initialised from the MLE model, then two virtual agents simulate whole dialogues with each other. The 0.8M simulated exchanges become the training data.",
    "Two virtual agents play both roles; every simulated exchange becomes a training seed.",
    function (g) {
      var F = [];
      function A(el, a, b) { F.push([el, a, b]); return el; }
      A(TX(g, 60, 130, "Self-play: two virtual agents simulate whole dialogues (Fig. 1)", { "font-size": 16, fill: C.sub }), 0, 0.12);
      var defs = S("defs", {}, g);
      var mk = S("marker", { id: "d2a", viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto" }, defs);
      S("path", { d: "M 0 0 L 10 5 L 0 10 z", fill: C.gray }, mk);
      // agent cards
      A(S("rect", { x: 90, y: 200, width: 220, height: 120, rx: 12, fill: "#121a23", stroke: C.teal, "stroke-width": 1.6 }, g), 0.05, 0.18);
      A(TX(g, 200, 250, "Agent A", { "font-size": 22, "font-weight": 800, fill: C.teal, "text-anchor": "middle" }), 0.1, 0.22);
      A(TX(g, 200, 282, "policy initialised from MLE", { "font-size": 13, fill: C.dim, "text-anchor": "middle" }), 0.12, 0.24);
      A(S("rect", { x: 650, y: 200, width: 220, height: 120, rx: 12, fill: "#121a23", stroke: C.orange, "stroke-width": 1.6 }, g), 0.05, 0.18);
      A(TX(g, 760, 250, "Agent B", { "font-size": 22, "font-weight": 800, fill: C.orange, "text-anchor": "middle" }), 0.1, 0.22);
      A(TX(g, 760, 282, "same model, other role", { "font-size": 13, fill: C.dim, "text-anchor": "middle" }), 0.12, 0.24);
      // exchange arrows
      A(S("path", { d: "M 315 240 L 640 240", stroke: C.gray, "stroke-width": 2, fill: "none", "marker-end": "url(#d2a)" }, g), 0.3, 0.45);
      A(TX(g, 480, 228, "turn 1:  \"I'm 16.\"", { "font-size": 14.5, fill: C.teal, "text-anchor": "middle" }), 0.35, 0.5);
      A(S("path", { d: "M 645 292 L 320 292", stroke: C.gray, "stroke-width": 2, fill: "none", "marker-end": "url(#d2a)" }, g), 0.55, 0.7);
      A(TX(g, 480, 318, "turn 2:  \"I'm 16, why are you asking?\"", { "font-size": 14.5, fill: C.orange, "text-anchor": "middle" }), 0.6, 0.75);
      // travelling dot
      var dot = A(S("circle", { cx: 315, cy: 240, r: 6, fill: C.teal }, g), 0.35, 0.4);
      // turn chips
      function chip(x, w, str, col) {
        A(S("rect", { x: x, y: 385, width: w, height: 46, rx: 9, fill: "#16202b", stroke: col, "stroke-width": 1.3 }, g), 0.72, 0.85);
        A(TX(g, x + w / 2, 414, str, { "font-size": 13.5, fill: C.ink, "text-anchor": "middle" }), 0.74, 0.87);
      }
      chip(60, 250, "1  \"How old are you?\"", C.blue);
      chip(345, 250, "2  \"I'm 16.\"", C.teal);
      chip(630, 270, "3  \"...why are you asking?\"", C.orange);
      A(TX(g, 480, 468, "0.8M simulated dialogues become training seeds - a dialogue ends when a reply repeats or 8 turns pass", { "font-size": 14, fill: C.dim, "text-anchor": "middle" }), 0.85, 1);
      return {
        update: function (t) {
          for (var j = 0; j < F.length; j++) F[j][0].setAttribute("opacity", ease(seg(t, F[j][1], F[j][2])));
          var u1 = ease(seg(t, 0.35, 0.5)), u2 = ease(seg(t, 0.6, 0.75));
          dot.setAttribute("cx", t < 0.55 ? 315 + 330 * u1 : 645 - 330 * u2);
          dot.setAttribute("cy", t < 0.55 ? 240 : 292);
        }
      };
    });

  /* ---------- Scene 3: three rewards ---------- */
  step(
    "Each candidate sentence is scored by three rewards: ease of answering (0.25), novelty versus earlier replies (0.25), and coherence with the dialogue history (0.50).",
    "Every sentence is scored by three rewards, weighted 0.25 / 0.25 / 0.50.",
    function (g) {
      var F = [];
      function A(el, a, b) { F.push([el, a, b]); return el; }
      A(TX(g, 60, 130, "Scoring one candidate reply with three rewards", { "font-size": 16, fill: C.sub }), 0, 0.12);
      A(S("rect", { x: 280, y: 152, width: 400, height: 46, rx: 10, fill: "#16202b", stroke: C.teal, "stroke-width": 1.4 }, g), 0.05, 0.18);
      A(TX(g, 480, 182, "reply:  \"I'm 16, why are you asking?\"", { "font-size": 16, fill: C.ink, "text-anchor": "middle" }), 0.1, 0.22);
      var rows = [
        ["r1", "ease of answering", "is the message easy to respond to?", 0.25, C.blue],
        ["r2", "novelty", "cosine distance to all earlier replies", 0.25, C.teal],
        ["r3", "coherence", "mutual information with dialogue history", 0.5, C.orange]
      ];
      var fills = [];
      for (var i = 0; i < rows.length; i++) {
        var y = 255 + i * 66, rw = rows[i];
        A(TX(g, 80, y, rw[0], { "font-size": 18, "font-weight": 800, fill: rw[4] }), 0.2 + i * 0.08, 0.32 + i * 0.08);
        A(TX(g, 122, y, rw[1], { "font-size": 15.5, fill: C.ink }), 0.2 + i * 0.08, 0.32 + i * 0.08);
        A(TX(g, 122, y + 21, rw[2], { "font-size": 12.5, fill: C.dim }), 0.24 + i * 0.08, 0.36 + i * 0.08);
        A(S("rect", { x: 520, y: y - 14, width: 280, height: 18, rx: 4, fill: "#121a23", stroke: C.line, "stroke-width": 1 }, g), 0.25 + i * 0.08, 0.37 + i * 0.08);
        fills.push(A(S("rect", { x: 522, y: y - 12, width: 0, height: 14, rx: 3, fill: rw[4], opacity: 0.85 }, g), 0.3 + i * 0.08, 0.4 + i * 0.08));
        A(TX(g, 826, y, "x " + rw[3].toFixed(2), { "font-size": 16, "font-weight": 700, fill: rw[4] }), 0.3 + i * 0.08, 0.42 + i * 0.08);
      }
      A(TX(g, 480, 452, "r = 0.25 r1 + 0.25 r2 + 0.50 r3", { "font-size": 19, "font-weight": 700, fill: C.ink, "text-anchor": "middle" }), 0.68, 0.82);
      A(TX(g, 480, 478, "bar length = reward weight - replies on the dull-response list score near zero", { "font-size": 13, fill: C.dim, "text-anchor": "middle" }), 0.78, 0.92);
      return {
        update: function (t) {
          for (var j = 0; j < F.length; j++) F[j][0].setAttribute("opacity", ease(seg(t, F[j][1], F[j][2])));
          for (var i = 0; i < fills.length; i++) {
            var w = 276 * (rows[i][3] / 0.5);
            fills[i].setAttribute("width", w * ease(seg(t, 0.42 + i * 0.09, 0.72 + i * 0.09)));
          }
        }
      };
    });

  /* ---------- Scene 4: REINFORCE + baseline + curriculum ---------- */
  step(
    "Training optimises REINFORCE with a baseline b, while the MLE loss is annealed: first with mutual-information rewards, then with the dialogue rewards, until L = 0.",
    "REINFORCE with a baseline, plus an MLE loss annealed from full weight to zero.",
    function (g) {
      var F = [];
      function A(el, a, b) { F.push([el, a, b]); return el; }
      // left: REINFORCE with baseline
      A(TX(g, 60, 130, "REINFORCE with a baseline", { "font-size": 16, fill: C.sub }), 0, 0.12);
      A(S("rect", { x: 60, y: 148, width: 400, height: 52, rx: 10, fill: "#121a23", stroke: C.line, "stroke-width": 1.3 }, g), 0.05, 0.18);
      A(TX(g, 260, 181, "grad J = (r - b) x grad log pi(a | s)", { "font-size": 17, fill: C.ink, "text-anchor": "middle", "font-weight": 600 }), 0.1, 0.24);
      A(S("line", { x1: 80, y1: 320, x2: 440, y2: 320, stroke: C.line, "stroke-width": 1.5 }, g), 0.25, 0.38);
      A(S("line", { x1: 80, y1: 285, x2: 440, y2: 285, stroke: C.gray, "stroke-width": 1.5, "stroke-dasharray": "6 5" }, g), 0.3, 0.42);
      A(TX(g, 448, 290, "b", { "font-size": 16, "font-weight": 700, fill: C.gray }), 0.32, 0.44);
      var dots = [
        [110, 245], [150, 315], [185, 255], [220, 330], [255, 262],
        [290, 310], [325, 240], [360, 322], [395, 268], [425, 305]
      ];
      for (var i = 0; i < dots.length; i++) {
        A(S("circle", { cx: dots[i][0], cy: dots[i][1], r: 5, fill: C.red, opacity: 0.85 }, g), 0.35 + i * 0.02, 0.5 + i * 0.02);
        A(S("line", { x1: dots[i][0], y1: dots[i][1], x2: dots[i][0], y2: 285, stroke: C.teal, "stroke-width": 1.3, opacity: 0.7 }, g), 0.55 + i * 0.02, 0.7 + i * 0.02);
      }
      A(TX(g, 80, 360, "red dots: sentence rewards r - teal ties each to the baseline b", { "font-size": 13, fill: C.dim }), 0.72, 0.85);
      A(TX(g, 80, 382, "the baseline subtracts the batch average, so lucky sentences stop", { "font-size": 13, fill: C.dim }), 0.78, 0.9);
      A(TX(g, 80, 404, "being over-rewarded - gradient variance drops", { "font-size": 13, fill: C.dim }), 0.82, 0.95);
      // right: curriculum L -> 0
      A(TX(g, 560, 130, "Curriculum: anneal the MLE weight L", { "font-size": 16, fill: C.sub }), 0.1, 0.22);
      A(S("rect", { x: 825, y: 160, width: 115, height: 220, rx: 8, fill: "#121a23", stroke: C.line, "stroke-width": 1.3 }, g), 0.15, 0.28);
      var mleBar = S("rect", { x: 827, y: 162, width: 111, height: 216, rx: 6, fill: C.blue, opacity: 0.8 }, g);
      var rlBar = S("rect", { x: 827, y: 378, width: 111, height: 0, rx: 6, fill: C.teal, opacity: 0.8 }, g);
      A(mleBar, 0.2, 0.32); A(rlBar, 0.2, 0.32);
      A(TX(g, 813, 200, "MLE", { "font-size": 14, "font-weight": 700, fill: C.blue, "text-anchor": "end" }), 0.25, 0.38);
      A(TX(g, 813, 350, "RL", { "font-size": 14, "font-weight": 700, fill: C.teal, "text-anchor": "end" }), 0.25, 0.38);
      var lTx = A(TX(g, 882, 415, "L = 1.0", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" }), 0.3, 0.42);
      A(TX(g, 560, 190, "start: trust the MLE model", { "font-size": 13.5, fill: C.dim }), 0.35, 0.5);
      A(TX(g, 560, 214, "end: pure RL - the MLE loss", { "font-size": 13.5, fill: C.dim }), 0.4, 0.55);
      A(TX(g, 560, 238, "is annealed to zero weight", { "font-size": 13.5, fill: C.dim }), 0.45, 0.6);
      A(TX(g, 560, 300, "Stage 1 runs first: mutual-", { "font-size": 13.5, fill: C.dim }), 0.6, 0.75);
      A(TX(g, 560, 322, "information reward alone kills", { "font-size": 13.5, fill: C.dim }), 0.65, 0.8);
      A(TX(g, 560, 344, "dull replies before self-play.", { "font-size": 13.5, fill: C.dim }), 0.7, 0.85);
      return {
        update: function (t) {
          for (var j = 0; j < F.length; j++) F[j][0].setAttribute("opacity", ease(seg(t, F[j][1], F[j][2])));
          var L = 1 - ease(seg(t, 0.45, 0.95));
          var hM = 216 * L, hR = 216 * (1 - L);
          mleBar.setAttribute("height", Math.max(hM, 0.01));
          mleBar.setAttribute("y", 162);
          rlBar.setAttribute("height", Math.max(hR, 0.01));
          rlBar.setAttribute("y", 162 + hM);
          lTx.textContent = "L = " + L.toFixed(1);
        }
      };
    });

  /* ---------- Scene 5: headline ---------- */
  step(
    "Result: simulated dialogues grow from 2.68 to 4.48 turns, and human judges prefer the RL dialogues 72% of the time on multi-turn quality.",
    "Li et al., Deep Reinforcement Learning for Dialogue Generation. EMNLP 2016 (arXiv:1606.01541).",
    function (g) {
      var F = [];
      function A(el, a, b) { F.push([el, a, b]); return el; }
      A(TX(g, 480, 175, "The policy learns to look ahead.", { "font-size": 34, "font-weight": 800, fill: C.ink, "text-anchor": "middle" }), 0.05, 0.22);
      A(S("rect", { x: 330, y: 192, width: 300, height: 3, rx: 1.5, fill: C.teal }, g), 0.18, 0.34);
      // bars
      var bars = [
        [120, 2.68, C.gray, "MLE"],
        [260, 3.4, C.blue, "MI reward"],
        [400, 4.48, C.teal, "Full RL"]
      ];
      var rects = [], vTxs = [];
      for (var i = 0; i < bars.length; i++) {
        var bx = bars[i][0], h = bars[i][1] * 44;
        vTxs.push(A(TX(g, bx + 50, 430 - h - 12, bars[i][1].toFixed(2), { "font-size": 21, "font-weight": 800, fill: bars[i][2], "text-anchor": "middle" }), 0.3 + i * 0.1, 0.45 + i * 0.1));
        rects.push(A(S("rect", { x: bx, y: 430, width: 100, height: 0, rx: 5, fill: bars[i][2], opacity: 0.85 }, g), 0.25 + i * 0.1, 0.4 + i * 0.1));
        A(TX(g, bx + 50, 456, bars[i][3], { "font-size": 14.5, fill: C.sub, "text-anchor": "middle" }), 0.35 + i * 0.1, 0.5 + i * 0.1);
      }
      A(S("line", { x1: 100, y1: 430, x2: 520, y2: 430, stroke: C.line, "stroke-width": 1.5 }, g), 0.2, 0.32);
      A(TX(g, 100, 250, "turns", { "font-size": 13, fill: C.dim }), 0.3, 0.45);
      // human-win card
      A(S("rect", { x: 620, y: 240, width: 280, height: 175, rx: 12, fill: "#121a23", stroke: C.line, "stroke-width": 1.5 }, g), 0.55, 0.7);
      A(TX(g, 760, 275, "human judges (3)", { "font-size": 14, fill: C.dim, "text-anchor": "middle" }), 0.6, 0.72);
      A(TX(g, 760, 345, "72%", { "font-size": 56, "font-weight": 800, fill: C.green, "text-anchor": "middle" }), 0.65, 0.8);
      A(TX(g, 760, 380, "rated RL dialogues better on", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle" }), 0.75, 0.88);
      A(TX(g, 760, 400, "multi-turn quality", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle" }), 0.78, 0.9);
      A(TX(g, 480, 482, "REINFORCE + three rewards turn a 2.68-turn chatbot into a 4.48-turn conversationalist.", { "font-size": 15, fill: C.sub, "text-anchor": "middle" }), 0.82, 0.97);
      return {
        update: function (t) {
          for (var j = 0; j < F.length; j++) F[j][0].setAttribute("opacity", ease(seg(t, F[j][1], F[j][2])));
          for (var i = 0; i < rects.length; i++) {
            var h = bars[i][1] * 44 * ease(seg(t, 0.25 + i * 0.1, 0.6 + i * 0.1));
            rects[i].setAttribute("height", Math.max(h, 0.01));
            rects[i].setAttribute("y", 430 - h);
          }
        }
      };
    });

  /* ---------- mount ---------- */
  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',sans-serif;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;background:" + C.bg + ";border-radius:10px;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Deep RL for Dialogue Generation", { "font-size": 29, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Li et al., EMNLP 2016 - policy gradient fine-tunes a seq2seq chatbot", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      return { st: st, g: g, api: st.build(g) };
    });
    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    ctl.innerHTML = "<style>.pwa-ctl{margin-top:10px}.pwa-ctl .row{display:flex;gap:8px;align-items:center;min-height:44px}.pwa-ctl button{cursor:pointer;border:none;border-radius:8px;padding:8px 16px;font-size:14px;font-weight:600;color:#fff}.pwa-ctl .pwa-nav{background:#3b82f6}.pwa-ctl .pwa-play{background:#2dd4bf;color:#06281f}.pwa-ctl .cap{margin-top:8px;font-size:14px;line-height:1.5;color:#c6d0da;min-height:42px}.pwa-ctl .ind{margin-top:4px;font-size:12px;color:#66737f;text-align:right}</style>" +
      '<div class="row"><button class="pwa-nav pwa-prev" type="button">&#8592; Prev</button><button class="pwa-play" type="button">Play</button><button class="pwa-nav pwa-next" type="button">Next &#8594;</button></div><div class="cap"></div><div class="ind"></div>';
    root.appendChild(ctl);
    var capEl = ctl.querySelector(".cap"), indEl = ctl.querySelector(".ind"), playBtn = ctl.querySelector(".pwa-play");
    var idx = 0, t = 0, playing = false, last = 0, raf = 0;
    var DUR = 2600, HOLD = 500;
    var qs = new URLSearchParams(window.location.search);
    var stepN = parseInt(qs.get("step") || "0", 10);
    if (stepN >= 1 && stepN <= scenes.length) { idx = stepN - 1; t = 1; }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) t = 1;
    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      footerTx.textContent = scenes[idx].st.footer;
      capEl.textContent = scenes[idx].st.caption;
      indEl.textContent = "step " + (idx + 1) + " / " + scenes.length;
      playBtn.textContent = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      if (!playing) return;
      if (!last) last = ts;
      var dt = ts - last; last = ts;
      t += dt / DUR;
      if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      render();
      raf = requestAnimationFrame(tick);
    }
    ctl.querySelector(".pwa-prev").addEventListener("click", function () { playing = false; idx = (idx - 1 + scenes.length) % scenes.length; t = 1; render(); });
    ctl.querySelector(".pwa-next").addEventListener("click", function () { playing = false; idx = (idx + 1) % scenes.length; t = 1; render(); });
    playBtn.addEventListener("click", function () { playing = !playing; last = 0; if (playing && t >= 1) t = 0; if (playing) raf = requestAnimationFrame(tick); else cancelAnimationFrame(raf); render(); });
    el._pwaDestroy = function () { cancelAnimationFrame(raf); root.parentNode && root.parentNode.removeChild(root); };
    render();
  }
  window.PaperAnim = { mount: mount };
})();