/* IPL (Xu et al., Interspeech 2020): iterative pseudo-labeling — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/luong-attention-emnlp2015.js.
 * Usage: <script src="assets/anim/ipl-interspeech2020.js"></script>
 *        PaperAnim.mount(document.getElementById('stage'));
 * Optional: ?step=N (1-based) in the page URL opens the animation paused on that step.
 */(function () {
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
  /* arrow: horizontal line with head at right end; .grow(e) animates it 0→1 */
  function arrow(g, x, y, len, color, w) {
    var grp = S("g", {}, g);
    var ln = S("line", { x1: x, y1: y, x2: x + 2, y2: y, stroke: color, "stroke-width": w || 3 }, grp);
    var hd = S("path", { d: "M" + (x + len) + " " + y + " l-9 -5 v10 z", fill: color, opacity: 0 }, grp);
    return {
      g: grp,
      grow: function (e) {
        ln.setAttribute("x2", x + Math.max(2, len * e - 9));
        hd.setAttribute("transform", "translate(" + (-(1 - e) * len) + ",0)");
        hd.setAttribute("opacity", e > 0.03 ? 1 : 0);
      }
    };
  }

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

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }  /* ---- Scene 1: one round of the loop ---- */
  step("One round: the teacher transcribes unlabeled audio, every hypothesis is kept, and the model fine-tunes on real + pseudo labels. Then it becomes the next teacher.",
    "IPL loop · L = labeled (e.g. 100h) · U = unlabeled (e.g. LibriVox 54k h) · relabel every 10 epochs",
    function (g) {
      var rnd = mulberry32(7);
      /* boxes */
      var lbl = S("rect", { x: 50, y: 130, width: 200, height: 64, rx: 10, fill: "#12271f", stroke: C.teal, "stroke-width": 1.5 }, g);
      TX(g, 150, 156, "Labeled  L", { "text-anchor": "middle", "font-size": 17, "font-weight": 700, fill: C.teal });
      TX(g, 150, 180, "100 h with transcripts", { "text-anchor": "middle", "font-size": 14 });
      var unl = S("rect", { x: 50, y: 240, width: 200, height: 64, rx: 10, fill: "#131f2e", stroke: C.blue, "stroke-width": 1.5 }, g);
      TX(g, 150, 266, "Unlabeled  U", { "text-anchor": "middle", "font-size": 17, "font-weight": 700, fill: C.blue });
      TX(g, 150, 290, "54,000 h, no transcripts", { "text-anchor": "middle", "font-size": 14 });
      var teach = S("rect", { x: 360, y: 185, width: 220, height: 76, rx: 12, fill: "#1b2430", stroke: C.orange, "stroke-width": 2 }, g);
      TX(g, 470, 216, "Teacher model", { "text-anchor": "middle", "font-size": 18, "font-weight": 800, fill: C.orange });
      TX(g, 470, 240, "322M CTC Transformer", { "text-anchor": "middle", "font-size": 14 });
      var lab = S("rect", { x: 690, y: 185, width: 220, height: 76, rx: 12, fill: "#1b2430", stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 800, 214, "Pseudo-labels ŷ", { "text-anchor": "middle", "font-size": 17, "font-weight": 700, fill: C.ink });
      TX(g, 800, 238, "beam search + LM (Eq 5)", { "text-anchor": "middle", "font-size": 14 });
      TX(g, 770, 280, "NO filtering — keep all", { "text-anchor": "middle", "font-size": 14, "font-weight": 700, fill: C.red });
      /* decode arrow U -> teacher via elbow lines */
      var d1 = S("path", { d: "M250 272 H310 V240 H352", fill: "none", stroke: C.blue, "stroke-width": 3 }, g);
      var d2 = S("path", { d: "M580 223 H682", fill: "none", stroke: C.orange, "stroke-width": 3 }, g);
      var dh = S("path", { d: "M682 223 l-9 -5 v10 z", fill: C.orange }, g);
      /* fine-tune arrow back */
      var f1 = S("path", { d: "M895 261 V360 H470 V269", fill: "none", stroke: C.teal, "stroke-width": 3 }, g);
      var fh = S("path", { d: "M470 269 l-5 9 h10 z", fill: C.teal }, g);
      var fl = S("path", { d: "M50 162 H24 V360 H466", fill: "none", stroke: C.teal, "stroke-width": 2, "stroke-dasharray": "5 5" }, g);
      TX(g, 620, 384, "fine-tune on L + ŷ  (SpecAugment, Eq 6)", { "font-size": 15, fill: C.teal });
      TX(g, 313, 232, "decode", { "font-size": 13, fill: C.blue });
      /* error counter */
      var errTx = TX(g, 620, 330, "", { "text-anchor": "middle", "font-size": 15, fill: C.sub });
      var errs = [50, 35, 22, 15];
      return {
        update: function (e) {
          var k = ease(clamp(e * 1.4, 0, 1));
          d1.setAttribute("opacity", k > 0.05 ? 1 : 0);
          d2.setAttribute("opacity", k > 0.35 ? 1 : 0);
          dh.setAttribute("opacity", k > 0.35 ? 1 : 0);
          var k2 = ease(clamp((e - 0.45) * 2.2, 0, 1));
          f1.setAttribute("opacity", k2 > 0.05 ? 1 : 0);
          fh.setAttribute("opacity", k2 > 0.5 ? 1 : 0);
          fl.setAttribute("opacity", k2 * 0.8);
          var i = Math.min(errs.length - 2, Math.floor(clamp((e - 0.5) * 3, 0, 0.999) * (errs.length - 1)));
          errTx.textContent = e > 0.5 ? "label errors: " + errs[i] + "% → " + errs[i + 1] + "% next round" : "";
          teach.setAttribute("stroke-width", 2 + (e > 0.5 ? 1.5 : 0));
        }
      };
    });

  /* ---- Scene 2: many rounds compound ---- */
  step("Rounds are the engine: on dev-other with LS-100 + LS-860, plain rounds stall near 15 WER, but 80 rounds of IPL reach 10.69. More labeled hours are not the bottleneck.",
    "Table 3 · dev-other WER, greedy decoding · LS-100 labeled + LS-860 unlabeled",
    function (g) {
      var pts = [[140, 190, "round 0", 27.76], [300, 318, "1 round", 17.10], [460, 334, "2 rounds", 15.80], [620, 342, "3 rounds", 15.09], [820, 395, "full IPL", 10.69]];
      S("line", { x1: 90, y1: 420, x2: 900, y2: 420, stroke: C.line }, g);
      S("line", { x1: 90, y1: 420, x2: 90, y2: 150, stroke: C.line }, g);
      TX(g, 60, 160, "WER", { "font-size": 14, fill: C.dim, "text-anchor": "end" });
      var path = S("path", { d: "", fill: "none", stroke: C.teal, "stroke-width": 3 }, g);
      var dots = [], vals = [], labs = [], i;
      for (i = 0; i < pts.length; i++) {
        dots.push(S("circle", { cx: pts[i][0], cy: pts[i][1], r: 6, fill: i === 4 ? C.teal : C.blue, opacity: 0 }, g));
        vals.push(TX(g, pts[i][0], pts[i][1] - 16, pts[i][3].toFixed(2), { "text-anchor": "middle", "font-size": 16, "font-weight": 700, fill: i === 4 ? C.teal : C.ink, opacity: 0 }));
        labs.push(TX(g, pts[i][0], 444, pts[i][2], { "text-anchor": "middle", "font-size": 14, fill: C.dim, opacity: 0 }));
      }
      var note = TX(g, 500, 190, "same unlabeled data — just keep iterating", { "font-size": 15, fill: C.orange, opacity: 0 });
      return {
        update: function (e) {
          var n = clamp(e * 1.3, 0, 1) * (pts.length - 1), d = "M" + pts[0][0] + " " + pts[0][1], i2;
          for (i2 = 1; i2 < pts.length; i2++) {
            if (n >= i2) d += " L" + pts[i2][0] + " " + pts[i2][1];
            else if (n > i2 - 1) { var f = n - (i2 - 1); d += " L" + lerp(pts[i2 - 1][0], pts[i2][0], f) + " " + lerp(pts[i2 - 1][1], pts[i2][1], f); break; }
          }
          path.setAttribute("d", d);
          for (i2 = 0; i2 < pts.length; i2++) {
            var on = n >= i2 - 0.02 ? 1 : 0;
            dots[i2].setAttribute("opacity", on); vals[i2].setAttribute("opacity", on); labs[i2].setAttribute("opacity", on);
          }
          note.setAttribute("opacity", ease(clamp((e - 0.75) * 4, 0, 1)));
        }
      };
    });  /* ---- Scene 3: why no filtering ---- */
  step("Intuition for keeping every label: the LM-fused decode already throws away most hallucinations, and repeated fine-tuning averages out what is left. Filtering only shrinks the training set.",
    "Figure 2 / Table 3 · dev-other WER · LS-100 + LS-860 + LV",
    function (g) {
      var rnd = mulberry32(11), i, chips = [], wrong = [];
      TX(g, 60, 140, "24 pseudo-labels, round 0", { "font-size": 16, "font-weight": 700, fill: C.ink });
      for (i = 0; i < 24; i++) {
        var w = rnd() < 0.5;
        wrong.push(w);
        var cx = 60 + (i % 8) * 108, cy = 158 + Math.floor(i / 8) * 52;
        var r = S("rect", { x: cx, y: cy, width: 96, height: 40, rx: 8, fill: w ? "#2a1620" : "#12271f", stroke: w ? C.red : C.teal, "stroke-width": 1.5, opacity: 0 }, g);
        var t = TX(g, cx + 48, cy + 25, w ? "ŷ ✗" : "ŷ ✓", { "text-anchor": "middle", "font-size": 15, fill: w ? C.red : C.teal, opacity: 0 });
        chips.push([r, t]);
      }
      var keepAll = TX(g, 60, 348, "", { "font-size": 16, fill: C.ink });
      var filt = TX(g, 60, 376, "", { "font-size": 16, fill: C.dim });
      /* curve: filtered vs kept, later rounds (WER falls => curve descends) */
      var cx0 = 560, cy0 = 460;
      S("line", { x1: cx0, y1: cy0, x2: cx0 + 340, y2: cy0, stroke: C.line }, g);
      S("line", { x1: cx0, y1: cy0, x2: cx0, y2: 345, stroke: C.line }, g);
      TX(g, cx0 - 8, 352, "WER", { "font-size": 13, fill: C.dim, "text-anchor": "end" });
      var kAll = S("path", { d: "M" + cx0 + " 358 L" + (cx0 + 85) + " 398 L" + (cx0 + 170) + " 422 L" + (cx0 + 255) + " 436 L" + (cx0 + 330) + " 441", fill: "none", stroke: C.teal, "stroke-width": 3, opacity: 0 }, g);
      var kFil = S("path", { d: "M" + cx0 + " 358 L" + (cx0 + 85) + " 392 L" + (cx0 + 170) + " 410 L" + (cx0 + 255) + " 421 L" + (cx0 + 330) + " 427", fill: "none", stroke: C.dim, "stroke-width": 2.5, "stroke-dasharray": "6 5", opacity: 0 }, g);
      var l1 = TX(g, 600, 330, "keep all → 7.90", { "font-size": 14, fill: C.teal, opacity: 0 });
      var l2 = TX(g, 770, 330, "filter (toy) → worse", { "font-size": 14, fill: C.dim, opacity: 0 });
      TX(g, cx0 + 170, 484, "rounds →", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      var nWrong = 0;
      return {
        update: function (e) {
          var shown = Math.floor(clamp(e * 1.6, 0, 1) * 24);
          for (var i = 0; i < 24; i++) {
            var on = i < shown ? 1 : 0;
            chips[i][0].setAttribute("opacity", on); chips[i][1].setAttribute("opacity", on);
            if (i < shown && wrong[i]) nWrong++;
          }
          keepAll.textContent = shown === 24 ? "keep all 24 — errors average out over rounds" : "";
          filt.textContent = shown === 24 ? "a 50%-confidence filter would drop the ✗ chips entirely" : "";
          var k = ease(clamp((e - 0.55) * 2.2, 0, 1));
          kAll.setAttribute("opacity", k); kFil.setAttribute("opacity", k);
          l1.setAttribute("opacity", k > 0.8 ? 1 : 0); l2.setAttribute("opacity", k > 0.8 ? 1 : 0);
        }
      };
    });

  /* ---- Scene 4: the label recipe ---- */
  step("The recipe needs all three ingredients at once: SpecAugment on training audio, beam search, and LM fusion. Drop any one and dev-other stays near 22-30 WER (Figure 2).",
    "Figure 2 · dev-other WER vs training data consumed · LS-100 + LS-860",
    function (g) {
      var chips = [], i;
      var names = ["SpecAugment", "beam search", "LM fusion"];
      for (i = 0; i < 3; i++) {
        var cx = 70 + i * 290;
        var r = S("rect", { x: cx, y: 120, width: 250, height: 52, rx: 12, fill: "#1b2430", stroke: C.line, "stroke-width": 1.5 }, g);
        var t = TX(g, cx + 125, 152, names[i], { "text-anchor": "middle", "font-size": 18, "font-weight": 700, fill: C.dim });
        chips.push([r, t]);
      }
      /* three plateau curves (schematic of Fig 2 endpoints) */
      var base = 430, i2;
      S("line", { x1: 70, y1: base, x2: 900, y2: base, stroke: C.line }, g);
      TX(g, 485, 452, "training data consumed →", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      var curves = [
        { c: C.dim, dash: "6 5", y: 250, lab: "no SpecAugment: stalls ~30" },
        { c: C.blue, dash: "", y: 300, lab: "SpecAug + BS, no LM: ~23" },
        { c: C.red, dash: "", y: 356, lab: "all three: under 20" }
      ];
      var paths = [], labs = [];
      for (i2 = 0; i2 < curves.length; i2++) {
        paths.push(S("path", { d: "M70 170 C 200 300, 300 " + curves[i2].y + ", 500 " + curves[i2].y + " S 800 " + curves[i2].y + ", 900 " + curves[i2].y, fill: "none", stroke: curves[i2].c, "stroke-width": i2 === 2 ? 3.5 : 2.5, "stroke-dasharray": curves[i2].dash, opacity: 0 }, g));
        labs.push(TX(g, 520, curves[i2].y - 12, curves[i2].lab, { "font-size": 15, fill: curves[i2].c, opacity: 0 }));
      }
      return {
        update: function (e) {
          for (var i = 0; i < 3; i++) {
            var on = e > 0.12 + i * 0.14 ? 1 : 0;
            chips[i][0].setAttribute("stroke", on ? C.teal : C.line);
            chips[i][1].setAttribute("fill", on ? C.teal : C.dim);
          }
          for (i2 = 0; i2 < 3; i2++) {
            var k = ease(clamp((e - 0.5 - i2 * 0.12) * 3, 0, 1));
            paths[i2].setAttribute("opacity", k);
            labs[i2].setAttribute("opacity", k > 0.7 ? 1 : 0);
          }
        }
      };
    });  /* ---- Scene 5: headline results ---- */
  step("The payoff: 322M parameters, 960 labeled hours + 54k unlabeled — test-other WER 4.01, better than the strongest 2020 system, with LM fusion. No filtering anywhere.",
    "Table 2 · test-other WER · LS-960 + LV-54K unless noted",
    function (g) {
      var rows = [
        { lab: "Synnaeve et al. S2S (2020)", v: 4.11, c: C.dim },
        { lab: "IPL, greedy decode", v: 4.71, c: C.blue },
        { lab: "IPL + LM fusion", v: 4.01, c: C.teal },
        { lab: "IPL, LS-100 + LV (LM)", v: 7.11, c: C.orange }
      ];
      var x0 = 330, sc = 52, base = 400, i, bars = [], vals = [];
      TX(g, x0, 150, "test-other WER (lower is better)", { "font-size": 15, fill: C.dim });
      for (i = 0; i < rows.length; i++) {
        var y = 180 + i * 58;
        TX(g, x0 - 14, y + 22, rows[i].lab, { "text-anchor": "end", "font-size": 16, fill: C.ink });
        bars.push(S("rect", { x: x0, y: y, width: 0, height: 34, rx: 6, fill: rows[i].c, opacity: 0.9 }, g));
        vals.push(TX(g, x0 + 10, y + 24, "", { "font-size": 18, "font-weight": 800, fill: rows[i].c }));
      }
      S("line", { x1: x0, y1: 168, x2: x0, y2: 412, stroke: C.line }, g);
      var note = TX(g, 60, 460, "2.10 test-clean with LM fusion — the paper's claimed state of the art", { "font-size": 15, fill: C.sub, opacity: 0 });
      return {
        update: function (e) {
          for (var i = 0; i < rows.length; i++) {
            var k = ease(clamp((e - i * 0.16) * 2.4, 0, 1));
            bars[i].setAttribute("width", rows[i].v * sc * k);
            vals[i].setAttribute("x", x0 + rows[i].v * sc * k + 10);
            vals[i].textContent = k > 0.5 ? rows[i].v.toFixed(2) : "";
          }
          note.setAttribute("opacity", ease(clamp((e - 0.75) * 4, 0, 1)));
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
    TX(svg, 40, 54, "IPL 2020: iterative pseudo-labeling for speech", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Let the model transcribe unlabeled speech, fine-tune on it, and repeat — no filtering needed.", { "font-size": 17, fill: C.sub });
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