/* Speaker-encoder multispeaker TTS (NeurIPS 2018) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/speaker-tts-neurips2018.js"></script>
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

  /* ---------- palette (shared with the other PaperAward anims) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#c084fc", panel: "#141b23"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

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
  function panel(g, x, y, w, h, title, tc) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 12, fill: C.panel, stroke: C.line }, g);
    TX(g, x + 20, y + 30, title, { "font-size": 19, "font-weight": 700, fill: tc || C.ink });
  }
  function arrow(g, x1, y1, x2, y2, color) {
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": 2 }, g);
    var a = Math.atan2(y2 - y1, x2 - x1);
    S("path", {
      d: "M " + x2 + " " + y2 + " L " + (x2 - 9 * Math.cos(a - 0.4)) + " " + (y2 - 9 * Math.sin(a - 0.4)) +
         " L " + (x2 - 9 * Math.cos(a + 0.4)) + " " + (y2 - 9 * Math.sin(a + 0.4)) + " Z",
      fill: color || C.dim
    }, g);
  }
  function box(g, x, y, w, h, str, color, fs) {
    var r = S("rect", { x: x, y: y, width: w, height: h, rx: 9, fill: "none", stroke: color || C.line, "stroke-width": 1.8 }, g);
    TX(g, x + w / 2, y + h / 2 + 5, str, { "font-size": fs || 14, fill: color || C.ink, "text-anchor": "middle" });
    return r;
  }

  /* ---------- scene 1: three networks, trained apart ---------- */
  step("Multispeaker TTS usually trains one big network on every voice at once. Jia et al. instead build three networks - a speaker encoder, a Tacotron 2-style synthesizer, a WaveNet vocoder - and train each on the data best suited to it. No gradient ever flows between them.",
    "Three networks, three datasets, zero shared gradients",
    function (g) {
      panel(g, 40, 110, 880, 200, "Three components, trained independently", C.teal);
      box(g, 80, 160, 230, 64, "speaker encoder", C.teal, 16);
      TX(g, 195, 246, "verification data: 36M untranscribed utts", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      box(g, 400, 160, 230, 64, "synthesizer (Tacotron 2)", C.blue, 15);
      TX(g, 515, 246, "multispeaker TTS: VCTK / LibriSpeech", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      box(g, 720, 160, 170, 64, "WaveNet vocoder", C.purple, 15);
      TX(g, 805, 246, "clean single-speaker audio", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      var a1 = arrow(g, 310, 192, 400, 192, C.teal);
      TX(g, 355, 178, "d-vector", { "font-size": 13, fill: C.teal, "text-anchor": "middle" });
      arrow(g, 630, 192, 720, 192, C.blue);
      TX(g, 675, 178, "mel", { "font-size": 13, fill: C.blue, "text-anchor": "middle" });
      var note = TX(g, 40, 350, "Each piece uses the data where identity is easiest to learn:", { "font-size": 16, fill: C.sub });
      var note2 = TX(g, 40, 376, "verification thrives on noisy audio without transcripts - perfect for voices.", { "font-size": 16, fill: C.sub });
      return {
        update: function (t) {
          a1.setAttribute("opacity", 0.55 + 0.45 * Math.abs(Math.sin(t * 5)));
          note.setAttribute("opacity", ease(clamp(t * 2 - 0.3, 0, 1)));
          note2.setAttribute("opacity", ease(clamp(t * 2 - 0.6, 0, 1)));
        }
      };
    });

  /* ---------- scene 2: speaker encoder turns voice into a vector ---------- */
  step("The speaker encoder reads 40-channel log-mel spectrograms through three 768-cell LSTMs and outputs a 256-d L2-normalized d-vector. It is trained with a generalized end-to-end loss on 1.6-second segments: same-speaker cosines high, different-speaker cosines low. Speaker labels only - never transcripts.",
    "Voice becomes one 256-d vector: cos(same) high, cos(diff) low",
    function (g) {
      panel(g, 40, 110, 540, 250, "Speaker encoder", C.teal);
      box(g, 70, 160, 120, 50, "waveform", C.dim, 13);
      arrow(g, 190, 185, 220, 185);
      box(g, 220, 160, 130, 50, "log-mel 40ch", C.dim, 13);
      arrow(g, 350, 185, 380, 185);
      box(g, 380, 160, 170, 50, "LSTM 3 x 768", C.dim, 13);
      arrow(g, 465, 210, 465, 240, C.teal);
      box(g, 355, 240, 220, 50, "d-vector 256-d, L2-norm", C.teal, 13);
      TX(g, 70, 268, "inference: 800 ms windows,", { "font-size": 13, fill: C.dim });
      TX(g, 70, 288, "50% overlap, average + renorm", { "font-size": 13, fill: C.dim });
      panel(g, 610, 110, 310, 250, "GE2E training", C.orange);
      var d1 = S("circle", { cx: 680, cy: 200, r: 7, fill: C.teal }, g);
      var d2 = S("circle", { cx: 705, cy: 225, r: 7, fill: C.teal }, g);
      var d3 = S("circle", { cx: 850, cy: 210, r: 7, fill: C.red }, g);
      var d4 = S("circle", { cx: 875, cy: 235, r: 7, fill: C.red }, g);
      var l1 = S("line", { x1: 680, y1: 200, x2: 705, y2: 225, stroke: C.teal, "stroke-width": 2 }, g);
      var l2 = S("line", { x1: 705, y1: 225, x2: 850, y2: 210, stroke: C.red, "stroke-width": 2, "stroke-dasharray": "4 4" }, g);
      TX(g, 640, 275, "same speaker: pull together", { "font-size": 14, fill: C.teal });
      TX(g, 640, 297, "diff speaker: push apart", { "font-size": 14, fill: C.red });
      TX(g, 640, 325, "1.6 s segments, labels only", { "font-size": 13, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "utterances" },
        { x: 480, c: C.orange, label: "speakers" },
        { x: 760, c: C.blue, label: "segment seconds" }
      ]);
      return {
        update: function (t) {
          l1.setAttribute("opacity", 0.4 + 0.6 * Math.abs(Math.sin(t * 4)));
          l2.setAttribute("opacity", 0.3 + 0.5 * Math.abs(Math.cos(t * 4)));
          if (t > 0.5) { ctr.hide(1); ctr.set(["36M", "18K", "1.6"]); } else ctr.hide(0);
        }
      };
    });

  /* ---------- scene 3: conditioning by concatenation ---------- */
  step("Inside the synthesizer, the frozen embedding is concatenated with the encoder output at every timestep and handed to the attention layer. That single choice is what lets one autoregressive decoder converge across 1,172 LibriSpeech speakers instead of memorizing each voice.",
    "Concat the d-vector at every timestep: one decoder, many voices",
    function (g) {
      panel(g, 40, 110, 880, 260, "Tacotron 2-style synthesizer", C.blue);
      var ph = ["th i s", "i s a", "bi g", "r e", "d aa", "p pl", "e"], i;
      for (i = 0; i < ph.length; i++) {
        box(g, 70 + i * 62, 160, 54, 40, ph[i], C.dim, 12);
      }
      TX(g, 70, 226, "phoneme sequence", { "font-size": 13, fill: C.dim });
      arrow(g, 505, 180, 540, 180);
      box(g, 540, 160, 110, 40, "encoder", C.dim, 13);
      arrow(g, 650, 180, 685, 180);
      box(g, 685, 160, 90, 40, "concat", C.orange, 13);
      var ebox = box(g, 690, 118, 80, 34, "e (frozen)", C.teal, 12);
      arrow(g, 730, 152, 730, 160, C.teal);
      arrow(g, 775, 180, 810, 180);
      box(g, 810, 160, 90, 40, "attn", C.blue, 13);
      arrow(g, 855, 200, 855, 240, C.blue);
      arrow(g, 810, 260, 775, 260, C.blue);
      box(g, 685, 240, 90, 40, "decoder", C.blue, 13);
      arrow(g, 685, 260, 650, 260, C.blue);
      box(g, 500, 240, 150, 40, "log-mel 80ch", C.purple, 13);
      TX(g, 500, 306, "autoregressive: frame by frame", { "font-size": 13, fill: C.dim });
      var note = TX(g, 70, 330, "L2 + L1 loss on the mel target; no triplet or contrastive terms needed.", { "font-size": 15, fill: C.sub });
      var note2 = TX(g, 70, 354, "Identity enters only through e - the vocoder never sees it.", { "font-size": 15, fill: C.sub });
      return {
        update: function (t) {
          ebox.setAttribute("opacity", 0.6 + 0.4 * Math.abs(Math.sin(t * 5)));
          note.setAttribute("opacity", ease(clamp(t * 2 - 0.3, 0, 1)));
          note2.setAttribute("opacity", ease(clamp(t * 2 - 0.6, 0, 1)));
        }
      };
    });
  /* ---------- scene 4: zero-shot cloning on unseen speakers ---------- */
  step("Held-out speakers - never in the synthesizer's training set - come out natural and on-voice. Unseen VCTK scores 4.20 naturalness and 3.28 similarity against ground truth 4.49 and 4.67; the different-gender floor of 1.15 shows listeners really hear the reference voice, not just 'a voice'.",
    "Unseen speakers: nat 4.20/4.12, sim 3.28/3.03 (Tables 1-2)",
    function (g) {
      function barSet(x0, vals, colors, names, subs) {
        var els = [], i;
        for (i = 0; i < vals.length; i++) {
          var h = vals[i] * 36;
          var r = S("rect", { x: x0 + i * 95, y: 370, width: 50, height: 0, rx: 4, fill: colors[i], opacity: 0.85 }, g);
          var vt = TX(g, x0 + i * 95 + 25, 362, vals[i].toFixed(2), { "font-size": 14, fill: colors[i], "text-anchor": "middle", opacity: 0 });
          TX(g, x0 + i * 95 + 25, 392, names[i], { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
          TX(g, x0 + i * 95 + 25, 410, subs[i], { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
          els.push({ r: r, vt: vt, h: h });
        }
        return els;
      }
      panel(g, 40, 110, 430, 310, "Naturalness MOS (Table 1)", C.blue);
      var L = barSet(75, [4.49, 4.20, 4.42, 4.12], [C.blue, C.teal, C.blue, C.teal],
        ["GT", "Prop", "GT", "Prop"], ["VCTK", "VCTK", "LS", "LS"]);
      panel(g, 490, 110, 430, 310, "Similarity MOS (Table 2)", C.teal);
      var R = [];
      for (var i = 0; i < 5; i++) {
        var vals = [4.67, 3.28, 4.33, 3.03, 1.15], cols = [C.blue, C.teal, C.blue, C.teal, C.red];
        var nm = ["GT same", "Prop un.", "GT same", "Prop un.", "diff-gnd"];
        var sb = ["VCTK", "VCTK", "LS", "LS", "VCTK"];
        var h = vals[i] * 36;
        var r = S("rect", { x: 520 + i * 80, y: 370, width: 46, height: 0, rx: 4, fill: cols[i], opacity: 0.85 }, g);
        var vt = TX(g, 520 + i * 80 + 23, 362, vals[i].toFixed(2), { "font-size": 14, fill: cols[i], "text-anchor": "middle", opacity: 0 });
        TX(g, 520 + i * 80 + 23, 392, nm[i], { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
        TX(g, 520 + i * 80 + 23, 410, sb[i], { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
        R.push({ r: r, vt: vt, h: h });
      }
      var all = L.concat(R);
      return {
        update: function (t) {
          for (var i = 0; i < all.length; i++) {
            var e = ease(clamp(t * 1.6 - i * 0.08, 0, 1));
            all[i].r.setAttribute("height", all[i].h * e);
            all[i].r.setAttribute("y", 370 - all[i].h * e);
            all[i].vt.setAttribute("y", 362 - all[i].h * e);
            all[i].vt.setAttribute("opacity", e);
          }
        }
      };
    });

  /* ---------- scene 5: encoder scale ablation ---------- */
  step("Holding the synthesizer fixed, the paper swaps in bigger speaker encoders. Going from 1.2K to 18K encoder speakers drops the verification EER on unseen voices from 15.32% to 5.08% and lifts similarity MOS from 2.27 to 3.03: identity quality is bought in the encoder, not the synthesizer.",
    "18K encoder speakers: SV-EER 15.32% -> 5.08% (Table 5)",
    function (g) {
      panel(g, 40, 110, 880, 310, "Speaker-encoder scale drives voice quality (Table 5)", C.orange);
      TX(g, 900, 140, "similarity 2.27 -> 3.03", { "font-size": 14, fill: C.teal, "text-anchor": "end" });
      var vals = [16.60, 15.32, 11.95, 10.14, 5.08];
      var names = ["LS-Clean", "LS-Other", "+VoxCeleb", "+VC2", "Internal"];
      var subs = ["1.2K spk", "1.2K spk", "2.4K spk", "8.4K spk", "18K spk"];
      var els = [], i;
      for (i = 0; i < vals.length; i++) {
        var x = 90 + i * 165, h = vals[i] * 10;
        var col = i === 4 ? C.teal : C.orange;
        var r = S("rect", { x: x, y: 360, width: 80, height: 0, rx: 5, fill: col, opacity: 0.85 }, g);
        var vt = TX(g, x + 40, 352, vals[i].toFixed(2) + "%", { "font-size": 15, fill: col, "text-anchor": "middle", opacity: 0 });
        TX(g, x + 40, 384, names[i], { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
        TX(g, x + 40, 402, subs[i], { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
        els.push({ r: r, vt: vt, h: h });
      }
      return {
        update: function (t) {
          for (var i = 0; i < els.length; i++) {
            var e = ease(clamp(t * 1.6 - i * 0.1, 0, 1));
            els[i].r.setAttribute("height", els[i].h * e);
            els[i].r.setAttribute("y", 360 - els[i].h * e);
            els[i].vt.setAttribute("y", 352 - els[i].h * e);
            els[i].vt.setAttribute("opacity", e);
          }
        }
      };
    });

  /* ---------- scene 6: headline ---------- */
  step("The recipe: train voice identity discriminatively at massive scale, condition generation on a frozen vector. Two seconds of untranscribed audio, no fine-tuning, and the synthesizer speaks in a voice it has never seen - with a verification network confirming the identity.",
    "Seconds of audio, no fine-tuning: voice cloning goes zero-shot",
    function (g) {
      panel(g, 40, 110, 880, 200, "What the numbers say", C.teal);
      var lines = [
        "Separate training beats joint on unseen speakers: 4.12 / 3.03 vs 3.71 / 2.12",
        "Fictitious speakers drawn on the unit hypersphere still sound like real people (3.65 MOS)",
        "Similarity saturates by ~5 s of reference: the 256-d vector is the ceiling",
        "20-voice real-vs-cloned discrimination: EER 2.86%"
      ];
      var els = [], i;
      for (i = 0; i < lines.length; i++) {
        els.push(TX(g, 70, 165 + i * 36, lines[i], { "font-size": 16, fill: C.sub, opacity: 0 }));
      }
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "SV-EER, 18K-speaker encoder" },
        { x: 480, c: C.blue, label: "unseen naturalness MOS (VCTK)" },
        { x: 760, c: C.orange, label: "reference audio needed" }
      ]);
      return {
        update: function (t) {
          for (var i = 0; i < els.length; i++) els[i].setAttribute("opacity", ease(clamp(t * 2 - i * 0.15, 0, 1)));
          if (t > 0.4) { ctr.hide(1); ctr.set(["5.08%", "4.12", "~2 s"]); } else ctr.hide(0);
        }
      };
    });

  function mount(el) {
    if (!el) return;
    if (el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border-radius:14px;padding:14px 14px 10px;font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;color:" + C.ink + ";";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;background:" + C.bg + ";border-radius:10px;" }, root);
    TX(svg, 40, 54, "Speaker-encoder TTS: clone a voice from seconds of audio", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "A verification-trained encoder and a multispeaker synthesizer, trained separately and joined by one d-vector", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var stage = S("g", {}, svg);
    var scenes = STEPS.map(function (s) {
      var g = S("g", { display: "none" }, stage);
      var api = s.build(g, svg);
      return { g: g, api: api, caption: s.caption, footer: s.footer };
    });

    var bar = document.createElement("div");
    bar.style.cssText = "display:flex;align-items:center;gap:10px;margin-top:10px;";
    function btn(label, color) {
      var b = document.createElement("button");
      b.textContent = label;
      b.style.cssText = "min-height:44px;padding:0 16px;border-radius:10px;border:1px solid " + C.line + ";background:" + color + ";color:#08121a;font-weight:700;font-size:15px;cursor:pointer;";
      bar.appendChild(b);
      return b;
    }
    var bPrev = btn("◀ Prev", "#3b82f6");
    var bPlay = btn("Pause", "#2dd4bf");
    var bNext = btn("Next ▶", "#3b82f6");
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1;font-size:14px;color:" + C.sub + ";line-height:1.35;";
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:13px;color:" + C.dim + ";white-space:nowrap;";
    bar.appendChild(capTx);
    bar.appendChild(indTx);
    root.appendChild(bar);

    var idx = 0, t = 0, playing = true, last = 0, raf = 0;
    var DUR = 2600, HOLD = 500;
    var q = new URLSearchParams(location.search).get("step");
    if (q) { idx = clamp(parseInt(q, 10) - 1, 0, scenes.length - 1); t = 1; playing = false; }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      capTx.textContent = scenes[idx].caption;
      footerTx.textContent = scenes[idx].footer;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      raf = requestAnimationFrame(tick);
      if (!last) last = ts;
      var dt = ts - last;
      last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      }
      render();
    }
    bPrev.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = 0; playing = true; last = 0; };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = 0; playing = true; last = 0; };
    bPlay.onclick = function () { playing = !playing; last = 0; };
    el._pwaDestroy = function () { cancelAnimationFrame(raf); el.removeChild(root); el._pwaDestroy = null; };
    render();
    raf = requestAnimationFrame(tick);
  }
  window.PaperAnim = { mount: mount };
})();
