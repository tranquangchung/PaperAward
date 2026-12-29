/* DCGAN (arXiv 1511.06434, ICLR 2016) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/dcgan-iclr2016.js"></script>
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
  function box(parent, x, y, w, h, color, label, fs) {
    var r = S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#141b23", stroke: color, "stroke-width": 1.6 }, parent);
    if (label) TX(parent, x + w / 2, y + h / 2 + (fs || 15) * 0.35, label,
      { "font-size": fs || 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
    return r;
  }
  function arrow(parent, x1, y1, x2, y2, color) {
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": 1.8 }, parent);
    var ang = Math.atan2(y2 - y1, x2 - x1), a1 = ang + 2.6, a2 = ang - 2.6;
    S("line", { x1: x2, y1: y2, x2: x2 + 8 * Math.cos(a1), y2: y2 + 8 * Math.sin(a1), stroke: color || C.dim, "stroke-width": 1.8 }, parent);
    S("line", { x1: x2, y1: y2, x2: x2 + 8 * Math.cos(a2), y2: y2 + 8 * Math.sin(a2), stroke: color || C.dim, "stroke-width": 1.8 }, parent);
  }

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", violet: "#c084fc"
  };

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
  /* ============ scene 1 — two front-ends ============ */
  step("Step 1: two front-ends turn one 10-second waveform into two 100 frames/s feature maps.",
    "Log-mel is hand-designed; the wavegram learns its filterbank - both emit 100 frames/s.",
    function (g) {
      TX(g, 60, 126, "Two front-ends, one 100 frames/s grid (Sec. III-A)", { "font-size": 18, fill: C.ink, "font-weight": 800 });
      var lm = S("g", {}, g);
      box(lm, 60, 150, 400, 170, C.blue, "");
      TX(lm, 260, 176, "LOG-MEL SPECTROGRAM - hand-designed", { "font-size": 14, fill: C.blue, "text-anchor": "middle", "font-weight": 700 });
      TX(lm, 78, 204, "STFT: Hamming window 1024, hop 320", { "font-size": 12, fill: C.sub });
      TX(lm, 78, 224, "64 mel bins, 50 Hz - 14 kHz", { "font-size": 12, fill: C.sub });
      TX(lm, 78, 244, "log-compressed -> 1001 x 64 image", { "font-size": 12, fill: C.ink });
      TX(lm, 78, 264, "input: 10 s mono, resampled to 32 kHz", { "font-size": 12, fill: C.sub });
      TX(lm, 78, 292, "128 bins -> mAP 0.442 (Table X)", { "font-size": 12, fill: C.dim });
      var wv = S("g", {}, g);
      box(wv, 500, 150, 400, 170, C.teal, "");
      TX(wv, 700, 176, "WAVEGRAM - learned 1-D CNN", { "font-size": 14, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      TX(wv, 518, 204, "conv: kernel 11, stride 5", { "font-size": 12, fill: C.sub });
      TX(wv, 518, 224, "3 dilated blocks (dilations 1, 2)", { "font-size": 12, fill: C.sub });
      TX(wv, 518, 244, "max-pool stride 4 after each block", { "font-size": 12, fill: C.sub });
      TX(wv, 518, 264, "stride 5x4x4x4 = 320 -> 100 frames/s", { "font-size": 12, fill: C.ink });
      TX(wv, 518, 292, "output reshaped T x F x C/F to tile freq.", { "font-size": 12, fill: C.dim });
      arrow(g, 260, 322, 330, 352, C.dim);
      arrow(g, 700, 322, 630, 352, C.dim);
      var fu = S("g", {}, g);
      fu.setAttribute("opacity", 0);
      box(fu, 230, 352, 500, 44, C.orange, "");
      TX(fu, 480, 380, "Concat feature maps -> CNN14 2-D backbone (80.8M params)", { "font-size": 14, fill: C.orange, "text-anchor": "middle", "font-weight": 700 });
      var ctr = makeCounters(g, [
        { x: 240, c: C.teal, label: "frames per second" },
        { x: 480, c: C.blue, label: "mel bins" },
        { x: 720, c: C.orange, label: "clip length (s)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          lm.setAttribute("opacity", clamp(e * 3, 0, 1));
          wv.setAttribute("opacity", clamp(e * 3 - 0.8, 0, 1));
          fu.setAttribute("opacity", clamp(e * 3 - 1.8, 0, 1));
          ctr.set(["100", "64", "10"]);
        }
      };
    });

  /* ============ scene 2 — pretraining setup ============ */
  step("Step 2: pretrain the fused CNN on 1.93M weakly labeled AudioSet clips.",
    "Weak labels at scale: BCE over 527 sigmoids, mixup and SpecAugment fight label noise.",
    function (g) {
      TX(g, 60, 126, "Pretraining on AudioSet (Sec. III-C)", { "font-size": 18, fill: C.ink, "font-weight": 800 });
      var dt = S("g", {}, g);
      box(dt, 60, 150, 400, 165, C.blue, "");
      TX(dt, 260, 176, "DATA - AudioSet weak labels", { "font-size": 14, fill: C.blue, "text-anchor": "middle", "font-weight": 700 });
      TX(dt, 78, 204, "2,063,839 clips -> 1,934,187 kept (94%)", { "font-size": 12, fill: C.sub });
      TX(dt, 78, 224, "527 classes; a clip can carry many", { "font-size": 12, fill: C.ink });
      TX(dt, 78, 244, "balanced subset: 22,160 clips (>=50/class)", { "font-size": 12, fill: C.sub });
      TX(dt, 78, 264, "eval: 18,887 of 20,371 clips", { "font-size": 12, fill: C.sub });
      TX(dt, 78, 292, "music + speech AP > 0.80; rare classes ~0.19", { "font-size": 12, fill: C.dim });
      var tr = S("g", {}, g);
      box(tr, 500, 150, 400, 165, C.teal, "");
      TX(tr, 700, 176, "TRAINING - objective + regularization", { "font-size": 14, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      TX(tr, 518, 204, "BCE over 527 sigmoids (Eq. 1), not softmax", { "font-size": 12, fill: C.sub });
      TX(tr, 518, 224, "mixup: lambda ~ Beta blends 2 clips + labels", { "font-size": 12, fill: C.ink });
      TX(tr, 518, 244, "SpecAugment: mask f bins, start f0 ~ U(0,F-f)", { "font-size": 12, fill: C.sub });
      TX(tr, 518, 264, "batch 32 - Adam lr 0.001 - 600k iterations", { "font-size": 12, fill: C.sub });
      TX(tr, 518, 292, "mixup alone: 0.416 -> 0.431 mAP (Table V)", { "font-size": 12, fill: C.dim });
      var note = S("g", {}, g);
      note.setAttribute("opacity", 0);
      TX(note, 60, 350, "~3 days on one Tesla V100. Sigmoids, not softmax: one clip can be", { "font-size": 13, fill: C.sub });
      TX(note, 60, 370, "Speech AND Music at once - each class is its own yes/no bet.", { "font-size": 13, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 240, c: C.blue, label: "weakly labeled clips" },
        { x: 480, c: C.teal, label: "output classes" },
        { x: 720, c: C.orange, label: "training days (V100)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          dt.setAttribute("opacity", clamp(e * 3, 0, 1));
          tr.setAttribute("opacity", clamp(e * 3 - 0.8, 0, 1));
          note.setAttribute("opacity", clamp(e * 3 - 1.8, 0, 1));
          ctr.set(["1.93M", "527", "~3"]);
        }
      };
    });

  /* ============ scene 3 — AudioSet mAP record ============ */
  step("Step 3: AudioSet tagging - PANNs set a new mAP record.",
    "CNN14 0.431 and Wavegram-Logmel 0.439 mAP beat prior best DeepRes 0.392 (Tables IV, XI).",
    function (g) {
      TX(g, 60, 126, "AudioSet tagging mAP - the record (Tables IV, XI)", { "font-size": 18, fill: C.ink, "font-weight": 800 });
      var rows = [
        ["Random guessing", 0.005, C.dim],
        ["Google CNN", 0.314, C.dim],
        ["TAL Net", 0.362, C.dim],
        ["DeepRes (prior best)", 0.392, C.blue],
        ["CNN14 (PANNs)", 0.431, C.teal],
        ["Wavegram-Logmel-CNN", 0.439, C.orange]
      ];
      var bars = [];
      rows.forEach(function (r, i) {
        var y = 150 + i * 38;
        TX(g, 200, y + 16, r[0], { "font-size": 13, fill: C.sub, "text-anchor": "end" });
        var b = S("rect", { x: 210, y: y, width: 0, height: 22, rx: 3, fill: r[2] }, g);
        var v = TX(g, 216, y + 16, String(r[1]), { "font-size": 13, fill: C.ink, "font-weight": 700 });
        v.setAttribute("opacity", 0);
        bars.push({ rect: b, val: v, w: r[1] * 1350, i: i });
      });
      var note = S("g", {}, g);
      note.setAttribute("opacity", 0);
      TX(note, 60, 392, "More knobs help: 128 mel bins 0.442; 32 kHz 0.431 vs 8 kHz 0.406; hop 320 vs 1000: 0.431 vs 0.400.", { "font-size": 12, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 240, c: C.orange, label: "Wavegram-Logmel mAP" },
        { x: 480, c: C.teal, label: "CNN14 mAP" },
        { x: 720, c: C.blue, label: "prior best (DeepRes)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          bars.forEach(function (b) {
            var p = clamp(e * 2.2 - b.i * 0.18, 0, 1);
            b.rect.setAttribute("width", b.w * p);
            b.val.setAttribute("opacity", clamp(p * 2 - 1, 0, 1));
            b.val.setAttribute("x", 216 + b.w * p);
          });
          note.setAttribute("opacity", clamp(e * 2.2 - 1.2, 0, 1));
          ctr.set(["0.439", "0.431", "0.392"]);
        }
      };
    });
  /* ============ scene 4 — transfer benchmarks ============ */
  step("Step 4: transfer to six downstream tasks - fine-tuning wins.",
    "Fine-tune beats scratch on all six tasks; it beats prior SOTA on ESC-50, MSoS, RAVDESS.",
    function (g) {
      TX(g, 60, 126, "Transfer: fine-tune vs scratch vs prior SOTA (Tables XIII-XVIII)", { "font-size": 18, fill: C.ink, "font-weight": 800 });
      var warn = S("g", {}, g);
      warn.setAttribute("opacity", 0);
      TX(warn, 60, 144, "DCASE 2019 T1: frozen features 0.589/0.607 < scratch 0.691 - city audio != AudioSet.", { "font-size": 12, fill: C.red });
      var groups = [
        { name: "ESC-50 (5-fold)", x: 140, stoa: 0.865, scratch: 0.833, ft: 0.947 },
        { name: "MSoS", x: 430, stoa: 0.930, scratch: 0.760, ft: 0.960 },
        { name: "RAVDESS (4-fold)", x: 720, stoa: 0.645, scratch: 0.692, ft: 0.721 }
      ];
      var bars = [];
      groups.forEach(function (grp, gi) {
        TX(g, grp.x + 117, 400, grp.name, { "font-size": 13, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
        [["stoa", C.orange], ["scratch", C.dim], ["ft", C.teal]].forEach(function (s, si) {
          var v = grp[s[0]];
          var h = (v - 0.55) * 560;
          var x = grp.x + si * 82;
          var b = S("rect", { x: x, y: 380, width: 70, height: 0, rx: 3, fill: s[1] }, g);
          var vt = TX(g, x + 35, 374, String(v), { "font-size": 12, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
          vt.setAttribute("opacity", 0);
          bars.push({ rect: b, val: vt, h: h, top: 380 - h, gi: gi, si: si });
        });
      });
      var lg = S("g", {}, g);
      lg.setAttribute("opacity", 0);
      S("rect", { x: 700, y: 168, width: 12, height: 12, rx: 2, fill: C.orange }, lg);
      TX(lg, 720, 179, "prior SOTA", { "font-size": 12, fill: C.sub });
      S("rect", { x: 700, y: 188, width: 12, height: 12, rx: 2, fill: C.dim }, lg);
      TX(lg, 720, 199, "trained from scratch", { "font-size": 12, fill: C.sub });
      S("rect", { x: 700, y: 208, width: 12, height: 12, rx: 2, fill: C.teal }, lg);
      TX(lg, 720, 219, "fine-tuned PANN", { "font-size": 12, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 240, c: C.teal, label: "ESC-50 fine-tune" },
        { x: 480, c: C.teal, label: "MSoS fine-tune" },
        { x: 720, c: C.teal, label: "RAVDESS fine-tune" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          bars.forEach(function (b) {
            var p = clamp(e * 2.4 - b.gi * 0.3 - b.si * 0.12, 0, 1);
            b.rect.setAttribute("height", b.h * p);
            b.rect.setAttribute("y", 380 - b.h * p);
            b.val.setAttribute("opacity", clamp(p * 2 - 1, 0, 1));
            b.val.setAttribute("y", b.top + 4);
          });
          lg.setAttribute("opacity", clamp(e * 3 - 1.5, 0, 1));
          warn.setAttribute("opacity", clamp(e * 3 - 1.2, 0, 1));
          ctr.set(["0.947", "0.960", "0.721"]);
        }
      };
    });

  /* ============ scene 5 — headline: accuracy vs cost ============ */
  step("Step 5: the headline - one recipe at both ends of the compute curve.",
    "One recipe, two ends of the curve: 2.8 GMACs at 0.383 mAP up to 53.5 GMACs at 0.439.",
    function (g) {
      TX(g, 60, 126, "Accuracy vs compute (Table XII) - and what transfers", { "font-size": 18, fill: C.ink, "font-weight": 800 });
      var lo = S("g", {}, g);
      box(lo, 60, 150, 400, 150, C.blue, "");
      TX(lo, 260, 176, "LIGHTWEIGHT END", { "font-size": 14, fill: C.blue, "text-anchor": "middle", "font-weight": 700 });
      TX(lo, 78, 204, "MobileNetV2: 2.8 GMACs, 0.383 mAP", { "font-size": 12, fill: C.sub });
      TX(lo, 78, 224, "MobileNetV1: 3.6 GMACs, 0.389 mAP", { "font-size": 12, fill: C.sub });
      TX(lo, 78, 244, "~10x cheaper than CNN14 (42.2 GMACs)", { "font-size": 12, fill: C.ink });
      TX(lo, 78, 264, "5.0% / 5.9% of CNN14 parameters", { "font-size": 12, fill: C.sub });
      var hi = S("g", {}, g);
      box(hi, 500, 150, 400, 150, C.teal, "");
      TX(hi, 700, 176, "ACCURACY FRONTIER", { "font-size": 14, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      TX(hi, 518, 204, "Wavegram-Logmel-CNN: 53.5 GMACs", { "font-size": 12, fill: C.ink });
      TX(hi, 518, 224, "81.1M params, 0.439 mAP - best", { "font-size": 12, fill: C.ink });
      TX(hi, 518, 244, "CNN14: 42.2 GMACs, 0.431 mAP", { "font-size": 12, fill: C.sub });
      TX(hi, 518, 264, "80.8M params, 0.973 AUC, d' 2.732", { "font-size": 12, fill: C.sub });
      var win = S("g", {}, g);
      win.setAttribute("opacity", 0);
      TX(win, 60, 340, "Fine-tuned PANN beats prior SOTA: ESC-50 0.947, MSoS 0.960, RAVDESS 0.721.", { "font-size": 15, fill: C.teal, "font-weight": 700 });
      TX(win, 60, 366, "Few clips: freeze the PANN and train a small head (Fig. 6 studies 2–32 clips per class).", { "font-size": 13, fill: C.sub });
      TX(win, 60, 390, "The released AudioSet weights can be reused for other tasks.", { "font-size": 13, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 240, c: C.teal, label: "best AudioSet mAP" },
        { x: 480, c: C.blue, label: "MSoS accuracy" },
        { x: 720, c: C.orange, label: "ESC-50 accuracy" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          lo.setAttribute("opacity", clamp(e * 3, 0, 1));
          hi.setAttribute("opacity", clamp(e * 3 - 0.8, 0, 1));
          win.setAttribute("opacity", clamp(e * 3 - 1.6, 0, 1));
          ctr.set(["0.439", "0.960", "0.947"]);
        }
      };
    });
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
    TX(svg, 40, 54, "PANNs: Pretrained Audio Neural Networks", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Pretrain a CNN on 1.93M AudioSet clips, then transfer by fine-tuning or freezing.",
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