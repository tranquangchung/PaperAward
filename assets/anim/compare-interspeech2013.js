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

  // ---- Scene 1: four tasks, four corpora ----
  step("Four realistic corpora - spontaneous, broadcast, enacted, clinical.",
       "Sources: paper §1-2 (Sub-Challenges and corpora)", function (g) {
    var els = [];
    var cards = [
      { x: 40, col: C.teal, name: "Social Signals", corp: "SVC corpus",
        l1: "2,763 clips x 11 s", l2: "60 phone calls, 120 speakers",
        l3: "find laughter & fillers,", l4: "frame by frame - a first" },
      { x: 260, col: C.red, name: "Conflict", corp: "SSPNet / Canal9",
        l1: "1,430 clips x 30 s", l2: "45 French political debates",
        l3: "score conflict in [-10, +10]", l4: "from ~550 crowd assessors" },
      { x: 480, col: C.purple, name: "Emotion", corp: "GEMEP",
        l1: "1,260 clips", l2: "10 professional actors",
        l3: "12-way emotion categories", l4: "+ arousal / valence binaries" },
      { x: 700, col: C.blue, name: "Autism", corp: "CPSD",
        l1: "2,542 clips", l2: "99 children, aged 6-18",
        l3: "typicality + 4-way", l4: "diagnosis from prompted speech" }
    ];
    cards.forEach(function (cd, i) {
      var grp = [];
      grp.push(box(g, cd.x, 120, 205, 250, cd.col));
      grp.push(TX(g, cd.x + 14, 152, cd.name, 17, cd.col, 700));
      grp.push(TX(g, cd.x + 14, 176, cd.corp, 13, C.sub, 600));
      grp.push(S("line", { x1: cd.x + 14, y1: 190, x2: cd.x + 191, y2: 190, stroke: C.line, "stroke-width": 1 }, g));
      grp.push(TX(g, cd.x + 14, 216, cd.l1, 13, C.ink, 700));
      grp.push(TX(g, cd.x + 14, 240, cd.l2, 12, C.sub));
      grp.push(TX(g, cd.x + 14, 288, cd.l3, 12, C.ink));
      grp.push(TX(g, cd.x + 14, 308, cd.l4, 12, C.ink));
      els.push(grp);
    });
    els.push(TX(g, 40, 420, "Deliberately realistic: radio broadcasts, phone calls, studio enactments, and genuine clinical recordings.", 15, C.sub));
    els.push(TX(g, 40, 448, "Same rules for everyone: shared features, five test uploads, central scoring.", 15, C.sub));
    var flat = [];
    els.forEach(function (e) { if (Array.isArray(e)) flat = flat.concat(e); else flat.push(e); });
    return function (t) { stagger(flat, t); };
  });

  // ---- Scene 2: one shared baseline pipeline ----
  step("One baseline recipe for all four tasks: features, re-sampling, linear SVM.",
       "Sources: paper §3-4 (feature set, baselines)", function (g) {
    var els = [];
    var stages = [
      { x: 40, w: 158, col: C.slate, t1: "Audio", t2: "4 corpora", t3: "raw waveforms" },
      { x: 238, w: 158, col: C.teal, t1: "openSMILE", t2: "6,373 features", t3: "LLDs + functionals" },
      { x: 436, w: 158, col: C.orange, t1: "Re-sample", t2: "fix imbalance", t3: "x5 / x2 up, 5% garbage" },
      { x: 634, w: 128, col: C.blue, t1: "Linear SVM", t2: "WEKA SMO", t3: "C on dev UAR" },
      { x: 802, w: 118, col: C.gold, t1: "Score", t2: "UAR/AUC/CC", t3: "5 uploads" }
    ];
    stages.forEach(function (st, i) {
      var grp = [];
      grp.push(box(g, st.x, 150, st.w, 150, st.col));
      grp.push(TX(g, st.x + 12, 182, st.t1, 15, st.col, 700));
      grp.push(TX(g, st.x + 12, 212, st.t2, 12, C.ink));
      grp.push(TX(g, st.x + 12, 234, st.t3, 11, C.sub));
      if (i < stages.length - 1) {
        var nx = stages[i + 1].x;
        var ln = arrowLine(g, st.x + st.w + 4, 225, nx - 6, 225, C.dim);
        grp.push(ln);
      }
      els.push(grp);
    });
    var notes = [
      "Frame task: 100 frames/s, 141 descriptors per frame (47 LLDs x mean/std over 9-frame window).",
      "Posteriors: logistic fit to SVM hyperplane distance - needed for AUC scoring.",
      "Test scoring: models retrained on train + dev; participants may model freely, features are fixed."
    ];
    notes.forEach(function (n, i) {
      els.push(TX(g, 40, 350 + i * 30, n, 14, C.sub));
    });
    var flat = [];
    els.forEach(function (e) { if (Array.isArray(e)) flat = flat.concat(e); else flat.push(e); });
    return function (t) { stagger(flat, t); };
  });

  // ---- Scene 3: the Social Signals frame strip ----
  step("Detection task: find laughter and fillers inside 3,027,949 frames.",
       "Sources: paper Table 1, §2.1 (SVC partitioning)", function (g) {
    var els = [];
    els.push(TX(g, 40, 130, "One timeline = 3,027,949 frames at 100 frames/s", 15, C.sub));
    // proportional strip: x 40..920 (880 px)
    var gw = 880 * 2768986 / 3027949;   // ~804.4
    var lw = 880 * 109038 / 3027949;    // ~31.7
    var fw = 880 * 149925 / 3027949;    // ~43.6
    els.push(box(g, 40, 150, gw, 54, C.dim, "#1a222c", 4));
    els.push(box(g, 40 + gw, 150, lw, 54, C.teal, C.teal, 2));
    els.push(box(g, 40 + gw + lw, 150, fw, 54, C.orange, C.orange, 2));
    els.push(TX(g, 40 + gw / 2, 182, "garbage  2,768,986 frames  (91.4%)", 14, C.sub, 600, "middle"));
    // callouts for the two small classes
    els.push(arrowLine(g, 40 + gw + lw / 2, 206, 430, 286, C.teal));
    els.push(TX(g, 40, 292, "laughter: 1,158 segments, 109,038 frames (3.6%)", 14, C.teal, 600));
    els.push(arrowLine(g, 40 + gw + lw + fw / 2, 206, 450, 340, C.orange));
    els.push(TX(g, 40, 346, "filler: 2,988 segments, 149,925 frames (5.0%)", 14, C.orange, 600));
    els.push(TX(g, 40, 396, "Every frame gets 141 descriptors: 47 LLDs, mean + std over the frame and 4 neighbours each side.", 14, C.ink));
    els.push(TX(g, 40, 424, "Baseline keeps only 5% of garbage frames - the rest would drown the signal.", 14, C.ink));
    els.push(TX(g, 40, 452, "Official measure: UAAUC over laughter + filler AUC. Baseline: 83.3% on test.", 14, C.gold, 700));
    return function (t) { stagger(els, t); };
  });

  // ---- Scene 4: baseline scoreboard ----
  step("Baseline test scores vs chance: a difficulty map for the field.",
       "Sources: paper Table 5 (§4), chance-level definitions", function (g) {
    var els = [];
    var rows = [
      { lab: "Autism - Typicality (UAR)", v: 90.7, ch: 50, col: C.blue },
      { lab: "Social Signals - UAAUC", v: 83.3, ch: 50, col: C.teal },
      { lab: "Conflict - Class (UAR)", v: 80.8, ch: 50, col: C.red },
      { lab: "Autism - Diagnosis (UAR)", v: 67.1, ch: 25, col: C.blue },
      { lab: "Emotion - 12-way (UAR)", v: 40.9, ch: 8.33, col: C.purple }
    ];
    var x0 = 330, sc = 5;
    els.push(S("line", { x1: x0, y1: 116, x2: x0, y2: 424, stroke: C.line, "stroke-width": 1 }, g));
    rows.forEach(function (r, i) {
      var y = 140 + i * 58;
      els.push(TX(g, 40, y + 18, r.lab, 14, C.ink, 600));
      els.push(box(g, x0, y, r.v * sc, 26, r.col, r.col, 4));
      els.push(TX(g, x0 + r.v * sc + 10, y + 18, r.v + "%", 14, r.col, 700));
      els.push(S("line", { x1: x0 + r.ch * sc, y1: y - 6, x2: x0 + r.ch * sc, y2: y + 32, stroke: C.gold, "stroke-width": 2, "stroke-dasharray": "4 3" }, g));
      els.push(TX(g, x0 + r.ch * sc, y + 46, "chance " + r.ch + "%", 11, C.gold));
    });
    els.push(TX(g, 40, 462, "Gold ticks = expected-by-chance level. Every task is beaten - but 12-way emotion lands barely 5x above chance.", 13, C.sub));
    return function (t) { stagger(els, t); };
  });

  // ---- Scene 5: emotion deep-dive, dev vs test ----
  step("Emotion: arousal is easy, valence harder, 12 categories stay hard.",
       "Sources: paper Table 5 (§4), GEMEP partitioning §2.3", function (g) {
    var els = [];
    var x0 = 210, sc = 5;
    var groups = [
      { lab: "Arousal", dev: 82.4, test: 75.0 },
      { lab: "Valence", dev: 77.9, test: 61.6 },
      { lab: "Category (12-way)", dev: 40.1, test: 40.9 }
    ];
    // chance line at 50%
    els.push(S("line", { x1: x0 + 50 * sc, y1: 118, x2: x0 + 50 * sc, y2: 400, stroke: C.gold, "stroke-width": 2, "stroke-dasharray": "4 3" }, g));
    els.push(TX(g, x0 + 50 * sc + 6, 112, "chance 50%", 11, C.gold));
    groups.forEach(function (gp, i) {
      var y = 150 + i * 92;
      els.push(TX(g, 40, y + 16, gp.lab, 15, C.ink, 700));
      els.push(box(g, x0, y, gp.dev * sc, 22, C.blue, C.blue, 3));
      els.push(TX(g, x0 + gp.dev * sc - 8, y + 16, "dev " + gp.dev + "%", 12, C.bg, 700, "end"));
      els.push(box(g, x0, y + 30, gp.test * sc, 22, C.teal, C.teal, 3));
      els.push(TX(g, x0 + gp.test * sc - 8, y + 46, "test " + gp.test + "%", 12, C.bg, 700, "end"));
    });
    els.push(TX(g, 40, 440, "Test uses unseen text and masked-regulation utterances - valence drops 77.9 -> 61.6.", 14, C.sub));
    els.push(TX(g, 40, 468, "Arousal beating valence with acoustics only is a known phenomenon.", 14, C.sub));
    return function (t) { stagger(els, t); };
  });

  // ---- Scene 6: headline ----
  step("A shared benchmark beats any single clever model.",
       "Sources: paper §5 (conclusion)", function (g) {
    var els = [];
    var cards = [
      { x: 40, big: "4", lab1: "realistic tasks", lab2: "spontaneous / broadcast / enacted / clinical", col: C.teal },
      { x: 335, big: "6,373", lab1: "shared features", lab2: "openSMILE, one set for every team", col: C.blue },
      { x: 630, big: "1", lab1: "baseline recipe", lab2: "linear SVM, reproducible end-to-end", col: C.purple }
    ];
    cards.forEach(function (cd) {
      var grp = [];
      grp.push(box(g, cd.x, 130, 270, 170, cd.col));
      grp.push(TX(g, cd.x + 135, 200, cd.big, 44, cd.col, 800, "middle"));
      grp.push(TX(g, cd.x + 135, 236, cd.lab1, 15, C.ink, 700, "middle"));
      grp.push(TX(g, cd.x + 135, 264, cd.lab2, 11, C.sub, 400, "middle"));
      els.push(grp);
    });
    els.push(box(g, 40, 340, 860, 60, C.gold, "#241f0d", 8));
    els.push(TX(g, 470, 377, "Shared corpora + honest baselines made paralinguistics measurable - and its difficulty obvious.", 15, C.gold, 700, "middle"));
    els.push(TX(g, 40, 444, "Baselines still standing in 2013: 83.3% UAAUC, 80.8% conflict, 40.9% emotion, 67.1% diagnosis.", 14, C.sub));
    var flat = [];
    els.forEach(function (e) { if (Array.isArray(e)) flat = flat.concat(e); else flat.push(e); });
    return function (t) { stagger(flat, t); };
  });

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    var svg = S("svg", {
      viewBox: "0 0 960 540", width: "100%", role: "img",
      "aria-label": "COMPARE 2013 in six scenes"
    });
    el.appendChild(svg);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "COMPARE 2013: four paralinguistics tasks, one fair test", 22, C.ink, 800);
    var sub = TX(svg, 40, 84, "Laughter, conflict, emotion, autism - with shared features and honest baselines", 15, C.sub);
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