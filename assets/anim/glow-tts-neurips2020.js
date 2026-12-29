/* glow-tts-neurips2020 — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/glow-tts-neurips2020.js"></script>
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
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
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
  function step(caption, footer, build) {
    STEPS.push({ caption: caption, footer: footer, build: build });
  }

  /* ============ scene 1 — attention's two diseases vs computed alignment ============ */
  step("Step 1 — Tacotron 2 learns attention per frame: sequential, and on long text it repeats or skips words. Glow-TTS instead COMPUTES the alignment — and CER stays flat where Tacotron 2 climbs.",
    "attention drifts past ~260 chars — computed alignment stays flat past 800",
    function (g) {
      var i, a = [], arcs = [], pb = [];
      a.push(TX(g, 60, 118, "Tacotron 2: at every frame, attention chooses where to look", { "font-size": 15, fill: C.sub, opacity: 0 }));
      for (i = 0; i < 12; i++) a.push(S("rect", { x: 60 + i * 30, y: 140, width: 24, height: 20, rx: 4, fill: C.grey, "fill-opacity": 0.55, opacity: 0 }, g));
      a.push(TX(g, 60, 296, "mel frames — generated one at a time, rightward \u2192", { "font-size": 12, fill: C.dim, opacity: 0 }));
      var toks = ["the", "cat", "sat", "on", "mat"];
      for (i = 0; i < 5; i++) {
        var dimTok = i === 4;
        a.push(S("rect", { x: 60 + i * 70, y: 240, width: 60, height: 34, rx: 8, fill: dimTok ? "rgba(61,73,86,0.3)" : "rgba(90,167,240,0.10)", stroke: dimTok ? C.grey : C.blue, "stroke-width": 1.1, opacity: 0 }, g));
        a.push(TX(g, 90 + i * 70, 263, toks[i], { "font-size": 15, fill: dimTok ? C.dim : C.blue, "text-anchor": "middle", "font-weight": 700, opacity: 0 }));
      }
      /* one good arc, one repeat (backwards), one skip (never reaches "mat") */
      arcs.push(S("path", { d: "M 132 162 Q 146 205 160 236", stroke: C.blue, "stroke-width": 1.6, fill: "none", opacity: 0 }, g));
      arcs.push(S("path", { d: "M 252 162 Q 170 212 94 236", stroke: C.red, "stroke-width": 1.6, fill: "none", opacity: 0 }, g));
      arcs.push(S("path", { d: "M 372 162 Q 412 200 428 232", stroke: C.red, "stroke-width": 1.6, fill: "none", "stroke-dasharray": "5 4", opacity: 0 }, g));
      arcs.push(TX(g, 196, 206, "repeat: attention goes back", { "font-size": 12, fill: C.red, opacity: 0 }));
      arcs.push(TX(g, 250, 232, 'skip: "mat" never read', { "font-size": 12, fill: C.red, opacity: 0 }));
      /* panel B — CER vs length */
      pb.push(TX(g, 520, 118, "resynthesized CER vs text length (Figure 3b)", { "font-size": 15, fill: C.sub, opacity: 0 }));
      pb.push(S("line", { x1: 560, y1: 300, x2: 890, y2: 300, stroke: C.line, "stroke-width": 1.2, opacity: 0 }, g));
      pb.push(S("line", { x1: 560, y1: 140, x2: 560, y2: 300, stroke: C.line, "stroke-width": 1.2, opacity: 0 }, g));
      pb.push(S("path", { d: "M 560 292 C 650 288, 700 260, 745 200 C 780 160, 830 148, 890 146", stroke: C.red, "stroke-width": 2.2, fill: "none", opacity: 0 }, g));
      pb.push(S("path", { d: "M 560 290 L 890 286", stroke: C.teal, "stroke-width": 2.2, fill: "none", opacity: 0 }, g));
      pb.push(S("line", { x1: 655, y1: 140, x2: 655, y2: 300, stroke: C.red, "stroke-width": 1, "stroke-dasharray": "4 4", opacity: 0 }, g));
      pb.push(TX(g, 655, 132, "~260", { "font-size": 12, fill: C.red, "text-anchor": "middle", opacity: 0 }));
      pb.push(TX(g, 700, 186, "Tacotron 2 climbs", { "font-size": 12, fill: C.red, opacity: 0 }));
      pb.push(TX(g, 700, 272, "Glow-TTS stays flat", { "font-size": 12, fill: C.teal, opacity: 0 }));
      pb.push(TX(g, 725, 322, "text length (characters)", { "font-size": 12, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      a.push(S("rect", { x: 60, y: 344, width: 840, height: 52, rx: 10, fill: "rgba(45,212,167,0.07)", stroke: C.teal, "stroke-width": 1.1, opacity: 0 }, g));
      a.push(TX(g, 80, 366, "Glow-TTS: MAS computes the best monotonic alignment by dynamic programming \u2014 training only.", { "font-size": 15, fill: C.teal, opacity: 0 }));
      a.push(TX(g, 80, 388, "Inference has no search: durations expand the prior, the flow writes the whole mel in one parallel pass.", { "font-size": 14, fill: C.sub, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.red, label: "chars: Tacotron 2 CER climbs" },
        { x: 480, c: C.teal, label: "chars: Glow-TTS still flat" },
        { x: 760, c: C.blue, label: "MAS search cost (DP)" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.02) / 0.1, 0, 1));
          for (i = 0; i < arcs.length; i++) arcs[i].setAttribute("opacity", clamp((t - 0.35 - i * 0.05) / 0.1, 0, 1));
          for (i = 0; i < pb.length; i++) pb[i].setAttribute("opacity", clamp((t - 0.12 - i * 0.03) / 0.1, 0, 1));
          cnt.set(t > 0.9 ? ["~260", "800+", "T\u00d7T"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 2 — MAS dynamic-programming grid (toy, verified numbers) ============ */
  step("Step 2 — Monotonic Alignment Search: Q[i][j] = best log-likelihood aligning phonemes 1..i to frames 1..j. Two predecessors only \u2014 the teal path is A* = [1,1,2,3,3], durations [2,1,2].",
    "MAS: shortest path on a phoneme\u00d7frame grid — training only, on CPU",
    function (g) {
      var i, j, a = [], cells = [], arrows = [];
      var Q = [
        ["-0.5", "-0.9", "-3.9", "-7.5", "-11.5"],
        ["\u2014", "-3.7", "-1.5", "-4.6", "-7.9"],
        ["\u2014", "\u2014", "-7.2", "-2.2", "-2.7"]
      ];
      var path = [[0, 0], [0, 1], [1, 2], [2, 3], [2, 4]]; /* (i,j) 0-based */
      function onPath(i, j) { for (var k = 0; k < path.length; k++) if (path[k][0] === i && path[k][1] === j) return true; return false; }
      a.push(TX(g, 60, 114, "MAS toy: 3 phonemes \u00d7 5 mel frames \u2014 cell = Q[i][j]", { "font-size": 15, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 60, 140, "Q[i][j] = max(Q[i-1][j-1], Q[i][j-1]) + log N(z_j; \u03bc_i, \u03c3_i)", { "font-size": 14, fill: C.orange, opacity: 0 }));
      for (j = 0; j < 5; j++) a.push(TX(g, 289 + j * 122, 168, "z" + (j + 1), { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      var rows = ["N(\u03bc1, 1)", "N(\u03bc2, 1)", "N(\u03bc3, 1)"];
      for (i = 0; i < 3; i++) a.push(TX(g, 218, 196 + i * 56, rows[i], { "font-size": 13, fill: C.sub, "text-anchor": "end", opacity: 0 }));
      for (i = 0; i < 3; i++) {
        for (j = 0; j < 5; j++) {
          var hot = onPath(i, j);
          cells.push(S("rect", { x: 230 + j * 122, y: 178 + i * 56, width: 118, height: 46, rx: 7, fill: hot ? "rgba(45,212,167,0.16)" : "rgba(61,73,86,0.22)", stroke: hot ? C.teal : C.line, "stroke-width": hot ? 1.6 : 1, opacity: 0 }, g));
          cells.push(TX(g, 289 + j * 122, 208 + i * 56, Q[i][j], { "font-size": 15, fill: hot ? C.teal : (Q[i][j] === "\u2014" ? C.dim : C.ink), "text-anchor": "middle", "font-weight": hot ? 800 : 400, opacity: 0 }));
        }
      }
      var ctr = [[289, 201], [411, 201], [533, 257], [655, 313], [777, 313]];
      for (i = 0; i < 4; i++) {
        arrows.push(S("line", { x1: ctr[i][0] + 26, y1: ctr[i][1] + 12, x2: ctr[i + 1][0] - 26, y2: ctr[i + 1][1] - 12, stroke: C.teal, "stroke-width": 2.4, opacity: 0 }, g));
      }
      arrows.push(TX(g, 812, 201, "A*", { "font-size": 16, fill: C.teal, "font-weight": 800, opacity: 0 }));
      a.push(TX(g, 60, 372, "A* = [1, 1, 2, 3, 3]   \u2192   durations d = [2, 1, 2]   \u00b7   Q_final = -2.7", { "font-size": 16, fill: C.teal, "font-weight": 700, opacity: 0 }));
      a.push(TX(g, 60, 398, "two predecessors only: Q[i-1][j-1] (start phoneme i) or Q[i][j-1] (continue) \u2014 monotone + surjective", { "font-size": 13, fill: C.dim, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.orange, label: "MAS cost per training iter" },
        { x: 480, c: C.teal, label: "of training time" },
        { x: 760, c: C.blue, label: "search cost \u2014 CPU, train only" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.025) / 0.1, 0, 1));
          for (i = 0; i < cells.length; i++) cells[i].setAttribute("opacity", clamp((t - 0.1 - Math.floor(i / 2) * 0.045 - (i % 2) * 0.012) / 0.08, 0, 1));
          for (i = 0; i < arrows.length; i++) arrows[i].setAttribute("opacity", clamp((t - 0.75 - i * 0.03) / 0.08, 0, 1));
          cnt.set(t > 0.9 ? ["<20 ms", "<2%", "O(T\u00d7T)"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 3 — encoder: prior + duration predictor ============ */
  step("Step 3 — The encoder gives every phoneme a Gaussian prior N(\u03bc\u1d62, \u03c3\u1d62) with \u03c3 fixed to 1; a stop-gradiented duration MLP learns to imitate MAS's durations at inference time.",
    "encoder \u2192 per-phoneme Gaussians + duration predictor (stop-grad)",
    function (g) {
      var i, a = [];
      a.push(TX(g, 60, 114, "Encoder: text \u2192 per-phoneme Gaussian prior (and durations at inference)", { "font-size": 15, fill: C.sub, opacity: 0 }));
      var ph = ["hh", "\u0259", "l", "ow"];
      for (i = 0; i < 4; i++) {
        a.push(S("rect", { x: 60 + i * 52, y: 190, width: 46, height: 38, rx: 8, fill: "rgba(90,167,240,0.12)", stroke: C.blue, "stroke-width": 1.2, opacity: 0 }, g));
        a.push(TX(g, 83 + i * 52, 215, ph[i], { "font-size": 15, fill: C.blue, "text-anchor": "middle", "font-weight": 700, opacity: 0 }));
      }
      a.push(S("path", { d: "M 272 209 L 292 209 L 292 201 L 306 209 L 292 217 L 292 209 Z", fill: C.grey, opacity: 0 }, g));
      a.push(S("rect", { x: 310, y: 176, width: 140, height: 66, rx: 10, fill: "rgba(245,166,35,0.08)", stroke: C.orange, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 380, 202, "pre-net", { "font-size": 15, fill: C.orange, "text-anchor": "middle", "font-weight": 700, opacity: 0 }));
      a.push(TX(g, 380, 224, "3 conv \u00b7 192 \u00b7 k5", { "font-size": 12, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      a.push(S("path", { d: "M 450 209 L 470 209 L 470 201 L 484 209 L 470 217 L 470 209 Z", fill: C.grey, opacity: 0 }, g));
      a.push(S("rect", { x: 488, y: 166, width: 180, height: 86, rx: 10, fill: "rgba(90,167,240,0.08)", stroke: C.blue, "stroke-width": 1.3, opacity: 0 }, g));
      a.push(TX(g, 578, 198, "6 Transformer blocks", { "font-size": 15, fill: C.blue, "text-anchor": "middle", "font-weight": 700, opacity: 0 }));
      a.push(TX(g, 578, 222, "2 heads \u00b7 192 \u00b7 rel-pos", { "font-size": 12, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 578, 242, "dropout 0.1", { "font-size": 12, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      a.push(S("path", { d: "M 668 196 L 688 196 L 688 188 L 702 196 L 688 204 L 688 196 Z", fill: C.grey, opacity: 0 }, g));
      a.push(S("path", { d: "M 668 224 L 688 224 L 688 216 L 702 224 L 688 232 L 688 224 Z", fill: C.grey, opacity: 0 }, g));
      a.push(S("rect", { x: 706, y: 168, width: 190, height: 56, rx: 10, fill: "rgba(45,212,167,0.10)", stroke: C.teal, "stroke-width": 1.4, opacity: 0 }, g));
      a.push(TX(g, 801, 192, "prior head", { "font-size": 15, fill: C.teal, "text-anchor": "middle", "font-weight": 800, opacity: 0 }));
      a.push(TX(g, 801, 212, "(\u03bc\u1d62, \u03c3\u1d62 = 1)", { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      a.push(S("rect", { x: 706, y: 240, width: 190, height: 56, rx: 10, fill: "rgba(245,166,35,0.10)", stroke: C.orange, "stroke-width": 1.4, opacity: 0 }, g));
      a.push(TX(g, 801, 264, "duration MLP", { "font-size": 15, fill: C.orange, "text-anchor": "middle", "font-weight": 800, opacity: 0 }));
      a.push(TX(g, 801, 284, "d\u0302 = MLP(sg[h]) \u00b7 MSE", { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 60, 344, "at inference: d\u0302 expands each N(\u03bc\u1d62, 1) to its frames \u2014 the alignment MAS found, imitated, no search", { "font-size": 15, fill: C.teal, opacity: 0 }));
      a.push(TX(g, 60, 374, "stop-gradient keeps the duration loss from dragging the encoder's hidden states", { "font-size": 13, fill: C.dim, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.blue, label: "Transformer blocks" },
        { x: 480, c: C.purple, label: "total parameters" },
        { x: 760, c: C.teal, label: "prior \u03c3 (constant)" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.028) / 0.1, 0, 1));
          cnt.set(t > 0.9 ? ["6", "28.6M", "1"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 4 — the invertible flow decoder ============ */
  step("Step 4 — The decoder is an invertible flow: squeeze (80\u2192160 ch, half the time), then 12 blocks of ActNorm \u2192 grouped 1\u00d71 conv (40 groups) \u2192 affine coupling. Every op is reversible.",
    "flow decoder: squeeze + 12 invertible blocks — cheap exact Jacobian",
    function (g) {
      var i, a = [];
      a.push(TX(g, 60, 114, "Decoder: an invertible flow \u2014 every op reversible with a cheap, exact Jacobian", { "font-size": 15, fill: C.sub, opacity: 0 }));
      a.push(S("rect", { x: 60, y: 150, width: 80, height: 130, rx: 8, fill: "rgba(245,166,35,0.16)", stroke: C.orange, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 100, 300, "x: mel", { "font-size": 13, fill: C.orange, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 100, 318, "80 ch \u00d7 T", { "font-size": 12, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      a.push(S("path", { d: "M 140 215 L 160 215 L 160 207 L 174 215 L 160 223 L 160 215 Z", fill: C.grey, opacity: 0 }, g));
      a.push(S("rect", { x: 178, y: 185, width: 124, height: 60, rx: 10, fill: "rgba(90,167,240,0.08)", stroke: C.blue, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 240, 210, "squeeze", { "font-size": 15, fill: C.blue, "text-anchor": "middle", "font-weight": 700, opacity: 0 }));
      a.push(TX(g, 240, 230, "80\u2192160 ch \u00b7 T\u00f72", { "font-size": 12, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      a.push(S("path", { d: "M 302 215 L 322 215 L 322 207 L 336 215 L 322 223 L 322 215 Z", fill: C.grey, opacity: 0 }, g));
      a.push(S("rect", { x: 340, y: 150, width: 160, height: 130, rx: 10, fill: "rgba(192,132,252,0.08)", stroke: C.purple, "stroke-width": 1.4, opacity: 0 }, g));
      a.push(TX(g, 420, 186, "flow block \u00d712", { "font-size": 16, fill: C.purple, "text-anchor": "middle", "font-weight": 800, opacity: 0 }));
      a.push(TX(g, 420, 212, "ActNorm", { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 420, 232, "\u2193 1\u00d71 conv (40 grp)", { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 420, 252, "\u2193 affine coupling", { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      a.push(S("path", { d: "M 500 215 L 520 215 L 520 207 L 534 215 L 520 223 L 520 215 Z", fill: C.grey, opacity: 0 }, g));
      a.push(S("rect", { x: 538, y: 150, width: 362, height: 130, rx: 10, fill: "rgba(45,212,167,0.05)", stroke: C.line, "stroke-width": 1.1, opacity: 0 }, g));
      a.push(TX(g, 558, 176, "inside affine coupling", { "font-size": 14, fill: C.sub, "font-weight": 700, opacity: 0 }));
      a.push(S("rect", { x: 558, y: 192, width: 150, height: 66, rx: 8, fill: "rgba(45,212,167,0.12)", stroke: C.teal, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 633, 220, "half 1:", { "font-size": 13, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 633, 240, "identity", { "font-size": 13, fill: C.teal, "text-anchor": "middle", "font-weight": 700, opacity: 0 }));
      a.push(S("rect", { x: 722, y: 192, width: 158, height: 66, rx: 8, fill: "rgba(245,166,35,0.12)", stroke: C.orange, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 801, 214, "half 2: scale+shift", { "font-size": 13, fill: C.orange, "text-anchor": "middle", "font-weight": 700, opacity: 0 }));
      a.push(TX(g, 801, 234, "y = x\u00b7e\u02e2 + \u03bc", { "font-size": 14, fill: C.orange, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 801, 252, "x = (y \u2212 \u03bc)/e\u02e2", { "font-size": 12, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 60, 344, "Eq 1 cheap: log|det J| = \u03a3 log s \u2014 coupling scales half the channels, so the Jacobian is a sum, not an inverse", { "font-size": 14, fill: C.teal, opacity: 0 }));
      a.push(TX(g, 60, 374, "12 blocks \u00b7 dropout 0.05 \u00b7 multi-speaker: a speaker embedding conditions every coupling layer", { "font-size": 13, fill: C.dim, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.purple, label: "flow blocks" },
        { x: 480, c: C.blue, label: "1\u00d71 conv groups" },
        { x: 760, c: C.orange, label: "squeeze (time \u00f72)" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.03) / 0.1, 0, 1));
          cnt.set(t > 0.9 ? ["12", "40", "80\u2192160"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 5 — inference: one parallel pass ============ */
  step("Step 5 — Inference has no MAS and no attention: predicted durations [2,1,2] expand the Gaussians, z = \u03bc + \u03b5T is sampled (T = 0.333), and the flow writes the whole mel in ONE parallel pass.",
    "inference: expand \u2192 sample \u2192 one pass \u2192 WaveGlow — no search",
    function (g) {
      var i, a = [];
      a.push(TX(g, 60, 114, "Inference: no MAS, no attention \u2014 one parallel pass", { "font-size": 15, fill: C.sub, opacity: 0 }));
      /* row 1: text -> encoder -> durations -> expanded frames */
      a.push(S("rect", { x: 60, y: 150, width: 90, height: 44, rx: 9, fill: "rgba(90,167,240,0.10)", stroke: C.blue, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 105, 178, "text c", { "font-size": 15, fill: C.blue, "text-anchor": "middle", "font-weight": 700, opacity: 0 }));
      a.push(S("path", { d: "M 150 172 L 168 172 L 168 165 L 181 172 L 168 179 L 168 172 Z", fill: C.grey, opacity: 0 }, g));
      a.push(S("rect", { x: 185, y: 150, width: 104, height: 44, rx: 9, fill: "rgba(90,167,240,0.10)", stroke: C.blue, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 237, 178, "encoder", { "font-size": 15, fill: C.blue, "text-anchor": "middle", "font-weight": 700, opacity: 0 }));
      a.push(S("path", { d: "M 289 172 L 307 172 L 307 165 L 320 172 L 307 179 L 307 172 Z", fill: C.grey, opacity: 0 }, g));
      a.push(S("rect", { x: 324, y: 150, width: 150, height: 44, rx: 9, fill: "rgba(245,166,35,0.10)", stroke: C.orange, "stroke-width": 1.3, opacity: 0 }, g));
      a.push(TX(g, 399, 178, "d\u0302 = [2, 1, 2]", { "font-size": 15, fill: C.orange, "text-anchor": "middle", "font-weight": 700, opacity: 0 }));
      a.push(S("path", { d: "M 474 172 L 492 172 L 492 165 L 505 172 L 492 179 L 492 172 Z", fill: C.grey, opacity: 0 }, g));
      var cols = [C.blue, C.blue, C.teal, C.purple, C.purple];
      var lab = ["1", "1", "2", "3", "3"];
      for (i = 0; i < 5; i++) {
        a.push(S("rect", { x: 512 + i * 48, y: 150, width: 42, height: 44, rx: 8, fill: "rgba(61,73,86,0.25)", stroke: cols[i], "stroke-width": 1.4, opacity: 0 }, g));
        a.push(TX(g, 533 + i * 48, 179, lab[i], { "font-size": 16, fill: cols[i], "text-anchor": "middle", "font-weight": 800, opacity: 0 }));
      }
      a.push(TX(g, 900, 216, "prior expanded to frame level \u2014 the alignment MAS would have found", { "font-size": 12, fill: C.dim, "text-anchor": "end", opacity: 0 }));
      a.push(S("path", { d: "M 533 200 L 533 232 L 150 232 L 150 250", stroke: C.dim, "stroke-width": 1.2, "stroke-dasharray": "4 4", fill: "none", opacity: 0 }, g));
      /* row 2: sample -> flow -> mel -> WaveGlow -> speech */
      a.push(S("rect", { x: 60, y: 254, width: 180, height: 48, rx: 9, fill: "rgba(90,167,240,0.10)", stroke: C.blue, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 150, 284, "z = \u03bc + \u03b5\u00b7T", { "font-size": 16, fill: C.blue, "text-anchor": "middle", "font-weight": 700, opacity: 0 }));
      a.push(S("path", { d: "M 240 278 L 258 278 L 258 271 L 271 278 L 258 285 L 258 278 Z", fill: C.grey, opacity: 0 }, g));
      a.push(S("rect", { x: 275, y: 254, width: 216, height: 48, rx: 9, fill: "rgba(45,212,167,0.12)", stroke: C.teal, "stroke-width": 1.5, opacity: 0 }, g));
      a.push(TX(g, 383, 284, "flow \u2014 ONE parallel pass", { "font-size": 14, fill: C.teal, "text-anchor": "middle", "font-weight": 800, opacity: 0 }));
      a.push(S("path", { d: "M 491 278 L 509 278 L 509 271 L 522 278 L 509 285 L 509 278 Z", fill: C.grey, opacity: 0 }, g));
      a.push(S("rect", { x: 526, y: 254, width: 76, height: 48, rx: 9, fill: "rgba(245,166,35,0.10)", stroke: C.orange, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 564, 284, "mel x", { "font-size": 15, fill: C.orange, "text-anchor": "middle", "font-weight": 700, opacity: 0 }));
      a.push(S("path", { d: "M 602 278 L 620 278 L 620 271 L 633 278 L 620 285 L 620 278 Z", fill: C.grey, opacity: 0 }, g));
      a.push(S("rect", { x: 637, y: 254, width: 116, height: 48, rx: 9, fill: "rgba(192,132,252,0.10)", stroke: C.purple, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 695, 284, "WaveGlow", { "font-size": 15, fill: C.purple, "text-anchor": "middle", "font-weight": 700, opacity: 0 }));
      a.push(S("path", { d: "M 753 278 L 771 278 L 771 271 L 784 278 L 771 285 L 771 278 Z", fill: C.grey, opacity: 0 }, g));
      a.push(S("rect", { x: 788, y: 254, width: 112, height: 48, rx: 9, fill: "rgba(45,212,167,0.12)", stroke: C.teal, "stroke-width": 1.4, opacity: 0 }, g));
      a.push(TX(g, 844, 284, "speech", { "font-size": 15, fill: C.teal, "text-anchor": "middle", "font-weight": 800, opacity: 0 }));
      a.push(TX(g, 60, 344, "everything MAS did in training, the duration predictor imitates in one forward pass", { "font-size": 15, fill: C.teal, opacity: 0 }));
      a.push(TX(g, 60, 374, "temperature T scales the prior std \u2014 T = 0.333 gave the best MOS (Table 1)", { "font-size": 13, fill: C.dim, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.blue, label: "temperature T (best MOS)" },
        { x: 480, c: C.teal, label: "flow decode per utterance" },
        { x: 760, c: C.purple, label: "synthesis time (flat)" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.026) / 0.1, 0, 1));
          cnt.set(t > 0.9 ? ["0.333", "1 pass", "~40 ms"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 6 — headline: Table 1 MOS + speed ============ */
  step("Step 6 — Headline (Table 1, LJSpeech MOS): Glow-TTS 4.01 beats Tacotron 2's 3.88, close to the GT-mel+WaveGlow ceiling 4.19 \u2014 at 15.7x the speed and ~40 ms regardless of length.",
    "15.7x faster than Tacotron 2 — better MOS, flat CER on long text",
    function (g) {
      var i, a = [], bars = [], vals = [];
      var rows = [
        ["ground truth", 4.54, C.grey],
        ["GT mel + WaveGlow", 4.19, C.blue],
        ["Glow-TTS (T=0.333)", 4.01, C.teal],
        ["Tacotron 2", 3.88, C.red]
      ];
      var X = 320, SC = 260, BASE = 3.5;
      a.push(TX(g, 60, 114, "LJSpeech MOS (Table 1) \u2014 bars start at 3.5", { "font-size": 15, fill: C.sub, opacity: 0 }));
      for (i = 0; i < 4; i++) {
        var hot = i === 2;
        a.push(TX(g, 60, 168 + i * 48, rows[i][0], { "font-size": 15, fill: hot ? C.teal : C.sub, "font-weight": hot ? 800 : 400, opacity: 0 }));
        bars.push(S("rect", { x: X, y: 150 + i * 48, width: 0, height: 24, rx: 6, fill: rows[i][2], "fill-opacity": hot ? 0.9 : 0.6, opacity: 0 }, g));
        vals.push(TX(g, X + 10, 168 + i * 48, "", { "font-size": 15, fill: rows[i][2], "font-weight": 700, opacity: 0 }));
      }
      /* mini CER chart, right */
      a.push(S("line", { x1: 660, y1: 300, x2: 900, y2: 300, stroke: C.line, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(S("line", { x1: 660, y1: 150, x2: 660, y2: 300, stroke: C.line, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(S("path", { d: "M 660 292 C 720 288, 756 262, 786 210 C 812 172, 856 158, 900 156", stroke: C.red, "stroke-width": 2, fill: "none", opacity: 0 }, g));
      a.push(S("path", { d: "M 660 290 L 900 286", stroke: C.teal, "stroke-width": 2, fill: "none", opacity: 0 }, g));
      a.push(TX(g, 668, 186, "Tacotron 2 climbs", { "font-size": 12, fill: C.red, opacity: 0 }));
      a.push(TX(g, 668, 260, "Glow-TTS flat", { "font-size": 12, fill: C.teal, opacity: 0 }));
      a.push(TX(g, 780, 322, "CER vs text length (Fig 3b)", { "font-size": 12, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 60, 372, "15.7x faster than Tacotron 2 \u00b7 ~40 ms regardless of length \u00b7 CMOS +0.934 over Tacotron 2 (Table 5)", { "font-size": 15, fill: C.teal, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.teal, label: "speedup vs Tacotron 2" },
        { x: 480, c: C.purple, label: "inference time (constant)" },
        { x: 760, c: C.orange, label: "Glow-TTS MOS (Tacotron 2: 3.88)" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.03) / 0.1, 0, 1));
          for (i = 0; i < 4; i++) {
            var w = clamp((t - 0.15 - i * 0.08) / 0.25, 0, 1) * (rows[i][1] - BASE) * SC;
            bars[i].setAttribute("width", w);
            bars[i].setAttribute("opacity", t > 0.12 + i * 0.08 ? 1 : 0);
            vals[i].setAttribute("opacity", clamp((t - 0.32 - i * 0.08) / 0.1, 0, 1));
            vals[i].textContent = rows[i][1].toFixed(2);
            vals[i].setAttribute("x", X + w + 10);
          }
          cnt.set(t > 0.9 ? ["15.7x", "~40 ms", "4.01"] : ["", "", ""]);
        }
      };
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
    TX(svg, 40, 54, "Glow-TTS: Alignment by Search, Not Attention", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Monotonic Alignment Search + an invertible flow — 15.7x faster than Tacotron 2, ~40 ms flat", { "font-size": 17, fill: C.sub });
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