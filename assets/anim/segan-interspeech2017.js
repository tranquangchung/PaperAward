/* assets/anim/segan-interspeech2017.js - animated explainer for
   SEGAN: Speech Enhancement Generative Adversarial Network (Interspeech 2017).
   Engine shared with the dpr / word2vec / glove / edm lineage.
 * Usage: <script src="assets/anim/segan-interspeech2017.js"></script>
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

  /* ================= scene 1 — the encoder-decoder pipeline ================= */
  step(
    "Generator G: 22 strided conv layers (width 31, stride 2) compress the 16384-sample noisy chunk to an 8x1024 map, where the thought vector c meets the latent z; transposed convolutions rebuild the waveform, with skips bypassing the bottleneck.",
    "G: encoder 16384->8 steps (stride 2), c + z at 8x1024, decoder mirrors with transposed convs + skip connections",
    function (g) {
      var rev = [];
      function show(el, at) { rev.push([el, at]); el.setAttribute("opacity", 0); }
      function wave(cx, cy, w, col) {
        var pts = "", i;
        for (i = 0; i <= 24; i++) pts += (cx - w / 2 + (w / 24) * i) + "," + (cy + (i % 2 ? -1 : 1) * (6 + (i * 7) % 9)) + " ";
        return S("polyline", { points: pts, fill: "none", stroke: col, "stroke-width": 1.6 }, g);
      }
      var nBox = S("g", {}, g);
      S("rect", { x: 60, y: 250, width: 140, height: 80, rx: 8, fill: "rgba(244,88,122,.06)", stroke: C.red }, nBox);
      wave(130, 290, 110, C.red);
      TX(nBox, 130, 350, "noisy x~ 16 kHz", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle" });
      TX(nBox, 130, 240, "input", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      var enc = S("g", {}, g);
      S("polygon", { points: "230,250 430,283 430,322 230,335", fill: "rgba(90,167,240,.08)", stroke: C.blue }, enc);
      TX(enc, 330, 268, "encoder", { "font-size": 14.5, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
      TX(enc, 330, 356, "22 strided convs · PReLU", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      var bot = S("g", {}, g);
      S("rect", { x: 450, y: 278, width: 120, height: 48, rx: 8, fill: "rgba(167,139,250,.10)", stroke: C.purple }, bot);
      TX(bot, 510, 298, "c + z", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(bot, 510, 316, "8 x 1024", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      var dec = S("g", {}, g);
      S("polygon", { points: "590,283 790,250 790,335 590,322", fill: "rgba(45,212,167,.07)", stroke: C.teal }, dec);
      TX(dec, 690, 268, "decoder", { "font-size": 14.5, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      TX(dec, 690, 356, "transposed convs · PReLU", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      var oBox = S("g", {}, g);
      S("rect", { x: 810, y: 250, width: 90, height: 80, rx: 8, fill: "rgba(45,212,167,.06)", stroke: C.teal }, oBox);
      wave(855, 290, 66, C.teal);
      TX(oBox, 855, 350, "enhanced x^", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle" });
      var a1 = arrow(g, 202, 290, 226, 290, C.red); show(a1[0], 0.06); show(a1[1], 0.06);
      show(nBox, 0.0);
      show(enc, 0.16);
      var a2 = arrow(g, 432, 302, 446, 302, C.blue); show(a2[0], 0.28); show(a2[1], 0.28);
      show(bot, 0.34);
      var za = arrow(g, 510, 392, 510, 330, C.purple, "4 4"); show(za[0], 0.40); show(za[1], 0.40);
      var zt = TX(g, 522, 396, "z ~ N(0, I)", { "font-size": 12.5, fill: C.purple }); show(zt, 0.40);
      var a3 = arrow(g, 574, 302, 586, 302, C.purple); show(a3[0], 0.48); show(a3[1], 0.48);
      show(dec, 0.54);
      var a4 = arrow(g, 794, 290, 806, 290, C.teal); show(a4[0], 0.66); show(a4[1], 0.66);
      show(oBox, 0.70);
      var s1 = arrow(g, 300, 246, 300, 214, C.orange, "5 4");
      var s2 = arrow(g, 300, 214, 700, 214, C.orange, "5 4");
      var s3 = arrow(g, 700, 246, 700, 218, C.orange, "5 4");
      show(s1[0], 0.78); show(s1[1], 0.78); show(s2[0], 0.80); show(s2[1], 0.80); show(s3[0], 0.84); show(s3[1], 0.84);
      var sk = TX(g, 500, 206, "skip connections: phase and alignment bypass the bottleneck", { "font-size": 13, fill: C.orange, "text-anchor": "middle" });
      show(sk, 0.86);
      var dims = TX(g, 330, 376, "16384x1 -> 8192x16 -> ... -> 16x512 -> 8x1024", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      show(dims, 0.30);
      var ctr = makeCounters(g, [
        { x: 200, c: C.blue, label: "conv layers (stride 2, width 31)" },
        { x: 480, c: C.purple, label: "bottleneck where c and z meet" },
        { x: 760, c: C.teal, label: "raw waveform rate" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < rev.length; i++) rev[i][0].setAttribute("opacity", clamp((e - rev[i][1]) * 8, 0, 1));
          ctr.set([e > 0.2 ? "22" : "—", e > 0.4 ? "8 x 1024" : "—", e > 0.7 ? "16 kHz" : "—"]);
        }
      };
    });

  /* ================= scene 2 — the two-pair adversarial update ================= */
  step(
    "Each update: D back-props on the real pair (noisy, clean) labelled 1, then on the fake pair (noisy, enhanced) labelled 0; then D is frozen and G back-props its least-squares loss through D to be called real.",
    "Two pairs per example: real (x~, x) and fake (x~, x^); D updates, freezes, and G improves through the frozen D",
    function (g) {
      var rev = [];
      function show(el, at) { rev.push([el, at]); el.setAttribute("opacity", 0); }
      function panel(x, idx, title, pairA, pairB, outCol, outTxt, withG, freeze) {
        var grp = S("g", {}, g);
        var circ = S("circle", { cx: x + 140, cy: 118, r: 26, fill: "rgba(255,255,255,.03)", stroke: outCol }, grp);
        TX(grp, x + 140, 124, outTxt, { "font-size": 15, "font-weight": 800, fill: outCol, "text-anchor": "middle" });
        S("polygon", { points: (x + 100) + ",170 " + (x + 180) + ",170 " + (x + 168) + ",220 " + (x + 112) + ",220", fill: "rgba(90,167,240,.08)", stroke: C.blue }, grp);
        var dTx = TX(grp, x + 140, 200, "D", { "font-size": 16, "font-weight": 800, fill: C.blue, "text-anchor": "middle" });
        if (freeze) {
          dTx.setAttribute("y", 214);
          S("rect", { x: x + 108, y: 173, width: 64, height: 16, rx: 4, fill: C.bg, stroke: C.orange }, grp);
          TX(grp, x + 140, 185, "FROZEN", { "font-size": 10.5, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
        }
        S("rect", { x: x + 40, y: 252, width: 120, height: 40, rx: 6, fill: "rgba(244,88,122,.06)", stroke: C.red }, grp);
        TX(grp, x + 100, 276, pairA, { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
        S("rect", { x: x + 168, y: 252, width: 120, height: 40, rx: 6, fill: "rgba(255,255,255,.03)", stroke: outCol === C.red ? C.red : C.teal }, grp);
        TX(grp, x + 228, 276, pairB, { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
        var up1 = arrow(grp, x + 100, 248, x + 122, 224, C.dim);
        var up2 = arrow(grp, x + 228, 248, x + 158, 224, C.dim);
        if (withG) {
          S("rect", { x: x + 70, y: 330, width: 160, height: 40, rx: 6, fill: "rgba(167,139,250,.08)", stroke: C.purple }, grp);
          TX(grp, x + 150, 355, "G  (enc + dec + skips)", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
          var ug = arrow(grp, x + 150, 326, x + 150, 296, C.purple);
          show(ug[0], 0.5 + idx * 0.1); show(ug[1], 0.5 + idx * 0.1);
        }
        var bp = arrow(grp, x + 140, 148, x + 140, 166, outCol, "5 4");
        if (idx === 2) {
          var bp2 = arrow(grp, x + 164, 224, x + 164, 326, C.red, "5 4");
          show(bp2[0], 0.72); show(bp2[1], 0.72);
        }
        TX(grp, x + 140, 396, title, { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
        return { grp: grp, up: [up1[0], up1[1], up2[0], up2[1]], bp: bp };
      }
      var p1 = panel(30, 0, "1 · D learns: real pair scores 1", "x~ noisy", "x clean", C.teal, "1", false, false);
      var p2 = panel(340, 1, "2 · D learns: fake pair scores 0", "x~ noisy", "x^ enhanced", C.red, "0", true, false);
      var p3 = panel(650, 2, "3 · D frozen: G back-props", "x~ noisy", "x^ enhanced", C.orange, "1", true, true);
      show(p1.grp, 0.0); show(p1.up[0], 0.08); show(p1.up[1], 0.08); show(p1.up[2], 0.08); show(p1.up[3], 0.08);
      show(p2.grp, 0.22); show(p2.up[0], 0.30); show(p2.up[1], 0.30); show(p2.up[2], 0.30); show(p2.up[3], 0.30);
      show(p3.grp, 0.44); show(p3.up[0], 0.52); show(p3.up[1], 0.52); show(p3.up[2], 0.52); show(p3.up[3], 0.52);
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "real pair (x~, x) target 1" },
        { x: 480, c: C.red, label: "fake pair (x~, x^) target 0" },
        { x: 760, c: C.orange, label: "then D frozen for G step" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < rev.length; i++) rev[i][0].setAttribute("opacity", clamp((e - rev[i][1]) * 8, 0, 1));
          ctr.set([e > 0.15 ? "back-prop" : "—", e > 0.38 ? "back-prop" : "—", e > 0.6 ? "freeze" : "—"]);
        }
      };
    });

  /* ================= scene 3 — why lambda = 100 ================= */
  step(
    "G's loss = adversarial term + lambda * L1 to the clean reference. At lambda = 1 the L1 sat two orders of magnitude below the adversary and did nothing; at lambda = 100 the L1 minimized while the adversarial term reached equilibrium.",
    "L1 anchor: at lambda = 1 two orders below the adversary (no effect); at 100 it minimizes and quality rises",
    function (g) {
      var rev = [];
      function show(el, at) { rev.push([el, at]); el.setAttribute("opacity", 0); }
      var base = 380, H = 170;
      function bar(x, h, col, lab, val, at) {
        var r = S("rect", { x: x, y: base, width: 64, height: 0, fill: col, opacity: 0.75 }, g);
        var vt = TX(g, x + 32, base - 10, val, { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        vt.setAttribute("opacity", 0);
        var lt = TX(g, x + 32, 398, lab, { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
        show(lt, at);
        return { r: r, vt: vt, at: at, h: h };
      }
      var bars = [
        bar(150, H, C.blue, "adversarial", "~1", 0.05),
        bar(250, H * 0.01, C.gray, "L1 at lambda=1", "0.01", 0.18),
        bar(560, H, C.blue, "adversarial", "~1", 0.5),
        bar(660, H, C.teal, "L1 at lambda=100", "1.0", 0.62)
      ];
      var t1 = TX(g, 250, 140, "lambda = 1", { "font-size": 17, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
      var t2 = TX(g, 660, 140, "lambda = 100", { "font-size": 17, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
      show(t1, 0.0); show(t2, 0.45);
      var n1 = TX(g, 250, 168, "L1 two orders below the adversary:", { "font-size": 13, fill: C.red, "text-anchor": "middle" });
      var n2 = TX(g, 250, 186, "no practical effect on learning", { "font-size": 13, fill: C.red, "text-anchor": "middle" });
      var n3 = TX(g, 660, 168, "L1 minimizes, adversary equilibrates;", { "font-size": 13, fill: C.teal, "text-anchor": "middle" });
      var n4 = TX(g, 660, 186, "output quality increases as L1 drops", { "font-size": 13, fill: C.teal, "text-anchor": "middle" });
      show(n1, 0.24); show(n2, 0.26); show(n3, 0.68); show(n4, 0.70);
      var eq = TX(g, 480, 110, "loss_G = 1/2 (D(x^) - 1)^2  +  lambda ||x^ - x||_1", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      show(eq, 0.8);
      var ctr = makeCounters(g, [
        { x: 200, c: C.gray, label: "L1 contribution at lambda = 1" },
        { x: 480, c: C.teal, label: "L1 contribution at lambda = 100" },
        { x: 760, c: C.blue, label: "adversarial contribution" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i, b, p;
          for (i = 0; i < rev.length; i++) rev[i][0].setAttribute("opacity", clamp((e - rev[i][1]) * 8, 0, 1));
          for (i = 0; i < bars.length; i++) {
            b = bars[i];
            p = clamp((e - b.at) * 4, 0, 1);
            b.r.setAttribute("height", b.h * p);
            b.r.setAttribute("y", base - b.h * p);
            b.vt.setAttribute("y", base - b.h * p - 10);
            b.vt.setAttribute("opacity", p > 0.9 ? 1 : 0);
          }
          ctr.set([e > 0.2 ? "0.01" : "—", e > 0.66 ? "1.0" : "—", e > 0.06 ? "~1" : "—"]);
        }
      };
    });

  /* ================= scene 4 — the training recipe ================= */
  step(
    "Training: utterances down-sampled 48 to 16 kHz with pre-emphasis 0.95; 16384-sample windows every 500 ms (50% overlap) in train, no-overlap sliding plus concatenation and de-emphasis at test; 86 epochs, RMSprop lr 0.0002, batch 400.",
    "Recipe: 16 kHz windows of 16384 samples every 500 ms; 86 epochs, RMSprop 2e-4, effective batch 400",
    function (g) {
      var rev = [];
      function show(el, at) { rev.push([el, at]); el.setAttribute("opacity", 0); }
      var chips = [
        { x: 60, t: "48 -> 16 kHz", c: C.blue },
        { x: 250, t: "pre-emphasis 0.95", c: C.blue },
        { x: 470, t: "86 epochs", c: C.teal },
        { x: 620, t: "RMSprop lr 2e-4", c: C.teal },
        { x: 810, t: "batch 400", c: C.orange }
      ];
      var i, ch, cs = [];
      for (i = 0; i < chips.length; i++) {
        ch = chips[i];
        var wch = ch.t.length * 8.2 + 24;
        var grp = S("g", {}, g);
        S("rect", { x: ch.x, y: 116, width: wch, height: 34, rx: 8, fill: "rgba(255,255,255,.03)", stroke: ch.c }, grp);
        TX(grp, ch.x + wch / 2, 138, ch.t, { "font-size": 13.5, fill: C.ink, "text-anchor": "middle" });
        cs.push([grp, 0.05 + i * 0.07]);
        show(grp, 0.05 + i * 0.07);
      }
      var strip = S("g", {}, g);
      S("rect", { x: 80, y: 210, width: 800, height: 64, rx: 6, fill: "rgba(255,255,255,.02)", stroke: C.line }, strip);
      var pts = "", k;
      for (k = 0; k <= 80; k++) pts += (80 + k * 10) + "," + (242 + (k % 3 ? -8 : 8) - (k % 5) * 3) + " ";
      S("polyline", { points: pts, fill: "none", stroke: C.dim, "stroke-width": 1.2 }, strip);
      TX(strip, 480, 296, "one utterance at 16 kHz", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
      show(strip, 0.4);
      var wins = [];
      for (i = 0; i < 5; i++) {
        var wx = 90 + i * 100;
        var wg = S("g", {}, g);
        S("rect", { x: wx, y: 204, width: 200, height: 76, rx: 8, fill: "rgba(45,212,167,.10)", stroke: C.teal }, wg);
        wins.push([wg, 0.48 + i * 0.06]);
        show(wg, 0.48 + i * 0.06);
      }
      var wt = TX(g, 390, 196, "train window: 16384 samples, slide every 500 ms (50% overlap)", { "font-size": 13, fill: C.teal, "text-anchor": "middle" });
      show(wt, 0.5);
      var tt = TX(g, 480, 330, "test: same window with NO overlap, outputs concatenated, then de-emphasized", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      show(tt, 0.82);
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "epochs (RMSprop 2e-4)" },
        { x: 480, c: C.orange, label: "effective batch size" },
        { x: 760, c: C.blue, label: "window samples (~1 s)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), j;
          for (j = 0; j < rev.length; j++) rev[j][0].setAttribute("opacity", clamp((e - rev[j][1]) * 8, 0, 1));
          ctr.set([e > 0.26 ? "86" : "—", e > 0.4 ? "400" : "—", e > 0.55 ? "16384" : "—"]);
        }
      };
    });

  /* ================= scene 5 — headline results ================= */
  step(
    "On 824 unseen test files SEGAN beats the Wiener filter on SSNR, CBAK and CSIG (SSNR 7.73 vs 5.07, CBAK 2.94 vs 2.68, CSIG 3.48 vs 3.23; PESQ slightly worse 2.16 vs 2.22) and listeners prefer it: MOS 3.18 vs 2.70 (not significant), CMOS 67% over noisy, 53% over Wiener.",
    "Table 1 + Table 2: SSNR 7.73 vs 5.07, MOS 3.18 vs 2.70; preferred in 67% (vs noisy), 53% (vs Wiener)",
    function (g) {
      var rev = [];
      function show(el, at) { rev.push([el, at]); el.setAttribute("opacity", 0); }
      var base = 370;
      function group(cx, title, scale, max, rows) {
        var i, out = [];
        var gt = TX(g, cx, 140, title, { "font-size": 16, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
        show(gt, 0.0);
        for (i = 0; i < rows.length; i++) {
          var r = rows[i], x = cx - 110 + i * 80, h = (r.v / max) * 190;
          var rect = S("rect", { x: x, y: base, width: 56, height: 0, fill: r.c, opacity: 0.8 }, g);
          var vt = TX(g, x + 28, base - h - 8, r.t || String(r.v), { "font-size": 13.5, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
          vt.setAttribute("opacity", 0);
          var lt = TX(g, x + 28, 390, r.n, { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
          show(lt, 0.05 + i * 0.05);
          out.push({ rect: rect, vt: vt, h: h, at: 0.1 + i * 0.12 });
        }
        return out;
      }
      var b1 = group(230, "SSNR (Table 1)", 1, 8, [
        { n: "noisy", v: 1.68, c: C.gray }, { n: "Wiener", v: 5.07, c: C.blue }, { n: "SEGAN", v: 7.73, c: C.teal }
      ]);
      var b2 = group(700, "listener MOS (Table 2)", 1, 4, [
        { n: "noisy", v: 2.09, c: C.gray }, { n: "Wiener", v: 2.70, t: "2.70", c: C.blue }, { n: "SEGAN", v: 3.18, c: C.teal }
      ]);
      var all = b1.concat(b2);
      var leg = [
        { x: 430, n: "noisy", c: C.gray }, { x: 500, n: "Wiener", c: C.blue }, { x: 590, n: "SEGAN", c: C.teal }
      ];
      var i;
      for (i = 0; i < leg.length; i++) {
        var lg = S("g", {}, g);
        S("rect", { x: leg[i].x, y: 162, width: 14, height: 14, rx: 3, fill: leg[i].c, opacity: 0.8 }, lg);
        TX(lg, leg[i].x + 20, 174, leg[i].n, { "font-size": 12.5, fill: C.sub });
        show(lg, 0.05);
      }
      var cm = TX(g, 490, 210, "CMOS preferred: 67% vs noisy, 53% vs Wiener", { "font-size": 13.5, fill: C.orange, "text-anchor": "middle" });
      show(cm, 0.62);
      var pesq = TX(g, 490, 232, "PESQ: Wiener keeps it, 2.22 vs 2.16", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
      show(pesq, 0.72);
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "SSNR, SEGAN vs noisy 1.68" },
        { x: 480, c: C.teal, label: "MOS, SEGAN vs noisy 2.09" },
        { x: 760, c: C.orange, label: "CMOS: preferred over noisy" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), j, b, p;
          for (j = 0; j < rev.length; j++) rev[j][0].setAttribute("opacity", clamp((e - rev[j][1]) * 8, 0, 1));
          for (j = 0; j < all.length; j++) {
            b = all[j];
            p = clamp((e - b.at) * 3, 0, 1);
            b.rect.setAttribute("height", b.h * p);
            b.rect.setAttribute("y", base - b.h * p);
            b.vt.setAttribute("y", base - b.h * p - 8);
            b.vt.setAttribute("opacity", p > 0.9 ? 1 : 0);
          }
          ctr.set([e > 0.45 ? "7.73" : "—", e > 0.75 ? "3.18" : "—", e > 0.85 ? "67%" : "—"]);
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
    TX(svg, 40, 54, "SEGAN: SPEECH ENHANCEMENT GENERATIVE ADVERSARIAL NETWORK", { "font-size": 23, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Conditional LSGAN on raw 16 kHz waveforms - skips + a 100-weight L1 anchor; SSNR 7.73, MOS 3.18", { "font-size": 16, fill: C.sub });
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