/* InternVL (CVPR 2024) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/internvl-cvpr2024.js"></script>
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
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette (shared with the other PaperAward anims) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#c084fc", panel: "#141b23"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function panel(g, x, y, w, h, title, tc) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 12, fill: C.panel, stroke: C.line }, g);
    TX(g, x + 20, y + 30, title, { "font-size": 19, "font-weight": 700, fill: tc || C.ink });
  }
  function arrow(g, x1, y1, x2, y2, color) {
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": 2 }, g);
    var a = Math.atan2(y2 - y1, x2 - x1);
    S("path", {
      d: "M " + x2 + " " + y2 + " L " + (x2 - 9 * Math.cos(a - 0.4)) + " " + (y2 - 9 * Math.sin(a - 0.4)) +
         " L " + (x2 - 9 * Math.cos(a + 0.4)) + " " + (y2 - 9 * Math.sin(a + 0.4)) + " Z",
      fill: color || C.dim
    }, g);
    return ln;
  }
  function box(g, x, y, w, h, str, color, fs) {
    var r = S("rect", { x: x, y: y, width: w, height: h, rx: 9, fill: "none", stroke: color || C.line, "stroke-width": 1.8 }, g);
    TX(g, x + w / 2, y + h / 2 + 5, str, { "font-size": fs || 14, fill: color || C.ink, "text-anchor": "middle" });
    return r;
  }
  function tag(g, x, y, str, color) {
    var t = TX(g, x, y, str, { "font-size": 13, fill: color, "text-anchor": "middle", "font-weight": 700 });
    return t;
  }

  /* ---------- scene 1: the scale-gap problem ---------- */
  step("Multimodal LLMs pasted a small vision encoder onto a huge LLM with a thin glue layer. InternVL's thesis: a 6B vision encoder beats any glue tricks because alignment quality is bottlenecked by visual capacity.",
    "§1 Introduction — parameter balance between encoder and LLM",
    function (g) {
      var gp = S("g", { opacity: 0 }, g);
      panel(gp, 40, 110, 420, 240, "Before: capacity gap", C.red);
      box(gp, 70, 160, 150, 60, "ViT-L", C.dim, 15);
      TX(gp, 145, 245, "0.3B", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      box(gp, 240, 160, 90, 60, "MLP", C.orange, 14);
      box(gp, 350, 160, 90, 60, "LLM", C.blue, 14);
      TX(gp, 395, 245, "13B", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      arrow(gp, 222, 190, 238, 190, C.dim);
      arrow(gp, 332, 190, 348, 190, C.dim);
      TX(gp, 250, 300, "thin glue can't rewire weak features", { "font-size": 13, fill: C.dim });
      var gi = S("g", { opacity: 0 }, g);
      panel(gi, 500, 110, 420, 240, "After: balanced scale", C.teal);
      box(gi, 530, 160, 150, 60, "InternViT-6B", C.teal, 15);
      TX(gi, 605, 245, "5.9B", { "font-size": 14, fill: C.teal, "text-anchor": "middle" });
      box(gi, 700, 160, 100, 60, "QLLaMA", C.purple, 14);
      box(gi, 820, 160, 80, 60, "LLM", C.blue, 14);
      TX(gi, 860, 245, "13B", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      arrow(gi, 682, 190, 698, 190, C.teal);
      arrow(gi, 802, 190, 818, 190, C.teal);
      TX(gi, 700, 300, "heavy middleware reorganizes strong features", { "font-size": 13, fill: C.dim });
      var ga = S("g", { opacity: 0 }, g);
      arrow(ga, 465, 230, 495, 230, C.teal);
      TX(ga, 480, 420, "encoder and LLM now sit at comparable parameter scale", { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 600 });
      return { update: function (t) {
        gp.setAttribute("opacity", ease(clamp(t * 3, 0, 1)));
        gi.setAttribute("opacity", ease(clamp(t * 3 - 0.8, 0, 1)));
        ga.setAttribute("opacity", ease(clamp(t * 3 - 1.6, 0, 1)));
      } };
    });

  /* ---------- scene 2: InternViT-6B spec card ---------- */
  step("InternViT-6B is a deliberately vanilla ViT scaled up: width 3200, depth 48, 25 heads, ~5.9B parameters. Depth and MLP ratio were searched for training stability on 100M LAION pairs — the payoff is a cheaper stand-in for 21.7B ViT-22B.",
    "§3.2 Vision backbone — hyperparameter search, not architecture novelty",
    function (g) {
      var gs = S("g", { opacity: 0 }, g);
      panel(gs, 40, 110, 430, 290, "InternViT-6B", C.teal);
      var rows = [["width", "3200"], ["depth", "48"], ["heads", "25"], ["MLP dim", "12800"], ["params", "5,903M"]];
      for (var i = 0; i < rows.length; i++) {
        TX(gs, 70, 175 + i * 42, rows[i][0], { "font-size": 16, fill: C.sub });
        TX(gs, 400, 175 + i * 42, rows[i][1], { "font-size": 16, fill: i === 4 ? C.teal : C.ink, "text-anchor": "end", "font-weight": i === 4 ? 700 : 400 });
        if (i < 4) S("line", { x1: 70, y1: 187 + i * 42, x2: 440, y2: 187 + i * 42, stroke: C.line, "stroke-width": 1 }, gs);
      }
      var gq = S("g", { opacity: 0 }, g);
      panel(gq, 510, 110, 410, 290, "Stability-focused search", C.orange);
      TX(gq, 540, 175, "depth ∈ {32, 48, 64, 80}", { "font-size": 15, fill: C.ink });
      TX(gq, 540, 210, "head dim ∈ {64, 128}", { "font-size": 15, fill: C.ink });
      TX(gq, 540, 245, "MLP ratio ∈ {4, 8}", { "font-size": 15, fill: C.ink });
      TX(gq, 540, 295, "100M LAION-en pairs, loss-curve stability", { "font-size": 13, fill: C.dim });
      TX(gq, 540, 318, "deeper ≠ better: wide + medium wins", { "font-size": 13, fill: C.dim });
      var gr = S("g", { opacity: 0 }, g);
      S("rect", { x: 40, y: 425, width: 880, height: 52, rx: 10, fill: C.panel, stroke: C.teal, "stroke-width": 1.5 }, gr);
      TX(gr, 480, 458, "“a good alternative to ViT-22B” — 88.2 IN-1K top-1, best without private JFT data (Table 4)", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
      return { update: function (t) {
        gs.setAttribute("opacity", ease(clamp(t * 3, 0, 1)));
        gq.setAttribute("opacity", ease(clamp(t * 3 - 0.8, 0, 1)));
        gr.setAttribute("opacity", ease(clamp(t * 2.4 - 1.6, 0, 1)));
      } };
    });

  /* ---------- scene 3: QLLaMA middleware ---------- */
  step("QLLaMA replaces the thin projector with a full language model: LLaMA-7B plus 96 learnable queries and cross-attention layers (~1B new weights). That is 42x QFormer's size — and it works even when the final decoder stays frozen.",
    "§3.2 Language middleware — queries reorganize visual features into LLM language",
    function (g) {
      var gl = S("g", { opacity: 0 }, g);
      panel(gl, 40, 120, 300, 120, "LLaMA-7B base", C.blue);
      TX(gl, 60, 195, "pretrained weights, frozen later", { "font-size": 13, fill: C.dim });
      var gq = S("g", { opacity: 0 }, g);
      box(gq, 40, 270, 140, 64, "96 queries", C.teal, 15);
      box(gq, 195, 270, 145, 64, "cross-attn", C.teal, 15);
      TX(gq, 210, 365, "~1B new params, randomly init", { "font-size": 13, fill: C.dim });
      var gi = S("g", { opacity: 0 }, g);
      arrow(gi, 290, 300, 345, 210, C.teal);
      TX(gi, 480, 200, "image patches from InternViT-6B", { "font-size": 14, fill: C.dim });
      arrow(gi, 475, 215, 348, 200, C.teal);
      var gt = S("g", { opacity: 0 }, g);
      panel(gt, 400, 270, 260, 90, "≈ 8B total", C.purple);
      TX(gt, 420, 335, "42× larger than QFormer", { "font-size": 14, fill: C.dim });
      var gd = S("g", { opacity: 0 }, g);
      arrow(gd, 665, 315, 730, 315, C.purple);
      box(gd, 735, 280, 170, 70, "Vicuna-13B", C.blue, 15);
      TX(gd, 820, 380, "frozen decoder chats well", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      TX(gd, 820, 400, "because prefixes are LLM-aligned", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      return { update: function (t) {
        gl.setAttribute("opacity", ease(clamp(t * 3, 0, 1)));
        gq.setAttribute("opacity", ease(clamp(t * 3 - 0.5, 0, 1)));
        gt.setAttribute("opacity", ease(clamp(t * 2.6 - 1.0, 0, 1)));
        gi.setAttribute("opacity", ease(clamp(t * 2.6 - 1.2, 0, 1)));
        gd.setAttribute("opacity", ease(clamp(t * 2.6 - 1.7, 0, 1)));
      } };
    });

  /* ---------- scene 4: three-stage data funnel ---------- */
  step("Progressive alignment: contrastive training on 4.98B cleaned pairs trains everything; generative training on 1.03B filtered pairs touches only 96 queries + cross-attn; SFT on ~4M instructions trains just an MLP. Each stage trades data volume for quality.",
    "§3.3 Training strategy and data — the funnel from noisy web pairs to instruction data",
    function (g) {
      var stages = [
        { x: 40,  t: "1 · Contrastive", tc: C.teal,   bars: [[6.03, "6.03B raw", C.dim], [4.98, "4.98B cleaned", C.teal]],
          tr: "train: ViT + LLaMA-7B + queries + cross-attn", fr: "loss: symmetric InfoNCE (ITC)" },
        { x: 350, t: "2 · Generative",  tc: C.orange, bars: [[1.03, "1.03B filtered", C.orange]],
          tr: "train: queries + cross-attn only", fr: "frozen: InternViT-6B, QLLaMA base · loss: ITC+ITM+ITG" },
        { x: 660, t: "3 · SFT",         tc: C.purple, bars: [[0.04, "~4M instructions", C.purple]],
          tr: "train: MLP (+ optionally QLLaMA)", fr: "frozen: Vicuna-13B decoder" }
      ];
      var gs = [];
      for (var i = 0; i < stages.length; i++) {
        var s = stages[i], gp = S("g", { opacity: 0 }, g);
        panel(gp, s.x, 120, 260, 260, s.t, s.tc);
        for (var j = 0; j < s.bars.length; j++) {
          var wv = Math.max(4, s.bars[j][0] / 6.03 * 210);
          S("rect", { x: s.x + 22, y: 190 + j * 52, width: wv, height: 30, rx: 6, fill: s.bars[j][2], opacity: 0.85 }, gp);
          TX(gp, s.x + 30 + wv + (wv > 120 ? -wv - 18 : 8), 190 + j * 52 + 20, s.bars[j][1],
             { "font-size": 13, fill: s.bars[j][2], "text-anchor": wv > 120 ? "start" : "start" });
        }
        TX(gp, s.x + 22, 320, s.tr, { "font-size": 13, fill: C.ink });
        TX(gp, s.x + 22, 345, s.fr, { "font-size": 13, fill: C.dim });
        gs.push(gp);
      }
      var ga = S("g", { opacity: 0 }, g);
      arrow(ga, 302, 250, 346, 250, C.dim);
      arrow(ga, 612, 250, 656, 250, C.dim);
      TX(ga, 324, 232, "clean", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      TX(ga, 634, 232, "filter", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      var gt = S("g", { opacity: 0 }, g);
      TX(gt, 480, 440, "6.03B → 4.98B → 1.03B → ~4M: quality rises as volume falls", { "font-size": 16, fill: C.ink, "text-anchor": "middle", "font-weight": 600 });
      return { update: function (t) {
        for (var k = 0; k < gs.length; k++) gs[k].setAttribute("opacity", ease(clamp(t * 3 - k * 0.5, 0, 1)));
        ga.setAttribute("opacity", ease(clamp(t * 3 - 1.2, 0, 1)));
        gt.setAttribute("opacity", ease(clamp(t * 2.4 - 1.8, 0, 1)));
      } };
    });

  /* ---------- scene 5: three usage modes ---------- */
  step("One pretrained pair, three modes. Read similarity scores for contrastive tasks (C), let the queries feed a captioner (G), or hang an MLP + Vicuna-13B off QLLaMA for dialogue (Chat) — the choice is post-training, not re-pretraining.",
    "§1 and Fig. 4 — InternVL-C / InternVL-G / InternVL-Chat",
    function (g) {
      var gl = S("g", { opacity: 0 }, g);
      box(gl, 80, 140, 200, 64, "InternViT-6B", C.teal, 16);
      box(gl, 80, 240, 200, 64, "QLLaMA (~8B)", C.purple, 16);
      arrow(gl, 180, 206, 180, 238, C.dim);
      TX(gl, 180, 340, "one shared backbone", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      var modes = [
        { y: 120, t: "InternVL-C", c: C.teal,   d: "similarity score → retrieval, zero-shot classification, segmentation transfer" },
        { y: 220, t: "InternVL-G", c: C.orange, d: "queries → ITG decoder head → image captioning and grounded generation" },
        { y: 320, t: "InternVL-Chat", c: C.blue, d: "+ MLP glue → Vicuna-13B → multi-modal dialogue" }
      ];
      var gm = [];
      for (var i = 0; i < modes.length; i++) {
        var m = modes[i], gp = S("g", { opacity: 0 }, g);
        arrow(gp, 285, 200 + i * 60, 380, m.y + 32, m.c);
        box(gp, 385, m.y, 220, 64, m.t, m.c, 17);
        TX(gp, 625, m.y + 26, m.d.split("→")[0].trim(), { "font-size": 13, fill: C.sub });
        TX(gp, 625, m.y + 46, m.d.split("→").slice(1).join("→").trim(), { "font-size": 13, fill: C.dim });
        gm.push(gp);
      }
      var gw = S("g", { opacity: 0 }, g);
      S("rect", { x: 80, y: 400, width: 840, height: 52, rx: 10, fill: C.panel, stroke: C.line }, gw);
      TX(gw, 500, 432, "same weights, no retraining: pick the head your task needs", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
      return { update: function (t) {
        gl.setAttribute("opacity", ease(clamp(t * 3, 0, 1)));
        for (var k = 0; k < gm.length; k++) gm[k].setAttribute("opacity", ease(clamp(t * 2.6 - 0.6 - k * 0.4, 0, 1)));
        gw.setAttribute("opacity", ease(clamp(t * 2.4 - 1.8, 0, 1)));
      } };
    });

  /* ---------- scene 6: results bars ---------- */
  step("A 6B encoder closes the gap to 22B: ADE20K mIoU 58.9 vs ViT-22B's 55.3, COCO retrieval avg 88.8 vs OpenCLIP-G's 85.0, and MME 1586.4 vs LLaVA-1.5-13B's 1531.3 — with far fewer vision parameters.",
    "Tables 4, 7 and 9 — fewer vision params, better pixel- and language-level results",
    function (g) {
      var groups = [
        { cx: 200, name: "ADE20K mIoU", a: ["InternVL", 58.9, C.teal], b: ["ViT-22B", 55.3, C.orange] },
        { cx: 480, name: "Retrieval avg", a: ["InternVL-G", 88.8, C.teal], b: ["OpenCLIP-G", 85.0, C.orange] },
        { cx: 760, name: "MME (total)", a: ["InternVL-Chat", 1586.4, C.teal], b: ["LLaVA-1.5-13B", 1531.3, C.orange] }
      ];
      var base = 430, top = 180, bars = [];
      TX(g, 480, 150, "bar height scaled per group — teal beats orange everywhere", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      for (var i = 0; i < groups.length; i++) {
        var G = groups[i];
        var lo = Math.min(G.a[1], G.b[1]) * 0.97, hi = Math.max(G.a[1], G.b[1]) * 1.02, span = hi - lo;
        S("line", { x1: G.cx - 120, y1: base, x2: G.cx + 120, y2: base, stroke: C.line }, g);
        TX(g, G.cx, base + 28, G.name, { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 600 });
        for (var j = 0; j < 2; j++) {
          var v = G[j === 0 ? "a" : "b"], x = G.cx - 56 + j * 64;
          var r = S("rect", { x: x, y: base, width: 46, height: 0, rx: 4, fill: v[2], opacity: 0.9 }, g);
          var vt = TX(g, x + 23, base - 8, String(v[1]), { "font-size": 14, fill: v[2], "text-anchor": "middle", "font-weight": 700 });
          TX(g, x + 23, base + 50, v[0], { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
          bars.push({ r: r, vt: vt, v: v[1], lo: lo, span: span, i: i, j: j });
        }
      }
      return { update: function (t) {
        for (var n = 0; n < bars.length; n++) {
          var b = bars[n];
          var e = ease(clamp(t * 2.2 - b.i * 0.3 - b.j * 0.15, 0, 1));
          var h = (b.v - b.lo) / b.span * (base - top) * e;
          b.r.setAttribute("height", h);
          b.r.setAttribute("y", base - h);
          b.vt.setAttribute("y", base - h - 8);
          b.vt.setAttribute("opacity", e);
        }
      } };
    });

  /* ---------- mount ---------- */
  function mount(el) {
    if (!el) return;
    if (el._pwaDestroy) el._pwaDestroy();

    var root = document.createElement("div");
    root.style.background = C.bg;
    root.style.borderRadius = "14px";
    root.style.padding = "14px 14px 10px";
    root.style.fontFamily = "'Inter','Segoe UI',system-ui,sans-serif";

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%" }, null);
    root.appendChild(svg);

    TX(svg, 40, 54, "InternVL: a 6B vision encoder that bridges to any LLM", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Scale the encoder, align it through a heavy language middleware, then reuse the pair in three modes", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var stage = S("g", {}, svg);
    var scenes = STEPS.map(function (s) {
      var g = S("g", { display: "none" }, stage);
      var api = s.build(g, svg) || { update: function () {} };
      return { g: g, api: api, caption: s.caption, footer: s.footer };
    });

    var bar = document.createElement("div");
    bar.style.cssText = "display:flex;align-items:center;gap:10px;margin-top:10px;";
    root.appendChild(bar);
    function btn(label, color) {
      var b = document.createElement("button");
      b.textContent = label;
      b.style.cssText = "min-height:44px;padding:0 18px;border-radius:10px;border:1px solid " + color +
        ";background:transparent;color:" + color + ";font-size:15px;font-weight:600;cursor:pointer;";
      bar.appendChild(b);
      return b;
    }
    var bPrev = btn("◀ Prev", "#3b82f6");
    var bPlay = btn("Pause", "#2dd4bf");
    var bNext = btn("Next ▶", "#3b82f6");
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1;font-size:14px;color:" + C.sub + ";line-height:1.45;";
    bar.appendChild(capTx);
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:13px;color:" + C.dim + ";white-space:nowrap;";
    bar.appendChild(indTx);

    var idx = 0, t = 0, playing = true, last = 0, raf = 0;
    var DUR = 2600, HOLD = 500;
    var q = new URLSearchParams(location.search).get("step");
    if (q) { idx = clamp(parseInt(q, 10) - 1, 0, scenes.length - 1); t = 1; playing = false; }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      capTx.textContent = scenes[idx].caption;
      footerTx.textContent = scenes[idx].footer;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      raf = requestAnimationFrame(tick);
      if (!last) last = ts;
      var dt = ts - last; last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      }
      render();
    }
    bPrev.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = 0; playing = true; last = 0; render(); };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = 0; playing = true; last = 0; render(); };
    bPlay.onclick = function () { playing = !playing; last = 0; render(); };

    el._pwaDestroy = function () { cancelAnimationFrame(raf); el.removeChild(root); el._pwaDestroy = null; };
    el.appendChild(root);
    render();
    raf = requestAnimationFrame(tick);
  }

  window.PaperAnim = { mount: mount };
})();