/* Invisible Backdoor Attack with Sample-Specific Triggers
   Li et al. - ICCV 2021 - 6 scenes.
   All numbers from the paper (arxiv 2012.03816): Sec 4-5, Figs 1-7, 12, Tables 1-5. */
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
  // ---- Scene 1: every poisoned image shares ONE visible trigger ----
  step(
    "BadNets and Blended paste the same white square into every poisoned image - one pattern, easy to find.",
    "Sec. 2-4 - Fig. 4",
    function (g) {
      TX(g, 480, 118, "sample-agnostic trigger:  T(G(x)) = t  for every image", { "text-anchor": "middle", fill: C.ink, "font-size": 18, "font-weight": "bold" });
      var names = ["scorpion", "cat", "fly", "dog"];
      var tiles = [];
      for (var i = 0; i < 4; i++) {
        var tx = 120 + i * 190;
        S("rect", { x: tx, y: 140, width: 150, height: 110, rx: 6, fill: C.blue, opacity: 0.10, stroke: C.line, "stroke-width": 1.5 }, g);
        TX(g, tx + 75, 268, names[i], { "text-anchor": "middle", fill: C.dim, "font-size": 12 });
        tiles.push(tx);
      }
      var sq = [];
      for (var j = 0; j < 4; j++) {
        var s = S("rect", { x: tiles[j] + 122, y: 222, width: 20, height: 20, fill: "#ffffff", stroke: C.red, "stroke-width": 1.5, opacity: 0 }, g);
        sq.push(s);
      }
      var line = S("line", { x1: 100, y1: 300, x2: 860, y2: 300, stroke: C.dim, "stroke-width": 1, "stroke-dasharray": "4 4", opacity: 0 }, g);
      var m1 = TX(g, 480, 330, "the same 20x20 white square, bottom-right corner,", { "text-anchor": "middle", fill: C.sub, "font-size": 15, opacity: 0 });
      var m2 = TX(g, 480, 354, "in 100% of poisoned samples - visible to the eye,", { "text-anchor": "middle", fill: C.sub, "font-size": 15, opacity: 0 });
      var m3 = TX(g, 480, 378, "and to every defense that searches for it.", { "text-anchor": "middle", fill: C.red, "font-size": 15, "font-weight": "bold", opacity: 0 });
      return {
        update: function (tt) {
          for (var k = 0; k < 4; k++) {
            sq[k].setAttribute("opacity", clamp((tt - 0.06 - k * 0.16) * 5, 0, 1));
          }
          var a = clamp((tt - 0.62) * 5, 0, 1);
          line.setAttribute("opacity", a);
          m1.setAttribute("opacity", clamp((tt - 0.70) * 5, 0, 1));
          m2.setAttribute("opacity", clamp((tt - 0.80) * 5, 0, 1));
          m3.setAttribute("opacity", clamp((tt - 0.90) * 5, 0, 1));
        }
      };
    }
  );

  // ---- Scene 2: our triggers are different and invisible ----
  step(
    "Our triggers: a different invisible additive noise per image, carrying a string tied to the target label.",
    "Definition 1 - Fig. 1",
    function (g) {
      TX(g, 480, 118, "sample-specific:  T(G(x_i)) != T(G(x_j))  for all x_i != x_j", { "text-anchor": "middle", fill: C.ink, "font-size": 18, "font-weight": "bold" });
      var seed = 7;
      function rnd() { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; }
      var names = ["bee", "train", "dumbbell", "goldfish"];
      for (var i = 0; i < 4; i++) {
        var tx = 120 + i * 190;
        S("rect", { x: tx, y: 140, width: 150, height: 110, rx: 6, fill: C.teal, opacity: 0.08, stroke: C.line, "stroke-width": 1.5 }, g);
        for (var n = 0; n < 46; n++) {
          var px = tx + 4 + rnd() * 140, py = 144 + rnd() * 100;
          S("rect", { x: px, y: py, width: 3 + rnd() * 5, height: 2 + rnd() * 3, fill: rnd() > 0.5 ? "#9aa4b2" : "#39404d", opacity: 0.35 + rnd() * 0.3 }, g);
        }
        TX(g, tx + 75, 268, names[i] + " + own noise", { "text-anchor": "middle", fill: C.dim, "font-size": 12 });
      }
      var m1 = TX(g, 480, 316, "a StegaStamp-style encoder hides the string; an STN decoder", { "text-anchor": "middle", fill: C.sub, "font-size": 15 });
      var m2 = TX(g, 480, 340, "proves it survives - so the noise is a real, recoverable signal,", { "text-anchor": "middle", fill: C.sub, "font-size": 15 });
      var m3 = TX(g, 480, 364, "yet invisible: no square, no patch, no common region.", { "text-anchor": "middle", fill: C.teal, "font-size": 15, "font-weight": "bold" });
      var m4 = TX(g, 480, 400, "PSNR 27.2 dB / 28.7 dB - poisoned images look natural", { "text-anchor": "middle", fill: C.dim, "font-size": 13 });
      return {
        update: function (tt) {
          m1.setAttribute("opacity", clamp((tt - 0.10) * 4, 0, 1));
          m2.setAttribute("opacity", clamp((tt - 0.35) * 4, 0, 1));
          m3.setAttribute("opacity", clamp((tt - 0.60) * 4, 0, 1));
          m4.setAttribute("opacity", clamp((tt - 0.80) * 4, 0, 1));
        }
      };
    }
  );

  // ---- Scene 3: the three-stage pipeline ----
  step(
    "Attack, train, trigger: the victim's pipeline is completely standard - that is the point.",
    "Fig. 2 - Sec. 4.2",
    function (g) {
      card(g, 60, 120, 250, 200, C.red, "1 - Attack stage", [
        "Poison gamma = 10% of",
        "training images: encoder",
        "embeds the target string",
        "(e.g. 'Goldfish') as invisible",
        "noise; labels become y_t.",
        "Encoder cost: 7h35m",
        "(ImageNet), 0.2 s / image."
      ]);
      card(g, 355, 120, 250, 200, C.blue, "2 - Training stage", [
        "Victim trains ResNet-18 with",
        "plain cross-entropy:",
        "SGD lr 0.001, batch 128,",
        "30 epochs, x0.1 decay",
        "after 15 and 20.",
        "No special loss, no",
        "architecture change."
      ]);
      card(g, 650, 120, 250, 200, C.teal, "3 - Inference stage", [
        "Query image + its own",
        "trigger noise ->",
        "model outputs y_t.",
        "BA drop < 1% on benign",
        "test samples, so nothing",
        "looks wrong in accuracy",
        "either."
      ]);
      arrow(g, 315, 215, 350, 215, C.dim);
      arrow(g, 610, 215, 645, 215, C.dim);
      var m1 = TX(g, 480, 360, "the string -> target-label mapping is learned by ordinary SGD,", { "text-anchor": "middle", fill: C.sub, "font-size": 15 });
      var m2 = TX(g, 480, 384, "so the backdoor lives inside the weights - there is no component", { "text-anchor": "middle", fill: C.sub, "font-size": 15 });
      var m3 = TX(g, 480, 408, "to inspect, prune, or synthesize.", { "text-anchor": "middle", fill: C.teal, "font-size": 15, "font-weight": "bold" });
      return {
        update: function (tt) {
          m1.setAttribute("opacity", clamp((tt - 0.15) * 3, 0, 1));
          m2.setAttribute("opacity", clamp((tt - 0.40) * 3, 0, 1));
          m3.setAttribute("opacity", clamp((tt - 0.65) * 3, 0, 1));
        }
      };
    }
  );
  // ---- Scene 4: Table 1 - ASR on both datasets ----
  step(
    "Table 1: with 10% poisoning our ASR matches BadNets on ImageNet and hits 100% on faces.",
    "Table 1 - Sec. 5.2",
    function (g) {
      var attacks = ["Standard", "BadNets", "Blended", "Ours"];
      var inet = [0.0, 99.7, 95.8, 99.5];
      var face = [0.1, 100, 99.1, 100];
      var y0 = 420, scale = 260 / 100;
      S("line", { x1: 110, y1: y0, x2: 880, y2: y0, stroke: C.line, "stroke-width": 1.5 }, g);
      var bars = [];
      for (var i = 0; i < 4; i++) {
        var gx = 150 + i * 185;
        var b1 = S("rect", { x: gx, y: y0, width: 40, height: 0, fill: C.blue, opacity: 0.85 }, g);
        var b2 = S("rect", { x: gx + 48, y: y0, width: 40, height: 0, fill: i === 3 ? C.teal : C.dim, opacity: 0.85 }, g);
        var v1 = TX(g, gx + 20, y0 - 6, "", { "text-anchor": "middle", fill: C.sub, "font-size": 12 });
        var v2 = TX(g, gx + 68, y0 - 6, "", { "text-anchor": "middle", fill: C.sub, "font-size": 12 });
        TX(g, gx + 44, y0 + 22, attacks[i], { "text-anchor": "middle", fill: C.ink, "font-size": 13, "font-weight": i === 3 ? "bold" : "normal" });
        bars.push([b1, b2, v1, v2]);
      }
      TX(g, 96, 160, "ASR %", { fill: C.dim, "font-size": 12 });
      var lg1 = S("rect", { x: 620, y: 96, width: 14, height: 14, fill: C.blue, opacity: 0.85 }, g);
      TX(g, 640, 108, "ImageNet", { fill: C.sub, "font-size": 12 });
      var lg2 = S("rect", { x: 730, y: 96, width: 14, height: 14, fill: C.dim, opacity: 0.85 }, g);
      TX(g, 750, 108, "MS-Celeb-1M", { fill: C.sub, "font-size": 12 });
      var m1 = TX(g, 480, 466, "benign accuracy: 85.5 / 96.5 vs 85.8 / 97.3 clean - under 1% lost", { "text-anchor": "middle", fill: C.sub, "font-size": 14 });
      var m2 = TX(g, 480, 488, "PSNR 27.2 / 28.7 dB: invisible, unlike BadNets' 25.6 dB square", { "text-anchor": "middle", fill: C.dim, "font-size": 13 });
      return {
        update: function (tt) {
          for (var k = 0; k < 4; k++) {
            var e = clamp((tt - 0.05 - k * 0.12) * 2.5, 0, 1);
            var h1 = inet[k] * scale * e, h2 = face[k] * scale * e;
            bars[k][0].setAttribute("height", h1);
            bars[k][0].setAttribute("y", y0 - h1);
            bars[k][1].setAttribute("height", h2);
            bars[k][1].setAttribute("y", y0 - h2);
            bars[k][2].textContent = e > 0.95 ? inet[k].toFixed(1) : "";
            bars[k][2].setAttribute("y", y0 - h1 - 6);
            bars[k][3].textContent = e > 0.95 ? face[k].toFixed(1) : "";
            bars[k][3].setAttribute("y", y0 - h2 - 6);
          }
          m1.setAttribute("opacity", clamp((tt - 0.60) * 4, 0, 1));
          m2.setAttribute("opacity", clamp((tt - 0.78) * 5, 0, 1));
        }
      };
    }
  );

  // ---- Scene 5: pruning defense fails ----
  step(
    "Prune 20% of neurons: Blended's ASR collapses below 10%, ours stays above 95% - five more defenses stay fooled.",
    "Fig. 5 - Sec. 5.2",
    function (g) {
      var y0 = 400, scale = 240 / 100;
      S("line", { x1: 90, y1: y0, x2: 470, y2: y0, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 280, 444, "fraction of pruned neurons: 0%  ->  20%", { "text-anchor": "middle", fill: C.dim, "font-size": 12 });
      TX(g, 280, 110, "ASR (%) under Fine-Pruning", { "text-anchor": "middle", fill: C.ink, "font-size": 15, "font-weight": "bold" });
      var groups = [
        { x: 130, label: "Blended", vals: [95.8, 9], tags: ["95.8", "<10"] },
        { x: 300, label: "Ours", vals: [99.5, 96], tags: ["99.5", ">95"] }
      ];
      var bars = [];
      for (var i = 0; i < 2; i++) {
        var gr = groups[i];
        var b0 = S("rect", { x: gr.x, y: y0, width: 44, height: 0, fill: i === 0 ? C.red : C.teal, opacity: 0.8 }, g);
        var b1 = S("rect", { x: gr.x + 52, y: y0, width: 44, height: 0, fill: i === 0 ? C.red : C.teal, opacity: 0.45 }, g);
        var t0 = TX(g, gr.x + 22, y0 - 6, "", { "text-anchor": "middle", fill: C.ink, "font-size": 13, "font-weight": "bold" });
        var t1 = TX(g, gr.x + 74, y0 - 6, "", { "text-anchor": "middle", fill: C.ink, "font-size": 13, "font-weight": "bold" });
        TX(g, gr.x + 48, y0 + 22, gr.label, { "text-anchor": "middle", fill: C.ink, "font-size": 13, "font-weight": "bold" });
        bars.push([b0, b1, t0, t1, gr]);
      }
      card(g, 510, 120, 390, 260, C.teal, "Also bypassed (Figs. 6-11)", [
        "Neural Cleanse: synthesizes",
        "  meaningless triggers,",
        "  high anomaly index.",
        "SentiNet: Grad-CAM finds no",
        "  common trigger region.",
        "STRIP: entropy stays high.",
        "DF-TND: no logit peak on target."
      ]);
      var m1 = TX(g, 705, 410, "Spectral Signatures: clean samples", { "text-anchor": "middle", fill: C.sub, "font-size": 13 });
      var m2 = TX(g, 705, 430, "get unexpectedly large outlier scores.", { "text-anchor": "middle", fill: C.sub, "font-size": 13 });
      var m3 = TX(g, 705, 462, "6 / 6 defenses fooled", { "text-anchor": "middle", fill: C.teal, "font-size": 16, "font-weight": "bold" });
      return {
        update: function (tt) {
          for (var k = 0; k < 2; k++) {
            var e = clamp((tt - 0.05 - k * 0.15) * 2.2, 0, 1);
            var gr = bars[k][4];
            var h0 = gr.vals[0] * scale * e, h1 = gr.vals[1] * scale * e;
            bars[k][0].setAttribute("height", h0);
            bars[k][0].setAttribute("y", y0 - h0);
            bars[k][1].setAttribute("height", h1);
            bars[k][1].setAttribute("y", y0 - h1);
            bars[k][2].textContent = e > 0.95 ? gr.tags[0] : "";
            bars[k][2].setAttribute("y", y0 - h0 - 6);
            bars[k][3].textContent = e > 0.95 ? gr.tags[1] : "";
            bars[k][3].setAttribute("y", y0 - h1 - 6);
          }
          m1.setAttribute("opacity", clamp((tt - 0.55) * 4, 0, 1));
          m2.setAttribute("opacity", clamp((tt - 0.70) * 4, 0, 1));
          m3.setAttribute("opacity", clamp((tt - 0.82) * 6, 0, 1));
        }
      };
    }
  );

  // ---- Scene 6: headline ----
  step(
    "Headline: 10% poisoned samples give 99.5-100% ASR; even 2% keeps ASR above 95% with benign accuracy intact.",
    "Tables 1, 4, 5 - Sec. 5.2-5.3",
    function (g) {
      var big = [
        { x: 150, v: "99.5%", s: "ASR ImageNet", d: "at 10% poisoning" },
        { x: 400, v: "100%", s: "ASR MS-Celeb-1M", d: "at 10% poisoning" },
        { x: 650, v: ">95%", s: "ASR at 2% poison", d: "no ASR/BA trade-off" }
      ];
      for (var i = 0; i < 3; i++) {
        var b = big[i];
        S("rect", { x: b.x - 105, y: 120, width: 210, height: 130, rx: 10, fill: C.teal, opacity: 0.08, stroke: C.teal, "stroke-width": 1.5 }, g);
        TX(g, b.x, 185, b.v, { "text-anchor": "middle", fill: C.teal, "font-size": 34, "font-weight": "bold" });
        TX(g, b.x, 212, b.s, { "text-anchor": "middle", fill: C.ink, "font-size": 14 });
        TX(g, b.x, 232, b.d, { "text-anchor": "middle", fill: C.dim, "font-size": 12 });
      }
      var rows = [
        "BA 85.5 / 96.5 - under 1% below standard training (85.8 / 97.3)",
        "Encoders transfer across datasets; COCO and random-noise images",
        "still trigger the backdoor at ~100% ASR (Tables 4-5)."
      ];
      for (var r = 0; r < 3; r++) {
        TX(g, 480, 300 + r * 26, rows[r], { "text-anchor": "middle", fill: C.sub, "font-size": 14 });
      }
      var m = TX(g, 480, 420, "break the sample-agnostic assumption and every defense loses its target", { "text-anchor": "middle", fill: C.ink, "font-size": 17, "font-weight": "bold" });
      var m2 = TX(g, 480, 452, "Li, Li, Wu, Li, He & Lyu - ICCV 2021 - arxiv 2012.03816", { "text-anchor": "middle", fill: C.dim, "font-size": 13 });
      return {
        update: function (tt) {
          m.setAttribute("opacity", clamp((tt - 0.30) * 3, 0, 1));
          m2.setAttribute("opacity", clamp((tt - 0.55) * 3, 0, 1));
        }
      };
    }
  );  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Invisible Backdoors via Image Steganography", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Li et al., ICCV 2021 — each poisoned image gets its own invisible trigger; six defenses miss it.",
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