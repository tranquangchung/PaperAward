/* PaperAward animation — ViLBERT: Pretraining Task-Agnostic Visiolinguistic Representations (NeurIPS 2019), id: vilbert-neurips2019
   Engine: vanilla JS + inline SVG, no libraries. 6 scenes. */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  function S(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function TX(parent, x, y, str, attrs) {
    var a = { x: x, y: y, fill: "#9aa8b6", "font-size": 16 };
    for (var k in attrs) a[k] = attrs[k];
    var t = S("text", a, parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d",
    teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0"
  };
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ---- Scene 1: two parallel streams ---- */
  step("Two BERT-style streams process regions and words. Alternating self-attention and sparse cross-modal layers give one shared backbone.",
    "Text stack is deeper before its first vision interaction: region features from a CNN detector are already high-level.",
    function (g) {
      TX(g, 40, 128, "Scene 1 · two streams, one backbone", { "font-size": 20, "font-weight": 700, fill: C.ink });
      /* vision column */
      S("rect", { x: 100, y: 150, width: 300, height: 330, rx: 12, fill: "#141a22", stroke: C.line }, g);
      TX(g, 250, 176, "VISION STREAM", { "font-size": 14, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      /* text column */
      S("rect", { x: 560, y: 150, width: 300, height: 330, rx: 12, fill: "#141a22", stroke: C.line }, g);
      TX(g, 710, 176, "LANGUAGE STREAM", { "font-size": 14, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
      /* image mini-grid */
      var img = S("g", { opacity: 0 }, g);
      S("rect", { x: 200, y: 190, width: 100, height: 66, rx: 6, fill: "#1b2530", stroke: C.teal, "stroke-width": 1.5 }, img);
      S("rect", { x: 212, y: 202, width: 34, height: 22, rx: 3, fill: "none", stroke: C.teal, "stroke-width": 1 }, img);
      S("rect", { x: 256, y: 210, width: 28, height: 18, rx: 3, fill: "none", stroke: C.teal, "stroke-width": 1 }, img);
      S("rect", { x: 220, y: 230, width: 30, height: 16, rx: 3, fill: "none", stroke: C.teal, "stroke-width": 1 }, img);
      S("rect", { x: 260, y: 234, width: 24, height: 12, rx: 3, fill: "none", stroke: C.teal, "stroke-width": 1 }, img);
      TX(g, 250, 272, "Faster R-CNN: 10-36 regions", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
      /* caption mini */
      var cap = S("g", { opacity: 0 }, g);
      S("rect", { x: 620, y: 190, width: 180, height: 52, rx: 6, fill: "#1b2530", stroke: C.blue, "stroke-width": 1.5 }, cap);
      TX(g, 634, 210, "a horse jumping over", { "font-size": 12.5, fill: C.sub });
      TX(g, 634, 228, "a wooden fence...", { "font-size": 12.5, fill: C.sub });
      TX(g, 710, 260, "wordpiece tokens + [CLS]/[SEP]", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      /* blocks: vision (bottom-up) */
      function block(x, y, w, h, label, col) {
        var r = S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#1b2530", stroke: col, "stroke-width": 1.5, opacity: 0 }, g);
        var t = TX(g, x + w / 2, y + h / 2 + 5, label, { "font-size": 14, "font-weight": 600, fill: C.ink, "text-anchor": "middle", opacity: 0 });
        return [r, t];
      }
      var vIn = block(140, 430, 220, 36, "region features v_1..v_T", C.teal);
      var vTrm1 = block(140, 378, 220, 36, "TRM x N  (self-attn)", C.teal);
      var vCo = block(140, 326, 220, 36, "Co-TRM", C.orange);
      /* blocks: text (deeper before first vision interaction) */
      var tIn = block(600, 430, 220, 36, "words w_1..w_T", C.blue);
      var tTrm2 = block(600, 378, 220, 36, "TRM x N  (self-attn)", C.blue);
      var tTrm3 = block(600, 326, 220, 36, "TRM x N  (self-attn)", C.blue);
      var tCo = block(600, 274, 220, 36, "Co-TRM", C.orange);
      /* dashed depth boxes */
      var dV = S("rect", { x: 132, y: 318, width: 236, height: 104, rx: 10, fill: "none", stroke: C.orange, "stroke-width": 1.2, "stroke-dasharray": "5 4", opacity: 0 }, g);
      var dT = S("rect", { x: 592, y: 266, width: 236, height: 152, rx: 10, fill: "none", stroke: C.orange, "stroke-width": 1.2, "stroke-dasharray": "5 4", opacity: 0 }, g);
      TX(g, 250, 478, "repeated x N blocks", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" });
      TX(g, 710, 478, "repeated x N blocks", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" });
      /* cross arrows */
      var a1 = S("path", { d: "M 366 340 C 440 340, 520 292, 594 292", fill: "none", stroke: C.orange, "stroke-width": 2, opacity: 0 }, g);
      var a2 = S("path", { d: "M 594 306 C 520 368, 440 358, 366 352", fill: "none", stroke: C.orange, "stroke-width": 2, opacity: 0 }, g);
      var aLbl = TX(g, 480, 386, "keys + values swap", { "font-size": 13.5, "font-weight": 600, fill: C.orange, "text-anchor": "middle", opacity: 0 });
      var order = [vIn, vTrm1, vCo, tIn, tTrm2, tTrm3, tCo];
      return {
        update: function (t) {
          img.setAttribute("opacity", clamp(t * 5, 0, 1));
          cap.setAttribute("opacity", clamp(t * 5 - 0.1, 0, 1));
          for (var i = 0; i < order.length; i++) {
            var p = clamp(t * 4.5 - i * 0.32, 0, 1);
            order[i][0].setAttribute("opacity", p);
            order[i][1].setAttribute("opacity", p);
          }
          var p2 = ease(clamp((t - 0.62) * 3, 0, 1));
          dV.setAttribute("opacity", p2); dT.setAttribute("opacity", p2);
          a1.setAttribute("opacity", p2); a2.setAttribute("opacity", p2); aLbl.setAttribute("opacity", p2);
        }
      };
    });

  /* ---- Scene 2: Co-TRM cross-attention ---- */
  step("Inside a Co-TRM, queries stay in the same stream but keys and values come from the other one - a sparse, targeted exchange per layer.",
    "Vision attended over word memory and words attended over region memory, all in standard multi-headed attention form.",
    function (g) {
      TX(g, 40, 128, "Scene 2 · Co-TRM: attention with swapped memory", { "font-size": 20, "font-weight": 700, fill: C.ink });
      /* left: visual head */
      S("rect", { x: 70, y: 170, width: 340, height: 290, rx: 12, fill: "#141a22", stroke: C.line }, g);
      TX(g, 240, 198, "VISUAL HEAD", { "font-size": 14, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      S("rect", { x: 110, y: 380, width: 260, height: 46, rx: 8, fill: "#1b2530", stroke: C.teal, "stroke-width": 1.5 }, g);
      TX(g, 240, 408, "regions (queries)  Q_v", { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
      var attV = S("g", { opacity: 0 }, g);
      S("rect", { x: 110, y: 240, width: 260, height: 80, rx: 8, fill: "#1b2530", stroke: C.orange, "stroke-width": 1.5 }, attV);
      TX(g, 240, 268, "multi-head attention", { "font-size": 14, "font-weight": 600, fill: C.ink, "text-anchor": "middle" });
      TX(g, 240, 292, "Q from vision, K/V from words", { "font-size": 13, fill: C.orange, "text-anchor": "middle" });
      var qArrow = S("line", { x1: 240, y1: 380, x2: 240, y2: 326, stroke: C.teal, "stroke-width": 2, opacity: 0 }, g);
      /* right: linguistic head */
      S("rect", { x: 550, y: 170, width: 340, height: 290, rx: 12, fill: "#141a22", stroke: C.line }, g);
      TX(g, 720, 198, "LINGUISTIC HEAD", { "font-size": 14, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
      S("rect", { x: 590, y: 380, width: 260, height: 46, rx: 8, fill: "#1b2530", stroke: C.blue, "stroke-width": 1.5 }, g);
      TX(g, 720, 408, "words (queries)  Q_l", { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
      var attL = S("g", { opacity: 0 }, g);
      S("rect", { x: 590, y: 240, width: 260, height: 80, rx: 8, fill: "#1b2530", stroke: C.orange, "stroke-width": 1.5 }, attL);
      TX(g, 720, 268, "multi-head attention", { "font-size": 14, "font-weight": 600, fill: C.ink, "text-anchor": "middle" });
      TX(g, 720, 292, "Q from words, K/V from regions", { "font-size": 13, fill: C.orange, "text-anchor": "middle" });
      var qArrow2 = S("line", { x1: 720, y1: 380, x2: 720, y2: 326, stroke: C.blue, "stroke-width": 2, opacity: 0 }, g);
      /* KV memory boxes in the middle */
      var kvT = S("g", { opacity: 0 }, g);
      S("rect", { x: 430, y: 190, width: 110, height: 54, rx: 8, fill: "#1b2530", stroke: C.blue, "stroke-width": 1.5 }, kvT);
      TX(g, 485, 212, "words", { "font-size": 13, "font-weight": 600, fill: C.blue, "text-anchor": "middle" });
      TX(g, 485, 232, "K_l , V_l", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      var kvV = S("g", { opacity: 0 }, g);
      S("rect", { x: 430, y: 380, width: 110, height: 54, rx: 8, fill: "#1b2530", stroke: C.teal, "stroke-width": 1.5 }, kvV);
      TX(g, 485, 402, "regions", { "font-size": 13, "font-weight": 600, fill: C.teal, "text-anchor": "middle" });
      TX(g, 485, 422, "K_v , V_v", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      var k1 = S("path", { d: "M 485 244 C 485 300, 420 280, 376 272", fill: "none", stroke: C.orange, "stroke-width": 2, opacity: 0 }, g);
      var k2 = S("path", { d: "M 485 380 C 485 330, 550 300, 584 288", fill: "none", stroke: C.orange, "stroke-width": 2, opacity: 0 }, g);
      var note = TX(g, 485, 478, "self-attn: K/V from same stream  →  Co-TRM: K/V from the other stream", { "font-size": 14, "font-weight": 600, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          qArrow.setAttribute("opacity", clamp(t * 4, 0, 1));
          qArrow2.setAttribute("opacity", clamp(t * 4 - 0.05, 0, 1));
          var p = ease(clamp((t - 0.35) * 2.6, 0, 1));
          attV.setAttribute("opacity", p); attL.setAttribute("opacity", p);
          var p2 = ease(clamp((t - 0.55) * 2.6, 0, 1));
          kvT.setAttribute("opacity", p2); kvV.setAttribute("opacity", p2);
          k1.setAttribute("opacity", p2); k2.setAttribute("opacity", p2);
          note.setAttribute("opacity", clamp((t - 0.8) * 5, 0, 1));
        }
      };
    });
  /* ---- Scene 3: masked multi-modal modelling ---- */
  step("About 15 percent of tokens are hidden. The model predicts words from a 30k vocabulary and region labels via KL divergence.",
    "Masked words cost cross-entropy; masked regions match the detector's category distribution via KL divergence.",
    function (g) {
      TX(g, 40, 128, "Scene 3 · pretraining task A: mask and reconstruct", { "font-size": 20, "font-weight": 700, fill: C.ink });
      /* word row */
      var words = ["[CLS]", "a", "[M]", "horse", "jumps", "over", "the", "[M]", "fence", "[SEP]"];
      var wordEls = [];
      var wx = 70;
      var widths = [58, 26, 40, 62, 54, 48, 38, 40, 54, 58];
      var masked = { 2: true, 7: true };
      var targets = { 2: "brown", 7: "wooden" };
      for (var i = 0; i < words.length; i++) {
        var el = S("g", { opacity: 0 }, g);
        var isM = !!masked[i];
        S("rect", { x: wx, y: 200, width: widths[i], height: 38, rx: 7, fill: isM ? "#3a1c26" : "#1b2530", stroke: isM ? C.red : C.blue, "stroke-width": 1.4 }, el);
        TX(g, wx + widths[i] / 2, 224, words[i], { "font-size": 13.5, "font-weight": 600, fill: isM ? C.red : C.ink, "text-anchor": "middle" });
        wordEls.push(el);
        wx += widths[i] + 8;
      }
      TX(g, 70, 176, "WORDS  (~15% masked)", { "font-size": 14, "font-weight": 700, fill: C.blue });
      /* region row */
      var regs = ["horse", "rider", "fence", "[M]", "grass", "sky"];
      var regEls = [];
      for (var j = 0; j < regs.length; j++) {
        var isRM = regs[j] === "[M]";
        var el2 = S("g", { opacity: 0 }, g);
        S("rect", { x: 70 + j * 132, y: 280, width: 120, height: 38, rx: 7, fill: isRM ? "#3a1c26" : "#1b2530", stroke: isRM ? C.red : C.teal, "stroke-width": 1.4 }, el2);
        TX(g, 70 + j * 132 + 60, 304, isRM ? "MASKED" : regs[j], { "font-size": 13, "font-weight": 600, fill: isRM ? C.red : C.ink, "text-anchor": "middle" });
        regEls.push(el2);
      }
      TX(g, 70, 258, "REGIONS  (feature zeroed for ~15%)", { "font-size": 14, "font-weight": 700, fill: C.teal });
      /* prediction cards */
      var cardW = S("g", { opacity: 0 }, g);
      S("rect", { x: 70, y: 350, width: 380, height: 120, rx: 10, fill: "#141a22", stroke: C.blue, "stroke-width": 1.3 }, cardW);
      TX(g, 90, 380, "word head: linear + softmax over 30k vocab", { "font-size": 13.5, "font-weight": 600, fill: C.blue });
      TX(g, 90, 406, "[M] -> \"brown\"  (cross-entropy)", { "font-size": 13.5, fill: C.ink });
      TX(g, 90, 430, "80% replaced / 10% random / 10% kept", { "font-size": 12.5, fill: C.dim });
      var cardR = S("g", { opacity: 0 }, g);
      S("rect", { x: 480, y: 350, width: 410, height: 120, rx: 10, fill: "#141a22", stroke: C.teal, "stroke-width": 1.3 }, cardR);
      TX(g, 500, 380, "region head: KL vs Faster R-CNN class dist.", { "font-size": 13.5, "font-weight": 600, fill: C.teal });
      TX(g, 500, 406, "MASKED -> \"rider\"  (KL divergence)", { "font-size": 13.5, fill: C.ink });
      TX(g, 500, 430, "90% zeroed / 10% kept unaltered", { "font-size": 12.5, fill: C.dim });
      return {
        update: function (t) {
          for (var i = 0; i < wordEls.length; i++) wordEls[i].setAttribute("opacity", clamp(t * 5 - i * 0.5, 0, 1));
          for (var j = 0; j < regEls.length; j++) regEls[j].setAttribute("opacity", clamp(t * 5 - 2.4 - j * 0.5, 0, 1));
          cardW.setAttribute("opacity", ease(clamp((t - 0.72) * 3.4, 0, 1)));
          cardR.setAttribute("opacity", ease(clamp((t - 0.8) * 3.4, 0, 1)));
        }
      };
    });

  /* ---- Scene 4: alignment prediction ---- */
  step("Caption and image are fed in shuffled order half the time. The model must tell real pairs from swapped ones.",
    "p_align = sigmoid(w . (h_IMG * h_CLS) + b), trained with binary cross-entropy against the true label.",
    function (g) {
      TX(g, 40, 128, "Scene 4 · pretraining task B: is the caption really this image?", { "font-size": 20, "font-weight": 700, fill: C.ink });
      /* real pair row */
      var row1 = S("g", { opacity: 0 }, g);
      S("rect", { x: 70, y: 170, width: 110, height: 70, rx: 6, fill: "#1b2530", stroke: C.teal, "stroke-width": 1.4 }, row1);
      S("rect", { x: 82, y: 182, width: 40, height: 24, rx: 3, fill: "none", stroke: C.teal, "stroke-width": 1 }, row1);
      S("rect", { x: 130, y: 206, width: 34, height: 20, rx: 3, fill: "none", stroke: C.teal, "stroke-width": 1 }, row1);
      var ar1 = S("line", { x1: 190, y1: 205, x2: 240, y2: 205, stroke: C.dim, "stroke-width": 2 }, row1);
      S("rect", { x: 246, y: 170, width: 240, height: 70, rx: 8, fill: "#1b2530", stroke: C.blue, "stroke-width": 1.4 }, row1);
      TX(g, 258, 200, "\"a brown horse jumps over", { "font-size": 13.5, fill: C.sub });
      TX(g, 258, 220, "a wooden fence\"", { "font-size": 13.5, fill: C.sub });
      var ar2 = S("line", { x1: 496, y1: 205, x2: 546, y2: 205, stroke: C.dim, "stroke-width": 2 }, row1);
      var sc1 = S("g", { opacity: 0 }, g);
      S("rect", { x: 552, y: 170, width: 130, height: 70, rx: 8, fill: "#12352b", stroke: C.teal, "stroke-width": 1.6 }, sc1);
      TX(g, 617, 200, "p = 0.96", { "font-size": 17, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      TX(g, 617, 226, "MATCH y=1", { "font-size": 13, "font-weight": 600, fill: C.ink, "text-anchor": "middle" });
      TX(g, 710, 212, "BCE -> 0", { "font-size": 14, "font-weight": 600, fill: C.sub });
      /* swapped pair row */
      var row2 = S("g", { opacity: 0 }, g);
      S("rect", { x: 70, y: 280, width: 110, height: 70, rx: 6, fill: "#1b2530", stroke: C.teal, "stroke-width": 1.4 }, row2);
      S("rect", { x: 82, y: 292, width: 40, height: 24, rx: 3, fill: "none", stroke: C.teal, "stroke-width": 1 }, row2);
      S("rect", { x: 130, y: 316, width: 34, height: 20, rx: 3, fill: "none", stroke: C.teal, "stroke-width": 1 }, row2);
      var ar3 = S("line", { x1: 190, y1: 315, x2: 240, y2: 315, stroke: C.dim, "stroke-width": 2 }, row2);
      S("rect", { x: 246, y: 280, width: 240, height: 70, rx: 8, fill: "#1b2530", stroke: C.blue, "stroke-width": 1.4 }, row2);
      TX(g, 258, 310, "\"a cat sleeps on a", { "font-size": 13.5, fill: C.sub });
      TX(g, 258, 330, "couch\"  (from another image)", { "font-size": 13.5, fill: C.sub });
      var ar4 = S("line", { x1: 496, y1: 315, x2: 546, y2: 315, stroke: C.dim, "stroke-width": 2 }, row2);
      var sc2 = S("g", { opacity: 0 }, g);
      S("rect", { x: 552, y: 280, width: 130, height: 70, rx: 8, fill: "#3a1c26", stroke: C.red, "stroke-width": 1.6 }, sc2);
      TX(g, 617, 310, "p = 0.03", { "font-size": 17, "font-weight": 700, fill: C.red, "text-anchor": "middle" });
      TX(g, 617, 336, "SWAPPED y=0", { "font-size": 13, "font-weight": 600, fill: C.ink, "text-anchor": "middle" });
      TX(g, 710, 322, "BCE -> 0", { "font-size": 14, "font-weight": 600, fill: C.sub });
      /* formula card */
      var fcard = S("g", { opacity: 0 }, g);
      S("rect", { x: 70, y: 390, width: 820, height: 90, rx: 10, fill: "#141a22", stroke: C.line }, fcard);
      TX(g, 480, 424, "p_align = sigma( w . ( h_IMG  *  h_CLS ) + b )", { "font-size": 17, "font-weight": 600, fill: C.ink, "text-anchor": "middle" });
      TX(g, 480, 456, "element-wise product of pooled image and [CLS] states, then a learned linear head", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      return {
        update: function (t) {
          row1.setAttribute("opacity", clamp(t * 4, 0, 1));
          sc1.setAttribute("opacity", ease(clamp((t - 0.28) * 3.4, 0, 1)));
          row2.setAttribute("opacity", clamp(t * 4 - 0.9, 0, 1));
          sc2.setAttribute("opacity", ease(clamp((t - 0.55) * 3.4, 0, 1)));
          fcard.setAttribute("opacity", ease(clamp((t - 0.75) * 4, 0, 1)));
        }
      };
    });
  /* ---- Scene 5: more pretraining data helps everywhere ---- */
  step("Scaling pretraining from 0 to 100 percent of Conceptual Captions improves nearly every downstream task.",
    "Table 3: 25/50/100% of the 3.1M caption-image pairs. Zero-shot retrieval R1 grows 0.00 -> 20.40 -> 26.76 -> 31.86.",
    function (g) {
      TX(g, 40, 128, "Scene 5 · pretraining data scales with the model", { "font-size": 20, "font-weight": 700, fill: C.ink });
      var base = 460, scale = 3.4;
      var groups = [
        { lbl: "0%", vqa: 68.93, zs: 0.00 },
        { lbl: "25%", vqa: 69.82, zs: 20.40 },
        { lbl: "50%", vqa: 70.30, zs: 26.76 },
        { lbl: "100%", vqa: 70.55, zs: 31.86 }
      ];
      S("line", { x1: 90, y1: base, x2: 900, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
      var bars = [];
      for (var i = 0; i < groups.length; i++) {
        var gx = 140 + i * 200;
        var vH = (groups[i].vqa - 66) * 24;
        var vBar = S("rect", { x: gx, y: base, width: 56, height: 0, rx: 4, fill: C.teal, opacity: 0.92 }, g);
        var vTxt = TX(g, gx + 28, base - 8, groups[i].vqa.toFixed(2), { "font-size": 13, "font-weight": 600, fill: C.teal, "text-anchor": "middle", opacity: 0 });
        var zH = groups[i].zs * scale;
        var zBar = S("rect", { x: gx + 64, y: base, width: 56, height: 0, rx: 4, fill: C.orange }, g);
        var zTxt = TX(g, gx + 92, base - 8, groups[i].zs.toFixed(2), { "font-size": 13, "font-weight": 600, fill: C.orange, "text-anchor": "middle", opacity: 0 });
        TX(g, gx + 60, base + 26, groups[i].lbl + " data", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle" });
        bars.push([vBar, vTxt, zBar, zTxt, vH, zH]);
      }
      TX(g, 90, 168, "VQA test-dev accuracy (teal, zoomed from 66)   |   zero-shot Flickr30k R1 (orange)", { "font-size": 13.5, fill: C.dim });
      /* legend */
      S("rect", { x: 700, y: 140, width: 14, height: 14, rx: 3, fill: C.teal }, g);
      TX(g, 720, 152, "VQA", { "font-size": 13, fill: C.sub });
      S("rect", { x: 780, y: 140, width: 14, height: 14, rx: 3, fill: C.orange }, g);
      TX(g, 800, 152, "ZS R1", { "font-size": 13, fill: C.sub });
      var note = TX(g, 480, 200, "every task improves as the data grows - grounding is a pretrainable skill", { "font-size": 15, "font-weight": 600, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          for (var i = 0; i < bars.length; i++) {
            var p = ease(clamp((t - i * 0.09) * 2.6, 0, 1));
            bars[i][0].setAttribute("height", bars[i][4] * p);
            bars[i][0].setAttribute("y", base - bars[i][4] * p);
            bars[i][2].setAttribute("height", bars[i][5] * p);
            bars[i][2].setAttribute("y", base - bars[i][5] * p);
            bars[i][1].setAttribute("y", base - bars[i][4] * p - 8);
            bars[i][3].setAttribute("y", base - bars[i][5] * p - 8);
            var op = clamp((t - i * 0.09) * 3.4, 0, 1);
            bars[i][1].setAttribute("opacity", op);
            bars[i][3].setAttribute("opacity", op);
          }
          note.setAttribute("opacity", ease(clamp((t - 0.6) * 2.6, 0, 1)));
        }
      };
    });

  /* ---- Scene 6: headline - one model, four state of the arts ---- */
  step("Fine-tuned ViLBERT beats dedicated systems on VQA, VCR, RefCOCO+ and Flickr30k retrieval.",
    "Table 1: ViLBERT vs each task's best prior method (DFAF, R2C, MAttNet, SCAN).",
    function (g) {
      TX(g, 40, 128, "Scene 6 · headline: state of the art on four tasks", { "font-size": 20, "font-weight": 700, fill: C.ink });
      var base = 460, scale = 3.3;
      var groups = [
        { lbl: "VQA test-dev", prior: 70.22, pn: "DFAF", ours: 70.55 },
        { lbl: "VCR QA->R", prior: 67.2, pn: "R2C", ours: 74.47 },
        { lbl: "RefCOCO+ val", prior: 65.33, pn: "MAttNet", ours: 72.34 },
        { lbl: "Flickr30k R1", prior: 48.60, pn: "SCAN", ours: 58.20 }
      ];
      S("line", { x1: 70, y1: base, x2: 920, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
      S("rect", { x: 620, y: 140, width: 14, height: 14, rx: 3, fill: C.dim }, g);
      TX(g, 640, 152, "best prior", { "font-size": 13, fill: C.sub });
      S("rect", { x: 750, y: 140, width: 14, height: 14, rx: 3, fill: C.teal }, g);
      TX(g, 770, 152, "ViLBERT", { "font-size": 13, fill: C.sub });
      var bars = [];
      for (var i = 0; i < groups.length; i++) {
        var gx = 100 + i * 210;
        var p = groups[i].prior, o = groups[i].ours;
        var pBar = S("rect", { x: gx, y: base, width: 62, height: 0, rx: 4, fill: C.dim }, g);
        var pTxt = TX(g, gx + 31, base - 8, p.toFixed(2), { "font-size": 13, "font-weight": 600, fill: C.sub, "text-anchor": "middle", opacity: 0 });
        var oBar = S("rect", { x: gx + 70, y: base, width: 62, height: 0, rx: 4, fill: C.teal }, g);
        var oTxt = TX(g, gx + 101, base - 8, o.toFixed(2), { "font-size": 13.5, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 });
        TX(g, gx + 66, base + 26, groups[i].lbl + "  vs " + groups[i].pn, { "font-size": 12.5, "font-weight": 600, fill: C.ink, "text-anchor": "middle" });
        bars.push([pBar, oBar, pTxt, oTxt, p * scale, o * scale]);
      }
      var head = TX(g, 480, 182, "One pretrained backbone, four dedicated-task winners", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          for (var i = 0; i < bars.length; i++) {
            var pp = ease(clamp((t - i * 0.1) * 2.4, 0, 1));
            bars[i][0].setAttribute("height", bars[i][4] * pp);
            bars[i][0].setAttribute("y", base - bars[i][4] * pp);
            bars[i][1].setAttribute("height", bars[i][5] * pp);
            bars[i][1].setAttribute("y", base - bars[i][5] * pp);
            bars[i][2].setAttribute("y", base - bars[i][4] * pp - 8);
            bars[i][3].setAttribute("y", base - bars[i][5] * pp - 8);
            var op = clamp((t - i * 0.1) * 3.2, 0, 1);
            bars[i][2].setAttribute("opacity", op);
            bars[i][3].setAttribute("opacity", op);
          }
          head.setAttribute("opacity", ease(clamp((t - 0.65) * 3, 0, 1)));
        }
      };
    });

  /* ---- engine mount ---- */
  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.background = C.bg;
    root.style.border = "1px solid #232c37";
    root.style.borderRadius = "14px";
    root.style.padding = "14px 16px 12px";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", role: "img" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "ViLBERT: two streams, one grounding recipe", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "ViLBERT (NeurIPS 2019) · Lu, Batra, Parikh, Lee", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      return { st: st, g: g, api: st.build(g) };
    });
    var style = document.createElement("style");
    style.textContent = ".pwa-ctl button{min-height:44px}.pwa-nav{background:#3b82f6;color:#fff;border:0;border-radius:8px;padding:8px 14px;font-size:15px;cursor:pointer}.pwa-play{background:#2dd4bf;color:#0e1217;border:0;border-radius:8px;padding:8px 14px;font-size:15px;font-weight:700;cursor:pointer}";
    root.appendChild(style);
    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    ctl.style.display = "flex";
    ctl.style.gap = "10px";
    ctl.style.alignItems = "center";
    ctl.style.marginTop = "10px";
    root.appendChild(ctl);
    var prevB = document.createElement("button");
    prevB.className = "pwa-nav";
    prevB.textContent = "◀ Prev";
    var playB = document.createElement("button");
    playB.className = "pwa-play";
    var nextB = document.createElement("button");
    nextB.className = "pwa-nav";
    nextB.textContent = "Next ▶";
    var capTx = document.createElement("div");
    capTx.style.flex = "1 1 240px";
    capTx.style.fontSize = "15px";
    capTx.style.lineHeight = "1.4";
    capTx.style.color = "#c6d0da";
    var indTx = document.createElement("div");
    indTx.style.fontSize = "14px";
    indTx.style.color = C.dim;
    ctl.appendChild(prevB); ctl.appendChild(playB); ctl.appendChild(nextB); ctl.appendChild(capTx); ctl.appendChild(indTx);
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var DUR = 2600, HOLD = 500;
    var qStep = parseInt(new URLSearchParams(location.search).get("step"), 10);
    if (qStep) { idx = clamp(qStep - 1, 0, scenes.length - 1); t = 1; playing = false; }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }
    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      footerTx.textContent = scenes[idx].st.footer;
      capTx.textContent = scenes[idx].st.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      playB.textContent = playing ? "Pause" : "Play";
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
    prevB.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = 0; last = null; render(); };
    nextB.onclick = function () { idx = (idx + 1) % scenes.length; t = 0; last = null; render(); };
    playB.onclick = function () {
      playing = !playing;
      if (playing && t >= 1) { t = 0; }
      last = null;
      render();
    };
    el._pwaDestroy = function () { cancelAnimationFrame(raf); el.innerHTML = ""; };
    raf = requestAnimationFrame(tick);
  }
  window.PaperAnim = { mount: mount };
})();