/* s2s-asr-icassp2018 — animated paper explainer (Chiu et al., ICASSP 2018).
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/rlhf-preferences-neurips2017.js.
 * Usage: <script src="assets/anim/s2s-asr-icassp2018.js"></script>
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
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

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
      var dy = defs[i].dy || 0;
      bigs.push(TX(parent, defs[i].x, 442 + dy, "", {
        "font-size": 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468 + dy, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; },
      hide: function (v) { for (var i = 0; i < bigs.length; i++) bigs[i].setAttribute("opacity", v); }
    };
  }
  /* line + manual arrowhead (no marker defs) */
  function arrow(g, x1, y1, x2, y2, col, w) {
    col = col || C.sub;
    var gp = S("g", {}, g);
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": w || 2 }, gp);
    var a = Math.atan2(y2 - y1, x2 - x1), L = 9, W2 = 4.5;
    var bx = x2 - L * Math.cos(a), by = y2 - L * Math.sin(a);
    var p1x = bx - W2 * Math.sin(a), p1y = by + W2 * Math.cos(a);
    var p2x = bx + W2 * Math.sin(a), p2y = by - W2 * Math.cos(a);
    S("polygon", { points: x2 + "," + y2 + " " + p1x + "," + p1y + " " + p2x + "," + p2y, fill: col }, gp);
    return gp;
  }
  function box(g, x, y, w, h, title, sub, col) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: "#131a22", stroke: col || C.line, "stroke-width": 1.5 }, g);
    TX(g, x + w / 2, y + (sub ? 27 : 38), title, { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    if (sub) TX(g, x + w / 2, y + 48, sub, { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ============ scene 1 — five components vs one network ============ */
  step("The conventional stack trains separate components against different objectives; LAS replaces the whole first pass with one attention-based encoder-decoder.",
    "conventional AM + PM + LM 7.2 GB \u2192 LAS 0.4 GB, one model instead of separate components",
    function (g) {
      TX(g, 40, 126, "Before: components. After: one network.", { "font-size": 22, "font-weight": 800, fill: C.ink });
      box(g, 40, 148, 195, 60, "Acoustic model", "DNN over phone states");
      box(g, 255, 148, 195, 60, "Pronunciation dict.", "grapheme \u2192 phoneme");
      box(g, 470, 148, 195, 60, "Pronunciation model", "lexicon + LM blend");
      box(g, 685, 148, 195, 60, "Language model", "rescores n-best lists");
      arrow(g, 235, 178, 253, 178, C.sub, 2);
      arrow(g, 450, 178, 468, 178, C.sub, 2);
      arrow(g, 665, 178, 683, 178, C.sub, 2);
      TX(g, 40, 238, "\u22487.2 GB of AM, PM and LM models, each optimized for a different objective", { "font-size": 15, fill: C.red });
      TX(g, 40, 274, "LAS: one attention encoder-decoder", { "font-size": 22, "font-weight": 800, fill: C.ink });
      box(g, 40, 290, 180, 60, "Encoder", "5-layer LSTM, 1,400 units");
      box(g, 260, 290, 180, 60, "Attention", "4 heads, additive");
      box(g, 480, 290, 180, 60, "Decoder", "2-layer LSTM speller");
      box(g, 700, 290, 220, 60, "Second pass", "external 5-gram LM", C.teal);
      arrow(g, 220, 320, 258, 320, C.teal, 2);
      arrow(g, 440, 320, 478, 320, C.teal, 2);
      arrow(g, 660, 320, 698, 320, C.teal, 2);
      TX(g, 40, 384, "0.4 GB first pass \u2014 18x smaller than the conventional stack", { "font-size": 15, fill: C.teal });
      TX(g, 40, 434, "Nothing inside the LAS box is exotic \u2014 LSTM encoder, additive attention, LSTM decoder.", { "font-size": 15 });
      TX(g, 40, 456, "The paper's job is proving this single model beats a production stack at 12,500-hour scale.", { "font-size": 15 });
      var d1 = S("circle", { r: 4, fill: C.teal }, g);
      var d2 = S("circle", { r: 4, fill: C.teal }, g);
      return {
        update: function (t) {
          var u = (t * 1.4) % 1;
          d1.setAttribute("cx", lerp(45, 655, u)); d1.setAttribute("cy", 320);
          d2.setAttribute("cx", lerp(655, 895, u)); d2.setAttribute("cy", 320);
        }
      };
    });

  /* ============ scene 2 — graphemes vs word-pieces ============ */
  step("Grapheme output emits one label per character; word-pieces keep frequent words whole, so the decoder makes far fewer autoregressive decisions.",
    "shorter output sequences = fewer autoregressive decisions = fewer chances to drift",
    function (g) {
      TX(g, 40, 126, "Output units: spell fewer, bigger tokens", { "font-size": 22, "font-weight": 800, fill: C.ink });
      TX(g, 40, 168, "Graphemes \u2014 \u201chow are you\u201d becomes 11 labels:", { "font-size": 16, "font-weight": 700, fill: C.sub });
      var gl = ["h", "o", "w", "_", "a", "r", "e", "_", "y", "o", "u"];
      var gt = [], i;
      for (i = 0; i < gl.length; i++) {
        var tg = S("g", { opacity: 0 }, g);
        S("rect", { x: 40 + i * 42, y: 182, width: 38, height: 36, rx: 7, fill: "#131a22", stroke: C.grey, "stroke-width": 1.5 }, tg);
        TX(tg, 40 + i * 42 + 19, 206, gl[i], { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        gt.push(tg);
      }
      TX(g, 560, 206, "11 decisions \u2014 each one can drift", { "font-size": 15, fill: C.red });
      TX(g, 40, 278, "Word-pieces \u2014 frequent words stay whole:", { "font-size": 16, "font-weight": 700, fill: C.sub });
      var wl = ["how", "are", "you"], wt = [];
      for (i = 0; i < wl.length; i++) {
        var tw = S("g", { opacity: 0 }, g);
        S("rect", { x: 40 + i * 76, y: 292, width: 68, height: 40, rx: 8, fill: "#131a22", stroke: C.teal, "stroke-width": 1.5 }, tw);
        TX(tw, 40 + i * 76 + 34, 318, wl[i], { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        wt.push(tw);
      }
      TX(g, 300, 318, "3 decisions", { "font-size": 15, fill: C.teal });
      var big = TX(g, 620, 300, "", { "font-size": 30, "font-weight": 800, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      TX(g, 620, 330, "WER, Table 1 (E1\u2192E2)", { "font-size": 14, "text-anchor": "middle", fill: C.dim, opacity: 0 }).setAttribute("data-x", "1");
      TX(g, 40, 434, "Every extra label is another autoregressive decision the model can get wrong.", { "font-size": 15 });
      TX(g, 40, 456, "Table 1: grapheme baseline 9.2% \u2192 word-piece output 9.0% WER.", { "font-size": 15 });
      return {
        update: function (t) {
          for (var i = 0; i < gt.length; i++) gt[i].setAttribute("opacity", clamp((t - i * 0.035) / 0.03, 0, 1));
          for (var j = 0; j < wt.length; j++) wt[j].setAttribute("opacity", clamp((t - 0.5 - j * 0.06) / 0.04, 0, 1));
          var on = clamp((t - 0.75) / 0.08, 0, 1);
          big.setAttribute("opacity", on);
          big.textContent = "9.2% \u2192 9.0%";
        }
      };
    });
  /* ============ scene 3 — multi-head attention ============ */
  step("Each head proposes its own alignment over the same log-Mel frames; averaging four heads stabilizes the attention and cuts WER.",
    "4 attention heads, one averaged alignment \u2014 11.1% relative WER gain (Table 1)",
    function (g) {
      TX(g, 40, 126, "Multi-head attention: 4 alignments, averaged", { "font-size": 22, "font-weight": 800, fill: C.ink });
      var i, h;
      for (i = 0; i < 10; i++) {
        S("rect", { x: 40, y: 140 + i * 24, width: 28, height: 18, rx: 3, fill: "#131a22", stroke: C.grey, "stroke-width": 1 }, g);
      }
      var focus = [];
      for (h = 0; h < 4; h++) {
        focus.push(S("rect", { x: 40, y: 140, width: 28, height: 18, rx: 3, fill: "none", stroke: C.teal, "stroke-width": 1.5 }, g));
      }
      for (h = 0; h < 4; h++) {
        box(g, 280, 150 + h * 50, 140, 40, "Head " + (h + 1), null, h % 2 ? C.blue : C.teal);
        for (i = 0; i < 10; i++) {
          S("line", { x1: 68, y1: 149 + i * 24, x2: 280, y2: 170 + h * 50, stroke: C.line, "stroke-width": 1, opacity: 0.35 }, g);
        }
      }
      box(g, 545, 205, 200, 50, "averaged alignment", "context vector");
      for (h = 0; h < 4; h++) arrow(g, 420, 170 + h * 50, 543, 225 + h * 4, C.sub, 1.5);
      box(g, 560, 310, 170, 50, "decoder emits", "word-piece token", C.teal);
      arrow(g, 645, 255, 645, 308, C.sub, 2);
      TX(g, 40, 434, "One head can misalign; four heads see the frames differently and average out each other's mistakes.", { "font-size": 15 });
      TX(g, 40, 456, "Table 1: adding multi-head attention takes WER from 9.0% to 8.0%.", { "font-size": 15 });
      return {
        update: function (t) {
          for (var h2 = 0; h2 < 4; h2++) {
            var u = (t * 2.2 + h2 * 0.27) % 1;
            focus[h2].setAttribute("y", 140 + u * 216);
          }
        }
      };
    });

  /* ============ scene 4 — training recipe chips + counter ============ */
  step("The recipe is an ordered ablation: each trick switches on one at a time over the same architecture, and its isolated WER contribution is visible.",
    "8.0% \u2192 5.8%: sync replicas, scheduled sampling, label smoothing, MWER fine-tune",
    function (g) {
      TX(g, 40, 126, "The training recipe, one trick at a time", { "font-size": 22, "font-weight": 800, fill: C.ink });
      var chips = [
        ["Synchronous replicas", "7.7%"],
        ["Scheduled sampling  \u2192 ramp 0\u21920.4", "7.1%"],
        ["Label smoothing", "6.7%"],
        ["MWER fine-tune on N-best", "5.8%"]
      ];
      var rows = [], i;
      for (i = 0; i < 4; i++) {
        var rg = S("g", {}, g);
        var rr = S("rect", { x: 40, y: 148 + i * 62, width: 460, height: 52, rx: 9, fill: "#131a22", stroke: C.line, "stroke-width": 1.5 }, rg);
        TX(rg, 60, 181 + i * 62, chips[i][0], { "font-size": 16, "font-weight": 700, fill: C.ink });
        TX(rg, 480, 182 + i * 62, chips[i][1], { "font-size": 18, "font-weight": 800, fill: C.blue, "text-anchor": "end" });
        rows.push({ rg: rg, rr: rr });
      }
      /* scheduled-sampling ramp panel */
      S("line", { x1: 600, y1: 320, x2: 880, y2: 320, stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: 600, y1: 140, x2: 600, y2: 320, stroke: C.line, "stroke-width": 1.5 }, g);
      var ramp = S("line", { x1: 600, y1: 320, x2: 600, y2: 320, stroke: C.orange, "stroke-width": 2.5 }, g);
      TX(g, 600, 128, "P(feed own prediction)", { "font-size": 13, fill: C.dim });
      TX(g, 588, 164, "0.4", { "font-size": 13, fill: C.dim, "text-anchor": "end" });
      S("line", { x1: 600, y1: 160, x2: 880, y2: 160, stroke: C.line, "stroke-width": 1, "stroke-dasharray": "4 4" }, g);
      TX(g, 880, 342, "steps: 100K sync \u00b7 1M async", { "font-size": 13, fill: C.dim, "text-anchor": "end" });
      var ctr = makeCounters(g, [{ x: 740, dy: -58, c: C.teal, label: "voice-search WER after each trick" }]);
      TX(g, 40, 434, "Start at 8.0% (Table 1). Each chip is switched on over the same architecture before the next is added.", { "font-size": 15 });
      TX(g, 40, 456, "Scheduled sampling closes the train/inference gap: the decoder learns to recover from its own past errors.", { "font-size": 15 });
      return {
        update: function (t) {
          var act = Math.min(3, Math.floor(t * 4.2));
          for (var i = 0; i < 4; i++) {
            var on = i <= act ? 1 : 0.25;
            rows[i].rg.setAttribute("opacity", on);
            rows[i].rr.setAttribute("stroke", i === act ? C.teal : C.line);
          }
          var p = clamp(t * 1.6, 0, 1);
          ramp.setAttribute("x2", lerp(600, 840, p));
          ramp.setAttribute("y2", lerp(320, 160, p));
          var wer = t < 0.22 ? 8.0 : t < 0.42 ? 7.7 : t < 0.62 ? 7.1 : t < 0.82 ? 6.7 : 5.8;
          ctr.set([wer.toFixed(1) + "%"]);
          ctr.hide(t < 0.02 ? 0 : 1);
        }
      };
    });

  /* ============ scene 5 — the full WER waterfall ============ */
  step("Every improvement measured: structure changes in Table 1, the training recipe in Table 2, LM rescoring on top in Table 3.",
    "Tables 1\u20133: 9.2% \u2192 8.0% structure, \u2192 5.8% recipe, \u2192 5.6% with LM rescoring",
    function (g) {
      TX(g, 40, 126, "From 9.2% to 5.6% \u2014 every step measured", { "font-size": 22, "font-weight": 800, fill: C.ink });
      var vals = [9.2, 9.0, 8.0, 7.7, 7.1, 6.7, 5.8, 5.6];
      var labs = ["graphemes", "word-pieces", "multi-head", "sync reps", "sched. samp.", "label sm.", "MWER", "LM resc."];
      var cols = [C.orange, C.orange, C.orange, C.blue, C.blue, C.blue, C.blue, C.teal];
      var bars = [], tops = [], vts = [], i;
      for (i = 0; i < 8; i++) {
        var top = 400 - (vals[i] - 4.5) * 45;
        tops.push(top);
        bars.push(S("rect", { x: 60 + i * 105, y: 400, width: 64, height: 0, rx: 4, fill: cols[i], opacity: 0.9 }, g));
        vts.push(TX(g, 60 + i * 105 + 32, top - 10, vals[i].toFixed(1) + "%", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
        TX(g, 60 + i * 105 + 32, 424, labs[i], { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      }
      legend(g, [
        { c: C.orange, label: "structure (Table 1)" },
        { c: C.blue, label: "training recipe (Table 2)" },
        { c: C.teal, label: "LM rescoring (Table 3)" }
      ], 466);
      return {
        update: function (t) {
          for (var i = 0; i < 8; i++) {
            var gr = ease(clamp(t * 8.5 - i, 0, 1));
            var top = tops[i];
            bars[i].setAttribute("y", 400 - gr * (400 - top));
            bars[i].setAttribute("height", gr * (400 - top));
            vts[i].setAttribute("opacity", gr);
          }
        }
      };
    });

  /* ============ scene 6 — headline: LAS vs conventional ============ */
  step("The end-to-end bet pays off at production scale: better WER on both tasks with a first pass 18x smaller.",
    "Table 5: LAS wins WER and shrinks the first pass \u2014 0.4 GB vs 7.2 GB",
    function (g) {
      TX(g, 40, 126, "LAS vs the deployed conventional system", { "font-size": 22, "font-weight": 800, fill: C.ink });
      var rows = [
        ["Voice search WER (%)", 5.6, "5.6%", 6.7, "6.7%"],
        ["Dictation WER (%)", 4.1, "4.1%", 5.0, "5.0%"],
        ["First-pass size (GB)", 0.4, "0.4", 7.2, "7.2"]
      ];
      var bars = [], vts = [], i;
      for (i = 0; i < 3; i++) {
        var y0 = 148 + i * 98;
        TX(g, 40, y0 + 20, rows[i][0], { "font-size": 15, "font-weight": 700, fill: C.ink });
        bars.push(S("rect", { x: 260, y: y0, width: 0, height: 24, rx: 5, fill: C.teal }, g));
        vts.push(TX(g, 260, y0 + 17, rows[i][2], { "font-size": 14, "font-weight": 700, fill: C.teal, opacity: 0 }));
        bars.push(S("rect", { x: 260, y: y0 + 32, width: 0, height: 24, rx: 5, fill: C.grey }, g));
        vts.push(TX(g, 260, y0 + 49, rows[i][4], { "font-size": 14, fill: C.sub, opacity: 0 }));
      }
      var badge = TX(g, 700, 190, "LAS wins all three", { "font-size": 19, "font-weight": 800, fill: C.teal, opacity: 0 });
      TX(g, 40, 434, "Same recipe, smaller model, better WER \u2014 measured on ~14.8K voice-search and 15.7K dictation utterances.", { "font-size": 15 });
      TX(g, 40, 456, "Table 5: a 0.4 GB network replaces the 7.2 GB multi-component stack.", { "font-size": 15 });
      return {
        update: function (t) {
          for (var i = 0; i < 3; i++) {
            var p = ease(clamp(t * 2.2 - i * 0.35, 0, 1));
            var l1 = rows[i][1] * 40, l2 = rows[i][3] * 40;
            bars[i * 2].setAttribute("width", p * l1);
            bars[i * 2 + 1].setAttribute("width", p * l2);
            vts[i * 2].setAttribute("opacity", p);
            vts[i * 2].setAttribute("x", 260 + p * l1 + 8);
            vts[i * 2 + 1].setAttribute("opacity", p);
            vts[i * 2 + 1].setAttribute("x", 260 + p * l2 + 8);
          }
          badge.setAttribute("opacity", clamp((t - 0.82) / 0.1, 0, 1));
        }
      };
    });

  var DUR = 2600, HOLD = 500;

  /* ---------- mount ---------- */
  function mount(el) {
    var root = document.createElement("div");
    root.setAttribute("style", "background:" + C.bg + ";border-radius:14px;overflow:hidden;");
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "From 9.2% to 5.6%: the LAS recipe at scale", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "End-to-end attention ASR: word-piece spelling, 4-head attention, and the recipe that won.", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var groups = [], apis = [], i;
    for (i = 0; i < STEPS.length; i++) {
      var g = S("g", { display: "none" }, svg);
      groups.push(g);
      apis.push(STEPS[i].build(g));
    }

    var ctl = document.createElement("div");
    ctl.setAttribute("style", "display:flex;align-items:center;gap:10px;padding:10px 16px;background:#0b0f14;font:14px system-ui;color:" + C.sub + ";");
    root.appendChild(ctl);
    function btn(label) {
      var b = document.createElement("button");
      b.textContent = label;
      b.setAttribute("style", "background:#131a22;color:" + C.ink + ";border:1px solid " + C.line + ";border-radius:8px;padding:6px 14px;cursor:pointer;font:inherit;");
      ctl.appendChild(b);
      return b;
    }
    var bPrev = btn("\u2190 Prev"), bPlay = btn("Play"), bNext = btn("Next \u2192");
    var capDiv = document.createElement("div");
    capDiv.setAttribute("style", "padding:2px 16px 12px;background:#0b0f14;font:13px system-ui;color:" + C.sub + ";line-height:1.45;");
    root.appendChild(capDiv);
    var indTx = TX(svg, 920, 522, "", { "font-size": 14, fill: C.dim, "text-anchor": "end" });

    var state = { idx: 0, t: 0, playing: true, last: null, raf: null };
    var qs = /(?:\?|&)step=(\d+)/.exec(location.search || "");
    if (qs) { state.idx = clamp(parseInt(qs[1], 10) - 1, 0, STEPS.length - 1); state.t = 1; state.playing = false; }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { state.t = 1; state.playing = false; }

    function render() {
      for (var i = 0; i < groups.length; i++) groups[i].setAttribute("display", i === state.idx ? "inline" : "none");
      apis[state.idx].update(clamp(state.t, 0, 1));
      footerTx.textContent = STEPS[state.idx].footer;
      capDiv.textContent = STEPS[state.idx].caption;
      indTx.textContent = (state.idx + 1) + " / " + STEPS.length;
      bPlay.textContent = state.playing ? "Pause" : "Play";
    }
    function tick(ts) {
      if (state.last == null) state.last = ts;
      var dt = ts - state.last;
      state.last = ts;
      if (state.playing) {
        state.t += dt / DUR;
        if (state.t >= 1 + HOLD / DUR) { state.t = 0; state.idx = (state.idx + 1) % STEPS.length; }
      }
      render();
      state.raf = requestAnimationFrame(tick);
    }
    bPrev.onclick = function () { state.idx = (state.idx - 1 + STEPS.length) % STEPS.length; state.t = 0; state.playing = false; render(); };
    bNext.onclick = function () { state.idx = (state.idx + 1) % STEPS.length; state.t = 0; state.playing = false; render(); };
    bPlay.onclick = function () { state.playing = !state.playing; if (state.playing && state.t >= 1 + HOLD / DUR) state.t = 0; state.last = null; render(); };
    render();
    state.raf = requestAnimationFrame(tick);
    el.appendChild(root);
    return root;
  }

  window.PaperAnim = { mount: mount };
})();
