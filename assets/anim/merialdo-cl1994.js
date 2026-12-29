/* Merialdo 1994: tagging English text with a probabilistic model — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/bpe-acl2016.js.
 * Usage: <script src="assets/anim/merialdo-cl1994.js"></script>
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

  /* ---------- palette (our own, on a dark card) ---------- */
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
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; },
      hide: function (v) { for (var i = 0; i < bigs.length; i++) bigs[i].setAttribute("opacity", v); }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* the paper's running example sentence, in the 76-tag system */
  var SENT = ["Time", "flies", "like", "an", "arrow", "."];
  var WIN_TAGS = ["N*I", "VVOZ*", "I*", "AT*", "N*I", "PUNCTI*"];

  function sentTiles(g, x, y, hotIdx) {
    var tiles = [], cx = x;
    for (var i = 0; i < SENT.length; i++) {
      var w = SENT[i].length * 13 + 24;
      var hot = hotIdx === i;
      var r = S("rect", {
        x: cx, y: y, width: w, height: 40, rx: 9,
        fill: hot ? "rgba(45,212,167,0.14)" : "#182029",
        stroke: hot ? C.teal : C.line, "stroke-width": hot ? 2 : 1.2, opacity: 0
      }, g);
      var t = TX(g, cx + w / 2, y + 26, SENT[i], {
        "font-size": 18, "font-weight": 700,
        fill: hot ? C.teal : C.ink, "text-anchor": "middle", opacity: 0
      });
      tiles.push({ r: r, t: t, x: cx, w: w, cx: cx + w / 2 });
      cx += w + 10;
    }
    return tiles;
  }

  /* ---------- scene 1: the ambiguity problem and the dictionary ---------- */
  step("one word, many tags — the dictionary zeroes the impossible ones",
       "treebank: 42,186 AP sentences (~1M words); 159 tags projected to 76 (Tzoukermann & Brown)",
       function (g) {
    var tiles = sentTiles(g, 246, 150, 1);
    var fx = tiles[1].cx;
    var conn = S("line", { x1: fx, y1: 190, x2: fx, y2: 349, stroke: C.line, "stroke-width": 1.2, opacity: 0 }, g);
    var chipDefs = [
      ["N*2   plural noun", C.teal, false],
      ["VVOZ*   3rd-person verb", C.blue, false],
      ["AT*   article", C.dim, true]
    ];
    var chips = [];
    for (var i = 0; i < chipDefs.length; i++) {
      var cd = chipDefs[i], y = 240 + i * 46;
      var bg = S("rect", {
        x: fx - 110, y: y, width: 220, height: 34, rx: 8,
        fill: cd[2] ? "transparent" : "rgba(90,167,240,0.08)",
        stroke: cd[2] ? C.dim : cd[1], "stroke-width": 1.4, opacity: 0
      }, g);
      var tt = TX(g, fx, y + 23, cd[0], {
        "font-size": 15, "font-weight": 600, fill: cd[2] ? C.dim : cd[1],
        "text-anchor": "middle", opacity: 0
      });
      var strike = S("line", { x1: fx - 104, y1: y + 17, x2: fx + 104, y2: y + 17, stroke: C.red, "stroke-width": 2, opacity: 0 }, g);
      chips.push({ bg: bg, tt: tt, strike: strike, impossible: cd[2] });
    }
    var zk = TX(g, fx + 128, 353, "k(w|t) = 0 — impossible", { "font-size": 13, fill: C.dim, opacity: 0 });
    var n1 = TX(g, 480, 382, "almost half the words take a single tag, about a quarter take two", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 });
    var n2 = TX(g, 480, 402, "guessing among allowed tags already wins 77.0% from a uniform start", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 });
    var ct = makeCounters(g, [
      { x: 180, c: C.ink, label: "tags after projection (from 159)" },
      { x: 480, c: C.blue, label: "treebank sentences" },
      { x: 780, c: C.teal, label: "uniform start: % correct" }
    ]);
    return {
      update: function (t) {
        for (var i = 0; i < tiles.length; i++) {
          var e = ease((t - i * 0.03) / 0.14);
          tiles[i].r.setAttribute("opacity", e);
          tiles[i].t.setAttribute("opacity", e);
        }
        conn.setAttribute("opacity", ease((t - 0.2) / 0.12));
        for (var i = 0; i < chips.length; i++) {
          var e = ease((t - 0.26 - i * 0.09) / 0.14);
          chips[i].bg.setAttribute("opacity", e);
          chips[i].tt.setAttribute("opacity", e);
          if (chips[i].impossible) chips[i].strike.setAttribute("opacity", ease((t - 0.56) / 0.1));
        }
        zk.setAttribute("opacity", ease((t - 0.62) / 0.12));
        n1.setAttribute("opacity", ease((t - 0.7) / 0.14));
        n2.setAttribute("opacity", ease((t - 0.78) / 0.14));
        ct.set(["76", "42,186", (77 * ease((t - 0.1) / 0.7)).toFixed(1) + "%"]);
      }
    };
  });

  /* ---------- scene 2: the triclass model ---------- */
  step("the triclass model: tags remember the last two, words see only their own tag",
       "state = tag pair (t(i-1), t(i)) — h(t | t1, t2) transitions, k(w | t) emissions",
       function (g) {
    var eq1 = TX(g, 480, 122, "p(W, T) =  Π  k(w_i | t_i) · h(t_i | t_{i-1}, t_{i-2})", { "font-size": 20, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
    var eq2 = TX(g, 480, 152, "p_M(W) =  Σ p(W, T) over all alignments T  —  the tag sequence is never observed", { "font-size": 15, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    var tiles = sentTiles(g, 246, 300, -1);
    var tags = [], i;
    for (i = 0; i < tiles.length; i++) {
      tags.push(TX(g, tiles[i].cx, 284, WIN_TAGS[i], { "font-size": 12, "font-weight": 600, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      S("line", { x1: tiles[i].cx, y1: 288, x2: tiles[i].cx, y2: 298, stroke: C.teal, "stroke-width": 1.2, opacity: 0 }, g);
    }
    var tarrs = [];
    for (i = 0; i < tiles.length - 1; i++) {
      var a = arrow(g, tiles[i].cx + 18, 264, tiles[i + 1].cx - tiles[i].cx - 36, C.blue, 1.6);
      tarrs.push(a);
    }
    var chipW = 268, chipX = tiles[1].cx - chipW / 2;
    var chip = S("rect", { x: chipX, y: 182, width: chipW, height: 36, rx: 9, fill: "rgba(45,212,167,0.10)", stroke: C.teal, "stroke-width": 1.6, opacity: 0 }, g);
    var chipTx = TX(g, tiles[1].cx, 206, "state for “flies”: (N*I, VVOZ*)", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 });
    var conn = S("line", { x1: tiles[1].cx, y1: 218, x2: tiles[1].cx, y2: 250, stroke: C.teal, "stroke-width": 1.2, "stroke-dasharray": "3 3", opacity: 0 }, g);
    var stat = TX(g, 480, 372, "free parameters: (N_w − 1)·N_T + (N_T − 1)·N_T²   ·   the dictionary forces k(w|t) = 0 on impossible pairs", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 });
    var ct = makeCounters(g, [
      { x: 180, c: C.ink, label: "previous tags each state remembers" },
      { x: 480, c: C.blue, label: "tags each word emission sees" },
      { x: 780, c: C.teal, label: "tags in the system" }
    ]);
    return {
      update: function (t) {
        eq1.setAttribute("opacity", ease(t / 0.14));
        eq2.setAttribute("opacity", ease((t - 0.08) / 0.14));
        for (var i = 0; i < tiles.length; i++) {
          var e = ease((t - 0.14 - i * 0.025) / 0.12);
          tiles[i].r.setAttribute("opacity", e);
          tiles[i].t.setAttribute("opacity", e);
          tags[i].setAttribute("opacity", e);
        }
        for (var i = 0; i < tarrs.length; i++) tarrs[i].grow(ease((t - 0.3 - i * 0.05) / 0.14));
        var ce = ease((t - 0.55) / 0.14);
        chip.setAttribute("opacity", ce);
        chipTx.setAttribute("opacity", ce);
        conn.setAttribute("opacity", ce);
        stat.setAttribute("opacity", ease((t - 0.68) / 0.14));
        ct.set(["2", "1", "76"]);
      }
    };
  });

  /* ---------- scene 3: relative frequencies + smoothing (Table 1) ---------- */
  step("count on tagged text: accuracy climbs with N as the smoothing weight grows",
       "Table 1: Viterbi tagging on 2,000 held-out sentences (45,583 words)",
       function (g) {
    var note = TX(g, 480, 142, "relative frequencies on N tagged sentences, mixed with a uniform distribution by λ (deleted interpolation)", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 });
    var vals = [77.0, 90.0, 95.4, 96.2, 96.6, 96.9, 97.0];
    var nlab = ["0", "100", "2000", "5000", "10000", "20000", "all"];
    var lams = [".0", ".48", ".77", ".85", ".90", ".92", ".94"];
    var base = 360, bw = 62, x0 = 150;
    S("line", { x1: 130, y1: base, x2: 830, y2: base, stroke: C.line, "stroke-width": 1.4 }, g);
    var bars = [], vlab = [], nlabE = [], llab = [], i;
    for (i = 0; i < vals.length; i++) {
      var x = x0 + i * 100;
      var col = i === 0 ? C.dim : i === vals.length - 1 ? C.teal : C.blue;
      bars.push(S("rect", { x: x, y: base, width: bw, height: 0, rx: 4, fill: col, opacity: 0.85 }, g));
      vlab.push(TX(g, x + bw / 2, base - 8, vals[i].toFixed(1), { "font-size": 14, "font-weight": 700, fill: col, "text-anchor": "middle", opacity: 0 }));
      nlabE.push(TX(g, x + bw / 2, 382, nlab[i], { "font-size": 13, "font-weight": 600, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      llab.push(TX(g, x + bw / 2, 400, "λ = " + lams[i], { "font-size": 12, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
    }
    var ct = makeCounters(g, [
      { x: 180, c: C.teal, label: "best: RF on all 40,186 sentences" },
      { x: 480, c: C.blue, label: "λ at N = all" },
      { x: 780, c: C.ink, label: "sentences → error under 5%" }
    ]);
    return {
      update: function (t) {
        note.setAttribute("opacity", ease(t / 0.1));
        for (var i = 0; i < vals.length; i++) {
          var e = ease((t - 0.08 - i * 0.085) / 0.16);
          var h = (vals[i] - 74) / 24 * 190 * e;
          bars[i].setAttribute("height", Math.max(0, h));
          bars[i].setAttribute("y", base - h);
          vlab[i].setAttribute("opacity", e);
          vlab[i].setAttribute("y", base - h - 8);
          nlabE[i].setAttribute("opacity", ease((t - 0.1 - i * 0.085) / 0.12));
          llab[i].setAttribute("opacity", ease((t - 0.14 - i * 0.085) / 0.12));
        }
        ct.set(["97.0%", "0.94", "2,000"]);
      }
    };
  });

  /* ---------- scene 4: forward-backward on untagged text ---------- */
  step("strip the tags and run forward-backward: untagged words become fractional counts",
       "re-estimate = tagged counts + expected untagged counts; a held-out set is the referee",
       function (g) {
    var tiles = sentTiles(g, 246, 142, -1);
    var tags = [], i;
    for (i = 0; i < tiles.length; i++) {
      tags.push(TX(g, tiles[i].cx, 132, WIN_TAGS[i], { "font-size": 12, "font-weight": 600, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
    }
    var stripped = TX(g, 920, 206, "40,186 training sentences — every tag stripped", { "font-size": 13, "font-weight": 600, fill: C.orange, "text-anchor": "end", opacity: 0 });
    var boxDefs = [["forward pass  α", C.blue], ["backward pass  β", C.blue], ["expected counts", C.teal], ["re-estimate h, k", C.teal]];
    var boxes = [], blabs = [];
    for (i = 0; i < 4; i++) {
      var x = 60 + i * 220;
      boxes.push(S("rect", { x: x, y: 224, width: 170, height: 52, rx: 10, fill: "#182029", stroke: boxDefs[i][1], "stroke-width": 1.6, opacity: 0 }, g));
      blabs.push(TX(g, x + 85, 256, boxDefs[i][0], { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
    }
    var carrs = [];
    for (i = 0; i < 3; i++) carrs.push(arrow(g, 234 + i * 220, 250, 42, C.sub, 2.4));
    var loop = S("path", { d: "M805 276 C 805 314, 145 314, 145 276", fill: "none", stroke: C.teal, "stroke-width": 1.6, "stroke-dasharray": "5 4", opacity: 0 }, g);
    var loopTx = TX(g, 480, 332, "repeat until the held-out referee says the model got worse", { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 });
    var p1 = S("rect", { x: 140, y: 342, width: 320, height: 62, rx: 8, fill: "#151c25", stroke: C.line, opacity: 0 }, g);
    var pt1 = TX(g, 152, 360, "perplexity: falls every iteration (guaranteed)", { "font-size": 12, "font-weight": 600, fill: C.teal, opacity: 0 });
    var c1 = S("polyline", { points: "155,374 250,384 350,392 445,399", fill: "none", stroke: C.teal, "stroke-width": 2, opacity: 0 }, g);
    var p2 = S("rect", { x: 500, y: 342, width: 320, height: 62, rx: 8, fill: "#151c25", stroke: C.line, opacity: 0 }, g);
    var pt2 = TX(g, 512, 360, "tagging accuracy: can fall — the referee decides", { "font-size": 12, "font-weight": 600, fill: C.red, opacity: 0 });
    var c2 = S("polyline", { points: "515,396 570,376 630,372 700,383 805,398", fill: "none", stroke: C.red, "stroke-width": 2, opacity: 0 }, g);
    var ct = makeCounters(g, [
      { x: 180, c: C.ink, label: "training sentences, tags stripped" },
      { x: 480, c: C.blue, label: "words forward-backward reads" },
      { x: 780, c: C.red, label: "objectives that diverge" }
    ]);
    return {
      update: function (t) {
        for (var i = 0; i < tiles.length; i++) {
          var e = ease((t - i * 0.02) / 0.1);
          tiles[i].r.setAttribute("opacity", e);
          tiles[i].t.setAttribute("opacity", e);
          var fe = ease((t - 0.22) / 0.12);
          tags[i].setAttribute("opacity", lerp(e, e * 0.15, fe));
        }
        stripped.setAttribute("opacity", ease((t - 0.28) / 0.1));
        for (var i = 0; i < 4; i++) {
          var e = ease((t - 0.34 - i * 0.06) / 0.12);
          boxes[i].setAttribute("opacity", e);
          blabs[i].setAttribute("opacity", e);
        }
        for (var i = 0; i < 3; i++) carrs[i].grow(ease((t - 0.4 - i * 0.06) / 0.12));
        loop.setAttribute("opacity", ease((t - 0.6) / 0.12));
        loopTx.setAttribute("opacity", ease((t - 0.64) / 0.12));
        var pe = ease((t - 0.7) / 0.14);
        p1.setAttribute("opacity", pe); c1.setAttribute("opacity", pe);
        p2.setAttribute("opacity", pe); c2.setAttribute("opacity", pe);
        pt1.setAttribute("opacity", pe); pt2.setAttribute("opacity", pe);
        ct.set(["40,186", "1M", "2"]);
      }
    };
  });

  /* ---------- scene 5: two decoders (Table 3) ---------- */
  step("two ways to decode: one best path (Viterbi) or the best tag per word (marginals)",
       "Table 3: the rules disagree on at most 16 of 45,583 words — training data matters more",
       function (g) {
    var tiles = sentTiles(g, 246, 150, -1);
    var i, nodes = [], conns = [], vtags = [], vemit = [], mtags = [];
    for (i = 0; i < tiles.length; i++) {
      nodes.push(S("rect", { x: tiles[i].cx - 35, y: 228, width: 70, height: 30, rx: 7, fill: "rgba(45,212,167,0.10)", stroke: C.teal, "stroke-width": 1.4, opacity: 0 }, g));
      vtags.push(TX(g, tiles[i].cx, 248, WIN_TAGS[i], { "font-size": 11, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
      vemit.push(S("line", { x1: tiles[i].cx, y1: 190, x2: tiles[i].cx, y2: 228, stroke: C.line, "stroke-width": 1.2, opacity: 0 }, g));
      if (i > 0) conns.push(S("line", { x1: tiles[i - 1].cx + 35, y1: 243, x2: tiles[i].cx - 35, y2: 243, stroke: C.teal, "stroke-width": 1.5, opacity: 0 }, g));
    }
    var vl = TX(g, 40, 248, "Viterbi — best single path", { "font-size": 13, "font-weight": 700, fill: C.teal, opacity: 0 });
    var mnodes = [], mconns = [];
    for (i = 0; i < tiles.length; i++) {
      mnodes.push(S("rect", { x: tiles[i].cx - 35, y: 300, width: 70, height: 30, rx: 7, fill: "none", stroke: C.orange, "stroke-width": 1.4, "stroke-dasharray": "4 3", opacity: 0 }, g));
      mtags.push(TX(g, tiles[i].cx, 320, WIN_TAGS[i], { "font-size": 11, "font-weight": 700, fill: C.orange, "text-anchor": "middle", opacity: 0 }));
      if (i > 0) mconns.push(S("line", { x1: tiles[i - 1].cx + 35, y1: 315, x2: tiles[i].cx - 35, y2: 315, stroke: C.orange, "stroke-width": 1.5, "stroke-dasharray": "4 3", opacity: 0 }, g));
    }
    var ml1 = TX(g, 40, 314, "ML — best tag per word", { "font-size": 12, "font-weight": 700, fill: C.orange, opacity: 0 });
    var ml2 = TX(g, 40, 332, "(marginal posteriors, dashed)", { "font-size": 12, "font-weight": 700, fill: C.orange, opacity: 0 });
    var note = TX(g, 480, 376, "the two rules agree on almost everything — at most 16 of 45,583 test words differ", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 });
    var ct = makeCounters(g, [
      { x: 180, c: C.ink, label: "max Viterbi–ML gap (words)" },
      { x: 480, c: C.blue, label: "test words compared" },
      { x: 780, c: C.teal, label: "iteration-0 accuracy (Table 3)" }
    ]);
    return {
      update: function (t) {
        for (var i = 0; i < tiles.length; i++) {
          var e = ease((t - i * 0.02) / 0.1);
          tiles[i].r.setAttribute("opacity", e);
          tiles[i].t.setAttribute("opacity", e);
        }
        for (var i = 0; i < nodes.length; i++) {
          var e = ease((t - 0.12 - i * 0.04) / 0.1);
          nodes[i].setAttribute("opacity", e);
          vtags[i].setAttribute("opacity", e);
          vemit[i].setAttribute("opacity", e);
        }
        for (var i = 0; i < conns.length; i++) conns[i].setAttribute("opacity", ease((t - 0.2 - i * 0.04) / 0.1));
        vl.setAttribute("opacity", ease((t - 0.16) / 0.1));
        for (var i = 0; i < mnodes.length; i++) {
          var e = ease((t - 0.4 - i * 0.04) / 0.1);
          mnodes[i].setAttribute("opacity", e);
          mtags[i].setAttribute("opacity", e);
        }
        for (var i = 0; i < mconns.length; i++) mconns[i].setAttribute("opacity", ease((t - 0.48 - i * 0.04) / 0.1));
        ml1.setAttribute("opacity", ease((t - 0.44) / 0.1));
        ml2.setAttribute("opacity", ease((t - 0.48) / 0.1));
        note.setAttribute("opacity", ease((t - 0.66) / 0.12));
        ct.set([String(Math.round(16 * ease((t - 0.6) / 0.3))), "45,583", "97.01%"]);
      }
    };
  });

  /* ---------- scene 6: the headline two-regime result (Table 2) ---------- */
  step("the headline: ML helps weak starts and hurts strong ones — perplexity falls, accuracy need not",
       "Table 2: % correct words after each FB iteration, by starting model (Viterbi tagging)",
       function (g) {
    S("line", { x1: 130, y1: 127, x2: 160, y2: 127, stroke: C.teal, "stroke-width": 3 }, g);
    var lg1 = TX(g, 170, 132, "N=100: weak start, ML helps (90.0 → 93.1)", { "font-size": 14, "font-weight": 600, fill: C.teal, opacity: 0 });
    S("line", { x1: 520, y1: 127, x2: 550, y2: 127, stroke: C.red, "stroke-width": 3 }, g);
    var lg2 = TX(g, 560, 132, "N=all: strong start, ML hurts (97.0 → 95.2)", { "font-size": 14, "font-weight": 600, fill: C.red, opacity: 0 });
    var A = [90.0, 92.6, 93.0, 93.1, 93.0, 92.9, 92.8, 92.8, 92.7, 92.6, 92.6];
    var B = [97.0, 96.8, 96.4, 96.2, 96.0, 95.8, 95.7, 95.5, 95.4, 95.3, 95.2];
    function px(i) { return 130 + i * 56; }
    function py(v) { return 355 - (v - 86) / 12 * 205; }
    var ticks = [90, 94, 98], i;
    for (i = 0; i < ticks.length; i++) {
      S("line", { x1: 126, y1: py(ticks[i]), x2: 690, y2: py(ticks[i]), stroke: C.line, "stroke-width": 1, opacity: 0.6 }, g);
      TX(g, 118, py(ticks[i]) + 4, String(ticks[i]), { "font-size": 11, fill: C.dim, "text-anchor": "end" });
    }
    S("line", { x1: 130, y1: 355, x2: 690, y2: 355, stroke: C.line, "stroke-width": 1.4 }, g);
    for (i = 0; i <= 10; i += 2) {
      S("line", { x1: px(i), y1: 355, x2: px(i), y2: 360, stroke: C.line }, g);
      TX(g, px(i), 374, String(i), { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
    }
    TX(g, 410, 394, "ML (forward-backward) iterations on untagged text", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
    var lnA = S("polyline", { points: "", fill: "none", stroke: C.teal, "stroke-width": 2.5 }, g);
    var lnB = S("polyline", { points: "", fill: "none", stroke: C.red, "stroke-width": 2.5 }, g);
    function pts(arr, p) {
      var out = [], k = Math.min(10, Math.floor(p)), fr = p - k, j;
      for (j = 0; j <= k; j++) out.push(px(j) + "," + py(arr[j]));
      if (k < 10 && fr > 0) out.push((px(k) + (px(k + 1) - px(k)) * fr) + "," + py(lerp(arr[k], arr[k + 1], fr)));
      return out.join(" ");
    }
    var dotA = S("circle", { cx: px(3), cy: py(93.1), r: 4.5, fill: C.teal, opacity: 0 }, g);
    var labA = TX(g, px(3) + 10, py(93.1) - 8, "93.1", { "font-size": 12, "font-weight": 700, fill: C.teal, opacity: 0 });
    var dotB = S("circle", { cx: px(10), cy: py(95.2), r: 4.5, fill: C.red, opacity: 0 }, g);
    var labB = TX(g, px(10) - 10, py(95.2) - 8, "95.2", { "font-size": 12, "font-weight": 700, fill: C.red, "text-anchor": "end", opacity: 0 });
    var badge = S("rect", { x: 720, y: 170, width: 200, height: 170, rx: 10, fill: "#151c25", stroke: C.line, opacity: 0 }, g);
    var btx = TX(g, 820, 196, "the recipe", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 });
    var blines = [];
    var rlines = ["count on as much tagged text", "as you can afford (RF)", "then forward-backward", "on the untagged text", "stop at the first held-out", "degradation"];
    for (i = 0; i < rlines.length; i++) blines.push(TX(g, 820, 224 + i * 19, rlines[i], { "font-size": 12.5, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
    var ct = makeCounters(g, [
      { x: 180, c: C.teal, label: "best from N=100 (iteration 3)" },
      { x: 480, c: C.red, label: "N=all after 10 iterations" },
      { x: 780, c: C.ink, label: "sentences — past this, ML hurts" }
    ]);
    return {
      update: function (t) {
        lg1.setAttribute("opacity", ease(t / 0.1));
        lg2.setAttribute("opacity", ease((t - 0.06) / 0.1));
        var p = ease((t - 0.08) / 0.6) * 10;
        lnA.setAttribute("points", pts(A, p));
        lnB.setAttribute("points", pts(B, p));
        dotA.setAttribute("opacity", ease((p - 3) / 0.5));
        labA.setAttribute("opacity", ease((p - 3) / 0.5));
        dotB.setAttribute("opacity", ease((p - 9.5) / 0.5));
        labB.setAttribute("opacity", ease((p - 9.5) / 0.5));
        var be = ease((t - 0.7) / 0.12);
        badge.setAttribute("opacity", be);
        btx.setAttribute("opacity", be);
        for (var i = 0; i < blines.length; i++) blines[i].setAttribute("opacity", ease((t - 0.74 - i * 0.03) / 0.1));
        ct.set(["93.1%", "95.2%", "5,000"]);
      }
    };
  });

  /* ---------- mount ---------- */
  function mount(el) {
    var DUR = 2600, HOLD = 500;
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Tagging English text with a probabilistic model", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "RF counting on tagged text vs forward-backward on untagged text: which data buys accuracy?", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      return { g: g, api: st.build(g) };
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
      b.textContent = label;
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