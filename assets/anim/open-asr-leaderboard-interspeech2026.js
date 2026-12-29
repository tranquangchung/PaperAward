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

  function stagger(els, t) {
    var n = els.length || 1;
    els.forEach(function (e, i) {
      var a = i * 0.55 / n;
      fade(e, seg(t, a, a + 0.3));
      if (e.__len != null) reveal(e, seg(t, a, a + 0.3));
    });
  }

  // ---- Scene 1: the comparability problem ----
  step("Every paper ships its own setup - reported numbers stop being comparable.",
       "Source: paper §1 (Introduction)", function (g) {
    var flat = [];
    flat.push(TX(g, 480, 124, "86 systems · 26 organizations · 4 toolkits (ESPNet, NeMo, SpeechBrain, Transformers) · 7 commercial APIs", 14, C.sub, 600, "middle"));
    var probs = [
      { x: 40,  col: C.red,   name: "Different text norms", sub: ["each paper normalizes (or does not)", "punctuation, casing, fillers"] },
      { x: 340, col: C.orange, name: "Different hardware",  sub: ["GPUs, batch sizes, toolkits", "RTFx numbers do not transfer"] },
      { x: 640, col: C.purple, name: "Accuracy OR speed",   sub: ["WER without latency, or speed", "without WER - rarely both"]}
    ];
    probs.forEach(function (p) {
      var grp = [box(g, p.x, 156, 280, 96, p.col)];
      grp.push(TX(g, p.x + 14, 156 + 26, p.name, 15, p.col, 700));
      grp.push(TX(g, p.x + 14, 156 + 52, p.sub[0], 12, C.ink));
      grp.push(TX(g, p.x + 14, 156 + 72, p.sub[1], 12, C.dim));
      flat = flat.concat(grp);
    });
    flat.push(TX(g, 480, 310, "Which baseline should a new model beat? Which model should a user pick?", 15, C.sub, 400, "middle"));
    flat.push(TX(g, 480, 352, "Fix: one benchmark, one GPU, one text pipeline, two numbers.", 16, C.teal, 700, "middle"));
    flat.push(TX(g, 480, 392, "WER for accuracy + RTFx for speed - measured identically for everyone.", 13, C.dim, 400, "middle"));
    stagger(flat, 0);
    return function (t) { stagger(flat, t); };
  });

  // ---- Scene 2: three tracks over 12 datasets ----
  step("Three tracks, 12 datasets, one protocol.",
       "Source: paper §2.1-2.2, Table 1", function (g) {
    var flat = [];
    var tracks = [
      { x: 40,  col: C.teal,   name: "Leaderboard", lines: ["short-form English", "audio < 30 s - Whisper's field", "AMI · GigaSpeech · LibriSpeech", "SPGISpeech · TED-LIUM · VoxPopuli", "+ Earnings22 (5 h subset)"] },
      { x: 340, col: C.blue,   name: "Multilingual", lines: ["DE · FR · IT · ES · PT", "read speech, 5 languages", "CoVoST-2 · FLEURS · MLS", "0.8-23 h test audio each"] },
      { x: 640, col: C.purple, name: "Long-form", lines: ["English, audio > 30 s", "CORAAL interviews (159 h)", "Earnings21/22 calls", "TED-LIUM v3 talks"] }
    ];
    tracks.forEach(function (tr) {
      var grp = [box(g, tr.x, 140, 280, 172, tr.col)];
      grp.push(TX(g, tr.x + 14, 168, tr.name, 16, tr.col, 700));
      tr.lines.forEach(function (ln, i) {
        grp.push(TX(g, tr.x + 14, 196 + i * 22, ln, 12, i === 0 ? C.ink : C.sub));
      });
      flat = flat.concat(grp);
    });
    flat.push(TX(g, 480, 350, "Short-form audio is chunked to <= 30 s; long-form keeps full recordings.", 14, C.sub, 400, "middle"));
    flat.push(TX(g, 480, 388, "Each track holds >= 1 non-commercial set (TED-LIUM, CoVoST-2, CORAAL)", 13, C.gold, 700, "middle"));
    flat.push(TX(g, 480, 412, "to limit test-set contamination for commercial APIs.", 13, C.gold, 700, "middle"));
    stagger(flat, 0);
    return function (t) { stagger(flat, t); };
  });

  // ---- Scene 3: one standardized pipeline ----
  step("One pipeline turns any model into two comparable numbers.",
       "Source: paper §2.3 (Evaluation pipeline), Table 1", function (g) {
    var flat = [];
    var n1 = box(g, 60, 140, 260, 76, C.teal);
    flat.push(n1);
    flat.push(TX(g, 190, 170, "Model eval script", 14, C.ink, 700, "middle"));
    flat.push(TX(g, 190, 194, "open PR → verified run", 12, C.sub, 400, "middle"));
    var lnA = arrowLine(g, 320, 178, 380, 178, C.dim);
    var n2 = box(g, 380, 140, 260, 76, C.blue);
    flat.push(n2);
    flat.push(TX(g, 510, 170, "1× A100-80GB", 14, C.ink, 700, "middle"));
    flat.push(TX(g, 510, 194, "adaptive batch (64, 48, 32, ...)", 12, C.sub, 400, "middle"));
    var lnC = arrowLine(g, 470, 216, 280, 252, C.dim);
    var lnD = arrowLine(g, 600, 216, 690, 252, C.dim);
    flat.push(lnA, lnC, lnD);
    var wa = box(g, 100, 252, 320, 120, C.teal);
    flat.push(wa);
    flat.push(TX(g, 260, 280, "WER branch", 14, C.teal, 700, "middle"));
    flat.push(TX(g, 260, 304, "normalize: numbers to digits, drop fillers,", 12, C.ink, 400, "middle"));
    flat.push(TX(g, 260, 322, "strip punctuation and casing", 12, C.ink, 400, "middle"));
    flat.push(TX(g, 260, 348, "WER per dataset → averaged per track", 12, C.sub, 400, "middle"));
    var sa = box(g, 540, 252, 320, 120, C.gold);
    flat.push(sa);
    flat.push(TX(g, 700, 280, "RTFx branch", 14, C.gold, 700, "middle"));
    flat.push(TX(g, 700, 308, "RTFx = audio seconds / transcription seconds", 12, C.ink, 400, "middle"));
    flat.push(TX(g, 700, 348, "higher = faster (Eq. 1)", 12, C.sub, 400, "middle"));
    flat.push(TX(g, 480, 424, "29 merged PRs added 56 models through this verified path; leaderboard reruns on every merge.", 13, C.dim, 400, "middle"));
    stagger(flat, 0);
    return function (t) { stagger(flat, t); };
  });

  // ---- Scene 4: short-form WER bars (Table 3 excerpt) ----
  step("Short-form English: top WER and top speed at once.",
       "Source: paper Table 3 (excerpt)", function (g) {
    var flat = [];
    flat.push(TX(g, 240, 130, "Average WER (lower is better)", 13, C.sub, 700));
    var X0 = 250, SC = 55;
    var rows = [
      { name: "Cohere Labs Transcribe", v: 5.42, rt: 525,  col: C.teal },
      { name: "Zoom Scribe v1 (closed)", v: 5.47, rt: null, col: C.slate },
      { name: "IBM Granite Speech 4.0 1B", v: 5.52, rt: 280, col: C.slate },
      { name: "Parakeet TDT 0.6B v2", v: 6.05, rt: 3390, col: C.blue },
      { name: "Parakeet CTC 1.1B", v: 7.40, rt: 2730, col: C.orange },
      { name: "Whisper Large v3", v: 7.44, rt: 146, col: C.red },
      { name: "FastConformer CTC Large", v: 8.96, rt: 6400, col: C.gold }
    ];
    var y = 150;
    rows.forEach(function (r) {
      var w = (r.v - 5) * SC + 20;
      flat.push(TX(g, 240, y + 15, r.name, 13, C.ink, 400, "end"));
      flat.push(box(g, X0, y, Math.max(w, 30), 20, r.col, "#141b23", 4));
      var lab = r.v.toFixed(2) + (r.rt != null ? "  ·  RTFx " + r.rt : "");
      flat.push(TX(g, X0 + Math.max(w, 30) + 8, y + 15, lab, 12, r.col, 700));
      y += 42;
    });
    flat.push(TX(g, 480, 470, "Bars start at WER 5.0 to spread the top of Table 3. Colours mark architecture family, not rank.", 12, C.dim, 400, "middle"));
    stagger(flat, 0);
    return function (t) { stagger(flat, t); };
  });

  // ---- Scene 5: the accuracy-speed trade-off, quantified ----
  step("Conformer encoders beat Whisper encoders on speed; CTC/TDT win outright.",
       "Source: paper §3.1, Table 2 census, Tables 3-5", function (g) {
    var flat = [];
    var X0 = 60, SC = 0.44;
    flat.push(TX(g, X0, 150, "Same decoders, different encoders - average RTFx (§3.1)", 13, C.sub, 700));
    var w1 = 758 * SC;
    flat.push(TX(g, X0, 178, "Conformer enc + transformer/LLM decoder (10 models)", 13, C.ink));
    flat.push(box(g, X0, 188, w1, 24, C.teal, "#141b23", 4));
    flat.push(TX(g, X0 + w1 + 8, 205, "RTFx 758", 12, C.teal, 700));
    var w2 = 201 * SC;
    flat.push(TX(g, X0, 252, "Whisper enc + transformer/LLM decoder (22 models)", 13, C.ink));
    flat.push(box(g, X0, 262, w2, 24, C.red, "#141b23", 4));
    flat.push(TX(g, X0 + w2 + 8, 279, "RTFx 201", 12, C.red, 700));
    flat.push(TX(g, X0 + 166, 336, "3.77× faster", 22, C.gold, 800, "middle"));
    flat.push(TX(g, 540, 150, "Pure-ASR speed monsters (Table 3-5)", 13, C.sub, 700));
    var speeds = [
      { name: "FastConformer CTC Large", rt: "RTFx 6400", col: C.gold },
      { name: "Parakeet TDT 0.6B v2", rt: "RTFx 3390", col: C.blue },
      { name: "Parakeet CTC 1.1B", rt: "RTFx 2730", col: C.orange },
      { name: "Whisper Large v3", rt: "RTFx 146", col: C.red }
    ];
    var y = 164;
    speeds.forEach(function (sp) {
      flat.push(box(g, 540, y, 380, 44, C.line));
      flat.push(TX(g, 556, y + 27, sp.name, 13, C.ink, 600));
      flat.push(TX(g, 904, y + 27, sp.rt, 13, sp.col, 800, "end"));
      y += 56;
    });
    flat.push(TX(g, 480, 440, "Table 2 census of 78 models: Conformer-based 28 · Whisper-based 25 · self-supervised 15 · custom 10.", 13, C.dim, 400, "middle"));
    stagger(flat, 0);
    return function (t) { stagger(flat, t); };
  });

  // ---- Scene 6: headline ----
  step("One benchmark, two numbers, and the field made comparable.",
       "Source: paper abstract, Tables 3-5", function (g) {
    var flat = [];
    var tiles = [
      { x: 40,  y: 140, col: C.gold,   big: "86 · 12 · 3", l: ["systems · datasets · tracks", "verified runs, open results"] },
      { x: 500, y: 140, col: C.teal,   big: "WER 5.42", l: ["Cohere Labs Transcribe leads", "short-form English (open)"] },
      { x: 40,  y: 296, col: C.blue,   big: "3.77×", l: ["Conformer + transformer/LLM vs", "Whisper encoders, same decoders"] },
      { x: 500, y: 296, col: C.purple, big: "2.67 / 7.32", l: ["Scribe v2 multilingual / long-form WER:", "closed models still lead"] }
    ];
    tiles.forEach(function (tl) {
      var grp = [box(g, tl.x, tl.y, 420, 130, tl.col)];
      grp.push(TX(g, tl.x + 210, tl.y + 54, tl.big, 28, tl.col, 800, "middle"));
      grp.push(TX(g, tl.x + 210, tl.y + 86, tl.l[0], 13, C.sub, 400, "middle"));
      grp.push(TX(g, tl.x + 210, tl.y + 106, tl.l[1], 13, C.sub, 400, "middle"));
      flat = flat.concat(grp);
    });
    flat.push(TX(g, 480, 466, "Leaderboard: hf.co/spaces/hf-audio/open_asr_leaderboard · re-ranked on every merged PR.", 13, C.sub, 400, "middle"));
    stagger(flat, 0);
    return function (t) { stagger(flat, t); };
  });

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    var svg = S("svg", {
      viewBox: "0 0 960 540", width: "100%", role: "img",
      "aria-label": "Open ASR Leaderboard: one fair benchmark for 86 speech systems in six scenes"
    });
    el.appendChild(svg);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Open ASR Leaderboard: one fair benchmark for 86 speech systems", 22, C.ink, 800);
    var sub = TX(svg, 40, 84, "Srivastav, Zheng et al., Interspeech 2026 - HF + NVIDIA + community · WER and RTFx on one A100", 15, C.sub);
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