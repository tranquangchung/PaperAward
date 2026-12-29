/* Action Recognition with Improved Trajectories (ICCV 2013) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/improved-trajectories-iccv2013.js"></script>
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
  function box(parent, x, y, w, h, color, label, fs) {
    var r = S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#141b23", stroke: color, "stroke-width": 1.6 }, parent);
    if (label) TX(parent, x + w / 2, y + h / 2 + (fs || 15) * 0.35, label,
      { "font-size": fs || 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
    return r;
  }
  function arrow(parent, x1, y1, x2, y2, color) {
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": 1.8 }, parent);
    var ang = Math.atan2(y2 - y1, x2 - x1), a1 = ang + 2.6, a2 = ang - 2.6;
    S("line", { x1: x2, y1: y2, x2: x2 + 8 * Math.cos(a1), y2: y2 + 8 * Math.sin(a1), stroke: color || C.dim, "stroke-width": 1.8 }, parent);
    S("line", { x1: x2, y1: y2, x2: x2 + 8 * Math.cos(a2), y2: y2 + 8 * Math.sin(a2), stroke: color || C.dim, "stroke-width": 1.8 }, parent);
  }

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", violet: "#c084fc"
  };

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
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  /* ============ scene 1 — pipeline overview ============ */
  step("Camera motion is estimated per frame pair and removed explicitly — what is left is foreground motion.",
    "matches → human mask → RANSAC homography → warped flow → 1-px track removal → FV + SVM",
    function (g) {
      TX(g, 60, 122, "The improved-trajectories pipeline", { "font-size": 19, fill: C.ink, "font-weight": 800 });
      var st = [
        { l: "frame pair", s: "I1, I2", c: C.dim },
        { l: "matches", s: "SURF + corners", c: C.blue },
        { l: "human mask", s: "drop person", c: C.red },
        { l: "RANSAC", s: "homography H", c: C.orange }
      ];
      var bs = [], i;
      for (i = 0; i < st.length; i++) {
        var x = 35 + i * 230;
        var b = box(g, x, 160, 190, 74, st[i].c, "", 14);
        TX(g, x + 95, 192, st[i].l, { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
        TX(g, x + 95, 216, st[i].s, { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
        bs.push(b);
        if (i < st.length - 1) arrow(g, x + 194, 197, x + 226, 197, st[i + 1].c);
      }
      arrow(g, 885, 240, 885, 268, C.orange);
      var st2 = [
        { l: "warp flow", s: "OF(I1, W(I2))", c: C.orange },
        { l: "descriptors", s: "Traj HOF MBH", c: C.teal },
        { l: "drop tracks", s: "max |Δp| < 1 px", c: C.violet },
        { l: "FV + SVM", s: "256-GMM, C=100", c: C.red }
      ];
      for (i = 0; i < st2.length; i++) {
        var x2 = 700 - i * 230;
        var b2 = box(g, x2, 272, 190, 74, st2[i].c, "", 14);
        TX(g, x2 + 95, 304, st2[i].l, { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
        TX(g, x2 + 95, 328, st2[i].s, { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
        bs.push(b2);
        if (i < st2.length - 1) arrow(g, x2 - 4, 309, x2 - 36, 309, st2[i + 1].c);
      }
      TX(g, 480, 396, "H and warped flow are estimated per frame pair independently — errors never propagate along tracks",
        { "font-size": 13.5, fill: C.sub, "text-anchor": "middle" });
      TX(g, 480, 424, "baseline kept identical: 15-frame tracks, dense-trajectory descriptor parameters",
        { "font-size": 13.5, fill: C.dim, "text-anchor": "middle" });
      return {
        update: function (t) {
          var e = ease(t);
          bs.forEach(function (b, k) { b.setAttribute("opacity", clamp(e * 8 - k, 0.15, 1)); });
        }
      };
    });

  /* ============ scene 2 — raw vs warped flow ============ */
  step("Raw flow is dominated by camera motion; warping frame 2 by H cancels it, leaving only the actor.",
    "Fig. 1 — fence arrows shrink to ~0, the person's flow survives the warp",
    function (g) {
      TX(g, 60, 122, "Raw flow vs warped flow", { "font-size": 19, fill: C.ink, "font-weight": 800 });
      function panel(px, title, warp) {
        S("rect", { x: px, y: 150, width: 370, height: 210, fill: "#141b23", stroke: C.line, "stroke-width": 1.4, rx: 8 }, g);
        TX(g, px + 185, 140, title, { "font-size": 14.5, fill: warp ? C.teal : C.sub, "text-anchor": "middle", "font-weight": 700 });
        S("line", { x1: px + 14, y1: 330, x2: px + 356, y2: 330, stroke: C.dim, "stroke-width": 1.2 }, g);
        for (var k = 0; k < 3; k++) S("line", { x1: px + 60 + k * 46, y1: 250, x2: px + 60 + k * 46, y2: 330, stroke: C.dim, "stroke-width": 2 }, g);
        S("circle", { cx: px + 290, cy: 262, r: 11, fill: "none", stroke: C.ink, "stroke-width": 2 }, g);
        S("rect", { x: px + 281, y: 275, width: 18, height: 44, rx: 6, fill: "none", stroke: C.ink, "stroke-width": 2 }, g);
        for (var j = 0; j < 4; j++) {
          if (warp) S("circle", { cx: px + 40 + j * 46, cy: 290, r: 2.8, fill: C.dim }, g);
          else arrow(g, px + 40 + j * 46, 290, px + 70 + j * 46, 290, C.blue);
        }
        arrow(g, px + 290, 300, px + 336, 292, C.red);
      }
      panel(60, "raw flow: everything shifts (camera pan)", false);
      arrow(g, 448, 250, 512, 250, C.orange);
      TX(g, 480, 234, "warp by H", { "font-size": 12.5, fill: C.orange, "text-anchor": "middle", "font-weight": 700 });
      panel(530, "warped flow: only the person moves", true);
      TX(g, 245, 386, "background arrows: camera motion", { "font-size": 13.5, fill: C.blue, "text-anchor": "middle" });
      TX(g, 715, 386, "background flow ≈ 0: camera cancelled", { "font-size": 13.5, fill: C.teal, "text-anchor": "middle" });
      TX(g, 480, 418, "Trajectory, HOF and MBH are recomputed on the warped flow; HOG keeps the unwarped image",
        { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      return {
        update: function (t) {
          var e = ease(t);
          g.setAttribute("opacity", clamp(e * 2, 0, 1));
        }
      };
    });

  /* ============ scene 3 — human mask before RANSAC ============ */
  step("The performer dominates the frame, so person matches are outliers — mask them or RANSAC chases the human.",
    "Fig. 4 — same pair, homography without (left) and with (right) the human detector",
    function (g) {
      TX(g, 60, 122, "Mask the human before fitting H", { "font-size": 19, fill: C.ink, "font-weight": 800 });
      function pair(px, masked) {
        S("rect", { x: px, y: 150, width: 370, height: 210, fill: "#141b23", stroke: C.line, "stroke-width": 1.4, rx: 8 }, g);
        var ms = [[40, 40], [120, 66], [210, 44], [60, 150], [160, 168], [340, 150], [270, 100], [310, 124], [292, 78]];
        ms.forEach(function (m) {
          var onPerson = m[0] > 240 && m[1] > 60 && m[1] < 160;
          var col = onPerson ? C.red : C.teal;
          S("circle", { cx: px + m[0], cy: 150 + m[1], r: 4, fill: col }, g);
          S("line", { x1: px + m[0], y1: 150 + m[1], x2: px + m[0] + 16, y2: 150 + m[1] - 6, stroke: col, "stroke-width": 1.4 }, g);
        });
        S("circle", { cx: px + 290, cy: 236, r: 11, fill: "none", stroke: C.ink, "stroke-width": 2 }, g);
        S("rect", { x: px + 281, y: 249, width: 18, height: 44, rx: 6, fill: "none", stroke: C.ink, "stroke-width": 2 }, g);
        if (masked) S("rect", { x: px + 262, y: 216, width: 58, height: 90, fill: "rgba(244,88,122,0.12)", stroke: C.red, "stroke-width": 1.6, "stroke-dasharray": "4 3" }, g);
        else S("line", { x1: px + 252, y1: 210, x2: px + 330, y2: 312, stroke: C.red, "stroke-width": 2 }, g);
        TX(g, px + 185, 388, masked ? "masked: H fits the background" : "unmasked: H drifts onto the human",
          { "font-size": 13.5, fill: masked ? C.teal : C.red, "text-anchor": "middle", "font-weight": 700 });
      }
      pair(60, false);
      pair(530, true);
      TX(g, 480, 420, "detector boxes are tracked with mean flow (≤15 frames, stop at 50% overlap) to cover detection misses",
        { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      return {
        update: function (t) {
          g.setAttribute("opacity", clamp(ease(t) * 2, 0, 1));
        }
      };
    });

  /* ============ scene 4 — 1-px track removal ============ */
  step("In warped flow, any track that never moves more than 1 px is camera motion — delete it.",
    "Fig. 3 — white tracks removed (pan, zoom, tilt); red dots mark surviving person tracks",
    function (g) {
      TX(g, 60, 122, "The 1-pixel removal test", { "font-size": 19, fill: C.ink, "font-weight": 800 });
      S("rect", { x: 60, y: 150, width: 480, height: 230, fill: "#141b23", stroke: C.line, "stroke-width": 1.4, rx: 8 }, g);
      TX(g, 300, 176, "warped flow, one frame window", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      var fence = [[110, 220], [190, 240], [270, 210], [350, 250]];
      var fenceTracks = [], k;
      fence.forEach(function (p) {
        var tr = [];
        for (k = 0; k < 6; k++) tr.push(S("circle", { cx: p[0] + (k % 3) * 0.8, cy: p[1] + (k % 2) * 0.8, r: 3, fill: C.ink }, g));
        fenceTracks.push(tr);
      });
      var per = [];
      for (k = 0; k < 10; k++) {
        var a = k / 9;
        per.push(S("circle", { cx: 430 + a * 40, cy: 330 - a * 110, r: 3.4, fill: C.red }, g));
      }
      TX(g, 300, 396, "fence tracks: max |Δp| = 0.3 px (toy)", { "font-size": 13.5, fill: C.ink, "text-anchor": "middle" });
      TX(g, 300, 418, "person track: max |Δp| = 6.8 px (toy)", { "font-size": 13.5, fill: C.red, "text-anchor": "middle" });
      TX(g, 700, 190, "rule (Sec. 3.1)", { "font-size": 15, fill: C.ink, "font-weight": 700, "text-anchor": "middle" });
      TX(g, 700, 224, "max over t of ‖Δp_t‖  <  1 px", { "font-size": 17, fill: C.violet, "text-anchor": "middle", "font-family": "ui-monospace, monospace", "font-weight": 700 });
      TX(g, 700, 252, "⇒ delete the trajectory", { "font-size": 15, fill: C.red, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 700, 296, "removes background tracks that", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle" });
      TX(g, 700, 318, "sampling could not catch (pan, tilt,", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle" });
      TX(g, 700, 340, "zoom); humans and objects survive", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle" });
      TX(g, 700, 372, "with cleaner descriptors", { "font-size": 13.5, fill: C.teal, "text-anchor": "middle" });
      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < fenceTracks.length; i++) {
            fenceTracks[i].forEach(function (c) { c.setAttribute("opacity", clamp(1.2 - e * 1.4, 0.12, 1)); });
          }
          per.forEach(function (c, k) { c.setAttribute("opacity", clamp(e * 3 - k * 0.15, 0, 1)); });
        }
      };
    });

  /* ============ scene 5 — headline results ============ */
  step("Headline: stabilization lifts every dataset to 2013 state of the art — HOF is revived, FV encoding seals it.",
    "Table 1 · Table 4 — mAP / avg accuracy, Fisher-vector encoding, all descriptors combined",
    function (g) {
      TX(g, 60, 122, "Improved trajectories vs baseline (%)", { "font-size": 19, fill: C.ink, "font-weight": 800 });
      TX(g, 60, 150, "Combined descriptor, FV encoding (Table 1)", { "font-size": 13.5, fill: C.sub, "font-weight": 700 });
      var data = [
        { l: "Hollywood2", a: 60.1, b: 64.3 },
        { l: "HMDB51", a: 52.2, b: 57.2 },
        { l: "Olympic", a: 84.7, b: 91.1 },
        { l: "UCF50", a: 88.6, b: 91.2 }
      ];
      var bars = [];
      data.forEach(function (d, k) {
        var x = 90 + k * 220, hA = (d.a - 40) / 55 * 190, hB = (d.b - 40) / 55 * 190;
        bars.push(S("rect", { x: x, y: 350 - hA, width: 52, height: hA, rx: 4, fill: C.dim, opacity: 0.85 }, g));
        bars.push(S("rect", { x: x + 62, y: 350 - hB, width: 52, height: hB, rx: 4, fill: C.teal, opacity: 0.95 }, g));
        TX(g, x + 26, 350 - hA - 8, d.a.toFixed(1), { "font-size": 13.5, fill: C.sub, "text-anchor": "middle", "font-weight": 700 });
        TX(g, x + 88, 350 - hB - 8, d.b.toFixed(1), { "font-size": 14.5, fill: C.teal, "text-anchor": "middle", "font-weight": 800 });
        TX(g, x + 57, 374, d.l, { "font-size": 14, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      });
      S("line", { x1: 70, y1: 350, x2: 900, y2: 350, stroke: C.dim, "stroke-width": 1.4 }, g);
      TX(g, 90, 402, "■ baseline", { "font-size": 13, fill: C.dim });
      TX(g, 200, 402, "■ improved (warp + remove)", { "font-size": 13, fill: C.teal });
      TX(g, 90, 426, "HOF baseline → Combined: 51.4→58.8 · 39.5→48.9 · 74.5→87.6 · 74.3→85.1 — now matches MBH",
        { "font-size": 13.5, fill: C.blue });
      var strip = TX(g, 480, 474, "64.3 / 57.2 / 91.1 / 91.2 — new state of the art on 4 datasets · ICCV 2023 Helmholtz Prize",
        { "font-size": 14, fill: C.ink, "text-anchor": "middle", "font-weight": 600 });
      return {
        update: function (t) {
          var e = ease(t);
          bars.forEach(function (b, k) { b.setAttribute("opacity", clamp(e * 9 - k, 0, 0.95)); });
          strip.setAttribute("opacity", clamp(e * 2 - 1, 0, 1));
        }
      };
    });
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
    TX(svg, 40, 54, "Improved Trajectories: remove camera motion", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Wang & Schmid, ICCV 2013 — homography-warped flow + 1-px track removal = SOTA action recognition on 4 datasets.",
      { "font-size": 17, fill: C.sub });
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