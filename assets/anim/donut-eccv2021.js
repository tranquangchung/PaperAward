/* Donut (ECCV 2021) - 6-scene explainer animation. */
(function () {
  'use strict';
  var STEPS = [];
  var C = {bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0", gray: "#8b98a5"};

  function S(tag, attrs, parent) {
    var el = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (var k in attrs) el.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(el);
    return el;
  }
  function TX(parent, x, y, str, attrs) {
    var a = attrs || {};
    a.x = x; a.y = y;
    var el = S('text', a, parent);
    el.textContent = str;
    return el;
  }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { t = clamp(t, 0, 1); return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function seg(t, a, b) { return clamp((t - a) / (b - a), 0, 1); }
  function A(el, a, b) { el._fa = a; el._fb = b; return el; }
  function fadeAll(list, t) {
    for (var i = 0; i < list.length; i++) {
      var o = ease(seg(t, list[i]._fa, list[i]._fb));
      list[i].setAttribute('opacity', o);
    }
  }
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function chrome(g, title, subtitle) {
    TX(g, 40, 54, title, { fill: C.ink, 'font-size': 28, 'font-weight': 800 });
    TX(g, 40, 84, subtitle, { fill: C.sub, 'font-size': 17 });
    S('line', { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, 'stroke-width': 1 }, g);
  }
  function box(g, x, y, w, h, fill, stroke) {
    return S('rect', { x: x, y: y, width: w, height: h, rx: 8, fill: fill || '#1b2530', stroke: stroke || C.line }, g);
  }
  function arrow(g, x1, y1, x2, y2, color) {
    return S('line', { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.gray, 'stroke-width': 2, 'marker-end': 'url(#pwaArrow)' }, g);
  }
  function defs(g) {
    var mk = S('marker', { id: 'pwaArrow', viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse' }, g);
    S('path', { d: 'M 0 0 L 10 5 L 0 10 z', fill: C.gray }, mk);
  }

  /* ---------- Scene 1: OCR-based pipeline vs end-to-end Donut ---------- */
  step(
    "OCR-based stacks cascade a recognition engine into a language model; Donut reads the page image directly and writes structured output.",
    "OCR pipeline: errors compound, memory 179M+ocr params. Donut: one 143M model, same accuracy class.",
    function (g) {
      defs(g);
      var gA = S('g', {}, g);
      chrome(gA, "Kill the OCR engine", "Two ways to turn a document page into structured data");
      var fades = [A(gA, 0, 0.15)];
      var grp = S('g', {}, g);
      var bImg = box(grp, 40, 130, 120, 46);
      TX(grp, 58, 158, "Page image", { fill: C.ink, 'font-size': 14 });
      var a1 = arrow(grp, 160, 153, 198, 153);
      var bOcr = box(grp, 200, 130, 120, 46, '#2a1b22', C.red);
      TX(grp, 226, 158, "OCR engine", { fill: C.ink, 'font-size': 14 });
      var a2 = arrow(grp, 320, 153, 358, 153);
      var bTok = box(grp, 360, 130, 150, 46);
      TX(grp, 378, 158, "Text tokens+boxes", { fill: C.ink, 'font-size': 14 });
      var a3 = arrow(grp, 510, 153, 548, 153);
      var bLm = box(grp, 550, 130, 190, 46);
      TX(grp, 566, 152, "LM w/ layout (LayoutLM)", { fill: C.ink, 'font-size': 13 });
      TX(grp, 566, 168, "OCR params add on top", { fill: C.dim, 'font-size': 11 });
      var a4 = arrow(grp, 740, 153, 778, 153);
      var bOut = box(grp, 780, 130, 130, 46);
      TX(grp, 806, 158, "Task output", { fill: C.ink, 'font-size': 14 });
      TX(grp, 40, 200, "OCR mistakes propagate to every field; total memory 179M + OCR.", { fill: C.red, 'font-size': 13 });
      fades.push(A(bImg, 0.05, 0.2), A(a1, 0.1, 0.25), A(bOcr, 0.15, 0.3), A(a2, 0.2, 0.35), A(bTok, 0.25, 0.4), A(a3, 0.3, 0.45), A(bLm, 0.35, 0.5), A(a4, 0.4, 0.55), A(bOut, 0.45, 0.6));

      var grp2 = S('g', {}, g);
      var dImg = box(grp2, 40, 250, 120, 46);
      TX(grp2, 58, 278, "Page image", { fill: C.ink, 'font-size': 14 });
      var b1 = arrow(grp2, 160, 273, 198, 273, C.teal);
      var dM = box(grp2, 200, 250, 230, 46, '#123328', C.teal);
      TX(grp2, 216, 270, "Donut: Swin + BART", { fill: C.ink, 'font-size': 14 });
      TX(grp2, 216, 287, "143M params, one model", { fill: C.sub, 'font-size': 11 });
      var b2 = arrow(grp2, 430, 273, 468, 273, C.teal);
      var dOut = box(grp2, 470, 250, 160, 46);
      TX(grp2, 486, 278, "Structured JSON", { fill: C.ink, 'font-size': 14 });
      TX(grp2, 40, 318, "No OCR anywhere - text is learned from pixels during pre-training.", { fill: C.teal, 'font-size': 13 });
      fades.push(A(grp2, 0.5, 0.65));

      var grp3 = S('g', {}, g);
      var tiles = [
        { x: 60, big: "179+α → 143", lab: "GPU memory (MB), OCR params gone" },
        { x: 360, big: "0.8 → 1.2 s", lab: "per image - still fast on one GPU" },
        { x: 660, big: "82 → 91", lab: "accuracy - higher without OCR" }
      ];
      for (var i = 0; i < tiles.length; i++) {
        var tl = tiles[i];
        var tb = box(grp3, tl.x, 360, 240, 92, '#141c26');
        TX(grp3, tl.x + 20, 400, tl.big, { fill: C.orange, 'font-size': 24, 'font-weight': 800 });
        TX(grp3, tl.x + 20, 430, tl.lab, { fill: C.sub, 'font-size': 12 });
        fades.push(A(tb, 0.6 + i * 0.08, 0.72 + i * 0.08));
      }
      return { update: function (t) { fadeAll(fades, t); } };
    }
  );

  /* ---------- Scene 2: architecture ---------- */
  step(
    "A Swin Transformer-B encoder turns the page into patch embeddings; a slimmed 4-layer BART decoder reads them and emits a token stream.",
    "Encoder {2,2,14,2} Swin-B blocks, window 10. Decoder: first 4 BART layers, multilingual init.",
    function (g) {
      defs(g);
      var gA = S('g', {}, g);
      chrome(gA, "Architecture", "Image encoder + lightweight autoregressive decoder");
      var fades = [A(gA, 0, 0.15)];
      var grp = S('g', {}, g);
      var img = box(grp, 55, 170, 120, 160, '#182230');
      TX(grp, 72, 240, "page", { fill: C.sub, 'font-size': 13 });
      TX(grp, 66, 260, "image", { fill: C.sub, 'font-size': 13 });
      for (var r = 0; r < 5; r++) S('line', { x1: 70, y1: 195 + r * 16, x2: 160, y2: 195 + r * 16, stroke: C.line, 'stroke-width': 2 }, grp);
      var a1 = arrow(grp, 175, 250, 228, 250);
      fades.push(A(img, 0.05, 0.2), A(a1, 0.15, 0.3));

      var enc = box(grp, 230, 150, 320, 200, '#152a3a', C.blue);
      TX(grp, 252, 182, "Swin Transformer-B encoder", { fill: C.ink, 'font-size': 17, 'font-weight': 700 });
      TX(grp, 252, 212, "stages: 2 · 2 · 14 · 2 blocks", { fill: C.sub, 'font-size': 14 });
      TX(grp, 252, 236, "window size 10", { fill: C.sub, 'font-size': 14 });
      TX(grp, 252, 272, "→ n patch embeddings", { fill: C.teal, 'font-size': 14 });
      TX(grp, 252, 300, "x ∈ R^(H×W×C), no OCR input", { fill: C.dim, 'font-size': 12 });
      fades.push(A(enc, 0.2, 0.4));
      var a2 = arrow(grp, 550, 250, 603, 250, C.teal);
      fades.push(A(a2, 0.35, 0.5));

      var dec = box(grp, 605, 150, 300, 200, '#123328', C.teal);
      TX(grp, 627, 182, "BART decoder", { fill: C.ink, 'font-size': 17, 'font-weight': 700 });
      TX(grp, 627, 212, "first 4 layers only", { fill: C.sub, 'font-size': 14 });
      TX(grp, 627, 236, "multilingual init (asian-bart)", { fill: C.sub, 'font-size': 13 });
      TX(grp, 627, 266, "train: teacher forcing", { fill: C.dim, 'font-size': 13 });
      TX(grp, 627, 288, "inference: prompt-seeded", { fill: C.dim, 'font-size': 13 });
      fades.push(A(dec, 0.45, 0.65));

      var note = box(grp, 55, 390, 850, 66, '#141c26');
      TX(grp, 75, 418, "Cross-attention in the decoder localizes where text sits - no supervision needed (Fig. 8).", { fill: C.sub, 'font-size': 14 });
      TX(grp, 75, 442, "Total: 143M params, single GPU, 752 ms/image on RVL-CDIP.", { fill: C.teal, 'font-size': 13 });
      fades.push(A(note, 0.7, 0.85));
      return { update: function (t) { fadeAll(fades, t); } };
    }
  );
  /* ---------- Scene 3: pseudo-OCR pre-training ---------- */
  step(
    "Donut pre-trains with pseudo-OCR: 11M IIT-CDIP documents plus 2M SynthDoG synthetics, learning to transcribe in reading order.",
    "Objective: next-token cross-entropy conditioned on image + context, in top-left to bottom-right order.",
    function (g) {
      defs(g);
      var gA = S('g', {}, g);
      chrome(gA, "Pseudo-OCR pre-training", "Where the reading ability comes from");
      var fades = [A(gA, 0, 0.15)];
      var grp = S('g', {}, g);
      var c1 = box(grp, 55, 120, 400, 140, '#152a3a', C.blue);
      TX(grp, 75, 150, "SynthDoG: 2M synthetic docs", { fill: C.ink, 'font-size': 16, 'font-weight': 700 });
      TX(grp, 75, 178, "ImageNet backgrounds + photographed", { fill: C.sub, 'font-size': 13 });
      TX(grp, 75, 198, "paper textures + Wikipedia words", { fill: C.sub, 'font-size': 13 });
      TX(grp, 75, 218, "+ rule-based grid layouts", { fill: C.sub, 'font-size': 13 });
      TX(grp, 75, 242, "0.5M samples each: ZH · JA · KO · EN", { fill: C.teal, 'font-size': 13 });
      fades.push(A(c1, 0.05, 0.2));

      var c2 = box(grp, 495, 120, 410, 140, '#2a1b22', C.red);
      TX(grp, 515, 150, "IIT-CDIP: 11M real docs", { fill: C.ink, 'font-size': 16, 'font-weight': 700 });
      TX(grp, 515, 178, "transcribed with CLOVA OCR,", { fill: C.sub, 'font-size': 13 });
      TX(grp, 515, 198, "not human labels - pseudo-labels", { fill: C.sub, 'font-size': 13 });
      TX(grp, 515, 222, "OCR noise is fine: it teaches the", { fill: C.dim, 'font-size': 12 });
      TX(grp, 515, 240, "model what reading looks like", { fill: C.dim, 'font-size': 12 });
      fades.push(A(c2, 0.15, 0.3));

      var doc = box(grp, 75, 300, 150, 170, '#182230');
      var cells = [[85, 312, 60, 22], [152, 312, 62, 22], [85, 342, 129, 16], [85, 364, 129, 16], [85, 386, 90, 16], [85, 408, 129, 22], [85, 438, 60, 22], [152, 438, 62, 22]];
      for (var i = 0; i < cells.length; i++) {
        var cl = cells[i];
        S('rect', { x: cl[0], y: cl[1], width: cl[2], height: cl[3], rx: 3, fill: '#22303f', stroke: C.line }, grp);
      }
      var ro = arrow(grp, 105, 340, 195, 420, C.orange);
      TX(grp, 240, 380, "reading order:", { fill: C.orange, 'font-size': 14 });
      TX(grp, 240, 402, "top-left →", { fill: C.orange, 'font-size': 13 });
      TX(grp, 240, 422, "bottom-right", { fill: C.orange, 'font-size': 13 });
      fades.push(A(doc, 0.3, 0.45), A(ro, 0.4, 0.55));

      var obj = box(grp, 400, 300, 505, 170, '#141c26');
      TX(grp, 420, 330, "Objective: pseudo-OCR pre-training", { fill: C.ink, 'font-size': 15, 'font-weight': 700 });
      TX(grp, 420, 360, "predict next token w_t from image + w_<t", { fill: C.sub, 'font-size': 14 });
      TX(grp, 420, 384, "minimize cross-entropy over the whole", { fill: C.sub, 'font-size': 14 });
      TX(grp, 420, 404, "transcription, in reading order", { fill: C.sub, 'font-size': 14 });
      TX(grp, 420, 438, "ablation: this beats captioning pre-training", { fill: C.teal, 'font-size': 13 });
      TX(grp, 420, 458, "by a wide margin on every task", { fill: C.teal, 'font-size': 13 });
      fades.push(A(obj, 0.5, 0.7));
      return { update: function (t) { fadeAll(fades, t); } };
    }
  );

  /* ---------- Scene 4: prompt-seeded generation ---------- */
  step(
    "At inference a task prompt seeds the decoder; it emits field markers and content tokens one by one - classification is just generating a label.",
    "DocVQA seeds with the question text; classification generates [START_class] label [END_class].",
    function (g) {
      defs(g);
      var gA = S('g', {}, g);
      chrome(gA, "One decoder, every task", "GPT-3-style prompting over the same token vocabulary");
      var fades = [A(gA, 0, 0.15)];
      var grp = S('g', {}, g);
      TX(grp, 55, 135, "classification", { fill: C.sub, 'font-size': 14 });
      var toks = [
        { s: "[START_class]", c: C.blue }, { s: "memo", c: C.teal }, { s: "[END_class]", c: C.blue }
      ];
      var tx = 55;
      for (var i = 0; i < toks.length; i++) {
        var w = toks[i].s.length * 11 + 30;
        var tb = box(grp, tx, 150, w, 40, '#141c26', toks[i].c);
        TX(grp, tx + 12, 176, toks[i].s, { fill: toks[i].c, 'font-size': 15, 'font-weight': 700 });
        fades.push(A(tb, 0.1 + i * 0.12, 0.22 + i * 0.12));
        tx += w + 14;
      }
      TX(grp, 55, 235, "information extraction", { fill: C.sub, 'font-size': 14 });
      var toks2 = [
        { s: "[START_memo]", c: C.blue }, { s: "Akita Trading K.K.", c: C.teal }, { s: "[END_memo]", c: C.blue }
      ];
      tx = 55;
      for (var j = 0; j < toks2.length; j++) {
        var w2 = toks2[j].s.length * 11 + 30;
        var tb2 = box(grp, tx, 250, w2, 40, '#141c26', toks2[j].c);
        TX(grp, tx + 12, 276, toks2[j].s, { fill: toks2[j].c, 'font-size': 15, 'font-weight': 700 });
        fades.push(A(tb2, 0.35 + j * 0.1, 0.47 + j * 0.1));
        tx += w2 + 14;
      }
      TX(grp, 55, 335, "DocVQA", { fill: C.sub, 'font-size': 14 });
      var toks3 = [
        { s: "question text…", c: C.blue }, { s: "answer", c: C.teal }
      ];
      tx = 55;
      for (var k = 0; k < toks3.length; k++) {
        var w3 = toks3[k].s.length * 11 + 30;
        var tb3 = box(grp, tx, 350, w3, 40, '#141c26', toks3[k].c);
        TX(grp, tx + 12, 376, toks3[k].s, { fill: toks3[k].c, 'font-size': 15, 'font-weight': 700 });
        fades.push(A(tb3, 0.55 + k * 0.1, 0.67 + k * 0.1));
        tx += w3 + 14;
      }
      var note = box(grp, 55, 415, 850, 55, '#141c26');
      TX(grp, 75, 448, "Autoregressive generation only - the same decoder handles all three task families.", { fill: C.sub, 'font-size': 14 });
      fades.push(A(note, 0.75, 0.9));
      return { update: function (t) { fadeAll(fades, t); } };
    }
  );
  /* ---------- Scene 5: regex invert to JSON ---------- */
  step(
    "Field markers make the token stream regex-invertible into JSON; a malformed field is simply lost, so output stays well-formed.",
    "[START_field]...[END_field] pairs invert to {\"field\": \"value\"} with a regex.",
    function (g) {
      defs(g);
      var gA = S('g', {}, g);
      chrome(gA, "Tokens → JSON", "Structured output by construction");
      var fades = [A(gA, 0, 0.15)];
      var grp = S('g', {}, g);
      var raw = box(grp, 55, 150, 360, 190, '#141c26');
      TX(grp, 75, 180, "generated stream", { fill: C.sub, 'font-size': 14 });
      TX(grp, 75, 212, "[START_class]", { fill: C.blue, 'font-size': 15, 'font-family': 'monospace' });
      TX(grp, 75, 236, "memo", { fill: C.teal, 'font-size': 15, 'font-family': 'monospace' });
      TX(grp, 75, 260, "[END_class]", { fill: C.blue, 'font-size': 15, 'font-family': 'monospace' });
      TX(grp, 75, 292, "[START_memo] Akita…[END_memo]", { fill: C.sub, 'font-size': 13, 'font-family': 'monospace' });
      fades.push(A(raw, 0.05, 0.2));
      var ar = arrow(grp, 425, 245, 495, 245, C.orange);
      TX(grp, 432, 225, "regex", { fill: C.orange, 'font-size': 14, 'font-weight': 700 });
      fades.push(A(ar, 0.25, 0.4));
      var js = box(grp, 505, 150, 380, 190, '#123328', C.teal);
      TX(grp, 525, 180, "parsed JSON", { fill: C.sub, 'font-size': 14 });
      TX(grp, 525, 214, "{", { fill: C.ink, 'font-size': 16, 'font-family': 'monospace' });
      TX(grp, 545, 240, "\"class\": \"memo\",", { fill: C.teal, 'font-size': 15, 'font-family': 'monospace' });
      TX(grp, 545, 266, "\"memo\": \"Akita Trading K.K.\"", { fill: C.teal, 'font-size': 15, 'font-family': 'monospace' });
      TX(grp, 525, 292, "}", { fill: C.ink, 'font-size': 16, 'font-family': 'monospace' });
      fades.push(A(js, 0.35, 0.5));
      var warn = box(grp, 55, 380, 830, 80, '#2a1b22', C.red);
      TX(grp, 75, 412, "Malformed field = lost field.", { fill: C.red, 'font-size': 16, 'font-weight': 700 });
      TX(grp, 75, 440, "Unparseable content never corrupts the JSON - the regex simply skips it.", { fill: C.sub, 'font-size': 14 });
      fades.push(A(warn, 0.6, 0.8));
      return { update: function (t) { fadeAll(fades, t); } };
    }
  );

  /* ---------- Scene 6: headline results ---------- */
  step(
    "Headline: 95.30% on RVL-CDIP at 752 ms, best F1 and TED accuracy across all four IE domains, and 72.1 ANLS on handwritten DocVQA - above every OCR baseline.",
    "RVL-CDIP 95.30% · IE best in 4/4 domains · DocVQA handwritten 72.1 ANLS beats all OCR-based models.",
    function (g) {
      defs(g);
      var gA = S('g', {}, g);
      chrome(gA, "Results", "Three benchmarks, one winner table");
      var fades = [A(gA, 0, 0.12)];
      var grp = S('g', {}, g);

      var p1 = box(grp, 55, 115, 275, 355, '#141c26');
      TX(grp, 75, 145, "RVL-CDIP classification", { fill: C.ink, 'font-size': 15, 'font-weight': 700 });
      var bars = [
        { n: "Donut", v: 95.30, c: C.teal, extra: "752 ms · 143M" },
        { n: "LayoutLMv2", v: 95.25, c: C.gray, extra: "1489 ms · 200M+α" },
        { n: "LayoutLM", v: 91.78, c: C.gray, extra: "1396 ms" },
        { n: "BERT", v: 89.81, c: C.dim, extra: "1392 ms" }
      ];
      for (var i = 0; i < bars.length; i++) {
        var b = bars[i];
        var y = 175 + i * 62;
        TX(grp, 75, y, b.n, { fill: b.c, 'font-size': 13 });
        var w = (b.v - 88) / (96 - 88) * 150;
        S('rect', { x: 75, y: y + 8, width: Math.max(w, 4), height: 16, rx: 3, fill: b.c, opacity: 0.85 }, grp);
        TX(grp, 232, y + 21, b.v.toFixed(2), { fill: C.ink, 'font-size': 13, 'font-weight': 700 });
        TX(grp, 75, y + 42, b.extra, { fill: C.dim, 'font-size': 11 });
      }
      TX(grp, 75, 448, "acc %, higher is better", { fill: C.dim, 'font-size': 11 });
      fades.push(A(p1, 0.1, 0.25));

      var p2 = box(grp, 345, 115, 275, 355, '#141c26');
      TX(grp, 365, 145, "IE: F1 / TED acc (%)", { fill: C.ink, 'font-size': 15, 'font-weight': 700 });
      var ie = [
        ["CORD", "84.1 / 90.9"],
        ["Ticket", "94.1 / 98.7"],
        ["BusinessCard", "57.8 / 84.4"],
        ["Receipt (KR)", "78.6 / 88.6"]
      ];
      for (var j = 0; j < ie.length; j++) {
        var y2 = 185 + j * 52;
        TX(grp, 365, y2, ie[j][0], { fill: C.sub, 'font-size': 13 });
        TX(grp, 365, y2 + 24, ie[j][1], { fill: C.teal, 'font-size': 17, 'font-weight': 800 });
      }
      TX(grp, 365, 420, "best in all 4 domains -", { fill: C.sub, 'font-size': 12 });
      TX(grp, 365, 440, "incl. vs LayoutLMv2* & SPADE*", { fill: C.dim, 'font-size': 11 });
      fades.push(A(p2, 0.3, 0.45));

      var p3 = box(grp, 635, 115, 270, 355, '#123328', C.teal);
      TX(grp, 655, 145, "DocVQA (ANLS)", { fill: C.ink, 'font-size': 15, 'font-weight': 700 });
      TX(grp, 655, 200, "72.1", { fill: C.teal, 'font-size': 44, 'font-weight': 800 });
      TX(grp, 655, 228, "handwritten subset", { fill: C.sub, 'font-size': 13 });
      TX(grp, 655, 268, "beats every OCR-based", { fill: C.sub, 'font-size': 13 });
      TX(grp, 655, 288, "baseline incl. LayoutLMv2-L-QG", { fill: C.sub, 'font-size': 12 });
      TX(grp, 655, 308, "(67.3) - at 782 ms vs 1698 ms", { fill: C.dim, 'font-size': 12 });
      var dv = box(grp, 655, 340, 230, 100, '#0e1217');
      TX(grp, 675, 372, "OCR swings wildly:", { fill: C.orange, 'font-size': 13 });
      TX(grp, 675, 396, "EasyOCR vs PaddleOCR vs", { fill: C.sub, 'font-size': 12 });
      TX(grp, 675, 416, "Azure vs CLOVA - Donut", { fill: C.sub, 'font-size': 12 });
      TX(grp, 675, 436, "is immune (Fig. 9)", { fill: C.sub, 'font-size': 12 });
      fades.push(A(p3, 0.5, 0.7));
      return { update: function (t) { fadeAll(fades, t); } };
    }
  );

  function mount(el) {
    var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 960 540");
    svg.setAttribute("width", "100%");
    svg.style.background = C.bg;
    svg.style.display = "block";
    var cap = document.createElement("div");
    cap.style.cssText = "font-size:16px;color:" + C.ink + ";margin-top:10px;min-height:44px;";
    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    ctl.style.cssText = "display:flex;gap:10px;margin-top:10px;";
    var btnCss = "min-width:44px;min-height:44px;border:none;border-radius:8px;font-size:15px;font-weight:700;cursor:pointer;";
    var prev = document.createElement("button");
    prev.textContent = "Prev";
    prev.style.cssText = btnCss + "background:#3b82f6;color:#ffffff;";
    var play = document.createElement("button");
    play.textContent = "Play";
    play.style.cssText = btnCss + "background:#2dd4bf;color:#04231c;";
    var next = document.createElement("button");
    next.textContent = "Next";
    next.style.cssText = btnCss + "background:#3b82f6;color:#ffffff;";
    ctl.appendChild(prev); ctl.appendChild(play); ctl.appendChild(next);
    el.appendChild(svg); el.appendChild(cap); el.appendChild(ctl);

    var DUR = 2600, HOLD = 500;
    var idx = 0, t = 0, playing = false, raf = 0, last = 0, holdUntil = 0;
    var params = new URLSearchParams(window.location.search);
    var sp = parseInt(params.get("step"), 10);
    if (!isNaN(sp) && sp >= 0 && sp < STEPS.length) { idx = sp; t = 1; }
    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) t = 1;

    var cur = null;
    function draw() {
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      cur = STEPS[idx].build(svg);
      var ft = S('text', { x: 40, y: 522, fill: C.dim, 'font-size': 16 }, svg);
      ft.textContent = STEPS[idx].footer;
      cap.textContent = STEPS[idx].caption;
      if (cur && cur.update) cur.update(t);
      play.textContent = playing ? "Pause" : "Play";
    }
    function tick(now) {
      if (!last) last = now;
      var dt = now - last; last = now;
      if (playing) {
        if (holdUntil) {
          if (now >= holdUntil) {
            holdUntil = 0;
            if (idx < STEPS.length - 1) { idx++; t = 0; playing = true; draw(); }
            else { playing = false; draw(); }
          }
        } else {
          t += dt / DUR;
          if (t >= 1) { t = 1; holdUntil = now + HOLD; }
          if (cur && cur.update) cur.update(t);
          if (t >= 1 && !holdUntil) play.textContent = "Play";
        }
      }
      raf = requestAnimationFrame(tick);
    }
    function go(i) {
      idx = (i + STEPS.length) % STEPS.length;
      t = reduced ? 1 : 0;
      holdUntil = 0;
      draw();
    }
    function onPrev() { go(idx - 1); }
    function onNext() { go(idx + 1); }
    function onPlay() {
      if (playing) { playing = false; holdUntil = 0; play.textContent = "Play"; return; }
      if (t >= 1) t = 0;
      playing = true; last = 0;
      play.textContent = "Pause";
    }
    prev.addEventListener("click", onPrev);
    next.addEventListener("click", onNext);
    play.addEventListener("click", onPlay);
    draw();
    raf = requestAnimationFrame(tick);
    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      prev.removeEventListener("click", onPrev);
      next.removeEventListener("click", onNext);
      play.removeEventListener("click", onPlay);
    };
  }
  window.PaperAnim = { mount: mount };
})();