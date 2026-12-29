/* collins-pcfg-acl1997 — animated explainer: Three Generative, Lexicalised Models
 * for Statistical Parsing (Michael Collins — ACL 1997, ACL 2022 Test-of-Time Paper
 * Award). PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style
 * as assets/anim/kappa-statistic-cl1996.js.
 * Usage: <script src="assets/anim/collins-pcfg-acl1997.js"></script>
 *        PaperAnim.mount(document.getElementById('stage'));
 * Optional: ?step=N (1-based) opens paused on that step.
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
  function sub(t, a, b) { return ease(clamp((t - a) / (b - a), 0, 1)); }

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* card helper: rounded rect + title + wrapped lines */
  function card(g, x, y, w, h, color) {
    return S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: "none", stroke: color, "stroke-width": 1.5, opacity: 0.9 }, g);
  }

  /* ================= Scene 1 — the flat PCFG problem ================= */
  step("Step 1: a plain PCFG rule for this VP cannot see the word 'bought' - it treats 'a book' and 'a magazine' identically, and it has no notion of word order.",
    "§1 Motivation · context-free rules carry no words: the same rule must cover every lexical choice",
    function (g) {
      TX(g, 40, 124, "A rule that cannot see its words", { "font-size": 20, "font-weight": 800, fill: C.ink });
      /* the sentence */
      var s1 = S("g", { opacity: 0 }, g);
      var words = ["Mary", "bought", "a", "book"];
      for (var i = 0; i < words.length; i++)
        TX(s1, 40 + i * 110, 172, words[i], { "font-size": 22, "font-weight": 700, fill: i === 1 ? C.orange : C.ink });
      TX(s1, 40, 202, "VP:", { "font-size": 15, fill: C.dim });
      S("path", { d: "M 40 210 C 100 240, 250 240, 340 210", fill: "none", stroke: C.dim, "stroke-width": 1.2 }, s1);
      /* flat rules */
      var r1 = S("g", { opacity: 0 }, g);
      card(r1, 40, 260, 420, 150, C.grey);
      TX(r1, 60, 292, "The best flat PCFG can do:", { "font-size": 15, "font-weight": 700, fill: C.ink });
      TX(r1, 60, 322, "VP → NP V NP      (0.0008)", { "font-size": 16, fill: C.blue });
      TX(r1, 60, 348, "VP → NP V NP PP   (0.0003)", { "font-size": 16, fill: C.blue });
      TX(r1, 60, 374, "VP → VP PP        (0.0002)", { "font-size": 16, fill: C.blue });
      TX(r1, 60, 398, "… and hundreds more, each blind to V and NPs", { "font-size": 13.5, fill: C.dim });
      var r2 = S("g", { opacity: 0 }, g);
      card(r2, 500, 260, 420, 150, C.red);
      TX(r2, 520, 292, "What is lost", { "font-size": 15, "font-weight": 700, fill: C.red });
      TX(r2, 520, 322, "· word order: 'a book Mary' scores too", { "font-size": 13.5, fill: C.sub });
      TX(r2, 520, 348, "· 'bought' vs 'saw' vs 'read': no difference", { "font-size": 13.5, fill: C.sub });
      TX(r2, 520, 374, "· subcategorisation: transitive vs ditransitive", { "font-size": 13.5, fill: C.sub });
      TX(r2, 520, 398, "one rule set must cover all of English", { "font-size": 13.5, fill: C.dim });
      var bot = S("g", { opacity: 0 }, g);
      TX(bot, 40, 448, "A flat PCFG has no way to say 'this VP is the kind that takes a ditransitive verb'.", { "font-size": 15, fill: C.sub });

      return { update: function (t) {
        s1.setAttribute("opacity", sub(t, 0.05, 0.2));
        r1.setAttribute("opacity", sub(t, 0.25, 0.42));
        r2.setAttribute("opacity", sub(t, 0.45, 0.62));
        bot.setAttribute("opacity", sub(t, 0.75, 0.9));
      } };
    });

  /* ================= Scene 2 — anchor rules to head words ================= */
  step("Step 2: the fix - every rule names its head word. 'PP → P NP' only applies after the head word 'in', so probabilities become lexicalised: p(P, w, t).",
    "§2 The lexicalised PCFG · one rule per head word, so the grammar sees the actual words",
    function (g) {
      TX(g, 40, 124, "Every rule is anchored to its head word", { "font-size": 20, "font-weight": 800, fill: C.ink });
      /* tree, fig 1 style */
      var tr = S("g", { opacity: 0 }, g);
      var tx = 170;
      TX(tr, tx, 170, "S", { "font-size": 18, "font-weight": 700, fill: C.ink });
      TX(tr, tx - 70, 230, "NP", { "font-size": 18, "font-weight": 700, fill: C.ink });
      TX(tr, tx + 90, 230, "VP", { "font-size": 18, "font-weight": 700, fill: C.ink });
      TX(tr, tx - 70, 290, "John", { "font-size": 17, fill: C.orange });
      S("line", { x1: tx, y1: 180, x2: tx - 60, y2: 214, stroke: C.dim, "stroke-width": 1.2 }, tr);
      S("line", { x1: tx, y1: 180, x2: tx + 95, y2: 214, stroke: C.dim, "stroke-width": 1.2 }, tr);
      S("line", { x1: tx - 70, y1: 240, x2: tx - 70, y2: 272, stroke: C.dim, "stroke-width": 1.2 }, tr);
      S("line", { x1: tx + 90, y1: 240, x2: tx + 30, y2: 272, stroke: C.dim, "stroke-width": 1.2 }, tr);
      S("line", { x1: tx + 90, y1: 240, x2: tx + 150, y2: 272, stroke: C.dim, "stroke-width": 1.2 }, tr);
      TX(tr, tx + 30, 290, "slept", { "font-size": 17, fill: C.orange });
      TX(tr, tx + 150, 290, "in", { "font-size": 17, fill: C.orange });
      TX(tr, tx + 100, 340, "P", { "font-size": 17, "font-weight": 700, fill: C.ink });
      TX(tr, tx + 200, 340, "NP", { "font-size": 17, "font-weight": 700, fill: C.ink });
      S("line", { x1: tx + 90, y1: 298, x2: tx + 105, y2: 322, stroke: C.dim, "stroke-width": 1.2 }, tr);
      S("line", { x1: tx + 150, y1: 298, x2: tx + 200, y2: 322, stroke: C.dim, "stroke-width": 1.2 }, tr);
      TX(tr, tx + 105, 390, "the", { "font-size": 16, fill: C.orange });
      TX(tr, tx + 165, 390, "park", { "font-size": 16, fill: C.orange });
      S("line", { x1: tx + 200, y1: 348, x2: tx + 170, y2: 372, stroke: C.dim, "stroke-width": 1.2 }, tr);
      S("line", { x1: tx + 200, y1: 348, x2: tx + 235, y2: 372, stroke: C.dim, "stroke-width": 1.2 }, tr);
      TX(tr, 60, 430, "Figure 1 (paper): a lexicalised tree - the head", { "font-size": 13.5, fill: C.dim });
      TX(tr, 60, 452, "word of each phrase is printed inside its node.", { "font-size": 13.5, fill: C.dim });
      /* rules */
      var ru = S("g", { opacity: 0 }, g);
      card(ru, 500, 160, 420, 250, C.teal);
      TX(ru, 520, 192, "Rules this tree contains:", { "font-size": 15, "font-weight": 700, fill: C.ink });
      TX(ru, 520, 224, "S → NP VP", { "font-size": 16, fill: C.teal });
      TX(ru, 520, 252, "NP → John        (head word is John)", { "font-size": 15, fill: C.teal });
      TX(ru, 520, 280, "VP → VP PP", { "font-size": 16, fill: C.teal });
      TX(ru, 520, 308, "PP → in NP", { "font-size": 16, fill: C.teal });
      TX(ru, 520, 336, "NP → the park", { "font-size": 15, fill: C.teal });
      TX(ru, 520, 372, "each rule's probability now depends on the", { "font-size": 13.5, fill: C.dim });
      TX(ru, 520, 392, "head word:  p(rule, headword, mother cat.)", { "font-size": 13.5, fill: C.dim });
      var bot = S("g", { opacity: 0 }, g);
      TX(bot, 40, 476, "Word-senses come free: each sense of a verb is a different rule with the head word in it.", { "font-size": 15, fill: C.sub });

      return { update: function (t) {
        tr.setAttribute("opacity", sub(t, 0.05, 0.25));
        ru.setAttribute("opacity", sub(t, 0.35, 0.58));
        bot.setAttribute("opacity", sub(t, 0.72, 0.88));
      } };
    });

  /* ================= Scene 3 — three-step generation ================= */
  step("Step 3: a parse is generated in order: first the head word (picking the rule), then the left modifiers, then the right ones, then STOP closes the constituent.",
    "§2.1 Three steps · P(RHS | LHS, head) replaces one big flat rule - the chain rule the model exploits",
    function (g) {
      TX(g, 40, 124, "Generating one VP: head, left, right, STOP", { "font-size": 20, "font-weight": 800, fill: C.ink });
      TX(g, 40, 156, "Example from the paper - S(bought) means: expand the VP under S, given head word 'bought':", { "font-size": 14.5, fill: C.sub });
      var steps = [
        { n: "1", c: C.teal, t: "Pick the head-word rule", l: ["P_H(VP | S, bought)", "= how likely 'bought' is the VP head here"] },
        { n: "2", c: C.blue, t: "Expand the LEFT modifiers", l: ["P_L(NP(Marks) | S, VP, bought)", "P_L(NP(week) | S, VP, bought)", "… until P_L(STOP | …) fires"] },
        { n: "3", c: C.purple, t: "Expand RIGHT modifiers", l: ["P_R(STOP | S, VP, bought)", "… right modifiers first, then STOP"] }
      ];
      var cEls = [];
      for (var i = 0; i < steps.length; i++) {
        var sd = steps[i], x = 40 + i * 300, grp = S("g", { opacity: 0 }, g);
        card(grp, x, 180, 280, 150, sd.c);
        TX(grp, x + 16, 210, sd.n + ".  " + sd.t, { "font-size": 15.5, "font-weight": 700, fill: sd.c });
        TX(grp, x + 16, 240, sd.l[0], { "font-size": 14.5, fill: C.ink });
        for (var j = 1; j < sd.l.length; j++)
          TX(grp, x + 16, 266 + (j - 1) * 24, sd.l[j], { "font-size": 12.5, fill: C.dim });
        cEls.push(grp);
      }
      /* the product */
      var pr = S("g", { opacity: 0 }, g);
      card(pr, 40, 360, 880, 76, C.orange);
      TX(pr, 60, 390, "Total probability = the product of all these little factors:", { "font-size": 14.5, "font-weight": 700, fill: C.ink });
      TX(pr, 60, 418, "P_H(VP|S,bought)  ×  P_L(NP(Marks)|S,VP,bought)  ×  P_L(NP(week)|S,VP,bought)  ×  P_L(STOP|…)  ×  P_R(STOP|…)", { "font-size": 14, fill: C.orange });
      var bot = S("g", { opacity: 0 }, g);
      TX(bot, 40, 462, "Each factor conditions on the head word AND the mother category -", { "font-size": 15, fill: C.sub });
      TX(bot, 40, 484, "so one flat rule becomes a product of small, informed decisions.", { "font-size": 15, fill: C.sub });

      return { update: function (t) {
        for (var i = 0; i < cEls.length; i++) cEls[i].setAttribute("opacity", sub(t, 0.08 + 0.15 * i, 0.2 + 0.15 * i));
        pr.setAttribute("opacity", sub(t, 0.55, 0.72));
        bot.setAttribute("opacity", sub(t, 0.78, 0.92));
      } };
    });

  /* ================= Scene 4 — distance features ================= */
  step("Step 4: where does a modifier attach? The model compares the current span with candidate spans by distance: words, position, and head-word distance.",
    "§2.2 Distance features · Fig 2 - the feature vector has 3 elements: 1) words, 2) positions, 3) head words",
    function (g) {
      TX(g, 40, 124, "Where does 'on Saturday' attach?", { "font-size": 20, "font-weight": 800, fill: C.ink });
      /* two candidate arcs (above the sentence) */
      var a2 = S("g", { opacity: 0 }, g);
      S("path", { d: "M 696 206 C 560 136, 320 136, 178 202", fill: "none", stroke: C.red, "stroke-width": 2 }, a2);
      TX(a2, 350, 148, "or to the higher VP (far)", { "font-size": 14, "font-weight": 700, fill: C.red });
      var a1 = S("g", { opacity: 0 }, g);
      S("path", { d: "M 700 206 C 740 168, 850 168, 892 204", fill: "none", stroke: C.teal, "stroke-width": 2 }, a1);
      TX(a1, 744, 160, "attach right after (near)", { "font-size": 14, "font-weight": 700, fill: C.teal });
      /* sentence line */
      var ln = S("g", { opacity: 0 }, g);
      var ws = ["John", "slept", "in", "the", "park", "on", "Saturday"];
      for (var i = 0; i < ws.length; i++)
        TX(ln, 40 + i * 128, 214, ws[i], { "font-size": 17, "font-weight": 700, fill: C.ink });
      S("line", { x1: 40, y1: 226, x2: 920, y2: 226, stroke: C.line, "stroke-width": 1 }, ln);
      /* feature card */
      var fc = S("g", { opacity: 0 }, g);
      card(fc, 40, 248, 880, 160, C.blue);
      TX(fc, 60, 280, "Compare the two spans with a feature vector (Fig 2 of the paper):", { "font-size": 15, "font-weight": 700, fill: C.ink });
      TX(fc, 60, 312, "1. words      - which words are in this span?", { "font-size": 15, fill: C.blue });
      TX(fc, 60, 340, "2. positions  - how far is the span from the current constituent?", { "font-size": 15, fill: C.blue });
      TX(fc, 60, 368, "3. head words - is it the same head word / a close head?", { "font-size": 15, fill: C.blue });
      TX(fc, 60, 398, "the left/right expansion probabilities are conditioned on these distances", { "font-size": 13.5, fill: C.dim });
      var bot = S("g", { opacity: 0 }, g);
      TX(bot, 40, 442, "Distances replace 'position indices' from flat PCFGs: the model never counts abstract brackets,", { "font-size": 15, fill: C.sub });
      TX(bot, 40, 464, "it measures how far each candidate span sits from the head word it would modify.", { "font-size": 15, fill: C.sub });

      return { update: function (t) {
        ln.setAttribute("opacity", sub(t, 0.05, 0.2));
        a1.setAttribute("opacity", sub(t, 0.22, 0.38));
        a2.setAttribute("opacity", sub(t, 0.38, 0.54));
        fc.setAttribute("opacity", sub(t, 0.58, 0.75));
        bot.setAttribute("opacity", sub(t, 0.8, 0.92));
      } };
    });

  /* ================= Scene 5 — complements, subcategorisation ================= */
  step("Step 5: complements (required arguments) get their own -C features and each head word gets a subcategorisation frame listing which arguments it needs.",
    "§2.3 Complements · treating all modifiers alike loses information: 'slept in the park' ≠ 'put the book on the table'",
    function (g) {
      TX(g, 40, 124, "Complements are different from modifiers", { "font-size": 20, "font-weight": 800, fill: C.ink });
      var c1 = S("g", { opacity: 0 }, g);
      card(c1, 40, 150, 420, 130, C.grey);
      TX(c1, 60, 180, "If all dependents look alike…", { "font-size": 15, "font-weight": 700, fill: C.ink });
      TX(c1, 60, 208, "the independence assumption says:", { "font-size": 13.5, fill: C.dim });
      TX(c1, 60, 234, "P(left NP) and P(right PP) never interact -", { "font-size": 13.5, fill: C.sub });
      TX(c1, 60, 256, "so 'verb takes an NP + PP' is invisible.", { "font-size": 13.5, fill: C.sub });
      var c2 = S("g", { opacity: 0 }, g);
      card(c2, 500, 150, 420, 130, C.teal);
      TX(c2, 520, 180, "The fix: separate features -C", { "font-size": 15, "font-weight": 700, fill: C.teal });
      TX(c2, 520, 208, "complements use their own distance/word", { "font-size": 13.5, fill: C.sub });
      TX(c2, 520, 230, "features (-C), modifiers keep L / R;", { "font-size": 13.5, fill: C.sub });
      TX(c2, 520, 256, "P(complement | frame, head) stays coupled.", { "font-size": 13.5, fill: C.sub });
      var c3 = S("g", { opacity: 0 }, g);
      card(c3, 40, 300, 880, 120, C.orange);
      TX(c3, 60, 330, "Each head word carries a subcategorisation frame:", { "font-size": 15, "font-weight": 700, fill: C.ink });
      TX(c3, 60, 360, "put      →  NP  -C(NP)  -C(PP)      'put the book on the table'", { "font-size": 15, fill: C.orange });
      TX(c3, 60, 388, "slept   →  ∅ (no complements)          'John slept in the park'", { "font-size": 15, fill: C.orange });
      var bot = S("g", { opacity: 0 }, g);
      TX(bot, 40, 452, "Now the grammar knows 'put' demands two arguments and 'slept' demands none -", { "font-size": 15, fill: C.sub });
      TX(bot, 40, 474, "the same word 'in the park' is a free modifier after 'slept', a required argument after 'put'.", { "font-size": 15, fill: C.sub });

      return { update: function (t) {
        c1.setAttribute("opacity", sub(t, 0.05, 0.22));
        c2.setAttribute("opacity", sub(t, 0.28, 0.45));
        c3.setAttribute("opacity", sub(t, 0.5, 0.68));
        bot.setAttribute("opacity", sub(t, 0.76, 0.9));
      } };
    });

  /* ================= Scene 6 — gaps and traces ================= */
  step("Step 6: relative clauses move things. 'the report that John submitted _' leaves a gap; the model inserts a trace and an empty-category feature so the moved NP can be recovered.",
    "§2.4 Gaps and traces · Fig 5 - +gap feature on non-terminals; 93.3/90.1 P/R recovering string-vacuous subjects",
    function (g) {
      TX(g, 40, 124, "Movement: 'the report that John submitted __'", { "font-size": 20, "font-weight": 800, fill: C.ink });
      /* surface sentence */
      var s1 = S("g", { opacity: 0 }, g);
      var ws = ["the", "report", "that", "John", "submitted", "__"];
      for (var i = 0; i < ws.length; i++)
        TX(s1, 40 + i * 150, 180, ws[i], { "font-size": 18, "font-weight": 700, fill: i === 5 ? C.red : C.ink });
      TX(s1, 40, 210, "surface order - but 'the report' is the thing submitted", { "font-size": 14, fill: C.dim });
      /* the trace idea */
      var tr = S("g", { opacity: 0 }, g);
      card(tr, 40, 240, 880, 110, C.purple);
      TX(tr, 60, 270, "Underlying structure the model reconstructs:", { "font-size": 15, "font-weight": 700, fill: C.ink });
      TX(tr, 60, 300, "NP(the report)ᵢ  …  that John submitted  NP(tᵢ)      ← the trace tᵢ", { "font-size": 16, fill: C.purple });
      TX(tr, 60, 330, "a +gap feature marks the moved category; the empty slot is predicted from the head word", { "font-size": 13.5, fill: C.dim });
      /* results */
      var rs = S("g", { opacity: 0 }, g);
      card(rs, 40, 370, 420, 96, C.teal);
      TX(rs, 60, 398, "436 trace cases, §23 WSJ:", { "font-size": 14.5, "font-weight": 700, fill: C.ink });
      TX(rs, 60, 426, "93.3% precision / 90.1% recall", { "font-size": 15, fill: C.teal });
      TX(rs, 60, 452, "recovered", { "font-size": 12.5, fill: C.dim });
      var rs2 = S("g", { opacity: 0 }, g);
      card(rs2, 500, 370, 420, 96, C.orange);
      TX(rs2, 520, 398, "342 string-vacuous subjects:", { "font-size": 14.5, "font-weight": 700, fill: C.ink });
      TX(rs2, 520, 426, "97.1% precision / 98.2% recall", { "font-size": 15, fill: C.orange });
      TX(rs2, 520, 452, "even harder cases: 76 / 60.6", { "font-size": 12.5, fill: C.dim });

      return { update: function (t) {
        s1.setAttribute("opacity", sub(t, 0.05, 0.2));
        tr.setAttribute("opacity", sub(t, 0.28, 0.48));
        rs.setAttribute("opacity", sub(t, 0.58, 0.72));
        rs2.setAttribute("opacity", sub(t, 0.7, 0.84));
      } };
    });

  /* ================= Scene 7 — headline result: Table 2 ================= */
  step("Step 7: the result. On WSJ section 23 (sentences ≤ 100 words), each step improves on the last until Model 3, which ties Model 2: labelled precision climbs from 84.3 (Magerman 95) to 88.1, and crossing brackets fall from 1.46 to 1.07.",
    "Table 2 · WSJ §23 · LP = labelled precision; CBs = average crossing brackets per sentence",
    function (g) {
      TX(g, 40, 124, "Labelled precision, WSJ §23, sentences ≤ 100 words", { "font-size": 20, "font-weight": 800, fill: C.ink });
      TX(g, 40, 152, "LP (%) - each column adds a modelling idea on top of the one before:", { "font-size": 14.5, fill: C.sub });
      var rows = [
        { l: "Magerman 95", v: 84.3, c: C.grey, note: "flat PCFG baseline" },
        { l: "Collins 96", v: 85.7, c: C.blue, note: "head-driven lexicalisation" },
        { l: "Model 1", v: 87.6, c: C.teal, note: "+ distance features" },
        { l: "Model 2", v: 88.1, c: C.orange, note: "+ subcategorisation frames" },
        { l: "Model 3", v: 88.1, c: C.orange, note: "+ gaps / traces (ties Model 2)" }
      ];
      var bEls = [];
      for (var i = 0; i < rows.length; i++) {
        var r = rows[i], y = 186 + i * 52;
        var grp = S("g", {}, g);
        TX(grp, 40, y + 22, r.l, { "font-size": 15, "font-weight": 700, fill: C.ink });
        TX(grp, 170, y + 22, r.note, { "font-size": 12.5, fill: C.dim });
        var w = r.v * 4.6;
        var bar = S("rect", { x: 440, y: y + 4, width: w, height: 26, rx: 5, fill: r.c, opacity: 0 }, grp);
        var val = TX(grp, 440 + w + 10, y + 23, r.v.toFixed(1), { "font-size": 16, "font-weight": 800, fill: r.c, opacity: 0 });
        bEls.push([bar, val, w]);
      }
      var punch = S("g", { opacity: 0 }, g);
      S("rect", { x: 40, y: 448, width: 880, height: 40, rx: 10, fill: "none", stroke: C.teal, "stroke-width": 1.5 }, punch);
      TX(punch, 60, 474, "Model 2/3: 88.1 LP vs 85.7 (Collins 96) - 2.3-point avg gain; 0-CB sentences 57.2 to 63.9.", { "font-size": 14.5, fill: C.ink });

      return { update: function (t) {
        for (var i = 0; i < bEls.length; i++) {
          var o = sub(t, 0.1 + 0.1 * i, 0.24 + 0.1 * i);
          bEls[i][0].setAttribute("opacity", 0.9 * o);
          bEls[i][1].setAttribute("opacity", o);
          bEls[i][0].setAttribute("width", bEls[i][2] * sub(t, 0.1 + 0.1 * i, 0.24 + 0.1 * i));
        }
        punch.setAttribute("opacity", sub(t, 0.68, 0.85));
      } };
    });

  /* ================= mount ================= */
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border-radius:14px;padding:8px;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Three Generative, Lexicalised Models for Statistical Parsing", { "font-size": 27, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Michael Collins — ACL 1997 · ACL 2022 Test-of-Time Paper Award", { "font-size": 17, fill: C.sub });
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