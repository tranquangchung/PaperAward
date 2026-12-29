/* Gildea & Jurafsky 2000 (ACL 2000, ACL 2025 Test-of-Time) — Semantic Role Labeling
 * with rich lexical and syntactic features. PaperAward site. Vanilla JS + inline SVG,
 * no libraries. Same engine/style as assets/anim/collins-pcfg-acl1997.js.
 * Usage: <script src="assets/anim/gildea-srl-acl2000.js"></script>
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

  /* card helper: rounded rect */
  function card(g, x, y, w, h, color) {
    return S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: "none", stroke: color, "stroke-width": 1.5, opacity: 0.9 }, g);
  }

  /* ================= Scene 1 — the frame-and-roles problem ================= */
  step("Step 1: the same word plays different roles. In 'The first one crashed' the subject is the VEHICLE; add 'it' and the same subject becomes the AGENT. FrameNet names 67 such frames over 1,462 predicates.",
    "§1 Frame semantics · roles are relative to a frame, and the frame is fixed by the target word",
    function (g) {
      TX(g, 40, 124, "One verb, two subjects, two different roles", { "font-size": 20, "font-weight": 800, fill: C.ink });
      /* two sentences */
      var s1 = S("g", { opacity: 0 }, g);
      TX(s1, 40, 172, "The first one crashed.", { "font-size": 19, "font-weight": 700, fill: C.ink });
      TX(s1, 320, 172, "→  subject = VEHICLE (the thing that moves)", { "font-size": 15, fill: C.blue });
      TX(s1, 40, 212, "The first one crashed it.", { "font-size": 19, "font-weight": 700, fill: C.ink });
      TX(s1, 320, 212, "→  subject = AGENT (the one who caused it)", { "font-size": 15, fill: C.red });
      TX(s1, 40, 244, "Same verb, same syntactic slot - the added object flips the role.", { "font-size": 14, fill: C.dim });
      /* what a frame is */
      var fr = S("g", { opacity: 0 }, g);
      card(fr, 40, 268, 880, 112, C.teal);
      TX(fr, 60, 296, "A FRAME lists the roles (frame elements) a predicate can take:", { "font-size": 15, "font-weight": 700, fill: C.ink });
      TX(fr, 60, 322, "CRASH frame:  AGENT · VEHICLE · DESTINATION · …", { "font-size": 14, fill: C.teal });
      TX(fr, 60, 344, "SPEAKING frame:  SPEAKER · ADDRESSEE · TOPIC · MEDIUM · …", { "font-size": 14, fill: C.teal });
      TX(fr, 60, 370, "SRL = for a known target word, label which constituent fills which role", { "font-size": 13.5, fill: C.dim });
      /* scale */
      var sc = S("g", { opacity: 0 }, g);
      card(sc, 40, 386, 880, 68, C.orange);
      TX(sc, 60, 414, "Berkeley FrameNet: 67 frames · 12 domains · 1,462 predicates (927 verbs, 339 nouns, 175 adjectives)", { "font-size": 14.5, "font-weight": 700, fill: C.ink });
      TX(sc, 60, 442, "49,013 annotated sentences · 99,232 frame elements (36,995 sentences get Collins parses)", { "font-size": 14, fill: C.orange });
      var bot = S("g", { opacity: 0 }, g);
      TX(bot, 40, 482, "No syntax-free shortcut: which role a phrase plays depends on the frame AND the tree.", { "font-size": 15, fill: C.sub });

      return { update: function (t) {
        s1.setAttribute("opacity", sub(t, 0.05, 0.22));
        fr.setAttribute("opacity", sub(t, 0.28, 0.46));
        sc.setAttribute("opacity", sub(t, 0.52, 0.7));
        bot.setAttribute("opacity", sub(t, 0.78, 0.92));
      } };
    });
  /* ================= Scene 2 — five features on the tree (Figure 2) ================= */
  step("Step 2: read five features off the parse tree. 'Farrell' is a subject NP → Theme-like; 'him' is an object NP → Goal-like; 'from behind' is a PP → Source-like. Phrase type, grammatical function, position, voice, head word.",
    "§4 Features · Figure 2 of the paper: annotated roles on a Collins parse of a FrameNet sentence",
    function (g) {
      TX(g, 40, 124, "Five features, one tree: 'as Farrell approached him from behind'", { "font-size": 19, "font-weight": 800, fill: C.ink });
      /* mini parse tree (fig 2 style), left half */
      var tr = S("g", { opacity: 0 }, g);
      TX(tr, 210, 165, "S", { "font-size": 16, "font-weight": 700, fill: C.ink });
      var cats = [["as", 45, 205], ["NP", 115, 205], ["VP", 250, 205], ["PP", 385, 205]];
      for (var i = 0; i < cats.length; i++)
        TX(tr, cats[i][1], cats[i][2], cats[i][0], { "font-size": 14, "font-weight": 700, fill: C.ink });
      var words = [["Farrell", 95, 245, C.orange], ["as", 35, 245, C.dim], ["approached", 185, 245, C.orange], ["him", 300, 245, C.blue], ["from", 350, 245, C.sub], ["behind", 408, 245, C.sub]];
      for (var k = 0; k < words.length; k++)
        TX(tr, words[k][1], words[k][2], words[k][0], { "font-size": 14, "font-weight": 700, fill: words[k][3] });
      var edges = [[210,165,45,205],[210,165,115,205],[210,165,250,205],[210,165,385,205],
                   [45,205,38,245],[115,205,105,245],[250,205,195,245],[250,205,302,245],[250,205,385,205],
                   [385,205,358,245],[385,205,418,245]];
      for (var j = 0; j < edges.length; j++)
        S("line", { x1: edges[j][0], y1: edges[j][1] + 5, x2: edges[j][2], y2: edges[j][3] - 14, stroke: C.dim, "stroke-width": 1 }, tr);
      /* role tags under words */
      TX(tr, 40, 280, "Theme", { "font-size": 14, "font-weight": 700, fill: C.teal });
      TX(tr, 185, 280, "TARGET", { "font-size": 13, "font-weight": 700, fill: C.orange });
      TX(tr, 296, 280, "Goal", { "font-size": 14, "font-weight": 700, fill: C.blue });
      TX(tr, 350, 280, "Source", { "font-size": 14, "font-weight": 700, fill: C.purple });
      TX(tr, 40, 316, "Figure 2 (paper): gold frame elements on the Collins parse", { "font-size": 13, fill: C.dim });
      /* the five features, right half */
      var fs = S("g", { opacity: 0 }, g);
      card(fs, 470, 150, 450, 240, C.blue);
      TX(fs, 490, 180, "The five features per candidate constituent:", { "font-size": 15, "font-weight": 700, fill: C.ink });
      TX(fs, 490, 210, "1. phrase type    NP, S, PP… (TOPIC/MEDIUM are PPs)", { "font-size": 13.5, fill: C.blue });
      TX(fs, 490, 238, "2. grammatical fn subject vs object (NP under S/VP)", { "font-size": 13.5, fill: C.blue });
      TX(fs, 490, 266, "3. position       before or after the predicate", { "font-size": 13.5, fill: C.blue });
      TX(fs, 490, 294, "4. voice          active/passive (10 patterns; ~5%)", { "font-size": 13.5, fill: C.blue });
      TX(fs, 490, 322, "5. head word      'Bill'→SPEAKER,  'proposal'→TOPIC", { "font-size": 13.5, fill: C.orange });
      TX(fs, 490, 362, "no single feature is reliable alone - that's the problem", { "font-size": 13.5, fill: C.dim });
      /* example row */
      var ex = S("g", { opacity: 0 }, g);
      card(ex, 40, 396, 880, 62, C.teal);
      TX(ex, 60, 422, "'him' after 'approached':  object NP, post-predicate, active, head 'him'", { "font-size": 14.5, "font-weight": 700, fill: C.ink });
      TX(ex, 60, 448, "the distributions of Table 2 turn these five into probabilities for Goal vs others", { "font-size": 13.5, fill: C.dim });

      return { update: function (t) {
        tr.setAttribute("opacity", sub(t, 0.05, 0.25));
        fs.setAttribute("opacity", sub(t, 0.32, 0.55));
        ex.setAttribute("opacity", sub(t, 0.65, 0.85));
      } };
    });

  /* ================= Scene 3 — the coverage/accuracy trade-off (Table 2) ================= */
  step("Step 3: estimate P(role | feature combo) for eight conditionings. Broad ones cover everything but guess near chance (P(r|t): 100% coverage, 40.9% correct); lexical ones are sharp but sparse (P(r|h,pt,t): 50.1% coverage, 87.4% correct).",
    "Table 2 · coverage = % of cases with data; accuracy = % correct where data exists",
    function (g) {
      TX(g, 40, 124, "Eight distributions: coverage vs accuracy", { "font-size": 20, "font-weight": 800, fill: C.ink });
      TX(g, 40, 152, "each row = one conditioning; blue bar = coverage %, teal bar = accuracy %", { "font-size": 14, fill: C.sub });
      var rows = [
        ["P(r | t)", 100, 40.9],
        ["P(r | pt, t)", 92.5, 60.1],
        ["P(r | pt, gf, t)", 92.0, 66.6],
        ["P(r | pt, pos, voice)", 98.8, 57.1],
        ["P(r | pt, pos, voice, t)", 90.8, 70.1],
        ["P(r | h)", 80.3, 73.6],
        ["P(r | h, t)", 56.0, 86.6],
        ["P(r | h, pt, t)", 50.1, 87.4]
      ];
      var bEls = [];
      for (var i = 0; i < rows.length; i++) {
        var r = rows[i], y = 172 + i * 36, grp = S("g", {}, g);
        TX(grp, 40, y + 16, r[0], { "font-size": 14.5, "font-weight": 700, fill: C.ink });
        var wC = r[1] * 3.4, wA = r[2] * 3.4;
        var bC = S("rect", { x: 250, y: y + 2, width: wC, height: 11, rx: 3, fill: C.blue, opacity: 0 }, grp);
        var bA = S("rect", { x: 250, y: y + 16, width: wA, height: 11, rx: 3, fill: C.teal, opacity: 0 }, grp);
        var vC = TX(grp, 250 + wC + 8, y + 12, r[1].toFixed(1), { "font-size": 12.5, fill: C.blue, opacity: 0 });
        var vA = TX(grp, 250 + wA + 8, y + 26, r[2].toFixed(1), { "font-size": 12.5, fill: C.teal, opacity: 0 });
        bEls.push([bC, bA, vC, vA, wC, wA]);
      }
      var bot = S("g", { opacity: 0 }, g);
      TX(bot, 640, 200, "Top: broad,", { "font-size": 14, fill: C.dim });
      TX(bot, 640, 220, "covers all but", { "font-size": 13.5, fill: C.dim });
      TX(bot, 640, 238, "guesses ~chance", { "font-size": 13.5, fill: C.dim });
      TX(bot, 640, 420, "Bottom: lexical,", { "font-size": 14, fill: C.dim });
      TX(bot, 640, 440, "sharp but only half", { "font-size": 13.5, fill: C.dim });
      TX(bot, 640, 458, "the cases have data", { "font-size": 13.5, fill: C.dim });
      TX(bot, 40, 482, "No single distribution wins on both axes - so they are COMBINED.", { "font-size": 15, "font-weight": 700, fill: C.orange });

      return { update: function (t) {
        for (var i = 0; i < bEls.length; i++) {
          var o = sub(t, 0.06 + 0.09 * i, 0.2 + 0.09 * i);
          var e = bEls[i];
          e[0].setAttribute("opacity", 0.9 * o); e[1].setAttribute("opacity", 0.9 * o);
          e[2].setAttribute("opacity", o); e[3].setAttribute("opacity", o);
          e[0].setAttribute("width", e[4] * o); e[1].setAttribute("width", e[5] * o);
        }
        bot.setAttribute("opacity", sub(t, 0.82, 0.95));
      } };
    });
  /* ================= Scene 4 — the backoff lattice (Figure 3) ================= */
  step("Step 4: the eight distributions are organized as a lattice, most specific on top. Backoff: use the specific distribution when it has data, otherwise fall to the next more general one, then interpolate what was used.",
    "Figure 3 · lattice organization of the Table-2 distributions, more specific towards the top",
    function (g) {
      TX(g, 40, 124, "Backoff: specific first, general only as fallback", { "font-size": 20, "font-weight": 800, fill: C.ink });
      /* three tiers */
      var tiers = [
        { y: 160, c: C.teal, note: "most specific - sharp, often sparse", items: ["P(r|h,pt,t)", "P(r|pt,gf,t)", "P(r|pt,pos,voice,t)"] },
        { y: 250, c: C.blue, note: "middle - balanced", items: ["P(r|h,t)", "P(r|pt,t)", "P(r|pt,pos,voice)"] },
        { y: 340, c: C.grey, note: "broadest - always has data", items: ["P(r|h)", "P(r|t)"] }
      ];
      var tEls = [];
      for (var i = 0; i < tiers.length; i++) {
        var T = tiers[i], grp = S("g", { opacity: 0 }, g);
        card(grp, 40, T.y, 560, 70, T.c);
        for (var j = 0; j < T.items.length; j++)
          TX(grp, 60 + j * 185, T.y + 30, T.items[j], { "font-size": 14.5, "font-weight": 700, fill: C.ink });
        TX(grp, 60, T.y + 56, T.note, { "font-size": 13, fill: C.dim });
        tEls.push(grp);
      }
      /* arrows between tiers */
      var ar = S("g", { opacity: 0 }, g);
      S("path", { d: "M 320 232 L 320 248", stroke: C.dim, "stroke-width": 1.5, fill: "none", "marker-end": "url(#gArrow)" }, ar);
      S("path", { d: "M 320 322 L 320 338", stroke: C.dim, "stroke-width": 1.5, fill: "none", "marker-end": "url(#gArrow)" }, ar);
      var defs = S("defs", {}, ar);
      var mk = S("marker", { id: "gArrow", viewBox: "0 0 10 10", refX: 8, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto" }, defs);
      S("path", { d: "M 0 0 L 10 5 L 0 10 z", fill: C.dim }, mk);
      TX(ar, 336, 246, "back off when no data", { "font-size": 13.5, fill: C.dim });
      TX(ar, 336, 336, "back off when no data", { "font-size": 13.5, fill: C.dim });
      /* walk-through card */
      var wk = S("g", { opacity: 0 }, g);
      card(wk, 630, 160, 290, 268, C.orange);
      TX(wk, 650, 190, "Labeling one constituent:", { "font-size": 14.5, "font-weight": 700, fill: C.ink });
      TX(wk, 650, 220, "has head word + phrase type +", { "font-size": 13.5, fill: C.sub });
      TX(wk, 650, 240, "target-word data?", { "font-size": 13.5, fill: C.sub });
      TX(wk, 650, 268, "YES → P(r|h,pt,t)", { "font-size": 14, "font-weight": 700, fill: C.teal });
      TX(wk, 650, 292, "NO → P(r|h,t)", { "font-size": 14, fill: C.blue });
      TX(wk, 650, 316, "NO → P(r|h)   or   P(r|t)", { "font-size": 14, fill: C.grey });
      TX(wk, 650, 352, "combined with linear interpolation", { "font-size": 13, fill: C.dim });
      TX(wk, 650, 372, "(Σλᵢ = 1) or geometric mean", { "font-size": 13, fill: C.dim });
      TX(wk, 650, 396, "evaluation ranks, so λ choice barely", { "font-size": 12.5, fill: C.dim });
      TX(wk, 650, 414, "matters - ranking is what counts", { "font-size": 12.5, fill: C.dim });
      var bot = S("g", { opacity: 0 }, g);
      TX(bot, 40, 452, "Backoff keeps the sharp distributions' accuracy exactly where they fire,", { "font-size": 15, fill: C.sub });
      TX(bot, 40, 474, "and still answers for the ~half of cases the sharpest distributions cannot see.", { "font-size": 15, fill: C.sub });

      return { update: function (t) {
        for (var i = 0; i < tEls.length; i++) tEls[i].setAttribute("opacity", sub(t, 0.05 + 0.12 * i, 0.18 + 0.12 * i));
        ar.setAttribute("opacity", sub(t, 0.42, 0.56));
        wk.setAttribute("opacity", sub(t, 0.5, 0.7));
        bot.setAttribute("opacity", sub(t, 0.78, 0.92));
      } };
    });

  /* ================= Scene 5 — automatic boundaries (Figure 4, Table 6) ================= */
  step("Step 5: boundaries, too, can be learned. Stage 1 predicts P(fe | tree path): in 'He ate some pancakes' the path from frame element 'He' to target 'ate' reads NP↑S↓VP↓V. Two thirds of identified constituents match gold boundaries exactly.",
    "§5.3 Boundary detection · Figure 4: path features · Table 6: 66% exact, most misses are near-misses",
    function (g) {
      TX(g, 40, 124, "'He ate some pancakes' - the path feature", { "font-size": 20, "font-weight": 800, fill: C.ink });
      /* path tree, fig 4 style: S -> NP(He) VP(V ate, NP(some pancakes)) */
      var tr = S("g", { opacity: 0 }, g);
      var nn = [["S", 300, 165, C.ink], ["NP", 160, 215, C.ink], ["VP", 440, 215, C.ink], ["He", 160, 258, C.orange],
                ["V", 330, 258, C.ink], ["NP", 490, 258, C.ink], ["ate", 330, 300, C.orange], ["some", 440, 300, C.ink], ["pancakes", 520, 300, C.ink]];
      for (var i = 0; i < nn.length; i++)
        TX(tr, nn[i][1], nn[i][2], nn[i][0], { "font-size": 16, "font-weight": 700, fill: nn[i][3] });
      var ee = [[300,165,160,215],[300,165,440,215],[160,215,160,258],[440,215,330,258],[440,215,490,258],
                [330,258,330,300],[490,258,455,300],[490,258,530,300]];
      for (var j = 0; j < ee.length; j++)
        S("line", { x1: ee[j][0], y1: ee[j][1] + 5, x2: ee[j][2], y2: ee[j][3] - 16, stroke: C.dim, "stroke-width": 1 }, tr);
      /* the highlighted path: He(NP) up to S, down VP, down V */
      var pa = S("g", { opacity: 0 }, g);
      S("path", { d: "M 160 250 L 160 222 L 300 172 L 440 222 L 335 252", fill: "none", stroke: C.orange, "stroke-width": 3, "stroke-linejoin": "round", opacity: 0.85 }, pa);
      TX(pa, 90, 320, "FE 'He'", { "font-size": 13.5, "font-weight": 700, fill: C.orange });
      TX(pa, 310, 320, "target 'ate'", { "font-size": 13.5, "font-weight": 700, fill: C.orange });
      TX(pa, 600, 180, "path from FE to target:", { "font-size": 14, "font-weight": 700, fill: C.orange });
      TX(pa, 600, 206, "NP ↑ S ↓ VP ↓ V", { "font-size": 17, "font-weight": 800, fill: C.ink });
      TX(pa, 600, 232, "u = up in the tree, d = down;", { "font-size": 13, fill: C.dim });
      TX(pa, 600, 252, "P(fe | path) learned from training", { "font-size": 13, fill: C.dim });
      /* table 6 mini */
      var tb = S("g", { opacity: 0 }, g);
      card(tb, 40, 330, 420, 140, C.teal);
      TX(tb, 60, 358, "Table 6 (threshold .5, 7,681 constituents):", { "font-size": 14, "font-weight": 700, fill: C.ink });
      TX(tb, 60, 386, "66%  exact boundary match        (5,421)", { "font-size": 14, fill: C.teal });
      TX(tb, 60, 410, "15%  near-misses (inside/around) (663+599)", { "font-size": 14, fill: C.blue });
      TX(tb, 60, 434, "13%  no match                      (972)", { "font-size": 14, fill: C.red });
      TX(tb, 60, 458, "0%   partial overlap               (26)", { "font-size": 14, fill: C.dim });
      /* stage 2 note */
      var st2 = S("g", { opacity: 0 }, g);
      card(st2, 480, 330, 440, 140, C.purple);
      TX(st2, 500, 358, "Two-stage pipeline:", { "font-size": 14.5, "font-weight": 700, fill: C.ink });
      TX(st2, 500, 388, "stage 1: find boundaries  → P(fe | path)", { "font-size": 14, fill: C.purple });
      TX(st2, 500, 412, "stage 2: label roles         → P(fe | path, t), P(fe | h, t)", { "font-size": 14, fill: C.purple });
      TX(st2, 500, 442, "79.6% of stage-1-correct constituents get", { "font-size": 13.5, fill: C.dim });
      TX(st2, 500, 462, "the right role in stage 2", { "font-size": 13.5, fill: C.dim });

      return { update: function (t) {
        tr.setAttribute("opacity", sub(t, 0.05, 0.2));
        pa.setAttribute("opacity", sub(t, 0.25, 0.45));
        tb.setAttribute("opacity", sub(t, 0.52, 0.7));
        st2.setAttribute("opacity", sub(t, 0.66, 0.84));
      } };
    });

  /* ================= Scene 6 — headline result: Tables 4 & 5 ================= */
  step("Step 6: the result. Backoff linear interpolation hits 80.4% on the development set versus 40.9% for the most-frequent-role baseline - and holds at 76.9% on the 7,900-observation test set. Clustering nominal-head words adds a further 80.4 → 81.2.",
    "Tables 4-5 · lexical statistics on head words matter most; combining features is the key (§6)",
    function (g) {
      TX(g, 40, 124, "Correct role labeling, FrameNet development + test sets", { "font-size": 20, "font-weight": 800, fill: C.ink });
      var rows = [
        { l: "Baseline: most common role", v: 40.9, c: C.grey, note: "≈ chance (dev, 8,148 obs)" },
        { l: "Linear interpolation", v: 79.5, c: C.blue, note: "Table 4" },
        { l: "Geometric mean", v: 79.6, c: C.blue, note: "Table 4" },
        { l: "Backoff, linear interp.", v: 80.4, c: C.teal, note: "Table 4 - best dev" },
        { l: "Backoff, geometric mean", v: 79.6, c: C.blue, note: "Table 4" }
      ];
      var bEls = [];
      for (var i = 0; i < rows.length; i++) {
        var r = rows[i], y = 166 + i * 48;
        var grp = S("g", {}, g);
        TX(grp, 40, y + 22, r.l, { "font-size": 15, "font-weight": 700, fill: C.ink });
        var w = r.v * 4.4;
        var bar = S("rect", { x: 330, y: y + 4, width: w, height: 26, rx: 5, fill: r.c, opacity: 0 }, grp);
        var val = TX(grp, 330 + w + 10, y + 23, r.v.toFixed(1) + "%", { "font-size": 15.5, "font-weight": 800, fill: r.c, opacity: 0 });
        TX(grp, 760, y + 22, r.note, { "font-size": 12.5, fill: C.dim });
        bEls.push([bar, val, w]);
      }
      /* test set + clustering */
      var ts = S("g", { opacity: 0 }, g);
      card(ts, 40, 416, 420, 74, C.orange);
      TX(ts, 60, 444, "Test set (7,900 obs, Table 5):", { "font-size": 14.5, "font-weight": 700, fill: C.ink });
      TX(ts, 60, 472, "backoff linear 76.9%   vs   baseline 40.6%", { "font-size": 14.5, fill: C.orange });
      var cl = S("g", { opacity: 0 }, g);
      card(cl, 480, 416, 440, 74, C.purple);
      TX(cl, 500, 444, "+ nominal-head clustering (§5.2):", { "font-size": 14.5, "font-weight": 700, fill: C.ink });
      TX(cl, 500, 472, "80.4% → 81.2% dev - unseen heads still get roles", { "font-size": 14.5, fill: C.purple });

      return { update: function (t) {
        for (var i = 0; i < bEls.length; i++) {
          var o = sub(t, 0.06 + 0.1 * i, 0.2 + 0.1 * i);
          bEls[i][0].setAttribute("opacity", 0.9 * o);
          bEls[i][1].setAttribute("opacity", o);
          bEls[i][0].setAttribute("width", bEls[i][2] * o);
        }
        ts.setAttribute("opacity", sub(t, 0.6, 0.76));
        cl.setAttribute("opacity", sub(t, 0.72, 0.88));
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
    TX(svg, 40, 54, "Semantic Role Labeling with Rich Lexical and Syntactic Features", { "font-size": 22.5, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Gildea & Jurafsky — ACL 2000 · ACL 2025 Test-of-Time Paper Award", { "font-size": 17, fill: C.sub });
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

