/* WeNet: Production Oriented Streaming and Non-Streaming End-to-End Speech
 * Recognition Toolkit (Yao et al. - Interspeech 2021). The U2 framework
 * unifies streaming and non-streaming E2E ASR in one joint CTC/attention
 * model trained with dynamic chunks; CTC prefix beam runs first, attention
 * rescoring second; the whole stack is PyTorch -> TorchScript -> LibTorch.
 * All numbers from the paper: Sections 2-3, Tables 1-5.
 * Animated explainer for PaperAward.
 * Usage: <script src="assets/anim/wenet-interspeech2021.js"></script>
 *        PaperAnim.mount(document.getElementById('stage'));
 */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";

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

  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  function ARW(parent, x1, y1, x2, y2, color, dash) {
    var op = dash ? 0.6 : 0.95;
    var at = { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": 1.5, opacity: op };
    if (dash) at["stroke-dasharray"] = "4 4";
    var ln = S("line", at, parent);
    var ang = Math.atan2(y2 - y1, x2 - x1), s = 7;
    var hd = S("path", {
      d: "M" + x2 + "," + y2 +
         " L" + (x2 - s * Math.cos(ang - 0.4)).toFixed(1) + "," + (y2 - s * Math.sin(ang - 0.4)).toFixed(1) +
         " L" + (x2 - s * Math.cos(ang + 0.4)).toFixed(1) + "," + (y2 - s * Math.sin(ang + 0.4)).toFixed(1) + " Z",
      fill: color, opacity: op
    }, parent);
    return [ln, hd];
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

  /* ============ scene 1 — the three gaps ============ */
  step("E2E models had already beaten hybrid ASR on accuracy, yet shipping them was hard. Streaming inference forced either huge engineering effort or obvious accuracy loss. Streaming and offline systems were built separately, doubling cost. And the research-to-production pipeline - autoregressive beam search, quantization, choosing among ONNX, TensorRT, LibTorch - was a craft of its own.",
    "Three gaps between research ASR and a shipped product.",
    function (g) {
      var els = [], i;
      var cards = [
        { x: 60, t: "1. Streaming is hard", d1: "LAS / Transformer need the", d2: "whole utterance", d3: "effort or accuracy loss to fix", c: C.red },
        { x: 365, t: "2. Two systems", d1: "streaming and offline", d2: "developed separately", d3: "double training + deploy cost", c: C.orange },
        { x: 670, t: "3. Production gap", d1: "AR beam search is complex;", d2: "runners: ONNX / TRT / LibTorch", d3: "needs DL + speech expertise", c: C.blue }
      ];
      for (i = 0; i < cards.length; i++) {
        var cd = cards[i];
        els.push(S("rect", { x: cd.x, y: 130, width: 230, height: 190, rx: 8, fill: "#141b23", stroke: cd.c, opacity: 0 }, g));
        els.push(TX(g, cd.x + 16, 162, cd.t, { "font-size": 15, "font-weight": 700, fill: C.ink }));
        els.push(TX(g, cd.x + 16, 196, cd.d1, { "font-size": 12.5, fill: C.sub }));
        els.push(TX(g, cd.x + 16, 220, cd.d2, { "font-size": 12.5, fill: C.sub }));
        els.push(TX(g, cd.x + 16, 244, cd.d3, { "font-size": 12, fill: C.dim }));
        els.push(TX(g, cd.x + 16, 282, "WeNet targets all three", { "font-size": 12, fill: cd.c }));
      }
      els.push(TX(g, 60, 356, "E2E had already surpassed hybrid ASR on WER. The problem was", { "font-size": 14, fill: C.sub }));
      els.push(TX(g, 60, 380, "not accuracy - it was everything between the model and the user.", { "font-size": 14, fill: C.sub }));
      var ctr = makeCounters(g, [
        { x: 255, c: C.orange, label: "separate systems to build" },
        { x: 705, c: C.teal, label: "dependency: none but PyTorch" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk, st = 1.15 / els.length;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * st, 0, 1));
          ctr.set(["2x", "0"]);
        }
      };
    });

  /* ============ scene 2 — U2 architecture ============ */
  step("U2 has three parts. A shared Transformer or Conformer encoder only looks at a limited right context, so latency stays bounded. A CTC decoder - literally a linear layer - streams hypotheses in pass one. An attention decoder reranks them in pass two. Both losses train together: loss = the lam-weighted sum of CTC and AED losses.",
    "One encoder, two decoders, one combined loss.",
    function (g) {
      var els = [], i;
      els.push(S("rect", { x: 120, y: 140, width: 240, height: 64, rx: 8, fill: "#141b23", stroke: C.orange, opacity: 0 }, g));
      els.push(TX(g, 240, 167, "CTC Decoder", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" }));
      els.push(TX(g, 240, 190, "one linear layer", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" }));
      els.push(S("rect", { x: 600, y: 140, width: 240, height: 64, rx: 8, fill: "#141b23", stroke: C.red, opacity: 0 }, g));
      els.push(TX(g, 720, 167, "Attention Decoder", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" }));
      els.push(TX(g, 720, 190, "Transformer decoder layers", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" }));
      els.push(S("rect", { x: 330, y: 330, width: 300, height: 64, rx: 8, fill: "#141b23", stroke: C.teal, opacity: 0 }, g));
      els.push(TX(g, 480, 357, "Shared Encoder", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" }));
      els.push(TX(g, 480, 380, "Transformer / Conformer - limited right context", { "font-size": 12, fill: C.dim, "text-anchor": "middle" }));
      els.push.apply(els, ARW(g, 400, 330, 260, 204, C.orange));
      els.push.apply(els, ARW(g, 560, 330, 700, 204, C.red));
      els.push.apply(els, ARW(g, 360, 160, 600, 160, C.blue, true));
      els.push(TX(g, 480, 148, "pass 2: rescore", { "font-size": 13, fill: C.blue, "text-anchor": "middle" }));
      els.push(TX(g, 130, 300, "pass 1: CTC prefix beam", { "font-size": 13, fill: C.orange }));
      els.push(TX(g, 480, 262, "L = \u03bb \u00b7 L_CTC + (1 \u2212 \u03bb) \u00b7 L_AED", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" }));
      var ctr = makeCounters(g, [
        { x: 255, c: C.teal, label: "encoder + decoder layers (AISHELL-1)" },
        { x: 705, c: C.blue, label: "model for streaming and offline" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk, st = 1.15 / els.length;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * st, 0, 1));
          ctr.set(["12 + 6", "1"]);
        }
      };
    });

  /* ============ scene 3 — dynamic chunk training ============ */
  step("The unification trick: split input into chunks; every chunk attends to itself plus all previous chunks, so first-pass latency depends only on chunk size C. During training, C is re-sampled from 1 to the utterance max every step - so one model learns to decode at any lookahead. At runtime, pick C: small = streaming, full = offline, no retraining.",
    "Chunk size is a runtime knob, not a different model.",
    function (g) {
      var els = [], i, j;
      var cols = [C.blue, C.orange, C.teal, C.red];
      els.push(TX(g, 160, 150, "input frames", { "font-size": 13, fill: C.dim }));
      for (i = 0; i < 16; i++) {
        var ci = Math.floor(i / 4);
        els.push(S("rect", { x: 160 + i * 40, y: 162, width: 36, height: 40, rx: 4, fill: "#141b23", stroke: cols[ci], "stroke-width": 1.5, opacity: 0 }, g));
      }
      var labels = ["chunk 1", "chunk 2", "chunk 3", "chunk 4"];
      for (i = 0; i < 4; i++) {
        els.push(TX(g, 160 + i * 160 + 78, 228, labels[i], { "font-size": 12.5, fill: cols[i], "text-anchor": "middle" }));
      }
      els.push(TX(g, 480, 272, "each chunk attends to ITSELF + ALL PREVIOUS chunks - never the future", { "font-size": 14.5, "font-weight": 700, fill: C.ink, "text-anchor": "middle" }));
      els.push(S("rect", { x: 160, y: 296, width: 640, height: 46, rx: 8, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
      els.push(TX(g, 176, 325, "training:  C ~ U(1, max_len)   \u2192   runtime: C = 4 streams \u00b7 C = 16 balanced \u00b7 C = full offline", { "font-size": 13.5, fill: C.sub }));
      els.push(TX(g, 160, 380, "larger chunk = better accuracy, higher latency - tune it without retraining", { "font-size": 14, fill: C.sub }));
      var ctr = makeCounters(g, [
        { x: 255, c: C.teal, label: "one set of weights, any chunk size" },
        { x: 705, c: C.orange, label: "16-frame chunks in the demo strip" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk, st = 1.15 / els.length;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * st, 0, 1));
          ctr.set(["1", "16"]);
        }
      };
    });

  /* ============ scene 4 — Table 1: decode modes ============ */
  step("AISHELL-1 test, CER %. CTC greedy and prefix beam collapse as chunks shrink (7.89% at chunk 4); plain attention degrades slightly. Attention rescoring - CTC n-best reranked by the attention decoder - wins everywhere: 5.30% at full, 5.52% at chunk 16, 6.62% at chunk 4. It is also cheaper than autoregressive attention beam search, so it is the only mode WeNet ships.",
    "Rescoring: the accuracy-safety net that makes small chunks viable.",
    function (g) {
      var els = [], i, j;
      var base = 380, sc = 32;
      var groups = [
        { t: "full", rs: 5.30, pb: 5.91 },
        { t: "chunk 16", rs: 5.52, pb: 6.28 },
        { t: "chunk 8", rs: 6.05, pb: 6.98 },
        { t: "chunk 4", rs: 6.28, pb: 7.40 }
      ];
      els.push(TX(g, 480, 136, "AISHELL-1 test CER (%) - attention rescoring vs CTC prefix beam, M2", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" }));
      for (i = 0; i < groups.length; i++) {
        var gx = 170 + i * 185, gr = groups[i];
        var h1 = gr.rs * sc, h2 = gr.pb * sc;
        els.push(S("rect", { x: gx, y: base - h1, width: 52, height: h1, rx: 3, fill: C.teal, opacity: 0 }, g));
        els.push(S("rect", { x: gx + 58, y: base - h2, width: 52, height: h2, rx: 3, fill: "#3a4653", opacity: 0 }, g));
        els.push(TX(g, gx + 26, base - h1 - 8, gr.rs.toFixed(2), { "font-size": 13, "font-weight": 700, fill: C.teal, "text-anchor": "middle" }));
        els.push(TX(g, gx + 84, base - h2 - 8, gr.pb.toFixed(2), { "font-size": 13, "font-weight": 700, fill: C.sub, "text-anchor": "middle" }));
        els.push(TX(g, gx + 55, base + 22, gr.t, { "font-size": 13.5, fill: C.sub, "text-anchor": "middle" }));
      }
      els.push(S("line", { x1: 140, y1: base, x2: 900, y2: base, stroke: C.line, opacity: 0 }, g));
      els.push(S("rect", { x: 52, y: 296, width: 14, height: 14, rx: 3, fill: C.teal, opacity: 0 }, g));
      els.push(TX(g, 74, 308, "rescoring", { "font-size": 13, fill: C.sub, opacity: 0 }));
      els.push(S("rect", { x: 52, y: 326, width: 14, height: 14, rx: 3, fill: "#3a4653", opacity: 0 }, g));
      els.push(TX(g, 74, 338, "prefix beam", { "font-size": 13, fill: C.sub, opacity: 0 }));
      var ctr = makeCounters(g, [
        { x: 255, c: C.teal, label: "CER at full attention (M1: 5.69 attention)" },
        { x: 705, c: C.orange, label: "CER at chunk 16 - still streaming" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk, st = 1.15 / els.length;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * st, 0, 1));
          ctr.set(["5.30%", "5.52%"]);
        }
      };
    });

  /* ============ scene 5 — runtime: quantization + RTF + latency ============ */
  step("Production numbers, single thread. int8 quantization moves CER by at most 0.04 points (5.58 -> 5.59 at full) but roughly doubles speed on a Snapdragon 865: RTF at chunk 4 falls 0.505 -> 0.201. On one x86 core RTF is 0.072-0.134. WebSocket benchmarks put user-perceived latency at 130-142ms - dominated by the ~115ms rescoring pass, not model waiting.",
    "Near-free quantization; latency dominated by rescoring, not waiting.",
    function (g) {
      var els = [], i;
      var base = 356, sc = 330;
      var groups = [
        { t: "full", fl: 0.164, q: 0.082 },
        { t: "chunk 16", fl: 0.251, q: 0.114 },
        { t: "chunk 8", fl: 0.350, q: 0.130 },
        { t: "chunk 4", fl: 0.505, q: 0.201 }
      ];
      els.push(TX(g, 480, 136, "RTF on Android (single thread) - float32 vs int8, attention rescoring", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" }));
      for (i = 0; i < groups.length; i++) {
        var gx = 170 + i * 185, gr = groups[i];
        var h1 = gr.fl * sc, h2 = gr.q * sc;
        els.push(S("rect", { x: gx, y: base - h1, width: 52, height: h1, rx: 3, fill: "#3a4653", opacity: 0 }, g));
        els.push(S("rect", { x: gx + 58, y: base - h2, width: 52, height: h2, rx: 3, fill: C.teal, opacity: 0 }, g));
        els.push(TX(g, gx + 26, base - h1 - 8, gr.fl.toFixed(3), { "font-size": 12.5, "font-weight": 700, fill: C.sub, "text-anchor": "middle" }));
        els.push(TX(g, gx + 84, base - h2 - 8, gr.q.toFixed(3), { "font-size": 12.5, "font-weight": 700, fill: C.teal, "text-anchor": "middle" }));
        els.push(TX(g, gx + 55, base + 22, gr.t, { "font-size": 13.5, fill: C.sub, "text-anchor": "middle" }));
      }
      els.push(S("line", { x1: 140, y1: base, x2: 900, y2: base, stroke: C.line, opacity: 0 }, g));
      els.push(TX(g, 300, 404, "gray = float32    teal = int8", { "font-size": 13.5, fill: C.sub }));
      els.push(TX(g, 560, 404, "x86 int8 RTF: 0.072-0.134   |   L3 latency: 130-142 ms", { "font-size": 13.5, fill: C.sub }));
      var ctr = makeCounters(g, [
        { x: 255, c: C.teal, label: "Android RTF at chunk 4, int8" },
        { x: 705, c: C.orange, label: "CER cost of int8 (at most)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk, st = 1.15 / els.length;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * st, 0, 1));
          ctr.set(["0.201", "0.04"]);
        }
      };
    });

  /* ============ scene 6 — headline: 15,000h task ============ */
  step("Does U2 survive industry scale? Trained on 15,000 hours of Mandarin (talk shows, TV, podcasts, radio) with a 12-layer Conformer encoder, U2 with full attention beats the static full-attention Conformer baseline on long-utterance AISHELL-1: 3.70 vs 3.96 CER. At chunk 16 it holds 4.41. Short-utterance TV and conversation domains trail slightly - the price of bounded context.",
    "15,000h industrial data: unified model, comparable-to-better accuracy.",
    function (g) {
      var els = [], i;
      var base = 340, sc = 10.5;
      var groups = [
        { t: "AISHELL-1", utt: "5.01s utt", cf: 3.96, fu: 3.70, c16: 4.41 },
        { t: "TV", utt: "2.99s utt", cf: 10.96, fu: 11.61, c16: 13.03 },
        { t: "Conversation", utt: "2.69s utt", cf: 12.84, fu: 13.86, c16: 15.07 }
      ];
      els.push(TX(g, 480, 136, "15,000h Mandarin - CER (%): Conformer baseline vs U2 full vs U2 chunk 16", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" }));
      for (i = 0; i < groups.length; i++) {
        var gx = 190 + i * 230, gr = groups[i];
        var vs = [gr.cf, gr.fu, gr.c16];
        var hs = [gr.cf * sc, gr.fu * sc, gr.c16 * sc];
        var cs = ["#3a4653", C.teal, C.blue];
        for (var j = 0; j < 3; j++) {
          els.push(S("rect", { x: gx + j * 50, y: base - hs[j], width: 44, height: hs[j], rx: 3, fill: cs[j], opacity: 0 }, g));
          els.push(TX(g, gx + j * 50 + 22, base - hs[j] - 7, vs[j].toFixed(2), { "font-size": 12, "font-weight": 700, fill: cs[j] === "#3a4653" ? C.sub : cs[j], "text-anchor": "middle" }));
        }
        els.push(TX(g, gx + 72, base + 22, gr.t, { "font-size": 13.5, fill: C.ink, "text-anchor": "middle" }));
        els.push(TX(g, gx + 72, base + 42, gr.utt, { "font-size": 12, fill: C.dim, "text-anchor": "middle" }));
      }
      els.push(S("line", { x1: 140, y1: base, x2: 900, y2: base, stroke: C.line, opacity: 0 }, g));
      els.push(TX(g, 300, 408, "gray = Conformer   teal = U2 full   blue = U2 chunk 16", { "font-size": 13.5, fill: C.sub }));
      var ctr = makeCounters(g, [
        { x: 255, c: C.teal, label: "U2 CER on AISHELL-1 (Conformer: 3.96)" },
        { x: 705, c: C.blue, label: "U2 CER at chunk 16 - still streaming" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk, st = 1.15 / els.length;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * st, 0, 1));
          ctr.set(["3.70%", "4.41%"]);
        }
      };
    });

  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.cssText = "width:100%;background:" + C.bg + ";border-radius:12px;overflow:hidden;font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", xmlns: NS }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "WeNet: Streaming and Offline, One Model", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Yao et al. (Interspeech 2021): U2 - a unified two-pass CTC/attention ASR built for production", { "font-size": 16, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.sub });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { style: "display:none" }, svg);
      return { g: g, build: st.build(g) };
    });

    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    ctl.style.cssText = "display:flex;align-items:center;gap:10px;padding:10px 14px;background:#0b0e12;border-top:1px solid " + C.line + ";";
    root.appendChild(ctl);
    var btnCss = "background:#141b23;color:#eef3f8;border:1px solid " + C.line + ";border-radius:8px;padding:6px 14px;font-size:14px;cursor:pointer;";
    var prevB = document.createElement("button"); prevB.textContent = "Prev"; prevB.style.cssText = btnCss;
    var playB = document.createElement("button"); playB.textContent = "Pause"; playB.style.cssText = btnCss;
    var nextB = document.createElement("button"); nextB.textContent = "Next"; nextB.style.cssText = btnCss;
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1;color:" + C.sub + ";font-size:14px;";
    var indTx = document.createElement("div");
    indTx.style.cssText = "color:" + C.dim + ";font-size:13px;white-space:nowrap;";
    ctl.appendChild(prevB); ctl.appendChild(playB); ctl.appendChild(nextB); ctl.appendChild(capTx); ctl.appendChild(indTx);

    var qStep = parseInt((location.search.match(/[?&]step=(\d+)/) || [])[1], 10);
    var state = {
      idx: isFinite(qStep) ? clamp(qStep - 1, 0, scenes.length - 1) : 0,
      t: 1,
      playing: false,
      last: 0,
      raf: 0
    };
    var mq = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq && mq.matches && !isFinite(qStep)) { state.t = 1; state.playing = false; }
    else if (!isFinite(qStep)) state.playing = true;

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.style.display = (i === state.idx) ? "" : "none";
      scenes[state.idx].build.update(clamp(state.t, 0, 1));
      footerTx.textContent = STEPS[state.idx].footer;
      capTx.textContent = STEPS[state.idx].caption;
      indTx.textContent = "step " + (state.idx + 1) + " / " + scenes.length;
      playB.textContent = state.playing ? "Pause" : "Play";
    }

    function tick(ts) {
      if (!state.last) state.last = ts;
      var dt = ts - state.last;
      state.last = ts;
      if (state.playing) {
        state.t += dt / DUR;
        if (state.t >= 1 + HOLD / DUR) { state.t = 0; state.idx = (state.idx + 1) % scenes.length; }
      }
      render();
      state.raf = requestAnimationFrame(tick);
    }

    prevB.onclick = function () { state.idx = (state.idx - 1 + scenes.length) % scenes.length; state.t = 1; state.playing = false; render(); };
    nextB.onclick = function () { state.idx = (state.idx + 1) % scenes.length; state.t = 1; state.playing = false; render(); };
    playB.onclick = function () { state.playing = !state.playing; state.last = 0; render(); };

    state.raf = requestAnimationFrame(tick);
    render();

    el._pwaDestroy = function () {
      cancelAnimationFrame(state.raf);
      root.innerHTML = "";
      el._pwaDestroy = null;
    };
  }

  window.PaperAnim = { mount: mount };
})();