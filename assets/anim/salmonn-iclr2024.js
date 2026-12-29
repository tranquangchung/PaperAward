/* SALMONN (ICLR 2024, arXiv 2310.13289): Towards Generic Hearing Abilities for LLMs — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/socher-emnlp2013.js.
 * Usage: <script src="assets/anim/salmonn-iclr2024.js"></script>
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
  function mulberry32(seed) {
    var a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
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
  /* vertical dashed arrow pointing down */
  function darr(g, x, y1, y2, color, w) {
    var ln = S("line", { x1: x, y1: y1, x2: x, y2: y2, stroke: color, "stroke-width": w || 2, "stroke-dasharray": "5 4", opacity: 0 }, g);
    var hd = S("path", { d: "M" + x + " " + y2 + " l-5 -9 h10 z", fill: color, opacity: 0 }, g);
    return {
      g: ln, hd: hd,
      grow: function (e) {
        ln.setAttribute("y2", y1 + (y2 - y1) * e);
        hd.setAttribute("opacity", e > 0.9 ? 1 : 0);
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
  function nfmt(v) { return String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ","); }

  /* ---------- scene 1: the two frozen ears ---------- */
  step("two frozen ears: Whisper for speech, BEATs for everything else",
       "Eq. 1: concatenate the two encoders frame-by-frame at 50 Hz — neither ear is trained",
       function (g) {
    var eq = TX(g, 480, 130, "h(t) = [ h_W(t) ; h_B(t) ]        (Eq. 1 — both encoders frozen)", { "font-size": 18, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
    /* waveform */
    var bars = [], rnd = mulberry32(5), i, h;
    for (i = 0; i < 16; i++) {
      h = 12 + rnd() * 74;
      bars.push(S("rect", { x: 56 + i * 9, y: 258 - h / 2, width: 6, height: h, rx: 2, fill: C.sub, opacity: 0 }, g));
    }
    var wlab = TX(g, 128, 316, "30 s of audio", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 });
    /* encoder boxes */
    var wB = S("rect", { x: 252, y: 182, width: 224, height: 58, rx: 10, fill: "rgba(90,167,240,0.10)", stroke: C.blue, "stroke-width": 1.8, opacity: 0 }, g);
    var wT = TX(g, 364, 206, "Whisper-Large-v2", { "font-size": 16, "font-weight": 800, fill: C.blue, "text-anchor": "middle", opacity: 0 });
    var wS = TX(g, 364, 226, "speech features · frozen", { "font-size": 12, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    var bB = S("rect", { x: 252, y: 274, width: 224, height: 58, rx: 10, fill: "rgba(45,212,167,0.10)", stroke: C.teal, "stroke-width": 1.8, opacity: 0 }, g);
    var bT = TX(g, 364, 298, "BEATs", { "font-size": 16, "font-weight": 800, fill: C.teal, "text-anchor": "middle", opacity: 0 });
    var bS = TX(g, 364, 318, "non-speech audio · frozen", { "font-size": 12, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    var a1 = arrow(g, 202, 211, 42, C.blue, 2.2);
    var a2 = arrow(g, 202, 303, 42, C.teal, 2.2);
    /* merge */
    var mB = S("rect", { x: 560, y: 230, width: 190, height: 62, rx: 10, fill: "#182029", stroke: C.orange, "stroke-width": 1.8, opacity: 0 }, g);
    var mT = TX(g, 655, 256, "concat", { "font-size": 16, "font-weight": 800, fill: C.orange, "text-anchor": "middle", opacity: 0 });
    var mS = TX(g, 655, 276, "frame-by-frame @ 50 Hz", { "font-size": 12, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    var a3 = arrow(g, 482, 211, 70, C.blue, 2);
    var a4 = arrow(g, 482, 303, 70, C.teal, 2);
    /* output: interleaved frame pairs */
    var fr = [], j;
    for (i = 0; i < 18; i++) {
      fr.push(S("rect", { x: 782 + i * 7, y: 226, width: 5, height: 20, rx: 1, fill: C.blue, opacity: 0 }, g));
      fr.push(S("rect", { x: 782 + i * 7, y: 248, width: 5, height: 20, rx: 1, fill: C.teal, opacity: 0 }, g));
    }
    var a5 = arrow(g, 756, 257, 20, C.orange, 2);
    var flab = TX(g, 845, 296, "one frame pair", { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    var flab2 = TX(g, 845, 314, "per 20 ms", { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 });
    var note = TX(g, 480, 370, "30 s of audio = 1,500 frame pairs — the raw material for scene 2", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 });
    var ct = makeCounters(g, [
      { x: 180, c: C.ink, label: "frozen audio encoders" },
      { x: 480, c: C.orange, label: "Hz — frame rate of both ears" },
      { x: 780, c: C.teal, label: "trainable params in the ears" }
    ]);
    return {
      update: function (t) {
        eq.setAttribute("opacity", ease(t / 0.1));
        for (i = 0; i < bars.length; i++) bars[i].setAttribute("opacity", 0.8 * ease((t - 0.04 - i * 0.008) / 0.08));
        wlab.setAttribute("opacity", ease((t - 0.12) / 0.08));
        a1.grow(ease((t - 0.16) / 0.08));
        var we = ease((t - 0.2) / 0.1);
        wB.setAttribute("opacity", we); wT.setAttribute("opacity", we); wS.setAttribute("opacity", we);
        a2.grow(ease((t - 0.3) / 0.08));
        var be = ease((t - 0.34) / 0.1);
        bB.setAttribute("opacity", be); bT.setAttribute("opacity", be); bS.setAttribute("opacity", be);
        a3.grow(ease((t - 0.46) / 0.08));
        a4.grow(ease((t - 0.5) / 0.08));
        var me = ease((t - 0.56) / 0.1);
        mB.setAttribute("opacity", me); mT.setAttribute("opacity", me); mS.setAttribute("opacity", me);
        a5.grow(ease((t - 0.66) / 0.06));
        for (i = 0; i < fr.length; i++) fr[i].setAttribute("opacity", ease((t - 0.7 - i * 0.012) / 0.06) * 0.9);
        flab.setAttribute("opacity", ease((t - 0.82) / 0.08));
        flab2.setAttribute("opacity", ease((t - 0.84) / 0.08));
        note.setAttribute("opacity", ease((t - 0.88) / 0.1));
        ct.set(["2", "50", "0"]);
      }
    };
  });

  /* ---------- scene 2: window-level Q-Former ---------- */
  step("window-level Q-Former: one tiny query turns 0.33 s of audio into one token",
       "Eq. 2: N = 1 trainable query per window, L = 17 frames → one token, monotonic with time",
       function (g) {
    var note = TX(g, 480, 124, "cut the 50 Hz frame stream into windows of L = 17 frames (~0.33 s) — each window is a mini-image", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 });
    /* frame strip: 34 frames alternating blue/teal */
    var strip = [], i;
    for (i = 0; i < 34; i++) {
      strip.push(S("rect", { x: 90 + i * 22, y: 156, width: 18, height: 30, rx: 3, fill: i % 2 ? C.teal : C.blue, opacity: 0 }, g));
    }
    /* highlight first window */
    var hl = S("rect", { x: 84, y: 148, width: 378, height: 46, rx: 8, fill: "none", stroke: C.orange, "stroke-width": 2.2, opacity: 0 }, g);
    var hlab = TX(g, 273, 218, "window 1: 17 frames ≈ 0.33 s", { "font-size": 13, "font-weight": 600, fill: C.orange, "text-anchor": "middle", opacity: 0 });
    /* trainable query */
    var qB = S("rect", { x: 218, y: 244, width: 116, height: 40, rx: 8, fill: "rgba(245,166,35,0.12)", stroke: C.orange, "stroke-width": 2, opacity: 0 }, g);
    var qT = TX(g, 276, 269, "Q*  (trainable)", { "font-size": 14, "font-weight": 700, fill: C.orange, "text-anchor": "middle", opacity: 0 });
    var qa = darr(g, 276, 198, 240, C.orange, 2.2);
    /* output token for window 1 */
    var t1 = S("rect", { x: 258, y: 308, width: 36, height: 30, rx: 6, fill: "rgba(245,166,35,0.2)", stroke: C.orange, "stroke-width": 1.8, opacity: 0 }, g);
    var t1t = TX(g, 276, 328, "tok", { "font-size": 12, "font-weight": 700, fill: C.orange, "text-anchor": "middle", opacity: 0 });
    var qa2 = darr(g, 276, 288, 302, C.orange, 2.2);
    var eq2 = TX(g, 480, 380, "one query  ×  one window  →  one audio token   (Eq. 2)", { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
    /* right: token row below the strip — one token per window */
    var row = [], j;
    for (i = 0; i < 12; i++) {
      row.push(S("rect", { x: 500 + i * 26, y: 250, width: 20, height: 30, rx: 4, fill: i === 0 ? C.orange : C.teal, opacity: 0 }, g));
    }
    var dots = TX(g, 830, 272, "…", { "font-size": 22, "font-weight": 800, fill: C.dim, opacity: 0 });
    var rlab = TX(g, 655, 316, "88 tokens per 30 s of audio", { "font-size": 14, "font-weight": 600, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    var rnote = TX(g, 655, 342, "monotonic: token i always covers the same time slice", { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 });
    var ct = makeCounters(g, [
      { x: 180, c: C.blue, label: "frames per window (L)" },
      { x: 480, c: C.orange, label: "trainable query per window (N)" },
      { x: 780, c: C.teal, label: "audio tokens per 30 s" }
    ]);
    return {
      update: function (t) {
        note.setAttribute("opacity", ease(t / 0.08));
        for (i = 0; i < strip.length; i++) strip[i].setAttribute("opacity", 0.85 * ease((t - 0.04 - i * 0.012) / 0.06));
        var he = ease((t - 0.5) / 0.1);
        hl.setAttribute("opacity", he); hlab.setAttribute("opacity", he);
        qa.grow(ease((t - 0.56) / 0.08));
        var qe = ease((t - 0.62) / 0.08);
        qB.setAttribute("opacity", qe); qT.setAttribute("opacity", qe);
        qa2.grow(ease((t - 0.7) / 0.08));
        var te = ease((t - 0.74) / 0.08);
        t1.setAttribute("opacity", te); t1t.setAttribute("opacity", te);
        eq2.setAttribute("opacity", ease((t - 0.8) / 0.1));
        for (i = 0; i < row.length; i++) row[i].setAttribute("opacity", ease((t - 0.36 - i * 0.02) / 0.06) * 0.9);
        dots.setAttribute("opacity", ease((t - 0.6) / 0.08));
        rlab.setAttribute("opacity", ease((t - 0.64) / 0.08));
        rnote.setAttribute("opacity", ease((t - 0.86) / 0.08));
        ct.set(["17", "1", "88"]);
      }
    };
  });
  /* ---------- scene 3: frozen brain with LoRA glue ---------- */
  step("frozen brain: 88 audio tokens join the prompt inside Vicuna-13B — only LoRA learns",
       "rank-8 LoRA on attention q/v, scaling 4.0 · total trainable: ~33M params = 0.24% of the model",
       function (g) {
    var note = TX(g, 480, 126, "the Q-Former tokens are aligned with the LLM input space; LoRA aligns its output space", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 });
    /* audio tokens in */
    var toks = [], i;
    for (i = 0; i < 8; i++) toks.push(S("rect", { x: 70 + i * 22, y: 180, width: 16, height: 26, rx: 3, fill: C.teal, opacity: 0 }, g));
    var dots = TX(g, 258, 200, "…", { "font-size": 18, "font-weight": 800, fill: C.dim, opacity: 0 });
    var tlab = TX(g, 148, 228, "88 audio tokens", { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 });
    /* prompt card */
    var pB = S("rect", { x: 60, y: 252, width: 216, height: 56, rx: 8, fill: "#182029", stroke: C.line, "stroke-width": 1.4, opacity: 0 }, g);
    var pT = TX(g, 168, 276, "“Please describe the audio.”", { "font-size": 13, "font-weight": 600, fill: C.ink, "text-anchor": "middle", opacity: 0 });
    var pS = TX(g, 168, 296, "+ instruction prompt (text)", { "font-size": 12, fill: C.dim, "text-anchor": "middle", opacity: 0 });
    /* big LLM box */
    var a1 = arrow(g, 292, 196, 66, C.sub, 2.4);
    var a2 = arrow(g, 282, 280, 76, C.sub, 2.4);
    var L = S("rect", { x: 372, y: 158, width: 356, height: 196, rx: 12, fill: "rgba(90,167,240,0.06)", stroke: C.blue, "stroke-width": 2, opacity: 0 }, g);
    var LT = TX(g, 550, 196, "Vicuna-13B", { "font-size": 22, "font-weight": 800, fill: C.blue, "text-anchor": "middle", opacity: 0 });
    var LS = TX(g, 550, 220, "frozen — all 13B params", { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    /* LoRA chips on attention */
    var l1 = S("rect", { x: 420, y: 246, width: 120, height: 44, rx: 8, fill: "rgba(245,166,35,0.14)", stroke: C.orange, "stroke-width": 1.8, opacity: 0 }, g);
    var l1t = TX(g, 480, 266, "W_q + LoRA", { "font-size": 13, "font-weight": 700, fill: C.orange, "text-anchor": "middle", opacity: 0 });
    var l1s = TX(g, 480, 282, "rank 8", { "font-size": 11, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    var l2 = S("rect", { x: 560, y: 246, width: 120, height: 44, rx: 8, fill: "rgba(245,166,35,0.14)", stroke: C.orange, "stroke-width": 1.8, opacity: 0 }, g);
    var l2t = TX(g, 620, 266, "W_v + LoRA", { "font-size": 13, "font-weight": 700, fill: C.orange, "text-anchor": "middle", opacity: 0 });
    var l2s = TX(g, 620, 282, "rank 8", { "font-size": 11, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    var lS = TX(g, 550, 322, "scaling factor 4.0 — the knob of scene 5", { "font-size": 13, fill: C.orange, "text-anchor": "middle", opacity: 0 });
    /* output */
    var a3 = arrow(g, 736, 256, 60, C.teal, 2.4);
    var oB = S("rect", { x: 800, y: 226, width: 132, height: 64, rx: 8, fill: "#182029", stroke: C.teal, "stroke-width": 1.6, opacity: 0 }, g);
    var oT = TX(g, 866, 252, "response", { "font-size": 14, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 });
    var oS = TX(g, 866, 272, "free-form text", { "font-size": 12, fill: C.dim, "text-anchor": "middle", opacity: 0 });
    var bud = TX(g, 550, 384, "trainable budget: Q-Former + LoRA ≈ 33M params — 0.24% of the whole system", { "font-size": 14, "font-weight": 600, fill: C.ink, "text-anchor": "middle", opacity: 0 });
    var ct = makeCounters(g, [
      { x: 180, c: C.blue, label: "LLM params, frozen" },
      { x: 480, c: C.orange, label: "trainable glue params" },
      { x: 780, c: C.teal, label: "trainable share of the model" }
    ]);
    return {
      update: function (t) {
        note.setAttribute("opacity", ease(t / 0.08));
        for (i = 0; i < toks.length; i++) toks[i].setAttribute("opacity", ease((t - 0.04 - i * 0.014) / 0.06) * 0.9);
        dots.setAttribute("opacity", ease((t - 0.16) / 0.06));
        tlab.setAttribute("opacity", ease((t - 0.18) / 0.08));
        var pe = ease((t - 0.1) / 0.1);
        pB.setAttribute("opacity", pe); pT.setAttribute("opacity", pe); pS.setAttribute("opacity", pe);
        a1.grow(ease((t - 0.22) / 0.08));
        a2.grow(ease((t - 0.26) / 0.08));
        var le = ease((t - 0.32) / 0.1);
        L.setAttribute("opacity", le); LT.setAttribute("opacity", le); LS.setAttribute("opacity", le);
        var ce = ease((t - 0.44) / 0.1);
        l1.setAttribute("opacity", ce); l1t.setAttribute("opacity", ce); l1s.setAttribute("opacity", ce);
        l2.setAttribute("opacity", ce); l2t.setAttribute("opacity", ce); l2s.setAttribute("opacity", ce);
        lS.setAttribute("opacity", ease((t - 0.52) / 0.08));
        a3.grow(ease((t - 0.58) / 0.08));
        var oe = ease((t - 0.64) / 0.1);
        oB.setAttribute("opacity", oe); oT.setAttribute("opacity", oe); oS.setAttribute("opacity", oe);
        bud.setAttribute("opacity", ease((t - 0.76) / 0.1));
        ct.set(["13B", String(Math.round(33 * ease((t - 0.4) / 0.25))) + "M", "0.24%"]);
      }
    };
  });
  /* ---------- scene 4: task over-fitting and the Bayes split ---------- */
  step("the bug: after instruction tuning, every new instruction gets answered with a transcript",
       "Eq. 3: months of ASR training inflate P(Y|X) for transcript-shaped text — the instruction factor can't fight it",
       function (g) {
    var note = TX(g, 480, 124, "task over-fitting: the model is asked for something new and dictates anyway", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 });
    /* left: audio + instruction */
    var aB = S("rect", { x: 60, y: 158, width: 180, height: 44, rx: 8, fill: "#182029", stroke: C.line, opacity: 0 }, g);
    var aT = TX(g, 150, 185, "audio X (gunshots…)", { "font-size": 13, "font-weight": 600, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    var iB = S("rect", { x: 60, y: 218, width: 180, height: 58, rx: 8, fill: "rgba(90,167,240,0.10)", stroke: C.blue, "stroke-width": 1.6, opacity: 0 }, g);
    var iT = TX(g, 150, 242, "instruction I:", { "font-size": 12, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    var iT2 = TX(g, 150, 262, "“write a story”", { "font-size": 14, "font-weight": 700, fill: C.blue, "text-anchor": "middle", opacity: 0 });
    var aa = arrow(g, 248, 232, 58, C.sub, 2.4);
    /* model */
    var MB = S("rect", { x: 316, y: 168, width: 148, height: 100, rx: 10, fill: "rgba(90,167,240,0.06)", stroke: C.blue, "stroke-width": 1.8, opacity: 0 }, g);
    var MT = TX(g, 390, 210, "SALMONN", { "font-size": 15, "font-weight": 800, fill: C.blue, "text-anchor": "middle", opacity: 0 });
    var MS = TX(g, 390, 232, "after stage 2", { "font-size": 12, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    /* wanted vs actual */
    var wa = S("line", { x1: 470, y1: 200, x2: 590, y2: 176, stroke: C.line, "stroke-width": 2, "stroke-dasharray": "6 5", opacity: 0 }, g);
    var wT = TX(g, 600, 168, "wanted: “The sea was calm…”", { "font-size": 14, "font-weight": 600, fill: C.dim, opacity: 0 });
    var wS = TX(g, 600, 188, "(a story — never produced)", { "font-size": 12, fill: C.dim, opacity: 0 });
    var ra = arrow(g, 470, 248, 116, C.red, 2.6);
    var rB = S("rect", { x: 596, y: 228, width: 300, height: 52, rx: 8, fill: "rgba(244,88,122,0.10)", stroke: C.red, "stroke-width": 1.8, opacity: 0 }, g);
    var rT = TX(g, 746, 250, "actual: “The man said …”", { "font-size": 15, "font-weight": 700, fill: C.red, "text-anchor": "middle", opacity: 0 });
    var rS = TX(g, 746, 270, "a transcription, for every instruction", { "font-size": 12, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    /* Eq. 3 */
    var eq = TX(g, 480, 330, "P(Y | X, I) = P(Y | X) · P(I | Y, X) / P(I | X)      (Eq. 3)", { "font-size": 18, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
    var e1 = TX(g, 300, 366, "intrinsic audio LM —", { "font-size": 13, fill: C.red, "text-anchor": "middle", opacity: 0 });
    var e2 = TX(g, 300, 384, "trained to crave transcripts", { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 });
    var e3 = TX(g, 680, 366, "instruction factor —", { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    var e4 = TX(g, 680, 384, "too weak to win alone", { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 });
    var ln1 = S("line", { x1: 300, y1: 344, x2: 300, y2: 350, stroke: C.red, "stroke-width": 1.4, opacity: 0 }, g);
    var ln2 = S("line", { x1: 680, y1: 344, x2: 680, y2: 350, stroke: C.line, "stroke-width": 1.4, opacity: 0 }, g);
    var ct = makeCounters(g, [
      { x: 180, c: C.blue, label: "instruction tasks trained (Table 1)" },
      { x: 480, c: C.red, label: "Story following-rate before fix" },
      { x: 780, c: C.teal, label: "ASR %WER — never the problem" }
    ]);
    return {
      update: function (t) {
        note.setAttribute("opacity", ease(t / 0.08));
        var ae = ease((t - 0.05) / 0.1);
        aB.setAttribute("opacity", ae); aT.setAttribute("opacity", ae);
        iB.setAttribute("opacity", ae); iT.setAttribute("opacity", ae); iT2.setAttribute("opacity", ae);
        aa.grow(ease((t - 0.16) / 0.08));
        var me = ease((t - 0.22) / 0.1);
        MB.setAttribute("opacity", me); MT.setAttribute("opacity", me); MS.setAttribute("opacity", me);
        wa.setAttribute("opacity", ease((t - 0.32) / 0.08));
        wT.setAttribute("opacity", ease((t - 0.34) / 0.08));
        wS.setAttribute("opacity", ease((t - 0.36) / 0.08));
        ra.grow(ease((t - 0.42) / 0.1));
        var re = ease((t - 0.52) / 0.1);
        rB.setAttribute("opacity", re); rT.setAttribute("opacity", re); rS.setAttribute("opacity", re);
        eq.setAttribute("opacity", ease((t - 0.62) / 0.1));
        ln1.setAttribute("opacity", ease((t - 0.72) / 0.08));
        ln2.setAttribute("opacity", ease((t - 0.72) / 0.08));
        e1.setAttribute("opacity", ease((t - 0.74) / 0.08));
        e2.setAttribute("opacity", ease((t - 0.76) / 0.08));
        e3.setAttribute("opacity", ease((t - 0.8) / 0.08));
        e4.setAttribute("opacity", ease((t - 0.82) / 0.08));
        ct.set(["12", "0.00", "2.1"]);
      }
    };
  });
  /* ---------- scene 5: the LoRA scaling knob (Fig. 3) ---------- */
  step("the knob: discount LoRA at test time and the abilities switch on at ≈ 2.0",
       "Fig. 3: scaling 4.0 → 0 at inference — emergent accuracy jumps around ~2.0, %PER drops, no training",
       function (g) {
    var note = TX(g, 480, 124, "LoRA output is W + s·ΔW: shrinking the scaling factor s softens the biased intrinsic LM", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 });
    /* axes: x = scaling 4 (left) → 0 (right) */
    var X0 = 140, X1 = 880, YB = 380, YH = 210;
    function sx(s) { return X0 + (4 - s) / 4 * (X1 - X0); }
    S("line", { x1: X0, y1: YB, x2: X1, y2: YB, stroke: C.line, "stroke-width": 1.6 }, g);
    S("line", { x1: X0, y1: YB, x2: X0, y2: YB - YH - 10, stroke: C.line, "stroke-width": 1.6 }, g);
    var xl = TX(g, 800, 402, "LoRA scaling s  →", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
    var xt4 = TX(g, sx(4), 400, "4.0", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
    var xt2 = TX(g, sx(2), 400, "≈2.0", { "font-size": 13, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
    var yl = TX(g, 90, 160, "performance", { "font-size": 13, fill: C.dim });
    /* FR curve: sigmoid jump at s ≈ 2.1, high for small s */
    var pts = [], i, s, v;
    for (i = 0; i <= 48; i++) {
      s = 4 - i / 12;
      v = 1 / (1 + Math.exp((s - 2.1) * 6));
      pts.push(sx(s).toFixed(1) + "," + (YB - YH * (0.06 + 0.88 * v)).toFixed(1));
    }
    var frLine = S("polyline", { points: pts.join(" "), fill: "none", stroke: C.teal, "stroke-width": 3, opacity: 0 }, g);
    /* %PER curve: flat then drops below s ≈ 2.2 */
    var pts2 = [];
    for (i = 0; i <= 48; i++) {
      s = 4 - i / 12;
      v = 1 / (1 + Math.exp((s - 2.2) * 5));      /* 1 at large s, 0 at small s */
      pts2.push(sx(s).toFixed(1) + "," + (YB - YH * (0.35 + 0.3 * v) * (1 - 0.55 * (1 - v))).toFixed(1));
    }
    var perLine = S("polyline", { points: pts2.join(" "), fill: "none", stroke: C.orange, "stroke-width": 2.6, "stroke-dasharray": "1 0", opacity: 0 }, g);
    /* legend */
    var lg1 = S("line", { x1: 620, y1: 168, x2: 660, y2: 168, stroke: C.teal, "stroke-width": 3 }, g);
    var lg1t = TX(g, 668, 173, "emergent ability (accuracy / FR)", { "font-size": 13, fill: C.sub });
    var lg2 = S("line", { x1: 620, y1: 192, x2: 660, y2: 192, stroke: C.orange, "stroke-width": 2.6 }, g);
    var lg2t = TX(g, 668, 197, "PR %PER (lower is better)", { "font-size": 13, fill: C.sub });
    /* trigger marker */
    var mk = S("line", { x1: sx(2), y1: YB, x2: sx(2), y2: YB - YH, stroke: C.orange, "stroke-width": 1.6, "stroke-dasharray": "5 4", opacity: 0 }, g);
    var mkl = TX(g, sx(2) - 50, 258, "switch-on point:", { "font-size": 14, "font-weight": 700, fill: C.orange, "text-anchor": "end", opacity: 0 });
    var mkl2 = TX(g, sx(2) - 50, 278, "SQQA · Story · SAC jump up", { "font-size": 13, fill: C.sub, "text-anchor": "end", opacity: 0 });
    var mkl3 = TX(g, sx(2) - 50, 296, "while ASR keeps transcribing", { "font-size": 13, fill: C.sub, "text-anchor": "end", opacity: 0 });
    var punch = TX(g, 170, 210, "the paper attributes the emergence to LoRA scaling (Fig. 3)", { "font-size": 14, "font-weight": 600, fill: C.ink, opacity: 0 });
    var punch2 = TX(g, 170, 232, "hurts trained tasks → it returns as stage 3", { "font-size": 14, fill: C.sub, opacity: 0 });
    var ct = makeCounters(g, [
      { x: 180, c: C.sub, label: "scaling used in training" },
      { x: 480, c: C.orange, label: "scaling where abilities switch on" },
      { x: 780, c: C.teal, label: "training steps needed for this" }
    ]);
    return {
      update: function (t) {
        note.setAttribute("opacity", ease(t / 0.08));
        frLine.setAttribute("opacity", ease((t - 0.1) / 0.06));
        frLine.setAttribute("stroke-dasharray", "none");
        var per = Math.round(48 * clamp((t - 0.1) / 0.4, 0, 1));
        frLine.setAttribute("points", pts.slice(0, 1 + per).join(" "));
        perLine.setAttribute("opacity", ease((t - 0.2) / 0.06));
        perLine.setAttribute("points", pts2.slice(0, 1 + Math.round(48 * clamp((t - 0.2) / 0.4, 0, 1))).join(" "));
        lg1.setAttribute("opacity", ease((t - 0.15) / 0.08));
        lg1t.setAttribute("opacity", ease((t - 0.15) / 0.08));
        lg2.setAttribute("opacity", ease((t - 0.25) / 0.08));
        lg2t.setAttribute("opacity", ease((t - 0.25) / 0.08));
        var me = ease((t - 0.56) / 0.1);
        mk.setAttribute("opacity", me);
        mkl.setAttribute("opacity", ease((t - 0.6) / 0.08));
        mkl2.setAttribute("opacity", ease((t - 0.64) / 0.08));
        mkl3.setAttribute("opacity", ease((t - 0.68) / 0.08));
        punch.setAttribute("opacity", ease((t - 0.8) / 0.1));
        punch2.setAttribute("opacity", ease((t - 0.84) / 0.1));
        ct.set(["4.0", "≈2.0", "0"]);
      }
    };
  });
  /* ---------- scene 6: headline — activation tuning (Table 3b) ---------- */
  step("headline: 12 self-written stories wake the emergent abilities — ASR unmoved",
       "Table 3(b): Story FR 0.00→1.00, SQQA FR 0.29→0.98, SAC FR 0.04→0.73 · ASR %WER stays at 2.1",
       function (g) {
    var note = TX(g, 480, 124, "activation tuning: 12 steps, one self-written story each — the intrinsic LM gets a taste of non-transcript text", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 });
    var base = 376, i;
    S("line", { x1: 60, y1: base, x2: 920, y2: base, stroke: C.line, "stroke-width": 1.4 }, g);
    var groups = [
      { x: 150, name: "Story FR", before: 0.0, after: 1.0, afterC: C.teal },
      { x: 350, name: "SQQA FR", before: 0.29, after: 0.98, afterC: C.teal },
      { x: 550, name: "SAC FR", before: 0.04, after: 0.73, afterC: C.teal },
      { x: 780, name: "ASR %WER", before: 2.1, after: 2.1, afterC: C.sub, inv: true }
    ];
    var bars = [], vlab = [], glab = [], maxV = [1.05, 1.05, 1.05, 2.6];
    for (i = 0; i < 4; i++) {
      var gr = groups[i];
      bars.push({
        b: S("rect", { x: gr.x - 64, y: base, width: 52, height: 0, rx: 4, fill: i === 3 ? C.dim : C.line, opacity: 0.85 }, g),
        a: S("rect", { x: gr.x + 6, y: base, width: 52, height: 0, rx: 4, fill: gr.afterC, opacity: 0.9 }, g),
        vb: TX(g, gr.x - 38, base - 8, gr.before.toFixed(2), { "font-size": 14, "font-weight": 700, fill: C.dim, "text-anchor": "middle", opacity: 0 }),
        va: TX(g, gr.x + 32, base - 8, gr.after.toFixed(2), { "font-size": 15, "font-weight": 800, fill: gr.afterC, "text-anchor": "middle", opacity: 0 })
      });
      glab.push(TX(g, gr.x, base + 20, gr.name, { "font-size": 14, "font-weight": 700, fill: i === 3 ? C.dim : C.sub, "text-anchor": "middle", opacity: 0 }));
    }
    var legB = TX(g, 620, 186, "dark = before · teal = after 12 story steps", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
    var punch = TX(g, 480, 152, "emergent abilities appear — storytelling, co-reasoning — without retraining the ears or the brain", { "font-size": 14, "font-weight": 600, fill: C.ink, "text-anchor": "middle", opacity: 0 });
    var ct = makeCounters(g, [
      { x: 180, c: C.teal, label: "Story FR after activation" },
      { x: 480, c: C.teal, label: "SQQA FR after activation" },
      { x: 780, c: C.sub, label: "ASR %WER (unchanged)" }
    ]);
    return {
      update: function (t) {
        note.setAttribute("opacity", ease(t / 0.08));
        for (i = 0; i < 4; i++) {
          var gr = groups[i];
          var mv = maxV[i];
          var eb = ease((t - 0.08 - i * 0.1) / 0.14);
          var hb = gr.before / mv * 200 * eb;
          bars[i].b.setAttribute("height", Math.max(gr.before > 0 ? 2 : 0, hb));
          bars[i].b.setAttribute("y", base - Math.max(gr.before > 0 ? 2 : 0, hb));
          bars[i].vb.setAttribute("opacity", eb);
          bars[i].vb.setAttribute("y", base - hb - 8);
          var ea = ease((t - 0.16 - i * 0.1) / 0.14);
          var ha = gr.after / mv * 200 * ea;
          bars[i].a.setAttribute("height", Math.max(gr.after > 0 ? 2 : 0, ha));
          bars[i].a.setAttribute("y", base - Math.max(gr.after > 0 ? 2 : 0, ha));
          bars[i].va.setAttribute("opacity", ea);
          bars[i].va.setAttribute("y", base - ha - 8);
          glab[i].setAttribute("opacity", ease((t - 0.1 - i * 0.1) / 0.1));
        }
        punch.setAttribute("opacity", ease((t - 0.78) / 0.1));
        ct.set([
          (ease((t - 0.2) / 0.3) * 1.0).toFixed(2),
          (0.29 + ease((t - 0.3) / 0.3) * (0.98 - 0.29)).toFixed(2),
          (2.1 + (1 - ease((t - 0.5) / 0.2)) * 0).toFixed(1)
        ]);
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
    TX(svg, 40, 54, "SALMONN: Teaching an LLM to Hear", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Two frozen ears, one frozen brain, 0.24% trainable glue — an audio-LLM recipe (ICLR 2024)", { "font-size": 17, fill: C.sub });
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