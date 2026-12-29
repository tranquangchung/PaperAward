/* A Frustratingly Easy Approach for Entity and Relation Extraction (NAACL 2021)
 * - animated explainer.

 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/pure-naacl2021.js"></script>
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
  /* ---------- scene 1: one encoder vs two ---------- */
  step("Joint models share one encoder; PURE does not",
    "Table 5 (ACE05 dev): sharing the encoder drops Ent 88.8 to 87.7 and Rel 64.8 to 64.4",
    function (g) {
      TX(g, 60, 134, "JOINT MODELS: ONE ENCODER, TWO HEADS", { "font-size": 13, fill: C.red, "font-weight": 700 });
      var enc = S("rect", { x: 60, y: 200, width: 160, height: 64, rx: 6, fill: "#141a21", stroke: C.line }, g);
      TX(g, 76, 226, "ONE SHARED", { "font-size": 12, fill: C.ink }, g);
      TX(g, 76, 246, "ENCODER", { "font-size": 12, fill: C.ink }, g);
      S("line", { x1: 220, y1: 216, x2: 290, y2: 182, stroke: C.sub, "stroke-width": 2 }, g);
      S("line", { x1: 220, y1: 248, x2: 290, y2: 282, stroke: C.sub, "stroke-width": 2 }, g);
      var he = S("g", {}, g);
      S("rect", { x: 290, y: 160, width: 150, height: 44, rx: 6, fill: "#141a21", stroke: C.teal }, he);
      TX(he, 306, 187, "HEAD: entities", { "font-size": 12, fill: C.teal }, he);
      var hr = S("g", {}, g);
      S("rect", { x: 290, y: 260, width: 150, height: 44, rx: 6, fill: "#141a21", stroke: C.orange }, hr);
      TX(hr, 306, 287, "HEAD: relations", { "font-size": 12, fill: C.orange }, hr);
      var div = S("line", { x1: 480, y1: 150, x2: 480, y2: 330, stroke: C.line }, g);
      TX(g, 520, 134, "PURE: TWO ENCODERS, ONE TASK EACH", { "font-size": 13, fill: C.teal, "font-weight": 700 });
      var e1 = S("g", {}, g);
      S("rect", { x: 520, y: 160, width: 170, height: 56, rx: 6, fill: "#141a21", stroke: C.teal }, e1);
      TX(e1, 536, 183, "ENCODER 1", { "font-size": 12, fill: C.teal, "font-weight": 700 }, e1);
      TX(e1, 536, 202, "tags entity spans", { "font-size": 11, fill: C.sub }, e1);
      var pipe = S("g", { opacity: 0 }, g);
      S("line", { x1: 605, y1: 216, x2: 605, y2: 258, stroke: C.sub, "stroke-width": 2 }, pipe);
      S("rect", { x: 710, y: 172, width: 190, height: 88, rx: 6, fill: "#141a21", stroke: C.line }, pipe);
      TX(pipe, 726, 196, "entity model output:", { "font-size": 11, fill: C.sub }, pipe);
      TX(pipe, 726, 216, "spans + predicted types", { "font-size": 11, fill: C.ink }, pipe);
      TX(pipe, 726, 236, "become the relation input", { "font-size": 11, fill: C.ink }, pipe);
      var e2 = S("g", { opacity: 0 }, g);
      S("rect", { x: 520, y: 258, width: 170, height: 56, rx: 6, fill: "#141a21", stroke: C.orange }, e2);
      TX(e2, 536, 281, "ENCODER 2", { "font-size": 12, fill: C.orange, "font-weight": 700 }, e2);
      TX(e2, 536, 300, "types relations", { "font-size": 11, fill: C.sub }, e2);
      S("line", { x1: 690, y1: 286, x2: 805, y2: 260, stroke: C.sub, "stroke-width": 2, opacity: 0 }, g);
      var note = TX(g, 60, 380, "Two tasks, two input formats: separate encoders learn better task-specific features.", { "font-size": 12.5, fill: C.sub, opacity: 0 });
      var note2 = TX(g, 60, 404, "And an auxiliary relation loss on the entity model buys less than 0.1 entity F1.", { "font-size": 12.5, fill: C.sub, opacity: 0 });
      return { update: function (t) {
        pipe.setAttribute("opacity", clamp((t - 0.25) * 4, 0, 1));
        e2.setAttribute("opacity", clamp((t - 0.35) * 4, 0, 1));
        note.setAttribute("opacity", clamp((t - 0.55) * 4, 0, 1));
        note2.setAttribute("opacity", clamp((t - 0.70) * 4, 0, 1));
      } };
    });

  /* ---------- scene 2: entity model tags spans ---------- */
  step("Step 1-3: the entity model scores every span",
    "Span vector = first + last token + learned width; FFN gives a type or epsilon",
    function (g) {
      TX(g, 60, 134, "\"MORPA is a fully implemented parser for a text-to-speech system\"", { "font-size": 12.5, fill: C.ink });
      var toks = [["MORPA", 62], ["is", 26], ["a", 22], ["fully", 44], ["implemented", 84], ["parser", 52], ["for", 30], ["a", 22], ["text", 38], ["-", 12], ["to", 20], ["-", 12], ["speech", 52], ["system", 56]];
      var x = 60;
      for (var i = 0; i < toks.length; i++) {
        S("rect", { x: x, y: 156, width: toks[i][1], height: 30, rx: 4, fill: "#141a21", stroke: C.line }, g);
        TX(g, x + 6, 176, toks[i][0], { "font-size": 11.5, fill: C.ink }, g);
        x += toks[i][1] + 6;
      }
      var s1 = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 190, width: 62, height: 6, fill: C.teal }, s1);
      TX(s1, 60, 216, "METHOD", { "font-size": 11, fill: C.teal, "font-weight": 700 }, s1);
      var s2 = S("g", { opacity: 0 }, g);
      var px = 60 + 62 + 6 + 26 + 6 + 22 + 6 + 44 + 6 + 84 + 6;
      S("rect", { x: px, y: 190, width: 52, height: 6, fill: C.teal }, s2);
      TX(s2, px, 216, "METHOD", { "font-size": 11, fill: C.teal, "font-weight": 700 }, s2);
      var s3 = S("g", { opacity: 0 }, g);
      var tx = 450;
      S("rect", { x: tx, y: 190, width: 158, height: 6, fill: C.orange }, s3);
      TX(s3, tx, 216, "TASK", { "font-size": 11, fill: C.orange, "font-weight": 700 }, s3);
      var eq = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 250, width: 620, height: 56, rx: 6, fill: "#141a21", stroke: C.line }, eq);
      TX(eq, 76, 274, "he(s) = [xSTART(s); xEND(s); phi(s)]", { "font-size": 13, fill: C.ink }, eq);
      TX(eq, 76, 296, "-> FFN -> Pe(e | s),  e in E + {epsilon}", { "font-size": 12, fill: C.sub }, eq);
      var drop = S("g", { opacity: 0 }, g);
      S("rect", { x: 700, y: 250, width: 200, height: 56, rx: 6, fill: "#141a21", stroke: C.red }, drop);
      TX(drop, 716, 274, "argmax = epsilon:", { "font-size": 11.5, fill: C.red }, drop);
      TX(drop, 716, 294, "span dropped (not an entity)", { "font-size": 11, fill: C.sub }, drop);
      var n1 = TX(g, 60, 350, "Every span up to 8 words is scored; context window W = 300 words.", { "font-size": 12.5, fill: C.sub, opacity: 0 });
      var n2 = TX(g, 60, 374, "Kept spans form S_pred - the only spans the relation model will ever see.", { "font-size": 12.5, fill: C.sub, opacity: 0 });
      return { update: function (t) {
        s1.setAttribute("opacity", clamp((t - 0.10) * 5, 0, 1));
        s2.setAttribute("opacity", clamp((t - 0.22) * 5, 0, 1));
        s3.setAttribute("opacity", clamp((t - 0.34) * 5, 0, 1));
        eq.setAttribute("opacity", clamp((t - 0.48) * 4, 0, 1));
        drop.setAttribute("opacity", clamp((t - 0.62) * 4, 0, 1));
        n1.setAttribute("opacity", clamp((t - 0.74) * 5, 0, 1));
        n2.setAttribute("opacity", clamp((t - 0.86) * 5, 0, 1));
      } };
    });

  /* ---------- scene 3: typed markers, second pass ---------- */
  step("Step 4-6: wrap each pair in typed markers, re-encode",
    "Type inside the marker: <S:Md> says the subject is a METHOD before any context is read",
    function (g) {
      TX(g, 60, 134, "PAIR 1: (MORPA, PARSER)  ->  HYPONYM-OF", { "font-size": 12.5, fill: C.teal, "font-weight": 700 });
      var r1 = [["<S:Md>", 56, 1], ["MORPA", 62, 0], ["</S:Md>", 62, 1], ["is a fully implemented", 150, 0], ["<O:Md>", 56, 1], ["parser", 52, 0], ["</O:Md>", 62, 1], ["for a text-to-speech system", 180, 0]];
      var x = 60;
      for (var i = 0; i < r1.length; i++) {
        S("rect", { x: x, y: 150, width: r1[i][1], height: 30, rx: 4, fill: r1[i][2] ? "#232a33" : "#141a21", stroke: r1[i][2] ? C.sub : C.line }, g);
        TX(g, x + 6, 170, r1[i][0], { "font-size": 11, fill: r1[i][2] ? C.ink : C.sub }, g);
        x += r1[i][1] + 5;
      }
      var a1 = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 200, width: 250, height: 44, rx: 6, fill: "#141a21", stroke: C.orange }, a1);
      TX(a1, 76, 227, "ENCODER 2 (second pass)", { "font-size": 12, fill: C.orange }, a1);
      S("line", { x1: 310, y1: 222, x2: 360, y2: 222, stroke: C.sub, "stroke-width": 2 }, a1);
      var v1 = S("g", { opacity: 0 }, g);
      S("rect", { x: 360, y: 200, width: 300, height: 44, rx: 6, fill: "#141a21", stroke: C.line }, v1);
      TX(v1, 376, 227, "hr = [xhat-START(i); xhat-START(j)]", { "font-size": 12, fill: C.ink }, v1);
      S("line", { x1: 660, y1: 222, x2: 710, y2: 222, stroke: C.sub, "stroke-width": 2 }, v1);
      var out1 = S("g", { opacity: 0 }, g);
      S("rect", { x: 710, y: 200, width: 190, height: 44, rx: 6, fill: "#141a21", stroke: C.teal }, out1);
      TX(out1, 726, 227, "HYPONYM-OF", { "font-size": 12.5, fill: C.teal, "font-weight": 700 }, out1);
      TX(g, 60, 286, "PAIR 2: (MORPA, TEXT-TO-SPEECH)  ->  USED-FOR", { "font-size": 12.5, fill: C.orange, "font-weight": 700 });
      var r2 = [["<S:Md>", 56, 1], ["MORPA", 62, 0], ["</S:Md>", 62, 1], ["is a fully implemented parser for a", 200, 0], ["<O:Tk>", 56, 1], ["text-to-speech", 100, 0], ["</O:Tk>", 62, 1]];
      x = 60;
      for (var j = 0; j < r2.length; j++) {
        S("rect", { x: x, y: 302, width: r2[j][1], height: 30, rx: 4, fill: r2[j][2] ? "#232a33" : "#141a21", stroke: r2[j][2] ? C.sub : C.line }, g);
        TX(g, x + 6, 322, r2[j][0], { "font-size": 11, fill: r2[j][2] ? C.ink : C.sub }, g);
        x += r2[j][1] + 5;
      }
      var out2 = S("g", { opacity: 0 }, g);
      S("rect", { x: 710, y: 296, width: 190, height: 44, rx: 6, fill: "#141a21", stroke: C.teal }, out2);
      TX(out2, 726, 323, "USED-FOR", { "font-size": 12.5, fill: C.teal, "font-weight": 700 }, out2);
      var n = TX(g, 60, 386, "Same sentence, same entity types - but two different marked inputs, so two different pair vectors.", { "font-size": 12.5, fill: C.sub, opacity: 0 });
      return { update: function (t) {
        a1.setAttribute("opacity", clamp((t - 0.15) * 4, 0, 1));
        v1.setAttribute("opacity", clamp((t - 0.28) * 4, 0, 1));
        out1.setAttribute("opacity", clamp((t - 0.40) * 4, 0, 1));
        out2.setAttribute("opacity", clamp((t - 0.55) * 4, 0, 1));
        n.setAttribute("opacity", clamp((t - 0.75) * 5, 0, 1));
      } };
    });
  /* ---------- scene 4: why pair-specific context ---------- */
  step("Why not reuse the entity model's span vectors?",
    "Shared vectors are identical for both pairs; the markers make them pair-specific",
    function (g) {
      TX(g, 60, 134, "MORPA is a fully implemented parser for a text-to-speech system", { "font-size": 12.5, fill: C.ink });
      var c1 = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 170, width: 400, height: 130, rx: 6, fill: "#141a21", stroke: C.teal }, c1);
      TX(c1, 76, 196, "PAIR (MORPA, PARSER)", { "font-size": 12, fill: C.teal, "font-weight": 700 }, c1);
      TX(c1, 76, 222, "the words \"is a\" carry the signal:", { "font-size": 12, fill: C.ink }, c1);
      TX(c1, 76, 244, "X is a Y  ->  hyponym / instance", { "font-size": 12, fill: C.ink }, c1);
      TX(c1, 76, 272, "relation: HYPONYM-OF", { "font-size": 12, fill: C.teal }, c1);
      var c2 = S("g", { opacity: 0 }, g);
      S("rect", { x: 500, y: 170, width: 400, height: 130, rx: 6, fill: "#141a21", stroke: C.orange }, c2);
      TX(c2, 516, 196, "PAIR (MORPA, TEXT-TO-SPEECH)", { "font-size": 12, fill: C.orange, "font-weight": 700 }, c2);
      TX(c2, 516, 222, "\"is a\" is noise here; what matters:", { "font-size": 12, fill: C.ink }, c2);
      TX(c2, 516, 244, "implemented parser FOR a system", { "font-size": 12, fill: C.ink }, c2);
      TX(c2, 516, 272, "relation: USED-FOR", { "font-size": 12, fill: C.orange }, c2);
      var mid = TX(g, 468, 240, "vs", { "font-size": 14, fill: C.dim });
      var n1 = TX(g, 60, 340, "he(MORPA) and he(PARSER) would be the SAME vectors for both pairs - no way to say which words matter.", { "font-size": 12.5, fill: C.sub, opacity: 0 });
      var bar = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 366, width: 300, height: 26, rx: 4, fill: "#141a21", stroke: C.line }, bar);
      S("rect", { x: 60, y: 366, width: 203, height: 26, rx: 4, fill: C.red }, bar);
      TX(bar, 68, 384, "TEXT: 67.6", { "font-size": 11.5, fill: C.ink }, bar);
      var bar2 = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 402, width: 300, height: 26, rx: 4, fill: "#141a21", stroke: C.line }, bar2);
      S("rect", { x: 60, y: 402, width: 218, height: 26, rx: 4, fill: C.teal }, bar2);
      TX(bar2, 68, 420, "TYPEDMARKERS: 72.6", { "font-size": 11.5, fill: C.ink }, bar2);
      var n2 = TX(g, 380, 420, "ACE05 dev, gold entities (Table 4): +5.0 F1", { "font-size": 12, fill: C.sub, opacity: 0 });
      return { update: function (t) {
        c1.setAttribute("opacity", clamp((t - 0.10) * 4, 0, 1));
        c2.setAttribute("opacity", clamp((t - 0.25) * 4, 0, 1));
        n1.setAttribute("opacity", clamp((t - 0.42) * 4, 0, 1));
        bar.setAttribute("opacity", clamp((t - 0.55) * 4, 0, 1));
        bar2.setAttribute("opacity", clamp((t - 0.68) * 4, 0, 1));
        n2.setAttribute("opacity", clamp((t - 0.80) * 5, 0, 1));
      } };
    });

  /* ---------- scene 5: batch approximation ---------- */
  step("The cost problem: one encoder pass per pair",
    "Approximation: tie marker positions to span boundaries, append all markers at sentence end",
    function (g) {
      TX(g, 60, 134, "FULL MODEL: ONE PASS PER PAIR", { "font-size": 13, fill: C.red, "font-weight": 700 });
      for (var i = 0; i < 3; i++) {
        S("rect", { x: 60, y: 156 + i * 44, width: 260, height: 36, rx: 5, fill: "#141a21", stroke: C.line }, g);
        TX(g, 76, 179 + i * 44, "pass " + (i + 1) + ": pair " + (i + 1) + " markers inline", { "font-size": 11.5, fill: C.sub }, g);
      }
      TX(g, 340, 200, "32.1 sent/s", { "font-size": 13, fill: C.red, "font-weight": 700 });
      TX(g, 520, 134, "APPROX: ONE PASS FOR ALL PAIRS", { "font-size": 13, fill: C.teal, "font-weight": 700 });
      S("rect", { x: 520, y: 156, width: 380, height: 108, rx: 6, fill: "#141a21", stroke: C.teal }, g);
      TX(g, 536, 180, "sentence tokens ... system", { "font-size": 11.5, fill: C.sub }, g);
      var mk = [["[S:Md]", 52], ["[/S:Md]", 60], ["[O:Tk]", 52], ["[/O:Tk]", 60]];
      var x = 536;
      for (var j = 0; j < mk.length; j++) {
        S("rect", { x: x, y: 196, width: mk[j][1], height: 24, rx: 4, fill: "#232a33", stroke: C.sub }, g);
        TX(g, x + 5, 212, mk[j][0], { "font-size": 10, fill: C.ink }, g);
        x += mk[j][1] + 4;
      }
      TX(g, 536, 246, "markers appended at end - same positional", { "font-size": 11, fill: C.sub }, g);
      TX(g, 536, 260, "embeddings as their span boundaries", { "font-size": 11, fill: C.sub }, g);
      TX(g, 536, 284, "237.6-384.7 sent/s", { "font-size": 13, fill: C.teal, "font-weight": 700 });
      var b1 = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 330, width: 24, height: 22, fill: C.red }, b1);
      TX(b1, 92, 346, "full: 32.1 sent/s (ACE05 single)", { "font-size": 11.5, fill: C.sub }, b1);
      var b2 = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 362, width: 289, height: 22, fill: C.teal }, b2);
      TX(b2, 357, 378, "approx: 384.7 sent/s", { "font-size": 11.5, fill: C.ink }, b2);
      var n1 = TX(g, 60, 414, "Attention: text tokens attend text only; markers attend all text + their own 4 markers.", { "font-size": 12, fill: C.sub, opacity: 0 });
      var n2 = TX(g, 60, 436, "Price: about 1.0 relation F1 (66.7 to 65.7 ACE05). One 2080 Ti GPU, batch 32 (Table 3).", { "font-size": 12, fill: C.sub, opacity: 0 });
      return { update: function (t) {
        b1.setAttribute("opacity", clamp((t - 0.30) * 4, 0, 1));
        b2.setAttribute("opacity", clamp((t - 0.45) * 4, 0, 1));
        n1.setAttribute("opacity", clamp((t - 0.62) * 4, 0, 1));
        n2.setAttribute("opacity", clamp((t - 0.78) * 5, 0, 1));
      } };
    });

  /* ---------- scene 6: headline ---------- */
  step("Result: a frustratingly easy pipeline sets the record",
    "Test F1, cross-sentence context, same encoders as every baseline (Table 1)",
    function (g) {
      TX(g, 60, 134, "PURE, CROSS-SENTENCE", { "font-size": 13, fill: C.teal, "font-weight": 700 });
      var cards = [["ACE05", "90.1", "67.7", "+1.8", "BERT-base"], ["ACE04", "89.2", "63.9", "+2.8", "BERT-base"], ["SciERC", "68.9", "50.1", "+1.7", "SciBERT"]];
      var cardsG = [];
      for (var i = 0; i < 3; i++) {
        var cx = 60 + i * 290;
        var cd = S("g", {}, g);
        cardsG.push(cd);
        S("rect", { x: cx, y: 160, width: 260, height: 150, rx: 8, fill: "#141a21", stroke: C.line }, cd);
        TX(cd, cx + 20, 190, cards[i][0], { "font-size": 13, fill: C.ink, "font-weight": 700 }, cd);
        TX(cd, cx + 20, 226, cards[i][1], { "font-size": 30, fill: C.teal, "font-weight": 700 }, cd);
        TX(cd, cx + 110, 226, "Ent", { "font-size": 12, fill: C.dim }, cd);
        TX(cd, cx + 20, 268, cards[i][2], { "font-size": 30, fill: C.orange, "font-weight": 700 }, cd);
        TX(cd, cx + 110, 268, "Rel", { "font-size": 12, fill: C.dim }, cd);
        TX(cd, cx + 160, 190, cards[i][3] + " Rel F1", { "font-size": 12, fill: C.teal }, cd);
        TX(cd, cx + 20, 296, cards[i][4], { "font-size": 11, fill: C.dim }, cd);
      }
      var prev = TX(g, 60, 356, "Previous best with the SAME encoders: 63.4 (DYGIE++, ACE05) / 63.3 (ACE04) / 48.4 (SciERC)", { "font-size": 12, fill: C.sub });
      var ban = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 386, width: 840, height: 52, rx: 8, fill: "#141a21", stroke: C.teal }, ban);
      TX(ban, 80, 418, "Separate encoders + typed markers + a plain window: new state of the art on all three datasets.", { "font-size": 13, fill: C.ink }, ban);
      return { update: function (t) {
        for (var i = 0; i < 3; i++) {
          cardsG[i].setAttribute("opacity", clamp((t - 0.08 - i * 0.12) * 5, 0, 1));
        }
        ban.setAttribute("opacity", clamp((t - 0.60) * 4, 0, 1));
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
TX(svg, 40, 54, "A Frustratingly Easy Approach for Entity and Relation Extraction", { "font-size": 16, fill: C.ink });
    TX(svg, 40, 84, "Zhong & Chen - NAACL 2021 - two separate encoders beat joint models via typed markers", { "font-size": 15, fill: C.sub });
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
