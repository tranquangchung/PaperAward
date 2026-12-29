/* A Persona-Based Neural Conversation Model (ACL 2016) - animated explainer.

 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/persona-acl2016.js"></script>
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
  /* deterministic PRNG so every visitor sees the same clip */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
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
  function legend(parent, items, y, x0) {
    var x = x0 || 40, i, it;
    for (i = 0; i < items.length; i++) {
      it = items[i];
      S("rect", { x: x, y: y - 11, width: 13, height: 13, rx: 3, fill: it.c }, parent);
      var t = TX(parent, x + 19, y, it.label, { "font-size": 15 });
      x += 19 + it.label.length * 7.6 + 26;
    }
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  step("Same question, one boring answer",
    "a seq2seq chatbot trained on everyone learns the average of everyone",
    function (g) {
      TX(g, 60, 150, "message:", { "font-size": 14, fill: C.sub });
      TX(g, 140, 150, "where do you live?", { "font-size": 17, fill: C.ink });
      S("line", { x1: 170, y1: 162, x2: 170, y2: 184, stroke: C.sub, "stroke-width": 2 }, g);
      var enc = S("rect", { x: 60, y: 188, width: 220, height: 40, rx: 8, fill: C.line, opacity: 0 }, g);
      var enct = TX(g, 82, 213, "standard SEQ2SEQ", { "font-size": 14, fill: C.ink, opacity: 0 });
      S("line", { x1: 170, y1: 232, x2: 170, y2: 254, stroke: C.sub, "stroke-width": 2 }, g);
      var rep = TX(g, 60, 282, "reply:  \"i was born in canada .\"", { "font-size": 17, fill: C.red, opacity: 0 });
      var why = TX(g, 60, 310, "the most probable reply across ALL 74,003 speakers", { "font-size": 13, fill: C.dim, opacity: 0 });
      var hdr = TX(g, 60, 356, "what real users actually answer:", { "font-size": 14, fill: C.sub, opacity: 0 });
      var rows = [["user1", "\"I'm from England.\""], ["user6", "\"I'm from Texas.\""], ["user9", "\"I was born in the us.\""]];
      var rowN = [hdr];
      rows.forEach(function (r, i) {
        var n = TX(g, 70, 388 + i * 30, r[0] + "   " + r[1], { "font-size": 15, fill: i === 0 ? C.teal : C.ink, opacity: 0 });
        rowN.push(n);
      });
      var fix = S("rect", { x: 560, y: 150, width: 340, height: 130, rx: 10, fill: C.line, "fill-opacity": 0.45, opacity: 0 }, g);
      var fixt = TX(g, 580, 180, "the fix", { "font-size": 14, fill: C.teal, opacity: 0 });
      var fix2 = TX(g, 580, 208, "one learned vector per speaker,", { "font-size": 14, fill: C.ink, opacity: 0 });
      var fix3 = TX(g, 580, 230, "injected at every decoder step", { "font-size": 14, fill: C.ink, opacity: 0 });
      var fix4 = TX(g, 580, 258, "same question, different voice", { "font-size": 13, fill: C.sub, opacity: 0 });
      var ask = TX(g, 560, 340, "can one model sound like", { "font-size": 14, fill: C.sub, opacity: 0 });
      var ask2 = TX(g, 560, 362, "thousands of people -", { "font-size": 14, fill: C.sub, opacity: 0 });
      var ask3 = TX(g, 560, 384, "without a single persona label?", { "font-size": 14, fill: C.teal, opacity: 0 });
      return { update: function (t) {
        [enc, enct].forEach(function (n) { n.setAttribute("opacity", clamp(t * 3, 0, 1)); });
        rep.setAttribute("opacity", clamp((t - 0.15) * 3, 0, 1));
        why.setAttribute("opacity", clamp((t - 0.25) * 3, 0, 1));
        rowN.forEach(function (n, i) { n.setAttribute("opacity", clamp((t - 0.35 - i * 0.08) * 3, 0, 1)); });
        [fix, fixt, fix2, fix3, fix4].forEach(function (n) { n.setAttribute("opacity", clamp((t - 0.6) * 3, 0, 1)); });
        [ask, ask2, ask3].forEach(function (n) { n.setAttribute("opacity", clamp((t - 0.72) * 3, 0, 1)); });
      } };
    });
  step("One learned vector per speaker",
    "74,003 speakers, 70k-row table - trained from replies alone, zero annotations",
    function (g) {
      TX(g, 60, 146, "speaker embedding table", { "font-size": 14, fill: C.sub });
      var names = ["skinnyoflynny2", "Tomcoatez", "Kush_322", "D_Gomes25", "Rob_712", "kierongillen5", "Dreamswalls", "TheCharlieZ"];
      var rows = [];
      names.forEach(function (nm, i) {
        var y = 160 + i * 34;
        var hl = nm === "Rob_712";
        var box = S("rect", { x: 60, y: y, width: 300, height: 26, rx: 4, fill: hl ? C.teal : C.line, "fill-opacity": hl ? 0.3 : 0.5, opacity: 0 }, g);
        var t1 = TX(g, 70, y + 18, nm, { "font-size": 13, fill: hl ? C.teal : C.ink, opacity: 0 });
        var bars = S("g", { opacity: 0 }, g);
        for (var b = 0; b < 8; b++) {
          var h = 4 + ((i * 7 + b * 13) % 15);
          S("rect", { x: 236 + b * 15, y: y + 21 - h, width: 9, height: h, fill: hl ? C.teal : C.dim, "fill-opacity": 0.8 }, bars);
        }
        rows.push([box, t1, bars]);
      });
      var more = TX(g, 70, 448, "... 74,003 rows total (70k in the table)", { "font-size": 13, fill: C.dim });
      var vlab = TX(g, 380, 344, "v_i  in R^K", { "font-size": 16, fill: C.teal, opacity: 0 });
      TX(g, 560, 146, "learned jointly with everything else", { "font-size": 14, fill: C.sub });
      var parts = [["word embeddings - 50k vocab", C.blue], ["LSTM weights - 4 layers x 1000", C.blue], ["speaker table - 70k rows", C.teal]];
      var pn = [];
      parts.forEach(function (p, i) {
        var bx = S("rect", { x: 560, y: 160 + i * 44, width: 330, height: 32, rx: 6, fill: p[1], "fill-opacity": 0.25, opacity: 0 }, g);
        var bt = TX(g, 574, 181 + i * 44, p[0], { "font-size": 14, fill: C.ink, opacity: 0 });
        pn.push([bx, bt]);
      });
      var obj = TX(g, 560, 320, "one objective: predict the next word", { "font-size": 14, fill: C.ink, opacity: 0 });
      var obj2 = TX(g, 560, 344, "of 24,725,711 three-turn sequences", { "font-size": 14, fill: C.ink, opacity: 0 });
      var obj3 = TX(g, 560, 376, "word-prediction errors backprop into", { "font-size": 13, fill: C.dim, opacity: 0 });
      var obj4 = TX(g, 560, 398, "the speaker vectors - no persona labels", { "font-size": 13, fill: C.dim, opacity: 0 });
      var init = TX(g, 560, 436, "init: uniform [-0.1, 0.1]", { "font-size": 13, fill: C.dim, opacity: 0 });
      return { update: function (t) {
        rows.forEach(function (r, i) { r.forEach(function (n) { n.setAttribute("opacity", clamp((t - i * 0.05) * 3, 0, 1)); }); });
        vlab.setAttribute("opacity", clamp((t - 0.45) * 3, 0, 1));
        pn.forEach(function (p, i) { p.forEach(function (n) { n.setAttribute("opacity", clamp((t - 0.35 - i * 0.07) * 3, 0, 1)); }); });
        [obj, obj2].forEach(function (n) { n.setAttribute("opacity", clamp((t - 0.6) * 3, 0, 1)); });
        [obj3, obj4, init].forEach(function (n) { n.setAttribute("opacity", clamp((t - 0.72) * 3, 0, 1)); });
      } };
    });
  step("Inject v at every decoder step",
    "gates see [previous state, word embedding, speaker vector] - the whole model change",
    function (g) {
      TX(g, 60, 150, "target LSTM, time step t", { "font-size": 14, fill: C.sub });
      var b1 = S("rect", { x: 60, y: 166, width: 190, height: 30, rx: 4, fill: C.line, "fill-opacity": 0.6 }, g);
      TX(g, 70, 186, "h(t-1)  previous state", { "font-size": 13, fill: C.ink });
      var b2 = S("rect", { x: 60, y: 202, width: 190, height: 30, rx: 4, fill: C.line, "fill-opacity": 0.6 }, g);
      TX(g, 70, 222, "e_t  current word", { "font-size": 13, fill: C.ink });
      var b3 = S("rect", { x: 60, y: 238, width: 190, height: 30, rx: 4, fill: C.teal, "fill-opacity": 0.35, opacity: 0 }, g);
      var b3t = TX(g, 70, 258, "v_i  speaker vector", { "font-size": 13, fill: C.teal, opacity: 0 });
      var wbox = S("rect", { x: 300, y: 190, width: 130, height: 60, rx: 8, fill: C.blue, "fill-opacity": 0.25 }, g);
      TX(g, 316, 216, "W", { "font-size": 16, fill: C.ink });
      TX(g, 312, 238, "4K x 3K", { "font-size": 12, fill: C.sub });
      S("line", { x1: 254, y1: 220, x2: 296, y2: 220, stroke: C.sub, "stroke-width": 2 }, g);
      var gates = S("rect", { x: 470, y: 190, width: 130, height: 60, rx: 8, fill: C.line, "fill-opacity": 0.5 }, g);
      TX(g, 486, 214, "gates", { "font-size": 14, fill: C.ink });
      TX(g, 486, 236, "i, f, o, l", { "font-size": 13, fill: C.sub });
      S("line", { x1: 434, y1: 220, x2: 466, y2: 220, stroke: C.sub, "stroke-width": 2 }, g);
      TX(g, 60, 320, "t = 2, message so far:  \"in\"   - who is answering?", { "font-size": 14, fill: C.sub });
      TX(g, 60, 360, "with Rob's v_i:", { "font-size": 13, fill: C.ink });
      var eng = S("rect", { x: 210, y: 346, width: 10, height: 18, rx: 2, fill: C.teal }, g);
      var engT = TX(g, 228, 360, "'england' much more likely", { "font-size": 13, fill: C.teal });
      var us = S("rect", { x: 210, y: 372, width: 10, height: 18, rx: 2, fill: C.dim }, g);
      var usT = TX(g, 228, 386, "'u.s.'", { "font-size": 13, fill: C.dim });
      TX(g, 60, 424, "non-persona model:", { "font-size": 13, fill: C.ink });
      var us2 = S("rect", { x: 210, y: 410, width: 10, height: 18, rx: 2, fill: C.red }, g);
      var us2T = TX(g, 228, 424, "'u.s.' wins - more frequent overall", { "font-size": 13, fill: C.red });
      var eng2 = S("rect", { x: 210, y: 436, width: 10, height: 18, rx: 2, fill: C.dim }, g);
      var eng2T = TX(g, 228, 450, "'england'", { "font-size": 13, fill: C.dim });
      var note = TX(g, 620, 360, "Rob clusters with speakers", { "font-size": 13, fill: C.sub, opacity: 0 });
      var note2 = TX(g, 620, 382, "who often mention England,", { "font-size": 13, fill: C.sub, opacity: 0 });
      var note3 = TX(g, 620, 404, "so 'england' rises at t = 2", { "font-size": 13, fill: C.sub, opacity: 0 });
      var note4 = TX(g, 620, 436, "injection is at EVERY step -", { "font-size": 13, fill: C.dim, opacity: 0 });
      var note5 = TX(g, 620, 458, "the persona never fades", { "font-size": 13, fill: C.dim, opacity: 0 });
      return { update: function (t) {
        [b3, b3t].forEach(function (n) { n.setAttribute("opacity", clamp((t - 0.1) * 3, 0, 1)); });
        [eng, engT, us].forEach(function (n) { n.setAttribute("opacity", clamp((t - 0.35) * 3, 0, 1)); });
        usT.setAttribute("opacity", clamp((t - 0.4) * 3, 0, 1));
        [us2, us2T, eng2, eng2T].forEach(function (n) { n.setAttribute("opacity", clamp((t - 0.5) * 3, 0, 1)); });
        [note, note2, note3].forEach(function (n) { n.setAttribute("opacity", clamp((t - 0.62) * 3, 0, 1)); });
        [note4, note5].forEach(function (n) { n.setAttribute("opacity", clamp((t - 0.75) * 3, 0, 1)); });
      } };
    });
  step("Who you talk to changes how",
    "Speaker-Addressee: compose both vectors - Ross talks differently to Monica than to Rachel",
    function (g) {
      var chips = [["Ross  v_i", 60, C.teal], ["Monica  v_j", 300, C.blue], ["Rachel  v_k", 540, C.orange]];
      var cn = [];
      chips.forEach(function (c) {
        var bx = S("rect", { x: c[1], y: 140, width: 170, height: 34, rx: 8, fill: c[2], "fill-opacity": 0.25 }, g);
        var bt = TX(g, c[1] + 16, 162, c[0], { "font-size": 14, fill: C.ink });
        cn.push([bx, bt]);
      });
      S("line", { x1: 145, y1: 178, x2: 330, y2: 214, stroke: C.sub, "stroke-width": 1.5 }, g);
      S("line", { x1: 625, y1: 178, x2: 440, y2: 214, stroke: C.sub, "stroke-width": 1.5, "stroke-dasharray": "4 4" }, g);
      var v1 = S("rect", { x: 240, y: 218, width: 320, height: 44, rx: 8, fill: C.teal, "fill-opacity": 0.2 }, g);
      var v1t = TX(g, 258, 246, "V(i,j) = tanh(W1 v_i + W2 v_j)", { "font-size": 15, fill: C.ink });
      S("line", { x1: 400, y1: 266, x2: 400, y2: 292, stroke: C.sub, "stroke-width": 2 }, g);
      var dec = S("rect", { x: 280, y: 296, width: 240, height: 40, rx: 8, fill: C.line, "fill-opacity": 0.6 }, g);
      TX(g, 296, 322, "same target LSTM, V in place of v", { "font-size": 13, fill: C.ink });
      TX(g, 60, 386, "replies to Emily (Table 8):", { "font-size": 13, fill: C.sub });
      var r1 = TX(g, 60, 414, "\"Of course, I love you, Emily\"", { "font-size": 15, fill: C.teal, opacity: 0 });
      var r2 = TX(g, 60, 442, "\"Of course I love you. (kisses him)\"", { "font-size": 15, fill: C.teal, opacity: 0 });
      var rn = TX(g, 60, 470, "- addressee name and gender-correct pronoun, unprompted", { "font-size": 12, fill: C.dim, opacity: 0 });
      var n0 = TX(g, 620, 386, "but on Friends (69,565 turns,", { "font-size": 13, fill: C.dim, opacity: 0 });
      var n0b = TX(g, 620, 408, "13 characters) it barely helps:", { "font-size": 13, fill: C.dim, opacity: 0 });
      var n1 = TX(g, 620, 440, "ppl  25.4 speaker", { "font-size": 14, fill: C.sub, opacity: 0 });
      var n2 = TX(g, 620, 466, "ppl  25.0 addressee", { "font-size": 14, fill: C.sub, opacity: 0 });
      return { update: function (t) {
        r1.setAttribute("opacity", clamp((t - 0.25) * 3, 0, 1));
        r2.setAttribute("opacity", clamp((t - 0.4) * 3, 0, 1));
        rn.setAttribute("opacity", clamp((t - 0.5) * 3, 0, 1));
        [n0, n0b, n1, n2].forEach(function (n) { n.setAttribute("opacity", clamp((t - 0.65) * 3, 0, 1)); });
      } };
    });
  step("Rerank away the bland",
    "likelihood alone loves 'I don't know' - an inverse model checks the reply really answers",
    function (g) {
      TX(g, 60, 146, "beam search, B = 200, max length 20 -> N-best list", { "font-size": 14, fill: C.sub });
      TX(g, 60, 196, "score each candidate:", { "font-size": 14, fill: C.ink });
      var eq = TX(g, 60, 228, "log p(R | M, v)  +  lambda log p(M | R)  +  gamma |R|", { "font-size": 16, fill: C.teal });
      var eqn = TX(g, 60, 256, "persona-conditioned reply score + inverse-model relevance + length penalty", { "font-size": 12, fill: C.dim });
      var eqn2 = TX(g, 60, 302, "lambda, gamma tuned by MERT on dev BLEU", { "font-size": 12, fill: C.dim });
      var eqn3 = TX(g, 60, 322, "p(M|R) comes from a swapped-role seq2seq", { "font-size": 12, fill: C.dim });
      TX(g, 560, 146, "candidates for \"what did you have for dinner?\"", { "font-size": 13, fill: C.sub });
      var cands = [
        { t: "\"I don't know.\"", good: false },
        { t: "\"I had fish and chips.\"", good: false },
        { t: "\"I had spag bol.\"", good: true },
        { t: "\"Chicken and rice.\"", good: true }
      ];
      var cN = [];
      cands.forEach(function (c, i) {
        var bx = S("rect", { x: 560, y: 160 + i * 44, width: 350, height: 34, rx: 6, fill: c.good ? C.teal : C.red, "fill-opacity": 0.18, opacity: 0 }, g);
        var bt = TX(g, 574, 182 + i * 44, c.t, { "font-size": 13, fill: C.ink, opacity: 0 });
        var mk = TX(g, 890, 182 + i * 44, c.good ? "kept" : "dropped", { "font-size": 12, fill: c.good ? C.teal : C.red, "text-anchor": "end", opacity: 0 });
        cN.push([bx, bt, mk]);
      });
      var note = TX(g, 60, 366, "the generic replies score high on raw likelihood -", { "font-size": 13, fill: C.sub, opacity: 0 });
      var note2 = TX(g, 60, 388, "that is exactly the attractor this reranker fights", { "font-size": 13, fill: C.sub, opacity: 0 });
      var note3 = TX(g, 60, 424, "Table 7: 10 random speakers, one question,", { "font-size": 13, fill: C.dim, opacity: 0 });
      var note4 = TX(g, 60, 446, "10 different dinners - England, Texas, gas station...", { "font-size": 13, fill: C.dim, opacity: 0 });
      return { update: function (t) {
        cN.forEach(function (c, i) { c.forEach(function (n) { n.setAttribute("opacity", clamp((t - 0.15 - i * 0.08) * 3, 0, 1)); }); });
        [note, note2].forEach(function (n) { n.setAttribute("opacity", clamp((t - 0.55) * 3, 0, 1)); });
        [note3, note4].forEach(function (n) { n.setAttribute("opacity", clamp((t - 0.7) * 3, 0, 1)); });
      } };
    });
  step("Headline: persona pays off",
    "Tables 3-4, Twitter Persona: ~10% lower perplexity, +21.7% BLEU under MLE",
    function (g) {
      TX(g, 60, 150, "perplexity (Twitter Persona dev)", { "font-size": 14, fill: C.sub });
      var bars = [
        { lab: "standard LSTM", v: 47.2, c: C.dim, x: 80 },
        { lab: "speaker model", v: 42.2, c: C.teal, x: 220 }
      ];
      bars.forEach(function (b, i) {
        var h = b.v * 4.2;
        S("rect", { x: b.x, y: 400 - h, width: 90, height: h, rx: 4, fill: b.c, "fill-opacity": 0.8 }, g);
        TX(g, b.x + 45, 392 - h, String(b.v), { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
        TX(g, b.x + 45, 422, b.lab, { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      });
      var d1 = TX(g, 80, 460, "-10.6%", { "font-size": 16, fill: C.teal });
      TX(g, 420, 150, "BLEU, 1 reference (Table 4)", { "font-size": 14, fill: C.sub });
      var g2 = [
        { lab: "MLE", a: 0.92, b: 1.12, pct: "+21.7%", y: 180 },
        { lab: "MMI", a: 1.41, b: 1.66, pct: "+11.7%", y: 300 }
      ];
      g2.forEach(function (p) {
        TX(g, 420, p.y + 14, p.lab + " baseline", { "font-size": 12, fill: C.dim });
        S("rect", { x: 420, y: p.y + 22, width: 30 + p.a * 60, height: 20, rx: 3, fill: C.dim, "fill-opacity": 0.7 }, g);
        TX(g, 430 + p.a * 60 + 34, p.y + 37, p.a.toFixed(2) + "%", { "font-size": 13, fill: C.sub });
        TX(g, 420, p.y + 66, p.lab + " + persona", { "font-size": 12, fill: C.teal });
        S("rect", { x: 420, y: p.y + 74, width: 30 + p.b * 60, height: 20, rx: 3, fill: C.teal, "fill-opacity": 0.8 }, g);
        TX(g, 430 + p.b * 60 + 34, p.y + 89, p.b.toFixed(2) + "%", { "font-size": 13, fill: C.ink });
        TX(g, 620, p.y + 89, p.pct, { "font-size": 16, fill: C.teal });
      });
      var foot = TX(g, 420, 440, "TV series repeats it: 27.3 -> 25.4 -> 25.0 perplexity", { "font-size": 13, fill: C.sub, opacity: 0 });
      var foot2 = TX(g, 420, 462, "(Tables 5-6) - gains largest where baselines are blandest", { "font-size": 13, fill: C.dim, opacity: 0 });
      return { update: function (t) {
        d1.setAttribute("opacity", clamp((t - 0.3) * 3, 0, 1));
        foot.setAttribute("opacity", clamp((t - 0.6) * 3, 0, 1));
        foot2.setAttribute("opacity", clamp((t - 0.72) * 3, 0, 1));
      } };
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
TX(svg, 40, 54, "A Persona-Based Neural Conversation Model", { "font-size": 30, fill: C.ink });
    TX(svg, 40, 84, "Li, Galley, Brockett, Spithourakis, Gao & Dolan - ACL 2016", { "font-size": 16, fill: C.sub });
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
