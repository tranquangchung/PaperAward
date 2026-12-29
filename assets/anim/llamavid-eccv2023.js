/* LLAMA-VID: AN IMAGE IS WORTH 2 TOKENS - animation.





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


  C.green = "#39d98a";
  function txt(g, x, y, s, attrs) { return TX(g, x, y, s, attrs || {}); }
  function box(g, x, y, w, h, col, fill) {
    return S("rect", { x: x, y: y, width: w, height: h, rx: 9, fill: fill || "#141b23",
      stroke: col, "stroke-width": 1.6 }, g);
  }
  function note(g, l1, l2) {
    box(g, 40, 452, 880, 48, C.line);
    txt(g, 60, 472, l1, { "font-size": 12.5, fill: C.sub });
    txt(g, 60, 490, l2, { "font-size": 12.5, fill: C.sub });
  }
  function bar(g, x, base, w, h, col) {
    return S("rect", { x: x, y: base - h, width: w, height: h, rx: 4, fill: col }, g);
  }

  /* ---------- scene 1: the token overload ---------- */
  step("Every prior video LLM spends hundreds of LLM tokens on each frame. A 10,000-frame video then overflows any context window - and attention costs grow quadratically.",
    "BLIP-2: 32 tok/frame -> 320K total. LLaVA-1.5: 576 -> 5.76M. LLaMA-VID: 2 -> 20K for a 10K-frame video.", function (g) {
    var rows = [["BLIP-2", 32, "320K", "fits, barely"], ["LLaVA-1.5", 576, "5.76M", "impossible"], ["LLaMA-VID", 2, "20K", "fits easily"]];
    var base = 390, sc = function (v) { return v / 600 * 210; };
    S("line", { x1: 70, y1: base, x2: 560, y2: base, stroke: C.line, "stroke-width": 1, "stroke-dasharray": "4 5" }, g);
    txt(g, 90, 136, "tokens per frame -> total for a 10K-frame video:", { "font-size": 12, fill: C.ink, "font-weight": 700 });
    for (var i = 0; i < 3; i++) {
      var x = 110 + i * 180;
      var h = Math.max(sc(rows[i][1]), 1.5);
      bar(g, x, base, 90, h, i === 2 ? C.green : "#3a4754");
      txt(g, x + 45, base - h - 30, rows[i][1] + " tok/frame", { "font-size": 12, fill: i === 2 ? C.green : C.ink, "text-anchor": "middle", "font-weight": 700 });
      txt(g, x + 45, base - h - 12, "-> " + rows[i][2] + " tokens", { "font-size": 11.5, fill: i === 2 ? C.green : C.dim, "text-anchor": "middle" });
      txt(g, x + 45, base + 22, rows[i][0], { "font-size": 12, fill: i === 2 ? C.green : C.sub, "text-anchor": "middle", "font-weight": i === 2 ? 700 : 400 });
      txt(g, x + 45, base + 40, rows[i][3], { "font-size": 10.5, fill: i === 1 ? C.red : C.dim, "text-anchor": "middle" });
    }
    txt(g, 585, 148, "64K context ~ 23 frames at 576 tok", { "font-size": 10.5, fill: C.dim });
    txt(g, 585, 164, "vs ~32K frames at 2 tok", { "font-size": 10.5, fill: C.dim });
    box(g, 580, 176, 320, 216, C.green, "#12241c");
    txt(g, 600, 204, "the insight: the LLM does not need", { "font-size": 11.5, fill: C.green, "font-weight": 700 });
    txt(g, 600, 224, "the frame - it needs the parts the", { "font-size": 11.5, fill: C.green, "font-weight": 700 });
    txt(g, 600, 244, "QUESTION asks about.", { "font-size": 11.5, fill: C.green, "font-weight": 700 });
    txt(g, 600, 274, "one token attends with instruction-", { "font-size": 11, fill: C.sub });
    txt(g, 600, 292, "derived queries (context token);", { "font-size": 11, fill: C.sub });
    txt(g, 600, 310, "one token average-pools the rest", { "font-size": 11, fill: C.sub });
    txt(g, 600, 328, "(content token).", { "font-size": 11, fill: C.sub });
    txt(g, 600, 356, "same frame -> different context", { "font-size": 10.5, fill: C.dim });
    txt(g, 600, 372, "token per question", { "font-size": 10.5, fill: C.dim });
    note(g, "Prior compressors (QFormer's 32 queries) are blind to the question. Conditioning compression on the instruction is the whole trick.",
      "Next: the pipeline - frozen encoder on the left, text decoder on top, two token paths, one LLM.");
    return { update: function () {} };
  });

  /* ---------- scene 2: Fig. 2 - the pipeline ---------- */
  step("A frozen ViT embeds the frame; a text decoder reads the question and the embedding to produce queries. Two paths - attention and pooling - make the two tokens.",
    "Trainable: text decoder, context attention, pooling, projectors. Frozen: visual encoder (EVA-G).", function (g) {
    box(g, 40, 300, 120, 60, C.line);
    txt(g, 100, 326, "frame Vt", { "font-size": 11.5, fill: C.sub, "text-anchor": "middle" });
    arrow(g, 164, 330, 200, 330, C.sub);
    box(g, 204, 300, 150, 60, C.line);
    txt(g, 279, 324, "visual encoder", { "font-size": 11.5, fill: C.ink, "font-weight": 700, "text-anchor": "middle" });
    txt(g, 279, 342, "EVA-G, frozen", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
    arrow(g, 358, 330, 394, 330, C.sub);
    box(g, 398, 300, 140, 60, C.teal);
    txt(g, 468, 324, "Xt: 256 patches", { "font-size": 11, fill: C.teal, "font-weight": 700, "text-anchor": "middle" });
    txt(g, 468, 342, "Nx C", { "font-size": 10, fill: C.teal, "text-anchor": "middle" });
    box(g, 40, 140, 160, 60, C.line);
    txt(g, 120, 164, "user instruction", { "font-size": 11.5, fill: C.sub, "text-anchor": "middle" });
    txt(g, 120, 182, "'what are they doing?'", { "font-size": 9.5, fill: C.dim, "text-anchor": "middle" });
    arrow(g, 204, 170, 240, 170, C.sub);
    arrow(g, 279, 300, 279, 236, C.sub);
    box(g, 244, 140, 170, 60, C.blue);
    txt(g, 329, 164, "text decoder", { "font-size": 11.5, fill: C.blue, "font-weight": 700, "text-anchor": "middle" });
    txt(g, 329, 182, "QFormer / 2-layer BERT", { "font-size": 9.5, fill: C.dim, "text-anchor": "middle" });
    arrow(g, 418, 170, 454, 170, C.sub);
    box(g, 458, 140, 130, 60, C.purple);
    txt(g, 523, 164, "Qt: M queries", { "font-size": 11, fill: C.purple, "font-weight": 700, "text-anchor": "middle" });
    txt(g, 523, 182, "Mx C", { "font-size": 10, fill: C.purple, "text-anchor": "middle" });
    box(g, 608, 240, 160, 56, C.orange);
    txt(g, 688, 262, "context attention", { "font-size": 11, fill: C.orange, "font-weight": 700, "text-anchor": "middle" });
    txt(g, 688, 280, "Eq. 1, no parameters", { "font-size": 9.5, fill: C.dim, "text-anchor": "middle" });
    arrow(g, 538, 182, 688, 240, C.dim);
    arrow(g, 542, 320, 604, 276, C.dim);
    arrow(g, 772, 268, 808, 268, C.sub);
    box(g, 812, 240, 60, 56, C.green);
    txt(g, 842, 274, "ctx", { "font-size": 11, fill: C.green, "font-weight": 700, "text-anchor": "middle" });
    arrow(g, 542, 344, 604, 350, C.dim);
    box(g, 608, 330, 160, 56, C.teal);
    txt(g, 688, 352, "adaptive pool", { "font-size": 11, fill: C.teal, "font-weight": 700, "text-anchor": "middle" });
    txt(g, 688, 370, "kernel = s / sqrt(n)", { "font-size": 9.5, fill: C.dim, "text-anchor": "middle" });
    arrow(g, 772, 358, 808, 358, C.sub);
    box(g, 812, 330, 60, 56, C.green);
    txt(g, 842, 364, "n tok", { "font-size": 11, fill: C.green, "font-weight": 700, "text-anchor": "middle" });
    arrow(g, 842, 240, 842, 216, C.sub);
    txt(g, 842, 204, "each frame -> [ctx; content]", { "font-size": 10, fill: C.green, "text-anchor": "middle" });
    box(g, 700, 110, 180, 56, C.line);
    txt(g, 790, 132, "LLM (Vicuna-7B/13B)", { "font-size": 11, fill: C.ink, "font-weight": 700, "text-anchor": "middle" });
    txt(g, 790, 150, "+ directive + subtitles", { "font-size": 9.5, fill: C.dim, "text-anchor": "middle" });
    arrow(g, 842, 168, 800, 168, C.sub);
    arrow(g, 204, 170, 204, 300, C.dim);
    txt(g, 176, 250, "instruction", { "font-size": 9.5, fill: C.dim, "text-anchor": "middle" });
    note(g, "n is the budget knob: 576 content tokens for a single image (detail), 1 for every video frame (the headline '2 tokens').",
      "Algorithm 1 is six lines of context attention plus pooling - the only genuinely new code in the whole model.");
    return { update: function () {} };
  });

  /* ---------- scene 3: context attention under the microscope ---------- */
  step("Equation 1 scores every patch against every query, then averages the queries away. The heatmaps show the surviving evidence tracks the question.",
    "Table 4: context alone 54.3 GQA, content alone 53.3, both 55.5 - the question-aware token buys +2.2 points", function (g) {
    box(g, 40, 110, 420, 120, C.line);
    txt(g, 60, 136, "Eq. 1:  Et = Mean( Softmax(Qt Xt^T) Xt )", { "font-size": 13, fill: C.orange, "font-weight": 700 });
    txt(g, 60, 162, "softmax over the 256 patches  ->  each query spotlights regions", { "font-size": 10.5, fill: C.sub });
    txt(g, 60, 180, "mean over the M queries       ->  spotlight mixture in one vector", { "font-size": 10.5, fill: C.sub });
    txt(g, 60, 204, "no learnable parameters inside - a 2-layer random BERT suffices", { "font-size": 10.5, fill: C.dim });
    box(g, 40, 244, 420, 190, C.line);
    txt(g, 60, 268, "Fig. 6 heatmaps (VQA V2):", { "font-size": 11, fill: C.ink, "font-weight": 700 });
    S("rect", { x: 60, y: 282, width: 110, height: 74, rx: 4, fill: "#16222e", stroke: C.dim, "stroke-width": 1 }, g);
    S("rect", { x: 84, y: 296, width: 22, height: 18, rx: 2, fill: C.red, opacity: 0.75 }, g);
    S("rect", { x: 118, y: 310, width: 26, height: 22, rx: 2, fill: C.red, opacity: 0.6 }, g);
    txt(g, 115, 372, "'are the elephants fighting?'", { "font-size": 9, fill: C.sub, "text-anchor": "middle" });
    txt(g, 115, 388, "-> tusks and locked trunks", { "font-size": 9, fill: C.red, "text-anchor": "middle" });
    S("rect", { x: 210, y: 282, width: 110, height: 74, rx: 4, fill: "#16222e", stroke: C.dim, "stroke-width": 1 }, g);
    S("rect", { x: 232, y: 330, width: 40, height: 14, rx: 2, fill: C.teal, opacity: 0.7 }, g);
    S("rect", { x: 284, y: 300, width: 16, height: 16, rx: 2, fill: C.teal, opacity: 0.7 }, g);
    txt(g, 265, 372, "'is this a fishing village?'", { "font-size": 9, fill: C.sub, "text-anchor": "middle" });
    txt(g, 265, 388, "-> riverside huts + a seagull", { "font-size": 9, fill: C.teal, "text-anchor": "middle" });
    txt(g, 60, 414, "top-20 scores per query; same image, different question, different token", { "font-size": 10, fill: C.dim });
    var rows = [["content only", 53.3, "#3a4754"], ["context only", 54.3, "#5aa7f0"], ["both (2 tok)", 55.5, C.green]];
    var base = 400, sc = function (v) { return (v - 50) / 6 * 230; };
    txt(g, 520, 132, "GQA, 224px, 1+1 tokens (Table 4)", { "font-size": 12, fill: C.ink, "font-weight": 700 });
    txt(g, 520, 152, "bars start at 50", { "font-size": 10, fill: C.dim });
    for (var i = 0; i < 3; i++) {
      var y = 180 + i * 78;
      var w = sc(rows[i][1]);
      bar(g, 520, y + 30, w, 30, rows[i][2]);
      txt(g, 520, y - 6, rows[i][0], { "font-size": 11, fill: rows[i][2] === C.green ? C.green : C.sub });
      txt(g, 530 + w, y + 50, rows[i][1].toFixed(1), { "font-size": 12, fill: rows[i][2] === C.green ? C.green : C.dim, "font-weight": rows[i][2] === C.green ? 700 : 400 });
    }
    txt(g, 520, 430, "VQAv2 same order: 46.5 / 48.3 / 49.0", { "font-size": 10.5, fill: C.dim });
    note(g, "QFormer adds 1.4 GQA over random BERT (55.5 vs 54.1) - pretrained cross-modal queries help, but the format does the work.",
      "The context token changes with the question; the content token never does - so only the first can be 'compressed intelligently'.");
    return { update: function () {} };
  });

  /* ---------- scene 4: three training stages ---------- */
  step("Training splits into three stages with shrinking trainable sets and growing data: align on captions, teach instruction-following, then unlock 64K context on movies.",
    "Fig. 3 + Table 7: 790K captions -> 763K instruction pairs -> 15K long-video pairs; 2 days on 8x A100.", function (g) {
    var st = [
      ["stage 1: align", "790K caption pairs", "558K CC3M images", "+ 232K WebVid clips", "train: attention + projectors", "frozen: encoder, decoder, LLM", "batch 256, lr 1e-3, max 2K", "#5aa7f0"],
      ["stage 2: instruct", "763K instruction pairs", "40K ShareGPT text", "+ 625K visual QA + 98K video", "train: everything but encoder", "image token random in prompt", "batch 128, lr 2e-5, max 2K", C.teal],
      ["stage 3: long video", "15K long QA pairs", "9K from 400+ MovieNet movies", "GPT-4 on synopses, Claude-2 on scripts", "train: rest; decoder frozen", "RoPE 4K -> 64K positions", "batch 8, lr 2e-5, max 64K", C.green]
    ];
    for (var i = 0; i < 3; i++) {
      var x = 40 + i * 310;
      box(g, x, 120, 290, 300, st[i][7], i === 2 ? "#12241c" : undefined);
      txt(g, x + 145, 148, st[i][0], { "font-size": 13, fill: st[i][7], "font-weight": 700, "text-anchor": "middle" });
      txt(g, x + 145, 176, st[i][1], { "font-size": 12, fill: C.ink, "font-weight": 700, "text-anchor": "middle" });
      txt(g, x + 20, 210, st[i][2], { "font-size": 10.5, fill: C.sub });
      txt(g, x + 20, 230, st[i][3], { "font-size": 10.5, fill: C.sub });
      S("line", { x1: x + 16, y1: 248, x2: x + 274, y2: 248, stroke: C.line, "stroke-width": 1 }, g);
      txt(g, x + 20, 272, st[i][4], { "font-size": 10.5, fill: C.dim });
      txt(g, x + 20, 292, st[i][5], { "font-size": 10.5, fill: C.dim });
      txt(g, x + 20, 320, st[i][6], { "font-size": 10.5, fill: st[i][7] });
      if (i < 2) arrow(g, x + 292, 270, x + 308, 270, C.sub);
    }
    txt(g, 480, 442, "movie QA recipe (Fig. 4): synopses -> summaries + plot/character QAs; full scripts -> reasoning + detail QAs", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
    note(g, "Stage 3 is optional but unlocks hour-long video: ~20K visual tokens for 3 hours at 1 FPS + subtitles fit the 64K window.",
      "Every stage trains 1 epoch; the frozen visual encoder never updates, so visual features stay as strong as EVA-G's pre-training.");
    return { update: function () {} };
  });

  /* ---------- scene 5: headline results ---------- */
  step("With just 2 tokens per frame, LLaMA-VID beats every video LLM on all three zero-shot QA benchmarks - and with 577 tokens it beats LLaVA-1.5 on images too.",
    "Tables 1 + 3: MSVD-QA / MSRVTT-QA / ActivityNet-QA, plus GQA / MMB / VizWiz with LLaVA-1.5 training data.", function (g) {
    var vids = [["MSVD-QA", 67.5, 69.7], ["MSRVTT-QA", 57.0, 57.7], ["ActivityNet-QA", 45.7, 47.4]];
    var base = 390, sc = function (v) { return v / 75 * 210; };
    txt(g, 240, 132, "video QA, 2 tokens/frame (Table 1)", { "font-size": 12, fill: C.ink, "font-weight": 700, "text-anchor": "middle" });
    txt(g, 240, 152, "dark = BT-Adapter (best prior), green = LLaMA-VID-7B", { "font-size": 9.5, fill: C.dim, "text-anchor": "middle" });
    S("line", { x1: 50, y1: base, x2: 440, y2: base, stroke: C.line, "stroke-width": 1, "stroke-dasharray": "4 5" }, g);
    for (var i = 0; i < 3; i++) {
      var x = 70 + i * 128;
      bar(g, x, base, 44, sc(vids[i][1]), "#3a4754");
      bar(g, x + 52, base, 44, sc(vids[i][2]), C.green);
      txt(g, x + 22, base - sc(vids[i][1]) - 8, vids[i][1].toFixed(1), { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
      txt(g, x + 74, base - sc(vids[i][2]) - 8, vids[i][2].toFixed(1), { "font-size": 11, fill: C.green, "text-anchor": "middle", "font-weight": 700 });
      txt(g, x + 48, base + 18, vids[i][0], { "font-size": 9.5, fill: C.sub, "text-anchor": "middle" });
    }
    var imgs = [["GQA", 62.0, 64.3], ["MMB", 64.3, 65.1], ["VizWiz", 50.0, 54.2]];
    txt(g, 700, 132, "image, 1+576 tokens (Table 3, 7B)", { "font-size": 12, fill: C.ink, "font-weight": 700, "text-anchor": "middle" });
    txt(g, 700, 152, "dark = LLaVA-1.5, green = LLaMA-VID", { "font-size": 9.5, fill: C.dim, "text-anchor": "middle" });
    S("line", { x1: 510, y1: base, x2: 900, y2: base, stroke: C.line, "stroke-width": 1, "stroke-dasharray": "4 5" }, g);
    for (var j = 0; j < 3; j++) {
      var x2 = 530 + j * 128;
      bar(g, x2, base, 44, sc(imgs[j][1]), "#3a4754");
      bar(g, x2 + 52, base, 44, sc(imgs[j][2]), C.teal);
      txt(g, x2 + 22, base - sc(imgs[j][1]) - 8, imgs[j][1].toFixed(1), { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
      txt(g, x2 + 74, base - sc(imgs[j][2]) - 8, imgs[j][2].toFixed(1), { "font-size": 11, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      txt(g, x2 + 48, base + 18, imgs[j][0], { "font-size": 9.5, fill: C.sub, "text-anchor": "middle" });
    }
    txt(g, 480, 270, "+", { "font-size": 22, fill: C.dim, "text-anchor": "middle" });
    note(g, "One architecture, two budgets: uncompressed tokens win images, 2-token frames win video; Table 2 goes 5-for-5.",
      "Same recipe with Vicuna-13B pushes MSVD-QA to 70.0 and wins 6 of 8 image benchmarks; Fig. 5 shows 3-hour Avatar Q&A end to end.");
    return { update: function () {} };
  });

  /* ---------- scene 6: the token-budget curve ---------- */
  step("Table 5 turns compression into a dial: accuracy falls smoothly as content tokens shrink, so one model adapts to any memory budget at inference time.",
    "1 context token ~ 1 point everywhere; 256 -> 1 content token cuts compute 128x for a 2-6 point drop.", function (g) {
    var rows = [["0 ctx / 256", 61.9], ["1 / 256", 63.0], ["1 / 64", 60.8], ["1 / 16", 58.2], ["1 / 4", 56.2], ["1 / 1", 55.5]];
    var base = 400, sc = function (v) { return (v - 52) / 12 * 250; };
    S("line", { x1: 70, y1: base, x2: 640, y2: base, stroke: C.line, "stroke-width": 1, "stroke-dasharray": "4 5" }, g);
    txt(g, 90, 132, "GQA vs content-token count (bars start at 52)", { "font-size": 12, fill: C.ink, "font-weight": 700 });
    for (var i = 0; i < rows.length; i++) {
      var x = 100 + i * 88;
      var col = i === 1 ? C.green : (i === 5 ? C.orange : "#3a4754");
      bar(g, x, base, 56, sc(rows[i][1]), col);
      txt(g, x + 28, base - sc(rows[i][1]) - 8, rows[i][1].toFixed(1), { "font-size": 11, fill: i === 1 ? C.green : C.dim, "text-anchor": "middle", "font-weight": i === 1 ? 700 : 400 });
      txt(g, x + 28, base + 18, rows[i][0], { "font-size": 9.5, fill: C.sub, "text-anchor": "middle" });
    }
    txt(g, 90, 436, "green: +ctx token on the full setting   |   orange: the video default", { "font-size": 10, fill: C.dim });
    box(g, 660, 120, 260, 310, C.line);
    txt(g, 790, 148, "reading the curve", { "font-size": 12, fill: C.ink, "font-weight": 700, "text-anchor": "middle" });
    txt(g, 680, 182, "context token: +1.1 GQA for 1 token", { "font-size": 10.5, fill: C.green });
    txt(g, 680, 204, "(61.9 -> 63.0 at n=256)", { "font-size": 10.5, fill: C.sub });
    txt(g, 680, 234, "content tokens: near-linear decay", { "font-size": 10.5, fill: C.sub });
    txt(g, 680, 254, "63.0 -> 60.8 -> 58.2 -> 56.2 -> 55.5", { "font-size": 10.5, fill: C.sub });
    txt(g, 680, 284, "n=64 keeps SQAI at peak (68.7):", { "font-size": 10.5, fill: C.dim });
    txt(g, 680, 302, "science questions need reasoning,", { "font-size": 10.5, fill: C.dim });
    txt(g, 680, 318, "not pixel detail", { "font-size": 10.5, fill: C.dim });
    txt(g, 680, 348, "n=1: 128x cheaper compute,", { "font-size": 10.5, fill: C.orange, "font-weight": 700 });
    txt(g, 680, 366, "2-6 point drop - the video trade", { "font-size": 10.5, fill: C.orange, "font-weight": 700 });
    txt(g, 680, 396, "pick n per task at inference;", { "font-size": 10.5, fill: C.dim });
    txt(g, 680, 412, "no retraining needed", { "font-size": 10.5, fill: C.dim });
    note(g, "The compression dial is the paper's lasting idea: token count becomes a runtime knob, not an architectural decision.",
      "Remember: 2 tokens/frame = 1 question-aware context token + 1 pooled content token - and hour-long video fits in 64K context.");
    return { update: function () {} };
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
    TX(svg, 40, 54, "LLAMA-VID: AN IMAGE IS WORTH 2 TOKENS", { "font-size": 23, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "ECCV 2023: an instruction-guided context token + a pooled content token = hour-long video for LLMs", { "font-size": 16, fill: C.sub });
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