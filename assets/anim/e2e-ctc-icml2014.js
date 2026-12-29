/* End-to-End Speech Recognition with RNNs (ICML 2014) — Graves & Jaitly.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/fair-representations-icml2013.js.
 * Usage: <script src="assets/anim/e2e-ctc-icml2014.js"></script>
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
  function lerp(a, b, t) { return a < b ? a + (b - a) * t : a - (a - b) * t; }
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
  /* straight arrow from (x1,y1) to (x2,y2); .grow(e) animates it */
  function sarr(g, x1, y1, x2, y2, color, w) {
    var grp = S("g", {}, g);
    var ln = S("line", { x1: x1, y1: y1, x2: x1, y2: y1, stroke: color, "stroke-width": w || 2.5 }, grp);
    var ang = Math.atan2(y2 - y1, x2 - x1);
    var hd = S("path", {
      d: "M" + x2 + " " + y2 + " l" + (-10 * Math.cos(ang - 0.45)) + " " + (-10 * Math.sin(ang - 0.45)) +
         " l" + (6 * Math.cos(ang)) + " " + (6 * Math.sin(ang)) + " l" + (6 * Math.cos(ang)) + " " + (6 * Math.sin(ang)) + " z",
      fill: color, opacity: 0
    }, grp);
    return {
      g: grp,
      grow: function (e) {
        ln.setAttribute("x2", x1 + (x2 - x1) * e);
        ln.setAttribute("y2", y1 + (y2 - y1) * e);
        hd.setAttribute("opacity", e > 0.9 ? 1 : 0);
      }
    };
  }

  /* ---------- palette (shared engine palette) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  /* ---------- shared pieces ---------- */
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  /* generic rounded panel with optional title */
  function panel(g, x, y, w, h, opts) {
    var o = opts || {};
    var p = S("g", {}, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: o.rx || 10,
      fill: o.fill || "#141b23", stroke: o.stroke || C.line, "stroke-width": 1.5 }, p);
    if (o.title) TX(p, x + w / 2, y + 26, o.title, { "font-size": 16, "font-weight": 700,
      "text-anchor": "middle", fill: o.tcolor || C.ink });
    return p;
  }
  /* tiny math-text renderer: parts = [{t:"x"},{t:"cGAN",m:"sub"},{t:"2",m:"sup"}] */
  function eqLine(g, x, y, parts, attrs) {
    var a = { x: x, y: y, fill: C.ink, "font-size": 18 };
    if (attrs) for (var k in attrs) a[k] = attrs[k];
    var t = S("text", a, g);
    var cur = 0;
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i];
      var tgt = p.m === "sub" ? 5 : (p.m === "sup" ? -8 : 0);
      var ts = S("tspan", {}, t);
      if (tgt !== 0) ts.setAttribute("font-size", a["font-size"] * 0.68);
      if (tgt !== cur) ts.setAttribute("dy", tgt - cur);
      ts.textContent = p.t;
      cur = tgt;
    }
    return t;
  }
  /* ---------- scene 1: pipeline vs end-to-end ---------- */
  step("2014: five expert systems vs one network",
    "Each pipeline stage was tuned against a proxy target; the RNN keeps only spectrograms and transcripts.",
    function (g) {
      var pL = panel(g, 45, 120, 420, 300, { title: "The 2014 pipeline" });
      var boxesL = ["Features: MLFB + speaker norm", "Frame DNN posteriors", "HMMs + forced alignment", "Pronunciation dictionary", "Word LM + decoder"];
      var gL = [];
      for (var i = 0; i < 5; i++) {
        var b = S("g", { opacity: 0 }, pL);
        S("rect", { x: 75, y: 156 + i * 50, width: 360, height: 38, rx: 8, fill: "#1a232e", stroke: C.line }, b);
        TX(b, 255, 180 + i * 50, boxesL[i], { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
        gL.push(b);
      }
      var pR = panel(g, 495, 120, 420, 300, { title: "This paper: one model" });
      var boxesR = ["Spectrogram (254-pt windows)", "BLSTM x 5 layers, 500 cells", "CTC softmax: 43 chars + blank", "Collapse B -> text"];
      var gR = [];
      for (var j = 0; j < 4; j++) {
        var c = S("g", { opacity: 0 }, pR);
        S("rect", { x: 525, y: 162 + j * 62, width: 360, height: 44, rx: 8, fill: "#12241f",
          stroke: j === 2 ? C.teal : C.line }, c);
        TX(c, 705, 189 + j * 62, boxesR[j], { "font-size": 14, fill: j === 2 ? C.teal : C.ink,
          "font-weight": j === 2 ? 700 : 400, "text-anchor": "middle" });
        gR.push(c);
      }
      var vs = TX(g, 480, 280, "vs", { "font-size": 24, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var strip = TX(g, 480, 458, "Sayre's paradox: alignments needed a good model; the model needed alignments.",
        { "font-size": 16, fill: C.red, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          for (var n = 0; n < 5; n++) gL[n].setAttribute("opacity", ease((t - 0.03 - n * 0.06) / 0.1));
          for (var m = 0; m < 4; m++) gR[m].setAttribute("opacity", ease((t - 0.4 - m * 0.06) / 0.1));
          vs.setAttribute("opacity", ease((t - 0.38) / 0.1));
          strip.setAttribute("opacity", ease((t - 0.75) / 0.15));
        }
      };
    });

  /* ---------- scene 2: spectrogram + deep BLSTM ---------- */
  step("Spectrogram in, deep bidirectional LSTM up",
    "254-point windows, 127-frame overlap, 128-d frames; five BLSTM layers of 500 cells each.",
    function (g) {
      var pI = panel(g, 45, 120, 240, 300, { title: "Input" });
      var cellEls = [];
      for (var r = 0; r < 8; r++) {
        for (var c = 0; c < 6; c++) {
          var f = 0.15 + 0.7 * Math.abs(Math.sin(r * 2.1 + c * 1.3));
          cellEls.push(S("rect", { x: 70 + c * 32, y: 152 + r * 22, width: 28, height: 18, rx: 3,
            fill: C.blue, "fill-opacity": f, opacity: 0 }, pI));
        }
      }
      var notes = [TX(pI, 70, 355, "254-pt Fourier windows", { "font-size": 13, opacity: 0 }),
                   TX(pI, 70, 375, "127-frame overlap", { "font-size": 13, opacity: 0 }),
                   TX(pI, 70, 395, "128-d input frames", { "font-size": 13, opacity: 0 })];
      var inArrow = sarr(g, 292, 340, 326, 396, C.blue, 2.5);
      var layerG = [], linkA = [];
      for (var L = 0; L < 5; L++) {
        var ly = 380 - L * 58;
        var b = S("g", { opacity: 0 }, g);
        S("rect", { x: 330, y: ly, width: 300, height: 40, rx: 9, fill: "#141b23", stroke: C.line }, b);
        TX(b, 480, ly + 25, "BLSTM layer " + (L + 1) + " — 500 cells", { "font-size": 14, fill: C.ink,
          "text-anchor": "middle" });
        TX(b, 348, ly + 16, "→", { "font-size": 13, fill: C.teal });
        TX(b, 348, ly + 34, "←", { "font-size": 13, fill: C.orange });
        layerG.push(b);
        if (L < 4) linkA.push(sarr(g, 480, ly, 480, ly - 18, C.dim, 2.5));
      }
      var emL = TX(g, 480, 132, "emissions → CTC output layer", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var pR = panel(g, 660, 120, 255, 300, { title: "Per layer (Eqs. 8-10)" });
      var rLines = ["forward: h sees 1..t", "backward: h sees t..T", "output layer fuses both",
                    "", "~26.5M weights total", "every frame sees the", "whole utterance"];
      var rt = [];
      for (var i = 0; i < rLines.length; i++) {
        rt.push(TX(pR, 685, 170 + i * 26, rLines[i], { "font-size": 13,
          fill: i === 4 ? C.teal : C.sub, "font-weight": i === 4 ? 700 : 400, opacity: 0 }));
      }
      return {
        update: function (t) {
          for (var n = 0; n < cellEls.length; n++) cellEls[n].setAttribute("opacity", ease((t - 0.02 - n * 0.004) / 0.08));
          for (var q = 0; q < 3; q++) notes[q].setAttribute("opacity", ease((t - 0.12 - q * 0.03) / 0.08));
          inArrow.grow(ease((t - 0.15) / 0.1));
          for (var m = 0; m < 5; m++) layerG[m].setAttribute("opacity", ease((t - 0.2 - m * 0.08) / 0.1));
          for (var k = 0; k < 4; k++) linkA[k].grow(ease((t - 0.26 - k * 0.08) / 0.08));
          for (var j = 0; j < rt.length; j++) rt[j].setAttribute("opacity", ease((t - 0.55 - j * 0.04) / 0.1));
          emL.setAttribute("opacity", ease((t - 0.5) / 0.1));
        }
      };
    });

  /* ---------- scene 3: CTC collapse ---------- */
  step("CTC: votes per frame, then collapse",
    "Blank absorbs silence, repeats collapse — no frame is ever told which letter it is.",
    function (g) {
      var vlab = TX(g, 60, 130, "frames emit label votes (Eq. 13)", { "font-size": 14, fill: C.sub, opacity: 0 });
      var votes = ["B", "_", "_", "O", "O", "_"];
      var probs = [0.8, 0.6, 0.55, 0.75, 0.7, 0.65];
      var fEls = [];
      for (var i = 0; i < 6; i++) {
        var x = 60 + i * 84;
        var b = S("g", { opacity: 0 }, g);
        S("rect", { x: x, y: 142, width: 76, height: 96, rx: 8, fill: "#141b23", stroke: C.line }, b);
        TX(b, x + 38, 176, votes[i], { "font-size": 22, "font-weight": 700,
          fill: votes[i] === "_" ? C.dim : C.ink, "text-anchor": "middle" });
        S("rect", { x: x + 23, y: 230 - 34 * probs[i], width: 30, height: 34 * probs[i], rx: 3,
          fill: votes[i] === "_" ? C.dim : C.teal, "fill-opacity": 0.8 }, b);
        fEls.push(b);
      }
      var mlab = TX(g, 60, 282, "remove consecutive repeats:", { "font-size": 14, fill: C.sub, opacity: 0 });
      var mid = ["B", "_", "O", "_"], mEls = [];
      for (var m = 0; m < 4; m++) {
        var mb = S("g", { opacity: 0 }, g);
        S("rect", { x: 290 + m * 58, y: 256, width: 48, height: 34, rx: 6, fill: "#1a232e", stroke: C.line }, mb);
        TX(mb, 314 + m * 58, 279, mid[m], { "font-size": 16, fill: mid[m] === "_" ? C.dim : C.ink, "text-anchor": "middle" });
        mEls.push(mb);
      }
      var rlab = TX(g, 60, 340, "then remove blanks:", { "font-size": 14, fill: C.sub, opacity: 0 });
      var res = S("g", { opacity: 0 }, g);
      S("rect", { x: 290, y: 314, width: 48, height: 34, rx: 6, fill: "#12241f", stroke: C.teal }, res);
      TX(res, 314, 337, "B", { "font-size": 16, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      S("rect", { x: 348, y: 314, width: 48, height: 34, rx: 6, fill: "#12241f", stroke: C.teal }, res);
      TX(res, 372, 337, "O", { "font-size": 16, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      var pE = panel(g, 600, 142, 315, 220, { title: "marginalize (Eq. 15)" });
      var e1 = eqLine(pE, 625, 195, [{ t: "Pr(y|x) = " }, { t: "Σ" }, { t: "a∈B⁻¹(y)", m: "sub" },
        { t: " Pr(a|x)" }], { "font-size": 17 });
      var eL = ["every alignment a = one label", "per frame; Pr(a|x) = prod of", "per-frame emissions, and the",
                "sum is exact via forward-", "backward. No alignment target."];
      var eEls = [e1];
      for (var q = 0; q < eL.length; q++) eEls.push(TX(pE, 625, 232 + q * 24, eL[q], { "font-size": 13, opacity: 0 }));
      var note = TX(g, 480, 420, "silence, repeated letters and segmentation are all handled by B — one differentiable target",
        { "font-size": 15, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          vlab.setAttribute("opacity", ease((t - 0.01) / 0.08));
          for (var n = 0; n < fEls.length; n++) fEls[n].setAttribute("opacity", ease((t - 0.04 - n * 0.05) / 0.1));
          for (var j = 0; j < eEls.length; j++) eEls[j].setAttribute("opacity", ease((t - 0.2 - j * 0.05) / 0.1));
          mlab.setAttribute("opacity", ease((t - 0.42) / 0.1));
          for (var m = 0; m < mEls.length; m++) mEls[m].setAttribute("opacity", ease((t - 0.45 - m * 0.04) / 0.1));
          rlab.setAttribute("opacity", ease((t - 0.63) / 0.1));
          res.setAttribute("opacity", ease((t - 0.66) / 0.12));
          note.setAttribute("opacity", ease((t - 0.8) / 0.15));
        }
      };
    });

  /* ---------- scene 4: two training stages ---------- */
  step("Two training stages, one gradient path",
    "CTC first (exact, alignment-free); then 5 sampled alignments per utterance optimize WER itself.",
    function (g) {
      var pL = panel(g, 45, 120, 420, 300, { title: "Stage 1 — CTC" });
      var e1 = eqLine(pL, 75, 180, [{ t: "CTC(x) = -log Pr(y*|x)" }], { "font-size": 18, fill: C.ink });
      var lL = ["exact: forward-backward DP", "no forced alignment, no phonemes", "no dictionary in training", "",
                "but: every wrong output is", "equally wrong (!)"];
      var eL = [e1];
      for (var i = 0; i < lL.length; i++) {
        var last = i >= 4;
        eL.push(TX(pL, 75, 218 + i * 26, lL[i], { "font-size": 14, opacity: 0,
          fill: last ? C.red : C.sub, "font-weight": last ? 700 : 400 }));
      }
      var pR = panel(g, 490, 120, 425, 300, { title: "Stage 2 — expected WER" });
      var rL = ["sample a_i ~ Pr(a|x) per frame", "collapse: B(a_i) -> a transcription",
                "  a1: WTRD ERROR", "  a2: WORD ERROR", "  a3: WTRD ERROR",
                "loss = mean WER over 5 samples", "grad ~ Pr(k,t|x) * (loss - Z)",
                "Z = expected loss if frame t", "    emitted another label"];
      var eR = [];
      for (var j = 0; j < rL.length; j++) {
        var key = j === 6;
        eR.push(TX(pR, 515, 176 + j * 26, rL[j], { "font-size": 14, opacity: 0,
          fill: key ? C.teal : (j >= 2 && j <= 4 ? C.orange : C.sub), "font-weight": key ? 700 : 400 }));
      }
      var link = sarr(g, 468, 270, 488, 270, C.dim, 2.5);
      return {
        update: function (t) {
          for (var n = 0; n < eL.length; n++) eL[n].setAttribute("opacity", ease((t - 0.03 - n * 0.07) / 0.1));
          for (var m = 0; m < eR.length; m++) eR[m].setAttribute("opacity", ease((t - 0.35 - m * 0.055) / 0.1));
          link.grow(ease((t - 0.3) / 0.08));
        }
      };
    });

  /* ---------- scene 5: WSJ results ---------- */
  step("Results: WSJ, 81h training",
    "RNN alone: 27.3% WER with no dictionary; blend with the DNN pipeline: 6.7% — better than both.",
    function (g) {
      var p = panel(g, 45, 120, 870, 310, { title: "Word error rate (%) on WSJ eval, 81h training" });
      var rows = [["RNN-CTC: no dict, no LM", 27.3, C.teal],
                  ["RNN-WER: + dictionary", 21.9, C.teal],
                  ["RNN-WER: + trigram LM", 8.2, C.teal],
                  ["DNN-HMM baseline + trigram", 7.8, C.blue],
                  ["Blend RNN+DNN + trigram", 6.7, C.orange]];
      var bars = [], vals = [], labs = [];
      for (var i = 0; i < rows.length; i++) {
        labs.push(TX(p, 70, 172 + i * 54, rows[i][0], { "font-size": 14, fill: C.sub, opacity: 0 }));
        bars.push(S("rect", { x: 420, y: 152 + i * 54, width: 0, height: 26, rx: 4, fill: rows[i][2] }, p));
        vals.push(TX(p, 420, 172 + i * 54, "", { "font-size": 14, "font-weight": 700, fill: rows[i][2], opacity: 0 }));
      }
      var note = TX(g, 480, 462, "Oracle check: a perfect reranker on the RNN's 300-best list reaches 1.4% error (trigram LM).",
        { "font-size": 15, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          for (var i = 0; i < rows.length; i++) {
            var e = ease((t - 0.06 - i * 0.08) / 0.14);
            labs[i].setAttribute("opacity", e);
            bars[i].setAttribute("width", 15 * rows[i][1] * e);
            vals[i].setAttribute("opacity", ease((t - 0.14 - i * 0.08) / 0.1));
            vals[i].textContent = rows[i][1] + "%";
            vals[i].setAttribute("x", 420 + 15 * rows[i][1] * e + 12);
          }
          note.setAttribute("opacity", ease((t - 0.7) / 0.15));
        }
      };
    });

  /* ---------- scene 6: headline ---------- */
  step("One network: audio in, characters out.",
    "Audio in, characters out, no alignment targets — the template every modern ASR system follows.",
    function (g) {
      var h = TX(g, 480, 190, "One network: audio in, characters out.",
        { "font-size": 30, "font-weight": 800, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var l1 = TX(g, 480, 245, "CTC removed forced alignment — Sayre's paradox is gone.",
        { "font-size": 17, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var l2 = TX(g, 480, 280, "Sampled gradients made WER itself trainable.",
        { "font-size": 17, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var l3 = TX(g, 480, 335, "6.7% WER on WSJ — beyond the tuned DNN-HMM pipeline.",
        { "font-size": 20, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      var l4 = TX(g, 480, 400, "CTC -> Deep Speech -> Listen-Attend-Spell -> modern ASR",
        { "font-size": 16, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          h.setAttribute("opacity", ease((t - 0.02) / 0.12));
          l1.setAttribute("opacity", ease((t - 0.15) / 0.12));
          l2.setAttribute("opacity", ease((t - 0.3) / 0.12));
          l3.setAttribute("opacity", ease((t - 0.5) / 0.15));
          l4.setAttribute("opacity", ease((t - 0.7) / 0.15));
        }
      };
    });

  function mount(el) {
    var DUR = 2600, HOLD = 500;
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "End-to-End Speech Recognition with RNNs", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Graves & Jaitly — ICML 2014 — spectrogram → deep bidirectional LSTM → CTC → text, no alignment targets", { "font-size": 16, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var gr = S("g", { display: "none" }, svg);
      return { g: gr, api: st.build(gr) };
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
