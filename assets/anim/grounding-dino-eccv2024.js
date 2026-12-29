/* grounding-dino-eccv2024 — animated explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/swin-iccv2021.js.
 * Usage: <script src="assets/anim/grounding-dino-eccv2024.js"></script>
 *        PaperAnim.mount(document.getElementById('stage'));
 * Optional: ?step=N (1-based) opens paused on that step.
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
  function fmt(n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ","); }

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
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

  /* ============ scene 1 — the problem: fixed head vs prompt ============ */
  step("A closed-set detector bakes its classes into a softmax head — new class, new training. Grounding DINO reads the class list from a text prompt instead.",
    "Open-set detection: detect anything describable in text, with no retraining (§1)",
    function (g) {
      var i;
      TX(g, 40, 132, "Closed-set detector", { "font-size": 18, "font-weight": 700, fill: C.red });
      S("rect", { x: 40, y: 148, width: 400, height: 190, rx: 10, fill: "#161d26", stroke: C.line }, g);
      TX(g, 60, 178, "softmax head over fixed classes:", { "font-size": 15, fill: C.dim });
      var chips = ["cat", "dog", "car", "person", "bird", "bus", "horse", "tv"];
      for (i = 0; i < 8; i++) {
        var cx = 60 + (i % 4) * 95, cy = 192 + Math.floor(i / 4) * 40;
        S("rect", { x: cx, y: cy, width: 84, height: 30, rx: 8, fill: C.grey, opacity: 0.55 }, g);
        TX(g, cx + 42, cy + 20, chips[i], { "font-size": 14, "text-anchor": "middle", fill: C.sub });
      }
      var miss = S("rect", { x: 60, y: 272, width: 179, height: 30, rx: 8, fill: "none", stroke: C.red, "stroke-dasharray": "5 4", opacity: 0 }, g);
      var missTx = TX(g, 149, 292, "skateboard: ???", { "font-size": 14, "text-anchor": "middle", fill: C.red, opacity: 0 });
      var retrain = TX(g, 255, 292, "→ retrain!", { "font-size": 15, fill: C.red, opacity: 0 });
      TX(g, 40, 370, "the class vocabulary is frozen into the network", { "font-size": 15, fill: C.dim });

      TX(g, 520, 132, "Grounding DINO", { "font-size": 18, "font-weight": 700, fill: C.teal });
      S("rect", { x: 520, y: 148, width: 400, height: 70, rx: 10, fill: "#161d26", stroke: C.teal }, g);
      TX(g, 540, 178, "prompt:", { "font-size": 15, fill: C.dim });
      TX(g, 604, 178, "\"cat. skateboard.\"", { "font-size": 17, "font-weight": 700, fill: C.ink });
      TX(g, 540, 204, "the vocabulary is just text", { "font-size": 14, fill: C.dim });
      S("path", { d: "M720 222 L720 250 M714 242 L720 252 L726 242", stroke: C.sub, fill: "none", "stroke-width": 1.5 }, g);
      S("rect", { x: 560, y: 256, width: 320, height: 96, rx: 8, fill: "#1a222c", stroke: C.line }, g);
      var b1 = S("rect", { x: 580, y: 272, width: 110, height: 64, rx: 4, fill: "none", stroke: C.teal, "stroke-width": 2, opacity: 0 }, g);
      var l1 = TX(g, 584, 266, "cat  0.92", { "font-size": 14, fill: C.teal, opacity: 0 });
      var b2 = S("rect", { x: 730, y: 292, width: 120, height: 44, rx: 4, fill: "none", stroke: C.blue, "stroke-width": 2, opacity: 0 }, g);
      var l2 = TX(g, 734, 286, "skateboard  0.87", { "font-size": 14, fill: C.blue, opacity: 0 });
      TX(g, 520, 384, "new class → just change the prompt", { "font-size": 15, fill: C.teal });

      var ctr = makeCounters(g, [
        { x: 180, c: C.red, label: "fixed classes (closed-set)" },
        { x: 480, c: C.teal, label: "categories from a prompt" },
        { x: 780, c: C.blue, label: "retraining for a new class" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          miss.setAttribute("opacity", clamp(e * 3 - 1, 0, 1));
          missTx.setAttribute("opacity", clamp(e * 3 - 1.2, 0, 1));
          retrain.setAttribute("opacity", clamp(e * 3 - 1.6, 0, 1));
          b1.setAttribute("opacity", clamp(e * 2.4 - 0.6, 0, 1));
          l1.setAttribute("opacity", clamp(e * 2.4 - 0.9, 0, 1));
          b2.setAttribute("opacity", clamp(e * 2.4 - 1.2, 0, 1));
          l2.setAttribute("opacity", clamp(e * 2.4 - 1.5, 0, 1));
          ctr.set(["80", "any", "yes  /  no"]);
        }
      };
    });

  /* ============ scene 2 — dual encoders + sub-sentence masks ============ */
  step("Swin encodes the image, BERT encodes the prompt (≤256 tokens). Attention masks keep unrelated category names from smearing into each other.",
    "Sub-sentence-level text prompts: masks block cross-category interaction (Figure 4, §3.4)",
    function (g) {
      var i;
      /* image side */
      S("rect", { x: 50, y: 150, width: 130, height: 130, rx: 6, fill: "#1a222c", stroke: C.line }, g);
      TX(g, 115, 300, "image", { "font-size": 14, "text-anchor": "middle", fill: C.dim });
      S("path", { d: "M185 215 L225 215 M217 209 L227 215 L217 221", stroke: C.sub, fill: "none", "stroke-width": 1.5 }, g);
      TX(g, 250, 145, "Swin backbone", { "font-size": 15, fill: C.teal });
      for (i = 0; i < 84; i++)
        S("rect", { x: 250 + (i % 12) * 12, y: 158 + Math.floor(i / 12) * 12, width: 10, height: 10, rx: 1, fill: C.teal, opacity: 0.5 }, g);
      TX(g, 322, 268, "image tokens", { "font-size": 14, "text-anchor": "middle", fill: C.dim });

      /* text side */
      TX(g, 560, 145, "prompt → BERT (BPE)", { "font-size": 15, fill: C.blue });
      S("rect", { x: 560, y: 158, width: 120, height: 34, rx: 8, fill: C.grey, opacity: 0.5 }, g);
      TX(g, 620, 180, "cat.", { "font-size": 15, "text-anchor": "middle", fill: C.ink });
      S("rect", { x: 700, y: 158, width: 150, height: 34, rx: 8, fill: C.grey, opacity: 0.5 }, g);
      TX(g, 775, 180, "skateboard.", { "font-size": 15, "text-anchor": "middle", fill: C.ink });
      var toks = [];
      for (i = 0; i < 16; i++)
        toks.push(S("rect", { x: 560 + i * 18, y: 216, width: 14, height: 14, rx: 2, fill: C.blue, opacity: 0 }));
      for (i = 0; i < 16; i++) g.appendChild(toks[i]);
      var mask = S("line", { x1: 690, y1: 208, x2: 690, y2: 240, stroke: C.red, "stroke-width": 2, "stroke-dasharray": "4 3", opacity: 0 }, g);
      var maskTx = TX(g, 690, 262, "mask: 'cat' ↔ 'skateboard' never attend", { "font-size": 14, "text-anchor": "middle", fill: C.red, opacity: 0 });
      TX(g, 560, 300, "text tokens (sub-sentence level)", { "font-size": 14, fill: C.dim });
      TX(g, 50, 370, "two towers, no interaction yet — fusion happens next", { "font-size": 15, fill: C.dim });

      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "image backbone" },
        { x: 480, c: C.blue, label: "text backbone" },
        { x: 780, c: C.orange, label: "max prompt tokens" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < 16; i++) toks[i].setAttribute("opacity", clamp(e * 20 - i, 0, 1) * 0.85);
          mask.setAttribute("opacity", clamp(e * 2 - 1, 0, 1));
          maskTx.setAttribute("opacity", clamp(e * 2 - 1.3, 0, 1));
          ctr.set(["Swin", "BERT", "256"]);
        }
      };
    });

  /* ============ scene 3 — feature enhancer (neck fusion) ============ */
  step("The feature enhancer fuses both modalities before detection: six layers of self-attention plus image↔text cross-attention.",
    "Ablation: removing neck fusion costs 0.9 COCO / 3.0 LVIS zero-shot AP (Table 7)",
    function (g) {
      var i;
      S("rect", { x: 40, y: 128, width: 460, height: 250, rx: 12, fill: "none", stroke: C.purple, "stroke-width": 1.5, "stroke-dasharray": "7 5" }, g);
      TX(g, 60, 156, "Feature enhancer × 6 layers", { "font-size": 17, "font-weight": 700, fill: C.purple });
      /* image tokens row */
      TX(g, 60, 190, "image tokens", { "font-size": 14, fill: C.teal });
      var im = [];
      for (i = 0; i < 16; i++)
        im.push(S("rect", { x: 60 + i * 26, y: 200, width: 20, height: 20, rx: 3, fill: C.teal, opacity: 0.75 }, g));
      /* text tokens row */
      TX(g, 60, 320, "text tokens", { "font-size": 14, fill: C.blue });
      var tx = [];
      for (i = 0; i < 16; i++)
        tx.push(S("rect", { x: 60 + i * 26, y: 330, width: 20, height: 20, rx: 3, fill: C.blue, opacity: 0.75 }, g));
      /* cross arrows */
      var up = [], down = [];
      for (i = 0; i < 6; i++) {
        up.push(S("path", { d: "M" + (90 + i * 70) + " 328 L" + (90 + i * 70) + " 228 M" + (85 + i * 70) + " 236 L" + (90 + i * 70) + " 226 L" + (95 + i * 70) + " 236", stroke: C.orange, "stroke-width": 1.4, fill: "none", opacity: 0 }, g));
        down.push(S("path", { d: "M" + (120 + i * 70) + " 224 L" + (120 + i * 70) + " 324 M" + (115 + i * 70) + " 316 L" + (120 + i * 70) + " 326 L" + (125 + i * 70) + " 316", stroke: C.orange, "stroke-width": 1.4, fill: "none", opacity: 0 }, g));
      }
      TX(g, 270, 282, "image ↔ text", { "font-size": 15, "text-anchor": "middle", fill: C.orange });
      TX(g, 270, 300, "cross-attention", { "font-size": 15, "text-anchor": "middle", fill: C.orange });

      TX(g, 540, 170, "each layer holds four sublayers:", { "font-size": 16, fill: C.sub });
      TX(g, 540, 205, "· deformable self-attn (image)", { "font-size": 15, fill: C.teal });
      TX(g, 540, 232, "· vanilla self-attn (text)", { "font-size": 15, fill: C.blue });
      TX(g, 540, 259, "· cross-attn  image → text", { "font-size": 15, fill: C.orange });
      TX(g, 540, 286, "· cross-attn  text → image", { "font-size": 15, fill: C.orange });
      TX(g, 540, 330, "after the neck, every token", { "font-size": 15, fill: C.dim });
      TX(g, 540, 352, "knows about the other modality", { "font-size": 15, fill: C.dim });

      var ctr = makeCounters(g, [
        { x: 180, c: C.purple, label: "neck layers" },
        { x: 480, c: C.teal, label: "sublayers per layer" },
        { x: 780, c: C.orange, label: "LVIS zs gain from fusion" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < 6; i++) {
            up[i].setAttribute("opacity", clamp(e * 7 - i, 0, 1));
            down[i].setAttribute("opacity", clamp(e * 7 - i - 0.5, 0, 1));
          }
          ctr.set(["6", "4", "+3.0"]);
        }
      };
    });
  /* ============ scene 4 — language-guided query selection ============ */
  step("Regions are scored against the fused text; only the top 900 become object queries, favouring regions that match the prompt.",
    "Mixed query selection made language-aware (§3.2); +2.5 LVIS zero-shot vs static selection (Table 7)",
    function (g) {
      var i, r, c;
      var sel = {};
      [[2, 2], [2, 3], [3, 2], [3, 3], [2, 4], [3, 4]].forEach(function (p) { sel[p[0] + "," + p[1]] = 1; });
      [[7, 7], [7, 8], [8, 7], [8, 8], [8, 9], [9, 8]].forEach(function (p) { sel[p[0] + "," + p[1]] = 1; });
      var cells = [];
      for (r = 0; r < 12; r++) for (c = 0; c < 12; c++) {
        var on = sel[r + "," + c] === 1;
        cells.push({
          on: on,
          node: S("rect", { x: 60 + c * 18, y: 140 + r * 18, width: 15, height: 15, rx: 2, fill: on ? C.teal : C.grey, opacity: on ? 0 : 0.25 }, g)
        });
      }
      var a1 = S("rect", { x: 92, y: 172, width: 60, height: 42, rx: 4, fill: "none", stroke: C.orange, "stroke-width": 2, opacity: 0 }, g);
      var a2 = S("rect", { x: 182, y: 262, width: 60, height: 60, rx: 4, fill: "none", stroke: C.orange, "stroke-width": 2, opacity: 0 }, g);
      TX(g, 60, 380, "fused image feature map — teal = matches the prompt", { "font-size": 14, fill: C.dim });
      TX(g, 330, 170, "score every region vs the text", { "font-size": 16, fill: C.sub });
      TX(g, 330, 205, "keep the top Nq = 900 as queries", { "font-size": 16, fill: C.ink });
      TX(g, 330, 240, "· content part: learnable", { "font-size": 15, fill: C.teal });
      TX(g, 330, 266, "· positional part ← anchor of selected region", { "font-size": 15, fill: C.orange });
      TX(g, 330, 300, "same image, different prompt", { "font-size": 15, fill: C.dim });
      TX(g, 330, 322, "→ different queries selected", { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "queries selected" },
        { x: 480, c: C.orange, label: "selection basis" },
        { x: 780, c: C.blue, label: "parts per query" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < cells.length; i++)
            cells[i].node.setAttribute("opacity", cells[i].on ? clamp(e * 1.8 - 0.2, 0, 1) * 0.9 : 0.25);
          a1.setAttribute("opacity", clamp(e * 2 - 1, 0, 1));
          a2.setAttribute("opacity", clamp(e * 2 - 1.4, 0, 1));
          ctr.set(["900", "text match", "2"]);
        }
      };
    });

  /* ============ scene 5 — cross-modality decoder ============ */
  step("Six decoder layers refine the queries: self-attention, then cross-attention to image and to text, then FFN.",
    "Each query checks the phrase it claims to detect — removing text cross-attn costs 0.6 / 1.8 zero-shot AP (Table 7)",
    function (g) {
      var i;
      var chain = ["query self-attn", "image cross-attn", "text cross-attn", "FFN"];
      var cols = [C.purple, C.teal, C.orange, C.grey];
      var boxes = [];
      for (i = 0; i < 4; i++) {
        S("rect", { x: 60, y: 150 + i * 56, width: 210, height: 42, rx: 8, fill: "#161d26", stroke: cols[i], "stroke-width": 1.5 }, g);
        TX(g, 165, 176 + i * 56, chain[i], { "font-size": 15, "text-anchor": "middle", fill: cols[i] === C.grey ? C.sub : cols[i] });
        boxes.push(S("rect", { x: 60, y: 150 + i * 56, width: 210, height: 42, rx: 8, fill: cols[i], opacity: 0 }, g));
        if (i < 3) S("path", { d: "M165 " + (192 + i * 56) + " L165 " + (206 + i * 56) + " M160 " + (199 + i * 56) + " L165 " + (207 + i * 56) + " L170 " + (199 + i * 56), stroke: C.dim, fill: "none", "stroke-width": 1.4 }, g);
      }
      TX(g, 290, 240, "× 6", { "font-size": 22, "font-weight": 800, fill: C.purple });
      TX(g, 290, 264, "layers", { "font-size": 14, fill: C.dim });

      S("rect", { x: 420, y: 150, width: 300, height: 200, rx: 8, fill: "#1a222c", stroke: C.line }, g);
      TX(g, 570, 372, "the image", { "font-size": 14, "text-anchor": "middle", fill: C.dim });
      var q = [];
      for (i = 0; i < 3; i++) {
        q.push(S("circle", { cx: 340, cy: 180 + i * 40, r: 13, fill: i === 2 ? C.grey : (i === 0 ? C.teal : C.blue), opacity: 0 }, g));
        TX(g, 340, 185 + i * 40, "q" + (i + 1), { "font-size": 12, "text-anchor": "middle", fill: C.bg, opacity: 0 });
      }
      var tgt = [[520, 210], [640, 280], [690, 320]];
      var bb1 = S("rect", { x: 460, y: 180, width: 120, height: 90, rx: 4, fill: "none", stroke: C.teal, "stroke-width": 2, opacity: 0 }, g);
      var bb2 = S("rect", { x: 580, y: 240, width: 120, height: 80, rx: 4, fill: "none", stroke: C.blue, "stroke-width": 2, opacity: 0 }, g);
      var pl1 = TX(g, 462, 172, "cat  0.92", { "font-size": 14, fill: C.teal, opacity: 0 });
      var pl2 = TX(g, 582, 232, "skateboard  0.87", { "font-size": 14, fill: C.blue, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.purple, label: "decoder layers" },
        { x: 480, c: C.teal, label: "sublayers per layer" },
        { x: 780, c: C.blue, label: "queries refined" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < 4; i++) boxes[i].setAttribute("opacity", clamp(e * 5 - i, 0, 1) * 0.14);
          for (i = 0; i < 3; i++) {
            var m = clamp(e * 1.6 - 0.2 * i, 0, 1);
            q[i].setAttribute("cx", lerp(340, tgt[i][0], m));
            q[i].setAttribute("cy", lerp(180 + i * 40, tgt[i][1], m));
            q[i].setAttribute("opacity", clamp(e * 3 - i * 0.4, 0, 1) * (i === 2 ? 0.5 : 0.9));
            q[i].nextSibling.setAttribute("cx", lerp(340, tgt[i][0], m));
            q[i].nextSibling.setAttribute("cy", lerp(185 + i * 40, tgt[i][1] + 5, m));
            q[i].nextSibling.setAttribute("opacity", q[i].getAttribute("opacity"));
          }
          bb1.setAttribute("opacity", clamp(e * 2 - 1, 0, 1));
          bb2.setAttribute("opacity", clamp(e * 2 - 1.3, 0, 1));
          pl1.setAttribute("opacity", clamp(e * 2 - 1.4, 0, 1));
          pl2.setAttribute("opacity", clamp(e * 2 - 1.6, 0, 1));
          ctr.set(["6", "4", "900"]);
        }
      };
    });

  /* ============ scene 6 — ablation (Table 7) ============ */
  step("Every component earns its place — neck fusion is the biggest lever, especially on rare-category LVIS.",
    "LVIS zero-shot AP, Swin-T / O365 pre-training; COCO zero-shot in parentheses (Table 7)",
    function (g) {
      var rows = [
        ["w/o neck fusion", 13.1, "45.8"],
        ["static query selection", 13.6, "46.3"],
        ["w/o text cross-attn", 14.3, "46.1"],
        ["word-level prompts", 15.6, "46.4"],
        ["full model", 16.1, "46.7"]
      ];
      var bars = [], labs = [], i;
      for (i = 0; i < rows.length; i++) {
        TX(g, 40, 164 + i * 44, rows[i][0], { "font-size": 15, fill: i === 4 ? C.ink : C.sub, "font-weight": i === 4 ? 700 : 400 });
        bars.push(S("rect", { x: 280, y: 148 + i * 44, width: 0, height: 22, rx: 4, fill: i === 4 ? C.orange : C.grey }, g));
        labs.push(TX(g, 290, 165 + i * 44, "", { "font-size": 16, "font-weight": 700, fill: i === 4 ? C.orange : C.sub, opacity: 0 }));
        TX(g, 660, 165 + i * 44, "COCO zs " + rows[i][2], { "font-size": 14, fill: C.dim });
      }
      TX(g, 40, 400, "LVIS zero-shot AP — 1200+ categories, no LVIS training data", { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.purple, label: "biggest lever" },
        { x: 480, c: C.orange, label: "LVIS zs — full model" },
        { x: 780, c: C.teal, label: "COCO zs — full model" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < rows.length; i++) {
            var w = (rows[i][1] - 12) * 80 * clamp(e * 6 - i, 0, 1);
            bars[i].setAttribute("width", w);
            labs[i].setAttribute("x", 290 + w);
            labs[i].textContent = rows[i][1].toFixed(1);
            labs[i].setAttribute("opacity", clamp(e * 6 - i - 0.4, 0, 1));
          }
          ctr.set(["neck fusion", "16.1", "46.7"]);
        }
      };
    });

  /* ============ scene 7 — headline: COCO zero-shot ============ */
  step("Zero-shot COCO record: 52.5 AP with no COCO training data — and 63.0 test-dev when fine-tuned at 1.5× image size (Table 2).",
    "COCO val2017 box AP, zero-shot unless noted (Table 2); GDINO-T: 172M params, 464 GFLOPs, 8.37 FPS (Table 20)",
    function (g) {
      var rows = [
        ["DyHead-T (O365)", 43.6, C.grey],
        ["GLIP-T (B)", 44.9, C.grey],
        ["GDINO-T (O365+GoldG)", 48.1, C.teal],
        ["GLIP-L", 49.8, C.blue],
        ["GDINO-L", 52.5, C.orange]
      ];
      var bars = [], labs = [], i;
      for (i = 0; i < rows.length; i++) {
        TX(g, 40, 164 + i * 44, rows[i][0], { "font-size": 15, fill: i === 4 ? C.ink : C.sub, "font-weight": i === 4 ? 700 : 400 });
        bars.push(S("rect", { x: 300, y: 148 + i * 44, width: 0, height: 22, rx: 4, fill: rows[i][2] }, g));
        labs.push(TX(g, 310, 165 + i * 44, "", { "font-size": 16, "font-weight": 700, fill: rows[i][2], opacity: 0 }));
      }
      TX(g, 40, 396, "Faster R-CNN RN101, fine-tuned on COCO: 42.0 — zero-shot GDINO-L beats it by 10.5", { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "COCO zero-shot AP — GDINO-L" },
        { x: 480, c: C.teal, label: "fine-tuned test-dev — L" },
        { x: 780, c: C.blue, label: "GDINO-T FPS" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < rows.length; i++) {
            var w = (rows[i][1] - 38) * 36 * clamp(e * 6 - i, 0, 1);
            bars[i].setAttribute("width", w);
            labs[i].setAttribute("x", 310 + w);
            labs[i].textContent = rows[i][1].toFixed(1);
            labs[i].setAttribute("opacity", clamp(e * 6 - i - 0.4, 0, 1));
          }
          ctr.set(["52.5", "63.0", "8.37"]);
        }
      };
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
    TX(svg, 40, 54, "How Grounding DINO finds anything you name", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Dual encoders → neck fusion → language-guided queries → cross-modality decoder. Prompt in, boxes out.", { "font-size": 17, fill: C.sub });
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
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = playing ? 0 : 1; render(); };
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