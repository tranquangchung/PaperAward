/* usm-arxiv2023 — animated explainer for Google's Universal Speech Model.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js and assets/anim/wavlm-jstsp2022.js.
 * Usage: <script src="assets/anim/usm-arxiv2023.js"></script>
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
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- palette (same as the other paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };
  var CB5 = [C.teal, C.purple, C.blue, C.orange, C.red]; /* 5 codebook entries */

  /* ---------- shared pieces ---------- */
  function legend(parent, items, y) {
    var x = 40, i, it;
    for (i = 0; i < items.length; i++) {
      it = items[i];
      S("rect", { x: x, y: y - 11, width: 13, height: 13, rx: 3, fill: it.c }, parent);
      TX(parent, x + 19, y, it.label, { "font-size": 15 });
      x += 19 + it.label.length * 7.6 + 26;
    }
  }
  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": 38, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; },
      hide: function (v) { for (var i = 0; i < bigs.length; i++) bigs[i].setAttribute("opacity", v); }
    };
  }

  /* speech-like waveform: deterministic sum of sines + envelope */
  function waveY(x) {
    var u = x / 880;
    var env = 0.35 + 0.65 * Math.pow(Math.max(0, Math.sin(Math.PI * u)), 0.7);
    var v = Math.sin(u * 47) * 0.55 + Math.sin(u * 111 + 1.3) * 0.3 +
            Math.sin(u * 233 + 4.1) * 0.25 + Math.sin(u * 29 + 0.7) * 0.35;
    return v * env;
  }

  var NF = 20;                        /* toy frame count */
  var NCB = 5;                        /* toy codebook size */
  var MASKED = [8, 9, 10, 11, 12];    /* masked span for scenes 1-2 */
  var ZROW = (function () {           /* run-length codebook assignments */
    var r = mulberry32(20230301), out = [], cur = -1, prev = -1, run = 0, i;
    for (i = 0; i < NF; i++) {
      if (run <= 0) {
        run = 2 + Math.floor(r() * 4);
        do { cur = Math.floor(r() * NCB); } while (cur === prev);
        prev = cur;
      }
      out.push(cur); run--;
    }
    return out;
  })();
  function isMasked(i) { return MASKED.indexOf(i) >= 0; }

  function framesRow(parent, y, size, pitch, x0) {
    var out = [], i, x;
    for (i = 0; i < NF; i++) {
      x = x0 + i * pitch;
      out.push(S("rect", { x: x, y: y, width: size, height: size, rx: 3, fill: C.grey }, parent));
    }
    return out;
  }
  function frameCX(i, pitch, x0) { return x0 + i * pitch + 13; }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ============ scene 1 — BEST-RQ: frozen random codebook ============ */
  step("Scene 1: BEST-RQ labels frames with a frozen random codebook.",
    "Frozen codebook: fixed random projection, nearest entry by cosine — labels for free",
    function (g) {
      var d = "", x;
      for (x = 0; x <= 880; x += 2) d += (x === 0 ? "M" : "L") + (40 + x) + " " + (165 - waveY(x) * 28).toFixed(1);
      var path = S("path", { d: d, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
      var len = path.getTotalLength();
      path.setAttribute("stroke-dasharray", len);
      TX(g, 40, 125, "12.1M h untranscribed YouTube audio → 128-d log-mel → frames",
        { "font-size": 16, fill: C.sub });
      var rects = framesRow(g, 225, 26, 42, 44);
      /* codebook chips */
      var chips = [], chipX = [130, 300, 470, 640, 810];
      for (var k = 0; k < NCB; k++) {
        S("rect", { x: chipX[k] - 26, y: 330, width: 52, height: 34, rx: 8, fill: "#141b23", stroke: CB5[k], "stroke-width": 2 }, g);
        chips.push(TX(g, chipX[k], 353, "v" + sub2(k), { "font-size": 17, fill: CB5[k], "text-anchor": "middle", "font-weight": 700 }));
      }
      TX(g, 40, 315, "frozen codebook (random init, never updated):", { "font-size": 15, fill: C.dim });
      var arrows = [];
      for (var i = 0; i < NF; i++) {
        arrows.push(S("path", {
          d: "M" + frameCX(i, 42, 44) + " 256 L" + chipX[ZROW[i]] + " 326",
          fill: "none", stroke: CB5[ZROW[i]], "stroke-width": 1.2, opacity: 0
        }, g));
      }
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "unlabelled hours (YT-NTL-U)" },
        { x: 480, c: C.purple, label: "codebook entries c" },
        { x: 780, c: C.orange, label: "quantizer params learned" }
      ]);
      return {
        update: function (t) {
          path.setAttribute("stroke-dashoffset", len * (1 - ease(clamp(t * 3, 0, 1))));
          var upto = Math.floor(ease(clamp(t * 1.4 - 0.3, 0, 1)) * NF);
          for (var i = 0; i < NF; i++) {
            var on = i < upto;
            rects[i].setAttribute("fill", on ? CB5[ZROW[i]] : C.grey);
            rects[i].setAttribute("opacity", on ? 1 : 0.25);
            arrows[i].setAttribute("opacity", on ? 0.5 : 0);
          }
          ctr.set([(12.1 * ease(clamp(t * 1.4 - 0.3, 0, 1))).toFixed(1) + "M h", String(NCB) + "+", "0"]);
        }
      };
    });
  function sub2(k) { return ["₀", "₁", "₂", "₃", "₄"][k] || String(k); }

  /* ============ scene 2 — multi-softmax: 16 heads, masked spans ============ */
  step("Scene 2: multi-softmax — 16 heads predict masked spans independently.",
    "Own random targets per head; 16 cross-entropies with equal weight — no shared softmax, no EMA teacher",
    function (g) {
      TX(g, 40, 125, "mask a span of frames; every head must recover the codebook label from context",
        { "font-size": 16, fill: C.sub });
      var rects = framesRow(g, 170, 26, 42, 44);
      for (var i = 0; i < NF; i++) rects[i].setAttribute("fill", isMasked(i) ? C.red : CB5[ZROW[i]]);
      var tags = [];
      for (var i = 0; i < NF; i++) {
        tags.push(TX(g, frameCX(i, 42, 44), 222, isMasked(i) ? "[M]" : "", { "font-size": 13, fill: C.red, "text-anchor": "middle" }));
      }
      /* context arcs into the masked span */
      var arrows = [];
      for (var k = 0; k < MASKED.length; k++) {
        var m = MASKED[k];
        arrows.push(S("path", {
          d: "M" + frameCX(m - 4, 42, 44) + " 162 Q" + frameCX(m, 42, 44) + " 128 " + frameCX(m, 42, 44) + " 164",
          fill: "none", stroke: C.blue, "stroke-width": 1.5, "stroke-dasharray": "4 3"
        }, g));
        arrows.push(S("path", {
          d: "M" + frameCX(m + 4, 42, 44) + " 162 Q" + frameCX(m, 42, 44) + " 128 " + frameCX(m, 42, 44) + " 164",
          fill: "none", stroke: C.blue, "stroke-width": 1.5, "stroke-dasharray": "4 3"
        }, g));
      }
      /* 16 head chips */
      var heads = [], pred = [];
      for (var h = 0; h < 16; h++) {
        var hx = 54 + h * 54, hy = 265;
        S("rect", { x: hx, y: hy, width: 46, height: 46, rx: 8, fill: "#141b23", stroke: C.line }, g);
        heads.push(TX(g, hx + 23, hy + 18, "H" + (h + 1), { "font-size": 13, fill: C.dim, "text-anchor": "middle" }));
        pred.push(S("rect", {
          x: hx + 11, y: hy + 24, width: 24, height: 14, rx: 3,
          fill: CB5[h % NCB], opacity: 0
        }, g));
      }
      TX(g, 40, 345, "loss = Σ  cross-entropy(head h, its own targets),  equal weight per head — 16 independent softmaxes, not one 16×-large one",
        { "font-size": 14.5, fill: C.sub });
      TX(g, 40, 372, "toy: heads 1-4 shown predicting the five masked frames", { "font-size": 14, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.red, label: "masked frames" },
        { x: 480, c: C.blue, label: "independent heads" },
        { x: 780, c: C.teal, label: "head weights" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), n = Math.floor(e * MASKED.length);
          for (var k = 0; k < MASKED.length; k++) {
            rects[MASKED[k]].setAttribute("fill", k < n ? CB5[ZROW[MASKED[k]]] : C.red);
          }
          for (var a = 0; a < arrows.length; a++) arrows[a].setAttribute("opacity", clamp(e * 3, 0, 1) * 0.9);
          for (var h = 0; h < 16; h++) pred[h].setAttribute("opacity", h < MASKED.length && h < n + 1 ? 1 : 0);
          ctr.set([String(MASKED.length), "16", "equal"]);
        }
      };
    });

  /* ============ scene 3 — MOST: one encoder, five losses ============ */
  step("Scene 3: MOST fuses speech and text in one encoder with five losses.",
    "20k paired-only steps, then 100k with 28B sentences in 1140 languages — one model, both modalities",
    function (g) {
      /* audio stream */
      var ar = framesRow(g, 140, 20, 34, 60);
      for (var i = 0; i < NF; i++) ar[i].setAttribute("fill", CB5[ZROW[i]]);
      TX(g, 40, 128, "untranscribed speech (12.1M h)", { "font-size": 15, fill: C.teal, "font-weight": 700 });
      /* encoder box */
      S("rect", { x: 60, y: 205, width: 620, height: 62, rx: 10, fill: "#141b23", stroke: C.purple, "stroke-width": 2 }, g);
      TX(g, 370, 243, "one Conformer encoder (2B, 32 layers)", { "font-size": 18, fill: C.purple, "text-anchor": "middle", "font-weight": 700 });
      /* text stream */
      TX(g, 40, 300, "text sentences (28B, 1140 langs)", { "font-size": 15, fill: C.orange, "font-weight": 700 });
      var words = ["the", "quick", "brown", "fox", "jumps", "over", "lazy", "dogs"];
      for (var w = 0; w < words.length; w++) {
        var tw = words[w].length * 9 + 14;
        S("rect", { x: 60 + w * 92, y: 312, width: tw, height: 26, rx: 6, fill: "#141b23", stroke: C.orange }, g);
        TX(g, 60 + w * 92 + tw / 2, 330, words[w], { "font-size": 13, fill: C.orange, "text-anchor": "middle" });
      }
      TX(g, 700, 243, "→", { "font-size": 24, fill: C.dim });
      TX(g, 740, 236, "five losses,", { "font-size": 16, fill: C.sub });
      TX(g, 740, 260, "one checkpoint", { "font-size": 16, fill: C.sub });
      /* five loss chips, single row */
      var losses = ["BEST-RQ MLM", "ASR CTC", "modality match", "duration", "RNN-T text rec"];
      var lcols = [C.teal, C.blue, C.purple, C.orange, C.red];
      var chips = [];
      for (var L = 0; L < 5; L++) {
        var lx = 44 + L * 176;
        chips.push(S("rect", { x: lx, y: 358, width: 168, height: 34, rx: 8, fill: "#141b23", stroke: lcols[L], "stroke-width": 2, opacity: 0.25 }, g));
        TX(g, lx + 84, 380, losses[L], { "font-size": 14.5, fill: lcols[L], "text-anchor": "middle" });
      }
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "paired-only warm-up steps" },
        { x: 480, c: C.orange, label: "text sentences (B)" },
        { x: 780, c: C.purple, label: "languages with text" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), n = Math.floor(e * 5 + 0.001);
          for (var L = 0; L < 5; L++) chips[L].setAttribute("opacity", L < n ? 1 : 0.25);
          ctr.set([Math.round(20 * e) + "k", (28 * e).toFixed(1), String(Math.round(1140 * e))]);
        }
      };
    });

  /* ============ scene 4 — chunk-wise 8s attention ============ */
  step("Scene 4: chunk-wise attention caps the receptive field at 8 seconds.",
    "Chunking the attention state keeps long-form WER flat — en-US 16.2 → 12.5 (Table 7)",
    function (g) {
      /* left panel: global attention */
      TX(g, 60, 128, "global attention (naive)", { "font-size": 16, fill: C.red, "font-weight": 700 });
      S("line", { x1: 60, y1: 220, x2: 430, y2: 220, stroke: C.line, "stroke-width": 2 }, g);
      var gArcs = [];
      for (var a = 0; a < 6; a++) {
        var x1 = 70 + a * 20, x2 = 420 - a * 12;
        gArcs.push(S("path", {
          d: "M" + x1 + " 220 Q" + ((x1 + x2) / 2) + " " + (220 - (30 + a * 26)) + " " + x2 + " 220",
          fill: "none", stroke: C.red, "stroke-width": 1.5, opacity: 0
        }, g));
      }
      TX(g, 60, 258, "field grows with depth →", { "font-size": 14.5, fill: C.sub });
      TX(g, 60, 280, "long-form WER climbs past 60% (Fig. 7)", { "font-size": 14.5, fill: C.sub });
      /* right panel: chunk-wise */
      TX(g, 520, 128, "chunk-wise 8 s (USM)", { "font-size": 16, fill: C.teal, "font-weight": 700 });
      var cArcs = [], k;
      for (k = 0; k < 3; k++) {
        var cx = 520 + k * 130;
        S("rect", { x: cx, y: 150, width: 122, height: 70, rx: 8, fill: "none", stroke: C.teal, "stroke-dasharray": "4 4", opacity: 0.7 }, g);
        TX(g, cx + 61, 145, "8 s", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
        for (var a2 = 0; a2 < 3; a2++) {
          var y1 = cx + 14 + a2 * 12, y2 = cx + 108 - a2 * 12;
          cArcs.push(S("path", {
            d: "M" + y1 + " 220 Q" + ((y1 + y2) / 2) + " " + (220 - (16 + a2 * 14)) + " " + y2 + " 220",
            fill: "none", stroke: C.teal, "stroke-width": 1.5, opacity: 0
          }, g));
        }
      }
      TX(g, 520, 258, "attention never crosses a chunk;", { "font-size": 14.5, fill: C.sub });
      TX(g, 520, 280, "conv layers still carry context across it", { "font-size": 14.5, fill: C.sub });
      /* Table 7 mini-bars */
      TX(g, 60, 330, "0.6B ablation, WER (Table 7, lower is better):", { "font-size": 15, fill: C.dim });
      var rows = [["en-US", 16.2, 12.5], ["ru", 16.6, 14.7], ["ko", 26.2, 19.5], ["uk", 15.5, 15.3]];
      var bars = [];
      for (k = 0; k < rows.length; k++) {
        var ry = 348 + k * 22;
        TX(g, 60, ry + 12, rows[k][0], { "font-size": 13.5, fill: C.sub });
        bars.push(S("rect", { x: 130, y: ry, width: rows[k][1] * 9, height: 9, rx: 2, fill: C.grey }, g));
        bars.push(S("rect", { x: 130, y: ry + 10, width: rows[k][2] * 9, height: 9, rx: 2, fill: C.teal }, g));
      }
      legend(g, [{ c: C.grey, label: "LSA-128" }, { c: C.teal, label: "chunk-wise 8 s" }], 448);
      return {
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < gArcs.length; i++) gArcs[i].setAttribute("opacity", clamp(e * 2 - i * 0.12, 0, 1) * 0.8);
          for (var j = 0; j < cArcs.length; j++) cArcs[j].setAttribute("opacity", clamp(e * 2 - 0.5 - j * 0.06, 0, 1) * 0.9);
          var grow = ease(clamp(t * 1.5 - 0.4, 0, 1));
          for (var b = 0; b < bars.length; b++) {
            var target = parseFloat(bars[b].getAttribute("data-w") || bars[b].getAttribute("width"));
            if (!bars[b].getAttribute("data-w")) bars[b].setAttribute("data-w", bars[b].getAttribute("width"));
            bars[b].setAttribute("width", target * grow);
          }
        }
      };
    });

  /* ============ scene 5 — pseudo-label fine-tuning on YT-SUP+ ============ */
  step("Scene 5: fine-tune on curated speech plus 100k h of pseudo-labels.",
    "600M CTC teacher transcribes en-US audio; filtered clips join the 90k h supervised set",
    function (g) {
      TX(g, 40, 125, "unlabelled en-US audio", { "font-size": 15, fill: C.sub });
      var clips = [], stamps = [];
      for (var i = 0; i < 7; i++) {
        var cx = 60 + i * 122;
        clips.push(S("rect", { x: cx, y: 140, width: 104, height: 44, rx: 8, fill: "#141b23", stroke: C.grey }, g));
        S("path", {
          d: "M" + (cx + 12) + " 162 l6 -10 l6 20 l6 -16 l6 12 l6 -8 l6 6 l6 -4 l6 4 l6 -10 l6 14 l6 -6",
          fill: "none", stroke: C.dim, "stroke-width": 1.4
        }, g);
        stamps.push(TX(g, cx + 52, 210, "✓ pseudo-text", { "font-size": 12.5, fill: C.blue, "text-anchor": "middle", opacity: 0 }));
      }
      /* teacher box */
      S("rect", { x: 280, y: 244, width: 400, height: 52, rx: 10, fill: "#141b23", stroke: C.blue, "stroke-width": 2 }, g);
      TX(g, 480, 276, "600M CTC teacher → pseudo-transcripts", { "font-size": 16, fill: C.blue, "text-anchor": "middle", "font-weight": 700 });
      /* pool bars */
      TX(g, 60, 340, "fine-tune pool:", { "font-size": 15, fill: C.dim });
      var sup = S("rect", { x: 200, y: 326, width: 0, height: 22, rx: 4, fill: C.teal }, g);
      var pse = S("rect", { x: 200, y: 356, width: 0, height: 22, rx: 4, fill: C.blue }, g);
      var supTx = TX(g, 210, 342, "", { "font-size": 14, fill: "#04231c", "font-weight": 700 });
      var pseTx = TX(g, 210, 372, "", { "font-size": 14, fill: "#04231c", "font-weight": 700 });
      TX(g, 60, 400, "filters: keep 5-15 s clips, drop repeats by word count", { "font-size": 14.5, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "supervised h (YT-SUP+, 75 langs)" },
        { x: 480, c: C.blue, label: "pseudo-labelled h (en-US)" },
        { x: 780, c: C.orange, label: "clip length window" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < stamps.length; i++) {
            stamps[i].setAttribute("opacity", clamp(e * 8 - i, 0, 1));
          }
          var wSup = 90 / 190 * 560 * e, wPse = 100 / 190 * 560 * e;
          sup.setAttribute("width", wSup); pse.setAttribute("width", wPse);
          supTx.textContent = wSup > 120 ? "90k h" : "";
          pseTx.textContent = wPse > 120 ? "100k h" : "";
          ctr.set([Math.round(90 * e) + "k", Math.round(100 * e) + "k", "5-15 s"]);
        }
      };
    });

  /* ============ scene 6 — headline: Table 3, YouTube en-US WER ============ */
  step("Scene 6: USM beats Whisper on YouTube captioning — with 4× less supervision.",
    "Table 3, YouTube en-US WER: 90k h of labels beats Whisper's 400k+ h — <30% WER on 73 languages",
    function (g) {
      TX(g, 60, 128, "YouTube captioning, en-US — WER % (lower is better)", { "font-size": 18, fill: C.ink, "font-weight": 800 });
      var rows = [
        ["Whisper (longform)", 17.7, C.grey],
        ["BigSSL", 14.8, C.grey],
        ["USM-CTC", 13.7, C.blue],
        ["USM", 13.2, C.blue],
        ["USM-M (adapter)", 12.5, C.teal]
      ];
      var bars = [], vals = [], k;
      for (k = 0; k < rows.length; k++) {
        var ry = 160 + k * 44;
        TX(g, 60, ry + 18, rows[k][0], { "font-size": 15.5, fill: C.sub });
        bars.push(S("rect", { x: 290, y: ry, width: 0, height: 26, rx: 5, fill: rows[k][2] }, g));
        vals.push(TX(g, 300, ry + 18, "", { "font-size": 15, fill: C.ink, "font-weight": 700 }));
      }
      S("line", { x1: 290, y1: 150, x2: 290, y2: 385, stroke: C.line, "stroke-width": 1 }, g);
      TX(g, 290, 405, "0", { "font-size": 13, fill: C.dim });
      TX(g, 290 + 20 * 26, 405, "20%", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      var cards = [
        { x: 60, c: C.teal, big: "<30%", lab: "WER on 73 languages" },
        { x: 370, c: C.blue, big: "90k h", lab: "labelled vs Whisper's 400k+" },
        { x: 680, c: C.purple, big: "2B", lab: "Conformer, 100+ langs" }
      ];
      for (k = 0; k < cards.length; k++) {
        var cd = cards[k];
        S("rect", { x: cd.x, y: 300, width: 280, height: 0, rx: 0 }, g); /* spacer no-op */
        TX(g, cd.x + 140, 442, cd.big, { "font-size": 30, "font-weight": 800, fill: cd.c, "text-anchor": "middle" });
        TX(g, cd.x + 140, 466, cd.lab, { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      }
      return {
        update: function (t) {
          var e = ease(t);
          for (var k = 0; k < rows.length; k++) {
            var w = rows[k][1] * 26 * e;
            bars[k].setAttribute("width", w);
            vals[k].textContent = (rows[k][1] * e).toFixed(1);
            vals[k].setAttribute("x", 290 + w + 10);
          }
        }
      };
    });

  /* ============ mount ============ */
  var DUR = 2800, HOLD = 500; /* ms per step, pause between steps */

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "How Google's USM learns from 12M hours of video", { "font-size": 32, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Free labels from a frozen codebook, five losses in one encoder, 8-second attention — then 90k hours finish the job.",
      { "font-size": 16, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 15, fill: C.dim });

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