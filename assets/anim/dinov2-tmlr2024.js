/* assets/anim/dinov2-tmlr2024.js — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/dinov2-tmlr2024.js"></script>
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

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };
  var UNITS = ["#f5a623", "#2dd4a7", "#5aa7f0", "#c084fc", "#f472b6", "#facc15", "#34d399", "#fb923c"];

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
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }  /* ---------- local helpers ---------- */
  function arrow(g, x1, y1, x2, y2, col, dash) {
    var ang = Math.atan2(y2 - y1, x2 - x1), L = 9;
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2 }, g);
    if (dash) ln.setAttribute("stroke-dasharray", dash);
    var p = S("polygon", {
      points: x2 + "," + y2 + " " +
        (x2 - L * Math.cos(ang - 0.45)) + "," + (y2 - L * Math.sin(ang - 0.45)) + " " +
        (x2 - L * Math.cos(ang + 0.45)) + "," + (y2 - L * Math.sin(ang + 0.45)),
      fill: col
    }, g);
    return [ln, p];
  }
  function dogDoodle(g, cx, cy) {
    S("ellipse", { cx: cx - 26, cy: cy - 18, rx: 10, ry: 20, fill: "#3d4956" }, g);
    S("ellipse", { cx: cx + 26, cy: cy - 18, rx: 10, ry: 20, fill: "#3d4956" }, g);
    S("circle", { cx: cx, cy: cy, r: 28, fill: "#4a5866" }, g);
    S("circle", { cx: cx - 10, cy: cy - 6, r: 4, fill: "#0e1217" }, g);
    S("circle", { cx: cx + 10, cy: cy - 6, r: 4, fill: "#0e1217" }, g);
    S("ellipse", { cx: cx, cy: cy + 10, rx: 8, ry: 6, fill: "#0e1217" }, g);
  }

  /* ============ scene 1 — the whole story ============ */
  step("Step 1: the whole story. Scrape 1.3B messy web images, curate them down to LVD-142M automatically, train a student-teacher model with zero labels and zero captions — then freeze the features and use them anywhere.",
    "never a single caption or class label — only the images themselves",
    function (g) {
      S("rect", { x: 60, y: 150, width: 190, height: 140, rx: 8, fill: "#1b2530", stroke: C.line }, g);
      for (var i = 0; i < 10; i++) {
        var x = 76 + (i % 5) * 32, y = 172 + Math.floor(i / 5) * 52;
        S("rect", { x: x, y: y + ((i * 13) % 7) - 3, width: 26, height: 30, rx: 3, fill: i % 3 === 0 ? "#4a3540" : "#3d4956" }, g);
      }
      TX(g, 155, 316, "raw web · 1.3B", { "font-size": 15, fill: C.sub, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 155, 336, "messy · redundant", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      arrow(g, 258, 215, 304, 215, C.ink);
      TX(g, 281, 196, "curate", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      S("rect", { x: 308, y: 150, width: 190, height: 140, rx: 8, fill: "#173a30", stroke: C.teal, "stroke-width": 2 }, g);
      TX(g, 403, 200, "LVD-142M", { "font-size": 24, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 403, 230, "dedup · retrieve", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      TX(g, 403, 252, "balance themes", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      arrow(g, 506, 215, 552, 215, C.ink);
      TX(g, 529, 196, "train", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      S("rect", { x: 556, y: 150, width: 180, height: 140, rx: 8, fill: "#1b2530", stroke: C.blue }, g);
      TX(g, 646, 196, "DINO + iBOT", { "font-size": 18, fill: C.blue, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 646, 226, "student ↔ teacher", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      TX(g, 646, 250, "batch 3k", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      arrow(g, 744, 215, 772, 215, C.ink);
      S("rect", { x: 776, y: 150, width: 124, height: 140, rx: 8, fill: "#16202b", stroke: C.line }, g);
      TX(g, 838, 184, "frozen", { "font-size": 18, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 838, 214, "k-NN 83.5", { "font-size": 14, fill: C.teal, "text-anchor": "middle" });
      TX(g, 838, 238, "linear 86.3", { "font-size": 14, fill: C.teal, "text-anchor": "middle" });
      TX(g, 838, 262, "seg · depth ✓", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      TX(g, 480, 376, "features that work frozen — no fine-tuning, no text — rival weakly-supervised CLIP", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 180, c: C.dim, label: "raw web images" },
        { x: 480, c: C.teal, label: "curated dataset" },
        { x: 780, c: C.orange, label: "captions or labels used" }
      ]);
      return {
        update: function (t) {
          ctr.set([t > 0.2 ? "1.3B" : "—", t > 0.5 ? "142M" : "—", t > 0.8 ? "0" : "—"]);
        }
      };
    });

  /* ============ scene 2 — the curation funnel ============ */
  step("Step 2: curate the web automatically. Remove near-duplicates (1.3B → 1.1B), retrieve images whose embeddings sit close to curated seed sets, using k-means clusters for small sets and capping large retrievals.",
    "similarity to good data substitutes for manual curation",
    function (g) {
      var rows = [
        ["raw web pool", 560, "#3d4956", "1.3B"],
        ["after dedup", 473, C.blue, "1.1B"],
        ["LVD-142M", 61, C.teal, "142M"]
      ];
      var bars = [];
      for (var i = 0; i < 3; i++) {
        var y = 140 + i * 84;
        TX(g, 210, y + 20, rows[i][0], { "font-size": 15, fill: i === 2 ? C.teal : C.sub, "text-anchor": "end", "font-weight": 700 });
        var b = S("rect", { x: 230, y: y, width: 0, height: 28, rx: 4, fill: rows[i][2] }, g);
        var v = TX(g, 242 + rows[i][1], y + 20, rows[i][3], { "font-size": 17, fill: C.ink, "font-weight": 700 });
        bars.push({ b: b, v: v, w: rows[i][1], a: 0.08 + i * 0.28 });
        if (i < 2) {
          arrow(g, 510, y + 32, 510, y + 58, C.dim);
        }
      }
      TX(g, 530, 190, "remove near-duplicates", { "font-size": 14, fill: C.sub });
      TX(g, 530, 270, "retrieve toward curated seeds", { "font-size": 14, fill: C.sub });
      TX(g, 530, 290, "(ImageNet-22k · landmarks · fine-grained)", { "font-size": 14, fill: C.dim });
      TX(g, 530, 344, "small sets: sample k-means clusters;", { "font-size": 14, fill: C.sub });
      TX(g, 530, 364, "large retrievals are capped at 1M", { "font-size": 14, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 180, c: C.dim, label: "raw pool" },
        { x: 480, c: C.blue, label: "after dedup" },
        { x: 780, c: C.teal, label: "final LVD dataset" }
      ]);
      return {
        update: function (t) {
          for (var i = 0; i < bars.length; i++) {
            var e = ease(clamp((t - bars[i].a) / 0.18, 0, 1));
            bars[i].b.setAttribute("width", bars[i].w * e);
            bars[i].v.setAttribute("opacity", clamp((t - bars[i].a - 0.12) / 0.08, 0, 1));
          }
          ctr.set([t > 0.3 ? "1.3B" : "—", t > 0.55 ? "1.1B" : "—", t > 0.8 ? "142M" : "—"]);
        }
      };
    });

  /* ============ scene 3 — retrieval toy ============ */
  step("Step 3: retrieval, in toy numbers. Embed every image once and index the 1.1B pool. For each curated seed — dogs, birds, landmarks — keep the 4 nearest neighbors; toy run: 1,000 seeds → 4,000 retrievals.",
    "(cluster counts and confidences are toy; pool sizes are from the paper)",
    function (g) {
      S("rect", { x: 60, y: 130, width: 360, height: 250, rx: 8, fill: "#16202b", stroke: C.line }, g);
      TX(g, 76, 156, "embedding space (toy)", { "font-size": 14, fill: C.dim });
      var seeds = [[150, 210, "dogs"], [270, 300, "birds"], [350, 190, "landmarks"]];
      var offs = [[-24, -14], [22, -20], [-14, 26], [26, 16]];
      var nb = [];
      for (var s = 0; s < seeds.length; s++) {
        for (var k = 0; k < 4; k++) {
          nb.push(S("circle", { cx: seeds[s][0] + offs[k][0], cy: seeds[s][1] + offs[k][1], r: 5, fill: C.teal, opacity: 0 }, g));
        }
      }
      for (var s2 = 0; s2 < seeds.length; s2++) {
        S("circle", { cx: seeds[s2][0], cy: seeds[s2][1], r: 9, fill: C.orange }, g);
        TX(g, seeds[s2][0] + 14, seeds[s2][1] + 5, "seed: " + seeds[s2][2], { "font-size": 14, fill: C.orange });
      }
      var lg = S("g", { opacity: 0 }, g);
      S("circle", { cx: 84, cy: 350, r: 6, fill: C.orange }, lg);
      TX(g, 96, 355, "curated seed", { "font-size": 14, fill: C.sub });
      S("circle", { cx: 214, cy: 350, r: 5, fill: C.teal }, lg);
      TX(g, 226, 355, "top-4 neighbor", { "font-size": 14, fill: C.sub });
      var rows = [
        ["embed all images once; index 1.1B", C.sub],
        ["for each seed: keep the 4 nearest", C.ink],
        ["(toy: 1,000 seeds → 4,000 hits)", C.dim],
        ["k-means → cover small datasets", C.sub],
        ["→ balanced LVD-142M", C.teal]
      ];
      var rEls = [];
      for (var r = 0; r < rows.length; r++) {
        rEls.push(TX(g, 460, 170 + r * 46, rows[r][0], { "font-size": 15, fill: rows[r][1], "font-weight": r === 1 ? 700 : 400 }));
      }
      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "curated seeds (toy)" },
        { x: 480, c: C.teal, label: "neighbors kept per seed" },
        { x: 780, c: C.blue, label: "final dataset" }
      ]);
      return {
        update: function (t) {
          for (var i = 0; i < nb.length; i++) {
            nb[i].setAttribute("opacity", clamp((t - 0.08 * i) / 0.06, 0, 1));
          }
          lg.setAttribute("opacity", clamp((t - 0.4) / 0.15, 0, 1));
          for (var r = 0; r < rEls.length; r++) {
            rEls[r].setAttribute("opacity", clamp((t - 0.15 - r * 0.12) / 0.1, 0, 1));
          }
          ctr.set([t > 0.25 ? "1,000" : "—", t > 0.5 ? "4" : "—", t > 0.75 ? "142M" : "—"]);
        }
      };
    });

  /* ============ scene 4 — student-teacher ============ */
  step("Step 4: student-teacher training (toy numbers). The EMA teacher labels two global crops of a dog photo 'dog' with p = 0.90; the student sees masked and local crops and is pushed to match — DINO loss plus iBOT masked-patch loss, batch 3k.",
    "teacher targets stay stable because the teacher only drifts as an EMA of the student",
    function (g) {
      S("rect", { x: 60, y: 150, width: 150, height: 130, rx: 8, fill: "#16202b", stroke: C.line }, g);
      dogDoodle(g, 135, 210);
      TX(g, 135, 304, "one photo", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      arrow(g, 216, 178, 294, 160, C.blue);
      TX(g, 252, 142, "global crops", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      arrow(g, 216, 250, 294, 272, C.teal);
      TX(g, 252, 300, "masked /", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      TX(g, 252, 318, "local crops", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      S("rect", { x: 298, y: 120, width: 272, height: 84, rx: 8, fill: "#1b2530", stroke: C.blue }, g);
      TX(g, 434, 148, "EMA teacher — no gradients", { "font-size": 15, fill: C.blue, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 434, 178, "'dog' · p = 0.90  (toy)", { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-family": "monospace" });
      S("rect", { x: 298, y: 236, width: 272, height: 84, rx: 8, fill: "#173a30", stroke: C.teal, "stroke-width": 2 }, g);
      TX(g, 434, 264, "student", { "font-size": 15, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 434, 292, "matches teacher even when masked", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      arrow(g, 434, 208, 434, 232, C.dim, "4 4");
      TX(g, 448, 226, "stable targets", { "font-size": 14, fill: C.dim });
      S("rect", { x: 620, y: 120, width: 280, height: 200, rx: 8, fill: "#16202b", stroke: C.line }, g);
      TX(g, 644, 152, "two losses, one pass:", { "font-size": 15, fill: C.ink, "font-weight": 700 });
      TX(g, 644, 184, "DINO — match class distribution", { "font-size": 14, fill: C.sub });
      TX(g, 644, 210, "iBOT — predict masked patches", { "font-size": 14, fill: C.sub });
      TX(g, 644, 244, "loss = −0.9·log p   (toy)", { "font-size": 15, fill: C.teal, "font-family": "monospace" });
      TX(g, 644, 276, "centered + sharpened softmax", { "font-size": 14, fill: C.dim });
      TX(g, 644, 300, "teacher ← EMA of student", { "font-size": 14, fill: C.dim });
      TX(g, 480, 372, "self-supervision comes from the image's own structure — two views of the same photo", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "batch size" },
        { x: 480, c: C.teal, label: "views per image" },
        { x: 780, c: C.orange, label: "labels used" }
      ]);
      return {
        update: function (t) {
          ctr.set([t > 0.3 ? "3,000" : "—", t > 0.55 ? "2" : "—", t > 0.8 ? "0" : "—"]);
        }
      };
    });

  /* ============ scene 5 — distill and freeze ============ */
  step("Step 5: distill and freeze. Train the giant ViT-g/14, then distill it into smaller students — ViT-L/14, ViT-B/14, ViT-S/14 — and freeze the weights: one set of features powers k-NN, linear probes, segmentation and depth, with no fine-tuning.",
    "frozen features match weakly-supervised rivals — no captions were ever seen",
    function (g) {
      var big = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 140, width: 176, height: 96, rx: 8, fill: "#1b2530", stroke: C.blue, "stroke-width": 2 }, big);
      TX(big, 148, 176, "ViT-g/14", { "font-size": 19, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      TX(big, 148, 206, "the giant model", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      arrow(g, 244, 188, 284, 188, C.ink);
      TX(g, 264, 170, "distill", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      var kids = [["ViT-L/14", "student"], ["ViT-B/14", "smaller"], ["ViT-S/14", "smallest"]];
      var kg = [];
      for (var i = 0; i < 3; i++) {
        var gp = S("g", { opacity: 0 }, g);
        S("rect", { x: 292 + i * 176, y: 140, width: 160, height: 96, rx: 8, fill: "#173a30", stroke: C.teal }, gp);
        TX(gp, 372 + i * 176, 176, kids[i][0], { "font-size": 17, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
        TX(gp, 372 + i * 176, 206, kids[i][1], { "font-size": 14, fill: C.teal, "text-anchor": "middle" });
        kg.push({ gp: gp, a: 0.3 + i * 0.15 });
      }
      var fr = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 268, width: 840, height: 96, rx: 8, fill: "#16202b", stroke: C.line }, fr);
      TX(fr, 84, 298, "then FREEZE — the same features do everything:", { "font-size": 15, fill: C.ink, "font-weight": 700 });
      var chips = ["k-NN 83.5", "linear 86.3", "segmentation", "depth", "retrieval"];
      for (var c = 0; c < chips.length; c++) {
        S("rect", { x: 84 + c * 164, y: 314, width: 148, height: 36, rx: 6, fill: "#1b2530", stroke: C.teal }, fr);
        TX(fr, 158 + c * 164, 337, chips[c], { "font-size": 14, fill: C.teal, "text-anchor": "middle" });
      }
      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "model sizes distilled" },
        { x: 480, c: C.teal, label: "images it saw" },
        { x: 780, c: C.orange, label: "fine-tunes needed" }
      ]);
      return {
        update: function (t) {
          big.setAttribute("opacity", clamp(t / 0.15, 0, 1));
          for (var i = 0; i < kg.length; i++) {
            kg[i].gp.setAttribute("opacity", clamp((t - kg[i].a) / 0.15, 0, 1));
          }
          fr.setAttribute("opacity", clamp((t - 0.72) / 0.15, 0, 1));
          ctr.set([t > 0.3 ? "4" : "—", t > 0.55 ? "142M" : "—", t > 0.8 ? "0" : "—"]);
        }
      };
    });

  /* ============ scene 6 — results ============ */
  step("Step 6: the headline. Frozen ViT-L/14 features reach 83.5 k-NN / 86.3 linear on ImageNet — above every prior self-supervised method, and on par with text-supervised CLIP and EVA-CLIP without seeing a single caption.",
    "Table 4 — frozen-feature quality on ImageNet-1k val; k-NN trains nothing, linear probe adds one layer",
    function (g) {
      TX(g, 250, 116, "ImageNet-1k val % (bars start at 40)", { "font-size": 14, fill: C.dim });
      TX(g, 810, 116, "k-NN", { "font-size": 14, fill: C.dim, "text-anchor": "end" });
      TX(g, 896, 116, "Linear", { "font-size": 14, fill: C.dim, "text-anchor": "end" });
      var rows = [
        ["DINOv2 · ViT-L/14", 83.5, 86.3, C.teal, 1],
        ["DINOv2 · ViT-g/14", 83.5, 86.5, C.teal, 1],
        ["iBOT · ViT-L/16", 72.9, 82.3, "#3d4956", 0],
        ["MAE · ViT-H/14", 49.4, 76.6, "#3d4956", 0],
        ["CLIP · ViT-L/14 (text)", 79.8, 84.3, C.blue, 0],
        ["EVA-CLIP · ViT-g/14 (text)", 83.5, 86.4, C.blue, 0]
      ];
      var K = 10.5, bars = [];
      for (var i = 0; i < rows.length; i++) {
        var y = 128 + i * 40;
        TX(g, 230, y + 18, rows[i][0], { "font-size": 14, fill: rows[i][4] ? C.ink : C.sub, "text-anchor": "end", "font-weight": rows[i][4] ? 700 : 400 });
        var b1 = S("rect", { x: 250, y: y + 2, width: 0, height: 8, rx: 2, fill: rows[i][3] }, g);
        var b2 = S("rect", { x: 250, y: y + 15, width: 0, height: 8, rx: 2, fill: rows[i][3], opacity: 0.55 }, g);
        var v1 = TX(g, 810, y + 12, rows[i][1].toFixed(1), { "font-size": 14, fill: rows[i][4] ? C.teal : C.sub, "text-anchor": "end", "font-weight": 700 });
        var v2 = TX(g, 896, y + 25, rows[i][2].toFixed(1), { "font-size": 14, fill: rows[i][4] ? C.teal : C.sub, "text-anchor": "end", "font-weight": 700 });
        bars.push({ b1: b1, b2: b2, v1: v1, v2: v2, w1: (rows[i][1] - 40) * K, w2: (rows[i][2] - 40) * K, a: 0.06 + i * 0.12 });
      }
      var note = TX(g, 480, 376, "no captions, no fine-tuning — frozen DINOv2 matches or beats text-supervised CLIP", { "font-size": 15, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "best frozen k-NN (%)" },
        { x: 480, c: C.blue, label: "best frozen linear (%)" },
        { x: 780, c: C.orange, label: "text supervision" }
      ]);
      return {
        update: function (t) {
          for (var i = 0; i < bars.length; i++) {
            var e = ease(clamp((t - bars[i].a) / 0.16, 0, 1));
            bars[i].b1.setAttribute("width", bars[i].w1 * e);
            bars[i].b2.setAttribute("width", bars[i].w2 * e);
            var o = clamp((t - bars[i].a - 0.1) / 0.08, 0, 1);
            bars[i].v1.setAttribute("opacity", o);
            bars[i].v2.setAttribute("opacity", o);
          }
          note.setAttribute("opacity", clamp((t - 0.82) / 0.12, 0, 1));
          ctr.set([t > 0.35 ? "83.5" : "—", t > 0.6 ? "86.5" : "—", t > 0.85 ? "none" : "—"]);
        }
      };
    });  /* ============ mount ============ */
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
    TX(svg, 40, 54, "DINOv2: Visual Features Without Labels", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "142M curated images · DINO+iBOT · frozen features rival text-trained CLIP — no captions", { "font-size": 17, fill: C.sub });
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