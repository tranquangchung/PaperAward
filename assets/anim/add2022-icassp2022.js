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

  // ---- Scene 1: the three real-world gaps ----
  step("ASVspoof tested clean synthetic speech. The real world has three harder flavors.",
       "Sources: paper §1–2, ICASSP 2022", function (g) {
    var els = [];
    var gaps = [
      { x: 40, col: C.teal, h: "Low-quality (LF)", l1: "Fake speech buried in", l2: "real background noise", l3: "ASVspoof fakes are clean" },
      { x: 340, col: C.blue, h: "Partial fake (PF)", l1: "Fake segments spliced into", l2: "genuine utterances", l3: "only part of audio is fake" },
      { x: 640, col: C.purple, h: "Novel synthesis", l1: "Generators the detector", l2: "has never seen before", l3: "an arms race, not a test" }
    ];
    gaps.forEach(function (p) {
      var b = box(g, p.x, 118, 280, 170, p.col);
      els.push(b, TX(g, p.x + 18, 150, p.h, 17, p.col, 700),
        TX(g, p.x + 18, 186, p.l1, 13.5, C.sub), TX(g, p.x + 18, 208, p.l2, 13.5, C.sub),
        TX(g, p.x + 18, 244, p.l3, 12.5, C.dim));
    });
    var gb = box(g, 40, 320, 880, 90, C.gold);
    els.push(gb,
      TX(g, 480, 356, "ADD 2022: benchmark the gaps — and turn detection into a game", 18, C.gold, 700, "middle"),
      TX(g, 480, 386, "120+ teams, 15 countries, three tracks, four tasks, one shared dataset family", 14, C.sub, 400, "middle"));
    els.forEach(function (e) { fade(e, 0); });
    return function (t) {
      var n = els.length || 1;
      els.forEach(function (e, i) {
        var a = i * 0.55 / n;
        fade(e, seg(t, a, a + 0.3));
      });
    };
  });

  // ---- Scene 2: three tracks, four tasks ----
  step("Track 1 and 2 detect fakes; Track 3 pits generators against detectors in two rounds.",
       "Sources: paper §2, Fig. design of tracks", function (g) {
    var els = [];
    var t1 = box(g, 40, 120, 250, 230, C.teal);
    var t2 = box(g, 315, 120, 250, 230, C.blue);
    var t3 = box(g, 590, 120, 330, 230, C.purple);
    els.push(t1, t2, t3,
      TX(g, 165, 152, "Track 1 · LF", 17, C.teal, 700, "middle"),
      TX(g, 440, 152, "Track 2 · PF", 17, C.blue, 700, "middle"),
      TX(g, 755, 152, "Track 3 · FG game", 17, C.purple, 700, "middle"),
      TX(g, 165, 184, "detect noisy fakes", 13, C.sub, 400, "middle"),
      TX(g, 165, 206, "EER on 109,199 test utts", 12.5, C.dim, 400, "middle"),
      TX(g, 440, 184, "detect spliced fakes", 13, C.sub, 400, "middle"),
      TX(g, 440, 206, "EER on 100,625 test utts", 12.5, C.dim, 400, "middle"));
    var g1 = box(g, 610, 176, 135, 70, C.purple);
    var g2 = box(g, 765, 176, 135, 70, C.purple);
    els.push(g1, g2,
      TX(g, 677, 204, "FG-G", 15, C.purple, 700, "middle"),
      TX(g, 677, 226, "generate attacks", 12, C.sub, 400, "middle"),
      TX(g, 832, 204, "FG-D", 15, C.purple, 700, "middle"),
      TX(g, 832, 226, "detect them", 12, C.sub, 400, "middle"));
    var r1 = TX(g, 832, 278, "R1: organizer fakes", 12.5, C.slate, 400, "middle");
    var r2 = TX(g, 832, 300, "R2: + crowd attacks", 12.5, C.gold, 700, "middle");
    var ln = arrowLine(g, 745, 211, 763, 211, C.dim);
    var game = TX(g, 480, 380, "attackers learn from detector scores,", 13.5, C.sub, 400, "middle");
    var game2 = TX(g, 480, 402, "then detectors are retrained on the new fakes", 13.5, C.sub, 400, "middle");
    els.push(r1, r2, ln, game, game2);
    els.forEach(function (e) { fade(e, 0); });
    return function (t) {
      var n = els.length || 1;
      els.forEach(function (e, i) {
        var a = i * 0.55 / n;
        fade(e, seg(t, a, a + 0.3));
      });
      reveal(ln, seg(t, 0.55, 0.8));
    };
  });

  // ---- Scene 3: AISHELL-3, speaker-disjoint splits ----
  step("All fakes come from 40 male + 40 female AISHELL-3 speakers; speakers never cross splits.",
       "Sources: paper Tables 1–2", function (g) {
    var els = [];
    els.push(TX(g, 40, 118, "Train set (genuine vs fake utterances)", 15, C.ink, 700));
    var bG = box(g, 40, 132, 44, 26, C.teal, "#123a30");
    var bF = box(g, 40, 168, 352, 26, C.red, "#3a1520");
    els.push(bG, bF,
      TX(g, 96, 150, "3,012 genuine", 13.5, C.teal, 700),
      TX(g, 404, 186, "24,072 fake", 13.5, C.red, 700));
    els.push(TX(g, 460, 150, "24k fakes from ~8 TTS/VC", 12.5, C.dim),
      TX(g, 460, 172, "systems — wide generator mix", 12.5, C.dim));
    var rows = [
      { y: 230, n: "Dev (baseline tuning)", g: "2,307", f: "26,017" },
      { y: 268, n: "Adapt T1 (LF)", g: "300", f: "700" },
      { y: 306, n: "Adapt T2 (PF)", g: "0", f: "1,052" },
      { y: 344, n: "Adapt T3.2 (FG-D)", g: "0", f: "893" }
    ];
    rows.forEach(function (r) {
      els.push(TX(g, 40, r.y, r.n, 13.5, C.sub),
        TX(g, 330, r.y, r.g, 13.5, C.teal, 700),
        TX(g, 430, r.y, r.f, 13.5, C.red, 700));
    });
    els.push(TX(g, 330, 216, "genuine", 11.5, C.dim, 400, "start"),
      TX(g, 430, 216, "fake", 11.5, C.dim, 400, "start"));
    var tb = box(g, 560, 226, 360, 150, C.gold);
    els.push(tb,
      TX(g, 740, 258, "Held-out test sets", 15, C.gold, 700, "middle"),
      TX(g, 740, 288, "T1: 109,199 utts · T2: 100,625 utts", 13, C.sub, 400, "middle"),
      TX(g, 740, 312, "T3.2 R1: 112,861 · R2: 126,861", 13, C.sub, 400, "middle"),
      TX(g, 740, 344, "labels revealed only at scoring", 12.5, C.dim, 400, "middle"));
    els.push(TX(g, 480, 416, "speaker-disjoint: a detector cannot memorize voices from train and meet them in test", 14, C.slate, 400, "middle"));
    els.forEach(function (e) { fade(e, 0); });
    return function (t) {
      var n = els.length || 1;
      els.forEach(function (e, i) {
        var a = i * 0.55 / n;
        fade(e, seg(t, a, a + 0.3));
      });
    };
  });

  // ---- Scene 4: three pre-registered metrics ----
  step("EER for detection, WEER to rank the game, DSR to score attacks — fixed before submissions.",
       "Sources: paper eqs. (1)–(4)", function (g) {
    var els = [];
    // EER card
    var e1 = box(g, 40, 118, 280, 250, C.teal);
    els.push(e1, TX(g, 180, 148, "EER (Tracks 1–2)", 16, C.teal, 700, "middle"));
    var pfa = S("path", { d: "M70 200 C130 220 160 330 290 330", stroke: C.red, "stroke-width": 2.5, fill: "none" }, g);
    var pm = S("path", { d: "M70 330 C130 330 160 220 290 200", stroke: C.teal, "stroke-width": 2.5, fill: "none" }, g);
    els.push(pfa, pm,
      TX(g, 78, 196, "Pfa", 12, C.red, 700), TX(g, 78, 348, "Pmiss", 12, C.teal, 700),
      TX(g, 180, 386, "θ where Pfa = Pmiss", 13, C.sub, 400, "middle"));
    // WEER card
    var e2 = box(g, 340, 118, 280, 250, C.gold);
    els.push(e2, TX(g, 480, 148, "WEER (Track 3.2)", 16, C.gold, 700, "middle"),
      TX(g, 480, 200, "0.4 × EER_R1", 17, C.slate, 700, "middle"),
      TX(g, 480, 228, "+", 15, C.dim, 400, "middle"),
      TX(g, 480, 256, "0.6 × EER_R2", 17, C.gold, 700, "middle"),
      TX(g, 480, 300, "round 2 (crowd attacks)", 13, C.sub, 400, "middle"),
      TX(g, 480, 322, "gets the larger weight", 13, C.sub, 400, "middle"));
    // DSR card
    var e3 = box(g, 640, 118, 280, 250, C.purple);
    els.push(e3, TX(g, 780, 148, "DSR (Track 3.1)", 16, C.purple, 700, "middle"),
      TX(g, 780, 204, "W / (A × N)", 19, C.ink, 700, "middle"),
      TX(g, 660, 240, "W = wrong detections", 13, C.sub),
      TX(g, 660, 264, "A = evaluation samples", 13, C.sub),
      TX(g, 660, 288, "N = 6 baseline detectors", 13, C.sub),
      TX(g, 780, 330, "anti-cheat: intelligibility", 12.5, C.dim, 400, "middle"),
      TX(g, 780, 350, "+ similarity checks", 12.5, C.dim, 400, "middle"));
    els.push(TX(g, 480, 408, "each attack judged by ALL detectors at their own EER thresholds", 13.5, C.slate, 400, "middle"));
    els.forEach(function (e) { fade(e, 0); });
    return function (t) {
      var n = els.length || 1;
      els.forEach(function (e, i) {
        var a = i * 0.55 / n;
        fade(e, seg(t, a, a + 0.3));
      });
    };
  });

  // ---- Scene 5: the scoreboard ----
  step("Averages hide the story: best-in-track beats every baseline, but crowd attacks double the error.",
       "Sources: paper Tables 4–7", function (g) {
    var els = [];
    var panels = [
      { x: 40, h: "Track 1 · LF", col: C.teal, rows: [["A01 best", "21.7", C.teal], ["S02 baseline", "24.1", C.slate], ["avg", "31.7", C.dim]] },
      { x: 275, h: "Track 2 · PF", col: C.blue, rows: [["B01 best", "4.8", C.teal], ["S01 baseline", "45.8", C.slate], ["avg", "37.9", C.dim]] },
      { x: 510, h: "Track 3.2 · FG-D EER", col: C.gold, rows: [["R1 avg", "20.7", C.teal], ["R2 avg", "43.1", C.gold], ["best WEER", "10.1", C.teal]] },
      { x: 745, h: "Track 3.1 · DSR", col: C.purple, rows: [["C10 best", "93.8", C.gold], ["avg", "56.1", C.dim], ["teams", "14", C.sub]] }
    ];
    panels.forEach(function (p) {
      els.push(TX(g, p.x + 95, 130, p.h, 14.5, p.col, 700, "middle"));
      p.rows.forEach(function (r, i) {
        els.push(TX(g, p.x, 168 + i * 34, r[0], 12.5, C.sub),
          TX(g, p.x + 205, 168 + i * 34, r[1], 14, r[2], 700, "end"));
      });
    });
    els.push(TX(g, 40, 268, "EER % (lower better) · DSR % (higher better)", 11.5, C.dim));
    var notes = [
      box(g, 40, 300, 420, 108, C.line),
      TX(g, 58, 328, "Only 3 of 42 teams beat baseline S02 (track 1)", 13, C.sub),
      TX(g, 58, 352, "21 of 27 teams beat baseline S01 (track 2)", 13, C.sub),
      TX(g, 58, 376, "adaptation data helps LF, hurts PF baselines", 13, C.gold),
      box(g, 500, 300, 420, 108, C.line),
      TX(g, 518, 328, "Crowd attacks (R2) nearly double mean EER:", 13, C.sub),
      TX(g, 518, 352, "20.7% → 43.1% — detectors overfit R1 fakes", 13, C.red),
      TX(g, 518, 376, "100.0% rows = teams that skipped a round", 12, C.dim)
    ];
    els = els.concat(notes);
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
  step("One model cannot serve all fake scenarios — generalization stays open.",
       "Sources: paper §6 conclusion", function (g) {
    var els = [];
    var b1 = box(g, 40, 130, 280, 130, C.teal);
    var b2 = box(g, 340, 130, 280, 130, C.blue);
    var b3 = box(g, 640, 130, 280, 130, C.purple);
    els.push(b1, b2, b3,
      TX(g, 180, 170, "31.7 / 37.9%", 24, C.teal, 800, "middle"),
      TX(g, 180, 200, "mean EER, tracks 1 / 2", 13, C.sub, 400, "middle"),
      TX(g, 480, 170, "93.8%", 24, C.gold, 800, "middle"),
      TX(g, 480, 200, "best attack DSR", 13, C.sub, 400, "middle"),
      TX(g, 780, 170, "20.7 → 43.1", 22, C.red, 800, "middle"),
      TX(g, 780, 200, "mean EER R1 → R2", 13, C.sub, 400, "middle"));
    var gb = box(g, 40, 300, 880, 110, C.gold);
    els.push(gb,
      TX(g, 480, 340, "Average detectors are far from solved, and the game keeps moving", 17, C.gold, 700, "middle"),
      TX(g, 480, 372, "open problems: generalization across scenarios · metric reasonableness", 14, C.sub, 400, "middle"));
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
      "aria-label": "ADD 2022 challenge in six scenes"
    });
    el.appendChild(svg);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "ADD 2022 (ICASSP): the first Audio Deep Synthesis Detection Challenge", 22, C.ink, 800);
    var sub = TX(svg, 40, 84, "A three-track benchmark where attackers write the test set — and detectors still trail them", 15, C.sub);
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