/* m3-embedding-acl2024 — animated explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/m3-embedding-acl2024.js"></script>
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
  /* staggered window: 0 before a, 0..1 inside, 1 after b */
  function win(t, a, b) { return ease(clamp((t - a) / (b - a), 0, 1)); }

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  /* ---------- scene registry ---------- */
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function head(g, str) { TX(g, 40, 148, str, { "font-size": 22, "font-weight": 700, fill: C.ink }); }
  function mono(str) { return { "font-family": "ui-monospace,SFMono-Regular,Menlo,monospace", fill: C.ink }; }

  /* ================================================================
   * Scene 1 — one encoder, three retrievers
   * ============================================================== */
  step(
    "One XLM-RoBERTa encoder is read out three ways: a dense [CLS] vector, sparse token weights, and multi-vector token embeddings.",
    "Dense = coarse · sparse = fine · multi-vec = finest — all from the SAME encoder pass.",
    function (g) {
      head(g, "Three readouts from ONE encoder pass");

      /* inputs */
      S("rect", { x: 50, y: 186, width: 220, height: 60, rx: 10, fill: "#151b23", stroke: C.line }, g);
      TX(g, 66, 212, "query", { fill: C.ink, "font-size": 16, "font-weight": 700 });
      TX(g, 66, 234, "any of 194 languages", { "font-size": 14 });
      S("rect", { x: 50, y: 286, width: 220, height: 60, rx: 10, fill: "#151b23", stroke: C.line }, g);
      TX(g, 66, 312, "passage", { fill: C.ink, "font-size": 16, "font-weight": 700 });
      TX(g, 66, 334, "up to 8192 tokens", { "font-size": 14 });

      /* encoder */
      var enc = S("rect", { x: 350, y: 206, width: 230, height: 120, rx: 12, fill: "#12241f", stroke: C.teal, "stroke-width": 2 }, g);
      TX(g, 465, 252, "XLM-RoBERTa-large", { x: 465, fill: C.ink, "font-size": 17, "font-weight": 800, "text-anchor": "middle" });
      TX(g, 465, 278, "ONE encoder, shared", { x: 465, fill: C.teal, "font-size": 14, "text-anchor": "middle" });

      var aQ = S("line", { x1: 270, y1: 216, x2: 270, y2: 216, stroke: C.teal, "stroke-width": 2 }, g);
      var aD = S("line", { x1: 270, y1: 316, x2: 270, y2: 316, stroke: C.teal, "stroke-width": 2 }, g);

      /* three readouts */
      function readout(y, color, name, note, drawDots) {
        var grp = S("g", { opacity: 0 }, g);
        S("rect", { x: 640, y: y - 30, width: 270, height: 62, rx: 10, fill: "#151b23", stroke: color }, grp);
        drawDots(grp, y, color);
        TX(grp, 656, y - 12, name, { fill: color, "font-size": 16, "font-weight": 700 });
        TX(grp, 656, y + 20, note, { "font-size": 13.5 });
        var ln = S("line", { x1: 580, y1: 266, x2: 580, y2: y, stroke: color, "stroke-width": 2, opacity: 0 }, g);
        return { grp: grp, ln: ln };
      }
      var dense = readout(186, C.teal, "dense", "[CLS] → 1 vector, coarse", function (p, y, c) {
        for (var i = 0; i < 3; i++) S("circle", { cx: 886 - i * 14, cy: y - 4, r: 5, fill: c }, p);
      });
      var sparse = readout(266, C.orange, "sparse (lex)", "tokens → term weights", function (p, y, c) {
        var ws = [4, 6, 3, 5, 4, 2, 5];
        for (var i = 0; i < ws.length; i++) S("circle", { cx: 838 + i * 10, cy: y - 4, r: ws[i], fill: c, opacity: 0.85 }, p);
      });
      var mv = readout(346, C.purple, "multi-vector", "tokens → vectors, finest", function (p, y, c) {
        for (var i = 0; i < 7; i++) S("rect", { x: 836 + i * 9, y: y - 16, width: 5, height: 22, rx: 2, fill: c, opacity: 0.85 }, p);
      });
      var outs = [dense, sparse, mv];

      return {
        update: function (t) {
          var a = win(t, 0.02, 0.2);
          aQ.setAttribute("x2", lerp(270, 350, a)); aQ.setAttribute("y2", lerp(216, 250, a));
          aD.setAttribute("x2", lerp(270, 350, a)); aD.setAttribute("y2", lerp(316, 282, a));
          for (var i = 0; i < outs.length; i++) {
            var o = outs[i], w = win(t, 0.3 + i * 0.14, 0.44 + i * 0.14);
            o.grp.setAttribute("opacity", w);
            o.ln.setAttribute("x2", lerp(580, 640, w));
            o.ln.setAttribute("opacity", w > 0 ? 1 : 0);
          }
          enc.setAttribute("stroke-width", 2 + win(t, 0.15, 0.35));
        }
      };
    }
  );

  /* ================================================================
   * Scene 2 — the ensemble score re-ranks (toy example)
   * ============================================================== */
  step(
    "Scores of three modes are fused as s_inter = 1.0·dense + 0.3·lex + 1.0·mul; on toy scores the ensemble flips which document ranks first.",
    "Toy scores: d1 1.41 vs d2 1.40 — dense alone (0.78 vs 0.62) would rank d2 first.",
    function (g) {
      head(g, "The ensemble teacher s_inter");
      TX(g, 480, 186, "s_inter = 1.0 · s_dense + 0.3 · s_lex + 1.0 · s_mul",
        Object.assign({ x: 480, "font-size": 19, "text-anchor": "middle" }, mono()));

      var docs = [
        { id: "d1", d: 0.62, s: 0.80, m: 0.55, tot: 1.41, lab: "1.41" },
        { id: "d2", d: 0.78, s: 0.05, m: 0.60, tot: 1.395, lab: "1.40" },
        { id: "d3", d: 0.30, s: 0.10, m: 0.25, tot: 0.58, lab: "0.58" }
      ];
      var rows = [], i, d;
      for (i = 0; i < docs.length; i++) {
        d = docs[i];
        var y = 240 + i * 74;
        var top = (i === 0);
        TX(g, 56, y + 5, d.id, { fill: top ? C.teal : C.ink, "font-size": 17, "font-weight": 800 });
        TX(g, 100, y + 5, d.d.toFixed(2) + "  " + d.s.toFixed(2) + "  " + d.m.toFixed(2),
          Object.assign({ "font-size": 14 }, mono()));
        TX(g, 250, y + 5, "(dense  lex  mul)", { "font-size": 12, fill: C.dim });
        var bar = S("rect", { x: 430, y: y - 12, width: 0, height: 20, rx: 4, fill: top ? C.teal : (i === 1 ? C.grey : C.line) }, g);
        var val = TX(g, 440, y + 3, "", { fill: C.ink, "font-size": 15, "font-weight": 700 });
        var badge = S("g", { opacity: 0 }, g);
        S("circle", { cx: 790, cy: y - 2, r: 15, fill: "none", stroke: top ? C.teal : C.dim, "stroke-width": 2 }, badge);
        TX(badge, 790, y + 4, "#" + (i + 1), { x: 790, fill: top ? C.teal : C.sub, "font-size": 14, "font-weight": 800, "text-anchor": "middle" });
        rows.push({ bar: bar, val: val, badge: badge, doc: d });
      }

      /* the flip note */
      var note = S("g", { opacity: 0 }, g);
      S("rect", { x: 56, y: 436, width: 848, height: 40, rx: 8, fill: "#1a1520", stroke: C.orange, "stroke-width": 1 }, note);
      TX(note, 74, 461, "Dense alone picks d2 (0.78) — fused s_inter flips d1 ahead: 1.41 vs 1.40.", { fill: C.orange, "font-size": 15, "font-weight": 600 });

      return {
        update: function (t) {
          for (var j = 0; j < rows.length; j++) {
            var r = rows[j], w = win(t, 0.08 + j * 0.16, 0.24 + j * 0.16);
            r.bar.setAttribute("width", (r.doc.tot / 1.6) * 300 * w);
            r.val.setAttribute("x", 438 + (r.doc.tot / 1.6) * 300 * w);
            r.val.textContent = w > 0.95 ? r.doc.lab : "";
            r.badge.setAttribute("opacity", win(t, 0.55, 0.7));
          }
          note.setAttribute("opacity", win(t, 0.75, 0.9));
        }
      };
    }
  );

  /* ================================================================
   * Scene 3 — self-KD ablation (Table 5, MIRACL nDCG@10)
   * ============================================================== */
  step(
    "The ensemble score is distilled back into each mode as its own teacher — removing self-KD collapses the sparse mode from 53.9 to 36.7.",
    "Table 5 (MIRACL nDCG@10): sparse loses 17.2 pts without self-KD; dense 69.2→68.7, multi-vec 70.5→69.3.",
    function (g) {
      head(g, "Self-KD: the model teaches itself");
      TX(g, 40, 178, "Teacher = the model's OWN s_inter — no external model.", { "font-size": 15 });

      /* legend */
      S("rect", { x: 660, y: 164, width: 14, height: 14, rx: 3, fill: C.red }, g);
      TX(g, 680, 176, "w/o self-KD", { "font-size": 14 });
      S("rect", { x: 790, y: 164, width: 14, height: 14, rx: 3, fill: C.teal }, g);
      TX(g, 810, 176, "w/ self-KD", { "font-size": 14 });

      var base = 452, hmax = 250, vmax = 80;
      S("line", { x1: 80, y1: base, x2: 920, y2: base, stroke: C.line, "stroke-width": 2 }, g);
      var groups = [
        { name: "Dense", off: 260, a: 68.7, b: 69.2 },
        { name: "Sparse", off: 500, a: 36.7, b: 53.9 },
        { name: "Multi-vec", off: 740, a: 69.3, b: 70.5 }
      ];
      var bars = [], i;
      for (i = 0; i < groups.length; i++) {
        var gr = groups[i];
        TX(g, gr.off + 25, 476, gr.name, { x: gr.off + 25, "font-size": 15, fill: C.sub, "text-anchor": "middle" });
        var pa = S("rect", { x: gr.off, y: base, width: 44, height: 0, rx: 4, fill: C.red }, g);
        var pb = S("rect", { x: gr.off + 56, y: base, width: 44, height: 0, rx: 4, fill: C.teal }, g);
        var ta = TX(g, gr.off + 22, base - 6, "", { "font-size": 14, "text-anchor": "middle" });
        var tb = TX(g, gr.off + 78, base - 6, "", { "font-size": 14, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
        bars.push({ gr: gr, pa: pa, pb: pb, ta: ta, tb: tb });
      }
      /* sparse delta callout */
      var callout = S("g", { opacity: 0 }, g);
      TX(callout, 528, 240, "+17.2", { x: 528, fill: C.orange, "font-size": 20, "font-weight": 800, "text-anchor": "middle" });
      TX(callout, 528, 260, "MIRACL", { x: 528, fill: C.dim, "font-size": 12, "text-anchor": "middle" });

      return {
        update: function (t) {
          for (var j = 0; j < bars.length; j++) {
            var b = bars[j], w = win(t, 0.08 + j * 0.14, 0.26 + j * 0.14);
            var ha = (b.gr.a / vmax) * hmax * w, hb = (b.gr.b / vmax) * hmax * w;
            b.pa.setAttribute("height", ha); b.pa.setAttribute("y", base - ha);
            b.pb.setAttribute("height", hb); b.pb.setAttribute("y", base - hb);
            b.ta.setAttribute("y", base - ha - 6); b.ta.textContent = w > 0.9 ? b.gr.a.toFixed(1) : "";
            b.tb.setAttribute("y", base - hb - 6); b.tb.textContent = w > 0.9 ? b.gr.b.toFixed(1) : "";
          }
          callout.setAttribute("opacity", win(t, 0.6, 0.78));
        }
      };
    }
  );

  /* ================================================================
   * Scene 4 — batching 8192-token training (Figure 3)
   * ============================================================== */
  step(
    "Length-grouped buckets, split-batch and gradient checkpointing let the batch grow over 20× at 8192 tokens; gradients are broadcast across GPUs.",
    "Stage 3: 24× A800-80GB, ~6000 warm-up steps, then self-KD fine-tuning on 1.2B pairs / 194 languages.",
    function (g) {
      head(g, "Training at 8192 tokens without OOM");

      /* left: length buckets */
      TX(g, 60, 196, "Data grouped & sampled by length", { "font-size": 15, fill: C.ink, "font-weight": 600 });
      var blen = [
        { L: "128", w: 46 }, { L: "1024", w: 86 }, { L: "4096", w: 130 }, { L: "8192", w: 176 }
      ];
      var buckets = [], i;
      for (i = 0; i < blen.length; i++) {
        var y = 216 + i * 58;
        S("rect", { x: 60, y: y, width: blen[i].w, height: 40, rx: 6, fill: "#151b23", stroke: C.blue, "stroke-width": 1.5 }, g);
        TX(g, 60 + blen[i].w / 2, y + 26, blen[i].L, { x: 60 + blen[i].w / 2, "font-size": 14, "text-anchor": "middle" });
        var n = 2 + i;
        var dots = S("g", { opacity: 0 }, g);
        for (var k = 0; k < n; k++) S("circle", { cx: 260 + k * 16, cy: y + 20, r: 5, fill: C.teal }, dots);
        TX(g, 260 + n * 16 + 8, y + 25, "same-length batch", { "font-size": 12.5 });
        buckets.push(dots);
      }

      /* right: split-batch + broadcast across GPUs */
      var gp = [];
      for (i = 0; i < 3; i++) {
        var gy = 210 + i * 84;
        S("rect", { x: 620, y: gy, width: 170, height: 56, rx: 8, fill: "#12241f", stroke: C.teal, "stroke-width": 1.5 }, g);
        TX(g, 705, gy + 34, "GPU " + (i + 1), { x: 705, "font-size": 15, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
        gp.push({ y: gy });
      }
      TX(g, 705, 196, "Split-batch + cross-GPU broadcast", { x: 705, "font-size": 15, fill: C.ink, "font-weight": 600, "text-anchor": "middle" });
      var bcast = [];
      for (i = 0; i < 2; i++) {
        var y1 = gp[i].y + 56, y2 = gp[i + 1].y;
        var bl = S("line", { x1: 668, y1: y1, x2: 668, y2: y1, stroke: C.orange, "stroke-width": 2 }, g);
        var br = S("line", { x1: 742, y1: y1, x2: 742, y2: y1, stroke: C.orange, "stroke-width": 2 }, g);
        bcast.push({ bl: bl, br: br, y1: y1, y2: y2 });
      }
      var inB = S("line", { x1: 560, y1: 300, x2: 560, y2: 300, stroke: C.teal, "stroke-width": 2 }, g);
      TX(g, 500, 296, "batch", { "font-size": 14 });

      var stat = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 448, width: 844, height: 36, rx: 8, fill: "#141a22", stroke: C.line }, stat);
      TX(stat, 78, 472, "Batch size grows > 20× at 8192 tokens — no padding waste, no OOM.", { fill: C.teal, "font-size": 15, "font-weight": 600 });

      return {
        update: function (t) {
          for (var j = 0; j < buckets.length; j++) buckets[j].setAttribute("opacity", win(t, 0.06 + j * 0.09, 0.16 + j * 0.09));
          inB.setAttribute("x2", lerp(560, 620, win(t, 0.4, 0.55)));
          for (var q = 0; q < bcast.length; q++) {
            var b = bcast[q], w = win(t, 0.55 + q * 0.12, 0.7 + q * 0.12);
            b.bl.setAttribute("y2", lerp(b.y1, b.y2, w));
            b.br.setAttribute("y2", lerp(b.y1, b.y2, w));
          }
          stat.setAttribute("opacity", win(t, 0.8, 0.94));
        }
      };
    }
  );

  /* ================================================================
   * Scene 5 — headline results
   * ============================================================== */
  step(
    "M3-Embedding leads MIRACL (71.5 avg nDCG@10) and stays strong on long-document retrieval: MLDR 65.0 and NarrativeQA 61.7.",
    "Tables 1/3/4: one model beats BM25, mE5-large and OpenAI embeddings.",
    function (g) {
      head(g, "One model, SOTA on three benchmarks");

      /* MIRACL bars */
      var base = 420, hmax = 200, vmax = 80;
      S("line", { x1: 90, y1: base, x2: 560, y2: base, stroke: C.line, "stroke-width": 2 }, g);
      TX(g, 90, 196, "MIRACL · 18 languages · nDCG@10 avg (Table 1)", { "font-size": 15, fill: C.ink, "font-weight": 600 });
      var mir = [
        { n: "BM25", v: 31.9, c: C.grey },
        { n: "mE5-large", v: 66.6, c: C.grey },
        { n: "M3 (all)", v: 71.5, c: C.teal }
      ];
      var bars = [], i;
      for (i = 0; i < mir.length; i++) {
        var x = 140 + i * 140;
        var b = S("rect", { x: x, y: base, width: 64, height: 0, rx: 5, fill: mir[i].c }, g);
        var tv = TX(g, x + 32, base - 8, "", { x: x + 32, "font-size": 16, "text-anchor": "middle", fill: mir[i].c === C.grey ? C.sub : C.ink, "font-weight": 800 });
        TX(g, x + 32, 446, mir[i].n, { x: x + 32, "font-size": 14, "text-anchor": "middle" });
        bars.push({ b: b, tv: tv, d: mir[i] });
      }

      /* right: two stat cards */
      function card(y, title, big, sub) {
        var grp = S("g", { opacity: 0 }, g);
        S("rect", { x: 620, y: y, width: 290, height: 96, rx: 10, fill: "#151b23", stroke: C.line }, grp);
        TX(grp, 640, y + 26, title, { fill: C.sub, "font-size": 14 });
        TX(grp, 640, y + 62, big, { fill: C.teal, "font-size": 30, "font-weight": 800 });
        TX(grp, 640, y + 84, sub, { fill: C.dim, "font-size": 13 });
        return grp;
      }
      var c1 = card(200, "MLDR — long-document retrieval", "65.0", "M3 All (Table 3) · sparse 62.2");
      var c2 = card(320, "NarrativeQA — long-document QA", "61.7", "M3 All vs 51.6 text-embedding-3-large");

      return {
        update: function (t) {
          for (var j = 0; j < bars.length; j++) {
            var w = win(t, 0.05 + j * 0.13, 0.2 + j * 0.13);
            var h = (bars[j].d.v / vmax) * hmax * w;
            bars[j].b.setAttribute("height", h);
            bars[j].b.setAttribute("y", base - h);
            bars[j].tv.setAttribute("y", base - h - 8);
            bars[j].tv.textContent = w > 0.9 ? bars[j].d.v.toFixed(1) : "";
          }
          c1.setAttribute("opacity", win(t, 0.5, 0.66));
          c2.setAttribute("opacity", win(t, 0.62, 0.78));
        }
      };
    }
  );

  /* ================================================================
   * Engine (same structure as wav2vec2 / rho1 animations)
   * ============================================================== */
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) { try { el._pwaDestroy(); } catch (e) {} }
    var root = document.createElement("div");
    root.style.background = C.bg;
    root.style.borderRadius = "14px";
    root.style.overflow = "hidden";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", role: "img" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "M3-Embedding: one encoder, three retrievers", { fill: C.ink, "font-size": 33, "font-weight": 800 });
    TX(svg, 40, 84, "Multi-Linguality · Multi-Functionality · Multi-Granularity — via self-KD (ACL Findings 2024)", { "font-size": 17 });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      var api = st.build(g);
      return { g: g, st: st, api: api };
    });

    /* controls */
    var style = document.createElement("style");
    style.textContent =
      ".pwa-ctl{display:flex;align-items:center;gap:10px;padding:10px 14px;background:#11161d;border-top:1px solid " + C.line + ";font:14px/1.4 system-ui,sans-serif;color:" + C.sub + "}" +
      ".pwa-ctl button{min-height:44px;padding:8px 16px;border-radius:8px;border:1px solid " + C.line + ";background:#1a222c;color:" + C.ink + ";font-size:14px;cursor:pointer}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;border-color:#3b82f6;color:#fff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;border-color:#2dd4bf;color:#04211a}" +
      ".pwa-ctl .pwa-cap{flex:1 1 240px;min-width:0}" +
      ".pwa-ctl .pwa-ind{white-space:nowrap;color:" + C.dim + "}";
    document.head.appendChild(style);
    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    bar.innerHTML =
      '<button class="pwa-nav" type="button">◀ Prev</button>' +
      '<button class="pwa-play" type="button">Pause</button>' +
      '<button class="pwa-nav" type="button">Next ▶</button>' +
      '<div class="pwa-cap"></div><div class="pwa-ind"></div>';
    root.appendChild(bar);
    var bPrev = bar.children[0], bPlay = bar.children[1], bNext = bar.children[2];
    var capTx = bar.querySelector(".pwa-cap"), indTx = bar.querySelector(".pwa-ind");

    var qs = new URLSearchParams(location.search);
    var q = parseInt(qs.get("step"), 10);
    var idx = (!isNaN(q) && q >= 1 && q <= scenes.length) ? q - 1 : 0;
    var t = 1, playing = false, last = 0, raf = 0;
    if (!isNaN(q)) playing = false;
    else if (!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches)) playing = true;

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? null : "none");
      var sc = scenes[idx];
      sc.api.update(clamp(t, 0, 1));
      footerTx.textContent = sc.st.footer;
      capTx.textContent = sc.st.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
    }
    function tick(ts) {
      raf = requestAnimationFrame(tick);
      if (!last) last = ts;
      var dt = ts - last; last = ts;
      if (!playing) return;
      t += dt / DUR;
      if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      render();
    }
    bPlay.addEventListener("click", function () {
      playing = !playing; last = 0;
      bPlay.textContent = playing ? "Pause" : "Play";
    });
    bPrev.addEventListener("click", function () { idx = (idx - 1 + scenes.length) % scenes.length; t = 1; render(); });
    bNext.addEventListener("click", function () { idx = (idx + 1) % scenes.length; t = 1; render(); });

    render();
    raf = requestAnimationFrame(tick);

    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      if (style.parentNode) style.parentNode.removeChild(style);
      if (root.parentNode) root.parentNode.removeChild(root);
      el._pwaDestroy = null;
    };
  }

  window.PaperAnim = { mount: mount };
})();