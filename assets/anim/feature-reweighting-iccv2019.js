/* Feature Reweighting (arXiv 1812.01866, ICCV 2019) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/feature-reweighting-iccv2019.js"></script>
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
  function box(parent, x, y, w, h, color, label, fs) {
    var r = S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#141b23", stroke: color, "stroke-width": 1.6 }, parent);
    if (label) TX(parent, x + w / 2, y + h / 2 + (fs || 15) * 0.35, label,
      { "font-size": fs || 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
    return r;
  }
  function arrow(parent, x1, y1, x2, y2, color) {
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": 1.8 }, parent);
    var ang = Math.atan2(y2 - y1, x2 - x1), a1 = ang + 2.6, a2 = ang - 2.6;
    S("line", { x1: x2, y1: y2, x2: x2 + 8 * Math.cos(a1), y2: y2 + 8 * Math.sin(a1), stroke: color || C.dim, "stroke-width": 1.8 }, parent);
    S("line", { x1: x2, y1: y2, x2: x2 + 8 * Math.cos(a2), y2: y2 + 8 * Math.sin(a2), stroke: color || C.dim, "stroke-width": 1.8 }, parent);
  }

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", violet: "#c084fc"
  };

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
  /* ============ scene 1 — the few-shot detection problem ============ */
  step("Base classes are richly annotated; novel classes get only k boxes each (k = 1…10). The detector must still find them.",
    "PASCAL VOC: 15 base + 5 novel classes per split · COCO: 60 base + 20 novel · no full retraining allowed",
    function (g) {
      TX(g, 60, 122, "The problem: detect new classes from a handful of boxes", { "font-size": 19, fill: C.ink, "font-weight": 800 });
      var lg = S("g", {}, g);
      box(lg, 60, 142, 330, 230, C.blue, "", 15);
      TX(lg, 225, 170, "BASE classes — abundant", { "font-size": 16, fill: C.blue, "text-anchor": "middle", "font-weight": 800 });
      TX(lg, 225, 192, "15 classes · hundreds of boxes each", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      var i, mx = [84, 194, 304], my = [212, 212, 212];
      for (i = 0; i < 3; i++) {
        S("rect", { x: mx[i], y: my[i], width: 96, height: 68, rx: 4, fill: "#101720", stroke: C.line, "stroke-width": 1.4 }, lg);
        S("rect", { x: mx[i] + 10, y: my[i] + 12, width: 30, height: 22, fill: "none", stroke: C.teal, "stroke-width": 1.6 }, lg);
        S("rect", { x: mx[i] + 48, y: my[i] + 26, width: 36, height: 28, fill: "none", stroke: C.teal, "stroke-width": 1.6 }, lg);
        S("rect", { x: mx[i] + 16, y: my[i] + 42, width: 24, height: 18, fill: "none", stroke: C.teal, "stroke-width": 1.6 }, lg);
      }
      TX(lg, 225, 312, "enough data to learn generic features", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      var rg = S("g", {}, g);
      box(rg, 570, 142, 330, 230, C.orange, "", 15);
      TX(rg, 735, 170, "NOVEL classes — scarce", { "font-size": 16, fill: C.orange, "text-anchor": "middle", "font-weight": 800 });
      TX(rg, 735, 192, "5 classes · only k boxes each", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      S("rect", { x: 617, y: 212, width: 96, height: 68, rx: 4, fill: "#101720", stroke: C.line, "stroke-width": 1.4 }, rg);
      S("rect", { x: 630, y: 226, width: 34, height: 26, fill: "none", stroke: C.red, "stroke-width": 1.8 }, rg);
      S("rect", { x: 733, y: 212, width: 96, height: 68, rx: 4, fill: "#101720", stroke: C.line, "stroke-width": 1.4 }, rg);
      S("rect", { x: 762, y: 238, width: 40, height: 24, fill: "none", stroke: C.red, "stroke-width": 1.8 }, rg);
      S("rect", { x: 849, y: 212, width: 30, height: 68, rx: 4, fill: "#101720", stroke: C.line, "stroke-width": 1.4 }, rg);
      TX(rg, 735, 312, "k = 1, 2, 3, 5 or 10 annotated boxes", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      var mid = S("g", {}, g);
      arrow(mid, 402, 250, 556, 250, C.teal);
      TX(mid, 479, 236, "learn to adapt", { "font-size": 14, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      TX(mid, 479, 274, "from k boxes", { "font-size": 14, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 60, 402, "A plain fine-tuned YOLO needs thousands of iterations and still lags — retraining from k boxes is hopeless.",
        { "font-size": 14, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 240, c: C.blue, label: "base classes (VOC)" },
        { x: 480, c: C.orange, label: "novel classes (VOC)" },
        { x: 720, c: C.teal, label: "novel boxes per class (max)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          lg.setAttribute("opacity", clamp(e * 3, 0, 1));
          rg.setAttribute("opacity", clamp(e * 3 - 1, 0, 1));
          mid.setAttribute("opacity", clamp(e * 3 - 2, 0, 1));
          ctr.set(["15", "5", "10"]);
        }
      };
    });

  /* ============ scene 2 — one backbone, three modules ============ */
  step("One shared backbone D extracts meta features F; a light reweighting module M turns each support image + mask into a class vector w; the product F ⊗ w feeds the YOLOv2 head P.",
    "D = DarkNet-19 (features at layer 21) · M outputs a 1024-d vector · modulation is a 1×1 depth-wise conv · P regresses objectness, boxes, class scores",
    function (g) {
      TX(g, 60, 122, "Architecture: three modules, one shared backbone", { "font-size": 19, fill: C.ink, "font-weight": 800 });
      var q = S("rect", { x: 66, y: 160, width: 100, height: 76, rx: 6, fill: "#101720", stroke: C.blue, "stroke-width": 1.6 }, g);
      TX(g, 116, 200, "query I", { "font-size": 14, fill: C.blue, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 116, 218, "test image", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      var sup = S("rect", { x: 66, y: 300, width: 100, height: 76, rx: 6, fill: "#101720", stroke: C.orange, "stroke-width": 1.6 }, g);
      TX(g, 116, 332, "support", { "font-size": 14, fill: C.orange, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 116, 350, "image + mask", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      TX(g, 116, 366, "(1 inside box)", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      arrow(g, 170, 198, 218, 198, C.blue);
      arrow(g, 170, 338, 218, 338, C.orange);
      var db = box(g, 222, 160, 176, 76, C.blue, "", 15);
      TX(g, 310, 190, "D · DarkNet-19", { "font-size": 16, fill: C.ink, "text-anchor": "middle", "font-weight": 800 });
      TX(g, 310, 212, "meta features at layer 21", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      var mb = box(g, 222, 300, 176, 76, C.orange, "", 15);
      TX(g, 310, 330, "M · reweighting CNN", { "font-size": 13, fill: C.ink, "text-anchor": "middle", "font-weight": 800 });
      TX(g, 310, 352, "light, learned fast", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      arrow(g, 402, 198, 452, 198, C.blue);
      arrow(g, 402, 338, 452, 338, C.orange);
      var fnode = box(g, 456, 172, 92, 52, C.blue, "F", 20);
      var wnode = box(g, 456, 312, 92, 52, C.orange, "wᵢ", 20);
      TX(g, 502, 384, "1024-d", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      arrow(g, 552, 198, 600, 252, C.blue);
      arrow(g, 552, 338, 600, 288, C.orange);
      var prod = S("g", {}, g);
      S("circle", { cx: 622, cy: 270, r: 22, fill: "#141b23", stroke: C.teal, "stroke-width": 1.8 }, prod);
      TX(prod, 622, 277, "⊗", { "font-size": 20, fill: C.teal, "text-anchor": "middle", "font-weight": 800 });
      arrow(prod, 646, 270, 692, 270, C.teal);
      var fnode2 = box(g, 696, 244, 108, 52, C.teal, "Fᵢ", 20);
      TX(g, 750, 316, "class-specific", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      TX(g, 750, 332, "feature map", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      arrow(g, 808, 270, 842, 270, C.teal);
      var pb = box(g, 846, 214, 96, 112, C.violet, "", 15);
      TX(g, 894, 244, "P", { "font-size": 20, fill: C.ink, "text-anchor": "middle", "font-weight": 800 });
      TX(g, 894, 266, "YOLOv2", { "font-size": 13, fill: C.violet, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 894, 286, "head", { "font-size": 13, fill: C.violet, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 894, 308, "o, x,y,h,w, c", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
      TX(g, 60, 410, "Backbone cost is paid once; each novel class only needs one channel-wise product — N classes stay cheap.",
        { "font-size": 14, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 240, c: C.blue, label: "backbone layer for F" },
        { x: 480, c: C.orange, label: "reweighting vector dim" },
        { x: 720, c: C.teal, label: "cost per class" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          q.setAttribute("opacity", clamp(e * 5, 0, 1));
          sup.setAttribute("opacity", clamp(e * 5 - 1, 0, 1));
          db.setAttribute("opacity", clamp(e * 5 - 1, 0, 1));
          mb.setAttribute("opacity", clamp(e * 5 - 2, 0, 1));
          fnode.setAttribute("opacity", clamp(e * 5 - 2, 0, 1));
          wnode.setAttribute("opacity", clamp(e * 5 - 3, 0, 1));
          prod.setAttribute("opacity", clamp(e * 5 - 3, 0, 1));
          fnode2.setAttribute("opacity", clamp(e * 5 - 4, 0, 1));
          pb.setAttribute("opacity", clamp(e * 5 - 4, 0, 1));
          ctr.set(["21", "1024", "≈ free"]);
        }
      };
    });

  /* ============ scene 3 — softmax calibration kills duplicates ============ */
  step("Binary per-class scores let one region fire twice (train AND bus). Calibrating scores with a softmax over the N classes makes them compete; cross-entropy then suppresses the wrong class.",
    "NMS cannot remove cross-class duplicates · Eq. (3): L_c = −log softmax(c)_trueclass · objectness loss computed only on positives",
    function (g) {
      TX(g, 60, 122, "Why raw scores fail — and what calibration fixes", { "font-size": 19, fill: C.ink, "font-weight": 800 });
      var L = S("g", {}, g);
      TX(L, 250, 156, "before: binary cross-entropy", { "font-size": 15, fill: C.red, "text-anchor": "middle", "font-weight": 700 });
      var barsL = [];
      var rawL = [["bus", 0.9], ["train", 0.8], ["car", 0.1]];
      for (var i = 0; i < 3; i++) {
        var y = 176 + i * 44;
        TX(L, 80, y + 16, rawL[i][0], { "font-size": 14, fill: C.sub });
        barsL.push(S("rect", { x: 140, y: y, width: 0, height: 24, rx: 4, fill: i < 2 ? C.red : C.dim }, L));
        TX(L, 400, y + 16, rawL[i][1].toFixed(1), { "font-size": 13, fill: C.dim });
      }
      TX(L, 250, 330, "one region → two detections", { "font-size": 14, fill: C.red, "text-anchor": "middle", "font-weight": 700 });
      TX(L, 250, 352, "NMS keeps both (different classes)", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      var R = S("g", {}, g);
      TX(R, 710, 156, "after: softmax over classes", { "font-size": 15, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      var barsR = [];
      var rawR = [["bus", 0.52], ["train", 0.45], ["car", 0.03]];
      for (var j = 0; j < 3; j++) {
        var y2 = 176 + j * 44;
        TX(R, 540, y2 + 16, rawR[j][0], { "font-size": 14, fill: C.sub });
        barsR.push(S("rect", { x: 600, y: y2, width: 0, height: 24, rx: 4, fill: j === 0 ? C.teal : C.dim }, R));
        TX(R, 860, y2 + 16, rawR[j][1].toFixed(2), { "font-size": 13, fill: C.dim });
      }
      TX(R, 710, 330, "scores sum to 1 → classes compete", { "font-size": 14, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      TX(R, 710, 352, "wrong class suppressed automatically", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      var eq = S("g", {}, g);
      TX(eq, 480, 396, "L_c = cross-entropy( softmax(c), 1{true class} )    — the calibrated score of the true class rises when duplicates fall",
        { "font-size": 14, fill: C.orange, "text-anchor": "middle", "font-weight": 700 });
      return {
        update: function (t) {
          var e = ease(clamp(t * 2, 0, 1));
          barsL.forEach(function (b, k) { b.setAttribute("width", 260 * rawL[k][1] * e); });
          L.setAttribute("opacity", clamp(t * 3, 0, 1));
          var e2 = ease(clamp(t * 2 - 0.6, 0, 1));
          barsR.forEach(function (b, k) { b.setAttribute("width", 260 * rawR[k][1] * e2); });
          R.setAttribute("opacity", clamp(t * 3 - 1, 0, 1));
          eq.setAttribute("opacity", clamp(t * 3 - 2, 0, 1));
        }
      };
    });  /* ============ scene 4 — episodic two-phase training ============ */
  step("Phase 1 reorganizes abundant base annotations into episodes (support + query) and trains D, M and P jointly with the calibrated detection loss. Phase 2 fine-tunes on k boxes per class, novel and base balanced.",
    "Every gradient step in phase 1 is already a miniature few-shot task · objectness loss only on positives · novel + base samples balanced with k boxes each",
    function (g) {
      TX(g, 60, 122, "Training: episodes on base classes, then a short few-shot fine-tune", { "font-size": 19, fill: C.ink, "font-weight": 800 });
      var p1 = S("g", {}, g);
      box(p1, 60, 146, 380, 230, C.blue, "", 15);
      TX(p1, 250, 172, "Phase 1 — base-class episodes", { "font-size": 16, fill: C.blue, "text-anchor": "middle", "font-weight": 800 });
      TX(p1, 84, 200, "S_j: support, 1 masked image / class", { "font-size": 13, fill: C.sub });
      S("rect", { x: 84, y: 210, width: 52, height: 40, rx: 4, fill: "#101720", stroke: C.line, "stroke-width": 1.4 }, p1);
      S("rect", { x: 92, y: 218, width: 20, height: 14, fill: "none", stroke: C.teal, "stroke-width": 1.5 }, p1);
      S("rect", { x: 146, y: 210, width: 52, height: 40, rx: 4, fill: "#101720", stroke: C.line, "stroke-width": 1.4 }, p1);
      S("rect", { x: 160, y: 222, width: 22, height: 16, fill: "none", stroke: C.teal, "stroke-width": 1.5 }, p1);
      TX(p1, 212, 236, "+  Q_j: query image", { "font-size": 13, fill: C.sub });
      S("rect", { x: 352, y: 210, width: 52, height: 40, rx: 4, fill: "#101720", stroke: C.line, "stroke-width": 1.4 }, p1);
      TX(p1, 84, 280, "joint loss on D, M, P:", { "font-size": 13, fill: C.sub });
      TX(p1, 84, 302, "L_det = L_c + L_bbx + L_obj", { "font-size": 15, fill: C.orange, "font-weight": 700 });
      TX(p1, 84, 330, "each step = a miniature few-shot task,", { "font-size": 13, fill: C.dim });
      TX(p1, 84, 348, "so M learns useful vectors from the start", { "font-size": 13, fill: C.dim });
      arrow(g, 446, 260, 506, 260, C.teal);
      var p2 = S("g", {}, g);
      box(p2, 510, 146, 390, 230, C.orange, "", 15);
      TX(p2, 705, 172, "Phase 2 — few-shot fine-tune", { "font-size": 16, fill: C.orange, "text-anchor": "middle", "font-weight": 800 });
      TX(p2, 534, 204, "novel classes: k boxes each (k = 1…10)", { "font-size": 14, fill: C.sub });
      TX(p2, 534, 228, "base classes: k boxes each too", { "font-size": 14, fill: C.sub });
      TX(p2, 534, 252, "→ novel / base samples stay balanced", { "font-size": 14, fill: C.dim });
      TX(p2, 534, 288, "short and targeted: converges in", { "font-size": 14, fill: C.dim });
      TX(p2, 534, 314, "1,200 iterations", { "font-size": 18, fill: C.teal, "font-weight": 800 });
      TX(p2, 534, 342, "vs 25,000 for full fine-tuning baselines", { "font-size": 13, fill: C.dim });
      TX(g, 60, 402, "Joint training of detector and reweighting module is what makes phase 1 work.",
        { "font-size": 14, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 240, c: C.blue, label: "training phases" },
        { x: 480, c: C.teal, label: "ours — iters to converge" },
        { x: 720, c: C.red, label: "YOLO-ft-full — iters" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          p1.setAttribute("opacity", clamp(e * 3, 0, 1));
          p2.setAttribute("opacity", clamp(e * 3 - 1.4, 0, 1));
          ctr.set(["2", "1,200", "25,000"]);
        }
      };
    });

  /* ============ scene 5 — headline results ============ */
  step("Ours beats every baseline on novel classes across VOC and COCO — and transfer — while base-class accuracy stays essentially unchanged.",
    "Table 1 (VOC 10-shot set 1) · Table 2 (COCO 10-shot AP) · COCO→PASCAL transfer mAP · Table 3 (VOC base mAP)",
    function (g) {
      TX(g, 60, 122, "Headline results: better on novel, no forgetting on base", { "font-size": 19, fill: C.ink, "font-weight": 800 });
      var leg = S("g", {}, g);
      S("rect", { x: 660, y: 138, width: 16, height: 16, rx: 3, fill: C.teal }, leg);
      TX(leg, 684, 151, "Ours", { "font-size": 14, fill: C.ink, "font-weight": 700 });
      S("rect", { x: 760, y: 138, width: 16, height: 16, rx: 3, fill: C.orange }, leg);
      TX(leg, 784, 151, "best baseline", { "font-size": 14, fill: C.sub });
      var groups = [
        { x: 150, title: "VOC 10-shot set 1", metric: "mAP", vs: "YOLO-ft-full", vals: [47.2, 38.6], fmt: [1, 1] },
        { x: 380, title: "COCO 10-shot", metric: "AP 0.5:0.95", vs: "YOLO-ft-full", vals: [5.6, 3.1], fmt: [1, 1] },
        { x: 610, title: "COCO → PASCAL", metric: "mAP", vs: "LSTD-YOLO-full", vals: [32.29, 28.95], fmt: [2, 2] },
        { x: 840, title: "VOC base classes", metric: "mAP", vs: "best baseline", vals: [69.7, 70.3], fmt: [1, 1] }
      ];
      var baseY = 420, maxH = 200, barW = 46, gap = 10;
      var bars = [], vls = [], i, j;
      for (i = 0; i < groups.length; i++) {
        var gr = groups[i], mx = Math.max(gr.vals[0], gr.vals[1]);
        TX(g, gr.x, 176, gr.title, { "font-size": 14, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
        TX(g, gr.x, 194, gr.metric, { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
        for (j = 0; j < 2; j++) {
          var bx = gr.x - barW - gap / 2 + j * (barW + gap);
          bars.push(S("rect", { x: bx, y: baseY, width: barW, height: 0, rx: 4,
            fill: j === 0 ? C.teal : C.orange, opacity: j === 0 ? 1 : 0.85 }, g));
          vls.push(TX(g, bx + barW / 2, baseY - 6, gr.vals[j].toFixed(gr.fmt[j]), {
            "font-size": 15, fill: j === 0 ? C.teal : C.sub, "text-anchor": "middle", "font-weight": 800
          }));
        }
        S("line", { x1: gr.x - 90, y1: baseY, x2: gr.x + 90, y2: baseY, stroke: C.line, "stroke-width": 1.4 }, g);
        TX(g, gr.x, 444, gr.vs, { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      }
      TX(g, 60, 474, "Base-class accuracy is nearly untouched (69.7 vs 70.3): adapting to novel classes does not make the model forget.",
        { "font-size": 14, fill: C.sub });
      return {
        update: function (t) {
          var e = ease(clamp(t * 1.6, 0, 1));
          bars.forEach(function (b, k) {
            var gi = Math.floor(k / 2), gr = groups[gi];
            var mx = Math.max(gr.vals[0], gr.vals[1]);
            var h = maxH * (gr.vals[k % 2] / mx) * e;
            b.setAttribute("height", h);
            b.setAttribute("y", baseY - h);
            vls[k].setAttribute("y", baseY - h - 6);
            vls[k].setAttribute("opacity", clamp(e * 2 - 1, 0, 1));
          });
        }
      };
    });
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
    TX(svg, 40, 54, "Few-Shot Detection via Feature Reweighting", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Kang et al., ICCV 2019 — one shared backbone, one reweighting vector per novel class", { "font-size": 17, fill: C.sub });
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