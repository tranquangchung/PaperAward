/* A Neural Network Approach to Context-Sensitive Generation of Conversational Responses (NAACL 2015)
 * — Sordoni, Galley, Auli, Brockett, Ji, Mitchell, Nie, Gao, Dolan.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with the site's other paper animations.
 * Usage: <script src="assets/anim/context-sensitive-gen-naacl2015.js"></script>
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
  /* ---------- scene 1: chat needs the dialog ---------- */
  step("Open-domain chat has to answer the message in context of the whole exchange. Retrieval copies a similar past reply; phrase-based MT translates the message in isolation; scripted chat systems need hand-coded states. This paper learns the context instead - from mined Twitter conversations.",
    "the reply must fit the dialog, not just the last message",
    function (g) {
      var pL = panel(g, 40, 110, 430, 340, { title: "What baselines see", tcolor: C.red });
      var la = [
        "Retrieval: fetch the most similar",
        "past reply - the dialog is a",
        "lookup table, not a state.",
        "",
        "Phrase MT: translate the message",
        "as a sentence pair - history is",
        "decoration, not memory.",
        "",
        "Hand-coded chat: needs scripts",
        "and explicit dialog states."
      ];
      var lts = la.map(function (s, k) {
        return TX(pL, 70, 172 + k * 27, s, { "font-size": 15, fill: k === 0 ? C.ink : C.sub, opacity: 0 });
      });
      var pR = panel(g, 490, 110, 430, 340, { title: "What chat needs", tcolor: C.teal });
      var bubbles = [
        { y: 168, lab: "c  context", txt: "\"because of your game?\"", col: C.dim },
        { y: 246, lab: "m  message", txt: "\"yeah i'm on my way now\"", col: C.sub },
        { y: 324, lab: "r  response", txt: "\"ok good luck!\"", col: C.teal }
      ];
      var bts = [];
      for (var i = 0; i < bubbles.length; i++) {
        var b = bubbles[i];
        var grp = S("g", { opacity: 0 }, pR);
        S("rect", { x: 520, y: b.y, width: 340, height: 56, rx: 12, fill: "#1a222c", stroke: b.col, "stroke-width": 1.5 }, grp);
        TX(grp, 536, b.y + 24, b.lab, { "font-size": 12, "font-weight": 700, fill: b.col });
        TX(grp, 536, b.y + 45, b.txt, { "font-size": 15, fill: C.ink });
        bts.push(grp);
      }
      var need = TX(pR, 690, 420, "a good r depends on c and m together", { "font-size": 14, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      var a1 = sarr(g, 470, 280, 490, 280, C.dim, 3);
      return {
        update: function (t) {
          var e = ease(t);
          for (var k = 0; k < lts.length; k++) lts[k].setAttribute("opacity", String(clamp((e - 0.05 * k) * 3, 0, 1)));
          for (var m = 0; m < bts.length; m++) bts[m].setAttribute("opacity", String(clamp((e - 0.3 - 0.15 * m) * 3, 0, 1)));
          need.setAttribute("opacity", String(clamp((e - 0.75) * 3, 0, 1)));
          a1.grow(clamp((e - 0.25) * 2, 0, 1));
        }
      };
    });

  /* ---------- scene 2: the decoder and the RLMT baseline ---------- */
  step("The engine is a recurrent language model: a hidden state summarizes the words so far and predicts the next one. The simplest way to make it context-sensitive - RLMT - pastes context, message and response into one long sentence. It works, but one hidden state must carry the whole concatenation.",
    "RLMT: paste c + m + r into one sentence, train a plain RLM",
    function (g) {
      var p = panel(g, 40, 110, 880, 190, { title: "The decoder: a recurrent language model (RLM)", tcolor: C.blue });
      eqLine(p, 480, 185, [
        { t: "h" }, { t: "t", m: "sub" }, { t: " = σ(" },
        { t: "h" }, { t: "t-1", m: "sup" }, { t: "W" }, { t: "hh", m: "sub" },
        { t: " + s" }, { t: "t", m: "sup" }, { t: "W" }, { t: "in", m: "sub" },
        { t: ")" }
      ], { "font-size": 22, "text-anchor": "middle", "font-weight": 700 });
      var boxes = [
        { x: 100, lab: "h t-1", sub: "summary so far", col: C.dim },
        { x: 330, lab: "+ W hh", sub: "recurrent link", col: C.blue },
        { x: 560, lab: "s t → W in", sub: "current word", col: C.sub },
        { x: 760, lab: "σ → h t", sub: "new hidden state", col: C.teal }
      ];
      var bs = boxes.map(function (b, k) {
        var grp = S("g", { opacity: 0 }, p);
        S("rect", { x: b.x, y: 210, width: 170, height: 58, rx: 9, fill: "#1a222c", stroke: b.col, "stroke-width": 1.5 }, grp);
        TX(grp, b.x + 85, 234, b.lab, { "font-size": 14, "text-anchor": "middle", "font-weight": 700, fill: C.ink });
        TX(grp, b.x + 85, 254, b.sub, { "font-size": 12, "text-anchor": "middle", fill: C.sub });
        return grp;
      });
      for (var i = 0; i < 3; i++) bs.push(sarr(p, boxes[i].x + 172, 239, boxes[i + 1].x - 4, 239, C.dim, 2.5).g);
      var p2 = panel(g, 40, 330, 880, 140, { title: "Baseline RLMT: one concatenated sentence", tcolor: C.orange });
      var segs = [
        { x: 90, w: 250, lab: "context c — past exchanges", col: C.dim },
        { x: 350, w: 190, lab: "message m", col: C.sub },
        { x: 550, w: 290, lab: "response r — the reply to learn", col: C.teal }
      ];
      var sg = [];
      for (var j = 0; j < segs.length; j++) {
        var s = segs[j];
        var grp = S("g", { opacity: 0 }, p2);
        S("rect", { x: s.x, y: 380, width: s.w, height: 44, rx: 8, fill: "#1a222c", stroke: s.col, "stroke-width": 1.5 }, grp);
        TX(grp, s.x + s.w / 2, 407, s.lab, { "font-size": 13, "text-anchor": "middle", fill: C.ink });
        sg.push(grp);
      }
      var warn = TX(p2, 480, 452, "simple, but long-range dependencies over the whole concatenation strain a single RNN hidden state", { "font-size": 14, "text-anchor": "middle", fill: C.orange, opacity: 0 });
      return {
        update: function (t) {
          var e = ease(t);
          for (var k = 0; k < 4; k++) bs[k].setAttribute("opacity", String(clamp((e - 0.08 * k) * 3, 0, 1)));
          for (var m = 0; m < 3; m++) bs[4 + m].setAttribute("opacity", String(clamp((e - 0.3 - 0.08 * m) * 3, 0, 1)));
          for (var n = 0; n < 3; n++) sg[n].setAttribute("opacity", String(clamp((e - 0.45 - 0.12 * n) * 3, 0, 1)));
          warn.setAttribute("opacity", String(clamp((e - 0.8) * 3, 0, 1)));
        }
      };
    });

  /* ---------- scene 3: DCGM-I — encode context once, bias every step ---------- */
  step("DCGM-I compresses the dialog instead of pasting it: context and message become one bag of words, pushed through a feed-forward encoder into a fixed-length vector kL. That vector is added inside every decoder step - a constant bias, so long replies stay anchored to the history.",
    "kL is added at every time step — context never drifts out of view",
    function (g) {
      var p = panel(g, 40, 110, 880, 150, { title: "Context encoder: bags of words → one fixed-length vector", tcolor: C.blue });
      var flow = [
        { x: 70, w: 180, lab: "context c + message m", col: C.dim },
        { x: 300, w: 170, lab: "bag of words  b cm", col: C.sub },
        { x: 520, w: 210, lab: "MLP encoder  512-256-512", col: C.blue },
        { x: 780, w: 110, lab: "kL", col: C.teal }
      ];
      var fs = [];
      for (var i = 0; i < flow.length; i++) {
        var b = flow[i];
        var grp = S("g", { opacity: 0 }, p);
        S("rect", { x: b.x, y: 165, width: b.w, height: 56, rx: 9, fill: "#1a222c", stroke: b.col, "stroke-width": i === 3 ? 2.5 : 1.5 }, grp);
        TX(grp, b.x + b.w / 2, 198, b.lab, { "font-size": i === 3 ? 20 : 13, "font-weight": 700, "text-anchor": "middle", fill: i === 3 ? C.teal : C.ink });
        fs.push(grp);
      }
      for (var m = 0; m < 3; m++) fs.push(sarr(p, flow[m].x + flow[m].w + 4, 193, flow[m + 1].x - 4, 193, C.dim, 2.5).g);
      var p2 = panel(g, 40, 290, 880, 180, { title: "Context-biased decoder", tcolor: C.teal });
      eqLine(p2, 480, 350, [
        { t: "h" }, { t: "t", m: "sub" }, { t: " = σ(" },
        { t: "h" }, { t: "t-1", m: "sup" }, { t: "W" }, { t: "hh", m: "sub" },
        { t: " + " }, { t: "k", fill: C.teal }, { t: "L", m: "sub", fill: C.teal },
        { t: " + s" }, { t: "t", m: "sup" }, { t: "W" }, { t: "in", m: "sub" },
        { t: ")" }
      ], { "font-size": 22, "text-anchor": "middle", "font-weight": 700 });
      var steps = ["t-1", "t", "t+1", "..."];
      var hl = [];
      for (var k = 0; k < 4; k++) {
        var x = 150 + k * 190;
        var grp = S("g", { opacity: 0 }, p2);
        S("rect", { x: x, y: 380, width: 130, height: 40, rx: 8, fill: "#123328", stroke: C.teal, "stroke-width": 1.5 }, grp);
        TX(grp, x + 65, 405, "h " + steps[k], { "font-size": 14, "text-anchor": "middle", fill: C.ink });
        hl.push(grp);
      }
      var bus = sarr(p2, 905, 175, 878, 398, C.teal, 2.5);
      var note = TX(g, 480, 452, "the same kL enters every step — the encoder must summarize the dialog for every word of the reply", { "font-size": 14, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      return {
        update: function (t) {
          var e = ease(t);
          for (var k = 0; k < 4; k++) fs[k].setAttribute("opacity", String(clamp((e - 0.08 * k) * 3, 0, 1)));
          for (var m = 0; m < 3; m++) fs[4 + m].setAttribute("opacity", String(clamp((e - 0.35 - 0.08 * m) * 3, 0, 1)));
          for (var n = 0; n < 4; n++) hl[n].setAttribute("opacity", String(clamp((e - 0.55 - 0.08 * n) * 3, 0, 1)));
          bus.grow(clamp((e - 0.5) * 2, 0, 1));
          note.setAttribute("opacity", String(clamp((e - 0.8) * 3, 0, 1)));
        }
      };
    });  /* ---------- scene 4: DCGM-I vs DCGM-II ---------- */
  step("Mixing c and m into one bag can blur the strongest dependency in chat - message to response. DCGM-II encodes the two bags separately and concatenates them on the first encoder layer, keeping the order-sensitive structure the merged bag throws away.",
    "DCGM-II: two bags, concatenated on layer one — order information survives",
    function (g) {
      var pA = panel(g, 40, 110, 430, 300, { title: "DCGM-I — one merged bag", tcolor: C.dim });
      var b1 = S("g", { opacity: 0 }, pA);
      S("rect", { x: 90, y: 165, width: 130, height: 40, rx: 8, fill: "#1a222c", stroke: C.dim, "stroke-width": 1.5 }, b1);
      TX(b1, 155, 190, "bag  c", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
      S("rect", { x: 280, y: 165, width: 130, height: 40, rx: 8, fill: "#1a222c", stroke: C.dim, "stroke-width": 1.5 }, b1);
      TX(b1, 345, 190, "bag  m", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
      var merge = sarr(pA, 350, 210, 260, 255, C.dim, 2.5);
      var merge2 = sarr(pA, 150, 210, 240, 255, C.dim, 2.5);
      var b2 = S("g", { opacity: 0 }, pA);
      S("rect", { x: 155, y: 258, width: 190, height: 40, rx: 8, fill: "#1a222c", stroke: C.dim, "stroke-width": 1.5 }, b2);
      TX(b2, 250, 283, "b cm — merged", { "font-size": 14, "text-anchor": "middle", fill: C.ink });
      var tA = TX(pA, 255, 350, "compact, fixed-length...", { "font-size": 14, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      var tA2 = TX(pA, 255, 375, "...but word order and the c-m link blur", { "font-size": 13, "text-anchor": "middle", fill: C.red, opacity: 0 });
      var pB = panel(g, 490, 110, 430, 300, { title: "DCGM-II — two bags, kept apart", tcolor: C.teal });
      var c1 = S("g", { opacity: 0 }, pB);
      S("rect", { x: 540, y: 165, width: 130, height: 40, rx: 8, fill: "#123328", stroke: C.teal, "stroke-width": 1.5 }, c1);
      TX(c1, 605, 190, "bag  c", { "font-size": 14, "text-anchor": "middle", fill: C.ink });
      S("rect", { x: 730, y: 165, width: 130, height: 40, rx: 8, fill: "#123328", stroke: C.teal, "stroke-width": 1.5 }, c1);
      TX(c1, 795, 190, "bag  m", { "font-size": 14, "text-anchor": "middle", fill: C.ink });
      var s1 = sarr(pB, 605, 210, 660, 255, C.teal, 2.5);
      var s2 = sarr(pB, 795, 210, 740, 255, C.teal, 2.5);
      var c2 = S("g", { opacity: 0 }, pB);
      S("rect", { x: 605, y: 258, width: 190, height: 40, rx: 8, fill: "#123328", stroke: C.teal, "stroke-width": 2 }, c2);
      TX(c2, 700, 283, "k1 = [ bc | bm ]", { "font-size": 14, "text-anchor": "middle", "font-weight": 700, fill: C.ink });
      var tB = TX(pB, 705, 350, "first layer sees them separately,", { "font-size": 14, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      var tB2 = TX(pB, 705, 375, "so the message-response link survives", { "font-size": 13, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      var pC = panel(g, 40, 428, 880, 46, {});
      var note = TX(pC, 480, 457, "both feed the same context-biased decoder; both are trained jointly with it by NCE", { "font-size": 14, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      return {
        update: function (t) {
          var e = ease(t);
          b1.setAttribute("opacity", String(clamp(e * 2, 0, 1)));
          c1.setAttribute("opacity", String(clamp((e - 0.1) * 2, 0, 1)));
          b2.setAttribute("opacity", String(clamp((e - 0.3) * 2.5, 0, 1)));
          c2.setAttribute("opacity", String(clamp((e - 0.4) * 2.5, 0, 1)));
          merge.grow(clamp((e - 0.3) * 2.5, 0, 1));
          merge2.grow(clamp((e - 0.3) * 2.5, 0, 1));
          s1.grow(clamp((e - 0.4) * 2.5, 0, 1));
          s2.grow(clamp((e - 0.4) * 2.5, 0, 1));
          tA.setAttribute("opacity", String(clamp((e - 0.6) * 3, 0, 1)));
          tA2.setAttribute("opacity", String(clamp((e - 0.68) * 3, 0, 1)));
          tB.setAttribute("opacity", String(clamp((e - 0.6) * 3, 0, 1)));
          tB2.setAttribute("opacity", String(clamp((e - 0.68) * 3, 0, 1)));
          note.setAttribute("opacity", String(clamp((e - 0.82) * 3, 0, 1)));
        }
      };
    });

  /* ---------- scene 5: the neural model as one rescoring feature ---------- */
  step("Neither model replaces the baselines - it joins them. An MT decoder or an IR retriever proposes a 1000-best list; for each candidate the neural model contributes one log-likelihood feature, CMM contributes eight exact n-gram match features, and MERT fits log-linear weights over everything.",
    "candidates + neural likelihood + 8 exact-match features → MERT weights",
    function (g) {
      var srcs = [
        { y: 150, lab: "phrase-based MT decoder", col: C.blue },
        { y: 220, lab: "IR: fetch similar past replies", col: C.orange }
      ];
      var sg = [];
      for (var i = 0; i < srcs.length; i++) {
        var s = srcs[i];
        var grp = S("g", { opacity: 0 }, g);
        S("rect", { x: 40, y: s.y, width: 230, height: 46, rx: 9, fill: "#1a222c", stroke: s.col, "stroke-width": 1.5 }, grp);
        TX(grp, 155, s.y + 28, s.lab, { "font-size": 13, "text-anchor": "middle", fill: C.ink });
        sg.push(grp);
      }
      var a1 = sarr(g, 274, 173, 330, 213, C.dim, 2.5);
      var a2 = sarr(g, 274, 243, 330, 227, C.dim, 2.5);
      var pN = panel(g, 334, 120, 250, 160, { title: "1000-best candidates", tcolor: C.ink });
      var nline = TX(pN, 459, 190, "candidate replies for the", { "font-size": 13, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      var nline2 = TX(pN, 459, 212, "same context and message", { "font-size": 13, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      var feats = [
        { y: 140, lab: "baseline MT / IR features", col: C.dim },
        { y: 200, lab: "neural log-likelihood  (this paper)", col: C.teal },
        { y: 260, lab: "CMM: 8 exact 1-4-gram matches", col: C.orange }
      ];
      var fg = [];
      for (var k = 0; k < feats.length; k++) {
        var f = feats[k];
        var grp = S("g", { opacity: 0 }, g);
        S("rect", { x: 614, y: f.y, width: 210, height: 46, rx: 9, fill: "#1a222c", stroke: f.col, "stroke-width": k === 1 ? 2.5 : 1.5 }, grp);
        TX(grp, 719, f.y + 21, f.lab.split("  (")[0], { "font-size": 12.5, "text-anchor": "middle", fill: C.ink });
        if (k === 1) TX(grp, 719, f.y + 38, "one feature from the DCGM model", { "font-size": 10.5, "text-anchor": "middle", fill: C.teal });
        fg.push(grp);
      }
      var a3 = sarr(g, 588, 200, 610, 163, C.dim, 2.5);
      var a4 = sarr(g, 588, 200, 610, 223, C.dim, 2.5);
      var a5 = sarr(g, 588, 200, 610, 283, C.dim, 2.5);
      var pM = panel(g, 614, 330, 210, 100, { title: "MERT", tcolor: C.blue });
      var m1 = TX(pM, 719, 385, "log-linear weights,", { "font-size": 13, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      var m2 = TX(pM, 719, 407, "one iteration", { "font-size": 13, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      var a6 = sarr(g, 719, 310, 719, 326, C.dim, 2.5);
      var pOut = panel(g, 40, 330, 300, 100, { title: "reranked replies", tcolor: C.teal });
      var o1 = TX(pOut, 190, 385, "BLEU and METEOR against", { "font-size": 13, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      var o2 = TX(pOut, 190, 407, "mined multi-references + humans", { "font-size": 13, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      var a7 = sarr(g, 610, 380, 344, 380, C.teal, 2.5);
      return {
        update: function (t) {
          var e = ease(t);
          sg[0].setAttribute("opacity", String(clamp(e * 2, 0, 1)));
          sg[1].setAttribute("opacity", String(clamp((e - 0.08) * 2, 0, 1)));
          a1.grow(clamp((e - 0.15) * 2, 0, 1));
          a2.grow(clamp((e - 0.15) * 2, 0, 1));
          nline.setAttribute("opacity", String(clamp((e - 0.25) * 3, 0, 1)));
          nline2.setAttribute("opacity", String(clamp((e - 0.3) * 3, 0, 1)));
          for (var k = 0; k < 3; k++) {
            fg[k].setAttribute("opacity", String(clamp((e - 0.35 - 0.1 * k) * 3, 0, 1)));
          }
          a3.grow(clamp((e - 0.4) * 2, 0, 1));
          a4.grow(clamp((e - 0.45) * 2, 0, 1));
          a5.grow(clamp((e - 0.5) * 2, 0, 1));
          m1.setAttribute("opacity", String(clamp((e - 0.6) * 3, 0, 1)));
          m2.setAttribute("opacity", String(clamp((e - 0.65) * 3, 0, 1)));
          a6.grow(clamp((e - 0.55) * 2, 0, 1));
          a7.grow(clamp((e - 0.72) * 2, 0, 1));
          o1.setAttribute("opacity", String(clamp((e - 0.8) * 3, 0, 1)));
          o2.setAttribute("opacity", String(clamp((e - 0.85) * 3, 0, 1)));
        }
      };
    });

  /* ---------- scene 6: headline numbers ---------- */
  step("The scoreboard: on the MT list DCGM-I plus CMM reaches 4.44 BLEU, 11% relative over the baseline; on the IR list DCGM-II plus CMM gains 24%. Human raters prefer the reranked replies to the IR baseline by 5.3% - and a real human reply still scores 6.08, the ceiling every chatbot chases.",
    "up to 11% relative BLEU over MT, 24% over IR — and humans agree",
    function (g) {
      var tiles = [
        { big: "4.44", sub1: "BLEU, DCGM-I + CMM", sub2: "on the MT list (+11% rel.)", col: C.teal },
        { big: "+24%", sub1: "rel. BLEU, DCGM-II+CMM", sub2: "over the IR baseline", col: C.teal },
        { big: "5.3%", sub1: "human preference", sub2: "DCGM-II + CMM over IR", col: C.blue },
        { big: "6.08", sub1: "HUMAN ceiling BLEU", sub2: "a real reply, same metric", col: C.orange }
      ];
      var tg = [];
      for (var i = 0; i < 4; i++) {
        var x = 40 + i * 225;
        var t = tiles[i];
        var grp = S("g", { opacity: 0 }, g);
        S("rect", { x: x, y: 130, width: 205, height: 240, rx: 12, fill: "#141b23", stroke: t.col, "stroke-width": 2 }, grp);
        TX(grp, x + 102, 200, t.big, { "font-size": 44, "text-anchor": "middle", "font-weight": 800, fill: t.col });
        TX(grp, x + 102, 240, t.sub1, { "font-size": 14, "text-anchor": "middle", fill: C.ink });
        TX(grp, x + 102, 264, t.sub2, { "font-size": 12.5, "text-anchor": "middle", fill: C.sub });
        tg.push(grp);
      }
      var p = panel(g, 40, 400, 880, 64, {});
      var line = TX(p, 480, 438, "among the first end-to-end neural chat models — trained on 127M mined Twitter triples, rated down to 4232", { "font-size": 15, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      return {
        update: function (t) {
          var e = ease(t);
          for (var k = 0; k < 4; k++) tg[k].setAttribute("opacity", String(clamp((e - 0.1 - 0.15 * k) * 3, 0, 1)));
          line.setAttribute("opacity", String(clamp((e - 0.7) * 3, 0, 1)));
        }
      };
    });function mount(el) {
    var DUR = 2600, HOLD = 500;
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 52, "Context-Sensitive Generation", { "font-size": 27, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 82, "Sordoni et al. — NAACL 2015 — one learned vector carries the whole dialog into every generated word", { "font-size": 14, fill: C.sub });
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
