(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  var C = { bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc" };

  function S(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function TX(parent, x, y, str, attrs) {
    attrs = attrs || {};
    attrs.x = x; attrs.y = y;
    var t = S("text", attrs, parent);
    t.textContent = str;
    if (!attrs.fill) t.setAttribute("fill", C.sub);
    if (!attrs["font-size"]) t.setAttribute("font-size", 16);
    return t;
  }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }

  function arrow(g, x1, y1, x2, y2, col, w) {
    col = col || C.sub; w = w || 2;
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": w }, g);
    var ang = Math.atan2(y2 - y1, x2 - x1), L = 9;
    var p1x = x2 - L * Math.cos(ang - 0.42), p1y = y2 - L * Math.sin(ang - 0.42);
    var p2x = x2 - L * Math.cos(ang + 0.42), p2y = y2 - L * Math.sin(ang + 0.42);
    S("path", { d: "M" + x2 + " " + y2 + " L" + p1x + " " + p1y + " L" + p2x + " " + p2y + " Z", fill: col }, g);
  }

  function legend(parent, items, y) {
    var x = 40;
    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      S("rect", { x: x, y: y - 9, width: 12, height: 12, rx: 3, fill: it.col }, parent);
      TX(parent, x + 18, y + 2, it.label, { "font-size": 14, fill: C.sub });
      x += 19 + it.label.length * 7.6 + 26;
    }
  }

  function makeCounters(parent, defs) {
    var els = [];
    for (var i = 0; i < defs.length; i++) {
      var d = defs[i], dy = d.dy || 0;
      var big = TX(parent, d.x, 442 + dy, "", { "font-size": 40, "font-weight": 800, fill: d.col || C.ink, "text-anchor": "middle" });
      TX(parent, d.x, 468 + dy, d.label, { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      els.push(big);
    }
    return {
      set: function (vals) { for (var i = 0; i < els.length; i++) els[i].textContent = vals[i]; },
      hide: function (v) { for (var i = 0; i < els.length; i++) els[i].setAttribute("opacity", v ? 0 : 1); }
    };
  }

  function box(g, x, y, w, h, title, sub, col) {
    var bg = S("g", {}, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: "#131a22", stroke: col || C.line, "stroke-width": 1.5 }, bg);
    TX(bg, x + w / 2, sub ? y + 27 : y + h / 2 + 6, title, { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    if (sub) TX(bg, x + w / 2, y + 48, sub, { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
    return bg;
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ---- Scene 1: two failure modes ---- */
  step("Old systems either pay for transcripts or leak the source speaker. FreeVC attacks the leak with a capacity squeeze.",
    "Goal: keep every word of the source, swap every trace of the source voice.",
    function (g) {
      var b1 = box(g, 60, 120, 380, 96, "Text-based: PPG / BNE", "needs transcripts + ASR alignment", C.orange);
      var b2 = box(g, 520, 120, 380, 96, "SSL features: WavLM", "label-free, but leaks speaker + channel", C.blue);
      TX(g, 480, 175, "vs", { "font-size": 18, fill: C.dim, "text-anchor": "middle" });
      TX(g, 60, 268, "WavLM features x_ssl  (1024-dim):", { "font-size": 15, fill: C.ink, "font-weight": 700 });
      var segs = [
        { lab: "words", col: C.teal, keep: true },
        { lab: "pitch", col: C.red, keep: false },
        { lab: "timbre", col: C.red, keep: false },
        { lab: "channel", col: C.red, keep: false }
      ];
      var ws = [0.42, 0.2, 0.2, 0.18], tot = 0, rects = [], labs = [];
      for (var i = 0; i < segs.length; i++) {
        var x = 60 + tot * 820;
        rects.push(S("rect", { x: x, y: 282, width: ws[i] * 820 - 6, height: 42, rx: 6, fill: segs[i].col }, g));
        labs.push(TX(g, x + (ws[i] * 820 - 6) / 2, 309, segs[i].lab, { "font-size": 15, fill: "#0e1217", "font-weight": 700, "text-anchor": "middle" }));
        tot += ws[i];
      }
      var verdict = TX(g, 480, 390, "", { "font-size": 20, fill: C.teal, "font-weight": 700, "text-anchor": "middle", opacity: 0 });
      var note1 = TX(g, 480, 430, "Squeeze to 192 dims: identity has nowhere to hide.", { "font-size": 15, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          var k = ease(clamp(t * 1.6, 0, 1));
          for (var i = 1; i < rects.length; i++) {
            rects[i].setAttribute("opacity", k);
            rects[i].setAttribute("transform", "translate(0," + (1 - k) * 0 + ")");
            labs[i].setAttribute("opacity", k);
          }
          var drop = ease(clamp((t - 0.35) / 0.4, 0, 1));
          for (var j = 1; j < rects.length; j++) {
            rects[j].setAttribute("transform", "translate(0," + drop * 46 + ")");
            rects[j].setAttribute("opacity", 1 - drop * 0.75);
            labs[j].setAttribute("transform", "translate(0," + drop * 46 + ")");
            labs[j].setAttribute("opacity", 1 - drop);
          }
          verdict.textContent = drop > 0.6 ? "Only words survive" : "";
          verdict.setAttribute("opacity", drop > 0.6 ? 1 : 0);
          note1.setAttribute("opacity", drop > 0.75 ? 1 : 0);
        }
      };
    });

  /* ---- Scene 2: bottleneck ---- */
  step("The d=192 bottleneck forces content-only codes; expanding to 2x192 feeds the mean/std of the prior flow.",
    "Speaker details cannot survive 192 dims - words can.",
    function (g) {
      var w1 = box(g, 50, 130, 180, 84, "WavLM", "1024-dim x_ssl", C.blue);
      var w2 = box(g, 300, 130, 170, 84, "Bottleneck", "d = 192", C.teal);
      var w3 = box(g, 540, 130, 180, 84, "Project", "2d = 384", C.purple);
      var w4 = box(g, 780, 130, 140, 84, "Split", "mu, sigma", C.orange);
      arrow(g, 232, 172, 296, 172, C.sub);
      arrow(g, 472, 172, 536, 172, C.sub);
      arrow(g, 722, 172, 776, 172, C.sub);
      var barBig = S("rect", { x: 60, y: 260, width: 700, height: 34, rx: 6, fill: C.blue, opacity: 0.85 }, g);
      var barSmall = S("rect", { x: 60, y: 306, width: 131, height: 34, rx: 6, fill: C.teal }, g);
      var barWide = S("rect", { x: 60, y: 352, width: 262, height: 34, rx: 6, fill: C.purple }, g);
      var mu = S("rect", { x: 60, y: 398, width: 127, height: 30, rx: 6, fill: C.teal, opacity: 0 }, g);
      var sg = S("rect", { x: 195, y: 398, width: 127, height: 30, rx: 6, fill: C.orange, opacity: 0 }, g);
      var l1 = TX(g, 775, 283, "1024 dims", { "font-size": 14, fill: C.sub });
      var l2 = TX(g, 200, 329, "192 dims - squeezed", { "font-size": 14, fill: C.sub, opacity: 0 });
      var l3 = TX(g, 332, 375, "384 dims - expanded", { "font-size": 14, fill: C.sub, opacity: 0 });
      var l4 = TX(g, 332, 419, "mu, sigma of prior", { "font-size": 14, fill: C.sub, opacity: 0 });
      var cap = TX(g, 480, 466, "Capacity-limited code = linguistics only; identity enters via speaker embedding g.", { "font-size": 15, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          var k = ease(clamp(t * 1.4, 0, 1));
          var squeeze = ease(clamp((t - 0.2) / 0.3, 0, 1));
          var expand = ease(clamp((t - 0.5) / 0.25, 0, 1));
          var split = ease(clamp((t - 0.75) / 0.25, 0, 1));
          barBig.setAttribute("opacity", 0.85 * (1 - squeeze));
          l1.setAttribute("opacity", 1 - squeeze);
          barSmall.setAttribute("width", 131 * squeeze);
          l2.setAttribute("opacity", squeeze * (1 - expand * 0.85));
          barWide.setAttribute("width", 262 * expand);
          l3.setAttribute("opacity", expand * (1 - split * 0.85));
          mu.setAttribute("opacity", split);
          sg.setAttribute("opacity", split);
          l4.setAttribute("opacity", split);
          cap.setAttribute("opacity", split);
        }
      };
    });

  /* ---- Scene 3: SR augmentation ---- */
  step("Mel resized vertically by r in [0.85, 1.15], padded or cut at the top, then HiFi-GAN rebuilds waveform y'.",
    "Same words, different voice shape - timbre must come only from g.",
    function (g) {
      function panel(x, title, col) {
        box(g, x, 118, 250, 190, "", "", col);
        TX(g, x + 125, 144, title, { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        var lines = [];
        for (var i = 0; i < 7; i++) lines.push(S("rect", { x: x + 20, y: 160 + i * 19, width: 210, height: 8, rx: 4, fill: C.blue, opacity: 0.9 }, g));
        return lines;
      }
      panel(50, "mel x_mel (original)", C.blue);
      var lo = panel(355, "r = 0.85 : pad top", C.teal);
      var hi = panel(660, "r = 1.15 : cut top", C.orange);
      var pad = S("rect", { x: 375, y: 148, width: 210, height: 26, rx: 4, fill: "none", stroke: C.teal, "stroke-dasharray": "5 4", opacity: 0 }, g);
      var padTx = TX(g, 480, 110, "pad: top-bin value + noise", { "font-size": 13, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      var cut = S("line", { x1: 680, y1: 152, x2: 890, y2: 152, stroke: C.red, "stroke-width": 3, opacity: 0 }, g);
      var cutTx = TX(g, 785, 110, "top rows discarded", { "font-size": 13, fill: C.red, "text-anchor": "middle", opacity: 0 });
      arrow(g, 305, 213, 350, 213, C.sub);
      arrow(g, 610, 213, 655, 213, C.sub);
      var hg = box(g, 300, 340, 360, 62, "HiFi-GAN v1 resynth", "y' = augmented waveform", C.purple);
      arrow(g, 480, 312, 480, 336, C.sub);
      var posTx = TX(g, 680, 372, "r < 1 : pitch down, formants closer", { "font-size": 14, fill: C.sub, opacity: 0 });
      var negTx = TX(g, 680, 396, "r > 1 : pitch up, formants farther", { "font-size": 14, fill: C.sub, opacity: 0 });
      return {
        update: function (t) {
          var k = ease(clamp(t * 1.5, 0, 1));
          pad.setAttribute("opacity", k); padTx.setAttribute("opacity", k);
          cut.setAttribute("opacity", k); cutTx.setAttribute("opacity", k);
          posTx.setAttribute("opacity", k); negTx.setAttribute("opacity", k);
          for (var i = 0; i < lo.length; i++) {
            var y = lerp(160 + i * 19, 178 + i * 15.5, k);
            lo[i].setAttribute("y", y);
            lo[i].setAttribute("height", lerp(8, 6.5, k));
          }
          for (var j = 0; j < hi.length; j++) {
            var y2 = lerp(160 + j * 19, 154 + j * 22.5, k);
            hi[j].setAttribute("y", y2);
            hi[j].setAttribute("height", lerp(8, 9.5, k));
            hi[j].setAttribute("opacity", j >= 5 ? 1 - k : 0.9);
          }
        }
      };
    });

  /* ---- Scene 4: training losses ---- */
  step("Generator minimizes L(G) = Lrec + Lkl + Ladv + Lfm while the discriminator minimizes Ladv(D) on real vs converted speech.",
    "G minimizes Lrec + Lkl + Ladv + Lfm; D tries to tell real from converted.",
    function (g) {
      TX(g, 300, 132, "L(G) = Lrec + Lkl + Ladv + Lfm", { "font-size": 21, fill: C.ink, "font-weight": 700, "text-anchor": "middle" });
      TX(g, 700, 132, "L(D) = Ladv(D)", { "font-size": 21, fill: C.red, "font-weight": 700, "text-anchor": "middle" });
      var G = box(g, 60, 165, 280, 92, "Generator G", "VITS + flow + decoder", C.teal);
      var D = box(g, 620, 165, 280, 92, "Discriminator D", "real vs converted", C.red);
      arrow(g, 344, 195, 616, 195, C.red);
      arrow(g, 616, 235, 344, 235, C.teal);
      TX(g, 480, 187, "fake speech", { "font-size": 14, fill: C.red, "text-anchor": "middle" });
      TX(g, 480, 258, "gradients", { "font-size": 14, fill: C.teal, "text-anchor": "middle" });
      var chips = [
        { lab: "Lrec", sub: "waveform L1 vs y", col: C.teal },
        { lab: "Lkl", sub: "codes ~ prior", col: C.blue },
        { lab: "Ladv", sub: "fool D", col: C.red },
        { lab: "Lfm", sub: "match D features", col: C.orange }
      ];
      var cg = [];
      for (var i = 0; i < 4; i++) {
        var x = 60 + i * 220;
        cg.push(box(g, x, 310, 200, 76, chips[i].lab, chips[i].sub, chips[i].col));
      }
      var note = TX(g, 480, 432, "900k steps, batch 64 - one RTX 3090, 4 losses, 1 discriminator.", { "font-size": 15, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          for (var i = 0; i < cg.length; i++) cg[i].setAttribute("opacity", t > 0.12 * (i + 1) ? 1 : 0.15);
          note.setAttribute("opacity", t > 0.6 ? 1 : 0);
        }
      };
    });

  /* ---- Scene 5: inference, posterior skipped ---- */
  step("At inference there is no augmented audio and no transcript: WavLM gives content, a short reference gives g, the flow samples z.",
    "Posterior and augmentation exist only in training - inference is one pass.",
    function (g) {
      var main = [
        box(g, 40, 150, 150, 74, "source y", "any speech", C.blue),
        box(g, 235, 150, 140, 74, "WavLM", "frozen", C.blue),
        box(g, 420, 150, 140, 74, "Bottleneck", "192-dim", C.teal),
        box(g, 605, 150, 150, 74, "Prior flow", "sample z | g", C.purple),
        box(g, 800, 150, 120, 74, "Decoder", "waveform", C.teal)
      ];
      arrow(g, 192, 187, 231, 187, C.sub);
      arrow(g, 377, 187, 416, 187, C.sub);
      arrow(g, 562, 187, 601, 187, C.sub);
      arrow(g, 757, 187, 796, 187, C.sub);
      TX(g, 860, 252, "converted y-hat", { "font-size": 14, fill: C.teal, "text-anchor": "middle" });
      box(g, 605, 292, 150, 74, "reference r", "one-shot clip", C.orange);
      box(g, 420, 292, 140, 74, "Speaker enc.", "embedding g", C.orange);
      arrow(g, 680, 288, 680, 228, C.orange);
      arrow(g, 597, 329, 564, 329, C.sub);
      arrow(g, 560, 329, 560, 228, C.sub);
      var post = box(g, 235, 292, 140, 74, "Posterior", "q(z | x_lin)", C.grey);
      post.setAttribute("opacity", 0.45);
      var slash = S("line", { x1: 245, y1: 358, x2: 365, y2: 300, stroke: C.red, "stroke-width": 3, opacity: 0 }, g);
      var sk = TX(g, 305, 392, "skipped", { "font-size": 14, fill: C.red, "text-anchor": "middle", opacity: 0 });
      var pulse = S("circle", { cx: 0, cy: 187, r: 6, fill: C.teal }, g);
      var xs = [40, 235, 420, 605, 800], xe = [190, 375, 560, 755, 920];
      return {
        update: function (t) {
          var k = ease(clamp(t * 1.4, 0, 1));
          for (var i = 0; i < main.length; i++) main[i].setAttribute("opacity", clamp(k * 5 - i, 0, 1));
          var p = (t * 2.2) % 1;
          var px = lerp(40, 920, p);
          pulse.setAttribute("cx", px);
          pulse.setAttribute("opacity", k > 0.9 ? 0.9 : 0);
          slash.setAttribute("opacity", t > 0.5 ? 1 : 0);
          sk.setAttribute("opacity", t > 0.5 ? 1 : 0);
        }
      };
    });

  /* ---- Scene 6: headline results ---- */
  step("Unseen-to-seen on VCTK: FreeVC beats every baseline and lands 0.05 MOS below the source recording (4.06 vs 4.11), with no transcripts anywhere.",
    "FreeVC: 4.06 MOS, 4.35% WER - 0.05 MOS below the source recording (4.11).",
    function (g) {
      var rows = [
        { lab: "Source (real)", v: 4.11, col: C.grey },
        { lab: "FreeVC", v: 4.06, col: C.teal },
        { lab: "BNE-PPG-VC", v: 2.89, col: C.blue },
        { lab: "YourTTS", v: 2.54, col: C.orange },
        { lab: "VQMIVC", v: 1.50, col: C.red }
      ];
      TX(g, 40, 135, "MOS, unseen-to-seen (VCTK, Table 1)", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      var bars = [], vals = [];
      for (var i = 0; i < rows.length; i++) {
        var y = 152 + i * 36;
        TX(g, 40, y + 17, rows[i].lab, { "font-size": 15, fill: C.sub });
        bars.push(S("rect", { x: 210, y: y, width: 0, height: 24, rx: 5, fill: rows[i].col }, g));
        vals.push(TX(g, 216, y + 17, "", { "font-size": 15, fill: C.ink, "font-weight": 700, opacity: 0 }));
      }
      TX(g, 40, 372, "WER % (content, Table 2)", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      var counters = makeCounters(g, [
        { x: 170, label: "VQMIVC", col: C.red },
        { x: 480, label: "YourTTS", col: C.orange },
        { x: 790, label: "FreeVC", col: C.teal }
      ]);
      var targets = [50.68, 12.87, 4.35];
      return {
        update: function (t) {
          var k = ease(clamp(t * 1.3, 0, 1));
          for (var i = 0; i < rows.length; i++) {
            var w = rows[i].v / 4.5 * 560 * clamp(k * 5 - i, 0, 1);
            bars[i].setAttribute("width", w);
            vals[i].setAttribute("x", 218 + w);
            vals[i].textContent = rows[i].v.toFixed(2);
            vals[i].setAttribute("opacity", w > 60 ? 1 : 0);
          }
          var kv = ease(clamp((t - 0.45) / 0.5, 0, 1));
          var out = [];
          for (var j = 0; j < 3; j++) out.push((targets[j] * kv).toFixed(2));
          counters.set(out);
        }
      };
    });

  /* ---- mount ---- */
  var DUR = 2600, HOLD = 500;
  var TITLE = "FreeVC - text-free one-shot voice conversion";
  var SUBTITLE = "Bottlenecked WavLM + pitch-warp augmentation keep content clean (ICASSP 2023)";

  function mount(el) {
    var root = document.createElement("div");
    root.setAttribute("style", "background:" + C.bg + ";border-radius:14px;overflow:hidden;font-family:system-ui,sans-serif;");
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block" });
    root.appendChild(svg);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, TITLE, { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, SUBTITLE, { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var indTx = TX(svg, 920, 522, "", { "font-size": 14, fill: C.dim, "text-anchor": "end" });
    var stage = S("g", {}, svg);

    function btn(label) {
      var b = document.createElement("button");
      b.textContent = label;
      b.setAttribute("style", "background:#131a22;color:#eef3f8;border:1px solid #27313d;border-radius:8px;padding:6px 14px;font:14px system-ui;cursor:pointer;margin-right:8px;");
      return b;
    }
    var bar = document.createElement("div");
    bar.setAttribute("style", "padding:10px 16px;background:#0b0f14;");
    var bPrev = btn("\u2190 Prev"), bPlay = btn("Pause"), bNext = btn("Next \u2192");
    bar.appendChild(bPrev); bar.appendChild(bPlay); bar.appendChild(bNext);
    root.appendChild(bar);
    var capDiv = document.createElement("div");
    capDiv.setAttribute("style", "padding:2px 16px 12px;background:#0b0f14;font:13px system-ui;color:" + C.sub + ";line-height:1.45;");
    root.appendChild(capDiv);

    var state = { idx: 0, t: 0, playing: true, cur: null };
    var m = /[?&]step=(\d+)/.exec((window.location && window.location.search) || "");
    if (m) { state.idx = clamp(parseInt(m[1], 10) - 1, 0, STEPS.length - 1); state.t = 1; state.playing = false; }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { state.t = 1; state.playing = false; }
    bPlay.textContent = state.playing ? "Pause" : "Play";

    function build() {
      while (stage.firstChild) stage.removeChild(stage.firstChild);
      state.cur = STEPS[state.idx].build(stage);
      footerTx.textContent = STEPS[state.idx].footer;
      capDiv.textContent = STEPS[state.idx].caption;
      indTx.textContent = (state.idx + 1) + " / " + STEPS.length;
    }
    bPrev.onclick = function () { state.idx = (state.idx - 1 + STEPS.length) % STEPS.length; state.t = 0; build(); };
    bNext.onclick = function () { state.idx = (state.idx + 1) % STEPS.length; state.t = 0; build(); };
    bPlay.onclick = function () { state.playing = !state.playing; bPlay.textContent = state.playing ? "Pause" : "Play"; };
    build();

    var last = null;
    function tick(ts) {
      if (last === null) last = ts;
      var dt = ts - last; last = ts;
      if (state.playing) {
        state.t += dt / DUR;
        if (state.t >= 1 + HOLD / DUR) { state.t = 0; state.idx = (state.idx + 1) % STEPS.length; build(); }
      }
      if (state.cur && state.cur.update) state.cur.update(clamp(state.t, 0, 1));
      if (window.requestAnimationFrame) window.requestAnimationFrame(tick);
    }
    if (window.requestAnimationFrame) window.requestAnimationFrame(tick);
  }

  window.PaperAnim = { mount: mount };
})();
