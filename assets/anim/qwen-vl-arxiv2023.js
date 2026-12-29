/* Qwen-VL: A Versatile Vision-Language Model for Understanding, Localization, Text Reading, and Beyond (arXiv 2023)
 * — Bai, Bai, Yang, Wang, Tan, Wang, Lin, Zhou, Zhou. Alibaba Group (Qwen team).
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with the site's other paper animations.
 * Usage: <script src="assets/anim/qwen-vl-arxiv2023.js"></script>
 *        PaperAnim.mount(document.getElementById("stage"));
 * Optional: ?step=N (1-based) in the page URL opens the animation paused on that step.
 */(function () {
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
  function panel(g, x, y, w, h, opts) {
    var o = opts || {};
    var p = S("g", {}, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: o.rx || 10,
      fill: o.fill || "#141b23", stroke: o.stroke || C.line, "stroke-width": 1.5 }, p);
    if (o.title) TX(p, x + w / 2, y + 26, o.title, { "font-size": 16, "font-weight": 700,
      "text-anchor": "middle", fill: o.tcolor || C.ink });
    return p;
  }

  /* ---------- Scene 1 - architecture: three parts, 9.6B total ---------- */
  step(
    "Qwen-VL wires three parts together: OpenCLIP's ViT-bigG visual encoder (1.9B), a position-aware cross-attention adapter (0.08B), and the Qwen-7B language model (7.7B) - 9.6B parameters in total. The adapter is the bargain: a rounding error of parameters that gives the LLM eyes.",
    "9.6B total: 1.9B vision + 0.08B adapter + 7.7B LLM.",
    function (gr) {
      var parts = [
        ["image", "any resolution", C.blue, 55, 130],
        ["ViT-bigG", "1.9B - stride 14", C.blue, 235, 185],
        ["VL adapter", "0.08B - 256 queries", C.teal, 470, 195],
        ["Qwen-7B LLM", "7.7B", C.orange, 715, 185]
      ];
      var boxes = [], subs = [];
      for (var i = 0; i < 4; i++) {
        var g = S("g", { opacity: 0 }, gr);
        S("rect", { x: parts[i][3], y: 140, width: parts[i][4], height: 76, rx: 11,
          fill: "#141b23", stroke: parts[i][2], "stroke-width": 2 }, g);
        TX(g, parts[i][3] + parts[i][4] / 2, 172, parts[i][0], { "font-size": 17, "font-weight": 700,
          fill: parts[i][2], "text-anchor": "middle" });
        TX(g, parts[i][3] + parts[i][4] / 2, 198, parts[i][1], { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
        boxes.push(g);
        if (i < 3) subs.push(arrow(gr, parts[i][3] + parts[i][4] + 4, 178, parts[i + 1][3] - parts[i][3] - parts[i][4] - 12, C.dim, 2.5));
      }
      var chips = ["patch features: 256 or 1024", "compress to fixed 256 tokens", "wrapped in <img> </img> tags", "answers in plain text"];
      var cg = [];
      for (var m = 0; m < 4; m++) {
        var g2 = S("g", { opacity: 0 }, gr);
        S("rect", { x: 55 + m * 222, y: 250, width: 200, height: 38, rx: 19, fill: "#141b23", stroke: C.line }, g2);
        TX(g2, 155 + m * 222, 274, chips[m], { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
        cg.push(g2);
      }
      var tp = panel(gr, 55, 320, 850, 120, { title: "Table 1: parameter budget", tcolor: C.ink });
      var tcols = [["Vision Encoder", "1.9B", C.blue], ["VL Adapter", "0.08B", C.teal], ["LLM", "7.7B", C.orange], ["Total", "9.6B", C.ink]];
      for (var t = 0; t < 4; t++) {
        TX(tp, 160 + t * 210, 380, tcols[t][0], { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
        TX(tp, 160 + t * 210, 412, tcols[t][1], { "font-size": 22, "font-weight": 800, fill: tcols[t][2], "text-anchor": "middle" });
      }
      var ft = TX(gr, 480, 472, "a rounding error of parameters that carries every pixel", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (e) {
          for (var i = 0; i < 4; i++) boxes[i].setAttribute("opacity", clamp((e - i * 0.1) * 4, 0, 1));
          for (var j = 0; j < subs.length; j++) subs[j].grow(clamp((e - 0.15 - j * 0.1) * 4, 0, 1));
          for (var m = 0; m < 4; m++) cg[m].setAttribute("opacity", clamp((e - 0.45 - m * 0.07) * 4, 0, 1));
          ft.setAttribute("opacity", clamp((e - 0.8) * 4, 0, 1));
        }
      };
    }
  );

  /* ---------- Scene 2 - adapter: any resolution in, 256 tokens out ---------- */
  step(
    "The adapter is one cross-attention layer with 256 trainable queries attending over the patch features; 2D absolute positional encodings ride inside the query-key pairs so location survives. At 448x448 the encoder emits (448/14) squared = 1024 patches, and the output is always the same 256 tokens.",
    "Any resolution in, exactly 256 tokens out.",
    function (gr) {
      var ip = panel(gr, 45, 115, 300, 300, { title: "448 x 448 image", tcolor: C.blue });
      var dots = [];
      for (var r = 0; r < 16; r++) for (var c = 0; c < 16; c++)
        dots.push(S("rect", { x: 75 + c * 15.5, y: 160 + r * 13.5, width: 12, height: 10, rx: 2,
          fill: (r + c) % 3 === 0 ? C.blue : "#2b6ea8", opacity: 0 }, ip));
      TX(ip, 195, 395, "(448/14) squared = 1024 patches", { "font-size": 14, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      var ap = panel(gr, 385, 115, 200, 300, { title: "adapter", tcolor: C.teal });
      var qs = [];
      for (var q = 0; q < 8; q++) qs.push(S("circle", { cx: 425 + (q % 4) * 40, cy: 175 + Math.floor(q / 4) * 40, r: 12,
        fill: "#1a232e", stroke: C.teal, "stroke-width": 2, opacity: 0 }, ap));
      TX(ap, 485, 268, "256 learnable", { "font-size": 14, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      TX(ap, 485, 290, "query embeddings", { "font-size": 14, fill: C.teal, "text-anchor": "middle" });
      TX(ap, 485, 322, "+ 2D absolute pos enc", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      TX(ap, 485, 344, "inside the q-k pairs", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      var a1 = sarr(gr, 348, 265, 382, 265, C.teal), a2 = sarr(gr, 588, 265, 622, 265, C.orange);
      var op = panel(gr, 625, 115, 290, 300, { title: "visual token block", tcolor: C.orange });
      var toks = [];
      for (var t = 0; t < 16; t++) toks.push(S("rect", { x: 655 + (t % 8) * 30, y: 170 + Math.floor(t / 8) * 52, width: 24, height: 40, rx: 5,
        fill: "#1a232e", stroke: C.orange, "stroke-width": 1.4, opacity: 0 }, op));
      TX(op, 770, 300, "always 256 tokens", { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      TX(op, 770, 326, "1024 -> 256 at 448x448", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle" });
      TX(op, 770, 350, "256 -> 256 at 224x224", { "font-size": 13.5, fill: C.dim, "text-anchor": "middle" });
      var note = TX(gr, 480, 452, "stage 1 pre-trains at 224x224; stage 2 raises resolution to 448x448 and the adapter absorbs the 4x growth", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (e) {
          for (var i = 0; i < dots.length; i++) dots[i].setAttribute("opacity", clamp((e - (i % 16) * 0.015) * 3, 0, 1));
          a1.grow(clamp((e - 0.25) * 3, 0, 1));
          for (var q = 0; q < 8; q++) qs[q].setAttribute("opacity", clamp((e - 0.3 - q * 0.03) * 4, 0, 1));
          a2.grow(clamp((e - 0.5) * 3, 0, 1));
          for (var t = 0; t < 16; t++) toks[t].setAttribute("opacity", clamp((e - 0.55 - t * 0.02) * 4, 0, 1));
          note.setAttribute("opacity", clamp((e - 0.8) * 4, 0, 1));
        }
      };
    }
  );

  /* ---------- Scene 3 - three-stage training ---------- */
  step(
    "Training runs three stages. Stage 1 cleans 5B web pairs down to 1.4B (77.3 percent English, 22.7 percent Chinese), freezes the LLM, and trains at 224x224 for 50,000 steps. Stage 2 unlocks the LLM at 448x448 across seven tasks packed into 2048-token interleaved sequences. Stage 3 instruction-tunes on 350k samples to make Qwen-VL-Chat.",
    "Pairs, then multi-task at 448, then 350k instruction samples.",
    function (gr) {
      var st = [
        ["Stage 1: pre-training", C.blue, ["5B pairs -> 1.4B cleaned", "77.3% EN / 22.7% ZH", "LLM frozen, 224x224", "50,000 steps, batch 30720"]],
        ["Stage 2: multi-task", C.teal, ["resolution 448x448", "LLM unlocked, whole model", "7 tasks: caption, VQA, ground...", "interleaved, length 2048"]],
        ["Stage 3: SFT -> Chat", C.orange, ["350k instruction samples", "ViT frozen", "LLM + adapter trained", "bilingual dialogue ability"]]
      ];
      var cols = [], items = [];
      for (var s = 0; s < 3; s++) {
        var p = panel(gr, 45 + s * 300, 120, 280, 290, { title: st[s][0], tcolor: st[s][1] });
        cols.push(p);
        var lg = S("g", { opacity: 0 }, p);
        S("rect", { x: 70 + s * 300, y: 165, width: 230, height: 34, rx: 17, fill: "#1a232e", stroke: st[s][1], "stroke-width": 1.4 }, lg);
        TX(lg, 185 + s * 300, 187, s === 0 ? "LLM: frozen" : (s === 1 ? "LLM: unlocked" : "ViT: frozen"), { "font-size": 13.5, fill: st[s][1], "text-anchor": "middle", "font-weight": 700 });
        items.push(lg);
        for (var i = 0; i < 4; i++) {
          var g2 = S("g", { opacity: 0 }, p);
          TX(g2, 70 + s * 300, 232 + i * 34, "- " + st[s][2][i], { "font-size": 13.5, fill: C.sub });
          items.push(g2);
        }
      }
      var a1 = arrow(gr, 330, 265, 12, C.dim, 2.5), a2 = arrow(gr, 630, 265, 12, C.dim, 2.5);
      var ft = TX(gr, 480, 448, "OCR stage-2 data: synthetic scenes plus Common Crawl PDF and HTML, 24.8M samples", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (e) {
          for (var s = 0; s < 3; s++) {
            var base = s * 0.22;
            cols[s].setAttribute("opacity", clamp((e - base) * 4, 0, 1));
          }
          a1.grow(clamp((e - 0.2) * 4, 0, 1));
          a2.grow(clamp((e - 0.45) * 4, 0, 1));
          for (var i = 0; i < items.length; i++) items[i].setAttribute("opacity", clamp((e - 0.15 - i * 0.03) * 4, 0, 1));
          ft.setAttribute("opacity", clamp((e - 0.8) * 4, 0, 1));
        }
      };
    }
  );

  /* ---------- Scene 4 - boxes as digits ---------- */
  step(
    "Grounding needs no detection head: box coordinates are normalized within the range [0, 1000) and written as the string (Xtopleft, Ytopleft), (Xbottomright, Ybottomright) between box tags, while ref tags mark the words being pointed at. The LLM just generates digits, so grounding and chat share one vocabulary.",
    "Boxes are digits: coordinates in [0, 1000) inside box tags.",
    function (gr) {
      var ip = panel(gr, 45, 120, 330, 290, { title: "image + question", tcolor: C.blue });
      S("rect", { x: 80, y: 165, width: 260, height: 170, rx: 6, fill: "#1a232e", stroke: C.line }, ip);
      S("circle", { cx: 150, cy: 250, r: 34, fill: "#2b6ea8", opacity: 0.8 }, ip);
      S("rect", { x: 230, y: 225, width: 70, height: 60, rx: 6, fill: "#3d5a80", opacity: 0.8 }, ip);
      var box = S("rect", { x: 222, y: 217, width: 86, height: 76, rx: 4, fill: "none", stroke: C.red, "stroke-width": 3, opacity: 0 }, ip);
      var q1 = TX(ip, 80, 372, "\"Where is the box?\"", { "font-size": 15, fill: C.ink, opacity: 0 });
      var q2 = TX(ip, 80, 396, "the red box is at", { "font-size": 13.5, fill: C.dim, opacity: 0 });
      var sp = panel(gr, 415, 120, 500, 290, { title: "generated answer = tokens", tcolor: C.teal });
      var l1 = TX(sp, 445, 185, "<ref>the box</ref> is at", { "font-size": 17, fill: C.sub, opacity: 0 });
      var l2 = TX(sp, 445, 215, "<box>", { "font-size": 17, fill: C.orange, "font-weight": 700, opacity: 0 });
      var l3 = TX(sp, 460, 245, "(Xtopleft, Ytopleft), (Xbottomright, Ybottomright)", { "font-size": 14, fill: C.ink, "font-family": "monospace", opacity: 0 });
      var l4 = TX(sp, 445, 275, "</box>", { "font-size": 17, fill: C.orange, "font-weight": 700, opacity: 0 });
      var l5 = TX(sp, 445, 320, "coordinates normalized within [0, 1000)", { "font-size": 14, fill: C.sub, opacity: 0 });
      var l6 = TX(sp, 445, 348, "ordinary digits -> existing tokenizer, no new head", { "font-size": 14, fill: C.dim, opacity: 0 });
      var a1 = sarr(gr, 378, 265, 412, 265, C.teal);
      var l7 = TX(sp, 445, 388, "same trick reads text: OCR answers are plain strings", { "font-size": 13.5, fill: C.dim, opacity: 0 });
      return {
        update: function (e) {
          box.setAttribute("opacity", clamp((e - 0.1) * 3, 0, 1));
          q1.setAttribute("opacity", clamp((e - 0.2) * 4, 0, 1));
          q2.setAttribute("opacity", clamp((e - 0.25) * 4, 0, 1));
          a1.grow(clamp((e - 0.3) * 3, 0, 1));
          l1.setAttribute("opacity", clamp((e - 0.35) * 4, 0, 1));
          l2.setAttribute("opacity", clamp((e - 0.45) * 4, 0, 1));
          l3.setAttribute("opacity", clamp((e - 0.5) * 4, 0, 1));
          l4.setAttribute("opacity", clamp((e - 0.55) * 4, 0, 1));
          l5.setAttribute("opacity", clamp((e - 0.65) * 4, 0, 1));
          l6.setAttribute("opacity", clamp((e - 0.72) * 4, 0, 1));
          l7.setAttribute("opacity", clamp((e - 0.82) * 4, 0, 1));
        }
      };
    }
  );

  /* ---------- Scene 5 - headline: Flickr30K zero-shot ---------- */
  step(
    "On zero-shot Flickr30K captioning, Qwen-VL scores 85.8 CIDEr - above InstructBLIP at 82.8 and Kosmos-2 at 80.5, and far above Flamingo-80B at 67.2 with a fraction of the parameters. The same model tops VQAv2 at 79.5 and grounds objects at 89.36 on RefCOCO val.",
    "Zero-shot Flickr30K: 85.8 CIDEr beats Flamingo-80B's 67.2.",
    function (gr) {
      var rows = [
        ["Qwen-VL (Qwen-7B)", 85.8, C.teal],
        ["InstructBLIP (Vicuna-13B)", 82.8, C.blue],
        ["Kosmos-2", 80.5, C.blue],
        ["Flamingo-80B", 67.2, C.blue],
        ["Flamingo-9B", 61.5, C.blue]
      ];
      var bars = [], labs = [];
      for (var i = 0; i < rows.length; i++) {
        var y = 135 + i * 60;
        TX(gr, 55, y + 21, rows[i][0], { "font-size": 15, fill: rows[i][2], "font-weight": i === 0 ? 700 : 400 });
        bars.push(S("rect", { x: 330, y: y, width: 0, height: 30, rx: 6, fill: rows[i][2], opacity: 0.9 }, gr));
        labs.push(TX(gr, 330 + rows[i][1] * 5.4 + 10, y + 21, String(rows[i][1]), { "font-size": 15, fill: C.ink, "font-weight": 700, opacity: 0 }));
      }
      S("line", { x1: 330, y1: 118, x2: 330, y2: 415, stroke: C.line, "stroke-width": 2 }, gr);
      TX(gr, 55, 438, "Flickr30K zero-shot CIDEr (higher is better) - Table 4", { "font-size": 13, fill: C.dim });
      var side = TX(gr, 55, 468, "also top of its weight class:   VQAv2 79.5   RefCOCO val 89.36   TextVQA 63.8", { "font-size": 14, fill: C.sub, opacity: 0 });
      return {
        update: function (e) {
          for (var i = 0; i < 5; i++) {
            var t = clamp((e - i * 0.12) * 3, 0, 1);
            bars[i].setAttribute("width", rows[i][1] * 5.4 * ease(t));
            labs[i].setAttribute("opacity", t > 0.95 ? 1 : 0);
          }
          side.setAttribute("opacity", clamp((e - 0.7) * 4, 0, 1));
        }
      };
    }
  );

  /* ---------- mount ---------- */
  function mount(el) {
    var DUR = 2600, HOLD = 500;
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 52, "Qwen-VL", { "font-size": 21, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 82, "Bai et al. - arXiv 2023 - a position-aware 256-token adapter connects ViT-bigG to Qwen-7B for grounding, OCR, and chat", { "font-size": 14, fill: C.sub });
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
      b.textContent = label;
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