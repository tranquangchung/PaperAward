/* InstructBLIP (NeurIPS 2023) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/instructblip-neurips2023.js"></script>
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
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": 2 }, g);
    var a = Math.atan2(y2 - y1, x2 - x1);
    S("path", {
      d: "M " + x2 + " " + y2 + " L " + (x2 - 9 * Math.cos(a - 0.4)) + " " + (y2 - 9 * Math.sin(a - 0.4)) +
         " L " + (x2 - 9 * Math.cos(a + 0.4)) + " " + (y2 - 9 * Math.sin(a + 0.4)) + " Z",
      fill: color || C.dim
    }, g);
  }
  function box(g, x, y, w, h, str, color, fs) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 9, fill: "none", stroke: color || C.line, "stroke-width": 1.8 }, g);
    TX(g, x + w / 2, y + h / 2 + 5, str, { "font-size": fs || 14, fill: color || C.ink, "text-anchor": "middle" });
  }

  /* ---------- scene 1: the problem — a captioner is not an assistant ---------- */
  step("A multitask VLM describes whatever it likes: ask it a specific question and it may answer a different task entirely. InstructBLIP's fix: the instruction itself steers which image features get extracted.",
    "The gap: models trained on tasks, not on requests",
    function (g) {
      panel(g, 40, 110, 420, 300, "Trained on 26 datasets, 11 task categories", C.orange);
      var tasks = ["captioning", "VQA", "visual reasoning", "grounding", "video QA", "image classification"];
      for (var i = 0; i < tasks.length; i++) {
        box(g, 65 + (i % 2) * 195, 160 + Math.floor(i / 2) * 72, 175, 50, tasks[i], C.dim, 14);
      }
      panel(g, 500, 110, 420, 300, "You ask...", C.blue);
      box(g, 530, 170, 360, 64, "\"How many animals are in this photo, and why are they there?\"", C.teal, 14);
      arrow(g, 530 + 180, 240, 530 + 180, 300, C.teal);
      box(g, 530, 305, 360, 64, "model: \"A black dog runs on green grass.\"", C.red, 14);
      TX(g, 710, 395, "task mode, not request mode", { "font-size": 14, fill: C.red, "text-anchor": "middle" });
    });

  /* ---------- scene 2: instruction-aware Q-Former ---------- */
  step("Inside the Q-Former, instruction tokens join the query self-attention. The same 32 learnable queries attend to the frozen ViT's image patches — but the question decides which patches matter.",
    "Query + instruction -> attention picks the relevant pixels",
    function (g) {
      panel(g, 40, 110, 430, 320, "Frozen ViT-g/14 image encoder", C.dim);
      for (var r = 0; r < 4; r++) for (var c = 0; c < 6; c++) {
        var hot = (r === 1 || r === 2) && c > 1 && c < 4;
        S("rect", { x: 80 + c * 58, y: 170 + r * 58, width: 50, height: 50, rx: 6,
          fill: hot ? "rgba(45,212,167,0.35)" : "rgba(102,115,127,0.15)",
          stroke: hot ? C.teal : C.line, "stroke-width": 1.4 }, g);
      }
      TX(g, 255, 418, "196 patches; highlighted = what the question picks", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      panel(g, 510, 110, 410, 320, "Q-Former (the only trained part)", C.teal);
      box(g, 540, 160, 150, 46, "32 queries Q0", C.blue, 14);
      box(g, 730, 160, 160, 46, "instruction tokens E_I", C.purple, 13);
      arrow(g, 690, 183, 728, 183, C.purple);
      box(g, 540, 240, 350, 44, "self-attn over [queries ; instruction]", C.line, 13);
      box(g, 540, 300, 350, 44, "cross-attn to image patches", C.line, 13);
      arrow(g, 255, 300, 535, 322, C.teal);
      TX(g, 715, 385, "output Z_v depends on the question", { "font-size": 15, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
    });

  /* ---------- scene 3: soft prompt into a frozen LLM ---------- */
  step("The projected features W_p Z_v are prepended as a soft prompt to the frozen LLM's token embedding. Training is just next-token prediction on the response — 188M tuned parameters total.",
    "Visual soft prompt + instruction + response -> one LM loss",
    function (g) {
      panel(g, 40, 130, 880, 240, "LLM input sequence (frozen LLM)", C.blue);
      var segs = [
        { w: 190, s: "W_p Z_v (visual)", c: C.teal },
        { w: 200, s: "E_I (instruction)", c: C.purple },
        { w: 240, s: "E_R (response, trained loss)", c: C.orange }
      ];
      var x = 70;
      for (var i = 0; i < segs.length; i++) {
        box(g, x, 200, segs[i].w, 60, segs[i].s, segs[i].c, 14);
        x += segs[i].w + 16;
      }
      arrow(g, 480, 262, 480, 305, C.orange);
      TX(g, 480, 335, "loss = sum over response tokens of -log P(y_t | y_<t, I, Z_v)", { "font-size": 16, fill: C.orange, "text-anchor": "middle" });
      TX(g, 480, 420, "ViT frozen - LLM frozen - only Q-Former trains: 188M params, <1.5 days on 16 A100s", { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
    });

  /* ---------- scene 4: data engineering — balanced sampling ---------- */
  step("26 datasets have wildly different sizes. Sampling proportional to sqrt(size), then nudged by hand — OKVQA up, A-OKVQA and VizWiz down — keeps the mixture from drowning in OCR-VQA's 800K samples.",
    "p_d proportional to sqrt(S_d), then manual up/down-weights",
    function (g) {
      panel(g, 40, 110, 430, 320, "Raw dataset sizes (k samples)", C.dim);
      var sizes = [["OCR-VQA", 800, C.red], ["COCO", 118, C.blue], ["LLaVA", 158, C.blue], ["VQAv2", 82, C.blue], ["TextVQA", 40, C.blue], ["OKVQA", 9, C.teal], ["A-OKVQA", 17, C.teal]];
      for (var i = 0; i < sizes.length; i++) {
        var w = Math.max(4, sizes[i][1] / 800 * 200);
        TX(g, 145, 168 + i * 34, sizes[i][0], { "font-size": 13, fill: C.sub, "text-anchor": "end" });
        S("rect", { x: 155, y: 155 + i * 34, width: w, height: 18, rx: 4, fill: sizes[i][2], opacity: 0.8 }, g);
        TX(g, 163 + w, 169 + i * 34, sizes[i][1] + "k", { "font-size": 12, fill: C.dim });
      }
      panel(g, 510, 110, 410, 320, "p_d = sqrt(S_d) / sum sqrt(S_i)", C.teal);
      TX(g, 540, 180, "OCR-VQA", { "font-size": 14, fill: C.sub });
      TX(g, 890, 180, "0.463", { "font-size": 14, fill: C.red, "text-anchor": "end", "font-weight": 700 });
      TX(g, 540, 220, "COCO", { "font-size": 14, fill: C.sub });
      TX(g, 890, 220, "0.178", { "font-size": 14, fill: C.blue, "text-anchor": "end" });
      TX(g, 540, 260, "OKVQA (manually raised)", { "font-size": 14, fill: C.sub });
      TX(g, 890, 260, "0.074", { "font-size": 14, fill: C.teal, "text-anchor": "end", "font-weight": 700 });
      TX(g, 540, 300, "A-OKVQA (manually lowered)", { "font-size": 14, fill: C.sub });
      TX(g, 890, 300, "0.034", { "font-size": 14, fill: C.teal, "text-anchor": "end" });
      TX(g, 715, 380, "held-in 13 datasets train; 13 held-out never seen", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
    });

  /* ---------- scene 5: two inference modes ---------- */
  step("At inference there are two modes. Open-ended tasks generate freely with the chat model (Vicuna). Multiple choice uses vocabulary ranking: score every candidate's tokens by log-probability and take the best.",
    "Generate for chat; rank the vocabulary for multiple choice",
    function (g) {
      panel(g, 40, 110, 420, 310, "Generation (Vicuna-7B)", C.purple);
      box(g, 70, 165, 360, 56, "open-ended: conversations, descriptions, reasoning", C.dim, 13);
      box(g, 70, 240, 360, 56, "free-form text out of the LLM", C.purple, 14);
      panel(g, 500, 110, 420, 310, "Vocabulary ranking (FlanT5)", C.teal);
      var cands = [["left scene", -2.4], ["text region", -1.2], ["both", -1.9], ["neither", -2.5]];
      for (var i = 0; i < cands.length; i++) {
        var win = cands[i][1] === -1.2;
        TX(g, 620, 175 + i * 42, cands[i][0], { "font-size": 14, fill: win ? C.teal : C.sub, "font-weight": win ? 700 : 400 });
        S("rect", { x: 630, y: 162 + i * 42, width: (cands[i][1] + 3) * 66, height: 16, rx: 4,
          fill: win ? C.teal : C.dim, opacity: win ? 0.9 : 0.5 }, g);
        TX(g, 895, 175 + i * 42, cands[i][1].toFixed(1), { "font-size": 13, fill: C.dim, "text-anchor": "end" });
      }
      TX(g, 710, 385, "argmax over sum of token log-probs — no generation errors", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
    });

  /* ---------- scene 6: what it bought ---------- */
  step("The payoff: 24.8% relative over Flamingo-80B on shared datasets and 47.1% on MSRVTT-QA. Crucially, instruction tuning beats multitask training on held-out tasks — generalizing to unseen requests, not just unseen datasets.",
    "Instruction tuning generalizes where multitask training stalls",
    function (g) {
      panel(g, 40, 110, 430, 320, "Zero-shot highlights (Table 1)", C.blue);
      var rows = [["MSRVTT-QA (vs Flamingo)", "17.4 -> 25.6", C.teal], ["ScienceQA image", "70.6", C.teal], ["VizWiz accuracy", "59.6", C.teal], ["rel. vs Flamingo-80B", "+24.8%", C.teal]];
      for (var i = 0; i < rows.length; i++) {
        TX(g, 70, 175 + i * 52, rows[i][0], { "font-size": 14, fill: C.sub });
        TX(g, 440, 175 + i * 52, rows[i][1], { "font-size": 16, fill: rows[i][2], "text-anchor": "end", "font-weight": 700 });
      }
      panel(g, 510, 110, 410, 320, "Figure 4: held-out average", C.orange);
      var bars = [["BLIP-2 multitask", 46.1, C.dim], ["multitask, dataset names", 45.5, C.dim], ["InstructBLIP", 52.9, C.teal]];
      for (var j = 0; j < bars.length; j++) {
        TX(g, 540, 185 + j * 70, bars[j][0], { "font-size": 14, fill: C.sub });
        S("rect", { x: 540, y: 195 + j * 70, width: bars[j][1] * 4.6, height: 24, rx: 5, fill: bars[j][2], opacity: 0.85 }, g);
        TX(g, 548 + bars[j][1] * 4.6, 213 + j * 70, bars[j][1].toFixed(1), { "font-size": 14, fill: C.ink });
      }
    });

  /* ---------- mount / playback ---------- */
  function mount(el) {
    if (!el) return;
    if (el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border-radius:14px;padding:14px 14px 10px;font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;color:" + C.ink + ";";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;background:" + C.bg + ";border-radius:10px;" }, root);
    TX(svg, 40, 54, "InstructBLIP: the question steers the pixels", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Instruction-aware Q-Former turns one frozen VLM into an instruction follower", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var stage = S("g", {}, svg);
    var scenes = STEPS.map(function (s) {
      var g = S("g", { display: "none" }, stage);
      var api = s.build(g, svg) || { update: function () {} };
      return { g: g, api: api, caption: s.caption, footer: s.footer };
    });

    var bar = document.createElement("div");
    bar.style.cssText = "display:flex;align-items:center;gap:10px;margin-top:10px;";
    function btn(label, color) {
      var b = document.createElement("button");
      b.textContent = label;
      b.style.cssText = "min-height:44px;padding:0 16px;border-radius:10px;border:1px solid " + C.line + ";background:" + color + ";color:#08121a;font-weight:700;font-size:15px;cursor:pointer;";
      bar.appendChild(b);
      return b;
    }
    var bPrev = btn("◀ Prev", "#3b82f6");
    var bPlay = btn("Pause", "#2dd4bf");
    var bNext = btn("Next ▶", "#3b82f6");
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1;font-size:14px;color:" + C.sub + ";line-height:1.35;";
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:13px;color:" + C.dim + ";white-space:nowrap;";
    bar.appendChild(capTx);
    bar.appendChild(indTx);
    root.appendChild(bar);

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
      var dt = ts - last;
      last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      }
      render();
    }
    bPrev.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = 0; playing = true; last = 0; };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = 0; playing = true; last = 0; };
    bPlay.onclick = function () { playing = !playing; last = 0; };
    el._pwaDestroy = function () { cancelAnimationFrame(raf); el.removeChild(root); el._pwaDestroy = null; };
    render();
    raf = requestAnimationFrame(tick);
  }
  window.PaperAnim = { mount: mount };
})();