/* speechllm-xl-icassp2025 — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/speechllm-xl-icassp2025.js.js"></script>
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

  /* ============ scene 1 — fixed 1.28 s chunks ============ */
  step("A streaming encoder cuts audio into fixed 1.28 s chunks with 240 ms of lookahead.",
    "fixed chunks cap latency and make per-chunk work constant (80 log-mel channels, 25 ms window / 10 ms shift)",
    function (g) {
      var i, rnd = mulberry32(7);
      var wv = [], xs = 60, k = 0;
      for (i = 60; i <= 900; i += 6) {
        var a = (0.3 + 0.7 * rnd()) * 44 * (0.55 + 0.45 * Math.sin(i / 38));
        wv.push(S("line", { x1: i, y1: 200 - a, x2: i, y2: 200 + a, stroke: C.blue, "stroke-width": 3, opacity: 0 }, g));
        k++;
      }
      var cuts = [], la = [], br = [];
      var xb = [418.4, 778.4], x0 = [60, 418.4, 778.4];
      for (i = 0; i < 3; i++) la.push(S("rect", { x: x0[i], y: 132, width: 67, height: 136, fill: C.teal, opacity: 0 }, g));
      TX(g, 135, 122, "teal = 240 ms lookahead (real)", { "font-size": 14, fill: C.teal, opacity: 0 });
      var laT = g.lastChild;
      for (i = 0; i < 2; i++) cuts.push(S("line", { x1: xb[i], y1: 128, x2: xb[i], y2: 268, stroke: C.orange, "stroke-width": 2.5, opacity: 0 }, g));
      var spans = [[60, 418.4], [418.4, 778.4], [778.4, 900]];
      var names = ["chunk 1 · 1.28 s", "chunk 2 · 1.28 s", "chunk 3 · 0.44 s"];
      for (i = 0; i < 3; i++) {
        br.push(S("path", { d: "M" + spans[i][0] + " 282 L" + spans[i][0] + " 290 L" + spans[i][1] + " 290 L" + spans[i][1] + " 282", fill: "none", stroke: C.sub, "stroke-width": 1.6, opacity: 0 }, g));
        br.push(TX(g, (spans[i][0] + spans[i][1]) / 2, 314, names[i], { "font-size": 15, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      }
      var note = TX(g, 60, 352, "(toy 3 s utterance; the 1.28 s chunk length is real)", { "font-size": 14, fill: C.dim, opacity: 0 });
      var cnt = makeCounters(g, [
        { x: 200, c: C.teal, label: "chunk length (s)" },
        { x: 480, c: C.blue, label: "lookahead (ms)" },
        { x: 760, c: C.orange, label: "chunks for 3 s (toy)" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < wv.length; i++) wv[i].setAttribute("opacity", clamp(t * 2.2 - i / wv.length * 0.7, 0, 1));
          for (i = 0; i < 3; i++) la[i].setAttribute("opacity", clamp((t - 0.45) / 0.12, 0, 1) * 0.13);
          laT.setAttribute("opacity", clamp((t - 0.5) / 0.15, 0, 1));
          for (i = 0; i < 2; i++) cuts[i].setAttribute("opacity", clamp((t - 0.6) / 0.12, 0, 1));
          for (i = 0; i < br.length; i++) br[i].setAttribute("opacity", clamp((t - 0.7) / 0.15, 0, 1));
          note.setAttribute("opacity", clamp((t - 0.8) / 0.15, 0, 1));
          cnt.set(t > 0.8 ? ["1.28", "240", "3"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 2 — CTC forced alignment cuts the transcript ============ */
  step("In training, CTC forced alignment gives every token an end time, so the transcript is cut per chunk.",
    "training loss = cross-entropy + 0.5 x CTC aux (Adam, tri-stage LR schedule)",
    function (g) {
      var i, toks = ["the", "cat", "sat", "on", "the", "mat"];
      var chips = [], ticks = [], cuts = [], x = 60;
      S("line", { x1: 60, y1: 186, x2: 370, y2: 186, stroke: C.line, "stroke-width": 1.5 }, g);
      for (i = 0; i < toks.length; i++) {
        var w = toks[i].length * 9 + 16;
        chips.push(S("rect", { x: x, y: 142, width: w, height: 30, rx: 6, fill: "rgba(90,167,240,0.12)", stroke: C.blue, "stroke-width": 1.4, opacity: 0 }, g));
        chips.push(TX(g, x + w / 2, 162, toks[i], { "font-size": 15, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
        ticks.push(S("line", { x1: x + w, y1: 178, x2: x + w, y2: 196, stroke: C.blue, "stroke-width": 2, opacity: 0 }, g));
        if (i === 2 || i === 4) {
          var cx2 = x + w + 5;
          cuts.push(S("line", { x1: cx2, y1: 132, x2: cx2, y2: 206, stroke: C.red, "stroke-width": 2, "stroke-dasharray": "5 4", opacity: 0 }, g));
          cuts.push(TX(g, cx2, 226, "cut @ " + (i === 2 ? "1.28" : "2.56") + " s", { "font-size": 14, fill: C.red, "text-anchor": "middle", opacity: 0 }));
        }
        x += w + 10;
      }
      TX(g, 60, 122, "aligned tokens (toy words); ticks = CTC end times", { "font-size": 14, fill: C.dim });
      /* target string with EOS appended */
      var seq = ["the", "cat", "sat", "EOS", "on", "the", "EOS", "mat", "EOS"], tx = 60, tg = [];
      for (i = 0; i < seq.length; i++) {
        var w = seq[i] === "EOS" ? 46 : seq[i].length * 9 + 16;
        tg.push(S("rect", { x: tx, y: 268, width: w, height: 30, rx: 6, fill: seq[i] === "EOS" ? "rgba(245,166,35,0.16)" : "rgba(45,212,167,0.10)", stroke: seq[i] === "EOS" ? C.orange : C.teal, "stroke-width": 1.4, opacity: 0 }, g));
        tg.push(TX(g, tx + w / 2, 288, seq[i], { "font-size": 15, fill: seq[i] === "EOS" ? C.orange : C.ink, "text-anchor": "middle", opacity: 0 }));
        tx += w + 8;
      }
      TX(g, 60, 250, "training target:", { "font-size": 14, fill: C.dim });
      var note = TX(g, 60, 340, "(toy words; chunk boundaries 1.28 s / 2.56 s are the real scheme)", { "font-size": 14, fill: C.dim, opacity: 0 });
      var cnt = makeCounters(g, [
        { x: 200, c: C.blue, label: "tokens aligned (toy)" },
        { x: 480, c: C.orange, label: "EOS appended (toy)" },
        { x: 760, c: C.purple, label: "CTC aux weight" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < chips.length; i++) chips[i].setAttribute("opacity", clamp((t - i * 0.05) / 0.12, 0, 1));
          for (i = 0; i < ticks.length; i++) ticks[i].setAttribute("opacity", clamp((t - 0.1 - i * 0.05) / 0.12, 0, 1));
          for (i = 0; i < cuts.length; i++) cuts[i].setAttribute("opacity", clamp((t - 0.4) / 0.12, 0, 1));
          for (i = 0; i < tg.length; i++) tg[i].setAttribute("opacity", clamp((t - 0.5 - i * 0.02) / 0.1, 0, 1));
          note.setAttribute("opacity", clamp((t - 0.85) / 0.15, 0, 1));
          cnt.set(t > 0.85 ? ["6", "3", "0.5"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 3 — generate chunk by chunk until EOS ============ */
  step("At inference the LLM reads one chunk embedding and emits its text until it predicts EOS.",
    "Emformer encoder 107 M (20 layers, dim 512) + Llama2-derived decoder 92 M; output starts before the utterance ends",
    function (g) {
      var i, rows = [
        { y: 128, emb: "emb 1", toks: ["the", "cat", "sat"] },
        { y: 208, emb: "emb 2", toks: ["on", "the"] },
        { y: 288, emb: "emb 3", toks: ["mat"] }
      ], anim = [], k = 0;
      for (i = 0; i < 3; i++) {
        var y = rows[i].y;
        anim.push(TX(g, 60, y - 8, "chunk " + (i + 1), { "font-size": 14, fill: C.dim, opacity: 0 }));
        anim.push(S("rect", { x: 60, y: y, width: 84, height: 42, rx: 8, fill: "rgba(45,212,167,0.10)", stroke: C.teal, "stroke-width": 1.6, opacity: 0 }, g));
        anim.push(TX(g, 102, y + 26, rows[i].emb, { "font-size": 15, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
        anim.push(S("line", { x1: 144, y1: y + 21, x2: 196, y2: y + 21, stroke: C.sub, "stroke-width": 1.6, "marker-end": "", opacity: 0 }, g));
        anim.push(S("path", { d: "M196 " + (y + 15) + " L206 " + (y + 21) + " L196 " + (y + 27) + " z", fill: C.sub, opacity: 0 }, g));
        anim.push(S("rect", { x: 210, y: y, width: 104, height: 42, rx: 8, fill: "rgba(90,167,240,0.10)", stroke: C.blue, "stroke-width": 1.6, opacity: 0 }, g));
        anim.push(TX(g, 262, y + 26, "LLM 92 M", { "font-size": 15, fill: C.blue, "text-anchor": "middle", opacity: 0 }));
        anim.push(S("line", { x1: 314, y1: y + 21, x2: 356, y2: y + 21, stroke: C.sub, "stroke-width": 1.6, opacity: 0 }, g));
        anim.push(S("path", { d: "M356 " + (y + 15) + " L366 " + (y + 21) + " L356 " + (y + 27) + " z", fill: C.sub, opacity: 0 }, g));
        var cx = 372, j;
        for (j = 0; j < rows[i].toks.length; j++) {
          var w = rows[i].toks[j].length * 9 + 16;
          anim.push(S("rect", { x: cx, y: y + 3, width: w, height: 36, rx: 6, fill: "rgba(238,243,248,0.06)", stroke: C.line, "stroke-width": 1.3, opacity: 0 }, g));
          anim.push(TX(g, cx + w / 2, y + 26, rows[i].toks[j], { "font-size": 15, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
          cx += w + 8; k++;
        }
        anim.push(S("rect", { x: cx + 6, y: y + 3, width: 46, height: 36, rx: 6, fill: "rgba(245,166,35,0.16)", stroke: C.orange, "stroke-width": 1.6, opacity: 0 }, g));
        anim.push(TX(g, cx + 29, y + 26, "EOS", { "font-size": 15, fill: C.orange, "text-anchor": "middle", opacity: 0 }));
        k++;
      }
      TX(g, 700, 150, "EOS ends chunk k;", { "font-size": 14, fill: C.sub });
      TX(g, 700, 172, "the next chunk's", { "font-size": 14, fill: C.sub });
      TX(g, 700, 194, "embedding enters.", { "font-size": 14, fill: C.sub });
      TX(g, 700, 240, "emission starts after", { "font-size": 14, fill: C.dim });
      TX(g, 700, 262, "240 ms of lookahead,", { "font-size": 14, fill: C.dim });
      TX(g, 700, 284, "not after the utterance.", { "font-size": 14, fill: C.dim });
      var cnt = makeCounters(g, [
        { x: 200, c: C.teal, label: "encoder (M params)" },
        { x: 480, c: C.blue, label: "decoder (M params)" },
        { x: 760, c: C.orange, label: "lookahead (ms)" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < anim.length; i++) anim[i].setAttribute("opacity", clamp((t - i * 0.018) / 0.1, 0, 1));
          cnt.set(t > 0.85 ? ["107", "92", "240"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 4 — bounded attention window, linear cost ============ */
  step("Each new chunk attends only to a bounded window of cached previous chunks.",
    "a 1.28 s window matches full context; total cost linear in audio length instead of quadratic",
    function (g) {
      var i, boxes = [], arrows = [];
      TX(g, 70, 120, "cache: previous chunks", { "font-size": 14, fill: C.dim });
      TX(g, 420, 120, "new chunk", { "font-size": 14, fill: C.teal });
      var names = ["c1", "c2", "c3", "new"], xs = [70, 180, 290, 420];
      for (i = 0; i < 4; i++) {
        var inWin = i === 2 || i === 3;
        boxes.push(S("rect", { x: xs[i], y: 140, width: 76, height: 44, rx: 8, fill: i === 3 ? "rgba(45,212,167,0.16)" : "rgba(238,243,248,0.04)", stroke: i === 3 ? C.teal : (i === 2 ? C.teal : C.grey), "stroke-width": i === 3 ? 2.2 : 1.5, opacity: 0 }, g));
        boxes.push(TX(g, xs[i] + 38, 168, names[i], { "font-size": 15, fill: i === 3 ? C.teal : (i === 2 ? C.teal : C.dim), "text-anchor": "middle", opacity: 0 }));
      }
      arrows.push(S("line", { x1: 420, y1: 162, x2: 370, y2: 162, stroke: C.teal, "stroke-width": 2.4, opacity: 0 }, g));
      arrows.push(S("path", { d: "M370 156 L360 162 L370 168 z", fill: C.teal, opacity: 0 }, g));
      arrows.push(TX(g, 128, 160, "✕", { "font-size": 15, fill: C.red, opacity: 0 }));
      arrows.push(TX(g, 238, 160, "✕", { "font-size": 15, fill: C.red, opacity: 0 }));
      arrows.push(TX(g, 292, 126, "out of window", { "font-size": 14, fill: C.red, opacity: 0 }));
      S("rect", { x: 282, y: 132, width: 92, height: 60, rx: 8, fill: "none", stroke: C.teal, "stroke-width": 1.4, "stroke-dasharray": "5 4", opacity: 0.9 }, g);
      TX(g, 70, 226, "window = 1.28 s = last 1 cached chunk (real knob)", { "font-size": 14, fill: C.teal });
      TX(g, 70, 250, "attending every past chunk would cost O(T²);", { "font-size": 14, fill: C.dim });
      TX(g, 70, 272, "this window makes per-chunk work O(1) → O(T) total.", { "font-size": 14, fill: C.dim });
      /* cost plot */
      S("line", { x1: 560, y1: 330, x2: 900, y2: 330, stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: 560, y1: 330, x2: 560, y2: 120, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 560, 106, "cost vs audio length", { "font-size": 15, fill: C.sub });
      var p2 = [], p1 = [], i2;
      for (i2 = 0; i2 <= 24; i2++) {
        var u = i2 / 24;
        p2.push((560 + u * 330) + " " + (330 - 195 * u * u));
        p1.push((560 + u * 330) + " " + (330 - 150 * u));
      }
      var q2 = S("path", { d: "M" + p2.join(" L"), fill: "none", stroke: C.red, "stroke-width": 2.6, opacity: 0 }, g);
      var q1 = S("path", { d: "M" + p1.join(" L"), fill: "none", stroke: C.teal, "stroke-width": 2.6, opacity: 0 }, g);
      S("rect", { x: 560, y: 348, width: 13, height: 13, rx: 3, fill: C.red }, g);
      TX(g, 579, 359, "full history O(T²)", { "font-size": 14, fill: C.sub });
      S("rect", { x: 740, y: 348, width: 13, height: 13, rx: 3, fill: C.teal }, g);
      TX(g, 759, 359, "bounded window O(T)", { "font-size": 14, fill: C.sub });
      TX(g, 900, 348, "T →", { "font-size": 14, fill: C.dim, "text-anchor": "end" });
      var cnt = makeCounters(g, [
        { x: 200, c: C.teal, label: "window (s)" },
        { x: 420, c: C.blue, label: "chunks in window" },
        { x: 700, c: C.orange, label: "per-chunk cost" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < boxes.length; i++) boxes[i].setAttribute("opacity", clamp((t - i * 0.03) / 0.1, 0, 1));
          for (i = 0; i < arrows.length; i++) arrows[i].setAttribute("opacity", clamp((t - 0.4) / 0.12, 0, 1));
          q2.setAttribute("opacity", clamp((t - 0.5) / 0.1, 0, 1) * 0.9);
          q1.setAttribute("opacity", clamp((t - 0.6) / 0.1, 0, 1));
          q2.setAttribute("stroke-dashoffset", 400 * (1 - clamp((t - 0.5) / 0.35, 0, 1)));
          q2.setAttribute("stroke-dasharray", 400);
          q1.setAttribute("stroke-dashoffset", 340 * (1 - clamp((t - 0.6) / 0.3, 0, 1)));
          q1.setAttribute("stroke-dasharray", 340);
          cnt.set(t > 0.85 ? ["1.28", "1", "O(1)"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 5 — window ablation ============ */
  step("Shrinking the window to 1.28 s leaves WER unchanged; zero context costs ~0.3-0.5 WER.",
    "ablation, LibriSpeech WER % (real numbers): test-clean blue, test-other purple",
    function (g) {
      var i, groups = [
        { cx: 220, name: "zero context", v: [3.0, 7.2] },
        { cx: 480, name: "1.28 s window (ours)", v: [2.7, 6.7] },
        { cx: 740, name: "full context", v: [2.7, 6.7] }
      ], bars = [], barLabs = [], grpLabs = [];
      S("line", { x1: 60, y1: 380, x2: 900, y2: 380, stroke: C.line, "stroke-width": 1.5 }, g);
      legend(g, [{ c: C.blue, label: "test-clean" }, { c: C.purple, label: "test-other" }], 116);
      for (i = 0; i < groups.length; i++) {
        for (var j = 0; j < 2; j++) {
          var h = groups[i].v[j] / 8 * 250;
          bars.push(S("rect", { x: groups[i].cx - 58 + j * 62, y: 380, width: 54, height: 0, rx: 4, fill: j ? C.purple : C.blue }, g));
          barLabs.push(TX(g, groups[i].cx - 31 + j * 62, 372, groups[i].v[j].toFixed(1), { "font-size": 15, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
        }
        grpLabs.push(TX(g, groups[i].cx, 404, groups[i].name, { "font-size": 15, fill: C.sub, "text-anchor": "middle" }));
      }
      var note = TX(g, 620, 120, "the tiny window loses nothing;", { "font-size": 14, fill: C.teal, opacity: 0 });
      var note2 = TX(g, 620, 142, "no history hurts ~0.5 WER.", { "font-size": 14, fill: C.dim, opacity: 0 });
      var cnt = makeCounters(g, [
        { x: 200, c: C.blue, label: "zero-ctx clean" },
        { x: 480, c: C.teal, label: "1.28 s clean / other" },
        { x: 760, c: C.orange, label: "clean penalty" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < bars.length; i++) {
            var gr = Math.floor(i / 2), h = groups[gr].v[i % 2] / 8 * 250 * ease(clamp((t - 0.15 - gr * 0.12) / 0.4, 0, 1));
            bars[i].setAttribute("height", h);
            bars[i].setAttribute("y", 380 - h);
            barLabs[i].setAttribute("y", 380 - h - 8);
          }
          for (i = 0; i < barLabs.length; i++) barLabs[i].setAttribute("opacity", clamp((t - 0.62) / 0.15, 0, 1));
          for (i = 0; i < grpLabs.length; i++) grpLabs[i].setAttribute("opacity", clamp((t - 0.5) / 0.15, 0, 1));
          note.setAttribute("opacity", clamp((t - 0.7) / 0.15, 0, 1));
          note2.setAttribute("opacity", clamp((t - 0.75) / 0.15, 0, 1));
          cnt.set(t > 0.8 ? ["3.0", "2.7 / 6.7", "+0.3"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 6 — length extrapolation ============ */
  step("Concatenate utterances to 10x training length: the baseline collapses, SpeechLLM-XL does not.",
    "WER % test-clean / test-other on concatenated utterances (real numbers)",
    function (g) {
      var i, rows = [
        { y: 168, name: "baseline @ 1x", v: [3.4, 5.5], c: C.blue },
        { y: 244, name: "baseline @ 10x", v: [80.6, 80.0], c: C.red },
        { y: 320, name: "SpeechLLM-XL @ 10x", v: [2.7, 6.5], c: C.teal }
      ], bars = [], vts = [];
      TX(g, 300, 122, "same model, audio 10x longer than training:", { "font-size": 14, fill: C.dim });
      for (i = 0; i < rows.length; i++) {
        vts.push(TX(g, 285, rows[i].y + 12, rows[i].name, { "font-size": 15, fill: C.ink, "text-anchor": "end" }));
        for (var j = 0; j < 2; j++) {
          bars.push(S("rect", { x: 300, y: rows[i].y + j * 24, width: 0, height: 17, rx: 4, fill: rows[i].c, opacity: j ? 0.65 : 1 }, g));
          vts.push(TX(g, 308, rows[i].y + 13 + j * 24, rows[i].v[j].toFixed(1), { "font-size": 14, fill: C.ink, opacity: 0 }));
        }
      }
      var note = TX(g, 300, 380, "bar length = WER %; baseline 10x: 80.6 / 80.0 vs XL: 2.7 / 6.5", { "font-size": 14, fill: C.dim, opacity: 0 });
      var cnt = makeCounters(g, [
        { x: 200, c: C.red, label: "baseline 10x clean" },
        { x: 480, c: C.teal, label: "XL 10x clean" },
        { x: 760, c: C.orange, label: "gap (WER pts)" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < bars.length; i++) {
            var r = Math.floor(i / 2);
            var w = rows[r].v[i % 2] / 85 * 580 * ease(clamp((t - 0.1 - r * 0.15) / 0.45, 0, 1));
            bars[i].setAttribute("width", w);
            vts[3 * r + 1 + i % 2].setAttribute("x", 308 + w);
          }
          for (i = 0; i < vts.length; i++) vts[i].setAttribute("opacity", clamp((t - 0.6) / 0.15, 0, 1));
          note.setAttribute("opacity", clamp((t - 0.75) / 0.15, 0, 1));
          cnt.set(t > 0.8 ? ["80.6", "2.7", "77.9"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 7 — streaming comparison (headline) ============ */
  step("At similar 0.24 s lookahead latency, SpeechLLM-XL beats streaming CTC and transducer baselines.",
    "WER % test-clean / test-other at 0.24 s lookahead (real numbers)",
    function (g) {
      var i, rows = [
        { n: "Emformer CTC 246M · clean", v: 3.6, c: "#5b6a78" },
        { n: "Emformer CTC 246M · other", v: 8.8, c: "#5b6a78" },
        { n: "Transducer 256M · clean", v: 3.0, c: "#7a8896" },
        { n: "Transducer 256M · other", v: 7.7, c: "#7a8896" },
        { n: "SpeechLLM-XL · clean", v: 2.7, c: C.teal },
        { n: "SpeechLLM-XL · other", v: 6.7, c: C.teal }
      ], bars = [], vts = [];
      TX(g, 300, 112, "streaming WER at 0.24 s lookahead (similar latency):", { "font-size": 14, fill: C.dim });
      for (i = 0; i < rows.length; i++) {
        vts.push(TX(g, 285, 148 + i * 36, rows[i].n, { "font-size": 15, fill: rows[i].c === C.teal ? C.teal : C.sub, "text-anchor": "end" }));
        bars.push(S("rect", { x: 300, y: 134 + i * 36, width: 0, height: 18, rx: 4, fill: rows[i].c }, g));
        vts.push(TX(g, 308, 148 + i * 36, rows[i].v.toFixed(1), { "font-size": 14, fill: C.ink, opacity: 0 }));
      }
      var note = TX(g, 300, 372, "2.7 / 6.7 = best on both sets at this latency", { "font-size": 14, fill: C.teal, opacity: 0 });
      var cnt = makeCounters(g, [
        { x: 200, c: C.teal, label: "XL test-clean" },
        { x: 480, c: C.teal, label: "XL test-other" },
        { x: 760, c: C.orange, label: "latency (s)" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < bars.length; i++) {
            var w = rows[i].v / 9 * 580 * ease(clamp((t - 0.08 - i * 0.06) / 0.4, 0, 1));
            bars[i].setAttribute("width", w);
            vts[2 * i + 1].setAttribute("x", 308 + w);
          }
          for (i = 0; i < vts.length; i++) vts[i].setAttribute("opacity", clamp((t - 0.65) / 0.15, 0, 1));
          note.setAttribute("opacity", clamp((t - 0.8) / 0.15, 0, 1));
          cnt.set(t > 0.85 ? ["2.7", "6.7", "0.24"] : ["", "", ""]);
        }
      };
    });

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
    TX(svg, 40, 54, "SpeechLLM-XL: stream in 1.28 s chunks", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Chunk audio -> LLM emits each chunk's text until EOS -> bounded look-back window = linear cost", { "font-size": 17, fill: C.sub });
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