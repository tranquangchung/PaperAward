/* ICML 2022 "Improving Language Models by Retrieving from Trillions of Tokens"
 * (Borgeaud et al., DeepMind). Retro conditions every 64-token chunk on its
 * k nearest neighbours, retrieved from a 1.75T-token database with frozen BERT
 * keys and SCaNN, fused by chunked cross-attention (Eq 2-4). A 7.5B Retro
 * matches Gopher-280B / Jurassic-1-178B on The Pile; Wikitext103 test ppl
 * 22.96 -> 3.92 as the database grows (Table 4).
 * Animated explainer for PaperAward.
 * Usage: <script src="assets/anim/retro-icml2022.js"></script>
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

  function stagger(els, t) {
    var e = ease(t), kk, st = 1.15 / els.length;
    for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * st, 0, 1));
  }

  /* horizontal bar row helper: label left, bar, value at end. returns {set(t)} */
  function barRow(parent, x, y, wMax, row, scale, col) {
    TX(parent, x, y + 4, row.lab, { "font-size": 14, fill: C.sub, "text-anchor": "end" });
    var bar = S("rect", { x: x + 12, y: y - 11, width: 0, height: 18, rx: 3, fill: col || C.blue, opacity: 0.9 }, parent);
    var val = TX(parent, x + 20, y + 4, "", { "font-size": 14, "font-weight": 700, fill: C.ink });
    return {
      set: function (t) {
        var w = row.v * scale * ease(t);
        bar.setAttribute("width", w.toFixed(1));
        val.setAttribute("x", (x + 12 + w + 8).toFixed(1));
        val.textContent = row.dis || row.v;
      }
    };
  }

  /* ============ scene 1 — knowledge in weights, or on disk? ============ */
  step("A transformer stores every fact it will ever use in its parameters: the only lever for more knowledge is a bigger model, and the curve flattens slowly. Token-level retrieval (kNN-LM) dodges that but pays per token - 1024 floats each, about 15 TB for a 4-billion-token Wikipedia - and only mixes distributions at inference, so the architecture never learns to read evidence. Retro's question: can the database carry the knowledge instead of the weights, at chunk granularity?",
    "Borgeaud et al., ICML 2022 - Abstract; Sec 2.4 (storage cost of token-level keys)",
    function (g) {
      var els = [];
      els.push(S("rect", { x: 500, y: 130, width: 430, height: 250, rx: 10, fill: "#121820", stroke: C.line }, g));
      els.push(TX(g, 520, 162, "kNN-LM: token-level retrieval", { "font-size": 16, "font-weight": 700, fill: C.ink }));
      var notes = [
        "one key per token: 1024 floats",
        "4B-token Wikipedia  =>  ~15 TB of keys",
        "mixes p(LM) with p(kNN) only at inference",
        "the network itself never learns to read",
        "the retrieved evidence"
      ];
      for (var i = 0; i < notes.length; i++) {
        els.push(TX(g, 520, 196 + i * 26, "  " + notes[i], { "font-size": 14, fill: C.sub }));
      }
      els.push(S("line", { x1: 80, y1: 360, x2: 80, y2: 140, stroke: C.line, "stroke-width": 1.5 }, g));
      els.push(S("line", { x1: 80, y1: 360, x2: 450, y2: 360, stroke: C.line, "stroke-width": 1.5 }, g));
      var ticks = [[110, "132M"], [190, "368M"], [280, "1.3B"], [400, "7B"]];
      for (var t = 0; t < ticks.length; t++) {
        els.push(TX(g, ticks[t][0], 380, ticks[t][1], { "font-size": 12, "text-anchor": "middle", fill: C.dim }));
      }
      els.push(TX(g, 80, 128, "loss", { "font-size": 12, fill: C.dim }));
      els.push(TX(g, 446, 352, "non-embedding params", { "font-size": 12, "text-anchor": "end", fill: C.dim }));
      els.push(S("polyline", {
        points: "110,200 190,185 280,168 400,150", fill: "none", stroke: C.dim, "stroke-width": 2.5
      }, g));
      els.push(TX(g, 110, 250, "baseline transformer: loss only falls with weights", { "font-size": 13.5, fill: C.sub }));
      els.push(TX(g, 80, 412, "Question: let the DATABASE carry knowledge instead of the weights?", { "font-size": 15, "font-weight": 700, fill: C.teal }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.dim, label: "7B baseline ppl (Wikitext103)" },
        { x: 530, c: C.red, label: "kNN-LM storage, 4B tokens" },
        { x: 800, c: C.teal, label: "tokens in Retro's database" }
      ]);
      return {
        update: function (tt) {
          stagger(els, clamp(tt * 1.6, 0, 1));
          cnt.set(["22.96", "15 TB", "1.75T"]);
        }
      };
    });

  /* ============ scene 2 — chunk, query, retrieve ============ */
  step("Retro works on chunks, not tokens. The input sequence is cut into m = 64-token chunks; each chunk's frozen BERT embedding queries a SCaNN approximate nearest-neighbour index over the 1.75T-token database and returns k neighbour chunks. Neighbours from the same document are dropped at query time, so a chunk can never retrieve its own continuation - causality of the information flow is preserved.",
    "Sec 2.2-2.3: chunk-level retrieval, SCaNN index, same-document filtering",
    function (g) {
      var els = [], i;
      for (i = 0; i < 16; i++) {
        var chunk = Math.floor(i / 4);
        els.push(S("rect", {
          x: 60 + i * 28, y: 118, width: 26, height: 24, rx: 3,
          fill: chunk === 1 ? "#173229" : "#141b23",
          stroke: chunk === 1 ? C.teal : C.line, "stroke-width": chunk === 1 ? 1.8 : 1
        }, g));
      }
      for (i = 0; i < 4; i++) {
        els.push(TX(g, 60 + i * 112 + 56, 162, "C" + (i + 1), { "font-size": 13, "text-anchor": "middle", fill: i === 1 ? C.teal : C.dim, "font-weight": 700 }));
      }
      els.push(TX(g, 60, 186, "shown as 4 cells per chunk; real chunk size m = 64 tokens", { "font-size": 12.5, fill: C.dim }));
      els.push(S("rect", { x: 600, y: 108, width: 150, height: 74, rx: 8, fill: "#121820", stroke: C.blue, "stroke-width": 1.5 }, g));
      els.push(S("ellipse", { cx: 675, cy: 108, rx: 75, ry: 12, fill: "#121820", stroke: C.blue, "stroke-width": 1.5 }, g));
      els.push(TX(g, 675, 150, "1.75T-token database", { "font-size": 13.5, "text-anchor": "middle", fill: C.ink, "font-weight": 700 }));
      els.push(TX(g, 675, 170, "values = raw chunks", { "font-size": 12, "text-anchor": "middle", fill: C.dim }));
      els.push.apply(els, ARW(g, 190, 150, 596, 132, C.teal));
      els.push(TX(g, 250, 116, "query = frozen BERT embedding of chunk", { "font-size": 13, fill: C.teal }));
      els.push.apply(els, ARW(g, 620, 186, 620, 236, C.blue));
      els.push.apply(els, ARW(g, 750, 186, 750, 236, C.blue));
      els.push(S("rect", { x: 560, y: 240, width: 120, height: 34, rx: 6, fill: "#141b23", stroke: C.blue }, g));
      els.push(TX(g, 620, 262, "neighbour 1", { "font-size": 13, "text-anchor": "middle", fill: C.sub }));
      els.push(S("rect", { x: 690, y: 240, width: 120, height: 34, rx: 6, fill: "#141b23", stroke: C.blue }, g));
      els.push(TX(g, 750, 262, "neighbour 2", { "font-size": 13, "text-anchor": "middle", fill: C.sub }));
      els.push(TX(g, 60, 320, "same-document neighbours are filtered: a chunk never retrieves its own continuation", { "font-size": 14, fill: C.sub }));
      els.push(TX(g, 60, 346, "index is precomputed offline; SCaNN returns the top-k keys in O(log T)", { "font-size": 14, fill: C.sub }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.teal, label: "tokens per chunk (m)" },
        { x: 530, c: C.blue, label: "neighbours per chunk, training" },
        { x: 800, c: C.orange, label: "SCaNN query cost" }
      ]);
      return {
        update: function (tt) {
          stagger(els, clamp(tt * 1.6, 0, 1));
          cnt.set(["64", "k = 2", "O(log T)"]);
        }
      };
    });

  /* ============ scene 3 — frozen keys make it affordable ============ */
  step("Two decisions make trillion-key retrieval affordable. Keys are frozen BERT embeddings: if the embedder trained, every step would mutate trillion-scale keys and the index would need constant rebuilds. Keys are per chunk, not per token: the same 4B-token Wikipedia needs 15 TB of token keys for kNN-LM but only 215 Gb for Retro - about 70x less storage, and all of MassiveText fits in 93 Tb.",
    "Sec 2.2 & 4: frozen BERT keys, chunk granularity, 215 Gb vs 15 TB",
    function (g) {
      var els = [];
      els.push(S("rect", { x: 70, y: 140, width: 190, height: 64, rx: 8, fill: "#121820", stroke: C.orange, "stroke-width": 1.6 }, g));
      els.push(TX(g, 165, 166, "BERT (frozen)", { "font-size": 16, "text-anchor": "middle", fill: C.ink, "font-weight": 700 }));
      els.push(TX(g, 165, 188, "embeddings = database keys", { "font-size": 12, "text-anchor": "middle", fill: C.dim }));
      els.push.apply(els, ARW(g, 264, 172, 376, 172, C.orange));
      els.push(TX(g, 272, 158, "embed once", { "font-size": 12.5, fill: C.dim }));
      els.push(S("rect", { x: 388, y: 140, width: 144, height: 84, fill: "#121820", stroke: "none" }, g));
      els.push(S("ellipse", { cx: 460, cy: 140, rx: 72, ry: 12, fill: "#121820", stroke: C.blue, "stroke-width": 1.5 }, g));
      els.push(S("line", { x1: 388, y1: 140, x2: 388, y2: 224, stroke: C.blue, "stroke-width": 1.5 }, g));
      els.push(S("line", { x1: 532, y1: 140, x2: 532, y2: 224, stroke: C.blue, "stroke-width": 1.5 }, g));
      els.push(S("ellipse", { cx: 460, cy: 224, rx: 72, ry: 12, fill: "#121820", stroke: C.blue, "stroke-width": 1.5 }, g));
      var dk, dx;
      for (dk = 0; dk < 12; dk++) {
        dx = 402 + (dk % 6) * 24;
        els.push(S("circle", { cx: dx, cy: 162 + Math.floor(dk / 6) * 34, r: 4, fill: C.blue, opacity: 0.8 }, g));
      }
      els.push(TX(g, 460, 258, "SCaNN index, computed once offline", { "font-size": 13, "text-anchor": "middle", fill: C.sub }));
      els.push(TX(g, 600, 132, "storage for the SAME 4B-token Wikipedia:", { "font-size": 14, "font-weight": 700, fill: C.ink }));
      els.push(TX(g, 600, 168, "kNN-LM: 1024 floats per token", { "font-size": 13.5, fill: C.sub }));
      els.push(S("rect", { x: 600, y: 178, width: 300, height: 18, rx: 3, fill: C.red, opacity: 0.9 }, g));
      els.push(TX(g, 604, 214, "15 TB", { "font-size": 14, "font-weight": 700, fill: C.ink }));
      els.push(TX(g, 600, 250, "Retro: one key per 64-token chunk", { "font-size": 13.5, fill: C.sub }));
      els.push(S("rect", { x: 600, y: 260, width: 4.3, height: 18, rx: 2, fill: C.teal, opacity: 0.95 }, g));
      els.push(TX(g, 614, 276, "215 Gb  (~70x smaller)", { "font-size": 14, "font-weight": 700, fill: C.teal }));
      els.push(TX(g, 70, 330, "Frozen keys + chunk granularity turn a trillion-key problem into an engineering footnote.", { "font-size": 15, "font-weight": 700, fill: C.teal }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.teal, label: "smaller storage vs kNN-LM" },
        { x: 530, c: C.blue, label: "Retro keys, Wikipedia" },
        { x: 800, c: C.blue, label: "Retro keys, all MassiveText" }
      ]);
      return {
        update: function (tt) {
          stagger(els, clamp(tt * 1.6, 0, 1));
          cnt.set(["70x", "215 Gb", "93 Tb"]);
        }
      };
    });
  /* ============ scene 4 — the Retro block ============ */
  step("Inside the network, a Retro block splices cross-attention between self-attention and the feed-forward (Eq 2). The chunk's hidden states are queries; the encoded neighbours are keys and values (Eq 4). Causality comes from Eq 3: a chunk's neighbour summaries are attended only by its LAST token, so retrieved text influences the following chunk, never the tokens that formed the query. Blocks are interleaved - a Retro block every third block from layer 6.",
    "Eq 2-4: Retro block, chunked cross-attention, one-token causal overlap",
    function (g) {
      var els = [], i;
      var boxes = [[70, "EMB"], [210, "ATTN"], [350, "CCA"], [490, "FFW"], [630, "next layer"]];
      for (i = 0; i < boxes.length; i++) {
        var hot = boxes[i][1] === "CCA";
        els.push(S("rect", {
          x: boxes[i][0], y: 210, width: 110, height: 54, rx: 8,
          fill: hot ? "#2a1520" : "#141b23", stroke: hot ? C.red : C.line, "stroke-width": hot ? 2 : 1.2
        }, g));
        els.push(TX(g, boxes[i][0] + 55, 242, boxes[i][1], {
          "font-size": 16, "text-anchor": "middle", fill: hot ? C.red : (boxes[i][1] === "next layer" ? C.dim : C.ink),
          "font-weight": hot ? 800 : 700
        }));
        if (i < 4) els.push.apply(els, ARW(g, boxes[i][0] + 114, 237, boxes[i + 1][0] - 4, 237, C.sub));
      }
      els.push(S("rect", { x: 315, y: 108, width: 240, height: 46, rx: 8, fill: "#121820", stroke: C.orange, "stroke-width": 1.5 }, g));
      els.push(TX(g, 435, 127, "retrieval encoder", { "font-size": 13.5, "text-anchor": "middle", fill: C.ink, "font-weight": 700 }));
      els.push(TX(g, 435, 145, "2 layers, d' = 896 (~19M params)", { "font-size": 11.5, "text-anchor": "middle", fill: C.dim }));
      els.push.apply(els, ARW(g, 400, 158, 385, 176, C.orange));
      els.push.apply(els, ARW(g, 470, 158, 485, 176, C.orange));
      els.push(S("rect", { x: 350, y: 178, width: 70, height: 22, rx: 5, fill: "#141b23", stroke: C.blue }, g));
      els.push(TX(g, 385, 194, "E1", { "font-size": 12.5, "text-anchor": "middle", fill: C.blue, "font-weight": 700 }));
      els.push(S("rect", { x: 450, y: 178, width: 70, height: 22, rx: 5, fill: "#141b23", stroke: C.blue }, g));
      els.push(TX(g, 485, 194, "E2", { "font-size": 12.5, "text-anchor": "middle", fill: C.blue, "font-weight": 700 }));
      els.push.apply(els, ARW(g, 385, 202, 395, 208, C.blue));
      els.push.apply(els, ARW(g, 485, 202, 440, 208, C.blue));
      els.push(TX(g, 70, 310, "Retro(H, E) = F_fw( C_ca( Attn(H), E ) )        (Eq 2)", { "font-size": 17, "font-weight": 700, fill: C.ink }));
      els.push(TX(g, 70, 340, "Cca: chunk hidden states query the neighbour summaries; only the chunk's LAST token attends (Eq 3)", { "font-size": 13.5, fill: C.sub }));
      els.push(TX(g, 70, 366, "multi-head attention with relative positional encodings on the K/V projections (Eq 4)", { "font-size": 13.5, fill: C.dim }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.orange, label: "params vs same-size baseline" },
        { x: 530, c: C.blue, label: "retrieval encoder params" },
        { x: 800, c: C.red, label: "causal overlap per chunk" }
      ]);
      return {
        update: function (tt) {
          stagger(els, clamp(tt * 1.6, 0, 1));
          cnt.set(["+8-30%", "19M", "1 token"]);
        }
      };
    });

  /* ============ scene 5 — retrofit an existing transformer ============ */
  step("Retrieval does not have to be trained from scratch. Freeze a pre-trained transformer entirely and train only the randomly initialised chunked cross-attention and retrieval encoder - under 10% of a 7B model's weights - on 6M sequences, 3% of the tokens of its pre-training. On Wikitext103 the retrofit starts from the baseline checkpoint (21.53 valid ppl) and ends below the kNN-LM line at 18.46, nearly matching retrieval models trained from scratch.",
    "Sec 4.2 & Fig 5: retrofit on 3% of pre-training tokens; 21.53 -> 18.46 valid ppl",
    function (g) {
      var els = [], i;
      els.push(S("rect", { x: 70, y: 120, width: 220, height: 250, rx: 10, fill: "#121820", stroke: C.line }, g));
      els.push(TX(g, 180, 152, "7B transformer", { "font-size": 15, "text-anchor": "middle", fill: C.ink, "font-weight": 700 }));
      for (i = 0; i < 4; i++) {
        els.push(S("rect", { x: 90, y: 168 + i * 30, width: 180, height: 24, rx: 5, fill: "#141b23", stroke: C.line }, g));
        els.push(TX(g, 180, 185 + i * 30, "frozen weights", { "font-size": 11.5, "text-anchor": "middle", fill: C.dim }));
      }
      els.push(S("rect", { x: 90, y: 292, width: 180, height: 26, rx: 5, fill: "#2a1520", stroke: C.red, "stroke-width": 1.6 }, g));
      els.push(TX(g, 180, 310, "Cca  (trainable)", { "font-size": 12.5, "text-anchor": "middle", fill: C.red, "font-weight": 700 }));
      els.push(S("rect", { x: 90, y: 324, width: 180, height: 26, rx: 5, fill: "#173229", stroke: C.teal, "stroke-width": 1.6 }, g));
      els.push(TX(g, 180, 342, "encoder (trainable)", { "font-size": 12.5, "text-anchor": "middle", fill: C.teal, "font-weight": 700 }));
      els.push(S("line", { x1: 400, y1: 360, x2: 920, y2: 360, stroke: C.line, "stroke-width": 1.5 }, g));
      els.push(S("line", { x1: 400, y1: 360, x2: 400, y2: 130, stroke: C.line, "stroke-width": 1.5 }, g));
      els.push(TX(g, 404, 124, "valid ppl", { "font-size": 12, fill: C.dim }));
      els.push(TX(g, 916, 380, "sequences trained (6M = 3% of pre-training tokens)", { "font-size": 12, "text-anchor": "end", fill: C.dim }));
      els.push(S("line", { x1: 410, y1: 163, x2: 910, y2: 163, stroke: C.dim, "stroke-width": 2, "stroke-dasharray": "6 5" }, g));
      els.push(TX(g, 640, 152, "frozen baseline 21.53", { "font-size": 13, fill: C.dim }));
      var curve = S("polyline", { points: "", fill: "none", stroke: C.teal, "stroke-width": 2.5 }, g);
      els.push(curve);
      els.push(TX(g, 700, 336, "Retrofit -> 18.46", { "font-size": 13.5, "font-weight": 700, fill: C.teal }));
      els.push(TX(g, 70, 400, "Only the new weights train: <10% of parameters, 3% of pre-training tokens.", { "font-size": 14.5, "font-weight": 700, fill: C.sub }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.teal, label: "of pre-training tokens" },
        { x: 530, c: C.red, label: "of 7B weights trained" },
        { x: 800, c: C.blue, label: "valid ppl after retrofit" }
      ]);
      var total = 0;
      return {
        update: function (tt) {
          stagger(els.filter(function (e) { return e !== curve; }), clamp(tt * 1.6, 0, 1));
          total = clamp((tt - 0.25) / 0.7, 0, 1);
          var pts = [], n = 9;
          for (var p = 0; p < n; p++) {
            var f = p / (n - 1);
            if (f > total) break;
            var xs = [410, 500, 560, 640, 740, 840, 910];
            var ys = [163, 163, 180, 230, 285, 312, 317];
            var fi = f * (xs.length - 1), i0 = Math.floor(fi);
            var fr = fi - i0;
            pts.push((xs[i0] + (xs[Math.min(i0 + 1, xs.length - 1)] - xs[i0]) * fr).toFixed(1) + "," +
                     (ys[i0] + (ys[Math.min(i0 + 1, ys.length - 1)] - ys[i0]) * fr).toFixed(1));
          }
          curve.setAttribute("points", pts.length ? pts.join(" ") : "410,163");
          cnt.set(["3%", "<10%", "18.46"]);
        }
      };
    });

  /* ============ scene 6 — headline: the database is the scaling axis ============ */
  step("Headline result. On Wikitext103 test, the 7B-class baseline sits at 22.96 perplexity; a re-implemented kNN-LM reaches 19.54; Retro on Wikipedia matches it at 18.97. Scaling the retrieval database is what pulls away: C4 (174B tokens) gives 10.23, and full MassiveText (1792B tokens) 3.92 - with the same parameters. On The Pile the same 7.5B model beats its baseline on all 15 test subsets and outperforms Jurassic-1 (178B) and Gopher (280B) on a majority. Leakage-filtered curves (Fig 6) show the gain is retrieval, not memorisation.",
    "Table 4 (Wikitext103), Fig 4 (The Pile), Table 5 (NQ), Fig 6 (leakage)",
    function (g) {
      var els = [];
      var rows = [
        { lab: "7B baseline", v: 22.96, dis: "22.96", col: C.dim },
        { lab: "kNN-LM (Wikipedia 4B)", v: 19.54, dis: "19.54", col: C.blue },
        { lab: "Retro (Wikipedia 4B)", v: 18.97, dis: "18.97", col: C.teal },
        { lab: "Retro (C4, 174B)", v: 10.23, dis: "10.23", col: C.teal },
        { lab: "Retro (MassiveText 1.75T)", v: 3.92, dis: "3.92", col: C.orange }
      ];
      var bars = [];
      for (var i = 0; i < rows.length; i++) {
        bars.push(barRow(g, 260, 130 + i * 44, 520, rows[i], 520 / 22.96, rows[i].col));
      }
      els.push(TX(g, 260, 104, "Wikitext103 TEST perplexity (lower is better)", { "font-size": 15, "font-weight": 700, fill: C.ink }));
      els.push(TX(g, 60, 368, "The Pile: 7.5B Retro beats its 7B baseline on all 15 subsets; beats Jurassic-1 (178B) & Gopher (280B) on a majority", { "font-size": 13.5, fill: C.sub }));
      els.push(TX(g, 60, 392, "Leakage-filtered to <=8 overlapping contiguous tokens, the gain survives (Fig 6); NQ exact match 45.5 (Table 5)", { "font-size": 13.5, fill: C.dim }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.orange, label: "Wikitext103 test ppl, 1.75T DB" },
        { x: 530, c: C.teal, label: "vs params of giants it beats" },
        { x: 800, c: C.blue, label: "NQ exact match, Retro 7.5B" }
      ]);
      return {
        update: function (tt) {
          for (var k = 0; k < bars.length; k++) bars[k].set(clamp(tt * 1.3 - k * 0.06, 0, 1));
          stagger(els, clamp(tt * 1.6, 0, 1));
          cnt.set(["3.92", "25x", "45.5"]);
        }
      };
    });

  /* ============ mount ============ */
  function mount(el) {
    if (!el) return;
    if (el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.background = C.bg;
    root.style.borderRadius = "12px";
    root.style.padding = "10px 10px 8px";
    root.style.boxShadow = "0 2px 18px rgba(0,0,0,0.45)";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block" }, root);
    TX(svg, 24, 54, "Retro: Retrieving from Trillions of Tokens", {
      "font-size": 30, "font-weight": 800, fill: C.ink
    });
    TX(svg, 24, 84, "Borgeaud et al. (ICML 2022) - chunk retrieval from 1.75T tokens lets 7.5B Retro match 25x-larger models", {
      "font-size": 15, fill: C.sub
    });
    S("line", { x1: 24, y1: 496, x2: 936, y2: 496, stroke: C.line }, svg);
    var capTx = null, indTx = null, btnPrev, btnPause, btnNext;
    var scenes = STEPS.map(function (st) {
      var g = S("g", { style: "display:none" }, svg);
      var ft = TX(g, 24, 522, st.footer, { "font-size": 14.5, fill: C.dim });
      var scene = st.build(g);
      return { g: g, scene: scene, st: st, ft: ft };
    });
    var DUR = 2600, HOLD = 500;
    var bar = document.createElement("div");
    bar.style.cssText = "display:flex;align-items:center;gap:10px;margin-top:8px;";
    function mkBtn(txt) {
      var b = document.createElement("button");
      b.textContent = txt;
      b.style.cssText = "background:#141b23;color:#eef3f8;border:1px solid " + C.line + ";border-radius:8px;padding:6px 14px;font-size:14px;cursor:pointer;";
      return b;
    }
    btnPrev = mkBtn("Prev"); btnPause = mkBtn("Pause"); btnNext = mkBtn("Next");
    capTx = document.createElement("span");
    capTx.style.cssText = "flex:1;color:" + C.sub + ";font-size:13.5px;line-height:1.4;";
    indTx = document.createElement("span");
    indTx.style.cssText = "color:" + C.dim + ";font-size:13px;white-space:nowrap;";
    bar.appendChild(btnPrev); bar.appendChild(btnPause); bar.appendChild(btnNext);
    bar.appendChild(capTx); bar.appendChild(indTx);
    root.appendChild(bar);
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
      scenes[state.idx].scene.update(clamp(state.t, 0, 1));
      scenes[state.idx].ft.setAttribute("opacity", 1);
      capTx.textContent = scenes[state.idx].st.caption;
      indTx.textContent = "step " + (state.idx + 1) + " / " + scenes.length;
      btnPause.textContent = state.playing ? "Pause" : "Play";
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
    btnPrev.onclick = function () { state.idx = (state.idx - 1 + scenes.length) % scenes.length; state.t = 1; state.playing = false; render(); };
    btnNext.onclick = function () { state.idx = (state.idx + 1) % scenes.length; state.t = 1; state.playing = false; render(); };
    btnPause.onclick = function () { state.playing = !state.playing; state.last = 0; render(); };
    state.raf = requestAnimationFrame(tick);
    render();
    el._pwaDestroy = function () {
      if (state.raf) cancelAnimationFrame(state.raf);
      el.removeChild(root);
      el._pwaDestroy = null;
    };
  }

  window.PaperAnim = { mount: mount };
})();