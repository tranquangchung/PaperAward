/* F5-TTS — Fixing flow-matching TTS: refine text with ConvNeXt, denoise with DiT, sway the sampling (ACL 2025).
 * Animated explainer for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/f5tts-acl2025.js"></script>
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

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  /* small speech-like waveform inside a box (x, y, w, h) */
  function wavePath(x, y, w, h) {
    var pts = [], i, n = 44;
    for (i = 0; i <= n; i++) {
      var u = i / n;
      var env = 0.3 + 0.7 * Math.pow(Math.max(0, Math.sin(Math.PI * u)), 0.7);
      var v = Math.sin(u * 47) * 0.55 + Math.sin(u * 111 + 1.3) * 0.3 + Math.sin(u * 233 + 4.1) * 0.25;
      pts.push((x + u * w).toFixed(1) + "," + (y + h / 2 - v * env * (h / 2 - 3)).toFixed(1));
    }
    return pts.join(" ");
  }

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

  /* ============ scene 1 — the E2 TTS problem: raw concatenation entangles text and speech ============ */
  step("E2 TTS pads characters to mel length and concatenates - no alignment mechanism, so the DiT must guess it.",
    "Sec. 5.1: entangled semantics/acoustics -> slow convergence; 7% of zero-shot samples fail (WER >> 50).",
    function (g) {
      TX(g, 300, 124, "E2 TTS input layout", { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });

      /* character strip with zero padding */
      var chars = ["t", "e", "x", "t"], i, chEls = [], padEls = [];
      for (i = 0; i < chars.length; i++) {
        chEls.push(S("rect", { x: 120 + i * 46, y: 142, width: 40, height: 34, rx: 5, fill: "#141b23", stroke: C.blue, opacity: 0 }, g));
        chEls.push(TX(g, 140 + i * 46, 165, chars[i], { "font-size": 15, "text-anchor": "middle", fill: C.blue, "font-family": "monospace", opacity: 0 }));
      }
      for (i = 0; i < 8; i++) {
        padEls.push(S("rect", { x: 304 + i * 22, y: 142, width: 18, height: 34, rx: 4, fill: "#0b0f14", stroke: C.line, opacity: 0 }, g));
        padEls.push(TX(g, 313 + i * 22, 164, "0", { "font-size": 11, "text-anchor": "middle", fill: C.dim, opacity: 0 }));
      }
      var padTx = TX(g, 392, 196, "padded to mel length", { "font-size": 13, "text-anchor": "middle", fill: C.dim, opacity: 0 });

      /* mel strip: mostly empty, speech at the end */
      var melB = S("rect", { x: 120, y: 210, width: 460, height: 40, rx: 5, fill: "#0b0f14", stroke: C.line, opacity: 0 }, g);
      var melEmpty = TX(g, 240, 235, "zeros ... zeros", { "font-size": 13, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      var melW = S("polyline", { points: wavePath(400, 210, 176, 40), fill: "none", stroke: C.teal, "stroke-width": 1.5, opacity: 0 }, g);
      var melTx = TX(g, 488, 272, "noisy mel (+ masked ref)", { "font-size": 13, "text-anchor": "middle", fill: C.teal, opacity: 0 });

      /* entanglement: dashed arrows from each character cell down into the mel strip */
      var zigEls = [];
      for (i = 0; i < 4; i++) {
        zigEls.push(S("line", { x1: 140 + i * 46, y1: 178, x2: 140 + i * 46, y2: 208, stroke: C.red, "stroke-width": 1.5, "stroke-dasharray": "3 3", opacity: 0 }, g));
      }

      var n1 = TX(g, 300, 288, "DiT sees one flat sequence - alignment is implicit", { "font-size": 14, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      var n2 = TX(g, 300, 312, "text length << mel length: effective information mismatch", { "font-size": 14, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      var n3 = TX(g, 300, 336, "-> hard training, slow convergence", { "font-size": 14, "text-anchor": "middle", fill: C.orange, opacity: 0 });

      /* right: failure evidence */
      var rT = TX(g, 730, 124, "What breaks in zero-shot", { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var rEls = [
        TX(g, 730, 164, "7% of test samples fail:", { "font-size": 15, "text-anchor": "middle", fill: C.sub, opacity: 0 }),
        TX(g, 730, 188, "WER >> 50% (hard sentences)", { "font-size": 15, "text-anchor": "middle", fill: C.red, opacity: 0 }),
        TX(g, 730, 228, "Dropping the audio prompt", { "font-size": 15, "text-anchor": "middle", fill: C.sub, opacity: 0 }),
        TX(g, 730, 252, "makes failures vanish ->", { "font-size": 15, "text-anchor": "middle", fill: C.sub, opacity: 0 }),
        TX(g, 730, 276, "the prompt hides the entanglement", { "font-size": 15, "text-anchor": "middle", fill: C.orange, opacity: 0 })
      ];

      var els = chEls.concat(padEls); els.push(padTx); els.push(melB); els.push(melEmpty); els.push(melW); els.push(melTx);
      els = els.concat(zigEls); els.push(n1); els.push(n2); els.push(n3); els.push(rT); els = els.concat(rEls);
      var ctr = makeCounters(g, [
        { x: 240, c: C.red, label: "E2 zero-shot failures" },
        { x: 720, c: C.orange, label: "Emilia hours of training data" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), k;
          for (k = 0; k < els.length; k++) els[k].setAttribute("opacity", clamp(e * 2.2 - k * 0.025, 0, 1));
          ctr.set([(7 * e).toFixed(0) + "%", (100 * e).toFixed(0) + "K"]);
        }
      };
    });

  /* ============ scene 2 — F5-TTS pipeline: ConvNeXt refines text, DiT denoises ============ */
  step("F5-TTS gives text its own ConvNeXt V2 space first, then a DiT denoises the concatenation with flow matching.",
    "335.8M params · adaLN-zero DiT + RoPE · 100-dim mel @ 24 kHz · duration from transcript-length ratio.",
    function (g) {
      TX(g, 480, 122, "The F5-TTS pipeline (Fig. 1)", { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });

      function box(x, y, w, h, stroke, fill) {
        return S("rect", { x: x, y: y, width: w, height: h, rx: 7, fill: fill || "#141b23", stroke: stroke, "stroke-width": stroke === C.line ? 1 : 2, opacity: 0 }, g);
      }
      function arrow(x1, x2, y) {
        var a = TX(g, (x1 + x2) / 2, y, "->", { "font-size": 16, "text-anchor": "middle", fill: C.dim, opacity: 0 });
        return a;
      }

      /* text branch */
      var bT = box(60, 170, 130, 44, C.blue);
      var lT = TX(g, 125, 190, "characters", { "font-size": 13, "text-anchor": "middle", fill: C.blue, opacity: 0 });
      var lT2 = TX(g, 125, 206, "text prompt", { "font-size": 11, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      var aT = arrow(190, 220, 196);
      var bZ = box(220, 170, 130, 44, C.line);
      var lZ = TX(g, 285, 190, "z: zero-pad", { "font-size": 13, "text-anchor": "middle", fill: C.sub, "font-family": "monospace", opacity: 0 });
      var lZ2 = TX(g, 285, 206, "to mel length", { "font-size": 11, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      var aZ = arrow(350, 380, 196);
      var bC = box(380, 170, 150, 44, C.orange, "#211a10");
      var lC = TX(g, 455, 190, "ConvNeXt V2", { "font-size": 13, "text-anchor": "middle", fill: C.orange, "font-weight": 700, opacity: 0 });
      var lC2 = TX(g, 455, 206, "refine text", { "font-size": 11, "text-anchor": "middle", fill: C.dim, opacity: 0 });

      /* speech branch */
      var bN = box(60, 262, 130, 44, C.line);
      var lN = TX(g, 125, 282, "noise x0", { "font-size": 13, "text-anchor": "middle", fill: C.sub, "font-family": "monospace", opacity: 0 });
      var lN2 = TX(g, 125, 298, "~ N(0, I)", { "font-size": 11, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      var bM = box(220, 262, 130, 44, C.teal, "#12211d");
      var lM = TX(g, 285, 282, "masked ref", { "font-size": 13, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      var lM2 = TX(g, 285, 298, "infill target", { "font-size": 11, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      var bD = box(420, 222, 170, 72, C.teal, "#12211d");
      var lD = TX(g, 505, 250, "DiT", { "font-size": 17, "text-anchor": "middle", fill: C.teal, "font-weight": 800, opacity: 0 });
      var lD2 = TX(g, 505, 270, "adaLN-zero + RoPE", { "font-size": 11, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      var lD3 = TX(g, 505, 286, "t conditions adaLN", { "font-size": 11, "text-anchor": "middle", fill: C.dim, opacity: 0 });

      /* concat junction */
      var jT = S("path", { d: "M 530 214 L 530 240", fill: "none", stroke: C.orange, "stroke-width": 2, opacity: 0 }, g);
      var lJ = TX(g, 560, 212, "concat", { "font-size": 12, "text-anchor": "middle", fill: C.orange, opacity: 0 });

      /* output branch */
      var bO = box(650, 240, 120, 44, C.line);
      var lO = TX(g, 710, 260, "mel x1", { "font-size": 13, "text-anchor": "middle", fill: C.sub, "font-family": "monospace", opacity: 0 });
      var lO2 = TX(g, 710, 276, "strip padding", { "font-size": 11, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      var bV = box(800, 240, 110, 44, C.line);
      var lV = TX(g, 855, 260, "Vocos", { "font-size": 13, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      var lV2 = TX(g, 855, 276, "vocoder", { "font-size": 11, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      var wS = S("polyline", { points: wavePath(804, 300, 102, 30), fill: "none", stroke: C.teal, "stroke-width": 1.5, opacity: 0 }, g);
      var lS = TX(g, 855, 348, "24 kHz audio", { "font-size": 12, "text-anchor": "middle", fill: C.dim, opacity: 0 });

      var note = TX(g, 480, 380, "Text gets a private modeling space - it 'prepares itself' before in-context learning with speech.", { "font-size": 15, "text-anchor": "middle", fill: C.teal, opacity: 0 });

      var els = [bT, lT, lT2, aT, bZ, lZ, lZ2, aZ, bC, lC, lC2, bN, lN, lN2, bM, lM, lM2, bD, lD, lD2, lD3, jT, lJ, bO, lO, lO2, bV, lV, lV2, wS, lS, note];
      var ctr = makeCounters(g, [
        { x: 300, c: C.teal, label: "DiT params (M)" },
        { x: 660, c: C.blue, label: "mel dims @ 24 kHz" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), k;
          for (k = 0; k < els.length; k++) els[k].setAttribute("opacity", clamp(e * 2.2 - k * 0.04, 0, 1));
          ctr.set([(335.8 * e).toFixed(1), Math.round(100 * e) + ""]);
        }
      };
    });

  /* ============ scene 3 — OT-CFM training: straight noise-to-mel path, regress the velocity ============ */
  step("Train with conditional flow matching: a straight path from noise to mel, and an MSE loss on the velocity x1 - x0.",
    "OT-CFM (Eq. 3): regress v_t(x_t) toward (x1 - x0) on the straight path · CFG drops: text 30%, ref 20%.",
    function (g) {
      TX(g, 480, 122, "Conditional flow matching on the OT path (Eq. 3)", { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });

      /* left: interpolation diagram */
      var xN = 150, xM = 560, yMid = 250;
      var bN = S("rect", { x: xN - 62, y: yMid - 34, width: 124, height: 68, rx: 8, fill: "#0b0f14", stroke: C.line, opacity: 0 }, g);
      var noise = S("polyline", { points: "", fill: "none", stroke: C.red, "stroke-width": 1.2, opacity: 0 }, g);
      var lN = TX(g, xN, yMid + 56, "x0 ~ N(0, I)", { "font-size": 14, "text-anchor": "middle", fill: C.sub, "font-family": "monospace", opacity: 0 });
      var bM = S("rect", { x: xM - 62, y: yMid - 34, width: 124, height: 68, rx: 8, fill: "#12211d", stroke: C.teal, opacity: 0 }, g);
      var melW = S("polyline", { points: wavePath(xM - 58, yMid - 30, 116, 60), fill: "none", stroke: C.teal, "stroke-width": 1.5, opacity: 0 }, g);
      var lM = TX(g, xM, yMid + 56, "x1  (mel)", { "font-size": 14, "text-anchor": "middle", fill: C.teal, "font-family": "monospace", opacity: 0 });

      var path = S("line", { x1: xN, y1: yMid, x2: xM, y2: yMid, stroke: C.line, "stroke-width": 2, "stroke-dasharray": "5 5", opacity: 0 }, g);
      var travel = S("line", { x1: xN, y1: yMid, x2: xN, y2: yMid, stroke: C.blue, "stroke-width": 3, opacity: 0 }, g);
      var dot = S("circle", { cx: xN, cy: yMid, r: 7, fill: C.blue, opacity: 0 }, g);
      var tTx = TX(g, 355, yMid - 18, "t = 0.00", { "font-size": 15, "text-anchor": "middle", fill: C.blue, "font-family": "monospace", opacity: 0 });
      var lXt = TX(g, 355, yMid + 34, "x_t = (1-t) x0 + t x1", { "font-size": 15, "text-anchor": "middle", fill: C.ink, "font-family": "monospace", opacity: 0 });

      /* noise speckle inside x0 box */
      var i, specks = [];
      for (i = 0; i < 26; i++) {
        specks.push(S("circle", { cx: xN - 50 + ((i * 37) % 100), cy: yMid - 24 + ((i * 53) % 48), r: 1.6, fill: C.red, opacity: 0 }, g));
      }

      /* right: loss box */
      var eq1 = TX(g, 780, 180, "L_CF = || v_t(x_t) - (x1 - x0) ||^2", { "font-size": 14, "text-anchor": "middle", fill: C.ink, "font-family": "monospace", opacity: 0 });
      var eqN1 = TX(g, 780, 212, "target = straight velocity", { "font-size": 13, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      var eq2 = TX(g, 780, 252, "v_CFG = v(c) + a (v(c) - v(nil))", { "font-size": 14, "text-anchor": "middle", fill: C.ink, "font-family": "monospace", opacity: 0 });
      var eqN2 = TX(g, 780, 284, "CFG extrapolates with condition", { "font-size": 13, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      var eqN3 = TX(g, 780, 304, "dropped 30% text / 20% ref in training", { "font-size": 13, "text-anchor": "middle", fill: C.dim, opacity: 0 });

      /* inference note */
      var infT = TX(g, 355, 356, "Inference: integrate the ODE from t=0 to t=1 with NFE steps (Euler, midpoint).", { "font-size": 14, "text-anchor": "middle", fill: C.sub, opacity: 0 });

      /* loss curve mini-plot */
      var lcB = S("rect", { x: 660, y: 320, width: 240, height: 60, rx: 6, fill: "#0b0f14", stroke: C.line, opacity: 0 }, g);
      var lcP = S("polyline", { points: "", fill: "none", stroke: C.orange, "stroke-width": 2, opacity: 0 }, g);
      var lcT = TX(g, 780, 316, "training loss: fast, stable convergence", { "font-size": 12, "text-anchor": "middle", fill: C.dim, opacity: 0 });

      var els = [bN, lN, bM, melW, lM, path, travel, dot, tTx, lXt, eq1, eqN1, eq2, eqN2, eqN3, infT, lcB, lcP, lcT];
      var ctr = makeCounters(g, [
        { x: 240, c: C.blue, label: "flow step t" },
        { x: 720, c: C.teal, label: "batch frames = 0.91 h" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), k;
          for (k = 0; k < els.length; k++) els[k].setAttribute("opacity", clamp(e * 2.2 - k * 0.05, 0, 1));
          for (k = 0; k < specks.length; k++) specks[k].setAttribute("opacity", clamp(e * 3, 0, 0.8));
          var u = 0.5 - 0.5 * Math.cos(Math.PI * clamp(e * 1.15, 0, 1)); /* ping-pong feel */
          var px = lerp(xN, xM, u);
          dot.setAttribute("cx", px.toFixed(1));
          travel.setAttribute("x2", px.toFixed(1));
          tTx.textContent = "t = " + u.toFixed(2);
          /* loss curve: 1/x decay */
          var pts = [], n = 30;
          for (k = 0; k <= n; k++) {
            var uu = k / n;
            pts.push((668 + uu * 224).toFixed(1) + "," + (372 - 44 * Math.exp(-4.5 * uu) * clamp(e * 1.6, 0, 1) - 2).toFixed(1));
          }
          lcP.setAttribute("points", pts.join(" "));
          ctr.set([u.toFixed(2), (307200 * e).toFixed(0)]);
        }
      };
    });

  /* ============ scene 4 — Sway Sampling: bias inference steps toward small t ============ */
  step("Sway Sampling (Eq. 7) reshapes the inference schedule: with s = -1, flow steps pile up at small t.",
    "Contours form as t leaves 0: more startup steps, more precise ODE solve. Works on any CFM TTS, no retraining.",
    function (g) {
      var eq = TX(g, 480, 122, "Sway Sampling:  f(u; s) = u + s (cos(pi/2 u) - 1 + u)", { "font-size": 16, "text-anchor": "middle", fill: C.ink, "font-family": "monospace", opacity: 0 });

      var x0 = 130, x1 = 830, yU = 190, yS = 268;
      /* axes */
      var axU = S("line", { x1: x0, y1: yU, x2: x1, y2: yU, stroke: C.line, "stroke-width": 2, opacity: 0 }, g);
      var axS = S("line", { x1: x0, y1: yS, x2: x1, y2: yS, stroke: C.line, "stroke-width": 2, opacity: 0 }, g);
      var labU = TX(g, 115, yU + 5, "uniform", { "font-size": 14, "text-anchor": "end", fill: C.sub, opacity: 0 });
      var labS = TX(g, 115, yS + 5, "sway s=-1", { "font-size": 14, "text-anchor": "end", fill: C.teal, opacity: 0 });
      var labL = TX(g, x0, 316, "t = 0 · pure noise", { "font-size": 13, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      var labR = TX(g, x1, 316, "t = 1 · speech", { "font-size": 13, "text-anchor": "middle", fill: C.dim, opacity: 0 });

      /* tick marks: uniform row and sway row (32 steps each) */
      var N = 32, uEls = [], sEls = [], i;
      function sway(u, s) { return u + s * (Math.cos(Math.PI / 2 * u) - 1 + u); }
      for (i = 0; i < N; i++) {
        var u = (i + 0.5) / N;
        uEls.push(S("line", { x1: x0 + u * (x1 - x0), y1: yU - 9, x2: x0 + u * (x1 - x0), y2: yU + 9, stroke: C.blue, "stroke-width": 2, opacity: 0 }, g));
        var ts = sway(u, -1);
        sEls.push(S("line", { x1: x0 + ts * (x1 - x0), y1: yS - 12, x2: x0 + ts * (x1 - x0), y2: yS + 12, stroke: C.teal, "stroke-width": 2, opacity: 0 }, g));
      }

      var n1 = TX(g, 480, 352, "s < 0 sways the schedule left: early steps get more solver evaluations,", { "font-size": 14, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      var n2 = TX(g, 480, 372, "and that is exactly where text-speech alignment is decided.", { "font-size": 14, "text-anchor": "middle", fill: C.sub, opacity: 0 });

      /* result chips (Table 5, 32 NFE, midpoint) */
      var chips = [
        { x: 250, t: "WER  2.84 -> 2.41", c: C.teal },
        { x: 480, t: "UTMOS  3.70 -> 3.89", c: C.blue },
        { x: 710, t: "E2 TTS too:  2.95 -> 2.84", c: C.orange }
      ], chipEls = [];
      for (i = 0; i < chips.length; i++) {
        chipEls.push(S("rect", { x: chips[i].x - 105, y: 380, width: 210, height: 28, rx: 14, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
        chipEls.push(TX(g, chips[i].x, 399, chips[i].t, { "font-size": 13, "text-anchor": "middle", fill: chips[i].c, "font-family": "monospace", opacity: 0 }));
      }

      var els = [eq, axU, axS, labU, labS, labL, labR].concat(uEls).concat(sEls);
      els.push(n1); els.push(n2); els = els.concat(chipEls);
      var ctr = makeCounters(g, [
        { x: 300, c: C.teal, label: "WER w/ sway (32 NFE)" },
        { x: 660, c: C.blue, label: "UTMOS w/ sway" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), k;
          for (k = 0; k < els.length; k++) els[k].setAttribute("opacity", clamp(e * 2.2 - k * 0.012, 0, 1));
          ctr.set([(2.84 - 0.43 * e).toFixed(2), (3.70 + 0.19 * e).toFixed(2)]);
        }
      };
    });

  /* ============ scene 5 — small-model ablation: ConvNeXt refinement rescues alignment ============ */
  step("On 155M small models, F5-TTS converges to WER 4.17 where E2 TTS stalls at 9.63 — and E2's failures persist with the audio prompt.",
    "WenetSpeech4TTS Premium 945 h Mandarin, 800K updates, Seed-TTS test-zh (Fig. 2). SIM-o: F5 0.54 vs E2 0.53.",
    function (g) {
      TX(g, 480, 122, "WER on Seed-TTS test-zh — smaller is better", { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });

      var base = 380, maxH = 180, data = [
        { m: "E2 TTS", v: 9.63, c: C.red },
        { m: "F5-TTS", v: 4.17, c: C.teal }
      ], rects = [], vls = [], mls = [], i;
      for (i = 0; i < data.length; i++) {
        var cx = 240 + i * 200, h = data[i].v / 10 * maxH;
        rects.push(S("rect", { x: cx - 55, y: base, width: 110, height: 0, rx: 4, fill: data[i].c, opacity: 0.9 }, g));
        vls.push(TX(g, cx, base - h - 10, data[i].v.toFixed(2), { "font-size": 16, "font-weight": 700, "text-anchor": "middle", fill: data[i].c, opacity: 0 }));
        mls.push(TX(g, cx, base + 24, data[i].m, { "font-size": 14, "text-anchor": "middle", fill: i === 1 ? C.teal : C.sub, "font-weight": i === 1 ? 700 : 400, opacity: 0 }));
      }
      /* baseline gridline at 10 */
      var gl = S("line", { x1: 120, y1: base - maxH, x2: 620, y2: base - maxH, stroke: C.line, "stroke-dasharray": "4 4", opacity: 0 }, g);
      var glT = TX(g, 112, base - maxH + 4, "10", { "font-size": 12, "text-anchor": "end", fill: C.dim, opacity: 0 });

      /* right column: findings */
      var rT = TX(g, 760, 168, "What the ablation shows", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var rEls = [
        TX(g, 760, 202, "E2 fails on 7% of samples for", { "font-size": 13, "text-anchor": "middle", fill: C.sub, opacity: 0 }),
        TX(g, 760, 222, "the whole training run (WER >> 50)", { "font-size": 13, "text-anchor": "middle", fill: C.red, opacity: 0 }),
        TX(g, 760, 256, "Dropping the audio prompt frees E2", { "font-size": 13, "text-anchor": "middle", fill: C.sub, opacity: 0 }),
        TX(g, 760, 276, "-> the prompt was masking entanglement", { "font-size": 13, "text-anchor": "middle", fill: C.sub, opacity: 0 }),
        TX(g, 760, 310, "+Conv2Audio branch: WER +1.61 worse,", { "font-size": 13, "text-anchor": "middle", fill: C.orange, opacity: 0 }),
        TX(g, 760, 330, "SIM only +0.01 -> keep it off", { "font-size": 13, "text-anchor": "middle", fill: C.orange, opacity: 0 })
      ];

      var els = [gl, glT].concat(vls).concat(mls).concat([rT]).concat(rEls);
      var ctr = makeCounters(g, [
        { x: 240, c: C.red, label: "E2 WER" },
        { x: 560, c: C.teal, label: "F5 WER (800K updates)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), k;
          for (k = 0; k < els.length; k++) els[k].setAttribute("opacity", clamp(e * 2.2 - k * 0.05, 0, 1));
          for (k = 0; k < rects.length; k++) {
            var h = data[k].v / 10 * maxH * e;
            rects[k].setAttribute("height", h.toFixed(1));
            rects[k].setAttribute("y", (base - h).toFixed(1));
          }
          ctr.set([(9.63 * e).toFixed(2), (9.63 - 5.46 * e).toFixed(2)]);
        }
      };
    });

  /* ============ scene 6 — headline results on LibriSpeech-PC ============ */
  step("Zero-shot TTS, fully open: WER 2.42 on LibriSpeech-PC with 32 steps - and RTF 0.15 with 16.",
    "Table 1: beats CosyVoice (170K h) and FireRedTTS (248K h) on LibriSpeech-PC. F5-TTS ships code + weights + recipe, fully open.",
    function (g) {
      TX(g, 480, 128, "LibriSpeech-PC test-clean (Table 1)", { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });

      var rows = [
        { m: "model                  WER%   SIM-o   RTF", c: C.dim, mono: true },
        { m: "E2 TTS  (32 NFE, 333M) 2.95   0.69    0.68", c: C.sub, mono: true },
        { m: "F5-TTS (16 NFE, 336M)  2.53   0.66    0.15", c: C.sub, mono: true },
        { m: "F5-TTS (32 NFE, 336M)  2.42   0.66    0.31", c: C.teal, mono: true, bold: true }
      ], rowEls = [], i;
      for (i = 0; i < rows.length; i++) {
        rowEls.push(TX(g, 480, 176 + i * 34, rows[i].m, {
          "font-size": 16, "text-anchor": "middle", "font-family": "monospace",
          fill: rows[i].c, "font-weight": rows[i].bold ? 800 : 400, opacity: 0
        }));
      }
      var note = TX(g, 480, 330, "RTF measured on 10 s of speech, RTX 3090. Trained on ~100K h of Emilia -", { "font-size": 14, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      var note2 = TX(g, 480, 352, "seed-tts-eval: CM 0.31 / SM 3.89 vs Seed-TTS (millions of h).", { "font-size": 14, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      var openB = S("rect", { x: 355, y: 368, width: 250, height: 32, rx: 16, fill: "#12211d", stroke: C.teal, opacity: 0 }, g);
      var openT = TX(g, 480, 389, "code + weights + recipe: fully open", { "font-size": 14, "text-anchor": "middle", fill: C.teal, opacity: 0 });

      var els = rowEls; els.push(note); els.push(note2); els.push(openB); els.push(openT);
      var ctr = makeCounters(g, [
        { x: 240, c: C.teal, label: "WER % (32 NFE)" },
        { x: 480, c: C.blue, label: "RTF @ 16 NFE" },
        { x: 720, c: C.orange, label: "Emilia hours" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), k;
          for (k = 0; k < els.length; k++) els[k].setAttribute("opacity", clamp(e * 2.2 - k * 0.06, 0, 1));
          ctr.set([(2.95 - 0.53 * e).toFixed(2), (0.15 * e + (1 - e) * 1).toFixed(2), (100 * e).toFixed(0) + "K"]);
        }
      };
    });

  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (!el) return;
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    el.style.position = "relative";

    var root = document.createElement("div");
    root.style.cssText = "width:100%;background:" + C.bg + ";border-radius:12px;overflow:hidden;" +
      "font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", preserveAspectRatio: "xMidYMid meet" });
    svg.style.display = "block";
    root.appendChild(svg);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);

    TX(svg, 40, 54, "F5-TTS: refine text, then flow-match", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "ConvNeXt refines the characters, a DiT denoises the mel - and Sway Sampling skews the steps.", { "font-size": 17, fill: C.sub });
    S("line", { x1: 0, y1: 496, x2: 960, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.sub });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      var api = st.build(g);
      return { g: g, update: function (t) { api.update(t); }, st: st };
    });

    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    ctl.style.cssText = "display:flex;align-items:center;gap:10px;padding:10px 14px;background:#0b0e12;border-top:1px solid " + C.line + ";";
    var btnCss = "background:#141b23;color:" + C.ink + ";border:1px solid " + C.line + ";border-radius:8px;padding:6px 14px;font-size:14px;cursor:pointer;";
    var prevB = document.createElement("button"); prevB.textContent = "Prev"; prevB.style.cssText = btnCss;
    var playB = document.createElement("button"); playB.textContent = "Pause"; playB.style.cssText = btnCss;
    var nextB = document.createElement("button"); nextB.textContent = "Next"; nextB.style.cssText = btnCss;
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1;color:" + C.sub + ";font-size:14px;padding:0 8px;";
    var indTx = document.createElement("div");
    indTx.style.cssText = "color:" + C.dim + ";font-size:13px;white-space:nowrap;";
    ctl.appendChild(prevB); ctl.appendChild(playB); ctl.appendChild(nextB); ctl.appendChild(capTx); ctl.appendChild(indTx);
    root.appendChild(ctl);

    var state = { idx: 0, t: 0, playing: true, last: 0, raf: 0 };
    var qStep = parseInt(new URLSearchParams(location.search).get("step") || "0", 10);
    if (qStep > 0) { state.idx = clamp(qStep - 1, 0, scenes.length - 1); state.t = 1; state.playing = false; }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      state.t = 1; state.playing = false;
    }

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === state.idx ? "inline" : "none");
      scenes[state.idx].update(clamp(state.t, 0, 1));
      footerTx.textContent = scenes[state.idx].st.footer;
      capTx.textContent = scenes[state.idx].st.caption;
      indTx.textContent = "step " + (state.idx + 1) + " / " + scenes.length;
      playB.textContent = state.playing ? "Pause" : "Play";
    }
    function tick(ts) {
      if (!state.last) state.last = ts;
      var dt = ts - state.last; state.last = ts;
      if (state.playing) {
        state.t += dt / DUR;
        if (state.t >= 1 + HOLD / DUR) { state.t = 0; state.idx = (state.idx + 1) % scenes.length; }
      }
      render();
      state.raf = requestAnimationFrame(tick);
    }
    prevB.addEventListener("click", function () { state.idx = (state.idx - 1 + scenes.length) % scenes.length; state.t = 1; state.playing = false; render(); });
    nextB.addEventListener("click", function () { state.idx = (state.idx + 1) % scenes.length; state.t = 1; state.playing = false; render(); });
    playB.addEventListener("click", function () { state.playing = !state.playing; render(); });
    state.raf = requestAnimationFrame(tick);

    el._pwaDestroy = function () { cancelAnimationFrame(state.raf); el.innerHTML = ""; };
  }

  window.PaperAnim = { mount: mount };
})();