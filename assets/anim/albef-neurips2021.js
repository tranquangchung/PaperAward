/* ALBEF (NeurIPS 2021) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/albef-neurips2021.js"></script>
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

  /* ---------- palette (same family as the site's other anims) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#c084fc", yellow: "#facc15"
  };
  /* deterministic PRNG so every visitor sees the same "photo" */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  /* the "photo": 6x6 deterministic color blocks (a beach-ish scene) */
  var PIX6 = (function () {
    var r = mulberry32(20210707), pal = ["#1f6feb", "#2dd4a7", "#f5a623", "#d94f6b"], out = [], i;
    for (i = 0; i < 36; i++) out.push(pal[Math.floor(r() * pal.length)]);
    return out;
  })();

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
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; },
      hide: function (v) { for (var i = 0; i < bigs.length; i++) bigs[i].setAttribute("opacity", v); }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ============ scene 1 — ITC: align before fuse ============ */
  step("ALBEF's first job is alignment: the true image–caption pair must outscore every other pair in the batch.",
    "ITC = softmax cross-entropy (InfoNCE) over in-batch negatives — pre-training batch: 512 pairs",
    function (g) {
      /* left: the "photo" */
      var ox = 50, oy = 132, cs = 15, cells = [], i, j;
      for (i = 0; i < 6; i++) for (j = 0; j < 6; j++) {
        cells.push(S("rect", { x: ox + j * cs, y: oy + i * cs, width: cs - 1, height: cs - 1, rx: 1, fill: PIX6[i * 6 + j], opacity: 0 }, g));
      }
      TX(g, ox + 44, oy - 10, "image", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      /* image -> ViT box */
      S("path", { d: "M148 176 L196 176 M189 169 L198 176 L189 183", stroke: C.sub, fill: "none", "stroke-width": 2 }, g);
      S("rect", { x: 200, y: 144, width: 152, height: 64, rx: 10, fill: "#101a26", stroke: C.blue, "stroke-width": 1.5 }, g);
      TX(g, 276, 170, "ViT-B/16", { "font-size": 16, "font-weight": 800, fill: C.blue, "text-anchor": "middle" });
      TX(g, 276, 192, "12 layers · ImageNet-1k init", { "font-size": 10.5, fill: C.dim, "text-anchor": "middle" });
      /* v tokens */
      S("path", { d: "M354 176 L392 176 M385 169 L394 176 L385 183", stroke: C.sub, fill: "none", "stroke-width": 2 }, g);
      var vCls = S("circle", { cx: 406, cy: 176, r: 9, fill: C.teal }, g);
      TX(g, 406, 202, "v_cls", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      /* text tokens */
      var words = ["two", "girls", "on", "the", "beach"], chips = [], chipTx = [];
      for (i = 0; i < 5; i++) {
        var cx = 50 + i * 46;
        chips.push(S("rect", { x: cx, y: 258, width: 42, height: 24, rx: 5, fill: "#221a30", stroke: C.purple, "stroke-width": 1, opacity: 0 }, g));
        chipTx.push(TX(g, cx + 21, 274, words[i], { "font-size": 11.5, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      }
      /* text -> BERT box */
      S("path", { d: "M284 270 L326 270 M319 263 L328 270 L319 277", stroke: C.sub, fill: "none", "stroke-width": 2 }, g);
      S("rect", { x: 330, y: 238, width: 152, height: 64, rx: 10, fill: "#171226", stroke: C.purple, "stroke-width": 1.5 }, g);
      TX(g, 406, 264, "BERT-base", { "font-size": 16, "font-weight": 800, fill: C.purple, "text-anchor": "middle" });
      TX(g, 406, 286, "first 6 layers", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" });
      /* t token */
      S("path", { d: "M484 270 L522 270 M515 263 L524 270 L515 277", stroke: C.sub, fill: "none", "stroke-width": 2 }, g);
      var tCls = S("circle", { cx: 536, cy: 270, r: 9, fill: C.teal }, g);
      TX(g, 536, 296, "t_cls", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      /* projection note */
      var proj = S("g", { opacity: 0 }, g);
      S("path", { d: "M414 184 Q470 210 512 246", stroke: C.dim, fill: "none", "stroke-width": 1.4, "stroke-dasharray": "4 4" }, proj);
      S("path", { d: "M540 258 Q540 236 522 226", stroke: C.dim, fill: "none", "stroke-width": 1.4, "stroke-dasharray": "4 4" }, proj);
      TX(proj, 468, 224, "proj → 256-d", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      TX(proj, 468, 240, "L2-normalize", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      /* similarity panel */
      S("path", { d: "M552 262 Q580 250 604 240 M604 240 L594 238 M604 240 L600 250", stroke: C.sub, fill: "none", "stroke-width": 1.6 }, g);
      TX(g, 764, 140, "cosine sim ÷ τ  →  softmax", { "font-size": 14.5, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(g, 764, 158, "(τ = learnable temperature)", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" });
      var labels = ["true caption", "neg 1", "neg 2", "neg 3", "neg 4"];
      var bw = [150, 38, 30, 44, 24], pv = ["0.62", "0.09", "0.08", "0.12", "0.07"];
      var bars = [], bvals = [], k;
      for (k = 0; k < 5; k++) {
        var by = 176 + k * 32;
        TX(g, 612, by + 13, labels[k], { "font-size": 12.5, fill: k === 0 ? C.teal : C.dim, "font-weight": k === 0 ? 700 : 400 });
        bars.push(S("rect", { x: 726, y: by, width: 0.001, height: 20, rx: 3, fill: k === 0 ? C.teal : "#7a3045" }, g));
        bvals.push(TX(g, 726 + bw[k] + 8, by + 15, pv[k], { "font-size": 11.5, fill: k === 0 ? C.teal : C.sub, opacity: 0 }));
      }
      var loss = TX(g, 764, 372, "L_itc = −log p(true caption)", { "font-size": 16, "font-weight": 800, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      var loss2 = TX(g, 764, 394, "the positive pair is pushed up, the negatives down", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 200, c: C.blue, label: "ViT-B/16 layers · ImageNet-1k init" },
        { x: 480, c: C.purple, label: "BERT-base layers (text tower)" },
        { x: 764, c: C.teal, label: "projection dim · L2-normalized" }
      ]);
      ctr.hide(0);
      return {
        update: function (tt) {
          var e = ease(tt), a;
          for (var ci = 0; ci < cells.length; ci++) {
            cells[ci].setAttribute("opacity", clamp(e * 3 - (ci % 6 + Math.floor(ci / 6)) * 0.16, 0, 1));
          }
          for (k = 0; k < 5; k++) {
            a = clamp(e * 2.4 - 0.25 - k * 0.08, 0, 1);
            chips[k].setAttribute("opacity", a);
            chipTx[k].setAttribute("opacity", a);
          }
          a = clamp(e * 2.2 - 0.7, 0, 1);
          vCls.setAttribute("opacity", a); tCls.setAttribute("opacity", a); proj.setAttribute("opacity", a);
          for (k = 0; k < 5; k++) {
            a = clamp(e * 1.9 - 0.35 - k * 0.16, 0, 1);
            bars[k].setAttribute("width", Math.max(0.001, bw[k] * a));
            bvals[k].setAttribute("opacity", a > 0.7 ? 1 : 0);
          }
          a = clamp(e * 2.4 - 1.55, 0, 1);
          loss.setAttribute("opacity", a); loss2.setAttribute("opacity", a);
          ctr.hide(clamp(e * 2 - 0.9, 0, 1));
          ctr.set(["12", "6", "256"]);
        }
      };
    });

  /* ============ scene 2 — momentum distillation (MoD) ============ */
  step("Web pairs are noisy: instead of one-hot targets, an EMA teacher distills soft similarities over a huge queue.",
    "Momentum distillation (MoD): α = 0.4 — 40% of every loss is \u201cmatch the teacher's distribution\u201d",
    function (g) {
      /* online box */
      S("rect", { x: 80, y: 140, width: 220, height: 96, rx: 10, fill: "#101a26", stroke: C.teal, "stroke-width": 1.5 }, g);
      TX(g, 190, 172, "online encoders", { "font-size": 16, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      TX(g, 190, 194, "ViT + BERT-6 · gradients ON", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      TX(g, 190, 214, "produce student logits p", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      /* momentum box */
      S("rect", { x: 660, y: 140, width: 220, height: 96, rx: 10, fill: "#1d1608", stroke: C.orange, "stroke-width": 1.5 }, g);
      TX(g, 770, 172, "momentum encoders", { "font-size": 16, "font-weight": 800, fill: C.orange, "text-anchor": "middle" });
      TX(g, 770, 194, "EMA copy · no gradients", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      TX(g, 770, 214, "produce teacher targets q", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      /* EMA arrow */
      var ema = S("g", { opacity: 0 }, g);
      S("path", { d: "M302 188 L650 188 M641 181 L652 188 L641 195", stroke: C.dim, fill: "none", "stroke-width": 1.6, "stroke-dasharray": "6 5" }, ema);
      TX(ema, 477, 172, "EMA update:  θ′ ← m·θ′ + (1−m)·θ ,  m = 0.995", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      /* student distribution */
      var sh = [12, 10, 44, 14, 11, 13], sb = [], sx, si;
      S("line", { x1: 96, y1: 330, x2: 284, y2: 330, stroke: C.line, "stroke-width": 1.5 }, g);
      for (si = 0; si < 6; si++) {
        sx = 100 + si * 30;
        sb.push(S("rect", { x: sx, y: 330, width: 18, height: 0.001, rx: 2, fill: si === 2 ? C.teal : "#3a4653" }, g));
      }
      TX(g, 190, 352, "student p — softmax over queue", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      S("path", { d: "M190 240 L190 268 M184 261 L190 270 L196 261", stroke: C.dim, fill: "none", "stroke-width": 1.6 }, g);
      /* teacher distribution */
      var th = [9, 8, 36, 10, 9, 10], tb = [];
      S("line", { x1: 676, y1: 330, x2: 864, y2: 330, stroke: C.line, "stroke-width": 1.5 }, g);
      for (si = 0; si < 6; si++) {
        sx = 680 + si * 30;
        tb.push(S("rect", { x: sx, y: 330, width: 18, height: 0.001, rx: 2, fill: si === 2 ? C.orange : "#5c4a22" }, g));
      }
      TX(g, 770, 352, "teacher q — soft pseudo-targets", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      S("path", { d: "M770 240 L770 268 M764 261 L770 270 L776 261", stroke: C.dim, fill: "none", "stroke-width": 1.6 }, g);
      /* MoCo queue */
      var qh = [26, 34, 20, 40, 24, 30, 18, 36], qb = [];
      for (si = 0; si < 8; si++) {
        sx = 402 + si * 21;
        qb.push(S("rect", { x: sx, y: 340, width: 14, height: 0.001, rx: 2, fill: (si === 2 || si === 5) ? C.red : "#31404f" }, g));
      }
      S("line", { x1: 396, y1: 340, x2: 566, y2: 340, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 481, 364, "MoCo queue · M = 65,536 negatives", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      TX(g, 481, 382, "red = hard negatives (sampled ∝ ITC similarity)", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      /* equation banner */
      var banner = S("g", { opacity: 0 }, g);
      S("rect", { x: 80, y: 398, width: 800, height: 66, rx: 10, fill: "#121a23", stroke: C.line, "stroke-width": 1.5 }, banner);
      TX(banner, 480, 426, "L_itc-MoD = (1−α)·L_itc + (α/2)·[ KL(q‖p)_i2t + KL(q‖p)_t2i ]", { "font-size": 16.5, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
      TX(banner, 480, 450, "α = 0.4 — the teacher's view of 65,536 negatives replaces the one-hot label", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      return {
        update: function (tt) {
          var e = ease(tt), a, i;
          ema.setAttribute("opacity", clamp(e * 2.4 - 0.5, 0, 1));
          for (i = 0; i < 6; i++) {
            a = clamp(e * 2.1 - 0.4 - i * 0.09, 0, 1);
            var hs = Math.max(0.001, sh[i] * a);
            sb[i].setAttribute("y", 330 - hs);
            sb[i].setAttribute("height", hs);
            var ht = Math.max(0.001, th[i] * a);
            tb[i].setAttribute("y", 330 - ht);
            tb[i].setAttribute("height", ht);
          }
          for (i = 0; i < 8; i++) {
            a = clamp(e * 2.3 - 0.8 - i * 0.06, 0, 1);
            var hq = Math.max(0.001, qh[i] * a);
            qb[i].setAttribute("y", 340 - hq);
            qb[i].setAttribute("height", hq);
          }
          banner.setAttribute("opacity", clamp(e * 2.2 - 1.35, 0, 1));
        }
      };
    });

  // ---- Scene 3 · fusion encoder + ITM ----
  step(
    "After alignment, ALBEF fuses: text tokens attend to image patches in the last 6 BERT layers, and ITM judges the pair.",
    "MLM on 15% masked words + ITM on filtered hard negatives keep the fused encoder honest",
    function (g) {
      var patches = [], chips = [], i, a;
      for (i = 0; i < 8; i++) {
        patches.push(S("rect", { x: 70 + (i % 2) * 22, y: 160 + Math.floor(i / 2) * 22, width: 18, height: 18, rx: 3, fill: C.blue, opacity: 0 }, g));
      }
      TX(g, 90, 262, "image patches v₁…v_N", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      var words = ["two", "girls", "[MASK]", "sand"];
      for (i = 0; i < 4; i++) {
        chips.push({
          r: S("rect", { x: 780, y: 160 + i * 26, width: 110, height: 22, rx: 5, fill: "#221a30", stroke: i === 2 ? C.yellow : C.purple, "stroke-width": 1, opacity: 0 }, g),
          t: TX(g, 835, 175 + i * 26, words[i], { "font-size": 11.5, fill: i === 2 ? C.yellow : C.ink, "text-anchor": "middle", opacity: 0 })
        });
      }
      TX(g, 835, 284, "text w₁…w_N (15% masked)", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      var aL = S("path", { d: "M126 200 L292 200 M292 200 L280 194 M292 200 L280 206", stroke: C.blue, "stroke-width": 1.5, fill: "none", opacity: 0 }, g);
      var aR = S("path", { d: "M774 200 L668 200 M668 200 L680 194 M668 200 L680 206", stroke: C.purple, "stroke-width": 1.5, fill: "none", opacity: 0 }, g);
      var enc = S("g", { opacity: 0 }, g);
      S("rect", { x: 300, y: 140, width: 360, height: 120, rx: 10, fill: "#171226", stroke: C.purple, "stroke-width": 1.5 }, enc);
      TX(enc, 480, 172, "multimodal encoder", { "font-size": 17, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
      TX(enc, 480, 196, "BERT layers 7–12 · cross-attention", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      S("rect", { x: 440, y: 212, width: 80, height: 26, rx: 5, fill: "#241b38", stroke: C.purple }, enc);
      TX(enc, 480, 230, "[CLS]", { "font-size": 13, "font-weight": 700, fill: C.purple, "text-anchor": "middle" });
      var aM = S("path", { d: "M390 264 L298 316 M298 316 L311 311 M298 316 L309 322", stroke: C.teal, "stroke-width": 1.5, fill: "none", opacity: 0 }, g);
      var aI = S("path", { d: "M570 264 L662 316 M662 316 L649 311 M662 316 L651 322", stroke: C.orange, "stroke-width": 1.5, fill: "none", opacity: 0 }, g);
      var mlm = S("g", { opacity: 0 }, g);
      S("rect", { x: 180, y: 320, width: 220, height: 46, rx: 8, fill: "#0f1f1a", stroke: C.teal, "stroke-width": 1.5 }, mlm);
      TX(mlm, 290, 340, "MLM head", { "font-size": 14.5, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      TX(mlm, 290, 357, "predict the masked words", { "font-size": 11.5, fill: C.sub, "text-anchor": "middle" });
      var mlmOut = TX(g, 290, 392, "[MASK] → \"beach\" ✓", { "font-size": 13.5, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      var itm = S("g", { opacity: 0 }, g);
      S("rect", { x: 560, y: 320, width: 240, height: 46, rx: 8, fill: "#1d1608", stroke: C.orange, "stroke-width": 1.5 }, itm);
      TX(itm, 680, 340, "ITM head", { "font-size": 14.5, "font-weight": 800, fill: C.orange, "text-anchor": "middle" });
      TX(itm, 680, 357, "image–text match? (2 classes)", { "font-size": 11.5, fill: C.sub, "text-anchor": "middle" });
      var itmA = TX(g, 616, 392, "✓ matched pair", { "font-size": 13.5, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      var itmB = TX(g, 764, 392, "✗ hard negative", { "font-size": 13.5, "font-weight": 700, fill: C.red, "text-anchor": "middle", opacity: 0 });
      var itmNote = TX(g, 648, 412, "hard negatives ∝ ITC similarity", { "font-size": 12, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 200, c: C.purple, label: "multimodal layers (cross-attn)" },
        { x: 480, c: C.teal, label: "ITM classes: match / not" },
        { x: 760, c: C.yellow, label: "words masked for MLM" }
      ]);
      ctr.hide(0);
      return {
        update: function (tt) {
          var e = ease(tt);
          for (i = 0; i < 8; i++) patches[i].setAttribute("opacity", clamp(e * 2.6 - i * 0.1, 0, 1));
          for (i = 0; i < 4; i++) {
            a = clamp(e * 2.6 - 0.3 - i * 0.12, 0, 1);
            chips[i].r.setAttribute("opacity", a);
            chips[i].t.setAttribute("opacity", a);
          }
          aL.setAttribute("opacity", clamp(e * 2.4 - 0.5, 0, 1));
          aR.setAttribute("opacity", clamp(e * 2.4 - 0.65, 0, 1));
          enc.setAttribute("opacity", clamp(e * 2.2 - 0.9, 0, 1));
          aM.setAttribute("opacity", clamp(e * 2.3 - 1.2, 0, 1));
          aI.setAttribute("opacity", clamp(e * 2.3 - 1.3, 0, 1));
          mlm.setAttribute("opacity", clamp(e * 2.4 - 1.4, 0, 1));
          itm.setAttribute("opacity", clamp(e * 2.5 - 1.5, 0, 1));
          mlmOut.setAttribute("opacity", clamp(e * 2.6 - 1.6, 0, 1));
          itmA.setAttribute("opacity", clamp(e * 2.7 - 1.7, 0, 1));
          itmB.setAttribute("opacity", clamp(e * 2.8 - 1.8, 0, 1));
          itmNote.setAttribute("opacity", clamp(e * 2.9 - 1.9, 0, 1));
          ctr.hide(clamp(e * 2 - 0.8, 0, 1));
          ctr.set(["7–12", "2", "15%"]);
        }
      };
    });

  // ---- Scene 4 · two-stage retrieval: ITC recall → ITM rerank ----
  step(
    "At retrieval time ITC ranks every candidate cheaply; the fused ITM encoder re-scores only the top-k = 256.",
    "two-stage retrieval: fast dual-encoder recall, expensive cross-encoder precision",
    function (g) {
      var q = [], gal = [], fin = [], i, a;
      for (i = 0; i < 9; i++) {
        q.push(S("rect", { x: 60 + (i % 3) * 18, y: 160 + Math.floor(i / 3) * 18, width: 15, height: 15, rx: 2, fill: PIX6[i], opacity: 0 }, g));
      }
      var qLab = TX(g, 87, 232, "query image", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var s1 = TX(g, 315, 126, "① ITC scores every candidate (fast)", { "font-size": 13.5, "font-weight": 700, fill: C.blue, "text-anchor": "middle", opacity: 0 });
      var aQ = S("path", { d: "M120 190 L212 190 M212 190 L200 184 M212 190 L200 196", stroke: C.blue, "stroke-width": 1.5, fill: "none", opacity: 0 }, g);
      var galLab = ["true caption ✓", "neg 1", "neg 2", "neg 3", "neg 4", "neg 5", "neg 6", "neg 7"];
      for (i = 0; i < 8; i++) {
        gal.push([
          S("rect", { x: 220, y: 140 + i * 30, width: 190, height: 24, rx: 5, fill: i === 0 ? "#0f2a22" : "#141a22", stroke: i === 0 ? C.teal : C.line, "stroke-width": 1, opacity: 0 }, g),
          TX(g, 315, 156 + i * 30, galLab[i], { "font-size": 12.5, fill: i === 0 ? C.teal : C.sub, "text-anchor": "middle", opacity: 0 })
        ]);
      }
      var brk = S("rect", { x: 214, y: 134, width: 202, height: 124, rx: 6, fill: "none", stroke: C.teal, "stroke-width": 1.5, "stroke-dasharray": "5 4", opacity: 0 }, g);
      var brkLab = TX(g, 315, 276, "top-k = 256", { "font-size": 12.5, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      var a2 = S("path", { d: "M420 190 L562 190 M562 190 L550 184 M562 190 L550 196", stroke: C.orange, "stroke-width": 1.5, fill: "none", opacity: 0 }, g);
      var s2 = TX(g, 670, 126, "② ITM re-scores the shortlist (fused)", { "font-size": 13.5, "font-weight": 700, fill: C.orange, "text-anchor": "middle", opacity: 0 });
      var finLab = ["1 · true caption ✓", "2 · neg 3", "3 · neg 1", "4 · neg 4", "5 · neg 2"];
      for (i = 0; i < 5; i++) {
        fin.push([
          S("rect", { x: 570, y: 150 + i * 30, width: 200, height: 24, rx: 5, fill: i === 0 ? "#0f2a22" : "#141a22", stroke: i === 0 ? C.teal : C.line, "stroke-width": 1, opacity: 0 }, g),
          TX(g, 670, 166 + i * 30, finLab[i], { "font-size": 12.5, "font-weight": i === 0 ? 700 : 400, fill: i === 0 ? C.teal : C.sub, "text-anchor": "middle", opacity: 0 })
        ]);
      }
      var note = TX(g, 480, 392, "the expensive fused encoder only sees the top-k = 256 candidates", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 200, c: C.blue, label: "top-k candidates re-ranked by ITM" },
        { x: 480, c: C.teal, label: "Flickr30K TR R@1 · fine-tuned (14M)" },
        { x: 780, c: C.orange, label: "fewer pairs than ALIGN (1.2B)" }
      ]);
      ctr.hide(0);
      return {
        update: function (tt) {
          var e = ease(tt);
          for (i = 0; i < 9; i++) q[i].setAttribute("opacity", clamp(e * 3 - i * 0.08, 0, 1));
          qLab.setAttribute("opacity", clamp(e * 2.4 - 0.4, 0, 1));
          s1.setAttribute("opacity", clamp(e * 2.4 - 0.5, 0, 1));
          aQ.setAttribute("opacity", clamp(e * 2.4 - 0.7, 0, 1));
          for (i = 0; i < 8; i++) {
            a = clamp(e * 2.6 - 0.8 - i * 0.08, 0, 1);
            gal[i][0].setAttribute("opacity", i < 4 ? a : a * 0.25);
            gal[i][1].setAttribute("opacity", i < 4 ? a : a * 0.25);
          }
          brk.setAttribute("opacity", clamp(e * 2.6 - 1.6, 0, 1));
          a2.setAttribute("opacity", clamp(e * 2.6 - 1.55, 0, 1));
          brkLab.setAttribute("opacity", clamp(e * 2.7 - 1.7, 0, 1));
          s2.setAttribute("opacity", clamp(e * 2.6 - 1.6, 0, 1));
          for (i = 0; i < 5; i++) {
            a = clamp(e * 3.4 - 1.8 - i * 0.15, 0, 1);
            fin[i][0].setAttribute("opacity", a);
            fin[i][1].setAttribute("opacity", a);
          }
          note.setAttribute("opacity", clamp(e * 3 - 2, 0, 1));
          ctr.hide(clamp(e * 2 - 0.9, 0, 1));
          ctr.set(["256", "95.9", "86×"]);
        }
      };
    });

  step(
    "Headline: 4M–14M web pairs beat far larger pre-training corpora on VQAv2, NLVR2 and zero-shot Flickr30K.",
    "ALBEF (4M–14M pairs) vs ALIGN (1.2B) / CLIP (400M): smaller data, higher zero-shot and fine-tuned scores",
    function (g) {
      var lb = [], lv = [], lb2 = [], lv2 = [], i, a;
      S("line", { x1: 480, y1: 118, x2: 480, y2: 408, stroke: C.line }, g);
      var t1 = TX(g, 250, 128, "VQAv2 test-std accuracy (%)", { "font-size": 15, "font-weight": 800, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var s1b = TX(g, 250, 146, "axis zoomed: 72 → 77", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var t2 = TX(g, 710, 128, "Flickr30K TR R@1 — zero-shot (%)", { "font-size": 15, "font-weight": 800, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var s2b = TX(g, 710, 146, "axis zoomed: 86 → 95", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      S("line", { x1: 80, y1: 360, x2: 430, y2: 360, stroke: C.line }, g);
      S("line", { x1: 540, y1: 360, x2: 890, y2: 360, stroke: C.line }, g);
      var lxs = [93, 183, 273, 363], lxs2 = [553, 643, 733, 823];
      var lhs = [36.4, 57.6, 66.8, 161.6], lhs2 = [44.4, 57.8, 100, 180];
      var lfs = ["#3a4653", "#3a4653", "#3a4653", C.teal], lfs2 = ["#3a4653", "#3a4653", "#2a7d68", C.teal];
      var lvals = ["72.91", "73.44", "73.67", "76.04"], lvals2 = ["88.0", "88.6", "90.5", "94.1"];
      var lnames = ["UNITER", "OSCAR", "VILLA", "ALBEF"], lnames2 = ["CLIP 400M", "ALIGN 1.2B", "ALBEF 4M", "ALBEF 14M"];
      for (i = 0; i < 4; i++) {
        lb.push(S("rect", { x: lxs[i], y: 360, width: 58, height: 0.001, rx: 3, fill: lfs[i] }, g));
        lv.push(TX(g, lxs[i] + 29, 360 - lhs[i] - 8, lvals[i], { "font-size": i === 3 ? 15 : 12.5, "font-weight": i === 3 ? 800 : 600, fill: i === 3 ? C.teal : C.sub, "text-anchor": "middle", opacity: 0 }));
        TX(g, lxs[i] + 29, 378, lnames[i], { "font-size": 11.5, fill: i === 3 ? C.ink : C.dim, "text-anchor": "middle" });
        lb2.push(S("rect", { x: lxs2[i], y: 360, width: 58, height: 0.001, rx: 3, fill: lfs2[i] }, g));
        lv2.push(TX(g, lxs2[i] + 29, 360 - lhs2[i] - 8, lvals2[i], { "font-size": i === 3 ? 15 : 12.5, "font-weight": i === 3 ? 800 : 600, fill: i === 3 ? C.teal : C.sub, "text-anchor": "middle", opacity: 0 }));
        TX(g, lxs2[i] + 29, 378, lnames2[i], { "font-size": 11.5, fill: i === 3 ? C.ink : C.dim, "text-anchor": "middle" });
      }
      var delta = TX(g, 392, 174, "+2.37 vs VILLA", { "font-size": 11.5, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      var n1 = TX(g, 250, 402, "vs VILLA: +2.37 VQA · +3.84 NLVR2 · >10× faster", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var n2 = TX(g, 710, 402, "4M pairs already beat CLIP & ALIGN", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "VQAv2 test-std (+2.37 vs VILLA)" },
        { x: 480, c: C.blue, label: "Flickr30K TR R@1 fine-tuned (14M)" },
        { x: 780, c: C.purple, label: "zero-shot TR R@1 (14M)" }
      ]);
      ctr.hide(0);
      return {
        update: function (tt) {
          var e = ease(tt);
          t1.setAttribute("opacity", clamp(e * 2.6 - 0.05, 0, 1));
          s1b.setAttribute("opacity", clamp(e * 2.6 - 0.15, 0, 1));
          t2.setAttribute("opacity", clamp(e * 2.6 - 0.1, 0, 1));
          s2b.setAttribute("opacity", clamp(e * 2.6 - 0.2, 0, 1));
          for (i = 0; i < 4; i++) {
            a = clamp(e * 1.8 - i * 0.2, 0, 1);
            lb[i].setAttribute("height", Math.max(0.001, lhs[i] * a));
            lb[i].setAttribute("y", 360 - Math.max(0.001, lhs[i] * a));
            lv[i].setAttribute("opacity", a > 0.75 ? 1 : 0);
            lb2[i].setAttribute("height", Math.max(0.001, lhs2[i] * a));
            lb2[i].setAttribute("y", 360 - Math.max(0.001, lhs2[i] * a));
            lv2[i].setAttribute("opacity", a > 0.75 ? 1 : 0);
          }
          delta.setAttribute("opacity", clamp(e * 3 - 1.8, 0, 1));
          n1.setAttribute("opacity", clamp(e * 3 - 2, 0, 1));
          n2.setAttribute("opacity", clamp(e * 3.1 - 2.1, 0, 1));
          ctr.hide(clamp(e * 2 - 0.9, 0, 1));
          ctr.set(["76.04", "95.9", "94.1"]);
        }
      };
    });

  // ---------- player ----------
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "How ALBEF works: align first, then fuse", { "font-size": 31, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Dual encoders align image & text; a momentum teacher softens noisy web pairs; fusion + ITM rerank finish.", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      var api = st.build(g);
      return { g: g, api: api, caption: st.caption, footer: st.footer };
    });
    var st = document.createElement("style");
    st.textContent =
      ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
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
      b.textContent = label;
      b.title = title;
      b.className = cls;
      bar.appendChild(b);
      return b;
    }
    var bPrev = btn("◀ Prev", "pwa-nav", "Previous step");
    var bPlay = btn("Pause", "pwa-play", "Play / pause");
    var bNext = btn("Next ▶", "pwa-nav", "Next step");
    var capTx = document.createElement("span");
    capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da;min-width:0;";
    bar.appendChild(capTx);
    var indTx = document.createElement("span");
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;";
    bar.appendChild(indTx);
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var qs = new URLSearchParams(location.search);
    var qStep = parseInt(qs.get("step"), 10);
    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!isNaN(qStep) && qStep >= 1) { idx = clamp(qStep - 1, 0, scenes.length - 1); t = 1; playing = false; }
    else if (reduced) { t = 1; playing = false; }
    function render() {
      var i, sc;
      for (i = 0; i < scenes.length; i++) {
        sc = scenes[i];
        sc.g.setAttribute("display", i === idx ? "inline" : "none");
        if (i === idx) sc.api.update(clamp(t, 0, 1));
      }
      footerTx.textContent = scenes[idx].footer;
      capTx.textContent = scenes[idx].caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      raf = requestAnimationFrame(tick);
      if (last == null) last = ts;
      var dt = ts - last;
      last = ts;
      if (!playing) return;
      t += dt / DUR;
      if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      render();
    }
    bPrev.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = playing ? 0 : 1; render(); };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = playing ? 0 : 1; render(); };
    bPlay.onclick = function () { playing = !playing; last = null; if (playing && t >= 1) t = 0; render(); };
    render();
    raf = requestAnimationFrame(tick);
    el._pwaDestroy = function () { cancelAnimationFrame(raf); el.innerHTML = ""; el._pwaDestroy = null; };
    return { destroy: el._pwaDestroy };
  }

  window.PaperAnim = { mount: mount };
})();