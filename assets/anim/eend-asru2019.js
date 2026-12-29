/* osworld-neurips2024 — animated explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/matchnet-neurips2016.js.
 * Usage: <script src="assets/anim/osworld-neurips2024.js"></script>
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
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": defs[i].fs || 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < defs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  /* sequential fade-in for every opacity-0 element of a scene */
  function makeFader(a) {
    var n = a.length, stp = 0.9 / n;
    return function (t) {
      for (var i = 0; i < n; i++) a[i].setAttribute("opacity", clamp((t - i * stp) / 0.1, 0, 1));
    };
  }

  /* fade in every descendant of g that starts at opacity 0 */
  function fadeAll(g) {
    var list = [];
    (function walk(n) {
      if (n.getAttribute && n.getAttribute("opacity") === "0") list.push(n);
      var cs = n.childNodes || [];
      for (var i = 0; i < cs.length; i++) walk(cs[i]);
    })(g);
    return makeFader(list);
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function arrowFn(a) {
    return function (x1, y1, x2, y2, color, g) {
      var ang = Math.atan2(y2 - y1, x2 - x1);
      a.push(S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": 2, opacity: 0 }, g));
      a.push(S("path", {
        d: "M " + x2 + " " + y2 + " L " + (x2 - 10 * Math.cos(ang - 0.4)) + " " + (y2 - 10 * Math.sin(ang - 0.4)) +
           " L " + (x2 - 10 * Math.cos(ang + 0.4)) + " " + (y2 - 10 * Math.sin(ang + 0.4)) + " Z",
        fill: color, opacity: 0
      }, g));
    };
  }

  /* ============ scene 1 - the problem: clustering can't see overlaps ============ */
  step("Clustering diarization embeds each segment into ONE vector — a segment with two speakers matches neither voice, so overlaps are simply missed.",
        "Table 4 · DER breakdown on CALLHOME", function (g) {
      var a = [], arrow = arrowFn(a);
      var chain = ["MFCC", "SAD", "x-vector", "PLDA", "AHC"];
      for (var i = 0; i < chain.length; i++) {
        S("rect", { x: 40 + i * 118, y: 118, width: 104, height: 40, rx: 8, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
        TX(g, 92 + i * 118, 143, chain[i], { "font-size": 14, "text-anchor": "middle", fill: C.ink, opacity: 0 });
        if (i < chain.length - 1) arrow(144 + i * 118, 138, 158 + i * 118, 138, C.dim, g);
      }
      TX(g, 334, 182, "3 separately-trained models · none optimized for diarization errors", { "font-size": 12.5, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      var ty = 216, tw = 560;
      TX(g, 40, ty + 12, "Speaker 1", { "font-size": 12, fill: C.blue });
      S("rect", { x: 110, y: ty, width: tw, height: 22, rx: 4, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      S("rect", { x: 130, y: ty + 3, width: 150, height: 16, rx: 3, fill: C.blue, "fill-opacity": 0.75, opacity: 0 }, g);
      S("rect", { x: 420, y: ty + 3, width: 120, height: 16, rx: 3, fill: C.blue, "fill-opacity": 0.75, opacity: 0 }, g);
      TX(g, 40, ty + 48, "Speaker 2", { "font-size": 12, fill: C.orange });
      S("rect", { x: 110, y: ty + 36, width: tw, height: 22, rx: 4, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      S("rect", { x: 200, y: ty + 39, width: 130, height: 16, rx: 3, fill: C.orange, "fill-opacity": 0.75, opacity: 0 }, g);
      S("rect", { x: 420, y: ty + 39, width: 170, height: 16, rx: 3, fill: C.orange, "fill-opacity": 0.75, opacity: 0 }, g);
      S("rect", { x: 420, y: ty - 6, width: 170, height: 70, rx: 6, fill: C.red, "fill-opacity": 0.14, stroke: C.red, "stroke-opacity": 0.7, "stroke-dasharray": "5 4", opacity: 0 }, g);
      TX(g, 505, ty + 92, "OVERLAP: one segment → one embedding → matches neither voice", { "font-size": 12.5, "text-anchor": "middle", fill: C.red, opacity: 0 });
      arrow(505, ty + 74, 505, ty + 66, C.red, g);
      S("rect", { x: 700, y: 118, width: 220, height: 150, rx: 10, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 810, 144, "x-vector DER, CALLHOME", { "font-size": 13, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 810, 186, "11.53%", { "font-size": 32, "font-weight": 800, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 810, 214, "miss errors alone: 7.74%", { "font-size": 12.5, "text-anchor": "middle", fill: C.red, opacity: 0 });
      TX(g, 810, 236, "DER grows 19.78 → 25.96%", { "font-size": 12, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      TX(g, 810, 254, "as overlap rises (β: 5 → 2)", { "font-size": 12, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      S("rect", { x: 40, y: 350, width: 880, height: 44, rx: 8, fill: C.teal, "fill-opacity": 0.13, stroke: C.teal, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 480, 378, "The fix: one network trained to output who-speaks-when directly — overlaps included.", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      TX(g, 480, 424, "Clustering assumes one speaker per segment; real conversations overlap 13–34% of the time.", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 2 - reformulation: EEND ============ */
  step("EEND reframes diarization as one decision: predict per-frame, per-speaker activity posteriors straight from the mixture — no embeddings, no clustering.",
        "Eq. 1 · Eq. 15", function (g) {
      var a = [], arrow = arrowFn(a);
      S("rect", { x: 40, y: 150, width: 150, height: 84, rx: 10, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 115, 184, "Log-Mel", { "font-size": 15, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 115, 206, "mixture audio", { "font-size": 11.5, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      arrow(190, 192, 240, 192, C.dim, g);
      S("rect", { x: 240, y: 130, width: 250, height: 124, rx: 12, fill: C.blue, "fill-opacity": 0.12, stroke: C.blue, "stroke-opacity": 0.6, opacity: 0 }, g);
      TX(g, 365, 172, "EEND network", { "font-size": 17, "font-weight": 800, "text-anchor": "middle", fill: C.blue, opacity: 0 });
      TX(g, 365, 198, "this paper: self-attention", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 365, 220, "(before: 5-layer BLSTM)", { "font-size": 12.5, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      arrow(490, 192, 540, 192, C.dim, g);
      S("rect", { x: 540, y: 118, width: 380, height: 148, rx: 10, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 560, 144, "Per-speaker activity, every 100 ms", { "font-size": 12, fill: C.dim, opacity: 0 });
      TX(g, 560, 178, "Spk 1", { "font-size": 12, fill: C.teal });
      S("rect", { x: 616, y: 164, width: 288, height: 18, rx: 4, fill: "#0e1217", stroke: C.line, opacity: 0 }, g);
      S("rect", { x: 626, y: 167, width: 110, height: 12, rx: 3, fill: C.teal, "fill-opacity": 0.8, opacity: 0 }, g);
      S("rect", { x: 790, y: 167, width: 100, height: 12, rx: 3, fill: C.teal, "fill-opacity": 0.8, opacity: 0 }, g);
      TX(g, 560, 224, "Spk 2", { "font-size": 12, fill: C.orange });
      S("rect", { x: 616, y: 210, width: 288, height: 18, rx: 4, fill: "#0e1217", stroke: C.line, opacity: 0 }, g);
      S("rect", { x: 700, y: 213, width: 120, height: 12, rx: 3, fill: C.orange, "fill-opacity": 0.8, opacity: 0 }, g);
      S("rect", { x: 790, y: 213, width: 100, height: 12, rx: 3, fill: C.orange, "fill-opacity": 0.8, opacity: 0 }, g);
      S("rect", { x: 790, y: 160, width: 100, height: 72, rx: 5, fill: C.purple, "fill-opacity": 0.16, stroke: C.purple, "stroke-opacity": 0.7, opacity: 0 }, g);
      TX(g, 840, 254, "overlap = both ON", { "font-size": 11.5, "text-anchor": "middle", fill: C.purple, opacity: 0 });
      S("rect", { x: 40, y: 300, width: 880, height: 46, rx: 8, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 480, 330, "Ŷ = argmax P(Y | X)      ·      zₜ = σ(Ē W₃ + b₃): one value per speaker", { "font-size": 16, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 480, 384, "Output columns are interchangeable — the net may call Alice “speaker 1”. Training must not care.", { "font-size": 13, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 480, 410, "→ the permutation-free loss (scene 5).", { "font-size": 13, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 3 - architecture ============ */
  step("SA-EEND: two self-attention encoder blocks with 4 heads each — every frame attends to every other frame across the whole recording.",
        "Figure 2 · P=2 · D=256 · H=4 · d_ff=1024", function (g) {
      var a = [], arrow = arrowFn(a);
      S("rect", { x: 40, y: 180, width: 120, height: 60, rx: 10, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 100, 205, "Log-Mel", { "font-size": 13.5, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 100, 224, "345-d / 100 ms", { "font-size": 10.5, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      arrow(160, 210, 196, 210, C.dim, g);
      S("rect", { x: 196, y: 180, width: 96, height: 60, rx: 10, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 244, 205, "Linear", { "font-size": 13.5, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 244, 224, "D = 256", { "font-size": 10.5, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      arrow(292, 210, 328, 210, C.dim, g);
      for (var b = 0; b < 2; b++) {
        S("rect", { x: 328 + b * 170, y: 150, width: 154, height: 120, rx: 10, fill: C.blue, "fill-opacity": 0.1, stroke: C.blue, "stroke-opacity": 0.55, opacity: 0 }, g);
        TX(g, 405 + b * 170, 176, "Encoder " + (b + 1), { "font-size": 13.5, "font-weight": 700, "text-anchor": "middle", fill: C.blue, opacity: 0 });
        TX(g, 405 + b * 170, 200, "LayerNorm", { "font-size": 11.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
        TX(g, 405 + b * 170, 220, "4-head self-attn", { "font-size": 11.5, "text-anchor": "middle", fill: C.ink, opacity: 0 });
        TX(g, 405 + b * 170, 240, "+ residual · LayerNorm", { "font-size": 10.5, "text-anchor": "middle", fill: C.dim, opacity: 0 });
        TX(g, 405 + b * 170, 258, "FF (1024) + residual", { "font-size": 10.5, "text-anchor": "middle", fill: C.dim, opacity: 0 });
        if (b === 0) arrow(482, 210, 498, 210, C.dim, g);
      }
      arrow(668, 210, 704, 210, C.dim, g);
      S("rect", { x: 704, y: 180, width: 118, height: 60, rx: 10, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 763, 203, "LN + Linear", { "font-size": 12.5, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 763, 224, "+ Sigmoid", { "font-size": 12.5, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      arrow(822, 210, 856, 210, C.dim, g);
      TX(g, 900, 200, "z_t", { "font-size": 15, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      TX(g, 900, 222, "C = 2", { "font-size": 11, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      S("rect", { x: 40, y: 300, width: 430, height: 74, rx: 10, fill: "#151c24", stroke: C.orange, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 60, 328, "No positional encoding — on purpose", { "font-size": 13.5, "font-weight": 700, fill: C.orange, opacity: 0 });
      TX(g, 60, 350, "Speaker identity lives in voice quality, not frame order;", { "font-size": 12, fill: C.sub, opacity: 0 });
      TX(g, 60, 368, "dropping position keeps the model permutation-friendly.", { "font-size": 12, fill: C.sub, opacity: 0 });
      S("rect", { x: 490, y: 300, width: 430, height: 74, rx: 10, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 510, 328, "Why global attention?", { "font-size": 13.5, "font-weight": 700, fill: C.teal, opacity: 0 });
      TX(g, 510, 350, "A frame in minute 1 attends directly to the same speaker's", { "font-size": 12, fill: C.sub, opacity: 0 });
      TX(g, 510, 368, "frames in minute 10 — the BLSTM could only do this weakly.", { "font-size": 12, fill: C.sub, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 4 - what attention heads see ============ */
  step("Inside the network: heads 1–2 build vertical stripes — every frame of a speaker attends to all frames of that speaker. Heads 3–4 are near-diagonal: speech detectors.",
        "Figure 3 · CALLHOME recording “iagk” · 2nd encoder block", function (g) {
      var panels = [
        { t: "Head 1", kind: "v", c: C.blue }, { t: "Head 2", kind: "v", c: C.teal },
        { t: "Head 3", kind: "d", c: C.purple }, { t: "Head 4", kind: "d", c: C.orange }
      ];
      for (var p = 0; p < 4; p++) {
        var px = 60 + p * 220, py = 160, n = 10, cell = 17;
        TX(g, px + n * cell / 2, py - 34, panels[p].t, { "font-size": 13, "text-anchor": "middle", fill: C.ink, opacity: 0 });
        for (var i = 0; i < n; i++) {
          for (var j = 0; j < n; j++) {
            var on = panels[p].kind === "v"
              ? ((j >= 2 && j <= 4 && i < 5) || (j >= 6 && i >= 5))
              : (Math.abs(i - j) <= 0);
            S("rect", {
              x: px + j * cell, y: py + i * cell, width: cell - 1.5, height: cell - 1.5,
              fill: on ? panels[p].c : "#151c24", "fill-opacity": on ? 0.75 : 1, opacity: 0
            }, g);
          }
        }
        TX(g, px - 8, py + n * cell / 2 + 4, "Query", { "font-size": 10, fill: C.dim, "text-anchor": "middle", transform: "rotate(-90 " + (px - 8) + " " + (py + n * cell / 2) + ")" });
        TX(g, px + n * cell / 2, py + n * cell + 16, "Key", { "font-size": 10, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      }
      TX(g, 40, 396, "Vertical stripes = global speaker characteristics (attend to one voice everywhere).", { "font-size": 13, fill: C.blue, opacity: 0 });
      TX(g, 40, 420, "Near-diagonal = local speech/non-speech detection. The heads specialize by task.", { "font-size": 13, fill: C.purple, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 5 - permutation-free training ============ */
  step("Speaker labels are arbitrary, so training takes the minimum BCE over ALL permutations of the reference labels — any consistent naming scores zero penalty.",
        "Eq. 16 · J_PF = (1/TC) · min over φ of Σ BCE(l_t^φ, z_t)", function (g) {
      var a = [], arrow = arrowFn(a);
      S("rect", { x: 60, y: 130, width: 380, height: 96, rx: 10, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 80, 156, "Network outputs", { "font-size": 12, fill: C.dim, opacity: 0 });
      S("rect", { x: 80, y: 168, width: 340, height: 16, rx: 3, fill: C.teal, "fill-opacity": 0.8, opacity: 0 }, g);
      S("rect", { x: 250, y: 192, width: 170, height: 16, rx: 3, fill: C.orange, "fill-opacity": 0.8, opacity: 0 }, g);
      TX(g, 460, 182, "z", { "font-size": 13, fill: C.teal, opacity: 0 });
      S("rect", { x: 520, y: 118, width: 380, height: 60, rx: 10, fill: "#151c24", stroke: C.blue, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 540, 142, "Permutation 1:  label1 = top voice", { "font-size": 12.5, fill: C.blue, opacity: 0 });
      TX(g, 540, 164, "BCE(l¹, z)", { "font-size": 12, fill: C.sub, opacity: 0 });
      S("rect", { x: 520, y: 190, width: 380, height: 60, rx: 10, fill: "#151c24", stroke: C.purple, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 540, 214, "Permutation 2:  label1 = bottom voice", { "font-size": 12.5, fill: C.purple, opacity: 0 });
      TX(g, 540, 236, "BCE(l², z)", { "font-size": 12, fill: C.sub, opacity: 0 });
      arrow(470, 178, 516, 150, C.dim, g);
      arrow(470, 186, 516, 218, C.dim, g);
      S("rect", { x: 520, y: 272, width: 380, height: 54, rx: 10, fill: C.teal, "fill-opacity": 0.12, stroke: C.teal, "stroke-opacity": 0.6, opacity: 0 }, g);
      TX(g, 710, 305, "take the MINIMUM → loss", { "font-size": 14.5, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      arrow(710, 178, 700, 268, C.dim, g);
      arrow(710, 250, 716, 268, C.dim, g);
      S("rect", { x: 60, y: 268, width: 400, height: 118, rx: 10, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 80, 296, "Without it: cross-entropy punishes the net", { "font-size": 12.5, fill: C.red, opacity: 0 });
      TX(g, 80, 318, "for calling Alice “speaker 2” — a naming it is", { "font-size": 12, fill: C.sub, opacity: 0 });
      TX(g, 80, 336, "free to choose. With it, both namings are", { "font-size": 12, fill: C.sub, opacity: 0 });
      TX(g, 80, 354, "valid and the consistent one wins.  (From source", { "font-size": 12, fill: C.dim, opacity: 0 });
      TX(g, 80, 372, "separation, applied to label sequences.)", { "font-size": 12, fill: C.dim, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 6 - headline results ============ */
  step("Result: self-attention cuts DER ~35% vs the BLSTM on simulated speech, and adapted SA-EEND is the first EEND to beat clustering on real data — 10.76% vs 11.53% on CALLHOME.",
        "Tables 2–3 · DER %, 250 ms collar, overlaps counted", function (g) {
      function bars(x0, title, rows, maxv) {
        S("rect", { x: x0, y: 120, width: 420, height: 250, rx: 10, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
        TX(g, x0 + 210, 148, title, { "font-size": 13.5, "font-weight": 700, "text-anchor": "middle", fill: C.sub, opacity: 0 });
        var bw = 74, gap = 34, bx = x0 + 56;
        for (var i = 0; i < rows.length; i++) {
          var h = rows[i][1] / maxv * 158;
          S("rect", { x: bx + i * (bw + gap), y: 330 - h, width: bw, height: h, rx: 5, fill: rows[i][2], "fill-opacity": 0.85, opacity: 0 }, g);
          TX(g, bx + i * (bw + gap) + bw / 2, 322 - h, rows[i][1].toFixed(2), { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: rows[i][2] === C.grey ? C.sub : rows[i][2], opacity: 0 });
          var words = rows[i][0].split("\n");
          for (var w = 0; w < words.length; w++) {
            TX(g, bx + i * (bw + gap) + bw / 2, 350 + w * 15, words[w], { "font-size": 11, "text-anchor": "middle", fill: C.sub, opacity: 0 });
          }
        }
      }
      bars(40, "Simulated mixtures, β = 2 (34% overlap)", [
        ["x-vector\nclustering", 28.77, C.grey], ["BLSTM\nEEND", 12.28, C.blue], ["SA-EEND", 7.91, C.teal]
      ], 32);
      bars(500, "CALLHOME (real, 13% overlap)", [
        ["SA-EEND\nno adapt.", 12.66, C.grey], ["x-vector\nclustering", 11.53, C.grey], ["SA-EEND\nadapted", 10.76, C.teal]
      ], 16);
      S("rect", { x: 40, y: 392, width: 880, height: 46, rx: 8, fill: C.teal, "fill-opacity": 0.13, stroke: C.teal, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 480, 421, "100k simulated + 26k real mixtures · P=2, D=256, H=4 · adaptation on 155 CALLHOME recordings", { "font-size": 13.5, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      TX(g, 480, 468, "Code: github.com/hitachi-speech/EEND", { "font-size": 12, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      return { update: fadeAll(g) };
    });  /* ============ machine ============ */
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el && el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.background = C.bg;
    root.style.borderRadius = "14px";
    root.style.overflow = "hidden";
    if (el) el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block" }, root);
    TX(svg, 40, 54, "End-to-End Neural Speaker Diarization with Self-attention", { "font-size": 18, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Yusuke Fujita, Naoyuki Kanda, Shota Horiguchi, et al. · Hitachi / JHU · ASRU 2019", { "font-size": 17, fill: C.sub });

    var scenes = STEPS.map(function (s) {
      var g = S("g", {}, svg);
      var built = s.build(g);
      g.setAttribute("opacity", 0);
      return { g: g, s: s, built: built };
    });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, STEPS[0].footer, { "font-size": 16, fill: C.dim });

    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    bar.setAttribute("style", "display:flex;align-items:center;gap:10px;padding:10px 14px;background:#0a0e12;border-top:1px solid " + C.line + ";font:14px system-ui,sans-serif;color:" + C.sub);
    function btn(txt, fn) {
      var b = document.createElement("button");
      b.textContent = txt;
      b.setAttribute("style", "background:" + C.grey + ";color:" + C.ink + ";border:0;border-radius:8px;padding:6px 14px;font:600 13px system-ui,sans-serif;cursor:pointer");
      b.onclick = fn;
      return b;
    }
    var bPlay = btn("Play", function () { playing = !playing; bPlay.textContent = playing ? "Pause" : "Play"; });
    var bPrev = btn("Prev", function () { go(idx - 1); });
    var bNext = btn("Next", function () { go(idx + 1); });
    var capTx = document.createElement("div");
    capTx.setAttribute("style", "flex:1;min-width:0;font-size:12.5px;line-height:1.35;max-height:3.9em;overflow:auto");
    var indTx = document.createElement("div");
    indTx.setAttribute("style", "font-variant-numeric:tabular-nums;white-space:nowrap");
    bar.appendChild(bPrev); bar.appendChild(bPlay); bar.appendChild(bNext); bar.appendChild(capTx); bar.appendChild(indTx);
    root.appendChild(bar);

    var idx = 0, t = 0, playing = false, last = null, raf = null;
    function go(i) {
      idx = clamp(i, 0, scenes.length - 1);
      t = 0;
      render(1);
    }
    function render(p) {
      for (var i = 0; i < scenes.length; i++) {
        var sc = scenes[i];
        var on = i === idx;
        sc.g.setAttribute("opacity", on ? 1 : 0);
        if (on) {
          if (sc.built && sc.built.update) sc.built.update(p);
          capTx.textContent = sc.s.caption;
          footerTx.textContent = sc.s.footer;
          indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
        }
      }
    }
    function tick(ts) {
      raf = null;
      if (last == null) last = ts;
      var dt = ts - last; last = ts;
      if (playing) {
        t += dt;
        if (t >= DUR + HOLD) {
          if (idx < scenes.length - 1) { idx++; t = 0; }
          else { t = DUR; playing = false; bPlay.textContent = "Play"; }
        }
      }
      render(clamp(t / DUR, 0, 1));
      if (playing) raf = requestAnimationFrame(tick);
    }
    function play() {
      if (raf == null) { last = null; raf = requestAnimationFrame(tick); }
    }
    bPlay.onclick = function () {
      playing = !playing;
      bPlay.textContent = playing ? "Pause" : "Play";
      if (playing) play();
    };

    var m = location.search.match(/[?&]step=(\d+)/);
    if (m) { idx = clamp(parseInt(m[1], 10) - 1, 0, scenes.length - 1); t = 0; }
    render(1);

    el._pwaDestroy = function () {
      if (raf != null) cancelAnimationFrame(raf);
      raf = null;
      if (el.firstChild) el.removeChild(el.firstChild);
      el._pwaDestroy = null;
    };
  }

  window.PaperAnim = { mount: mount };
})();