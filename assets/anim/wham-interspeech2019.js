/* WHAM! — Interspeech 2019 (Wichern, Antognini, Flynn, Zhu, McQuinn, Crow, Manilow, Le Roux;
 * ISCA, www.isca-archive.org/interspeech_2019/wichern19_interspeech.pdf).
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/1bitsgd-interspeech2014.js.
 * Usage: <script src="assets/anim/wham-interspeech2019.js"></script>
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
  function lerp(a, b, t) { return a < b ? a + (b - a) * t : a - (a - b) * t; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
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
  /* straight arrow from (x1,y1) to (x2,y2); .grow(e) animates it */
  function sarr(g, x1, y1, x2, y2, color, w) {
    var grp = S("g", {}, g);
    var ln = S("line", { x1: x1, y1: y1, x2: x1, y2: y1, stroke: color, "stroke-width": w || 2.5 }, grp);
    var ang = Math.atan2(y2 - y1, x2 - x1);
    var hd = S("path", {
      d: "M" + x2 + " " + y2 + " l" + (-10 * Math.cos(ang - 0.45)) + " " + (-10 * Math.sin(ang - 0.45)) +
         " l" + (6 * Math.cos(ang)) + " " + (6 * Math.sin(ang)) + " l" + (6 * Math.cos(ang)) + " " + (6 * Math.sin(ang)) + " z",
      fill: color, opacity: 0
    }, grp);
    return {
      g: grp,
      grow: function (e) {
        ln.setAttribute("x2", x1 + (x2 - x1) * e);
        ln.setAttribute("y2", y1 + (y2 - y1) * e);
        hd.setAttribute("opacity", e > 0.9 ? 1 : 0);
      }
    };
  }

  /* ---------- palette (shared engine palette) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  /* ---------- shared pieces ---------- */
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  /* generic rounded panel with optional title */
  function panel(g, x, y, w, h, opts) {
    var o = opts || {};
    var p = S("g", {}, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: o.rx || 10,
      fill: o.fill || "#141b23", stroke: o.stroke || C.line, "stroke-width": 1.5 }, p);
    if (o.title) TX(p, x + w / 2, y + 26, o.title, { "font-size": 16, "font-weight": 700,
      "text-anchor": "middle", fill: o.tcolor || C.ink });
    return p;
  }
  /* mini "image": rounded rect with a simple scene drawn inside by fn(g,x,y,w,h) */
  function miniImg(g, x, y, w, h, fill, stroke, fn) {
    var grp = S("g", {}, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: 6, fill: fill, stroke: stroke || C.line, "stroke-width": 2 }, grp);
    if (fn) fn(grp, x, y, w, h);
    return grp;
  }
  /* tiny math-text renderer: parts = [{t:"x"},{t:"cGAN",m:"sub"},{t:"2",m:"sup"}] */
  function eqLine(g, x, y, parts, attrs) {
    var a = { x: x, y: y, fill: C.ink, "font-size": 18 };
    if (attrs) for (var k in attrs) a[k] = attrs[k];
    var t = S("text", a, g);
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i];
      var ts = S("tspan", {}, t);
      if (p.m === "sub") { ts.setAttribute("font-size", a["font-size"] * 0.68); ts.setAttribute("dy", 5); }
      else if (p.m === "sup") { ts.setAttribute("font-size", a["font-size"] * 0.68); ts.setAttribute("dy", -8); }
      ts.textContent = p.t;
      if (p.m === "sub") { var gap = S("tspan", { dy: -5 }, t); gap.textContent = ""; }
      if (p.m === "sup") { var gap2 = S("tspan", { dy: 8 }, t); gap2.textContent = ""; }
    }
    return t;
  }
  /* deterministic pseudo-random in [0,1) */
  function pr(i) { var x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }

  /* ---------- scene 1: the silent practice room ---------- */
  step("The benchmark everyone practiced on",
    "Separation was benchmarked on clean, near-fully-overlapped speech; real rooms add noise.",
    function (g) {
      var lp = panel(g, 50, 120, 420, 250, { title: "wsj0-2mix — the practice room" });
      var spk = function (par, x, y, label, color) {
        S("circle", { cx: x, cy: y, r: 14, fill: "none", stroke: color, "stroke-width": 2.5 }, par);
        TX(par, x, y + 5, label, { "font-size": 13, "font-weight": 700, "text-anchor": "middle", fill: color });
      };
      var lg = S("g", {}, lp);
      spk(lg, 150, 190, "1", C.teal);
      spk(lg, 200, 190, "2", C.blue);
      TX(lg, 240, 195, "clean · no noise", { "font-size": 15, fill: C.sub });
      var rows1 = ["'min' version: nearly 100% overlap", "downsampled to 8 kHz", "anechoic-like studio speech"];
      var f1 = [];
      for (var i = 0; i < rows1.length; i++) {
        f1.push(TX(lp, 80, 250 + i * 34, rows1[i], { "font-size": 15, fill: C.sub }));
      }
      var rp = panel(g, 490, 120, 420, 250, { title: "the real cocktail party" });
      var rg = S("g", {}, rp);
      spk(rg, 590, 190, "1", C.teal);
      spk(rg, 640, 190, "2", C.blue);
      S("path", { d: "M670 190 q10 -14 20 0 q10 14 20 0 q10 -14 20 0", fill: "none",
        stroke: C.orange, "stroke-width": 2.5 }, rg);
      TX(rg, 760, 195, "clatter", { "font-size": 15, fill: C.orange });
      var rows2 = ["coffee shops, bars, restaurants", "levels shift as talkers adapt (Lombard)", "far talkers, rooms, reverberation"];
      var f2 = [];
      for (var j = 0; j < rows2.length; j++) {
        f2.push(TX(rp, 520, 250 + j * 34, "✗  " + rows2[j], { "font-size": 15, fill: C.sub }));
      }
      var band = S("g", {}, g);
      S("rect", { x: 50, y: 395, width: 860, height: 58, rx: 10, fill: "rgba(45,212,167,0.08)",
        stroke: C.teal, "stroke-width": 1.5, opacity: 0.9 }, band);
      TX(band, 480, 420, "WHAM!: the same wsj0-2mix mixtures + ~80 h of real noise", {
        "font-size": 18, "font-weight": 700, "text-anchor": "middle", fill: C.teal });
      TX(band, 480, 443, "recorded at 44 Bay Area locations · public with scripts", {
        "font-size": 15, "text-anchor": "middle", fill: C.sub });
      return {
        update: function (t) {
          lp.setAttribute("opacity", ease(t / 0.2));
          for (var i = 0; i < f1.length; i++) f1[i].setAttribute("opacity", ease((t - 0.1 - i * 0.05) / 0.08));
          rp.setAttribute("opacity", ease((t - 0.3) / 0.2));
          for (var j = 0; j < f2.length; j++) f2[j].setAttribute("opacity", ease((t - 0.4 - j * 0.05) / 0.08));
          band.setAttribute("opacity", ease((t - 0.65) / 0.2));
        }
      };
    });

  /* ---------- scene 2: building the noisy twin ---------- */
  step("Building the noisy twin",
    "Speech-free noise, loudness-binned, mixed at realistic SNRs — scripts and clips are public.",
    function (g) {
      var p1 = panel(g, 50, 140, 250, 110, { title: "wsj0-2mix" });
      TX(p1, 175, 190, "20k / 5k / 3k mixtures", { "font-size": 15, "text-anchor": "middle", fill: C.sub });
      TX(p1, 175, 215, "0–5 dB relative levels", { "font-size": 15, "text-anchor": "middle", fill: C.sub });
      var p2 = panel(g, 50, 300, 250, 110, { title: "real ambient noise" });
      TX(p2, 175, 350, "~80 h · 44 locations", { "font-size": 15, "text-anchor": "middle", fill: C.sub });
      TX(p2, 175, 375, "binaural mic, tripod, 48 kHz", { "font-size": 15, "text-anchor": "middle", fill: C.sub });
      var p3 = panel(g, 370, 300, 250, 110, { title: "strip the speech" });
      TX(p3, 495, 350, "RX 7 foreground estimate", { "font-size": 15, "text-anchor": "middle", fill: C.sub });
      var keep = TX(p3, 495, 372, "keep SNR < −6 dB", { "font-size": 15, "text-anchor": "middle", fill: C.teal, "font-weight": 700 });
      var dropped = TX(p3, 495, 394, "(~5% of clips dropped)", { "font-size": 12.5, "text-anchor": "middle", fill: C.dim });
      var p4 = panel(g, 690, 220, 220, 110, { title: "mix", tcolor: C.teal });
      TX(p4, 800, 270, "SNR ~ U(−6, +3) dB", { "font-size": 15, "text-anchor": "middle", fill: C.sub });
      TX(p4, 800, 295, "one gain · both speakers", { "font-size": 15, "text-anchor": "middle", fill: C.sub });
      var a1 = arrow(g, 305, 195, 55, C.blue);
      var a1b = sarr(g, 360, 195, 688, 250, C.blue);
      var a2 = arrow(g, 305, 355, 55, C.orange);
      var a3 = sarr(g, 625, 340, 688, 300, C.teal);
      var band = S("g", {}, g);
      S("rect", { x: 50, y: 440, width: 860, height: 42, rx: 8, fill: "#141b23", stroke: C.line }, band);
      TX(band, 480, 466, "4 loudness bands · train/val/test mirrors 30/10/5 h · min & max versions at 8 and 16 kHz", {
        "font-size": 15, "text-anchor": "middle", fill: C.sub });
      return {
        update: function (t) {
          p1.setAttribute("opacity", ease(t / 0.15));
          a1.grow(ease((t - 0.12) / 0.1));
          a1b.grow(ease((t - 0.15) / 0.15));
          p2.setAttribute("opacity", ease((t - 0.25) / 0.15));
          a2.grow(ease((t - 0.35) / 0.1));
          p3.setAttribute("opacity", ease((t - 0.3) / 0.15));
          keep.setAttribute("opacity", ease((t - 0.5) / 0.1));
          dropped.setAttribute("opacity", ease((t - 0.55) / 0.1));
          a3.grow(ease((t - 0.55) / 0.12));
          p4.setAttribute("opacity", ease((t - 0.6) / 0.15));
          band.setAttribute("opacity", ease((t - 0.78) / 0.15));
        }
      };
    });  /* ---------- scene 3: four tasks, one dataset ---------- */
  step("Four tasks, one dataset",
    "enhance-single, enhance-both, separate-clean, separate-noisy — all scored by SI-SDR.",
    function (g) {
      function spkIcon(par, x, y, label, color) {
        S("circle", { cx: x, cy: y, r: 13, fill: "none", stroke: color, "stroke-width": 2.5 }, par);
        TX(par, x, y + 5, label, { "font-size": 12, "font-weight": 700, "text-anchor": "middle", fill: color });
      }
      function noiseIcon(par, x, y) {
        S("path", { d: "M" + x + " " + y + " q6 -9 12 0 q6 9 12 0 q6 -9 12 0", fill: "none",
          stroke: C.orange, "stroke-width": 2.5 }, par);
      }
      function taskPanel(x, y, title, focus) {
        var p = panel(g, x, y, 420, 140, { title: title,
          stroke: focus ? C.teal : C.line, tcolor: focus ? C.teal : C.ink });
        return p;
      }
      var p1 = taskPanel(50, 120, "enhance-single");
      var g1 = S("g", {}, p1);
      spkIcon(g1, 100, 195, "1", C.teal);
      noiseIcon(g1, 125, 195);
      var ar1 = arrow(g1, 175, 195, 60, C.sub);
      spkIcon(g1, 290, 195, "1", C.teal);
      TX(p1, 260, 245, "recover one talker from speech + noise", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
      var p2 = taskPanel(490, 120, "enhance-both");
      var g2 = S("g", {}, p2);
      spkIcon(g2, 540, 195, "1", C.teal);
      spkIcon(g2, 572, 195, "2", C.blue);
      noiseIcon(g2, 597, 195);
      var ar2 = arrow(g2, 655, 195, 60, C.sub);
      spkIcon(g2, 770, 195, "1", C.teal);
      spkIcon(g2, 802, 195, "2", C.blue);
      TX(p2, 700, 245, "denoise a two-talker mixture", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
      var p3 = taskPanel(50, 285, "separate-clean");
      var g3 = S("g", {}, p3);
      spkIcon(g3, 100, 360, "1", C.teal);
      spkIcon(g3, 132, 360, "2", C.blue);
      var ar3 = arrow(g3, 175, 360, 60, C.sub);
      spkIcon(g3, 290, 360, "1", C.teal);
      spkIcon(g3, 322, 360, "2", C.blue);
      TX(p3, 260, 408, "split an anechoic two-talker mix", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
      var p4 = taskPanel(490, 285, "separate-noisy", true);
      var g4 = S("g", {}, p4);
      spkIcon(g4, 540, 360, "1", C.teal);
      spkIcon(g4, 572, 360, "2", C.blue);
      noiseIcon(g4, 597, 360);
      var ar4 = arrow(g4, 655, 360, 60, C.teal);
      spkIcon(g4, 770, 360, "1", C.teal);
      spkIcon(g4, 802, 360, "2", C.blue);
      TX(p4, 700, 408, "the paper's focus: split in real noise", { "font-size": 13, "text-anchor": "middle", fill: C.teal });
      var band = S("g", {}, g);
      S("rect", { x: 50, y: 445, width: 860, height: 40, rx: 8, fill: "#141b23", stroke: C.line }, band);
      TX(band, 480, 470, "oracle masks — IRM · IBM · PSF — bound every task", {
        "font-size": 15, "text-anchor": "middle", fill: C.sub });
      return {
        update: function (t) {
          p1.setAttribute("opacity", ease(t / 0.15));
          ar1.grow(ease((t - 0.05) / 0.08));
          p2.setAttribute("opacity", ease((t - 0.15) / 0.15));
          ar2.grow(ease((t - 0.2) / 0.08));
          p3.setAttribute("opacity", ease((t - 0.3) / 0.15));
          ar3.grow(ease((t - 0.35) / 0.08));
          p4.setAttribute("opacity", ease((t - 0.45) / 0.15));
          ar4.grow(ease((t - 0.5) / 0.08));
          band.setAttribute("opacity", ease((t - 0.65) / 0.15));
        }
      };
    });

  /* ---------- scene 4: noise is not a speaker ---------- */
  step("Noise is not a speaker",
    "Table 3: whitened clustering with noise-as-source 9.9 dB; fine-tuned cascade wins at 10.3 dB.",
    function (g) {
      var lp = panel(g, 50, 120, 400, 320, { title: "the chimera++ objective", tcolor: C.teal });
      eqLine(lp, 80, 180, [
        { t: "L = α · " }, { t: "L" }, { t: "DC", m: "sub" }, { t: " + (1−α) · " },
        { t: "L" }, { t: "tPSA", m: "sub" }
      ], { "font-size": 17 });
      var rows = [
        ["α = 0.975 · separation weighting (Eq. 2)", C.sub],
        ["α = 0 · enhancement weighting (denoise)", C.sub],
        [null, C.sub],
        ["Three ways to treat the noise:", C.ink],
        ["① 3rd cluster source → 9.9 dB", C.teal],
        ["② zero-weight its bins → 8.4 dB", C.red],
        ["③ noise-aware term → 9.6 dB", C.blue]
      ];
      var rowEls = [];
      for (var i = 0; i < rows.length; i++) {
        if (rows[i][0] === null) {
          rowEls.push(eqLine(lp, 80, 220 + i * 31, [
            { t: "L" }, { t: "DC", m: "sub" },
            { t: " clusters TF bins by speaker direction" }
          ], { "font-size": 15, fill: C.sub }));
        } else {
          rowEls.push(TX(lp, 80, 220 + i * 31, rows[i][0], { "font-size": 15, fill: rows[i][1],
            "font-weight": i === 4 ? 700 : 400 }));
        }
      }
      var rp = panel(g, 470, 120, 440, 320, { title: "Δ SI-SDR vs noisy — Table 3 (dB)" });
      var data = [
        ["mask only", 8.5, C.dim],
        ["DC classic", 9.6, C.blue],
        ["DC noise-aware", 9.6, C.blue],
        ["DC whitened", 9.9, C.teal],
        ["zero-weight", 8.4, C.red],
        ["cascade", 9.0, C.dim],
        ["cascade + ft", 10.3, C.orange]
      ];
      var bars = [], vals = [];
      for (var j = 0; j < data.length; j++) {
        var y = 175 + j * 33;
        TX(rp, 485, y + 14, data[j][0], { "font-size": 13, fill: C.sub });
        var w = (data[j][1] - 8) / 2.6 * 230;
        bars.push(S("rect", { x: 620, y: y, width: 0, height: 19, rx: 3, fill: data[j][2],
          "fill-opacity": j === 6 ? 1 : 0.85 }, rp));
        bars[bars.length - 1]._w = w;
        vals.push(TX(rp, 620 + w + 7, y + 15, String(data[j][1]), { "font-size": 13,
          "font-weight": j === 6 ? 700 : 400, fill: data[j][2] === C.dim ? C.sub : data[j][2], opacity: 0 }));
      }
      var note = TX(rp, 485, 420, "cascade: enhance-both → separate-clean → fine-tune", { "font-size": 12.5, fill: C.dim, opacity: 0 });
      return {
        update: function (t) {
          lp.setAttribute("opacity", ease(t / 0.15));
          for (var i = 0; i < rowEls.length; i++)
            rowEls[i].setAttribute("opacity", ease((t - 0.1 - i * 0.04) / 0.06));
          rp.setAttribute("opacity", ease((t - 0.4) / 0.12));
          for (var j = 0; j < bars.length; j++) {
            var e = ease((t - 0.48 - j * 0.045) / 0.1);
            bars[j].setAttribute("width", bars[j]._w * e);
            vals[j].setAttribute("opacity", e > 0.9 ? 1 : 0);
          }
          note.setAttribute("opacity", ease((t - 0.85) / 0.1));
        }
      };
    });  /* ---------- scene 5: noise re-ranks the architectures ---------- */
  step("Noise re-ranks the architectures",
    "Table 4: TasNet wins clean (12.5 vs 11.0) but not noisy (9.8 vs 9.9); the 1-d conv trains fast.",
    function (g) {
      var p = panel(g, 50, 115, 860, 365, { title: "Δ SI-SDR over the noisy input — Table 4 (dB)" });
      var base = 400, top = 165, maxv = 14;
      S("line", { x1: 90, y1: base, x2: 880, y2: base, stroke: C.line, "stroke-width": 1.5 }, p);
      var groups = [
        ["chimera++", "8 kHz min", 11.0, 9.9],
        ["TasNet", "8 kHz min", 12.5, 9.8],
        ["chimera++", "16 kHz max", 9.6, 10.2],
        ["1-d conv.", "16 kHz max", 6.9, 8.8]
      ];
      var bars = [], vlabels = [];
      for (var i = 0; i < groups.length; i++) {
        var cx = 190 + i * 205;
        for (var k = 0; k < 2; k++) {
          var v = groups[i][2 + k];
          var h = v / maxv * (base - top);
          var bx = cx - 42 + k * 46;
          bars.push(S("rect", { x: bx, y: base, width: 36, height: 0, rx: 3,
            fill: k === 0 ? C.blue : C.orange, "fill-opacity": 0.9 }, p));
          bars[bars.length - 1]._h = h;
          bars[bars.length - 1]._by = base - h;
          vlabels.push(TX(p, bx + 18, base - h - 8, v.toFixed(1), { "font-size": 14,
            "font-weight": 700, "text-anchor": "middle",
            fill: k === 0 ? C.blue : C.orange, opacity: 0 }));
        }
        TX(p, cx, base + 24, groups[i][0], { "font-size": 14, "font-weight": 700,
          "text-anchor": "middle", fill: C.ink });
        TX(p, cx, base + 44, groups[i][1], { "font-size": 13, "text-anchor": "middle", fill: C.dim });
      }
      var lg = S("g", {}, p);
      S("rect", { x: 100, y: 138, width: 14, height: 14, rx: 3, fill: C.blue }, lg);
      TX(lg, 120, 150, "clean Δ", { "font-size": 13, fill: C.sub });
      S("rect", { x: 200, y: 138, width: 14, height: 14, rx: 3, fill: C.orange }, lg);
      TX(lg, 220, 150, "noisy Δ", { "font-size": 13, fill: C.sub });
      return {
        update: function (t) {
          p.setAttribute("opacity", ease(t / 0.15));
          for (var i = 0; i < bars.length; i++) {
            var e = ease((t - 0.12 - i * 0.035) / 0.12);
            bars[i].setAttribute("height", bars[i]._h * e);
            bars[i].setAttribute("y", base - bars[i]._h * e);
            vlabels[i].setAttribute("opacity", e > 0.95 ? 1 : 0);
          }
          lg.setAttribute("opacity", ease((t - 0.75) / 0.12));
        }
      };
    });

  /* ---------- scene 6: headline ---------- */
  step("Separation survives the café",
    "Separation survives the café: +9.9 dB in noise; fine-tuned denoise-then-separate reaches +10.3 dB.",
    function (g) {
      var p1 = panel(g, 50, 120, 280, 250, { title: "robustness holds", tcolor: C.teal });
      var r1 = ["separate-noisy · 8 kHz min:", "−4.5  →  5.4 dB   (+9.9)", "16 kHz max:", "−5.8  →  4.4 dB   (+10.2)"];
      var f1 = [];
      for (var i = 0; i < r1.length; i++) {
        f1.push(TX(p1, 80, 185 + i * 42, r1[i], { "font-size": 16,
          fill: i === 1 || i === 3 ? C.teal : C.sub, "font-weight": i === 1 || i === 3 ? 700 : 400 }));
      }
      TX(p1, 80, 350, "(Table 2 — chimera++)", { "font-size": 13, fill: C.dim });
      var p2 = panel(g, 345, 120, 280, 250, { title: "best recipe", tcolor: C.orange });
      var r2 = ["cascade + fine-tune:", "10.3 dB Δ", "vs 9.9 for the best joint model", "denoise → separate wins"];
      var f2 = [];
      for (var j = 0; j < r2.length; j++) {
        f2.push(TX(p2, 375, 185 + j * 42, r2[j], { "font-size": 16,
          fill: j === 1 ? C.orange : C.sub, "font-weight": j === 1 ? 800 : 400 }));
      }
      TX(p2, 375, 350, "(Table 3)", { "font-size": 13, fill: C.dim });
      var p3 = panel(g, 640, 120, 270, 250, { title: "what stays hard", tcolor: C.red });
      var r3 = ["quiet speakers degrade", "most when noise is present", "oracle 12.3 vs model 5.4", "→ real room left"];
      var f3 = [];
      for (var k = 0; k < r3.length; k++) {
        f3.push(TX(p3, 668, 185 + k * 42, r3[k], { "font-size": 15,
          fill: k === 2 ? C.red : C.sub, "font-weight": k === 2 ? 700 : 400 }));
      }
      TX(p3, 668, 350, "(Fig. 3 — SI-SDR scatter)", { "font-size": 13, fill: C.dim });
      var band = S("g", {}, g);
      S("rect", { x: 50, y: 395, width: 860, height: 58, rx: 10, fill: "rgba(45,212,167,0.08)",
        stroke: C.teal, "stroke-width": 1.5, opacity: 0.9 }, band);
      TX(band, 480, 420, "A public benchmark turned noisy separation into a measurable problem —", {
        "font-size": 16, "font-weight": 700, "text-anchor": "middle", fill: C.teal });
      TX(band, 480, 443, "later separators are still judged on it.", {
        "font-size": 16, "text-anchor": "middle", fill: C.sub });
      return {
        update: function (t) {
          p1.setAttribute("opacity", ease(t / 0.15));
          for (var i = 0; i < f1.length; i++) f1[i].setAttribute("opacity", ease((t - 0.08 - i * 0.04) / 0.07));
          p2.setAttribute("opacity", ease((t - 0.3) / 0.15));
          for (var j = 0; j < f2.length; j++) f2[j].setAttribute("opacity", ease((t - 0.38 - j * 0.04) / 0.07));
          p3.setAttribute("opacity", ease((t - 0.55) / 0.15));
          for (var k = 0; k < f3.length; k++) f3[k].setAttribute("opacity", ease((t - 0.63 - k * 0.04) / 0.07));
          band.setAttribute("opacity", ease((t - 0.82) / 0.15));
        }
      };
    });

  /* ---------- mount ---------- */
  function mount(el) {
    var DUR = 2600, HOLD = 500;
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "WHAM! (Interspeech 2019)", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Wichern et al.: real café noise + wsj0-2mix — separation meets real rooms", { "font-size": 16, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var gr = S("g", { display: "none" }, svg);
      return { g: gr, api: st.build(gr) };
    });
    var style = document.createElement("style");
    style.textContent =
      ".pwa-ctl{display:flex;align-items:center;gap:10px;margin-top:12px;flex-wrap:wrap;}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;border:none;border-radius:10px;cursor:pointer;font-family:inherit;}" +
      ".pwa-nav{background:#3b82f6;color:#fff;}" +
      ".pwa-play{background:#2dd4bf;color:#04231c;}" +
      ".pwa-cap{flex:1 1 240px;font-size:15px;color:#c6d0da;}" +
      ".pwa-ind{font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;}";
    root.appendChild(style);
    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    root.appendChild(bar);
    function btn(label, cls, title) {
      var b = document.createElement("button");
      b.textContent = label;
      b.className = cls;
      if (title) b.title = title;
      bar.appendChild(b);
      return b;
    }
    var bPrev = btn("◀ Prev", "pwa-nav", "Previous step");
    var bPlay = btn("Pause", "pwa-play", "Play / pause");
    var bNext = btn("Next ▶", "pwa-nav", "Next step");
    var capTx = document.createElement("div");
    capTx.className = "pwa-cap";
    bar.appendChild(capTx);
    var indTx = document.createElement("div");
    indTx.className = "pwa-ind";
    bar.appendChild(indTx);
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var q = new URLSearchParams(location.search).get("step");
    if (q !== null) {
      idx = clamp((parseInt(q, 10) || 1) - 1, 0, scenes.length - 1);
      t = 1;
      playing = false;
    }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      t = 1;
      playing = false;
    }
    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      footerTx.textContent = STEPS[idx].footer;
      capTx.textContent = STEPS[idx].caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      if (last === null) last = ts;
      var dt = ts - last;
      last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) {
          t = 0;
          idx = (idx + 1) % scenes.length;
        }
      }
      render();
      raf = requestAnimationFrame(tick);
    }
    bPrev.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = playing ? 0 : 1; render(); };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = playing ? 0 : 1; render(); };
    bPlay.onclick = function () { playing = !playing; last = null; render(); };
    render();
    raf = requestAnimationFrame(tick);
    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      root.remove();
    };
  }

  window.PaperAnim = { mount: mount };
})();