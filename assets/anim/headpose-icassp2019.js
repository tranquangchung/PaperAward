/* assets/anim/headpose-icassp2019.js - animated explainer for
   Exposing Deep Fakes Using Inconsistent Head Poses (ICASSP 2019).
   Engine shared lineage. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/headpose-icassp2019.js"></script>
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

  /* ================= scene 1 — the splice pipeline ================= */
  step(
    "DeepFake-style splicing: detect the face, overlay 68 landmarks, warp the central region to a canonical 64x64 crop, let a GAN repaint it, warp it back and merge. The generator shifts the central landmarks by 1.540 px on average - the contour points stay put in the model.",
    "The splice repaints the center: 1.540 px of landmark drift is the artifact",
    function (g) {
      var xs = [60, 200, 340, 480, 620], names = ["a original", "c landmarks", "d warp M", "e GAN", "h merged fake"], i, j;
      TX(g, 40, 118, "face  ->  68 landmarks  ->  affine M  ->  64x64 crop  ->  GAN  ->  M^-1  ->  merge", { "font-size": 15, fill: C.sub });
      var panels = [], arrows = [];
      for (i = 0; i < 5; i++) {
        var pg = S("g", { opacity: 0 }, g);
        panels.push(pg);
        S("rect", { x: xs[i], y: 140, width: 110, height: 118, rx: 8, fill: "#131a22", stroke: i === 3 ? C.purple : C.line, "stroke-width": 1.5 }, pg);
        var cx = xs[i] + 55, cy = 196;
        S("ellipse", { cx: cx, cy: cy, rx: 34, ry: 44, fill: i === 3 ? "#2a2033" : "#1a222c", stroke: i === 3 ? C.purple : C.dim, "stroke-width": 1.5 }, pg);
        dot(pg, cx - 12, cy - 10, 2.5, C.sub); dot(pg, cx + 12, cy - 10, 2.5, C.sub);
        S("path", { d: "M " + (cx - 10) + " " + (cy + 18) + " Q " + cx + " " + (cy + 26) + " " + (cx + 10) + " " + (cy + 18), fill: "none", stroke: C.sub, "stroke-width": 1.5 }, pg);
        TX(pg, cx, 282, names[i], { "font-size": 13, "text-anchor": "middle", fill: C.dim });
        if (i === 1) for (j = 0; j < 18; j++) { var a = j / 18 * 2 * Math.PI; dot(pg, cx + 34 * Math.cos(a), cy + 44 * Math.sin(a), 1.8, C.blue); }
        if (i === 2) {
          S("rect", { x: cx - 22, y: cy - 30, width: 44, height: 60, fill: "none", stroke: C.teal, "stroke-width": 1.5, "stroke-dasharray": "4 3" }, pg);
          for (j = 0; j < 9; j++) dot(pg, cx - 14 + (j % 3) * 14, cy - 14 + Math.floor(j / 3) * 14, 1.8, C.teal);
        }
        if (i === 4) S("rect", { x: cx - 22, y: cy - 30, width: 44, height: 60, fill: C.teal, opacity: 0.25 }, pg);
      }
      for (i = 0; i < 4; i++) arrows.push(arrow(g, xs[i] + 114, 199, xs[i + 1] - 6, 199, C.dim));
      var ctr = makeCounters(g, [
        { x: 200, c: C.orange, label: "mean landmark drift (px)" },
        { x: 440, c: C.orange, label: "std, 795 fake pairs" },
        { x: 680, c: C.teal, label: "canonical crop (px)" }
      ]);
      ctr.set(["1.540", "0.921", "64x64"]);
      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < 5; i++) panels[i].setAttribute("opacity", clamp(e * 1.7 - i * 0.16, 0, 1));
          for (i = 0; i < 4; i++) {
            var o = clamp(e * 1.7 - i * 0.16 - 0.1, 0, 1);
            arrows[i][0].setAttribute("opacity", o); arrows[i][1].setAttribute("opacity", o);
          }
        }
      };
    }
  );

  /* ================= scene 2 — two landmark subsets ================= */
  step(
    "Two landmark subsets. The whole-face pose solves with 38 points including the contour; the central estimate uses only 21 points, indices 18-36, 49 and 55. On a fake, the central subset lives inside the GAN-repainted crop, so those landmarks drift and the central pose estimate changes.",
    "The GAN touches the 21 central points only - the contour stays truthful",
    function (g) {
      var fcx = 230, fcy = 235, rx = 85, ry = 105, j, row, col;
      S("ellipse", { cx: fcx, cy: fcy, rx: rx, ry: ry, fill: "#1a222c", stroke: C.line, "stroke-width": 1.5 }, g);
      var contour = [], central = [];
      for (j = 0; j < 26; j++) { var a = j / 26 * 2 * Math.PI; contour.push(dot(g, fcx + rx * Math.cos(a), fcy + ry * Math.sin(a), 3, C.blue)); }
      for (row = 0; row < 3; row++) for (col = 0; col < 7; col++) central.push(dot(g, fcx - 42 + col * 14, fcy + 10 + row * 25, 3, C.teal));
      TX(g, 400, 140, "whole face: 38 landmarks", { "font-size": 16, "font-weight": 700, fill: C.blue });
      TX(g, 400, 163, "contour + central subset", { "font-size": 14, fill: C.dim });
      TX(g, 400, 205, "central: 21 points", { "font-size": 16, "font-weight": 700, fill: C.teal });
      TX(g, 400, 228, "indices 18-36, 49, 55", { "font-size": 14, fill: C.dim });
      var t1 = TX(g, 400, 275, "The GAN repaints only the central", { "font-size": 15, fill: C.sub });
      var t2 = TX(g, 400, 297, "crop, so those 21 landmarks drift", { "font-size": 15, fill: C.sub });
      var t3 = TX(g, 400, 319, "~1.54 px while the contour stays put.", { "font-size": 15, fill: C.sub });
      return {
        update: function (t) {
          var e = ease(t), oc = clamp(e * 2.2, 0, 1), om = clamp(e * 2.2 - 0.8, 0, 1), j;
          for (j = 0; j < contour.length; j++) contour[j].setAttribute("opacity", oc);
          for (j = 0; j < central.length; j++) central[j].setAttribute("opacity", om);
          t1.setAttribute("opacity", clamp(e * 3 - 1.2, 0, 1));
          t2.setAttribute("opacity", clamp(e * 3 - 1.6, 0, 1));
          t3.setAttribute("opacity", clamp(e * 3 - 2.0, 0, 1));
        }
      };
    }
  );

  /* ================= scene 3 — the two poses disagree ================= */
  step(
    "On a real face both estimates point the same way: cosine distance at most 0.02. On a fake, the central estimate rotates because the pasted region no longer matches the head turn - the two arrows disagree and the distance lands in 0.02 to 0.08. That disagreement is the detector feature.",
    "real: the two pose arrows agree - fake: they cross",
    function (g) {
      function mkArrow(col) {
        var ln = S("line", { stroke: col, "stroke-width": 3 }, g);
        var hd = S("polygon", { fill: col }, g);
        return {
          set: function (x1, y1, x2, y2) {
            ln.setAttribute("x1", x1); ln.setAttribute("y1", y1);
            ln.setAttribute("x2", x2); ln.setAttribute("y2", y2);
            var ang = Math.atan2(y2 - y1, x2 - x1), L = 10;
            hd.setAttribute("points", x2 + "," + y2 + " " +
              (x2 - L * Math.cos(ang - 0.45)) + "," + (y2 - L * Math.sin(ang - 0.45)) + " " +
              (x2 - L * Math.cos(ang + 0.45)) + "," + (y2 - L * Math.sin(ang + 0.45)));
          }
        };
      }
      TX(g, 90, 120, "REAL image", { "font-size": 17, "font-weight": 700, fill: C.teal });
      TX(g, 470, 120, "FAKE (face-spliced)", { "font-size": 17, "font-weight": 700, fill: C.red });
      var c1 = 230, c2 = 590, fcy = 225;
      S("ellipse", { cx: c1, cy: fcy, rx: 68, ry: 84, fill: "#1a222c", stroke: C.line, "stroke-width": 1.5 }, g);
      S("ellipse", { cx: c2, cy: fcy, rx: 68, ry: 84, fill: "#1a222c", stroke: C.line, "stroke-width": 1.5 }, g);
      S("rect", { x: c2 - 22, y: fcy - 30, width: 44, height: 60, fill: C.red, opacity: 0.18 }, g);
      var n1x = c1 + 16, n1y = fcy + 6, n2x = c2 + 16, n2y = fcy + 6;
      var rW = mkArrow(C.blue), rC = mkArrow(C.teal), fW = mkArrow(C.blue), fC = mkArrow(C.red);
      var d1 = Math.PI / 180 * -18, L = 82;
      rW.set(n1x, n1y, n1x + L * Math.cos(d1), n1y + L * Math.sin(d1));
      rC.set(n1x, n1y, n1x + (L - 14) * Math.cos(d1), n1y + (L - 14) * Math.sin(d1));
      TX(g, c1, 350, "both poses agree:", { "font-size": 15, "text-anchor": "middle", fill: C.sub });
      TX(g, c1, 374, "cosine distance <= 0.02", { "font-size": 16, "font-weight": 700, "text-anchor": "middle", fill: C.teal });
      TX(g, c2, 350, "central pose rotates away:", { "font-size": 15, "text-anchor": "middle", fill: C.sub });
      TX(g, c2, 374, "distance 0.02 - 0.08", { "font-size": 16, "font-weight": 700, "text-anchor": "middle", fill: C.red });
      var leg = S("g", { opacity: 0 }, g);
      S("line", { x1: 322, y1: 130, x2: 348, y2: 130, stroke: C.blue, "stroke-width": 3 }, leg);
      TX(g, 354, 135, "whole-face pose", { "font-size": 13, fill: C.dim });
      S("line", { x1: 322, y1: 152, x2: 348, y2: 152, stroke: C.teal, "stroke-width": 3 }, leg);
      TX(g, 354, 157, "central pose, real", { "font-size": 13, fill: C.dim });
      S("line", { x1: 322, y1: 174, x2: 348, y2: 174, stroke: C.red, "stroke-width": 3 }, leg);
      TX(g, 354, 179, "central pose, fake", { "font-size": 13, fill: C.dim });
      return {
        update: function (t) {
          var e = ease(t), ang = (-18 + 30 * e) * Math.PI / 180;
          fW.set(n2x, n2y, n2x + L * Math.cos(-18 * Math.PI / 180), n2y + L * Math.sin(-18 * Math.PI / 180));
          fC.set(n2x, n2y, n2x + (L - 14) * Math.cos(ang), n2y + (L - 14) * Math.sin(ang));
          leg.setAttribute("opacity", clamp(e * 3 - 0.5, 0, 1));
        }
      };
    }
  );

  /* ================= scene 4 — cosine-distance histograms ================= */
  step(
    "Cosine distance between the two pose estimates, over UADFV frames. Real images pile up below 0.02; fake images spread from 0.02 to 0.08 with a peak near 0.04. A single scalar already separates most fakes before any classifier runs.",
    "one number separates the classes before the SVM",
    function (g) {
      var x0 = 120, bw = 22, NB = 25, YB = 370, SC = 200, i;
      TX(g, 40, 118, "cosine distance between the two pose estimates (Fig. 3)", { "font-size": 16, fill: C.ink });
      TX(g, 40, 145, "real <= 0.02", { "font-size": 14, fill: C.teal });
      TX(g, 160, 145, "fake 0.02 - 0.08, peak near 0.04", { "font-size": 14, fill: C.red });
      S("rect", { x: 560, y: 106, width: 12, height: 12, fill: C.teal }, g);
      TX(g, 578, 117, "real", { "font-size": 13, fill: C.dim });
      S("rect", { x: 630, y: 106, width: 12, height: 12, fill: C.red }, g);
      TX(g, 648, 117, "fake", { "font-size": 13, fill: C.dim });
      var R = [0.9, 0.62, 0.38, 0.26, 0.2, 0.16, 0.13, 0.11, 0.09, 0.08, 0.07, 0.06, 0.05, 0.05, 0.04, 0.04, 0.03, 0.03, 0.02, 0.02, 0.02, 0.01, 0.01, 0.01, 0.01];
      var br = [], bf = [];
      for (i = 0; i < NB; i++) {
        var f = 0.85 * Math.exp(-((i - 11) * (i - 11)) / (2 * 4.5 * 4.5));
        br.push(S("rect", { x: x0 + i * bw + 1, y: YB, width: 9, height: 0, fill: C.teal }, g));
        bf.push(S("rect", { x: x0 + i * bw + 11, y: YB, width: 9, height: 0, fill: C.red }, g));
        br[i].__h = R[i] * SC; bf[i].__h = f * SC;
      }
      S("line", { x1: x0 - 6, y1: YB, x2: x0 + NB * bw + 6, y2: YB, stroke: C.line, "stroke-width": 1.5 }, g);
      for (i = 0; i <= 5; i++) {
        var tx = x0 + i * 5 * bw;
        S("line", { x1: tx, y1: YB, x2: tx, y2: YB + 5, stroke: C.dim, "stroke-width": 1 }, g);
        TX(g, tx, YB + 21, (i * 0.02).toFixed(2), { "font-size": 12, "text-anchor": "middle", fill: C.dim });
      }
      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < NB; i++) {
            var k = clamp(e * 1.5 - i * 0.02, 0, 1);
            br[i].setAttribute("height", br[i].__h * k);
            br[i].setAttribute("y", YB - br[i].__h * k);
            bf[i].setAttribute("height", bf[i].__h * k);
            bf[i].setAttribute("y", YB - bf[i].__h * k);
          }
        }
      };
    }
  );

  /* ================= scene 5 — feature ablation (Table 1) ================= */
  step(
    "Feature ablation, Table 1. Orientation-only difference (va - vc) reaches 0.738 frame AUROC; Rodrigues vectors lift it to 0.798; the full rotation-matrix difference reaches 0.853. Adding the translation difference to the rotation-matrix form wins at 0.890 frames and 0.974 per video.",
    "the 6D pose difference is the best feature",
    function (g) {
      TX(g, 40, 118, "Feature ablation - frame AUROC, UADFV (Table 1)", { "font-size": 16, fill: C.ink });
      var rows = [
        ["va - vc", 0.738, C.gray],
        ["ra - rc", 0.798, C.blue],
        ["Ra - Rc", 0.853, C.blue],
        ["(Ra-Rc) & (ta-tc)", 0.890, C.teal]
      ], bars = [], vals = [], i;
      for (i = 0; i < 4; i++) {
        var y = 150 + i * 55;
        TX(g, 250, y + 19, rows[i][0], { "font-size": 13, "text-anchor": "end", fill: C.sub });
        var full = (rows[i][1] - 0.6) / 0.35 * 430;
        bars.push(S("rect", { x: 262, y: y, width: 0, height: 28, rx: 4, fill: rows[i][2] }, g));
        bars[i].__w = full;
        vals.push(TX(g, 272, y + 19, rows[i][1].toFixed(3), { "font-size": 15, "font-weight": 700, fill: rows[i][2] === C.gray ? C.sub : rows[i][2] }));
      }
      TX(g, 40, 385, "Rotation-matrix difference + translation wins: 0.890 frames, 0.974 per video.", { "font-size": 14, fill: C.sub });
      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < 4; i++) {
            var k = clamp(e * 1.4 - i * 0.1, 0, 1);
            bars[i].setAttribute("width", bars[i].__w * k);
            vals[i].setAttribute("opacity", k);
            vals[i].setAttribute("x", 272 + bars[i].__w * k);
          }
        }
      };
    }
  );

  /* ================= scene 6 — headline AUROC ================= */
  step(
    "Headline: AUROC 0.890 on UADFV frames, rising to 0.974 when frame scores are averaged per video. On the DARPA MediFor GAN set the cue still works at 0.843, though blurry synthesis makes landmarks unreliable.",
    "head-pose inconsistency exposes face-splice fakes",
    function (g) {
      TX(g, 40, 118, "AUROC of the pose-difference SVM (Figs. 3-4, Table 1)", { "font-size": 16, fill: C.ink });
      var data = [
        ["0.890", "UADFV frames", 0.890, C.teal, 170],
        ["0.974", "UADFV videos", 0.974, C.teal, 330],
        ["0.843", "DARPA GAN", 0.843, C.orange, 490]
      ], YB = 380, SC = 230, bars = [], vts = [], i;
      S("line", { x1: 100, y1: YB, x2: 560, y2: YB, stroke: C.line, "stroke-width": 1.5 }, g);
      for (i = 0; i < 3; i++) {
        var h = data[i][2] * SC;
        bars.push(S("rect", { x: data[i][4] - 47, y: YB, width: 95, height: 0, rx: 5, fill: data[i][3] }, g));
        bars[i].__h = h;
        vts.push(TX(g, data[i][4], YB - h - 12, data[i][0], { "font-size": 28, "font-weight": 800, "text-anchor": "middle", fill: data[i][3] }));
        TX(g, data[i][4], YB + 26, data[i][1], { "font-size": 14, "text-anchor": "middle", fill: C.dim });
      }
      var notes = ["6D pose difference + SVM", "exposes face-splice fakes", "0.843 even when the GAN", "output is blurry - landmarks", "become unreliable (Fig. 4)"];
      for (i = 0; i < notes.length; i++) TX(g, 600, 160 + i * 26, notes[i], { "font-size": 15, fill: C.sub });
      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < 3; i++) {
            var k = clamp(e * 1.4 - i * 0.12, 0, 1), h = bars[i].__h * k;
            bars[i].setAttribute("height", h);
            bars[i].setAttribute("y", YB - h);
            vts[i].setAttribute("y", YB - h - 12);
            vts[i].setAttribute("opacity", k);
          }
        }
      };
    }
  );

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
    TX(svg, 40, 54, "DEEP FAKE FACES BETRAY THEMSELVES: TWO HEAD POSES DISAGREE", { "font-size": 23, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "The splice repaints the center; its landmarks drift, so the central pose estimate disagrees", { "font-size": 16, fill: C.sub });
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