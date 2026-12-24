/* assets/anim/megasam-cvpr2025.js — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/megasam-cvpr2025.js"></script>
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
  function fmt(n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
  /* deterministic PRNG so every visitor sees the same clip */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };
  var UNITS = ["#f5a623", "#2dd4a7", "#5aa7f0", "#c084fc", "#f472b6", "#facc15", "#34d399", "#fb923c"];

  /* ---------- shared pieces ---------- */
  function legend(parent, items, y) {
    var x = 40, i, it;
    for (i = 0; i < items.length; i++) {
      it = items[i];
      S("rect", { x: x, y: y - 11, width: 13, height: 13, rx: 3, fill: it.c }, parent);
      var t = TX(parent, x + 19, y, it.label, { "font-size": 15 });
      x += 19 + it.label.length * 7.6 + 26;
    }
  }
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
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }  /* ============ scene 1 — casual video breaks classic SLAM ============ */
  step("Casual video: the camera moves AND things move. Classic SLAM assumes the world is still.",
    "toy clip: 30 frames at 336×144 (real resolution) — a person walks past a static wall",
    function (g) {
      var r = mulberry32(3), f, i, frameG = [];
      /* three frames of the scene: wall grid + moving person */
      for (f = 0; f < 3; f++) {
        var X = 60 + f * 300, Y = 140;
        var fg = S("g", {}, g); frameG.push(fg);
        S("rect", { x: X, y: Y, width: 250, height: 160, rx: 6, fill: "#151b22", stroke: C.line }, fg);
        TX(fg, X, Y - 12, "frame " + (f + 1) + " (toy)", { "font-size": 15, fill: C.dim });
        /* wall: static brick grid */
        for (i = 0; i < 12; i++)
          S("rect", {
            x: X + 12 + (i % 4) * 30, y: Y + 14 + Math.floor(i / 4) * 26,
            width: 26, height: 22, rx: 2, fill: "none", stroke: "#31404e", "stroke-width": 1
          }, fg);
        /* person slides right */
        var px = X + 40 + f * 70;
        S("circle", { cx: px, cy: Y + 60, r: 14, fill: C.orange }, fg);
        S("rect", { x: px - 10, y: Y + 76, width: 20, height: 46, rx: 8, fill: C.orange }, fg);
        TX(fg, px, Y + 148, "person: moves", { "font-size": 14, fill: C.orange, "text-anchor": "middle" });
        /* camera shift: whole frame content nudged */
        if (f < 2)
          S("path", {
            d: "M" + (X + 258) + " " + (Y + 80) + " l28 0 m-8 -6 l8 6 l-8 6",
            stroke: C.blue, fill: "none", "stroke-width": 1.5
          }, fg);
      }
      TX(g, 60, 350, "wall pixels move a little (camera), person pixels move a lot (both)", { "font-size": 15, fill: C.dim });
      TX(g, 60, 376, "classic BA tries to explain ALL of it with one camera → it chases the person", { "font-size": 15, fill: C.red });
      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "clip frames (toy)" },
        { x: 480, c: C.teal, label: "frame side (px, real)" },
        { x: 780, c: C.orange, label: "moving objects" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (var f2 = 0; f2 < frameG.length; f2++)
            frameG[f2].setAttribute("opacity", clamp(e * 3.5 - f2, 0, 1));
          ctr.set([String(Math.max(1, Math.ceil(e * 30))), "336×144", "1 (toy)"]);
        }
      };
    });

  /* ============ scene 2 — flow + learned motion map ============ */
  step("A recurrent network estimates flow, uncertainty and a MOTION MAP: moving pixels get down-weighted.",
    "toy motion scores: person 0.9 “dynamic”, wall 0.1 — BA weight = flow confidence × motion",
    function (g) {
      /* wall grid with heat colours */
      var X = 70, Y = 140, N = 8, sz = 28, i;
      TX(g, X, Y - 14, "learned motion map (toy scores)", { "font-size": 15, fill: C.dim });
      var r = mulberry32(17);
      for (i = 0; i < N * N; i++) {
        var px = i % N, py = Math.floor(i / N);
        var inPerson = px >= 4 && px <= 5 && py >= 2 && py <= 6;
        var v = inPerson ? 0.9 : 0.1;
        S("rect", {
          x: X + px * sz, y: Y + py * sz, width: sz - 2, height: sz - 2, rx: 3,
          fill: inPerson ? C.red : C.teal, opacity: 0.15 + v * 0.8
        }, g);
      }
      /* flow arrows on the wall */
      for (i = 0; i < 6; i++) {
        var ax = X + 10 + (i % 3) * 56, ay = Y + 20 + Math.floor(i / 3) * 130;
        S("path", { d: "M" + ax + " " + ay + " l18 6 m-6 -7 l6 7 l-7 4", stroke: C.ink, fill: "none", "stroke-width": 1.4, opacity: 0.8 }, g);
      }
      TX(g, X, Y + N * sz + 26, "arrows: flow of static wall (camera motion only)", { "font-size": 14, fill: C.dim });
      /* legend right */
      TX(g, 400, 150, "the same map drives bundle adjustment:", { "font-size": 16, fill: C.sub });
      TX(g, 400, 186, "w(pixel) = flow_conf × motion", { "font-size": 20, fill: C.ink, "font-family": "monospace" });
      TX(g, 400, 226, "wall:  0.1 → nearly full weight (toy)", { "font-size": 16, fill: C.teal });
      TX(g, 400, 256, "person: 0.9 “dynamic” → weight → small (toy)", { "font-size": 16, fill: C.red });
      TX(g, 400, 300, "so moving pixels can no longer drag", { "font-size": 15, fill: C.dim });
      TX(g, 400, 324, "the camera estimate around", { "font-size": 15, fill: C.dim });
      var reveal = [], i3;
      for (i3 = 0; i3 < g.childNodes.length; i3++) reveal.push(g.childNodes[i3]);
      var ctr = makeCounters(g, [
        { x: 180, c: C.red, label: "person score (toy)" },
        { x: 480, c: C.teal, label: "wall score (toy)" },
        { x: 780, c: C.blue, label: "outputs: flow · unc · motion" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (var i2 = 0; i2 < reveal.length; i2++)
            reveal[i2].setAttribute("opacity", clamp(e * (reveal.length + 4) - i2, 0, 1));
          ctr.set(["0.9", "0.1", "3"]);
        }
      };
    });

  /* ============ scene 3 — mono-depth priors + 8-keyframe init ============ */
  step("Mono geometry cannot see scale or focal length — UniDepth supplies both before tracking starts.",
    "UniDepth per-frame depth + focal · median focal fixed · 8 keyframes registered with disparities pinned",
    function (g) {
      /* depth gradient grid */
      var X = 70, Y = 150, N = 8, sz = 26, i;
      TX(g, X, Y - 14, "UniDepth depth prior (toy gradient)", { "font-size": 15, fill: C.dim });
      for (i = 0; i < N * N; i++) {
        var v = (i % N) / N;
        S("rect", {
          x: X + (i % N) * sz, y: Y + Math.floor(i / N) * sz, width: sz - 2, height: sz - 2, rx: 3,
          fill: "rgb(" + Math.round(20 + 40 * v) + "," + Math.round(40 + 120 * v) + "," + Math.round(90 + 120 * (1 - v)) + ")"
        }, g);
      }
      TX(g, X, Y + N * sz + 26, "near → far", { "font-size": 14, fill: C.dim });
      /* focal fix */
      TX(g, 380, 150, "focal length: per-frame guesses", { "font-size": 15, fill: C.dim });
      var r = mulberry32(29), j;
      for (j = 0; j < 8; j++)
        S("rect", { x: 380 + j * 30, y: 165, width: 22, height: 8 + r() * 30, rx: 3, fill: "#3d4956" }, g);
      S("path", { d: "M380 215 L614 215", stroke: C.orange, "stroke-width": 2, "stroke-dasharray": "6 5" }, g);
      TX(g, 380, 240, "→ median fixed for the whole clip", { "font-size": 15, fill: C.orange });
      /* keyframe init */
      TX(g, 380, 290, "init: accumulate 8 keyframes, disparities", { "font-size": 15, fill: C.sub });
      TX(g, 380, 314, "pinned to the mono estimates → motion-only BA", { "font-size": 15, fill: C.sub });
      var kfs = [], k;
      for (k = 0; k < 8; k++)
        kfs.push(S("circle", { cx: 660 + k * 30, cy: 180 + (k % 2) * 26, r: 0, fill: C.teal }, g));
      TX(g, 640, 250, "8 keyframes", { "font-size": 15, fill: C.teal });
      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "depth source" },
        { x: 480, c: C.orange, label: "focal fixed at median" },
        { x: 780, c: C.teal, label: "init keyframes" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), n = Math.floor(e * 9);
          for (var i2 = 0; i2 < kfs.length; i2++)
            kfs[i2].setAttribute("r", 9 * clamp(n - i2, 0, 1));
          ctr.set(["UniDepth", "yes", String(Math.min(8, n))]);
        }
      };
    });

  /* ============ scene 4 — sliding-window tracking ============ */
  step("Tracking: each new keyframe is registered by local BA over its overlapping neighbours — fast and bounded.",
    "sliding window of recent keyframes · local BA per new frame · memory stays bounded",
    function (g) {
      /* keyframe chain along a curve */
      var pts = [], i, N = 14;
      for (i = 0; i < N; i++)
        pts.push({ x: 80 + i * 60, y: 260 - Math.sin(i * 0.55) * 80 });
      /* edges: each keyframe linked to 2 neighbours */
      var edges = [];
      for (i = 0; i < N - 1; i++) {
        edges.push(S("path", {
          d: "M" + pts[i].x + " " + pts[i].y + " L" + pts[i + 1].x + " " + pts[i + 1].y,
          stroke: "#31404e", "stroke-width": 2
        }, g));
      }
      /* sliding window highlight */
      var win = S("path", { d: "", fill: "none", stroke: C.teal, "stroke-width": 3.5, opacity: 0.9 }, g);
      var cam = S("circle", { cx: pts[0].x, cy: pts[0].y, r: 11, fill: C.orange, stroke: C.bg, "stroke-width": 2 }, g);
      for (i = 0; i < N; i++)
        S("circle", { cx: pts[i].x, cy: pts[i].y, r: 5, fill: C.blue }, g);
      TX(g, 80, 120, "keyframe trajectory (toy shape) — blue nodes, orange = current", { "font-size": 15, fill: C.dim });
      TX(g, 80, 380, "window: only the last few keyframes enter each local BA", { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "frames registered" },
        { x: 480, c: C.blue, label: "BA scope" },
        { x: 780, c: C.orange, label: "memory" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), pos = e * (N - 1), cur = Math.min(N - 1, Math.floor(pos));
          cam.setAttribute("cx", lerp(pts[cur].x, pts[Math.min(N - 1, cur + 1)].x, pos - cur));
          cam.setAttribute("cy", lerp(pts[cur].y, pts[Math.min(N - 1, cur + 1)].y, pos - cur));
          var a = Math.max(0, cur - 3), d = "M" + pts[a].x + " " + pts[a].y, i2;
          for (i2 = a + 1; i2 <= cur; i2++) d += " L" + pts[i2].x + " " + pts[i2].y;
          win.setAttribute("d", d);
          ctr.set([String(cur + 1), "local window", "bounded"]);
        }
      };
    });

  /* ============ scene 5 — uncertainty-aware global BA ============ */
  step("Backend: one global BA over ALL frames — uncertain constraints fade out via Hessian-based weights.",
    "w = inverse-Hessian-diagonal: shaky constraints contribute less; confident ones anchor the pose",
    function (g) {
      /* reprojected edges with varying uncertainty */
      var r = mulberry32(41), i, edges = [];
      var pts = [];
      for (i = 0; i < 10; i++) pts.push({ x: 90 + i * 85, y: 235 - Math.sin(i * 0.7) * 50 });
      for (i = 0; i < 22; i++) {
        var a = Math.floor(r() * 9), b = Math.min(9, a + 1 + Math.floor(r() * 3));
        var conf = 0.15 + r() * 0.85;
        edges.push({
          el: S("path", {
            d: "M" + pts[a].x + " " + pts[a].y + " Q" + ((pts[a].x + pts[b].x) / 2) + " " + ((pts[a].y + pts[b].y) / 2 - 40) + " " + pts[b].x + " " + pts[b].y,
            fill: "none", stroke: conf > 0.6 ? C.teal : (conf > 0.35 ? C.orange : C.red),
            "stroke-width": 1 + conf * 3.5, opacity: 0
          }, g),
          conf: conf
        });
      }
      for (i = 0; i < 10; i++)
        S("circle", { cx: pts[i].x, cy: pts[i].y, r: 6, fill: C.blue }, g);
      legend(g, [{ c: C.teal, label: "confident — anchors" }, { c: C.orange, label: "medium" }, { c: C.red, label: "uncertain — fades" }], 120);
      TX(g, 90, 380, "weights come from the Hessian diagonal — no hand-tuned thresholds", { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "BA scope" },
        { x: 480, c: C.orange, label: "weight source" },
        { x: 780, c: C.red, label: "uncertain edges" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (var i2 = 0; i2 < edges.length; i2++)
            edges[i2].el.setAttribute("opacity", clamp(e * edges.length - i2, 0, 1) * (0.25 + edges[i2].conf * 0.75));
          ctr.set(["all", "Hessian", "faded"]);
        }
      };
    });

  /* ============ scene 6 — results ============ */
  step("Sintel camera path, calibrated ATE: MegaSaM 0.018 — 2× better than the next method, at 1 s/frame.",
    "Table 1 (MPI Sintel, lower is better): ATE cal. 0.018 vs 0.036 CasualSAM · 0.053 ACE-Zero · 0.062 Particle-SfM",
    function (g) {
      var rows = [
        { m: "CasualSAM", v: 0.036, t: "1.6 min", c: "#3d4956" },
        { m: "ACE-Zero", v: 0.053, t: "10 s", c: "#3d4956" },
        { m: "Particle-SfM", v: 0.062, t: "21 s", c: "#3d4956" },
        { m: "RoDynRF", v: 0.110, t: "15 min", c: "#3d4956" },
        { m: "MegaSaM", v: 0.018, t: "1.0 s", c: C.teal }
      ];
      var maxV = 0.11, i, bars = [], y = 150;
      TX(g, 60, 122, "ATE calibrated ↓ — MPI Sintel (paper, Table 1)", { "font-size": 16, fill: C.sub });
      for (i = 0; i < rows.length; i++) {
        TX(g, 60, y + 22, rows[i].m, { "font-size": 15, fill: i === 4 ? C.ink : C.sub });
        bars.push(S("rect", { x: 280, y: y + 6, width: 0, height: 22, rx: 4, fill: rows[i].c }, g));
        TX(g, 280 + Math.max(26, rows[i].v / maxV * 420) + 10, y + 23, rows[i].v.toFixed(3), { "font-size": 15, fill: i === 4 ? C.teal : C.sub });
        TX(g, 905, y + 23, rows[i].t + " / frame", { "font-size": 14, fill: C.dim, "text-anchor": "end" });
        y += 44;
      }
      TX(g, 60, y + 16, "Same pattern on DyCheck and in-the-wild clips (Tables 2–3).", { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "MegaSaM ATE ↓" },
        { x: 480, c: C.blue, label: "ATE uncalibrated" },
        { x: 780, c: C.orange, label: "time per frame" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2;
          for (i2 = 0; i2 < bars.length; i2++)
            bars[i2].setAttribute("width", Math.max(6, rows[i2].v / maxV * 420) * e);
          ctr.set([e > 0.9 ? "0.018" : "—", e > 0.9 ? "0.023" : "—", e > 0.9 ? "1.0 s" : "—"]);
        }
      };
    });  /* ============ mount ============ */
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
    TX(svg, 40, 54, "MegaSaM: Structure + Motion, Casual Video", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "a learned motion map down-weights moving pixels; mono-depth priors fix scale", { "font-size": 17, fill: C.sub });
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