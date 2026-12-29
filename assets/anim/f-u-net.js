/* U-Net — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/f-multi-head-attention.js.
 * Usage: <script src="assets/anim/f-u-net.js"></script>
 *        PaperAnim.mount(document.getElementById('stage'));
 * Optional: ?step=N (1-based) opens paused on that step.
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
  /* reveal helper: element starts appearing at e = s, fully on by s + 0.25 */
  function ap(e, s) { return clamp((e - s) * 4, 0, 1); }

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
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
  function step(caption, footer, build) {
    STEPS.push({ caption: caption, footer: footer, build: build });
  }

  /* arrow: line + triangular head; set(ox,oy,px,py) moves the tip to (px,py) */
  function makeArrow(parent, color, width) {
    var line = S("line", { stroke: color, "stroke-width": width, "stroke-linecap": "round" }, parent);
    var head = S("polygon", { fill: color }, parent);
    return {
      el: line,
      set: function (ox, oy, px, py) {
        line.setAttribute("x1", ox); line.setAttribute("y1", oy);
        line.setAttribute("x2", px); line.setAttribute("y2", py);
        var dx = px - ox, dy = py - oy, len = Math.sqrt(dx * dx + dy * dy) || 1;
        var ux = dx / len, uy = dy / len;
        var bx = px - 13 * ux, by = py - 13 * uy;
        var nx = -uy, ny = ux;
        head.setAttribute("points",
          px + "," + py + " " + (bx + 5.5 * nx) + "," + (by + 5.5 * ny) + " " +
          (bx - 5.5 * nx) + "," + (by - 5.5 * ny));
      }
    };
  }

  /* ============ scene 1 — the U: contract, bottleneck, expand with skips ============ */
  step("Down the left arm: convs then pools halve the map and double channels. Up the right arm: upsample, concatenate the skip, convolve.",
    "rows = resolution 64² · 32² · 16² · 8² — purple dashes are skip concatenations",
    function (g) {
      TX(g, 250, 100, "encoder", { "font-size": 15, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      TX(g, 710, 100, "decoder", { "font-size": 15, "font-weight": 800, fill: C.blue, "text-anchor": "middle" });
      TX(g, 480, 318, "bottleneck", { "font-size": 13, fill: C.orange, "text-anchor": "middle" });
      var rows = [120, 190, 260];
      var lw = [220, 160, 115], llab = ["64² × 64", "32² × 128", "16² × 256"];
      var rw = [115, 160, 220], rlab = ["16² × 256", "32² × 128", "64² × 64"];
      var lBars = [], rBars = [], i;
      for (i = 0; i < 3; i++) {
        var lg = S("g", { opacity: 0 }, g);
        S("rect", { x: 250 - lw[i] / 2, y: rows[i], width: lw[i], height: 44, rx: 8, fill: "#101820", stroke: C.teal, "stroke-width": 2 }, lg);
        TX(lg, 250, rows[i] + 28, llab[i], { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        lBars.push(lg);
        var rg = S("g", { opacity: 0 }, g);
        S("rect", { x: 710 - rw[i] / 2, y: rows[i], width: rw[i], height: 44, rx: 8, fill: "#101820", stroke: C.blue, "stroke-width": 2 }, rg);
        TX(rg, 710, rows[i] + 28, rlab[i], { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        rBars.push(rg);
      }
      var bn = S("g", { opacity: 0 }, g);
      S("rect", { x: 445, y: 330, width: 70, height: 44, rx: 8, fill: "#101820", stroke: C.orange, "stroke-width": 2 }, bn);
      TX(bn, 480, 358, "8² × 512", { "font-size": 13, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      var dn0 = makeArrow(g, C.grey, 2), dn1 = makeArrow(g, C.grey, 2);
      var dIn = makeArrow(g, C.grey, 2), dOut = makeArrow(g, C.grey, 2);
      var up0 = makeArrow(g, C.blue, 2), up1 = makeArrow(g, C.blue, 2);
      var skips = [];
      for (i = 0; i < 3; i++) {
        var y = rows[i] + 22;
        var x1 = 250 + lw[i] / 2, x2 = 710 - rw[i] / 2;
        skips.push(S("line", {
          x1: x1, y1: y, x2: x2, y2: y, stroke: C.purple, "stroke-width": 2,
          "stroke-dasharray": "7 6", opacity: 0
        }, g));
      }
      TX(g, 480, 204, "skip concat", { "font-size": 13, fill: C.purple, "text-anchor": "middle", opacity: 0 });
      var skipLab = g.lastChild;
      var out = S("g", { opacity: 0 }, g);
      S("rect", { x: 848, y: 128, width: 76, height: 30, rx: 7, fill: "#101820", stroke: C.red, "stroke-width": 2 }, out);
      TX(out, 886, 148, "64² × 2", { "font-size": 13, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      var aOut = makeArrow(g, C.red, 2);
      var ctr = makeCounters(g, [
        { x: 250, c: C.teal, label: "resolution rows" },
        { x: 480, c: C.orange, label: "bottleneck ch" },
        { x: 710, c: C.purple, label: "first concat ch" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2;
          for (i2 = 0; i2 < 3; i2++) lBars[i2].setAttribute("opacity", ap(e, i2 * 0.07));
          var p0 = clamp(e * 3 - 0.5, 0, 1), p1 = clamp(e * 3 - 0.8, 0, 1);
          dn0.set(250, 166, 250, 166 + 20 * p0);
          dn1.set(250, 236, 250, 236 + 20 * p1);
          bn.setAttribute("opacity", ap(e, 0.28));
          var pi = clamp(e * 2.5 - 0.7, 0, 1);
          dIn.set(262, 306, 262 + 176 * pi, 306 + 44 * pi);
          dOut.set(517, 348, 517 + 178 * pi, 348 - 42 * pi);
          for (i2 = 0; i2 < 3; i2++) rBars[i2].setAttribute("opacity", ap(e, 0.42 + i2 * 0.07));
          var pu = clamp(e * 2.5 - 1.1, 0, 1);
          up0.set(710, 258, 710, 258 - 20 * pu);
          up1.set(710, 188, 710, 188 - 20 * pu);
          aOut.set(822, 142, 822 + 24 * clamp(e * 3 - 1.6, 0, 1), 142);
          for (i2 = 0; i2 < 3; i2++) skips[i2].setAttribute("opacity", ap(e, 0.7 + i2 * 0.06));
          skipLab.setAttribute("opacity", ap(e, 0.82));
          out.setAttribute("opacity", ap(e, 0.88));
          ctr.set([e > 0.4 ? "4" : "…", e > 0.55 ? "512" : "…", e > 0.8 ? "768" : "…"]);
        }
      };
    });
  /* ============ scene 2 — what one skip concatenation adds up to ============ */
  step("One decoder level at 16²: the upsampled bottleneck (512 ch) and the encoder skip (256 ch) are concatenated channel-wise to 768, then convolved back.",
    "concat is channel-wise: 512 + 256 = 768 channels at the same 16² resolution",
    function (g) {
      TX(g, 480, 122, "decoder level · 16² resolution", { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      var a = S("g", { opacity: 0 }, g);
      S("rect", { x: 120, y: 150, width: 240, height: 64, rx: 9, fill: "#101820", stroke: C.orange, "stroke-width": 2 }, a);
      TX(a, 240, 176, "up(bottleneck)", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(a, 240, 200, "16² × 512", { "font-size": 14, fill: C.orange, "text-anchor": "middle" });
      var b = S("g", { opacity: 0 }, g);
      S("rect", { x: 120, y: 240, width: 240, height: 48, rx: 9, fill: "#101820", stroke: C.teal, "stroke-width": 2 }, b);
      TX(b, 240, 262, "encoder skip", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(b, 240, 281, "16² × 256", { "font-size": 14, fill: C.teal, "text-anchor": "middle" });
      var aA = makeArrow(g, C.grey, 2), aB = makeArrow(g, C.grey, 2);
      var bar = S("g", { opacity: 0 }, g);
      S("rect", { x: 430, y: 170, width: 320, height: 64, rx: 9, fill: "#101820", stroke: C.grey, "stroke-width": 2 }, bar);
      var s1 = S("rect", { x: 432, y: 172, width: 0, height: 60, fill: C.orange, opacity: 0.85 }, bar);
      var s2 = S("rect", { x: 645, y: 172, width: 0, height: 60, fill: C.teal, opacity: 0.85 }, bar);
      var l1 = TX(bar, 538, 208, "512", { "font-size": 16, "font-weight": 800, fill: "#0e1217", "text-anchor": "middle", opacity: 0 });
      var l2 = TX(bar, 697, 208, "256", { "font-size": 16, "font-weight": 800, fill: "#0e1217", "text-anchor": "middle", opacity: 0 });
      TX(g, 590, 262, "768 channels", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var tot = g.lastChild;
      var aC = makeArrow(g, C.grey, 2);
      var cv = S("g", { opacity: 0 }, g);
      S("rect", { x: 790, y: 170, width: 130, height: 64, rx: 9, fill: "#101820", stroke: C.purple, "stroke-width": 2 }, cv);
      TX(cv, 855, 196, "conv 3×3", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(cv, 855, 220, "→ 256 ch", { "font-size": 14, fill: C.purple, "text-anchor": "middle" });
      var note = TX(g, 480, 330, "channels add, resolution stays — this is where lost detail re-enters", { "font-size": 15, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 240, c: C.orange, label: "upsampled ch" },
        { x: 480, c: C.teal, label: "skip ch" },
        { x: 720, c: C.purple, label: "concat ch" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          a.setAttribute("opacity", ap(e, 0.05));
          b.setAttribute("opacity", ap(e, 0.15));
          var pa = clamp(e * 2.6 - 0.4, 0, 1);
          aA.set(362, 182, 362 + 62 * pa, 182 + 16 * pa);
          aB.set(362, 264, 362 + 62 * pa, 264 - 46 * pa);
          bar.setAttribute("opacity", ap(e, 0.35));
          var pw = clamp(e * 2.2 - 0.6, 0, 1);
          s1.setAttribute("width", 213 * pw);
          s2.setAttribute("width", 103 * pw);
          l1.setAttribute("opacity", ap(e, 0.62));
          l2.setAttribute("opacity", ap(e, 0.68));
          tot.setAttribute("opacity", ap(e, 0.72));
          var pc = clamp(e * 2.6 - 1.2, 0, 1);
          aC.set(752, 202, 752 + 36 * pc, 202);
          cv.setAttribute("opacity", ap(e, 0.62));
          note.setAttribute("opacity", ap(e, 0.78));
          ctr.set([e > 0.3 ? "512" : "…", e > 0.45 ? "256" : "…", e > 0.7 ? "768" : "…"]);
        }
      };
    });

  /* ============ scene 3 — overlap-tile stitching ============ */
  step("Overlap-tile: predict on 130² crops with only 65 px stride, so every pixel is seen by at least four tiles; stitching averages them.",
    "tile 130² · stride 65 · overlap 65 — zero-padding borders never reach the stitched output",
    function (g) {
      TX(g, 240, 122, "260² image", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      var cv = S("g", { opacity: 0 }, g);
      S("rect", { x: 350, y: 140, width: 260, height: 260, rx: 6, fill: "#101820", stroke: C.grey, "stroke-width": 2 }, cv);
      var origins = [0, 65, 130], tiles = [], i, j;
      for (i = 0; i < 3; i++) {
        for (j = 0; j < 3; j++) {
          var hot = (i === 0 && j === 0);
          var near = (i + j === 1) || (i === 1 && j === 1);
          tiles.push({
            el: S("rect", {
              x: 350 + origins[i], y: 140 + origins[j], width: 130, height: 130, rx: 4,
              fill: hot ? C.teal : "none", "fill-opacity": 0.12,
              stroke: hot ? C.teal : (near ? C.orange : C.blue),
              "stroke-width": hot ? 2.5 : 1.4, opacity: 0
            }, g),
            s: 0.1 + (i + j) * 0.05
          });
        }
      }
      var lines = [
        "tile 130² on a 260² image",
        "stride 65 → overlap 65 px",
        "every pixel predicted ≥ 4 times",
        "stitch by averaging the predictions"
      ];
      var ltx = [];
      for (i = 0; i < lines.length; i++) {
        ltx.push(TX(g, 660, 170 + i * 34, lines[i], { "font-size": 15, fill: i === 2 ? C.ink : C.sub, opacity: 0 }));
      }
      var ctr = makeCounters(g, [
        { x: 240, c: C.teal, label: "tile (px)" },
        { x: 480, c: C.orange, label: "overlap (px)" },
        { x: 720, c: C.blue, label: "tiles per pixel" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2;
          cv.setAttribute("opacity", ap(e, 0.02));
          for (i2 = 0; i2 < tiles.length; i2++) tiles[i2].el.setAttribute("opacity", ap(e, tiles[i2].s));
          for (i2 = 0; i2 < ltx.length; i2++) ltx[i2].setAttribute("opacity", ap(e, 0.3 + i2 * 0.1));
          ctr.set([e > 0.35 ? "130" : "…", e > 0.55 ? "65" : "…", e > 0.75 ? "≥4" : "…"]);
        }
      };
    });
  /* ============ scene 4 — the boundary-weighted loss ============ */
  step("The loss weights boundary pixels: w(d) = 1 + 10·e^(−d²/2σ²). The ring at d = σ gets 7.07, d = 2σ gets 2.35, far pixels stay at 1.00.",
    "class-imbalance weighting — boundary pixels dominate the gradient, not the sea of background",
    function (g) {
      var N = 10, cell = 16, x0 = 120, y0 = 150, i, j;
      function dist(i, j) {
        var dx = Math.max(3 - i, 0, i - 6), dy = Math.max(3 - j, 0, j - 6);
        return Math.max(dx, dy);
      }
      var base = [], glow = [];
      for (i = 0; i < N; i++) {
        for (j = 0; j < N; j++) {
          base.push(S("rect", {
            x: x0 + i * cell, y: y0 + j * cell, width: cell - 1, height: cell - 1,
            fill: (dist(i, j) === 0) ? C.teal : "#131a22", "fill-opacity": (dist(i, j) === 0) ? 0.75 : 1
          }, g));
          var u = dist(i, j);
          var w = 1 + 10 * Math.exp(-(u * u) / 2);
          if (u > 0) {
            glow.push({
              el: S("rect", {
                x: x0 + i * cell, y: y0 + j * cell, width: cell - 1, height: cell - 1,
                fill: C.orange, opacity: 0
              }, g),
              s: 0.15 + u * 0.16, o: clamp((w - 1) * 0.11, 0, 0.85)
            });
          }
        }
      }
      TX(g, 200, 132, "object mask", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      var AX = 480, AY = 340, SX = 130, SY = 24;
      S("line", { x1: AX, y1: AY, x2: AX + 3 * SX + 20, y2: AY, stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: AX, y1: AY, x2: AX, y2: AY - 250, stroke: C.line, "stroke-width": 1.5 }, g);
      var u, pts = [];
      for (u = 0; u <= 3.001; u += 0.1) {
        var wv = 1 + 10 * Math.exp(-(u * u) / 2);
        pts.push((AX + u * SX).toFixed(1) + "," + (AY - (wv - 1) * SY).toFixed(1));
      }
      var curve = S("polyline", {
        points: pts.join(" "), fill: "none", stroke: C.orange, "stroke-width": 2.5,
        "stroke-linecap": "round", opacity: 0
      }, g);
      var dots = [], dlab = [];
      var marks = [[1, "7.07"], [2, "2.35"]];
      for (i = 0; i < marks.length; i++) {
        var mw = 1 + 10 * Math.exp(-(marks[i][0] * marks[i][0]) / 2);
        dots.push(S("circle", {
          cx: AX + marks[i][0] * SX, cy: AY - (mw - 1) * SY, r: 5, fill: C.orange, opacity: 0
        }, g));
        dlab.push(TX(g, AX + marks[i][0] * SX + 12, AY - (mw - 1) * SY + 5, "w = " + marks[i][1], { "font-size": 14, "font-weight": 700, fill: C.ink, opacity: 0 }));
      }
      TX(g, AX + 40, AY - 10 * SY + 4, "w = 11 at the boundary (d = 0)", { "font-size": 14, fill: C.sub, opacity: 0 });
      var peak = g.lastChild;
      TX(g, AX - 10, AY - 10 * SY + 5, "11", { "font-size": 13, fill: C.dim, "text-anchor": "end" });
      TX(g, AX - 10, AY + 5, "1", { "font-size": 13, fill: C.dim, "text-anchor": "end" });
      TX(g, AX + SX, AY + 20, "1", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      TX(g, AX + 2 * SX, AY + 20, "2", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      TX(g, AX + 3 * SX, AY + 20, "3", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      TX(g, AX + 1.5 * SX, AY + 44, "distance from the boundary, in σ", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 240, c: C.orange, label: "ring weight (d=σ)" },
        { x: 480, c: C.orange, label: "d = 2σ weight" },
        { x: 720, c: C.teal, label: "far weight" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2;
          for (i2 = 0; i2 < glow.length; i2++) {
            glow[i2].el.setAttribute("opacity", glow[i2].o * ap(e, glow[i2].s));
          }
          var p = clamp(e * 2 - 0.4, 0, 1);
          var L = 620;
          curve.setAttribute("opacity", ap(e, 0.2));
          curve.setAttribute("stroke-dasharray", L);
          curve.setAttribute("stroke-dashoffset", L * (1 - p));
          dots[0].setAttribute("opacity", ap(e, 0.6));
          dots[1].setAttribute("opacity", ap(e, 0.72));
          dlab[0].setAttribute("opacity", ap(e, 0.66));
          dlab[1].setAttribute("opacity", ap(e, 0.78));
          peak.setAttribute("opacity", ap(e, 0.4));
          ctr.set([e > 0.5 ? "7.07" : "…", e > 0.7 ? "2.35" : "…", e > 0.85 ? "1.00" : "…"]);
        }
      };
    });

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
    TX(svg, 40, 54, "U-Net: contract, expand, skip", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Encoder pools away resolution; skips paste it back; the loss weighs boundaries.", { "font-size": 17, fill: C.sub });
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