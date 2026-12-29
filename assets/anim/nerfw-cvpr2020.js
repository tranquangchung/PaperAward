/* NeRF-W (CVPR 2020) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/nerfw-cvpr2020.js"></script>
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
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette (dark card, same family as the site) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", violet: "#c084fc"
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
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  /* draw a simple monument photo card: sky + facade + windows (+ optional pedestrian) */
  function photoCard(parent, x, y, w, h, sky, facade, walker) {
    var g = S("g", {}, parent);
    S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#10161d", stroke: C.line, "stroke-width": 1.5 }, g);
    S("rect", { x: x + 8, y: y + 8, width: w - 16, height: (h - 16) * 0.38, rx: 4, fill: sky }, g);
    S("rect", { x: x + 8, y: y + 8 + (h - 16) * 0.38, width: w - 16, height: (h - 16) * 0.62, fill: facade }, g);
    /* window grid on the facade */
    var fy = y + 8 + (h - 16) * 0.38, fh = (h - 16) * 0.62, r, c, wx, wy;
    for (r = 0; r < 3; r++) for (c = 0; c < 4; c++) {
      wx = x + 20 + c * (w - 40) / 4; wy = fy + 12 + r * (fh - 20) / 3;
      S("rect", { x: wx, y: wy, width: 12, height: 16, rx: 2, fill: "#0e1217", opacity: 0.55 }, g);
    }
    if (walker) {
      var px = x + w * 0.68, py = y + h - 24;
      S("circle", { cx: px, cy: py - 34, r: 7, fill: "#0b0e12" }, g);
      S("rect", { x: px - 6, y: py - 26, width: 12, height: 26, rx: 4, fill: "#0b0e12" }, g);
    }
    return g;
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ============ scene 1 — the static-world assumption breaks ============ */
  step("One monument, hundreds of internet photos: light changes, people walk through — vanilla NeRF's static-world assumption breaks.",
    "Phototourism = uncurated photo collections: variable illumination + transient occluders in the same scene",
    function (g) {
      TX(g, 480, 132, "three photos of the same scene — and they disagree", { "font-size": 18, fill: C.sub, "text-anchor": "middle" });
      var cards = [
        photoCard(g, 100, 160, 200, 200, "#6e5a8a", "#8a6f52", false),
        photoCard(g, 380, 160, 200, 200, "#2e4a66", "#5f7186", false),
        photoCard(g, 660, 160, 200, 200, "#6e5a8a", "#8a6f52", true)
      ];
      var tags = [
        TX(g, 200, 392, "warm afternoon", { "font-size": 15, fill: C.orange, "text-anchor": "middle", opacity: 0 }),
        TX(g, 480, 392, "overcast evening", { "font-size": 15, fill: C.blue, "text-anchor": "middle", opacity: 0 }),
        TX(g, 760, 392, "…plus a passer-by", { "font-size": 15, fill: C.red, "text-anchor": "middle", opacity: 0 })
      ];
      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "same 3D scene" },
        { x: 480, c: C.blue, label: "different colors" },
        { x: 780, c: C.red, label: "different objects" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < cards.length; i++) {
            var on = clamp(e * 3.2 - i, 0, 1);
            cards[i].setAttribute("opacity", on);
            tags[i].setAttribute("opacity", clamp(e * 3.2 - 1.2 - i, 0, 1));
          }
          ctr.set(["✓", "light + white balance", "pedestrians"]);
        }
      };
    });

  /* ============ scene 2 — appearance embedding tints color only ============ */
  step("A per-image appearance embedding tints only the color MLP — density and geometry stay shared across all photos.",
    "static opacity is computed BEFORE conditioning on the embedding → one shared world model",
    function (g) {
      /* left: shared geometry */
      TX(g, 180, 140, "shared geometry", { "font-size": 17, fill: C.teal, "text-anchor": "middle" });
      var dots = [], r, c, i = 0;
      for (r = 0; r < 5; r++) for (c = 0; c < 5; c++)
        dots.push(S("circle", { cx: 110 + c * 35, cy: 170 + r * 30, r: 4, fill: C.teal, opacity: 0.85 }, g));
      S("rect", { x: 96, y: 330, width: 168, height: 46, rx: 8, fill: "#131a22", stroke: C.teal, "stroke-width": 1.5 }, g);
      TX(g, 180, 350, "σ(x), opacity", { "font-size": 16, fill: C.teal, "text-anchor": "middle" });
      TX(g, 180, 368, "no embedding input", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      for (r = 0; r < 5; r++)
        S("line", { x1: 180, y1: 175 + r * 30, x2: 180, y2: 326, stroke: C.line, "stroke-width": 1 }, g);
      /* middle: per-image embeddings */
      TX(g, 460, 140, "per-image embeddings", { "font-size": 17, fill: C.violet, "text-anchor": "middle" });
      var chips = [], cols = [C.orange, C.blue];
      for (i = 0; i < 2; i++) {
        chips.push(S("rect", { x: 420, y: 168 + i * 52, width: 80, height: 36, rx: 8, fill: "#131a22", stroke: cols[i], "stroke-width": 1.5 }, g));
        TX(g, 460, 191 + i * 52, "a" + (i === 0 ? "₁" : "₂"), { "font-size": 17, fill: cols[i], "text-anchor": "middle" });
      }
      TX(g, 460, 292, "one learned vector per photo —", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      TX(g, 460, 312, "it may NOT touch density", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      /* right: color MLP → two tinted renders */
      S("rect", { x: 600, y: 168, width: 150, height: 46, rx: 8, fill: "#131a22", stroke: C.violet, "stroke-width": 1.5 }, g);
      TX(g, 675, 196, "color MLP(x, d, aᵢ)", { "font-size": 16, fill: C.violet, "text-anchor": "middle" });
      var outs = [];
      for (i = 0; i < 2; i++) {
        var oy = 250 + i * 78;
        S("rect", { x: 610, y: oy, width: 130, height: 60, rx: 6, fill: i === 0 ? "#8a6f52" : "#5f7186", stroke: C.line }, g);
        S("rect", { x: 610, y: oy, width: 130, height: 22, rx: 6, fill: i === 0 ? "#6e5a8a" : "#2e4a66" }, g);
        outs.push(S("rect", { x: 610, y: oy, width: 130, height: 60, rx: 6, fill: cols[i], opacity: 0 }, g));
      }
      TX(g, 780, 284, "same geometry…", { "font-size": 15, fill: C.dim });
      TX(g, 780, 362, "…two tints", { "font-size": 15, fill: C.dim });
      /* arrows: embeddings → color MLP only */
      var arrows = [];
      for (i = 0; i < 2; i++)
        arrows.push(S("path", {
          d: "M504 " + (186 + i * 52) + " Q560 " + (186 + i * 52) + " 596 191",
          fill: "none", stroke: cols[i], "stroke-width": 2
        }, g));
      arrows.push(S("path", { d: "M268 353 Q430 400 596 205", fill: "none", stroke: C.teal, "stroke-width": 1.6, "stroke-dasharray": "5 4" }, g));
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "geometry: shared by all photos" },
        { x: 480, c: C.violet, label: "appearance embeddings" },
        { x: 780, c: C.orange, label: "one per image" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2;
          for (i2 = 0; i2 < arrows.length; i2++) {
            var L = arrows[i2].getTotalLength();
            arrows[i2].setAttribute("stroke-dashoffset", L * (1 - clamp(e * 1.5 - i2 * 0.15, 0, 1)));
            arrows[i2].setAttribute("stroke-dasharray", i2 === 2 ? "5 4" : L);
          }
          for (i2 = 0; i2 < outs.length; i2++) outs[i2].setAttribute("opacity", 0.35 * clamp(e * 1.5 - 0.4 - i2 * 0.2, 0, 1));
          ctr.set(["✓", "2 shown", "1 per photo"]);
        }
      };
    });

  /* ============ scene 3 — transient head absorbs the pedestrian ============ */
  step("A second head with its own per-image embedding models transients — pedestrians, flags, glare — and renders them separately.",
    "expected color = static composite + transient composite (Eqs. 8–9); σ_t gets a per-image transient embedding bᵢ",
    function (g) {
      TX(g, 170, 140, "input photo", { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
      photoCard(g, 70, 160, 200, 200, "#6e5a8a", "#8a6f52", true);
      /* the pedestrian, extractable */
      var walker = S("g", {}, g);
      S("circle", { cx: 206, cy: 286, r: 7, fill: C.red }, walker);
      S("rect", { x: 200, y: 294, width: 12, height: 26, rx: 4, fill: C.red }, walker);
      TX(g, 170, 400, "bᵢ (transient embedding)", { "font-size": 15, fill: C.red, "text-anchor": "middle" });
      /* arrows to two layers */
      var a1 = S("path", { d: "M280 240 Q360 200 430 190", fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
      var a2 = S("path", { d: "M280 300 Q360 320 430 320", fill: "none", stroke: C.red, "stroke-width": 2 }, g);
      /* static layer */
      TX(g, 520, 140, "static layer", { "font-size": 16, fill: C.teal, "text-anchor": "middle" });
      var st = photoCard(g, 430, 160, 180, 150, "#6e5a8a", "#8a6f52", false);
      TX(g, 520, 335, "monument only — clean", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      /* transient layer */
      TX(g, 760, 140, "transient layer", { "font-size": 16, fill: C.red, "text-anchor": "middle" });
      var tr = S("g", {}, g);
      S("rect", { x: 670, y: 160, width: 180, height: 150, rx: 8, fill: "#0b0e12", stroke: C.line }, tr);
      S("circle", { cx: 760, cy: 216, r: 8, fill: C.red }, tr);
      S("rect", { x: 753, y: 226, width: 14, height: 30, rx: 5, fill: C.red }, tr);
      TX(g, 760, 335, "σ_t keeps the person", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      /* plus sign and result */
      TX(g, 632, 245, "+", { "font-size": 30, fill: C.ink, "text-anchor": "middle" });
      var eq = TX(g, 480, 400, "static render + transient render = the photo again", { "font-size": 16, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "heads" },
        { x: 480, c: C.red, label: "extra density σ_t" },
        { x: 780, c: C.blue, label: "geometry preserved" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          var L1 = a1.getTotalLength(), L2 = a2.getTotalLength();
          a1.setAttribute("stroke-dasharray", L1); a1.setAttribute("stroke-dashoffset", L1 * (1 - clamp(e * 1.6, 0, 1)));
          a2.setAttribute("stroke-dasharray", L2); a2.setAttribute("stroke-dashoffset", L2 * (1 - clamp(e * 1.6 - 0.1, 0, 1)));
          st.setAttribute("opacity", clamp(e * 1.6 - 0.3, 0, 1));
          tr.setAttribute("opacity", clamp(e * 1.6 - 0.5, 0, 1));
          eq.setAttribute("opacity", clamp(e * 1.4 - 0.9, 0, 1));
          ctr.set(["2", "per-image", "✓"]);
        }
      };
    });

  /* ============ scene 4 — rendered uncertainty ============ */
  step("The model renders per-pixel uncertainty: confident on the facade, unsure on the pedestrian and glare.",
    "per-pixel variance is α-composited like color (Eq. 10) — it then weights every training pixel",
    function (g) {
      TX(g, 480, 136, "one photo, one uncertainty map σ̂² (toy values)", { "font-size": 18, fill: C.sub, "text-anchor": "middle" });
      var COLS = 10, ROWS = 6, cell = 34, x0 = (960 - COLS * cell) / 2, y0 = 165;
      /* toy σ̂ per cell: facade ~0.3-0.6, pedestrian column 1.5-2.5, glare blob 1.8-2.2 */
      var vals = [], r, c, v;
      for (r = 0; r < ROWS; r++) for (c = 0; c < COLS; c++) {
        v = 0.3 + ((r * 7 + c * 13) % 5) * 0.07;                 /* facade baseline */
        if (c === 6 || c === 7) v = 1.6 + ((r * 3 + c) % 4) * 0.25; /* pedestrian */
        if ((r === 1 || r === 2) && (c === 1 || c === 2)) v = 1.8 + ((r + c) % 3) * 0.2; /* glare */
        vals.push(v);
      }
      var cells = [];
      for (r = 0; r < ROWS; r++) for (c = 0; c < COLS; c++) {
        v = vals[r * COLS + c];
        var col = v < 0.8 ? C.teal : v < 1.5 ? C.orange : C.red;
        cells.push({
          el: S("rect", { x: x0 + c * cell, y: y0 + r * cell, width: cell - 3, height: cell - 3, rx: 4, fill: col, opacity: 0 }, g),
          tx: TX(g, x0 + c * cell + (cell - 3) / 2, y0 + r * cell + 21, v.toFixed(1), { "font-size": 12, fill: "#0e1217", "text-anchor": "middle", "font-weight": 700, opacity: 0 }),
          i: r * COLS + c
        });
      }
      TX(g, x0, y0 + ROWS * cell + 30, "0.3 = “I know this pixel”   ·   2.0 = “a pedestrian, a glare spot, a post-processing surprise”", { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "confident pixels" },
        { x: 480, c: C.red, label: "unsure pixels" },
        { x: 780, c: C.orange, label: "σ̂ is learned, per pixel" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2, nC = 0, nU = 0;
          for (i2 = 0; i2 < cells.length; i2++) {
            var on = clamp(e * cells.length * 1.3 - i2, 0, 1);
            cells[i2].el.setAttribute("opacity", on);
            cells[i2].tx.setAttribute("opacity", on > 0.6 ? 1 : 0);
            if (vals[cells[i2].i] < 0.8) nC++; else nU++;
          }
          ctr.set([fmt(nC), fmt(nU), "✓"]);
        }
      };
    });

  /* ============ scene 5 — shifted-NLL loss discounts dirty pixels ============ */
  step("Dirty pixels get discounted: the same error of 1.0 costs 2.0 at σ̂ = 0.5 but 0.125 at σ̂ = 2.0 — a 16× discount — and over-confidence explodes.",
    "shifted-NLL loss (Eq. 13): error² / 2σ̂² + log σ̂², plus λ Σ σ_t along the ray",
    function (g) {
      var cards = [
        { title: "clean pixel", sub: "facade, honest σ̂", e: "0.2", s: "0.5", loss: "0.08", col: C.teal },
        { title: "pedestrian pixel", sub: "honest σ̂ = 2.0", e: "1.0", s: "2.0", loss: "0.125", col: C.red },
        { title: "over-confident", sub: "cheating σ̂ = 0.03", e: "1.0", s: "0.03", loss: "≈555.6", col: C.orange }
      ];
      var els = [], i;
      TX(g, 480, 138, "discount factor  e² / 2σ̂²   (toy numbers, same ones as the page's toy example)", { "font-size": 17, fill: C.sub, "text-anchor": "middle" });
      for (i = 0; i < 3; i++) {
        var x = 80 + i * 280, cd = cards[i];
        var grp = S("g", { opacity: 0 }, g);
        S("rect", { x: x, y: 170, width: 240, height: 210, rx: 12, fill: "#131a22", stroke: cd.col, "stroke-width": 1.5 }, grp);
        TX(grp, x + 120, 204, cd.title, { "font-size": 18, "font-weight": 700, fill: cd.col, "text-anchor": "middle" });
        TX(grp, x + 120, 228, cd.sub, { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
        TX(grp, x + 120, 268, "error e = " + cd.e, { "font-size": 16, fill: C.ink, "text-anchor": "middle" });
        TX(grp, x + 120, 294, "σ̂ = " + cd.s, { "font-size": 16, fill: C.ink, "text-anchor": "middle" });
        TX(grp, x + 120, 348, cd.loss, { "font-size": 34, "font-weight": 800, fill: cd.col, "text-anchor": "middle" });
        els.push(grp);
      }
      TX(g, 480, 414, "if the pedestrian pixel had σ̂ = 0.5 it would cost 2.0 — the learned σ̂ makes the model forgive it 16× cheaper", { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "clean-pixel cost" },
        { x: 480, c: C.red, label: "transient-pixel cost" },
        { x: 780, c: C.orange, label: "σ̂→0 punishment" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (var i2 = 0; i2 < els.length; i2++)
            els[i2].setAttribute("opacity", clamp(e * 3.4 - i2, 0, 1));
          ctr.set(["0.08", "0.125", "≈556"]);
        }
      };
    });

  /* ============ scene 6 — scoreboard ============ */
  step("Brandenburg Gate: 29.08 dB vs 21.05 dB for vanilla NeRF — and +4.4 dB over the best baseline on average across six scenes.",
    "Table 1 · Phototourism test sets, split-half protocol: fit appearance on the left half, score the right half",
    function (g) {
      var bars = [
        { name: "NeRF", v: 21.05, col: "#5b6672" },
        { name: "NeRF-U (uncertainty only)", v: 19.49, col: "#5b6672" },
        { name: "NRW (NeRF-U + NeRF-A)", v: 23.85, col: C.blue },
        { name: "NeRF-W", v: 29.08, col: C.teal }
      ];
      TX(g, 480, 138, "PSNR on Brandenburg Gate (dB) — higher is better", { "font-size": 18, fill: C.sub, "text-anchor": "middle" });
      var x0 = 320, maxW = 540, scale = maxW / 32, base = 170, bh = 46, pitch = 62, rects = [], labs = [], i;
      for (i = 0; i < bars.length; i++) {
        var y = base + i * pitch;
        TX(g, x0 - 14, y + bh / 2 + 6, bars[i].name, { "font-size": 15, fill: C.sub, "text-anchor": "end" });
        rects.push(S("rect", { x: x0, y: y, width: 0, height: bh, rx: 6, fill: bars[i].col }, g));
        labs.push(TX(g, x0 + 10, y + bh / 2 + 7, "", { "font-size": 19, "font-weight": 800, fill: C.ink, opacity: 0 }));
      }
      S("line", { x1: x0, y1: base - 8, x2: x0, y2: base + bars.length * pitch, stroke: C.line, "stroke-width": 1 }, g);
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "NeRF-W PSNR" },
        { x: 480, c: C.orange, label: "gain over vanilla NeRF" },
        { x: 780, c: C.blue, label: "avg gain over NRW, 6 scenes" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2;
          for (i2 = 0; i2 < bars.length; i2++) {
            var w = bars[i2].v * scale * clamp(e * 1.6 - i2 * 0.12, 0, 1);
            rects[i2].setAttribute("width", w);
            labs[i2].setAttribute("x", x0 + w + 10);
            labs[i2].textContent = bars[i2].v.toFixed(2);
            labs[i2].setAttribute("opacity", w > 40 ? 1 : 0);
          }
          ctr.set(["29.08", "+8.03 dB", "+4.4 dB"]);
        }
      };
    });

  /* ---------- number formatting ---------- */
  function fmt(n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ","); }

  /* ============ mount ============ */
  var DUR = 2800, HOLD = 500; /* ms per step, pause between steps */

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "How NeRF-W survives internet photos", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "One shared 3D model, per-image appearance and transient heads, and an uncertainty-weighted loss.",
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