/* VAD & speaker diarization — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/f-attention.js.
 * Usage: <script src="assets/anim/f-voice-activity-diarization.js"></script>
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
        "font-size": defs[i].fs || 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  var MONO = "ui-monospace,SFMono-Regular,Menlo,monospace";

  /* ---------- scene 1 — energy VAD with hysteresis ---------- */
  step("Scene 1 — a VAD thresholds frame energies; hysteresis keeps one quiet frame from splitting speech.",
    "E = mean square amplitude per frame; speech iff above the threshold.",
    function (g) {
      var E = [0.01, 0.02, 0.90, 1.10, 0.80, 0.05, 0.03, 1.20];
      var flags = [0, 0, 1, 1, 1, 0, 0, 1];
      var base = 330, scale = 150, x0 = 105, bw = 70, gap = 95;
      TX(g, 40, 128, "frame energies E (10 ms frames)", { "font-size": 17, fill: C.ink, "font-weight": 700 });
      /* threshold lines */
      var yOn = base - 0.30 * scale, yOff = base - 0.15 * scale;
      var lnOn = S("line", { x1: 70, y1: yOn, x2: 880, y2: yOn, stroke: C.teal, "stroke-width": 2, "stroke-dasharray": "7 6", opacity: 0 }, g);
      var lnOff = S("line", { x1: 70, y1: yOff, x2: 880, y2: yOff, stroke: C.orange, "stroke-width": 2, "stroke-dasharray": "7 6", opacity: 0 }, g);
      var txOn = TX(g, 884, yOn + 5, "θon=0.30", { "font-size": 14, fill: C.teal, "font-family": MONO, opacity: 0 });
      var txOff = TX(g, 884, yOff + 5, "θoff=0.15", { "font-size": 14, fill: C.orange, "font-family": MONO, opacity: 0 });
      /* baseline */
      S("line", { x1: 70, y1: base, x2: 880, y2: base, stroke: C.line, "stroke-width": 1 }, g);
      var bars = [], labs = [], fl = [];
      var i;
      for (i = 0; i < E.length; i++) {
        var bx = x0 + i * gap;
        bars.push(S("rect", { x: bx, y: base, width: bw, height: 0, fill: flags[i] ? C.teal : C.grey, rx: 3, opacity: 0.9 }, g));
        labs.push(TX(g, bx + bw / 2, base - E[i] * scale - 8, E[i].toFixed(2), { "font-size": 14, "text-anchor": "middle", fill: C.sub, "font-family": MONO, opacity: 0 }));
        fl.push(TX(g, bx + bw / 2, base + 30, flags[i] ? "speech" : "silence", { "font-size": 14, "text-anchor": "middle", fill: flags[i] ? C.teal : C.dim, opacity: 0 }));
      }
      var cnt = makeCounters(g, [
        { x: 180, label: "frames", c: C.ink },
        { x: 480, label: "speech regions", c: C.teal },
        { x: 780, label: "ms of audio", c: C.blue }
      ]);
      cnt.set(["8", "2", "80"]);
      var op = [];
      for (i = 0; i < bars.length; i++) op.push(0);
      return {
        update: function (t) {
          var p = ease(t);
          var q = clamp(p * 2.2, 0, 1);
          var j;
          for (j = 0; j < bars.length; j++) {
            var h = E[j] * scale * clamp(q * 1.6 - j * 0.07, 0, 1);
            bars[j].setAttribute("height", h);
            bars[j].setAttribute("y", base - h);
            op[j] = clamp(q * 1.6 - j * 0.07, 0, 1);
            labs[j].setAttribute("opacity", op[j]);
          }
          lnOn.setAttribute("opacity", clamp(p * 3, 0, 1));
          lnOff.setAttribute("opacity", clamp(p * 3, 0, 1));
          txOn.setAttribute("opacity", clamp(p * 3, 0, 1));
          txOff.setAttribute("opacity", clamp(p * 3, 0, 1));
          var f = clamp((p - 0.55) / 0.3, 0, 1);
          for (j = 0; j < fl.length; j++) fl[j].setAttribute("opacity", f);
        }
      };
    });

  /* ---------- scene 2 — speaker embeddings in 2-D ---------- */
  step("Scene 2 — every speech segment becomes a speaker embedding; cosine similarity measures how alike two voices are.",
    "cos = a·b/(‖a‖‖b‖): the norm cancels loudness; only the angle carries identity.",
    function (g) {
      var ox = 150, oy = 380, sc = 230;
      var A = [ox + 1.0 * sc, oy], B = [ox + 0.98 * sc, oy - 0.2 * sc], Cc = [ox + 0.2 * sc, oy - 0.95 * sc];
      TX(g, 40, 128, "embeddings of the 3 speech segments (2-D projection)", { "font-size": 17, fill: C.ink, "font-weight": 700 });
      var ax = S("line", { x1: ox, y1: oy, x2: ox + 350, y2: oy, stroke: C.line, "stroke-width": 1 }, g);
      var ay = S("line", { x1: ox, y1: oy, x2: ox, y2: oy - 250, stroke: C.line, "stroke-width": 1 }, g);
      TX(g, ox + 355, oy + 5, "dim 1", { "font-size": 14, fill: C.dim });
      /* similarity edges */
      var eAB = S("line", { x1: A[0], y1: A[1], x2: B[0], y2: B[1], stroke: C.teal, "stroke-width": 3, opacity: 0 }, g);
      var eBC = S("line", { x1: B[0], y1: B[1], x2: Cc[0], y2: Cc[1], stroke: C.orange, "stroke-width": 3, opacity: 0 }, g);
      var eAC = S("line", { x1: A[0], y1: A[1], x2: Cc[0], y2: Cc[1], stroke: C.dim, "stroke-width": 2, "stroke-dasharray": "6 6", opacity: 0 }, g);
      function lab(x, y, str, col) {
        var r = S("rect", { x: x - 6, y: y - 15, width: 66, height: 21, rx: 4, fill: C.bg, opacity: 0 }, g);
        var t = TX(g, x, y, str, { "font-size": 15, fill: col, "font-family": MONO, "font-weight": 700, opacity: 0 });
        return [r, t];
      }
      var lAB = lab(408, 360, "0.9798", C.teal);
      var lBC = lab(244, 232, "0.3975", C.orange);
      var lAC = lab(296, 306, "0.2060", C.dim);
      /* points */
      function pt(p, col, lab, lx, ly, anchor) {
        var c = S("circle", { cx: p[0], cy: p[1], r: 9, fill: col, opacity: 0 }, g);
        var t = TX(g, lx, ly, lab, { "font-size": 15, fill: C.ink, "text-anchor": anchor || "start", opacity: 0 });
        return { c: c, t: t };
      }
      var pA = pt(A, C.teal, "eA (1, 0)", 400, 402);
      var pB = pt(B, C.blue, "eB (0.98, 0.2)", 392, 326);
      var pC = pt(Cc, C.purple, "eC (0.2, 0.95)", 214, 150);
      /* right panel */
      S("rect", { x: 560, y: 140, width: 350, height: 190, rx: 10, fill: "#131a22", stroke: C.line }, g);
      TX(g, 584, 176, "cosine similarity", { "font-size": 17, fill: C.ink, "font-weight": 700 });
      TX(g, 584, 212, "s(a,b) = a·b / (‖a‖₂ ‖b‖₂)", { "font-size": 16, fill: C.teal, "font-family": MONO });
      TX(g, 584, 246, "normals cancel volume and channel;", { "font-size": 15, fill: C.sub });
      TX(g, 584, 270, "the angle is what identifies a voice.", { "font-size": 15, fill: C.sub });
      TX(g, 584, 304, "A and B point the same way.", { "font-size": 15, fill: C.teal });
      var cnt = makeCounters(g, [
        { x: 180, label: "cos(A,B)", c: C.teal, fs: 34 },
        { x: 480, label: "cos(B,C)", c: C.orange, fs: 34 },
        { x: 780, label: "cos(A,C)", c: C.dim, fs: 34 }
      ]);
      cnt.set(["0.9798", "0.3975", "0.2060"]);
      return {
        update: function (t) {
          var p = ease(t);
          ax.setAttribute("opacity", clamp(p * 4, 0, 1));
          ay.setAttribute("opacity", clamp(p * 4, 0, 1));
          var pts = [pA, pB, pC], j;
          for (j = 0; j < pts.length; j++) {
            var o = clamp(p * 3 - j * 0.35, 0, 1);
            pts[j].c.setAttribute("opacity", o);
            pts[j].t.setAttribute("opacity", o);
          }
          eAB.setAttribute("opacity", clamp(p * 3 - 0.8, 0, 1));
          eBC.setAttribute("opacity", clamp(p * 3 - 1.2, 0, 1));
          eAC.setAttribute("opacity", clamp(p * 3 - 1.6, 0, 1) * 0.8);
          var lo;
          lo = clamp(p * 3 - 1.0, 0, 1); lAB[0].setAttribute("opacity", lo * 0.85); lAB[1].setAttribute("opacity", lo);
          lo = clamp(p * 3 - 1.4, 0, 1); lBC[0].setAttribute("opacity", lo * 0.85); lBC[1].setAttribute("opacity", lo);
          lo = clamp(p * 3 - 1.8, 0, 1); lAC[0].setAttribute("opacity", lo * 0.85); lAC[1].setAttribute("opacity", lo);
        }
      };
    });

  /* ---------- scene 3 — average-linkage AHC merges ---------- */
  step("Scene 3 — average-linkage AHC repeatedly merges the closest pair; A and B go first, C stays apart.",
    "d(A,B) = 1 − mean pairwise similarity; stop when K clusters remain.",
    function (g) {
      TX(g, 40, 128, "average-linkage agglomerative clustering (K = 2)", { "font-size": 17, fill: C.ink, "font-weight": 700 });
      function chip(x, y, w, txt, col) {
        var r = S("rect", { x: x, y: y, width: w, height: 56, rx: 9, fill: "#131a22", stroke: col, "stroke-width": 2 }, g);
        var t = TX(g, x + w / 2, y + 34, txt, { "font-size": 14, fill: C.ink, "text-anchor": "middle", "font-family": MONO });
        return { r: r, t: t };
      }
      var cA = chip(140, 150, 130, "seg 1 · eA", C.teal);
      var cB = chip(415, 150, 130, "seg 2 · eB", C.blue);
      var cC = chip(690, 150, 130, "seg 3 · eC", C.purple);
      /* similarity arcs */
      var aAB = S("path", { d: "M 205 148 Q 342 112 480 148", fill: "none", stroke: C.teal, "stroke-width": 2, opacity: 0 }, g);
      var aBC = S("path", { d: "M 545 148 Q 617 112 690 148", fill: "none", stroke: C.orange, "stroke-width": 2, opacity: 0 }, g);
      var aAC = S("path", { d: "M 205 208 Q 480 262 755 208", fill: "none", stroke: C.dim, "stroke-width": 2, "stroke-dasharray": "6 6", opacity: 0 }, g);
      var sAB = TX(g, 342, 108, "0.9798", { "font-size": 15, fill: C.teal, "text-anchor": "middle", "font-family": MONO, "font-weight": 700, opacity: 0 });
      var sBC = TX(g, 617, 108, "0.3975", { "font-size": 15, fill: C.orange, "text-anchor": "middle", "font-family": MONO, "font-weight": 700, opacity: 0 });
      var sAC = TX(g, 480, 256, "0.2060", { "font-size": 15, fill: C.dim, "text-anchor": "middle", "font-family": MONO, opacity: 0 });
      /* merged chip + bracket */
      var mC = chip(277, 150, 131, "AB (0.99, 0.1)", C.teal);
      mC.r.setAttribute("opacity", 0); mC.t.setAttribute("opacity", 0);
      var brk = S("path", { d: "M 342 268 L 342 284 L 755 284 L 755 268", fill: "none", stroke: C.teal, "stroke-width": 2, opacity: 0 }, g);
      var brkT = TX(g, 548, 308, "2 speakers", { "font-size": 16, fill: C.teal, "text-anchor": "middle", "font-weight": 700, opacity: 0 });
      var note = TX(g, 140, 348, "d(AB, C) = 1 − 0.3033 = 0.6967 — still far apart, so we stop at K = 2.", { "font-size": 15, fill: C.sub, opacity: 0 });
      var cnt = makeCounters(g, [
        { x: 180, label: "segments", c: C.ink },
        { x: 480, label: "speakers", c: C.teal },
        { x: 780, label: "cos(AB, C)", c: C.purple, fs: 34 }
      ]);
      cnt.set(["3", "2", "0.3033"]);
      return {
        update: function (t) {
          var p = ease(t);
          aAB.setAttribute("opacity", clamp(p * 4, 0, 1));
          aBC.setAttribute("opacity", clamp(p * 4 - 0.3, 0, 1));
          aAC.setAttribute("opacity", clamp(p * 4 - 0.6, 0, 1) * 0.8);
          sAB.setAttribute("opacity", clamp(p * 4 - 0.2, 0, 1));
          sBC.setAttribute("opacity", clamp(p * 4 - 0.5, 0, 1));
          sAC.setAttribute("opacity", clamp(p * 4 - 0.8, 0, 1));
          /* merge: A and B slide together and fade; merged chip fades in */
          var m = clamp((p - 0.35) / 0.25, 0, 1);
          cA.r.setAttribute("x", 140 + 70 * m); cA.t.setAttribute("x", 205 + 70 * m);
          cB.r.setAttribute("x", 415 - 70 * m); cB.t.setAttribute("x", 480 - 70 * m);
          var fade = 1 - clamp((p - 0.45) / 0.15, 0, 1);
          var els = [cA.r, cA.t, cB.r, cB.t, aAB, sAB, aBC, sBC], j;
          for (j = 0; j < els.length; j++) els[j].setAttribute("opacity", fade);
          var mi = clamp((p - 0.55) / 0.15, 0, 1);
          mC.r.setAttribute("opacity", mi); mC.t.setAttribute("opacity", mi);
          var bk = clamp((p - 0.72) / 0.15, 0, 1);
          brk.setAttribute("opacity", bk); brkT.setAttribute("opacity", bk);
          note.setAttribute("opacity", clamp((p - 0.8) / 0.15, 0, 1));
        }
      };
    });

  /* ---------- scene 4 — DER scores the timeline ---------- */
  step("Scene 4 — DER charges every wrong second: false alarms, misses and speaker swaps, over total speaker-time.",
    "Lower is better; 0.10 means one tenth of the reference speech time was mislabeled.",
    function (g) {
      var x0 = 110, ps = 68; /* 68 px per second */
      TX(g, 40, 128, "reference vs hypothesis, in seconds", { "font-size": 17, fill: C.ink, "font-weight": 700 });
      var j, tx;
      for (j = 0; j <= 2; j++) {
        var gx = x0 + j * 5 * ps;
        S("line", { x1: gx, y1: 140, x2: gx, y2: 284, stroke: C.line, "stroke-width": 1 }, g);
        TX(g, gx, 302, (j * 5) + " s", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      }
      TX(g, 62, 170, "ref", { "font-size": 16, fill: C.teal, "text-anchor": "end", "font-weight": 700 });
      TX(g, 62, 230, "hyp", { "font-size": 16, fill: C.orange, "text-anchor": "end", "font-weight": 700 });
      var refBar = S("rect", { x: x0, y: 152, width: 0, height: 26, rx: 4, fill: C.teal, opacity: 0.85 }, g);
      var hypBar = S("rect", { x: x0 + 0.5 * ps, y: 212, width: 0, height: 26, rx: 4, fill: C.orange, opacity: 0.85 }, g);
      var missR = S("rect", { x: x0, y: 152, width: 0.5 * ps, height: 26, rx: 4, fill: C.red, opacity: 0 }, g);
      var faR = S("rect", { x: x0 + 10 * ps, y: 212, width: 0.5 * ps, height: 26, rx: 4, fill: C.red, opacity: 0 }, g);
      var missT = TX(g, x0 + 17, 144, "Miss 0.5 s", { "font-size": 14, fill: C.red, "text-anchor": "middle", "font-family": MONO, opacity: 0 });
      var faT = TX(g, x0 + 10.17 * ps, 262, "FA 0.5 s", { "font-size": 14, fill: C.red, "text-anchor": "middle", "font-family": MONO, opacity: 0 });
      var f1 = TX(g, x0, 336, "DER = (FA + Miss + SpkErr) / Total", { "font-size": 17, fill: C.ink, "font-family": MONO, "font-weight": 700, opacity: 0 });
      var f2 = TX(g, x0, 366, "= (0.5 + 0.5 + 0) / 10 = 0.10", { "font-size": 17, fill: C.teal, "font-family": MONO, "font-weight": 700, opacity: 0 });
      var nt = TX(g, x0, 394, "one speaker throughout → optimal mapping gives SpkErr = 0.", { "font-size": 15, fill: C.sub, opacity: 0 });
      var cnt = makeCounters(g, [
        { x: 180, label: "FA (s)", c: C.red },
        { x: 480, label: "Miss (s)", c: C.red },
        { x: 780, label: "DER", c: C.teal }
      ]);
      cnt.set(["0.5", "0.5", "0.10"]);
      return {
        update: function (t) {
          var p = ease(t);
          refBar.setAttribute("width", 10 * ps * clamp(p * 2, 0, 1));
          hypBar.setAttribute("width", 10 * ps * clamp(p * 2 - 0.25, 0, 1));
          var o = clamp((p - 0.55) / 0.2, 0, 1);
          missR.setAttribute("opacity", o * 0.9); faR.setAttribute("opacity", o * 0.9);
          missT.setAttribute("opacity", o); faT.setAttribute("opacity", o);
          f1.setAttribute("opacity", clamp((p - 0.7) / 0.15, 0, 1));
          f2.setAttribute("opacity", clamp((p - 0.8) / 0.15, 0, 1));
          nt.setAttribute("opacity", clamp((p - 0.88) / 0.12, 0, 1));
        }
      };
    });

  /* ---------- timing + mount ---------- */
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
    TX(svg, 40, 54, "VAD & diarization: speech regions → speakers", { "font-size": 30, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Frame energies decide where speech is; embedding similarity decides who said it; DER scores the timeline.", { "font-size": 17, fill: C.sub });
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