/* superb-interspeech2021 — animated explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/bart-acl2020.js and assets/anim/noisy-student-arxiv2020.js.
 * Usage: <script src="assets/anim/superb-interspeech2021.js"></script>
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
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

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
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function arrowMarker(g, id, color) {
    var defs = S("defs", null, g);
    var mk = S("marker", { id: id, viewBox: "0 0 10 10", refX: 8, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto" }, defs);
    S("path", { d: "M0 0 L10 5 L0 10 z", fill: color }, mk);
  }

  /* ============ scene 1 — the comparison problem ============ */
  step("Every SSL paper claimed a better speech model — but each measured on different tasks, data and metrics. SUPERB makes them comparable.",
    "One benchmark: 10 tasks · 4 aspects · same splits and metrics for every frozen backbone",
    function (g) {
      S("rect", { x: 60, y: 120, width: 380, height: 150, rx: 12, fill: "#3d1f2a", stroke: C.red, "stroke-width": 2 }, g);
      TX(g, 80, 156, "BEFORE — THE PATCHWORK", { "font-size": 17, "font-weight": 800, fill: C.red });
      TX(g, 80, 186, "Paper A: keyword spotting on its own set.", { "font-size": 14, fill: C.sub });
      TX(g, 80, 208, "Paper B: intent classification + its own", { "font-size": 14, fill: C.sub });
      TX(g, 80, 230, "splits. Paper C: ASR, fine-tuned layers.", { "font-size": 14, fill: C.sub });
      TX(g, 80, 256, "Numbers cannot be compared.", { "font-size": 14, fill: C.dim });
      S("rect", { x: 520, y: 120, width: 380, height: 150, rx: 12, fill: "#12352c", stroke: C.teal, "stroke-width": 2 }, g);
      TX(g, 540, 156, "AFTER — ONE BENCHMARK", { "font-size": 17, "font-weight": 800, fill: C.teal });
      TX(g, 540, 186, "10 tasks · 4 aspects of speech: content,", { "font-size": 14, fill: C.sub });
      TX(g, 540, 208, "speaker, semantics, paralinguistics.", { "font-size": 14, fill: C.sub });
      TX(g, 540, 238, "Frozen backbone, small task head.", { "font-size": 14, fill: C.dim });
      var warn = TX(g, 60, 330, "The question changes from \"is this model bigger?\" to", { "font-size": 15, fill: C.orange, opacity: 0 });
      var warn2 = TX(g, 60, 356, "\"which representation carries which kind of information?\" — and answers it on identical terms.", { "font-size": 15, fill: C.orange, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "downstream tasks" },
        { x: 480, c: C.blue, label: "speech aspects" },
        { x: 780, c: C.orange, label: "inputs in the zoo" }
      ]);
      return {
        update: function (t) {
          var e2 = clamp(t * 3 - 2, 0, 1);
          warn.setAttribute("opacity", e2); warn2.setAttribute("opacity", e2);
          ctr.set([String(Math.round(10 * ease(clamp(t * 3, 0, 1)))), String(Math.round(4 * ease(clamp(t * 3, 0, 1)))), String(Math.round(14 * ease(clamp(t * 3 - 1, 0, 1))))]);
        }
      };
    });

  /* ============ scene 2 — the frozen-backbone framework ============ */
  step("The framework: the SSL model is frozen; a weighted sum of its hidden layers feeds a small task-specific head.",
    "Weighted layer sum r = Σ wₖ h⁽ᵏ⁾ — weights over the hidden layers are learned per task",
    function (g) {
      arrowMarker(g, "arrS2", C.dim);
      TX(g, 60, 128, "1 · audio in → frozen SSL backbone", { "font-size": 15, "font-weight": 700, fill: C.teal });
      S("rect", { x: 60, y: 142, width: 200, height: 56, rx: 10, fill: "#1a222c", stroke: C.grey, "stroke-width": 1.5 }, g);
      TX(g, 160, 176, "raw waveform", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.ink });
      S("path", { d: "M 264 170 L 306 170", stroke: C.dim, "stroke-width": 2, "marker-end": "url(#arrS2)", fill: "none" }, g);
      S("rect", { x: 310, y: 142, width: 340, height: 56, rx: 10, fill: "#12352c", stroke: C.teal, "stroke-width": 2 }, g);
      TX(g, 480, 166, "SSL backbone — FROZEN", { "font-size": 14, "font-weight": 800, "text-anchor": "middle", fill: C.teal });
      TX(g, 480, 188, "wav2vec 2.0 · HuBERT · DeCoAR 2.0 · PASE+ ...", { "font-size": 12, "text-anchor": "middle", fill: C.sub });
      /* layer stack */
      var layers = S("g", { opacity: 0 }, g);
      var i, ly;
      for (i = 0; i < 4; i++) {
        ly = 224 + i * 22;
        S("rect", { x: 310, y: ly, width: 340, height: 16, rx: 4, fill: i === 3 ? C.blue : "#1a222c", stroke: C.grey, "stroke-width": 1, opacity: 0.9 }, layers);
        TX(layers, 318, ly + 12, "layer " + (i + 1) + (i === 3 ? "" : ""), { "font-size": 11, fill: i === 3 ? C.ink : C.dim });
      }
      S("path", { d: "M 480 202 L 480 220", stroke: C.dim, "stroke-width": 2, "marker-end": "url(#arrS2)", fill: "none" }, layers);
      var sum = S("g", { opacity: 0 }, g);
      S("rect", { x: 310, y: 322, width: 340, height: 44, rx: 10, fill: "#3d2f1a", stroke: C.orange, "stroke-width": 1.5 }, sum);
      TX(sum, 480, 344, "weighted sum  r = Σ wₖ h⁽ᵏ⁾", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.orange });
      TX(sum, 480, 362, "learned per task — no backbone updates", { "font-size": 11, "text-anchor": "middle", fill: C.sub });
      S("path", { d: "M 480 312 L 480 318", stroke: C.orange, "stroke-width": 2, "marker-end": "url(#arrS2)", fill: "none" }, sum);
      /* head row */
      S("path", { d: "M 654 344 L 700 344", stroke: C.dim, "stroke-width": 2, "marker-end": "url(#arrS2)", fill: "none" }, g);
      S("rect", { x: 704, y: 316, width: 196, height: 56, rx: 10, fill: "#241a33", stroke: C.purple, "stroke-width": 1.5 }, g);
      TX(g, 802, 338, "2 · small task head", { "font-size": 13, "font-weight": 800, "text-anchor": "middle", fill: C.purple });
      TX(g, 802, 358, "linear, LSTM/BLSTM or x-vector", { "font-size": 11, "text-anchor": "middle", fill: C.sub });
      var note = TX(g, 60, 420, "3 · only the learning rate is searched (1e-1 … 1e-7), for each (backbone, task) pair.", { "font-size": 14, fill: C.dim, opacity: 0 }, g);
      return {
        update: function (t) {
          var e0 = clamp(t * 3 - 1, 0, 1), e1 = clamp(t * 3 - 1.8, 0, 1);
          layers.setAttribute("opacity", e0);
          sum.setAttribute("opacity", e1);
          note.setAttribute("opacity", clamp(t * 3 - 2.4, 0, 1));
        }
      };
    });

  /* ============ scene 3 — the ten-task matrix ============ */
  step("Ten tasks grouped by the aspect of speech they probe: content, speaker, semantics, paralinguistics.",
    "Metrics: PER · WER · accuracy · MTWV · F1/CER · EER · DER — identical splits for every backbone",
    function (g) {
      var groups = [
        { name: "CONTENT", c: C.teal, fill: "#12352c",
          tasks: [["PR", "phone rec. · PER"], ["ASR", "speech rec. · WER"], ["KS", "keywords · accuracy"], ["QbE", "term search · MTWV"]] },
        { name: "SPEAKER", c: C.blue, fill: "#16273d",
          tasks: [["SID", "speaker ID · accuracy"], ["ASV", "verification · EER"], ["SD", "diarization · DER"]] },
        { name: "SEMANTICS", c: C.orange, fill: "#3d2f1a",
          tasks: [["IC", "intent · accuracy"], ["SF", "slot filling · F1/CER"]] },
        { name: "PARALINGUISTICS", c: C.purple, fill: "#241a33",
          tasks: [["ER", "emotion · accuracy"]] }
      ];
      var y = 120, i, j, boxes = [];
      for (i = 0; i < groups.length; i++) {
        var grp = groups[i];
        var cols = 4;
        var rows = Math.ceil(grp.tasks.length / cols);
        var gh = 34 + rows * 44;
        S("rect", { x: 60, y: y, width: 840, height: gh, rx: 12, fill: grp.fill, stroke: grp.c, "stroke-width": 1.5 }, g);
        TX(g, 80, y + 22, grp.name, { "font-size": 14, "font-weight": 800, fill: grp.c });
        for (j = 0; j < grp.tasks.length; j++) {
          var bx = 80 + (j % cols) * 200, by = y + 32 + Math.floor(j / cols) * 44;
          boxes.push(S("rect", { x: bx, y: by, width: 192, height: 36, rx: 8, fill: "#0e1217", stroke: C.line, opacity: 0 }, g));
          boxes.push(TX(g, bx + 12, by + 23, grp.tasks[j][0], { "font-size": 13, "font-weight": 800, fill: grp.c, opacity: 0 }));
          boxes.push(TX(g, bx + 52, by + 23, grp.tasks[j][1], { "font-size": 12, fill: C.sub, opacity: 0 }));
        }
        y += gh + 10;
      }
      return {
        update: function (t) {
          var n = boxes.length;
          for (var k = 0; k < n; k++) boxes[k].setAttribute("opacity", clamp(t * 4 - k * 0.12, 0, 1));
        }
      };
    });

  /* ============ scene 4 — the model zoo: three SSL families ============ */
  step("The zoo spans three pre-training recipes: generative (rebuild masked inputs), discriminative (contrast instances), multi-task.",
    "14 SSL models, 3 families — frozen HuBERT (Base or Large) is best on 8 of the 10 tasks",
    function (g) {
      arrowMarker(g, "arrS4", C.dim);
      var fams = [
        { name: "GENERATIVE · 6", c: C.teal, fill: "#12352c",
          rows: ["APC · VQ-APC · Mockingjay · TERA · NPC · DeCoAR 2.0", "predict future frames or re-generate masked acoustic features"] },
        { name: "DISCRIMINATIVE · 5", c: C.blue, fill: "#16273d",
          rows: ["CPC · wav2vec · vq-wav2vec · wav2vec 2.0 · HuBERT", "contrast (InfoNCE) or predict discrete targets"] },
        { name: "MULTI-TASK · 1", c: C.purple, fill: "#241a33",
          rows: ["PASE+ — waveform generation + prosody regression + InfoMax", "many pre-training objectives at once"] }
      ];
      var y = 118, i, j;
      for (i = 0; i < fams.length; i++) {
        var f = fams[i], fh = 34 + f.rows.length * 26;
        S("rect", { x: 60, y: y, width: 840, height: fh, rx: 12, fill: f.fill, stroke: f.c, "stroke-width": 1.5 }, g);
        TX(g, 80, y + 24, f.name, { "font-size": 14, "font-weight": 800, fill: f.c });
        for (j = 0; j < f.rows.length; j++) {
          TX(g, 320, y + 24 + j * 26, f.rows[j], { "font-size": 13, fill: C.sub });
        }
        y += fh + 16;
      }
      var note = TX(g, 60, 448, "All frozen. The non-SSL baseline is FBANK (log mel filterbank).", { "font-size": 15, fill: C.dim, opacity: 0 }, g);
      return {
        update: function (t) {
          note.setAttribute("opacity", clamp(t * 2.4 - 1.6, 0, 1));
        }
      };
    });

  /* ============ scene 5 — the leaderboard: phonetic recognition ============ */
  step("Phone recognition PER (%) — lower is better. Frozen FBANK scores 82.01; frozen HuBERT Large drops it to 3.53.",
    "Table 2: with identical heads, SSL features beat FBANK by a wide margin on phones and intents",
    function (g) {
      TX(g, 60, 126, "LibriSpeech PR — phone error rate (%), frozen backbone", { "font-size": 15, "font-weight": 700, fill: C.ink });
      var rows = [
        { name: "FBANK (baseline)", v: 82.01, c: C.red },
        { name: "DeCoAR 2.0", v: 14.93, c: C.orange },
        { name: "wav2vec 2.0 Base", v: 5.74, c: C.blue },
        { name: "HuBERT Base", v: 5.41, c: C.blue },
        { name: "HuBERT Large", v: 3.53, c: C.teal }
      ];
      var bars = [], i, y = 150;
      for (i = 0; i < rows.length; i++) {
        TX(g, 60, y + 18, rows[i].name, { "font-size": 14, fill: C.sub });
        bars.push({
          r: S("rect", { x: 260, y: y, width: 0, height: 26, rx: 5, fill: rows[i].c }, g),
          v: TX(g, 270, y + 19, "", { "font-size": 15, "font-weight": 700, fill: C.ink, opacity: 0 })
        });
        y += 46;
      }
      TX(g, 620, 164, "and on ASR (test-clean WER, with LM):", { "font-size": 13, fill: C.dim });
      TX(g, 620, 194, "FBANK 15.21 → HuBERT Large 2.94", { "font-size": 16, "font-weight": 700, fill: C.teal });
      TX(g, 620, 230, "Same frozen trick, same heads:", { "font-size": 13, fill: C.dim });
      TX(g, 620, 256, "intent class. 9.10 → 98.76", { "font-size": 14, fill: C.sub });
      TX(g, 620, 280, "keyword spotting 8.63 → 95.29", { "font-size": 14, fill: C.sub });
      var note = TX(g, 60, 448, "One representation, one benchmark — the ranking is now a property of the model, not of the paper.", { "font-size": 15, fill: C.dim, opacity: 0 }, g);
      return {
        update: function (t) {
          var i;
          for (i = 0; i < bars.length; i++) {
            var f = ease(clamp(t * 2.6 - i * 0.3, 0, 1));
            bars[i].r.setAttribute("width", rows[i].v / 85 * 300 * f);
            bars[i].v.setAttribute("opacity", f);
            bars[i].v.textContent = (rows[i].v * f).toFixed(2);
            bars[i].v.setAttribute("x", 270 + rows[i].v / 85 * 300 * f);
          }
          note.setAttribute("opacity", clamp(t * 2.6 - 2.2, 0, 1));
        }
      };
    });

  /* ============ scene 6 — headline results ============ */
  step("Headline (Table 2): frozen HuBERT Large leads the board — 3.53 PER, 98.76 intent accuracy, 2.94 WER with LM.",
    "HuBERT Base is close behind at 5.41 / 98.34 / 4.79 — frozen SSL features are competitive with traditional supervised pipelines",
    function (g) {
      TX(g, 60, 130, "SUPERB scorecard — HuBERT Large vs. HuBERT Base (frozen):", { "font-size": 15, "font-weight": 700, fill: C.ink });
      var rows = [
        { task: "PR · PER", large: "3.53", base: "5.41" },
        { task: "IC · acc", large: "98.76", base: "98.34" },
        { task: "KS · acc", large: "95.29", base: "96.30" },
        { task: "SID · acc", large: "90.33", base: "81.42" },
        { task: "ASR · WER (w/ LM)", large: "2.94", base: "4.79" }
      ];
      TX(g, 640, 164, "HuBERT Large", { "font-size": 13, "font-weight": 800, fill: C.teal });
      TX(g, 790, 164, "HuBERT Base", { "font-size": 13, "font-weight": 800, fill: C.blue });
      var i, y = 186;
      for (i = 0; i < rows.length; i++) {
        TX(g, 60, y, rows[i].task, { "font-size": 15, fill: C.sub });
        TX(g, 640, y, rows[i].large, { "font-size": 16, "font-weight": 800, fill: C.teal });
        TX(g, 790, y, rows[i].base, { "font-size": 15, fill: C.sub });
        S("line", { x1: 60, y1: y + 10, x2: 900, y2: y + 10, stroke: C.line, "stroke-width": 1 }, g);
        y += 36;
      }
      var note = TX(g, 60, 396, "The benchmark's answer: SSL captures phonetics, semantics and speaker identity — all in one frozen model.", { "font-size": 14, fill: C.dim, opacity: 0 }, g);
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "PR phone error (%)" },
        { x: 480, c: C.blue, label: "intent class. accuracy (%)" },
        { x: 780, c: C.orange, label: "ASR WER w/ LM (%)" }
      ]);
      return {
        update: function (t) {
          var e0 = clamp(t * 2.2, 0, 1);
          note.setAttribute("opacity", clamp(t * 2.2 - 1.4, 0, 1));
          ctr.set([(3.53 * ease(e0)).toFixed(2), (98.76 * ease(e0)).toFixed(2), (2.94 * ease(e0)).toFixed(2)]);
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
    TX(svg, 40, 54, "SUPERB: one yardstick for speech SSL", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Ten tasks, four aspects, frozen backbone — how much does a representation really know?", { "font-size": 17, fill: C.sub });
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