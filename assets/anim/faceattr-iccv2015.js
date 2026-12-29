/* Deep Learning Face Attributes in the Wild (LNet + ANet)
   Liu, Luo, Wang & Tang (CUHK) - ICCV 2015 - 5 scenes.
   All numbers from the paper (arxiv 1411.7766v1): Table 1, Figs 3, 6-13, Sec 3-5. */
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
  function lerp(a, b, t) { return a + (b - a) * (t < 0 ? 0 : t > 1 ? 1 : t); }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  var DUR = 2600, HOLD = 500;
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function heading(g, str) { TX(g, 480, 118, str, { fill: C.ink, "font-size": 17, "font-weight": 600, "text-anchor": "middle", "font-family": "system-ui, sans-serif" }); }

  /* horizontal bar with label above + value at end */
  function hbar(g, x, y, w, h, col, label, valueText) {
    var grp = S("g", null, g);
    TX(grp, x, y - 7, label, { "font-size": 15, fill: C.sub });
    S("rect", { x: x, y: y, width: w, height: h, rx: 5, fill: C.line }, grp);
    var fill = S("rect", { x: x, y: y, width: 0, height: h, rx: 5, fill: col }, grp);
    var val = TX(grp, x + w + 10, y + h - 6, valueText, { "font-size": 15, "font-weight": 700, fill: col });
    val.setAttribute("opacity", 0);
    return {
      set: function (frac, showVal) {
        fill.setAttribute("width", Math.max(0, w * frac));
        if (showVal) val.setAttribute("opacity", 1);
      }
    };
  }

  /* card box with title + lines; returns group (for fading) */
  function card(g, x, y, w, h, col, title, lines) {
    var grp = S("g", null, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: "#141a22", stroke: col, "stroke-width": 1.5 }, grp);
    TX(grp, x + w / 2, y + 26, title, { "font-size": 16, "font-weight": 700, fill: col, "text-anchor": "middle" });
    for (var i = 0; i < lines.length; i++) {
      TX(grp, x + 14, y + 54 + i * 22, lines[i], { "font-size": 13.5, fill: C.sub });
    }
    return grp;
  }

  /* arrow with head from (x1,y1) to (x2,y2) */
  function arrow(g, x1, y1, x2, y2, col) {
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col || C.dim, "stroke-width": 2 }, g);
    var ang = Math.atan2(y2 - y1, x2 - x1);
    var p = S("polygon", {
      points: x2 + "," + y2 + " " +
        (x2 - 9 * Math.cos(ang - 0.45)) + "," + (y2 - 9 * Math.sin(ang - 0.45)) + " " +
        (x2 - 9 * Math.cos(ang + 0.45)) + "," + (y2 - 9 * Math.sin(ang + 0.45)),
      fill: col || C.dim
    }, g);
    return [ln, p];
  }

  /* graph node: circle + label */
  function node(g, cx, cy, r, label, col, fillCol) {
    var grp = S("g", null, g);
    S("circle", { cx: cx, cy: cy, r: r, fill: fillCol || "#141a22", stroke: col, "stroke-width": 2 }, grp);
    TX(grp, cx, cy + r + 20, label, { "font-size": 13.5, fill: C.ink, "text-anchor": "middle", "font-weight": 600 });
    return grp;
  }
  // ---- Scene 1: the problem and the idea ----
  step(
    "Predicting face attributes from web images used to require boxes, parts and alignment.",
    "Liu, Luo, Wang & Tang - CUHK, ICCV 2015",
    function (g) {
      var a = card(g, 45, 120, 390, 240, C.line, "Before (FaceTracer, PANDA)", [
        "HOG + color histograms at landmarks",
        "PANDA: ensemble of part CNNs",
        "needs bounding boxes + alignment",
        "part detectors fail in the wild",
        "no large attribute dataset existed"
      ]);
      var b = card(g, 515, 120, 390, 240, C.line, "This paper (LNet + ANet)", [
        "cascade of two CNNs, weakly supervised",
        "attribute labels are the only tags",
        "faces localized from response maps",
        "fast feed-forward, arbitrary sizes",
        "releases CelebA: 200K faces, 40 attrs"
      ]);
      var badge = TX(g, 480, 415, "", { "text-anchor": "middle", fill: C.teal, "font-size": 17, "font-weight": "bold" });
      var sub = TX(g, 480, 448, "", { "text-anchor": "middle", fill: C.sub, "font-size": 14 });
      var vs = TX(g, 480, 240, "vs", { "text-anchor": "middle", fill: C.dim, "font-size": 22, "font-weight": "bold" });
      return {
        update: function (tt) {
          var k = clamp(tt / 1.2, 0, 1);
          badge.textContent = k > 0.5 ? "two CNNs, two different pre-trainings" : "";
          sub.textContent = k > 0.8 ? "localize, encode, score - all in one feed-forward pass" : "";
        }
      };
    }
  );

  // ---- Scene 2: the cascade pipeline ----
  step(
    "One feed-forward cascade: locate coarsely, refine, encode, then linear SVMs score 40 attributes.",
    "Sec. 3 - Fig. 3",
    function (g) {
      var boxes = [
        [30, "web image", ["x_o, any size"]],
        [175, "LNet_o", ["5 conv, shared", "response map h_o"]],
        [320, "crop x_s", ["head-shoulder", "from peaks"]],
        [465, "LNet_s", ["5 conv, shared", "refines face"]],
        [610, "ANet", ["shared + grid", "filters -> h_a"]],
        [755, "SVM x 40", ["linear heads", "40 attributes"]]
      ];
      for (var i = 0; i < boxes.length; i++) {
        var x = boxes[i][0];
        card(g, x, 150, 135, 110, i === 4 ? C.blue : C.line, boxes[i][1], boxes[i][2]);
        if (i < boxes.length - 1) arrow(g, x + 135, 205, x + 145, 205, C.sub);
      }
      var note = TX(g, 480, 330, "", { "text-anchor": "middle", fill: C.teal, "font-size": 16, "font-weight": "bold" });
      var note2 = TX(g, 480, 362, "", { "text-anchor": "middle", fill: C.sub, "font-size": 14 });
      var note3 = TX(g, 480, 392, "", { "text-anchor": "middle", fill: C.sub, "font-size": 14 });
      return {
        update: function (tt) {
          var k = clamp(tt / 1.4, 0, 1);
          note.textContent = k > 0.4 ? "no bounding boxes anywhere - attribute labels are the only supervision" : "";
          note2.textContent = k > 0.7 ? "LNet_o peaks = faces; density pruning handles multiple faces" : "";
          note3.textContent = k > 0.9 ? "35 ms localize + 14 ms encode per 300x300 image on GPU" : "";
        }
      };
    }
  );

  // ---- Scene 3: the two pre-trainings ----
  step(
    "The filters come from two different worlds: objects for the localizer, identities for the encoder.",
    "Sec. 4",
    function (g) {
      card(g, 45, 110, 400, 190, C.line, "LNet+ : general objects", [
        "ILSVRC 2012: 1000 categories",
        "1.2M training images, softmax",
        "5 conv + 4096-4096-1000 FC",
        "filters initialize both LNets"
      ]);
      card(g, 515, 110, 400, 190, C.line, "ANet : face identities", [
        "8,000 identities, ~160K images",
        "softmax + similarity loss",
        "pulls same-identity features closer",
        "identity-invariant face features"
      ]);
      arrow(g, 245, 300, 400, 350, C.sub);
      arrow(g, 715, 300, 560, 350, C.sub);
      var fine = card(g, 280, 350, 400, 110, C.teal, "Fine-tune on attribute labels", [
        "cross-entropy, all three nets",
        "CelebA split 160K / 20K / 20K"
      ]);
      var note = TX(g, 480, 490, "", { "text-anchor": "middle", fill: C.sub, "font-size": 14 });
      return {
        update: function (tt) {
          var k = clamp(tt / 1.2, 0, 1);
          note.textContent = k > 0.6 ? "objects make LNet fire on faces; identities make ANet ignore who-but-what" : "";
        }
      };
    }
  );

  // ---- Scene 4: the evidence ----
  step(
    "Pre-training is what makes the cascade work: localization jumps, and so does attribute accuracy.",
    "Sec. 5.1-5.2 - Figs. 7, 12, 13",
    function (g) {
      card(g, 40, 110, 420, 240, C.line, "Face localization (CelebA)", [
        "peak recall 94.3% (pretrained)",
        "+74 pts vs LNet w/o pre-train",
        "+23 pts vs SURF cascade",
        "+11 pts vs DPM",
        "response maps beat background clutter"
      ]);
      card(g, 500, 110, 420, 240, C.line, "Attribute accuracy (avg, %)", [
        "ANet, GT face, no pre-train: 83 / 79",
        "full pipeline: 87 / 84 (CelebA/LFWA)",
        "LFWA+ unseen attrs: +8/+10/+3",
        "beats PANDA-l even with GT boxes",
        "stable at 1k-3k-10k training sizes"
      ]);
      var note = TX(g, 480, 400, "", { "text-anchor": "middle", fill: C.teal, "font-size": 16, "font-weight": "bold" });
      var note2 = TX(g, 480, 432, "", { "text-anchor": "middle", fill: C.sub, "font-size": 14 });
      return {
        update: function (tt) {
          var k = clamp(tt / 1.2, 0, 1);
          note.textContent = k > 0.5 ? "same nets, better filters" : "";
          note2.textContent = k > 0.8 ? "FC layer keeps identity traits; earlier layers keep appearance traits" : "";
        }
      };
    }
  );

  // ---- Scene 5: headline ----
  step(
    "Average accuracy over the 40 CelebA attributes: the cascade wins without any boxes.",
    "Table 1 - averages",
    function (g) {
      var data = [
        ["FaceTracer", 81, C.sub],
        ["PANDA-w", 79, C.sub],
        ["PANDA-l", 85, C.sub],
        ["LNets+ANet (this paper)", 87, C.teal]
      ];
      var x0 = 330, W = 420, y0 = 140, sp = 56, lo = 75, hi = 90;
      for (var i = 0; i < data.length; i++) {
        var y = y0 + i * sp;
        TX(g, x0 - 12, y + 16, data[i][0], { "text-anchor": "end", fill: C.ink, "font-size": 15 });
        var w = Math.max(4, (data[i][1] - lo) / (hi - lo) * W);
        S("rect", { x: x0, y: y, width: w, height: 26, rx: 4, fill: data[i][2], opacity: 0.85 }, g);
        TX(g, x0 + w + 10, y + 17, data[i][1] + "%", { fill: C.ink, "font-size": 15, "font-weight": "bold" });
      }
      var big = TX(g, 480, 420, "", { "text-anchor": "middle", fill: C.teal, "font-size": 20, "font-weight": "bold" });
      var sub = TX(g, 480, 455, "", { "text-anchor": "middle", fill: C.sub, "font-size": 15 });
      return {
        update: function (tt) {
          var k = clamp(tt / 1.2, 0, 1);
          big.textContent = k > 0.8 ? "87% on CelebA - no boxes, no parts, real time" : "";
          sub.textContent = k > 0.9 ? "and the dataset it left behind: CelebA, 200K faces, 40 attributes, 8M labels" : "";
        }
      };
    }  );  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Face Attributes in the Wild: LNet + ANet", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Liu, Luo, Wang & Tang, ICCV 2015 — attribute labels alone localize faces; 87% on CelebA, no boxes.",
      { "font-size": 17, fill: C.sub });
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
      ".pwa-play{background:" + C.teal + ";color:#08302a}" +
      ".pwa-nav{background:#1b2530;color:" + C.sub + "}";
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
      footerTx.setAttribute("font-size", sc.footer.length > 100 ? 14 : 16);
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