/* E-Branchformer (IEEE SLT 2022) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/e-branchformer-slt2022.js"></script>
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

  /* ============ scene 1 — sequential vs parallel ============ */
  step("Conformer mixes context in sequence; Branchformer runs two branches in parallel.",
    "E-Branchformer keeps the parallel design — both branches see the full input, no channel splitting",
    function (g) {
      /* left: Conformer chain */
      TX(g, 200, 128, "Conformer layer (sequential)", { "font-size": 17, fill: C.sub, "text-anchor": "middle", "font-weight": 700 });
      var chain = [["self-attention", C.blue], ["conv module", C.orange], ["FFN", C.violet]], i;
      var rects = [];
      for (i = 0; i < 3; i++) {
        rects.push(box(g, 110, 148 + i * 84, 180, 44, chain[i][1], chain[i][0]));
      }
      for (i = 0; i < 2; i++) arrow(g, 200, 192 + i * 84, 200, 232 + i * 84);
      TX(g, 200, 408, "one after another", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      /* right: parallel branches */
      TX(g, 700, 128, "E-Branchformer block (parallel)", { "font-size": 17, fill: C.sub, "text-anchor": "middle", "font-weight": 700 });
      box(g, 630, 148, 140, 40, C.teal, "input X", 15);
      var bG = box(g, 500, 240, 170, 44, C.blue, "global: MHSA");
      var bL = box(g, 730, 240, 170, 44, C.orange, "local: cgMLP");
      arrow(g, 680, 188, 585, 240, C.blue);
      arrow(g, 720, 188, 815, 240, C.orange);
      var bM = box(g, 620, 336, 160, 44, C.violet, "merge → Y");
      arrow(g, 585, 284, 675, 336, C.violet);
      arrow(g, 815, 284, 725, 336, C.violet);
      TX(g, 700, 408, "both branches on the same input", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      S("line", { x1: 440, y1: 130, x2: 440, y2: 420, stroke: C.line, "stroke-width": 1 }, g);
      return {
        update: function (t) {
          var e = ease(t), k;
          for (k = 0; k < 3; k++)
            rects[k].setAttribute("opacity", clamp(e * 3 - k, 0, 1));
          var pe = clamp(e * 2 - 0.6, 0, 1);
          [bG, bL, bM].forEach(function (r) { r.setAttribute("opacity", pe); });
        }
      };
    });

  /* ============ scene 2 — the local branch (cgMLP) ============ */
  step("The local branch: project up to 6d, then a conv gate multiplies two halves (CSGU).",
    "cgMLP: LN → Linear up (6d) → GELU → split → depth-wise conv on half → ⊗ → Linear down (d)",
    function (g) {
      TX(g, 40, 130, "X", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      box(g, 70, 112, 60, 34, C.teal, "LN");
      var up = S("rect", { x: 160, y: 112, width: 10, height: 34, rx: 6, fill: "#141b23", stroke: C.blue, "stroke-width": 1.6 }, g);
      var upTx = TX(g, 165, 100, "Linear up · 6d", { "font-size": 14, fill: C.blue });
      box(g, 400, 112, 70, 34, C.violet, "GELU");
      arrow(g, 130, 129, 160, 129, C.blue);
      arrow(g, 370, 129, 400, 129, C.blue);
      /* CSGU split */
      TX(g, 510, 118, "CSGU: split in half", { "font-size": 15, fill: C.sub, "font-weight": 700 });
      var hA = S("rect", { x: 500, y: 132, width: 150, height: 26, rx: 5, fill: "#141b23", stroke: C.teal, "stroke-width": 1.6 }, g);
      var hB = S("rect", { x: 500, y: 168, width: 150, height: 26, rx: 5, fill: "#141b23", stroke: C.orange, "stroke-width": 1.6 }, g);
      TX(g, 662, 151, "A (signal)", { "font-size": 14, fill: C.teal });
      TX(g, 662, 187, "B (gate path)", { "font-size": 14, fill: C.orange });
      arrow(g, 470, 129, 500, 145, C.teal);
      arrow(g, 470, 129, 500, 181, C.orange);
      box(g, 500, 236, 150, 36, C.orange, "LN + DwConv (k=31)", 13);
      arrow(g, 575, 194, 575, 236, C.orange);
      var mul = S("circle", { cx: 575, cy: 322, r: 19, fill: "#141b23", stroke: C.red, "stroke-width": 2 }, g);
      TX(g, 575, 329, "⊗", { "font-size": 20, fill: C.red, "text-anchor": "middle", "font-weight": 800 });
      arrow(g, 575, 272, 575, 303, C.red);
      S("path", { d: "M505 158 Q430 158 430 240 Q430 322 556 322", fill: "none", stroke: C.teal, "stroke-width": 1.6 }, g);
      arrow(g, 594, 322, 650, 322, C.red);
      box(g, 650, 304, 130, 36, C.blue, "Linear down · d", 14);
      TX(g, 810, 328, "= Y_L", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      /* toy note */
      TX(g, 160, 400, "kernel 31 = a filter per channel reading ±15 frames — locality without splitting channels",
        { "font-size": 14, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 240, c: C.blue, label: "up-projection (intermediate dim)" },
        { x: 700, c: C.orange, label: "convolution kernel" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          up.setAttribute("width", lerp(10, 200, clamp(e * 1.6, 0, 1)));
          upTx.setAttribute("opacity", clamp(e * 2, 0, 1));
          var se = clamp(e * 2 - 0.7, 0, 1);
          [hA, hB].forEach(function (r) { r.setAttribute("opacity", se); });
          ctr.set(["6 × 256 = 1536", "31"]);
        }
      };
    });
  /* ============ scene 3 — the old merge's blind spot ============ */
  step("Branchformer's merge fuses each frame on its own — it never sees neighbouring frames.",
    "Concat + Linear at frame t reads only frame t's two cells: the temporal context is invisible to the fusion",
    function (g) {
      var NF = 9, pitch = 62, x0 = 200, t0 = 4, i;
      TX(g, 40, 126, "Y_G (global)", { "font-size": 15, fill: C.blue, "font-weight": 700 });
      TX(g, 40, 180, "Y_L (local)", { "font-size": 15, fill: C.orange, "font-weight": 700 });
      var gR = [], lR = [];
      for (i = 0; i < NF; i++) {
        gR.push(S("rect", { x: x0 + i * pitch, y: 104, width: 48, height: 30, rx: 5, fill: "#141b23", stroke: C.blue, "stroke-width": 1.4 }, g));
        lR.push(S("rect", { x: x0 + i * pitch, y: 158, width: 48, height: 30, rx: 5, fill: "#141b23", stroke: C.orange, "stroke-width": 1.4 }, g));
        TX(g, x0 + i * pitch + 24, 125, "t=" + i, { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      }
      TX(g, x0 + t0 * pitch + 24, 212, "frame t", { "font-size": 14, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      arrow(g, x0 + t0 * pitch + 24, 188, x0 + t0 * pitch + 24, 252, C.red);
      box(g, x0 + t0 * pitch - 52, 252, 152, 40, C.violet, "Concat + Linear W", 14);
      arrow(g, x0 + t0 * pitch + 24, 292, x0 + t0 * pitch + 24, 330, C.violet);
      box(g, x0 + t0 * pitch - 32, 330, 112, 36, C.teal, "merged frame", 13);
      var blind = TX(g, 480, 396, "Blind spot: neighbours t−1 … t+1 contribute nothing here.",
        { "font-size": 16, fill: C.red, "text-anchor": "middle", "font-weight": 700 });
      var dim = [], j;
      for (j = 0; j < NF; j++) if (j !== t0) dim.push(gR[j], lR[j]);
      return {
        update: function (t) {
          var e = ease(t);
          blind.setAttribute("opacity", clamp(e * 2 - 1, 0, 1));
          var doff = clamp(e * 2 - 0.9, 0, 1);
          dim.forEach(function (r) { r.setAttribute("opacity", 1 - 0.75 * doff); });
          gR[t0].setAttribute("stroke-width", 1.4 + 1.8 * doff);
          lR[t0].setAttribute("stroke-width", 1.4 + 1.8 * doff);
        }
      };
    });

  /* ============ scene 4 — enhanced merge ============ */
  step("The fix: depth-wise convolve the concatenation over time first, then add and project.",
    "Y = (Y_C + DwConv(Y_C)) W — one extra filter per channel, MACs unchanged (10.8 G, Table 4)",
    function (g) {
      /* toy channel from toy_example: [0.5, 0.9, 0.1, 0.7, 0.3], filter [0.25, 0.5, 0.25] */
      var vals = [0.5, 0.9, 0.1, 0.7, 0.3], filt = [0.25, 0.5, 0.25], pitch = 88, x0 = 170, t0 = 2, i;
      TX(g, 40, 133, "Y_C frames", { "font-size": 15, fill: C.sub, "font-weight": 700 });
      var cells = [];
      for (i = 0; i < 5; i++) {
        cells.push(S("rect", { x: x0 + i * pitch, y: 108, width: 70, height: 38, rx: 6, fill: "#141b23", stroke: C.teal, "stroke-width": 1.6 }, g));
        TX(g, x0 + i * pitch + 35, 133, String(vals[i]), { "font-size": 16, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      }
      var win = S("rect", { x: x0 + (t0 - 1) * pitch - 6, y: 100, width: 3 * pitch + 12, height: 54, rx: 8, fill: "none", stroke: C.orange, "stroke-width": 2.4 }, g);
      TX(g, 40, 200, "DwConv k=3", { "font-size": 15, fill: C.orange, "font-weight": 700 });
      var fcells = [];
      for (i = 0; i < 3; i++) {
        fcells.push(S("rect", { x: x0 + (t0 - 1) * pitch + i * 60, y: 182, width: 50, height: 30, rx: 5, fill: "#141b23", stroke: C.orange, "stroke-width": 1.4 }, g));
        TX(g, x0 + (t0 - 1) * pitch + i * 60 + 25, 202, String(filt[i]), { "font-size": 13, fill: C.ink, "text-anchor": "middle" });
      }
      var eq1 = TX(g, 480, 202, "Y_D = 0.25·0.9 + 0.5·0.1 + 0.25·0.7 = 0.45", { "font-size": 16, fill: C.orange, "font-weight": 700 });
      var eq2 = TX(g, 480, 246, "add back:  0.1 + 0.45 = 0.55  →  then project with W", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      var dip = TX(g, x0 + t0 * pitch + 35, 296, "was a dip (0.1)", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      var rep = TX(g, x0 + t0 * pitch + 35, 322, "repaired by neighbours", { "font-size": 14, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      arrow(g, x0 + t0 * pitch + 35, 262, x0 + t0 * pitch + 35, 278, C.teal);
      var ctr = makeCounters(g, [
        { x: 220, c: C.orange, label: "kernel size (±15 frames)" },
        { x: 520, c: C.teal, label: "MACs before / after merge conv" },
        { x: 810, c: C.red, label: "extra cost" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          var we = clamp(e * 2.2, 0, 1);
          win.setAttribute("opacity", we);
          cells.forEach(function (r) { r.setAttribute("opacity", clamp(e * 3, 0, 1)); });
          fcells.forEach(function (r) { r.setAttribute("opacity", clamp(e * 2 - 0.4, 0, 1)); });
          eq1.setAttribute("opacity", clamp(e * 2 - 0.8, 0, 1));
          eq2.setAttribute("opacity", clamp(e * 2 - 1.3, 0, 1));
          dip.setAttribute("opacity", clamp(e * 2 - 0.5, 0, 1));
          rep.setAttribute("opacity", clamp(e * 2 - 1.1, 0, 1));
          ctr.set(["31", "10.8 G", "≈0"]);
        }
      };
    });

  /* ============ scene 5 — macaron FFN sandwich ============ */
  step("Put an FFN above and below every block — the 'macaron' sandwich.",
    "FFN intermediate narrowed 4d → 2d at Large; layer count re-tuned so encoder size stays fair (Table 2)",
    function (g) {
      var cx = 480;
      var layers = [
        ["FFN  (inter. 2d)", C.violet],
        ["E-Branchformer block", C.teal],
        ["FFN  (inter. 2d)", C.violet]
      ];
      var rects = [], i, y = 128;
      for (i = 0; i < 3; i++) {
        rects.push(box(g, cx - 150, y, 300, 52, layers[i][1], layers[i][0], 16));
        y += 96;
      }
      arrow(g, cx, 180, cx, 224, C.dim);
      arrow(g, cx, 276, cx, 320, C.dim);
      /* residual rails */
      S("path", { d: "M330 154 Q250 154 250 254 Q250 354 330 354", fill: "none", stroke: C.red, "stroke-width": 1.8, "stroke-dasharray": "5 4" }, g);
      TX(g, 210, 258, "residual", { "font-size": 14, fill: C.red, "text-anchor": "middle" });
      TX(g, cx + 200, 158, "refines point-wise info", { "font-size": 14, fill: C.sub });
      TX(g, cx + 200, 260, "then temporal aggregation", { "font-size": 14, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 240, c: C.teal, label: "narrowed macaron variant (best at size)" },
        { x: 620, c: C.blue, label: "test WER, no LM (clean / other)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), k;
          for (k = 0; k < 3; k++) rects[k].setAttribute("opacity", clamp(e * 3 - k, 0, 1));
          ctr.set(["2.10 / 4.79", "17 layers, 115.5 M"]);
        }
      };
    });

  /* ============ scene 6 — headline results (Table 1) ============ */
  step("New state of the art on LibriSpeech: 1.81% / 3.65% WER, no external data.",
    "Table 1: E-Branchformer (L) + ILME vs baselines, test WER with external LM (clean / other)",
    function (g) {
      var bars = [
        { name: "Branchformer", clean: 2.1, other: 4.5, c: C.blue },
        { name: "E-BF (L)", clean: 1.85, other: 3.71, c: C.teal },
        { name: "+ ILME", clean: 1.81, other: 3.65, c: C.orange }
      ];
      var baseY = 380, maxH = 200, maxV = 5, groupW = 260, x0 = 100, i;
      S("line", { x1: 60, y1: baseY, x2: 900, y2: baseY, stroke: C.line, "stroke-width": 1.5 }, g);
      var rects = [], labels = [], j;
      for (i = 0; i < 3; i++) {
        var gx = x0 + i * groupW;
        var h1 = bars[i].clean / maxV * maxH, h2 = bars[i].other / maxV * maxH;
        rects.push(S("rect", { x: gx, y: baseY, width: 56, height: 0, rx: 4, fill: bars[i].c }, g));
        rects.push(S("rect", { x: gx + 70, y: baseY, width: 56, height: 0, rx: 4, fill: bars[i].c, opacity: 0.62 }, g));
        labels.push(TX(g, gx + 28, baseY - 8, bars[i].clean + "%", { "font-size": 14, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
        labels.push(TX(g, gx + 98, baseY - 8, bars[i].other + "%", { "font-size": 14, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
        TX(g, gx + 63, baseY + 26, bars[i].name, { "font-size": 15, fill: C.sub, "text-anchor": "middle", "font-weight": 700 });
      }
      TX(g, 60, 150, "solid = test-clean   ·   faded = test-other", { "font-size": 14, fill: C.dim });
      var star = TX(g, 100 + 2 * groupW + 63, 150, "★ headline", { "font-size": 16, fill: C.orange, "font-weight": 800, "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 200, c: C.orange, label: "test-clean WER (+ ILME)" },
        { x: 500, c: C.teal, label: "test-other WER (+ ILME)" },
        { x: 800, c: C.blue, label: "extra training data" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), k, h;
          for (k = 0; k < 6; k++) {
            var bi = Math.floor(k / 2), hgt = bars[bi][k % 2 === 0 ? "clean" : "other"] / maxV * maxH;
            var grow = clamp(e * 3 - bi * 0.8, 0, 1);
            rects[k].setAttribute("height", hgt * grow);
            rects[k].setAttribute("y", baseY - hgt * grow);
            labels[k].setAttribute("y", baseY - hgt * grow - 10);
          }
          for (k = 0; k < 6; k++) labels[k].setAttribute("opacity", clamp(e * 3 - 2, 0, 1));
          star.setAttribute("opacity", clamp(e * 2 - 1.2, 0, 1));
          ctr.set(["1.81%", "3.65%", "none"]);
        }
      };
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
    TX(svg, 40, 54, "How E-Branchformer merges its two branches", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Parallel branches, plus one depth-wise convolution at the merge — and macaron FFNs.",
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
