(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  var C = {bg:"#0e1217", ink:"#eef3f8", sub:"#9aa8b6", dim:"#66737f", line:"#27313d", teal:"#2dd4a7", red:"#f4587a", orange:"#f5a623", blue:"#5aa7f0", purple:"#c084fc", pink:"#f9a8d4", panel:"#141b23"};
  function S(tag, attrs, parent) {
    var el = document.createElementNS(NS, tag);
    for (var k in attrs) el.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(el);
    return el;
  }
  function TX(parent, x, y, str, opts) {
    opts = opts || {};
    var t = S("text", {x:x, y:y, "font-size":opts.fs || 14, "font-weight":opts.w || 400, fill:opts.fill || C.ink, "text-anchor":opts.anchor || "start"}, parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); }
  function ease(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function fade(items, t) {
    for (var i = 0; i < items.length; i++) {
      var o = ease((t - items[i].at) * 4);
      var els = items[i].els;
      for (var j = 0; j < els.length; j++) els[j].setAttribute("opacity", o);
    }
  }
  function panel(g, x, y, w, h, label, color) {
    var gp = S("g", {}, g);
    S("rect", {x:x, y:y, width:w, height:h, rx:10, fill:C.panel, stroke:color || C.line, "stroke-width":1.4}, gp);
    if (label) TX(gp, x + 14, y + 24, label, {fs:14, w:700, fill:color || C.sub});
    return gp;
  }
  function chip(g, x, y, str, color, fs) {
    fs = fs || 13;
    var w = str.length * fs * 0.62 + 22;
    var gp = S("g", {}, g);
    S("rect", {x:x, y:y, width:w, height:fs + 14, rx:(fs + 14) / 2, fill:"none", stroke:color, "stroke-width":1.3}, gp);
    TX(gp, x + 11, y + fs + 3, str, {fs:fs, fill:color});
    return gp;
  }
  function arrow(g, x1, y1, x2, y2, color, markerId, dash) {
    return S("line", {x1:x1, y1:y1, x2:x2, y2:y2, stroke:color || C.sub, "stroke-width":1.6, "marker-end":"url(#" + markerId + ")", "stroke-dasharray":dash || "none"}, g);
  }
  function bar(g, x, yTop, w, yBase, color, valTx, label) {
    var h = yBase - yTop;
    var gp = S("g", {}, g);
    S("rect", {x:x, y:yTop, width:w, height:h, rx:3, fill:color}, gp);
    if (valTx) TX(gp, x + w / 2, yTop - 6, valTx, {fs:11, fill:C.ink, anchor:"middle"});
    if (label) TX(gp, x + w / 2, yBase + 16, label, {fs:10, fill:C.sub, anchor:"middle"});
    return gp;
  }

  var STEPS = [
    {
      cap: "Architecture: encoder, connector, LLM",
      foot: "Two ViT taps (3rd-to-last + 9th-from-last) feed attention pooling; visual tokens interleave with text timestamps; vision tokens attend bidirectionally.",
      build: function (g, t) {
        var frames = S("g", {}, g);
        for (var i = 0; i < 4; i++) {
          S("rect", {x:60, y:170 + i * 8, width:86, height:60, rx:5, fill:C.blue, "fill-opacity":0.16, stroke:C.blue, "stroke-width":1.2}, frames);
        }
        TX(g, 60, 158, "video @ 2 fps, F=128", {fs:12, fill:C.sub});
        TX(g, 60, 350, "images: K=8 crops", {fs:12, fill:C.sub});
        TX(g, 60, 368, "(K=24 at inference)", {fs:11, fill:C.dim});
        var vit = panel(g, 230, 150, 170, 210, "SigLIP 2 ViT", C.purple);
        TX(g, 250, 230, "patch features", {fs:12, fill:C.sub});
        var tapA = S("rect", {x:250, y:246, width:130, height:16, rx:4, fill:C.purple, "fill-opacity":0.5}, vit);
        var tapB = S("rect", {x:250, y:286, width:130, height:16, rx:4, fill:C.purple, "fill-opacity":0.5}, vit);
        TX(g, 250, 260, "tap: 9th-from-last", {fs:11, fill:C.pink});
        TX(g, 250, 300, "tap: 3rd-to-last", {fs:11, fill:C.pink});
        arrow(g, 150, 250, 228, 250, C.blue, "arrB");
        var conn = panel(g, 450, 170, 190, 170, "connector", C.teal);
        TX(g, 470, 230, "pool 2×2 (img) / 3×3 (vid)", {fs:11.5, fill:C.sub});
        TX(g, 470, 250, "mean = attention query", {fs:11.5, fill:C.sub});
        TX(g, 470, 270, "shared MLP → LLM space", {fs:11.5, fill:C.sub});
        arrow(g, 402, 250, 448, 250, C.purple, "arrP");
        var llm = panel(g, 690, 150, 210, 210, "Qwen3 / OLMo 3 LLM", C.orange);
        TX(g, 710, 226, "tokens: [t=0.5s][vid][t=1.0s]", {fs:11.5, fill:C.sub});
        TX(g, 710, 246, "  [vid][t=1.5s][vid] ... Q", {fs:11.5, fill:C.sub});
        var bi = S("g", {}, llm);
        S("rect", {x:710, y:262, width:170, height:26, rx:5, fill:"none", stroke:C.teal, "stroke-width":1.2, "stroke-dasharray":"4 3"}, bi);
        TX(bi, 720, 280, "vision tokens: bidirectional", {fs:11, fill:C.teal});
        arrow(g, 642, 250, 688, 250, C.teal, "arrT");
        var out = S("g", {}, g);
        TX(g, 690, 400, "→ caption / QA text", {fs:12.5, fill:C.ink});
        TX(g, 690, 420, "→ <points coords= ... >label", {fs:12.5, fill:C.teal});
        arrow(g, 795, 362, 795, 388, C.orange, "arrS");
        var comp = chip(g, 230, 400, "pooling is what makes 384 frames affordable", C.dim, 11.5);
        fade([
          {at:0.0, els:[frames]},
          {at:0.15, els:[vit, tapA, tapB]},
          {at:0.3, els:[conn]},
          {at:0.45, els:[llm, bi]},
          {at:0.6, els:[out]},
          {at:0.75, els:[comp]}
        ], t);
      }
    },
    {
      cap: "The data stack: nine new datasets, no closed-VLM distillation",
      foot: "5 human-annotated + 4 synthetic + 2 curated sets. Closed models appear only as transcription and drafting assistants under human oversight.",
      build: function (g, t) {
        var groups = [
          {x:50, y:120, w:420, h:160, label:"Video language", color:C.blue,
           rows:[["Molmo2-Cap", "104k videos + 431k clips, dense captions"], ["AskModelAnything", "140k human-authored video QA"], ["CapQA / SubtitleQA", "1M + 300k synthetic QA"]]},
          {x:50, y:300, w:420, h:130, label:"Video grounding", color:C.teal,
           rows:[["Molmo2-VideoPoint", "650k queries, 280k videos, 8 categories"], ["Molmo2-VideoTrack", "15k queries, avg 2.28 objects each"]]},
          {x:500, y:120, w:410, h:140, label:"Multi-image", color:C.purple,
           rows:[["MultiImageQA", "45k sets, 96k images, 72k QA"], ["MultiImagePoint", "470k pointing / counting"], ["SynMultiImageQA", "188k synthetic document QA"]]},
          {x:500, y:280, w:410, h:150, label:"Curated grounding", color:C.orange,
           rows:[["AcademicVideoPoint", "6 Ref-VOS sources → point format"], ["AcademicVideoTrack", "11 bbox sets relabeled with SAM-2"]]}
        ];
        var els = [];
        for (var i = 0; i < groups.length; i++) {
          var G = groups[i];
          var p = panel(g, G.x, G.y, G.w, G.h, G.label, G.color);
          els.push(p);
          for (var r = 0; r < G.rows.length; r++) {
            var rg = S("g", {}, g);
            TX(rg, G.x + 20, G.y + 50 + r * 30, G.rows[r][0], {fs:12.5, w:600, fill:C.ink});
            TX(rg, G.x + 180, G.y + 50 + r * 30, G.rows[r][1], {fs:11.5, fill:C.sub});
            els.push(rg);
          }
        }
        var open = chip(g, 500, 452, "0 closed-VLM distillations · weights + data + code released", C.teal, 12);
        els.push(open);
        fade([
          {at:0.0, els:[els[0], els[1], els[2], els[3]]},
          {at:0.2, els:[els[4], els[5], els[6]]},
          {at:0.4, els:[els[7], els[8], els[9], els[10]]},
          {at:0.6, els:[els[11], els[12], els[13]]},
          {at:0.8, els:[open]}
        ], t);
      }
    },
    {
      cap: "Molmo2-Cap: say it, don't type it",
      foot: "Annotators narrate video aloud → Whisper-1 transcript → LLM rewrite + Molmo frame-level captions merged: 924 words/video vs 547 for LLaVA-Video-178K.",
      build: function (g, t) {
        var sp = panel(g, 50, 140, 190, 90, "1 · speak", C.teal);
        var spT = TX(g, 70, 200, "annotator watches,", {fs:11.5, fill:C.sub});
        var spT2 = TX(g, 70, 216, "describes aloud", {fs:11.5, fill:C.sub});
        var mic = S("g", {}, sp);
        S("circle", {cx:215, cy:180, r:9, fill:C.teal, "fill-opacity":0.4, stroke:C.teal, "stroke-width":1.3}, mic);
        S("rect", {x:211, y:158, width:8, height:16, rx:4, fill:C.teal}, mic);
        arrow(g, 242, 185, 296, 185, C.teal, "arrT");
        var wh = panel(g, 300, 140, 170, 90, "2 · Whisper-1", C.blue);
        var whT = TX(g, 320, 200, "speech → transcript", {fs:11.5, fill:C.sub});
        arrow(g, 472, 185, 526, 185, C.blue, "arrB");
        var rw = panel(g, 530, 140, 180, 90, "3 · LLM rewrite", C.purple);
        var rwT = TX(g, 550, 200, "repair, structure,", {fs:11.5, fill:C.sub});
        var rwT2 = TX(g, 550, 216, "expand faithfully", {fs:11.5, fill:C.sub});
        var fr = panel(g, 530, 260, 180, 70, null, C.pink);
        var frT = TX(g, 550, 290, "+ Molmo frame captions", {fs:11.5, fill:C.pink});
        var frT2 = TX(g, 550, 308, "(frame-level alignment)", {fs:11, fill:C.dim});
        arrow(g, 620, 232, 620, 258, C.pink, "arrP");
        var out = panel(g, 750, 190, 160, 90, "Molmo2-Cap", C.orange);
        var outT = TX(g, 770, 246, "104k videos", {fs:12, fill:C.ink});
        var outT2 = TX(g, 770, 264, "431k clips", {fs:12, fill:C.ink});
        arrow(g, 712, 235, 748, 235, C.orange, "arrS");
        var p1 = panel(g, 50, 370, 560, 110, "average words per video caption", C.line);
        var yBase = 458, sc = 0.09;
        var b1 = bar(g, 130, yBase - 547 * sc, 70, yBase, C.dim, "547", "LLaVA-Video-178K");
        var b2 = bar(g, 260, yBase - 924 * sc, 70, yBase, C.teal, "924", "Molmo2-Cap");
        var ask = chip(g, 650, 380, "AskModelAnything: humans correct Claude Sonnet 4.5 drafts", C.blue, 11.5);
        var ask2 = chip(g, 650, 424, "→ 140k video QA, no closed-VLM output distilled", C.teal, 11.5);
        fade([
          {at:0.0, els:[sp, spT, spT2, mic]},
          {at:0.15, els:[wh, whT]},
          {at:0.3, els:[rw, rwT, rwT2, fr, frT, frT2]},
          {at:0.45, els:[out, outT, outT2]},
          {at:0.6, els:[p1, b1, b2]},
          {at:0.75, els:[ask]},
          {at:0.88, els:[ask2]}
        ], t);
      }
    },
    {
      cap: "Grounding as plain text: pointing, then counting",
      foot: "One <points> block per answer: normalized (x, y), timestamp or image index, per-object integer ID, sorted by time then x,y — up to 60 points, no special head.",
      build: function (g, t) {
        var vid = S("g", {}, g);
        for (var i = 0; i < 3; i++) {
          S("rect", {x:60 + i * 110, y:130, width:96, height:64, rx:5, fill:C.blue, "fill-opacity":0.14, stroke:C.blue, "stroke-width":1.2}, vid);
          TX(vid, 60 + i * 110 + 48, 122, "t=" + (i * 5) + "s", {fs:11, fill:C.dim, anchor:"middle"});
        }
        var q = chip(g, 60, 210, "Q: how many times does the chef stir the pan?", C.orange, 12.5);
        var pts = [[100, 150], [150, 168], [225, 155], [300, 160]];
        var pg = S("g", {}, g), marks = [];
        for (var j = 0; j < pts.length; j++) {
          var m = S("g", {}, pg);
          S("circle", {cx:pts[j][0], cy:pts[j][1], r:7, fill:"none", stroke:C.teal, "stroke-width":2}, m);
          S("circle", {cx:pts[j][0], cy:pts[j][1], r:1.8, fill:C.teal}, m);
          TX(m, pts[j][0] + 10, pts[j][1] - 6, "id" + (j + 1), {fs:9.5, fill:C.teal});
          marks.push(m);
        }
        var fmt = panel(g, 420, 270, 500, 92, null, C.teal);
        var f1 = TX(g, 440, 302, "<points coords=  t⁰ 1 0.42 0.55  t¹ 1 0.61 0.38", {fs:12, fill:C.ink});
        var f2 = TX(g, 440, 322, "                t² 1 0.35 0.70  t³ 1 0.58 0.52  >stir </points>", {fs:12, fill:C.ink});
        var f3 = TX(g, 440, 346, "count_i  x_i  y_i  (t = timestamp) — normalized, sorted, ≤60 pts", {fs:11, fill:C.dim});
        var cnt = S("g", {}, g);
        S("rect", {x:60, y:290, width:300, height:72, rx:10, fill:C.panel, stroke:C.orange, "stroke-width":1.4}, cnt);
        TX(cnt, 80, 318, "point-then-count:", {fs:13, w:700, fill:C.orange});
        TX(cnt, 80, 342, "answer = 4 (count my own points)", {fs:12.5, fill:C.ink});
        var res = chip(g, 420, 390, "MVC 34.5 point-then-count  vs  28.1 count-directly (Table 9)", C.orange, 12);
        var res2 = chip(g, 420, 430, "video counting: Molmo2-8B 35.5 vs Qwen3-VL-8B 29.6", C.teal, 12);
        arrow(g, 362, 326, 418, 316, C.orange, "arrS");
        fade([
          {at:0.0, els:[vid, q]},
          {at:0.15, els:[marks[0]]},
          {at:0.25, els:[marks[1]]},
          {at:0.35, els:[marks[2]]},
          {at:0.45, els:[marks[3]]},
          {at:0.55, els:[fmt, f1, f2, f3]},
          {at:0.7, els:[cnt]},
          {at:0.82, els:[res]},
          {at:0.92, els:[res2]}
        ], t);
      }
    },
    {
      cap: "Training systems: message-tree packing + token weighting",
      foot: "One visual input, ~4 annotation branches, masks block cross-attention → ~3.8 examples per 16384-token sequence = 15× training efficiency.",
      build: function (g, t) {
        var tr = S("g", {}, g);
        S("circle", {cx:120, cy:180, r:16, fill:C.purple, "fill-opacity":0.3, stroke:C.purple, "stroke-width":1.5}, tr);
        TX(tr, 120, 185, "vid", {fs:10, fill:C.purple, anchor:"middle"});
        var ys = [130, 170, 210, 250];
        var labels = ["caption (924w)", "QA pair 1", "QA pair 2", "point query"];
        var branches = [];
        for (var i = 0; i < ys.length; i++) {
          arrow(g, 136, 176, 210, ys[i] + 10, C.dim, "arrS");
          var b = S("g", {}, g);
          S("rect", {x:214, y:ys[i] - 6, width:150, height:28, rx:6, fill:C.panel, stroke:C.blue, "stroke-width":1.2}, b);
          TX(b, 226, ys[i] + 12, labels[i], {fs:11.5, fill:C.sub});
          branches.push(b);
        }
        var mask = S("g", {}, g);
        S("line", {x1:200, y1:100, x2:200, y2:280, stroke:C.red, "stroke-width":1.4, "stroke-dasharray":"5 4"}, mask);
        TX(mask, 208, 96, "mask: no cross-branch attention", {fs:11, fill:C.red});
        var pack = panel(g, 420, 110, 250, 180, "packed sequence", C.teal);
        var cells = [];
        for (var r2 = 0; r2 < 4; r2++) {
          var wds = [0.5, 0.18, 0.32];
          var cols = [C.purple, C.blue, C.teal];
          var xoff = 440;
          for (var c2 = 0; c2 < 3; c2++) {
            var w = wds[c2] * 210;
            cells.push(S("rect", {x:xoff, y:140 + r2 * 34, width:w, height:22, rx:4, fill:cols[c2], "fill-opacity":0.35, stroke:cols[c2], "stroke-width":1}, pack));
            xoff += w + 6;
          }
        }
        TX(pack, 440, 270 + 16, "≈3.8 annotated examples / 16384 tokens", {fs:11, fill:C.sub});
        arrow(g, 370, 200, 418, 200, C.teal, "arrT");
        var eff = chip(g, 420, 310, "15× training efficiency", C.teal, 12.5);
        var tw = panel(g, 700, 110, 220, 180, "token weights", C.orange);
        var rows = [["video captions", "0.1"], ["pointing", "0.2"], ["everything else", "4/√n"]];
        var trows = [];
        for (var k = 0; k < rows.length; k++) {
          var rg2 = S("g", {}, tw);
          TX(rg2, 720, 152 + k * 34, rows[k][0], {fs:12, fill:C.sub});
          TX(rg2, 890, 152 + k * 34, rows[k][1], {fs:13, w:700, fill:C.orange, anchor:"end"});
          trows.push(rg2);
        }
        var why = chip(g, 700, 310, "else a 4000-token caption drowns a 1-token answer", C.dim, 11);
        var stages = S("g", {}, g);
        var st = [["stage 1", "image pre-train", "32k steps", C.purple], ["stage 2", "joint SFT", "30k steps", C.blue], ["stage 3", "long-context SFT", "2k steps, F=384", C.teal]];
        for (var s2 = 0; s2 < 3; s2++) {
          var sx = 70 + s2 * 290;
          S("rect", {x:sx, y:380, width:250, height:60, rx:8, fill:C.panel, stroke:st[s2][3], "stroke-width":1.4}, stages);
          TX(stages, sx + 16, 404, st[s2][0] + " · " + st[s2][1], {fs:12.5, w:700, fill:st[s2][3]});
          TX(stages, sx + 16, 426, st[s2][2], {fs:11.5, fill:C.sub});
          if (s2 < 2) arrow(g, sx + 252, 410, sx + 286, 410, C.sub, "arrS");
        }
        fade([
          {at:0.0, els:[tr]},
          {at:0.12, els:[branches[0]]},
          {at:0.2, els:[branches[1]]},
          {at:0.28, els:[branches[2]]},
          {at:0.36, els:[branches[3], mask]},
          {at:0.48, els:[pack, eff]},
          {at:0.6, els:[tw, trows[0]]},
          {at:0.68, els:[trows[1], trows[2]]},
          {at:0.76, els:[why]},
          {at:0.86, els:[stages]}
        ], t);
      }
    },
    {
      cap: "Results: open models that ground, and humans agree",
      foot: "Table 2: 63.1 avg, Elo 1057 (rank 5, ahead of GPT-5). Tables 3 & 9: the grounding margins are the story — pointing F1 38.4 vs 20.0, tracking J&F 56.2 vs 41.1.",
      build: function (g, t) {
        var p1 = panel(g, 40, 110, 430, 200, "video benchmark average", C.blue);
        var yBase = 280, sc = 2.9;
        var b1 = bar(g, 90, yBase - 59.5 * sc, 60, yBase, C.dim, "59.5", "Qwen3-VL-8B");
        var b2 = bar(g, 190, yBase - 63.1 * sc, 60, yBase, C.teal, "63.1", "Molmo2-8B");
        var b3 = bar(g, 290, yBase - 71.2 * sc, 60, yBase, C.purple, "71.2", "Gemini 2.5P");
        var elo = chip(g, 60, 322, "human Elo 1057 (rank 5) > GPT-5 1031 · 105K pairwise ratings", C.teal, 11.5);
        var p2 = panel(g, 500, 110, 420, 200, "grounding: Molmo2 vs the best rivals", C.teal);
        var yB2 = 280, sc2 = 4.2;
        var c1 = bar(g, 550, yB2 - 20.0 * sc2, 56, yB2, C.dim, "20.0", "G3P pointing");
        var c2 = bar(g, 640, yB2 - 38.4 * sc2, 56, yB2, C.teal, "38.4", "Molmo2");
        var d1 = bar(g, 750, yB2 - 41.1 * sc2, 56, yB2, C.dim, "41.1", "G3P track J&F");
        var d2 = bar(g, 840, yB2 - 56.2 * sc2, 56, yB2, C.teal, "56.2", "Molmo2");
        var q1 = chip(g, 500, 330, "Point-Bench avg 68.7 — top of leaderboard", C.orange, 12);
        var q2 = chip(g, 500, 372, "robot exec: human pts 89.1 · Molmo2 > Gemini-2.5P 62.8", C.blue, 12);
        var q3 = chip(g, 500, 414, "honest limits: all models < 40% video grounding; pts ≤ 3 min", C.red, 12);
        var q4 = chip(g, 40, 372, "BURST-VC 61.5 vs 44.0 (Gemini 3 Pro)", C.purple, 12);
        fade([
          {at:0.0, els:[p1, b1, b2, b3]},
          {at:0.2, els:[elo]},
          {at:0.35, els:[p2, c1, c2]},
          {at:0.5, els:[d1, d2]},
          {at:0.65, els:[q1]},
          {at:0.75, els:[q2]},
          {at:0.85, els:[q3, q4]}
        ], t);
      }
    }
  ];
  var rootEl = null, svg = null, stage = null, subTx = null, footerTx = null;
  var idx = 0, playing = true, t0 = 0, raf = 0;
  var DUR = 2600, HOLD = 500;

  function mount(root) {
    rootEl = root;
    var wrap = document.createElement("div");
    wrap.style.cssText = "position:relative;width:100%;height:100%;background:" + C.bg + ";border-radius:12px;overflow:hidden;";
    svg = S("svg", {viewBox:"0 0 960 540", width:"100%", height:"100%"}, wrap);
    var defs = S("defs", {}, svg);
    var mk = [["arrS", C.sub], ["arrT", C.teal], ["arrR", C.red], ["arrP", C.purple], ["arrB", C.blue]];
    for (var i = 0; i < mk.length; i++) {
      var mkr = S("marker", {id:mk[i][0], viewBox:"0 0 10 10", refX:9, refY:5, markerWidth:7, markerHeight:7, orient:"auto-start-reverse"}, defs);
      S("path", {d:"M0 0 L10 5 L0 10 z", fill:mk[i][1]}, mkr);
    }
    S("rect", {x:0, y:0, width:960, height:540, fill:C.bg}, svg);
    TX(svg, 40, 54, "Molmo2", {fs:33, w:800, fill:C.ink});
    subTx = TX(svg, 40, 84, "", {fs:17, fill:C.sub});
    S("line", {x1:40, y1:496, x2:920, y2:496, stroke:C.line, "stroke-width":1}, svg);
    footerTx = TX(svg, 40, 522, "", {fs:15, fill:C.dim});
    stage = S("g", {}, svg);
    var loc = window.location || (typeof location !== "undefined" ? location : {search: ""});
    var qs = new URLSearchParams(loc.search || "");
    var q = parseInt(qs.get("step"), 10);
    if (!isNaN(q)) idx = clamp(q - 1, 0, STEPS.length - 1);
    root.appendChild(wrap);
    btn("◀ Prev", "#3b82f6", 600, function () { goto(idx - 1); });
    var pauseTx = btn(playing ? "Pause" : "Play", "#2dd4bf", 720, function () {
      playing = !playing;
      t0 = 0;
      pauseTx.textContent = playing ? "Pause" : "Play";
    });
    btn("Next ▶", "#3b82f6", 840, function () { goto(idx + 1); });
    root._pwaDestroy = function () { cancelAnimationFrame(raf); };
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) playing = false;
    t0 = 0;
    raf = requestAnimationFrame(frame);
  }
  function btn(label, color, x, fn) {
    var b = S("g", {cursor: "pointer"}, svg);
    S("rect", {x: x, y: 452, width: 110, height: 32, rx: 8, fill: "none", stroke: color, "stroke-width": 1.5}, b);
    var tx = TX(b, x + 55, 473, label, {fs: 14.5, w: 600, fill: color, anchor: "middle"});
    b.onclick = fn;
    return tx;
  }
  function goto(i) {
    idx = clamp(i, 0, STEPS.length - 1);
    t0 = 0;
    if (!playing) draw(idx, 1);
  }
  function draw(i, t) {
    while (stage.lastChild) stage.removeChild(stage.lastChild);
    var st = STEPS[i];
    st.build(stage, clamp(t, 0, 1));
    subTx.textContent = "Scene " + (i + 1) + " / " + STEPS.length + " — " + st.cap;
    footerTx.textContent = st.foot;
  }
  function frame(ts) {
    raf = requestAnimationFrame(frame);
    if (!t0) t0 = ts;
    var el = ts - t0;
    if (el > DUR + HOLD) { t0 = ts; if (playing) idx = (idx + 1) % STEPS.length; }
    var t = playing ? clamp(el / DUR, 0, 1) : 1;
    draw(idx, t);
  }

  window.PaperAnim = {mount: mount};
})();