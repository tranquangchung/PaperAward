/* PaperAward animation — Streaming End-to-End ASR for Mobile Devices (ICASSP 2019), id: streaming-asr-icassp2019
   Engine: vanilla JS + inline SVG, no libraries. 5 scenes. */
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
    var a = { x: x, y: y, fill: "#9aa8b6", "font-size": 16 };
    for (var k in attrs) a[k] = attrs[k];
    var t = S("text", a, parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d",
    teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0", purple: "#a78bfa"
  };
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function arrow(g, x1, y1, x2, y2, col) {
    var ag = S("g", {}, g);
    S("line", { x1: x1, y1: y1, x2: x2 - 10, y2: y2, stroke: col || C.sub, "stroke-width": 2 }, ag);
    S("path", { d: "M " + (x2 - 12) + " " + (y2 - 6) + " L " + x2 + " " + y2 + " L " + (x2 - 12) + " " + (y2 + 6) + " Z", fill: col || C.sub }, ag);
    return ag;
  }
  function box(g, x, y, w, h, fill, stroke) {
    return S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: fill, stroke: stroke, "stroke-width": 1.5 }, g);
  }
  /* a strip of n small frame cells inside a box */
  function cells(g, x, y, n, w, h, gap, col) {
    var out = [];
    for (var i = 0; i < n; i++) {
      out.push(S("rect", { x: x + i * (w + gap), y: y, width: w, height: h, rx: 2, fill: col, opacity: 0.9 }, g));
    }
    return out;
  }

  /* Scene 1 — CTC vs RNN-T: who conditions on what (Figure 1) */
  step("CTC emits each label from one audio frame alone — conditionally independent, blanks everywhere. RNN-T adds a prediction net that feeds the label history into the joint, giving language-like context with no external LM.",
    "Figure 1: CTC vs RNN-T — the prediction net is what lets the model use context while staying fully streaming.",
    function (g) {
      /* CTC row */
      var ctg = S("g", {}, g);
      TX(ctg, 60, 140, "CTC:  P(k | audio)", { "font-size": 17, "font-weight": 700, fill: C.orange });
      box(ctg, 60, 155, 190, 60, "#131a22", C.line);
      TX(ctg, 80, 180, "Encoder", { "font-size": 15, fill: C.ink });
      TX(ctg, 80, 202, "frames h_t", { "font-size": 13, fill: C.dim });
      arrow(ctg, 255, 185, 330, 185, C.sub);
      box(ctg, 335, 155, 150, 60, "#131a22", C.line);
      TX(ctg, 355, 190, "Joint net", { "font-size": 15, fill: C.ink });
      arrow(ctg, 490, 185, 565, 185, C.sub);
      box(ctg, 570, 155, 250, 60, "#1a1530", C.purple);
      TX(ctg, 588, 180, "P(k | h_t)", { "font-size": 15, "font-weight": 700, fill: C.purple });
      TX(ctg, 588, 202, "independent per frame + blank", { "font-size": 12.5, fill: C.dim });
      /* RNN-T row */
      var rg = S("g", {}, g);
      TX(rg, 60, 280, "RNN-T:  P(k | audio, label history)", { "font-size": 17, "font-weight": 700, fill: C.teal });
      box(rg, 60, 295, 190, 60, "#131a22", C.line);
      TX(rg, 80, 320, "Encoder", { "font-size": 15, fill: C.ink });
      TX(rg, 80, 342, "frames h_t", { "font-size": 13, fill: C.dim });
      arrow(rg, 255, 325, 330, 325, C.sub);
      box(rg, 335, 295, 150, 60, "#131a22", C.line);
      TX(rg, 355, 330, "Joint net", { "font-size": 15, fill: C.ink });
      arrow(rg, 490, 325, 565, 325, C.sub);
      box(rg, 570, 295, 250, 60, "#0f2b23", C.teal);
      TX(rg, 588, 320, "P(k | h_t, y_{<u})", { "font-size": 15, "font-weight": 700, fill: C.teal });
      TX(rg, 588, 342, "monotonic, no forced alignment", { "font-size": 12.5, fill: C.dim });
      /* prediction net under the joint, fed by the previous label */
      box(rg, 320, 392, 200, 46, "#0f2b23", C.teal);
      TX(rg, 340, 421, "Prediction net", { "font-size": 14, fill: C.teal });
      arrow(rg, 400, 390, 408, 360, C.teal);
      var loop = S("g", {}, rg);
      S("path", { d: "M 695 355 L 695 415 L 526 415", fill: "none", stroke: C.teal, "stroke-width": 2 }, loop);
      S("path", { d: "M 532 409 L 518 415 L 532 421 Z", fill: C.teal }, loop);
      TX(rg, 560, 405, "previous label y_{u−1}", { "font-size": 13, fill: C.dim });
      var note = TX(g, 60, 470, "Streaming-safe both ways: every piece sees only past audio and past labels.", { "font-size": 15, fill: C.sub });
      return {
        update: function (t) {
          ctg.setAttribute("opacity", ease(clamp(t / 0.25, 0, 1)));
          rg.setAttribute("opacity", ease(clamp((t - 0.3) / 0.3, 0, 1)));
          loop.setAttribute("opacity", ease(clamp((t - 0.6) / 0.2, 0, 1)));
          note.setAttribute("opacity", ease(clamp((t - 0.8) / 0.2, 0, 1)));
        }
      };
    });

  /* Scene 2 — encoder + time reduction: concat pairs after layer 2 */
  step("The encoder is 8 unidirectional LSTM layers (2,048 units + 640-dim projection). Concatenating every pair of frames after layer 2 halves the rate the deeper layers see: 1.7x encoder speedup with no accuracy loss.",
    "100 frames at 30 ms in, 50 doubled frames through layers 3-8 — one forward pass, no lookahead, ready to stream.",
    function (g) {
      TX(g, 60, 140, "log-mel: 80-dim, 25 ms windows every 10 ms, stack 3 → 30 ms frames", { "font-size": 15, "font-weight": 700, fill: C.ink });
      var inCells = cells(g, 62, 158, 14, 26, 22, 6, C.blue);
      TX(g, 62, 202, "100 audio frames (30 ms each)", { "font-size": 13, fill: C.dim });
      /* layer 1 + 2 at full rate */
      var l12 = S("g", {}, g);
      box(l12, 60, 225, 420, 52, "#131a22", C.line);
      TX(l12, 80, 256, "LSTM layers 1-2  (full frame rate)", { "font-size": 15, fill: C.ink });
      arrow(g, 270, 186, 270, 220, C.sub);
      /* concat */
      var cat = S("g", {}, g);
      box(cat, 60, 300, 420, 96, "#1a1530", C.purple);
      TX(cat, 80, 326, "Time reduction: concat pairs  [h_{2i}; h_{2i+1}]", { "font-size": 15, "font-weight": 700, fill: C.purple });
      TX(cat, 80, 350, "50 outputs, each carrying 60 ms of audio", { "font-size": 13, fill: C.dim });
      arrow(g, 270, 282, 270, 295, C.sub);
      cells(cat, 62, 366, 7, 54, 22, 6, C.purple);
      arrow(g, 270, 398, 270, 416, C.purple);
      /* deep layers at half rate */
      var l38 = S("g", {}, g);
      box(l38, 60, 420, 420, 52, "#131a22", C.line);
      TX(l38, 80, 451, "LSTM layers 3-8  (half the frames, half the work)", { "font-size": 15, fill: C.ink });
      /* right panel: numbers */
      var rp = S("g", {}, g);
      box(rp, 530, 160, 390, 130, "#0f2b23", C.teal);
      TX(rp, 552, 195, "1.7x  encoder speedup", { "font-size": 26, "font-weight": 800, fill: C.teal });
      TX(rp, 552, 225, "at the same WER (Table 3: 6.8 / 4.0 stays)", { "font-size": 14, fill: C.sub });
      TX(rp, 552, 255, "concat also widens context: each output sees 2 frames", { "font-size": 13, fill: C.dim });
      var rp2 = S("g", {}, g);
      box(rp2, 530, 310, 390, 130, "#131a22", C.line);
      TX(rp2, 552, 345, "8 unidirectional LSTM layers", { "font-size": 19, "font-weight": 700, fill: C.ink });
      TX(rp2, 552, 375, "2,048 units per layer + 640-dim projection", { "font-size": 14, fill: C.sub });
      TX(rp2, 552, 405, "no future frames — every output is causal", { "font-size": 13, fill: C.dim });
      return {
        update: function (t) {
          l12.setAttribute("opacity", ease(clamp((t - 0.1) / 0.2, 0, 1)));
          cat.setAttribute("opacity", ease(clamp((t - 0.3) / 0.25, 0, 1)));
          l38.setAttribute("opacity", ease(clamp((t - 0.5) / 0.2, 0, 1)));
          rp.setAttribute("opacity", ease(clamp((t - 0.65) / 0.2, 0, 1)));
          rp2.setAttribute("opacity", ease(clamp((t - 0.8) / 0.2, 0, 1)));
        }
      };
    });
  /* Scene 3 — 8-bit symmetric quantization */
  step("One scale per tensor: θ = 127 / max|x|. A weight of 1.8 becomes round(1.8 x 60.476) = 109 in int8 and comes back as 1.8024 — error 0.0024. The model shrinks 4x and runs 3x faster on ARM.",
    "Table 4: quantized RNN-T costs ~0.1-0.2 abs WER and cuts RT90 from 1.58 (float) to 0.51.",
    function (g) {
      TX(g, 60, 140, "8-bit symmetric quantization — one scale θ per tensor", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var f1 = S("g", {}, g);
      box(f1, 60, 160, 400, 110, "#131a22", C.line);
      TX(f1, 80, 192, "θ = 127 / max(|x_min|, |x_max|)", { "font-size": 19, "font-weight": 700, fill: C.teal });
      TX(f1, 80, 224, "example tensor with max|x| = 2.1:", { "font-size": 14, fill: C.sub });
      TX(f1, 80, 250, "θ = 127 / 2.1 = 60.476", { "font-size": 15, fill: C.ink });
      /* pipeline */
      var pipe = S("g", {}, g);
      TX(g, 60, 310, "round trip of one value", { "font-size": 14, "font-weight": 700, fill: C.dim });
      var steps = ["x = 1.8", "x·θ = 108.86", "round → 109 (int8)", "÷θ → 1.8024"];
      for (var i = 0; i < steps.length; i++) {
        var bx = 60 + i * 108;
        box(pipe, bx, 326, 96, 52, i === 2 ? "#0f2b23" : "#131a22", i === 2 ? C.teal : C.line);
        TX(pipe, bx + 10, 348, steps[i].split(" ")[0], { "font-size": 12.5, fill: C.dim });
        TX(pipe, bx + 10, 368, steps[i].indexOf(" ") > 0 ? steps[i].slice(steps[i].indexOf(" ") + 1) : steps[i], { "font-size": 13, "font-weight": 700, fill: i === 2 ? C.teal : C.ink });
        if (i < 3) arrow(pipe, bx + 98, 352, bx + 106, 352, C.sub);
      }
      var err = TX(g, 60, 408, "error |1.8024 − 1.8| = 0.0024 — negligible", { "font-size": 14, fill: C.sub });
      TX(g, 60, 432, "products stay under 15 bits, accumulated in 32-bit", { "font-size": 14, fill: C.sub });
      /* right stats */
      var st = S("g", {}, g);
      box(st, 530, 160, 390, 90, "#0f2b23", C.teal);
      TX(st, 552, 196, "4x smaller", { "font-size": 24, "font-weight": 800, fill: C.teal });
      TX(st, 552, 226, "480 MB float  →  120 MB int8", { "font-size": 15, fill: C.sub });
      var st2 = S("g", {}, g);
      box(st2, 530, 270, 390, 90, "#0f2b23", C.teal);
      TX(st2, 552, 306, "3x faster on ARM CPU", { "font-size": 24, "font-weight": 800, fill: C.teal });
      TX(st2, 552, 336, "int8 matmuls beat float32 by ~3x", { "font-size": 15, fill: C.sub });
      var st3 = S("g", {}, g);
      box(st3, 530, 380, 390, 80, "#131a22", C.line);
      TX(st3, 552, 412, "WER cost: about +0.1-0.2 abs", { "font-size": 16, "font-weight": 700, fill: C.ink });
      TX(st3, 552, 438, "E2 float 7.5/4.4  →  E7 int8 7.0/4.1 (Table 4)", { "font-size": 13, fill: C.dim });
      return {
        update: function (t) {
          f1.setAttribute("opacity", ease(clamp(t / 0.2, 0, 1)));
          pipe.setAttribute("opacity", ease(clamp((t - 0.25) / 0.3, 0, 1)));
          err.setAttribute("opacity", ease(clamp((t - 0.55) / 0.15, 0, 1)));
          st.setAttribute("opacity", ease(clamp((t - 0.4) / 0.15, 0, 1)));
          st2.setAttribute("opacity", ease(clamp((t - 0.55) / 0.15, 0, 1)));
          st3.setAttribute("opacity", ease(clamp((t - 0.7) / 0.15, 0, 1)));
        }
      };
    });

  /* Scene 4 — contextual biasing at decode time (Table 2) */
  step("Shallow fusion adds a contextual score at decode time: y* = argmax log P(y|x) + λ log P_C(y), where P_C comes from a tiny FST over the user's song titles and contacts. Songs OOV WER drops 20.0 → 3.0.",
    "Table 2: biasing (E6) vs the same model without context (E3) — biggest gains exactly where names live.",
    function (g) {
      TX(g, 60, 140, "y* = argmax_y [ log P(y|x) + λ log P_C(y) ]", { "font-size": 19, "font-weight": 700, fill: C.teal });
      TX(g, 60, 170, "P_C(y): contextual FST (Figure 2) over song titles + contacts — no retraining of the encoder", { "font-size": 14, fill: C.sub });
      /* grouped bars: E3 vs E6 */
      var sets = [
        { n: "Songs (OOV)", a: 20.0, b: 3.0 },
        { n: "Contacts-Real", a: 15.9, b: 5.8 },
        { n: "Contacts-TTS", a: 35.0, b: 5.4 },
        { n: "Apps", a: 13.1, b: 1.7 }
      ];
      var base = 440, top = 220, scale = (base - top) / 36;
      var gx = 90, gw = 200;
      var bars = [];
      for (var i = 0; i < sets.length; i++) {
        var x = gx + i * gw;
        var ha = sets[i].a * scale, hb = sets[i].b * scale;
        bars.push(S("rect", { x: x, y: base, width: 52, height: 0, fill: C.red, opacity: 0.85 }, g));
        bars.push(S("rect", { x: x + 60, y: base, width: 52, height: 0, fill: C.teal, opacity: 0.9 }, g));
        TX(g, x + 6, base + 26, sets[i].n, { "font-size": 14, fill: C.ink });
        var va = TX(g, x, base - ha - 8, sets[i].a.toFixed(1), { "font-size": 14, "font-weight": 700, fill: C.red, opacity: 0 });
        var vb = TX(g, x + 60, base - hb - 8, sets[i].b.toFixed(1), { "font-size": 14, "font-weight": 700, fill: C.teal, opacity: 0 });
        va._h = ha; vb._h = hb; va._y = base - ha - 8; vb._y = base - hb - 8;
        bars.push(va); bars.push(vb);
      }
      S("line", { x1: 70, y1: base, x2: 910, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
      var leg = S("g", {}, g);
      S("rect", { x: 640, y: 196, width: 16, height: 16, rx: 3, fill: C.red }, leg);
      TX(leg, 664, 210, "no biasing (E3)", { "font-size": 14, fill: C.sub });
      S("rect", { x: 790, y: 196, width: 16, height: 16, rx: 3, fill: C.teal }, leg);
      TX(leg, 814, 210, "biased (E6)", { "font-size": 14, fill: C.sub });
      var note = TX(g, 70, 486, "WER % on held-out sets — the paper adds proper-noun utterances and contextual biasing to help these sets.", { "font-size": 14, fill: C.dim });
      return {
        update: function (t) {
          var e = ease(clamp((t - 0.15) / 0.5, 0, 1));
          for (var i = 0; i < bars.length; i += 4) {
            var ha = bars[i]._h, hb = bars[i + 1]._h;
            bars[i].setAttribute("height", ha * e);
            bars[i].setAttribute("y", base - ha * e);
            bars[i + 1].setAttribute("height", hb * e);
            bars[i + 1].setAttribute("y", base - hb * e);
          }
          leg.setAttribute("opacity", ease(clamp((t - 0.1) / 0.15, 0, 1)));
          note.setAttribute("opacity", ease(clamp((t - 0.75) / 0.2, 0, 1)));
        }
      };
    });

  /* Scene 5 — headline: 2x faster than real time, still >20% better WER than quantized CTC */
  step("Headline (Table 4): the symmetric-quantized RNN-T (E9) runs at RT90 0.51 — 2x faster than real time on a Pixel phone — at 120 MB, with 7.3/4.2 WER versus the quantized CTC baseline's 9.2/5.4.",
    "Over 20% relative WER reduction vs quantized CTC, at 120 MB, fully on-device.",
    function (g) {
      /* left chart: RT90 */
      TX(g, 70, 150, "RT90 (lower = faster; <1 = beats real time)", { "font-size": 15, "font-weight": 700, fill: C.ink });
      var rt = [
        { n: "float RNN-T (E2)", v: 1.58, c: C.dim },
        { n: "quant CTC (B2)", v: 0.86, c: C.orange },
        { n: "quant RNN-T (E9)", v: 0.51, c: C.teal }
      ];
      var base = 380, sc = 120;
      for (var i = 0; i < rt.length; i++) {
        var bx = 90 + i * 150;
        var h = rt[i].v * sc;
        S("rect", { x: bx, y: base - h, width: 64, height: h, rx: 4, fill: rt[i].c, opacity: 0.9 }, g);
        TX(g, bx + 4, base - h - 10, rt[i].v.toFixed(2), { "font-size": 16, "font-weight": 800, fill: rt[i].c });
        TX(g, bx - 8, base + 26, rt[i].n, { "font-size": 13, fill: C.sub });
      }
      S("line", { x1: 70, y1: base, x2: 520, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: 70, y1: base - sc, x2: 520, y2: base - sc, stroke: C.orange, "stroke-width": 1, "stroke-dasharray": "5 5" }, g);
      TX(g, 430, base - sc - 8, "real time = 1.0", { "font-size": 13, fill: C.orange });
      /* right chart: WER */
      TX(g, 570, 150, "WER % (Table 4)", { "font-size": 15, "font-weight": 700, fill: C.ink });
      var wer = [
        { n: "VS  CTC", v: 9.2, c: C.orange }, { n: "VS  RNN-T", v: 7.3, c: C.teal },
        { n: "IME CTC", v: 5.4, c: C.orange }, { n: "IME RNN-T", v: 4.2, c: C.teal }
      ];
      for (var j = 0; j < wer.length; j++) {
        var wx = 590 + j * 88;
        var wh = wer[j].v * 22;
        S("rect", { x: wx, y: base - wh, width: 52, height: wh, rx: 4, fill: wer[j].c, opacity: 0.9 }, g);
        TX(g, wx + 6, base - wh - 10, wer[j].v.toFixed(1), { "font-size": 15, "font-weight": 800, fill: wer[j].c });
        TX(g, wx - 6, base + 26, wer[j].n, { "font-size": 12.5, fill: C.sub });
      }
      S("line", { x1: 570, y1: base, x2: 930, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
      /* chips */
      var chip1 = S("g", {}, g);
      box(chip1, 70, 430, 400, 42, "#0f2b23", C.teal);
      TX(chip1, 88, 457, "2x faster than real time on a Pixel", { "font-size": 16, "font-weight": 700, fill: C.teal });
      var chip2 = S("g", {}, g);
      box(chip2, 510, 430, 410, 42, "#1a1530", C.purple);
      TX(chip2, 528, 457, ">20% rel WER gain, 120 MB, on-device", { "font-size": 16, "font-weight": 700, fill: C.purple });
      return {
        update: function (t) {
          chip1.setAttribute("opacity", ease(clamp((t - 0.55) / 0.2, 0, 1)));
          chip2.setAttribute("opacity", ease(clamp((t - 0.75) / 0.2, 0, 1)));
        }
      };
    });

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Streaming ASR on a phone: the 120 MB RNN-T recipe", { "font-size": 30, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Time reduction, 8-bit quantization and contextual biasing — 2x faster than real time on Pixel.", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      return { g: g, api: st.build(g) };
    });
    var stx = document.createElement("style");
    stx.textContent =
      ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-ctl button:active{transform:translateY(1px)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;color:#04231c}";
    root.appendChild(stx);
    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    root.appendChild(ctl);
    var bPrev = document.createElement("button");
    bPrev.className = "pwa-nav"; bPrev.textContent = "◀ Prev"; bPrev.setAttribute("aria-label", "Previous step");
    var bPlay = document.createElement("button");
    bPlay.className = "pwa-play"; bPlay.textContent = "Pause"; bPlay.setAttribute("aria-label", "Play / pause");
    var bNext = document.createElement("button");
    bNext.className = "pwa-nav"; bNext.textContent = "Next ▶"; bNext.setAttribute("aria-label", "Next step");
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da;min-width:0;";
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;";
    ctl.appendChild(bPrev); ctl.appendChild(bPlay); ctl.appendChild(bNext);
    ctl.appendChild(capTx); ctl.appendChild(indTx);
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var qStep = parseInt(new URLSearchParams(location.search).get("step"), 10);
    if (!isNaN(qStep)) { idx = clamp(qStep - 1, 0, scenes.length - 1); t = 1; playing = false; }
    else if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }
    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      footerTx.textContent = STEPS[idx].footer;
      capTx.textContent = STEPS[idx].caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    var DUR = 2600, HOLD = 500;
    function tick(ts) {
      raf = requestAnimationFrame(tick);
      if (last === null) { last = ts; return; }
      var dt = ts - last; last = ts;
      if (!playing) return;
      t += dt / DUR;
      if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      render();
    }
    bPrev.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = playing ? 0 : 1; render(); };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = playing ? 0 : 1; render(); };
    bPlay.onclick = function () { playing = !playing; last = null; if (playing && t >= 1) t = 0; render(); };
    render();
    raf = requestAnimationFrame(tick);
    el._pwaDestroy = function () { cancelAnimationFrame(raf); el.innerHTML = ""; el._pwaDestroy = null; };
    return { destroy: el._pwaDestroy };
  }
  window.PaperAnim = { mount: mount };
})();