/* PaperAward animation — Deep Learning Face Representation by Joint
   Identification-Verification (DeepID2), id: joint-verification-nips2014.
   Engine: vanilla JS + inline SVG, 6 scenes. */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  function S(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function TX(parent, x, y, str, attrs) {
    var a = { x: x, y: y, fill: "#9aa8b6", "font-size": 16 };
    for (var k in attrs) a[k] = attrs[k];
    var t = S("text", a, parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d",
    teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0", purple: "#a78bfa"
  };
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function arrow(g, x1, y1, x2, y2, col) {
    var ag = S("g", {}, g);
    var col2 = col || C.sub;
    var dx = x2 - x1, dy = y2 - y1, len = Math.sqrt(dx * dx + dy * dy) || 1;
    var ux = dx / len, uy = dy / len;
    var bx = x2 - 12 * ux, by = y2 - 12 * uy;
    S("line", { x1: x1, y1: y1, x2: bx, y2: by, stroke: col2, "stroke-width": 2 }, ag);
    var px = -uy, py = ux;
    S("path", { d: "M " + x2 + " " + y2 + " L " + (bx + 5 * px) + " " + (by + 5 * py) + " L " + (bx - 5 * px) + " " + (by - 5 * py) + " Z", fill: col2 }, ag);
    return ag;
  }

  /* Scene 1 — two supervisory signals on one backbone */
  step("Step 1: the idea. One ConvNet receives two signals at once: an 8192-way softmax that must name the person, and a pairwise L2 margin that must keep each person's embeddings tight.",
    "Identification spreads identity classes apart; verification pulls same-person pairs together.",
    function (g) {
      TX(g, 40, 128, "Two losses, one backbone", { "font-size": 24, "font-weight": 800, fill: C.ink });
      S("rect", { x: 60, y: 165, width: 390, height: 200, rx: 12, fill: "#131a22", stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 82, 197, "Identification — softmax", { "font-size": 17, "font-weight": 700, fill: C.red });
      TX(g, 82, 222, "8192-way: name the person", { "font-size": 14, fill: C.sub });
      TX(g, 82, 246, "goal: large inter-personal variation", { "font-size": 13.5, fill: C.dim });
      var bars = [];
      for (var i = 0; i < 9; i++) bars.push(S("rect", { x: 90 + i * 38, y: 345, width: 22, height: 2, rx: 3, fill: i === 5 ? C.red : C.dim }, g));
      S("rect", { x: 510, y: 165, width: 390, height: 200, rx: 12, fill: "#131a22", stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 532, 197, "Verification — pairwise L2", { "font-size": 17, "font-weight": 700, fill: C.teal });
      TX(g, 532, 222, "same person: pull together", { "font-size": 14, fill: C.sub });
      TX(g, 532, 246, "different person: push past margin", { "font-size": 13.5, fill: C.dim });
      S("circle", { cx: 590, cy: 310, r: 8, fill: C.red }, g);
      var p2 = S("circle", { cx: 750, cy: 310, r: 8, fill: C.red }, g);
      var ln = S("line", { x1: 602, y1: 310, x2: 738, y2: 310, stroke: C.teal, "stroke-width": 2.5 }, g);
      TX(g, 600, 288, "same person", { "font-size": 13, fill: C.teal });
      S("rect", { x: 330, y: 400, width: 300, height: 48, rx: 10, fill: "#182230", stroke: C.blue, "stroke-width": 1.5 }, g);
      TX(g, 352, 430, "ConvNet  f = Conv(x, θc)", { "font-size": 16, "font-weight": 700, fill: C.blue });
      arrow(g, 255, 365, 400, 400, C.dim);
      arrow(g, 705, 365, 560, 400, C.dim);
      return {
        update: function (t) {
          var e = ease(clamp(t * 1.6, 0, 1));
          for (var i = 0; i < bars.length; i++) {
            var h = i === 5 ? 96 * e : 34 * (1 - e) + 2;
            bars[i].setAttribute("height", h);
            bars[i].setAttribute("y", 345 - h);
          }
          p2.setAttribute("cx", 750 - 100 * e);
          ln.setAttribute("x2", 738 - 100 * e);
        }
      };
    });

  /* Scene 2 — the ConvNet stack */
  step("Step 2: the backbone. Four convolutional layers on 55x47 patches; conv3 shares weights only inside 2x2 regions, conv4 is locally connected, and the DeepID2 layer reads both.",
    "Multi-scale ConvNet: local texture (conv3) plus global structure (conv4) feed the 160-d DeepID2 vector.",
    function (g) {
      TX(g, 40, 128, "A multi-scale ConvNet for one patch", { "font-size": 24, "font-weight": 800, fill: C.ink });
      S("rect", { x: 60, y: 210, width: 92, height: 80, rx: 6, fill: "#131a22", stroke: C.sub, "stroke-width": 1.5 }, g);
      TX(g, 66, 250, "55×47", { "font-size": 14, fill: C.sub });
      TX(g, 66, 270, "patch", { "font-size": 14, fill: C.sub });
      var lay = [
        { x: 190, t: "conv1", s: "+ max-pool" },
        { x: 320, t: "conv2", s: "+ max-pool" },
        { x: 450, t: "conv3", s: "2×2 local share" },
        { x: 580, t: "conv4", s: "locally conn." },
        { x: 710, t: "DeepID2", s: "160-d  f" }
      ];
      var rects = [];
      for (var i = 0; i < lay.length; i++) {
        rects.push(S("rect", { x: lay[i].x, y: 216, width: 104, height: 68, rx: 10, fill: "#182230", stroke: i === 4 ? C.orange : C.line, "stroke-width": i === 4 ? 2 : 1.5 }, g));
        TX(g, lay[i].x + 12, 246, lay[i].t, { "font-size": 15, "font-weight": 700, fill: i === 4 ? C.orange : C.ink });
        TX(g, lay[i].x + 12, 268, lay[i].s, { "font-size": 12.5, fill: C.dim });
        if (i > 0) arrow(g, lay[i - 1].x + 104, 250, lay[i].x - 4, 250, C.dim);
      }
      arrow(g, 152, 250, 186, 250, C.dim);
      S("line", { x1: 502, y1: 284, x2: 762, y2: 284, stroke: C.purple, "stroke-width": 1.5, "stroke-dasharray": "5 4" }, g);
      TX(g, 520, 306, "skip: DeepID2 also reads conv3", { "font-size": 13, fill: C.purple });
      arrow(g, 814, 250, 872, 250, C.orange);
      TX(g, 40, 380, "ReLU units everywhere; weights learned by SGD under both losses (next scene).", { "font-size": 14.5, fill: C.sub });
      TX(g, 40, 406, "At test time only θc survives: the softmax and verification heads are discarded.", { "font-size": 14.5, fill: C.dim });
      return {
        update: function (t) {
          for (var i = 0; i < rects.length; i++) {
            var p = ease(clamp(t * 2.2 - i * 0.28, 0, 1));
            rects[i].setAttribute("fill", p > 0.5 ? "#233248" : "#182230");
          }
        }
      };
    });

  /* Scene 3 — identification loss */
  step("Step 3: the identification signal. An n-way softmax over 8192 identities turns the feature into a class distribution; the loss is its cross-entropy, −log p̂ of the true class.",
    "Naming the right person out of 8192 forces separable, diverse identity centers.",
    function (g) {
      TX(g, 40, 128, "Identification: −log p̂ of the true class", { "font-size": 24, "font-weight": 800, fill: C.ink });
      var centers = [];
      for (var i = 0; i < 7; i++) {
        var a = -2.6 + i * 0.42;
        centers.push({ x: 250 + 150 * Math.cos(a), y: 300 + 110 * Math.sin(a) });
        S("circle", { cx: centers[i].x, cy: centers[i].y, r: 5, fill: i === 3 ? C.red : C.dim }, g);
      }
      TX(g, 200, 452, "identity centers in feature space", { "font-size": 13.5, fill: C.dim });
      var f = S("circle", { cx: 250, cy: 300, r: 9, fill: C.orange }, g);
      var bars = [];
      for (var j = 0; j < 7; j++) bars.push(S("rect", { x: 560 + j * 46, y: 420, width: 30, height: 2, rx: 3, fill: j === 3 ? C.red : C.blue }, g));
      TX(g, 560, 180, "p̂ over 7 of 8192 classes", { "font-size": 14, fill: C.sub });
      var lossTx = TX(g, 560, 452, "", { "font-size": 16, "font-weight": 700, fill: C.ink });
      return {
        update: function (t) {
          var e = ease(clamp(t * 1.5, 0, 1));
          f.setAttribute("cx", 250 + 120 * e);
          f.setAttribute("cy", 300 + 40 * e);
          for (var j = 0; j < bars.length; j++) {
            var h = j === 3 ? 4 + 130 * e : (4 + 60 * (1 - e)) * 0.5;
            bars[j].setAttribute("height", h);
            bars[j].setAttribute("y", 420 - h);
          }
          lossTx.textContent = "Ident = −log p̂ₜ  →  " + (1 - 0.93 * e).toFixed(2);
        }
      };
    });

  /* Scene 4 — verification margin */
  step("Step 4: the verification signal. Same-person embeddings are pulled together by ½‖fi−fj‖²; different-person embeddings are pushed apart only while their distance is inside the margin m.",
    "The hinge keeps only hard negatives active: past the margin, a negative pair costs zero.",
    function (g) {
      TX(g, 40, 128, "Verification: a margin around every identity", { "font-size": 24, "font-weight": 800, fill: C.ink });
      S("ellipse", { cx: 260, cy: 300, rx: 92, ry: 66, fill: C.red, "fill-opacity": 0.10, stroke: C.red, "stroke-width": 1.5 }, g);
      S("ellipse", { cx: 640, cy: 215, rx: 84, ry: 60, fill: C.teal, "fill-opacity": 0.10, stroke: C.teal, "stroke-width": 1.5 }, g);
      S("ellipse", { cx: 660, cy: 395, rx: 84, ry: 60, fill: C.purple, "fill-opacity": 0.10, stroke: C.purple, "stroke-width": 1.5 }, g);
      TX(g, 232, 214, "identity A", { "font-size": 13.5, fill: C.red });
      TX(g, 612, 185, "identity B", { "font-size": 13.5, fill: C.teal });
      TX(g, 632, 470, "identity C", { "font-size": 13.5, fill: C.purple });
      S("ellipse", { cx: 260, cy: 300, rx: 128, ry: 94, fill: "none", stroke: C.orange, "stroke-width": 1.5, "stroke-dasharray": "7 6" }, g);
      TX(g, 352, 408, "margin m", { "font-size": 13.5, fill: C.orange });
      var d1 = S("circle", { cx: 300, cy: 300, r: 7, fill: C.red }, g);
      var d2 = S("circle", { cx: 400, cy: 300, r: 7, fill: C.red }, g);
      var a1 = arrow(g, 312, 322, 388, 322, C.teal);
      TX(g, 300, 344, "same person: ½‖fi−fj‖²", { "font-size": 13, fill: C.teal });
      var d3 = S("circle", { cx: 360, cy: 262, r: 7, fill: C.red }, g);
      var d4 = S("circle", { cx: 560, cy: 228, r: 7, fill: C.teal }, g);
      var a2 = arrow(g, 380, 240, 540, 232, C.orange);
      TX(g, 396, 214, "different: push past m", { "font-size": 13, fill: C.orange });
      return {
        update: function (t) {
          var e = ease(clamp(t * 1.5, 0, 1));
          d1.setAttribute("cx", 300 - 26 * e);
          d2.setAttribute("cx", 400 - 26 * e);
          a1.setAttribute("opacity", 0.3 + 0.7 * (1 - e) + 0.3);
          d3.setAttribute("cx", 360 - 34 * e);
          d3.setAttribute("cy", 262 + 22 * e);
          d4.setAttribute("cx", 560 + 26 * e);
          d4.setAttribute("cy", 228 - 14 * e);
        }
      };
    });

  /* Scene 5 — the lambda balance */
  step("Step 5: sweep the balance weight λ from 0 to +∞. Neither end works: identification-only leaves noisy intra-personal variation, verification-only collapses identity centers. The middle wins.",
    "LFW accuracy vs λ (log scale) peaks around λ = 0.05: diverse identities AND tight embeddings.",
    function (g) {
      TX(g, 40, 128, "Why the middle weight wins", { "font-size": 24, "font-weight": 800, fill: C.ink });
      S("line", { x1: 100, y1: 430, x2: 900, y2: 430, stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: 100, y1: 430, x2: 100, y2: 170, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 96, 452, "λ → 0", { "font-size": 13.5, fill: C.dim });
      TX(g, 462, 452, "λ = 0.05", { "font-size": 13.5, fill: C.orange });
      TX(g, 852, 452, "λ → ∞", { "font-size": 13.5, fill: C.dim });
      TX(g, 108, 176, "LFW accuracy", { "font-size": 13.5, fill: C.dim });
      var pts = [];
      for (var x = 110; x <= 890; x += 8) {
        var y = 430 - (58 + 190 * Math.exp(-((x - 480) * (x - 480)) / (2 * 150 * 150)));
        pts.push(x + "," + y.toFixed(1));
      }
      var path = S("polyline", { points: pts.join(" "), fill: "none", stroke: C.orange, "stroke-width": 3 }, g);
      var len = 0;
      for (var i = 1; i < pts.length; i++) {
        var p0 = pts[i - 1].split(","), p1 = pts[i].split(",");
        len += Math.sqrt(Math.pow(+p1[0] - +p0[0], 2) + Math.pow(+p1[1] - +p0[1], 2));
      }
      path.setAttribute("stroke-dasharray", len);
      S("circle", { cx: 480, cy: 430 - 248, r: 6, fill: C.orange }, g);
      TX(g, 462, 152, "peak: diverse + tight", { "font-size": 14, "font-weight": 700, fill: C.orange, "text-anchor": "end" });
      TX(g, 130, 300, "λ=0: intra-personal noise", { "font-size": 13.5, fill: C.sub });
      TX(g, 700, 300, "λ=∞: centers collapse", { "font-size": 13.5, fill: C.sub });
      return {
        update: function (t) {
          var e = ease(clamp(t * 1.4, 0, 1));
          path.setAttribute("stroke-dashoffset", len * (1 - e));
        }
      };
    });

  /* Scene 6 — results */
  step("Step 6: the payoff. 25 selected patches, PCA to 180 dimensions, Joint Bayesian scoring, seven groups fused by an SVM: 99.15% on LFW, ahead of every 2014 system.",
    "Table 4: DeepID2 99.15% ± 0.13 vs GaussianFace 98.52% ± 0.66 and DeepID 97.45% on LFW.",
    function (g) {
      TX(g, 40, 128, "LFW accuracy, Table 4", { "font-size": 24, "font-weight": 800, fill: C.ink });
      var chips = ["400 patches", "select 25", "PCA 180-d", "Joint Bayesian", "SVM ×7"];
      for (var c = 0; c < chips.length; c++) {
        var cx0 = 60 + c * 176;
        S("rect", { x: cx0, y: 158, width: 156, height: 40, rx: 9, fill: "#182230", stroke: C.line, "stroke-width": 1.5 }, g);
        TX(g, cx0 + 14, 183, chips[c], { "font-size": 14, fill: C.sub });
        if (c < chips.length - 1) arrow(g, cx0 + 156, 178, cx0 + 172, 178, C.dim);
      }
      var rows = [
        { lab: "DeepID2 (7 groups)", acc: 99.15, col: C.orange },
        { lab: "GaussianFace", acc: 98.52, col: C.teal },
        { lab: "DeepID", acc: 97.45, col: C.blue },
        { lab: "DeepFace", acc: 97.35, col: C.purple },
        { lab: "TL Joint Bayesian", acc: 96.33, col: C.sub },
        { lab: "high-dim LBP", acc: 95.17, col: C.dim }
      ];
      var bars = [], vals = [];
      for (var i = 0; i < rows.length; i++) {
        var y = 248 + i * 38;
        TX(g, 60, y + 15, rows[i].lab, { "font-size": 14, fill: C.sub });
        bars.push(S("rect", { x: 280, y: y, width: 0, height: 20, rx: 4, fill: rows[i].col }, g));
        vals.push(TX(g, 0, y + 15, "", { "font-size": 13.5, fill: C.ink }));
      }
      TX(g, 280, 480, "bar length ∝ accuracy on a 94-100% scale", { "font-size": 12.5, fill: C.dim });
      return {
        update: function (t) {
          for (var i = 0; i < rows.length; i++) {
            var e = ease(clamp(t * 1.7 - i * 0.12, 0, 1));
            var w = (rows[i].acc - 94) * 108 * e;
            bars[i].setAttribute("width", w);
            vals[i].setAttribute("x", 288 + w);
            vals[i].textContent = rows[i].acc.toFixed(2) + "%";
            vals[i].setAttribute("opacity", e);
          }
        }
      };
    });

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Joint Identification-Verification for Deep Face Features", { "font-size": 27, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "DeepID2: train one ConvNet with an 8192-way softmax and a pairwise L2 margin - 99.15% on LFW.", { "font-size": 16, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      return { g: g, api: st.build(g) };
    });
    var stx = document.createElement("style");
    stx.textContent =
      ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-ctl button:active{transform:translateY(1px)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;color:#04231c}";
    root.appendChild(stx);
    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    root.appendChild(ctl);
    var bPrev = document.createElement("button");
    bPrev.className = "pwa-nav"; bPrev.textContent = "◀ Prev"; bPrev.setAttribute("aria-label", "Previous step");
    var bPlay = document.createElement("button");
    bPlay.className = "pwa-play"; bPlay.textContent = "Pause"; bPlay.setAttribute("aria-label", "Play / pause");
    var bNext = document.createElement("button");
    bNext.className = "pwa-nav"; bNext.textContent = "Next ▶"; bNext.setAttribute("aria-label", "Next step");
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da;min-width:0;";
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;";
    ctl.appendChild(bPrev); ctl.appendChild(bPlay); ctl.appendChild(bNext);
    ctl.appendChild(capTx); ctl.appendChild(indTx);
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var qStep = parseInt(new URLSearchParams(location.search).get("step"), 10);
    if (!isNaN(qStep)) { idx = clamp(qStep - 1, 0, scenes.length - 1); t = 1; playing = false; }
    else if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }
    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      footerTx.textContent = STEPS[idx].footer;
      capTx.textContent = STEPS[idx].caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    var DUR = 2600, HOLD = 500;
    function tick(ts) {
      raf = requestAnimationFrame(tick);
      if (last === null) { last = ts; return; }
      var dt = ts - last; last = ts;
      if (!playing) return;
      t += dt / DUR;
      if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      render();
    }
    bPrev.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = playing ? 0 : 1; render(); };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = playing ? 0 : 1; render(); };
    bPlay.onclick = function () { playing = !playing; last = null; if (playing && t >= 1) t = 0; render(); };
    render();
    raf = requestAnimationFrame(tick);
    el._pwaDestroy = function () { cancelAnimationFrame(raf); el.innerHTML = ""; el._pwaDestroy = null; };
    return { destroy: el._pwaDestroy };
  }

  window.PaperAnim = { mount: mount };
})();