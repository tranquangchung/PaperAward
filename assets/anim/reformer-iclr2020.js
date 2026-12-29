/* assets/anim/reformer-iclr2020.js - animated explainer for
   Reformer: The Efficient Transformer (ICLR 2020, Kitaev et al.)
   Shared engine lineage.
 * Usage: <script src="assets/anim/reformer-iclr2020.js"></script>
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

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#a78bfa", gray: "#3d4956"
  };

  /* ---------- shared pieces ---------- */
  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < defs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function arrow(g, x1, y1, x2, y2, col, dash) {
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2 }, g);
    if (dash) ln.setAttribute("stroke-dasharray", dash);
    var ang = Math.atan2(y2 - y1, x2 - x1), L = 9;
    var p = S("polygon", {
      points: x2 + "," + y2 + " " +
        (x2 - L * Math.cos(ang - 0.45)) + "," + (y2 - L * Math.sin(ang - 0.45)) + " " +
        (x2 - L * Math.cos(ang + 0.45)) + "," + (y2 - L * Math.sin(ang + 0.45)),
      fill: col
    }, g);
    return [ln, p];
  }
  function dot(g, x, y, r, col) { return S("circle", { cx: x, cy: y, r: r, fill: col }, g); }

  /* ---------- local helpers ---------- */
  function cell(g, x, y, w, h, col, op) {
    var r = S("rect", { x: x, y: y, width: w, height: h, fill: col, rx: 1.5 }, g);
    if (op != null) r.setAttribute("opacity", op);
    return r;
  }
  function pt(cx, cy, R, a) { return [cx + R * Math.cos(a), cy - R * Math.sin(a)]; }

  /* ================= scene 1 - the O(L^2) wall ================= */
  step(
    "Self-attention scores every token against every other token, so the score matrix is L by L. At 64K tokens that one matrix per head, per layer needs 16 GB in 32-bit floats - memory, not compute, is the wall that stops long-context Transformers.",
    "Full attention: L^2 scores per head - a 64K-by-64K matrix alone is 16 GB",
    function (g) {
      var ctr = makeCounters(g, [
        { x: 190, c: C.blue, label: "tokens" },
        { x: 430, c: C.orange, label: "scores per head" },
        { x: 700, c: C.red, label: "memory of one matrix" }
      ]);
      var GX = 330, GY = 105, N = 26, cw = 10;
      for (var i = 0; i < N; i++) {
        for (var j = 0; j < N; j++) {
          cell(g, GX + j * (cw + 1), GY + i * (cw + 1), cw, cw, C.gray, 0.35);
        }
      }
      var lit = [];
      for (i = 0; i < N; i++) for (j = 0; j <= i; j++) lit.push([i, j]);
      var rects = [];
      for (i = 0; i < lit.length; i++) {
        rects.push(cell(g, GX + lit[i][1] * (cw + 1), GY + lit[i][0] * (cw + 1), cw, cw, C.red, 0));
      }
      TX(g, GX + N * (cw + 1) / 2, 100, "L = 65,536 tokens", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
      TX(g, 60, 140, "tokens", { "font-size": 15, fill: C.sub });
      TX(g, 60, 162, "i -> j", { "font-size": 13, fill: C.dim });
      for (i = 0; i < 10; i++) {
        cell(g, 120, 124 + i * 22, 14, 14, C.blue, 0.8);
      }
      S("line", { x1: GX - 14, y1: GY, x2: GX - 14, y2: GY + N * (cw + 1), stroke: C.line, "stroke-width": 2 }, g);
      TX(g, 60, 362, "every cell = one score", { "font-size": 14, fill: C.dim });
      TX(g, 60, 382, "q_i . k_j", { "font-size": 15, fill: C.sub });
      TX(g, 640, 140, "32-bit floats:", { "font-size": 15, fill: C.sub });
      TX(g, 640, 164, "65,536 x 65,536", { "font-size": 15, fill: C.sub });
      TX(g, 640, 188, "x 4 bytes", { "font-size": 15, fill: C.sub });
      S("rect", { x: 640, y: 206, width: 250, height: 34, rx: 8, fill: "rgba(244,88,122,0.14)", stroke: C.red }, g);
      TX(g, 655, 229, "one matrix per head", { "font-size": 15, fill: C.red });
      TX(g, 640, 270, "and per layer - times", { "font-size": 14, fill: C.dim });
      TX(g, 640, 290, "heads, times depth.", { "font-size": 14, fill: C.dim });
      ctr.set(["0", "0", "0 GB"]);
      return {
        update: function (t) {
          var n = Math.floor(ease(t) * rects.length);
          for (var i = 0; i < rects.length; i++) rects[i].setAttribute("opacity", i < n ? 0.85 : 0);
          var gb = Math.round(16 * ease(t));
          ctr.set([Math.round(65536 * ease(t)).toLocaleString("en-US"),
                   (4.29 * ease(t)).toFixed(2) + "B",
                   gb + " GB"]);
        }
      };
    }
  );

  /* ================= scene 2 - angular locality-sensitive hashing ================= */
  step(
    "Angular LSH buckets a vector by direction: project it on the sphere, rotate, and take the argmax over signed axes - h(x) = argmax([xR, -xR]). Points with similar directions share the argmax bucket; the more random rotations R, the tighter the match must be.",
    "Bucket = direction, not position: h(x) = argmax([xR, -xR]) with random rotations R",
    function (g) {
      var CX = 210, CY = 250, R = 105, i;
      S("circle", { cx: CX, cy: CY, r: R, fill: "none", stroke: C.line, "stroke-width": 1.5 }, g);
      var cols = [C.teal, C.blue, C.purple, C.red, C.orange, C.sub, C.teal, C.blue];
      var wedges = [];
      for (i = 0; i < 8; i++) {
        var a1 = Math.PI * (2 * i) / 8, a2 = Math.PI * (2 * (i + 1)) / 8;
        var p1 = pt(CX, CY, R, a1), p2 = pt(CX, CY, R, a2);
        wedges.push(S("path", {
          d: "M " + CX + " " + CY + " L " + p1[0].toFixed(1) + " " + p1[1].toFixed(1) +
             " A " + R + " " + R + " 0 0 0 " + p2[0].toFixed(1) + " " + p2[1].toFixed(1) + " Z",
          fill: cols[i], opacity: 0 }, g));
      }
      var axes = [];
      for (i = 0; i < 4; i++) {
        var a = Math.PI * i / 4;
        var e1 = pt(CX, CY, R, a), e2 = pt(CX, CY, R, a + Math.PI);
        axes.push(S("line", { x1: e1[0], y1: e1[1], x2: e2[0], y2: e2[1], stroke: C.dim, "stroke-width": 1, "stroke-dasharray": "4 4", opacity: 0 }, g));
      }
      var P = { x: pt(CX, CY, R, 0.45), y: pt(CX, CY, R, 0.62), z: pt(CX, CY, R, 2.6) };
      dot(g, P.x[0], P.x[1], 7, C.ink); TX(g, P.x[0] + 10, P.x[1] + 5, "x", { "font-size": 17, "font-weight": 700, fill: C.ink });
      dot(g, P.y[0], P.y[1], 7, C.ink); TX(g, P.y[0] + 10, P.y[1] - 8, "y", { "font-size": 17, "font-weight": 700, fill: C.ink });
      dot(g, P.z[0], P.z[1], 7, C.red); TX(g, P.z[0] - 4, P.z[1] + 24, "z", { "font-size": 17, "font-weight": 700, fill: C.red });
      TX(g, 60, 400, "unit-sphere projections", { "font-size": 13, fill: C.dim });
      var rows = [
        ["same wedge (x, y close)", "same bucket", C.teal],
        ["different wedge (z far)", "different bucket", C.red]
      ];
      TX(g, 420, 130, "bucketed by argmax over", { "font-size": 16, fill: C.sub });
      TX(g, 420, 154, "signed axis projections:", { "font-size": 16, fill: C.sub });
      S("rect", { x: 420, y: 170, width: 460, height: 40, rx: 8, fill: "rgba(39,49,61,0.5)", stroke: C.line }, g);
      TX(g, 440, 196, "h(x) = argmax([xR, -xR])", { "font-size": 17, "font-weight": 700, fill: C.ink });
      for (i = 0; i < rows.length; i++) {
        S("rect", { x: 420, y: 230 + i * 52, width: 460, height: 40, rx: 8, fill: "rgba(39,49,61,0.35)", stroke: C.line }, g);
        dot(g, 444, 250 + i * 52, 6, rows[i][2]);
        TX(g, 462, 256 + i * 52, rows[i][0] + " -> " + rows[i][1], { "font-size": 15, fill: C.sub });
      }
      TX(g, 420, 370, "8 rotations = 8 independent", { "font-size": 14, fill: C.dim });
      TX(g, 420, 390, "bucket systems per round.", { "font-size": 14, fill: C.dim });
      return {
        update: function (t) {
          var w = ease(t);
          for (var i = 0; i < 8; i++) {
            var on = (i === 0 || i === 3) ? 0.25 : 0;
            wedges[i].setAttribute("opacity", (w * on).toFixed(3));
            axes[i].setAttribute("opacity", (w * 0.9).toFixed(3));
          }
        }
      };
    }
  );

  /* ================= scene 3 - sort then chunk ================= */
  step(
    "Each query and key gets a bucket id. Sorting all tokens by (bucket, then position) puts likely partners next to each other, so causal attention only needs each chunk against its own chunk and the previous one - m = 2l / n_buckets slots, about 128 tokens in practice.",
    "Sort by bucket, then chunk: a query attends only to its own chunk + the previous chunk",
    function (g) {
      var i, N = 24, x0 = 60, bw = 34, gap = 3, y = 130;
      var bucketOf = [3, 0, 2, 1, 4, 0, 3, 1, 2, 4, 1, 0, 3, 2, 4, 0, 1, 3, 2, 0, 4, 1, 2, 3];
      var cols = [C.teal, C.blue, C.purple, C.orange, C.red];
      var sorted = bucketOf.map(function (b, idx) { return { b: b, i: idx }; })
                           .sort(function (p, q) { return p.b - q.b || p.i - q.i; });
      var rects = [], labels = [];
      for (i = 0; i < N; i++) {
        rects.push(S("rect", { x: x0 + i * (bw + gap), y: y, width: bw, height: 46, rx: 6, fill: cols[bucketOf[i]], opacity: 0.85 }, g));
        labels.push(TX(g, x0 + i * (bw + gap) + bw / 2, y + 30, String(i), { "font-size": 13, "text-anchor": "middle", fill: C.bg }));
      }
      TX(g, 60, 110, "before: tokens in sequence order, coloured by LSH bucket", { "font-size": 14, fill: C.dim });
      TX(g, 60, 220, "after: sorted by bucket - same-colour neighbours are the candidate partners", { "font-size": 14, fill: C.dim });
      var chunks = [];
      var cSize = 6;
      for (i = 0; i < 4; i++) {
        chunks.push(S("rect", { x: x0 + i * cSize * (bw + gap) - 3, y: y - 8, width: cSize * (bw + gap) + 2, height: 62, rx: 8, fill: "none", stroke: C.ink, "stroke-width": 1.5, "stroke-dasharray": "5 4", opacity: 0 }, g));
      }
      TX(g, 60, 250, "window for chunk 2:", { "font-size": 15, fill: C.sub });
      var win = S("rect", { x: x0 + 1 * cSize * (bw + gap) - 3, y: y - 8, width: 2 * cSize * (bw + gap) + 2, height: 62, rx: 8, fill: "rgba(45,212,167,0.10)", stroke: C.teal, "stroke-width": 2, opacity: 0 }, g);
      TX(g, 250, 250, "its own chunk + the previous one", { "font-size": 15, fill: C.teal });
      TX(g, 60, 274, "window size m = 2l / n_buckets slots", { "font-size": 14, fill: C.dim });
      var MX = 620, MY = 240, M = 16, cw = 9;
      for (i = 0; i < M; i++) {
        for (var j = 0; j < M; j++) cell(g, MX + j * (cw + 1), MY + i * (cw + 1), cw, cw, C.gray, 0.3);
      }
      var blk = [];
      for (var c1 = 0; c1 < M; c1 += 4) {
        for (i = c1; i < c1 + 4; i++) for (j = 0; j <= Math.min(i + 4, M - 1); j++) {
          if (j >= c1 && i >= j && i - j <= 7) blk.push([i, j]);
        }
      }
      var bl = [];
      for (i = 0; i < blk.length; i++) bl.push(cell(g, MX + blk[i][1] * (cw + 1), MY + blk[i][0] * (cw + 1), cw, cw, C.teal, 0));
      TX(g, MX, MY - 12, "sorted causal attention:", { "font-size": 13, fill: C.dim });
      TX(g, MX, MY + M * (cw + 1) + 22, "banded near the diagonal", { "font-size": 13, fill: C.dim });
      return {
        update: function (t) {
          var w = ease(clamp(t * 1.6, 0, 1));
          for (i = 0; i < N; i++) {
            var from = i * (bw + gap), to = sorted[i].i;
            var toX = sorted.map(function (s2) { return s2.i; });
            var pos = sorted.findIndex(function (s2) { return s2.i === i; });
            var x = from + (x0 + pos * (bw + gap) - from) * w;
            rects[i].setAttribute("x", x.toFixed(1));
            labels[i].setAttribute("x", (x + bw / 2).toFixed(1));
          }
          for (i = 0; i < 4; i++) chunks[i].setAttribute("opacity", w.toFixed(3));
          var wv = ease(clamp(t * 2 - 0.9, 0, 1));
          win.setAttribute("opacity", (wv * 0.95).toFixed(3));
          var nb = Math.floor(ease(clamp(t * 2 - 0.6, 0, 1)) * bl.length);
          for (i = 0; i < bl.length; i++) bl[i].setAttribute("opacity", i < nb ? 0.8 : 0);
        }
      };
    }
  );

  /* ================= scene 4 - multi-round union ================= */
  step(
    "One hash system misses some partners, so Reformer runs n_rounds independent hash systems and takes the union of their bucket sets - union_r Pi_r. On the duplication task, accuracy climbs with the number of hashes: 8 rounds are near full attention.",
    "n_rounds independent hash systems, unioned: more rounds = fewer missed partners",
    function (g) {
      var i, r;
      var N = 14, x0 = 70, bw = 40, y1 = 140, y2 = 250;
      var b1 = [2, 0, 3, 1, 0, 2, 3, 0, 1, 3, 2, 1, 0, 3];
      var b2 = [0, 0, 1, 1, 2, 2, 3, 3, 0, 0, 1, 1, 2, 2];
      var cols = [C.teal, C.blue, C.purple, C.orange];
      for (i = 0; i < N; i++) {
        cell(g, x0 + i * (bw + 6), y1, bw, 40, cols[b1[i]], 0.85);
        cell(g, x0 + i * (bw + 6), y2, bw, 40, cols[b2[i]], 0.85);
      }
      TX(g, 60, 120, "round 1 buckets", { "font-size": 14, fill: C.dim });
      TX(g, 60, 230, "round 2 buckets", { "font-size": 14, fill: C.dim });
      var pairs = [];
      for (i = 0; i < N; i++) for (r = i + 1; r < N; r++) pairs.push([i, r]);
      var covered = [];
      for (i = 0; i < pairs.length; i++) {
        var a = pairs[i][0], b = pairs[i][1];
        covered.push(b1[a] === b1[b] || b2[a] === b2[b]);
      }
      var lines = [];
      for (i = 0; i < pairs.length; i++) {
        lines.push(S("line", {
          x1: x0 + pairs[i][0] * (bw + 6) + bw / 2, y1: y1 + 40,
          x2: x0 + pairs[i][1] * (bw + 6) + bw / 2, y2: y2,
          stroke: C.teal, "stroke-width": 1.5, opacity: 0 }, g));
      }
      var cov = covered.filter(Boolean).length / covered.length;
      TX(g, x0 + N * (bw + 6) + 30, y1 + 30, "union of", { "font-size": 15, fill: C.sub });
      TX(g, x0 + N * (bw + 6) + 30, y1 + 52, "rounds:", { "font-size": 15, fill: C.sub });
      var covTxt = TX(g, x0 + N * (bw + 6) + 30, y2 + 26, "", { "font-size": 24, "font-weight": 800, fill: C.teal });
      TX(g, x0 + N * (bw + 6) + 30, y2 + 48, "of pairs share a", { "font-size": 12.5, fill: C.dim });
      TX(g, x0 + N * (bw + 6) + 30, y2 + 64, "bucket after 2 rounds", { "font-size": 12.5, fill: C.dim });
      TX(g, 60, 306, "duplication accuracy vs number of parallel hashes", { "font-size": 14, fill: C.dim });
      var BX = 100, BY = 372, BH = 60, hashes = [1, 2, 4, 8], acc = [77.9, 98.1, 99.9, 100];
      var bars = [], labs = [];
      for (i = 0; i < 4; i++) {
        bars.push(S("rect", { x: BX + i * 150, y: BY, width: 46, height: 0, rx: 3, fill: i === 3 ? C.teal : C.blue }, g));
        labs.push(TX(g, BX + i * 150 + 23, BY + 16, hashes[i] + (hashes[i] === 8 ? " (LSH-8)" : "") + " hashes", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub }));
        TX(g, BX + i * 150 + 23, BY + 33, acc[i] + "%", { "font-size": 13, "text-anchor": "middle", fill: C.ink });
      }
      S("line", { x1: BX - 10, y1: BY, x2: BX + 4 * 150, y2: BY, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 730, 356, "Table 2: trained with", { "font-size": 13, fill: C.dim });
      TX(g, 730, 374, "k hashes, evaluated with k.", { "font-size": 13, fill: C.dim });
      return {
        update: function (t) {
          var w = ease(clamp(t * 1.8, 0, 1));
          for (i = 0; i < lines.length; i++) {
            lines[i].setAttribute("opacity", covered[i] ? (w * 0.7).toFixed(3) : 0);
          }
          covTxt.textContent = Math.round(cov * 100 * w) + "%";
          var hb = ease(clamp(t * 2 - 0.8, 0, 1));
          for (i = 0; i < 4; i++) {
            var h = BH * hb * (acc[i] / 100);
            bars[i].setAttribute("height", h.toFixed(1));
            bars[i].setAttribute("y", (BY - h).toFixed(1));
          }
        }
      };
    }
  );

  /* ================= scene 5 - reversible layers ================= */
  step(
    "Hashing fixes attention memory, but stacking layers still multiplies stored activations by depth. Reversible blocks fix that: the forward pass adds, the backward pass subtracts to recover inputs - x2 = y2 - G(y1), x1 = y1 - F(x2) - so only one copy of activations is kept regardless of depth.",
    "Reversible block: recompute by subtraction - activation memory stops scaling with depth",
    function (g) {
      var i;
      var chip = function (x, y, w2, lab, col) {
        S("rect", { x: x, y: y, width: w2, height: 40, rx: 8, fill: "rgba(39,49,61,0.5)", stroke: col }, g);
        TX(g, x + w2 / 2, y + 26, lab, { "font-size": 16, "font-weight": 700, "text-anchor": "middle", fill: C.ink });
      };
      TX(g, 80, 104, "forward pass: adds", { "font-size": 14, fill: C.orange });
      chip(80, 114, 360, "Y1 = X1 + Attn(X2)", C.orange);
      chip(80, 166, 360, "Y2 = X2 + FF(Y1)", C.orange);
      TX(g, 520, 104, "backward pass: subtracts to recover inputs", { "font-size": 14, fill: C.red });
      chip(520, 114, 360, "x2 = y2 - G(y1)", C.red);
      chip(520, 166, 360, "x1 = y1 - F(x2)", C.red);
      TX(g, 60, 250, "activation copies kept through a 20-layer block stack:", { "font-size": 15, fill: C.sub });
      var std = [], rev = [];
      for (i = 0; i < 20; i++) {
        std.push(S("rect", { x: 70 + i * 21, y: 290, width: 16, height: 54, rx: 3, fill: C.red, opacity: 0 }, g));
        rev.push(S("rect", { x: 70 + i * 21, y: 290, width: 16, height: 54, rx: 3, fill: C.teal, opacity: 0 }, g));
      }
      TX(g, 70, 368, "standard: N layers -> N copies (20x)", { "font-size": 14, fill: C.red });
      TX(g, 560, 368, "reversible: recompute by subtraction -> 1 copy", { "font-size": 14, fill: C.teal });
      var cnt = TX(g, 700, 240, "", { "font-size": 34, "font-weight": 800, fill: C.teal });
      TX(g, 700, 268, "copies stored", { "font-size": 14, fill: C.dim });
      return {
        update: function (t) {
          var w = ease(clamp(t * 1.7, 0, 1));
          for (i = 0; i < 20; i++) {
            std[i].setAttribute("opacity", (w * 0.75).toFixed(3));
            rev[i].setAttribute("opacity", i === 0 ? (w * 0.85).toFixed(3) : (w * 0.12).toFixed(3));
          }
          cnt.textContent = Math.max(1, Math.round(20 - 19 * w)) + "";
          cnt.setAttribute("fill", w > 0.5 ? C.teal : C.red);
        }
      };
    }
  );

  /* ================= scene 6 - headline scorecard ================= */
  step(
    "The payoff: attention cost drops from quadratic to near-linear in length, deep models stay affordable, and quality holds - a reversible big Reformer reaches 29.1 BLEU on WMT English-German versus 28.4 for the standard big Transformer, and 12-20 layer Reformers keep improving on enwik8 down to 1.05 bits/dim.",
    "Headline: 64K-token attention on one core - WMT 29.1 BLEU, enwik8 1.05 bits/dim",
    function (g) {
      var i;
      TX(g, 60, 120, "attention time vs sequence length (Fig 5, right)", { "font-size": 15, fill: C.sub });
      var CX0 = 80, CY0 = 300, CW = 320, CH = 150;
      S("line", { x1: CX0, y1: CY0, x2: CX0 + CW, y2: CY0, stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: CX0, y1: CY0, x2: CX0, y2: CY0 - CH, stroke: C.line, "stroke-width": 1.5 }, g);
      var full = [], lsh = [];
      for (i = 0; i <= 40; i++) {
        var x = CX0 + CW * i / 40, u = i / 40;
        full.push([x, CY0 - CH * u * u]);
        lsh.push([x, CY0 - CH * (0.16 + 0.3 * u)]);
      }
      function poly(pts, col, w2) {
        return S("polyline", { points: pts.map(function (p) { return p[0].toFixed(1) + "," + p[1].toFixed(1); }).join(" "), fill: "none", stroke: col, "stroke-width": w2 }, g);
      }
      var pFull = poly(full, C.red, 2.5);
      var pLsh = poly(lsh, C.teal, 2.5);
      TX(g, CX0 + CW - 90, CY0 - CH + 16, "full: L^2", { "font-size": 14, fill: C.red });
      TX(g, CX0 + CW - 110, CY0 - 44, "LSH: flat", { "font-size": 14, fill: C.teal });
      TX(g, CX0 + 4, CY0 + 22, "sequence length ->", { "font-size": 13, fill: C.dim });
      var cards = [
        { x: 470, y: 110, big: "29.1", unit: "BLEU", lab: "reversible big Reformer, WMT En-De (vs 28.4 big)", col: C.teal, src: "Table 4" },
        { x: 470, y: 200, big: "1.05", unit: "bits/dim", lab: "12-layer Reformer, enwik8, tuned (1.19 at 20K steps)", col: C.blue, src: "Fig 5, left" },
        { x: 470, y: 290, big: "20", unit: "layers on 1 core", lab: "deep Reformer fits one accelerator via reversibility + chunking", col: C.purple, src: "Section 5" }
      ];
      for (i = 0; i < cards.length; i++) {
        var c = cards[i];
        S("rect", { x: c.x, y: c.y, width: 430, height: 76, rx: 10, fill: "rgba(39,49,61,0.4)", stroke: C.line }, g);
        TX(g, c.x + 20, c.y + 48, c.big, { "font-size": 34, "font-weight": 800, fill: c.col });
        TX(g, c.x + 40 + c.big.length * 20, c.y + 48, c.unit, { "font-size": 15, fill: C.sub });
        TX(g, c.x + 20, c.y + 68, c.lab, { "font-size": 12.5, fill: C.dim });
        TX(g, c.x + 410, c.y + 20, c.src, { "font-size": 11.5, "text-anchor": "end", fill: C.dim });
      }
      return {
        update: function (t) {
          var w = ease(t);
          var n1 = Math.max(2, Math.floor(full.length * w));
          var n2 = Math.max(2, Math.floor(lsh.length * w));
          pFull.setAttribute("points", full.slice(0, n1).map(function (p) { return p[0].toFixed(1) + "," + p[1].toFixed(1); }).join(" "));
          pLsh.setAttribute("points", lsh.slice(0, n2).map(function (p) { return p[0].toFixed(1) + "," + p[1].toFixed(1); }).join(" "));
        }
      };
    }
  );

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
    TX(svg, 40, 54, "REFORMER: EFFICIENT ATTENTION VIA LSH BUCKETS", { "font-size": 23, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Hash queries and keys into buckets, sort and chunk, then reverse the layers - attention that fits 64K tokens", { "font-size": 16, fill: C.sub });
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
    bNext.onclick = function () { idx = (idx + scenes.length - 1) % scenes.length; t = playing ? 0 : 1; render(); };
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