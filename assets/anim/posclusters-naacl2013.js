/* Improved Part-of-Speech Tagging for Online Conversational Text with Word Clusters (NAACL 2013)
 * - animated explainer.

 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/posclusters-naacl2013.js"></script>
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
  /* ---------- scene 1: conversational text breaks taggers ---------- */
  step("One tweet, spellings no tagger has seen",
    "OCT27 example (Figure 1): nonstandard orthography, capitalization, abbreviation",
    function (g) {
      TX(g, 60, 132, "THE PROBLEM TEXT", { "font-size": 13, fill: C.teal, "font-weight": 700 });
      var words = ["ikr", "smh", "he", "asked", "fir", "yo", "last", "name", "so", "he", "can", "add", "u", "on", "fb", "lololol"];
      var odd = { "ikr": 1, "smh": 1, "fir": 1, "yo": 1, "u": 1, "fb": 1, "lololol": 1 };
      var chips = [], cht = [], x = 60, y = 148;
      for (var i = 0; i < words.length; i++) {
        var w = 14 + words[i].length * 7.4;
        if (x + w > 890) { x = 60; y += 34; }
        var isO = words[i] in odd;
        chips.push(S("rect", { x: x, y: y, width: w, height: 26, rx: 6, fill: "none", stroke: isO ? C.orange : C.teal, opacity: 0 }, g));
        cht.push(TX(g, x + 7, y + 17, words[i], { "font-size": 12, fill: isO ? C.orange : C.ink, "font-family": "monospace", opacity: 0 }, g));
        x += w + 8;
      }
      var olab = TX(g, 60, 224, "orange = creative orthography the tagger must still tag", { "font-size": 11.5, fill: C.sub, opacity: 0 }, g);
      var tagrow = TX(g, 60, 258, "tags:   !  G  O  V  P  D  A  N  P  O  V  V  O  P  ^  !", { "font-size": 13, fill: C.teal, "font-family": "monospace", "font-weight": 700, opacity: 0 }, g);
      var gloss = S("rect", { x: 60, y: 276, width: 840, height: 40, rx: 8, fill: "#141b23", stroke: C.line, opacity: 0 }, g);
      var gl = TX(g, 76, 301, "glosses as:  He asked for your last name so he can add you on Facebook.", { "font-size": 12.5, fill: C.sub, "font-family": "monospace", opacity: 0 }, g);
      var hdr2 = TX(g, 60, 352, "TAGGERS WITHOUT HELP", { "font-size": 13, fill: C.red, "font-weight": 700, opacity: 0 }, g);
      var s1 = TX(g, 60, 380, "MEMM with no cluster features:  86.86% on OCT27TEST", { "font-size": 13.5, fill: C.ink, "font-weight": 700, opacity: 0 }, g);
      var s2 = TX(g, 60, 406, "every unseen spelling is a coin flip - and ~1 in 5 words can be unseen", { "font-size": 11.5, fill: C.sub, opacity: 0 });
      var s3 = TX(g, 60, 440, "the ceiling: human inter-annotator agreement is 92.2%", { "font-size": 12.5, fill: C.orange, opacity: 0 }, g);
      return { update: function (t) {
        for (var i = 0; i < chips.length; i++) {
          var o = clamp((t - 0.05 - i * 0.018) * 5, 0, 1);
          chips[i].setAttribute("opacity", o);
          cht[i].setAttribute("opacity", o);
        }
        olab.setAttribute("opacity", clamp((t - 0.36) * 4, 0, 1));
        tagrow.setAttribute("opacity", clamp((t - 0.4) * 4, 0, 1));
        hdr2.setAttribute("opacity", clamp((t - 0.58) * 4, 0, 1));
        gloss.setAttribute("opacity", clamp((t - 0.46) * 4, 0, 1));
        gl.setAttribute("opacity", clamp((t - 0.48) * 4, 0, 1));
        s1.setAttribute("opacity", clamp((t - 0.62) * 4, 0, 1));
        s2.setAttribute("opacity", clamp((t - 0.7) * 4, 0, 1));
        s3.setAttribute("opacity", clamp((t - 0.82) * 4, 0, 1));
      } };
    });

  /* ---------- scene 2: Brown clustering on 56M unlabeled tweets ---------- */
  step("The fix: mine free text, cluster it, share features",
    "unlabeled tweets only - no annotation needed (Section 3)",
    function (g) {
      TX(g, 60, 132, "CLUSTERING CORPUS  -  SEPT 2008 TO AUG 2012", { "font-size": 13, fill: C.teal, "font-weight": 700 });
      var pipe = ["100k tweets/day", "langid.py: -60% non-English", "lowercase + @MENTION + URL-domain", "drop duplicates/spam", "56M unique tweets - 847M tokens"];
      var px = 60, py = 148;
      var pchips = [];
      for (var i = 0; i < pipe.length; i++) {
        var w = 16 + pipe[i].length * 7.0;
        if (px + w > 900) { px = 60; py += 34; }
        pchips.push(S("rect", { x: px, y: py, width: w, height: 26, rx: 6, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
        pchips.push(TX(g, px + 8, py + 17, pipe[i], { "font-size": 11.5, fill: i === pipe.length - 1 ? C.teal : C.ink, "font-family": "monospace", opacity: 0 }, g));
        px += w + 26;
      }
      var w40 = TX(g, 60, 224, "words seen >= 40 times:  216,856 types  ->  Brown clustering, 42 h on one CPU", { "font-size": 12, fill: C.sub, opacity: 0 }, g);
      /* binary tree: laughter vs pronoun branch */
      var treehdr = TX(g, 60, 262, "THE CLUSTER TREE (paths <= 16 bits)", { "font-size": 12.5, fill: C.orange, "font-weight": 700, opacity: 0 }, g);
      var edges = [
        [300, 280, 200, 322], [300, 280, 400, 322],
        [200, 322, 140, 364], [200, 322, 260, 364],
        [400, 322, 400, 364],
      ];
      var el = [];
      for (var i = 0; i < edges.length; i++) {
        el.push(S("line", { x1: edges[i][0], y1: edges[i][1], x2: edges[i][2], y2: edges[i][3], stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g));
      }
      var nodes = [[300, 276, "root"], [200, 318, ""], [400, 318, ""], [140, 360, "A1 laughter"], [260, 360, "B pronouns"], [400, 360, "E contractions"]];
      var nd = [];
      for (var i = 0; i < nodes.length; i++) {
        nd.push(S("circle", { cx: nodes[i][0], cy: nodes[i][1], r: 4, fill: i ? C.teal : C.ink, opacity: 0 }, g));
        if (nodes[i][2]) nd.push(TX(g, nodes[i][0] + 10, nodes[i][1] + 4, nodes[i][2], { "font-size": 11, fill: C.sub, opacity: 0 }, g));
      }
      var leaves = [[64, 388, "lololol  lmao  lmfao  rofl"], [234, 388, "u  yu  yuh"], [344, 388, "gon  gonna  finna"]];
      var lf = [];
      for (var i = 0; i < leaves.length; i++) {
        lf.push(TX(g, leaves[i][0], leaves[i][1], leaves[i][2], { "font-size": 11, fill: C.teal, "font-family": "monospace", opacity: 0 }, g));
      }
      /* sparkline: accuracy vs unlabeled tweets (Figure 3) */
      TX(g, 560, 262, "MORE FREE TEXT -> BETTER TAGS (Fig. 3)", { "font-size": 12.5, fill: C.orange, "font-weight": 700, opacity: 0 });
      var scard = S("rect", { x: 560, y: 272, width: 340, height: 130, rx: 8, fill: "#141b23", stroke: C.line, opacity: 0 }, g);
      var pts = [];
      for (var i = 0; i <= 40; i++) {
        var fx = i / 40;
        var v = 76 + 12 * (1 - Math.exp(-3.2 * fx));
        pts.push((580 + fx * 300).toFixed(1) + "," + (384 - (v - 76) * 7).toFixed(1));
      }
      var curve = S("polyline", { points: pts.join(" "), fill: "none", stroke: C.teal, "stroke-width": 2, opacity: 0 }, g);
      var ax1 = TX(g, 580, 416, "1e+03 tweets", { "font-size": 10, fill: C.dim, opacity: 0 }, g);
      var ax2 = TX(g, 800, 416, "1e+07", { "font-size": 10, fill: C.dim, opacity: 0 }, g);
      var ay = TX(g, 566, 366, "~76%", { "font-size": 10.5, fill: C.dim, opacity: 0 }, g);
      var ay3 = TX(g, 826, 292, "~88%", { "font-size": 10.5, fill: C.dim, opacity: 0 }, g);
      var cap = TX(g, 560, 440, "clusters-only OCT27 dev: ~76% -> ~88% plateau", { "font-size": 11.5, fill: C.sub, opacity: 0 }, g);
      var foot = TX(g, 60, 470, "one-class-per-word HMM likelihood drives the merges", { "font-size": 11.5, fill: C.dim, opacity: 0 }, g);
      return { update: function (t) {
        for (var i = 0; i < pchips.length; i++) pchips[i].setAttribute("opacity", clamp((t - 0.04 - i * 0.02) * 5, 0, 1));
        w40.setAttribute("opacity", clamp((t - 0.26) * 4, 0, 1));
        treehdr.setAttribute("opacity", clamp((t - 0.3) * 4, 0, 1));
        for (var i = 0; i < el.length; i++) el[i].setAttribute("opacity", clamp((t - 0.3 - i * 0.03) * 4, 0, 1));
        for (var i = 0; i < nd.length; i++) nd[i].setAttribute("opacity", clamp((t - 0.32 - i * 0.025) * 4, 0, 1));
        for (var i = 0; i < lf.length; i++) lf[i].setAttribute("opacity", clamp((t - 0.45 - i * 0.04) * 4, 0, 1));
        scard.setAttribute("opacity", clamp((t - 0.5) * 4, 0, 1));
        var prog = clamp((t - 0.52) * 2.2, 0, 1);
        curve.setAttribute("opacity", prog);
        curve.setAttribute("stroke-dasharray", (prog * 460) + " 460");
        ax1.setAttribute("opacity", clamp((t - 0.6) * 4, 0, 1));
        ax2.setAttribute("opacity", clamp((t - 0.72) * 4, 0, 1));
        ay.setAttribute("opacity", clamp((t - 0.66) * 4, 0, 1));
        ay3.setAttribute("opacity", clamp((t - 0.76) * 4, 0, 1));
        cap.setAttribute("opacity", clamp((t - 0.8) * 4, 0, 1));
        foot.setAttribute("opacity", clamp((t - 0.88) * 4, 0, 1));
      } };
    });

  /* ---------- scene 3: what clusters group ---------- */
  step("Variants land in the same neighborhood",
    "example clusters from Figure 2 - bold words are the tweet's own",
    function (g) {
      TX(g, 60, 132, "SIX CLUSTERS FROM THE TABLE", { "font-size": 13, fill: C.teal, "font-weight": 700 });
      var cards = [
        ["A1  LAUGHTER", "lololol  lmao  lmfao  rofl", "acronyms + stretched laughter", 1],
        ["A2  LAUGH VAR.", "haha  hehe  hahaha", "vowel/consonant doubling games", 0],
        ["B  PRONOUNS", "u  yu  yuh  ur", "spelling variants of 'you'", 1],
        ["C  PREPOSITIONS", "fir  fer", "phonetic spellings of 'for'", 1],
        ["D  BRANDS", "facebook  fb  itunes  myspace", "platform names + abbreviations", 1],
        ["E  CONTRACTIONS", "gon  gonna  finna", "'going to' family", 0],
      ];
      var cw = 268, ch = 92;
      var cxs = [60, 346, 632];
      var cys = [148, 256];
      var cardEls = [];
      for (var i = 0; i < cards.length; i++) {
        var x = cxs[i % 3], y = cys[Math.floor(i / 3)];
        cardEls.push(S("rect", { x: x, y: y, width: cw, height: ch, rx: 10, fill: "#141b23", stroke: cards[i][3] ? C.teal : C.line, opacity: 0 }, g));
        cardEls.push(TX(g, x + 14, y + 24, cards[i][0], { "font-size": 11.5, fill: cards[i][3] ? C.teal : C.sub, "font-weight": 700, opacity: 0 }, g));
        cardEls.push(TX(g, x + 14, y + 48, cards[i][1], { "font-size": 12, fill: C.ink, "font-family": "monospace", opacity: 0 }, g));
        cardEls.push(TX(g, x + 14, y + 72, cards[i][2], { "font-size": 10.5, fill: C.dim, opacity: 0 }, g));
      }
      var b1 = TX(g, 60, 376, "same subtree  =>  same prefix features  =>  knowledge transfers", { "font-size": 13, fill: C.orange, "font-weight": 700, opacity: 0 }, g);
      var b2 = TX(g, 60, 404, "a misspelling inherits what the tagger learned about its well-spelled relatives", { "font-size": 12, fill: C.sub, opacity: 0 }, g);
      var b3 = TX(g, 60, 432, "fuzzy match first strips repeated punct / doubled chars: still 3% of dev tokens unclustered,", { "font-size": 11.5, fill: C.dim, opacity: 0 }, g);
      var b4 = TX(g, 60, 450, "but their error drops 18% relative after cluster features", { "font-size": 11.5, fill: C.dim, opacity: 0 }, g);
      return { update: function (t) {
        for (var i = 0; i < cardEls.length; i++) {
          cardEls[i].setAttribute("opacity", clamp((t - 0.05 - Math.floor(i / 4) * 0.09 - (i % 4) * 0.015) * 5, 0, 1));
        }
        b1.setAttribute("opacity", clamp((t - 0.6) * 4, 0, 1));
        b2.setAttribute("opacity", clamp((t - 0.66) * 4, 0, 1));
        b3.setAttribute("opacity", clamp((t - 0.72) * 4, 0, 1));
        b4.setAttribute("opacity", clamp((t - 0.76) * 4, 0, 1));
      } };
    });
  /* ---------- scene 4: features -> MEMM ---------- */
  step("Four feature families feed one log-linear tagger",
    "3.7M candidates, elastic net keeps ~60k (Section 4)",
    function (g) {
      TX(g, 60, 132, "FEATURES", { "font-size": 13, fill: C.teal, "font-weight": 700 });
      var feats = [
        ["cluster prefixes", "8 lengths per word: 2, 4, ..., 16 bits of the tree path"],
        ["tag dictionary", "each word's most frequent PTB tag (Gimpel et al.)"],
        ["name lists", "Freebase people/games, Moby places, Kantrowitz names"],
        ["fuzzy match", "strips repeated punct / doubled chars before lookup"],
      ];
      var fEls = [];
      for (var i = 0; i < feats.length; i++) {
        var y = 150 + i * 56;
        fEls.push(S("rect", { x: 60, y: y, width: 380, height: 46, rx: 8, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
        fEls.push(TX(g, 74, y + 20, feats[i][0], { "font-size": 12, fill: C.teal, "font-weight": 700, opacity: 0 }, g));
        fEls.push(TX(g, 74, y + 38, feats[i][1], { "font-size": 10.5, fill: C.sub, opacity: 0 }, g));
      }
      var tot = TX(g, 60, 392, "= 3.7M candidate features", { "font-size": 13, fill: C.ink, "font-weight": 700, opacity: 0 }, g);
      /* elastic net card */
      var en = S("rect", { x: 470, y: 150, width: 200, height: 120, rx: 10, fill: "#141b23", stroke: C.orange, opacity: 0 }, g);
      var enT = [
        TX(g, 486, 178, "elastic net", { "font-size": 12.5, fill: C.orange, "font-weight": 700, opacity: 0 }, g),
        TX(g, 486, 202, "(l1, l2) = (0.25, 2)", { "font-size": 11.5, fill: C.ink, "font-family": "monospace", opacity: 0 }, g),
        TX(g, 486, 226, "keeps ~60,000 features", { "font-size": 11, fill: C.sub, opacity: 0 }, g),
        TX(g, 486, 248, "sparsity = fast + no overfit", { "font-size": 10, fill: C.dim, opacity: 0 }, g),
      ];
      var arrow1 = S("line", { x1: 440, y1: 210, x2: 464, y2: 210, stroke: C.dim, "stroke-width": 1.5, opacity: 0 }, g);
      /* MEMM card */
      var mm = S("rect", { x: 700, y: 150, width: 200, height: 250, rx: 10, fill: "#141b23", stroke: C.teal, opacity: 0 }, g);
      var mmT = [
        TX(g, 714, 178, "MEMM tagger", { "font-size": 12.5, fill: C.teal, "font-weight": 700, opacity: 0 }, g),
        TX(g, 714, 200, "max-entropy Markov", { "font-size": 10.5, fill: C.sub, opacity: 0 }, g),
        TX(g, 714, 222, "p(y_t | y_t-1, x, t)", { "font-size": 10.5, fill: C.ink, "font-family": "monospace", opacity: 0 }, g),
        TX(g, 714, 240, "  ~ exp(beta . f(x,t))", { "font-size": 10.5, fill: C.ink, "font-family": "monospace", opacity: 0 }, g),
        TX(g, 714, 266, "K = 25 coarse tags", { "font-size": 11, fill: C.sub, opacity: 0 }, g),
        TX(g, 714, 292, "Viterbi: O(|x| K^2)", { "font-size": 11, fill: C.ink, "font-family": "monospace", opacity: 0 }, g),
        TX(g, 714, 314, "greedy: 3x faster,", { "font-size": 11, fill: C.ink, "font-family": "monospace", opacity: 0 }, g),
        TX(g, 714, 332, "< 0.1% accuracy loss", { "font-size": 11, fill: C.ink, "font-family": "monospace", opacity: 0 }, g),
      ];
      var arrow2 = S("line", { x1: 670, y1: 210, x2: 694, y2: 210, stroke: C.dim, "stroke-width": 1.5, opacity: 0 }, g);
      var endl = TX(g, 60, 440, "weights fit by regularized maximum likelihood; the features do the talking", { "font-size": 12, fill: C.orange, opacity: 0 }, g);
      return { update: function (t) {
        for (var i = 0; i < fEls.length; i++) fEls[i].setAttribute("opacity", clamp((t - 0.04 - Math.floor(i / 3) * 0.07) * 5, 0, 1));
        tot.setAttribute("opacity", clamp((t - 0.34) * 4, 0, 1));
        en.setAttribute("opacity", clamp((t - 0.42) * 4, 0, 1));
        arrow1.setAttribute("opacity", clamp((t - 0.42) * 4, 0, 1));
        for (var i = 0; i < enT.length; i++) enT[i].setAttribute("opacity", clamp((t - 0.46 - i * 0.03) * 5, 0, 1));
        arrow2.setAttribute("opacity", clamp((t - 0.6) * 4, 0, 1));
        mm.setAttribute("opacity", clamp((t - 0.62) * 4, 0, 1));
        for (var i = 0; i < mmT.length; i++) mmT[i].setAttribute("opacity", clamp((t - 0.66 - i * 0.025) * 5, 0, 1));
        endl.setAttribute("opacity", clamp((t - 0.86) * 4, 0, 1));
      } };
    });

  /* ---------- scene 5: ablation - clusters alone win ---------- */
  step("Ablation: clusters alone beat a feature-rich system",
    "OCT27TEST accuracy % (Table 2); 95% CI ~ +/- 0.7",
    function (g) {
      TX(g, 60, 132, "WHAT IF WE REMOVE FEATURES?", { "font-size": 13, fill: C.teal, "font-weight": 700 });
      var rows = [
        ["All features", 91.60, C.teal],
        ["clusters, no dict / names", 91.15, C.teal],
        ["no clusters; dict + names", 89.81, C.blue],
        ["clusters only (+transitions)", 89.50, C.orange],
        ["bare: none of the three", 86.86, C.red],
        ["Gimpel et al. v0.2 (full sys.)", 88.89, C.dim],
        ["human agreement", 92.20, C.sub],
      ];
      var bx = 400, bw = [];
      var rEls = [];
      for (var i = 0; i < rows.length; i++) {
        var y = 156 + i * 40;
        var full = (rows[i][1] - 84) * 52;
        rEls.push(TX(g, 60, y + 16, rows[i][0], { "font-size": 11.5, fill: i === 3 ? C.orange : C.sub, "font-weight": i === 3 ? 700 : 400, opacity: 0 }, g));
        rEls.push(S("rect", { x: bx, y: y, width: 0, height: 22, rx: 4, fill: rows[i][2], opacity: 0.85 }, g));
        rEls.push(TX(g, bx + full + 8, y + 16, rows[i][1].toFixed(2), { "font-size": 11.5, fill: C.ink, "font-family": "monospace", opacity: 0 }, g));
        bw.push(full);
      }
      /* dashed line at Gimpel's 88.89 */
      var gx = bx + (88.89 - 84) * 52;
      var gline = S("line", { x1: gx, y1: 146, x2: gx, y2: 428, stroke: C.dim, "stroke-width": 1, "stroke-dasharray": "4 4", opacity: 0 }, g);
      var glab = TX(g, gx - 52, 446, "Gimpel 88.89", { "font-size": 10.5, fill: C.dim, opacity: 0 }, g);
      var foot5 = TX(g, 60, 470, "clusters-only (orange) clears the whole Gimpel system (dim) - with zero hand-crafted features", { "font-size": 11.5, fill: C.sub, opacity: 0 }, g);
      return { update: function (t) {
        for (var i = 0; i < rows.length; i++) {
          var p = clamp((t - 0.05 - i * 0.06) * 3, 0, 1);
          rEls[i * 3].setAttribute("opacity", clamp((t - 0.05 - i * 0.06) * 4, 0, 1));
          rEls[i * 3 + 1].setAttribute("width", (bw[i] * p).toFixed(1));
          rEls[i * 3 + 2].setAttribute("opacity", p >= 0.99 ? 1 : 0);
        }
        gline.setAttribute("opacity", clamp((t - 0.62) * 4, 0, 1));
        glab.setAttribute("opacity", clamp((t - 0.66) * 4, 0, 1));
        foot5.setAttribute("opacity", clamp((t - 0.72) * 4, 0, 1));
      } };
    });

  /* ---------- scene 6: headline results ---------- */
  step("Headline: 90% to 93% - and the recipe travels",
    "Tables 2-5; Twitter tagging accuracy up > 3% absolute",
    function (g) {
      TX(g, 60, 138, "TWITTER POS TAGGING", { "font-size": 13, fill: C.sub, "font-weight": 700 });
      var big = TX(g, 60, 186, "90%  ->  93%", { "font-size": 34, fill: C.teal, "font-weight": 700, opacity: 0 }, g);
      var sub6 = TX(g, 60, 212, "on OCT27-scale Twitter data (abstract)", { "font-size": 11.5, fill: C.dim, opacity: 0 }, g);
      var cards = [
        ["OCT27TEST", "91.60", "all features vs 86.86 bare"],
        ["DAILY547", "93.2", "trained on all of OCT27"],
        ["NPS Chat", "93.4", "+/- 0.3; best prior: 90.8"],
        ["RITTERTW", "90.0", "+/- 0.5; basic CRF: 85.3"],
      ];
      var cEls = [];
      for (var i = 0; i < cards.length; i++) {
        var x = 60 + (i % 2) * 430, y = 240 + Math.floor(i / 2) * 104;
        cEls.push(S("rect", { x: x, y: y, width: 410, height: 88, rx: 10, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
        cEls.push(TX(g, x + 16, y + 24, cards[i][0], { "font-size": 11.5, fill: C.sub, "font-weight": 700, opacity: 0 }, g));
        cEls.push(TX(g, x + 16, y + 58, cards[i][1], { "font-size": 26, fill: C.teal, "font-weight": 700, opacity: 0 }, g));
        cEls.push(TX(g, x + 130, y + 54, cards[i][2], { "font-size": 11, fill: C.dim, opacity: 0 }, g));
      }
      var oov = TX(g, 60, 462, "where it hurts most: no clusters costs 5.7 pts on out-of-dictionary tokens (DAILY547)", { "font-size": 12, fill: C.orange, opacity: 0 }, g);
      return { update: function (t) {
        big.setAttribute("opacity", clamp((t - 0.05) * 3, 0, 1));
        sub6.setAttribute("opacity", clamp((t - 0.12) * 4, 0, 1));
        for (var i = 0; i < cEls.length; i++) {
          cEls[i].setAttribute("opacity", clamp((t - 0.2 - Math.floor(i / 4) * 0.1 - (i % 4) * 0.02) * 5, 0, 1));
        }
        oov.setAttribute("opacity", clamp((t - 0.75) * 4, 0, 1));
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
TX(svg, 40, 54, "Improved Part-of-Speech Tagging for Online Conversational Text with Word Clusters", { "font-size": 21, fill: C.ink });
    TX(svg, 40, 84, "Owoputi et al. - NAACL 2013 - Brown word clusters + MEMM tagger, 90% to 93% on Twitter", { "font-size": 16, fill: C.sub });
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
