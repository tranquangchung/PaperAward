/* PaperAward animation: amass-iccv2019 — AMASS: Archive of Motion Capture as Surface Shapes (ICCV 2019) */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  var C = {bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"};
  var DUR = 2600, HOLD = 500;
  var TITLE = "AMASS (ICCV 2019)";
  var SUBTITLE = "15 incompatible mocap datasets → one body: recover SMPL shape + pose from raw markers, two stages at a time";

  function S(tag, attrs, parent) {
    var el = document.createElementNS(NS, tag);
    for (var k in attrs) el.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(el);
    return el;
  }
  function TX(parent, x, y, str, o) {
    o = o || {};
    var el = S("text", {x: x, y: y, "font-size": o.fs || 16, "font-weight": o.w || 400, "text-anchor": o.anchor || "start", fill: o.fill || C.ink, "font-family": "ui-sans-serif, system-ui, sans-serif"}, parent);
    el.textContent = str;
    return el;
  }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function seg(t, a, b) { return clamp((t - a) / (b - a), 0, 1); }

  function chip(parent, x, y, w, h, str, col) {
    var gg = S("g", {}, parent);
    S("rect", {x: x, y: y, width: w, height: h, rx: h / 2, fill: "#1a2330", stroke: col || C.line, "stroke-width": 1}, gg);
    TX(gg, x + w / 2, y + h / 2 + 4, str, {fs: 12, anchor: "middle", fill: col || C.sub});
    return gg;
  }
  function hbar(parent, x, y, w, h, col) {
    S("rect", {x: x, y: y, width: w, height: h, rx: 4, fill: "#1a2330"}, parent);
    var f = S("rect", {x: x, y: y, width: 0, height: h, rx: 4, fill: col || C.teal}, parent);
    f._w = w;
    return f;
  }
  function arrow(parent, x1, y1, x2, y2, col) {
    return S("line", {x1: x1, y1: y1, x2: x2, y2: y2, stroke: col || C.dim, "stroke-width": 2, "marker-end": "url(#pwaArr)"}, parent);
  }
  function heading(parent, str) {
    TX(parent, 480, 118, str, {fs: 20, w: 700, fill: C.sub, anchor: "middle"});
  }
  function panel(parent, x, y, w, h, title, col) {
    var gg = S("g", {}, parent);
    S("rect", {x: x, y: y, width: w, height: h, rx: 12, fill: "#131a22", stroke: C.line, "stroke-width": 1}, gg);
    if (title) TX(gg, x + 14, y + 24, title, {fs: 15, w: 700, fill: col || C.teal});
    return gg;
  }
  function fade(el, t, a, b) { el.setAttribute("opacity", ease(seg(t, a, b))); }
  function stick(parent, x, y, h, col) {
    /* simple stick figure: head + torso + arms + legs, height h */
    var gg = S("g", {}, parent);
    var r = h * 0.1;
    S("circle", {cx: x, cy: y + r, r: r, fill: "none", stroke: col, "stroke-width": 2.2}, gg);
    var ny = y + 2 * r, hy = y + h * 0.55, fy = y + h;
    S("line", {x1: x, y1: ny, x2: x, y2: hy, stroke: col, "stroke-width": 2.2}, gg);
    var ay = ny + h * 0.08;
    S("line", {x1: x, y1: ay, x2: x - h * 0.18, y2: ay + h * 0.16, stroke: col, "stroke-width": 2.2}, gg);
    S("line", {x1: x, y1: ay, x2: x + h * 0.18, y2: ay + h * 0.16, stroke: col, "stroke-width": 2.2}, gg);
    S("line", {x1: x, y1: hy, x2: x - h * 0.13, y2: fy, stroke: col, "stroke-width": 2.2}, gg);
    S("line", {x1: x, y1: hy, x2: x + h * 0.13, y2: fy, stroke: col, "stroke-width": 2.2}, gg);
    return gg;
  }
  function markerField(parent, x, y, w, h, n, seed, col) {
    /* deterministic pseudo-random marker dots inside a box */
    var s = seed, dots = [];
    for (var i = 0; i < n; i++) {
      s = (s * 9301 + 49297) % 233280;
      var u = s / 233280;
      s = (s * 9301 + 49297) % 233280;
      var v = s / 233280;
      dots.push(S("circle", {cx: x + 8 + u * (w - 16), cy: y + 8 + v * (h - 16), r: 2.6, fill: col}, parent));
    }
    return dots;
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({caption: caption, footer: footer, build: build}); }

  var g, svg, capTx, indTx, footerTx, t0 = 0, stepIx = 0, current = null, playing = false, playBtn, style, raf;

  /* ---------- scene 1 — the problem: 15 datasets, 15 marker languages ---------- */
  function buildProblem(parent) {
    heading(parent, "Fifteen mocap labs, fifteen marker sets — no two skeletons speak the same language");
    var labs = [
      {n: "CMU suit — 41 markers", seed: 17, col: C.orange},
      {n: "optical rig B — 86 markers", seed: 41, col: C.blue},
      {n: "dense-scan suite — 82 markers", seed: 73, col: C.purple}
    ];
    var panels = [];
    labs.forEach(function (L, i) {
      var pl = panel(parent, 60, 148 + i * 112, 300, 96, null);
      TX(pl, 76, 168 + i * 112, L.n, {fs: 13, w: 700, fill: L.col});
      markerField(pl, 76, 178 + i * 112, 268, 54, 14, L.seed, L.col);
      panels.push(pl);
    });
    var arrows = S("g", {}, parent);
    [204, 316, 428].forEach(function (y) { arrow(arrows, 380, y, 470, 316, C.dim); });
    var pr = panel(parent, 490, 148, 410, 330, "the common language: SMPL", C.teal);
    var fig = stick(pr, 610, 190, 200, C.teal);
    TX(pr, 560, 430, "T(β, θ) — mesh + joints from one shape and one pose", {fs: 12, fill: C.sub});
    var cap = chip(parent, 130, 462, 700, 30, "AMASS: every marker stream is converted into SMPL shape + pose parameters — then datasets can be mixed", C.teal);
    return { update: function (t) {
      panels.forEach(function (pl, i) { fade(pl, t, 0.02 + i * 0.08, 0.14 + i * 0.08); });
      fade(arrows, t, 0.3, 0.45);
      fade(fig, t, 0.4, 0.6);
      fade(cap, t, 0.65, 0.85);
    } };
  }

  /* ---------- scene 2 — Stage I: fit the template on 12 frames ---------- */
  function buildStage1(parent) {
    heading(parent, "Stage I — fit the SMPL template to one subject using only 12 frames");
    var pl = panel(parent, 60, 148, 840, 140, "one motion, hundreds of frames — but Stage I reads just 12");
    var y = 230, X0 = 110, X1 = 860;
    S("line", {x1: X0, y1: y, x2: X1, y2: y, stroke: C.line, "stroke-width": 1.5}, pl);
    var dots = [], hot = [];
    for (var i = 0; i < 30; i++) {
      var x = X0 + i * (X1 - X0) / 29;
      if (i < 12) { hot.push(S("circle", {cx: x, cy: y, r: 5, fill: C.teal}, pl)); }
      else { dots.push(S("circle", {cx: x, cy: y, r: 3.5, fill: C.grey}, pl)); }
    }
    TX(pl, X0, 268, "12 frames → subject parameters", {fs: 12, fill: C.teal});
    TX(pl, X1, 268, "rest of the motion: ignored here", {fs: 12, anchor: "end", fill: C.dim});
    var p1 = panel(parent, 60, 304, 410, 174, "what Stage I recovers", C.orange);
    var items = [["β", "shape: height, body proportions"], ["τ", "soft-tissue offsets (markers move on skin)"], ["θ_f", "pose for each of the 12 frames"]];
    var rows = [];
    items.forEach(function (it, ri) {
      var gg = S("g", {}, p1);
      TX(gg, 78, 340 + ri * 34, it[0], {fs: 15, w: 700, fill: C.orange});
      TX(gg, 118, 340 + ri * 34, it[1], {fs: 13, fill: C.sub});
      rows.push(gg);
    });
    var p2 = panel(parent, 490, 304, 410, 174, "objective + annealing", C.blue);
    TX(p2, 508, 344, "E = Σ over 12 frames  ‖M − project(T(β,θ,τ))‖²", {fs: 13, fill: C.ink});
    var an = S("g", {}, p2);
    TX(an, 508, 380, "annealing:  β (shape)  →  τ (offsets)  →  θ (pose)", {fs: 13, fill: C.teal});
    TX(an, 508, 408, "coarse first, fine later — escapes bad local minima", {fs: 12, fill: C.dim});
    TX(an, 508, 436, "latent markers stand in for the 40+ unlabelled ones", {fs: 12, fill: C.dim});
    var cap = TX(parent, 480, 490, "12 frames are enough to identify the subject: shape is static, so a handful of poses pins it down", {fs: 14, anchor: "middle", fill: C.dim});
    return { update: function (t) {
      hot.forEach(function (d, i) { fade(d, t, 0.03 + i * 0.012, 0.1 + i * 0.012); });
      dots.forEach(function (d) { fade(d, t, 0.2, 0.35); });
      rows.forEach(function (r, i) { fade(r, t, 0.35 + i * 0.08, 0.45 + i * 0.08); });
      fade(an, t, 0.6, 0.75);
      fade(cap, t, 0.8, 0.95);
    } };
  }

  /* ---------- scene 3 — Stage II: all frames + dynamics prior + occlusion ---------- */
  function buildStage2(parent) {
    heading(parent, "Stage II — all frames at once, DMPL dynamics prior, occlusion-aware weights");
    var pl = panel(parent, 60, 148, 430, 300, "raw pose vs dynamics-smoothed pose");
    var X0 = 90, X1 = 460, Y0 = 400, Y1 = 200;
    S("line", {x1: X0, y1: Y0, x2: X1, y2: Y0, stroke: C.line, "stroke-width": 1.5}, pl);
    function poly(pts, col, dash) {
      var d = pts.map(function (q) { return (X0 + q[0] * (X1 - X0)) + "," + (Y0 - q[1] * (Y0 - Y1)); }).join(" ");
      var o = {points: d, fill: "none", stroke: col, "stroke-width": 2.5, "stroke-linecap": "round"};
      if (dash) o["stroke-dasharray"] = dash;
      var p2 = S("polyline", o, pl);
      var L = p2.getTotalLength ? p2.getTotalLength() : 800;
      p2.setAttribute("stroke-dasharray", dash || L);
      return {el: p2, L: L};
    }
    var jitter = [], smooth = [];
    for (var i = 0; i <= 40; i++) {
      var u = i / 40;
      var base = 0.5 + 0.35 * Math.sin(u * Math.PI * 2);
      jitter.push([u, clamp(base + 0.12 * Math.sin(u * 41) + 0.05 * Math.sin(u * 97), 0.05, 0.95)]);
      smooth.push([u, base]);
    }
    var cJit = poly(jitter, C.grey, "4 4");
    var cSmo = poly(smooth, C.teal);
    var lg = S("g", {}, pl);
    TX(lg, 100, 190, "per-frame fit (jittery)", {fs: 12, fill: C.sub});
    TX(lg, 100, 210, "DMPL prior (temporally smooth)", {fs: 12, fill: C.teal});
    var pr = panel(parent, 510, 148, 390, 300, "occlusion: markers hidden by the body", C.orange);
    stick(pr, 620, 190, 170, C.teal);
    var occl = S("rect", {x: 596, y: 250, width: 48, height: 60, rx: 6, fill: "#1a2330", stroke: C.red, "stroke-width": 1.5}, pr);
    S("line", {x1: 650, y1: 240, x2: 700, y2: 200, stroke: C.red, "stroke-width": 1.5, "stroke-dasharray": "4 4"}, pr);
    TX(pr, 704, 196, "occluded — no data", {fs: 11, fill: C.red});
    var wchip = chip(pr, 530, 380, 350, 30, "weight = 1.6q (visible)  vs  1.0q (occluded)", C.orange);
    var qtx = TX(pr, 530, 438, "q = 1 + (x / |M|) · 2.5   — x markers missing", {fs: 12, fill: C.sub});
    var cap = chip(parent, 110, 462, 740, 30, "the DMPL prior keeps poses physically plausible; q upweights visible markers when some are hidden", C.teal);
    return { update: function (t) {
      var k = ease(seg(t, 0.05, 0.4));
      cJit.el.setAttribute("opacity", 0.8);
      cSmo.el.setAttribute("stroke-dashoffset", cSmo.L * (1 - k));
      fade(lg, t, 0.4, 0.55);
      fade(occl, t, 0.45, 0.6);
      fade(wchip, t, 0.6, 0.75);
      fade(qtx, t, 0.7, 0.82);
      fade(cap, t, 0.8, 0.95);
    } };
  }

  /* ---------- scene 4 — validation: error vs scans halves ---------- */
  function buildSSM(parent) {
    heading(parent, "Validation on SSM scans: MoSh++ halves the old fit error");
    var p = panel(parent, 60, 148, 840, 290, "mean fit error vs ground-truth body scans (mm) — lower is better");
    var BX = 330, BW = 420, MAX = 13;
    var rows = [
      {n: "MoSh (46 markers)", v: 12.1, col: C.grey, note: "old pipeline"},
      {n: "MoSh++ (46 markers)", v: 7.4, col: C.teal, note: "AMASS Stage I+II"},
      {n: "scan-to-mesh registration", v: 0.5, col: C.blue, note: "reference ceiling"}
    ];
    var bars = [], labs = [];
    rows.forEach(function (d, i) {
      var y = 200 + i * 76;
      TX(p, 84, y + 16, d.n, {fs: 14, w: 700});
      TX(p, 84, y + 36, d.note, {fs: 11, fill: i === 1 ? C.teal : C.dim});
      var b = hbar(p, BX, y, BW, 18, d.col); b._v = d.v;
      bars.push(b);
      var out = d.v / MAX < 0.12;
      labs.push(TX(p, out ? BX + BW * (d.v / MAX) + 10 : BX + 10, y + 14, d.v.toFixed(1) + " mm", {fs: 12, w: 700, fill: i === 0 || out ? C.ink : C.bg}));
    });
    var cap1 = chip(parent, 140, 452, 330, 30, "12.1 → 7.4 mm: nearly 2× more accurate", C.teal);
    var cap2 = chip(parent, 490, 452, 330, 30, "0.5 mm = best a dense scan can do anyway", C.blue);
    return { update: function (t) {
      bars.forEach(function (b, i) {
        var k = ease(seg(t, 0.08 + i * 0.12, 0.42 + i * 0.12));
        b.setAttribute("width", Math.max(0.01, b._w * (b._v / MAX) * k));
        fade(labs[i], t, 0.4 + i * 0.12, 0.5 + i * 0.12);
      });
      fade(cap1, t, 0.55, 0.7);
      fade(cap2, t, 0.7, 0.85);
    } };
  }

  /* ---------- scene 5 — the archive itself ---------- */
  function buildArchive(parent) {
    heading(parent, "Run both stages on 15 datasets: 346 subjects, 11,451 motions, ~42 hours");
    var pl = panel(parent, 60, 148, 500, 320, "datasets unified as SMPL-H parameters");
    var names = ["ACCAD", "BioMotion", "CMU", "EKUT", "EyesJapan", "HumanEva", "KIT", "MPI HDM05", "MPI Limits", "MPI MoSh", "SFU", "SSM", "…"];
    names.forEach(function (n, i) {
      var col = i % 2 ? C.blue : C.orange;
      chip(pl, 84 + (i % 3) * 156, 190 + Math.floor(i / 3) * 42, 146, 30, n, col);
    });
    var pr = panel(parent, 580, 148, 320, 320, "AMASS output", C.teal);
    var stats = [["346", "subjects"], ["11,451", "motions"], ["42 h", "of movement"]];
    var nums = [];
    stats.forEach(function (s, i) {
      var gg = S("g", {}, pr);
      TX(gg, 604, 220 + i * 74, s[0], {fs: 30, w: 800, fill: C.teal});
      TX(gg, 604, 244 + i * 74, s[1], {fs: 13, fill: C.sub});
      nums.push(gg);
    });
    TX(pr, 604, 440, "every file: β, θ, τ — no markers needed", {fs: 12, fill: C.dim});
    var cap = TX(parent, 480, 490, "new motion datasets never need re-annotation — they just get converted to the same parameters", {fs: 14, anchor: "middle", fill: C.dim});
    return { update: function (t) {
      nums.forEach(function (n, i) { fade(n, t, 0.35 + i * 0.15, 0.5 + i * 0.15); });
      fade(cap, t, 0.8, 0.95);
    } };
  }

  /* ---------- scene 6 — headline ---------- */
  function buildHeadline(parent) {
    TX(parent, 480, 190, "One body model for all of human motion.", {fs: 38, w: 800, anchor: "middle"});
    TX(parent, 480, 240, "T(β, θ, φ) = T̄ + Bₛ(β) + Bₚ(θ) + B_d(φ)      recovered from raw markers alone", {fs: 18, anchor: "middle", fill: C.teal, w: 600});
    var items = [
      "Stage I on 12 frames fixes subject shape β and offsets τ; Stage II fits every frame with a dynamics prior",
      "Occlusion factor q reweights markers when the body hides them — no data is thrown away",
      "7.4 mm fit error vs scans — twice as accurate as the previous MoSh pipeline",
      "15 datasets, 346 subjects, 11,451 motions — the de facto archive for human pose generation"
    ];
    var chips = [];
    items.forEach(function (s, i) {
      var gg = S("g", {}, parent);
      S("circle", {cx: 210, cy: 296 + i * 34, r: 4, fill: i < 2 ? C.sub : C.teal}, gg);
      TX(gg, 228, 301 + i * 34, s, {fs: 15, fill: i < 2 ? C.ink : C.teal});
      chips.push(gg);
    });
    var cite = TX(parent, 480, 452, "Mahmood, Ghorbani, Troje, Pons-Moll, Black — ICCV 2019; the standard motion archive behind text-to-motion and human pose generation", {fs: 13, anchor: "middle", fill: C.dim});
    return { update: function (t) {
      chips.forEach(function (c, i) { fade(c, t, 0.15 + i * 0.1, 0.3 + i * 0.1); });
      fade(cite, t, 0.65, 0.85);
    } };
  }

  step("Every mocap dataset uses its own markers and skeleton — CMU's 41, another lab's 86, dense-scan suits with more. They cannot be mixed as-is.", "The goal: convert every marker stream into one shared representation — SMPL shape β and pose θ", buildProblem);
  step("Stage I: fit the SMPL template to just 12 frames of one subject. Shape is static, so 12 poses pin down β, plus soft-tissue offsets τ.", "E = Σ₁₂ ‖M − project(T(β,θ,τ))‖², annealed β → τ → θ; latent markers stand in for unlabelled ones", buildStage1);
  step("Stage II: fit every frame of the motion. The DMPL dynamics prior keeps poses smooth; the occlusion factor q upweights visible markers.", "q = 1 + (x/|M|)·2.5; weights 1.6q on visible vs 1.0q on occluded markers — missing data never zeroes a frame", buildStage2);
  step("Validation against ground-truth body scans: MoSh++ reaches 7.4 mm mean error versus MoSh's 12.1 mm — nearly twice as accurate.", "SSM dataset: MoSh 12.1 mm → MoSh++ 7.4 mm; the 0.5 mm scan-to-mesh row is the registration ceiling", buildSSM);
  step("Both stages run over 15 public datasets: 346 subjects, 11,451 motions, ~42 hours — all released as SMPL-H parameters.", "Table 1: KIT 4,233 motions, CMU 2,030, BioMotion 3,130 … total 346 / 11,451 / 2,488 minutes", buildArchive);
  step("One body model for all of human motion: markers in, SMPL parameters out — the archive modern motion generation is built on.", "AMASS, ICCV 2019: T(β,θ,φ) = T̄ + Bₛ(β) + Bₚ(θ) + B_d(φ); the de facto mocap archive", buildHeadline);

  function show(ix) {
    stepIx = clamp(ix, 0, STEPS.length - 1);
    while (g.firstChild) g.removeChild(g.firstChild);
    S("rect", {x: 0, y: 0, width: 960, height: 540, fill: C.bg}, g);
    S("line", {x1: 0, y1: 496, x2: 960, y2: 496, stroke: C.line, "stroke-width": 1}, g);
    TX(g, 40, 54, TITLE, {fs: 25, w: 800});
    TX(g, 40, 84, SUBTITLE, {fs: 14, fill: C.sub});
    current = STEPS[stepIx].build(g);
    footerTx = TX(g, 40, 522, STEPS[stepIx].footer, {fs: 14, fill: C.dim});
    indTx.textContent = (stepIx + 1) + " / " + STEPS.length;
    capTx.textContent = STEPS[stepIx].caption;
    t0 = 0;
    if (!playing) current.update(1);
  }
  function frame(now) {
    if (!t0) t0 = now;
    var t = clamp((now - t0) / DUR, 0, 1);
    if (current) current.update(playing ? t : 1);
    if (playing && t >= 1) {
      if (now - t0 > DUR + HOLD) {
        if (stepIx < STEPS.length - 1) show(stepIx + 1);
        else { playing = false; playBtn.textContent = "Play"; }
      }
    }
    raf = requestAnimationFrame(frame);
  }
  var CSS = ".pwa-wrap{background:#0e1217;border-radius:12px;overflow:hidden}" +
    ".pwa-cap{padding:8px 40px;font-size:14px;color:#9aa8b6;min-height:20px}" +
    ".pwa-ctl{display:flex;gap:8px;padding:4px 40px 16px;align-items:center}" +
    ".pwa-ctl button{background:#1a2330;color:#eef3f8;border:1px solid #27313d;border-radius:8px;padding:4px 14px;font-size:13px;cursor:pointer}" +
    ".pwa-ind{font-size:12px;color:#66737f;margin-left:auto}";
  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    style = document.createElement("style");
    style.textContent = CSS;
    document.head.appendChild(style);
    var wrap = document.createElement("div");
    wrap.className = "pwa-wrap";
    svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", "0 0 960 540");
    svg.setAttribute("width", "100%");
    var defs = S("defs", {}, svg);
    var mk = S("marker", {id: "pwaArr", viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse"}, defs);
    S("path", {d: "M 0 0 L 10 5 L 0 10 z", fill: C.dim}, mk);
    g = S("g", {}, svg);
    wrap.appendChild(svg);
    var capEl = document.createElement("div");
    capEl.className = "pwa-cap";
    capTx = capEl;
    wrap.appendChild(capEl);
    var ctlEl = document.createElement("div");
    ctlEl.className = "pwa-ctl";
    var prevBtn = document.createElement("button"); prevBtn.textContent = "Prev";
    playBtn = document.createElement("button"); playBtn.textContent = "Play";
    var nextBtn = document.createElement("button"); nextBtn.textContent = "Next";
    var ind = document.createElement("span"); ind.className = "pwa-ind"; indTx = ind;
    ctlEl.appendChild(prevBtn); ctlEl.appendChild(playBtn); ctlEl.appendChild(nextBtn);
    wrap.appendChild(ctlEl);
    el.appendChild(wrap);
    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var q = new URLSearchParams(location.search).get("step");
    playing = !reduced && !q;
    show(q ? parseInt(q, 10) - 1 : 0);
    prevBtn.onclick = function () { show(stepIx - 1); };
    nextBtn.onclick = function () { show(stepIx + 1); };
    playBtn.onclick = function () {
      playing = !playing;
      playBtn.textContent = playing ? "Pause" : "Play";
      if (playing) t0 = 0;
    };
    raf = requestAnimationFrame(frame);
    function destroy() {
      cancelAnimationFrame(raf);
      if (wrap.parentNode) wrap.parentNode.removeChild(wrap);
      if (style.parentNode) style.parentNode.removeChild(style);
      el._pwaDestroy = null;
    }
    el._pwaDestroy = destroy;
    return {destroy: destroy};
  }

  window.PaperAnim = {mount: mount};
})();