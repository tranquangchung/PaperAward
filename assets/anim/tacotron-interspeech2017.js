/* Tacotron: type text, hear speech — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/tacotron-interspeech2017.js"></script>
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
  function fmt(n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
  /* deterministic PRNG so every visitor sees the same clip */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  /* arrow: horizontal line with head at right end; .grow(e) animates it 0→1 */
  function arrow(g, x, y, len, color, w) {
    var grp = S("g", {}, g);
    var ln = S("line", { x1: x, y1: y, x2: x + 2, y2: y, stroke: color, "stroke-width": w || 3 }, grp);
    var hd = S("path", { d: "M" + (x + len) + " " + y + " l-9 -5 v10 z", fill: color, opacity: 0 }, grp);
    return {
      g: grp,
      grow: function (e) {
        ln.setAttribute("x2", x + Math.max(2, len * e - 9));
        hd.setAttribute("transform", "translate(" + (-(1 - e) * len) + ",0)");
        hd.setAttribute("opacity", e > 0.03 ? 1 : 0);
      }
    };
  }

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };
  var UNITS = ["#f5a623", "#2dd4a7", "#5aa7f0", "#c084fc", "#f472b6", "#facc15", "#34d399", "#fb923c"];

  /* ---------- shared pieces ---------- */
  function legend(parent, items, y) {
    var x = 40, i, it;
    for (i = 0; i < items.length; i++) {
      it = items[i];
      S("rect", { x: x, y: y - 11, width: 13, height: 13, rx: 3, fill: it.c }, parent);
      var t = TX(parent, x + 19, y, it.label, { "font-size": 15 });
      x += 19 + it.label.length * 7.6 + 26;
    }
  }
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

