/* detr-eccv2020 — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/detr-eccv2020.js"></script>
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
  /* deterministic PRNG so every visitor sees the same clip */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  /* ---------- shared pieces ---------- */
  function legend(parent, items, y) {
    var x = 40, i, it;
    for (i = 0; i < items.length; i++) {
      it = items[i];
      S("rect", { x: x, y: y - 11, width: 13, height: 13, rx: 3, fill: it.c }, parent);
      var t = TX(parent, x + 19, y, it.label, { "font-size": 15 });
      x += 19 + it.label.length * 7.6 + 26;
    }
  }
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

  /* ============ scene 1 — indirect vs direct detection ============ */
  step("Step 1 — old detectors were indirect: thousands of anchors, scores, then NMS cleanup.",
    "DETR deletes all three: anchors, proposal generation and non-max suppression are gone",
    function (g) {
      var i, r, c, a = [];
      TX(g, 60, 124, "before: indirect", { "font-size": 15, fill: C.red });
      for (r = 0; r < 4; r++) for (c = 0; c < 8; c++) {
        a.push(S("rect", { x: 60 + c * 48, y: 140 + r * 44, width: 40, height: 34, rx: 4, fill: "rgba(238,243,248,0.05)", stroke: C.grey, "stroke-width": 1.2, opacity: 0 }, g));
        if ((r * 8 + c) % 5 === 2) a.push(TX(g, 80 + c * 48, 163 + r * 44, "✗", { "font-size": 16, fill: C.red, "text-anchor": "middle", opacity: 0 }));
      }
      a.push(TX(g, 60, 340, "anchors → score → NMS kills duplicates", { "font-size": 14, fill: C.dim, opacity: 0 }));
      a.push(S("path", { d: "M480 110 L480 380", stroke: C.line, "stroke-width": 1.2 }, g));
      TX(g, 520, 124, "DETR: direct set prediction", { "font-size": 15, fill: C.teal });
      for (i = 0; i < 40; i++) a.push(S("circle", { cx: 530 + (i % 10) * 20, cy: 150 + Math.floor(i / 10) * 20, r: 4, fill: C.blue, opacity: 0 }, g));
      a.push(TX(g, 740, 176, "100 learned", { "font-size": 14, fill: C.blue, opacity: 0 }));
      a.push(TX(g, 740, 196, "object queries", { "font-size": 14, fill: C.blue, opacity: 0 }));
      a.push(S("path", { d: "M560 240 L560 268", stroke: C.teal, "stroke-width": 2, opacity: 0 }, g));
      a.push(S("path", { d: "M554 268 L560 278 L566 268 z", fill: C.teal, opacity: 0 }, g));
      a.push(S("rect", { x: 520, y: 282, width: 90, height: 62, rx: 6, fill: "rgba(45,212,167,0.12)", stroke: C.teal, "stroke-width": 2, opacity: 0 }, g));
      a.push(S("rect", { x: 630, y: 282, width: 110, height: 62, rx: 6, fill: "rgba(45,212,167,0.12)", stroke: C.teal, "stroke-width": 2, opacity: 0 }, g));
      a.push(S("rect", { x: 760, y: 282, width: 80, height: 62, rx: 6, fill: "rgba(45,212,167,0.12)", stroke: C.teal, "stroke-width": 2, opacity: 0 }, g));
      a.push(TX(g, 520, 368, "each slot emits one box — or nothing", { "font-size": 14, fill: C.dim, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.red, label: "anchors" },
        { x: 480, c: C.red, label: "proposal stages" },
        { x: 760, c: C.red, label: "NMS passes" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.008) / 0.1, 0, 1));
          cnt.set(t > 0.85 ? ["0", "0", "0"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 2 — image becomes a token sequence ============ */
  step("Step 2 — the backbone's feature map is flattened into a sequence of image tokens.",
    "ResNet-50 at 1/32 resolution: 2048 channels → 1×1 conv → HW tokens of dim 256 + 2D pos-enc",
    function (g) {
      var i, r, c, a = [], cols = ["#2dd4a7", "#5aa7f0", "#f5a623", "#3d4956"];
      TX(g, 60, 124, "feature map  2048 × H/32 × W/32", { "font-size": 15, fill: C.sub });
      for (r = 0; r < 5; r++) for (c = 0; c < 8; c++) {
        var cell = S("rect", { x: 60 + c * 34, y: 140 + r * 34, width: 30, height: 30, rx: 3, fill: cols[(r * 3 + c) % 4], "fill-opacity": "0.55", opacity: 0 }, g);
        a.push(cell);
      }
      a.push(S("path", { d: "M350 220 L400 220", stroke: C.teal, "stroke-width": 2, opacity: 0 }, g));
      a.push(S("path", { d: "M400 214 L410 220 L400 226 z", fill: C.teal, opacity: 0 }, g));
      a.push(TX(g, 356, 206, "1×1 conv", { "font-size": 14, fill: C.teal, opacity: 0 }));
      TX(g, 430, 124, "flatten → tokens (dim 256)", { "font-size": 15, fill: C.sub });
      for (i = 0; i < 12; i++) {
        a.push(S("rect", { x: 430 + i * 40, y: 140, width: 34, height: 34, rx: 5, fill: "rgba(90,167,240,0.12)", stroke: C.blue, "stroke-width": 1.3, opacity: 0 }, g));
        if (i < 4) a.push(TX(g, 447 + i * 40, 162, "t" + (i + 1), { "font-size": 14, fill: C.blue, "text-anchor": "middle", opacity: 0 }));
      }
      a.push(TX(g, 430, 200, "…  HW tokens", { "font-size": 14, fill: C.dim, opacity: 0 }));
      a.push(S("path", { d: "M430 250 C 470 226, 510 274, 550 250 C 590 226, 630 274, 670 250 C 710 226, 750 274, 790 250", fill: "none", stroke: C.purple, "stroke-width": 2, opacity: 0 }, g));
      a.push(TX(g, 430, 292, "+ 2D sine positional encoding at every attention layer", { "font-size": 14, fill: C.purple, opacity: 0 }));
      var note = TX(g, 60, 366, "the transformer sees the image as a sequence; pos-enc carries location into every layer", { "font-size": 14, fill: C.dim, opacity: 0 });
      var cnt = makeCounters(g, [
        { x: 200, c: C.teal, label: "scale vs input" },
        { x: 480, c: C.blue, label: "token dim" },
        { x: 760, c: C.purple, label: "tokens per image" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.012) / 0.1, 0, 1));
          note.setAttribute("opacity", clamp((t - 0.75) / 0.15, 0, 1));
          cnt.set(t > 0.85 ? ["1/32", "256", "H×W"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 3 — encoder: global self-attention ============ */
  step("Step 3 — six encoder layers let every token attend to every other token.",
    "global context lets DETR reason about relations and suppress ambiguity before decoding",
    function (g) {
      var i, a = [], n = 8, cx = 300, cy = 250, R = 120, pos = [];
      for (i = 0; i < n; i++) {
        var ang = i / n * 2 * Math.PI - Math.PI / 2;
        pos.push([cx + R * Math.cos(ang), cy + R * Math.sin(ang)]);
      }
      for (i = 0; i < n; i++) {
        var j = (i + 3) % n;
        a.push(S("path", { d: "M" + pos[i][0] + " " + pos[i][1] + " Q " + cx + " " + cy + " " + pos[j][0] + " " + pos[j][1], fill: "none", stroke: C.blue, "stroke-width": 1.4, opacity: 0 }, g));
      }
      for (i = 0; i < n; i++) {
        a.push(S("circle", { cx: pos[i][0], cy: pos[i][1], r: 22, fill: "rgba(90,167,240,0.14)", stroke: C.blue, "stroke-width": 1.6, opacity: 0 }, g));
        a.push(TX(g, pos[i][0], pos[i][1] + 5, "t" + (i + 1), { "font-size": 14, fill: C.blue, "text-anchor": "middle", opacity: 0 }));
      }
      a.push(TX(g, 560, 150, "self-attention, every", { "font-size": 15, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 560, 174, "token × every token", { "font-size": 15, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 560, 210, "6 layers · 8 heads", { "font-size": 16, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 560, 246, "random-crop aug:", { "font-size": 15, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 560, 270, "+1 AP here", { "font-size": 15, fill: C.teal, opacity: 0 }));
      var note = TX(g, 60, 396, "output: memory — a globally-contextualized token set the decoder will read from", { "font-size": 14, fill: C.dim, opacity: 0 });
      var cnt = makeCounters(g, [
        { x: 200, c: C.blue, label: "encoder layers" },
        { x: 480, c: C.teal, label: "heads" },
        { x: 760, c: C.orange, label: "AP from crop aug" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.03) / 0.1, 0, 1));
          note.setAttribute("opacity", clamp((t - 0.75) / 0.15, 0, 1));
          cnt.set(t > 0.85 ? ["6", "8", "+1"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 4 — 100 queries decode in parallel ============ */
  step("Step 4 — 100 object queries cross-attend to memory and self-attend to each other.",
    "slot-to-slot self-attention is the mechanism that inhibits duplicates — NMS's old job",
    function (g) {
      var i, a = [];
      for (i = 0; i < 100; i++) a.push(S("circle", { cx: 80 + (i % 10) * 22, cy: 150 + Math.floor(i / 10) * 22, r: 5, fill: C.teal, opacity: 0 }, g));
      TX(g, 380, 124, "all slots decoded at once", { "font-size": 15, fill: C.sub });
      a.push(S("path", { d: "M295 250 L345 250", stroke: C.teal, "stroke-width": 2, opacity: 0 }, g));
      a.push(S("path", { d: "M345 244 L355 250 L345 256 z", fill: C.teal, opacity: 0 }, g));
      a.push(TX(g, 292, 236, "6 decoder layers", { "font-size": 14, fill: C.teal, opacity: 0 }));
      a.push(S("rect", { x: 380, y: 150, width: 120, height: 70, rx: 6, fill: "rgba(45,212,167,0.12)", stroke: C.teal, "stroke-width": 2, opacity: 0 }, g));
      a.push(S("rect", { x: 540, y: 150, width: 120, height: 70, rx: 6, fill: "rgba(45,212,167,0.12)", stroke: C.teal, "stroke-width": 2, opacity: 0 }, g));
      a.push(S("rect", { x: 700, y: 150, width: 100, height: 70, rx: 6, fill: "rgba(238,243,248,0.04)", stroke: C.grey, "stroke-width": 1.6, "stroke-dasharray": "5 5", opacity: 0 }, g));
      a.push(TX(g, 750, 190, "no-object", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      a.push(S("rect", { x: 380, y: 262, width: 110, height: 58, rx: 6, fill: "rgba(45,212,167,0.12)", stroke: C.teal, "stroke-width": 2, opacity: 0 }, g));
      a.push(S("rect", { x: 520, y: 262, width: 110, height: 58, rx: 6, fill: "rgba(244,88,122,0.10)", stroke: C.red, "stroke-width": 2, "stroke-dasharray": "5 5", opacity: 0 }, g));
      a.push(S("path", { d: "M490 291 L512 291", stroke: C.orange, "stroke-width": 2, opacity: 0 }, g));
      a.push(S("path", { d: "M512 285 L522 291 L512 297 z", fill: C.orange, opacity: 0 }, g));
      a.push(TX(g, 380, 250, "self-attention:", { "font-size": 14, fill: C.orange, opacity: 0 }));
      a.push(TX(g, 660, 286, "one slot yields —", { "font-size": 14, fill: C.orange, opacity: 0 }));
      a.push(TX(g, 660, 310, "duplicate removed", { "font-size": 14, fill: C.orange, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.teal, label: "object queries" },
        { x: 480, c: C.blue, label: "decoder layers" },
        { x: 760, c: C.red, label: "NMS steps" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.006) / 0.1, 0, 1));
          cnt.set(t > 0.85 ? ["100", "6", "0"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 5 — Hungarian one-to-one matching (toy) ============ */
  step("Step 5 — match predictions to objects one-to-one with the Hungarian algorithm (toy).",
    "cost = (1 − class prob) + 2·GIoU + 5·L1; the optimal permutation wins, leftover slots = no-object",
    function (g) {
      var i, r, c, a = [], cost = [[0.5, 3.0, 0.8], [4.0, 0.9, 3.5]];
      TX(g, 200, 140, "slot 1", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      TX(g, 300, 140, "slot 2", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      TX(g, 400, 140, "slot 3", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      for (r = 0; r < 2; r++) {
        TX(g, 180, 192 + r * 60, r === 0 ? "A = person" : "B = car", { "font-size": 15, fill: C.ink, "text-anchor": "end" });
        for (c = 0; c < 3; c++) {
          a.push(S("rect", { x: 155 + c * 100, y: 160 + r * 60, width: 90, height: 44, rx: 6, fill: "rgba(238,243,248,0.05)", stroke: C.line, "stroke-width": 1.4, opacity: 0 }, g));
          a.push(TX(g, 200 + c * 100, 188 + r * 60, cost[r][c].toFixed(1), { "font-size": 16, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
        }
      }
      a.push(S("rect", { x: 151, y: 156, width: 98, height: 52, rx: 8, fill: "none", stroke: C.teal, "stroke-width": 2.4, opacity: 0 }, g));
      a.push(S("rect", { x: 251, y: 216, width: 98, height: 52, rx: 8, fill: "none", stroke: C.teal, "stroke-width": 2.4, opacity: 0 }, g));
      a.push(TX(g, 262, 176, "✓", { "font-size": 16, fill: C.teal, opacity: 0 }));
      a.push(TX(g, 362, 236, "✓", { "font-size": 16, fill: C.teal, opacity: 0 }));
      a.push(S("rect", { x: 351, y: 156, width: 98, height: 52, rx: 8, fill: "none", stroke: C.grey, "stroke-width": 1.6, "stroke-dasharray": "5 5", opacity: 0 }, g));
      a.push(TX(g, 500, 170, "chosen:  A→1, B→2", { "font-size": 15, fill: C.teal, opacity: 0 }));
      a.push(TX(g, 500, 196, "total  1.4  (toy)", { "font-size": 16, fill: C.teal, opacity: 0 }));
      a.push(TX(g, 500, 236, "rejected: A→3, B→2", { "font-size": 15, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 500, 260, "total  1.7  (toy)", { "font-size": 15, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 500, 300, "slot 3 unmatched →", { "font-size": 15, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 500, 324, "trains no-object", { "font-size": 15, fill: C.sub, opacity: 0 }));
      var note = TX(g, 60, 380, "loss is permutation-invariant: shuffling slots permutes the matrix, never the optimum", { "font-size": 14, fill: C.dim, opacity: 0 });
      var cnt = makeCounters(g, [
        { x: 200, c: C.teal, label: "optimal cost (toy)" },
        { x: 480, c: C.dim, label: "rejected cost (toy)" },
        { x: 760, c: C.orange, label: "λ_GIoU / λ_L1" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.03) / 0.1, 0, 1));
          note.setAttribute("opacity", clamp((t - 0.75) / 0.15, 0, 1));
          cnt.set(t > 0.85 ? ["1.4", "1.7", "2 / 5"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 6 — headline COCO result ============ */
  step("Headline: DETR matches heavily tuned Faster R-CNN on COCO — with no post-processing.",
    "Table 1, val2017: equal AP at lower FLOPS; much better on large objects, worse on small",
    function (g) {
      var i, a = [], rows = [
        { n: "Faster R-CNN+", v: 42.0, c: C.grey },
        { n: "Faster R-CNN-R101", v: 44.0, c: C.grey },
        { n: "DETR (R50)", v: 42.0, c: C.teal },
        { n: "DETR-DC5-R101", v: 44.9, c: C.teal }
      ], bars = [], vls = [];
      TX(g, 410, 122, "COCO AP (higher is better)", { "font-size": 14, fill: C.dim, "text-anchor": "end" });
      for (i = 0; i < 4; i++) {
        TX(g, 410, 172 + i * 50, rows[i].n, { "font-size": 15, fill: C.ink, "text-anchor": "end" });
        bars.push(S("rect", { x: 420, y: 156 + i * 50, width: 0, height: 22, rx: 4, fill: rows[i].c }, g));
        vls.push(TX(g, 428 + rows[i].v / 45 * 360, 173 + i * 50, rows[i].v.toFixed(1), { "font-size": 14, fill: C.ink, opacity: 0 }));
      }
      a.push(TX(g, 60, 150, "AP50  62.4 - 64.7", { "font-size": 15, fill: C.sub }));
      a.push(TX(g, 60, 176, "APL  61 - 62 vs 53 - 56", { "font-size": 15, fill: C.teal }));
      a.push(TX(g, 60, 202, "APS  20 - 24 vs 27", { "font-size": 15, fill: C.red }));
      a.push(TX(g, 60, 228, "86 vs 180 - 246 GFLOPS", { "font-size": 15, fill: C.sub }));
      a.push(TX(g, 60, 254, "0 post-processing", { "font-size": 15, fill: C.teal }));
      var note = TX(g, 60, 372, "DETR-R50: same 42.0 AP as Faster R-CNN+ at 86 vs 180 GFLOPS; DC5-R101 reaches 44.9", { "font-size": 14, fill: C.dim });
      var cnt = makeCounters(g, [
        { x: 200, c: C.teal, label: "best AP (DETR-DC5-R101)" },
        { x: 480, c: C.teal, label: "best APL" },
        { x: 760, c: C.orange, label: "post-processing" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < bars.length; i++) bars[i].setAttribute("width", rows[i].v / 45 * 360 * ease(clamp((t - 0.1 - i * 0.1) / 0.35, 0, 1)));
          for (i = 0; i < vls.length; i++) vls[i].setAttribute("opacity", clamp((t - 0.55 - i * 0.06) / 0.12, 0, 1));
          cnt.set(t > 0.85 ? ["44.9", "62.3", "0"] : ["", "", ""]);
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
    TX(svg, 40, 54, "DETR: detection as set prediction", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Hungarian one-to-one matching + 100 parallel queries replace anchors, proposals and NMS", { "font-size": 17, fill: C.sub });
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