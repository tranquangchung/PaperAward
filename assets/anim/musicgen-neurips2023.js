/* MusicGen — Simple and Controllable Music Generation (NeurIPS 2023).
 * One LM over delay-interleaved EnCodec tokens: text (or chromagram) in, 32 kHz music out.
 * Animated explainer for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/musicgen-neurips2023.js"></script>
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
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };
  var PAT = [C.teal, C.blue, C.orange, C.red];

  /* small waveform inside a box (x, y, w, h) */
  function wavePath(x, y, w, h) {
    var pts = [], i, n = 44;
    for (i = 0; i <= n; i++) {
      var u = i / n;
      var env = 0.3 + 0.7 * Math.pow(Math.max(0, Math.sin(Math.PI * u)), 0.7);
      var v = Math.sin(u * 47) * 0.55 + Math.sin(u * 111 + 1.3) * 0.3 + Math.sin(u * 233 + 4.1) * 0.25;
      pts.push((x + u * w).toFixed(1) + "," + (y + h / 2 - v * env * (h / 2 - 3)).toFixed(1));
    }
    return pts.join(" ");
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

  /* ============ scene 1 — EnCodec: waveform in, 4 residual codebook streams out ============ */
  step("EnCodec turns 32 kHz audio into 4 residual codebook streams at 50 Hz - 2048 entries each.",
    "Sec. 2.1: stride 640 -> 50 frames/s; the codebooks are dependent within a frame (RVQ).",
    function (g) {
      var els = [];
      els.push(TX(g, 200, 118, "32 kHz waveform, 30 s", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
      els.push(S("polyline", { points: wavePath(60, 130, 280, 50), fill: "none", stroke: C.teal, "stroke-width": 1.5, opacity: 0 }, g));
      els.push(S("line", { x1: 200, y1: 186, x2: 200, y2: 204, stroke: C.dim, "stroke-width": 1.5, opacity: 0 }, g));
      els.push(S("rect", { x: 120, y: 206, width: 160, height: 46, rx: 6, fill: "#141b23", stroke: C.blue, opacity: 0 }, g));
      els.push(TX(g, 200, 226, "EnCodec encoder", { "font-size": 13, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
      els.push(TX(g, 200, 244, "5-layer conv, stride 640", { "font-size": 11, "text-anchor": "middle", fill: C.dim, opacity: 0 }));
      els.push(S("polyline", { points: "200,252 200,282 388,282", fill: "none", stroke: C.dim, "stroke-width": 1.5, opacity: 0 }, g));
      els.push(TX(g, 200, 316, "2048 entries", { "font-size": 14, "font-weight": 700, fill: C.orange, "text-anchor": "middle", opacity: 0 }));
      els.push(TX(g, 200, 336, "per codebook", { "font-size": 12, "text-anchor": "middle", fill: C.dim, opacity: 0 }));

      els.push(TX(g, 590, 118, "K = 4 residual codebooks @ 50 Hz", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
      var rows = [
        ["1207", "88", "2041", "512", "96", "1788"],
        ["55", "903", "12", "640", "288", "71"],
        ["77", "411", "1980", "305", "66", "1223"],
        ["300", "18", "866", "92", "1450", "60"]
      ], k, j;
      for (k = 0; k < 4; k++) {
        els.push(TX(g, 398, 148 + k * 36, "k=" + (k + 1), { "font-size": 12, "text-anchor": "end", fill: PAT[k], opacity: 0 }));
        for (j = 0; j < 6; j++) {
          els.push(S("rect", { x: 408 + j * 58, y: 130 + k * 36, width: 50, height: 26, rx: 4, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
          els.push(TX(g, 433 + j * 58, 148 + k * 36, rows[k][j], { "font-size": 11, "text-anchor": "middle", "font-family": "monospace", fill: C.sub, opacity: 0 }));
        }
      }
      els.push(TX(g, 590, 316, "each codebook quantizes the previous residual", { "font-size": 13, "text-anchor": "middle", fill: C.sub, opacity: 0 }));
      els.push(TX(g, 590, 336, "30 s  ->  1500 frames per stream", { "font-size": 13, "text-anchor": "middle", fill: C.sub, opacity: 0 }));

      var ctr = makeCounters(g, [
        { x: 240, c: C.teal, label: "frames per stream (30 s)" },
        { x: 700, c: C.blue, label: "entries per codebook" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
          ctr.set([(1500 * e).toFixed(0), (2048 * e).toFixed(0)]);
        }
      };
    });

  /* ============ scene 2 — the delay pattern: 1503 steps instead of 6000 ============ */
  step("Delay pattern: codebook k is delayed by k-1 steps, so 30 s costs 1503 steps instead of 6000.",
    "Table 4: delay FAD 0.96 @ 1500 steps vs flattening 0.86 @ 6000 - same quality, 4x cheaper.",
    function (g) {
      var els = [];
      els.push(TX(g, 480, 122, "Delay pattern: codebook k delayed by k-1 steps", { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 }));

      var t, k, j;
      for (j = 0; j < 6; j++) {
        els.push(TX(g, 252 + j * 72, 146, "t=" + (j + 1), { "font-size": 12, "text-anchor": "middle", fill: C.dim, opacity: 0 }));
      }
      for (k = 0; k < 4; k++) {
        els.push(TX(g, 200, 172 + k * 34, "k=" + (k + 1), { "font-size": 12, "text-anchor": "end", fill: PAT[k], opacity: 0 }));
        for (j = 0; j < 6; j++) {
          var s = (j + 1) - k;               /* delay: step index of cell (t, k) */
          var on = s >= 1;
          els.push(S("rect", {
            x: 220 + j * 72, y: 154 + k * 34, width: 64, height: 28, rx: 4,
            fill: on ? PAT[(s - 1) % 4] : "#0b0f14", "fill-opacity": on ? 0.25 : 1,
            stroke: on ? PAT[(s - 1) % 4] : C.line, opacity: 0
          }, g));
          if (on) els.push(TX(g, 252 + j * 72, 173 + k * 34, "s" + s, { "font-size": 11, "text-anchor": "middle", "font-family": "monospace", fill: PAT[(s - 1) % 4], opacity: 0 }));
        }
      }
      els.push(TX(g, 480, 312, "s1:(1,1)   s2:(2,1)(1,2)   s3:(3,1)(2,2)(1,3)", { "font-size": 13, "text-anchor": "middle", "font-family": "monospace", fill: C.sub, opacity: 0 }));
      els.push(TX(g, 480, 332, "s4:(4,1)(3,2)(2,3)(1,4)   ...   s9:(6,4)", { "font-size": 13, "text-anchor": "middle", "font-family": "monospace", fill: C.sub, opacity: 0 }));

      els.push(S("rect", { x: 150, y: 352, width: 300, height: 36, rx: 8, fill: "#12211d", stroke: C.teal, opacity: 0 }, g));
      els.push(TX(g, 300, 375, "Delay: T + K - 1 = 1503 steps", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 }));
      els.push(S("rect", { x: 510, y: 352, width: 300, height: 36, rx: 8, fill: "#231218", stroke: C.red, opacity: 0 }, g));
      els.push(TX(g, 660, 375, "Flatten: T x K = 6000 steps", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.red, opacity: 0 }));

      var ctr = makeCounters(g, [
        { x: 300, c: C.teal, label: "delay steps (30 s)" },
        { x: 660, c: C.orange, label: "steps saved vs flatten" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
          ctr.set([(6000 - 4497 * e).toFixed(0), (4497 * e).toFixed(0)]);
        }
      };
    });
  /* ============ scene 3 — conditioning: text + melody chromagram, drops train CFG ============ */
  step("Text goes through frozen FLAN-T5; melody enters as a chromagram argmax bottleneck; drops train CFG.",
    "Sec. 2.3: condition-merging p=0.25, text-description dropout p=0.5, word dropout p=0.3; CFG drop 0.2, guidance scale 3.0.",
    function (g) {
      var els = [];
      els.push(TX(g, 480, 122, "One conditioning path: text + melody chromagram", { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 }));

      /* text branch (left) */
      els.push(S("rect", { x: 70, y: 140, width: 300, height: 42, rx: 6, fill: "#141b23", stroke: C.blue, opacity: 0 }, g));
      els.push(TX(g, 220, 166, '"an EDM track with a punchy drum break"', { "font-size": 12, "text-anchor": "middle", "font-family": "monospace", fill: C.sub, opacity: 0 }));
      els.push(S("line", { x1: 220, y1: 182, x2: 220, y2: 200, stroke: C.dim, "stroke-width": 1.5, opacity: 0 }, g));
      els.push(S("rect", { x: 150, y: 202, width: 140, height: 32, rx: 6, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
      els.push(TX(g, 220, 223, "FLAN-T5 (frozen)", { "font-size": 12, "text-anchor": "middle", fill: C.sub, opacity: 0 }));

      /* melody branch (right) */
      els.push(S("polyline", { points: wavePath(560, 140, 180, 34), fill: "none", stroke: C.teal, "stroke-width": 1.5, opacity: 0 }, g));
      els.push(S("line", { x1: 650, y1: 176, x2: 650, y2: 192, stroke: C.dim, "stroke-width": 1.5, opacity: 0 }, g));
      els.push(S("rect", { x: 555, y: 194, width: 190, height: 32, rx: 6, fill: "#141b23", stroke: C.orange, opacity: 0 }, g));
      els.push(TX(g, 650, 215, "chromagram win 2^14 hop 2^12", { "font-size": 11, "text-anchor": "middle", "font-family": "monospace", fill: C.orange, opacity: 0 }));
      els.push(TX(g, 650, 248, "argmax pitch bin per step", { "font-size": 12, "text-anchor": "middle", fill: C.dim, opacity: 0 }));

      /* merge */
      els.push(S("polyline", { points: "220,234 220,272 400,272", fill: "none", stroke: C.dim, "stroke-width": 1.5, opacity: 0 }, g));
      els.push(S("polyline", { points: "650,258 650,272 560,272", fill: "none", stroke: C.dim, "stroke-width": 1.5, opacity: 0 }, g));
      els.push(S("rect", { x: 400, y: 256, width: 160, height: 32, rx: 6, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
      els.push(TX(g, 480, 277, "merge into C", { "font-size": 13, "font-weight": 700, "text-anchor": "middle", fill: C.ink, opacity: 0 }));

      /* dropout chips */
      var chips = [
        { x: 95, w: 185, t: "condition-merging  p=0.25", c: C.blue },
        { x: 390, w: 180, t: "word dropout  p=0.3", c: C.orange },
        { x: 680, w: 195, t: "text description dropped  p=0.5", c: C.red }
      ], i;
      for (i = 0; i < chips.length; i++) {
        els.push(S("rect", { x: chips[i].x, y: 312, width: chips[i].w, height: 30, rx: 15, fill: "#0b0f14", stroke: chips[i].c, opacity: 0 }, g));
        els.push(TX(g, chips[i].x + chips[i].w / 2, 332, chips[i].t, { "font-size": 12, "text-anchor": "middle", fill: chips[i].c, opacity: 0 }));
      }
      els.push(S("rect", { x: 330, y: 360, width: 300, height: 32, rx: 16, fill: "#12211d", stroke: C.teal, opacity: 0 }, g));
      els.push(TX(g, 480, 381, "CFG at sampling: scale 3.0", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 }));

      var ctr = makeCounters(g, [
        { x: 240, c: C.red, label: "condition-drop prob." },
        { x: 720, c: C.teal, label: "guidance scale" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.02, 0, 1));
          ctr.set([(0.5 * e).toFixed(2), (3.0 * e).toFixed(1)]);
        }
      };
    });

  /* ============ scene 4 — decoder + per-codebook heads + sampling ============ */
  step("A pre-norm decoder with cross-attention reads the tokens and C; each codebook gets its own 2048-way head.",
    "Sampling: top-k 250, temperature 1.0, CFG 3.0. Models: 300M / 1.5B / 3.3B (Table 5).",
    function (g) {
      var els = [];
      els.push(TX(g, 480, 122, "One decoder, per-codebook heads, guided sampling", { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 }));

      /* token input (left) */
      els.push(S("rect", { x: 70, y: 168, width: 180, height: 56, rx: 6, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
      els.push(TX(g, 160, 192, "delay-ordered tokens", { "font-size": 13, "text-anchor": "middle", fill: C.sub, opacity: 0 }));
      els.push(TX(g, 160, 212, "+ time / codebook pos.", { "font-size": 11, "text-anchor": "middle", fill: C.dim, opacity: 0 }));
      els.push(S("line", { x1: 250, y1: 196, x2: 322, y2: 196, stroke: C.dim, "stroke-width": 1.5, opacity: 0 }, g));

      /* decoder (center) */
      els.push(S("rect", { x: 330, y: 148, width: 300, height: 108, rx: 8, fill: "#141b23", stroke: C.blue, opacity: 0 }, g));
      els.push(TX(g, 480, 176, "Transformer decoder", { "font-size": 16, "font-weight": 800, "text-anchor": "middle", fill: C.ink, opacity: 0 }));
      els.push(TX(g, 480, 200, "pre-norm, causal self-attn", { "font-size": 12, "text-anchor": "middle", fill: C.sub, opacity: 0 }));
      els.push(TX(g, 480, 220, "cross-attn to condition C", { "font-size": 12, "text-anchor": "middle", fill: C.sub, opacity: 0 }));
      els.push(TX(g, 480, 242, "up to 3.3B params", { "font-size": 13, "font-weight": 700, "text-anchor": "middle", fill: C.orange, opacity: 0 }));

      /* heads (right) */
      els.push(S("line", { x1: 630, y1: 196, x2: 672, y2: 196, stroke: C.dim, "stroke-width": 1.5, opacity: 0 }, g));
      els.push(S("rect", { x: 680, y: 148, width: 130, height: 108, rx: 8, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
      els.push(TX(g, 745, 176, "logit heads", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.ink, opacity: 0 }));
      els.push(TX(g, 745, 200, "one per codebook", { "font-size": 12, "text-anchor": "middle", fill: C.sub, opacity: 0 }));
      els.push(TX(g, 745, 220, "2048-way each", { "font-size": 12, "text-anchor": "middle", fill: C.sub, opacity: 0 }));
      els.push(TX(g, 745, 242, "shared trunk", { "font-size": 11, "text-anchor": "middle", fill: C.dim, opacity: 0 }));

      /* sampling chips */
      var chips = [
        { x: 190, w: 150, t: "top-k  250", c: C.teal },
        { x: 405, w: 150, t: "temp  1.0", c: C.blue },
        { x: 620, w: 150, t: "CFG  3.0", c: C.orange }
      ], i;
      for (i = 0; i < chips.length; i++) {
        els.push(S("rect", { x: chips[i].x, y: 296, width: chips[i].w, height: 30, rx: 15, fill: "#0b0f14", stroke: chips[i].c, opacity: 0 }, g));
        els.push(TX(g, chips[i].x + chips[i].w / 2, 316, chips[i].t, { "font-size": 13, "font-weight": 700, "text-anchor": "middle", "font-family": "monospace", fill: chips[i].c, opacity: 0 }));
      }
      els.push(TX(g, 480, 366, "scale:  300M (1024/24)   1.5B (1536/48)   3.3B (2048/48)", { "font-size": 14, "text-anchor": "middle", "font-family": "monospace", fill: C.sub, opacity: 0 }));

      var ctr = makeCounters(g, [
        { x: 300, c: C.orange, label: "max params" },
        { x: 660, c: C.blue, label: "decoder layers (max)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.02, 0, 1));
          ctr.set([(3.3 * e).toFixed(1) + "B", (48 * e).toFixed(0)]);
        }
      };
    });
  /* ============ scene 5 — pattern ablation (Table 4): FAD vs steps ============ */
  step("Table 4: parallel prediction collapses; delay nearly matches exact flattening at a quarter of the steps.",
    "In-domain 30 s test set; Ovl. tells the same story: parallel 72.21 vs delay 79.69.",
    function (g) {
      var els = [];
      els.push(TX(g, 380, 122, "FAD_vgg by pattern (Table 4, lower better)", { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 }));

      var base = 350, maxH = 165, data = [
        { m: "Delay", v: 0.96, st: "1500", c: C.teal },
        { m: "Part. delay", v: 1.51, st: "1500", c: C.blue },
        { m: "Parallel", v: 2.58, st: "1500", c: C.red },
        { m: "Part. flat.", v: 1.32, st: "3000", c: C.blue },
        { m: "Coarse first", v: 1.98, st: "3000", c: C.orange },
        { m: "Flatten", v: 0.86, st: "6000", c: C.red }
      ], rects = [], vls = [], mls = [], i;
      for (i = 0; i < data.length; i++) {
        var cx = 105 + i * 95;
        rects.push(S("rect", { x: cx - 32, y: base, width: 64, height: 0, rx: 4, fill: data[i].c, opacity: 0.85 }, g));
        vls.push(TX(g, cx, base - 12, data[i].v.toFixed(2), { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: data[i].c, opacity: 0 }));
        mls.push(TX(g, cx, base + 22, data[i].m, { "font-size": 12, "text-anchor": "middle", fill: C.sub, opacity: 0 }));
        els.push(TX(g, cx, base + 40, data[i].st + " steps", { "font-size": 11, "text-anchor": "middle", fill: C.dim, opacity: 0 }));
      }
      els.push(S("line", { x1: 60, y1: base - maxH, x2: 640, y2: base - maxH, stroke: C.line, "stroke-dasharray": "4 4", opacity: 0 }, g));
      els.push(TX(g, 56, base - maxH + 4, "3.0", { "font-size": 11, "text-anchor": "end", fill: C.dim, opacity: 0 }));

      /* right column: findings */
      var rT = TX(g, 780, 158, "What the table says", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      els.push(rT);
      els.push(TX(g, 780, 192, "Delay: 0.96 in 1500 steps", { "font-size": 13, "text-anchor": "middle", fill: C.teal, opacity: 0 }));
      els.push(TX(g, 780, 214, "Flatten: 0.86 but 6000 steps", { "font-size": 13, "text-anchor": "middle", fill: C.sub, opacity: 0 }));
      els.push(TX(g, 780, 236, "-> 4x cost for +0.10 FAD", { "font-size": 13, "text-anchor": "middle", fill: C.sub, opacity: 0 }));
      els.push(TX(g, 780, 272, "Parallel breaks: 2.58 FAD,", { "font-size": 13, "text-anchor": "middle", fill: C.red, opacity: 0 }));
      els.push(TX(g, 780, 294, "Ovl. 72.21 - inexact factor.", { "font-size": 13, "text-anchor": "middle", fill: C.red, opacity: 0 }));
      els.push(TX(g, 780, 330, "Coarse-first: no free lunch", { "font-size": 13, "text-anchor": "middle", fill: C.orange, opacity: 0 }));
      els = els.concat(vls).concat(mls);

      var ctr = makeCounters(g, [
        { x: 240, c: C.teal, label: "Delay FAD @1500" },
        { x: 520, c: C.red, label: "Flatten FAD @6000" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.02, 0, 1));
          for (kk = 0; kk < rects.length; kk++) {
            var h = data[kk].v / 3 * maxH * e;
            rects[kk].setAttribute("height", h.toFixed(1));
            rects[kk].setAttribute("y", (base - h).toFixed(1));
          }
          for (kk = 0; kk < vls.length; kk++) vls[kk].setAttribute("y", (base - data[kk].v / 3 * maxH * e - 12).toFixed(1));
          ctr.set([(0.96 * e).toFixed(2), (0.86 * e).toFixed(2)]);
        }
      };
    });

  /* ============ scene 6 — headline: MusicCaps human preference + open weights ============ */
  step("Headline: 3.3B scores Ovl. 84.81 on MusicCaps vs MusicLM's 80.51 - with open weights.",
    "Table 1 + Table 3: stereo partial-delay reaches 86.73. Trained on 20K h of licensed music.",
    function (g) {
      var els = [];
      els.push(TX(g, 480, 128, "MusicCaps test set (Table 1 / Table 3)", { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 }));

      var rows = [
        { m: "model                 FAD_vgg    Ovl.", c: C.dim, bold: false },
        { m: "MusicLM               4.0       80.51", c: C.sub, bold: false },
        { m: "MusicGen 1.5B         3.4       80.74", c: C.sub, bold: false },
        { m: "MusicGen 3.3B         3.8       84.81", c: C.teal, bold: true },
        { m: "MusicGen stereo (T3)    -       86.73", c: C.orange, bold: false }
      ], i;
      for (i = 0; i < rows.length; i++) {
        els.push(TX(g, 480, 172 + i * 34, rows[i].m, {
          "font-size": 16, "text-anchor": "middle", "font-family": "monospace",
          fill: rows[i].c, "font-weight": rows[i].bold ? 800 : 400, opacity: 0
        }));
      }
      els.push(TX(g, 480, 356, "20K h licensed music; 1500 steps per 30 s clip; CFG 3.0.", { "font-size": 14, "text-anchor": "middle", fill: C.sub, opacity: 0 }));
      els.push(S("rect", { x: 285, y: 372, width: 390, height: 32, rx: 16, fill: "#12211d", stroke: C.teal, opacity: 0 }, g));
      els.push(TX(g, 480, 393, "open weights: facebookresearch/audiocraft", { "font-size": 12, "text-anchor": "middle", "font-family": "monospace", fill: C.teal, opacity: 0 }));

      var ctr = makeCounters(g, [
        { x: 240, c: C.teal, label: "Ovl. MusicGen 3.3B" },
        { x: 480, c: C.orange, label: "stereo Ovl." },
        { x: 720, c: C.blue, label: "training hours" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.03, 0, 1));
          ctr.set([(84.81 * e).toFixed(2), (86.73 * e).toFixed(2), (20 * e).toFixed(0) + "K"]);
        }
      };
    });

  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (!el) return;
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    el.style.position = "relative";

    var root = document.createElement("div");
    root.style.cssText = "width:100%;background:" + C.bg + ";border-radius:12px;overflow:hidden;" +
      "font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", preserveAspectRatio: "xMidYMid meet" });
    svg.style.display = "block";
    root.appendChild(svg);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);

    TX(svg, 40, 54, "MusicGen: one LM, delay-interleaved tokens", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "EnCodec tokens + a delay pattern + CFG: text-to-music that scales, in one decoder.", { "font-size": 17, fill: C.sub });
    S("line", { x1: 0, y1: 496, x2: 960, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.sub });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      var api = st.build(g);
      return { g: g, update: function (t) { api.update(t); }, st: st };
    });

    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    ctl.style.cssText = "display:flex;align-items:center;gap:10px;padding:10px 14px;background:#0b0e12;border-top:1px solid " + C.line + ";";
    var btnCss = "background:#141b23;color:" + C.ink + ";border:1px solid " + C.line + ";border-radius:8px;padding:6px 14px;font-size:14px;cursor:pointer;";
    var prevB = document.createElement("button"); prevB.textContent = "Prev"; prevB.style.cssText = btnCss;
    var playB = document.createElement("button"); playB.textContent = "Pause"; playB.style.cssText = btnCss;
    var nextB = document.createElement("button"); nextB.textContent = "Next"; nextB.style.cssText = btnCss;
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1;color:" + C.sub + ";font-size:14px;padding:0 8px;";
    var indTx = document.createElement("div");
    indTx.style.cssText = "color:" + C.dim + ";font-size:13px;white-space:nowrap;";
    ctl.appendChild(prevB); ctl.appendChild(playB); ctl.appendChild(nextB); ctl.appendChild(capTx); ctl.appendChild(indTx);
    root.appendChild(ctl);

    var state = { idx: 0, t: 0, playing: true, last: 0, raf: 0 };
    var qStep = parseInt(new URLSearchParams(location.search).get("step") || "0", 10);
    if (qStep > 0) { state.idx = clamp(qStep - 1, 0, scenes.length - 1); state.t = 1; state.playing = false; }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      state.t = 1; state.playing = false;
    }

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === state.idx ? "inline" : "none");
      scenes[state.idx].update(clamp(state.t, 0, 1));
      footerTx.textContent = scenes[state.idx].st.footer;
      capTx.textContent = scenes[state.idx].st.caption;
      indTx.textContent = "step " + (state.idx + 1) + " / " + scenes.length;
      playB.textContent = state.playing ? "Pause" : "Play";
    }
    function tick(ts) {
      if (!state.last) state.last = ts;
      var dt = ts - state.last; state.last = ts;
      if (state.playing) {
        state.t += dt / DUR;
        if (state.t >= 1 + HOLD / DUR) { state.t = 0; state.idx = (state.idx + 1) % scenes.length; }
      }
      render();
      state.raf = requestAnimationFrame(tick);
    }
    prevB.addEventListener("click", function () { state.idx = (state.idx - 1 + scenes.length) % scenes.length; state.t = 1; state.playing = false; render(); });
    nextB.addEventListener("click", function () { state.idx = (state.idx + 1) % scenes.length; state.t = 1; state.playing = false; render(); });
    playB.addEventListener("click", function () { state.playing = !state.playing; render(); });
    state.raf = requestAnimationFrame(tick);

    el._pwaDestroy = function () { cancelAnimationFrame(state.raf); el.innerHTML = ""; };
  }

  window.PaperAnim = { mount: mount };
})();