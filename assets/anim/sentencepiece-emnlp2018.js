/* SentencePiece (EMNLP 2018) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/sentencepiece-emnlp2018.js"></script>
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
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  function fmt(n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ","); }

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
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
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ============ scene 1 — pretokenization destroys whitespace ============ */
  step("1. The problem: pretokenization throws whitespace away.",
    "Pretokenizers assume spaces; Japanese has none — whitespace is destroyed before the model sees it",
    function (g) {
      TX(g, 40, 142, "Every NMT pipeline pretokenizes first — and that step deletes whitespace.", { "font-size": 17, fill: C.sub });
      /* English row */
      var en = S("g", { opacity: 0 }, g);
      TX(en, 40, 196, "raw:", { "font-size": 15, fill: C.dim });
      TX(en, 90, 196, "Hello world.", { "font-size": 20, fill: C.ink, "font-family": "monospace" });
      S("path", { d: "M248 190 L266 190 M258 184 L268 190 L258 196", stroke: C.sub, fill: "none", "stroke-width": 1.5 }, en);
      S("rect", { x: 276, y: 172, width: 96, height: 34, rx: 6, fill: "#1a222c", stroke: C.line }, en);
      TX(en, 324, 194, "Hello", { "font-size": 17, fill: C.ink, "text-anchor": "middle" });
      S("rect", { x: 384, y: 172, width: 96, height: 34, rx: 6, fill: "#1a222c", stroke: C.line }, en);
      TX(en, 432, 194, "world", { "font-size": 17, fill: C.ink, "text-anchor": "middle" });
      TX(en, 496, 196, "✗ space gone", { "font-size": 16, fill: C.red });
      /* Japanese row */
      var ja = S("g", { opacity: 0 }, g);
      TX(ja, 40, 286, "raw:", { "font-size": 15, fill: C.dim });
      TX(ja, 90, 286, "▁▁▁▁▁▁▁", { "font-size": 20, fill: C.ink });
      TX(ja, 90, 314, "(a sentence in a language with no word separators)", { "font-size": 14, fill: C.dim });
      S("path", { d: "M240 280 L280 280 M272 274 L282 280 L272 286", stroke: C.sub, fill: "none", "stroke-width": 1.5 }, ja);
      S("rect", { x: 296, y: 262, width: 330, height: 34, rx: 6, fill: "#1a222c", stroke: C.line }, ja);
      TX(ja, 461, 284, "one giant token — no spaces to split on", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
      var note = TX(g, 40, 366, "The model only ever sees word ids; the spaces are gone for good, and decoding can never be exact.", { "font-size": 16, fill: C.dim, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.red, label: "spaces kept by pretokenizers" },
        { x: 500, c: C.orange, label: "Japanese sentence → 1 token" },
        { x: 800, c: C.blue, label: "reversible?" }
      ]);
      return {
        update: function (t) {
          en.setAttribute("opacity", ease(clamp(t / 0.3, 0, 1)));
          ja.setAttribute("opacity", ease(clamp((t - 0.35) / 0.3, 0, 1)));
          note.setAttribute("opacity", ease(clamp((t - 0.7) / 0.25, 0, 1)));
          ctr.set(["0", "1", "✗"]);
        }
      };
    });

  /* ============ scene 2 — whitespace becomes U+2581 ============ */
  step("2. SentencePiece's fix: whitespace becomes the symbol ▁ (U+2581).",
    "Normalize (NFKC), then escape each space as U+2581 ▁ — whitespace becomes ordinary data the model learns",
    function (g) {
      TX(g, 40, 150, "raw text", { "font-size": 15, fill: C.dim });
      TX(g, 40, 196, "Hello world.", { "font-size": 22, fill: C.ink, "font-family": "monospace" });
      var sp = S("rect", { x: 106, y: 178, width: 14, height: 24, rx: 3, fill: C.orange, opacity: 0.25 }, g);
      var spT = TX(g, 113, 196, "␣", { "font-size": 22, fill: C.orange, "text-anchor": "middle", "font-family": "monospace" });
      S("path", { d: "M113 214 L113 244 M107 236 L113 246 L119 236", stroke: C.sub, fill: "none", "stroke-width": 1.5 }, g);
      TX(g, 40, 262, "escaped stream", { "font-size": 15, fill: C.dim });
      TX(g, 40, 308, "Hello world.", { "font-size": 22, fill: C.ink, "font-family": "monospace" });
      var bl = S("rect", { x: 106, y: 290, width: 14, height: 24, rx: 3, fill: C.teal, opacity: 0 }, g);
      var blT = TX(g, 113, 308, "▁", { "font-size": 22, fill: C.teal, "text-anchor": "middle", "font-family": "monospace", opacity: 0 });
      /* side notes */
      var n1 = TX(g, 320, 190, "▁ is a NORMAL symbol, not a delimiter —", { "font-size": 16, fill: C.sub, opacity: 0 });
      var n2 = TX(g, 320, 216, "the model learns it exactly like any other piece.", { "font-size": 16, fill: C.sub, opacity: 0 });
      var n3 = TX(g, 320, 268, "First, normalization (Unicode NFKC + a hand-written", { "font-size": 15, fill: C.dim, opacity: 0 });
      var n4 = TX(g, 320, 290, "FST) folds ﬁ→fi and full-width→half-width, so every", { "font-size": 15, fill: C.dim, opacity: 0 });
      var n5 = TX(g, 320, 312, "language feeds the trainer the same clean stream.", { "font-size": 15, fill: C.dim, opacity: 0 });
      var lossless = TX(g, 40, 372, "Nothing is lost: swapping ▁ back for a space reproduces the input exactly.", { "font-size": 16, fill: C.teal, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "the whitespace symbol" },
        { x: 500, c: C.orange, label: "space → symbol" },
        { x: 800, c: C.blue, label: "inverse mapping" }
      ]);
      return {
        update: function (t) {
          var m = ease(clamp(t / 0.45, 0, 1));
          spT.setAttribute("opacity", 1 - m);
          blT.setAttribute("opacity", m);
          bl.setAttribute("opacity", 0.25 * (1 - m) + 0.3 * m);
          n1.setAttribute("opacity", ease(clamp((t - 0.35) / 0.2, 0, 1)));
          n2.setAttribute("opacity", ease(clamp((t - 0.45) / 0.2, 0, 1)));
          n3.setAttribute("opacity", ease(clamp((t - 0.55) / 0.2, 0, 1)));
          n4.setAttribute("opacity", ease(clamp((t - 0.62) / 0.2, 0, 1)));
          n5.setAttribute("opacity", ease(clamp((t - 0.69) / 0.2, 0, 1)));
          lossless.setAttribute("opacity", ease(clamp((t - 0.8) / 0.2, 0, 1)));
          ctr.set(["U+2581", "1 : 1", "✓"]);
        }
      };
    });

  /* ============ scene 3 — train on the raw stream ============ */
  step("3. Training reads the raw stream — no pre-tokenization step at all.",
    "spm_train on the raw escaped stream: a heap keeps N merges at O(N log N); KFTT holds 440,000 sentences",
    function (g) {
      TX(g, 40, 142, "the raw stream", { "font-size": 15, fill: C.dim });
      var sents = [], txts = [
        "the project is approved .", "we propose a new model", "▁▁▁▁▁▁▁▁▁▁  (a language with no spaces)",
        "the cat sat on the mat", "…440,000 sentences in KFTT"
      ], i;
      for (i = 0; i < txts.length; i++)
        sents.push(TX(g, 40, 178 + i * 34, txts[i], { "font-size": 16, fill: C.ink, opacity: 0 }));
      var cmd = TX(g, 40, 360, "spm_train --input=text --vocab_size=1000", { "font-size": 16, fill: C.orange, "font-family": "monospace", opacity: 0 });
      /* merge tree on the right */
      var L = [];
      var lv3 = [], lv2 = [], lv1 = [], root;
      for (i = 0; i < 8; i++)
        lv3.push(S("rect", { x: 520 + i * 46, y: 330, width: 40, height: 30, rx: 5, fill: "#1a222c", stroke: C.line, opacity: 0 }, g));
      for (i = 0; i < 4; i++)
        lv2.push(S("rect", { x: 543 + i * 92, y: 264, width: 84, height: 30, rx: 5, fill: "#17262b", stroke: C.teal, "stroke-opacity": 0.5, opacity: 0 }, g));
      for (i = 0; i < 2; i++)
        lv1.push(S("rect", { x: 589 + i * 184, y: 198, width: 176, height: 30, rx: 5, fill: "#17262b", stroke: C.teal, opacity: 0 }, g));
      root = S("rect", { x: 617, y: 132, width: 240, height: 30, rx: 5, fill: "#12332b", stroke: C.teal, "stroke-width": 1.5, opacity: 0 }, g);
      var pieceT = TX(g, 737, 152, "new subword piece", { "font-size": 15, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      var heapT = TX(g, 520, 384, "heap: always merge the best pair — O(log N) per merge", { "font-size": 15, fill: C.dim, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "sentences trained on (KFTT)" },
        { x: 500, c: C.teal, label: "target vocab (paper example)" },
        { x: 800, c: C.blue, label: "heap merge cost" }
      ]);
      return {
        update: function (t) {
          var i2;
          for (i2 = 0; i2 < sents.length; i2++)
            sents[i2].setAttribute("opacity", ease(clamp(t * 6 - i2 * 0.5, 0, 1)));
          cmd.setAttribute("opacity", ease(clamp((t - 0.5) / 0.2, 0, 1)));
          var e3 = ease(clamp((t - 0.15) / 0.2, 0, 1));
          var e2 = ease(clamp((t - 0.4) / 0.2, 0, 1));
          var e1 = ease(clamp((t - 0.6) / 0.2, 0, 1));
          var er = ease(clamp((t - 0.78) / 0.2, 0, 1));
          for (i2 = 0; i2 < 8; i2++) lv3[i2].setAttribute("opacity", e3);
          for (i2 = 0; i2 < 4; i2++) lv2[i2].setAttribute("opacity", e2);
          for (i2 = 0; i2 < 2; i2++) lv1[i2].setAttribute("opacity", e1);
          root.setAttribute("opacity", er);
          pieceT.setAttribute("opacity", er);
          heapT.setAttribute("opacity", ease(clamp((t - 0.3) / 0.2, 0, 1)));
          ctr.set([fmt(ease(clamp(t / 0.6, 0, 1)) * 440000), fmt(1000), "O(N log N)"]);
        }
      };
    });

  /* ============ scene 4 — encode to ids, decode exactly ============ */
  step("4. Encode: subword pieces in, ids out — and decode is exact.",
    "'Hello world.' → ▁He ll o ▁world . → 151 88 21 887 6 → decode returns the exact original (Figure 1)",
    function (g) {
      TX(g, 40, 150, "input sentence", { "font-size": 15, fill: C.dim });
      TX(g, 40, 186, "Hello world.", { "font-size": 21, fill: C.ink, "font-family": "monospace" });
      S("path", { d: "M110 200 L110 224 M104 216 L110 226 L116 216", stroke: C.sub, fill: "none", "stroke-width": 1.5 }, g);
      var pieces = ["▁He", "ll", "o", "▁world", "."];
      var widths = [62, 46, 36, 86, 32];
      var xs = [], x = 40, i;
      for (i = 0; i < pieces.length; i++) { xs.push(x); x += widths[i] + 10; }
      var boxes = [], ids = [];
      for (i = 0; i < pieces.length; i++) {
        var b = S("g", { opacity: 0 }, g);
        S("rect", { x: xs[i], y: 236, width: widths[i], height: 40, rx: 7, fill: "#17262b", stroke: C.teal, "stroke-opacity": 0.6 }, b);
        TX(b, xs[i] + widths[i] / 2, 262, pieces[i], { "font-size": 18, fill: C.ink, "text-anchor": "middle", "font-family": "monospace" });
        boxes.push(b);
        var idStr = ["151", "88", "21", "887", "6"][i];
        ids.push(TX(g, xs[i] + widths[i] / 2, 306, idStr, { "font-size": 18, fill: C.orange, "text-anchor": "middle", "font-family": "monospace", opacity: 0 }));
      }
      var dec = TX(g, 40, 370, "spm_decode: 151 88 21 887 6  →  “Hello world.”  ✓ lossless", { "font-size": 17, fill: C.teal, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "subword pieces" },
        { x: 500, c: C.orange, label: "vocabulary ids (Figure 1)" },
        { x: 800, c: C.blue, label: "decode reproduces input" }
      ]);
      return {
        update: function (t) {
          for (var i = 0; i < 5; i++) {
            boxes[i].setAttribute("opacity", ease(clamp(t * 7 - i, 0, 1)));
            ids[i].setAttribute("opacity", ease(clamp(t * 7 - i - 0.5, 0, 1)));
          }
          dec.setAttribute("opacity", ease(clamp((t - 0.75) / 0.2, 0, 1)));
          ctr.set(["5", "5", "✓"]);
        }
      };
    });

  /* ============ scene 5 — speed (Table 2) ============ */
  step("5. Speed: the same job, far less wall-clock time (Table 2).",
    "Table 2, Japanese, raw input: train 528.0s → 217.3s; segmentation 216.2s → 5.9s (KFTT 440k, Xeon 3.5GHz)",
    function (g) {
      legend(g, [{ c: C.red, label: "subword-nmt" }, { c: C.teal, label: "SentencePiece" }], 128);
      var base = 352, hMax = 185, sc = hMax / 528.0;
      function bar(cx, v, col, t0) {
        var h = Math.max(v * sc, 3);
        var r = S("rect", { x: cx - 40, y: base, width: 80, height: 0, rx: 4, fill: col }, g);
        var lb = TX(g, cx, base - 8, v.toFixed(1) + " s", { "font-size": 16, fill: C.ink, "text-anchor": "middle", opacity: 0 });
        return function (t) {
          var e = ease(clamp((t - t0) / 0.3, 0, 1));
          r.setAttribute("height", h * e);
          r.setAttribute("y", base - h * e);
          lb.setAttribute("opacity", e);
          lb.setAttribute("y", base - h * e - 8);
        };
      }
      var b1 = bar(200, 528.0, C.red, 0.05);
      var b2 = bar(300, 217.3, C.teal, 0.2);
      var b3 = bar(620, 216.2, C.red, 0.35);
      var b4 = bar(720, 5.9, C.teal, 0.5);
      S("line", { x1: 120, y1: base, x2: 840, y2: base, stroke: C.line, "stroke-width": 1 }, g);
      TX(g, 250, 380, "training · raw Japanese", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      TX(g, 670, 380, "segmentation · raw Japanese", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      TX(g, 40, 404, "KFTT 440k sentences · 16k vocab · Linux Xeon 3.5 GHz — seconds, Table 2", { "font-size": 14, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "sentences (KFTT)" },
        { x: 480, c: C.blue, label: "vocabulary size" },
        { x: 790, c: C.teal, label: "segmentation speedup (paper)" }
      ]);
      return {
        update: function (t) {
          b1(t); b2(t); b3(t); b4(t);
          ctr.set([fmt(440000), fmt(16000), "≈380×"]);
        }
      };
    });

  /* ============ scene 6 — headline BLEU (Table 1) ============ */
  step("6. Headline: smaller shared vocab, higher BLEU (Table 1).",
    "Table 1, KFTT: 8k shared subwords beat 80k-word baselines — 29.55 vs 28.24 (ja→en), 21.62 vs 20.06 (en→ja)",
    function (g) {
      legend(g, [{ c: C.red, label: "word baseline (80k/80k)" }, { c: C.teal, label: "SentencePiece (8k shared)" }], 128);
      var base = 352, sc2 = 5.8;
      function bar(cx, v, col, t0) {
        var h = v * sc2;
        var r = S("rect", { x: cx - 40, y: base, width: 80, height: 0, rx: 4, fill: col }, g);
        var lb = TX(g, cx, base - 8, v.toFixed(2), { "font-size": 16, fill: C.ink, "text-anchor": "middle", opacity: 0 });
        return function (t) {
          var e = ease(clamp((t - t0) / 0.3, 0, 1));
          r.setAttribute("height", h * e);
          r.setAttribute("y", base - h * e);
          lb.setAttribute("opacity", e);
          lb.setAttribute("y", base - h * e - 8);
        };
      }
      var b1 = bar(200, 28.24, C.red, 0.05);
      var b2 = bar(300, 29.55, C.teal, 0.2);
      var b3 = bar(620, 20.06, C.red, 0.35);
      var b4 = bar(720, 21.62, C.teal, 0.5);
      S("line", { x1: 120, y1: base, x2: 840, y2: base, stroke: C.line, "stroke-width": 1 }, g);
      TX(g, 250, 380, "ja → en · BLEU", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      TX(g, 670, 380, "en → ja · BLEU", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      TX(g, 40, 404, "KFTT · GNMT LSTM (512 nodes, 6 layers) · case-sensitive BLEU, Table 1", { "font-size": 14, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "BLEU ja→en (vs 28.24)" },
        { x: 480, c: C.teal, label: "BLEU en→ja (vs 20.06)" },
        { x: 790, c: C.orange, label: "shared vocab (vs 80k words)" }
      ]);
      return {
        update: function (t) {
          b1(t); b2(t); b3(t); b4(t);
          ctr.set(["29.55", "21.62", "8k"]);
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
    TX(svg, 40, 54, "How SentencePiece tokenizes text", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Raw text in, subword ids out, losslessly — 8k shared vocab beats 80k-word models.",
      { "font-size": 17, fill: C.sub });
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