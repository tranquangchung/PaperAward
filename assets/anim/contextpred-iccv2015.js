(function () {
  var NS = "http://www.w3.org/2000/svg";
  var C = { bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0", purple: "#c084fc", grey: "#3d4956" };
  var DUR = 2600, HOLD = 500;

  function S(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function TX(parent, x, y, str, attrs) {
    var a = { x: x, y: y, fill: C.sub, "font-size": 16 };
    if (attrs) for (var k in attrs) a[k] = attrs[k];
    var e = S("text", a, parent);
    e.textContent = str;
    return e;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* Scene 1 — the setup: learn from unlabeled photos */
  step("An unlabeled photo is cut into patches; the network must learn from the cuts themselves.", "No labels, no annotations - just 1.3 million natural images", function (g) {
    var ph = S("g", { opacity: 0 }, g);
    S("rect", { x: 330, y: 130, width: 300, height: 200, rx: 8, fill: "#16324f", stroke: C.line }, ph);
    S("rect", { x: 330, y: 250, width: 300, height: 80, rx: 8, fill: "#1d4032" }, ph);
    S("circle", { cx: 400, cy: 180, r: 22, fill: C.orange }, ph);
    S("rect", { x: 500, y: 210, width: 70, height: 44, rx: 6, fill: C.red }, ph);
    S("rect", { x: 508, y: 254, width: 54, height: 10, fill: "#803048" }, ph);
    var grid = S("g", { opacity: 0 }, g);
    for (var i = 1; i < 4; i++) {
      S("line", { x1: 330 + i * 75, y1: 130, x2: 330 + i * 75, y2: 330, stroke: C.teal, "stroke-width": 1.5, "stroke-dasharray": "5 5" }, grid);
      S("line", { x1: 330, y1: 130 + i * 50, x2: 630, y2: 130 + i * 50, stroke: C.teal, "stroke-width": 1.5, "stroke-dasharray": "5 5" }, grid);
    }
    var t1 = S("g", { opacity: 0 }, g);
    TX(t1, 480, 108, "One unlabeled image", { "text-anchor": "middle", "font-size": 18, fill: C.ink, "font-weight": 700 });
    TX(t1, 480, 366, "cut into patches", { "text-anchor": "middle", "font-size": 16, fill: C.teal });
    var t2 = S("g", { opacity: 0 }, g);
    TX(t2, 150, 200, "1.3M images", { "font-size": 26, "font-weight": 800, fill: C.ink });
    TX(t2, 150, 228, "web corpus, unlabeled", { "font-size": 15, fill: C.sub });
    TX(t2, 150, 280, "0 labels", { "font-size": 26, "font-weight": 800, fill: C.teal });
    TX(t2, 150, 308, "no annotations at all", { "font-size": 15, fill: C.sub });
    var t3 = S("g", { opacity: 0 }, g);
    TX(t3, 700, 200, "Idea:", { "font-size": 20, "font-weight": 700, fill: C.ink });
    TX(t3, 700, 228, "make the image", { "font-size": 15, fill: C.sub });
    TX(t3, 700, 250, "test itself:", { "font-size": 15, fill: C.sub });
    TX(t3, 700, 272, "where does this", { "font-size": 15, fill: C.sub });
    TX(t3, 700, 294, "patch belong?", { "font-size": 15, fill: C.sub });
    return { update: function (t) {
      ph.setAttribute("opacity", ease(t * 3));
      grid.setAttribute("opacity", ease(t * 3 - 0.8));
      t1.setAttribute("opacity", ease(t * 3 - 1.2));
      t2.setAttribute("opacity", ease(t * 2 - 0.6));
      t3.setAttribute("opacity", ease(t * 2 - 1.1));
    } };
  });

  /* Scene 2 — the pretext task: 8 slots */
  step("Show two patches from the same image; predict which of 8 slots the second one occupies.", "8 relative slots: left, right, above, below and the four diagonals", function (g) {
    var cx = 250, cy = 250, s = 78;
    var slots = [[-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [0, 1], [1, 1]];
    var names = ["TL", "T", "TR", "L", "R", "BL", "B", "BR"];
    var frame = S("g", { opacity: 0 }, g);
    for (var i = 0; i < 8; i++) {
      var x = cx + slots[i][0] * s, y = cy + slots[i][1] * s;
      var hot = i === 0;
      S("rect", { x: x - s / 2 + 4, y: y - s / 2 + 4, width: s - 8, height: s - 8, rx: 6,
        fill: hot ? "#123c31" : "#141b22", stroke: hot ? C.teal : C.line, "stroke-width": hot ? 2.5 : 1 }, frame);
      TX(frame, x, y + 5, names[i], { "text-anchor": "middle", "font-size": 14, fill: hot ? C.teal : C.dim });
    }
    S("rect", { x: cx - s / 2 + 4, y: cy - s / 2 + 4, width: s - 8, height: s - 8, rx: 6, fill: "#2a3644", stroke: C.sub }, frame);
    TX(frame, cx, cy + 5, "p1", { "text-anchor": "middle", "font-size": 16, fill: C.ink, "font-weight": 700 });
    var arr = S("line", { x1: cx + 20, y1: cy - 20, x2: cx + s / 2 - 8, y2: cy - s / 2 + 8, stroke: C.teal, "stroke-width": 3, "marker-end": "url(#arrT)", opacity: 0 }, g);
    var bars = S("g", { opacity: 0 }, g);
    var probs = [0.52, 0.08, 0.06, 0.1, 0.07, 0.05, 0.06, 0.06];
    TX(bars, 520, 150, "softmax over 8 slots", { "font-size": 17, "font-weight": 700, fill: C.ink });
    for (var j = 0; j < 8; j++) {
      var by = 172 + j * 30;
      TX(bars, 520, by + 14, names[j], { "font-size": 13, fill: j === 0 ? C.teal : C.dim });
      S("rect", { x: 560, y: by, width: probs[j] * 420, height: 16, rx: 3, fill: j === 0 ? C.teal : C.grey }, bars);
      TX(bars, 560 + probs[j] * 420 + 8, by + 14, (probs[j] * 100).toFixed(0) + "%", { "font-size": 12, fill: j === 0 ? C.teal : C.sub });
    }
    var t = S("g", { opacity: 0 }, g);
    TX(t, 250, 420, "chance = 12.5%", { "text-anchor": "middle", "font-size": 16, fill: C.sub });
    TX(t, 250, 448, "learned accuracy: 38.4%", { "text-anchor": "middle", "font-size": 18, "font-weight": 700, fill: C.teal });
    TX(t, 250, 474, "(humans score about the same)", { "text-anchor": "middle", "font-size": 14, fill: C.dim });
    return { update: function (tt) {
      frame.setAttribute("opacity", ease(tt * 3));
      arr.setAttribute("opacity", ease(tt * 2.5 - 0.9));
      bars.setAttribute("opacity", ease(tt * 2 - 0.7));
      t.setAttribute("opacity", ease(tt * 2 - 1.3));
    } };
  });
  /* Scene 3 — the chromatic-aberration leak */
  step("A camera artifact leaked the answer: lens fringing tinted one border more than the others.", "Fix: project colors off the aberration direction, or drop border colors entirely", function (g) {
    var img = S("g", { opacity: 0 }, g);
    S("rect", { x: 90, y: 150, width: 240, height: 160, rx: 8, fill: "#182430", stroke: C.line }, img);
    S("rect", { x: 90, y: 150, width: 16, height: 160, rx: 8, fill: "#5a2333" }, img);
    S("rect", { x: 314, y: 150, width: 16, height: 160, rx: 8, fill: "#1e3a5c" }, img);
    S("circle", { cx: 210, cy: 225, r: 34, fill: "#233240", stroke: C.sub }, img);
    TX(img, 210, 340, "left border: reddish fringe", { "text-anchor": "middle", "font-size": 14, fill: C.red });
    TX(img, 210, 362, "right border: bluish fringe", { "text-anchor": "middle", "font-size": 14, fill: C.blue });
    var leak = S("g", { opacity: 0 }, g);
    TX(leak, 210, 130, "colors alone reveal the slot!", { "text-anchor": "middle", "font-size": 17, "font-weight": 700, fill: C.red });
    var eq = S("g", { opacity: 0 }, g);
    TX(eq, 90, 420, "fix:  B = I - a\u1d40a / (a a\u1d40),   a = [-1, 2, -1]", { "font-size": 17, "font-family": "Georgia, serif", fill: C.ink });
    var bars = S("g", { opacity: 0 }, g);
    var rows = [["no correction", 0.255, C.red], ["chance", 0.371, C.grey], ["after projection", 0.321, C.teal]];
    TX(bars, 470, 150, "RMSE of color-only slot guess", { "font-size": 16, "font-weight": 700, fill: C.ink });
    TX(bars, 470, 172, "(top 10% most predictable images)", { "font-size": 13, fill: C.dim });
    for (var i = 0; i < 3; i++) {
      var y = 196 + i * 56;
      TX(bars, 470, y + 16, rows[i][0], { "font-size": 14, fill: C.sub });
      S("rect", { x: 470, y: y + 24, width: rows[i][1] / 0.4 * 330, height: 18, rx: 4, fill: rows[i][2] }, bars);
      TX(bars, 470 + rows[i][1] / 0.4 * 330 + 10, y + 39, rows[i][1].toFixed(3), { "font-size": 15, "font-weight": 700, fill: rows[i][2] });
    }
    var note = S("g", { opacity: 0 }, g);
    TX(note, 470, 400, "0.255 = leak (too good). After the fix,", { "font-size": 14, fill: C.sub });
    TX(note, 470, 422, "the network must actually understand the scene.", { "font-size": 14, fill: C.sub });
    return { update: function (t) {
      img.setAttribute("opacity", ease(t * 3));
      leak.setAttribute("opacity", ease(t * 2.5 - 0.8));
      bars.setAttribute("opacity", ease(t * 2 - 0.6));
      eq.setAttribute("opacity", ease(t * 2 - 1.1));
      note.setAttribute("opacity", ease(t * 2 - 1.4));
    } };
  });

  /* Scene 4 — architecture and training */
  step("Two tied AlexNet stacks score the 8 slots; cross-entropy trains them on 1.3M images.", "4 weeks on 4 K40 GPUs; momentum 0.999; batchnorm without gain/bias", function (g) {
    var p1 = S("g", { opacity: 0 }, g);
    S("rect", { x: 70, y: 170, width: 110, height: 92, rx: 8, fill: "#16324f", stroke: C.line }, p1);
    TX(p1, 125, 222, "p1", { "text-anchor": "middle", "font-size": 20, "font-weight": 700, fill: C.ink });
    var p2 = S("g", { opacity: 0 }, g);
    S("rect", { x: 70, y: 300, width: 110, height: 92, rx: 8, fill: "#1d4032", stroke: C.line }, p2);
    TX(p2, 125, 352, "p2", { "text-anchor": "middle", "font-size": 20, "font-weight": 700, fill: C.ink });
    var st1 = S("g", { opacity: 0 }, g);
    S("rect", { x: 250, y: 158, width: 150, height: 116, rx: 10, fill: "#182430", stroke: C.purple, "stroke-width": 2 }, st1);
    TX(st1, 325, 205, "AlexNet", { "text-anchor": "middle", "font-size": 17, "font-weight": 700, fill: C.purple });
    TX(st1, 325, 228, "conv1-pool7", { "text-anchor": "middle", "font-size": 13, fill: C.sub });
    TX(st1, 325, 250, "fc6 4096", { "text-anchor": "middle", "font-size": 13, fill: C.dim });
    var st2 = S("g", { opacity: 0 }, g);
    S("rect", { x: 250, y: 288, width: 150, height: 116, rx: 10, fill: "#182430", stroke: C.purple, "stroke-width": 2 }, st2);
    TX(st2, 325, 335, "AlexNet", { "text-anchor": "middle", "font-size": 17, "font-weight": 700, fill: C.purple });
    TX(st2, 335 - 10, 358, "same weights", { "text-anchor": "middle", "font-size": 13, fill: C.sub });
    TX(st2, 325, 380, "(tied)", { "text-anchor": "middle", "font-size": 13, fill: C.dim });
    var arrows = S("g", { opacity: 0 }, g);
    S("line", { x1: 182, y1: 216, x2: 246, y2: 216, stroke: C.sub, "stroke-width": 2, "marker-end": "url(#arrG)" }, arrows);
    S("line", { x1: 182, y1: 346, x2: 246, y2: 346, stroke: C.sub, "stroke-width": 2, "marker-end": "url(#arrG)" }, arrows);
    var scores = S("g", { opacity: 0 }, g);
    S("line", { x1: 402, y1: 216, x2: 500, y2: 290, stroke: C.sub, "stroke-width": 2, "marker-end": "url(#arrG)" }, scores);
    S("line", { x1: 402, y1: 346, x2: 500, y2: 310, stroke: C.sub, "stroke-width": 2, "marker-end": "url(#arrG)" }, scores);
    S("rect", { x: 504, y: 250, width: 180, height: 90, rx: 10, fill: "#123c31", stroke: C.teal, "stroke-width": 2 }, scores);
    TX(scores, 594, 288, "z1 ... z8", { "text-anchor": "middle", "font-size": 20, "font-weight": 700, fill: C.teal });
    TX(scores, 594, 316, "slot scores", { "text-anchor": "middle", "font-size": 13, fill: C.sub });
    var out = S("g", { opacity: 0 }, g);
    S("line", { x1: 686, y1: 295, x2: 744, y2: 295, stroke: C.teal, "stroke-width": 2.5, "marker-end": "url(#arrT)" }, out);
    TX(out, 754, 272, "softmax", { "font-size": 17, "font-weight": 700, fill: C.ink });
    TX(out, 754, 296, "cross-entropy", { "font-size": 15, fill: C.sub });
    TX(out, 754, 320, "vs true slot", { "font-size": 15, fill: C.sub });
    var stats = S("g", { opacity: 0 }, g);
    TX(stats, 480, 452, "92x92 patches sampled from 1.3M images - the task itself is the supervision", { "text-anchor": "middle", "font-size": 16, fill: C.sub });
    return { update: function (t) {
      p1.setAttribute("opacity", ease(t * 3));
      p2.setAttribute("opacity", ease(t * 3 - 0.3));
      st1.setAttribute("opacity", ease(t * 2.5 - 0.5));
      st2.setAttribute("opacity", ease(t * 2.5 - 0.8));
      arrows.setAttribute("opacity", ease(t * 2 - 0.9));
      scores.setAttribute("opacity", ease(t * 2 - 1.2));
      out.setAttribute("opacity", ease(t * 2 - 1.5));
      stats.setAttribute("opacity", ease(t * 2 - 1.6));
    } };
  });

  /* Scene 5 — transfer: VOC detection and NYUv2 */
  step("Copied conv1-pool5 into R-CNN: 45.7 mAP on VOC 2007 with no labels beyond the dataset.", "vs 40.7 from scratch and 54.2 with ImageNet labels; NYUv2 normals 33.2 vs 33.3 degrees", function (g) {
    var base = 380, scale = 4.6;
    var rows = [["Scratch R-CNN", 40.7, C.grey], ["Context pred. (ours)", 45.7, C.teal], ["ImageNet-supervised", 54.2, C.blue]];
    var bars = S("g", { opacity: 0 }, g);
    TX(bars, 120, 140, "Pascal VOC 2007 test - detection mAP", { "font-size": 19, "font-weight": 700, fill: C.ink });
    S("line", { x1: 120, y1: base, x2: 860, y2: base, stroke: C.line, "stroke-width": 1.5 }, bars);
    for (var i = 0; i < 3; i++) {
      var x = 180 + i * 240, h = rows[i][1] * scale;
      var r = S("rect", { x: x, y: base, width: 120, height: 0, rx: 6, fill: rows[i][2] }, bars);
      var v = TX(bars, x + 60, base - 12, "", { "text-anchor": "middle", "font-size": 22, "font-weight": 800, fill: rows[i][2] });
      var lb = TX(bars, x + 60, base + 30, rows[i][0], { "text-anchor": "middle", "font-size": 15, fill: C.sub });
      r._h = h; v._val = rows[i][1]; lb.setAttribute("opacity", 0);
      bars._rs = bars._rs || []; bars._rs.push(r); bars._vs = bars._vs || []; bars._vs.push(v); bars._ls = bars._ls || []; bars._ls.push(lb);
    }
    var nyu = S("g", { opacity: 0 }, g);
    TX(nyu, 120, 448, "NYUv2 surface normals (mean angle error, lower better):", { "font-size": 16, fill: C.sub });
    TX(nyu, 640, 448, "ours 33.2\u00b0  vs  ImageNet-supervised 33.3\u00b0", { "font-size": 17, "font-weight": 700, fill: C.teal });
    return { update: function (t) {
      bars.setAttribute("opacity", ease(t * 3));
      var e = ease(t * 2 - 0.5);
      for (var i = 0; i < 3; i++) {
        var r = bars._rs[i], h = r._h * e;
        r.setAttribute("y", base - h); r.setAttribute("height", h);
        var v = bars._vs[i];
        v.setAttribute("y", base - h - 12); v.textContent = (r._val * e).toFixed(1);
        bars._ls[i].setAttribute("opacity", e);
      }
      nyu.setAttribute("opacity", ease(t * 2 - 1.3));
    } };
  });

  /* Scene 6 — headline result */
  step("Headline: self-supervised features nearly match supervised ones - the pretext-task era begins.", "Doersch, Gupta, Efros - ICCV 2015 - arXiv 1505.05192", function (g) {
    var big = S("g", { opacity: 0 }, g);
    TX(big, 480, 170, "45.7 mAP", { "text-anchor": "middle", "font-size": 64, "font-weight": 800, fill: C.teal });
    TX(big, 480, 206, "VOC 2007 detection with zero external labels", { "text-anchor": "middle", "font-size": 18, fill: C.sub });
    var cards = [
      [130, "38.4%", "pretext accuracy", "chance is 12.5%"],
      [370, "33.2\u00b0", "NYUv2 angle error", "supervised: 33.3\u00b0"],
      [610, "0.87", "discovery AUC", "visual words: 0.63"]
    ];
    var cs = [];
    for (var i = 0; i < 3; i++) {
      var c = S("g", { opacity: 0 }, g);
      var x = cards[i][0];
      S("rect", { x: x, y: 260, width: 220, height: 130, rx: 12, fill: "#141b22", stroke: C.line }, c);
      TX(c, x + 110, 308, cards[i][1], { "text-anchor": "middle", "font-size": 34, "font-weight": 800, fill: C.ink });
      TX(c, x + 110, 336, cards[i][2], { "text-anchor": "middle", "font-size": 15, fill: C.sub });
      TX(c, x + 110, 362, cards[i][3], { "text-anchor": "middle", "font-size": 13, fill: C.dim });
      cs.push(c);
    }
    var foot = S("g", { opacity: 0 }, g);
    TX(foot, 480, 446, "Two patches and eight slots taught a network the visual world -", { "text-anchor": "middle", "font-size": 17, fill: C.sub });
    TX(foot, 480, 472, "and seeded a decade of self-supervised vision.", { "text-anchor": "middle", "font-size": 17, fill: C.sub });
    return { update: function (t) {
      big.setAttribute("opacity", ease(t * 3));
      for (var i = 0; i < 3; i++) cs[i].setAttribute("opacity", ease(t * 2.2 - 0.5 - i * 0.25));
      foot.setAttribute("opacity", ease(t * 2 - 1.4));
    } };
  });

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    var defs = S("defs", {}, svg);
    [["arrB", C.blue], ["arrT", C.teal], ["arrP", C.purple], ["arrO", C.orange], ["arrG", C.sub]].forEach(function (m) {
      var mk = S("marker", { id: m[0], viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse" }, defs);
      S("path", { d: "M 0 0 L 10 5 L 0 10 z", fill: m[1] }, mk);
    });
    TX(svg, 40, 54, "Context Prediction: Self-Supervised Visual Features", {"font-size": 28, "font-weight": 800, fill: C.ink});
    TX(svg, 40, 84, "Doersch, Gupta, Efros - ICCV 2015 - arXiv 1505.05192 - two patches, eight slots", {"font-size": 17, fill: C.sub});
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
    var bPrev = btn("\u25c0 Prev", "pwa-nav", "Previous step");
    var bPlay = btn("Pause", "pwa-play", "Play / pause");
    var bNext = btn("Next \u25b6", "pwa-nav", "Next step");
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
