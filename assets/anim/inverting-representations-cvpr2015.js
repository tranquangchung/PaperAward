/* inverting-representations-cvpr2015.js — animation for "Understanding
   Deep Image Representations by Inverting Them" — Mahendran, Vedaldi —
   CVPR 2015.
   6 scenes: the question -> objective & priors -> descent from noise ->
   HOG results -> CNN layer ladder -> headline invariances. */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";

  function S(tag, attrs, parent) {
    var n = document.createElementNS(NS, tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function TX(parent, x, y, str, attrs) {
    var t = S("text", Object.assign({ x: x, y: y }, attrs || {}), parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }

  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  var STEPS = [];
  function step(caption, footer, build) {
    STEPS.push({ caption: caption, footer: footer, build: build });
  }

  function arrowHead(x, y, dir, color, parent) {
    var d = { r: "M 0 -5 L 8 0 L 0 5 Z", l: "M 0 -5 L -8 0 L 0 5 Z", u: "M -5 0 L 0 -8 L 5 0 Z", d: "M -5 0 L 0 8 L 5 0 Z" }[dir];
    return S("path", { d: d, fill: color, transform: "translate(" + x + "," + y + ")" }, parent);
  }
  function strip(g, y, txt, color) {
    S("rect", { x: 40, y: y, width: 880, height: 34, fill: "#1a222c", rx: 5, stroke: color, "stroke-opacity": 0.55 }, g);
    TX(g, 480, y + 22, txt, { "font-size": 13, "font-weight": 600, fill: color === C.line ? C.sub : color, "text-anchor": "middle" });
  }
  /* deterministic pseudo-random cells */
  function noiseGrid(g, x, y, w, h, cell, seed, palette) {
    var s = seed;
    function rnd() { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; }
    for (var yy = 0; yy < h; yy += cell) {
      for (var xx = 0; xx < w; xx += cell) {
        var p = palette[Math.floor(rnd() * palette.length)];
        S("rect", { x: x + xx, y: y + yy, width: cell, height: cell, fill: p }, g);
      }
    }
  }
  /* crude "dome building" thumbnail like Fig. 1's reference */
  function domeImg(g, x, y, w, h, pal, seed) {
    noiseGrid(g, x, y, w, h, 4, seed, pal);
    S("rect", { x: x + w * 0.12, y: y + h * 0.55, width: w * 0.76, height: h * 0.45, fill: "#d8d4c8", opacity: 0.9 }, g);
    S("ellipse", { cx: x + w * 0.5, cy: y + h * 0.55, rx: w * 0.34, ry: h * 0.38, fill: "#8a6f4f", opacity: 0.95 }, g);
    S("rect", { x: x + w * 0.16, y: y + h * 0.6, width: w * 0.68, height: h * 0.1, fill: "#5a7a9a", opacity: 0.8 }, g);
  }

  /* ================= Scene 1 — the question ================= */
  step("Step 1: The question. A CNN compresses a photo into a code — here the 1,000-d fc7 vector of an AlexNet. Can we go BACKWARD: recover an image from the code alone? Invert the same code five times and you get five different pictures — everything they agree on is what the code stores.",
    "One 1,000-d code, five valid images — inversion reveals what the code keeps",
    function (g) {
      TX(g, 60, 130, "Given only the code Φ₀, find an image x with Φ(x) ≈ Φ₀", { "font-size": 15, "font-weight": 700, fill: C.ink });
      /* reference card */
      var clip = S("clipPath", { id: "ivRef" }, g);
      S("rect", { x: 60, y: 150, width: 200, height: 150 }, clip);
      var rg = S("g", { "clip-path": "url(#ivRef)" }, g);
      domeImg(rg, 60, 150, 200, 150, ["#7a9ab8", "#a8b8c8", "#c8b888", "#88a070"], 7);
      S("rect", { x: 60, y: 150, width: 200, height: 150, fill: "none", stroke: C.teal, "stroke-width": 1.6 }, g);
      TX(g, 160, 322, "reference image", { "font-size": 12, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      /* code chip */
      S("rect", { x: 285, y: 195, width: 130, height: 60, rx: 8, fill: "#171d26", stroke: C.purple, "stroke-width": 1.4 }, g);
      TX(g, 350, 220, "Φ₀ (fc7)", { "font-size": 13, "font-weight": 700, fill: C.purple, "text-anchor": "middle" });
      TX(g, 350, 240, "1,000 numbers", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
      arrowHead(275, 225, "l", C.purple, g);
      arrowHead(435, 225, "r", C.purple, g);
      /* four reconstructions */
      var pals = [
        ["#6f9a6f", "#9a8a5f", "#c8a878", "#7888a8"],
        ["#b8886a", "#88a0b8", "#c8c0a0", "#6a7a9a"],
        ["#a89a6a", "#7a9a88", "#c89878", "#98887a"],
        ["#8a8ab8", "#b8a888", "#7a9a7a", "#c8a0a0"]
      ];
      for (var i = 0; i < 4; i++) {
        var x = 460 + (i % 2) * 130, y = 145 + Math.floor(i / 2) * 110;
        var cp = S("clipPath", { id: "ivR" + i }, g);
        S("rect", { x: x, y: y, width: 115, height: 92 }, cp);
        var sg = S("g", { "clip-path": "url(#ivR" + i + ")" }, g);
        domeImg(sg, x, y, 115, 92, pals[i], 13 + i * 29);
        S("rect", { x: x, y: y, width: 115, height: 92, fill: "none", stroke: C.grey, "stroke-width": 1.2 }, g);
        var st = S("rect", { x: x, y: y, width: 115, height: 92, fill: C.bg, opacity: 0 }, g);
        st.setAttribute("class", "none");
      }
      TX(g, 725, 195, "Same code.", { "font-size": 13, "font-weight": 700, fill: C.ink });
      TX(g, 725, 215, "Different colors,", { "font-size": 13, fill: C.sub });
      TX(g, 725, 233, "different detail.", { "font-size": 13, fill: C.sub });
      TX(g, 725, 258, "Shared = kept.", { "font-size": 13, "font-weight": 700, fill: C.teal });
      TX(g, 725, 276, "Differing = thrown away.", { "font-size": 12, fill: C.dim });
      strip(g, 448, "Inversion: optimize an image until its code matches — then read off what survived", C.teal);
    });

  /* ================= Scene 2 — objective & priors ================= */
  step("Step 2: The objective (Eq. 3): normalized squared loss on the codes plus two image priors. The α-norm prior keeps pixel values inside the natural range [−B,B]. The Vβ prior on gradients removes the spikes that pooling leaves — β=1 spikes, β=2 smooth.",
    "Loss + α-norm prior + Vβ gradient prior — priors restore natural image statistics",
    function (g) {
      /* equation card */
      S("rect", { x: 60, y: 128, width: 840, height: 64, rx: 8, fill: "#171d26", stroke: C.teal, "stroke-opacity": 0.6 }, g);
      TX(g, 480, 155, "minₓ  ‖Φ(σx) − Φ₀‖² / ‖Φ₀‖²  +  λα·Rα(x)  +  λVβ·RVβ(x)", { "font-size": 19, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(g, 480, 178, "normalized loss (fixes dynamic range)  +  pixel prior (α=6)  +  gradient prior (β=2)", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      /* two prior panels */
      var p1 = S("g", {}, g);
      TX(g, 60, 225, "α-norm: Rα(x) = ‖x‖₆⁶", { "font-size": 14, "font-weight": 700, fill: C.blue });
      TX(g, 60, 246, "Keeps σx inside [−B,B], B=128 — no absurd pixel values.", { "font-size": 12, fill: C.sub });
      TX(g, 60, 264, "λα ≈ σα / (H·W·Bᵅ) sets the scale analytically.", { "font-size": 12, fill: C.dim });
      /* spikes panel: beta=1 vs beta=2 */
      var cpA = S("clipPath", { id: "ivSp" }, g);
      S("rect", { x: 500, y: 215, width: 180, height: 130 }, cpA);
      var spA = S("g", { "clip-path": "url(#ivSp)" }, g);
      noiseGrid(spA, 500, 215, 180, 130, 10, 5, ["#6a8a5a", "#8aa06a", "#4a6a4a", "#9ab07a"]);
      var s = 91;
      function rnd() { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; }
      var spikes = [];
      for (var i = 0; i < 26; i++) {
        var px = 505 + rnd() * 170, py = 220 + rnd() * 120;
        spikes.push(S("rect", { x: px, y: py, width: 3, height: 3, fill: "#f4587a" }, spA));
      }
      TX(g, 590, 205, "β = 1: spikes", { "font-size": 12, "font-weight": 700, fill: C.red, "text-anchor": "middle" });
      S("rect", { x: 500, y: 215, width: 180, height: 130, fill: "none", stroke: C.grey }, g);
      var cpB = S("clipPath", { id: "ivSm" }, g);
      S("rect", { x: 710, y: 215, width: 180, height: 130 }, cpB);
      var spB = S("g", { "clip-path": "url(#ivSm)" }, g);
      noiseGrid(spB, 710, 215, 180, 130, 4, 6, ["#6a8a5a", "#8aa06a", "#4a6a4a", "#9ab07a", "#7a9a6a"]);
      S("rect", { x: 710, y: 215, width: 180, height: 130, fill: "none", stroke: C.grey }, g);
      TX(g, 800, 205, "β = 2: smooth ✓", { "font-size": 12, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      /* animation: smooth overlay fades in on the right panel; spikes stay */
      var fade = S("rect", { x: 710, y: 215, width: 180, height: 130, fill: "#7fa068", opacity: 0 }, g);
      strip(g, 448, "Loss + α-norm prior + Vβ gradient prior — priors restore natural image statistics", C.teal);
      return {
        update: function (t) {
          var p = ease(clamp(t * 1.4, 0, 1));
          fade.setAttribute("opacity", String(0.55 * p));
        }
      };
    });
  /* ================= Scene 3 — descent from noise ================= */
  step("Step 3: Optimization. Start from TV noise; backprop through Φ gives the gradient of the whole objective; momentum GD (m=0.9) rolls the image downhill for a few hundred iterations, then the learning rate drops tenfold. Inversions take 2–3 s on one CPU; a GPU is ~10× faster.",
    "Gradient descent with momentum: µ ← 0.9µ − η∇E(x);  x ← x + µ;  η ÷10 after a few hundred iters",
    function (g) {
      TX(g, 60, 130, "Noise → blob → sketch → reconstruction", { "font-size": 15, "font-weight": 700, fill: C.ink });
      var stages = [
        { x: 60, t: "t = 0", seed: 3, pal: ["#b8b8b8", "#5a5a5a", "#e8e8e8", "#2a2a2a", "#8a8a8a"], blob: 0 },
        { x: 285, t: "t ≈ 50", seed: 17, pal: ["#a89868", "#88a070", "#6a7a9a", "#c8b888"], blob: 0.4 },
        { x: 510, t: "t ≈ 150", seed: 31, pal: ["#8aa06a", "#b89868", "#6a8a9a", "#c8a888"], blob: 0.75 },
        { x: 735, t: "t ≈ 300+", seed: 47, pal: ["#88a878", "#c8a878", "#7890a8", "#d8c098"], blob: 1 }
      ];
      var fades = [], blobs = [];
      stages.forEach(function (st) {
        var cp = S("clipPath", { id: "ivD" + st.x }, g);
        S("rect", { x: st.x, y: 150, width: 165, height: 130 }, cp);
        var sg = S("g", { "clip-path": "url(#ivD" + st.x + ")" }, g);
        noiseGrid(sg, st.x, 150, 165, 130, st.blob === 0 ? 5 : 8, st.seed, st.pal);
        /* emerging monkey-ish blob: face + dome */
        var bg = S("g", { opacity: st.blob }, sg);
        S("ellipse", { cx: st.x + 82, cy: 205, rx: 46 * (0.5 + 0.5 * st.blob), ry: 52 * (0.5 + 0.5 * st.blob), fill: "#c8b090", opacity: 0.85 }, bg);
        S("ellipse", { cx: st.x + 82, cy: 195, rx: 26, ry: 24, fill: "#e8dcc8", opacity: 0.9 }, bg);
        S("circle", { cx: st.x + 72, cy: 192, r: 3.4, fill: "#2a2018" }, bg);
        S("circle", { cx: st.x + 92, cy: 192, r: 3.4, fill: "#2a2018" }, bg);
        S("ellipse", { cx: st.x + 82, cy: 210, rx: 7, ry: 5, fill: "#4a3828" }, bg);
        blobs.push(bg);
        S("rect", { x: st.x, y: 150, width: 165, height: 130, fill: "none", stroke: C.grey, "stroke-width": 1.2 }, g);
        TX(g, st.x + 82, 300, st.t, { "font-size": 12, "font-weight": 700, fill: C.sub, "text-anchor": "middle" });
      });
      /* arrows between stages */
      [232, 457, 682].forEach(function (x) { arrowHead(x + 22, 215, "r", C.teal, g); });
      /* loop-back arrow + momentum note */
      S("path", { d: "M 817 305 L 817 330 L 142 330 L 142 308", fill: "none", stroke: C.dim, "stroke-width": 1.4, "stroke-dasharray": "5 4" }, g);
      arrowHead(142, 310, "u", C.dim, g);
      TX(g, 480, 348, "repeat: grad via backprop through Φ → momentum step", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      /* loss bar shrinking */
      TX(g, 60, 390, "loss ‖Φ(x)−Φ₀‖²/‖Φ₀‖²", { "font-size": 12, fill: C.sub });
      S("rect", { x: 60, y: 398, width: 400, height: 16, rx: 4, fill: "#1a222c", stroke: C.line }, g);
      var bar = S("rect", { x: 60, y: 398, width: 400, height: 16, rx: 4, fill: C.red }, g);
      var lossTx = TX(g, 472, 412, "", { "font-size": 12, "font-weight": 700, fill: C.ink });
      strip(g, 448, "Backprop through Φ gives the gradient — HOG/DSIFT re-expressed as CNNs for derivatives", C.teal);
      return {
        update: function (t) {
          var p = ease(clamp(t * 1.25, 0, 1));
          bar.setAttribute("width", String(400 * (1 - 0.85 * p)));
          bar.setAttribute("fill", p > 0.8 ? C.teal : C.red);
          lossTx.textContent = (100 * (1 - 0.85 * p)).toFixed(0) + "%";
        }
      };
    });

  /* ================= Scene 4 — HOG / DSIFT results ================= */
  step("Step 4: Validation on hand-crafted features (Table 1, 100 ILSVRC-2012 images). The optimizer halves HOGgle's error (66.20% → 28.10%), and smoother codes invert far better: bilinear-orientation HOG 10.67%, DSIFT 10.89% — with visibly more detailed reconstructions.",
    "Normalized inversion error % — lower is better — Table 1",
    function (g) {
      TX(g, 60, 130, "Inversion error on HOG and DSIFT (lower = better)", { "font-size": 15, "font-weight": 700, fill: C.ink });
      var rows = [
        { name: "HOG — HOGgle [31]", v: 66.20, sd: "±13.7", col: C.red },
        { name: "HOG — ours", v: 28.10, sd: "±7.9", col: C.teal },
        { name: "HOGb (bilinear) — ours", v: 10.67, sd: "±5.2", col: C.teal },
        { name: "DSIFT — ours", v: 10.89, sd: "±7.5", col: C.blue }
      ];
      var x0 = 300, maxW = 500, maxV = 70, bars = [], labs = [];
      rows.forEach(function (r, i) {
        var y = 155 + i * 52;
        TX(g, 290, y + 20, r.name, { "font-size": 12.5, "font-weight": 600, fill: C.ink, "text-anchor": "end" });
        var b = S("rect", { x: x0, y: y, width: 0, height: 28, rx: 4, fill: r.col, opacity: 0.9 }, g);
        bars.push(b);
        var l = TX(g, x0 + 8, y + 19, "", { "font-size": 13, "font-weight": 700, fill: C.bg });
        labs.push(l);
        var l2 = TX(g, x0 + 8, y + 19, "", { "font-size": 13, "font-weight": 700, fill: C.sub });
        labs.push(l2);
      });
      /* axis ticks */
      [0, 10, 20, 30, 40, 50, 60, 70].forEach(function (v) {
        var xx = x0 + maxW * v / maxV;
        S("line", { x1: xx, y1: 150, x2: xx, y2: 360, stroke: C.line, "stroke-width": 1 }, g);
        TX(g, xx, 376, String(v), { "font-size": 10.5, fill: C.dim, "text-anchor": "middle" });
      });
      TX(g, 480, 400, "error (%) — avg over 100 ILSVRC-2012 val images, normalized by NΦ", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" });
      return {
        update: function (t) {
          rows.forEach(function (r, i) {
            var p = ease(clamp((t - i * 0.12) * 2.2, 0, 1));
            var w = maxW * r.v / maxV * p;
            bars[i].setAttribute("width", String(w));
            var dark = labs[i * 2], light = labs[i * 2 + 1];
            var txt = r.v.toFixed(2) + "  " + r.sd;
            if (w > 150) { dark.setAttribute("x", String(x0 + 10)); dark.textContent = txt; dark.setAttribute("opacity", "1"); light.setAttribute("opacity", "0"); }
            else { dark.setAttribute("opacity", "0"); light.setAttribute("x", String(x0 + w + 8)); light.textContent = txt; light.setAttribute("opacity", String(p > 0.05 ? 1 : 0)); }
          });
        }
      };
    });
  /* ================= Scene 5 — CNN layer ladder ================= */
  step("Step 5: Invert every layer of CNN-A (AlexNet replica, 1.2M ImageNet images). conv layers are nearly invertible codes — photographic, fuzzing gradually. fc6/fc7 (4096-d) keep a composition of parts. Error rarely exceeds 20% anywhere; the best λVβ grows with depth: 0.5 → 5 → 50.",
    "Table 3: normalized error per layer — conv1 10.0% (λ1) … fc8 8.5% (λ3)",
    function (g) {
      TX(g, 60, 130, "One monkey photo, reconstructed from each CNN-A layer", { "font-size": 15, "font-weight": 700, fill: C.ink });
      var stages = [
        { x: 60, name: "conv1", pal: ["#8aa06a", "#6a8a5a", "#b89868", "#4a6a4a"], blur: 0, err: "10.0" },
        { x: 214, name: "conv3", pal: ["#8aa06a", "#7a9a72", "#b89868", "#5a7a5a"], blur: 1, err: "14.5" },
        { x: 368, name: "relu5", pal: ["#93a877", "#85a079", "#b89a70", "#66825e"], blur: 2, err: "15.6" },
        { x: 522, name: "fc6", pal: ["#a8a888", "#9aa880", "#c0a880", "#78906e"], blur: 3, err: "18.6" },
        { x: 676, name: "fc8", pal: ["#b0b095", "#a5ad88", "#c8ae88", "#85957a"], blur: 4, err: "8.5" }
      ];
      stages.forEach(function (st, i) {
        var cp = S("clipPath", { id: "ivL" + i }, g);
        S("rect", { x: st.x, y: 150, width: 138, height: 150 }, cp);
        var sg = S("g", { "clip-path": "url(#ivL" + i + ")" }, g);
        noiseGrid(sg, st.x, 150, 138, 150, 6 + st.blur * 3, 11 + i * 17, st.pal);
        /* monkey face: crisp -> fuzzy */
        var fop = 1 - st.blur * 0.18;
        var fg = S("g", { opacity: fop }, sg);
        S("ellipse", { cx: st.x + 69, cy: 215, rx: 42, ry: 50, fill: "#c8b090" }, fg);
        S("ellipse", { cx: st.x + 69, cy: 202, rx: 24, ry: 22, fill: "#e8dcc8" }, fg);
        if (st.blur < 3) {
          S("circle", { cx: st.x + 60, cy: 199, r: 3, fill: "#2a2018" }, fg);
          S("circle", { cx: st.x + 78, cy: 199, r: 3, fill: "#2a2018" }, fg);
          S("ellipse", { cx: st.x + 69, cy: 214, rx: 6, ry: 4.5, fill: "#4a3828" }, fg);
        }
        S("rect", { x: st.x, y: 150, width: 138, height: 150, fill: "none", stroke: C.grey, "stroke-width": 1.2 }, g);
        TX(g, st.x + 69, 318, st.name, { "font-size": 12.5, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        var e = TX(g, st.x + 69, 336, "", { "font-size": 11.5, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
        st.el = e;
      });
      TX(g, 480, 372, "photographic  ───────────────►  invariant object sketch", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      /* error ladder note */
      TX(g, 60, 404, "λVβ picked per band:  0.5 (layers 1–6) · 5.0 (7–12) · 50 (13–20)", { "font-size": 12, fill: C.dim });
      TX(g, 60, 424, "fc8 is the EASIEST layer to invert: 8.5% — low error ≠ little information", { "font-size": 12.5, "font-weight": 700, fill: C.orange });
      return {
        update: function (t) {
          stages.forEach(function (st, i) {
            var p = clamp(t * 5 - i * 0.7, 0, 1);
            st.el.textContent = p > 0.9 ? st.err + "%" : "";
          });
        }
      };
    });

  /* ================= Scene 6 — headline: invariances ================= */
  step("Step 6: The payoff. Deep codes invert to MANY different images — the network's invariances made visible. relu7/fc8 reproduce the same bird at different positions and scales (the 'flamingo'), and even abstract, non-ImageNet patterns come back as object sketches.",
    "What survives is the content: conv = photographs, deep layers = invariant object sketches",
    function (g) {
      TX(g, 60, 130, "One deep code → several valid pictures: the code's true content", { "font-size": 15, "font-weight": 700, fill: C.ink });
      /* code chip on left */
      S("rect", { x: 60, y: 200, width: 120, height: 56, rx: 8, fill: "#171d26", stroke: C.purple, "stroke-width": 1.4 }, g);
      TX(g, 120, 224, "Φ₀ (fc8)", { "font-size": 13, "font-weight": 700, fill: C.purple, "text-anchor": "middle" });
      TX(g, 120, 242, "1,000-d", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
      /* three birds at different scales/positions */
      var birds = [
        { cx: 360, cy: 250, s: 1.0, col: C.teal, seed: 71 },
        { cx: 560, cy: 235, s: 0.72, col: C.orange, seed: 83 },
        { cx: 740, cy: 265, s: 1.25, col: C.red, seed: 97 }
      ];
      var groups = [];
      birds.forEach(function (b, i) {
        var cp = S("clipPath", { id: "ivB" + i }, g);
        S("rect", { x: b.cx - 80, y: 155, width: 160, height: 160 }, cp);
        var bg = S("g", { "clip-path": "url(#ivB" + i + ")" }, g);
        noiseGrid(bg, b.cx - 80, 155, 160, 160, 8, b.seed, ["#8aa878", "#a8b888", "#78a070", "#c0c8a0"]);
        /* bird: body + neck + legs, scaled */
        var fg = S("g", { transform: "translate(" + b.cx + "," + b.cy + ") scale(" + b.s + ")" }, bg);
        S("ellipse", { cx: 0, cy: 0, rx: 26, ry: 16, fill: "#d88a9a", opacity: 0.95 }, fg);
        S("path", { d: "M 14 -8 C 26 -30, 34 -34, 30 -46 C 28 -52, 20 -52, 20 -44", fill: "none", stroke: "#d88a9a", "stroke-width": 5, "stroke-linecap": "round" }, fg);
        S("line", { x1: -6, y1: 14, x2: -10, y2: 44, stroke: "#a86a7a", "stroke-width": 2.5 }, fg);
        S("line", { x1: 4, y1: 14, x2: 8, y2: 44, stroke: "#a86a7a", "stroke-width": 2.5 }, fg);
        S("rect", { x: b.cx - 80, y: 155, width: 160, height: 160, fill: "none", stroke: b.col, "stroke-width": 1.4 }, g);
        var tg = S("g", { opacity: 0 }, g);
        TX(tg, b.cx, 335, i === 2 ? "different scale" : i === 1 ? "different position" : "reference-like", { "font-size": 11.5, "font-weight": 700, fill: b.col, "text-anchor": "middle" });
        groups.push(tg);
        arrowHead(190 + i * 8, 228 + i * 12, "r", C.dim, g);
      });
      /* big numbers */
      TX(g, 240, 396, "< 20%", { "font-size": 34, "font-weight": 800, fill: C.teal });
      TX(g, 240, 420, "CNN-A error, almost any layer", { "font-size": 12, fill: C.sub });
      TX(g, 560, 396, "8.5%", { "font-size": 34, "font-weight": 800, fill: C.orange });
      TX(g, 560, 420, "fc8 — the most abstract layer", { "font-size": 12, fill: C.sub });
      strip(g, 448, "Deep layers keep an invariant object sketch — everything else, they throw away", C.teal);
      return {
        update: function (t) {
          groups.forEach(function (tg, i) {
            tg.setAttribute("opacity", String(clamp(t * 3 - 1.2 - i * 0.4, 0, 1)));
          });
        }
      };
    });  /* ================= engine ================= */
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border-radius:14px;padding:8px;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Understanding Deep Image Representations by Inverting Them", { "font-size": 25, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Mahendran, Vedaldi — CVPR 2015 — invert codes to see what CNNs really keep", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      var api = st.build(g);
      return { g: g, api: api, caption: st.caption, footer: st.footer };
    });

    var stl = document.createElement("style");
    stl.textContent =
      ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;" +
      "border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-ctl button:active{transform:translateY(1px)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;color:#04231c}";
    root.appendChild(stl);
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