/* vggt-cvpr2025 — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/vggt-cvpr2025.js"></script>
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

  /* ============ scene 1 — pipeline vs one pass ============ */
  step("Classical SfM rebuilds a scene stage by stage. VGGT replaces all of it with one ViT pass.",
    "features → matching → triangulation → bundle adjustment: seconds to minutes → one 1.2B transformer, ~0.2 s",
    function (g) {
      var stages = ["detect features", "match across views", "triangulate points", "bundle adjust"];
      var bw = 185, gap = 42, x0 = 50, boxes = [], arrows = [], labels = [], i;
      TX(g, 50, 128, "CLASSICAL SfM — scene by scene, never feed-forward", { "font-size": 16, "font-weight": 700, fill: C.orange });
      for (i = 0; i < 4; i++) {
        var bx = x0 + i * (bw + gap);
        boxes.push(S("rect", { x: bx, y: 146, width: bw, height: 58, rx: 8, fill: "#1a222c", stroke: C.orange, "stroke-width": 1.5, opacity: 0 }, g));
        labels.push(TX(g, bx + bw / 2, 180, stages[i], { "font-size": 15, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
        if (i < 3) arrows.push(S("path", { d: "M" + (bx + bw + 6) + " 175 L" + (bx + bw + gap - 8) + " 175 M" + (bx + bw + gap - 16) + " 168 L" + (bx + bw + gap - 6) + " 175 L" + (bx + bw + gap - 16) + " 182", stroke: C.sub, fill: "none", "stroke-width": 2, opacity: 0 }, g));
      }
      TX(g, 50, 236, "4 optimisation stages · seconds to minutes per scene", { "font-size": 15, fill: C.dim });
      var bar = S("rect", { x: x0, y: 290, width: 0, height: 76, rx: 10, fill: "rgba(45,212,167,0.12)", stroke: C.teal, "stroke-width": 2 }, g);
      var t1 = TX(g, 75, 322, "VGGT — one forward pass over all frames", { "font-size": 19, "font-weight": 700, fill: C.teal, opacity: 0 });
      var t2 = TX(g, 75, 350, "cameras + depth + point maps + tracks, all at once", { "font-size": 15, fill: C.sub, opacity: 0 });
      TX(g, 50, 392, "~10 s of optimisation becomes ~0.2 s of inference (one H100) → ~50x faster", { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "classical stages" },
        { x: 480, c: C.teal, label: "VGGT forward passes" },
        { x: 780, c: C.blue, label: "speed-up vs SfM" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2;
          for (i2 = 0; i2 < 4; i2++) { boxes[i2].setAttribute("opacity", clamp(e * 6 - i2 * 1.2, 0, 1)); labels[i2].setAttribute("opacity", clamp(e * 6 - i2 * 1.2, 0, 1)); }
          for (i2 = 0; i2 < arrows.length; i2++) arrows[i2].setAttribute("opacity", clamp(e * 6 - i2 * 1.2 - 0.6, 0, 1));
          var gr = clamp(e * 2 - 1, 0, 1);
          bar.setAttribute("width", 860 * gr);
          t1.setAttribute("opacity", gr); t2.setAttribute("opacity", gr);
          ctr.set([fmt(4), fmt(Math.max(1, Math.round(4 - gr * 3))), gr > 0.9 ? "~50x" : "—"]);
        }
      };
    });

  /* ============ scene 2 — tokenize all frames ============ */
  step("Every image becomes tokens: DINOv2 patches + 1 camera token + 4 register tokens per frame.",
    "frame 1 gets special learnable tokens instead of patches; pretrained DINOv2 tokens beat conv patchification",
    function (g) {
      var rows = [130, 210, 290], i, j, sq = [], legendDone = false;
      for (i = 0; i < 3; i++) {
        var y = rows[i];
        S("rect", { x: 55, y: y, width: 92, height: 60, rx: 6, fill: "#131a22", stroke: C.line }, g);
        S("circle", { cx: 78, cy: y + 18, r: 7, fill: C.orange, opacity: 0.85 }, g);
        S("path", { d: "M57 " + (y + 48) + " Q80 " + (y + 26) + " 105 " + (y + 46) + " T145 " + (y + 42) + " L145 " + (y + 58) + " L57 " + (y + 58) + " z", fill: C.teal, opacity: 0.4 }, g);
        TX(g, 101, y + 78, i === 0 ? "frame 1 (special)" : "frame " + (i + 1), { "font-size": 14, fill: i === 0 ? C.red : C.dim, "text-anchor": "middle" });
        S("path", { d: "M160 " + (y + 30) + " L205 " + (y + 30) + " M197 " + (y + 23) + " L207 " + (y + 30) + " L197 " + (y + 37), stroke: C.sub, fill: "none", "stroke-width": 2 }, g);
        var x = 218, n = 10;
        for (j = 0; j < n; j++)
          sq.push({ el: S("rect", { x: x + j * 18, y: y + 12, width: 15, height: 15, rx: 2, fill: i === 0 ? C.red : C.blue, opacity: 0 }, g), row: i, k: j });
        if (i === 0) {
          sq.push({ el: S("rect", { x: x + n * 18 + 4, y: y + 12, width: 15, height: 15, rx: 2, fill: C.orange, opacity: 0 }, g), row: 0, k: 10 });
          for (j = 0; j < 4; j++)
            sq.push({ el: S("rect", { x: x + n * 18 + 26 + j * 18, y: y + 12, width: 15, height: 15, rx: 2, fill: C.purple, opacity: 0 }, g), row: 0, k: 11 + j });
        } else {
          sq.push({ el: S("rect", { x: x + n * 18 + 4, y: y + 12, width: 15, height: 15, rx: 2, fill: C.orange, opacity: 0 }, g), row: i, k: 10 });
          for (j = 0; j < 4; j++)
            sq.push({ el: S("rect", { x: x + n * 18 + 26 + j * 18, y: y + 12, width: 15, height: 15, rx: 2, fill: C.purple, opacity: 0 }, g), row: i, k: 11 + j });
        }
      }
      var ly = 396;
      S("rect", { x: 218, y: ly - 13, width: 13, height: 13, rx: 2, fill: C.blue }, g);
      TX(g, 238, ly, "patch tokens (DINOv2, 14 px; toy count)", { "font-size": 14, fill: C.sub });
      S("rect", { x: 560, y: ly - 13, width: 13, height: 13, rx: 2, fill: C.orange }, g);
      TX(g, 580, ly, "camera token x1", { "font-size": 14, fill: C.sub });
      S("rect", { x: 720, y: ly - 13, width: 13, height: 13, rx: 2, fill: C.purple }, g);
      TX(g, 740, ly, "register tokens x4", { "font-size": 14, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "frames in" },
        { x: 480, c: C.orange, label: "camera tokens (1 / frame)" },
        { x: 780, c: C.purple, label: "register tokens (4 / frame)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (var i2 = 0; i2 < sq.length; i2++) {
            var o = sq[i2];
            o.el.setAttribute("opacity", clamp(e * sq.length * 1.15 - (o.row * 15 + o.k), 0, 1));
          }
          ctr.set([fmt(3), fmt(3), fmt(12)]);
        }
      };
    });

  /* ============ scene 3 — alternating attention ============ */
  step("24 alternating blocks: a frame-wise attention layer, then a global one, repeated.",
    "frame-wise lets patches of one image cooperate; global lets views cooperate — both are cheap at equal params",
    function (g) {
      function strip(x0, yTop) {
        var toks = [], i;
        for (i = 0; i < 6; i++) toks.push(S("rect", { x: x0, y: yTop + i * 27, width: 17, height: 17, rx: 3, fill: C.blue }, g));
        return toks;
      }
      TX(g, 60, 130, "IN EACH BLOCK: frame-wise (24 total)", { "font-size": 16, "font-weight": 700, fill: C.teal });
      TX(g, 540, 130, "…THEN global (24 total)", { "font-size": 16, "font-weight": 700, fill: C.blue });
      var xs = [70, 185, 300], xg = [550, 665, 780], lines = [], i, f;
      for (f = 0; f < 3; f++) {
        var ta = strip(xs[f], 155);
        for (i = 0; i < 5; i++)
          lines.push({ el: S("line", { x1: xs[f] + 8.5, y1: 155 + i * 27 + 17, x2: xs[f] + 8.5, y2: 155 + (i + 1) * 27, stroke: C.teal, "stroke-width": 2, opacity: 0 }, g), ph: 0, k: f * 5 + i });
      }
      for (f = 0; f < 3; f++) strip(xg[f], 155);
      var links = [[0, 2, 1], [0, 4, 3], [1, 3, 0], [1, 5, 2], [2, 4, 5], [0, 1, 4]];
      for (i = 0; i < links.length; i++) {
        var a = links[i];
        lines.push({
          el: S("path", {
            d: "M" + (xg[a[0]] + 17) + " " + (163 + a[1] * 27) + " Q" + (xg[a[0]] + 70) + " " + (163 + a[2] * 27) + " " + (xg[a[1]] + 2) + " " + (163 + a[2] * 27),
            stroke: C.blue, fill: "none", "stroke-width": 1.8, opacity: 0
          }, g), ph: 1, k: i
        });
      }
      TX(g, 60, 350, "within one image only", { "font-size": 15, fill: C.dim });
      TX(g, 540, 350, "across all frames at once", { "font-size": 15, fill: C.dim });
      TX(g, 60, 388, "global-only or cross-attention variants do worse at equal parameters — the alternation matters", { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "frame-wise layers" },
        { x: 480, c: C.blue, label: "global layers" },
        { x: 780, c: C.purple, label: "total transformer layers" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2;
          for (i2 = 0; i2 < lines.length; i2++) {
            var L = lines[i2];
            var base = L.ph === 0 ? e * 2 : e * 2 - 1;
            L.el.setAttribute("opacity", clamp(base * 7 - L.k * 0.55, 0, 1) * 0.9);
          }
          ctr.set([fmt(Math.round(24 * clamp(e * 2, 0, 1))), fmt(Math.round(24 * clamp(e * 2 - 1, 0, 1))), fmt(Math.round(48 * e))]);
        }
      };
    });

  /* ============ scene 4 — readout heads ============ */
  step("Two readouts share the tokens: a camera head for pose, a DPT head for the dense maps.",
    "camera head: 4 attention layers + linear → [quaternion x4, translation x3, FOV x2] = 9 numbers per frame",
    function (g) {
      var i, j, toks = [];
      for (j = 0; j < 4; j++) for (i = 0; i < 5; i++)
        toks.push(S("rect", { x: 55 + i * 20, y: 165 + j * 20, width: 16, height: 16, rx: 3, fill: C.blue, opacity: 0 }, g));
      TX(g, 105, 275, "shared tokens", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      /* camera head branch */
      S("path", { d: "M160 190 C220 190 240 160 300 160", stroke: C.orange, fill: "none", "stroke-width": 2 }, g);
      S("rect", { x: 300, y: 132, width: 190, height: 56, rx: 8, fill: "#1a222c", stroke: C.orange, "stroke-width": 1.5 }, g);
      TX(g, 395, 156, "camera head", { "font-size": 17, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
      TX(g, 395, 177, "4 attn layers + linear", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      S("path", { d: "M490 160 L535 160 M527 153 L537 160 L527 167", stroke: C.sub, fill: "none", "stroke-width": 2 }, g);
      var groups = [[545, 4, C.teal, "quat"], [725, 3, C.blue, "trans"], [840, 2, C.purple, "FOV"]];
      var chips = [];
      for (i = 0; i < groups.length; i++) {
        var gx = groups[i][0], n = groups[i][1];
        for (j = 0; j < n; j++)
          chips.push(S("rect", { x: gx + j * 34, y: 142, width: 30, height: 36, rx: 5, fill: groups[i][3] === "quat" ? C.teal : groups[i][3] === "trans" ? C.blue : C.purple, opacity: 0 }, g));
        TX(g, gx + n * 17, 200, groups[i][3] + " x" + n, { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      }
      TX(g, 700, 232, "pose = 9 numbers per frame", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      /* DPT branch */
      S("path", { d: "M160 220 C220 220 240 300 300 300", stroke: C.teal, fill: "none", "stroke-width": 2 }, g);
      S("rect", { x: 300, y: 272, width: 190, height: 56, rx: 8, fill: "#1a222c", stroke: C.teal, "stroke-width": 1.5 }, g);
      TX(g, 395, 296, "DPT head", { "font-size": 17, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      TX(g, 395, 317, "dense, per-frame", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      S("path", { d: "M490 300 L535 300 M527 293 L537 300 L527 307", stroke: C.sub, fill: "none", "stroke-width": 2 }, g);
      for (j = 0; j < 4; j++) for (i = 0; i < 4; i++)
        S("rect", { x: 545 + i * 16, y: 268 + j * 16, width: 14, height: 14, rx: 2, fill: C.blue, opacity: 0.25 + 0.7 * (1 - (i + j) / 6) }, g);
      TX(g, 577, 350, "depth", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      var pd = [[640, 280], [655, 295], [668, 275], [680, 300], [652, 315], [672, 318], [690, 288]];
      for (i = 0; i < pd.length; i++) S("circle", { cx: pd[i][0], cy: pd[i][1], r: 4, fill: C.teal }, g);
      TX(g, 665, 350, "point map", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      S("path", { d: "M740 305 Q765 275 790 295 T835 290", stroke: C.red, fill: "none", "stroke-width": 2 }, g);
      S("circle", { cx: 740, cy: 305, r: 4, fill: C.ink }, g); S("circle", { cx: 835, cy: 290, r: 4, fill: C.ink }, g);
      TX(g, 788, 350, "track features", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      TX(g, 60, 392, "over-complete outputs reinforce each other during training; pose lives in dedicated camera tokens, not pixels", { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "numbers in a pose" },
        { x: 480, c: C.blue, label: "dense outputs" },
        { x: 780, c: C.orange, label: "camera-head attn layers" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (var i2 = 0; i2 < chips.length; i2++) chips[i2].setAttribute("opacity", clamp(e * chips.length * 1.4 - i2, 0, 1));
          for (i2 = 0; i2 < toks.length; i2++) toks[i2].setAttribute("opacity", clamp(e * 8 - i2 * 0.15, 0, 1) * 0.9);
          ctr.set([fmt(9), fmt(3), fmt(4)]);
        }
      };
    });

  /* ============ scene 5 — unproject + cross-check ============ */
  step("At inference: unproject the depth with the predicted pose — it beats the dedicated point head.",
    "ETH3D overall (lower is better): depth + pose 0.677 vs point-map head 0.709 — redundant outputs disagree, and the better one wins",
    function (g) {
      var i, j;
      TX(g, 60, 135, "unproject", { "font-size": 16, "font-weight": 700, fill: C.teal });
      for (j = 0; j < 4; j++) for (i = 0; i < 4; i++)
        S("rect", { x: 60 + i * 17, y: 160 + j * 17, width: 15, height: 15, rx: 2, fill: C.blue, opacity: 0.25 + 0.65 * (1 - (i + j) / 6) }, g);
      TX(g, 94, 258, "depth + pose", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      S("path", { d: "M145 195 L195 195 M187 188 L197 195 L187 202", stroke: C.sub, fill: "none", "stroke-width": 2 }, g);
      var cloud = [[230, 165], [250, 180], [240, 205], [265, 160], [275, 190], [255, 220], [285, 175], [295, 205], [270, 230], [300, 150], [310, 190], [290, 225], [320, 170], [330, 205]];
      var dots = [];
      for (i = 0; i < cloud.length; i++)
        dots.push(S("circle", { cx: cloud[i][0], cy: cloud[i][1], r: 4.5, fill: C.teal, opacity: 0 }, g));
      S("path", { d: "M205 250 L205 235 M205 250 L220 250 M205 250 L194 258", stroke: C.dim, fill: "none", "stroke-width": 1.5 }, g);
      TX(g, 272, 258, "3D points", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      /* bars */
      var base = 340, hMax = 150, bars = [], i2;
      var data = [["depth + pose", 0.677, C.teal], ["point-map head", 0.709, C.grey]];
      TX(g, 560, 135, "ETH3D overall (lower better)", { "font-size": 16, "font-weight": 700, fill: C.sub });
      S("line", { x1: 560, y1: base, x2: 900, y2: base, stroke: C.line, "stroke-width": 1 }, g);
      for (i = 0; i < 2; i++) {
        var bx = 600 + i * 170, h = data[i][1] * hMax / 0.8;
        bars.push({ el: S("rect", { x: bx, y: base, width: 90, height: 0, rx: 5, fill: data[i][2] }, g), h: h });
        TX(g, bx + 45, base + 26, data[i][0], { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      }
      var vals = [TX(g, 645, 0, "", { "font-size": 17, "font-weight": 700, fill: C.teal, "text-anchor": "middle" }),
      TX(g, 815, 0, "", { "font-size": 17, "font-weight": 700, fill: C.sub, "text-anchor": "middle" })];
      TX(g, 60, 300, "with time to spare, bundle adjustment polishes everything further", { "font-size": 15, fill: C.dim });
      TX(g, 60, 322, "Re10K pose AUC 85.3 → 93.5 in ~1.8 s total (+8.2 AUC)", { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "depth + pose (ETH3D)" },
        { x: 480, c: C.grey, label: "point head (ETH3D)" },
        { x: 780, c: C.orange, label: "BA gain on Re10K" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i3;
          for (i3 = 0; i3 < dots.length; i3++) dots[i3].setAttribute("opacity", clamp(e * dots.length * 1.2 - i3, 0, 1));
          for (i3 = 0; i3 < 2; i3++) {
            var gr = clamp(e * 1.7 - i3 * 0.3, 0, 1);
            bars[i3].el.setAttribute("height", bars[i3].h * ease(gr));
            bars[i3].el.setAttribute("y", base - bars[i3].h * ease(gr));
            vals[i3].setAttribute("y", base - bars[i3].h * ease(gr) - 10);
            vals[i3].textContent = gr > 0.95 ? data[i3][1].toFixed(3) : "";
          }
          ctr.set(["0.677", "0.709", "+8.2"]);
        }
      };
    });

  /* ============ scene 6 — the headline result ============ */
  step("Camera pose AUC@30 on RealEstate10K: VGGT feed-forward 85.3 — and 93.5 with bundle adjustment.",
    "10 frames per scene · no method was trained on RealEstate10K · times on one H100",
    function (g) {
      var rows = [
        ["DUSt3R", 67.7, C.grey, "~7s"],
        ["Fast3R (concurrent)", 72.7, C.grey, "~0.2s"],
        ["MASt3R", 76.4, C.grey, "~9s"],
        ["VGGSfM v2", 78.9, C.grey, "~10s"],
        ["VGGT (feed-forward)", 85.3, C.teal, "~0.2s"],
        ["VGGT + bundle adjustment", 93.5, C.teal, "~1.8s"]
      ];
      var x0 = 400, wMax = 440, base = 122, rh = 44, bw = 22, bars = [], i;
      for (i = 0; i < rows.length; i++) {
        var y = base + i * rh;
        TX(g, 40, y + 16, rows[i][0], { "font-size": 15, fill: rows[i][2] === C.teal ? C.ink : C.sub });
        bars.push({
          el: S("rect", { x: x0, y: y, width: 0, height: bw, rx: 4, fill: rows[i][2] }, g),
          w: rows[i][1] / 100 * wMax, val: TX(g, 0, y + 16, "", { "font-size": 16, "font-weight": 700, fill: rows[i][2] })
        });
      }
      TX(g, x0, base - 16, "pose AUC@30 (%) — higher is better", { "font-size": 15, fill: C.dim });
      for (i = 0; i < rows.length; i++)
        TX(g, 930, base + i * rh + 16, rows[i][3], { "font-size": 14, fill: C.dim, "text-anchor": "end" });
      TX(g, 40, 400, "feed-forward alone already beats every optimisation-based method at ~50x less time", { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "VGGT feed-forward" },
        { x: 480, c: C.teal, label: "VGGT + BA" },
        { x: 780, c: C.blue, label: "transformer size" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2;
          for (i2 = 0; i2 < bars.length; i2++) {
            var gr = clamp(e * 1.5 - i2 * 0.08, 0, 1);
            bars[i2].el.setAttribute("width", bars[i2].w * ease(gr));
            bars[i2].val.setAttribute("x", x0 + bars[i2].w * ease(gr) + 10);
            bars[i2].val.textContent = gr > 0.9 ? rows[i2][1].toFixed(1) : "";
          }
          ctr.set(["85.3", "93.5", "1.2B"]);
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
    TX(svg, 40, 54, "VGGT: one ViT pass, no SfM pipeline", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "One 1.2B transformer reads every frame → cameras, depth, point maps and tracks in 0.2 s", { "font-size": 17, fill: C.sub });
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