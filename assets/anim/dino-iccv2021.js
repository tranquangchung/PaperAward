/* assets/anim/dino-iccv2021.js — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/dino-iccv2021.js"></script>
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
  var uid = 0;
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
  function drawImg(g, x, y, w, h, cfg) {
    var id = "dc" + (uid++);
    var cp = S("clipPath", { id: id }, g);
    S("rect", { x: x, y: y, width: w, height: h }, cp);
    var inner = S("g", { "clip-path": "url(#" + id + ")" }, g);
    if (cfg.zoom) inner = S("g", {
      transform: "translate(" + (x + w / 2) + " " + (y + h / 2) + ") scale(" + cfg.zoom + ") translate(" + (-(x + w / 2)) + " " + (-(y + h / 2)) + ")"
    }, inner);
    S("rect", { x: x, y: y, width: w, height: h, fill: cfg.sky }, inner);
    S("circle", { cx: x + w * 0.72, cy: y + h * 0.28, r: w * 0.1, fill: cfg.sun }, inner);
    S("polygon", { points: x + "," + (y + h) + " " + (x + 0.38 * w) + "," + (y + 0.32 * h) + " " + (x + 0.78 * w) + "," + (y + h), fill: cfg.mtn }, inner);
    S("polygon", { points: (x + 0.55 * w) + "," + (y + h) + " " + (x + 0.82 * w) + "," + (y + 0.55 * h) + " " + (x + w) + "," + (y + h), fill: cfg.mtn2 }, inner);
    S("rect", { x: x, y: y, width: w, height: h, fill: "none", stroke: C.line, rx: 4 }, g);
  }
  var IMG = { sky: "#2b4a6f", sun: "#f5a623", mtn: "#2f6d5a", mtn2: "#245548" };
  var IMGB = { sky: "#5b3a6e", sun: "#f4587a", mtn: "#7a3b52", mtn2: "#5f2f43" };
  var IMGZ = { sky: "#3a5a40", sun: "#facc15", mtn: "#1d4e5f", mtn2: "#16404e", zoom: 1.5 };

  /* ============ scene 1 — multi-crop views ============ */
  step("Step 1: multi-crop. Two large GLOBAL crops (>50% of the image) and several small LOCAL crops (<50%).",
    "local-to-global correspondences force the model to recognize small parts inside whole scenes",
    function (g) {
      TX(g, 120, 148, "one image", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      drawImg(g, 60, 160, 120, 120, IMG);
      arrow(g, 188, 220, 228, 190, C.ink);
      arrow(g, 188, 230, 228, 300, C.ink);
      drawImg(g, 234, 130, 140, 140, IMGB);
      drawImg(g, 390, 130, 140, 140, { sky: "#2b4a6f", sun: "#facc15", mtn: "#3a5a40", mtn2: "#2c4634" });
      TX(g, 304, 292, "global 224² · >50%", { "font-size": 14, fill: C.teal, "text-anchor": "middle" });
      TX(g, 460, 292, "global 224² · >50%", { "font-size": 14, fill: C.teal, "text-anchor": "middle" });
      drawImg(g, 580, 145, 85, 85, IMGZ);
      drawImg(g, 678, 145, 85, 85, { sky: "#5b3a6e", sun: "#2dd4a7", mtn: "#7a3b52", mtn2: "#5f2f43", zoom: 1.6 });
      drawImg(g, 776, 145, 85, 85, { sky: "#3a5a40", sun: "#f5a623", mtn: "#1d4e5f", mtn2: "#16404e", zoom: 1.45 });
      TX(g, 720, 262, "local 96² · <50%", { "font-size": 14, fill: C.orange, "text-anchor": "middle" });
      S("rect", { x: 234, y: 320, width: 296, height: 58, rx: 10, fill: "#1b2530", stroke: C.teal, "stroke-width": 2 }, g);
      TX(g, 382, 344, "STUDENT", { "font-size": 16, fill: C.teal, "text-anchor": "middle", "font-weight": 800 });
      TX(g, 382, 366, "sees ALL crops", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      S("rect", { x: 566, y: 320, width: 296, height: 58, rx: 10, fill: "#1b2530", stroke: C.blue, "stroke-width": 2 }, g);
      TX(g, 714, 344, "TEACHER (EMA)", { "font-size": 16, fill: C.blue, "text-anchor": "middle", "font-weight": 800 });
      TX(g, 714, 366, "sees GLOBAL crops only", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "global crops per image" },
        { x: 480, c: C.orange, label: "local crop size" },
        { x: 780, c: C.blue, label: "global crop size" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          ctr.set([e > 0.25 ? "2" : "—", e > 0.5 ? "96²" : "—", e > 0.75 ? "224²" : "—"]);
        }
      };
    });

  /* ============ scene 2 — student and EMA teacher ============ */
  step("Step 2: identical ViT on both sides, NO predictor — the teacher is just an EMA copy of the student.",
    "the momentum teacher acts like a self-ensemble; it outperforms the student it guides",
    function (g) {
      S("rect", { x: 120, y: 170, width: 220, height: 120, rx: 12, fill: "#1b2530", stroke: C.teal, "stroke-width": 2 }, g);
      TX(g, 230, 218, "student ViT", { "font-size": 20, fill: C.teal, "text-anchor": "middle", "font-weight": 800 });
      TX(g, 230, 248, "all crops in", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      TX(g, 230, 270, "gradients update it", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      S("rect", { x: 620, y: 170, width: 220, height: 120, rx: 12, fill: "#1b2530", stroke: C.blue, "stroke-width": 2 }, g);
      TX(g, 730, 218, "teacher ViT", { "font-size": 20, fill: C.blue, "text-anchor": "middle", "font-weight": 800 });
      TX(g, 730, 248, "same architecture", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      TX(g, 730, 270, "no gradients (stop-grad)", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      arrow(g, 350, 215, 610, 215, C.blue, "7 6");
      TX(g, 480, 200, "EMA copy", { "font-size": 15, fill: C.blue, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 480, 244, "θt ← λ·θt + (1−λ)·θs", { "font-size": 15, fill: C.sub, "text-anchor": "middle", "font-family": "monospace" });
      TX(g, 480, 330, "λ climbs on a cosine schedule: 0.996 → 1", { "font-size": 16, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 480, 360, "the target moves slowly, so training never chases a fast-changing goalpost", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "EMA start λ" },
        { x: 480, c: C.teal, label: "EMA end λ" },
        { x: 780, c: C.ink, label: "predictor heads" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          ctr.set([e > 0.3 ? "0.996" : "—", e > 0.55 ? "1" : "—", e > 0.8 ? "0" : "—"]);
        }
      };
    });

  /* ============ scene 3 — center and sharpen ============ */
  step("Step 3: teacher output gets centered (subtract batch mean) then sharpened (divide by low τt) before softmax.",
    "centering blocks one-dimension collapse; sharpening blocks uniform collapse — either alone fails",
    function (g) {
      function panel(x, title, col) {
        S("rect", { x: x, y: 140, width: 250, height: 190, rx: 10, fill: "#16202b", stroke: C.line }, g);
        TX(g, x + 125, 170, title, { "font-size": 15, fill: col, "text-anchor": "middle", "font-weight": 700 });
      }
      panel(60, "raw teacher logits", C.sub);
      var h1 = [46, 96, 30, 58], i;
      for (i = 0; i < 4; i++) {
        S("rect", { x: 92 + i * 50, y: 300 - h1[i], width: 32, height: h1[i], rx: 4, fill: i === 1 ? C.red : "#3d4956" }, g);
      }
      TX(g, 185, 355, "one dim can dominate", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      arrow(g, 316, 235, 344, 235, C.ink);
      panel(350, "− center (EMA mean)", C.teal);
      var h2 = [58, 100, 18, 66], sgn = [1, 1, -1, 1];
      for (i = 0; i < 4; i++) {
        S("rect", {
          x: 382 + i * 50, y: sgn[i] > 0 ? 288 - h2[i] : 288,
          width: 32, height: h2[i], rx: 4, fill: i === 1 ? C.teal : "#3d4956"
        }, g);
      }
      S("path", { d: "M370 288 L584 288", stroke: C.line, "stroke-width": 1.5, "stroke-dasharray": "4 4" }, g);
      TX(g, 475, 355, "mean removed — no dim is special", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      arrow(g, 606, 235, 634, 235, C.ink);
      panel(640, "÷ τt → softmax target", C.orange);
      var h3 = [8, 102, 8, 14];
      for (i = 0; i < 4; i++) {
        S("rect", { x: 672 + i * 50, y: 300 - h3[i], width: 32, height: h3[i], rx: 4, fill: C.orange }, g);
      }
      TX(g, 765, 355, "τt = 0.04 → 0.07 (warmup)", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      TX(g, 60, 392, "sharpening stops the model answering 1/K for everything; the student must earn its distribution", { "font-size": 15, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "centering rate (EMA)" },
        { x: 480, c: C.orange, label: "teacher temperature τt" },
        { x: 780, c: C.red, label: "collapse modes blocked" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          ctr.set([e > 0.3 ? "m" : "—", e > 0.55 ? "0.04→.07" : "—", e > 0.8 ? "2" : "—"]);
        }
      };
    });

  /* ============ scene 4 — toy cross-entropy ============ */
  step("Step 4: the whole loss is one cross-entropy over K prototype scores. Toy: teacher P_t = [0.70, 0.20, 0.07, 0.03]; student logits [0.5, 1.0, −0.5, 0.0] at τs = 0.5.",
    "CE ≈ 1.41 (toy numbers); nudging the student toward the teacher's shape drops it to ≈ 0.96 — no labels involved",
    function (g) {
      var i;
      S("rect", { x: 60, y: 130, width: 430, height: 210, rx: 10, fill: "#16202b", stroke: C.line }, g);
      TX(g, 275, 158, "prototype scores (toy numbers)", { "font-size": 15, fill: C.sub, "text-anchor": "middle", "font-weight": 700 });
      S("rect", { x: 96, y: 174, width: 12, height: 12, rx: 3, fill: C.teal }, g);
      TX(g, 113, 185, "teacher P_t", { "font-size": 14, fill: C.sub });
      S("rect", { x: 236, y: 174, width: 12, height: 12, rx: 3, fill: C.orange }, g);
      TX(g, 253, 185, "student P_s", { "font-size": 14, fill: C.sub });
      var pt = [0.70, 0.20, 0.07, 0.03], ps = [0.24, 0.64, 0.03, 0.09], sBars = [], sLab = [];
      for (i = 0; i < 4; i++) {
        var gx = 96 + i * 100;
        S("rect", { x: gx, y: 300 - pt[i] * 128, width: 34, height: pt[i] * 128, rx: 3, fill: C.teal }, g);
        TX(g, gx + 17, 300 - pt[i] * 128 - 5, pt[i].toFixed(2), { "font-size": 14, fill: C.teal, "text-anchor": "middle" });
        sBars.push(S("rect", { x: gx + 40, y: 265, width: 34, height: 35, rx: 3, fill: C.orange }, g));
        sLab.push(TX(g, gx + 57, 300 - ps[i] * 128 - 5, ps[i].toFixed(2), { "font-size": 14, fill: C.orange, "text-anchor": "middle", opacity: 0 }));
        TX(g, gx + 37, 320, "k=" + (i + 1), { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      }
      S("rect", { x: 520, y: 130, width: 380, height: 210, rx: 10, fill: "#16202b", stroke: C.line }, g);
      TX(g, 710, 172, "logits  [0.5, 1.0, −0.5, 0.0]", { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-family": "monospace" });
      TX(g, 710, 198, "÷ τs = 0.5 → exp → softmax", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      TX(g, 710, 226, "P_s = [0.24, 0.64, 0.03, 0.09]", { "font-size": 15, fill: C.orange, "text-anchor": "middle", "font-family": "monospace" });
      TX(g, 710, 262, "CE = −Σ P_t · ln P_s", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      TX(g, 710, 306, "≈ 1.41", { "font-size": 34, fill: C.teal, "text-anchor": "middle", "font-weight": 800 });
      TX(g, 710, 332, "(toy numbers)", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      TX(g, 60, 368, "better student: logits [2, 1, 0, 0] → P_s = [0.85, 0.12, 0.02, 0.02] → loss ≈ 0.96 (toy)", { "font-size": 15, fill: C.sub });
      TX(g, 60, 392, "only the teacher's SHAPE matters — no ground-truth labels anywhere", { "font-size": 15, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "CE at this student (toy)" },
        { x: 480, c: C.orange, label: "CE of the better student (toy)" },
        { x: 780, c: C.ink, label: "prototypes K" }
      ]);
      return {
        update: function (t) {
          var f = ease(clamp((t - 0.2) / 0.55, 0, 1)), i2;
          for (i2 = 0; i2 < 4; i2++) {
            var h = lerp(32, ps[i2] * 128, f);
            sBars[i2].setAttribute("y", 300 - h);
            sBars[i2].setAttribute("height", h);
            sLab[i2].setAttribute("opacity", f > 0.95 ? 1 : 0);
          }
          ctr.set([f > 0.95 ? "1.41" : "—", t > 0.8 ? "0.96" : "—", t > 0.25 ? "4" : "—"]);
        }
      };
    });

  /* ============ scene 5 — one loss, no negatives ============ */
  step("Step 5: student crops predict K prototypes; the EMA teacher's centered + sharpened output is the target; the loss is a plain cross-entropy.",
    "stop-gradient + centering + sharpening prevent collapse — no negatives, no queues, no predictor",
    function (g) {
      var gs = S("g", null, g), gt = S("g", null, g), ga = S("g", null, g), gc = S("g", null, g), gr = S("g", null, g), gch = S("g", null, g);
      S("rect", { x: 70, y: 150, width: 230, height: 100, rx: 12, fill: "#1b2530", stroke: C.teal, "stroke-width": 2 }, gs);
      TX(gs, 185, 190, "student head", { "font-size": 19, fill: C.teal, "text-anchor": "middle", "font-weight": 800 });
      TX(gs, 185, 216, "P_s over K prototypes", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      TX(gs, 185, 238, "sees all crops", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      S("rect", { x: 660, y: 150, width: 230, height: 100, rx: 12, fill: "#1b2530", stroke: C.blue, "stroke-width": 2 }, gt);
      TX(gt, 775, 190, "teacher head", { "font-size": 19, fill: C.blue, "text-anchor": "middle", "font-weight": 800 });
      TX(gt, 775, 216, "center + sharpen → P_t", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      TX(gt, 775, 238, "stop-grad — target only", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      arrow(ga, 304, 195, 384, 248, C.ink);
      arrow(ga, 656, 195, 576, 248, C.ink);
      S("rect", { x: 390, y: 252, width: 180, height: 64, rx: 10, fill: "#1b2530", stroke: C.teal, "stroke-width": 2 }, gc);
      TX(gc, 480, 278, "plain CE", { "font-size": 16, fill: C.teal, "text-anchor": "middle", "font-weight": 800 });
      TX(gc, 480, 302, "−Σ P_t · ln P_s", { "font-size": 14, fill: C.sub, "text-anchor": "middle", "font-family": "monospace" });
      arrow(gr, 428, 320, 240, 262, C.red, "6 5");
      TX(gr, 336, 342, "gradients → student only", { "font-size": 14, fill: C.red, "text-anchor": "middle" });
      var chips = [["no negatives", 110], ["no queues / memory", 370], ["no predictor head", 630]];
      for (var i = 0; i < 3; i++) {
        S("rect", { x: chips[i][1], y: 354, width: 220, height: 44, rx: 10, fill: "#16202b", stroke: C.line }, gch);
        TX(gch, chips[i][1] + 110, 382, chips[i][0], { "font-size": 16, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      }
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "negative pairs needed" },
        { x: 480, c: C.blue, label: "loss: one plain cross-entropy" },
        { x: 780, c: C.orange, label: "attention = segmentation, free" }
      ]);
      return {
        update: function (t) {
          gs.setAttribute("opacity", clamp((t - 0.02) / 0.15, 0, 1));
          gt.setAttribute("opacity", clamp((t - 0.2) / 0.15, 0, 1));
          ga.setAttribute("opacity", clamp((t - 0.38) / 0.15, 0, 1));
          gc.setAttribute("opacity", clamp((t - 0.52) / 0.15, 0, 1));
          gr.setAttribute("opacity", clamp((t - 0.7) / 0.15, 0, 1));
          gch.setAttribute("opacity", clamp((t - 0.84) / 0.15, 0, 1));
          ctr.set([t > 0.3 ? "0" : "—", t > 0.6 ? "CE" : "—", t > 0.88 ? "yes" : "—"]);
        }
      };
    });

  /* ============ scene 6 — Table 2 results ============ */
  step("Step 6: ImageNet top-1 (Table 2, frozen backbone). DINO ViT-B/8: 80.1% linear probe, 77.4% k-NN — above the 79.3% fully supervised ResNet-50.",
    "features alone separate classes almost as well as a trained head — and the same attention maps segment objects with no supervision",
    function (g) {
      legend(g, [{ c: C.teal, label: "linear probe" }, { c: C.blue, label: "k-NN (no training)" }], 132);
      var rows = [
        ["Supervised RN50", 79.3, 79.3, 0],
        ["MoCo v2 · RN50", 71.1, 61.9, 0],
        ["BYOL · RN50", 74.4, 64.8, 0],
        ["SwAV · RN50", 75.3, 65.7, 0],
        ["DINO · ViT-S/16 · 21M", 77.0, 74.5, 1],
        ["DINO · ViT-B/8 · 85M", 80.1, 77.4, 1]
      ];
      var X0 = 290, W = 520, V0 = 55, V1 = 82, i;
      function X(v) { return X0 + (v - V0) / (V1 - V0) * W; }
      var bars = [], vals = [];
      for (i = 0; i < rows.length; i++) {
        var y0 = 150 + i * 41, r = rows[i];
        TX(g, 60, y0 + 19, r[0], { "font-size": 14, fill: r[3] ? C.ink : C.sub, "font-weight": r[3] ? 700 : 400 });
        bars.push(S("rect", { x: X0, y: y0, width: 0, height: 13, rx: 3, fill: C.teal }, g));
        bars.push(S("rect", { x: X0, y: y0 + 16, width: 0, height: 13, rx: 3, fill: C.blue }, g));
        vals.push(TX(g, X(r[1]) + 8, y0 + 11, r[1].toFixed(1), { "font-size": 14, fill: C.teal, "font-weight": 700, opacity: 0 }));
        vals.push(TX(g, X(r[2]) + 8, y0 + 27, r[2].toFixed(1), { "font-size": 14, fill: C.blue, "font-weight": 700, opacity: 0 }));
      }
      TX(g, 60, 402, "ImageNet top-1 · frozen backbone · Table 2", { "font-size": 14, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "ViT-B/8 linear top-1" },
        { x: 480, c: C.blue, label: "ViT-B/8 k-NN top-1" },
        { x: 780, c: C.ink, label: "ViT-B/8 parameters" }
      ]);
      return {
        update: function (t) {
          var i2;
          for (i2 = 0; i2 < rows.length; i2++) {
            var f = ease(clamp((t - i2 * 0.09) / 0.3, 0, 1));
            bars[i2 * 2].setAttribute("width", (X(rows[i2][1]) - X0) * f);
            bars[i2 * 2 + 1].setAttribute("width", (X(rows[i2][2]) - X0) * f);
            var o = clamp((t - i2 * 0.09 - 0.28) / 0.12, 0, 1);
            vals[i2 * 2].setAttribute("opacity", o);
            vals[i2 * 2 + 1].setAttribute("opacity", o);
          }
          ctr.set([t > 0.55 ? "80.1%" : "—", t > 0.75 ? "77.4%" : "—", t > 0.9 ? "85M" : "—"]);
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
    TX(svg, 40, 54, "DINO: SELF-DISTILLATION, NO LABELS", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "A student ViT copies its own EMA teacher's sharpened outputs — segmentation emerges for free", { "font-size": 17, fill: C.sub });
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