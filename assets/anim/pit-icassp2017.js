/* assets/anim/pit-icassp2017.js - animated explainer for
   Permutation Invariant Training of Deep Models for Speaker-Independent
   Multi-talker Speech Separation (ICASSP 2017). Engine shared lineage.
 * Usage: <script src="assets/anim/pit-icassp2017.js"></script>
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

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#a78bfa", gray: "#3d4956"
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
      set: function (vals) { for (var i = 0; i < defs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function arrow(g, x1, y1, x2, y2, col, dash) {
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2 }, g);
    if (dash) ln.setAttribute("stroke-dasharray", dash);
    var ang = Math.atan2(y2 - y1, x2 - x1), L = 9;
    var p = S("polygon", {
      points: x2 + "," + y2 + " " +
        (x2 - L * Math.cos(ang - 0.45)) + "," + (y2 - L * Math.sin(ang - 0.45)) + " " +
        (x2 - L * Math.cos(ang + 0.45)) + "," + (y2 - L * Math.sin(ang + 0.45)),
      fill: col
    }, g);
    return [ln, p];
  }
  function dot(g, x, y, r, col) { return S("circle", { cx: x, cy: y, r: r, fill: col }, g); }

  /* ================= scene 1 — one mic, two voices, no order ================= */
  step(
    "Two speakers are mixed into one signal. The separator emits S magnitude masks; each mask splits every time-frequency bin of the mixture, with softmax shares summing to one across streams. But nothing fixes which output tracks which speaker: output 1 in one batch may be voice A, output 2 voice B.",
    "The mixture hides the order: masks split every bin, but output identity is free to swap",
    function (g) {
      var X0 = 70, X1 = 470;
      function wave(mid, f1, f2, w, ph) {
        var pts = "";
        for (var i = 0; i <= 80; i++) {
          var x = X0 + (X1 - X0) * i / 80;
          var u = x * 0.09 + w + ph, v = x * 0.055 + 1.7 * w;
          var y = mid - f1 * Math.sin(u) - f2 * Math.sin(v);
          pts += x.toFixed(1) + "," + y.toFixed(1) + " ";
        }
        return pts.trim();
      }
      S("line", { x1: X0, y1: 380, x2: X1, y2: 380, stroke: C.line, "stroke-width": 1.5 }, g);
      var wa = S("polyline", { points: "", fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
      var wb = S("polyline", { points: "", fill: "none", stroke: C.red, "stroke-width": 2 }, g);
      var wm = S("polyline", { points: "", fill: "none", stroke: C.ink, "stroke-width": 2 }, g);
      TX(g, 78, 132, "speaker A", { "font-size": 14, fill: C.teal });
      TX(g, 78, 212, "speaker B", { "font-size": 14, fill: C.red });
      TX(g, 78, 288, "mixture  y = xA + xB", { "font-size": 14, fill: C.ink });
      var r1 = TX(g, 505, 148, "Masks split every bin", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var r2 = TX(g, 505, 182, "M_s are softmax shares;", { "font-size": 15, fill: C.sub });
      var r3 = TX(g, 505, 206, "shares sum to 1 per bin.", { "font-size": 15, fill: C.sub });
      var r4 = TX(g, 505, 242, "|X_s| = M_s (dot) |Y|", { "font-size": 16, fill: C.teal });
      var r5 = TX(g, 505, 284, "Output 1 can be voice A in", { "font-size": 15, fill: C.dim });
      var r6 = TX(g, 505, 308, "one batch, voice B in the next.", { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 240, c: C.ink, label: "microphone" },
        { x: 480, c: C.teal, label: "speakers" },
        { x: 720, c: C.red, label: "output order" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), w = t * 4;
          wa.setAttribute("points", wave(165, 30, 0, w, 0));
          wb.setAttribute("points", wave(245, 26, 0, w, 2.1));
          wm.setAttribute("points", wave(335, 24, 20, w, 0.7));
          r1.setAttribute("opacity", clamp(e * 4, 0, 1));
          r2.setAttribute("opacity", clamp((e - 0.15) * 4, 0, 1));
          r3.setAttribute("opacity", clamp((e - 0.25) * 4, 0, 1));
          r4.setAttribute("opacity", clamp((e - 0.4) * 4, 0, 1));
          r5.setAttribute("opacity", clamp((e - 0.6) * 4, 0, 1));
          r6.setAttribute("opacity", clamp((e - 0.7) * 4, 0, 1));
          ctr.set(["1", "2", e > 0.6 ? "free" : "—"]);
        }
      };
    });

  /* ================= scene 2 — fixed wiring stalls ================= */
  step(
    "Train with a fixed output-to-speaker wiring and validation MSE barely moves: on WSJ0-2mix it stalls around 84, on Danish around 70-84, for a whole epoch of training (Figure 2, dashed). With PIT, validation MSE plunges from about 95 to about 34 within a single epoch (Figure 2, solid).",
    "Fixed wiring stalls near 84 for a whole epoch; PIT drops to ~34 in one epoch (Fig. 2)",
    function (g) {
      var X0 = 80, X1 = 440, Y0 = 380, Y1 = 120;
      function px(e) { return X0 + e * (X1 - X0) / 6; }
      function py(v) { return Y0 - (v - 30) / 70 * (Y0 - Y1); }
      S("line", { x1: X0, y1: Y0, x2: X1, y2: Y0, stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: X0, y1: Y1, x2: X0, y2: Y0, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, X0 + 180, 402, "training epochs", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      TX(g, X0 - 10, Y0 + 4, "30", { "font-size": 13, fill: C.dim, "text-anchor": "end" });
      TX(g, X0 - 10, Y1 + 4, "100", { "font-size": 13, fill: C.dim, "text-anchor": "end" });
      var conv = [84, 83, 83.5, 84, 83.8, 84.2, 84];
      var pit = [96, 40, 37, 36, 35.5, 35, 34.5];
      var cLine = S("polyline", { points: "", fill: "none", stroke: C.blue, "stroke-width": 2.5, "stroke-dasharray": "6 5" }, g);
      var pLine = S("polyline", { points: "", fill: "none", stroke: C.teal, "stroke-width": 2.5 }, g);
      var d1 = dot(g, px(0), py(96), 6, C.teal);
      var d2 = dot(g, px(6), py(34.5), 6, C.teal);
      function pts(arr, e) {
        var s = "", n = clamp(e * 6.999, 0, 6), i;
        for (i = 0; i <= Math.floor(n); i++) s += px(i) + "," + py(arr[i]) + " ";
        var f = n - Math.floor(n);
        if (Math.floor(n) < 6) {
          var j = Math.floor(n) + 1;
          s += (px(Math.floor(n)) + f * (px(j) - px(Math.floor(n)))) + "," +
               (py(arr[Math.floor(n)]) + f * (py(arr[j]) - py(arr[Math.floor(n)]))) + " ";
        }
        return s.trim();
      }
      TX(g, 120, 150, "conventional val. MSE", { "font-size": 15, fill: C.blue });
      TX(g, 120, 176, "PIT val. MSE", { "font-size": 15, fill: C.teal });
      var r1 = TX(g, 500, 148, "Fixed wiring cannot win", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var r2 = TX(g, 500, 184, "conventional: stalls ~84", { "font-size": 15, fill: C.blue });
      var r3 = TX(g, 500, 208, "PIT: ~95 to ~34 in 1 epoch", { "font-size": 15, fill: C.teal });
      var r4 = TX(g, 500, 250, "same story on Danish-2mix", { "font-size": 15, fill: C.dim });
      var r5 = TX(g, 500, 274, "(stalls ~70-84) and on", { "font-size": 15, fill: C.dim });
      var r6 = TX(g, 500, 298, "three-talker mixtures, Fig. 2", { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 240, c: C.blue, label: "conventional stalls at" },
        { x: 480, c: C.teal, label: "PIT after 1 epoch" },
        { x: 720, c: C.orange, label: "figure" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          cLine.setAttribute("points", pts(conv, e));
          pLine.setAttribute("points", pts(pit, e));
          d1.setAttribute("opacity", e > 0.02 ? 1 : 0);
          d2.setAttribute("cx", px(6 * clamp(e * 1.05, 0, 1)));
          d2.setAttribute("opacity", e > 0.9 ? 1 : 0);
          r1.setAttribute("opacity", clamp(e * 4, 0, 1));
          r2.setAttribute("opacity", clamp((e - 0.3) * 4, 0, 1));
          r3.setAttribute("opacity", clamp((e - 0.5) * 4, 0, 1));
          r4.setAttribute("opacity", clamp((e - 0.7) * 4, 0, 1));
          r5.setAttribute("opacity", clamp((e - 0.78) * 4, 0, 1));
          r6.setAttribute("opacity", clamp((e - 0.86) * 4, 0, 1));
          ctr.set([e > 0.5 ? "~84" : "—", e > 0.75 ? "~34" : "—", e > 0.9 ? "Fig 2" : "—"]);
        }
      };
    });

  /* ================= scene 3 — try every assignment, keep the min ================= */
  step(
    "For each batch, PIT scores all S! output-to-reference assignments by total pairwise magnitude MSE. With two speakers there are 2 assignments; the network is trained only through the assignment with the smallest error. At evaluation time no search is needed - the min was already applied in training.",
    "Two speakers, 2 assignments: score both by pairwise MSE, backpropagate only the minimum",
    function (g) {
      function box(x, y, w, txt, col, tc) {
        S("rect", { x: x, y: y, width: w, height: 36, rx: 6, fill: "none", stroke: col, "stroke-width": 2 }, g);
        TX(g, x + w / 2, y + 23, txt, { "font-size": 14, fill: tc, "text-anchor": "middle" });
      }
      box(90, 130, 120, "output 1", C.teal, C.teal);
      box(90, 230, 120, "output 2", C.red, C.red);
      box(330, 130, 120, "ref A", C.ink, C.ink);
      box(330, 230, 120, "ref B", C.ink, C.ink);
      var a1 = arrow(g, 212, 140, 326, 140, C.purple);
      var a2 = arrow(g, 212, 258, 326, 258, C.purple);
      var a3 = arrow(g, 212, 158, 326, 244, C.orange, "5 4");
      var a4 = arrow(g, 212, 244, 326, 158, C.orange, "5 4");
      TX(g, 268, 122, "assignment 1", { "font-size": 13, fill: C.purple, "text-anchor": "middle" });
      TX(g, 268, 292, "assignment 2", { "font-size": 13, fill: C.orange, "text-anchor": "middle" });
      var b1 = S("rect", { x: 210, y: 318, width: 0, height: 14, fill: C.orange }, g);
      var b2 = S("rect", { x: 210, y: 348, width: 0, height: 14, fill: C.teal }, g);
      var t1 = TX(g, 200, 330, "MSE(assign 1)", { "font-size": 14, fill: C.orange, "text-anchor": "end" });
      var t2 = TX(g, 200, 360, "MSE(assign 2)", { "font-size": 14, fill: C.teal, "text-anchor": "end" });
      var mn = TX(g, 285, 360, "<- min: train on this", { "font-size": 14, fill: C.teal });
      var r1 = TX(g, 505, 148, "Score every pairing", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var r2 = TX(g, 505, 184, "error = total pairwise", { "font-size": 15, fill: C.sub });
      var r3 = TX(g, 505, 208, "magnitude MSE", { "font-size": 15, fill: C.sub });
      var r4 = TX(g, 505, 244, "S! assignments per batch;", { "font-size": 15, fill: C.dim });
      var r5 = TX(g, 505, 268, "quadratic cost, but no", { "font-size": 15, fill: C.dim });
      var r6 = TX(g, 505, 292, "search at evaluation", { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 240, c: C.orange, label: "assignments (2 spk)" },
        { x: 480, c: C.teal, label: "kept by" },
        { x: 720, c: C.ink, label: "cost at evaluation" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          b1.setAttribute("width", 130 * clamp(e * 2, 0, 1));
          b2.setAttribute("width", 52 * clamp((e - 0.2) * 2, 0, 1));
          mn.setAttribute("opacity", clamp((e - 0.55) * 4, 0, 1));
          r1.setAttribute("opacity", clamp(e * 4, 0, 1));
          r2.setAttribute("opacity", clamp((e - 0.2) * 4, 0, 1));
          r3.setAttribute("opacity", clamp((e - 0.3) * 4, 0, 1));
          r4.setAttribute("opacity", clamp((e - 0.55) * 4, 0, 1));
          r5.setAttribute("opacity", clamp((e - 0.65) * 4, 0, 1));
          r6.setAttribute("opacity", clamp((e - 0.75) * 4, 0, 1));
          ctr.set([e > 0.3 ? "2! = 2" : "—", e > 0.6 ? "min" : "—", e > 0.85 ? "0" : "—"]);
        }
      };
    });

  /* ================= scene 4 — meta-frame windows: 41 in, 5 out ================= */
  step(
    "The network sees N=41 input frames of the mixture and outputs M=5 frames of the mixture, each assigned to a speaker (257-dim STFT, 32 ms frames, 16 ms shift). Longer windows raise separation quality, and the output assignment is re-chosen every window.",
    "Meta-frames: 41 input frames in, 5 output frames out - and the assignment is re-chosen each window",
    function (g) {
      TX(g, 90, 132, "input: 41 frames of the mixture", { "font-size": 15, fill: C.sub });
      S("rect", { x: 90, y: 144, width: 360, height: 56, fill: C.line, opacity: 0.55 }, g);
      var win = S("rect", { x: 90, y: 144, width: 56, height: 56, fill: "none", stroke: C.teal, "stroke-width": 2.5 }, g);
      TX(g, 90, 236, "output: 5 frames, each traced to one speaker", { "font-size": 15, fill: C.sub });
      var cols = [C.teal, C.red, C.teal, C.red, C.teal];
      var names = ["spk 1", "spk 2", "spk 1", "spk 2", "spk 1"];
      var i;
      for (i = 0; i < 5; i++) {
        S("rect", { x: 90 + i * 74, y: 250, width: 56, height: 44, rx: 5, fill: cols[i], opacity: 0.85 }, g);
        TX(g, 90 + i * 74 + 28, 277, names[i], { "font-size": 13, fill: C.bg, "text-anchor": "middle", "font-weight": 700 });
      }
      var r1 = TX(g, 505, 148, "Why windows?", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var r2 = TX(g, 505, 184, "N=41 input, M=5 output", { "font-size": 15, fill: C.sub });
      var r3 = TX(g, 505, 208, "257-dim STFT, 32 ms frames,", { "font-size": 15, fill: C.sub });
      var r4 = TX(g, 505, 232, "16 ms shift", { "font-size": 15, fill: C.sub });
      var r5 = TX(g, 505, 272, "longer windows separate", { "font-size": 15, fill: C.dim });
      var r6 = TX(g, 505, 296, "better; assignment is", { "font-size": 15, fill: C.dim });
      var r7 = TX(g, 505, 320, "re-chosen every window", { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 240, c: C.sub, label: "input frames (N)" },
        { x: 480, c: C.teal, label: "output frames (M)" },
        { x: 720, c: C.red, label: "swap risk per window" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          win.setAttribute("x", 90 + 304 * ((t * 1.4) % 1));
          r1.setAttribute("opacity", clamp(e * 4, 0, 1));
          r2.setAttribute("opacity", clamp((e - 0.15) * 4, 0, 1));
          r3.setAttribute("opacity", clamp((e - 0.3) * 4, 0, 1));
          r4.setAttribute("opacity", clamp((e - 0.4) * 4, 0, 1));
          r5.setAttribute("opacity", clamp((e - 0.55) * 4, 0, 1));
          r6.setAttribute("opacity", clamp((e - 0.65) * 4, 0, 1));
          r7.setAttribute("opacity", clamp((e - 0.75) * 4, 0, 1));
          ctr.set(["41", "5", e > 0.6 ? "yes" : "—"]);
        }
      };
    });

  /* ================= scene 5 — the assignment-swap gap ================= */
  step(
    "When the assignment is not traced with the data - the default identity wiring - the PIT-CNN on 41-in/5-out frames scores -0.8 dB on WSJ0-2mix: worse than doing nothing. With optimal (oracle) assignment tracing it reaches 10.9 dB: an 11.7 dB gap purely from matching outputs to references.",
    "Same net, same weights: -0.8 dB with default wiring vs 10.9 dB with oracle tracing (Table 1)",
    function (g) {
      var AX = 220, SC = 20;
      S("line", { x1: AX, y1: 130, x2: AX, y2: 300, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, AX, 120, "0 dB", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      var b1 = S("rect", { x: AX, y: 170, width: 0, height: 34, fill: C.teal }, g);
      var b2 = S("rect", { x: AX, y: 240, width: 0, height: 34, fill: C.red }, g);
      var l1 = TX(g, AX + 12, 162, "optimal assignment: 10.9 dB", { "font-size": 15, fill: C.teal });
      var l2 = TX(g, AX - 12, 232, "-0.8 dB  default", { "font-size": 15, fill: C.red, "text-anchor": "end" });
      var gap = TX(g, 380, 296, "gap: 11.7 dB", { "font-size": 16, "font-weight": 700, fill: C.ink });
      var r1 = TX(g, 505, 148, "Identity wiring fails", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var r2 = TX(g, 505, 184, "PIT-CNN, 41-in / 5-out,", { "font-size": 15, fill: C.sub });
      var r3 = TX(g, 505, 208, "WSJ0-2mix, Table 1", { "font-size": 15, fill: C.sub });
      var r4 = TX(g, 505, 248, "default: output order drifts", { "font-size": 15, fill: C.dim });
      var r5 = TX(g, 505, 272, "from reference order, so the", { "font-size": 15, fill: C.dim });
      var r6 = TX(g, 505, 296, "loss punishes good speech", { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 240, c: C.teal, label: "oracle tracing" },
        { x: 480, c: C.red, label: "default wiring" },
        { x: 720, c: C.ink, label: "gap" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          b1.setAttribute("width", 10.9 * SC * clamp(e * 1.6, 0, 1));
          b2.setAttribute("width", 0.8 * SC * clamp((e - 0.3) * 1.6, 0, 1));
          l1.setAttribute("opacity", clamp((e - 0.35) * 4, 0, 1));
          l2.setAttribute("opacity", clamp((e - 0.55) * 4, 0, 1));
          gap.setAttribute("opacity", clamp((e - 0.75) * 4, 0, 1));
          r1.setAttribute("opacity", clamp(e * 4, 0, 1));
          r2.setAttribute("opacity", clamp((e - 0.2) * 4, 0, 1));
          r3.setAttribute("opacity", clamp((e - 0.3) * 4, 0, 1));
          r4.setAttribute("opacity", clamp((e - 0.55) * 4, 0, 1));
          r5.setAttribute("opacity", clamp((e - 0.65) * 4, 0, 1));
          r6.setAttribute("opacity", clamp((e - 0.75) * 4, 0, 1));
          ctr.set([e > 0.4 ? "10.9" : "—", e > 0.6 ? "-0.8" : "—", e > 0.8 ? "11.7" : "—"]);
        }
      };
    });

  /* ================= scene 6 — headline: PIT bars ================= */
  step(
    "Headline results on WSJ0-2mix, open condition, optimal assignment (Table 1): PIT-CNN with 41-in/5-out windows reaches 10.9 dB SDR improvement versus 6.5 dB for DPCL; the oracle IRM upper bound is 12.5 dB. Trained only on Danish, the same model scores 9.29 dB on unseen English WSJ0 (Table 2).",
    "WSJ0-2mix open condition: PIT-CNN 10.9 dB vs DPCL 6.5 dB; oracle IRM 12.5 dB (Table 1)",
    function (g) {
      var YB = 380, SC = 19;
      var bars = [
        { v: 6.5, c: C.gray, lab: "DPCL", val: "6.5" },
        { v: 7.2, c: C.blue, lab: "PIT-DNN", val: "7.2" },
        { v: 9.7, c: C.purple, lab: "CNN 51/51", val: "9.7" },
        { v: 10.9, c: C.teal, lab: "CNN 41/5", val: "10.9" },
        { v: 12.5, c: C.orange, lab: "IRM", val: "12.5" }
      ];
      S("line", { x1: 90, y1: YB, x2: 460, y2: YB, stroke: C.line, "stroke-width": 1.5 }, g);
      var rects = [], vals = [], i;
      for (i = 0; i < bars.length; i++) {
        var cx = 126 + i * 74;
        rects.push(S("rect", { x: cx - 22, y: YB, width: 44, height: 0, fill: bars[i].c }, g));
        vals.push(TX(g, cx, YB - 8, bars[i].val, { "font-size": 15, "font-weight": 700, fill: bars[i].c, "text-anchor": "middle" }));
        TX(g, cx, YB + 20, bars[i].lab, { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      }
      var r1 = TX(g, 505, 148, "Open condition, opt. assign.", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var r2 = TX(g, 505, 184, "WSJ0-2mix, PIT-CNN, Table 1", { "font-size": 15, fill: C.sub });
      var r3 = TX(g, 505, 220, "PIT-CNN 41/5: 10.9 dB vs", { "font-size": 15, fill: C.teal });
      var r4 = TX(g, 505, 244, "DPCL 6.5 dB", { "font-size": 15, fill: C.teal });
      var r5 = TX(g, 505, 280, "trained on Danish: 9.29 dB", { "font-size": 15, fill: C.dim });
      var r6 = TX(g, 505, 304, "on unseen English WSJ0", { "font-size": 15, fill: C.dim });
      var r7 = TX(g, 505, 328, "(Table 2, cross-lingual)", { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 240, c: C.teal, label: "PIT-CNN 41/5 (dB)" },
        { x: 480, c: C.gray, label: "DPCL (dB)" },
        { x: 720, c: C.orange, label: "IRM oracle (dB)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < bars.length; i++) {
            var k = clamp(e * 1.4 - i * 0.12, 0, 1);
            var h = bars[i].v * SC * k;
            rects[i].setAttribute("y", YB - h);
            rects[i].setAttribute("height", h);
            vals[i].setAttribute("y", YB - h - 8);
            vals[i].setAttribute("opacity", k > 0.05 ? 1 : 0);
          }
          r1.setAttribute("opacity", clamp(e * 4, 0, 1));
          r2.setAttribute("opacity", clamp((e - 0.15) * 4, 0, 1));
          r3.setAttribute("opacity", clamp((e - 0.35) * 4, 0, 1));
          r4.setAttribute("opacity", clamp((e - 0.45) * 4, 0, 1));
          r5.setAttribute("opacity", clamp((e - 0.65) * 4, 0, 1));
          r6.setAttribute("opacity", clamp((e - 0.75) * 4, 0, 1));
          r7.setAttribute("opacity", clamp((e - 0.85) * 4, 0, 1));
          ctr.set([e > 0.5 ? "10.9" : "—", e > 0.3 ? "6.5" : "—", e > 0.7 ? "12.5" : "—"]);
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
    TX(svg, 40, 54, "PIT: TRAIN SPEECH SEPARATORS WITHOUT FIXED OUTPUT ORDER", { "font-size": 23, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Try every output-to-speaker assignment, train on the least-MSE one, and cocktail-party separation finally converges", { "font-size": 16, fill: C.sub });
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
    bNext.onclick = function () { idx = (idx + scenes.length - 1) % scenes.length; t = playing ? 0 : 1; render(); };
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