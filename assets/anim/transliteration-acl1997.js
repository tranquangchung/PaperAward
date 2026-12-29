/* Machine Transliteration (ACL 1997) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/transliteration-acl1997.js"></script>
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
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", violet: "#c084fc", slate: "#3a4654"
  };

  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; },
      hide: function (v) { for (var i = 0; i < bigs.length; i++) bigs[i].setAttribute("opacity", v); }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function box(g, x, y, w, h, title, sub, col) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 9, fill: "#141a21", stroke: col, "stroke-width": 2 }, g);
    TX(g, x + w / 2, y + 27, title, { "font-size": 16, fill: col, "text-anchor": "middle", "font-weight": 800 });
    if (sub) TX(g, x + w / 2, y + 51, sub, { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
  }
  function arrow(g, x1, y1, x2, y2, col, dash) {
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2.5, "stroke-dasharray": dash || "none" }, g);
    var ang = Math.atan2(y2 - y1, x2 - x1);
    S("polygon", { points: x2 + "," + y2 + " " + (x2 - 11 * Math.cos(ang - 0.4)) + "," + (y2 - 11 * Math.sin(ang - 0.4)) + " " + (x2 - 11 * Math.cos(ang + 0.4)) + "," + (y2 - 11 * Math.sin(ang + 0.4)), fill: col }, g);
  }

  /* ============ scene 1 — the forward map loses information ============ */
  step("Forward is easy and lossy: 'computer' becomes konpyuutaa, and both 'ice cream' and 'I scream' collapse into the same katakana — aisukuriimu.",
    "Section 1: Japanese has no distinct L/R (both become r), and 14 English vowels collapse to 5",
    function (g) {
      TX(g, 60, 124, "English → katakana: simple, but it throws information away", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      TX(g, 60, 152, "each English phrase is written 'as it sounds' in Japanese", { "font-size": 15, fill: C.sub });
      var rows = [
        { en: "computer", ro: "konpyuutaa", y: 196, c: C.blue },
        { en: "golf bag", ro: "goruhubaggu", y: 250, c: C.blue }
      ];
      var chips = [], i;
      for (i = 0; i < rows.length; i++) {
        var r = rows[i], grp = S("g", { opacity: 0 }, g);
        S("rect", { x: 60, y: r.y, width: 130, height: 34, rx: 6, fill: "#1a222c", stroke: r.c, "stroke-width": 1.6 }, grp);
        TX(grp, 125, r.y + 23, r.en, { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
        arrow(grp, 198, r.y + 17, 268, r.y + 17, C.slate);
        TX(grp, 282, r.y + 24, r.ro, { "font-size": 18, fill: C.ink, "font-weight": 700 });
        chips.push(grp);
      }
      var coll = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 306, width: 130, height: 30, rx: 6, fill: "#2a1520", stroke: C.red, "stroke-width": 1.6 }, coll);
      TX(coll, 125, 326, "ice cream", { "font-size": 14, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      S("rect", { x: 60, y: 342, width: 130, height: 30, rx: 6, fill: "#2a1520", stroke: C.red, "stroke-width": 1.6 }, coll);
      TX(coll, 125, 362, "I scream", { "font-size": 14, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      arrow(coll, 198, 322, 268, 340, C.red);
      arrow(coll, 198, 356, 268, 344, C.red);
      TX(coll, 282, 344, "aisukuriimu", { "font-size": 20, fill: C.red, "font-weight": 700 });
      TX(coll, 282, 366, "2 meanings, 1 string", { "font-size": 12, fill: C.red, "font-weight": 700 });
      chips.push(coll);
      var loss = S("g", { opacity: 0 }, g);
      S("rect", { x: 560, y: 170, width: 340, height: 200, rx: 10, fill: "#141a21", stroke: C.orange, "stroke-width": 2 }, loss);
      TX(loss, 580, 200, "what gets lost", { "font-size": 16, fill: C.orange, "font-weight": 800 });
      TX(loss, 580, 230, "•  L and R  →  one Japanese r sound", { "font-size": 14, fill: C.sub });
      TX(loss, 580, 254, "•  14 English vowels  →  5 Japanese", { "font-size": 14, fill: C.sub });
      TX(loss, 580, 278, "•  'switch'  →  many valid spellings", { "font-size": 14, fill: C.sub });
      TX(loss, 580, 302, "•  H / F compromise each other", { "font-size": 14, fill: C.sub });
      TX(loss, 580, 334, "alternating CV structure hides consonants:", { "font-size": 13, fill: C.dim });
      TX(loss, 580, 354, "goruhubaggu = golf bag.", { "font-size": 13, fill: C.dim });

      var ctrs = makeCounters(g, [
        { x: 200, c: C.orange, label: "English vowels collapsing to 5" },
        { x: 520, c: C.red, label: "one sound standing in for L and R" },
        { x: 800, c: C.violet, label: "meanings that become one string" }
      ]);
      ctrs.set(["14 → 5", "r", "2 → 1"]);
      return {
        update: function (t) {
          for (var k = 0; k < chips.length; k++) {
            chips[k].setAttribute("opacity", ease(clamp((t - 0.08 - k * 0.14) / 0.22, 0, 1)));
          }
          loss.setAttribute("opacity", ease(clamp((t - 0.55) / 0.3, 0, 1)));
        }
      };
    });

  /* ============ scene 2 — the reverse direction is hard ============ */
  step("Running it backwards is the real task: one katakana string could be many English phrases, and some loanwords were never phonetic at all — uaapuro means 'word processing'.",
    "Section 1: back-transliteration is harder than romanization, which is frequently invertible",
    function (g) {
      TX(g, 60, 124, "one string, many possible English phrases", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      TX(g, 60, 152, "back-transliteration must search — and score — every candidate", { "font-size": 15, fill: C.sub });
      var src = S("g", { opacity: 0 }, g);
      S("rect", { x: 330, y: 180, width: 300, height: 64, rx: 10, fill: "#141a21", stroke: C.violet, "stroke-width": 2 }, src);
      TX(src, 480, 210, "aisukuriimu", { "font-size": 22, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      TX(src, 480, 234, "the observed katakana string", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      var cands = [
        { t: "ice cream", x: 160, w: 160, c: C.teal },
        { t: "I scream", x: 400, w: 150, c: C.teal },
        { t: "…every phrase that sounds like it", x: 690, w: 320, c: C.slate }
      ];
      var cg = [], i;
      for (i = 0; i < 3; i++) {
        var cd = cands[i], grp = S("g", { opacity: 0 }, g);
        S("rect", { x: cd.x - cd.w / 2, y: 300, width: cd.w, height: 40, rx: 8, fill: "#141a21", stroke: cd.c, "stroke-width": 1.8 }, grp);
        TX(grp, cd.x, 325, cd.t, { "font-size": 13, fill: cd.c === C.slate ? C.sub : cd.c, "text-anchor": "middle", "font-weight": 700 });
        arrow(grp, 480, 246, cd.x, 298, C.slate, "4 4");
        cg.push(grp);
      }
      var facts = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 172, width: 240, height: 96, rx: 10, fill: "#141a21", stroke: C.line, "stroke-width": 1.5 }, facts);
      TX(facts, 76, 196, "1,449 unique phrases", { "font-size": 13, fill: C.ink, "font-weight": 700 });
      TX(facts, 76, 216, "in 100 short news articles;", { "font-size": 12, fill: C.dim });
      TX(facts, 76, 234, "222 missing from a", { "font-size": 12, fill: C.dim });
      TX(facts, 76, 252, "100,000-entry dictionary.", { "font-size": 12, fill: C.dim });
      var trap = S("g", { opacity: 0 }, g);
      S("rect", { x: 660, y: 172, width: 240, height: 96, rx: 10, fill: "#2a1520", stroke: C.red, "stroke-width": 2 }, trap);
      TX(trap, 676, 196, "not everything is phonetic:", { "font-size": 13, fill: C.red, "font-weight": 700 });
      TX(trap, 676, 216, "uaapuro = word processing —", { "font-size": 12, fill: C.sub });
      TX(trap, 676, 234, "shorthand, not sound.", { "font-size": 12, fill: C.sub });
      TX(trap, 676, 252, "Onomatopoeia resists too.", { "font-size": 12, fill: C.dim });

      var ctrs = makeCounters(g, [
        { x: 200, c: C.blue, label: "unique phrases in 100 articles" },
        { x: 520, c: C.red, label: "missing from the dictionary" },
        { x: 800, c: C.violet, label: "sounds L and R collapse to" }
      ]);
      ctrs.set(["1,449", "222", "r"]);
      return {
        update: function (t) {
          src.setAttribute("opacity", ease(clamp(t / 0.2, 0, 1)));
          for (var k = 0; k < cg.length; k++) {
            cg[k].setAttribute("opacity", ease(clamp((t - 0.15 - k * 0.12) / 0.2, 0, 1)));
          }
          facts.setAttribute("opacity", ease(clamp((t - 0.5) / 0.25, 0, 1)));
          trap.setAttribute("opacity", ease(clamp((t - 0.65) / 0.25, 0, 1)));
        }
      };
    });

  /* ============ scene 3 — the five-model cascade ============ */
  step("The fix: model the easy direction as five probability machines — word list, pronouncer, sound shift, spelling, OCR — then invert the whole chain with Bayes' rule.",
    "Section 2: score every English phrase by summing over all hidden paths of sounds and spellings",
    function (g) {
      TX(g, 60, 124, "five machines, chained the easy way round", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      TX(g, 60, 152, "each module is a weighted finite-state transducer or acceptor", { "font-size": 15, fill: C.sub });
      var mods = [
        { t: "P(w)", s: "262,000-word list", c: C.blue },
        { t: "P(e|w)", s: "CMU pronouncer", c: C.teal },
        { t: "P(j|e)", s: "EM-learned sound shift", c: C.violet },
        { t: "P(k|j)", s: "hand-built spelling", c: C.orange },
        { t: "P(o|k)", s: "EM-learned OCR noise", c: C.red }
      ];
      var bx = [], i;
      for (i = 0; i < 5; i++) {
        var m = mods[i], x = 52 + i * 178;
        var grp = S("g", { opacity: 0 }, g);
        box(grp, x, 190, 156, 76, m.t, m.s, m.c);
        bx.push(grp);
        if (i < 4) arrow(g, x + 158, 228, x + 176, 228, C.slate);
      }
      var back = S("g", { opacity: 0 }, g);
      arrow(back, 880, 300, 60, 300, C.teal, "6 5");
      TX(back, 470, 288, "Bayes backwards: given observed o, find the w on top", { "font-size": 14, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      var obj = S("g", { opacity: 0 }, g);
      TX(obj, 480, 352, "ŵ  =  argmax  Σ   P(w) · P(e|w) · P(j|e) · P(k|j) · P(o|k)", { "font-size": 19, fill: C.ink, "text-anchor": "middle", "font-weight": 800 });
      TX(obj, 480, 378, "sum over every hidden sound path e, Japanese sound path j, clean spelling k", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });

      var ctrs = makeCounters(g, [
        { x: 200, c: C.teal, label: "probabilistic modules, all WFSTs" },
        { x: 520, c: C.blue, label: "English sounds (CMU inventory)" },
        { x: 800, c: C.violet, label: "Japanese sounds (learned side)" }
      ]);
      ctrs.set(["5", "40", "39"]);
      return {
        update: function (t) {
          for (var k = 0; k < bx.length; k++) {
            bx[k].setAttribute("opacity", ease(clamp((t - 0.04 - k * 0.1) / 0.16, 0, 1)));
          }
          back.setAttribute("opacity", ease(clamp((t - 0.55) / 0.2, 0, 1)));
          obj.setAttribute("opacity", ease(clamp((t - 0.7) / 0.25, 0, 1)));
        }
      };
    });

  /* ============ scene 4 — worked example: the cascade grows ============ */
  step("Watch the automaton grow: 'masutaazutoonamento' (two OCR errors) becomes 2,982 states and 4,601 arcs holding every English reading — the best path is 'masters tournament'.",
    "Section 4: composing five WFSTs with no pruning — every hypothesis survives to the end",
    function (g) {
      TX(g, 60, 124, "composing the models, stage by stage", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      TX(g, 60, 152, "input: 'masutaazutoonamento' — 12-state WFSA with two OCR errors", { "font-size": 15, fill: C.sub });
      var stages = [
        { n: "observed katakana", arcs: 11, st: 12, c: C.slate },
        { n: "+ P(o|k)", arcs: 15, st: 12, c: C.red },
        { n: "+ P(j|k)", arcs: 31, st: 28, c: C.orange },
        { n: "+ P(e|j)", arcs: 241, st: 62, c: C.violet },
        { n: "+ P(w|e)", arcs: 4601, st: 2982, c: C.teal }
      ];
      var x0 = 240, bars = [], vts = [], i;
      for (i = 0; i < 5; i++) {
        var s = stages[i], by = 180 + i * 36;
        TX(g, 70, by + 17, s.n, { "font-size": 13, fill: C.sub });
        bars.push(S("rect", { x: x0, y: by, width: 0, height: 24, rx: 5, fill: s.c, opacity: 0.85 }, g));
        vts.push(TX(g, x0, by + 17, "", { "font-size": 12, fill: s.c, "font-weight": 700, opacity: 0 }));
      }
      TX(g, 70, 378, "bar length ∝ log(arcs) — 11 → 15 → 31 → 241 → 4,601", { "font-size": 12, fill: C.dim });
      var chain = S("g", { opacity: 0 }, g);
      TX(chain, 610, 186, "best reading at each stage", { "font-size": 14, fill: C.ink, "font-weight": 800 });
      TX(chain, 610, 214, "j:  mas ut aazut o o ch im ent o", { "font-size": 13, fill: C.orange });
      TX(chain, 610, 242, "e:  M AE S T AE AE DH UH T AO AO", { "font-size": 13, fill: C.violet });
      TX(chain, 610, 260, "      CH IH M EH N T AO", { "font-size": 13, fill: C.violet });
      TX(chain, 610, 290, "phonetic best:  'masters tone am ent awe'", { "font-size": 13, fill: C.sub });
      var fin = S("g", { opacity: 0 }, g);
      S("rect", { x: 610, y: 308, width: 290, height: 44, rx: 9, fill: "#12251f", stroke: C.teal, "stroke-width": 2.2 }, fin);
      TX(fin, 755, 336, "+ P(w)  →  'masters tournament'", { "font-size": 15, fill: C.teal, "text-anchor": "middle", "font-weight": 800 });
      TX(fin, 755, 372, "trading phonetic closeness for plausibility", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });

      var ctrs = makeCounters(g, [
        { x: 200, c: C.red, label: "OCR errors in the input string" },
        { x: 520, c: C.teal, label: "arcs in the final WFSA" },
        { x: 800, c: C.blue, label: "states in the final WFSA" }
      ]);
      ctrs.set(["2", "4,601", "2,982"]);
      return {
        update: function (t) {
          for (var k = 0; k < 5; k++) {
            var e = ease(clamp((t - k * 0.09) / 0.5, 0, 1));
            var w = Math.log10(stages[k].arcs + 1) * 50 * e;
            bars[k].setAttribute("width", w);
            vts[k].setAttribute("x", x0 + w + 8);
            vts[k].textContent = stages[k].arcs.toLocaleString() + " arcs · " + stages[k].st.toLocaleString() + " states";
            vts[k].setAttribute("opacity", w > 30 ? 1 : 0);
          }
          chain.setAttribute("opacity", ease(clamp((t - 0.45) / 0.2, 0, 1)));
          fin.setAttribute("opacity", ease(clamp((t - 0.7) / 0.22, 0, 1)));
        }
      };
    });

  /* ============ scene 5 — EM learns the sound shift ============ */
  step("The lossy sound shift P(j|e) is learned, not hand-written: EM averages over every possible alignment of 8,000 sound pairs — L maps to r with probability 0.621.",
    "Section 3.3 + Figure 1: count mappings across alignments, normalize, repeat until convergence",
    function (g) {
      TX(g, 60, 124, "alignments are hidden — so EM averages over all of them", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      TX(g, 60, 152, "training pair: English (L OW) against Japanese (r o o)", { "font-size": 15, fill: C.sub });
      TX(g, 150, 216, "L", { "font-size": 18, fill: C.ink, "font-weight": 800 });
      TX(g, 258, 216, "OW", { "font-size": 18, fill: C.ink, "font-weight": 800 });
      var jpos = [[120, "r"], [212, "o"], [300, "o"]], i;
      for (i = 0; i < 3; i++) TX(g, jpos[i][0], 306, jpos[i][1], { "font-size": 18, fill: C.ink, "font-weight": 800 });
      var l1 = S("g", { opacity: 0 }, g), l2 = S("g", { opacity: 0 }, g);
      S("line", { x1: 158, y1: 224, x2: 130, y2: 290, stroke: C.slate, "stroke-width": 2 }, l1);
      S("line", { x1: 266, y1: 224, x2: 220, y2: 290, stroke: C.teal, "stroke-width": 2 }, l1);
      S("line", { x1: 272, y1: 224, x2: 306, y2: 290, stroke: C.teal, "stroke-width": 2 }, l1);
      S("line", { x1: 162, y1: 224, x2: 214, y2: 290, stroke: C.orange, "stroke-width": 2 }, l2);
      S("line", { x1: 268, y1: 224, x2: 304, y2: 290, stroke: C.slate, "stroke-width": 2 }, l2);
      TX(l1, 70, 336, "alignment 1: OW splits into o o  ·  weight 0.5", { "font-size": 13, fill: C.teal });
      TX(l2, 70, 358, "alignment 2: L takes the first o  ·  weight 0.5", { "font-size": 13, fill: C.orange });
      TX(g, 70, 382, "rules: cover every Japanese sound, no crossing lines", { "font-size": 12, fill: C.dim });
      var probs = S("g", { opacity: 0 }, g);
      TX(probs, 560, 186, "counts become probabilities (Figure 1)", { "font-size": 14, fill: C.ink, "font-weight": 800 });
      var rows = [
        { m: "HH  →  h", p: "0.959" }, { m: "V  →  b", p: "0.810" },
        { m: "EY  →  e e", p: "0.641" }, { m: "L  →  r", p: "0.621" },
        { m: "L  →  r u", p: "0.362" }
      ];
      for (i = 0; i < rows.length; i++) {
        TX(probs, 560, 216 + i * 26, rows[i].m, { "font-size": 14, fill: C.sub });
        TX(probs, 760, 216 + i * 26, rows[i].p, { "font-size": 14, fill: i === 3 ? C.teal : C.ink, "font-weight": 800 });
      }
      var loop = S("g", { opacity: 0 }, g);
      TX(loop, 560, 358, "count → normalize → re-score → repeat", { "font-size": 13, fill: C.sub });
      TX(loop, 560, 380, "8,000 pairs → 99 states, 283 arcs", { "font-size": 13, fill: C.dim });

      var ctrs = makeCounters(g, [
        { x: 200, c: C.blue, label: "English/Japanese sound pairs" },
        { x: 520, c: C.teal, label: "P(r | L) — the L→r collapse" },
        { x: 800, c: C.violet, label: "states in the learned WFST" }
      ]);
      ctrs.set(["8,000", "0.621", "99"]);
      return {
        update: function (t) {
          l1.setAttribute("opacity", ease(clamp((t - 0.15) / 0.2, 0, 1)));
          l2.setAttribute("opacity", ease(clamp((t - 0.35) / 0.2, 0, 1)));
          probs.setAttribute("opacity", ease(clamp((t - 0.5) / 0.25, 0, 1)));
          loop.setAttribute("opacity", ease(clamp((t - 0.72) / 0.22, 0, 1)));
        }
      };
    });

  /* ============ scene 6 — headline: machine beats humans ============ */
  step("Headline result (Section 5): on 100 U.S. politician names in katakana, the machine gets 64% correct against the humans' 27% — and OCR noise costs it only 64% → 52%.",
    "Section 5: machine vs four human subjects; separators removed change nothing for the machine",
    function (g) {
      TX(g, 60, 124, "the machine beats four humans at reading katakana", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      TX(g, 60, 152, "100 U.S. politician names — percent of names per outcome", { "font-size": 15, fill: C.sub });
      S("rect", { x: 640, y: 138, width: 14, height: 14, rx: 3, fill: C.teal }, g);
      TX(g, 660, 150, "machine", { "font-size": 13, fill: C.sub });
      S("rect", { x: 740, y: 138, width: 14, height: 14, rx: 3, fill: C.slate }, g);
      TX(g, 760, 150, "4 humans", { "font-size": 13, fill: C.sub });
      var base = 370, sc = 2.6;
      S("line", { x1: 100, y1: base, x2: 860, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
      var groups = [
        { n: "correct", m: 64, h: 27, cx: 210 },
        { n: "phonetic misspell", m: 12, h: 7, cx: 480 },
        { n: "incorrect", m: 24, h: 66, cx: 750 }
      ];
      var mb = [], hb = [], mt = [], ht = [], i;
      for (i = 0; i < 3; i++) {
        var G = groups[i];
        mb.push(S("rect", { x: G.cx - 66, y: base, width: 60, height: 0, rx: 4, fill: C.teal, opacity: 0.9 }, g));
        hb.push(S("rect", { x: G.cx + 6, y: base, width: 60, height: 0, rx: 4, fill: C.slate }, g));
        mt.push(TX(g, G.cx - 36, base, G.m + "%", { "font-size": 15, fill: C.teal, "text-anchor": "middle", "font-weight": 800, opacity: 0 }));
        ht.push(TX(g, G.cx + 36, base, G.h + "%", { "font-size": 15, fill: C.sub, "text-anchor": "middle", "font-weight": 800, opacity: 0 }));
        TX(g, G.cx, 390, G.n, { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      }

      var ctrs = makeCounters(g, [
        { x: 200, c: C.teal, label: "machine correct" },
        { x: 520, c: C.sub, label: "human correct" },
        { x: 800, c: C.orange, label: "machine under OCR noise" }
      ]);
      ctrs.set(["64%", "27%", "52%"]);
      return {
        update: function (t) {
          for (var k = 0; k < 3; k++) {
            var e = ease(clamp((t - k * 0.1) / 0.55, 0, 1));
            var hm = groups[k].m * sc * e, hh = groups[k].h * sc * e;
            mb[k].setAttribute("height", hm); mb[k].setAttribute("y", base - hm);
            hb[k].setAttribute("height", hh); hb[k].setAttribute("y", base - hh);
            mt[k].setAttribute("y", base - hm - 8); mt[k].setAttribute("opacity", e > 0.15 ? 1 : 0);
            ht[k].setAttribute("y", base - hh - 8); ht[k].setAttribute("opacity", e > 0.15 ? 1 : 0);
          }
        }
      };
    });

  /* ---------- mount ---------- */
  var DUR = 2600, HOLD = 500;
  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Machine Transliteration", { "font-size": 24, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Knight & Graehl (ACL 1997): five probability machines that read katakana backwards", { "font-size": 17, fill: C.sub });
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
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tab-nums;white-space:nowrap;";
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