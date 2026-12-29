/* OWSM v3.1: Better and Faster Open Whisper-Style Speech Models based on E-Branchformer (Interspeech 2024)
 * Animated explainer for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/owsm-v31-interspeech2024.js"></script>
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

  /* ---------- palette (same dark card as the other animations) ---------- */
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
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ============ scene 1 — encoder bake-off: convergence curves ============ */
  step("Three encoders, same decoder, 10% of the training data: E-Branchformer reaches a lower validation loss faster than Conformer or Transformer (Figure 2).",
    "Same decoder, 10% of data, first 105K steps: E-Branchformer converges fastest — the OWSM v3.1 encoder",
    function (g) {
      var X0 = 100, X1 = 880, Y0 = 140, Y1 = 370; /* plot box; y = loss, high loss on top */
      S("line", { x1: X0, y1: Y1, x2: X1, y2: Y1, stroke: C.line, "stroke-width": 1 }, g);
      S("line", { x1: X0, y1: Y0 - 10, x2: X0, y2: Y1, stroke: C.line, "stroke-width": 1 }, g);
      var ticks = [0, 0.25, 0.5, 0.75, 0.952], tl = ["0", "25K", "50K", "75K", "100K"], i;
      for (i = 0; i < ticks.length; i++) {
        var tx = lerp(X0, X1, ticks[i]);
        S("line", { x1: tx, y1: Y1, x2: tx, y2: Y1 + 5, stroke: C.line, "stroke-width": 1 }, g);
        TX(g, tx, Y1 + 24, tl[i], { "font-size": 13, "text-anchor": "middle", fill: C.dim });
      }
      TX(g, X1, 412, "training steps", { "font-size": 13, "text-anchor": "end", fill: C.dim });
      TX(g, 40, 128, "validation loss", { "font-size": 15, fill: C.dim });
      function yOf(L) { return Y1 - (L - 0.3) / 0.8 * (Y1 - Y0); }
      var defs = [
        { name: "Transformer", c: C.red, a: 0.42, k: 2.0, p: 0.62 },
        { name: "Conformer", c: C.orange, a: 0.50, k: 3.5, p: 0.48 },
        { name: "E-Branchformer", c: C.teal, a: 0.60, k: 6.0, p: 0.36 }
      ];
      var N = 90, polys = [], dots = [], j;
      for (i = 0; i < defs.length; i++) {
        polys.push(S("polyline", { fill: "none", stroke: defs[i].c, "stroke-width": 3, "stroke-linecap": "round", opacity: 0 }, g));
        dots.push(S("circle", { r: 4, fill: defs[i].c, opacity: 0 }, g));
      }
      var leg = S("g", { opacity: 0 }, g);
      for (i = 0; i < defs.length; i++) {
        S("rect", { x: 640, y: 118 + i * 26, width: 14, height: 14, rx: 3, fill: defs[i].c }, leg);
        TX(leg, 662, 130 + i * 26, defs[i].name, { "font-size": 15, fill: C.ink });
      }
      TX(g, 100, 412, "small encoders (~367M total) · same decoder · 10% of 180K hours", { "font-size": 14, fill: C.dim });
      return {
        update: function (t) {
          var rv = ease(clamp(t * 1.25, 0, 1)), n = Math.max(2, Math.round(rv * N)), k, j2, pts, d;
          for (k = 0; k < defs.length; k++) {
            pts = [];
            for (j2 = 0; j2 < n; j2++) {
              var u = j2 / (N - 1);
              var L = defs[k].p + defs[k].a * Math.exp(-defs[k].k * u);
              pts.push(lerp(X0, X1, u).toFixed(1) + "," + yOf(L).toFixed(1));
            }
            polys[k].setAttribute("points", pts.join(" "));
            polys[k].setAttribute("opacity", t > 0.02 ? 1 : 0);
            var uEnd = (n - 1) / (N - 1);
            var LEnd = defs[k].p + defs[k].a * Math.exp(-defs[k].k * uEnd);
            dots[k].setAttribute("cx", lerp(X0, X1, uEnd));
            dots[k].setAttribute("cy", yOf(LEnd));
            dots[k].setAttribute("opacity", t > 0.02 && rv < 1 ? 1 : 0);
          }
          leg.setAttribute("opacity", ease(clamp((t - 0.08) * 4, 0, 1)));
        }
      };
    });

  /* ============ scene 2 — the model family (Table 1) ============ */
  step("OWSM v3.1 ships three E-Branchformer sizes — base 101M, small 367M, medium 1.02B — all trained on 180K hours across 151 languages.",
    "Three sizes 101M to 1.02B, all on 180K hours; a low-restriction 367M variant uses just 70K hours",
    function (g) {
      var cards = [
        { name: "base", c: C.blue, rows: ["101M params", "6 layers · 384 hidden", "6 heads", "2.3K GPU hours", "max LR 1e-3"] },
        { name: "small", c: C.teal, rows: ["367M params", "9 layers · 768 hidden", "12 heads", "3.2K GPU hours", "max LR 5e-4"] },
        { name: "medium", c: C.violet, rows: ["1.02B params", "18 layers · 1024 hidden", "16 heads", "24.6K GPU hours", "max LR 2e-4"] }
      ];
      var groups = [], i, j;
      for (i = 0; i < cards.length; i++) {
        var gx = 40 + i * 295;
        var grp = S("g", { opacity: 0 }, g);
        groups.push(grp);
        S("rect", { x: gx, y: 118, width: 275, height: 196, rx: 12, fill: "#131a22", stroke: cards[i].c, "stroke-width": 1.5 }, grp);
        TX(grp, gx + 20, 152, "OWSM v3.1 " + cards[i].name, { "font-size": 20, "font-weight": 800, fill: cards[i].c });
        for (j = 0; j < cards[i].rows.length; j++) {
          TX(grp, gx + 20, 182 + j * 25, cards[i].rows[j], { "font-size": 15, fill: C.sub });
        }
        TX(grp, gx + 20, 304, "180K h · 151 languages", { "font-size": 14, fill: C.dim });
      }
      var strip = S("g", { opacity: 0 }, g);
      S("rect", { x: 40, y: 336, width: 860, height: 66, rx: 10, fill: "#131a22", stroke: C.line, "stroke-width": 1 }, strip);
      TX(strip, 60, 362, "Low-restriction small: 367M, trained on 70K hours / 143 languages", { "font-size": 15, fill: C.ink });
      TX(strip, 60, 388, "Whisper needed 680K hours for 99 languages — OWSM v3.1 uses 180K for 151", { "font-size": 15, fill: C.sub });
      return {
        update: function (t) {
          for (var k = 0; k < groups.length; k++) {
            var e = ease(clamp((t - 0.06 * k) * 3.2, 0, 1));
            groups[k].setAttribute("opacity", e);
            groups[k].setAttribute("transform", "translate(0," + (1 - e) * 14 + ")");
          }
          strip.setAttribute("opacity", ease(clamp((t - 0.45) * 3, 0, 1)));
        }
      };
    });

  /* ============ scene 3 — piecewise-linear warmup ============ */
  step("Stabilizing big E-Branchformers: warm up slowly to 5e-5 in 30K steps, then quickly to the peak LR in 30K more, then decay exponentially.",
    "Warmup for the small model (peak 5e-4): slow rise to 5e-5 by 30K, fast rise to peak by 60K, then decay",
    function (g) {
      var X0 = 110, X1 = 850, Y0 = 130, Y1 = 368;
      var LT = Math.log(2e-3), LB = Math.log(5e-7); /* log-LR axis bounds */
      function yOf(lr) { return Y0 + (LT - Math.log(lr)) / (LT - LB) * (Y1 - Y0); }
      function xOf(steps) { return lerp(X0, X1, steps / 120000); }
      var grid = [1e-3, 1e-4, 1e-5], gl = ["1e-3", "1e-4", "1e-5"], i;
      for (i = 0; i < grid.length; i++) {
        S("line", { x1: X0, y1: yOf(grid[i]), x2: X1, y2: yOf(grid[i]), stroke: C.line, "stroke-width": 1, "stroke-dasharray": "3 5" }, g);
        TX(g, X0 - 10, yOf(grid[i]) + 5, gl[i], { "font-size": 13, "text-anchor": "end", fill: C.dim });
      }
      S("line", { x1: X0, y1: Y1, x2: X1, y2: Y1, stroke: C.line, "stroke-width": 1 }, g);
      S("line", { x1: X0, y1: Y0 - 6, x2: X0, y2: Y1, stroke: C.line, "stroke-width": 1 }, g);
      var xt = [0, 30000, 60000, 90000, 120000], xl = ["0", "30K", "60K", "90K", "120K"];
      for (i = 0; i < xt.length; i++) {
        TX(g, xOf(xt[i]), Y1 + 22, xl[i], { "font-size": 13, "text-anchor": "middle", fill: C.dim });
      }
      TX(g, X0 - 70, Y0 - 14, "LR", { "font-size": 14, fill: C.dim });
      TX(g, X1, 412, "steps", { "font-size": 13, "text-anchor": "end", fill: C.dim });
      function lrOf(s) {
        if (s <= 30000) return 1e-6 + (5e-5 - 1e-6) * s / 30000;
        if (s <= 60000) return 5e-5 + (5e-4 - 5e-5) * (s - 30000) / 30000;
        return 5e-4 * Math.exp(-Math.log(50) * (s - 60000) / 60000);
      }
      var N = 150, pts = [], j;
      for (j = 0; j <= N; j++) {
        var s = j / N * 120000;
        pts.push(xOf(s).toFixed(1) + "," + yOf(lrOf(s)).toFixed(1));
      }
      var curve = S("polyline", { fill: "none", stroke: C.teal, "stroke-width": 3, "stroke-linecap": "round", opacity: 0 }, g);
      var marks = S("g", { opacity: 0 }, g);
      S("line", { x1: xOf(30000), y1: Y0 - 6, x2: xOf(30000), y2: Y1, stroke: C.dim, "stroke-width": 1, "stroke-dasharray": "4 5" }, marks);
      S("line", { x1: xOf(60000), y1: Y0 - 6, x2: xOf(60000), y2: Y1, stroke: C.dim, "stroke-width": 1, "stroke-dasharray": "4 5" }, marks);
      TX(marks, xOf(30000) + 8, Y0 + 12, "5e-5 at 30K", { "font-size": 14, fill: C.sub });
      TX(marks, xOf(60000) + 8, yOf(5e-4) - 10, "peak 5e-4 at 60K", { "font-size": 14, fill: C.teal });
      TX(marks, xOf(95000), yOf(3e-5) - 14, "exponential decay", { "font-size": 14, fill: C.sub });
      var note = TX(g, 110, 406, "peak LR by size: base 1e-3 · small 5e-4 · medium 2e-4 · low-restr. 5e-4", { "font-size": 15, fill: C.dim });
      note.setAttribute("opacity", 0);
      return {
        update: function (t) {
          var rv = ease(clamp(t * 1.3, 0, 1)), n = Math.max(2, Math.round(rv * N));
          curve.setAttribute("points", pts.slice(0, n).join(" "));
          curve.setAttribute("opacity", t > 0.02 ? 1 : 0);
          marks.setAttribute("opacity", ease(clamp((t - 0.35) * 3, 0, 1)));
          note.setAttribute("opacity", ease(clamp((t - 0.6) * 3, 0, 1)));
        }
      };
    });

  /* ============ scene 4 — the benchmark sweep ============ */
  step("Against OWSM v3 medium: better on 8/9 English ASR, 10/11 multilingual ASR, 13/19 speech translation, 3/4 SLUE-PERB sets — and faster.",
    "OWSM v3.1 medium wins 8/9 En ASR, 10/11 multilingual, 13/19 ST — average English WER 9.6 → 7.7, 24% faster",
    function (g) {
      var tiles = [
        { frac: "8/9", lab: "English ASR", sub: "Table 2" },
        { frac: "10/11", lab: "Multilingual ASR", sub: "Table 3" },
        { frac: "13/19", lab: "Speech translation", sub: "Tables 4–5" },
        { frac: "3/4", lab: "SLUE-PERB", sub: "Table 8" }
      ];
      var tg = [], i;
      for (i = 0; i < tiles.length; i++) {
        var tx = 40 + i * 215;
        var grp = S("g", { opacity: 0 }, g);
        tg.push(grp);
        S("rect", { x: tx, y: 118, width: 195, height: 118, rx: 12, fill: "#131a22", stroke: C.teal, "stroke-width": 1.5 }, grp);
        TX(grp, tx + 97, 172, tiles[i].frac, { "font-size": 34, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
        TX(grp, tx + 97, 200, tiles[i].lab, { "font-size": 15, "text-anchor": "middle", fill: C.ink });
        TX(grp, tx + 97, 222, "wins vs v3 · " + tiles[i].sub, { "font-size": 13, "text-anchor": "middle", fill: C.dim });
      }
      var bars = S("g", { opacity: 0 }, g);
      TX(bars, 60, 286, "Average English WER ↓ (Table 2, Ave row)", { "font-size": 16, fill: C.ink });
      var bw = [9.6, 7.7], bl = ["OWSM v3 medium", "OWSM v3.1 medium"], bc = [C.orange, C.teal];
      for (i = 0; i < 2; i++) {
        var by = 306 + i * 44;
        TX(bars, 60, by + 18, bl[i], { "font-size": 15, fill: C.sub });
        S("rect", { x: 250, y: by, width: bw[i] / 12 * 330, height: 26, rx: 6, fill: bc[i], opacity: 0.9 }, bars);
        TX(bars, 250 + bw[i] / 12 * 330 + 12, by + 19, bw[i].toFixed(1), { "font-size": 16, "font-weight": 700, fill: bc[i] });
      }
      var spd = TX(bars, 640, 330, "and 24% faster decoding", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var spd2 = TX(bars, 640, 356, "on an A40 GPU (Table 2)", { "font-size": 14, fill: C.dim });
      spd.setAttribute("opacity", 0); spd2.setAttribute("opacity", 0);
      return {
        update: function (t) {
          for (var k = 0; k < tg.length; k++) {
            var e = ease(clamp((t - 0.07 * k) * 3.4, 0, 1));
            tg[k].setAttribute("opacity", e);
            tg[k].setAttribute("transform", "translate(0," + (1 - e) * 12 + ")");
          }
          bars.setAttribute("opacity", ease(clamp((t - 0.42) * 3, 0, 1)));
          var se = ease(clamp((t - 0.7) * 3.5, 0, 1));
          spd.setAttribute("opacity", se);
          spd2.setAttribute("opacity", se);
        }
      };
    });

  /* ============ scene 5 — emergent zero-shot biasing (Table 9) ============ */
  step("A skill nobody trained for: hand the model 100 bias words as prompt text at inference. Medium obeys — clean-set B-WER drops from 10.61 to 7.31. Base cannot use the prompt at all.",
    "100 bias words as prompt text: medium cuts clean B-WER 10.61 to 7.31 — base cannot exploit the prompt",
    function (g) {
      TX(g, 40, 128, "Zero-shot contextual biasing — B-WER on LibriSpeech test-clean (lower is better)",
        { "font-size": 16, fill: C.ink });
      var rows = [
        { lab: "base · no prompt", v: 15.47, c: C.dim },
        { lab: "base · +prompt", v: 14.79, c: C.orange },
        { lab: "medium · no prompt", v: 10.61, c: C.dim },
        { lab: "medium · +prompt", v: 7.31, c: C.teal }
      ];
      var bars = [], vals = [], i;
      for (i = 0; i < rows.length; i++) {
        var by = 152 + i * 46;
        TX(g, 190, by + 19, rows[i].lab, { "font-size": 15, "text-anchor": "end", fill: C.sub });
        bars.push(S("rect", { x: 205, y: by, width: 0, height: 26, rx: 6, fill: rows[i].c, opacity: 0.9 }, g));
        vals.push(TX(g, 215 + rows[i].v / 16 * 230 + 10, by + 19, rows[i].v.toFixed(2),
          { "font-size": 15, "font-weight": 700, fill: rows[i].c }));
        vals[i].setAttribute("opacity", 0);
      }
      var leg = S("g", { opacity: 0 }, g);
      S("rect", { x: 205, y: 352, width: 14, height: 14, rx: 3, fill: C.dim }, leg);
      TX(leg, 226, 364, "no bias words given", { "font-size": 14, fill: C.sub });
      S("rect", { x: 400, y: 352, width: 14, height: 14, rx: 3, fill: C.teal }, leg);
      TX(leg, 421, 364, "100 bias words in the prompt", { "font-size": 14, fill: C.sub });
      var notes = S("g", { opacity: 0 }, g);
      TX(notes, 560, 168, "An emergent ability", { "font-size": 18, "font-weight": 800, fill: C.teal });
      TX(notes, 560, 202, "• never trained for biasing:", { "font-size": 15, fill: C.sub });
      TX(notes, 575, 226, "prompt text alone steers it", { "font-size": 15, fill: C.sub });
      TX(notes, 560, 258, "• medium B-WER 10.61 → 7.31", { "font-size": 15, fill: C.ink });
      TX(notes, 575, 282, "(clean) · 21.12 → 15.35 (other)", { "font-size": 15, fill: C.sub });
      TX(notes, 560, 314, "• base cannot exploit the prompt:", { "font-size": 15, fill: C.sub });
      TX(notes, 575, 338, "WER 3.88 → 4.37, U-WER 2.45 → 3.09", { "font-size": 15, fill: C.red });
      return {
        update: function (t) {
          for (var k = 0; k < bars.length; k++) {
            var e = ease(clamp((t - 0.08 * k) * 2.6, 0, 1));
            bars[k].setAttribute("width", rows[k].v / 16 * 230 * e);
            vals[k].setAttribute("opacity", e > 0.85 ? 1 : 0);
          }
          leg.setAttribute("opacity", ease(clamp((t - 0.45) * 3, 0, 1)));
          notes.setAttribute("opacity", ease(clamp((t - 0.3) * 2.5, 0, 1)));
        }
      };
    });

  /* ============ scene 6 — headline numbers ============ */
  step("The headline: OWSM v3.1 medium beats OWSM v3 medium on all three averages — 9.6 to 7.7 English WER, 18.8 to 15.2 multilingual error, 18.8 to 20.1 X-to-En BLEU — while decoding faster.",
    "Average English WER 7.7, multilingual error 15.2, X→En BLEU 20.1 — and up to 25% faster decoding",
    function (g) {
      TX(g, 480, 148, "OWSM v3.1 medium vs OWSM v3 medium",
        { "font-size": 22, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
      var rows = [
        { lab: "English ASR Ave WER ↓", old: "9.6", nw: "7.7", c: C.teal },
        { lab: "Multilingual Ave error rate ↓", old: "18.8", nw: "15.2", c: C.blue },
        { lab: "X→En Ave BLEU ↑", old: "18.8", nw: "20.1", c: C.violet }
      ];
      var rg = [], i;
      for (i = 0; i < rows.length; i++) {
        var ry = 196 + i * 46;
        var grp = S("g", { opacity: 0 }, g);
        rg.push(grp);
        TX(grp, 110, ry, rows[i].lab, { "font-size": 15, fill: C.sub });
        TX(grp, 560, ry, rows[i].old + "  →  ", { "font-size": 15, "text-anchor": "end", fill: C.dim });
        TX(grp, 578, ry + 1, rows[i].nw, { "font-size": 20, "font-weight": 800, fill: rows[i].c });
      }
      var spd = TX(g, 480, 350, "24% faster English ASR · 16–25% faster ST decoding — the smaller decoder pays off",
        { "font-size": 15, "text-anchor": "middle", fill: C.dim });
      spd.setAttribute("opacity", 0);
      var counters = makeCounters(g, [
        { x: 150, c: C.teal, label: "En Ave WER ↓" },
        { x: 390, c: C.blue, label: "Multilingual Ave error ↓" },
        { x: 620, c: C.violet, label: "X→En Ave BLEU ↑" },
        { x: 830, c: C.orange, label: "faster ST decoding" }
      ]);
      return {
        update: function (t) {
          for (var k = 0; k < rg.length; k++) {
            var e = ease(clamp((t - 0.06 * k) * 3, 0, 1));
            rg[k].setAttribute("opacity", e);
            rg[k].setAttribute("transform", "translate(0," + (1 - e) * 10 + ")");
          }
          spd.setAttribute("opacity", ease(clamp((t - 0.3) * 3, 0, 1)));
          var ce = ease(clamp((t - 0.15) * 1.8, 0, 1));
          counters.set([
            lerp(9.6, 7.7, ce).toFixed(1) + "%",
            lerp(18.8, 15.2, ce).toFixed(1) + "%",
            lerp(18.8, 20.1, ce).toFixed(1),
            Math.round(lerp(0, 25, ce)) + "%"
          ]);
        }
      };
    });

  /* ---------- mount ---------- */
  var DUR = 2600, HOLD = 500; /* ms per step, pause between steps */

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.background = C.bg;
    root.style.border = "1px solid #232c37";
    root.style.borderRadius = "14px";
    root.style.padding = "14px 16px 12px";
    root.style.color = C.ink;
    root.style.fontFamily = "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", role: "img" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, rx: 10, fill: C.bg }, svg);
    TX(svg, 40, 54, "OWSM v3.1: E-Branchformer Whisper-style ASR",
      { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Better and faster open Whisper-style models: three sizes, one E-Branchformer encoder.",
      { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      return { st: st, g: g, api: st.build(g) };
    });

    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    ctl.innerHTML =
      "<style>" +
      ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;" +
      "border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-play{background:#2dd4bf;color:#04231c}" +
      "</style>" +
      "<button class='pwa-nav' data-a='prev' aria-label='Previous step'>◀ Prev</button>" +
      "<button class='pwa-play' data-a='play' aria-label='Pause'>Pause</button>" +
      "<button class='pwa-nav' data-a='next' aria-label='Next step'>Next ▶</button>" +
      "<span data-r='cap' style='flex:1 1 240px;font-size:15px;color:#c6d0da'></span>" +
      "<span data-r='ind' style='font-size:14px;color:#66737f;font-variant-numeric:tabular-nums;white-space:nowrap'></span>";
    root.appendChild(ctl);
    var capTx = ctl.querySelector("[data-r='cap']");
    var indTx = ctl.querySelector("[data-r='ind']");
    var bPlay = ctl.querySelector("[data-a='play']");

    ctl.addEventListener("click", function (ev) {
      var a = ev.target && ev.target.getAttribute && ev.target.getAttribute("data-a");
      if (!a) return;
      if (a === "prev") { idx = (idx - 1 + scenes.length) % scenes.length; t = 0; }
      else if (a === "next") { idx = (idx + 1) % scenes.length; t = 0; }
      else { playing = !playing; }
      render();
    });

    var idx = 0, t = 0, playing = true, raf = 0, last = 0;
    var m = /[?&]step=(\d+)/.exec(location.search);
    if (m) { idx = clamp(parseInt(m[1], 10) - 1, 0, scenes.length - 1); t = 1; playing = false; }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      t = 1; playing = false;
    }

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      footerTx.textContent = scenes[idx].st.footer;
      capTx.textContent = scenes[idx].st.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
      bPlay.setAttribute("aria-label", playing ? "Pause" : "Play");
    }

    function tick(ts) {
      raf = requestAnimationFrame(tick);
      if (!last) last = ts;
      var dt = ts - last; last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      }
      render();
    }
    raf = requestAnimationFrame(tick);
    render();

    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      el.innerHTML = "";
    };
    return { destroy: el._pwaDestroy };
  }

  window.PaperAnim = { mount: mount };
})();