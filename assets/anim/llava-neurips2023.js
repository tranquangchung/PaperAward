/* LLaVA — Visual Instruction Tuning (NeurIPS 2023, arXiv 2304.08485).
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/alibi-iclr2022.js.
 * Usage: <script src="assets/anim/llava-neurips2023.js"></script>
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

  /* small "image" pictogram: frame with sun + mountains */
  function picBox(g, x, y, w, h, label) {
    var box = S("g", {}, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#16202b", stroke: C.line, "stroke-width": 1.5 }, box);
    S("circle", { cx: x + w * 0.28, cy: y + h * 0.3, r: h * 0.11, fill: C.orange, opacity: 0.8 }, box);
    S("path", { d: "M" + (x + 4) + " " + (y + h - 6) + " L" + (x + w * 0.42) + " " + (y + h * 0.55) + " L" + (x + w * 0.66) + " " + (y + h - 6) + " Z", fill: "#31465c" }, box);
    S("path", { d: "M" + (x + w * 0.5) + " " + (y + h - 6) + " L" + (x + w * 0.76) + " " + (y + h * 0.42) + " L" + (x + w - 4) + " " + (y + h - 6) + " Z", fill: "#3d5875" }, box);
    if (label) TX(box, x + w / 2, y + h + 20, label, { "font-size": 14, "text-anchor": "middle", fill: C.dim });
    return box;
  }

  /* ---------- scene 1: the gap ---------- */
  step("the gap: text LLMs follow instructions — visual models only describe pictures",
       "Instruction tuning turned ChatGPT/Vicuna into assistants; nothing equivalent existed for image–text pairs",
       function (g) {
    /* left: text world */
    var left = S("g", { opacity: 0 }, g);
    S("rect", { x: 60, y: 140, width: 380, height: 150, rx: 10, fill: "#141b23", stroke: C.line, "stroke-width": 1.5 }, left);
    TX(left, 250, 175, "Text-only world", { "font-size": 19, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    TX(left, 82, 210, "Instruction tuning on (instruction, answer)", { "font-size": 15 });
    TX(left, 82, 236, "pairs: ChatGPT, Alpaca, Vicuna…", { "font-size": 15 });
    TX(left, 82, 268, "→ follows the user's intent, any task", { "font-size": 15, fill: C.teal });
    /* right: image + question + bad answer */
    var right = S("g", { opacity: 0 }, g);
    picBox(right, 560, 128, 150, 96);
    TX(right, 730, 158, "user question:", { "font-size": 15, fill: C.dim });
    var qb = S("g", {}, right);
    S("rect", { x: 728, y: 168, width: 190, height: 52, rx: 12, fill: "#12233a", stroke: C.blue, "stroke-width": 1.5 }, qb);
    TX(qb, 744, 190, "“What is the person", { "font-size": 14, fill: C.ink });
    TX(qb, 744, 210, "doing in this photo?”", { "font-size": 14, fill: C.ink });
    var ab = S("g", { opacity: 0 }, right);
    S("rect", { x: 728, y: 250, width: 200, height: 74, rx: 12, fill: "#241722", stroke: C.red, "stroke-width": 1.5 }, ab);
    TX(ab, 744, 274, "“A kitchen scene with a", { "font-size": 14, fill: C.sub });
    TX(ab, 744, 294, "person near a counter…”", { "font-size": 14, fill: C.sub });
    TX(ab, 744, 316, "describes — never answers", { "font-size": 13, fill: C.red });
    var a1 = darr(right, 823, 222, 246, C.red);
    /* bottom question */
    var q = S("g", { opacity: 0 }, g);
    TX(q, 60, 380, "The missing ingredient: image–instruction data. How do you train a model to", { "font-size": 17, fill: C.teal });
    TX(q, 60, 406, "answer questions about pictures when nobody labeled any?", { "font-size": 17, fill: C.teal });
    return {
      update: function (t) {
        left.setAttribute("opacity", ease(t * 3));
        right.setAttribute("opacity", ease((t - 0.25) * 3));
        ab.setAttribute("opacity", ease((t - 0.5) * 3));
        a1.grow(ease((t - 0.5) * 2));
        q.setAttribute("opacity", ease((t - 0.7) * 4));
      }
    };
  });

  /* ---------- scene 2: GPT-4 writes the data ---------- */
  step("the fix: let text-only GPT-4 write instruction data from image captions",
       "Captions carry the visual content into a text teacher; a few hand-written seeds per type are the only human labels (Sec. 3)",
       function (g) {
    picBox(g, 55, 170, 110, 74, "CC3M image");
    var cap = S("g", { opacity: 0 }, g);
    S("rect", { x: 205, y: 160, width: 150, height: 94, rx: 8, fill: "#141b23", stroke: C.line, "stroke-width": 1.5 }, cap);
    TX(cap, 280, 190, "caption", { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    TX(cap, 280, 214, "“a person cutting", { "font-size": 12, "text-anchor": "middle" });
    TX(cap, 280, 232, "vegetables…”", { "font-size": 12, "text-anchor": "middle" });
    var a0 = arrow(g, 168, 207, 34, C.line);
    var gpt = S("g", { opacity: 0 }, g);
    S("rect", { x: 395, y: 152, width: 170, height: 110, rx: 10, fill: "#12233a", stroke: C.blue, "stroke-width": 1.5 }, gpt);
    TX(gpt, 480, 182, "GPT-4 (text-only)", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    TX(gpt, 480, 206, "+ seed examples", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
    TX(gpt, 480, 226, "never sees the image", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
    var a1 = arrow(g, 358, 207, 34, C.line);
    var types = [
      { n: "conversation", k: "58K", y: 128, c: C.teal },
      { n: "detailed description", k: "23K", y: 196, c: C.blue },
      { n: "complex reasoning", k: "77K", y: 264, c: C.orange }
    ];
    var tEls = [], aR = [];
    types.forEach(function (tp, i) {
      var e = S("g", { opacity: 0 }, g);
      S("rect", { x: 610, y: tp.y, width: 200, height: 52, rx: 8, fill: "#141b23", stroke: tp.c, "stroke-width": 1.5 }, e);
      TX(e, 626, tp.y + 24, tp.n, { "font-size": 14, fill: C.ink });
      TX(e, 626, tp.y + 44, tp.k + " samples", { "font-size": 13, fill: tp.c });
      tEls.push(e);
      aR.push(arrow(g, 568, tp.y + 26, 38, tp.c));
    });
    var tot = S("g", { opacity: 0 }, g);
    S("rect", { x: 610, y: 340, width: 200, height: 56, rx: 10, fill: "#173324", stroke: C.teal, "stroke-width": 2 }, tot);
    TX(tot, 710, 364, "LLaVA-Instruct-158K", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
    TX(tot, 710, 386, "~80K unique images", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
    var note = S("g", { opacity: 0 }, g);
    TX(note, 55, 380, "Three question styles, one caption pipeline —", { "font-size": 15, fill: C.sub });
    TX(note, 55, 402, "cheap to scale to any image-text corpus.", { "font-size": 15, fill: C.sub });
    return {
      update: function (t) {
        cap.setAttribute("opacity", ease(t * 3));
        a0.grow(ease(t * 2.4));
        gpt.setAttribute("opacity", ease((t - 0.2) * 3));
        a1.grow(ease((t - 0.35) * 2.6));
        tEls.forEach(function (e, i) { e.setAttribute("opacity", ease((t - 0.45 - i * 0.1) * 3.4)); aR[i].grow(ease((t - 0.45 - i * 0.1) * 2.6)); });
        tot.setAttribute("opacity", ease((t - 0.75) * 4));
        note.setAttribute("opacity", ease((t - 0.8) * 5));
      }
    };
  });  /* ---------- scene 3: architecture — one linear layer ---------- */
  step("the model: frozen CLIP → one trainable matrix W → Vicuna",
       "Hv = W · Zv (Eq. 1): the projection is a visual tokenizer for the frozen LLM's word-embedding space",
       function (g) {
    var y0 = 250;
    picBox(g, 50, y0 - 48, 100, 70);
    var clip = S("g", { opacity: 0 }, g);
    S("rect", { x: 185, y: y0 - 44, width: 150, height: 88, rx: 10, fill: "#141b23", stroke: C.line, "stroke-width": 1.5 }, clip);
    TX(clip, 260, y0 - 12, "CLIP ViT-L/14", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    TX(clip, 260, y0 + 12, "frozen ❄", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
    var a0 = arrow(g, 153, y0 - 13, 28, C.line);
    /* Zv grid */
    var zv = S("g", { opacity: 0 }, g);
    var i, j;
    for (i = 0; i < 3; i++) for (j = 0; j < 3; j++)
      S("rect", { x: 368 + j * 16, y: y0 - 36 + i * 16, width: 13, height: 13, rx: 2, fill: "#31465c" }, zv);
    TX(zv, 389, y0 + 34, "Zv", { "font-size": 15, "text-anchor": "middle", fill: C.sub });
    var a1 = arrow(g, 338, y0 - 13, 26, C.line);
    /* W box */
    var w = S("g", { opacity: 0 }, g);
    S("rect", { x: 442, y: y0 - 30, width: 86, height: 56, rx: 10, fill: "#173324", stroke: C.teal, "stroke-width": 2 }, w);
    TX(w, 485, y0 - 4, "W", { "font-size": 22, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
    TX(w, 485, y0 + 18, "trainable", { "font-size": 12, "text-anchor": "middle", fill: C.teal });
    var a2 = arrow(g, 428, y0 - 13, 12, C.line);
    var a3 = arrow(g, 531, y0 - 13, 26, C.teal);
    /* Hv tokens */
    var hv = S("g", { opacity: 0 }, g);
    for (i = 0; i < 5; i++)
      S("rect", { x: 560 + i * 17, y: y0 - 22, width: 14, height: 28, rx: 3, fill: C.teal, opacity: 0.85 }, hv);
    TX(hv, 600, y0 + 34, "Hv visual tokens", { "font-size": 14, "text-anchor": "middle", fill: C.teal });
    /* Vicuna */
    var lm = S("g", { opacity: 0 }, g);
    S("rect", { x: 662, y: y0 - 44, width: 150, height: 88, rx: 10, fill: "#12233a", stroke: C.blue, "stroke-width": 1.5 }, lm);
    TX(lm, 737, y0 - 12, "Vicuna-13B", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    TX(lm, 737, y0 + 12, "stage 2: unfrozen", { "font-size": 12, "text-anchor": "middle", fill: C.sub });
    var a4 = arrow(g, 636, y0 - 13, 22, C.line);
    /* instruction chip */
    var ins = S("g", { opacity: 0 }, g);
    S("rect", { x: 640, y: y0 + 78, width: 194, height: 40, rx: 10, fill: "#12233a", stroke: C.blue, "stroke-width": 1.2 }, ins);
    TX(ins, 737, y0 + 103, "instruction Xq  (Human:)", { "font-size": 13, "text-anchor": "middle", fill: C.ink });
    var a5 = S("line", { x1: 737, y1: y0 + 74, x2: 737, y2: y0 + 48, stroke: C.blue, "stroke-width": 2, "stroke-dasharray": "5 4", opacity: 0 }, g);
    /* answer bubble */
    var ans = S("g", { opacity: 0 }, g);
    S("rect", { x: 828, y: y0 - 34, width: 100, height: 68, rx: 10, fill: "#173324", stroke: C.teal, "stroke-width": 1.5 }, ans);
    TX(ans, 878, y0 - 8, "Assistant:", { "font-size": 12, "text-anchor": "middle", fill: C.teal });
    TX(ans, 878, y0 + 12, "“He is chopping", { "font-size": 11, "text-anchor": "middle", fill: C.sub });
    TX(ans, 878, y0 + 28, "onions…”", { "font-size": 11, "text-anchor": "middle", fill: C.sub });
    var a6 = arrow(g, 815, y0 - 13, 10, C.teal);
    /* equation */
    var eq = S("g", { opacity: 0 }, g);
    TX(eq, 340, 420, "Hv = W · Zv,   Zv = g(Xv)      (Eq. 1)", { "font-size": 19, fill: C.ink });
    TX(eq, 340, 448, "loss covers assistant answer tokens only (Eq. 3)", { "font-size": 14, fill: C.dim });
    return {
      update: function (t) {
        clip.setAttribute("opacity", ease(t * 3)); a0.grow(ease(t * 2.4));
        zv.setAttribute("opacity", ease((t - 0.15) * 3)); a1.grow(ease((t - 0.2) * 2.6));
        w.setAttribute("opacity", ease((t - 0.3) * 3)); a2.grow(ease((t - 0.35) * 3));
        a3.grow(ease((t - 0.4) * 2.6));
        hv.setAttribute("opacity", ease((t - 0.45) * 3));
        lm.setAttribute("opacity", ease((t - 0.55) * 3)); a4.grow(ease((t - 0.55) * 2.6));
        ins.setAttribute("opacity", ease((t - 0.65) * 3.4));
        a5.setAttribute("opacity", ease((t - 0.7) * 4));
        ans.setAttribute("opacity", ease((t - 0.75) * 4)); a6.grow(ease((t - 0.78) * 3));
        eq.setAttribute("opacity", ease((t - 0.85) * 5));
      }
    };
  });

  /* ---------- scene 4: two-stage training ---------- */
  step("training: stage 1 aligns the projector, stage 2 opens the LLM",
       "CC3M filtered to 595K concept-rich pairs → LLaVA-Instruct-158K; 8× A100, following Vicuna's hyperparameters",
       function (g) {
    function chip(g, x, y, w, name, train, col) {
      var e = S("g", {}, g);
      S("rect", { x: x, y: y, width: w, height: 40, rx: 8, fill: train ? "#173324" : "#161c24", stroke: train ? C.teal : C.line, "stroke-width": 1.5 }, e);
      TX(e, x + 14, y + 25, name, { "font-size": 14, fill: train ? C.teal : C.dim, "font-weight": 700 });
      TX(e, x + w - 14, y + 25, train ? "train" : "frozen ❄", { "font-size": 12, "text-anchor": "end", fill: train ? C.teal : C.dim });
      return e;
    }
    /* stage 1 panel */
    var s1 = S("g", { opacity: 0 }, g);
    S("rect", { x: 55, y: 120, width: 400, height: 260, rx: 12, fill: "none", stroke: C.line, "stroke-width": 1.5 }, s1);
    TX(s1, 255, 152, "Stage 1 — feature alignment", { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    var c1a = chip(s1, 85, 175, 340, "CLIP ViT-L/14", false);
    var c1b = chip(s1, 85, 227, 340, "projection W", true);
    var c1c = chip(s1, 85, 279, 340, "Vicuna-13B", false);
    TX(s1, 255, 344, "“describe briefly” → caption, 595K pairs", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
    TX(s1, 255, 366, "1 epoch · lr 2e-3 · batch 128", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
    /* stage 2 panel */
    var s2 = S("g", { opacity: 0 }, g);
    S("rect", { x: 505, y: 120, width: 400, height: 260, rx: 12, fill: "none", stroke: C.teal, "stroke-width": 1.5 }, s2);
    TX(s2, 705, 152, "Stage 2 — end-to-end tuning", { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    var c2a = chip(s2, 535, 175, 340, "CLIP ViT-L/14", false);
    var c2b = chip(s2, 535, 227, 340, "projection W", true);
    var c2c = chip(s2, 535, 279, 340, "Vicuna-13B", true);
    TX(s2, 705, 344, "158K instruction samples, 3 types", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
    TX(s2, 705, 366, "3 epochs · lr 2e-5 · batch 32", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
    var am = arrow(g, 458, 250, 44, C.teal);
    var note = S("g", { opacity: 0 }, g);
    TX(note, 55, 420, "CLIP never trains — its frozen concepts power the surprise generalizations (Fig. 6).", { "font-size": 15, fill: C.sub });
    var hi1 = S("rect", { x: 85, y: 227, width: 340, height: 40, rx: 8, fill: "none", stroke: C.orange, "stroke-width": 2, opacity: 0 }, g);
    var hi2 = S("rect", { x: 535, y: 279, width: 340, height: 40, rx: 8, fill: "none", stroke: C.orange, "stroke-width": 2, opacity: 0 }, g);
    return {
      update: function (t) {
        s1.setAttribute("opacity", ease(t * 2.6));
        hi1.setAttribute("opacity", ease((t - 0.15) * 4) * (t < 0.55 ? 1 : 0));
        am.grow(ease((t - 0.45) * 3));
        s2.setAttribute("opacity", ease((t - 0.5) * 2.6));
        hi2.setAttribute("opacity", ease((t - 0.65) * 4));
        note.setAttribute("opacity", ease((t - 0.8) * 5));
      }
    };
  });  /* ---------- scene 5: ablation — what the data buys ---------- */
  step("the ablation: instruction tuning is worth 60+ points",
       "LLaVA-Bench (COCO): overall relative score vs text-only GPT-4 with ground-truth captions (Table 4)",
       function (g) {
    var rows = [
      { n: "No instruction tuning", v: 21.5, c: C.red },
      { n: "Conversation only", v: 73.8, c: C.blue },
      { n: "Detail + Complex", v: 81.9, c: C.blue },
      { n: "Full 158K (all types)", v: 85.1, c: C.teal }
    ];
    var x0 = 340, wMax = 470, vmax = 90, y0 = 150, rh = 62;
    TX(g, 55, 122, "training data", { "font-size": 14, fill: C.dim });
    var bars = [], vals = [];
    rows.forEach(function (r, i) {
      var y = y0 + i * rh;
      TX(g, 55, y + 24, r.n, { "font-size": 16, fill: C.ink });
      var bg = S("rect", { x: x0, y: y, width: wMax, height: 34, rx: 6, fill: "#141b23" }, g);
      var bar = S("rect", { x: x0, y: y, width: 0, height: 34, rx: 6, fill: r.c, opacity: 0.9 }, g);
      var v = TX(g, x0 + 10, y + 24, "", { "font-size": 16, "font-weight": 700, fill: C.ink });
      bars.push({ bar: bar, r: r });
      vals.push(v);
    });
    var note = S("g", { opacity: 0 }, g);
    TX(note, 55, 420, "No tuning → the model can only caption; each added question type lifts every column (Table 4).", { "font-size": 15, fill: C.sub });
    return {
      update: function (t) {
        bars.forEach(function (b, i) {
          var e = ease((t - i * 0.12) * 2.2);
          var w = wMax * (b.r.v / vmax) * e;
          b.bar.setAttribute("width", Math.max(0, w));
          var vx = x0 + w + 10;
          vals[i].setAttribute("x", vx);
          vals[i].textContent = (b.r.v * e).toFixed(1);
        });
        note.setAttribute("opacity", ease((t - 0.6) * 3));
      }
    };
  });

  /* ---------- scene 6: headline ---------- */
  step("headline: one layer, 158K instructions, rivaling GPT-4",
       "Trained on 8× A100s; stage 2 instruction data is GPT-4-synthesized (stage 1 uses real CC3M captions)",
       function (g) {
    TX(g, 480, 150, "One projection, 158K synthetic instructions", { "font-size": 26, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
    TX(g, 480, 186, "LLaVA follows user intent about images it has never been trained on", { "font-size": 16, "text-anchor": "middle", fill: C.sub });
    var sub = [
      { x: 240, t: ["ScienceQA alone: 90.92% —", "above human 88.4%"] },
      { x: 480, t: ["In-the-Wild: 67.3 vs", "BLIP-2 38.1, OpenFlamingo 19.1"] },
      { x: 720, t: ["GPT-4-as-judge ensemble:", "first LLM for model ensembling"] }
    ];
    sub.forEach(function (s) {
      TX(g, s.x, 240, s.t[0], { "font-size": 14, "text-anchor": "middle", fill: C.sub });
      TX(g, s.x, 262, s.t[1], { "font-size": 14, "text-anchor": "middle", fill: C.sub });
    });
    var cnt = makeCounters(g, [
      { x: 240, c: C.teal, label: "COCO score vs text GPT-4" },
      { x: 480, c: C.orange, label: "ScienceQA, GPT-4 judge" },
      { x: 720, c: C.blue, label: "synthesized instructions" }
    ]);
    var S1 = ["83.1", "85.1", "96.5"];
    return {
      update: function (t) {
        var e = ease(t * 1.4);
        cnt.set([(85.1 * e).toFixed(1) + "%", (92.53 * e).toFixed(2) + "%", nfmt(Math.round(158 * e)) + "K"]);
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
    TX(svg, 40, 54, "LLaVA (NeurIPS 2023)", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Visual Instruction Tuning — frozen CLIP + one linear layer + Vicuna, tuned on GPT-4-written instructions", { "font-size": 17, fill: C.sub });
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