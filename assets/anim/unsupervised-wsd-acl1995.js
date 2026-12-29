/* Yarowsky 1995 — Unsupervised Word Sense Disambiguation Rivaling Supervised Methods (ACL 1995).
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/unsupervised-wsd-acl1995.js"></script>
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
  function seg(t, a, b) { return ease((t - a) / (b - a)); }
  var _seed = 20251224;
  function rnd() { _seed = (_seed * 1664525 + 1013904223) % 4294967296; return _seed / 4294967296; }

  /* ---------- palette (dark card, same family as the rest of the site) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#c084fc", gold: "#facc15", slate: "#94a3b8"
  };

  function box(parent, x, y, w, h, fill, stroke, rx) {
    return S("rect", {
      x: x, y: y, width: w, height: h, rx: rx == null ? 6 : rx,
      fill: fill, stroke: stroke, "stroke-width": 1.5
    }, parent);
  }
  function arrowLine(parent, x1, y1, x2, y2, color, wdt) {
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": wdt || 2 }, parent);
    ln.__len = Math.hypot(x2 - x1, y2 - y1);
    return ln;
  }
  function reveal(ln, e) {
    var len = ln.__len || (ln.__len = ln.getTotalLength());
    ln.setAttribute("stroke-dasharray", len);
    ln.setAttribute("stroke-dashoffset", len * (1 - clamp(e, 0, 1)));
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ============ scene 1 — two senses, a sea of question marks ============ */
  step("One word, 'plant': seed it with two collocations — 'life' means sense A (a living organism), " +
       "'manufacturing' means sense B (a factory). Out of 7,538 contexts, only 82 + 106 examples get tagged: " +
       "98% of the corpus stays '?'. Everything after this is bootstrapping from those two tiny seed sets.",
    "7,538 contexts · seeds tag 1% + 1% · 7,350 (98%) untagged residual",
    function (g) {
      TX(g, 60, 132, "the word:  plant", { "font-size": 26, "font-weight": 800, fill: C.ink });
      box(g, 60, 152, 230, 62, "#14231d", C.teal);
      TX(g, 76, 176, "SENSE A — living organism", { "font-size": 14, "font-weight": 700, fill: C.teal });
      TX(g, 76, 198, "seed collocation: “life”", { "font-size": 13, fill: C.sub });
      box(g, 60, 228, 230, 62, "#2a1c22", C.orange);
      TX(g, 76, 252, "SENSE B — factory", { "font-size": 14, "font-weight": 700, fill: C.orange });
      TX(g, 76, 274, "seed collocation: “manufacturing”", { "font-size": 13, fill: C.sub });
      var n1 = TX(g, 60, 330, "7,538 training contexts", { "font-size": 15, "font-weight": 700, fill: C.ink });
      var n2 = TX(g, 60, 354, "82 tagged A  (1%)", { "font-size": 14, fill: C.teal });
      var n3 = TX(g, 60, 376, "106 tagged B  (1%)", { "font-size": 14, fill: C.orange });
      var n4 = TX(g, 60, 398, "7,350 residual  (98%)", { "font-size": 14, fill: C.dim });
      /* scatter field: deterministic pseudo-random dots */
      var field = S("g", null, g);
      var dots = [], i, x, y, d, cx, cy;
      for (i = 0; i < 170; i++) {
        if (i < 12) { cx = 470; cy = 185; d = "A"; }
        else if (i < 26) { cx = 730; cy = 330; d = "B"; }
        else { cx = 0; cy = 0; d = "?"; }
        if (d === "?") { x = 340 + rnd() * 560; y = 120 + rnd() * 300; }
        else { x = cx - 55 + rnd() * 110; y = cy - 40 + rnd() * 80; }
        var col = d === "A" ? C.teal : d === "B" ? C.orange : "#3a4653";
        dots.push(S("circle", { cx: x, cy: y, r: d === "?" ? 3.2 : 4, fill: col, opacity: 0 }, field));
      }
      var q1 = TX(field, 380, 160, "?", { "font-size": 15, fill: C.dim, opacity: 0 });
      var q2 = TX(field, 620, 250, "?", { "font-size": 15, fill: C.dim, opacity: 0 });
      var q3 = TX(field, 840, 150, "?", { "font-size": 15, fill: C.dim, opacity: 0 });
      var q4 = TX(field, 560, 400, "?", { "font-size": 15, fill: C.dim, opacity: 0 });
      var ban = box(g, 340, 440, 560, 40, "#1a2430", C.slate);
      var bt = TX(g, 620, 465, "no tagged data beyond these two seeds", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      return {
        update: function (t) {
          var e1 = seg(t, 0.05, 0.2), e2 = seg(t, 0.3, 0.45), e3 = seg(t, 0.5, 0.75);
          for (i = 0; i < dots.length; i++) {
            var thr = (i / dots.length) * 0.6;
            dots[i].setAttribute("opacity", seg(t, thr, thr + 0.12) * 0.9);
          }
          q1.setAttribute("opacity", e1); q2.setAttribute("opacity", e1);
          q3.setAttribute("opacity", e2); q4.setAttribute("opacity", e2);
          n2.setAttribute("opacity", e1); n3.setAttribute("opacity", e1);
          n4.setAttribute("opacity", e3);
          ban.setAttribute("opacity", e3); bt.setAttribute("opacity", e3);
        }
      };
    });

  /* ============ scene 2 — the decision list: rank collocations by LogL ============ */
  step("Step 3a trains a decision list on the seeds: every candidate collocation gets a log-likelihood " +
       "ratio LogL measuring how purely it splits sense A from sense B. At classification time only the " +
       "single most predictive match fires — never a sum of all matching evidence, which sidesteps " +
       "non-independent evidence sources entirely.",
    "Decision rule: the top-ranked matching collocation decides the sense",
    function (g) {
      TX(g, 60, 128, "Initial decision list for “plant” (abbreviated) — ranked by LogL", { "font-size": 18, "font-weight": 700, fill: C.ink });
      var rows = [
        [8.10, "plant life", "A"], [7.58, "manufacturing plant", "B"],
        [7.39, "life (±2–10 words)", "A"], [7.20, "manufacturing (±2–10 words)", "B"],
        [6.27, "animal (±2–10 words)", "A"], [4.70, "equipment (±2–10 words)", "B"],
        [4.30, "assembly plant", "B"], [3.45, "microscopic plant", "A"]
      ];
      var bars = [], labs = [], vals = [], ys = 152, i, r;
      for (i = 0; i < rows.length; i++) {
        r = rows[i];
        var col = r[2] === "A" ? C.teal : C.orange;
        var y = ys + i * 34;
        labs.push(TX(g, 60, y + 15, r[1], { "font-size": 14, fill: C.sub, opacity: 0 }));
        bars.push(box(g, 320, y, 2, 22, r[2] === "A" ? "#14231d" : "#2a1c22", col));
        vals.push(TX(g, 0, y + 16, "", { "font-size": 13, "font-weight": 700, fill: col, opacity: 0 }));
        vals[i].setAttribute("data-w", String(60 + r[0] * 44));
        vals[i].setAttribute("data-v", r[0].toFixed(2));
        vals[i].setAttribute("data-s", r[2]);
      }
      var nb = box(g, 60, 436, 840, 46, "#1a2430", C.blue);
      var nt = TX(g, 480, 464, "classify by the ONE most predictive match — evidence need not be independent", { "font-size": 15, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
      return {
        update: function (t) {
          for (i = 0; i < rows.length; i++) {
            var e = seg(t, 0.06 + i * 0.09, 0.16 + i * 0.09);
            labs[i].setAttribute("opacity", e);
            var w = parseFloat(vals[i].getAttribute("data-w")) * e;
            bars[i].setAttribute("width", Math.max(2, w));
            vals[i].setAttribute("opacity", e > 0.95 ? 1 : 0);
            vals[i].setAttribute("x", 320 + Math.max(2, w) + 10);
            vals[i].textContent = vals[i].getAttribute("data-v") + " → " + vals[i].getAttribute("data-s");
          }
          var eb = seg(t, 0.85, 1);
          nb.setAttribute("opacity", eb); nt.setAttribute("opacity", eb);
        }
      };
    });

  /* ============ scene 3 — bootstrapping: seeds grow, residual shrinks ============ */
  step("Step 3b–3d: apply the list to everything, keep the high-confidence predictions (above a threshold), " +
       "and add them to the seed sets. Retrain, repeat. Each round typically leaves 85–98% of examples still " +
       "untagged, so only safe additions enter — and the seeds grow while the residual shrinks, until the " +
       "assignments stop changing (Step 4: convergence on a stable residual).",
    "Bootstrap loop · high-confidence examples become new seeds · stop at a stable residual",
    function (g) {
      var flow = [
        ["seed sets A, B", 60, C.teal], ["train decision list", 240, C.blue],
        ["tag above threshold", 460, C.orange], ["add to seeds", 680, C.teal]
      ];
      var fboxes = [], i;
      for (i = 0; i < flow.length; i++) {
        var wBox = flow[i][0].length * 8.6 + 28;
        fboxes.push(box(g, flow[i][1], 128, wBox, 44, "#1a2430", flow[i][2]));
        TX(g, flow[i][1] + wBox / 2, 155, flow[i][0], { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      }
      var a1 = arrowLine(g, 212, 150, 236, 150, C.slate);
      var a2 = arrowLine(g, 435, 150, 456, 150, C.slate);
      var a3 = arrowLine(g, 655, 150, 676, 150, C.slate);
      var lx = S("path", {
        d: "M 815 150 L 930 150 L 930 108 L 134 108 L 134 124", fill: "none",
        stroke: C.teal, "stroke-width": 2
      }, g);
      lx.__len = lx.getTotalLength();
      TX(g, 500, 100, "repeat (Step 3d)", { "font-size": 13, fill: C.teal });
      /* stacked bars: composition of the corpus over rounds (illustrative growth) */
      TX(g, 60, 226, "corpus composition per round (illustrative): tagged A + tagged B grow, “?” shrinks", { "font-size": 15, "font-weight": 700, fill: C.ink });
      var bx = 90, bw = 100, gap = 56, i2, rounds = [0.02, 0.14, 0.34, 0.58, 0.8];
      var segA = [], segB = [], segQ = [], baseY = 440, maxH = 130;
      for (i2 = 0; i2 < 5; i2++) {
        var tot = rounds[i2], h = maxH * (0.12 + 0.88 * tot);
        segQ.push(box(g, bx + i2 * (bw + gap), baseY - h, bw, h, "#232c37", C.line));
        segB.push(box(g, bx + i2 * (bw + gap), baseY - h * 0.45, bw, h * 0.45, "#2a1c22", C.orange));
        segA.push(box(g, bx + i2 * (bw + gap), baseY - h, bw, h * 0.55, "#14231d", C.teal));
        TX(g, bx + i2 * (bw + gap) + bw / 2, baseY + 22, i2 === 0 ? "seeds only" : "round " + i2, { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      }
      var legend = [["residual", "#232c37"], ["sense B", C.orange], ["sense A", C.teal]];
      var lgx = 830;
      for (i2 = 0; i2 < 3; i2++) {
        S("rect", { x: lgx, y: 252 + i2 * 26, width: 14, height: 14, fill: legend[i2][1], stroke: C.line }, g);
        TX(g, lgx + 22, 264 + i2 * 26, legend[i2][0], { "font-size": 13, fill: C.sub });
      }
      var stopB = box(g, 60, 252, 200, 60, "#14231d", C.teal);
      var stopT = TX(g, 160, 276, "Step 4: stop —", { "font-size": 14, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      var stopT2 = TX(g, 160, 298, "stable residual reached", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      return {
        update: function (t) {
          var ef = seg(t, 0.05, 0.3);
          for (i = 0; i < 4; i++) fboxes[i].setAttribute("opacity", seg(t, 0.05 + i * 0.06, 0.13 + i * 0.06));
          reveal(a1, seg(t, 0.1, 0.2)); reveal(a2, seg(t, 0.18, 0.28)); reveal(a3, seg(t, 0.26, 0.36));
          reveal(lx, seg(t, 0.34, 0.5));
          for (i2 = 0; i2 < 5; i2++) {
            var e = seg(t, 0.4 + i2 * 0.08, 0.5 + i2 * 0.08);
            var h = maxH * (0.12 + 0.88 * rounds[i2]) * e;
            segQ[i2].setAttribute("height", h); segQ[i2].setAttribute("y", baseY - h);
            segA[i2].setAttribute("height", h * 0.55); segA[i2].setAttribute("y", baseY - h);
            segB[i2].setAttribute("height", h * 0.45); segB[i2].setAttribute("y", baseY - h * 0.45);
          }
          var es = seg(t, 0.85, 1);
          stopB.setAttribute("opacity", es); stopT.setAttribute("opacity", es); stopT2.setAttribute("opacity", es);
        }
      };
    });

  /* ============ scene 4 — one sense per discourse ============ */
  step("Second regularity: within one document, a word keeps one sense. After each iteration, ambiguous " +
       "'?' instances are relabeled to their discourse's dominant sense — but only when the cumulative " +
       "LogL across the word's contexts beats a threshold θ(n) (≈2 instances: little signal; >4: can " +
       "override the list). Instances that disagree go back to the residual, never forced. Checked on " +
       "37,232 hand-tagged examples: 99.8% accurate where applied.",
    "One sense per discourse · cumulative LogL > θ(n) · disagreements return to the residual",
    function (g) {
      box(g, 60, 120, 330, 250, "#151b23", C.line);
      TX(g, 78, 148, "one discourse (document)", { "font-size": 15, "font-weight": 700, fill: C.ink });
      TX(g, 78, 170, "“plant” occurs 6 times here", { "font-size": 13, fill: C.dim });
      var chips = [], states = ["A", "A", "?", "?", "A", "?"], i;
      for (i = 0; i < 6; i++) {
        var y = 196 + i * 26;
        TX(g, 84, y + 13, "instance " + (i + 1), { "font-size": 13, fill: C.sub });
        chips.push({
          q: TX(g, 330, y + 14, "?", { "font-size": 16, "font-weight": 800, fill: C.dim }),
          a: TX(g, 330, y + 14, "A", { "font-size": 16, "font-weight": 800, fill: C.teal, opacity: 0 }),
          st: states[i]
        });
        if (states[i] === "A") { chips[i].q.setAttribute("opacity", 0); chips[i].a.setAttribute("opacity", 1); }
      }
      var dom = TX(g, 78, 358, "dominant sense of discourse: A", { "font-size": 13, fill: C.teal });
      box(g, 440, 120, 460, 128, "#1a2430", C.blue);
      TX(g, 458, 148, "when does smoothing fire?", { "font-size": 15, "font-weight": 700, fill: C.blue });
      TX(g, 458, 174, "sum LogL over ALL contexts of the word in this discourse", { "font-size": 13, fill: C.sub });
      TX(g, 458, 196, "n ≈ 2 instances → little signal;  n > 4 → may override the list", { "font-size": 13, fill: C.sub });
      TX(g, 458, 218, "conflict with the list → back to the residual, never forced", { "font-size": 13, fill: C.red });
      var st1 = box(g, 440, 268, 220, 84, "#14231d", C.teal);
      TX(g, 550, 300, "99.8%", { "font-size": 26, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      TX(g, 550, 326, "accuracy (avg)", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      var st2 = box(g, 680, 268, 220, 84, "#1a2430", C.slate);
      TX(g, 790, 300, "50.1%", { "font-size": 26, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
      TX(g, 790, 326, "applicability (avg)", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      var chk = TX(g, 440, 386, "validated on 37,232 hand-tagged examples (3 years of corpus)", { "font-size": 14, fill: C.sub });
      return {
        update: function (t) {
          var flip = [0.35, 0.5, 0.65];
          var fi = 0;
          for (i = 0; i < 6; i++) {
            if (chips[i].st === "?") {
              var e = seg(t, flip[fi], flip[fi] + 0.1); fi++;
              chips[i].q.setAttribute("opacity", 1 - e);
              chips[i].a.setAttribute("opacity", e);
            }
          }
          dom.setAttribute("opacity", seg(t, 0.2, 0.32));
          st1.setAttribute("opacity", seg(t, 0.75, 0.85));
          st2.setAttribute("opacity", seg(t, 0.8, 0.9));
          chk.setAttribute("opacity", seg(t, 0.85, 1));
        }
      };
    });

  /* ============ scene 5 — convergence, and the list you ship ============ */
  step("Iterate until the residual is stable, then apply the final list to new data. The original seeds " +
       "are displaced by broader collocations that partition the learned classes better — 'plant growth' " +
       "and 'car' now outrank 'life' and 'manufacturing'. Most examples carry several same-sense " +
       "collocations; the list resolves conflicts with its single best piece of evidence.",
    "Converged decision list · seeds displaced · applied to new text (Step 5)",
    function (g) {
      TX(g, 60, 128, "Final list for “plant” (abbreviated)", { "font-size": 16, "font-weight": 700, fill: C.ink });
      var rows = [[10.12, "plant growth", "A"], [9.68, "car (±k words)", "B"],
                  [9.54, "equipment (±k words)", "B"], [9.02, "plant species", "A"]];
      var els = [], i;
      for (i = 0; i < rows.length; i++) {
        var y = 146 + i * 30, col = rows[i][2] === "A" ? C.teal : C.orange;
        els.push(TX(g, 60, y + 14, rows[i][0].toFixed(2) + "   " + rows[i][1] + "  → " + rows[i][2],
          { "font-size": 14, "font-weight": 700, fill: col, opacity: 0 }));
      }
      els.push(TX(g, 60, 278, "original seeds ('life', 'manufacturing') displaced", { "font-size": 13, fill: C.dim, opacity: 0 }));
      var test = box(g, 60, 300, 400, 88, "#151b23", C.blue);
      TX(g, 76, 326, "test sentence:", { "font-size": 13, fill: C.dim });
      TX(g, 76, 350, "“… the loss of animal and plant species", { "font-size": 14, fill: C.ink });
      TX(g, 76, 372, "   through …”   →  “plant species” fires → A", { "font-size": 14, fill: C.teal });
      /* right: converged field */
      var field = S("g", null, g), dots = [], x, y2;
      for (i = 0; i < 150; i++) {
        var d;
        if (i < 55) { d = "A"; x = 640 - 90 + rnd() * 180; y2 = 190 - 60 + rnd() * 120; }
        else if (i < 105) { d = "B"; x = 780 - 90 + rnd() * 180; y2 = 330 - 60 + rnd() * 120; }
        else { d = "?"; x = 520 + rnd() * 380; y2 = 130 + rnd() * 280; }
        var col2 = d === "A" ? C.teal : d === "B" ? C.orange : "#3a4653";
        var dot = S("circle", { cx: x, cy: y2, r: d === "?" ? 3.2 : 3.6, fill: col2 }, field);
        dots.push({ n: dot, q: d === "?", t: 0.3 + rnd() * 0.55 });
      }
      TX(g, 640, 100, "converged tagging of the training corpus", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      var ban = TX(g, 260, 430, "stable residual → ship the classifier", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          for (i = 0; i < 5; i++) els[i].setAttribute("opacity", seg(t, 0.05 + i * 0.08, 0.14 + i * 0.08));
          var e = seg(t, 0.3, 0.85);
          for (i = 0; i < dots.length; i++) {
            var dd = dots[i];
            if (dd.q) dd.n.setAttribute("opacity", 1 - seg(t, dd.t, dd.t + 0.15) * 0.75);
          }
          test.setAttribute("opacity", seg(t, 0.4, 0.55));
          ban.setAttribute("opacity", seg(t, 0.8, 0.95));
        }
      };
    });

  /* ============ scene 6 — HEADLINE: unsupervised rivals supervised ============ */
  step("Headline result (AVG over four hard homographs, 460M-word corpus): bootstrapping with " +
       "post-hoc discourse smoothing reaches 96.5% — above the 96.1% of a supervised system trained on " +
       "hand-tagged data for the same words, and far above the two-words baseline (90.6%) or the " +
       "dictionary-only system (94.8%). Zero tagged training data required.",
    "AVG accuracy, four homographs · 96.5% unsupervised vs 96.1% supervised",
    function (g) {
      TX(g, 60, 132, "Accuracy — unsupervised bootstrapping vs the alternatives", { "font-size": 18, "font-weight": 700, fill: C.ink });
      var rows = [
        [96.5, "This method · each iter + OSPD", C.teal, "#14231d"],
        [96.1, "Supervised · hand-tagged", C.blue, "#182636"],
        [95.5, "Top collocations only", C.slate, "#1a2430"],
        [94.8, "Dictionary definitions", C.slate, "#1a2430"],
        [92.2, "Schütze · unsupervised", C.purple, "#241a30"],
        [90.6, "Two words baseline", C.dim, "#1a2430"]
      ];
      var bars = [], vals = [], labs = [], i;
      for (i = 0; i < rows.length; i++) {
        var y = 156 + i * 44;
        labs.push(TX(g, 60, y + 18, rows[i][1], { "font-size": 14, fill: C.sub, opacity: 0 }));
        bars.push(box(g, 330, y, 2, 26, rows[i][3], rows[i][2]));
        vals.push(TX(g, 0, y + 19, "", { "font-size": 16, "font-weight": 800, fill: rows[i][2], opacity: 0 }));
      }
      var wOf = function (v) { return (v - 88) / 12 * 520; };
      var ban = box(g, 60, 432, 840, 46, "#14231d", C.teal);
      var bt = TX(g, 480, 461, "0 tagged examples → 96.5% — matching, then beating hand-tagged supervision", { "font-size": 16, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      return {
        update: function (t) {
          for (i = 0; i < rows.length; i++) {
            var e = seg(t, 0.08 + i * 0.1, 0.2 + i * 0.1);
            labs[i].setAttribute("opacity", e);
            var w = wOf(rows[i][0]) * e;
            bars[i].setAttribute("width", Math.max(2, w));
            vals[i].setAttribute("opacity", e > 0.9 ? 1 : 0);
            vals[i].setAttribute("x", 330 + Math.max(2, w) + 12);
            vals[i].textContent = rows[i][0].toFixed(1) + "%";
          }
          var eb = seg(t, 0.82, 1);
          ban.setAttribute("opacity", eb); bt.setAttribute("opacity", eb);
        }
      };
    });

  var DUR = 2800, HOLD = 500; /* ms per step, pause between steps */

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Yarowsky 1995: unsupervised WSD rivals supervised methods", { "font-size": 23, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Two regularities — one sense per collocation, one sense per discourse — bootstrapped into a decision list.",
      { "font-size": 15, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 15, fill: C.dim });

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