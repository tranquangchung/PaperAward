(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  function S(tag, attrs, parent) {
    var el = document.createElementNS(NS, tag);
    for (var k in attrs) el.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(el);
    return el;
  }
  function TX(parent, x, y, str, attrs) {
    var a = attrs || {};
    a.x = x; a.y = y;
    var el = S("text", a, parent);
    el.textContent = str;
    return el;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function seg(t, a, b) { return clamp((t - a) / (b - a), 0, 1); }
  var C = { bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0", gray: "#8b98a5", green: "#3fbf7f" };
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ---------- Scene 1: the streaming problem ---------- */
  step(
    "A video streams in at 0.5 fps and every frame adds 196 visual tokens to the KV cache. Keeping them all overflows any context window, so prior systems offload KV to CPU/disk and RETRIEVE at query time - 0.5-0.6 s per answer.",
    "Streaming video QA needs stable accuracy, low latency, and bounded memory - on a single GPU.",
    function (g) {
      var F = [];
      function A(el, a, b) { F.push([el, a, b]); return el; }
      // left: stream of frames
      A(TX(g, 60, 128, "Video stream  (0.5 fps)", { "font-size": 16, fill: C.sub }), 0, 0.15);
      for (var i = 0; i < 8; i++) {
        var fx = 60 + i * 50;
        A(S("rect", { x: fx, y: 145, width: 42, height: 58, rx: 5, fill: "#16202b", stroke: C.blue, "stroke-width": 1.2 }, g), 0.05 + i * 0.03, 0.2 + i * 0.03);
        A(TX(g, fx + 21, 179, "F" + (i + 1), { "font-size": 13, fill: C.sub, "text-anchor": "middle" }), 0.05 + i * 0.03, 0.2 + i * 0.03);
      }
      A(TX(g, 60, 232, "196 visual tokens per frame", { "font-size": 14, fill: C.dim }), 0.2, 0.35);
      // arrow stream -> cache
      A(S("path", { d: "M 470 174 L 528 174", stroke: C.gray, "stroke-width": 2, fill: "none", "marker-end": "url(#arw1)" }, g), 0.3, 0.42);
      var defs = S("defs", {}, g);
      var mk = S("marker", { id: "arw1", viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto" }, defs);
      S("path", { d: "M 0 0 L 10 5 L 0 10 z", fill: C.gray }, mk);
      // middle: growing cache bar
      A(TX(g, 545, 128, "KV cache", { "font-size": 16, fill: C.sub }), 0.3, 0.45);
      A(S("rect", { x: 545, y: 145, width: 64, height: 210, rx: 6, fill: "#121a23", stroke: C.line, "stroke-width": 1.5 }, g), 0.3, 0.45);
      var bar = A(S("rect", { x: 549, y: 351, width: 56, height: 0, rx: 4, fill: C.red, opacity: 0.85 }, g), 0.35, 0.45);
      A(TX(g, 577, 388, "grows with every frame:", { "font-size": 14, fill: C.dim, "text-anchor": "middle" }), 0.45, 0.6);
      A(TX(g, 577, 412, "16 -> 512 frames", { "font-size": 16, fill: C.ink, "font-weight": 700, "text-anchor": "middle" }), 0.5, 0.65);
      var warn = A(TX(g, 577, 444, "context overflow!", { "font-size": 17, fill: C.red, "font-weight": 800, "text-anchor": "middle" }), 0.68, 0.8);
      // right: prior fix card
      var card = A(S("rect", { x: 700, y: 118, width: 218, height: 240, rx: 10, fill: "#141c26", stroke: C.line, "stroke-width": 1.5 }, g), 0.55, 0.72);
      A(TX(g, 716, 148, "Prior fix", { "font-size": 16, fill: C.ink, "font-weight": 700 }), 0.6, 0.75);
      A(TX(g, 716, 170, "ReKV / LiveVLM", { "font-size": 14, fill: C.sub }), 0.62, 0.77);
      A(TX(g, 716, 200, "store KV on CPU / disk", { "font-size": 14, fill: C.sub }), 0.65, 0.8);
      A(TX(g, 716, 222, "retrieve at query time", { "font-size": 14, fill: C.sub }), 0.68, 0.83);
      A(TX(g, 716, 252, "TTFT 0.5 - 0.6 s", { "font-size": 17, fill: C.red, "font-weight": 800 }), 0.72, 0.86);
      A(TX(g, 716, 282, "+ external storage,", { "font-size": 13, fill: C.dim }), 0.76, 0.89);
      A(TX(g, 716, 300, "+ retrieval machinery", { "font-size": 13, fill: C.dim }), 0.78, 0.91);
      // question mark under stream
      A(TX(g, 60, 300, "user asks at any moment:", { "font-size": 14, fill: C.dim }), 0.4, 0.55);
      A(TX(g, 60, 330, "\"what happened 3 min ago?\"", { "font-size": 17, fill: C.orange, "font-weight": 700, "font-style": "italic" }), 0.45, 0.6);
      return {
        update: function (t) {
          for (var j = 0; j < F.length; j++) F[j][0].setAttribute("opacity", ease(seg(t, F[j][1], F[j][2])));
          var grow = ease(seg(t, 0.35, 0.75));
          bar.setAttribute("height", String(4 + 202 * grow));
          bar.setAttribute("y", String(351 - (4 + 202 * grow)));
        }
      };
    });

  /* ---------- Scene 2: the mechanistic discovery ---------- */
  step(
    "Probe attention under a FIFO budget: shallow layers (L0) look only at recent tokens - sensory memory. Deep layers (L26) keep sparse anchors exactly N=196 tokens (one frame) apart - long-term memory. Layer 8 is the working-memory transition.",
    "Three regimes, one dial: recency vs. content changes systematically with depth. LLaVA-OV-7B, 300 video questions.",
    function (g) {
      var F = [];
      function A(el, a, b) { F.push([el, a, b]); return el; }
      var panels = [
        { y: 112, lab: "Layer 0 - SENSORY", sub: "intense recency: weight collapses on the newest tokens", col: C.red, kind: "recency", a0: 0.05 },
        { y: 232, lab: "Layer 8 - WORKING", sub: "transition: recency still visible, content emerging", col: C.orange, kind: "mid", a0: 0.32 },
        { y: 352, lab: "Layer 26 - LONG-TERM", sub: "sparse rhythmic anchors, one per frame", col: C.teal, kind: "deep", a0: 0.6, sx: 290 }
      ];
      for (var p = 0; p < panels.length; p++) {
        var P = panels[p], py = P.y;
        A(TX(g, 60, py + 20, P.lab, { "font-size": 16, fill: P.col, "font-weight": 800 }), P.a0, P.a0 + 0.12);
        A(TX(g, P.sx || 250, py + 20, P.sub, { "font-size": 14, fill: C.sub }), P.a0 + 0.05, P.a0 + 0.17);
        A(S("rect", { x: 60, y: py + 30, width: 840, height: 74, rx: 8, fill: "#121a23", stroke: C.line, "stroke-width": 1 }, g), P.a0, P.a0 + 0.12);
        // sparkline
        var pts = [];
        var n = 96, x0 = 70, x1 = 890;
        for (var i = 0; i <= n; i++) {
          var x = x0 + (x1 - x0) * i / n;
          var v;
          if (P.kind === "recency") v = 3 + 58 * Math.pow(i / n, 8);
          else if (P.kind === "mid") v = 3 + 34 * Math.pow(i / n, 5) + 3 * Math.sin(i * 0.9);
          else {
            v = 3;
            for (var pk = 5; pk < n; pk += 12) {
              var d = (i - pk) / 2.4;
              v += 52 * Math.exp(-d * d);
            }
          }
          pts.push(x.toFixed(1) + "," + (py + 96 - Math.min(v, 58)).toFixed(1));
        }
        A(S("polyline", { points: pts.join(" "), fill: "none", stroke: P.col, "stroke-width": 1.8, opacity: 0.95 }, g), P.a0 + 0.08, P.a0 + 0.25);
        if (P.kind === "deep") {
          // anchor markers + N=196 arrow between two peaks
          for (var pk2 = 5; pk2 < n; pk2 += 12) {
            var ax = x0 + (x1 - x0) * pk2 / n;
            A(S("circle", { cx: ax.toFixed(1), cy: py + 38, r: 3.4, fill: C.teal }, g), P.a0 + 0.2 + pk2 * 0.004, P.a0 + 0.3 + pk2 * 0.004);
          }
          var axA = x0 + (x1 - x0) * 17 / n, axB = x0 + (x1 - x0) * 29 / n;
          A(S("path", { d: "M " + axA + " " + (py + 112) + " L " + axB + " " + (py + 112), stroke: C.orange, "stroke-width": 1.6 }, g), 0.86, 0.94);
          A(TX(g, (axA + axB) / 2, py + 128, "N = 196 (one frame)", { "font-size": 13, fill: C.orange, "text-anchor": "middle", "font-weight": 700 }), 0.88, 0.97);
        }
        A(TX(g, 60, py + 122, "token index ->", { "font-size": 12, fill: C.dim }), P.a0 + 0.1, P.a0 + 0.2);
      }
      return {
        update: function (t) {
          for (var j = 0; j < F.length; j++) F[j][0].setAttribute("opacity", ease(seg(t, F[j][1], F[j][2])));
        }
      };
    });

  /* ---------- Scene 3: the method ---------- */
  step(
    "Per chunk (16 frames) HERMES performs cache surgery: score every cached frame's tokens, blend recency with content according to layer depth, smooth scores across layers, keep only Top-K, and compress the dropped frames into summary tokens.",
    "One pass per chunk. No training, no retrieval index, no external storage - the KV cache itself is the memory.",
    function (g) {
      var F = [];
      function A(el, a, b) { F.push([el, a, b]); return el; }
      var rows = [
        { y: 110, name: "Shallow layers  (sensory)", eq: "S_i = \u03b1_i \u00b7 e^(\u2212k\u0394t_i)", note: "Ebbinghaus curve: newest frames score high", col: C.red, a0: 0.03 },
        { y: 188, name: "Middle layers  (working)", eq: "S_i = (1\u2212\u03c9)A_i + \u03c9R_i ,  \u03c9: 0.75 \u2192 0.15", note: "anchor + recency blend", col: C.orange, a0: 0.2 },
        { y: 266, name: "Deep layers  (long-term)", eq: "S_i = \u03b1_i \u00b7 W_i", note: "content-based pseudo-query matching", col: C.teal, a0: 0.37 }
      ];
      for (var r = 0; r < rows.length; r++) {
        var R = rows[r], ry = R.y;
        A(S("rect", { x: 60, y: ry, width: 840, height: 62, rx: 9, fill: "#141c26", stroke: R.col, "stroke-width": 1.4 }, g), R.a0, R.a0 + 0.1);
        A(TX(g, 78, ry + 26, R.name, { "font-size": 16, fill: R.col, "font-weight": 800 }), R.a0 + 0.03, R.a0 + 0.13);
        A(TX(g, 78, ry + 50, R.note, { "font-size": 13, fill: C.sub }), R.a0 + 0.06, R.a0 + 0.16);
        A(TX(g, 580, ry + 40, R.eq, { "font-size": 18, fill: C.ink, "font-weight": 700, "font-family": "Georgia, 'Times New Roman', serif", "text-anchor": "middle" }), R.a0 + 0.05, R.a0 + 0.15);
      }
      var boxes = [
        { x: 60, w: 185, t1: "1 \u00b7 Score", t2: "every cached token" },
        { x: 285, w: 185, t1: "2 \u00b7 Smooth", t2: "\u03bb = 0.4 / 0.3 / 0.1" },
        { x: 510, w: 185, t1: "3 \u00b7 Top-K", t2: "keep |M| = 4K tokens" },
        { x: 735, w: 165, t1: "4 \u00b7 Summarize", t2: "a few summary tokens" }
      ];
      for (var b = 0; b < boxes.length; b++) {
        var B = boxes[b], by = 368, ba = 0.55 + b * 0.08;
        A(S("rect", { x: B.x, y: by, width: B.w, height: 64, rx: 9, fill: "#121a23", stroke: C.blue, "stroke-width": 1.4 }, g), ba, ba + 0.08);
        A(TX(g, B.x + B.w / 2, by + 27, B.t1, { "font-size": 16, fill: C.ink, "font-weight": 700, "text-anchor": "middle" }), ba + 0.02, ba + 0.1);
        A(TX(g, B.x + B.w / 2, by + 49, B.t2, { "font-size": 13, fill: C.sub, "text-anchor": "middle" }), ba + 0.04, ba + 0.12);
        if (b < boxes.length - 1) {
          var ax1 = B.x + B.w + 3, ax2 = boxes[b + 1].x - 5;
          A(S("path", { d: "M " + ax1 + " 400 L " + ax2 + " 400", stroke: C.gray, "stroke-width": 1.8, fill: "none" }, g), ba + 0.05, ba + 0.12);
          A(S("path", { d: "M " + ax2 + " 395 L " + (ax2 + 8) + " 400 L " + ax2 + " 405 z", fill: C.gray }, g), ba + 0.05, ba + 0.12);
        }
      }
      A(TX(g, 60, 466, "Dropped frames leave only summary tokens behind - and positions are re-indexed lazily, right before the answer is generated.", { "font-size": 14, fill: C.dim }), 0.9, 1.0);
      return {
        update: function (t) {
          for (var j = 0; j < F.length; j++) F[j][0].setAttribute("opacity", ease(seg(t, F[j][1], F[j][2])));
        }
      };
    });

  /* ---------- Scene 4: accuracy ---------- */
  step(
    "StreamingBench + OVO-Bench on one GPU: HERMES with a 4K-token budget lifts Qwen2.5-VL-7B from 52.28 to 59.21 and Qwen2.5-VL-32B from 57.37 to 64.82 - while the retrieval-based ReKV actively hurts the same base model.",
    "With HERMES, open 7B/32B models pass streaming specialists TimeChat-Online (51.80) and StreamForest (56.61).",
    function (g) {
      var F = [];
      function A(el, a, b) { F.push([el, a, b]); return el; }
      var base = 420, scale = 4.0;
      var groups = [
        { x: 130, name: "LLaVA-OV-7B", v0: 53.35, v1: 58.27, a0: 0.05 },
        { x: 400, name: "Qwen2.5-VL-7B", v0: 52.28, v1: 59.21, a0: 0.2 },
        { x: 670, name: "Qwen2.5-VL-32B", v0: 57.37, v1: 64.82, a0: 0.35 }
      ];
      A(S("line", { x1: 80, y1: base, x2: 900, y2: base, stroke: C.line, "stroke-width": 1.5 }, g), 0.02, 0.1);
      var bars = [];
      for (var i = 0; i < groups.length; i++) {
        var G = groups[i];
        var b0 = A(S("rect", { x: G.x, y: base, width: 56, height: 0, rx: 4, fill: C.gray }, g), G.a0, G.a0 + 0.3);
        var b1 = A(S("rect", { x: G.x + 72, y: base, width: 56, height: 0, rx: 4, fill: C.teal }, g), G.a0 + 0.05, G.a0 + 0.35);
        bars.push([b0, b1, G]);
        A(TX(g, G.x + 28, base - G.v0 * scale - 8, G.v0.toFixed(2), { "font-size": 14, fill: C.sub, "text-anchor": "middle" }), G.a0 + 0.25, G.a0 + 0.38);
        A(TX(g, G.x + 100, base - G.v1 * scale - 8, G.v1.toFixed(2), { "font-size": 15, fill: C.teal, "text-anchor": "middle", "font-weight": 800 }), G.a0 + 0.28, G.a0 + 0.41);
        A(TX(g, G.x + 64, base + 26, G.name, { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 }), G.a0 + 0.1, G.a0 + 0.2);
      }
      A(S("rect", { x: 80, y: 454, width: 14, height: 14, rx: 3, fill: C.gray }, g), 0.5, 0.6);
      A(TX(g, 102, 466, "base model", { "font-size": 13, fill: C.sub }), 0.5, 0.6);
      A(S("rect", { x: 200, y: 454, width: 14, height: 14, rx: 3, fill: C.teal }, g), 0.52, 0.62);
      A(TX(g, 222, 466, "+ HERMES (4K budget)", { "font-size": 13, fill: C.sub }), 0.52, 0.62);
      A(TX(g, 900, 466, "ReKV hurts LLaVA-OV: 53.35 \u2192 50.75", { "font-size": 14, fill: C.red, "text-anchor": "end", "font-weight": 700 }), 0.6, 0.72);
      A(TX(g, 500, base - 59.21 * scale - 32, "+6.93", { "font-size": 16, fill: C.green, "text-anchor": "middle", "font-weight": 800 }), 0.65, 0.8);
      A(TX(g, 770, base - 64.82 * scale - 32, "+7.45", { "font-size": 16, fill: C.green, "text-anchor": "middle", "font-weight": 800 }), 0.7, 0.85);
      return {
        update: function (t) {
          for (var j = 0; j < F.length; j++) F[j][0].setAttribute("opacity", ease(seg(t, F[j][1], F[j][2])));
          for (var k = 0; k < bars.length; k++) {
            var bt = ease(seg(t, bars[k][2].a0 + 0.05, bars[k][2].a0 + 0.42));
            var h0 = bars[k][2].v0 * scale * bt, h1 = bars[k][2].v1 * scale * bt;
            bars[k][0].setAttribute("height", String(h0)); bars[k][0].setAttribute("y", String(base - h0));
            bars[k][1].setAttribute("height", String(h1)); bars[k][1].setAttribute("y", String(base - h1));
          }
        }
      };
    });

  /* ---------- Scene 5: efficiency ---------- */
  step(
    "Memory stays flat as the stream grows: ~17.5 GB whether the video is 16 or 512 frames, while keeping all frames OOMs a GPU and Dispider needs ~48 GB. Time-to-first-token stays under 30 ms - 10x lower than retrieval-based systems.",
    "Chunks of 16 frames on A800/H200: constant cost per chunk, so latency never grows with video length.",
    function (g) {
      var F = [];
      function A(el, a, b) { F.push([el, a, b]); return el; }
      var frames = ["16", "64", "256", "512"];
      var mem = [17.5, 17.7, 17.7, 17.7];
      var ttft = [27.0, 29.0, 28.5, 28.4];
      var yb = 360;
      // left panel: GPU memory
      A(S("rect", { x: 60, y: 112, width: 390, height: 290, rx: 10, fill: "#121a23", stroke: C.line, "stroke-width": 1.2 }, g), 0.03, 0.15);
      A(TX(g, 80, 142, "GPU memory (GB)", { "font-size": 16, fill: C.ink, "font-weight": 700 }), 0.06, 0.18);
      A(TX(g, 80, 172, "keep all frames \u2192 OOM", { "font-size": 13, fill: C.red, "font-weight": 700 }), 0.12, 0.24);
      A(TX(g, 80, 192, "Dispider \u2248 48 GB", { "font-size": 13, fill: C.orange }), 0.16, 0.28);
      A(S("line", { x1: 90, y1: yb, x2: 400, y2: yb, stroke: C.line, "stroke-width": 1.2 }, g), 0.1, 0.2);
      var mpts = [];
      for (var i = 0; i < 4; i++) {
        var mx = 120 + i * 80, my = yb - mem[i] * 4;
        mpts.push(mx + "," + my.toFixed(1));
        A(S("circle", { cx: mx, cy: my.toFixed(1), r: 4, fill: C.teal }, g), 0.25 + i * 0.06, 0.35 + i * 0.06);
        A(TX(g, mx, my - 12, mem[i].toFixed(1), { "font-size": 13, fill: C.teal, "text-anchor": "middle", "font-weight": 700 }), 0.27 + i * 0.06, 0.37 + i * 0.06);
        A(TX(g, mx, yb + 22, frames[i] + " f", { "font-size": 12, fill: C.dim, "text-anchor": "middle" }), 0.25 + i * 0.06, 0.35 + i * 0.06);
      }
      A(S("polyline", { points: mpts.join(" "), fill: "none", stroke: C.teal, "stroke-width": 2 }, g), 0.45, 0.6);
      A(TX(g, 255, 250, "FLAT", { "font-size": 20, fill: C.teal, "text-anchor": "middle", "font-weight": 800, "letter-spacing": 4 }, g), 0.55, 0.7);
      // right panel: TTFT
      A(S("rect", { x: 510, y: 112, width: 390, height: 290, rx: 10, fill: "#121a23", stroke: C.line, "stroke-width": 1.2 }, g), 0.3, 0.42);
      A(TX(g, 530, 142, "Time to first token", { "font-size": 16, fill: C.ink, "font-weight": 700 }), 0.33, 0.45);
      A(S("line", { x1: 540, y1: yb, x2: 880, y2: yb, stroke: C.line, "stroke-width": 1.2 }, g), 0.36, 0.46);
      A(S("rect", { x: 538, y: 175, width: 78, height: 185, rx: 4, fill: "#3a2029", stroke: C.red, "stroke-width": 1.2, "stroke-dasharray": "4 3" }, g), 0.42, 0.54);
      A(TX(g, 577, 205, "0.5\u20130.6 s", { "font-size": 13, fill: C.red, "text-anchor": "middle", "font-weight": 700 }), 0.46, 0.58);
      A(TX(g, 577, 225, "retrieval", { "font-size": 12, fill: C.red, "text-anchor": "middle" }), 0.48, 0.6);
      A(TX(g, 577, 241, "systems", { "font-size": 12, fill: C.red, "text-anchor": "middle" }), 0.5, 0.62);
      var tpts = [];
      for (var j = 0; j < 4; j++) {
        var tx2 = 660 + j * 62, ty = yb - ttft[j] * 1.2;
        tpts.push(tx2 + "," + ty.toFixed(1));
        A(S("circle", { cx: tx2, cy: ty.toFixed(1), r: 4, fill: C.teal }, g), 0.55 + j * 0.05, 0.65 + j * 0.05);
        A(TX(g, tx2, ty - 12, ttft[j].toFixed(1), { "font-size": 12, fill: C.teal, "text-anchor": "middle", "font-weight": 700 }), 0.57 + j * 0.05, 0.67 + j * 0.05);
        A(TX(g, tx2, yb + 22, frames[j] + " f", { "font-size": 12, fill: C.dim, "text-anchor": "middle" }), 0.55 + j * 0.05, 0.65 + j * 0.05);
      }
      A(S("polyline", { points: tpts.join(" "), fill: "none", stroke: C.teal, "stroke-width": 2 }, g), 0.72, 0.84);
      A(TX(g, 770, 250, "10\u00d7 lower", { "font-size": 20, fill: C.green, "text-anchor": "middle", "font-weight": 800 }), 0.78, 0.9);
      A(TX(g, 770, 274, "TTFT vs retrieval", { "font-size": 13, fill: C.sub, "text-anchor": "middle" }), 0.8, 0.92);
      A(TX(g, 480, 442, "1.04\u00d7 the memory of LiveVLM at 256 frames  \u00b7  flat < 30 ms TTFT from 16 to 512 frames", { "font-size": 14, fill: C.dim, "text-anchor": "middle" }), 0.86, 0.98);
      return {
        update: function (t) {
          for (var k = 0; k < F.length; k++) F[k][0].setAttribute("opacity", ease(seg(t, F[k][1], F[k][2])));
        }
      };
    });

  /* ---------- Scene 6: headline ---------- */
  step(
    "HERMES: training-free, plug-and-play hierarchical memory built directly out of the KV cache - sensory, working, and long-term memory emerge from layer-wise scoring. No retrieval. No external memory. One GPU.",
    "Zhang et al., a mechanistic memory architecture for streaming video understanding. ACL 2026 (Main).",
    function (g) {
      var F = [];
      function A(el, a, b) { F.push([el, a, b]); return el; }
      A(TX(g, 480, 195, "The KV cache IS the memory.", { "font-size": 34, fill: C.ink, "font-weight": 800, "text-anchor": "middle" }), 0.05, 0.25);
      A(S("rect", { x: 260, y: 212, width: 440, height: 3, rx: 1.5, fill: C.teal }, g), 0.2, 0.4);
      A(TX(g, 480, 258, "Training-free   \u00b7   no retrieval   \u00b7   plug-and-play", { "font-size": 18, fill: C.teal, "text-anchor": "middle", "font-weight": 700 }), 0.32, 0.5);
      A(TX(g, 480, 300, "Flat ~17.7 GB   \u00b7   TTFT < 30 ms   \u00b7   16 \u2192 512 frames", { "font-size": 18, fill: C.ink, "text-anchor": "middle" }), 0.46, 0.63);
      A(TX(g, 480, 342, "+6.93 pts on StreamingBench + OVO-Bench (Qwen2.5-VL-7B)", { "font-size": 18, fill: C.green, "text-anchor": "middle", "font-weight": 700 }), 0.6, 0.76);
      A(TX(g, 480, 396, "Sensory + working + long-term memory - inside one open video LLM.", { "font-size": 15, fill: C.sub, "text-anchor": "middle" }), 0.75, 0.9);
      return {
        update: function (t) {
          for (var j = 0; j < F.length; j++) F[j][0].setAttribute("opacity", ease(seg(t, F[j][1], F[j][2])));
        }
      };
    });

  /* ---------- mount ---------- */
  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',sans-serif;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;background:" + C.bg + ";border-radius:10px;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "HERMES: The KV Cache Becomes a Memory", { "font-size": 29, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Training-free hierarchical memory for streaming video LLMs (ACL 2026)", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      return { st: st, g: g, api: st.build(g) };
    });
    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    ctl.innerHTML = "<style>.pwa-ctl{margin-top:10px}.pwa-ctl .row{display:flex;gap:8px;align-items:center;min-height:44px}.pwa-ctl button{cursor:pointer;border:none;border-radius:8px;padding:8px 16px;font-size:14px;font-weight:600;color:#fff}.pwa-ctl .pwa-nav{background:#3b82f6}.pwa-ctl .pwa-play{background:#2dd4bf;color:#06281f}.pwa-ctl .cap{margin-top:8px;font-size:14px;line-height:1.5;color:#c6d0da;min-height:42px}.pwa-ctl .ind{margin-top:4px;font-size:12px;color:#66737f;text-align:right}</style>" +
      '<div class="row"><button class="pwa-nav pwa-prev" type="button">&#8592; Prev</button><button class="pwa-play" type="button">Play</button><button class="pwa-nav pwa-next" type="button">Next &#8594;</button></div><div class="cap"></div><div class="ind"></div>';
    root.appendChild(ctl);
    var capEl = ctl.querySelector(".cap"), indEl = ctl.querySelector(".ind"), playBtn = ctl.querySelector(".pwa-play");
    var idx = 0, t = 0, playing = false, last = 0, raf = 0;
    var DUR = 2600, HOLD = 500;
    var qs = new URLSearchParams(window.location.search);
    var stepN = parseInt(qs.get("step") || "0", 10);
    if (stepN >= 1 && stepN <= scenes.length) { idx = stepN - 1; t = 1; }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) t = 1;
    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      footerTx.textContent = scenes[idx].st.footer;
      capEl.textContent = scenes[idx].st.caption;
      indEl.textContent = "step " + (idx + 1) + " / " + scenes.length;
      playBtn.textContent = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      if (!playing) return;
      if (!last) last = ts;
      var dt = ts - last; last = ts;
      t += dt / DUR;
      if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      render();
      raf = requestAnimationFrame(tick);
    }
    ctl.querySelector(".pwa-prev").addEventListener("click", function () { playing = false; idx = (idx - 1 + scenes.length) % scenes.length; t = 1; render(); });
    ctl.querySelector(".pwa-next").addEventListener("click", function () { playing = false; idx = (idx + 1) % scenes.length; t = 1; render(); });
    playBtn.addEventListener("click", function () { playing = !playing; last = 0; if (playing && t >= 1) t = 0; if (playing) raf = requestAnimationFrame(tick); else cancelAnimationFrame(raf); render(); });
    el._pwaDestroy = function () { cancelAnimationFrame(raf); root.parentNode && root.parentNode.removeChild(root); };
    render();
  }
  window.PaperAnim = { mount: mount };
})();