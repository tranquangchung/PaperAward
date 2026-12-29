/* Discrete Resynthesis (Interspeech 2021) — Polyak et al. (FAIR; ISCA, DOI 10.21437/Interspeech.2021-475).
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/wham-interspeech2019.js.
 * Usage: <script src="assets/anim/discrete-resynthesis-interspeech2021.js"></script>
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
    /* explicit dy relative to running offset — Chrome ignores dy on empty tspans */
    var cur = 0;
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i];
      var tgt = p.m === "sub" ? 5 : (p.m === "sup" ? -8 : 0);
      var ts = S("tspan", {}, t);
      if (tgt !== 0) ts.setAttribute("font-size", a["font-size"] * 0.68);
      if (tgt !== cur) ts.setAttribute("dy", tgt - cur);
      ts.textContent = p.t;
      cur = tgt;
    }
    return t;
  }
  /* deterministic pseudo-random in [0,1) */
  function pr(i) { var x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }

  /* ---------- scene 1: two routes to speech ---------- */
  step("Spectrograms once; now three streams of integers",
    "Old way: text to mel to vocoder. New way: discrete units to HiFi-GAN - no mel anywhere.",
    function (g) {
      /* classic row */
      var rowA = S("g", {}, g);
      TX(rowA, 60, 140, "CLASSIC TTS", { "font-size": 14, "font-weight": 700, fill: C.dim });
      var bText = panel(rowA, 60, 155, 110, 52, { title: "text" });
      var bAm = panel(rowA, 220, 155, 170, 52, { title: "acoustic model" });
      var melG = miniImg(rowA, 440, 155, 150, 52, "#1a2430", C.line, function (gg, x, y, w, h) {
        for (var i = 0; i < 10; i++) for (var j = 0; j < 3; j++) {
          var v = pr(i * 7 + j);
          S("rect", { x: x + 6 + i * 14, y: y + 8 + j * 13, width: 12, height: 11,
            fill: "rgba(90,167,240," + (0.15 + v * 0.75).toFixed(2) + ")" }, gg);
        }
      });
      TX(rowA, 515, 228, "mel-spectrogram", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
      var bVoc = panel(rowA, 640, 155, 110, 52, { title: "vocoder" });
      var bWav = panel(rowA, 800, 155, 100, 52, { title: "wave", tcolor: C.teal });
      var aA1 = arrow(rowA, 172, 181, 46, C.dim);
      var aA2 = arrow(rowA, 392, 181, 46, C.dim);
      var aA3 = arrow(rowA, 592, 181, 46, C.dim);
      var aA4 = arrow(rowA, 752, 181, 46, C.dim);
      /* new row */
      var rowB = S("g", {}, g);
      TX(rowB, 60, 290, "THIS PAPER", { "font-size": 14, "font-weight": 700, fill: C.teal });
      var bIn = panel(rowB, 60, 305, 110, 52, { title: "wave in" });
      var eC = panel(rowB, 230, 262, 190, 44, { title: "content units", tcolor: C.blue });
      var eF = panel(rowB, 230, 314, 190, 44, { title: "pitch codes", tcolor: C.orange });
      var eS = panel(rowB, 230, 366, 190, 44, { title: "speaker vector", tcolor: C.red });
      var bDec = panel(rowB, 480, 305, 150, 62, { title: "HiFi-GAN", tcolor: C.teal });
      var bOut = panel(rowB, 690, 305, 110, 62, { title: "wave out", tcolor: C.teal });
      var aB0 = sarr(rowB, 172, 331, 228, 284, C.dim);
      var aB1 = sarr(rowB, 172, 331, 228, 336, C.dim);
      var aB2 = sarr(rowB, 172, 331, 228, 388, C.dim);
      var aB3 = sarr(rowB, 422, 284, 476, 316, C.dim);
      var aB4 = arrow(rowB, 422, 336, 56, C.dim);
      var aB5 = sarr(rowB, 422, 388, 476, 356, C.dim);
      var aB6 = arrow(rowB, 632, 336, 56, C.teal);
      var noMel = TX(rowB, 515, 250, "no mel, no spectrogram", { "font-size": 15, "font-weight": 700, fill: C.red, "text-anchor": "middle", opacity: 0 });
      var strike = S("line", { x1: 440, y1: 155, x2: 590, y2: 207, stroke: C.red, "stroke-width": 3, opacity: 0 }, rowA);
      var strike2 = S("line", { x1: 590, y1: 155, x2: 440, y2: 207, stroke: C.red, "stroke-width": 3, opacity: 0 }, rowA);
      return {
        update: function (t) {
          var eA = ease(t / 0.3);
          rowA.setAttribute("opacity", eA);
          aA1.grow(ease((t - 0.08) / 0.1)); aA2.grow(ease((t - 0.12) / 0.1));
          aA3.grow(ease((t - 0.16) / 0.1)); aA4.grow(ease((t - 0.2) / 0.1));
          var eB = ease((t - 0.35) / 0.25);
          rowB.setAttribute("opacity", eB);
          aB0.grow(ease((t - 0.4) / 0.12)); aB1.grow(ease((t - 0.44) / 0.12)); aB2.grow(ease((t - 0.48) / 0.12));
          aB3.grow(ease((t - 0.52) / 0.12)); aB4.grow(ease((t - 0.56) / 0.12)); aB5.grow(ease((t - 0.6) / 0.12));
          aB6.grow(ease((t - 0.66) / 0.12));
          var eS2 = ease((t - 0.8) / 0.15);
          noMel.setAttribute("opacity", eS2);
          strike.setAttribute("opacity", eS2); strike2.setAttribute("opacity", eS2);
        }
      };
    });

  /* ---------- scene 2: three frozen encoders ---------- */
  step("Three frozen encoders, three bitrates",
    "Content 350-800 bps, pitch 54 bps, speaker one vector; the encoders never see gradients.",
    function (g) {
      var p1 = panel(g, 60, 120, 270, 190, { title: "CONTENT (frozen)", tcolor: C.blue });
      TX(p1, 80, 165, "CPC 256-d, hop 160", { "font-size": 15, fill: C.ink });
      TX(p1, 80, 190, "= 700 bps", { "font-size": 14, fill: C.dim });
      TX(p1, 80, 220, "HuBERT L6 + k-means", { "font-size": 15, fill: C.ink });
      TX(p1, 80, 245, "K = 100  →  350 bps", { "font-size": 14, fill: C.teal, "font-weight": 700 });
      TX(p1, 80, 275, "VQ-VAE 256 tokens", { "font-size": 15, fill: C.ink });
      TX(p1, 80, 300, "= 800 bps", { "font-size": 14, fill: C.dim });
      var p2 = panel(g, 350, 120, 270, 190, { title: "PITCH (frozen)", tcolor: C.orange });
      TX(p2, 370, 165, "YAAPT F0: 20 ms win,", { "font-size": 15, fill: C.ink });
      TX(p2, 370, 190, "5 ms hop  →  200 Hz", { "font-size": 15, fill: C.ink });
      TX(p2, 370, 220, "VQ-VAE codebook", { "font-size": 15, fill: C.ink });
      TX(p2, 370, 245, "K' = 20  (128-d, EMA)", { "font-size": 14, fill: C.dim });
      TX(p2, 370, 275, "×16 down → 12.5 Hz", { "font-size": 15, fill: C.ink });
      TX(p2, 370, 300, "= 54 bps", { "font-size": 14, fill: C.orange, "font-weight": 700 });
      var p3 = panel(g, 640, 120, 260, 190, { title: "SPEAKER (frozen)", tcolor: C.red });
      TX(p3, 660, 165, "d-vector  ∈  R²⁵⁶", { "font-size": 15, fill: C.ink });
      TX(p3, 660, 190, "VoxCeleb2-trained", { "font-size": 15, fill: C.ink });
      TX(p3, 660, 220, "EER 7.4% on VoxCeleb1", { "font-size": 14, fill: C.dim });
      TX(p3, 660, 250, "one vector per", { "font-size": 15, fill: C.ink });
      TX(p3, 660, 275, "whole utterance", { "font-size": 15, fill: C.ink });
      /* unit sequence strip */
      var strip = S("g", {}, g);
      TX(strip, 60, 370, "content units (integers):", { "font-size": 15, fill: C.sub });
      var nums = ["12", "12", "12", "4", "5", "7", "7", "80", "80", "5", "…"];
      var chips = [];
      for (var i = 0; i < nums.length; i++) {
        var cx = 60 + i * 52;
        var ch = S("g", {}, strip);
        S("rect", { x: cx, y: 385, width: 44, height: 34, rx: 6, fill: "#16202b", stroke: C.blue, "stroke-width": 1.5 }, ch);
        TX(ch, cx + 22, 408, nums[i], { "font-size": 16, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
        chips.push(ch);
      }
      TX(strip, 60, 452, "pitch codes: 12.5 Hz stream of 20 symbols   ·   speaker: one 256-d vector", { "font-size": 14, fill: C.dim });
      var frz = TX(g, 480, 470, "❄ frozen — pretrained elsewhere, zero gradients here", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          p1.setAttribute("opacity", ease(t / 0.18));
          p2.setAttribute("opacity", ease((t - 0.15) / 0.18));
          p3.setAttribute("opacity", ease((t - 0.3) / 0.18));
          for (var i = 0; i < chips.length; i++) chips[i].setAttribute("opacity", ease((t - 0.5 - i * 0.03) / 0.08));
          frz.setAttribute("opacity", ease((t - 0.85) / 0.12));
        }
      };
    });  /* ---------- scene 3: decoder + training losses ---------- */
  step("HiFi-GAN, but the input is integers",
    "Only the generator trains: Eqs. 1-4 with lambda_fm = 2 and lambda_r = 45.",
    function (g) {
      /* losses panel */
      var lp = panel(g, 60, 108, 840, 216, { title: "TRAINING LOSSES (Eqs. 1-4)", tcolor: C.teal });
      var FS = { "font-size": 16 };
      var e1 = eqLine(lp, 84, 150, [
        { t: "L" }, { t: "adv", m: "sub" }, { t: "(D" }, { t: "j", m: "sub" }, { t: ", G) = " },
        { t: "Σ" }, { t: "x", m: "sub" }, { t: " ‖1 − D" }, { t: "j", m: "sub" },
        { t: "(x̂)‖" }, { t: "2", m: "sup" }
      ], FS);
      var e2 = eqLine(lp, 84, 188, [
        { t: "x̂ = G(LUT" }, { t: "c", m: "sub" }, { t: "(z" }, { t: "c", m: "sub" }, { t: "), LUT" },
        { t: "F0", m: "sub" }, { t: "(z" }, { t: "F0", m: "sub" }, { t: "), z" }, { t: "spk", m: "sub" }, { t: ")" }
      ], FS);
      var e3 = eqLine(lp, 84, 226, [
        { t: "L" }, { t: "recon", m: "sub" }, { t: "(G) = " }, { t: "Σ" }, { t: "x", m: "sub" },
        { t: " ‖φ(x) − φ(x̂)‖" }, { t: "1", m: "sub" }, { t: "    φ = mel-spectrogram operator" }
      ], { "font-size": 16, fill: C.sub });
      var e4 = eqLine(lp, 84, 264, [
        { t: "L" }, { t: "fm", m: "sub" }, { t: " = " }, { t: "Σ" }, { t: "x", m: "sub" },
        { t: " Σ" }, { t: "i", m: "sub" }, { t: " (1/M" }, { t: "i", m: "sub" },
        { t: ") ‖ψ" }, { t: "i", m: "sub" }, { t: "(x) − ψ" }, { t: "i", m: "sub" }, { t: "(x̂)‖" }, { t: "1", m: "sub" }
      ], FS);
      var e5 = eqLine(lp, 84, 302, [
        { t: "L" }, { t: "multi", m: "sub" }, { t: " = " }, { t: "Σ" },
        { t: "j", m: "sub" }, { t: " [L" }, { t: "adv", m: "sub" }, { t: " + λ" }, { t: "fm", m: "sub" },
        { t: " L" }, { t: "fm", m: "sub" }, { t: "] + λ" }, { t: "r", m: "sub" }, { t: " L" },
        { t: "recon", m: "sub" }
      ], FS);
      TX(lp, 620, 302, "λfm = 2 · λr = 45", { "font-size": 15, fill: C.sub });
      /* bottom flow */
      var f1 = panel(g, 60, 352, 185, 112, { title: "INPUTS", tcolor: C.sub });
      eqLine(f1, 78, 404, [{ t: "content units  z" }, { t: "c", m: "sub" }], { "font-size": 14, fill: C.blue });
      eqLine(f1, 78, 426, [{ t: "pitch codes  z" }, { t: "F0", m: "sub" }], { "font-size": 14, fill: C.orange });
      eqLine(f1, 78, 448, [{ t: "speaker  z" }, { t: "spk", m: "sub" }], { "font-size": 14, fill: C.red });
      var f2 = panel(g, 285, 352, 185, 112, { title: "LUT + UPSAMPLE", tcolor: C.sub });
      TX(f2, 303, 404, "integers → vectors", { "font-size": 14, fill: C.ink });
      TX(f2, 303, 426, "pitch ×16 upsample", { "font-size": 14, fill: C.ink });
      TX(f2, 303, 448, "concat all streams", { "font-size": 14, fill: C.ink });
      var f3 = panel(g, 510, 352, 200, 112, { title: "HiFi-GAN DECODER", tcolor: C.teal });
      TX(f3, 528, 404, "transposed convs", { "font-size": 14, fill: C.ink });
      TX(f3, 528, 426, "dilated residual blocks", { "font-size": 14, fill: C.ink });
      TX(f3, 528, 448, "+ zspk per frame", { "font-size": 14, fill: C.red });
      var f4 = miniImg(g, 750, 366, 150, 84, "#101820", C.line, function (gg, x, y, w, h) {
        var pts = "";
        for (var i = 0; i <= 60; i++) {
          var xx = x + 8 + i * ((w - 16) / 60);
          var yy = y + h / 2 + Math.sin(i * 0.9) * (h / 2 - 14) * (0.35 + 0.6 * pr(i));
          pts += (i === 0 ? "M" : "L") + xx.toFixed(1) + " " + yy.toFixed(1) + " ";
        }
        S("path", { d: pts, fill: "none", stroke: C.teal, "stroke-width": 1.6 }, gg);
      });
      TX(g, 825, 470, "16 kHz waveform", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
      var fa1 = arrow(g, 247, 408, 36, C.dim);
      var fa2 = arrow(g, 472, 408, 36, C.dim);
      var fa3 = arrow(g, 712, 408, 36, C.teal);
      return {
        update: function (t) {
          lp.setAttribute("opacity", ease(t / 0.2));
          e1.setAttribute("opacity", ease((t - 0.1) / 0.12));
          e2.setAttribute("opacity", ease((t - 0.22) / 0.12));
          e3.setAttribute("opacity", ease((t - 0.34) / 0.12));
          e4.setAttribute("opacity", ease((t - 0.46) / 0.12));
          e5.setAttribute("opacity", ease((t - 0.58) / 0.12));
          f1.setAttribute("opacity", ease((t - 0.66) / 0.1));
          fa1.grow(ease((t - 0.7) / 0.08));
          f2.setAttribute("opacity", ease((t - 0.74) / 0.1));
          fa2.grow(ease((t - 0.78) / 0.08));
          f3.setAttribute("opacity", ease((t - 0.82) / 0.1));
          fa3.grow(ease((t - 0.86) / 0.08));
          f4.setAttribute("opacity", ease((t - 0.9) / 0.1));
        }
      };
    });

  /* ---------- scene 4: leakage audit ---------- */
  step("The audit: who leaks speaker, who leaks pitch?",
    "Table 2 probes: HuBERT/CPC units stay clean; VQ-VAE units carry pitch, leak speaker.",
    function (g) {
      /* left: voice conversion EER bars */
      var pL = panel(g, 60, 118, 430, 268, { title: "VOICE CONVERSION — EER ↓ (%)", tcolor: C.blue });
      /* legend */
      S("rect", { x: 330, y: 150, width: 12, height: 12, fill: C.blue }, pL);
      TX(pL, 348, 161, "LJ", { "font-size": 13, fill: C.sub });
      S("rect", { x: 385, y: 150, width: 12, height: 12, fill: C.orange }, pL);
      TX(pL, 403, 161, "VCTK", { "font-size": 13, fill: C.sub });
      var rows = [
        { name: "CPC", lj: 0.46, vctk: 4.83 },
        { name: "HuBERT", lj: 0.31, vctk: 6.01 },
        { name: "VQ-VAE", lj: 9.65, vctk: 11.56 }
      ];
      var bars = [];
      for (var i = 0; i < rows.length; i++) {
        var ry = 185 + i * 62;
        TX(pL, 80, ry + 12, rows[i].name, { "font-size": 15, fill: C.ink, "font-weight": 700 });
        var wLJ = rows[i].lj / 12 * 250;
        var wVK = rows[i].vctk / 12 * 250;
        var b1 = S("rect", { x: 160, y: ry - 4, width: 0, height: 15, rx: 3, fill: C.blue }, pL);
        var t1 = TX(pL, 160 + wLJ + 8, ry + 8, rows[i].lj.toFixed(2), { "font-size": 13, fill: C.sub, opacity: 0 });
        var b2 = S("rect", { x: 160, y: ry + 15, width: 0, height: 15, rx: 3, fill: C.orange }, pL);
        var t2 = TX(pL, 160 + wVK + 8, ry + 27, rows[i].vctk.toFixed(2), { "font-size": 13, fill: C.sub, opacity: 0 });
        bars.push({ b1: b1, b2: b2, t1: t1, t2: t2, wLJ: wLJ, wVK: wVK });
        if (rows[i].name === "VQ-VAE") {
          TX(pL, 160, ry + 48, "identity leaks into the units", { "font-size": 12.5, fill: C.red, opacity: 0 });
          bars[i].note = pL.childNodes[pL.childNodes.length - 1];
        }
      }
      /* right: F0 flattening */
      var pR = panel(g, 510, 118, 390, 268, { title: "F0 FLATTENING — VDE (VCTK)", tcolor: C.orange });
      TX(pR, 530, 168, "higher = better here (F0 was flattened)", { "font-size": 12.5, fill: C.dim });
      var frows = [
        { name: "CPC", a: 10.56, b: 25.29 },
        { name: "HuBERT", a: 9.77, b: 23.46 },
        { name: "VQ-VAE", a: 5.20, b: 7.03 }
      ];
      var arrows = [];
      for (var j = 0; j < frows.length; j++) {
        var fy = 195 + j * 58;
        TX(pR, 530, fy + 12, frows[j].name, { "font-size": 15, fill: C.ink, "font-weight": 700 });
        TX(pR, 625, fy + 12, frows[j].a.toFixed(2), { "font-size": 15, fill: C.sub });
        var d = (frows[j].b - frows[j].a) * 7.2;
        var ar = sarr(pR, 685, fy + 7, 685 + d, fy + 7, j === 2 ? C.teal : C.orange, 2.5);
        var tb = TX(pR, 685 + d + 10, fy + 12, frows[j].b.toFixed(2), { "font-size": 15, fill: j === 2 ? C.teal : C.ink, "font-weight": 700, opacity: 0 });
        arrows.push({ ar: ar, tb: tb });
      }
      TX(pR, 530, 372, "VQ-VAE barely moves: its units carry F0.", { "font-size": 13.5, fill: C.teal, opacity: 0 });
      var noteR = pR.childNodes[pR.childNodes.length - 1];
      /* bottom takeaways */
      var k1 = TX(g, 60, 420, "● HuBERT units → cleanest conversion (EER 0.31% LJ)", { "font-size": 16, "font-weight": 700, fill: C.teal, opacity: 0 });
      var k2 = TX(g, 60, 448, "● pitch codes give explicit intonation control (54 bps)", { "font-size": 16, "font-weight": 700, fill: C.orange, opacity: 0 });
      var k3 = TX(g, 60, 474, "● but units alone can’t hide everything: audit before trusting disentanglement", { "font-size": 14, fill: C.dim, opacity: 0 });
      return {
        update: function (t) {
          pL.setAttribute("opacity", ease(t / 0.18));
          pR.setAttribute("opacity", ease((t - 0.1) / 0.18));
          for (var i = 0; i < bars.length; i++) {
            var e = ease((t - 0.2 - i * 0.09) / 0.14);
            bars[i].b1.setAttribute("width", bars[i].wLJ * e);
            bars[i].b2.setAttribute("width", bars[i].wVK * e);
            bars[i].t1.setAttribute("opacity", e > 0.95 ? 1 : 0);
            bars[i].t2.setAttribute("opacity", e > 0.95 ? 1 : 0);
            if (bars[i].note) bars[i].note.setAttribute("opacity", ease((t - 0.55) / 0.12));
          }
          for (var j2 = 0; j2 < arrows.length; j2++) {
            var e2 = ease((t - 0.25 - j2 * 0.09) / 0.14);
            arrows[j2].ar.grow(e2);
            arrows[j2].tb.setAttribute("opacity", e2 > 0.95 ? 1 : 0);
          }
          noteR.setAttribute("opacity", ease((t - 0.6) / 0.12));
          k1.setAttribute("opacity", ease((t - 0.72) / 0.1));
          k2.setAttribute("opacity", ease((t - 0.8) / 0.1));
          k3.setAttribute("opacity", ease((t - 0.88) / 0.1));
        }
      };
    });  /* ---------- scene 5: the codec ladder ---------- */
  step("365 bps: best MUSHRA among compressed",
    "HuBERT-50 units match or beat every compressed baseline perceptually — about 25x fewer bits than Opus than Opus.",
    function (g) {
      TX(g, 60, 122, "bitrate, log scale (bits per second of audio)", { "font-size": 14, fill: C.dim });
      var X0 = 250, PW = 600, D0 = 2.5, DEC = 200; /* px per decade */
      function bx(v) { return X0 + (Math.log(v) / Math.LN10 - D0) * DEC; }
      /* axis */
      var ax = S("line", { x1: X0, y1: 448, x2: 850, y2: 448, stroke: C.line, "stroke-width": 2 }, g);
      var ticks = [[1000, "1k"], [10000, "10k"], [100000, "100k"]];
      for (var k = 0; k < ticks.length; k++) {
        var tx2 = bx(ticks[k][0]);
        S("line", { x1: tx2, y1: 444, x2: tx2, y2: 452, stroke: C.dim, "stroke-width": 2 }, g);
        TX(g, tx2, 470, ticks[k][1], { "font-size": 13, "text-anchor": "middle", fill: C.dim });
      }
      var systems = [
        { n: "HuBERT-50  (this paper)", v: 365, c: C.teal, star: true },
        { n: "HuBERT-100 (this paper)", v: 415, c: C.teal },
        { n: "HuBERT-200 (this paper)", v: 465, c: C.teal },
        { n: "VQ-VAE      (this paper)", v: 800, c: C.orange },
        { n: "LPCNet", v: 1600, c: C.blue },
        { n: "Codec2", v: 2400, c: C.blue },
        { n: "Speex (anchor)", v: 4000, c: C.blue },
        { n: "Opus (VBR)", v: 9000, c: C.blue },
        { n: "uncompressed (ref)", v: 256000, c: C.ink }
      ];
      var rowG = [];
      for (var i = 0; i < systems.length; i++) {
        var s = systems[i];
        var ry = 148 + i * 33;
        var rg = S("g", {}, g);
        TX(rg, 60, ry + 12, s.n, { "font-size": 14.5, fill: s.star ? C.teal : C.sub, "font-weight": s.star ? 700 : 400 });
        var w = bx(s.v) - X0;
        S("rect", { x: X0, y: ry, width: Math.max(3, w), height: 17, rx: 4, fill: s.c, opacity: s.c === C.ink ? 0.5 : 0.85 }, rg);
        TX(rg, X0 + Math.max(3, w) + 8, ry + 13, String(s.v), { "font-size": 13.5, fill: C.sub });
        rowG.push(rg);
      }
      var star = TX(g, 420, 161, "★ best MUSHRA among all compressed systems (Fig. 2)", { "font-size": 14.5, "font-weight": 700, fill: C.teal, opacity: 0 });
      var note = TX(g, 60, 490, "MUSHRA listener test on VCTK · Opus 9 kbps VBR · LPCNet/Codec2 retrained on VCTK", { "font-size": 13, fill: C.dim, opacity: 0 });
      return {
        update: function (t) {
          ax.setAttribute("opacity", ease(t / 0.1));
          for (var i = 0; i < rowG.length; i++) {
            rowG[i].setAttribute("opacity", ease((t - 0.08 - i * 0.07) / 0.09));
          }
          star.setAttribute("opacity", ease((t - 0.75) / 0.12));
          note.setAttribute("opacity", ease((t - 0.85) / 0.12));
        }
      };
    });

  /* ---------- scene 6: headline ---------- */
  step("Units are a representation AND a codec",
    "No spectrogram; explicit pitch and speaker control; 365 bps beats 9 kbps Opus on MUSHRA.",
    function (g) {
      var cards = [];
      function card(x, title, tcol, lines, big) {
        var p = panel(g, x, 140, 270, 290, { title: title, tcolor: tcol });
        var yy = 190;
        for (var i = 0; i < lines.length; i++) {
          TX(p, x + 18, yy, lines[i], { "font-size": 14.5, fill: i === 0 ? C.ink : C.sub });
          yy += 24;
        }
        if (big) TX(p, x + 135, 400, big, { "font-size": 30, "font-weight": 800, "text-anchor": "middle", fill: tcol });
        cards.push(p);
        return p;
      }
      card(60, "NO MEL NEEDED", C.teal, [
        "Three frozen encoders",
        "emit integers; HiFi-GAN",
        "paints the 16 kHz wave.",
        "",
        "LJ: PER 9.52 (GT 6.93)",
        "MOS 3.66 (GT 4.33)"
      ], "0 spectrograms");
      card(345, "CONTROLLABLE", C.orange, [
        "Swap content units",
        "across speakers: VC",
        "EER 0.31% (HuBERT, LJ).",
        "",
        "Flatten F0 → edit",
        "intonation, 65 bps stream."
      ], "2 knobs");
      card(630, "ULTRA-LOW BITRATE", C.blue, [
        "50 units/s = 365 bps:",
        "best MUSHRA among",
        "compressed systems —",
        "Opus needs 9000 bps,",
        "Codec2 2400, Speex 4000."
      ], "25x fewer bits");
      TX(g, 480, 470, "Polyak et al., “Speech Resynthesis from Discrete Disentangled Self-Supervised Representations” — Interspeech 2021", { "font-size": 13.5, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      var cite = g.childNodes[g.childNodes.length - 1];
      return {
        update: function (t) {
          for (var i = 0; i < cards.length; i++) {
            var e = ease((t - 0.08 - i * 0.18) / 0.16);
            cards[i].setAttribute("opacity", e);
            cards[i].setAttribute("transform", "translate(0," + ((1 - e) * 18).toFixed(1) + ")");
          }
          cite.setAttribute("opacity", ease((t - 0.75) / 0.15));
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
    TX(svg, 40, 54, "Discrete Resynthesis (Interspeech 2021)", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Polyak et al.: content units + pitch codes + speaker vector feed a HiFi-GAN — no spectrogram", { "font-size": 16, fill: C.sub });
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