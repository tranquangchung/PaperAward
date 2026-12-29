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

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    var svg = S("svg", {
      viewBox: "0 0 960 540", width: "100%", role: "img",
      style: "background:" + C.bg + ";border-radius:12px;display:block"
    });
    el.appendChild(svg);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Degottex et al. 2014 (ICASSP): COVAREP, a shared voice-analysis repo", 22, C.ink, 800);
    TX(svg, 40, 84, "Five labs donate their original pitch, glottal-source and envelope algorithms to one open repository", 15, C.sub);
    var scenes = STEPS.map(function (st) {
      var g = S("g", { opacity: 0 }, svg);
      var built = st.build(g);
      return { g: g, st: st, upd: built && built.update };
    });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", 13, C.sub);

    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    ctl.innerHTML =
      '<button class="pwa-b" data-a="prev" aria-label="Previous step">◀</button>' +
      '<button class="pwa-b" data-a="play" aria-label="Play or pause">⏸</button>' +
      '<button class="pwa-b" data-a="next" aria-label="Next step">▶</button>' +
      '<span class="pwa-cap"></span><span class="pwa-ind"></span>';
    el.appendChild(ctl);
    if (!document.getElementById("pwa-anim-css")) {
      var css = document.createElement("style");
      css.id = "pwa-anim-css";
      css.textContent =
        ".pwa-ctl{display:flex;align-items:center;gap:8px;margin-top:8px;font:13px/1.4 inherit;color:#9aa8b6}" +
        ".pwa-b{background:#141b23;border:1px solid #27313d;color:#eef3f8;border-radius:6px;padding:4px 10px;cursor:pointer;font-size:13px}" +
        ".pwa-b:hover{border-color:#2dd4a7}" +
        ".pwa-cap{flex:1;min-width:0}" +
        ".pwa-ind{color:#66737f;white-space:nowrap}";
      document.head.appendChild(css);
    }
    var bPrev = ctl.querySelector('[data-a="prev"]');
    var bPlay = ctl.querySelector('[data-a="play"]');
    var bNext = ctl.querySelector('[data-a="next"]');
    var capTx = ctl.querySelector(".pwa-cap");
    var indTx = ctl.querySelector(".pwa-ind");

    var idx = 0, playing = true, t0 = null, raf = null;
    var q = new URLSearchParams(location.search);
    var qstep = parseInt(q.get("step"), 10);
    if (!isNaN(qstep)) { idx = clamp(qstep - 1, 0, scenes.length - 1); playing = false; }
    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) playing = false;

    function render() {
      scenes.forEach(function (sc, i) {
        sc.g.setAttribute("opacity", i === idx ? 1 : 0);
      });
      var st = scenes[idx].st;
      capTx.textContent = st.caption;
      indTx.textContent = (idx + 1) + " / " + scenes.length;
      footerTx.textContent = st.footer;
      bPlay.textContent = playing ? "⏸" : "▶";
    }
    function tick(ts) {
      if (t0 == null) t0 = ts;
      var t = ((ts - t0) / (DUR + HOLD)) % 1;
      var sc = scenes[idx];
      if (sc.upd) sc.upd(clamp(t * (DUR + HOLD) / DUR, 0, 1));
      if (playing && !reduced) raf = requestAnimationFrame(tick);
    }
    function play() {
      playing = true; t0 = null;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(tick);
      render();
    }
    function goto(i) {
      idx = clamp(i, 0, scenes.length - 1);
      t0 = null;
      cancelAnimationFrame(raf);
      var sc = scenes[idx];
      if (sc.upd) sc.upd(1);
      render();
      if (playing) raf = requestAnimationFrame(tick);
    }
    bPrev.addEventListener("click", function () { goto(idx - 1); });
    bNext.addEventListener("click", function () { goto(idx + 1); });
    bPlay.addEventListener("click", function () {
      if (playing) { playing = false; cancelAnimationFrame(raf); render(); }
      else play();
    });
    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      el.innerHTML = "";
      el._pwaDestroy = null;
    };
    render();
    if (scenes[idx].upd) scenes[idx].upd(playing ? 0 : 1);
    if (playing) raf = requestAnimationFrame(tick);
    else render();
  }

  // Scene 1: the problem — complex methods can't be faithfully reimplemented
  step(
    "The problem: complex speech methods are hard to reimplement faithfully from papers, so published comparisons drift apart.",
    "Existing toolboxes mostly serve one lab's own work; complex algorithms from other groups stay fragile and under-exploited.",
    function (g) {
      var left = box(g, 50, 112, 420, 180, C.red, "#1a1216");
      var lt = TX(g, 70, 142, "Reimplement from the paper", 16, C.ink, 700);
      var l1 = TX(g, 70, 172, "methods are large blocks of code", 13, C.sub);
      var l2 = TX(g, 70, 198, "settings & extensions only sketched", 13, C.sub);
      var l3 = TX(g, 70, 224, "✗ reconstructions behave differently", 13, C.red, 600);
      var l4 = TX(g, 70, 250, "✗ published results not comparable", 13, C.red, 600);
      var right = box(g, 490, 112, 420, 180, C.orange, "#1a1610");
      var rt = TX(g, 510, 142, "Existing toolboxes", 16, C.ink, 700);
      var r1 = TX(g, 510, 172, "VOICEBOX, SPTK, openSMILE, Kaldi…", 13, C.sub);
      var r2 = TX(g, 510, 198, "mostly one laboratory's own work", 13, C.sub);
      var r3 = TX(g, 510, 224, "✗ others' complex methods stay fragile", 13, C.orange, 600);
      var r4 = TX(g, 510, 250, "✗ promising ideas get discarded", 13, C.orange, 600);
      var fix = box(g, 140, 320, 680, 140, C.gold, "#171408");
      var ft = TX(g, 480, 352, "COVAREP's answer", 17, C.gold, 800, "middle");
      var f1 = TX(g, 480, 382, "every lab publishes its own original implementation", 14, C.ink, 600, "middle");
      var f2 = TX(g, 480, 408, "one de facto version per algorithm, open to inspection", 13, C.sub, 400, "middle");
      var f3 = TX(g, 480, 432, "discuss, comment, fix — through issues on GitHub", 13, C.sub, 400, "middle");
      var els = [left, lt, l1, l2, l3, l4, right, rt, r1, r2, r3, r4, fix, ft, f1, f2, f3];
      els.forEach(function (e) { fade(e, 0); });
      return {
        update: function (t) {
          var a = seg(t, 0.05, 0.3), b = seg(t, 0.2, 0.45), c = seg(t, 0.55, 0.85);
          fade(left, a); [lt, l1, l2, l3, l4].forEach(function (e) { fade(e, a); });
          fade(right, b); [rt, r1, r2, r3, r4].forEach(function (e) { fade(e, b); });
          fade(fix, c); [ft, f1, f2, f3].forEach(function (e) { fade(e, c); });
        }
      };
    }
  );

  // Scene 2: five labs, one repository
  step(
    "The repository: five labs donate their published algorithms to one GitHub project — each keeps its own open license.",
    "Gate: only published work from well-known conferences and journals. Matlab code, encouraged to stay Octave-compatible.",
    function (g) {
      var labs = ["Univ. of Crete", "Trinity College Dublin", "Univ. of Mons", "Aalto University", "USC Inst. for Creative Tech."];
      var lx = [70, 250, 430, 610, 770];
      var labEls = [], arrowEls = [];
      labs.forEach(function (nm, i) {
        var b = box(g, lx[i], 112, 150, 56, C.blue, "#101822");
        var t1 = TX(g, lx[i] + 75, 136, nm.split(" ").slice(0, 2).join(" "), 12, C.ink, 600, "middle");
        var t2 = TX(g, lx[i] + 75, 154, nm.split(" ").slice(2).join(" ") || " ", 11, C.sub, 400, "middle");
        labEls.push(b, t1, t2);
      });
      var repo = box(g, 250, 230, 460, 90, C.teal, "#0f1a17");
      var repoT = TX(g, 480, 268, "COVAREP repository (GitHub)", 18, C.teal, 800, "middle");
      var repoS = TX(g, 480, 296, "one de facto version per algorithm", 13, C.ink, 400, "middle");
      var ar = [];
      for (var i = 0; i < 5; i++) {
        var midx = lx[i] + 75;
        ar.push(arrowLine(g, midx, 168, 480 + (i - 2) * 60, 230, C.dim));
      }
      var pol = box(g, 160, 356, 640, 110, C.line, "#141b23");
      var p0 = TX(g, 180, 382, "Rules of the house", 14, C.gold, 700);
      var p1 = TX(g, 180, 406, "• per-method licenses (GPL/LGPL, Apache-compatible) — no single IP policy needed", 12.5, C.sub);
      var p2 = TX(g, 180, 428, "• published & peer-reviewed only   • coding convention   • issues welcome", 12.5, C.sub);
      var els = labEls.concat([repo, repoT, repoS, pol, p0, p1, p2]);
      els.forEach(function (e) { fade(e, 0); });
      ar.forEach(function (ln) { reveal(ln, 0); });
      return {
        update: function (t) {
          labEls.forEach(function (e, k) {
            fade(e, seg(t, 0.04 + Math.floor(k / 3) * 0.05, 0.2 + Math.floor(k / 3) * 0.05));
          });
          var arE = seg(t, 0.25, 0.45);
          ar.forEach(function (ln) { reveal(ln, arE); });
          var rp = seg(t, 0.45, 0.65);
          [repo, repoT, repoS].forEach(function (e) { fade(e, rp); });
          var pp = seg(t, 0.65, 0.9);
          [pol, p0, p1, p2].forEach(function (e) { fade(e, pp); });
        }
      };
    }
  );

  // Scene 3: the workflow (Fig. 1) — sync front-end feeds every analysis
  step(
    "What's inside: a synchronisation front-end (pitch, polarity, GCIs) feeds every downstream analysis.",
    "SRH pitch · polarity via LP-residual skewness · SEDREAMS GCIs — then envelope, sinusoidal, glottal, phase methods.",
    function (g) {
      function mod(x, y, w, h, label, sub) {
        var b = box(g, x, y, w, h, C.line, "#141b23");
        var t = TX(g, x + w / 2, sub ? y + 19 : y + h / 2 + 4, label, 12.5, C.ink, 600, "middle");
        var s = sub ? TX(g, x + w / 2, y + 36, sub, 11, C.sub, 400, "middle") : null;
        return { b: b, t: t, s: s };
      }
      var speech = mod(60, 120, 150, 44, "Speech signal");
      var pitch = mod(300, 120, 160, 44, "Pitch tracking", "SRH");
      var pol = mod(300, 200, 160, 44, "Polarity detection");
      var gci = mod(300, 280, 160, 44, "GCI estimation", "SEDREAMS");
      var env = mod(560, 120, 180, 44, "Spectral envelope", "True Envelope / DAP");
      var form = mod(780, 120, 150, 44, "Formant tracking");
      var sinu = mod(560, 200, 180, 44, "Sinusoidal modelling", "SM · HM · aHM");
      var gf = mod(560, 280, 180, 44, "Glottal flow est.", "IAIF · CCD");
      var gfp = mod(780, 272, 150, 60, "Glottal flow", "parameters");
      var phase = mod(560, 360, 180, 44, "Phase-based repr.", "RPS · PD · CGD");
      var a1 = arrowLine(g, 210, 138, 300, 138, C.dim);
      var a2 = arrowLine(g, 210, 152, 300, 218, C.dim);
      var a3 = arrowLine(g, 380, 244, 380, 280, C.dim);
      var a4 = arrowLine(g, 460, 142, 560, 142, C.dim);
      var a5 = arrowLine(g, 460, 222, 560, 222, C.dim);
      var a6 = arrowLine(g, 460, 302, 560, 302, C.dim);
      var a7 = arrowLine(g, 740, 142, 780, 142, C.dim);
      var a8 = arrowLine(g, 740, 302, 780, 302, C.dim);
      var note = TX(g, 480, 452, "the sync layer — pitch · polarity · GCIs — feeds every analysis", 14, C.gold, 600, "middle");
      var mods = [speech, pitch, pol, gci, env, form, sinu, gf, gfp, phase];
      var allEls = [];
      mods.forEach(function (m) { allEls.push(m.b, m.t); if (m.s) allEls.push(m.s); });
      allEls.push(note);
      allEls.forEach(function (e) { fade(e, 0); });
      var ars = [a1, a2, a3, a4, a5, a6, a7, a8];
      ars.forEach(function (ln) { reveal(ln, 0); });
      function show(m, e) { fade(m.b, e); fade(m.t, e); if (m.s) fade(m.s, e); }
      return {
        update: function (t) {
          show(speech, seg(t, 0.02, 0.12));
          reveal(a1, seg(t, 0.1, 0.2)); reveal(a2, seg(t, 0.14, 0.24));
          show(pitch, seg(t, 0.16, 0.28)); show(pol, seg(t, 0.2, 0.32));
          reveal(a3, seg(t, 0.3, 0.38)); show(gci, seg(t, 0.34, 0.46));
          var e1 = seg(t, 0.45, 0.6);
          reveal(a4, e1); reveal(a5, seg(t, 0.5, 0.65)); reveal(a6, seg(t, 0.55, 0.7));
          show(env, e1); show(sinu, seg(t, 0.5, 0.65)); show(gf, seg(t, 0.55, 0.7)); show(phase, seg(t, 0.6, 0.75));
          reveal(a7, seg(t, 0.68, 0.78)); reveal(a8, seg(t, 0.72, 0.82));
          show(form, seg(t, 0.72, 0.84)); show(gfp, seg(t, 0.76, 0.88));
          fade(note, seg(t, 0.85, 0.98));
        }
      };
    }
  );

  // Scene 4: glottal analysis — flow derivative, GCIs, voice-quality parameters
  step(
    "Glottal analysis: source–filter separation yields the flow derivative — and voice-quality parameters.",
    "IAIF (GCI-synchronous or async) and CCD estimate the flow; NAQ, QOQ, PSP, H1–H2, peakSlope, MDQ, Rd and a creak detector follow.",
    function (g) {
      var wfT = TX(g, 60, 128, "glottal-flow derivative + GCIs", 14, C.ink, 700);
      var pts = [];
      var spikes = [];
      for (var i = 0; i < 8; i++) {
        var x = 80 + i * 45;
        spikes.push(x);
        pts.push((x - 22) + ",210");
        pts.push((x - 8) + ",202");
        pts.push(x + ",262");
        pts.push((x + 8) + ",204");
        pts.push((x + 22) + ",212");
      }
      var wf = S("polyline", {
        points: pts.join(" "), fill: "none", stroke: C.teal,
        "stroke-width": 2, "stroke-linejoin": "round"
      }, g);
      var circles = [];
      spikes.forEach(function (x) {
        circles.push(S("circle", { cx: x, cy: 278, r: 4.5, fill: "none", stroke: C.red, "stroke-width": 1.8 }, g));
      });
      var gcT = TX(g, 80, 306, "SEDREAMS GCIs (circles)", 11.5, C.red, 600);
      var iaif = box(g, 480, 128, 190, 130, C.blue, "#101822");
      var iaifT = TX(g, 575, 154, "IAIF", 15, C.blue, 800, "middle");
      var iaif1 = TX(g, 500, 180, "iterate low/high-order LP", 12, C.sub);
      var iaif2 = TX(g, 500, 200, "+ inverse filters", 12, C.sub);
      var iaif3 = TX(g, 500, 220, "GCI-synchronous or async", 12, C.sub);
      var iaif4 = TX(g, 500, 242, "→ flow + VT filter", 12, C.ink, 600);
      var chips = [];
      var names = ["peakSlope  ← #1", "MDQ", "NAQ", "QOQ", "Rd + confidence", "creaky-voice posterior"];
      for (var k = 0; k < names.length; k++) {
        var cy = 120 + k * 36;
        var first = k === 0;
        var cb = box(g, 710, cy, 200, 30, first ? C.gold : C.line, first ? "#1c1607" : "#141b23");
        var ct = TX(g, 726, cy + 20, names[k], 12.5, first ? C.gold : C.ink, first ? 700 : 500);
        chips.push({ b: cb, t: ct });
      }
      var gold = box(g, 140, 348, 680, 108, C.gold, "#171408");
      var g0 = TX(g, 480, 378, "Why this matters for emotion", 15, C.gold, 800, "middle");
      var g1 = TX(g, 480, 404, "peakSlope is the most discriminative feature (Fig. 3)", 13, C.ink, 600, "middle");
      var g2 = TX(g, 480, 428, "6 of the top 10 features are glottal-source / voice-quality", 13, C.sub, 400, "middle");
      var top = [wfT, iaif, iaifT, iaif1, iaif2, iaif3, iaif4];
      top.forEach(function (e) { fade(e, 0); });
      fade(wf, 0);
      circles.forEach(function (c) { fade(c, 0); });
      fade(gcT, 0);
      chips.forEach(function (c) { fade(c.b, 0); fade(c.t, 0); });
      [gold, g0, g1, g2].forEach(function (e) { fade(e, 0); });
      return {
        update: function (t) {
          var a = seg(t, 0.05, 0.4);
          [wfT, iaif, iaifT, iaif1, iaif2, iaif3, iaif4].forEach(function (e) { fade(e, seg(t, 0.05, 0.25)); });
          fade(wf, a);
          circles.forEach(function (c, ci) { fade(c, seg(t, 0.3 + ci * 0.02, 0.4 + ci * 0.02)); });
          fade(gcT, seg(t, 0.45, 0.6));
          chips.forEach(function (c, ci) {
            var e = seg(t, 0.5 + ci * 0.05, 0.62 + ci * 0.05);
            fade(c.b, e); fade(c.t, e);
          });
          var gd = seg(t, 0.8, 0.95);
          [gold, g0, g1, g2].forEach(function (e) { fade(e, gd); });
        }
      };
    }
  );

  // Scene 5: emotion experiment — binary per-class bars and 3-class result
  step(
    "Emotion test on acted Berlin speech: glottal-source features win the 3-level activation task.",
    "10 professional actors · 7 emotions · leave-one-speaker-out · RBF SVM · COVAREP v1.1.0 features vs 12-MFCC baseline.",
    function (g) {
      var ttl = TX(g, 60, 148, "Binary task: per-class error (%)", 14, C.ink, 700);
      var base = 420;
      var bars = [];
      function bar(x, pct, color, name) {
        var hmax = pct * 2.4;
        var r = S("rect", { x: x, y: base, width: 46, height: 0, fill: color, rx: 3 }, g);
        var lab = TX(g, x + 23, base - hmax - 8, String(pct), 13, C.ink, 700, "middle");
        var nm = TX(g, x + 23, base + 20, name, 11.5, C.sub, 400, "middle");
        bars.push({ r: r, lab: lab, nm: nm, hmax: hmax });
      }
      var gA = TX(g, 155, base + 42, "MFCCs", 12.5, C.blue, 600, "middle");
      var gB = TX(g, 309, base + 42, "glottal/VQ", 12.5, C.teal, 600, "middle");
      bar(96, 48, C.blue, "neutral");
      bar(168, 82, C.blue, "emotion");
      bar(250, 82, C.teal, "neutral");
      bar(322, 73, C.teal, "emotion");
      var an1 = TX(g, 60, 172, "MFCCs: biased (82% vs 48%)", 12.5, C.red, 600);
      var an2 = TX(g, 60, 192, "balancing doesn't fix it", 12, C.sub);
      var axis = S("line", { x1: 70, y1: base, x2: 396, y2: base, stroke: C.dim, "stroke-width": 1.5 }, g);
      var card1 = box(g, 470, 150, 440, 92, C.gold, "#171408");
      var c1a = TX(g, 490, 178, "3-class activation: passive · neutral · active", 13, C.ink, 600);
      var c1b = TX(g, 490, 204, "glottal/VQ → lowest mean error: 26%", 13, C.gold, 700);
      var c1c = TX(g, 490, 228, "adding spectral features did not help", 12, C.sub);
      var card2 = box(g, 470, 262, 440, 76, C.line, "#141b23");
      var c2a = TX(g, 490, 290, "In both tasks: TE-MFCCs beat the MFCC baseline", 13, C.ink, 600);
      var c2b = TX(g, 490, 316, "smoothed cepstra (True Envelope) cut harmonic bias", 12, C.sub);
      var card3 = box(g, 470, 358, 440, 62, C.line, "#141b23");
      var c3a = TX(g, 490, 384, "Top 10: peakSlope, TE-MFCC1, Rdconf, QOQ, NAQ…", 13, C.ink, 600);
      var c3b = TX(g, 490, 406, "6 glottal + 4 TE-MFCC features dominate", 12, C.sub);
      var cards = [card1, c1a, c1b, c1c, card2, c2a, c2b, card3, c3a, c3b];
      cards.forEach(function (e) { fade(e, 0); });
      [ttl, gA, gB, an1, an2, axis].forEach(function (e) { fade(e, 0); });
      bars.forEach(function (b) { fade(b.lab, 0); fade(b.nm, 0); });
      return {
        update: function (t) {
          var hv = seg(t, 0.05, 0.4);
          [ttl, gA, gB, axis].forEach(function (e) { fade(e, Math.min(1, hv * 2)); });
          bars.forEach(function (b, i) {
            var e = seg(t, 0.08 + i * 0.07, 0.4 + i * 0.07);
            b.r.setAttribute("height", (b.hmax * e).toFixed(1));
            b.r.setAttribute("y", (base - b.hmax * e).toFixed(1));
            fade(b.lab, seg(t, 0.35 + i * 0.07, 0.5 + i * 0.07));
            fade(b.nm, Math.min(1, hv * 2));
          });
          [an1, an2].forEach(function (e) { fade(e, seg(t, 0.45, 0.6)); });
          var c1 = seg(t, 0.55, 0.7), c2 = seg(t, 0.7, 0.82), c3 = seg(t, 0.82, 0.94);
          [card1, c1a, c1b, c1c].forEach(function (e) { fade(e, c1); });
          [card2, c2a, c2b].forEach(function (e) { fade(e, c2); });
          [card3, c3a, c3b].forEach(function (e) { fade(e, c3); });
        }
      };
    }
  );

  // Scene 6: headline
  step(
    "Takeaway: shared, published code turns fragile voice analysis into reproducible community infrastructure.",
    "Five labs, one repository — and the first large-scale evidence that glottal-source features carry paralinguistic information.",
    function (g) {
      var head = TX(g, 480, 178, "The repository is the result", 26, C.ink, 800, "middle");
      var boxes = [];
      var titles = ["Reproducible", "Accessible", "Voice quality matters"];
      var lines = [
        ["one de facto version of each", "published algorithm → fair", "comparisons across labs"],
        ["SRH, SEDREAMS, IAIF, creak", "detection — open, correctable,", "Matlab + Octave"],
        ["glottal features win the", "activation task: 26% mean", "error, lowest of all sets"]
      ];
      for (var i = 0; i < 3; i++) {
        var x = 60 + i * 305;
        var b = box(g, x, 230, 270, 130, C.line, "#141b23", 8);
        var t = TX(g, x + 135, 262, titles[i], 15, i === 2 ? C.gold : C.teal, 700, "middle");
        var l1 = TX(g, x + 135, 292, lines[i][0], 12, C.sub, 400, "middle");
        var l2 = TX(g, x + 135, 312, lines[i][1], 12, C.sub, 400, "middle");
        var l3 = TX(g, x + 135, 332, lines[i][2], 12, C.sub, 400, "middle");
        boxes.push([b, t, l1, l2, l3]);
      }
      var gold = box(g, 160, 400, 640, 58, C.gold, "#171408", 8);
      var gt = TX(g, 480, 436, "open-source toolkits are science infrastructure — COVAREP since 2014", 15, C.gold, 700, "middle");
      [head].concat(boxes.reduce(function (a, b) { return a.concat(b); }, []), [gold, gt]).forEach(function (e) { fade(e, 0); });
      return {
        update: function (t) {
          fade(head, seg(t, 0.05, 0.25));
          boxes.forEach(function (els, i) {
            var e = seg(t, 0.25 + i * 0.15, 0.5 + i * 0.15);
            els.forEach(function (el) { fade(el, e); });
          });
          var gd = seg(t, 0.72, 0.9);
          [gold, gt].forEach(function (e) { fade(e, gd); });
        }
      };
    }
  );

  window.PaperAnim = { mount: mount };
})();
