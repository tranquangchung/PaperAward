/* Adversarial Discriminative Domain Adaptation (CVPR 2017)
 * — Tzeng, Hoffman, Saenko, Darrell. UC Berkeley / TTIC.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with the site's other paper animations.
 * Usage: <script src="assets/anim/adda-cvpr2017.js"></script>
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
  function lerp(a, b, t) { return a < b ? a + (b - a) * t : a - (a - b) * t; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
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
  /* straight arrow from (x1,y1) to (x2,y2); .grow(e) animates it */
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
  /* generic rounded panel with optional title */
  function panel(g, x, y, w, h, opts) {
    var o = opts || {};
    var p = S("g", {}, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: o.rx || 10,
      fill: o.fill || "#141b23", stroke: o.stroke || C.line, "stroke-width": 1.5 }, p);
    if (o.title) TX(p, x + w / 2, y + 26, o.title, { "font-size": 16, "font-weight": 700,
      "text-anchor": "middle", fill: o.tcolor || C.ink });
    return p;
  }
  /* tiny math-text renderer: parts = [{t:"x"},{t:"cGAN",m:"sub"},{t:"2",m:"sup"}] */
  function eqLine(g, x, y, parts, attrs) {
    var a = { x: x, y: y, fill: C.ink, "font-size": 18 };
    if (attrs) for (var k in attrs) a[k] = attrs[k];
    var t = S("text", a, g);
    var cur = 0;
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i];
      var tgt = p.m === "sub" ? 5 : (p.m === "sup" ? -8 : 0);
      var ts = S("tspan", {}, t);
      if (tgt !== 0) ts.setAttribute("font-size", a["font-size"] * 0.68);
      if (tgt !== cur) ts.setAttribute("dy", tgt - cur);
      ts.textContent = p.t;
      cur = tgt;
    }
    return t;
  }
  /* ================= Scene 1: speed-accuracy positioning ================= */
  step("Open-vocabulary used to cost 20x the latency. YOLO-World keeps the accuracy and drops the tax.",
    "Zero-shot LVIS: accuracy vs speed, one V100, no TensorRT", function (g) {
      var pl = panel(g, 40, 112, 560, 360, { title: "Zero-shot LVIS - AP vs FPS" });
      var pr = panel(g, 620, 112, 300, 360, { title: "The takeaway" });
      S("line", { x1: 100, y1: 420, x2: 570, y2: 420, stroke: C.dim }, pl);
      S("line", { x1: 100, y1: 420, x2: 100, y2: 150, stroke: C.dim }, pl);
      TX(pl, 335, 448, "FPS (log scale)", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      TX(pl, 78, 285, "AP", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      [0.1, 1, 10, 100].forEach(function (f) {
        var x = 100 + (Math.log(f) / Math.LN10 + 1) / 3 * 460;
        TX(pl, x, 438, f >= 1 ? "" + f : "", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
      });
      function px(f) { return 100 + (Math.log(f) / Math.LN10 + 1) / 3 * 460; }
      function py(a) { return 420 - (a - 24) / 14 * 260; }
      var pts = [
        { n: "GLIP-T", f: 0.12, a: 26.0, c: C.dim, r: 7, lab: [12, -8, "start"] },
        { n: "Grounding DINO-T", f: 1.5, a: 27.4, c: C.dim, r: 7, lab: [12, -8, "start"] },
        { n: "DetCLIP-T", f: 2.3, a: 34.4, c: C.blue, r: 8, lab: [13, -10, "start"] },
        { n: "YOLO-World-S", f: 74.1, a: 26.2, c: C.teal, r: 7, lab: [-13, 4, "end"] },
        { n: "YOLO-World-L", f: 52.0, a: 35.4, c: C.teal, r: 10, lab: [0, -18, "middle"] }
      ];
      var dots = pts.map(function (p) {
        var cir = S("circle", { cx: px(p.f), cy: py(p.a), r: p.r, fill: p.c, opacity: 0 }, pl);
        var t = TX(pl, px(p.f) + p.lab[0], py(p.a) + p.lab[1], p.n,
          { "font-size": 12, "text-anchor": p.lab[2], fill: p.c === C.dim ? C.sub : p.c, opacity: 0 });
        var v = TX(pl, px(p.f), py(p.a) + 22, p.a.toFixed(1) + " AP",
          { "font-size": 11, fill: C.sub, "text-anchor": "middle", opacity: 0 });
        return { cir: cir, t: t, v: v, p: p };
      });
      var jump = sarr(pl, px(2.3) + 14, py(34.4) - 6, px(52.0) - 16, py(35.4) + 2, C.orange, 3);
      var jl = TX(pl, (px(2.3) + px(52.0)) / 2, py(35.4) - 26, "similar AP, 20x the speed",
        { "font-size": 13, "font-weight": 700, fill: C.orange, "text-anchor": "middle", opacity: 0 });
      TX(pr, 650, 180, "20x", { "font-size": 52, "font-weight": 800, fill: C.teal });
      TX(pr, 650, 212, "faster than DetCLIP-T", { "font-size": 15, fill: C.ink });
      TX(pr, 650, 260, "34.4 AP at 2.3 FPS", { "font-size": 14, fill: C.sub });
      TX(pr, 650, 284, "vs 35.4 AP at 52.0 FPS", { "font-size": 14, fill: C.ink });
      TX(pr, 650, 332, "and far fewer params:", { "font-size": 14, fill: C.sub });
      TX(pr, 650, 356, "YOLO-World 13M-48M params", { "font-size": 14, fill: C.ink });
      TX(pr, 650, 380, "DetCLIP-T 155M params", { "font-size": 14, fill: C.sub });
      TX(pr, 650, 428, "Speed comes from YOLOv8;", { "font-size": 13, fill: C.dim });
      TX(pr, 650, 448, "openness from text, not compute.", { "font-size": 13, fill: C.dim });
      return {
        update: function (e) {
          dots.forEach(function (d, i) {
            var k = clamp((e - 0.08 * i - 0.1) / 0.15, 0, 1);
            d.cir.setAttribute("opacity", k);
            d.cir.setAttribute("r", d.p.r * (0.4 + 0.6 * ease(k)));
            d.t.setAttribute("opacity", k);
            d.v.setAttribute("opacity", k > 0.99 ? 1 : 0);
          });
          var j = clamp((e - 0.62) / 0.25, 0, 1);
          jump.grow(j);
          jl.setAttribute("opacity", j > 0.9 ? 1 : 0);
        }
      };
    });

  /* ================= Scene 2: three detection paradigms ================= */
  step("The fix is structural: encode the words once, offline, and bake them into the weights.",
    "From fixed vocabularies to prompt-then-detect", function (g) {
      var cols = [
        { x: 40, t: "(a) Fixed vocabulary", col: C.dim },
        { x: 350, t: "(b) Online OVD", col: C.orange },
        { x: 660, t: "(c) Prompt-then-detect", col: C.teal }
      ];
      var rows = [
        ["Image", "Image + all texts", "Prompts (any nouns)"],
        ["Detector with 80\nfixed categories", "Large heavy encoder\nruns on EVERY frame", "Frozen CLIP encodes\nONCE, offline"],
        ["Boxes from COCO\n80 categories only", "Predict, but at\n0.12 FPS", "Embeddings baked into\nweights - no encoder"],
        ["Can't say 'skateboard'", "Right, but slow", "YOLOv8 speed: 52.0 FPS"]
      ];
      var panels = cols.map(function (c, i) {
        return panel(g, c.x, 112, 270, 360, { title: c.t, tcolor: c.col, stroke: i === 2 ? C.teal : C.line });
      });
      var cells = [];
      panels.forEach(function (p, i) {
        rows.forEach(function (r, j) {
          var y = 150 + j * 74;
          var cx = cols[i].x + 135;
          var t = TX(p, cx, y + 28, r[i].split("\n")[0],
            { "font-size": 14, fill: j === 3 ? cols[i].col : C.ink, "text-anchor": "middle", "font-weight": j === 3 ? 700 : 400 });
          var t2 = TX(p, cx, y + 48, r[i].split("\n")[1] || "",
            { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
          cells.push({ t: t, t2: t2, i: i, j: j });
          if (j < 2) {
            var ar = sarr(p, cx, y + 58, cx, y + 70, C.dim, 2);
            cells.push({ ar: ar, i: i, j: j });
          }
        });
      });
      var badge = TX(panels[2], cols[2].x + 135, 452, "words never touch the detector",
        { "font-size": 12, "font-style": "italic", fill: C.teal, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (e) {
          cells.forEach(function (c) {
            var k = clamp((e - 0.1 * c.i - 0.06 * c.j) / 0.18, 0, 1);
            if (c.ar) { c.ar.grow(k); return; }
            c.t.setAttribute("opacity", k);
            c.t2.setAttribute("opacity", k);
          });
          badge.setAttribute("opacity", clamp((e - 0.8) / 0.15, 0, 1));
        }
      };
    });

  /* ================= Scene 3: architecture ================= */
  step("Two streams meet in the PAN: image features flow down, words flow in from frozen CLIP.",
    "YOLO-World = YOLOv8 + frozen CLIP + RepVL-PAN", function (g) {
      var img = panel(g, 40, 262, 120, 96, { title: "Image" });
      S("rect", { x: 62, y: 300, width: 76, height: 42, rx: 4, fill: "#1c2733", stroke: C.blue }, img);
      S("circle", { cx: 84, cy: 314, r: 6, fill: C.orange }, img);
      var mnt = "M" + 66 + " " + 338 + " l20 -16 l14 10 l16 -18 l20 24 z";
      S("path", { d: mnt, fill: C.teal, opacity: 0.8 }, img);
      var bb = panel(g, 200, 262, 150, 96, { title: "Darknet backbone" });
      ["C3", "C4", "C5"].forEach(function (n, i) {
        S("rect", { x: 218 + i * 40, y: 302, width: 30, height: 40, rx: 3, fill: "#1c2733", stroke: C.line }, bb);
        TX(bb, 233 + i * 40, 356, n, { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      });
      var pan = panel(g, 390, 262, 180, 96, { title: "RepVL-PAN", tcolor: C.teal, stroke: C.teal });
      TX(pan, 480, 330, "P3  P4  P5", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
      TX(pan, 480, 350, "text x image fusion", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      var hd = panel(g, 610, 262, 130, 96, { title: "Decoupled head" });
      TX(hd, 675, 332, "boxes +", { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
      TX(hd, 675, 352, "embeddings", { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
      var out = panel(g, 780, 262, 140, 96, { title: "Detections" });
      S("rect", { x: 800, y: 300, width: 44, height: 34, rx: 3, fill: "none", stroke: C.teal, "stroke-width": 2 }, out);
      TX(out, 822, 292, "cat", { "font-size": 13, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      S("rect", { x: 856, y: 312, width: 40, height: 30, rx: 3, fill: "none", stroke: C.orange, "stroke-width": 2 }, out);
      TX(out, 876, 304, "skate", { "font-size": 13, fill: C.orange, "text-anchor": "middle", "font-weight": 700 });
      var prm = panel(g, 40, 120, 250, 64, { title: "" });
      TX(prm, 165, 148, "Prompts:  cat, skateboard, ...", { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
      TX(prm, 165, 170, "any nouns, defined by the user", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      var clip = panel(g, 330, 120, 250, 64, { title: "", stroke: C.blue });
      TX(clip, 455, 148, "Frozen CLIP text encoder", { "font-size": 14, fill: C.blue, "text-anchor": "middle", "font-weight": 700 });
      TX(clip, 455, 170, "encodes ONCE, then is deleted", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      var w = panel(g, 660, 120, 130, 64, { title: "" });
      TX(w, 725, 148, "W", { "font-size": 20, fill: C.ink, "text-anchor": "middle", "font-weight": 800 });
      TX(w, 725, 170, "one vector per noun", { "font-size": 11.5, fill: C.sub, "text-anchor": "middle" });
      var a1 = sarr(g, 160, 310, 198, 310, C.dim, 2.5);
      var a2 = sarr(g, 350, 310, 388, 310, C.dim, 2.5);
      var a3 = sarr(g, 570, 310, 608, 310, C.dim, 2.5);
      var a4 = sarr(g, 740, 310, 778, 310, C.dim, 2.5);
      var a5 = sarr(g, 290, 152, 328, 152, C.blue, 2.5);
      var a6 = sarr(g, 580, 152, 658, 152, C.blue, 2.5);
      var a7 = sarr(g, 725, 184, 540, 260, C.blue, 2.5);
      var ti = sarr(g, 440, 210, 440, 258, C.teal, 2);
      var it = sarr(g, 520, 258, 520, 210, C.orange, 2);
      TX(g, 428, 240, "T to I", { "font-size": 12, fill: C.teal, "text-anchor": "end" });
      TX(g, 532, 240, "I to T", { "font-size": 12, fill: C.orange, "text-anchor": "start" });
      TX(g, 480, 420, "everything else is standard YOLOv8 - backbone, PAN scales, decoupled head", { "font-size": 13.5, fill: C.dim, "text-anchor": "middle" });
      return {
        update: function (e) {
          a1.grow(clamp(e / 0.15, 0, 1));
          a5.grow(clamp((e - 0.15) / 0.15, 0, 1));
          a6.grow(clamp((e - 0.3) / 0.1, 0, 1));
          a7.grow(clamp((e - 0.4) / 0.2, 0, 1));
          a2.grow(clamp((e - 0.5) / 0.12, 0, 1));
          a3.grow(clamp((e - 0.62) / 0.12, 0, 1));
          ti.grow(clamp((e - 0.72) / 0.1, 0, 1));
          it.grow(clamp((e - 0.78) / 0.1, 0, 1));
          a4.grow(clamp((e - 0.85) / 0.12, 0, 1));
        }
      };
    });  /* ================= Scene 4: RepVL-PAN blocks ================= */
  step("Two cheap blocks do the cross-modal work: words steer pixels, pixels ground words.",
    "RepVL-PAN: T-CSPLayer (T to I) + I-Pooling Attention (I to T)", function (g) {
      var lp = panel(g, 40, 112, 430, 360, { title: "T to I:  Text-guided CSPLayer", tcolor: C.teal });
      TX(lp, 255, 160, "every image location vs every word", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle" });
      var grid = [];
      for (var r = 0; r < 5; r++) for (var c = 0; c < 5; c++) {
        grid.push(S("rect", { x: 120 + c * 34, y: 180 + r * 34, width: 30, height: 30, rx: 3,
          fill: "#1c2733", stroke: C.line }, lp));
      }
      var hot = [6, 7, 8, 11, 12, 13, 16, 17, 18];
      TX(lp, 320, 250, "best-word", { "font-size": 13, fill: C.sub });
      TX(lp, 320, 268, "response per", { "font-size": 13, fill: C.sub });
      TX(lp, 320, 286, "location:", { "font-size": 13, fill: C.sub });
      TX(lp, 320, 310, "max, then", { "font-size": 13, fill: C.sub });
      TX(lp, 320, 328, "sigmoid,", { "font-size": 13, fill: C.sub });
      TX(lp, 320, 346, "then re-weight", { "font-size": 13, fill: C.sub });
      var eq1 = eqLine(lp, 60, 410, [
        { t: "score(loc) = " }, { t: "δ", m: "sub" }, { t: "( max" }, { t: "j", m: "sub" },
        { t: " feature·word" }, { t: "j", m: "sub" }, { t: " )" }
      ], { "font-size": 15 });
      TX(lp, 60, 438, "locations that look like vocabulary words get amplified", { "font-size": 12, fill: C.dim });
      var rp = panel(g, 500, 112, 420, 360, { title: "I to T:  Image-Pooling Attention", tcolor: C.orange });
      var levels = ["P3", "P4", "P5"];
      var pooled = [];
      levels.forEach(function (n, i) {
        var x = 530 + i * 70;
        TX(rp, x + 22, 178, n, { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
        for (var q = 0; q < 9; q++) {
          pooled.push(S("rect", { x: x + (q % 3) * 15, y: 188 + Math.floor(q / 3) * 15, width: 13, height: 13, rx: 2,
            fill: "#1c2733", stroke: C.line }, rp));
        }
      });
      TX(rp, 700, 264, "max-pool each", { "font-size": 12.5, fill: C.sub });
      TX(rp, 700, 280, "level to 3x3", { "font-size": 12.5, fill: C.sub });
      var mha = panel(g, 800, 168, 90, 76, { title: "", stroke: C.orange });
      TX(mha, 845, 200, "MHA", { "font-size": 16, fill: C.orange, "text-anchor": "middle", "font-weight": 700 });
      TX(mha, 845, 222, "1 layer", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      var apool = sarr(rp, 730, 206, 798, 206, C.dim, 2);
      TX(rp, 530, 280, "27 tokens total", { "font-size": 14, fill: C.ink, "font-weight": 700 });
      TX(rp, 530, 302, "vs full attention over every pixel -", { "font-size": 12.5, fill: C.sub });
      TX(rp, 530, 320, "so 'dog' learns whether a dog is really there", { "font-size": 12.5, fill: C.sub });
      var wout = panel(g, 530, 344, 160, 56, { title: "", stroke: C.blue });
      TX(wout, 610, 370, "W '", { "font-size": 18, fill: C.blue, "text-anchor": "middle", "font-weight": 800 });
      TX(wout, 610, 390, "image-aware words", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      var aw = sarr(rp, 845, 244, 845, 372, C.orange, 2);
      var aw2 = sarr(rp, 845, 372, 692, 372, C.orange, 2);
      var note = TX(rp, 530, 448, "both blocks together: +1.1 AP over the plain YOLOv8 PAN", { "font-size": 12.5, fill: C.dim });
      return {
        update: function (e) {
          grid.forEach(function (rc, i) {
            var k = hot.indexOf(i) >= 0 ? clamp((e - 0.15 - (i % 5) * 0.05) / 0.2, 0, 1) : 0;
            rc.setAttribute("fill", k > 0.5 ? "#1d6b57" : "#1c2733");
            rc.setAttribute("stroke", k > 0.5 ? C.teal : C.line);
          });
          apool.grow(clamp((e - 0.35) / 0.2, 0, 1));
          pooled.forEach(function (rc, i) {
            var k = clamp((e - 0.4 - i * 0.008) / 0.15, 0, 1);
            rc.setAttribute("fill", k > 0.5 ? "#6e4a12" : "#1c2733");
          });
          aw.grow(clamp((e - 0.65) / 0.15, 0, 1));
          aw2.grow(clamp((e - 0.8) / 0.15, 0, 1));
        }
      };
    });

  /* ================= Scene 5: contrastive matching ================= */
  step("Detection becomes retrieval: each box simply picks the word it matches best.",
    "Contrastive matching, then NMS at threshold 0.5", function (g) {
      var lp = panel(g, 40, 112, 300, 300, { title: "Image" });
      S("rect", { x: 60, y: 160, width: 260, height: 170, rx: 6, fill: "#131a22", stroke: C.line }, lp);
      var b1 = S("rect", { x: 80, y: 185, width: 90, height: 60, rx: 3, fill: "none", stroke: C.teal, "stroke-width": 2.5 }, lp);
      var b2 = S("rect", { x: 210, y: 250, width: 80, height: 55, rx: 3, fill: "none", stroke: C.orange, "stroke-width": 2.5 }, lp);
      TX(lp, 125, 178, "box 1 -> e1", { "font-size": 12.5, fill: C.teal, "text-anchor": "middle" });
      TX(lp, 250, 330, "box 2 -> e2", { "font-size": 12.5, fill: C.orange, "text-anchor": "middle" });
      var eq = eqLine(g, 40, 452, [
        { t: "s" }, { t: "k,j", m: "sub" }, { t: " = α · L2Norm(e" },
        { t: "k", m: "sub" }, { t: ") · L2Norm(w" }, { t: "j", m: "sub" }, { t: ") + " }, { t: "β" }
      ], { "font-size": 16 });
      TX(g, 620, 452, "each box takes its argmax word", { "font-size": 13.5, fill: C.sub });
      var rp = panel(g, 620, 112, 300, 300, { title: "Offline vocabulary W" });
      var words = ["cat", "skateboard", "traffic light", "dog"];
      var wrects = words.map(function (wd, i) {
        var y = 156 + i * 58;
        var rc = S("rect", { x: 645, y: y, width: 250, height: 44, rx: 8, fill: "#1c2733", stroke: C.line }, rp);
        TX(rp, 665, y + 28, wd, { "font-size": 16, fill: C.ink, "font-weight": 700 });
        return rc;
      });
      var l1 = sarr(g, 170, 215, 643, 178, C.teal, 2.5);
      var l2 = sarr(g, 290, 277, 643, 236, C.orange, 2.5);
      var d1 = sarr(g, 170, 215, 643, 352, C.dim, 1.5);
      var d2 = sarr(g, 290, 277, 643, 294, C.dim, 1.5);
      var lab1 = TX(g, 470, 180, "best: cat", { "font-size": 13, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      var lab2 = TX(g, 470, 312, "best: skateboard", { "font-size": 13, fill: C.orange, "text-anchor": "middle", opacity: 0 });
      var note = TX(g, 480, 452, "add a word = add a row", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (e) {
          var k1 = clamp(e / 0.3, 0, 1);
          l1.grow(k1);
          d1.grow(k1);
          d1.g.setAttribute("opacity", 0.35);
          var k2 = clamp((e - 0.25) / 0.3, 0, 1);
          l2.grow(k2);
          d2.grow(k2);
          d2.g.setAttribute("opacity", 0.35);
          lab1.setAttribute("opacity", k1 > 0.95 ? 1 : 0);
          lab2.setAttribute("opacity", k2 > 0.95 ? 1 : 0);
          wrects[0].setAttribute("stroke", k1 > 0.95 ? C.teal : C.line);
          wrects[1].setAttribute("stroke", k2 > 0.95 ? C.orange : C.line);
          note.setAttribute("opacity", clamp((e - 0.7) / 0.2, 0, 1));
        }
      };
    });

  /* ================= Scene 6: headline results ================= */
  step("The headline: open-vocabulary accuracy at real-time speed, on LVIS it never trained on.",
    "Zero-shot LVIS - 1203 categories, none seen in training", function (g) {
      var pl = panel(g, 40, 112, 560, 360, { title: "Zero-shot LVIS AP (Fixed AP)" });
      var bars = [
        { n: "GLIP-T", v: 26.0, f: "0.12 FPS", c: C.dim },
        { n: "Grounding DINO-T", v: 27.4, f: "1.5 FPS", c: C.dim },
        { n: "DetCLIP-T", v: 34.4, f: "2.3 FPS", c: C.blue },
        { n: "YOLO-World-L", v: 35.4, f: "52.0 FPS", c: C.teal }
      ];
      var base = 420, scale = 7.5;
      bars.forEach(function (b, i) {
        var x = 90 + i * 130;
        b.rect = S("rect", { x: x, y: base, width: 84, height: 0, rx: 4, fill: b.c }, pl);
        b.vl = TX(pl, x + 42, base - 10, b.v.toFixed(1), { "font-size": 16, "font-weight": 800, fill: b.c, "text-anchor": "middle", opacity: 0 });
        TX(pl, x + 42, base + 24, b.n, { "font-size": 12.5, fill: b.c === C.dim ? C.sub : b.c, "text-anchor": "middle" });
        TX(pl, x + 42, base + 44, b.f, { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
      });
      S("line", { x1: 70, y1: base, x2: 580, y2: base, stroke: C.dim }, pl);
      var pr = panel(g, 620, 112, 300, 360, { title: "Why it matters" });
      var rows = [
        ["35.4 AP", "beats every faster-or-equal method"],
        ["52.0 FPS", "on one V100, no TensorRT"],
        ["13M", "params for YOLO-World-S at 74.1 FPS"],
        ["821k", "pairs auto-labeled from 246k images"]
      ];
      rows.forEach(function (rw, i) {
        TX(pr, 645, 176 + i * 74, rw[0], { "font-size": 22, "font-weight": 800, fill: C.teal });
        TX(pr, 645, 198 + i * 74, rw[1], { "font-size": 12.5, fill: C.sub });
      });
      return {
        update: function (e) {
          bars.forEach(function (b, i) {
            var k = clamp((e - 0.08 * i) / 0.35, 0, 1);
            var h = b.v * scale * ease(k);
            b.rect.setAttribute("height", h);
            b.rect.setAttribute("y", base - h);
            b.vl.setAttribute("y", base - h - 10);
            b.vl.setAttribute("opacity", k > 0.9 ? 1 : 0);
          });
        }
      };
    });function mount(el) {
    var DUR = 2600, HOLD = 500;
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 52, "YOLO-World: Real-Time Open-Vocabulary Object Detection", { "font-size": 27, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 82, "Cheng, Song, Ge, Liu, Wang & Shan - Tencent · CVPR 2024 · frozen CLIP words baked into YOLOv8 weights", { "font-size": 14, fill: C.sub });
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