(function () {
  step("encode the characters - no linguistic features", "CBHG encoder: conv filters act like learned n-grams, the biGRU adds context both ways", function (g) {
    var tiles = [];
    var chs = ["h", "i"];
    for (var i = 0; i < 2; i++) {
      var b = S("rect", { x: 130 + i * 76, y: 180, width: 62, height: 62, rx: 10, fill: C.blue, opacity: 0 }, g);
      var t = TX(g, 130 + i * 76 + 31, 224, chs[i], { "font-size": 30, "font-weight": 800, fill: "#0b1220", "text-anchor": "middle", opacity: 0 });
      tiles.push([b, t]);
    }
    var ar1 = arrow(g, 296, 211, 34, C.sub, 3);
    var boxes = [["embed (256-D)", C.dim], ["prenet + dropout", C.dim], ["CBHG: conv bank + highway + biGRU", C.teal]];
    var bx = [];
    for (var j = 0; j < 3; j++) {
      var w = j === 2 ? 380 : 300;
      var y = 150 + j * 64;
      var r = S("rect", { x: 360, y: y, width: w, height: 50, rx: 10, fill: "#151c25", stroke: j === 2 ? C.teal : C.line, "stroke-width": j === 2 ? 1.6 : 1, opacity: 0 }, g);
      var tx = TX(g, 360 + w / 2, y + 31, boxes[j][0], { "font-size": j === 2 ? 16 : 16, "font-weight": j === 2 ? 700 : 400, fill: j === 2 ? C.teal : C.sub, "text-anchor": "middle", opacity: 0 });
      bx.push([r, tx, y]);
    }
    var ar2 = [];
    for (var k = 0; k < 2; k++) {
      var a = arrow(g, 500, bx[k][2] + 52, 12, C.dim, 2);
      a.g.setAttribute("transform", "rotate(90 500 " + (bx[k][2] + 52) + ")");
      ar2.push(a);
    }
    var out = TX(g, 360, 372, "H = context vectors, one per character", { "font-size": 15, fill: C.ink, opacity: 0 });
    var ar3 = arrow(g, 505, 330, 30, C.dim, 2);
    ar3.g.setAttribute("transform", "rotate(90 505 330)");
    var n2 = TX(g, 110, 330, "no HMM aligner, no", { "font-size": 14, fill: C.dim, opacity: 0 });
    var n3 = TX(g, 110, 352, "pronunciation dict -", { "font-size": 14, fill: C.dim, opacity: 0 });
    var n4 = TX(g, 110, 374, "all learned", { "font-size": 14, fill: C.dim, opacity: 0 });
    var ct = makeCounters(g, [{ x: 180, c: C.blue, label: "characters in (toy: 'hi')" }, { x: 480, c: C.teal, label: "mel bands out" }, { x: 780, c: C.orange, label: "mel hop -> 80 frames/s" }]);
    return {
      update: function (t) {
        for (var i = 0; i < 2; i++) { var e = ease((t - 0.05 - i * 0.08) / 0.15); tiles[i][0].setAttribute("opacity", 0.9 * e); tiles[i][1].setAttribute("opacity", e); }
        ar1.grow(ease((t - 0.25) / 0.15));
        for (var j = 0; j < 3; j++) { var e = ease((t - 0.3 - j * 0.12) / 0.15); bx[j][0].setAttribute("opacity", e); bx[j][1].setAttribute("opacity", e); }
        for (var k = 0; k < 2; k++) ar2[k].grow(ease((t - 0.36 - k * 0.12) / 0.1));
        ar3.grow(ease((t - 0.7) / 0.12)); out.setAttribute("opacity", ease((t - 0.75) / 0.15));
        n2.setAttribute("opacity", ease((t - 0.6) / 0.15)); n3.setAttribute("opacity", ease((t - 0.65) / 0.15)); n4.setAttribute("opacity", ease((t - 0.7) / 0.15));
        ct.set(["2", "80", "12.5 ms"]);
      }
    };
  });

  step("attention learns the alignment by itself", "toy: 'hi' = 16 decoder steps, r = 2 frames each. Attention starts on 'h', slides to 'i', then the tail goes quiet (toy numbers)", function (g) {
    var x0 = 268, y0 = 178, cw = 27, ch = 30;
    TX(g, x0 - 16, y0 + 20, "h", { "font-size": 16, "font-weight": 700, fill: C.sub, "text-anchor": "end" });
    TX(g, x0 - 16, y0 + 20 + ch + 6, "i", { "font-size": 16, "font-weight": 700, fill: C.sub, "text-anchor": "end" });
    var cells = [];
    for (var s = 0; s < 16; s++) {
      var center = s <= 9 ? 0.5 + s / 9 * 1.0 : 1.5;
      var inten = s <= 9 ? 1 : Math.max(0.15, 1 - (s - 9) / 6 * 0.95);
      for (var c = 0; c < 2; c++) {
        var a = Math.max(0, 1 - Math.abs(center - (c + 0.5))) * inten;
        var cell = S("rect", { x: x0 + s * cw, y: y0 + c * (ch + 6), width: cw - 3, height: ch, rx: 3, fill: C.teal, opacity: 0 }, g);
        cells.push([cell, a, s]);
      }
    }
    var ax = TX(g, x0, y0 + 100, "decoder step  \u2192", { "font-size": 14, fill: C.dim });
    var lbl1 = TX(g, x0 + 4 * cw, y0 + 122, "peak on 'h'", { "font-size": 14, fill: C.sub, opacity: 0 });
    var lbl2 = TX(g, x0 + 9 * cw, y0 + 122, "slides to 'i'", { "font-size": 14, fill: C.sub, opacity: 0 });
    var lbl3 = TX(g, x0 + 14.6 * cw, y0 + 122, "quiet tail", { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    var m0 = 300;
    TX(g, 110, m0 + 18, "mel frames", { "font-size": 15, fill: C.sub });
    var fr = [];
    for (var f = 0; f < 32; f++) {
      var e = f < 28 ? 0.25 + 0.75 * Math.abs(Math.sin(f / 28 * Math.PI * 2)) : 0.04;
      var rc = S("rect", { x: 268 + f * 13, y: m0, width: 10, height: 40 * e + 6, rx: 2, fill: f < 28 ? C.blue : C.dim, opacity: 0 }, g);
      fr.push(rc);
    }
    var fl = TX(g, 268 + 30 * 13, m0 + 62, "silence", { "font-size": 14, fill: C.dim, opacity: 0 });
    var ct = makeCounters(g, [{ x: 180, c: C.teal, label: "decoder steps (toy)" }, { x: 480, c: C.blue, label: "mel frames out" }, { x: 780, c: C.orange, label: "frames per step (r)" }]);
    return {
      update: function (t) {
        for (var i = 0; i < cells.length; i++) {
          var e = ease((t - 0.05 - cells[i][2] * 0.045) / 0.12);
          cells[i][0].setAttribute("opacity", cells[i][1] * 0.9 * e);
        }
        lbl1.setAttribute("opacity", ease((t - 0.35) / 0.15));
        lbl2.setAttribute("opacity", ease((t - 0.6) / 0.15));
        lbl3.setAttribute("opacity", ease((t - 0.8) / 0.15));
        for (var f = 0; f < 32; f++) fr[f].setAttribute("opacity", ease((t - 0.3 - f * 0.012) / 0.1));
        fl.setAttribute("opacity", ease((t - 0.75) / 0.15));
        ct.set(["16", "32", "2"]);
      }
    };
  });
  step("no stop token: silence is learned by reconstruction", "the loss covers zero-padded frames too, so late steps must predict zeros - otherwise 'hi' stretches into 'hiii...'", function (g) {
    var x0 = 200, yb = 320, cw = 16;
    var shapes = [];
    for (var f = 0; f < 32; f++) {
      var h = f < 28 ? 12 + 44 * Math.abs(Math.sin((f + 2) / 28 * Math.PI * 1.5)) : 3;
      var col = f < 28 ? C.teal : C.red;
      var r = S("rect", { x: x0 + f * cw, y: yb - h, width: 12, height: h, rx: 2, fill: col, opacity: 0 }, g);
      shapes.push([r, h, f]);
    }
    S("line", { x1: x0 - 8, y1: yb + 4, x2: x0 + 32 * cw + 4, y2: yb + 4, stroke: C.line, "stroke-width": 1.5 }, g);
    var z0 = S("rect", { x: x0 + 28 * cw - 4, y: yb - 26, width: 4 * cw + 6, height: 34, rx: 4, fill: "none", stroke: C.red, "stroke-dasharray": "5 4", opacity: 0 }, g);
    var zt = TX(g, x0 + 30 * cw + 2, yb - 38, "target = 0", { "font-size": 15, "font-weight": 700, fill: C.red, "text-anchor": "middle", opacity: 0 });
    var t1 = TX(g, x0 + 14 * cw, yb + 34, "voiced frames: fit the mel target", { "font-size": 15, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    var t2 = TX(g, x0 + 30 * cw, yb + 34, "zeros", { "font-size": 15, "font-weight": 700, fill: C.red, "text-anchor": "middle", opacity: 0 });
    var eq = TX(g, 480, 158, "loss = L1(predicted frames, target)   --   trained on the FULL sequence, padding included", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
    var bad = TX(g, 480, 200, "without padding targets: attention sticks on 'i', the word rambles  \u201Ch h h i i i...\u201D", { "font-size": 15, fill: C.red, "text-anchor": "middle", opacity: 0 });
    var good = TX(g, 480, 232, "with them: 'when to stop' becomes ordinary regression \u2192 finite, monotonic alignment", { "font-size": 15, fill: C.teal, "text-anchor": "middle", opacity: 0 });
    var ct = makeCounters(g, [{ x: 180, c: C.teal, label: "voiced frames (toy)" }, { x: 480, c: C.red, label: "zero-padded frames" }, { x: 780, c: C.ink, label: "stop tokens / duration model" }]);
    return {
      update: function (t) {
        eq.setAttribute("opacity", ease(t / 0.15));
        for (var i = 0; i < shapes.length; i++) {
          var e = ease((t - 0.1 - shapes[i][2] * 0.018) / 0.1);
          shapes[i][0].setAttribute("opacity", 0.9 * e);
        }
        z0.setAttribute("opacity", ease((t - 0.6) / 0.15)); zt.setAttribute("opacity", ease((t - 0.6) / 0.15));
        t1.setAttribute("opacity", ease((t - 0.5) / 0.15)); t2.setAttribute("opacity", ease((t - 0.65) / 0.15));
        bad.setAttribute("opacity", ease((t - 0.72) / 0.14)); good.setAttribute("opacity", ease((t - 0.82) / 0.14));
        ct.set(["28", "4", "0"]);
      }
    };
  });

  step("postnet refines, Griffin-Lim renders audio", "the decoder only sees the past; a bidirectional postnet sees all frames, then magnitude -> 24 kHz waveform", function (g) {
    var mx = 130, my = 180, cols = 14, rows = 6, cs = 13;
    for (var c = 0; c < cols; c++) {
      for (var r = 0; r < rows; r++) {
        var v = Math.max(0, 1 - Math.abs(c / cols * 2 - 1.4)) * (0.4 + 0.6 * Math.abs(Math.sin(c * 0.9 + r * 0.7)));
        S("rect", { x: mx + c * cs, y: my + (rows - 1 - r) * cs, width: cs - 2, height: cs - 2, rx: 2, fill: C.blue, opacity: 0.15 + 0.75 * v * ease(1) }, g);
      }
    }
    var ml = TX(g, mx, my - 14, "decoded mel (toy)", { "font-size": 14, fill: C.sub });
    var a1 = arrow(g, 340, 220, 40, C.teal, 3);
    var pn = S("rect", { x: 400, y: 190, width: 170, height: 60, rx: 10, fill: "#151c25", stroke: C.teal, "stroke-width": 1.6, opacity: 0 }, g);
    var pt = TX(g, 485, 216, "postnet CBHG", { "font-size": 16, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 });
    var pt2 = TX(g, 485, 238, "sees past + future", { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    var a2 = arrow(g, 586, 220, 40, C.teal, 3);
    var gl = S("rect", { x: 646, y: 190, width: 170, height: 60, rx: 10, fill: "#151c25", stroke: C.orange, "stroke-width": 1.6, opacity: 0 }, g);
    var gt = TX(g, 731, 216, "Griffin-Lim", { "font-size": 16, "font-weight": 700, fill: C.orange, "text-anchor": "middle", opacity: 0 });
    var gt2 = TX(g, 731, 238, "magnitude \u2192 waveform", { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    var wpts = [];
    for (var i = 0; i <= 120; i++) wpts.push((130 + i * 5.8).toFixed(1) + "," + (330 + 34 * Math.sin(i * 0.55) * (0.4 + 0.6 * Math.sin(i * 0.05))).toFixed(1));
    var wav = S("polyline", { points: wpts.join(" "), fill: "none", stroke: C.teal, "stroke-width": 2.5, opacity: 0 }, g);
    var wl = TX(g, 130, 300, "24 kHz audio (toy wave)", { "font-size": 14, fill: C.sub, opacity: 0 });
    var a3 = arrow(g, 731, 258, 40, C.orange, 2.5);
    a3.g.setAttribute("transform", "rotate(90 731 258)");
    var note = TX(g, 480, 396, "Griffin-Lim has audible artifacts - beating production TTS despite them made the MOS win stronger", { "font-size": 15, fill: C.dim, "text-anchor": "middle", opacity: 0 });
    var ct = makeCounters(g, [{ x: 180, c: C.blue, label: "mel bands refined" }, { x: 480, c: C.teal, label: "postnet directionality" }, { x: 780, c: C.orange, label: "output sample rate" }]);
    return {
      update: function (t) {
        var e = ease((t - 0.05) / 0.2); pn.setAttribute("opacity", e); pt.setAttribute("opacity", e); pt2.setAttribute("opacity", e);
        a1.grow(ease((t - 0.05) / 0.15));
        var e2 = ease((t - 0.35) / 0.15); a2.grow(e2); gl.setAttribute("opacity", e2); gt.setAttribute("opacity", e2); gt2.setAttribute("opacity", e2);
        var e3 = ease((t - 0.6) / 0.2); wav.setAttribute("opacity", e3); wl.setAttribute("opacity", e3);
        a3.grow(ease((t - 0.55) / 0.12));
        note.setAttribute("opacity", ease((t - 0.82) / 0.14));
        ct.set(["80", "both ways", "24 kHz"]);
      }
    };
  });

  step("MOS: beats a production system, chases the recorded one", "crowd listeners rated naturalness 1-5 on 100 unseen phrases, 8 ratings each (production LSTM-parametric baseline, 5-point MOS)", function (g) {
    var rows = [["Parametric (production)", 3.69, C.blue], ["Tacotron (this paper)", 3.82, C.teal], ["Concatenative (production)", 4.09, C.dim]];
    var bars = [];
    for (var i = 0; i < 3; i++) {
      var y = 176 + i * 62;
      TX(g, 268, y + 26, rows[i][0], { "font-size": 15, fill: i === 1 ? C.ink : C.sub, "font-weight": i === 1 ? 700 : 400, "text-anchor": "end" });
      var w = (rows[i][1] - 3.4) / 0.8 * 340;
      var r = S("rect", { x: 284, y: y, width: w, height: 38, rx: 8, fill: rows[i][2], opacity: 0 }, g);
      var vt = TX(g, 284 + w + 12, y + 26, rows[i][1].toFixed(2), { "font-size": 18, "font-weight": 800, fill: rows[i][2], opacity: 0 });
      bars.push([r, vt, w, i]);
    }
    var e1 = TX(g, 284 + (3.69 - 3.4) / 0.8 * 340 + 62, 202, "\u00B10.109", { "font-size": 14, fill: C.dim, opacity: 0 });
    var bd = S("rect", { x: 660, y: 150, width: 210, height: 108, rx: 10, fill: "#151c25", stroke: C.teal, "stroke-width": 1.5, opacity: 0 }, g);
    var b1 = TX(g, 765, 180, "end-to-end vs parametric", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 });
    var b2 = TX(g, 765, 214, "3.82 > 3.69", { "font-size": 20, "font-weight": 800, fill: C.teal, "text-anchor": "middle", opacity: 0 });
    var b3 = TX(g, 765, 240, "with Griffin-Lim artifacts", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 });
    var note = TX(g, 284, 396, "concatenative (spliced human speech) still wins at 4.09 - recorded audio is natural", { "font-size": 15, fill: C.dim, opacity: 0 });
    var ct = makeCounters(g, [{ x: 180, c: C.teal, label: "Tacotron MOS" }, { x: 480, c: C.blue, label: "parametric MOS" }, { x: 780, c: C.dim, label: "concatenative MOS" }]);
    return {
      update: function (t) {
        for (var i = 0; i < bars.length; i++) {
          var e = ease((t - 0.08 - i * 0.12) / 0.2);
          bars[i][0].setAttribute("opacity", i === 1 ? 0.95 * e : 0.55 * e);
          bars[i][0].setAttribute("width", bars[i][2] * e);
          bars[i][1].setAttribute("opacity", e);
          bars[i][1].setAttribute("x", 284 + bars[i][2] * e + 12);
        }
        e1.setAttribute("opacity", ease((t - 0.25) / 0.15));
        var eb = ease((t - 0.55) / 0.2); bd.setAttribute("opacity", eb); b1.setAttribute("opacity", eb); b2.setAttribute("opacity", eb); b3.setAttribute("opacity", eb);
        note.setAttribute("opacity", ease((t - 0.8) / 0.16));
        ct.set([lerp(3.4, 3.82, ease(t / 0.45)).toFixed(2), "3.69", "4.09"]);
      }
    };
  });
})();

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
    TX(svg, 40, 54, "Tacotron: type text, hear speech", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "TTS as machine translation: characters in, mel frames out - alignment learned by attention alone.", { "font-size": 17, fill: C.sub });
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