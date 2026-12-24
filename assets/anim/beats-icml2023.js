/* assets/anim/beats-icml2023.js — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/beats-icml2023.js"></script>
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
  /* deterministic PRNG so every visitor sees the same clip */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };
  var UNITS = ["#f5a623", "#2dd4a7", "#5aa7f0", "#c084fc", "#f472b6", "#facc15", "#34d399", "#fb923c"];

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
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }/* ---------- local helpers ---------- */
function arrow(g, x1, y1, x2, y2, col, dash) {
  var a = Math.atan2(y2 - y1, x2 - x1);
  var attrs = { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2, fill: "none" };
  if (dash) attrs["stroke-dasharray"] = dash;
  S("line", attrs, g);
  S("path", { d: "M" + x2 + " " + y2 + " L" + (x2 - 9 * Math.cos(a - 0.45)) + " " + (y2 - 9 * Math.sin(a - 0.45)) + " L" + (x2 - 9 * Math.cos(a + 0.45)) + " " + (y2 - 9 * Math.sin(a + 0.45)) + " Z", fill: col }, g);
}
var SHADES = ["#3a2f2a", "#4a3a2f", "#2f3a4a", "#3a4a3a", "#443344", "#333d4a", "#40342c", "#2c4038"];
function specGrid(g, x0, y0, cols, rows, cw, ch, gap) {
  for (var r = 0; r < rows; r++) {
    for (var c = 0; c < cols; c++) {
      S("rect", { x: x0 + c * (cw + gap), y: y0 + r * (ch + gap), width: cw, height: ch, rx: 2, fill: SHADES[(c * 13 + r * 7) % 8] }, g);
    }
  }
}

