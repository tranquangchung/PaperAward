/* AudioPaLM — A Large Language Model That Can Speak and Listen (arXiv 2023) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/audiopalm-arxiv2023.js"></script>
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
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- palette (shared with the other PaperAward animations) ---------- */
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
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* =========================================================
   * Step 1 — audio becomes tokens: USM encoder, 40 ms frames,
   * k-means semantic codes, embedding matrix grows by 1024 rows.
   * ========================================================= */
  step(
    "AudioPaLM speaks the token language of speech: a quantized USM encoder turns 40 ms audio frames into one of 1024 discrete semantic codes (the USM-v2 quantizer is trained with an auxiliary ASR loss), and those codes get their own rows in PaLM's embedding table.",
    "1024 semantic tokens + the PaLM-2 8B text vocabulary — one joint token space",
    function (g) {
      var rnd = mulberry32(42);
      /* waveform strip */
      var wf = S("g", null, g);
      TX(wf, 40, 130, "input audio", { "font-size": 15, fill: C.dim });
      var pts = [];
      for (var i = 0; i <= 60; i++) {
        var amp = 26 * Math.sin(i * 0.55) * (0.4 + 0.6 * rnd());
        pts.push((40 + i * 3.4) + "," + (165 + amp));
      }
      S("polyline", { points: pts.join(" "), fill: "none", stroke: C.blue, "stroke-width": 2 }, wf);
      var op = S("g", { opacity: 0 }, wf);
      /* frames + USM encoder */
      var enc = S("g", { opacity: 0 }, g);
      S("rect", { x: 280, y: 130, width: 170, height: 64, rx: 10, fill: "#141b23", stroke: C.line }, enc);
      TX(enc, 365, 156, "USM encoder", { "font-size": 17, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      TX(enc, 365, 180, "mid-layer features", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
      /* 40 ms frame ticks */
      var fr = S("g", { opacity: 0 }, g);
      for (i = 0; i < 8; i++) S("line", { x1: 40 + i * 26, y1: 205, x2: 40 + i * 26, y2: 220, stroke: C.teal, "stroke-width": 2 }, fr);
      TX(fr, 260, 218, "…one frame every 40 ms", { "font-size": 13, fill: C.dim });
      /* token cells */
      var tk = S("g", { opacity: 0 }, g);
      TX(tk, 40, 262, "k-means → semantic token", { "font-size": 15, fill: C.dim });
      var cells = [];
      var labels = ["481", "7", "932", "156", "60", "771", "12", "508"];
      for (i = 0; i < 8; i++) {
        var cg = S("g", null, tk);
        S("rect", { x: 40 + i * 44, y: 274, width: 38, height: 30, rx: 6, fill: "#141b23", stroke: C.teal, "stroke-width": 1.4 }, cg);
        TX(cg, 59 + i * 44, 294, labels[i], { "font-size": 13, fill: C.teal, "text-anchor": "middle" });
        cells.push(cg);
      }
      /* embedding matrix */
      var em = S("g", { opacity: 0 }, g);
      TX(em, 40, 348, "PaLM embedding matrix", { "font-size": 15, fill: C.dim });
      var rows = S("g", null, em);
      for (i = 0; i < 10; i++) S("line", { x1: 40, y1: 358 + i * 8, x2: 190, y2: 358 + i * 8, stroke: C.line, "stroke-width": 3 }, rows);
      var newRows = S("g", { opacity: 0 }, em);
      for (i = 0; i < 4; i++) S("line", { x1: 40, y1: 438 + i * 8, x2: 190, y2: 438 + i * 8, stroke: C.teal, "stroke-width": 3 }, newRows);
      TX(em, 530, 340, "+1024 embedding rows, init to 0", { "font-size": 15, fill: C.teal });
      TX(em, 530, 364, "text tokens on top, audio tokens appended", { "font-size": 13, fill: C.dim });
      var arrow = S("g", { opacity: 0 }, g);
      S("line", { x1: 220, y1: 162, x2: 270, y2: 162, stroke: C.sub, "stroke-width": 2, "marker-end": "" }, arrow);
      S("line", { x1: 470, y1: 162, x2: 520, y2: 162, stroke: C.sub, "stroke-width": 2 }, arrow);
      /* right side: token id space */
      var sp = S("g", { opacity: 0 }, g);
      S("rect", { x: 530, y: 120, width: 390, height: 150, rx: 12, fill: "#141b23", stroke: C.line }, sp);
      TX(sp, 725, 152, "one joint vocabulary", { "font-size": 17, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      TX(sp, 725, 182, "PaLM text tokens", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
      var barT = S("rect", { x: 560, y: 192, width: 330, height: 12, rx: 4, fill: C.blue }, sp);
      TX(sp, 725, 228, "1024 semantic audio codes", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
      var barA = S("rect", { x: 560, y: 238, width: 330, height: 12, rx: 4, fill: C.teal }, sp);
      var cnt = makeCounters(g, [
        { x: 240, c: C.teal, label: "semantic audio tokens" },
        { x: 480, c: C.blue, label: "frame rate (ms)" },
        { x: 720, c: C.orange, label: "model size (params)" }
      ]);
      var K1 = 2.2;
      return {
        update: function (t) {
          var e = ease(t);
          op.setAttribute("opacity", clamp(e * K1 - 0, 0, 1) * 0.35 + (t > 0.5 ? 0.65 : 0));
          op.setAttribute("opacity", clamp(e * K1, 0, 1));
          enc.setAttribute("opacity", clamp(e * K1 - 0.25, 0, 1));
          fr.setAttribute("opacity", clamp(e * K1 - 0.45, 0, 1));
          tk.setAttribute("opacity", clamp(e * K1 - 0.6, 0, 1));
          em.setAttribute("opacity", clamp(e * K1 - 0.85, 0, 1));
          newRows.setAttribute("opacity", clamp(e * K1 - 1.3, 0, 1));
          arrow.setAttribute("opacity", clamp(e * K1 - 0.25, 0, 1));
          sp.setAttribute("opacity", clamp(e * K1 - 1.0, 0, 1));
          for (var i = 0; i < cells.length; i++) cells[i].setAttribute("opacity", clamp(e * 2.4 - 0.7 - i * 0.12, 0, 1));
          var wk = clamp(e * 2.2, 0, 1);
          barT.setAttribute("width", 330 * wk);
          barA.setAttribute("width", 330 * clamp(e * 2.2 - 0.5, 0, 1));
          var c = clamp(e * 2.2 - 1.0, 0, 1);
          cnt.set([Math.round(1024 * c), String(Math.round(40 * c)), String((8 * c).toFixed(0)) + "B"]);
        }
      };
    }
  );

  /* =========================================================
   * Step 2 — one softmax, many tasks: task tags, joint
   * vocabulary, loss only on the outputs.
   * ========================================================= */
  step(
    "Training is plain next-token prediction over the joint vocabulary: a task tag like [ASR AST] precedes the sequence, the model predicts text and audio tokens from one softmax, and loss is computed only on outputs.",
    "cross-entropy is masked to the output tokens — inputs never contribute to the loss",
    function (g) {
      /* input strip */
      var inp = S("g", { opacity: 0 }, g);
      TX(inp, 40, 128, "input", { "font-size": 14, fill: C.dim });
      var inCells = [];
      var inTok = ["[ASR", "French", "]", "audio", "audio", "audio"];
      for (var i = 0; i < 6; i++) {
        var cg = S("g", null, inp);
        S("rect", { x: 40 + i * 82, y: 140, width: 74, height: 32, rx: 6, fill: "#141b23", stroke: i < 3 ? C.orange : C.teal, "stroke-width": 1.4 }, cg);
        TX(cg, 77 + i * 82, 161, inTok[i], { "font-size": 13, "text-anchor": "middle", fill: i < 3 ? C.orange : C.teal });
        inCells.push(cg);
      }
      /* model box */
      var md = S("g", { opacity: 0 }, g);
      S("rect", { x: 560, y: 118, width: 190, height: 90, rx: 12, fill: "#141b23", stroke: C.line }, md);
      TX(md, 655, 152, "PaLM-2 8B", { "font-size": 18, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      TX(md, 655, 178, "decoder-only LM", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
      S("line", { x1: 536, y1: 156, x2: 550, y2: 156, stroke: C.sub, "stroke-width": 2 }, md);
      /* softmax fan */
      var sm = S("g", { opacity: 0 }, g);
      S("rect", { x: 780, y: 100, width: 140, height: 126, rx: 10, fill: "#141b23", stroke: C.line }, sm);
      TX(sm, 850, 128, "softmax", { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      var probs = [0.85, 0.09, 0.04, 0.02];
      var pnames = ["audio₆₀", "audio₇", "text \"t\"", "rest"];
      var pbars = [];
      for (i = 0; i < 4; i++) {
        var pb = S("rect", { x: 796, y: 138 + i * 18, width: 0, height: 11, rx: 3, fill: i === 0 ? C.teal : C.blue }, sm);
        pbars.push(pb);
      }
      TX(sm, 796, 216, "one shared vocab", { "font-size": 11, fill: C.dim });
      S("line", { x1: 756, y1: 156, x2: 774, y2: 156, stroke: C.sub, "stroke-width": 2 }, sm);
      /* output strip */
      var out = S("g", { opacity: 0 }, g);
      TX(out, 40, 244, "output", { "font-size": 14, fill: C.dim });
      var outTok = ["Le", "modèle", "est", "ici", ".", "audio", "audio"];
      var outCells = [];
      for (i = 0; i < 7; i++) {
        var og = S("g", null, out);
        S("rect", { x: 40 + i * 70, y: 256, width: 62, height: 32, rx: 6, fill: "#141b23", stroke: i < 5 ? C.blue : C.teal, "stroke-width": 1.4 }, og);
        TX(og, 71 + i * 70, 277, outTok[i], { "font-size": 13, "text-anchor": "middle", fill: i < 5 ? C.blue : C.teal });
        outCells.push(og);
      }
      /* loss mask */
      var lm = S("g", { opacity: 0 }, g);
      S("rect", { x: 40, y: 306, width: 490, height: 46, rx: 8, fill: "#141b23", stroke: C.line }, lm);
      TX(lm, 60, 335, "loss = −Σ log P(xᵢ | x<ᵢ)   over output tokens only", { "font-size": 15, fill: C.orange });
      var note = S("g", { opacity: 0 }, g);
      TX(note, 40, 392, "task tags select behavior:", { "font-size": 15, fill: C.sub });
      var tags = ["[ASR English]", "[AST French]", "[S2ST Spanish→English]", "[TTS]"];
      var tagG = [];
      for (i = 0; i < 4; i++) {
        var tg = S("g", null, g);
        var tw = 26 + tags[i].length * 7.4;
        var xs = 40 + i * 220;
        S("rect", { x: xs, y: 404, width: tw, height: 34, rx: 8, fill: "#141b23", stroke: C.orange, "stroke-width": 1.3 }, tg);
        TX(tg, xs + 13, 426, tags[i], { "font-size": 14, fill: C.orange });
        tagG.push(tg);
      }
      var K2 = 2.0;
      return {
        update: function (t) {
          var e = ease(t);
          inp.setAttribute("opacity", clamp(e * K2, 0, 1));
          md.setAttribute("opacity", clamp(e * K2 - 0.3, 0, 1));
          sm.setAttribute("opacity", clamp(e * K2 - 0.55, 0, 1));
          out.setAttribute("opacity", clamp(e * K2 - 0.8, 0, 1));
          lm.setAttribute("opacity", clamp(e * K2 - 1.05, 0, 1));
          note.setAttribute("opacity", clamp(e * K2 - 1.2, 0, 1));
          for (var i = 0; i < tagG.length; i++) tagG[i].setAttribute("opacity", clamp(e * 2.2 - 1.35 - i * 0.12, 0, 1));
          for (i = 0; i < 4; i++) pbars[i].setAttribute("width", 108 * probs[i] * clamp(e * 2 - 0.7 - i * 0.15, 0, 1));
        }
      };
    }
  );

  /* =========================================================
   * Step 3 — chain-of-thought for speech: splitting AST into
   * simpler sub-tasks beats training it directly (Table 8).
   * ========================================================= */
  step(
    "Defining AST as a combination of simpler tasks (ASR → translate) improves over direct training: CoVoST2 AST BLEU goes 18.5 → 22.1 on USM-v1 and 26.9 → 30.5 on USM-v2.",
    "Table 8: combined sub-tasks help AST — a speech version of chain-of-thought",
    function (g) {
      TX(g, 40, 128, "CoVoST2 AST BLEU ↑ — direct vs combined sub-tasks (Table 8)", { "font-size": 16, fill: C.sub });
      var base = 400, maxV = 32, sc = 280 / maxV;
      var groups = [
        { x: 170, a: 18.5, b: 22.1, name: "USM-v1" },
        { x: 560, a: 26.9, b: 30.5, name: "USM-v2" }
      ];
      S("line", { x1: 60, y1: base, x2: 920, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
      var grs = [];
      for (var i = 0; i < groups.length; i++) {
        var gr = groups[i];
        var red = S("rect", { x: gr.x, y: base, width: 90, height: 0, rx: 4, fill: C.red }, g);
        var teal = S("rect", { x: gr.x + 120, y: base, width: 90, height: 0, rx: 4, fill: C.teal }, g);
        var la = TX(g, gr.x + 45, base, "", { "font-size": 17, "font-weight": 700, fill: C.red, "text-anchor": "middle" });
        var lb = TX(g, gr.x + 165, base, "", { "font-size": 17, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
        TX(g, gr.x + 105, base + 30, gr.name, { "font-size": 15, "text-anchor": "middle", fill: C.sub });
        grs.push({ a: gr.a, b: gr.b, red: red, teal: teal, la: la, lb: lb });
      }
      /* legend + delta notes */
      var lg = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 146, width: 14, height: 14, rx: 3, fill: C.red }, lg);
      TX(lg, 82, 158, "direct AST training", { "font-size": 14 });
      S("rect", { x: 60, y: 172, width: 14, height: 14, rx: 3, fill: C.teal }, lg);
      TX(lg, 82, 184, "combined sub-tasks (ASR → AST)", { "font-size": 14 });
      var notes = [];
      var d1 = TX(g, 170 + 105, 456, "", { "font-size": 14, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      d1.textContent = "Δ +3.6 BLEU";
      notes.push(d1);
      var d2 = TX(g, 560 + 105, 456, "", { "font-size": 14, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      d2.textContent = "Δ +3.6 BLEU";
      notes.push(d2);
      var K3 = 1.8;
      return {
        update: function (t) {
          var e = ease(t);
          lg.setAttribute("opacity", clamp(e * K3 - 0.2, 0, 1));
          for (var i = 0; i < grs.length; i++) {
            var gr = grs[i];
            var wk = clamp(e * 2.0 - 0.35 - i * 0.3, 0, 1);
            var ha = gr.a * sc * wk, hb = gr.b * sc * wk;
            gr.red.setAttribute("height", ha);
            gr.red.setAttribute("y", base - ha);
            gr.teal.setAttribute("height", hb);
            gr.teal.setAttribute("y", base - hb);
            gr.la.setAttribute("y", base - ha - 8);
            gr.la.textContent = gr.a;
            gr.lb.setAttribute("y", base - hb - 8);
            gr.lb.textContent = gr.b;
          }
          for (i = 0; i < notes.length; i++) notes[i].setAttribute("opacity", clamp(e * K3 - 1.3 - i * 0.1, 0, 1));
        }
      };
    }
  );

  /* =========================================================
   * Step 4 — speaking with someone else's voice: SoundStorm
   * conditions on 3 s of the source speaker; CVSS-T similarity.
   * ========================================================= */
  step(
    "To keep the voice, a SoundStorm non-autoregressive model turns the text translation plus 3 seconds of source-speaker audio into codec tokens; a SoundStream decoder renders the waveform.",
    "cosine voice similarity (CVSS-T): AudioPaLM 0.40 vs Translatotron 2 with TTS aug 0.18",
    function (g) {
      /* source speaker */
      var src = S("g", { opacity: 0 }, g);
      S("rect", { x: 40, y: 118, width: 250, height: 88, rx: 12, fill: "#141b23", stroke: C.orange }, src);
      TX(src, 165, 150, "3 s source-speaker audio", { "font-size": 15, fill: C.orange, "text-anchor": "middle", "font-weight": 700 });
      TX(src, 165, 176, "voice reference", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
      /* translation text */
      var txt = S("g", { opacity: 0 }, g);
      S("rect", { x: 40, y: 226, width: 250, height: 88, rx: 12, fill: "#141b23", stroke: C.blue }, txt);
      TX(txt, 165, 258, "text translation", { "font-size": 15, fill: C.blue, "text-anchor": "middle", "font-weight": 700 });
      TX(txt, 165, 284, "“Hello, world.”", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
      /* model */
      var md = S("g", { opacity: 0 }, g);
      S("rect", { x: 380, y: 160, width: 220, height: 110, rx: 12, fill: "#141b23", stroke: C.line }, md);
      TX(md, 490, 196, "SoundStorm", { "font-size": 18, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      TX(md, 490, 222, "non-autoregressive", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
      TX(md, 490, 244, "audio codec generation", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
      S("line", { x1: 300, y1: 162, x2: 372, y2: 196, stroke: C.sub, "stroke-width": 2 }, md);
      S("line", { x1: 300, y1: 270, x2: 372, y2: 236, stroke: C.sub, "stroke-width": 2 }, md);
      /* codec tokens */
      var tk = S("g", { opacity: 0 }, g);
      var rnd = mulberry32(7);
      for (var i = 0; i < 6; i++) {
        var cg = S("g", null, tk);
        S("rect", { x: 640 + i * 46, y: 196, width: 40, height: 34, rx: 6, fill: "#141b23", stroke: C.teal, "stroke-width": 1.4 }, cg);
        TX(cg, 660 + i * 46, 218, String(Math.floor(rnd() * 1024)), { "font-size": 12, fill: C.teal, "text-anchor": "middle" });
      }
      TX(tk, 778, 258, "SoundStream decoder → waveform", { "font-size": 14, "text-anchor": "middle", fill: C.dim });
      S("line", { x1: 606, y1: 213, x2: 632, y2: 213, stroke: C.sub, "stroke-width": 2 }, tk);
      /* waveform */
      var wf = S("g", { opacity: 0 }, g);
      var pts = [];
      for (i = 0; i <= 70; i++) pts.push((630 + i * 4) + "," + (300 + 18 * Math.sin(i * 0.5) * (0.5 + 0.5 * rnd())));
      S("polyline", { points: pts.join(" "), fill: "none", stroke: C.teal, "stroke-width": 2 }, wf);
      /* CVSS-T bars */
      var bars = S("g", { opacity: 0 }, g);
      TX(bars, 40, 340, "cosine voice similarity (CVSS-T ↑)", { "font-size": 15, fill: C.sub });
      var defs = [
        { name: "ground-truth speech", v: 0.24, c: C.dim },
        { name: "Translatotron 2 + TTS aug", v: 0.18, c: C.red },
        { name: "AudioPaLM S2ST", v: 0.40, c: C.teal }
      ];
      var base = 470, scb = 200 / 0.45;
      S("line", { x1: 60, y1: base, x2: 920, y2: base, stroke: C.line, "stroke-width": 1 }, bars);
      var bEls = [];
      for (i = 0; i < defs.length; i++) {
        var d = defs[i];
        var bx = 70 + i * 300;
        var rect = S("rect", { x: bx, y: base, width: 250, height: 0, rx: 4, fill: d.c }, bars);
        var val = TX(bars, bx + 248, base, "", { "font-size": 17, "font-weight": 700, fill: d.c, "text-anchor": "end" });
        TX(bars, bx, base + 22, d.name, { "font-size": 13, fill: C.sub });
        bEls.push({ rect: rect, val: val, d: d });
      }
      var K4 = 1.8;
      return {
        update: function (t) {
          var e = ease(t);
          src.setAttribute("opacity", clamp(e * K4, 0, 1));
          txt.setAttribute("opacity", clamp(e * K4 - 0.25, 0, 1));
          md.setAttribute("opacity", clamp(e * K4 - 0.5, 0, 1));
          tk.setAttribute("opacity", clamp(e * K4 - 0.75, 0, 1));
          wf.setAttribute("opacity", clamp(e * K4 - 0.9, 0, 1));
          bars.setAttribute("opacity", clamp(e * K4 - 1.05, 0, 1));
          for (var i = 0; i < bEls.length; i++) {
            var wk = clamp(e * 2.0 - 1.15 - i * 0.2, 0, 1);
            var h = bEls[i].d.v * scb * wk;
            bEls[i].rect.setAttribute("height", h);
            bEls[i].rect.setAttribute("y", base - h);
            bEls[i].val.setAttribute("y", base - h - 8);
            bEls[i].val.textContent = bEls[i].d.v.toFixed(2);
          }
        }
      };
    }
  );

  /* =========================================================
   * Step 5 — few-shot but strong: zero-shot FLEURS AST (Table 3)
   * with ~10x less supervised audio than Whisper.
   * ========================================================= */
  step(
    "On FLEURS AST over the 29 AST-observed languages (Table 3), AudioPaLM 8B averages 22.4 BLEU with 6.6k AST hours vs Whisper's 23.3 with 74.0k — and AudioPaLM-2 climbs to 28.6 with 4.8k hours.",
    "Table 3: near-Whisper BLEU with far fewer AST hours, on the 29 AST-observed languages (not zero-shot)",
    function (g) {
      TX(g, 40, 128, "FLEURS AST, AST-observed languages, BLEU ↑ — AST hours under each bar", { "font-size": 16, fill: C.sub });
      var base = 380, sc = 220 / 30;
      S("line", { x1: 60, y1: base, x2: 920, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
      var defs = [
        { name: "Whisper Large-v2", hrs: "74.0k hrs", v: 23.3, c: C.blue },
        { name: "AudioPaLM 8B", hrs: "6.6k hrs", v: 22.4, c: C.orange },
        { name: "AudioPaLM-2 8B", hrs: "4.8k hrs", v: 28.6, c: C.teal }
      ];
      var els = [];
      for (var i = 0; i < defs.length; i++) {
        var d = defs[i];
        var bx = 130 + i * 270;
        var rect = S("rect", { x: bx, y: base, width: 170, height: 0, rx: 5, fill: d.c }, g);
        var val = TX(g, bx + 85, base, "", { "font-size": 22, "font-weight": 800, fill: d.c, "text-anchor": "middle" });
        TX(g, bx + 85, base + 26, d.name, { "font-size": 15, "text-anchor": "middle", fill: C.sub });
        var hrs = TX(g, bx + 85, base + 48, d.hrs, { "font-size": 14, "text-anchor": "middle", fill: C.dim, opacity: 0 });
        els.push({ rect: rect, val: val, hrs: hrs, d: d });
      }
      var note = S("g", { opacity: 0 }, g);
      TX(note, 40, 458, "≈ 1/10 of the labeled audio (6.6k vs 74.0k hrs) — matches Whisper from scratch", { "font-size": 14, fill: C.teal, "font-weight": 700 });
      var K5 = 1.8;
      return {
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < els.length; i++) {
            var wk = clamp(e * 2.0 - 0.3 - i * 0.3, 0, 1);
            var h = els[i].d.v * sc * wk;
            els[i].rect.setAttribute("height", h);
            els[i].rect.setAttribute("y", base - h);
            els[i].val.setAttribute("y", base - h - 10);
            els[i].val.textContent = els[i].d.v;
            els[i].hrs.setAttribute("opacity", clamp(e * K5 - 1.2 - i * 0.1, 0, 1));
          }
          note.setAttribute("opacity", clamp(e * K5 - 1.35, 0, 1));
        }
      };
    }
  );

  /* =========================================================
   * Step 6 — headline: one model top of Table 2 (CoVoST2 AST).
   * ========================================================= */
  step(
    "The headline: a single 8B model that listens and speaks tops CoVoST2 AST — BLEU 35.4 (AudioPaLM) and 37.8 (AudioPaLM-2) beat Whisper's 29.1 — while its S2ST variant speaks with real voice transfer.",
    "Table 2: AudioPaLM-2 8B 37.8 BLEU AST — and its S2ST variant scores 36.2 / 32.5 vs Translatotron 2's 25.6",
    function (g) {
      TX(g, 40, 128, "CoVoST2 AST BLEU ↑ — one model for listening (Table 2)", { "font-size": 16, fill: C.sub });
      var base = 400, sc = 250 / 40;
      S("line", { x1: 60, y1: base, x2: 920, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
      var defs = [
        { name: "mSLAM-CTC 2B", v: 25.2, c: C.dim },
        { name: "Whisper 1.5B", v: 29.1, c: C.blue },
        { name: "USM-M", v: 30.7, c: C.blue },
        { name: "AudioPaLM 8B", v: 35.4, c: C.teal },
        { name: "AudioPaLM-2 8B", v: 37.8, c: C.teal }
      ];
      var els = [];
      for (var i = 0; i < defs.length; i++) {
        var d = defs[i];
        var bx = 90 + i * 165;
        var rect = S("rect", { x: bx, y: base, width: 120, height: 0, rx: 5, fill: d.c }, g);
        var val = TX(g, bx + 60, base, "", { "font-size": 19, "font-weight": 800, fill: d.c, "text-anchor": "middle" });
        TX(g, bx + 60, base + 26, d.name, { "font-size": 14, "text-anchor": "middle", fill: C.sub });
        els.push({ rect: rect, val: val, d: d });
      }
      /* S2ST footnote band */
      var s2 = S("g", { opacity: 0 }, g);
      S("rect", { x: 40, y: 444, width: 700, height: 34, rx: 8, fill: "#141b23", stroke: C.line }, s2);
      TX(s2, 58, 466, "…and it can speak: S2ST 36.2 BLEU / 32.5 ASR-BLEU — vs Translatotron 2 + TTS aug: 25.6 (CVSS)", { "font-size": 14, fill: C.orange, "font-weight": 700 });
      var K6 = 1.8;
      return {
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < els.length; i++) {
            var wk = clamp(e * 2.0 - 0.3 - i * 0.22, 0, 1);
            var h = els[i].d.v * sc * wk;
            els[i].rect.setAttribute("height", h);
            els[i].rect.setAttribute("y", base - h);
            els[i].val.setAttribute("y", base - h - 8);
            els[i].val.textContent = els[i].d.v;
          }
          s2.setAttribute("opacity", clamp(e * K6 - 1.35, 0, 1));
        }
      };
    }
  );
  /* ---------- mount + player ---------- */
  function mount(el) {
    if (!el) return;
    if (el._pwaDestroy) el._pwaDestroy();
    var DUR = 2600, HOLD = 500;
    var root = document.createElement("div");
    root.style.background = C.bg;
    root.style.border = "1px solid #232c37";
    root.style.borderRadius = "14px";
    root.style.overflow = "hidden";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "AudioPaLM: an LLM that can listen and speak", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "USM semantic audio tokens + PaLM-2 8B — one joint token space, one softmax, many tasks", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = STEPS.map(function (s) {
      var sg = S("g", null, svg);
      var api = s.build(sg);
      sg.style.display = "none";
      return { sg: sg, api: api, s: s };
    });

    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    ctl.style.cssText = "display:flex;align-items:center;gap:10px;padding:10px 14px;border-top:1px solid #232c37;flex-wrap:wrap";
    root.appendChild(ctl);
    function btn(txt, cls) {
      var b = document.createElement("button");
      b.textContent = txt;
      b.className = cls;
      return b;
    }
    var bPrev = btn("◀ Prev", "pwa-nav"), bPlay = btn("Pause", "pwa-play"), bNext = btn("Next ▶", "pwa-nav");
    bPrev.style.cssText = "min-height:44px";
    bNext.style.cssText = "min-height:44px";
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da;min-width:200px";
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:13px;color:#66737f;white-space:nowrap";
    ctl.appendChild(bPrev); ctl.appendChild(bPlay); ctl.appendChild(bNext);
    ctl.appendChild(capTx); ctl.appendChild(indTx);

    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var qs = new URLSearchParams(location.search);
    var st = parseInt(qs.get("step"), 10);
    if (st >= 1 && st <= scenes.length) { idx = st - 1; t = 1; playing = false; }
    else if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].sg.style.display = i === idx ? "" : "none";
      var scn = scenes[idx];
      scn.api.update(clamp(t, 0, 1));
      footerTx.textContent = scn.s.footer;
      capTx.textContent = scn.s.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      if (last == null) last = ts;
      var dt = ts - last; last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      }
      render();
      raf = requestAnimationFrame(tick);
    }
    bPrev.addEventListener("click", function () { playing = false; idx = (idx - 1 + scenes.length) % scenes.length; t = 1; render(); });
    bNext.addEventListener("click", function () { playing = false; idx = (idx + 1) % scenes.length; t = 1; render(); });
    bPlay.addEventListener("click", function () { playing = !playing; last = null; render(); });
    raf = requestAnimationFrame(tick);
    render();

    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      root.innerHTML = "";
      el._pwaDestroy = null;
    };
  }

  window.PaperAnim = { mount: mount };
})();
