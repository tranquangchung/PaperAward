(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#c084fc", gold: "#facc15", slate: "#94a3b8"
  };
  function S(tag, attrs, parent) {
    var el = document.createElementNS(NS, tag);
    for (var k in attrs) el.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(el);
    return el;
  }
  function TX(parent, x, y, str, size, fill, weight, anchor) {
    var t = S("text", {
      x: x, y: y, "font-size": size, fill: fill || C.ink,
      "font-weight": weight || 400, "text-anchor": anchor || "start",
      "font-family": "inherit"
    }, parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function seg(t, a, b) { return ease(clamp((t - a) / (b - a), 0, 1)); }
  function box(g, x, y, w, h, stroke, fill, r) {
    return S("rect", {
      x: x, y: y, width: w, height: h, rx: r == null ? 8 : r,
      fill: fill || "#141b23", stroke: stroke || C.line, "stroke-width": 1.5
    }, g);
  }
  function arrowLine(g, x1, y1, x2, y2, color) {
    var ln = S("line", {
      x1: x1, y1: y1, x2: x2, y2: y2,
      stroke: color || C.dim, "stroke-width": 2
    }, g);
    ln.__len = Math.hypot(x2 - x1, y2 - y1);
    ln.setAttribute("stroke-dasharray", ln.__len);
    ln.setAttribute("stroke-dashoffset", ln.__len);
    return ln;
  }
  function reveal(ln, e) { ln.setAttribute("stroke-dashoffset", ln.__len * (1 - e)); }
  function fade(e, o) { e.setAttribute("opacity", o); }

  var STEPS = [];
  function step(caption, footer, build) {
    STEPS.push({ caption: caption, footer: footer, build: build });
  }
  var DUR = 2800, HOLD = 500;

  // ---- Scene 1: the labelling bottleneck ----
  step("Labelled AVSR video is scarce - but unlabelled talking faces are everywhere.",
       "Sources: paper §1, §3 (dataset stats)", function (g) {
    var els = [];
    els.push(TX(g, 40, 130, "Labelled (expensive, human-made)", 15, C.teal, 700));
    // LRS2 225h and LRS3 439h - small bars (scale: 1h = 0.08px would be tiny; use sqrt-ish)
    box(g, 40, 145, 300, 46, C.teal);
    els.push(box(g, 40, 145, 300, 46, C.teal),
      TX(g, 52, 173, "LRS2 (TED/BBC)", 14, C.ink, 600),
      TX(g, 356, 173, "225 h", 14, C.teal, 700),
      box(g, 40, 201, 300, 46, C.teal),
      TX(g, 52, 229, "LRS3 (TED)", 14, C.ink, 600),
      TX(g, 356, 229, "439 h", 14, C.teal, 700));
    els.push(TX(g, 40, 290, "Unlabelled (free, no transcripts)", 15, C.orange, 700));
    // AVSpeech 4700h and VoxCeleb2 2300h - huge bars
    els.push(box(g, 40, 305, 840, 46, C.orange),
      TX(g, 52, 333, "AVSpeech (YouTube, multilingual)", 14, C.ink, 600),
      TX(g, 868, 333, "4,700 h", 14, C.orange, 700, "end"),
      box(g, 40, 361, 411, 46, C.orange),
      TX(g, 52, 389, "VoxCeleb2 (6,000+ people)", 14, C.ink, 600),
      TX(g, 439, 389, "2,300 h", 14, C.orange, 700, "end"));
    var gb = box(g, 40, 430, 880, 56, C.gold);
    els.push(gb,
      TX(g, 480, 455, "7,000 hours of mouths with nothing to train them on", 16, C.gold, 700, "middle"),
      TX(g, 480, 476, "human transcription of all of it would cost more than the whole field's budget", 13, C.sub, 400, "middle"));
    els.forEach(function (e) { fade(e, 0); });
    return function (t) {
      var n = els.length || 1;
      els.forEach(function (e, i) {
        var a = i * 0.55 / n;
        fade(e, seg(t, a, a + 0.3));
      });
    };
  });

  // ---- Scene 2: stage 1 - automatic labels in one pass ----
  step("One pass of a pre-trained ASR turns unlabelled video into 2,630 h of labels.",
       "Sources: paper §2, Table 1, Fig. 1 (top)", function (g) {
    var els = [];
    // row 1: pool -> filter -> hours
    els.push(box(g, 40, 130, 220, 64, C.orange),
      TX(g, 150, 156, "AVSpeech + VoxCeleb2", 14, C.ink, 700, "middle"),
      TX(g, 150, 178, "unlabelled video", 13, C.sub, 400, "middle"),
      arrowLine(g, 268, 162, 320, 162, C.teal),
      box(g, 328, 130, 220, 64, C.blue),
      TX(g, 438, 152, "English filter", 14, C.ink, 700, "middle"),
      TX(g, 438, 172, "VoxLingua107 · surname list", 12, C.sub, 400, "middle"),
      TX(g, 438, 188, "1,323 h + 1,307 h", 12, C.blue, 600, "middle"),
      arrowLine(g, 556, 162, 608, 162, C.teal),
      box(g, 616, 130, 190, 64, C.gold),
      TX(g, 711, 156, "2,630 h", 18, C.gold, 800, "middle"),
      TX(g, 711, 178, "English-only pool", 12, C.sub, 400, "middle"));
    // row 2: teacher -> transcripts -> merge -> total
    var ln2 = arrowLine(g, 711, 202, 711, 240, C.dim);
    els.push(ln2,
      box(g, 500, 248, 422, 88, C.purple),
      TX(g, 512, 272, "Teacher ASR (one pass, no refinement)", 13, C.purple, 700),
      TX(g, 512, 296, "Conformer-Transducer  ✓ chosen", 13, C.ink, 600),
      TX(g, 512, 316, "HuBERT · wav2vec2.0 · Whisper (run, then dropped)", 12, C.dim, 400),
      arrowLine(g, 492, 292, 440, 292, C.teal),
      box(g, 240, 248, 192, 88, C.teal),
      TX(g, 336, 280, "machine", 14, C.teal, 700, "middle"),
      TX(g, 336, 300, "transcripts", 14, C.teal, 700, "middle"),
      TX(g, 336, 322, ">2,000 h of labels", 12, C.sub, 400, "middle"),
      arrowLine(g, 232, 292, 180, 292, C.teal),
      box(g, 40, 248, 132, 88, C.line),
      TX(g, 106, 280, "LRS2+LRS3", 13, C.ink, 600, "middle"),
      TX(g, 106, 300, "+LRW  818 h", 13, C.sub, 400, "middle"),
      TX(g, 106, 322, "labelled", 12, C.dim, 400, "middle"));
    var gb = box(g, 40, 372, 880, 96, C.line);
    els.push(gb,
      TX(g, 480, 402, "818 h labelled  +  2,630 h auto-labelled  =  3,448 h training set", 17, C.ink, 700, "middle"),
      TX(g, 480, 430, "no distillation, no pseudo-label iterations, no quality filtering", 13, C.sub, 400, "middle"),
      TX(g, 480, 452, "the teacher with the best LRS3-test WER (Whisper, 1.81) was NOT the best labeller - choice made on downstream WER (Table 1)", 12, C.gold, 400, "middle"));
    els.forEach(function (e) { fade(e, 0); });
    return function (t) {
      var n = els.length || 1;
      els.forEach(function (e, i) {
        var a = i * 0.55 / n;
        fade(e, seg(t, a, a + 0.3));
        if (e.__len != null) reveal(e, seg(t, a, a + 0.3));
      });
    };
  });
  // ---- Scene 3: stage 2 - a deliberately standard AVSR model ----
  step("A deliberately standard AVSR model: ResNet-18 + 12x Conformer per stream, joint CTC/attention.",
       "Sources: paper §2, Fig. 1 (bottom)", function (g) {
    var els = [];
    els.push(box(g, 40, 120, 150, 56, C.purple),
      TX(g, 115, 144, "mouth video", 13, C.ink, 600, "middle"),
      TX(g, 115, 164, "96x96 ROI", 12, C.sub, 400, "middle"),
      box(g, 40, 290, 150, 56, C.blue),
      TX(g, 115, 314, "audio", 13, C.ink, 600, "middle"),
      TX(g, 115, 334, "waveform", 12, C.sub, 400, "middle"),
      arrowLine(g, 198, 148, 244, 148, C.purple),
      arrowLine(g, 198, 318, 244, 318, C.blue),
      box(g, 252, 120, 180, 56, C.line),
      TX(g, 342, 144, "3D + 2D ResNet-18", 13, C.ink, 600, "middle"),
      TX(g, 342, 164, "first conv 5x7x7", 11, C.dim, 400, "middle"),
      box(g, 252, 290, 180, 56, C.line),
      TX(g, 342, 314, "1D ResNet-18", 13, C.ink, 600, "middle"),
      TX(g, 342, 334, "front-end 3.9M / 11.2M", 11, C.dim, 400, "middle"),
      arrowLine(g, 440, 148, 486, 148, C.purple),
      arrowLine(g, 440, 318, 486, 318, C.blue),
      box(g, 494, 120, 170, 56, C.purple),
      TX(g, 579, 144, "12x Conformer", 13, C.ink, 600, "middle"),
      TX(g, 579, 164, "768d · 16 heads", 11, C.dim, 400, "middle"),
      box(g, 494, 290, 170, 56, C.blue),
      TX(g, 579, 314, "12x Conformer", 13, C.ink, 600, "middle"),
      TX(g, 579, 334, "768d · 16 heads", 11, C.dim, 400, "middle"),
      TX(g, 579, 100, "VSR encoder", 13, C.purple, 700, "middle"),
      TX(g, 579, 368, "ASR encoder", 13, C.blue, 700, "middle"),
      arrowLine(g, 672, 148, 724, 218, C.purple),
      arrowLine(g, 672, 318, 724, 248, C.blue),
      box(g, 732, 206, 64, 56, C.teal),
      TX(g, 764, 230, "MLP", 13, C.teal, 700, "middle"),
      TX(g, 764, 250, "fusion", 11, C.dim, 400, "middle"),
      arrowLine(g, 804, 222, 846, 158, C.teal),
      arrowLine(g, 804, 244, 846, 308, C.teal),
      box(g, 854, 130, 96, 44, C.line),
      TX(g, 902, 148, "CTC head", 12, C.ink, 600, "middle"),
      TX(g, 902, 164, "CTC loss", 11, C.dim, 400, "middle"),
      box(g, 854, 288, 96, 44, C.line),
      TX(g, 902, 306, "Decoder x6", 12, C.ink, 600, "middle"),
      TX(g, 902, 322, "CE loss", 11, C.dim, 400, "middle"));
    var gb = box(g, 40, 408, 880, 76, C.line);
    els.push(gb,
      TX(g, 480, 436, "joint CTC/attention decoding · 25 fps features", 15, C.ink, 700, "middle"),
      TX(g, 480, 462, "243.1M params audio-only · 250.4M visual-only · no external LM for A / A+V models", 13, C.sub, 400, "middle"));
    els.forEach(function (e) { fade(e, 0); });
    return function (t) {
      var n = els.length || 1;
      els.forEach(function (e, i) {
        var a = i * 0.55 / n;
        fade(e, seg(t, a, a + 0.3));
        if (e.__len != null) reveal(e, seg(t, a, a + 0.3));
      });
    };
  });

  // ---- Scene 4: Table 2 - what the extra hours buy ----
  step("Extra unlabelled hours teach eyes more than ears.",
       "Sources: paper Table 2 (LRS3 test WER)", function (g) {
    var els = [];
    var aw = [1.5, 1.3, 1.3, 1.1, 1.0, 1.0];
    var vw = [33.0, 26.6, 23.6, 21.9, 20.0, 19.1];
    function chart(x0, title, col, ys, labels) {
      els.push(TX(g, x0 + 160, 128, title, 15, col, 700, "middle"));
      els.push(S("line", { x1: x0 + 10, y1: 400, x2: x0 + 320, y2: 400, stroke: C.line, "stroke-width": 1.5 }, g));
      var px = ys.map(function (y, i) { return x0 + 30 + i * 56; });
      var pts = ys.map(function (y, i) { return px[i] + "," + y; }).join(" ");
      els.push(S("polyline", { points: pts, fill: "none", stroke: col, "stroke-width": 2.5 }, g));
      ys.forEach(function (y, i) {
        els.push(S("circle", { cx: px[i], cy: y, r: 4, fill: col }, g));
        els.push(TX(g, px[i], y - 12, labels[i], 12, C.sub, 400, "middle"));
      });
    }
    // audio chart: y = 400 - (w - 0.9) * 120
    chart(40, "audio WER (A)", C.teal,
      aw.map(function (w) { return 400 - (w - 0.9) * 120; }),
      ["1.5", "1.3", "1.3", "1.1", "1.0", "1.0"]);
    // visual chart: y = 380 - (w - 19) * 10
    chart(510, "visual-only WER (V)", C.red,
      vw.map(function (w) { return 380 - (w - 19) * 10; }),
      ["33.0", "26.6", "23.6", "21.9", "20.0", "19.1"]);
    els.push(TX(g, 200, 430, "extra unlabelled h → 0 … 2,630", 12, C.dim, 400, "middle"),
      TX(g, 670, 430, "extra unlabelled h → 0 … 2,630", 12, C.dim, 400, "middle"),
      TX(g, 200, 165, "saturates after ~1,578 h", 14, C.gold, 700, "middle"),
      TX(g, 670, 165, "still improving at 3,448 h", 14, C.gold, 700, "middle"));
    var gb = box(g, 40, 452, 880, 34, C.line);
    els.push(gb,
      TX(g, 480, 474, "the acoustic model runs out of things to learn before the visual front-end does", 13, C.sub, 400, "middle"));
    els.forEach(function (e) { fade(e, 0); });
    return function (t) {
      var n = els.length || 1;
      els.forEach(function (e, i) {
        var a = i * 0.55 / n;
        fade(e, seg(t, a, a + 0.3));
      });
    };
  });
  // ---- Scene 5: the LRS3 leaderboard ----
  step("0.9% on LRS3 audio-visual - the best published number, with far less data.",
       "Sources: paper Table 4 (LRS3 test WER %)", function (g) {
    var els = [];
    els.push(TX(g, 40, 130, "LRS3 test WER - audio-visual (bar length ∝ WER)", 15, C.ink, 700));
    var rows = [
      { name: "Ours (auto-labelled)", hrs: "3,448 h", wer: 0.9, col: C.gold, tag: "SOTA" },
      { name: "AV-HuBERT", hrs: "1,759 h", wer: 1.4, col: C.slate, tag: "" },
      { name: "ViT3D-CM", hrs: "90,000 h", wer: 1.6, col: C.blue, tag: "26x data" },
      { name: "RNN-T", hrs: "31,000 h", wer: 4.8, col: C.red, tag: "" }
    ];
    rows.forEach(function (r, i) {
      var y = 160 + i * 62;
      els.push(TX(g, 40, y + 20, r.name, 14, r.col, 700));
      els.push(TX(g, 40, y + 40, r.hrs + " training", 12, C.dim, 400));
      els.push(box(g, 300, y, Math.max(r.wer * 120, 6), 34, r.col));
      els.push(TX(g, 310 + r.wer * 120, y + 22, r.wer.toFixed(1) + (r.tag ? "  · " + r.tag : ""), 14, r.col, 700));
    });
    var gb = box(g, 40, 424, 880, 60, C.line);
    els.push(gb,
      TX(g, 480, 448, "audio-only 1.0% · visual-only 19.1% (vs 17.0% for ViT3D-CM's 90,000 h)", 14, C.ink, 600, "middle"),
      TX(g, 480, 470, "the same auto-labelling recipe also wins on LRS2: 14.6% visual, 1.5% audio", 12, C.sub, 400, "middle"));
    els.forEach(function (e) { fade(e, 0); });
    return function (t) {
      var n = els.length || 1;
      els.forEach(function (e, i) {
        var a = i * 0.55 / n;
        fade(e, seg(t, a, a + 0.3));
      });
    };
  });

  // ---- Scene 6: headline ----
  step("Machine transcripts are training data.",
       "Sources: paper §4-5, abstract", function (g) {
    var els = [];
    var cards = [
      { x: 40, big: "0.9%", col: C.gold, l1: "LRS3 audio-visual WER", l2: "new state of the art" },
      { x: 340, big: "30%", col: C.teal, l1: "relative improvement", l2: "over the prior best" },
      { x: 640, big: "2,630 h", col: C.blue, l1: "auto-labelled video", l2: "one pass, zero humans" }
    ];
    cards.forEach(function (c) {
      els.push(box(g, c.x, 140, 280, 150, c.col));
      els.push(TX(g, c.x + 140, 205, c.big, 34, c.col, 800, "middle"),
        TX(g, c.x + 140, 240, c.l1, 14, C.ink, 600, "middle"),
        TX(g, c.x + 140, 262, c.l2, 13, C.sub, 400, "middle"));
    });
    var gb = box(g, 40, 330, 880, 120, C.gold);
    els.push(gb,
      TX(g, 480, 375, "You do not need annotators to break the AVSR data ceiling.", 18, C.gold, 700, "middle"),
      TX(g, 480, 405, "and the visual stream keeps paying long after the ears saturate - plus a noise firewall for free", 13, C.sub, 400, "middle"));
    els.forEach(function (e) { fade(e, 0); });
    return function (t) {
      var n = els.length || 1;
      els.forEach(function (e, i) {
        var a = i * 0.55 / n;
        fade(e, seg(t, a, a + 0.3));
      });
    };
  });

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    var svg = S("svg", {
      viewBox: "0 0 960 540", width: "100%", role: "img",
      "aria-label": "Auto-AVSR in six scenes"
    });
    el.appendChild(svg);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Auto-AVSR (ICASSP 2023): speech recognition with automatic labels", 22, C.ink, 800);
    var sub = TX(svg, 40, 84, "Pre-trained ASR labels 2,630 hours of video - LRS3 audio-visual WER drops to 0.9%", 15, C.sub);
    var stage = S("g", {}, svg);
    var sep = S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", 13, C.dim);
    var scenes = STEPS.map(function (s) {
      var gg = S("g", {}, stage);
      var update = s.build(gg);
      return { step: s, g: gg, update: update };
    });
    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    svg.parentNode.appendChild(ctl);
    var btns = document.createElement("div");
    btns.className = "pwa-btns";
    ctl.appendChild(btns);
    var idx = 0, raf = 0, t0 = 0, playing = false;
    function mkBtn(label, fn, dis) {
      var b = document.createElement("button");
      b.textContent = label;
      if (dis) b.disabled = true;
      b.addEventListener("click", fn);
      btns.appendChild(b);
      return b;
    }
    var prev = mkBtn("‹ Prev", function () { goto(idx - 1); });
    var play = mkBtn("Pause", function () { playing = !playing; play.textContent = playing ? "Pause" : "Play"; t0 = performance.now() - cur * DUR; if (playing) tick(); });
    var next = mkBtn("Next ›", function () { goto(idx + 1); });
    var cur = 0;
    function render(i) {
      scenes.forEach(function (s, j) {
        s.g.setAttribute("display", j === i ? "inline" : "none");
      });
      footerTx.textContent = scenes[i].step.footer;
      idx = i;
      prev.disabled = i === 0;
      next.disabled = i === scenes.length - 1;
    }
    function goto(i) {
      i = clamp(i, 0, scenes.length - 1);
      render(i);
      cur = 0;
      scenes[i].update(0);
    }
    function tick() {
      cancelAnimationFrame(raf);
      if (!playing) return;
      var el = performance.now() - t0;
      var i = Math.floor(el / (DUR + HOLD));
      if (i >= scenes.length) { playing = false; play.textContent = "Play"; render(scenes.length - 1); scenes[scenes.length - 1].update(1); return; }
      if (i !== idx) { render(i); cur = 0; }
      var local = (el - i * (DUR + HOLD)) / DUR;
      cur = local;
      scenes[i].update(clamp(local, 0, 1));
      raf = requestAnimationFrame(tick);
    }
    var css = document.getElementById("pwa-anim-css");
    if (!css) {
      css = document.createElement("style");
      css.id = "pwa-anim-css";
      css.textContent = ".pwa-ctl{display:flex;gap:8px;justify-content:center;padding:8px}.pwa-ctl button{background:#141b23;color:#eef3f8;border:1px solid #27313d;border-radius:6px;padding:6px 14px;cursor:pointer}.pwa-ctl button:disabled{opacity:.4;cursor:default}";
      document.head.appendChild(css);
    }
    var q = new URLSearchParams(location.search);
    var qs = q.get("step");
    var start = qs == null ? 0 : clamp(parseInt(qs, 10) || 1, 1, scenes.length);
    if (qs == null) start = 1;
    start -= 1;
    render(start);
    scenes[start].update(1);
    cur = 0;
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (qs == null && !reduce) {
      playing = true;
      t0 = performance.now();
      tick();
    } else {
      play.textContent = "Play";
    }
    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      el.innerHTML = "";
      btns.innerHTML = "";
    };
  }

  window.PaperAnim = { mount: mount };
})();