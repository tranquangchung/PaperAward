/* multinli-naacl2018 — animated explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/multinli-naacl2018.js"></script>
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
  /* staggered window: 0 before a, 0..1 inside, 1 after b */
  function win(t, a, b) { return ease(clamp((t - a) / (b - a), 0, 1)); }

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  var DUR = 2600, HOLD = 500;

  /* ---------- scene registry ---------- */
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function head(g, str) { TX(g, 40, 148, str, { "font-size": 22, "font-weight": 700, fill: C.ink }); }

  /* rounded card with title + body lines; returns the group */
  function card(g, x, y, w, h, title, color) {
    var grp = S("g", { opacity: 0 }, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: "#161d26", stroke: color, "stroke-width": 1.5 }, grp);
    TX(grp, x + 12, y + 24, title, { fill: color, "font-size": 15, "font-weight": 700 });
    return grp;
  }
  function line(g, x, y, str, attrs) {
    var a = { "font-size": 14, fill: C.sub };
    if (attrs) for (var k in attrs) a[k] = attrs[k];
    a.x = x; a.y = y;
    return TX(g, x, y, str, a);
  }
  function arrow(g, x1, y1, x2, y2, color) {
    return S("path", {
      d: "M" + x1 + " " + y1 + " L" + x2 + " " + y2, stroke: color || C.dim,
      "stroke-width": 2, fill: "none", "marker-end": "url(#mnliArr)"
    }, g);
  }

  /* ============ scene 1: ten genres → one premise ============ */
  step("Step 1 — workers read source texts from ten genres and pick one sentence as the premise (avg 22.3 words vs SNLI's 14.1).",
    "MultiNLI premises come from 10 genres — 5 used for training, 5 held out. Longer, more complex sentences than SNLI.",
    function (g) {
      head(g, "1 · Source text → premise");

      TX(g, 40, 176, "ten source genres", { fill: C.teal, "font-size": 14, "font-weight": 700 });
      var trainGenres = ["Fiction", "Government", "Slate", "Telephone", "Travel"];
      var heldGenres = ["9-11", "Face-to-face", "Letters", "OUP", "Verbatim"];
      var chips = [];
      for (var i = 0; i < 10; i++) {
        var col = i < 5 ? 0 : 1, row = i % 5;
        var name = i < 5 ? trainGenres[row] : heldGenres[row];
        var color = i < 5 ? C.teal : C.purple;
        var ch = S("g", { opacity: 0 }, g);
        S("rect", { x: 40 + col * 150, y: 190 + row * 52, width: 138, height: 42, rx: 8,
          fill: i < 5 ? "#173229" : "#241a33", stroke: color }, ch);
        TX(ch, 109 + col * 150, 216 + row * 52, name,
          { fill: color, "font-size": 13, "font-weight": 700, "text-anchor": "middle" });
        chips.push(ch);
      }
      TX(g, 40, 480, "teal = training genres · purple = held out (scene 4)", { fill: C.dim, "font-size": 13 });

      var ar = arrow(g, 350, 300, 420, 300, C.blue);
      ar.setAttribute("opacity", 0);
      TX(g, 385, 288, "pick 1", { fill: C.blue, "font-size": 13, "text-anchor": "middle", opacity: 0 }).setAttribute("class", "pk");

      var pr = card(g, 430, 200, 300, 150, "the premise", C.blue);
      line(pr, 444, 250, "one real sentence from the text:", { "font-size": 13, fill: C.ink });
      line(pr, 444, 272, "e.g. “...she handed him the letter", { "font-size": 13 });
      line(pr, 444, 292, "and walked back to her seat.”", { "font-size": 13 });
      line(pr, 444, 322, "avg 22.3 words (SNLI: 14.1)", { "font-size": 13, fill: C.orange });

      var st = card(g, 430, 372, 300, 96, "why it is harder to parse", C.purple);
      line(st, 444, 420, "well-formed “S” parses: 91%", { "font-size": 13, fill: C.ink });
      line(st, 444, 442, "(SNLI: 74%) — real genres run long", { "font-size": 13, fill: C.dim });

      return {
        update: function (t) {
          for (var i = 0; i < 10; i++) {
            var w = win(t, i * 0.03, i * 0.03 + 0.1);
            chips[i].setAttribute("opacity", w);
            chips[i].setAttribute("transform", "translate(" + (1 - w) * -16 + ",0)");
          }
          ar.setAttribute("opacity", win(t, 0.34, 0.44));
          g.querySelector(".pk").setAttribute("opacity", win(t, 0.34, 0.44));
          var wp = win(t, 0.4, 0.56);
          pr.setAttribute("opacity", wp);
          pr.setAttribute("transform", "translate(" + (1 - wp) * 20 + ",0)");
          st.setAttribute("opacity", win(t, 0.66, 0.82));
        }
      };
    });

  /* ============ scene 2: worker writes 3 hypotheses ============ */
  step("Step 2 — the worker writes three hypotheses, one per label (entailment, contradiction, neutral) — label-balanced by construction.",
    "387 crowd workers on the Hybrid platform · five different prompts · ≈433k premise–hypothesis pairs in total.",
    function (g) {
      head(g, "2 · One premise → three hypotheses");

      var pr = S("g", { opacity: 0 }, g);
      S("rect", { x: 40, y: 220, width: 240, height: 120, rx: 12, fill: "#1a222c", stroke: C.blue, "stroke-width": 1.5 }, pr);
      TX(pr, 160, 252, "premise", { fill: C.blue, "font-size": 15, "font-weight": 700, "text-anchor": "middle" });
      line(pr, 58, 288, "“...she handed him the letter", { "font-size": 13, fill: C.ink });
      line(pr, 58, 308, "and walked back to her seat.”", { "font-size": 13, fill: C.ink });

      var wk = S("g", { opacity: 0 }, g);
      S("circle", { cx: 400, cy: 280, r: 62, fill: "#241a33", stroke: C.purple, "stroke-width": 2 }, wk);
      TX(wk, 400, 268, "worker", { fill: C.purple, "font-size": 15, "font-weight": 700, "text-anchor": "middle" });
      TX(wk, 400, 290, "×387 total", { fill: C.sub, "font-size": 13, "text-anchor": "middle" });
      TX(wk, 400, 308, "(Hybrid)", { fill: C.dim, "font-size": 12, "text-anchor": "middle" });

      var ar1 = arrow(g, 288, 280, 330, 280, C.blue); ar1.setAttribute("opacity", 0);
      var ar2 = arrow(g, 466, 250, 540, 210, C.purple); ar2.setAttribute("opacity", 0);
      var ar3 = arrow(g, 466, 280, 540, 280, C.purple); ar3.setAttribute("opacity", 0);
      var ar4 = arrow(g, 466, 310, 540, 350, C.purple); ar4.setAttribute("opacity", 0);

      function hyp(y, title, body, color, bg) {
        var h = S("g", { opacity: 0 }, g);
        S("rect", { x: 550, y: y, width: 370, height: 76, rx: 10, fill: bg, stroke: color, "stroke-width": 1.5 }, h);
        TX(h, 566, y + 28, title, { fill: color, "font-size": 14, "font-weight": 700 });
        line(h, 566, y + 52, body, { "font-size": 13, fill: C.ink });
        return h;
      }
      var h1 = hyp(172, "H₁ → entailment", "“She gave him the letter and sat down.”", C.teal, "#173229");
      var h2 = hyp(262, "H₂ → contradiction", "“She kept the letter and left.”", C.red, "#331722");
      var h3 = hyp(352, "H₃ → neutral", "“She mailed the letter the next day.”", C.blue, "#16222e");

      var note = TX(g, 330, 462, "each hypothesis is pre-tagged with its label → every pair set is balanced",
        { fill: C.dim, "font-size": 14, opacity: 0 });

      return {
        update: function (t) {
          var wp = win(t, 0, 0.14);
          pr.setAttribute("opacity", wp);
          pr.setAttribute("transform", "translate(" + (1 - wp) * -20 + ",0)");
          ar1.setAttribute("opacity", win(t, 0.12, 0.22));
          var ww = win(t, 0.18, 0.32);
          wk.setAttribute("opacity", ww);
          wk.setAttribute("transform", "scale(" + lerp(0.85, 1, ww) + ")");
          wk.setAttribute("transform-origin", "400 280");
          var hs = [h1, h2, h3], ars = [ar2, ar3, ar4];
          for (var i = 0; i < 3; i++) {
            ars[i].setAttribute("opacity", win(t, 0.34 + i * 0.1, 0.42 + i * 0.1));
            var w = win(t, 0.4 + i * 0.1, 0.5 + i * 0.1);
            hs[i].setAttribute("opacity", w);
            hs[i].setAttribute("transform", "translate(" + (1 - w) * 24 + ",0)");
          }
          note.setAttribute("opacity", win(t, 0.74, 0.88));
        }
      };
    });

  /* ============ scene 3: five labels → majority-vote gold ============ */
  step("Step 3 — validation collects five labels per pair (original + 4 relabels); the gold label is the majority vote.",
    "Agreement with gold: 88.7% on MultiNLI vs 89.0% on SNLI — equally clean labels, just harder content.",
    function (g) {
      head(g, "3 · Five labels → majority-vote gold");

      TX(g, 40, 180, "five labels per pair", { fill: C.teal, "font-size": 14, "font-weight": 700 });
      var votes = [
        ["original", "entailment", C.teal],
        ["relabel 1", "entailment", C.teal],
        ["relabel 2", "contradiction", C.red],
        ["relabel 3", "entailment", C.teal],
        ["relabel 4", "neutral", C.blue]
      ];
      var vchips = [];
      for (var i = 0; i < 5; i++) {
        var v = S("g", { opacity: 0 }, g);
        var x = 40 + i * 112;
        S("rect", { x: x, y: 196, width: 104, height: 76, rx: 8, fill: "#161d26", stroke: C.line }, v);
        TX(v, x + 52, 220, votes[i][0], { fill: C.dim, "font-size": 11, "text-anchor": "middle" });
        TX(v, x + 52, 246, votes[i][1], { fill: votes[i][2], "font-size": 12, "font-weight": 700, "text-anchor": "middle" });
        vchips.push(v);
      }

      var goldAr = arrow(g, 400, 280, 400, 316, C.orange); goldAr.setAttribute("opacity", 0);
      var gold = S("g", { opacity: 0 }, g);
      S("rect", { x: 250, y: 322, width: 300, height: 56, rx: 10, fill: "#33270f", stroke: C.orange, "stroke-width": 2 }, gold);
      TX(gold, 400, 346, "gold = entailment", { fill: C.orange, "font-size": 16, "font-weight": 700, "text-anchor": "middle" });
      TX(gold, 400, 366, "3 of 5 votes — majority", { fill: C.sub, "font-size": 12, "text-anchor": "middle" });

      var rules = card(g, 600, 190, 320, 130, "collection rules", C.purple);
      line(rules, 614, 238, "1% of pairs labeled by authors", { "font-size": 13, fill: C.ink });
      line(rules, 614, 260, "+ $1 bonus for relabeling", { "font-size": 13 });
      line(rules, 614, 282, "no consensus → “-” (1.8% of MNLI)", { "font-size": 13, fill: C.dim });

      /* agreement bars */
      TX(g, 600, 360, "agreement with gold (Table 2)", { fill: C.ink, "font-size": 14, "font-weight": 700 });
      function bar(y, name, v, color) {
        TX(g, 600, y + 18, name, { fill: C.sub, "font-size": 13 });
        S("rect", { x: 700, y: y + 4, width: 180, height: 18, rx: 4, fill: "#161d26" }, g);
        var b = S("rect", { x: 700, y: y + 4, width: 0, height: 18, rx: 4, fill: color }, g);
        var vT = TX(g, 706, y + 18, "", { fill: color, "font-size": 12, "font-weight": 700 });
        return { b: b, vT: vT, v: v };
      }
      var b1 = bar(372, "MultiNLI", 88.7, C.teal);
      var b2 = bar(402, "SNLI", 89.0, C.grey);

      var note = TX(g, 40, 420, "the gold labels are as trustworthy as SNLI's — the corpus is hard, not noisy",
        { fill: C.dim, "font-size": 14, opacity: 0 });

      return {
        update: function (t) {
          for (var i = 0; i < 5; i++) {
            var w = win(t, i * 0.05, i * 0.05 + 0.1);
            vchips[i].setAttribute("opacity", w);
            vchips[i].setAttribute("transform", "translate(0," + (1 - w) * -12 + ")");
          }
          goldAr.setAttribute("opacity", win(t, 0.32, 0.42));
          var wg = win(t, 0.38, 0.52);
          gold.setAttribute("opacity", wg);
          gold.setAttribute("transform", "translate(0," + (1 - wg) * 14 + ")");
          rules.setAttribute("opacity", win(t, 0.2, 0.36));
          var all = [b1, b2];
          for (var j = 0; j < 2; j++) {
            var bw = win(t, 0.55 + j * 0.1, 0.7 + j * 0.1);
            all[j].b.setAttribute("width", 180 * (all[j].v / 100) * bw);
            all[j].vT.textContent = (all[j].v * bw).toFixed(1) + "%";
            all[j].vT.setAttribute("x", 706 + 180 * (all[j].v / 100) * bw);
          }
          note.setAttribute("opacity", win(t, 0.82, 0.94));
        }
      };
    });

  /* ============ scene 4: the genre split ============ */
  step("Step 4 — the split trains on 392,702 pairs from five genres and holds the other five out for mismatched evaluation.",
    "Matched test = genres seen in training · mismatched test = five unseen genres · 2,000 pairs per genre per set.",
    function (g) {
      head(g, "4 · Split: 5 genres train, 5 held out");

      var tr = card(g, 40, 180, 380, 220, "TRAIN · 392,702 pairs", C.teal);
      var trRows = [
        ["Fiction", "77,348"], ["Government", "77,350"], ["Slate", "77,306"],
        ["Telephone", "83,348"], ["Travel", "77,350"]
      ];
      for (var i = 0; i < 5; i++) {
        var yy = 226 + i * 34;
        var r = line(tr, 60, yy, trRows[i][0], { "font-size": 14, fill: C.ink });
        line(tr, 250, yy, trRows[i][1], { "font-size": 14, fill: C.teal, "font-weight": 700 });
      }
      line(tr, 60, 388, "2,000 pairs per genre → dev & test", { "font-size": 12, fill: C.dim });

      var ho = card(g, 540, 180, 380, 160, "HELD OUT · never in training", C.purple);
      var hoNames = ["9-11", "Face-to-face", "Letters", "OUP", "Verbatim"];
      for (var j = 0; j < 5; j++) {
        line(ho, 560 + (j % 3) * 120, 226 + Math.floor(j / 3) * 34, "· " + hoNames[j],
          { "font-size": 14, fill: C.ink });
      }

      var a1 = arrow(g, 230, 410, 230, 448, C.teal); a1.setAttribute("opacity", 0);
      var a2 = arrow(g, 730, 350, 730, 448, C.purple); a2.setAttribute("opacity", 0);

      var mt = S("g", { opacity: 0 }, g);
      S("rect", { x: 90, y: 454, width: 280, height: 52, rx: 10, fill: "#173229", stroke: C.teal, "stroke-width": 1.5 }, mt);
      TX(mt, 230, 476, "matched test · 20,000", { fill: C.teal, "font-size": 14, "font-weight": 700, "text-anchor": "middle" });
      TX(mt, 230, 496, "Fiction · Government · Slate · Telephone · Travel", { fill: C.sub, "font-size": 11, "text-anchor": "middle" });

      var mm = S("g", { opacity: 0 }, g);
      S("rect", { x: 590, y: 454, width: 280, height: 52, rx: 10, fill: "#241a33", stroke: C.purple, "stroke-width": 1.5 }, mm);
      TX(mm, 730, 476, "mismatched test · 20,000", { fill: C.purple, "font-size": 14, "font-weight": 700, "text-anchor": "middle" });
      TX(mm, 730, 496, "9-11 · Face-to-face · Letters · OUP · Verbatim", { fill: C.sub, "font-size": 11, "text-anchor": "middle" });

      return {
        update: function (t) {
          var wt = win(t, 0, 0.2);
          tr.setAttribute("opacity", wt);
          tr.setAttribute("transform", "translate(" + (1 - wt) * -20 + ",0)");
          var wh = win(t, 0.15, 0.35);
          ho.setAttribute("opacity", wh);
          ho.setAttribute("transform", "translate(" + (1 - wh) * 20 + ",0)");
          a1.setAttribute("opacity", win(t, 0.45, 0.55));
          var wm = win(t, 0.52, 0.68);
          mt.setAttribute("opacity", wm);
          mt.setAttribute("transform", "translate(0," + (1 - wm) * 14 + ")");
          a2.setAttribute("opacity", win(t, 0.66, 0.76));
          var wmm = win(t, 0.73, 0.9);
          mm.setAttribute("opacity", wmm);
          mm.setAttribute("transform", "translate(0," + (1 - wmm) * 14 + ")");
        }
      };
    });

  /* ============ scene 5: baselines fall ~15 points ============ */
  step("Step 5 — baselines (Table 4): ESIM drops from 86.7% on SNLI to 72.3% / 72.1% on MultiNLI.",
    "Only ESIM clears 70% on MultiNLI. Training mixtures help, but the ~15-point gap stays.",
    function (g) {
      head(g, "5 · Baselines on MultiNLI (Table 4)");

      TX(g, 40, 168, "MNLI test accuracy", { fill: C.sub, "font-size": 13 });
      var models = [
        ["Most frequent class", 36.5, 35.6],
        ["CBOW", 64.8, 64.5],
        ["BiLSTM", 66.9, 66.9],
        ["ESIM", 72.3, 72.1]
      ];
      var y0 = 190, rowH = 66, maxV = 100;
      var barGroups = [];
      for (var i = 0; i < 4; i++) {
        var y = y0 + i * rowH;
        TX(g, 40, y + 20, models[i][0], { fill: C.ink, "font-size": 14, "font-weight": i === 3 ? 700 : 400 });
        var b1 = S("rect", { x: 230, y: y, width: 0, height: 22, rx: 4, fill: C.teal }, g);
        var t1 = TX(g, 236, y + 16, "", { fill: "#0e1217", "font-size": 12, "font-weight": 700 });
        var b2 = S("rect", { x: 230, y: y + 26, width: 0, height: 22, rx: 4, fill: C.blue }, g);
        var t2 = TX(g, 236, y + 42, "", { fill: "#0e1217", "font-size": 12, "font-weight": 700 });
        barGroups.push({ b1: b1, b2: b2, t1: t1, t2: t2, m: models[i] });
      }
      TX(g, 230, y0 + 4 * rowH + 6, "Match.", { fill: C.teal, "font-size": 12 });
      TX(g, 290, y0 + 4 * rowH + 6, "Mis.", { fill: C.blue, "font-size": 12 });

      var gap = card(g, 640, 180, 280, 110, "ESIM trained on SNLI", C.red);
      line(gap, 656, 226, "86.7% on SNLI test", { "font-size": 15, fill: C.ink, "font-weight": 700 });
      line(gap, 656, 252, "72.3% / 72.1% on MultiNLI", { "font-size": 14, fill: C.red, "font-weight": 700 });
      line(gap, 656, 274, "≈ 15-point drop", { "font-size": 13, fill: C.sub });

      var mix = S("g", { opacity: 0 }, g);
      S("rect", { x: 640, y: 320, width: 280, height: 110, rx: 10, fill: "#161d26", stroke: C.line }, mix);
      TX(mix, 656, 348, "ESIM + mixture training", { fill: C.orange, "font-size": 14, "font-weight": 700 });
      TX(mix, 656, 374, "full MNLI train + 15% SNLI/epoch", { fill: C.sub, "font-size": 12 });
      TX(mix, 656, 398, "SNLI: 79.7 · MNLI: 72.4 / 71.9", { fill: C.ink, "font-size": 13, "font-weight": 700 });
      TX(mix, 656, 420, "still no SNLI-level accuracy", { fill: C.dim, "font-size": 12 });

      return {
        update: function (t) {
          for (var i = 0; i < 4; i++) {
            var w = win(t, i * 0.1, i * 0.1 + 0.18);
            var bg = barGroups[i], sc = 560 / maxV;
            bg.b1.setAttribute("width", 560 * (bg.m[1] / maxV) * w);
            bg.b2.setAttribute("width", 560 * (bg.m[2] / maxV) * w);
            bg.t1.textContent = (bg.m[1] * w).toFixed(1) + "%";
            bg.t2.textContent = (bg.m[2] * w).toFixed(1) + "%";
            bg.t1.setAttribute("x", 230 + 560 * (bg.m[1] / maxV) * w - 34);
            bg.t2.setAttribute("x", 230 + 560 * (bg.m[2] / maxV) * w - 34);
          }
          var wg = win(t, 0.5, 0.66);
          gap.setAttribute("opacity", wg);
          gap.setAttribute("transform", "translate(" + (1 - wg) * 20 + ",0)");
          var wm = win(t, 0.72, 0.88);
          mix.setAttribute("opacity", wm);
          mix.setAttribute("transform", "translate(0," + (1 - wm) * 14 + ")");
        }
      };
    });

  /* ============ scene 6: headline — harder, not noisy ============ */
  step("Step 6 — headline: equal agreement (88.7% vs 89.0%) but ~15 points lower accuracy — harder, not noisy.",
    "MultiNLI: same label quality as SNLI, much harder content — longer premises, more phenomena, unseen genres.",
    function (g) {
      head(g, "6 · Harder, not noisy");

      function col(x, name, color) {
        var c = S("g", {}, g);
        S("rect", { x: x, y: 162, width: 380, height: 216, rx: 12, fill: "#161d26", stroke: color, "stroke-width": 1.5 }, c);
        TX(c, x + 190, 192, name, { fill: color, "font-size": 17, "font-weight": 800, "text-anchor": "middle" });
        return c;
      }
      var snli = col(60, "SNLI", C.grey);
      var mnli = col(520, "MultiNLI", C.teal);
      function pair(x, y, label, v) {
        TX(g, x + 20, y, label, { fill: C.sub, "font-size": 13 });
        TX(g, x + 360, y, v, { fill: C.ink, "font-size": 15, "font-weight": 700, "text-anchor": "end" });
      }
      pair(60, 226, "agreement with gold", "89.0%");
      pair(60, 256, "ESIM accuracy", "86.7%");
      pair(60, 286, "premise length", "14.1 words");
      pair(60, 316, "“S” parses", "74%");
      pair(60, 346, "deletion-edits", "2.5%");
      pair(520, 226, "agreement with gold", "88.7%");
      pair(520, 256, "ESIM accuracy", "72.3%");
      pair(520, 286, "premise length", "22.3 words");
      pair(520, 316, "“S” parses", "91%");
      pair(520, 346, "deletion-edits", "0.9%");

      var eq = S("g", { opacity: 0 }, g);
      S("circle", { cx: 480, cy: 270, r: 30, fill: "#33270f", stroke: C.orange, "stroke-width": 2 }, eq);
      TX(eq, 480, 264, "=", { fill: C.orange, "font-size": 24, "font-weight": 800, "text-anchor": "middle" });
      TX(eq, 480, 286, "clean", { fill: C.sub, "font-size": 10, "text-anchor": "middle" });

      var drop = S("g", { opacity: 0 }, g);
      S("rect", { x: 330, y: 394, width: 300, height: 52, rx: 10, fill: "#331722", stroke: C.red, "stroke-width": 2 }, drop);
      TX(drop, 480, 416, "ESIM: 86.7 → 72.3", { fill: C.red, "font-size": 16, "font-weight": 800, "text-anchor": "middle" });
      TX(drop, 480, 436, "≈15-point accuracy gap", { fill: C.sub, "font-size": 12, "text-anchor": "middle" });

      var tags = [
        ["pronouns 68% vs 34%", 120],
        ["quantifiers 63% vs 33%", 400],
        ["negation 31% vs 5%", 660]
      ];
      var tchips = [];
      for (var i = 0; i < 3; i++) {
        var chip = S("g", { opacity: 0 }, g);
        var wch = tags[i][0].length * 8.6 + 26;
        S("rect", { x: tags[i][1], y: 456, width: wch, height: 32, rx: 16, fill: "#241a33", stroke: C.purple }, chip);
        TX(chip, tags[i][1] + wch / 2, 477, tags[i][0], { fill: C.purple, "font-size": 12, "font-weight": 700, "text-anchor": "middle" });
        tchips.push(chip);
      }

      return {
        update: function (t) {
          var ws = win(t, 0, 0.2);
          snli.setAttribute("opacity", ws);
          snli.setAttribute("transform", "translate(" + (1 - ws) * -20 + ",0)");
          var wm = win(t, 0.14, 0.34);
          mnli.setAttribute("opacity", wm);
          mnli.setAttribute("transform", "translate(" + (1 - wm) * 20 + ",0)");
          var we = win(t, 0.44, 0.58);
          eq.setAttribute("opacity", we);
          eq.setAttribute("transform", "scale(" + lerp(0.7, 1, we) + ")");
          eq.style.transformOrigin = "480px 270px";
          var wd = win(t, 0.6, 0.76);
          drop.setAttribute("opacity", wd);
          drop.setAttribute("transform", "translate(0," + (1 - wd) * 16 + ")");
          for (var i = 0; i < 3; i++) {
            tchips[i].setAttribute("opacity", win(t, 0.72 + i * 0.06, 0.84 + i * 0.06));
          }
        }
      };
    });

  /* ---------- mount ---------- */
  function mount(el) {
    if (el._pwaDestroy) { try { el._pwaDestroy(); } catch (e) {} }
    var root = document.createElement("div");
    root.style.background = C.bg;
    root.style.borderRadius = "14px";
    root.style.overflow = "hidden";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", role: "img" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    var defs = S("defs", null, svg);
    var mk = S("marker", { id: "mnliArr", viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse" }, defs);
    S("path", { d: "M0 0 L10 5 L0 10 z", fill: C.dim }, mk);
    TX(svg, 40, 54, "MultiNLI: A Broad-Coverage Challenge Corpus for Sentence Understanding through Inference", { fill: C.ink, "font-size": 24, "font-weight": 800 });
    TX(svg, 40, 84, "Williams · Nangia · Bowman — NAACL 2018 · a harder, broader NLI challenge corpus", { "font-size": 16 });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { fill: C.dim, "font-size": 14 });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      var api = st.build(g);
      return { g: g, st: st, api: api };
    });

    var style = document.createElement("style");
    style.textContent =
      ".pwa-ctl{display:flex;align-items:center;gap:10px;padding:10px 14px;background:#11161d;border-top:1px solid " + C.line + ";font:14px/1.4 system-ui,sans-serif;color:" + C.sub + "}" +
      ".pwa-ctl button{min-height:44px;padding:8px 16px;border-radius:8px;border:1px solid " + C.line + ";background:#1a222c;color:" + C.ink + ";font-size:14px;cursor:pointer}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;border-color:#3b82f6;color:#fff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;border-color:#2dd4bf;color:#04211a}" +
      ".pwa-ctl .pwa-cap{flex:1 1 240px;min-width:0}" +
      ".pwa-ctl .pwa-ind{white-space:nowrap;color:" + C.dim + "}";
    document.head.appendChild(style);
    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    bar.innerHTML =
      '<button class="pwa-nav" type="button">◀ Prev</button>' +
      '<button class="pwa-play" type="button">Pause</button>' +
      '<button class="pwa-nav" type="button">Next ▶</button>' +
      '<div class="pwa-cap"></div><div class="pwa-ind"></div>';
    root.appendChild(bar);
    var bPrev = bar.children[0], bPlay = bar.children[1], bNext = bar.children[2];
    var capTx = bar.querySelector(".pwa-cap"), indTx = bar.querySelector(".pwa-ind");

    var qs = new URLSearchParams(location.search);
    var q = parseInt(qs.get("step"), 10);
    var idx = (!isNaN(q) && q >= 1 && q <= scenes.length) ? q - 1 : 0;
    var t = 1, playing = false, last = 0, raf = 0;
    if (!isNaN(q)) playing = false;
    else if (!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches)) playing = true;

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? null : "none");
      var sc = scenes[idx];
      sc.api.update(clamp(t, 0, 1));
      footerTx.textContent = sc.st.footer;
      capTx.textContent = sc.st.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
    }
    function tick(ts) {
      raf = requestAnimationFrame(tick);
      if (!last) last = ts;
      var dt = ts - last; last = ts;
      if (!playing) return;
      t += dt / DUR;
      if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      render();
    }
    bPlay.addEventListener("click", function () {
      playing = !playing; last = 0;
      bPlay.textContent = playing ? "Pause" : "Play";
    });
    bPrev.addEventListener("click", function () { idx = (idx - 1 + scenes.length) % scenes.length; t = 1; render(); });
    bNext.addEventListener("click", function () { idx = (idx + 1) % scenes.length; t = 1; render(); });

    render();
    raf = requestAnimationFrame(tick);

    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      if (style.parentNode) style.parentNode.removeChild(style);
      if (root.parentNode) root.parentNode.removeChild(root);
      el._pwaDestroy = null;
    };
  }

  window.PaperAnim = { mount: mount };
})();