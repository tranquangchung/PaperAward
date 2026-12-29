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
/* Scene 1 - the loop: features become their own labels */
step(
  "No labels anywhere: run the convnet on unlabeled photos, cluster its features, and train the convnet to predict the cluster each image landed in.",
  "The supervision is invented by the pipeline itself - k-means on the network's own features.",
  function (gr) {
    var pl = panel(gr, 40, 112, 440, 360, { title: "Feature space of an unlabeled corpus", tcolor: C.blue });
    var ctr = [[150, 230], [330, 200], [230, 370]];
    var cols = [C.teal, C.blue, C.orange];
    var pts = [], cents = [];
    for (var i = 0; i < 18; i++) {
      var b = i % 3, ang = i * 2.399, r = 14 + (i * 37) % 22;
      var x = ctr[b][0] + r * Math.cos(ang), y = ctr[b][1] + r * Math.sin(ang) * 0.7;
      pts.push(S("circle", { cx: x, cy: y, r: 5, fill: cols[b], opacity: 0.9 }, pl));
    }
    for (var j = 0; j < 3; j++) {
      cents.push(S("path", {
        d: "M" + (ctr[j][0] - 9) + " " + ctr[j][1] + " h18 M" + ctr[j][0] + " " + (ctr[j][1] - 9) + " v18",
        stroke: C.ink, "stroke-width": 2.5, opacity: 0
      }, pl));
    }
    var a1 = sarr(gr, 490, 292, 528, 292, C.sub, 2.5);
    var pr = panel(gr, 536, 112, 384, 360, { title: "One iteration of DeepCluster", tcolor: C.teal });
    var lines = [
      "Sobel filter: strip color, boost edges",
      "convnet features, PCA to 256-d",
      "whiten + L2-normalize",
      "k-means: k = 10,000 clusters",
      "train convnet to predict cluster id"
    ];
    var rows = [];
    for (var L = 0; L < lines.length; L++) {
      rows.push(TX(pr, 560, 178 + L * 40, lines[L], { "font-size": 14.5, fill: C.ink, opacity: 0 }));
    }
    var rep = TX(pr, 728, 400, "", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle" });
    var note = TX(pr, 728, 428, "", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
    return {
      update: function (e) {
        var k = ease(clamp(e / 0.5, 0, 1));
        for (var c = 0; c < 3; c++) cents[c].setAttribute("opacity", k);
        a1.grow(ease(clamp((e - 0.2) / 0.3, 0, 1)));
        for (var r2 = 0; r2 < rows.length; r2++) {
          rows[r2].setAttribute("opacity", clamp((e - 0.15 - r2 * 0.13) * 5, 0, 1));
        }
        rep.textContent = clamp((e - 0.6) * 4, 0, 1) > 0 ? "then re-cluster and repeat every epoch" : "";
        note.textContent = clamp((e - 0.75) * 4, 0, 1) > 0 ? "1.3M unlabeled images - zero human labels" : "";
      }
    };
  }
);

/* Scene 2 - two collapse modes and the guards that stop them */
step(
  "Jointly learning features and labels can degenerate: everything collapses into one cluster. Two simple guards keep the loop alive.",
  "Both fixes are cheap: re-seed empty clusters during k-means, sample uniformly over pseudo-labels when batching.",
  function (gr) {
    var pl = panel(gr, 40, 112, 440, 360, { title: "Without guards", tcolor: C.red });
    var cols = [C.teal, C.blue, C.orange];
    var blobs = [[140, 210], [340, 190], [220, 370]];
    var dots = [];
    for (var i = 0; i < 24; i++) {
      var b = i % 3, ang = i * 2.399, r = 13 + (i * 41) % 20;
      dots.push({
        el: S("circle", { r: 5, fill: cols[b], opacity: 0.9 }, pl),
        sx: blobs[b][0] + r * Math.cos(ang),
        sy: blobs[b][1] + r * Math.sin(ang) * 0.7
      });
    }
    var warn = TX(pl, 260, 440, "", { "font-size": 14, fill: C.red, "text-anchor": "middle", "font-weight": 700 });
    var pr = panel(gr, 500, 112, 420, 360, { title: "With guards", tcolor: C.teal });
    var cardA = S("rect", { x: 520, y: 148, width: 380, height: 100, rx: 8, fill: "#0e1217", stroke: C.line }, pr);
    var tA = TX(pr, 536, 174, "Empty clusters", { "font-size": 14.5, fill: C.ink, "font-weight": 700 });
    var bA1 = TX(pr, 536, 198, "pick a non-empty cluster, jitter its centroid,", { "font-size": 12.5, fill: C.sub });
    var bA2 = TX(pr, 536, 218, "split its points between the two clusters", { "font-size": 12.5, fill: C.sub });
    var cardB = S("rect", { x: 520, y: 264, width: 380, height: 100, rx: 8, fill: "#0e1217", stroke: C.line }, pr);
    var tB = TX(pr, 536, 290, "Imbalanced clusters", { "font-size": 14.5, fill: C.ink, "font-weight": 700 });
    var bB1 = TX(pr, 536, 314, "sample mini-batches uniformly over clusters:", { "font-size": 12.5, fill: C.sub });
    var bB2 = TX(pr, 536, 334, "every image weighted inversely by cluster size", { "font-size": 12.5, fill: C.sub });
    var trio = [[610, 412, C.teal], [710, 420, C.blue], [810, 412, C.orange]];
    var trioEls = [];
    for (var t = 0; t < 3; t++) {
      for (var q = 0; q < 4; q++) {
        var qq = q * 2.399, rr = 7 + (q * 13) % 10;
        trioEls.push(S("circle", { cx: trio[t][0] + rr * Math.cos(qq), cy: trio[t][1] + rr * Math.sin(qq), r: 4, fill: trio[t][2], opacity: 0 }, pr));
      }
    }
    var ok = TX(pr, 710, 456, "", { "font-size": 13.5, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
    return {
      update: function (e) {
        var k = ease(clamp(e / 0.55, 0, 1));
        for (var i = 0; i < dots.length; i++) {
          var d = dots[i];
          d.el.setAttribute("cx", (d.sx + (260 - d.sx) * k).toFixed(1));
          d.el.setAttribute("cy", (d.sy + (290 - d.sy) * k).toFixed(1));
          d.el.setAttribute("fill", k > 0.85 ? C.dim : cols[i % 3]);
        }
        warn.textContent = k > 0.75 ? "features collapse: one cluster wins" : "";
        var g1 = clamp((e - 0.3) * 4, 0, 1), g2 = clamp((e - 0.5) * 4, 0, 1);
        cardA.setAttribute("opacity", g1); tA.setAttribute("opacity", g1);
        bA1.setAttribute("opacity", g1); bA2.setAttribute("opacity", g1);
        cardB.setAttribute("opacity", g2); tB.setAttribute("opacity", g2);
        bB1.setAttribute("opacity", g2); bB2.setAttribute("opacity", g2);
        for (var s = 0; s < trioEls.length; s++) trioEls[s].setAttribute("opacity", clamp((e - 0.6) * 4, 0, 1) * 0.9);
        ok.textContent = clamp((e - 0.72) * 4, 0, 1) > 0 ? "clusters stay distinct, loop stays alive" : "";
      }
    };
  }
);

/* Scene 3 - diagnostics: NMI over training and the choice of k */
step(
  "The paper watches the loop itself: clusters drift toward true classes, cluster churn never destabilizes training, and ten thousand clusters beat one thousand.",
  "Diagnostics from the preliminary study - used for analysis only, never for model selection.",
  function (gr) {
    function axes(p, x0, y0, x1, y1) {
      S("line", { x1: x0, y1: y0, x2: x1, y2: y0, stroke: C.line, "stroke-width": 1.5 }, p);
      S("line", { x1: x0, y1: y0, x2: x0, y2: y1, stroke: C.line, "stroke-width": 1.5 }, p);
    }
    function curve(p, pts2, col) {
      var d = "";
      for (var i = 0; i < pts2.length; i++) d += (i ? " L" : "M") + pts2[i][0] + " " + pts2[i][1];
      return S("path", { d: d, fill: "none", stroke: col, "stroke-width": 2.5, opacity: 0 }, p);
    }
    /* (a) NMI clusters vs labels */
    var pa = panel(gr, 40, 112, 280, 360, { title: "Clusters vs labels", tcolor: C.teal });
    axes(pa, 70, 400, 290, 170);
    var ca = [];
    for (var i = 0; i <= 30; i++) {
      var t = i / 30;
      ca.push([70 + t * 220, 400 - (0.62 + 0.3 * (1 - Math.exp(-3.2 * t))) * 200]);
    }
    var cA = curve(pa, ca, C.teal);
    TX(pa, 180, 430, "training epochs (300 shown)", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" });
    var na = TX(pa, 180, 166, "", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
    /* (b) NMI clusters vs clusters */
    var pb = panel(gr, 340, 112, 280, 360, { title: "Clusters vs clusters", tcolor: C.blue });
    axes(pb, 370, 400, 590, 170);
    var y08 = 400 - 0.78 * 200;
    S("line", { x1: 370, y1: y08, x2: 590, y2: y08, stroke: C.red, "stroke-width": 1.5, "stroke-dasharray": "6 5" }, pb);
    TX(pb, 588, y08 - 8, "0.8", { "font-size": 12, fill: C.red, "text-anchor": "end" });
    var cb = [];
    for (var j = 0; j <= 30; j++) {
      var t2 = j / 30;
      cb.push([370 + t2 * 220, 400 - (0.6 + 0.17 * (1 - Math.exp(-2.6 * t2))) * 200]);
    }
    var cB = curve(pb, cb, C.blue);
    TX(pb, 480, 430, "rises, then saturates below 0.8", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" });
    /* (c) sweep of k */
    var pc = panel(gr, 640, 112, 280, 360, { title: "Sweeping k", tcolor: C.orange });
    axes(pc, 670, 400, 890, 170);
    var ck = [];
    for (var m = 0; m <= 40; m++) {
      var u = m / 40;
      ck.push([670 + u * 220, 400 - (0.35 + 0.5 * Math.exp(-Math.pow((u - 0.62) / 0.24, 2))) * 200]);
    }
    var cC = curve(pc, ck, C.orange);
    var pkx = 670 + 0.62 * 220;
    var pk = S("circle", { cx: pkx, cy: 400 - (0.35 + 0.5) * 200, r: 4, fill: C.orange, opacity: 0 }, pc);
    var kl = TX(pc, pkx, 424, "best: k = 10,000", { "font-size": 12.5, fill: C.orange, "text-anchor": "middle", "font-weight": 700 });
    kl.setAttribute("opacity", 0);
    TX(pc, 700, 430, "1,000", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" });
    TX(pc, 850, 448, "k (log scale)", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" });
    return {
      update: function (e) {
        cA.setAttribute("opacity", clamp(e / 0.3, 0, 1));
        na.textContent = e > 0.3 ? "NMI to true classes rises steadily" : "";
        cB.setAttribute("opacity", clamp((e - 0.3) / 0.3, 0, 1));
        cC.setAttribute("opacity", clamp((e - 0.6) / 0.3, 0, 1));
        pk.setAttribute("opacity", clamp((e - 0.85) / 0.1, 0, 1));
        kl.setAttribute("opacity", clamp((e - 0.85) / 0.1, 0, 1));
      }
    };
  }
);/* Scene 4 - VOC classification transfer */
step(
  "On PASCAL VOC, features from the loop beat every other unsupervised feature extractor and come within a few points of a network trained with labels.",
  "Linear classifiers on frozen features, fc6-fc8 stack, all-stack fine-tuning - both settings.",
  function (gr) {
    var pg = panel(gr, 40, 112, 880, 360, { title: "Transfer to PASCAL VOC - classification accuracy", tcolor: C.teal });
    var rows = [
      ["Random-rgb", 57.0, C.dim],
      ["Doersch et al.", 65.3, C.blue],
      ["Zhang et al.", 67.1, C.blue],
      ["Jigsaw", 67.6, C.blue],
      ["DeepCluster", 73.7, C.teal],
      ["Supervised AlexNet", 79.9, C.sub]
    ];
    var x0 = 330, wmax = 430, bars = [], vals = [];
    for (var i = 0; i < rows.length; i++) {
      var y = 168 + i * 44;
      TX(pg, 70, y + 5, rows[i][0], { "font-size": 14, fill: rows[i][2] === C.teal ? C.ink : C.sub, "font-weight": rows[i][2] === C.teal ? 700 : 400 });
      bars.push(S("rect", { x: x0, y: y - 9, width: 0, height: 18, rx: 3, fill: rows[i][2] }, pg));
      vals.push(TX(pg, 0, y + 5, "", { "font-size": 13.5, fill: rows[i][2] === C.teal ? C.teal : C.sub, "font-weight": rows[i][2] === C.teal ? 700 : 400 }));
    }
    var note = TX(pg, 480, 448, "", { "font-size": 14, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
    return {
      update: function (e) {
        for (var i = 0; i < rows.length; i++) {
          var k = ease(clamp((e - i * 0.09) / 0.4, 0, 1));
          var w = rows[i][1] / 100 * wmax * k;
          bars[i].setAttribute("width", w.toFixed(1));
          vals[i].setAttribute("x", (x0 + w + 8).toFixed(1));
          vals[i].textContent = k > 0.95 ? rows[i][1].toFixed(1) : "";
        }
        note.textContent = clamp((e - 0.75) * 4, 0, 1) > 0 ? "best unsupervised result - a few points behind labels" : "";
      }
    };
  }
);

/* Scene 5 - data source control and the deeper-network gain */
step(
  "Two controls: swapping ImageNet for 11M unlabeled Flickr photos barely hurts, and a deeper VGG-16 backbone nearly matches supervised detection.",
  "Left: classification on PASCAL VOC. Right: detection mAP on PASCAL VOC.",
  function (gr) {
    var pl = panel(gr, 40, 112, 430, 360, { title: "Labels vs unlabeled Flickr", tcolor: C.blue });
    var bl = [
      ["ImageNet", 73.7, C.dim],
      ["YFCC100M", 69.3, C.teal]
    ];
    var base = 380, hmax = 190, lbars = [], lvals = [], lnames = [];
    for (var i = 0; i < 2; i++) {
      var cx = 145 + i * 175;
      lbars.push(S("rect", { x: cx - 42, y: base, width: 84, height: 0, rx: 3, fill: bl[i][2] }, pl));
      lvals.push(TX(pl, cx, 0, "", { "font-size": 14, fill: bl[i][2] === C.teal ? C.teal : C.sub, "text-anchor": "middle", "font-weight": 700 }));
      lnames.push(TX(pl, cx, 404, bl[i][0], { "font-size": 13, fill: C.sub, "text-anchor": "middle" }));
    }
    var lnote = TX(pl, 255, 436, "", { "font-size": 12.5, fill: C.ink, "text-anchor": "middle" });
    var pr = panel(gr, 490, 112, 430, 360, { title: "Detection mAP: deeper helps more", tcolor: C.orange });
    var gb = [
      [552, 55.4, C.teal, "DC"],
      [608, 56.8, C.dim, "sup"],
      [762, 65.9, C.teal, "DC"],
      [818, 67.3, C.dim, "sup"]
    ];
    var rbars = [], rvals = [];
    for (var j = 0; j < 4; j++) {
      rbars.push(S("rect", { x: gb[j][0] - 21, y: base, width: 42, height: 0, rx: 3, fill: gb[j][2] }, pr));
      rvals.push(TX(pr, gb[j][0], 0, "", { "font-size": 12.5, fill: gb[j][2] === C.teal ? C.teal : C.sub, "text-anchor": "middle", "font-weight": gb[j][2] === C.teal ? 700 : 400 }));
    }
    TX(pr, 580, 404, "AlexNet", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
    TX(pr, 790, 404, "VGG-16", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
    var rnote = TX(pr, 705, 436, "", { "font-size": 12.5, fill: C.ink, "text-anchor": "middle" });
    return {
      update: function (e) {
        for (var i = 0; i < 2; i++) {
          var k = ease(clamp((e - i * 0.15) / 0.4, 0, 1));
          var h = bl[i][1] / 100 * hmax * k;
          lbars[i].setAttribute("y", (base - h).toFixed(1));
          lbars[i].setAttribute("height", h.toFixed(1));
          lvals[i].setAttribute("y", (base - h - 8).toFixed(1));
          lvals[i].textContent = k > 0.95 ? bl[i][1].toFixed(1) : "";
        }
        lnote.textContent = clamp((e - 0.5) * 4, 0, 1) > 0 ? "unlabeled Flickr nearly matches labeled ImageNet" : "";
        for (var j = 0; j < 4; j++) {
          var k2 = ease(clamp((e - 0.1 - j * 0.1) / 0.35, 0, 1));
          var h2 = gb[j][1] / 100 * hmax * k2;
          rbars[j].setAttribute("y", (base - h2).toFixed(1));
          rbars[j].setAttribute("height", h2.toFixed(1));
          rvals[j].setAttribute("y", (base - h2 - 8).toFixed(1));
          rvals[j].textContent = k2 > 0.95 ? gb[j][1].toFixed(1) : "";
        }
        rnote.textContent = clamp((e - 0.75) * 4, 0, 1) > 0 ? "VGG-16 within 1.4% of supervised" : "";
      }
    };
  }
);

/* Scene 6 - headline: three benchmarks at a glance */
step(
  "Headline: without a single label, DeepCluster features rival supervised ones on classification, detection, and retrieval.",
  "Deep Clustering for Unsupervised Learning of Visual Features - Caron et al., ECCV 2018",
  function (gr) {
    function mini(px, title, tcol, rows2, yTop, gap) {
      var p = panel(gr, px, 112, 280, 300, { title: title, tcolor: tcol });
      var els = [];
      for (var i = 0; i < rows2.length; i++) {
        var y = yTop + i * gap;
        TX(p, px + 16, y + 4, rows2[i][0], { "font-size": 12, fill: rows2[i][2] === C.teal ? C.ink : C.sub, "font-weight": rows2[i][2] === C.teal ? 700 : 400 });
        els.push({
          bar: S("rect", { x: px + 108, y: y - 7, width: 0, height: 13, rx: 3, fill: rows2[i][2] }, p),
          val: TX(p, px + 116, y + 4, "", { "font-size": 11.5, fill: rows2[i][2] === C.teal ? C.teal : C.sub }),
          v: rows2[i][1], wmax: 96
        });
      }
      return { p: p, els: els };
    }
    var g1 = mini(40, "VOC classification", C.teal, [
      ["Jigsaw", 67.6, C.blue],
      ["DeepCluster", 73.7, C.teal],
      ["Supervised", 79.9, C.dim]
    ], 200, 48);
    var g2 = mini(340, "VOC detection, VGG-16", C.orange, [
      ["Doersch et al.", 61.5, C.blue],
      ["DeepCluster", 65.9, C.teal],
      ["Supervised", 67.3, C.dim]
    ], 200, 48);
    var g3 = mini(640, "Oxford5k retrieval", C.blue, [
      ["Random", 6.9, C.dim],
      ["Doersch et al.", 35.4, C.blue],
      ["DeepCluster", 61.0, C.teal],
      ["Supervised", 72.4, C.dim]
    ], 190, 42);
    var head = TX(gr, 480, 452, "", { "font-size": 20, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
    var sub = TX(gr, 480, 478, "", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
    var groups = [g1, g2, g3];
    return {
      update: function (e) {
        for (var g = 0; g < groups.length; g++) {
          for (var i = 0; i < groups[g].els.length; i++) {
            var el = groups[g].els[i];
            var k = ease(clamp((e - g * 0.12 - i * 0.07) / 0.35, 0, 1));
            var w = el.v / 100 * el.wmax * k;
            el.bar.setAttribute("width", w.toFixed(1));
            el.val.setAttribute("x", (40 + g * 300 + 116 + w + 4).toFixed(1));
            el.val.textContent = k > 0.95 ? el.v.toFixed(1) : "";
          }
        }
        head.textContent = clamp((e - 0.7) * 4, 0, 1) > 0 ? "cluster, predict, repeat" : "";
        sub.textContent = clamp((e - 0.8) * 5, 0, 1) > 0 ? "unsupervised features that rival supervised ones" : "";
      }
    };
  }
);function mount(el) {
    var DUR = 2600, HOLD = 500;
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 52, "Deep Clustering: Train on Your Own Clusters", { "font-size": 27, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 82, "Caron, Bojanowski, Joulin, Douze - FAIR - ECCV 2018 - cluster the features, predict the clusters, repeat", { "font-size": 14, fill: C.sub });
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