/* ============ scene 1 — rebuilding sound is the wrong target ============ */
step("Step 1: the old recipe. Most audio models learn by rebuilding the spectrogram — and rebuilding sound is not understanding it. The model spends its capacity memorizing noise texture instead of meaning.",
  "rebuild target · memorizes noise, not meaning",
  function (g) {
    TX(g, 60, 124, "old recipe: learn by rebuilding the spectrogram", { "font-size": 15, fill: C.sub });
    S("rect", { x: 60, y: 140, width: 340, height: 180, rx: 8, fill: "#16202b", stroke: C.line }, g);
    specGrid(g, 76, 156, 10, 6, 28, 22, 4);
    TX(g, 230, 340, "mel spectrogram · 128 bins", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
    arrow(g, 410, 230, 470, 230, C.dim);
    S("rect", { x: 480, y: 140, width: 340, height: 180, rx: 8, fill: "#16202b", stroke: C.line }, g);
    specGrid(g, 496, 156, 10, 6, 28, 22, 4);
    for (var i = 0; i < 26; i++) {
      S("rect", { x: 500 + (i * 61) % 310, y: 160 + (i * 37) % 165, width: 3, height: 3, fill: C.red, opacity: 0.7 }, g);
    }
    TX(g, 800, 158, "✗", { "font-size": 20, fill: C.red, "text-anchor": "end" });
    TX(g, 650, 340, "reconstructed — noise speckles remain", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
    TX(g, 60, 376, "close pixels ≠ understood sound", { "font-size": 15, fill: C.teal });
    TX(g, 60, 398, "the target must be discrete words, not raw values", { "font-size": 14, fill: C.dim });
    makeCounters(g, [
      { x: 180, c: C.blue, label: "mel bins" },
      { x: 480, c: C.orange, label: "patch size" },
      { x: 780, c: C.teal, label: "ViT params (later)" }
    ]).set(["128", "16×16", "90M"]);
    return { update: function () {} };
  });

/* ============ scene 2 — the tokenizer invents words ============ */
step("Step 2: label the sound. A tokenizer cuts the spectrogram into 16×16 patches and maps each patch to its nearest of 1024 codebook entries (256-dim) — every patch becomes one discrete word. Discrete targets force meaning.",
  "codebook: 1024 words × 256-dim (real); patch ids are toy",
  function (g) {
    TX(g, 60, 124, "every patch gets one word from a 1024-entry codebook", { "font-size": 15, fill: C.sub });
    specGrid(g, 70, 160, 8, 5, 30, 26, 4);
    TX(g, 205, 330, "spectrogram patches", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
    arrow(g, 380, 225, 452, 225, C.dim);
    TX(g, 416, 210, "nearest", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
    var ids = ["w417", "w088", "w230", "w230", "w007", "w464", "w088", "w912"];
    var cols = { w417: C.teal, w088: C.orange, w230: C.blue, w007: "#3d4956", w464: C.teal, w912: C.orange };
    TX(g, 470, 176, "token per patch (toy ids)", { "font-size": 14, fill: C.dim });
    ids.forEach(function (id, i) {
      var x = 466 + (i % 4) * 110, y = 196 + Math.floor(i / 4) * 62;
      S("rect", { x: x, y: y, width: 96, height: 46, rx: 6, fill: cols[id] }, g);
      TX(g, x + 48, y + 29, id, { "font-size": 15, fill: "#0e1217", "font-family": "monospace", "font-weight": 700, "text-anchor": "middle" });
    });
    TX(g, 470, 340, "same word = same kind of sound (w230 twice)", { "font-size": 14, fill: C.dim });
    S("rect", { x: 60, y: 356, width: 840, height: 44, rx: 8, fill: "#16202b", stroke: C.line }, g);
    TX(g, 480, 384, "the answer key is discrete — the model must learn what a patch IS, not its exact values", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
    makeCounters(g, [
      { x: 180, c: C.teal, label: "codebook words" },
      { x: 480, c: C.blue, label: "entry dimension" },
      { x: 780, c: C.orange, label: "patch size" }
    ]).set(["1024", "256", "16×16"]);
    return { update: function () {} };
  });

/* ============ scene 3 — hide 75%, guess the words ============ */
step("Step 3: the training game. Hide 75% of the patches; a 90M ViT (12 layers, 768-dim, 8 heads) reads the remaining 25% and guesses each hidden patch's word. Guessing from context teaches semantics — noise can't be guessed.",
  "mask ratio 75% (real) · ViT sees 25%",
  function (g) {
    TX(g, 60, 124, "hide 75% of the patches — guess the words from the rest", { "font-size": 15, fill: C.sub });
    var cols = { "417": C.teal, "088": C.orange, "230": C.blue, "007": "#3d4956", "464": C.teal, "912": C.orange };
    var grid = ["417", 0, 0, "088", 0, 0, "230", 0,
                0, 0, "230", 0, 0, "007", 0, 0,
                "088", 0, 0, "417", 0, 0, 0, "464",
                0, 0, "912", 0, 0, "088", 0, 0,
                0, "230", 0, 0, "464", 0, 0, "007"];
    var hidden = [];
    grid.forEach(function (id, i) {
      var x = 70 + (i % 8) * 44, y = 160 + Math.floor(i / 8) * 42;
      if (id) {
        S("rect", { x: x, y: y, width: 38, height: 36, rx: 3, fill: cols[id] }, g);
        TX(g, x + 19, y + 24, id, { "font-size": 14, fill: "#0e1217", "font-family": "monospace", "font-weight": 700, "text-anchor": "middle" });
      } else {
        hidden.push(S("rect", { x: x, y: y, width: 38, height: 36, rx: 3, fill: "#2a3644" }, g));
        TX(g, x + 19, y + 24, "?", { "font-size": 15, fill: C.orange, "font-weight": 700, "text-anchor": "middle" });
      }
    });
    TX(g, 200, 396, "visible 25%", { "font-size": 14, fill: C.teal, "text-anchor": "middle" });
    TX(g, 340, 396, "hidden 75% →", { "font-size": 14, fill: C.orange, "text-anchor": "middle" });
    S("rect", { x: 470, y: 168, width: 430, height: 150, rx: 8, fill: "#173a30", stroke: C.teal }, g);
    TX(g, 685, 204, "ViT · 90M params", { "font-size": 16, fill: C.teal, "font-weight": 700, "text-anchor": "middle" });
    TX(g, 685, 234, "12 layers · 768 dim · 8 heads", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
    TX(g, 685, 262, "reads only the visible patches,", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
    TX(g, 685, 284, "then predicts each hidden word", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
    S("rect", { x: 470, y: 340, width: 430, height: 60, rx: 8, fill: "#16202b", stroke: C.line }, g);
    TX(g, 685, 366, "random noise can't be inferred —", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
    TX(g, 685, 388, "only meaning survives the holes", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
    makeCounters(g, [
      { x: 180, c: C.orange, label: "patches hidden" },
      { x: 480, c: C.teal, label: "patches visible" },
      { x: 780, c: C.blue, label: "ViT parameters" }
    ]).set(["75%", "25%", "90M"]);
    return { update: function (t) {
      hidden.forEach(function (hcell, i) {
        hcell.setAttribute("opacity", 0.35 + 0.65 * ease(clamp((t - 0.02 * i) / 0.3)));
      });
    } };
  });

/* ============ scene 4 — one guess, toy arithmetic ============ */
step("Step 4: what one guess costs (toy numbers). Score all 1024 words for a hidden patch — toy: the true word scores 5, every other 0. Its softmax probability is e⁵/(e⁵+1023) ≈ 0.13, so the loss is −log 0.13 ≈ 2.07. Better guessing = learned semantics.",
  "toy: scores 5 vs 0 and loss 2.07 · 1024 words and 75% masking are real",
  function (g) {
    TX(g, 60, 124, "one hidden patch, 1024 candidate words (toy numbers)", { "font-size": 15, fill: C.sub });
    S("line", { x1: 100, y1: 340, x2: 400, y2: 340, stroke: C.line, "stroke-width": 2 }, g);
    var tb = S("rect", { x: 130, y: 340, width: 64, height: 0, rx: 4, fill: C.teal }, g);
    var gb = S("rect", { x: 280, y: 340, width: 64, height: 0, rx: 4, fill: "#3d4956" }, g);
    var tv = TX(g, 162, 196, "score 5", { "font-size": 15, fill: C.teal, "font-weight": 700, "text-anchor": "middle", opacity: 0 });
    TX(g, 312, 316, "score 0", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
    TX(g, 162, 366, "true word", { "font-size": 14, fill: C.teal, "text-anchor": "middle" });
    TX(g, 312, 366, "× 1023 other words, each 0", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
    S("rect", { x: 450, y: 170, width: 450, height: 190, rx: 8, fill: "#16202b", stroke: C.line }, g);
    TX(g, 675, 208, "p = e⁵ / (e⁵ + 1023·e⁰)", { "font-size": 16, fill: C.ink, "font-family": "monospace", "text-anchor": "middle" });
    TX(g, 675, 240, "= 148.4 / 1171.4  ≈  0.13", { "font-size": 16, fill: C.sub, "font-family": "monospace", "text-anchor": "middle" });
    TX(g, 675, 272, "loss = −log 0.13  ≈  2.07", { "font-size": 16, fill: C.orange, "font-family": "monospace", "font-weight": 700, "text-anchor": "middle" });
    TX(g, 675, 308, "(toy scores — the 1024-way choice is real)", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
    TX(g, 60, 388, "guessing the word teaches WHAT the sound is — not noise memorization", { "font-size": 15, fill: C.teal });
    makeCounters(g, [
      { x: 180, c: C.teal, label: "true-word score (toy)" },
      { x: 480, c: C.blue, label: "its probability (toy)" },
      { x: 780, c: C.orange, label: "loss −log p (toy)" }
    ]).set(["5", "0.13", "2.07"]);
    return { update: function (t) {
      var e1 = ease(clamp((t - 0.1) / 0.3));
      tb.setAttribute("height", 120 * e1);
      tb.setAttribute("y", 340 - 120 * e1);
      tv.setAttribute("opacity", e1);
      tv.setAttribute("y", 340 - 120 * e1 - 10);
      gb.setAttribute("height", 2 * ease(clamp((t - 0.3) / 0.3)));
      gb.setAttribute("y", 340 - 2 * ease(clamp((t - 0.3) / 0.3)));
    } };
  });

/* ============ scene 5 — the model improves the labels ============ */
step("Step 5: take turns improving. The trained model becomes the teacher that retrains the tokenizer — better words raise the next round's ceiling. Three iterations suffice; gains then flatten, and fine-tuning adapts to each task.",
  "3 iterations suffice · then fine-tune per task",
  function (g) {
    TX(g, 60, 124, "the loop: better model → better tokenizer → better model", { "font-size": 15, fill: C.sub });
    var boxes = [["spectrogram patches", 60, C.sub], ["tokenizer: 1024 words", 290, C.sub], ["ViT hides 75%, guesses", 520, C.sub], ["trained 90M model", 730, C.teal]];
    boxes.forEach(function (b) {
      S("rect", { x: b[1], y: 148, width: 170, height: 56, rx: 8, fill: "#1b2530", stroke: b[2] === C.teal ? C.teal : C.line }, g);
      TX(g, b[1] + 85, 182, b[0], { "font-size": 14, fill: b[2], "text-anchor": "middle" });
    });
    arrow(g, 234, 176, 284, 176, C.dim);
    arrow(g, 464, 176, 514, 176, C.dim);
    arrow(g, 694, 176, 724, 176, C.dim);
    S("path", { d: "M815 208 L815 244 L145 244 L145 216", stroke: C.orange, "stroke-width": 2, fill: "none", "stroke-dasharray": "5 5" }, g);
    S("path", { d: "M145 210 L140 220 L150 220 Z", fill: C.orange }, g);
    TX(g, 480, 266, "model → teacher → retrain tokenizer → better words", { "font-size": 14, fill: C.orange, "text-anchor": "middle" });
    var chips = [["iteration 1", 210], ["iteration 2", 430], ["iteration 3", 650]];
    var cg = S("g", {}, g);
    chips.forEach(function (c2) {
      S("rect", { x: c2[1] - 80, y: 296, width: 160, height: 34, rx: 17, fill: "#1b2530", stroke: C.teal }, cg);
      TX(cg, c2[1], 318, c2[0], { "font-size": 14, fill: C.teal, "text-anchor": "middle" });
    });
    arrow(cg, 296, 313, 342, 313, C.teal);
    arrow(cg, 516, 313, 562, 313, C.teal);
    TX(g, 60, 366, "gains flatten fast after 3 rounds —", { "font-size": 14, fill: C.dim });
    TX(g, 60, 390, "then fine-tune on each task's own labels (iter3+ uses supervised logits)", { "font-size": 14, fill: C.dim });
    makeCounters(g, [
      { x: 180, c: C.teal, label: "iterations suffice" },
      { x: 480, c: C.blue, label: "ViT parameters" },
      { x: 780, c: C.orange, label: "codebook words" }
    ]).set(["3", "90M", "1024"]);
    return { update: function (t) { cg.setAttribute("opacity", clamp((t - 0.5) / 0.25)); } };
  });

/* ============ scene 6 — headline results ============ */
step("Step 6: the headline (Table 1). Fine-tuned on AudioSet (AS-2M), the 90M BEATs beats the 304M Audio-MAE Large — 47.9/48.1/48.0 mAP across iterations, and the supervised-teacher iter3+ tops them at 48.6, with ESC-50 at 98.1%.",
  "Table 1 — AS-2M mAP (bars start at 45) · ESC-50/KS/ER accuracy",
  function (g) {
    TX(g, 60, 124, "AudioSet sound-event detection — mAP, fine-tuned (Table 1)", { "font-size": 15, fill: C.sub });
    var rows = [
      { nm: "Audio-MAE Large (304M)", v: 47.4, col: "#3d4956" },
      { nm: "BEATs iter1 (90M)", v: 47.9, col: C.blue },
      { nm: "BEATs iter2 (90M)", v: 48.1, col: C.blue },
      { nm: "BEATs iter3 (90M)", v: 48.0, col: C.blue },
      { nm: "BEATs iter3+ (90M)", v: 48.6, col: C.teal, best: true }
    ];
    rows.forEach(function (r, i) {
      var y = 148 + i * 44;
      TX(g, 300, y + 14, r.nm, { "font-size": 14, fill: r.best ? C.teal : C.sub, "text-anchor": "end", "font-weight": r.best ? 700 : 400 });
      r.bar = S("rect", { x: 320, y: y, width: 0, height: 18, rx: 4, fill: r.col }, g);
      r.vt = TX(g, 330, y + 14, "", { "font-size": 14, fill: r.best ? C.teal : C.ink, "font-family": "monospace", "font-weight": 700 });
    });
    TX(g, 60, 380, "bars start at 45 mAP — 90M beats 304M · ESC-50 98.1% · KS 98.1 · ER 65.0", { "font-size": 14, fill: C.teal });
    makeCounters(g, [
      { x: 180, c: C.teal, label: "best AS-2M mAP" },
      { x: 480, c: C.blue, label: "ESC-50 accuracy %" },
      { x: 780, c: C.orange, label: "BEATs params vs 304M" }
    ]).set(["48.6", "98.1", "90M"]);
    return { update: function (t) {
      rows.forEach(function (r, i) {
        var e = ease(clamp((t - 0.08 * i) / 0.35));
        var w = (r.v - 45) * 120 * e;
        r.bar.setAttribute("width", w);
        r.vt.textContent = (r.v - 45 + 45 * e).toFixed(1);
        r.vt.setAttribute("x", 330 + w);
      });
    } };
  });  /* ============ mount ============ */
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
    TX(svg, 40, 54, "BEATs: Guess the Sound's Words", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Invented words from a tokenizer · 90M ViT masks 75% and guesses · 3 iterations", { "font-size": 17, fill: C.sub });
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