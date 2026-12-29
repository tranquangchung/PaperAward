/* PaperAward animation: Google USM (ICASSP 2023)
   Scene plan (6): 1 pipeline overview (Fig 1), 2 BEST-RQ quantized targets,
   3 multi-softmax groups, 4 chunk-wise attention (Fig 4), 5 MOST text injection
   (Fig 5), 6 headline results. Headline scene last. */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  function S(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function TX(parent, x, y, str, attrs) {
    var a = { x: x, y: y, "font-size": 16, fill: "#9aa8b6", "font-family": "inherit" };
    if (attrs) for (var k in attrs) a[k] = attrs[k];
    var e = S("text", a, parent);
    e.textContent = str;
    return e;
  }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t * t * (3 - 2 * t); }
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function panel(g, x, y, w, h, opts) {
    var o = opts || {};
    var p = S("g", {}, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: o.rx || 10,
      fill: o.fill || "#141b23", stroke: o.stroke || C.line, "stroke-width": 1.5 }, p);
    if (o.title) TX(p, x + w / 2, y + 26, o.title, { "font-size": 16, "font-weight": 700,
      "text-anchor": "middle", fill: o.tcolor || C.ink });
    return p;
  }
  function arrow(g, x1, y1, x2, y2, color, w) {
    var a = S("g", {}, g);
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": w || 2 }, a);
    var ang = Math.atan2(y2 - y1, x2 - x1), hl = 8;
    S("path", { d: "M" + x2 + " " + y2 +
      " L" + (x2 - hl * Math.cos(ang - 0.45)) + " " + (y2 - hl * Math.sin(ang - 0.45)) +
      " L" + (x2 - hl * Math.cos(ang + 0.45)) + " " + (y2 - hl * Math.sin(ang + 0.45)) + " Z",
      fill: color || C.dim }, a);
    return a;
  }

  /* ---- Scene 1: three-stage pipeline (Figure 1) ---- */
  step("The whole recipe at a glance: pretrain on 12M unlabeled hours, optionally align text, then hang small supervised heads on one frozen-style encoder.",
    "USM (ICASSP 2023): 3 training stages, 100+ languages from one backbone",
    function (g) {
      var boxes = [];
      var defs = [
        { x: 60, w: 250, t: "Stage 1 · BEST-RQ", s: "12M h unlabeled audio\n300+ languages", c: C.blue },
        { x: 355, w: 250, t: "Stage 2 · MOST", s: "28B text sentences\n1140+ languages (optional)", c: C.orange },
        { x: 650, w: 250, t: "Stage 3 · Fine-tune", s: "90k labeled h · 75 langs\nCTC / LAS / AST heads", c: C.teal }
      ];
      defs.forEach(function (d, i) {
        var p = panel(g, d.x, 150, d.w, 170, { stroke: d.c, title: d.t, tcolor: d.c });
        var lines = d.s.split("\n");
        lines.forEach(function (ln, j) {
          TX(p, d.x + d.w / 2, 225 + j * 30, ln, { "text-anchor": "middle", "font-size": 15, fill: C.sub });
        });
        boxes.push(p);
      });
      var a1 = arrow(g, 310, 235, 355, 235, C.dim, 3);
      var a2 = arrow(g, 605, 235, 650, 235, C.dim, 3);
      var dot = S("circle", { r: 6, fill: C.ink }, g);
      var lbl = TX(g, 480, 365, "one encoder backbone shared by all stages", { "text-anchor": "middle", "font-size": 16, fill: C.dim });
      var skip = S("g", { opacity: 0 }, g);
      S("path", { d: "M185 320 C 185 420, 775 420, 775 320", stroke: C.dim, "stroke-width": 2, fill: "none", "stroke-dasharray": "6 6" }, skip);
      TX(skip, 480, 445, "Stage 2 optional — Stage 3 can start straight from Stage 1", { "text-anchor": "middle", "font-size": 15, fill: C.dim });
      return {
        update: function (t) {
          var tt = ease(clamp(t * 1.4, 0, 1));
          boxes.forEach(function (p, i) {
            var k = ease(clamp(tt * 3 - i, 0, 1));
            p.setAttribute("opacity", k);
          });
          a1.setAttribute("opacity", ease(clamp(tt * 3 - 1, 0, 1)));
          a2.setAttribute("opacity", ease(clamp(tt * 3 - 2, 0, 1)));
          var dx = t < 0.5 ? lerp(310, 605, ease(t * 2)) : lerp(605, 310, ease((t - 0.5) * 2));
          dot.setAttribute("cx", dx);
          dot.setAttribute("cy", 235);
          dot.setAttribute("opacity", t > 0.15 && t < 0.9 ? 1 : 0);
          skip.setAttribute("opacity", ease(clamp((t - 0.55) * 3, 0, 1)));
          lbl.setAttribute("opacity", ease(clamp((t - 0.3) * 3, 0, 1)));
        }
      };
    });

  /* ---- Scene 2: BEST-RQ quantized prediction targets ---- */
  step("BEST-RQ: a frozen random projection maps each speech frame to the nearest of 16 codebook vectors — no VQ codebook to learn, just discrete targets to predict.",
    "BEST-RQ (ICML 2022): quantized targets from a frozen random projection",
    function (g) {
      TX(g, 60, 140, "speech frame x\u209C (128-d log-mel)", { "font-size": 15, fill: C.sub });
      var wf = S("g", {}, g);
      for (var i = 0; i < 28; i++) {
        var bh = 6 + Math.abs(Math.sin(i * 0.9)) * 34;
        S("rect", { x: 60 + i * 7, y: 205 - bh, width: 4.5, height: bh, rx: 1.5, fill: C.blue, opacity: 0.85 }, wf);
      }
      var a1 = arrow(g, 270, 185, 330, 185, C.dim, 3);
      var prBox = panel(g, 330, 140, 150, 90, { stroke: C.orange, title: "random proj. R", tcolor: C.orange });
      TX(prBox, 405, 210, "frozen, never trained", { "text-anchor": "middle", "font-size": 13, fill: C.dim });
      var a2 = arrow(g, 480, 185, 540, 185, C.dim, 3);
      /* 16 codebook cells: 4x4 grid */
      var cells = [], hit = null;
      for (var r = 0; r < 4; r++) for (var c = 0; c < 4; c++) {
        cells.push(S("rect", { x: 545 + c * 42, y: 130 + r * 32, width: 34, height: 24, rx: 5,
          fill: "#141b23", stroke: C.line, "stroke-width": 1.5 }, g));
      }
      TX(g, 630, 285, "16 codebooks · nearest neighbor by cosine", { "text-anchor": "middle", "font-size": 14, fill: C.dim });
      var tgt = TX(g, 630, 330, "c\u209C = argmax\u2096 cos(Rx\u209C, e\u2096)", { "text-anchor": "middle", "font-size": 19, fill: C.ink, "font-weight": 700 });
      var enc = panel(g, 120, 380, 320, 100, { stroke: C.teal, title: "Conformer encoder", tcolor: C.teal });
      /* masked frames strip */
      var mask = [];
      for (var m = 0; m < 16; m++) {
        mask.push(S("rect", { x: 140 + m * 18, y: 415, width: 14, height: 26, rx: 3,
          fill: "#1b2530", stroke: C.line }, g));
      }
      var masked = [3, 4, 9, 13];
      var a3 = arrow(g, 440, 430, 540, 360, C.teal, 3);
      var lossTx = TX(g, 700, 435, "train: predict c\u209C at\nmasked frames only", { "font-size": 15, fill: C.sub });
      var a4 = arrow(g, 690, 330, 690, 385, C.teal, 3);
      return {
        update: function (t) {
          var tt = ease(clamp(t * 1.6, 0, 1));
          a1.setAttribute("opacity", tt); a2.setAttribute("opacity", tt);
          var k = Math.floor(t * 8) % 16;
          cells.forEach(function (cell, i) {
            var on = i === k;
            cell.setAttribute("fill", on ? C.orange : "#141b23");
            cell.setAttribute("stroke", on ? C.ink : C.line);
          });
          mask.forEach(function (rc, i) {
            var isM = masked.indexOf(i) >= 0;
            rc.setAttribute("fill", isM ? C.red : "#1b2530");
          });
          tgt.setAttribute("opacity", ease(clamp(t * 2 - 0.3, 0, 1)));
          a3.setAttribute("opacity", ease(clamp(t * 2 - 0.6, 0, 1)));
          a4.setAttribute("opacity", ease(clamp(t * 2 - 0.6, 0, 1)));
          enc.setAttribute("opacity", ease(clamp(t * 2, 0, 1)));
          lossTx.setAttribute("opacity", ease(clamp(t * 2 - 0.4, 0, 1)));
        }
      };
    });

  /* ---- Scene 3: multi-softmax ---- */
  step("One softmax over every grapheme struggles with 100+ languages; splitting the output layer into 16 groups (multi-softmax) cut word error rate by more than 5% relative.",
    "Multi-softmax: 1 output softmax \u2192 16 groups, >5% relative WER gain",
    function (g) {
      /* left: single softmax */
      var pL = panel(g, 70, 130, 360, 300, { stroke: C.red, title: "single softmax", tcolor: C.red });
      TX(pL, 250, 165, "2048 graphemes compete together", { "text-anchor": "middle", "font-size": 14, fill: C.sub });
      var barsL = [];
      for (var i = 0; i < 24; i++) {
        barsL.push(S("rect", { x: 100 + i * 12, y: 380, width: 9, height: 10, rx: 2, fill: C.red, opacity: 0.8 }, g));
      }
      var labL = TX(g, 250, 460, "crowded logits \u2192 weak low-resource languages", { "text-anchor": "middle", "font-size": 14, fill: C.dim });
      /* right: 16 groups */
      var pR = panel(g, 530, 130, 360, 300, { stroke: C.teal, title: "multi-softmax · 16 groups", tcolor: C.teal });
      var groups = [];
      for (var r = 0; r < 4; r++) for (var c = 0; c < 4; c++) {
        var gx = 565 + c * 80, gy = 190 + r * 55;
        var grp = S("g", {}, g);
        S("rect", { x: gx, y: gy, width: 66, height: 40, rx: 6, fill: "#141b23", stroke: C.teal, "stroke-width": 1.2 }, grp);
        for (var b = 0; b < 5; b++) {
          S("rect", { x: gx + 7 + b * 11, y: gy + 30 - (6 + ((r * 5 + c * 3 + b * 7) % 9) * 2), width: 8,
            height: 6 + ((r * 5 + c * 3 + b * 7) % 9) * 2, rx: 2, fill: C.teal, opacity: 0.85 }, grp);
        }
        groups.push(grp);
      }
      var labR = TX(g, 710, 460, "each group: its own softmax over ~128 units", { "text-anchor": "middle", "font-size": 14, fill: C.dim });
      var a = arrow(g, 430, 280, 530, 280, C.dim, 3);
      var gain = TX(g, 480, 250, ">5%\nrel.", { "text-anchor": "middle", "font-size": 16, fill: C.orange, "font-weight": 700 });
      return {
        update: function (t) {
          var tt = ease(clamp(t * 1.5, 0, 1));
          a.setAttribute("opacity", tt);
          gain.setAttribute("opacity", ease(clamp(t * 2 - 0.8, 0, 1)));
          barsL.forEach(function (rc, i) {
            var hgt = 10 + ((i * 13) % 7) * 4;
            rc.setAttribute("height", hgt);
            rc.setAttribute("y", 390 - hgt);
          });
          groups.forEach(function (grp, i) {
            var k = ease(clamp(tt * 4 - (i % 4) * 0.5, 0, 1));
            grp.setAttribute("opacity", k);
          });
          labL.setAttribute("opacity", ease(clamp(t * 2, 0, 1)));
          labR.setAttribute("opacity", ease(clamp(t * 2 - 0.5, 0, 1)));
        }
      };
    });

  /* ---- Scene 4: chunk-wise attention receptive field (Figure 4) ---- */
  step("Full attention over an 8-second chunk keeps cost linear in audio length while still covering 8 s of context per layer — the receptive field stacks to minutes.",
    "Chunk-wise attention: 8-second windows instead of full utterance attention",
    function (g) {
      /* top: full attention — diamonds widening fast */
      TX(g, 60, 135, "local self-attention (4 layers)", { "font-size": 15, fill: C.red, "font-weight": 700 });
      TX(g, 60, 300, "chunk-wise attention, 8-s window (4 layers)", { "font-size": 15, fill: C.teal, "font-weight": 700 });
      function field(gy, color, wide) {
        var cx = 620, half = wide ? 46 : 110;
        for (var L = 0; L < 4; L++) {
          var hw = half * (L + 1) * (wide ? 0.75 : 1);
          var hh = 14 + L * 4;
          S("polygon", { points: (cx - hw) + "," + gy + " " + cx + "," + (gy - hh) + " " +
            (cx + hw) + "," + gy + " " + cx + "," + (gy + hh),
            fill: color, opacity: 0.16 + L * 0.06, stroke: color, "stroke-width": 1.2 }, g);
        }
        TX(g, cx, gy + 78, wide ? "still bounded: window caps growth" : "grows without bound", { "text-anchor": "middle", "font-size": 13, fill: C.dim });
      }
      field(210, C.red, false);
      field(375, C.teal, true);
      /* audio strip with 8-s window sliding */
      var strip = S("g", {}, g);
      for (var i = 0; i < 40; i++) {
        S("rect", { x: 60 + i * 8, y: 470, width: 6, height: 8 + ((i * 7) % 5) * 6, rx: 1.5, fill: C.blue, opacity: 0.7 }, strip);
      }
      var win = S("rect", { x: 60, y: 455, width: 128, height: 52, rx: 6, fill: "none", stroke: C.teal, "stroke-width": 2.5 }, g);
      var wlab = TX(g, 480, 500, "8-s chunk slides along the utterance", { "font-size": 14, fill: C.dim });
      return {
        update: function (t) {
          var k = Math.floor(ease(t) * 5);
          win.setAttribute("x", 60 + k * 64);
          wlab.setAttribute("opacity", 0.4 + 0.6 * Math.abs(Math.sin(t * 6)));
        }
      };
    });

  /* ---- Scene 5: MOST text injection (Figure 5) ---- */
  step("MOST trains one conformer on three streams: unlabeled speech (BEST-RQ), paired speech+text (modality matching, ASR, duration), and unlabeled text (RNN-T reconstruction) — 2% adapter params keep speech and text worlds aligned.",
    "MOST: speech-only, paired, and text-only streams into a shared encoder",
    function (g) {
      var streams = [
        { y: 130, t: "unlabeled speech", sub: "BEST-RQ loss", c: C.blue },
        { y: 225, t: "paired speech + text", sub: "modality match · ASR · duration", c: C.teal },
        { y: 320, t: "unlabeled text", sub: "RNN-T decoder reconstruction", c: C.orange }
      ];
      var sp = [];
      streams.forEach(function (s, i) {
        var p = panel(g, 60, s.y, 300, 70, { stroke: s.c, title: s.t, tcolor: s.c });
        TX(p, 210, s.y + 52, s.sub, { "text-anchor": "middle", "font-size": 13, fill: C.sub });
        sp.push(p);
      });
      /* learned duration upsampler for text */
      var up = panel(g, 420, 320, 150, 70, { stroke: C.orange });
      TX(up, 495, 350, "learned duration", { "text-anchor": "middle", "font-size": 14, fill: C.sub });
      TX(up, 495, 372, "upsampler", { "text-anchor": "middle", "font-size": 14, fill: C.sub });
      var a1 = arrow(g, 360, 165, 620, 230, C.blue, 2.5);
      var a2 = arrow(g, 360, 260, 620, 250, C.teal, 2.5);
      var a3 = arrow(g, 570, 355, 620, 270, C.orange, 2.5);
      var enc = panel(g, 620, 150, 240, 200, { stroke: C.ink, title: "shared Conformer", tcolor: C.ink });
      var ad = TX(enc, 740, 220, "+ 2 parallel adapters\nper block · 2% params", { "text-anchor": "middle", "font-size": 14, fill: C.teal });
      var best = TX(enc, 740, 280, "+ BEST-RQ softmax head", { "text-anchor": "middle", "font-size": 14, fill: C.blue });
      var dec = panel(g, 620, 390, 240, 70, { stroke: C.orange, title: "RNN-T decoder", tcolor: C.orange });
      TX(dec, 740, 440, "reconstructs text tokens", { "text-anchor": "middle", "font-size": 13, fill: C.sub });
      var a4 = arrow(g, 740, 350, 740, 390, C.dim, 2.5);
      var note = TX(g, 250, 430, "28B text sentences\n1140+ languages", { "text-anchor": "middle", "font-size": 15, fill: C.sub });
      var dots = [];
      for (var i = 0; i < 3; i++) dots.push(S("circle", { r: 5, fill: streams[i].c }, g));
      return {
        update: function (t) {
          var tt = ease(clamp(t * 1.4, 0, 1));
          sp.forEach(function (p, i) { p.setAttribute("opacity", ease(clamp(tt * 3 - i * 0.5, 0, 1))); });
          [a1, a2, a3].forEach(function (a, i) { a.setAttribute("opacity", ease(clamp(tt * 2 - 0.4 - i * 0.2, 0, 1))); });
          enc.setAttribute("opacity", tt);
          dec.setAttribute("opacity", ease(clamp(tt * 2 - 0.7, 0, 1)));
          a4.setAttribute("opacity", ease(clamp(tt * 2 - 0.7, 0, 1)));
          ad.setAttribute("opacity", ease(clamp(t * 2 - 0.6, 0, 1)));
          best.setAttribute("opacity", ease(clamp(t * 2 - 0.8, 0, 1)));
          note.setAttribute("opacity", ease(clamp(t * 2 - 0.5, 0, 1)));
          up.setAttribute("opacity", ease(clamp(tt * 3 - 1, 0, 1)));
          dots.forEach(function (d, i) {
            var ph = (t * 2 + i * 0.33) % 1;
            var xs = [360, 360, 570], ys = [165, 260, 355];
            d.setAttribute("cx", lerp(xs[i], 620, ease(ph)));
            d.setAttribute("cy", lerp(ys[i], 230 + i * 20, ease(ph)));
            d.setAttribute("opacity", tt > 0.6 ? 0.9 : 0);
          });
        }
      };
    });

  /* ---- Scene 6: headline results ---- */
  step("One backbone, 100+ languages: 66% relative WER improvement over Whisper on FLEURS, 30%+ on a 102-language YouTube set, and a new SoTA on CoVoST 2 translation — with far less labeled audio.",
    "USM headline: 66% rel. WER vs Whisper (FLEURS) · >30 BLEU CoVoST 2 · 102 languages",
    function (g) {
      var cards = [
        { x: 60, big: "66%", sub: "relative WER cut\nvs Whisper on FLEURS\n(90k vs 117k labeled h)", c: C.teal },
        { x: 360, big: "102", sub: "YouTube languages decoded\n30% rel. better WER\nthan Whisper (top-25 set)", c: C.blue },
        { x: 660, big: ">30", sub: "BLEU avg on CoVoST 2\nnew SoTA — 125k h vs\nUSM's 859 h for top lang", c: C.orange }
      ];
      var cs = [];
      cards.forEach(function (cd, i) {
        var p = panel(g, cd.x, 120, 240, 190, { stroke: cd.c, tcolor: cd.c });
        TX(p, cd.x + 120, 185, cd.big, { "text-anchor": "middle", "font-size": 44, "font-weight": 800, fill: cd.c });
        cd.sub.split("\n").forEach(function (ln, j) {
          TX(p, cd.x + 120, 225 + j * 24, ln, { "text-anchor": "middle", "font-size": 13.5, fill: C.sub });
        });
        cs.push(p);
      });
      /* noisy student bar */
      TX(g, 60, 360, "Noisy student, 10 h/language in-domain (WER %, lower = better):", { "font-size": 15, fill: C.ink, "font-weight": 700 });
      var rows = [
        { n: "Shona", a: 29.1, b: 22.2 },
        { n: "Hausa", a: 24.5, b: 22.8 },
        { n: "Kazakh", a: 11.8, b: 10.9 },
        { n: "Pashto", a: 36.0, b: 35.4 }
      ];
      var scale = 7.5, bars = [];
      rows.forEach(function (r, i) {
        var y = 385 + i * 27;
        TX(g, 60, y + 14, r.n, { "font-size": 14, fill: C.sub });
        bars.push({ el: S("rect", { x: 150, y: y, width: r.a * scale, height: 9, rx: 3, fill: C.dim }, g), w: r.a * scale });
        bars.push({ el: S("rect", { x: 150, y: y + 11, width: r.b * scale, height: 9, rx: 3, fill: C.teal }, g), w: r.b * scale });
        TX(g, 150 + r.a * scale + 8, y + 9, r.a.toFixed(1), { "font-size": 12, fill: C.dim });
        TX(g, 150 + r.b * scale + 8, y + 20, r.b.toFixed(1), { "font-size": 12, fill: C.teal });
      });
      var leg = TX(g, 560, 400, "top: USM · bottom: + noisy student\n(Table 4)", { "font-size": 13.5, fill: C.dim });
      return {
        update: function (t) {
          var tt = ease(clamp(t * 1.6, 0, 1));
          cs.forEach(function (p, i) {
            p.setAttribute("opacity", ease(clamp(tt * 3 - i * 0.6, 0, 1)));
          });
          bars.forEach(function (b, i) {
            var grp = Math.floor(i / 2);
            var k = ease(clamp(tt * 2 - 0.8 - grp * 0.12, 0, 1));
            b.el.setAttribute("opacity", k);
            b.el.setAttribute("width", b.w * k);
          });
          leg.setAttribute("opacity", ease(clamp(t * 2 - 1, 0, 1)));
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
    TX(svg, 40, 54, "Google USM (ICASSP 2023)", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Zhang et al.: 12M unlabeled hours \u2192 one ASR engine decoding 100+ languages", { "font-size": 17, fill: C.sub });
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