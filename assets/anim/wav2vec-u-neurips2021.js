/* assets/anim/wav2vec-u-neurips2021.js — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/wav2vec-u-neurips2021.js"></script>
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
  var ang = Math.atan2(y2 - y1, x2 - x1), L = 9;
  var p = { stroke: col, "stroke-width": 2.5, fill: "none" };
  if (dash) p["stroke-dasharray"] = "5 5";
  S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: p.stroke, "stroke-width": 2.5, fill: "none" }, g);
  if (dash) g.lastChild.setAttribute("stroke-dasharray", "5 5");
  S("path", {
    d: "M" + x2 + " " + y2 +
       " L" + (x2 - L * Math.cos(ang - 0.45)) + " " + (y2 - L * Math.sin(ang - 0.45)) +
       " L" + (x2 - L * Math.cos(ang + 0.45)) + " " + (y2 - L * Math.sin(ang + 0.45)) + " Z",
    fill: col
  }, g);
}
function wave(g, x0, x1, y, amp, n, col) {
  var d = "M" + x0 + " " + y, i, x, yy;
  for (i = 1; i <= n; i++) {
    x = x0 + (x1 - x0) * i / n;
    yy = y + Math.sin(i * 1.9) * amp * (0.35 + 0.65 * Math.abs(Math.sin(i * 0.53)));
    d += " L" + x.toFixed(1) + " " + yy.toFixed(1);
  }
  S("path", { d: d, stroke: col, "stroke-width": 2, fill: "none" }, g);
}

/* ============ scene 1 — the whole game ============ */
step("Step 1: the whole idea. Unlabeled audio and unlabeled text go into one adversarial game: frozen wav2vec 2.0 features become k-means segments, a 90k-parameter convolution maps them to phonemes, and a discriminator keeps score against phonemized text. No audio is ever labeled.",
  "recognition inherits every ability from frozen features — nothing labeled is ever trained",
  function (g) {
    S("rect", { x: 60, y: 140, width: 250, height: 96, rx: 8, fill: "#16202b", stroke: C.line }, g);
    wave(g, 76, 294, 188, 16, 34, C.teal);
    TX(g, 185, 258, "unlabeled audio", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
    S("rect", { x: 60, y: 288, width: 250, height: 70, rx: 8, fill: "#16202b", stroke: C.line }, g);
    TX(g, 185, 322, "k æ t", { "font-size": 20, fill: C.ink, "text-anchor": "middle", "font-family": "monospace" });
    TX(g, 185, 348, "raw text · phonemized", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
    arrow(g, 316, 188, 398, 216, C.blue);
    arrow(g, 316, 323, 398, 268, C.blue);
    S("rect", { x: 404, y: 190, width: 230, height: 110, rx: 8, fill: "#1b2530", stroke: C.blue }, g);
    TX(g, 519, 226, "adversarial mapping", { "font-size": 16, fill: C.blue, "text-anchor": "middle", "font-weight": 700 });
    TX(g, 519, 254, "conv · 90k params", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
    TX(g, 519, 278, "segments → phonemes", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
    arrow(g, 640, 245, 700, 245, C.teal);
    S("rect", { x: 706, y: 196, width: 194, height: 98, rx: 8, fill: "#173a30", stroke: C.teal, "stroke-width": 2 }, g);
    TX(g, 803, 238, "cat", { "font-size": 26, fill: C.teal, "text-anchor": "middle", "font-weight": 800 });
    TX(g, 803, 268, "from zero labels (toy)", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
    TX(g, 480, 392, "the game finds the audio-to-text mapping on its own — self-training then fine-tunes with CTC", { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
    var counters = makeCounters(g, [
      { x: 180, c: C.orange, label: "labeled audio used" },
      { x: 480, c: C.blue, label: "GAN parameters" },
      { x: 780, c: C.teal, label: "WER test-other" }
    ]);
    counters.set(["0", "90k", "5.9"]);
    return { update: function () {} };
  });

/* ============ scene 2 — k-means segmentation ============ */
step("Step 2: cut audio into pseudo-phones (toy numbers). rVAD removes silences; frozen wav2vec 2.0 block 15 emits a 1024-dim vector every 20 ms; k-means with K=128 labels each frame, and a segment boundary appears wherever the cluster id changes.",
  "all recognition ability is inherited — this step trains nothing",
  function (g) {
    TX(g, 480, 116, "unlabeled audio — rVAD trims the silences", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
    S("rect", { x: 60, y: 126, width: 840, height: 60, rx: 8, fill: "#16202b", stroke: C.line }, g);
    wave(g, 140, 820, 156, 14, 44, C.sub);
    S("line", { x1: 68, y1: 132, x2: 68, y2: 180, stroke: C.red, "stroke-width": 2 }, g);
    S("line", { x1: 812, y1: 132, x2: 812, y2: 180, stroke: C.red, "stroke-width": 2 }, g);
    var cols = [C.teal, C.teal, C.teal, C.orange, C.orange, C.blue, C.blue, C.blue];
    var ids = ["c07", "c07", "c07", "c31", "c31", "c95", "c95", "c95"];
    var cells = [], i;
    for (i = 0; i < 8; i++) {
      var x = 120 + i * 92;
      cells.push(S("rect", { x: x, y: 214, width: 78, height: 46, rx: 6, fill: cols[i] }, g));
      TX(g, x + 39, 243, ids[i], { "font-size": 15, fill: "#0e1217", "text-anchor": "middle", "font-weight": 700, "font-family": "monospace" });
    }
    var b1 = S("line", { x1: 389, y1: 208, x2: 389, y2: 268, stroke: C.red, "stroke-width": 2.5, "stroke-dasharray": "5 4" }, g);
    var b2 = S("line", { x1: 573, y1: 208, x2: 573, y2: 268, stroke: C.red, "stroke-width": 2.5, "stroke-dasharray": "5 4" }, g);
    var segs = S("g", {}, g);
    var segdefs = [[120, 376, "segment A"], [396, 552, "segment B"], [580, 836, "segment C"]];
    segdefs.forEach(function (sd) {
      S("line", { x1: sd[0], y1: 274, x2: sd[1], y2: 274, stroke: C.sub, "stroke-width": 2 }, segs);
      S("line", { x1: sd[0], y1: 274, x2: sd[0], y2: 280, stroke: C.sub, "stroke-width": 2 }, segs);
      S("line", { x1: sd[1], y1: 274, x2: sd[1], y2: 280, stroke: C.sub, "stroke-width": 2 }, segs);
      TX(segs, (sd[0] + sd[1]) / 2, 300, sd[2], { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
    });
    TX(g, 480, 348, "frozen block-15 vectors: 1024 dims every 20 ms · k-means K=128 (toy: 8 frames)", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
    TX(g, 480, 376, "a boundary appears wherever the cluster id changes → pseudo-phone segments A B C", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
    var counters = makeCounters(g, [
      { x: 180, c: C.blue, label: "feature dims (frozen)" },
      { x: 480, c: C.orange, label: "k-means clusters" },
      { x: 780, c: C.teal, label: "toy segments" }
    ]);
    counters.set(["1024", "128", "3"]);
    return { update: function (t) { b1.setAttribute("opacity", clamp((t - 0.4) / 0.2)); b2.setAttribute("opacity", clamp((t - 0.5) / 0.2)); segs.setAttribute("opacity", clamp((t - 0.6) / 0.2)); } };
  });

/* ============ scene 3 — the 90k-param GAN ============ */
step("Step 3: the alignment game (toy numbers). PCA to 512 dims and pooling give each segment one vector; a single convolution (kernel 4, 90k params) maps the vectors to phonemes; a discriminator contrasts the output with phonemized text until it cannot tell them apart.",
  "adversarial pressure discovers the mapping — collapse, smoothness and diversity penalties keep it honest",
  function (g) {
    TX(g, 145, 152, "segment vectors (pooled)", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
    var chips = [];
    ["A", "B", "C"].forEach(function (nm, i) {
      var y = 170 + i * 50;
      chips.push(S("rect", { x: 60, y: y, width: 170, height: 44, rx: 6, fill: "#1b2530", stroke: C.line }, g));
      TX(g, 145, y + 28, "seg " + nm + " · 512-d", { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-family": "monospace" });
    });
    arrow(g, 242, 240, 330, 240, C.blue);
    TX(g, 286, 220, "conv1d · k=4", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
    TX(g, 286, 266, "90k params", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
    var outs = [["K", C.teal], ["AE", C.teal], ["T", C.teal], ["SIL", C.dim]];
    var ochips = [];
    outs.forEach(function (o, i) {
      var y = 140 + i * 44;
      ochips.push(S("rect", { x: 338, y: y, width: 130, height: 40, rx: 6, fill: "#173a30", stroke: C.teal }, g));
      TX(g, 403, y + 26, "→ " + o[0], { "font-size": 16, fill: o[1], "text-anchor": "middle", "font-weight": 700, "font-family": "monospace" });
    });
    arrow(g, 476, 220, 552, 220, C.red, true);
    S("rect", { x: 560, y: 150, width: 340, height: 150, rx: 8, fill: "#1b2530", stroke: C.red }, g);
    TX(g, 730, 182, "the discriminator (the game)", { "font-size": 16, fill: C.red, "text-anchor": "middle", "font-weight": 700 });
    TX(g, 584, 218, "audio side:  K AE T SIL", { "font-size": 15, fill: C.ink, "font-family": "monospace" });
    TX(g, 584, 246, "text side:   k æ t SIL", { "font-size": 15, fill: C.ink, "font-family": "monospace" });
    TX(g, 584, 278, "G wins when D cannot tell apart (toy)", { "font-size": 14, fill: C.sub });
    S("rect", { x: 60, y: 322, width: 840, height: 62, rx: 8, fill: "#16202b", stroke: C.line }, g);
    TX(g, 480, 348, "L_G = −log D(P) + λ·grad-pen + γ·smooth + η·diverse", { "font-size": 16, fill: C.ink, "text-anchor": "middle", "font-family": "monospace" });
    TX(g, 480, 372, "λ 1.5–2.0 · γ 0.5–0.75 · η 2–4 — adjacent identical labels merged before D sees them", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
    var counters = makeCounters(g, [
      { x: 180, c: C.blue, label: "GAN parameters" },
      { x: 480, c: C.orange, label: "conv kernel width" },
      { x: 780, c: C.teal, label: "alternating steps" }
    ]);
    counters.set(["90k", "4", "150k"]);
    return { update: function (t) { ochips.forEach(function (c, i) { c.setAttribute("opacity", clamp((t - 0.25 * i) / 0.2)); }); } };
  });

/* ============ scene 4 — tune without labels ============ */
step("Step 4: no dev set exists, so configs are ranked without labels. Each candidate is decoded (Viterbi) over unlabeled audio and scored by language-model fluency minus vocabulary usage — the real vocab costs land between 0.3 and 1.2 PER.",
  "the score itself replaces the labeled dev set (fluencies are toy; the PER range is from the paper)",
  function (g) {
    var rows = [
      { nm: "config A", flu: 0.71, per: "1.1 PER", pick: false },
      { nm: "config B", flu: 0.84, per: "0.6 PER", pick: false },
      { nm: "config C", flu: 0.91, per: "0.4 PER", pick: true }
    ];
    S("rect", { x: 208, y: 264, width: 462, height: 40, rx: 6, fill: "#173a30", opacity: 0.5 }, g);
    var bars = [];
    rows.forEach(function (r, i) {
      var y = 152 + i * 62;
      TX(g, 200, y + 20, r.nm, { "font-size": 15, fill: r.pick ? C.teal : C.sub, "text-anchor": "end", "font-weight": r.pick ? 700 : 400 });
      bars.push(S("rect", { x: 220, y: y, width: 0, height: 28, rx: 4, fill: r.pick ? C.teal : "#3d4956" }, g));
      r.vt = TX(g, 232, y + 20, "", { "font-size": 15, fill: r.pick ? C.teal : C.sub, "font-family": "monospace" });
      TX(g, 684, y + 20, "vocab cost: " + r.per + (r.pick ? " — best" : "  (toy fluency)"), { "font-size": 14, fill: r.pick ? C.teal : C.dim });
    });
    TX(g, 220, 336, "score = LM fluency − vocab usage, computed on unlabeled audio only", { "font-size": 15, fill: C.sub });
    TX(g, 480, 376, "no labeled dev set anywhere in the recipe — fluencies are toy, the PER range and ranking procedure are from the paper", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
    var counters = makeCounters(g, [
      { x: 180, c: C.teal, label: "chosen fluency (toy)" },
      { x: 480, c: C.orange, label: "vocab cost (real range)" },
      { x: 780, c: C.blue, label: "labeled dev examples" }
    ]);
    counters.set(["0.91", "0.3–1.2", "0"]);
    return { update: function (t) {
      bars.forEach(function (b, i) {
        var e = ease(clamp((t - 0.15 * i) / 0.4));
        var w = rows[i].flu * 430 * e;
        b.setAttribute("width", w);
        rows[i].vt.textContent = (rows[i].flu * e).toFixed(2);
        rows[i].vt.setAttribute("x", 232 + w);
      });
    } };
  });

/* ============ scene 5 — self-training closes the gap ============ */
step("Step 5: self-training. The GAN alone reaches 18.0 WER; its output pseudo-labels the audio, an HMM relabels for consistency, and wav2vec 2.0 is fine-tuned with CTC loss — no true labels used.",
  "GAN alone: 18.0 WER → self-training: 5.9 WER on Librispeech test-other",
  function (g) {
    var boxes = [
      { x: 60, w: 190, t1: "GAN output", t2: "18.0 WER", col: C.red },
      { x: 296, w: 180, t1: "pseudo-labels", t2: "audio ↔ phones", col: C.blue },
      { x: 522, w: 180, t1: "HMM relabels", t2: "consistency pass", col: C.blue },
      { x: 748, w: 152, t1: "CTC fine-tune", t2: "wav2vec 2.0", col: C.teal }
    ];
    boxes.forEach(function (b, i) {
      S("rect", { x: b.x, y: 170, width: b.w, height: 92, rx: 8, fill: "#1b2530", stroke: b.col }, g);
      TX(g, b.x + b.w / 2, 206, b.t1, { "font-size": 16, fill: b.col, "text-anchor": "middle", "font-weight": 700 });
      TX(g, b.x + b.w / 2, 236, b.t2, { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      if (i < 3) arrow(g, b.x + b.w + 6, 216, boxes[i + 1].x - 6, 216, C.sub);
    });
    arrow(g, 824, 268, 824, 300, C.teal);
    arrow(g, 824, 300, 560, 300, C.teal);
    arrow(g, 560, 300, 560, 316, C.teal);
    var res = S("g", {}, g);
    S("rect", { x: 400, y: 320, width: 320, height: 62, rx: 8, fill: "#173a30", stroke: C.teal, "stroke-width": 2 }, res);
    TX(res, 560, 348, "5.9 WER", { "font-size": 22, fill: C.teal, "text-anchor": "middle", "font-weight": 800 });
    TX(res, 560, 372, "test-other — zero labeled audio", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
    var counters = makeCounters(g, [
      { x: 180, c: C.red, label: "GAN-only WER" },
      { x: 480, c: C.teal, label: "after self-training" },
      { x: 780, c: C.orange, label: "true labels used" }
    ]);
    counters.set(["18.0", "5.9", "0"]);
    return { update: function (t) { res.setAttribute("opacity", clamp((t - 0.6) / 0.2)); } };
  });

/* ============ scene 6 — headline results ============ */
step("Step 6: the headline. From zero labeled audio (wav2vec 2.0 Large on 53.2k h of unlabeled Libri-Light), self-training with a Transformer LM reaches 5.9 WER on Librispeech test-other — the supervised reference is 2.6–3.3.",
  "Table 2 — Librispeech WER, lower is better; teal = zero labeled audio, gray = supervised",
  function (g) {
    TX(g, 290, 122, "test-other WER (bar length ∝ WER)", { "font-size": 14, fill: C.dim });
    var rows = [
      { nm: "wav2vec-U Large · GAN only, 4-gram", sub: "dev-clean 13.3 · test-clean 13.8", v: 18.0, uns: true },
      { nm: "wav2vec-U + ST · 4-gram", sub: "dev-other 6.0 · test-clean 3.8", v: 6.5, uns: true },
      { nm: "wav2vec-U + ST · Transformer LM", sub: "dev-other 5.5 · test-clean 3.4", v: 5.9, uns: true, best: true },
      { nm: "wav2vec 2.0 (supervised)", sub: "fine-tuned on 960 h transcribed", v: 3.3, uns: false },
      { nm: "wav2vec 2.0 + NST (supervised)", sub: "fine-tuned on 960 h transcribed", v: 2.6, uns: false }
    ];
    var bars = [];
    rows.forEach(function (r, i) {
      var y = 140 + i * 46;
      TX(g, 270, y + 14, r.nm, { "font-size": 14, fill: r.best ? C.teal : C.sub, "text-anchor": "end", "font-weight": r.best ? 700 : 400 });
      TX(g, 270, y + 32, r.sub, { "font-size": 14, fill: C.dim, "text-anchor": "end" });
      var w = r.v * 30;
      bars.push(S("rect", { x: 290, y: y + 6, width: 0, height: 14, rx: 3, fill: r.uns ? C.teal : "#3d4956" }, g));
      var vt = TX(g, 290, y + 18, "", { "font-size": 15, fill: r.best ? C.teal : C.ink, "font-family": "monospace", "font-weight": r.best ? 700 : 400 });
      r._vt = vt; r._w = w;
    });
    TX(g, 480, 388, "18.0 → 5.9 WER with self-training alone — and still no labeled audio in the loop", { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
    var counters = makeCounters(g, [
      { x: 180, c: C.teal, label: "test-other WER" },
      { x: 480, c: C.blue, label: "unlabeled hours (Libri-Light)" },
      { x: 780, c: C.orange, label: "labeled hours" }
    ]);
    counters.set(["5.9", "53.2k", "0"]);
    return { update: function (t) {
      bars.forEach(function (b, i) {
        var e = ease(clamp((t - 0.12 * i) / 0.35));
        b.setAttribute("width", rows[i]._w * e);
        rows[i]._vt.textContent = (rows[i].v * e).toFixed(1);
        rows[i]._vt.setAttribute("x", 300 + rows[i]._w * e);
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
    TX(svg, 40, 54, "Wav2Vec-U: Speech Recognition, No Labels", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Frozen block-15 features + k-means segments + a 90k-param GAN → 5.9 WER on Librispeech test-other", { "font-size": 17, fill: C.sub });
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