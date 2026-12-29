/* DELF: ATTENTIVE DEEP LOCAL FEATURES FOR IMAGE RETRIEVAL - animation.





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
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#a78bfa", gray: "#3d4956"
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
      set: function (vals) { for (var i = 0; i < defs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function arrow(g, x1, y1, x2, y2, col, dash) {
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2 }, g);
    if (dash) ln.setAttribute("stroke-dasharray", dash);
    var ang = Math.atan2(y2 - y1, x2 - x1), L = 9;
    var p = S("polygon", {
      points: x2 + "," + y2 + " " +
        (x2 - L * Math.cos(ang - 0.45)) + "," + (y2 - L * Math.sin(ang - 0.45)) + " " +
        (x2 - L * Math.cos(ang + 0.45)) + "," + (y2 - L * Math.sin(ang + 0.45)),
      fill: col
    }, g);
    return [ln, p];
  }
  function dot(g, x, y, r, col) { return S("circle", { cx: x, cy: y, r: r, fill: col }, g); }


  C.green = "#39d98a";
  function txt(g, x, y, s, attrs) { return TX(g, x, y, s, attrs || {}); }
  function box(g, x, y, w, h, col, fill) {
    return S("rect", { x: x, y: y, width: w, height: h, rx: 9, fill: fill || "#141b23",
      stroke: col, "stroke-width": 1.6 }, g);
  }
  function note(g, l1, l2) {
    box(g, 40, 452, 880, 48, C.line);
    txt(g, 60, 472, l1, { "font-size": 12.5, fill: C.sub });
    txt(g, 60, 490, l2, { "font-size": 12.5, fill: C.sub });
  }
  function bar(g, x, base, w, h, col) {
    return S("rect", { x: x, y: base - h, width: w, height: h, rx: 4, fill: col }, g);
  }

  /* ---------- scene 1: why global descriptors fail at 1M scale ---------- */
  step("At a million images, clutter, occlusion and look-alikes defeat one-vector summaries; DELF describes every region densely and lets learned attention pick the matches.",
    "One global vector fails on occlusion and look-alikes - DELF retrieves with dense, attention-selected patch matches.", function (g) {
    box(g, 40, 118, 420, 168, C.red);
    txt(g, 58, 142, "global descriptors: DIR, siaMAC", { "font-size": 13, fill: C.red, "font-weight": 700 });
    S("rect", { x: 60, y: 160, width: 56, height: 40, rx: 3, fill: "#10161d", stroke: C.text }, g);
    txt(g, 64, 184, "image", { "font-size": 9.5, fill: C.sub });
    arrow(g, 122, 180, 158, 180, C.line);
    S("rect", { x: 164, y: 170, width: 84, height: 20, rx: 3, fill: "#10161d", stroke: C.blue }, g);
    txt(g, 170, 184, "one vector", { "font-size": 9.5, fill: C.blue });
    txt(g, 58, 226, "occlusion / clutter shift the whole vector;", { "font-size": 11, fill: C.sub });
    txt(g, 58, 242, "look-alike buildings share the same vector;", { "font-size": 11, fill: C.sub });
    txt(g, 58, 258, "no patch matches to vote on.", { "font-size": 11, fill: C.dim });
    txt(g, 58, 278, "query expansion (QE) amplifies distractor errors.", { "font-size": 10, fill: C.dim });
    box(g, 500, 118, 420, 168, C.green);
    txt(g, 518, 142, "DELF: dense local features", { "font-size": 13, fill: C.green, "font-weight": 700 });
    for (var r = 0; r < 3; r++) {
      for (var c = 0; c < 8; c++) {
        var hot = (r === 1 && c >= 3 && c <= 5);
        S("rect", { x: 520 + c * 24, y: 160 + r * 22, width: 18, height: 16, rx: 2,
          fill: hot ? C.green : "none", stroke: hot ? C.green : C.dim, "stroke-width": hot ? 0 : 1 }, g);
      }
    }
    txt(g, 730, 190, "hot cells", { "font-size": 10, fill: C.green });
    txt(g, 518, 240, "describe every region of a 7-level pyramid;", { "font-size": 11, fill: C.sub });
    txt(g, 518, 256, "attention scores each cell by relevance;", { "font-size": 11, fill: C.sub });
    txt(g, 518, 272, "keep top-1000 - one forward pass, no detector.", { "font-size": 11, fill: C.dim });
    box(g, 40, 306, 880, 60, C.line);
    var chips = [["1,060,709", "database images"], ["12,894", "landmarks, 187 countries"], ["111,036", "queries incl. distractors"]];
    var cx = 80;
    for (var i = 0; i < chips.length; i++) {
      txt(g, cx, 332, chips[i][0], { "font-size": 17, fill: C.text, "font-weight": 700 });
      txt(g, cx, 352, chips[i][1], { "font-size": 10.5, fill: C.sub });
      cx += 290;
    }
    note(g, "Google-Landmarks is hard by design: GPS-noisy labels, real tourist photos, and thousands of queries with no match.",
      "Distractor queries need an absolute score, not a ranking - RANSAC inlier counts provide exactly that (scene 4).");
    return { update: function () {} };
  });

  /* ---------- scene 2: dense extraction over the pyramid ---------- */
  step("Extraction is one FCN over an image pyramid: every conv4_x cell at every scale becomes a descriptor anchored at its receptive-field center.",
    "7 pyramid levels through ResNet conv4_x: one dense grid of descriptors per scale, RF 291px at scale 1.0.", function (g) {
    for (var i = 0; i < 3; i++) {
      var w = 140 - i * 36, x0 = 56 + i * 18, y0 = 196 - i * 46;
      S("rect", { x: x0, y: y0, width: w, height: w * 0.6, rx: 3, fill: "#10161d",
        stroke: i === 2 ? C.text : C.sub }, g);
    }
    txt(g, 56, 300, "image pyramid: 7 levels", { "font-size": 11.5, fill: C.sub });
    txt(g, 56, 316, "sqrt(2) apart, 0.25 - 2.0", { "font-size": 10, fill: C.dim });
    arrow(g, 248, 200, 306, 200, C.line);
    box(g, 312, 158, 224, 88, C.blue);
    txt(g, 330, 184, "ResNet-50 conv4_x", { "font-size": 13, fill: C.blue, "font-weight": 700 });
    txt(g, 330, 204, "2048-d FCN per cell", { "font-size": 11, fill: C.sub });
    txt(g, 330, 220, "fine-tuned for landmark classes", { "font-size": 10, fill: C.dim });
    arrow(g, 542, 200, 598, 200, C.line);
    for (var r2 = 0; r2 < 5; r2++) {
      for (var c2 = 0; c2 < 10; c2++) {
        S("rect", { x: 606 + c2 * 21, y: 136 + r2 * 21, width: 16, height: 16, rx: 2,
          fill: "none", stroke: C.dim, "stroke-width": 1 }, g);
      }
    }
    S("rect", { x: 669, y: 178, width: 16, height: 16, rx: 2, fill: C.purple, stroke: C.purple }, g);
    txt(g, 606, 258, "dense grid per level - each cell", { "font-size": 10.5, fill: C.sub });
    txt(g, 606, 274, "localized at its RF center (291x291 px", { "font-size": 10.5, fill: C.sub });
    txt(g, 606, 290, "at scale 1.0; 146 px at scale 2.0)", { "font-size": 10.5, fill: C.dim });
    box(g, 40, 330, 880, 96, C.line);
    txt(g, 60, 354, "why describe densely?", { "font-size": 13, fill: C.text, "font-weight": 700 });
    txt(g, 60, 378, "1. a landmark can appear at any scale - the pyramid plus RF centers cover regions from ~20px to ~300px.", { "font-size": 11.5, fill: C.sub });
    txt(g, 60, 398, "2. selection comes later (scene 3): describing everything cannot miss the landmark, unlike a keypoint detector.", { "font-size": 11.5, fill: C.sub });
    txt(g, 60, 418, "3. one forward pass per scale: features and their coordinates come out together, ready for indexing.", { "font-size": 11.5, fill: C.sub });
    note(g, "Every cell's feature describes the 291x291 px patch around it - each descriptor carries coordinates for matching.",
      "Compute is the price: 7 pyramid levels through a full ResNet is far heavier than one global-descriptor pass - the paper pays it offline.");
    return { update: function () {} };
  });

  /* ---------- scene 3: attention pooling ---------- */
  step("A 2-layer attention net scores every cell; weighted-sum pooling trains it from image-level labels alone - and this beats fine-tuning the backbone.",
    "Attention pooling y = W Sum alpha f, two 1x1 convs + softplus - trained from class labels only.", function (g) {
    box(g, 40, 118, 430, 190, C.green);
    txt(g, 58, 144, "attention pooling (Eq. 1)", { "font-size": 13, fill: C.green, "font-weight": 700 });
    txt(g, 58, 176, "y  =  W  Sum_n  alpha(f_n; theta) * f_n", { "font-size": 13.5, fill: C.text, "font-weight": 700 });
    txt(g, 58, 202, "alpha = 2-layer 1x1 CNN + softplus, so alpha >= 0", { "font-size": 11, fill: C.sub });
    txt(g, 58, 222, "loss (Eq. 2): softmax cross-entropy on the pooled logit y", { "font-size": 11, fill: C.sub });
    txt(g, 58, 242, "gradient (Eq. 3): dL/dtheta = dL/dy * Sum W f_n * d alpha_n / dtheta", { "font-size": 11, fill: C.sub });
    txt(g, 58, 268, "cells whose features push the right class get high scores;", { "font-size": 10.5, fill: C.dim });
    txt(g, 58, 284, "the weights W of the final layer route credit back to alpha.", { "font-size": 10.5, fill: C.dim });
    box(g, 500, 118, 420, 190, C.line);
    txt(g, 518, 144, "two-step training", { "font-size": 13, fill: C.text, "font-weight": 700 });
    txt(g, 518, 172, "1. fine-tune conv4_x on 35,382 images / 586 landmarks,", { "font-size": 11, fill: C.sub });
    txt(g, 518, 188, "   pooling = plain sum - attention not used yet", { "font-size": 11, fill: C.sub });
    txt(g, 518, 212, "2. freeze the backbone; train the attention net on", { "font-size": 11, fill: C.sub });
    txt(g, 518, 228, "   140,372 images / 10,000 classes (Landmarks-Finetune)", { "font-size": 11, fill: C.sub });
    txt(g, 518, 252, "images rescaled so 250px crops fit the 224px input;", { "font-size": 10.5, fill: C.dim });
    txt(g, 518, 268, "only image-level labels are ever needed.", { "font-size": 10.5, fill: C.dim });
    box(g, 40, 326, 880, 100, C.line);
    txt(g, 60, 352, "what does attention buy?  (Fig. 5)", { "font-size": 13, fill: C.text, "font-weight": 700 });
    txt(g, 60, 378, "DELF-noFT + ATT beats DELF + FT alone: relevance semantics beat backbone adaptation.", { "font-size": 11.5, fill: C.green });
    txt(g, 60, 400, "L2-norm scores light up clutter and texture; attention ignores them and sits on the landmark (Fig. 9).", { "font-size": 11.5, fill: C.sub });
    note(g, "Selection after description inverts the classical order: LIFT learns a detector first (~2 min/image); DELF describes densely and scores after.",
      "Same labels, different pooling: plain sum trains a descriptor, weighted sum additionally trains a relevance estimator.");
    return { update: function () {} };
  });

  /* ---------- scene 4: compress and index ---------- */
  step("Kept features are compressed and quantized into an inverted index; at query time approximate NN search plus RANSAC verification rank images by inlier count.",
    "Top-1000 -> PCA 40-D -> PQ 50 bits: 1B descriptors in <8GB, query under 2s on one CPU.", function (g) {
    var up = ["dense features + scores", "keep top 1000 per image", "PCA to 40-D, L2 norm", "PQ: 10 x 25 = 50 bits", "inverted index"];
    for (var i = 0; i < up.length; i++) {
      var x0 = 40 + i * 178;
      box(g, x0, 122, 160, 52, i === 4 ? C.purple : C.line);
      txt(g, x0 + 12, 144, up[i], { "font-size": 10.5, fill: i === 4 ? C.purple : C.sub, "font-weight": i === 4 ? 700 : 400 });
      txt(g, x0 + 12, 162, i < 4 ? "offline, per database image" : "8K codes, LOPQ < 30K", { "font-size": 8.5, fill: C.dim });
      if (i < 4) arrow(g, x0 + 162, 148, x0 + 176, 148, C.line);
    }
    var dn = ["query feature", "top-60 NN via KD-tree + PQ", "aggregate matches per image", "RANSAC verification", "inlier score"];
    for (var j = 0; j < dn.length; j++) {
      var x1 = 40 + j * 178;
      var hot = (j === 4);
      box(g, x1, 224, 160, 52, hot ? C.green : C.line);
      txt(g, x1 + 12, 246, dn[j], { "font-size": 10.5, fill: hot ? C.green : C.sub, "font-weight": hot ? 700 : 400 });
      txt(g, x1 + 12, 264, j === 1 ? "asymmetric distance" : (j === 3 ? "geometric consistency" : (j === 4 ? "ranks database images" : "online, per query")), { "font-size": 8.5, fill: C.dim });
      if (j < 4) arrow(g, x1 + 162, 250, x1 + 176, 250, C.line);
    }
    arrow(g, 900, 176, 900, 222, C.line);
    txt(g, 40, 306, "offline indexing (top row)  ->  online query (bottom row); the index is built once over billions of features.", { "font-size": 11, fill: C.dim });
    var st = [
      [40, C.green, "< 8 GB", "index size for 1B descriptors"],
      [340, C.green, "< 2 s", "one query, single CPU"],
      [640, C.blue, "50 bits", "per feature: 10 subvec x 25 centroids"],
    ];
    for (var k = 0; k < st.length; k++) {
      var s = st[k];
      box(g, s[0], 324, 280, 86, s[1]);
      txt(g, s[0] + 20, 362, s[2], { "font-size": 22, fill: s[1], "font-weight": 700 });
      txt(g, s[0] + 20, 388, s[3], { "font-size": 10.5, fill: C.sub });
    }
    note(g, "PQ turns each 40-D code into 10 byte-sized lookups against 25-centroid sub-codebooks, so NN search never touches a float vector.",
      "RANSAC inlier count is an absolute score: a distractor query finds no consistent geometry, so nothing passes the threshold.");
    return { update: function () {} };
  });

  /* ---------- scene 5: results ---------- */
  step("On Google-Landmarks DELF+FT+ATT dominates every baseline on precision-recall; fused with DIR+QE it posts the best mAP on all four classic retrieval datasets.",
    "Fusion with DIR+QE: best mAP on all four classic sets - 90.0 / 88.5 / 95.7 / 92.8.", function (g) {
    var rows = [["DELF+FT+ATT alone", 82.6, C.green], ["DIR + QE*", 87.8, C.blue], ["DELF + DIR + QE", 88.5, C.purple]];
    var sc = function (v) { return (v - 78) / (90 - 78) * 300; };
    var y = 146;
    for (var i = 0; i < rows.length; i++) {
      var r = rows[i];
      txt(g, 244, y + 12, r[0], { "font-size": 11.5, fill: C.sub, "text-anchor": "end" });
      bar(g, 252, y + 26, sc(r[1]), 16, r[2]);
      txt(g, 252 + sc(r[1]) + 8, y + 22, String(r[1]), { "font-size": 11.5, fill: C.text, "font-weight": 700 });
      y += 46;
    }
    txt(g, 40, 300, "mAP on Oxford 105k (Table 1); fusion = weighted mean, DELF weight 0.25.", { "font-size": 10.5, fill: C.dim });
    txt(g, 40, 318, "Same ordering on Oxf5k (90.0), Par6k (95.7), Par106k (92.8).", { "font-size": 10.5, fill: C.dim });
    box(g, 600, 118, 320, 240, C.line);
    txt(g, 618, 142, "at 1M scale (Fig. 5)", { "font-size": 12.5, fill: C.text, "font-weight": 700 });
    var q = [["DELF+FT+ATT far above DIR,", "siaMAC, CONGAS on PRE/REC"],
      ["DIR+QE degrades: query", "expansion amplifies distractor errors"],
      ["LIFT unrunnable here:", "~2 min/image on GPU"],
      ["attention > fine-tuning:", "noFT+ATT beats FT alone"]];
    var qy = 170;
    for (var j = 0; j < q.length; j++) {
      txt(g, 618, qy, q[j][0], { "font-size": 10.5, fill: C.sub });
      txt(g, 618, qy + 14, q[j][1], { "font-size": 10.5, fill: C.sub });
      qy += 44;
    }
    box(g, 40, 336, 540, 90, C.line);
    txt(g, 60, 362, "the recipe that stuck", { "font-size": 12.5, fill: C.text, "font-weight": 700 });
    txt(g, 60, 386, "describe densely -> select with attention -> compress -> verify geometrically.", { "font-size": 11, fill: C.sub });
    txt(g, 60, 408, "DELF became Google's production landmark feature; Google-Landmarks is still a benchmark.", { "font-size": 10.5, fill: C.green });
    note(g, "DELF alone loses to DIR+QE on the small classic sets; fusion wins - DELF encodes patch geometry global vectors never had.",
      "Remember: describe densely, select with attention, verify geometrically - and distractor queries simply return nothing.");
    return { update: function () {} };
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
    TX(svg, 40, 54, "DELF: ATTENTIVE DEEP LOCAL FEATURES FOR IMAGE RETRIEVAL", { "font-size": 23, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "ICCV 2016: learned attention picks keypoints from dense CNN features - 1M landmarks, 8GB index, <2s", { "font-size": 16, fill: C.sub });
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
    bNext.onclick = function () { idx = (idx + scenes.length - 1) % scenes.length; t = playing ? 0 : 1; render(); };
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