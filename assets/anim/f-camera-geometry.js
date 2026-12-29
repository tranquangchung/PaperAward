/* Camera models, depth & multi-view geometry — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/f-attention.js.
 * Usage: <script src="assets/anim/f-camera-geometry.js"></script>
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

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": defs[i].fs || 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  var MONO = "ui-monospace,SFMono-Regular,Menlo,monospace";

  /* ---------- scene 1 — pinhole: similar triangles ---------- */
  step("Scene 1 — a ray from the optical center scales the world onto the image plane: 2 m at 8 m becomes 125 px.",
    "h_px = f_x · H / Z: double the depth, halve the size — similar triangles do all the work.",
    function (g) {
      TX(g, 40, 128, "pinhole camera: similar triangles", { "font-size": 17, fill: C.ink, "font-weight": 700 });
      S("line", { x1: 60, y1: 250, x2: 880, y2: 250, stroke: C.line, "stroke-width": 1 }, g);
      var obj = S("rect", { x: 86, y: 160, width: 8, height: 90, fill: C.teal, rx: 2, opacity: 0 }, g);
      var objL = TX(g, 90, 150, "H = 2 m", { "font-size": 15, fill: C.teal, "text-anchor": "middle", "font-family": MONO, opacity: 0 });
      var zL = TX(g, 210, 270, "Z = 8 m", { "font-size": 15, fill: C.sub, "text-anchor": "middle", "font-family": MONO, opacity: 0 });
      S("circle", { cx: 330, cy: 250, r: 6, fill: C.ink }, g);
      TX(g, 330, 272, "optical center", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      var ray = S("line", { x1: 90, y1: 160, x2: 700, y2: 389, stroke: C.teal, "stroke-width": 2, opacity: 0 }, g);
      S("line", { x1: 700, y1: 150, x2: 700, y2: 400, stroke: C.blue, "stroke-width": 2 }, g);
      TX(g, 706, 152, "image plane", { "font-size": 14, fill: C.blue });
      var img = S("rect", { x: 696, y: 250, width: 8, height: 139, fill: C.orange, rx: 2, opacity: 0 }, g);
      var imgL = TX(g, 712, 300, "125 px", { "font-size": 15, fill: C.orange, "font-family": MONO, opacity: 0 });
      var fL = TX(g, 712, 330, "f_x = 500", { "font-size": 14, fill: C.sub, "font-family": MONO, opacity: 0 });
      var cnt = makeCounters(g, [
        { x: 180, label: "object height", c: C.teal },
        { x: 480, label: "depth", c: C.ink },
        { x: 780, label: "image height", c: C.orange }
      ]);
      cnt.set(["2 m", "8 m", "125 px"]);
      return {
        update: function (t) {
          var p = ease(t);
          obj.setAttribute("opacity", clamp(p * 3, 0, 1));
          objL.setAttribute("opacity", clamp(p * 3 - 0.2, 0, 1));
          zL.setAttribute("opacity", clamp(p * 3 - 0.4, 0, 1));
          ray.setAttribute("opacity", clamp(p * 3 - 0.7, 0, 1));
          img.setAttribute("opacity", clamp(p * 3 - 1.2, 0, 1));
          imgL.setAttribute("opacity", clamp(p * 3 - 1.5, 0, 1));
          fL.setAttribute("opacity", clamp(p * 3 - 1.7, 0, 1));
        }
      };
    });

  /* ---------- scene 2 — intrinsics K ---------- */
  step("Scene 2 — the intrinsic matrix K turns the normalized point (0.5, 0.125) into the pixel (570, 302.5).",
    "u = f_x·x + c_x and v = f_y·y + c_y: a scale by the focal length, then a shift to the principal point.",
    function (g) {
      TX(g, 40, 128, "intrinsics: normalized plane → pixels", { "font-size": 17, fill: C.ink, "font-weight": 700 });
      var gL = S("g", { opacity: 0 }, g);
      S("rect", { x: 120, y: 170, width: 200, height: 200, fill: "none", stroke: C.line, "stroke-width": 1 }, gL);
      S("line", { x1: 120, y1: 270, x2: 320, y2: 270, stroke: C.line, "stroke-width": 1 }, gL);
      S("line", { x1: 220, y1: 170, x2: 220, y2: 370, stroke: C.line, "stroke-width": 1 }, gL);
      S("circle", { cx: 220, cy: 195, r: 6, fill: C.teal }, gL);
      TX(gL, 230, 190, "(0.5, 0.125)", { "font-size": 14, fill: C.teal, "font-family": MONO });
      TX(gL, 220, 392, "normalized plane (f = 1)", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      var gA = S("g", { opacity: 0 }, g);
      S("line", { x1: 335, y1: 270, x2: 465, y2: 270, stroke: C.sub, "stroke-width": 2 }, gA);
      S("path", { d: "M 465 270 L 452 264 L 452 276 Z", fill: C.sub }, gA);
      TX(gA, 400, 256, "× f, + c", { "font-size": 14, fill: C.sub, "text-anchor": "middle", "font-family": MONO });
      var gR = S("g", { opacity: 0 }, g);
      S("rect", { x: 480, y: 140, width: 320, height: 240, fill: "none", stroke: C.grey, "stroke-width": 2 }, gR);
      TX(gR, 492, 164, "K = [f 0 c; 0 f c; 0 0 1]", { "font-size": 14, fill: C.sub, "font-family": MONO });
      S("line", { x1: 630, y1: 260, x2: 650, y2: 260, stroke: C.dim, "stroke-width": 1 }, gR);
      S("line", { x1: 640, y1: 250, x2: 640, y2: 270, stroke: C.dim, "stroke-width": 1 }, gR);
      TX(gR, 640, 284, "(c_x, c_y)", { "font-size": 13, fill: C.dim, "text-anchor": "middle", "font-family": MONO });
      S("circle", { cx: 765, cy: 291, r: 6, fill: C.orange }, gR);
      TX(gR, 750, 316, "(570, 302.5)", { "font-size": 14, fill: C.orange, "text-anchor": "middle", "font-family": MONO });
      TX(gR, 640, 400, "640 × 480 px sensor (drawn at half scale)", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      var cnt = makeCounters(g, [
        { x: 180, label: "x = X / Z", c: C.teal },
        { x: 480, label: "y = Y / Z", c: C.blue },
        { x: 780, label: "pixel (u, v)", c: C.orange, fs: 34 }
      ]);
      cnt.set(["0.5", "0.125", "(570, 302.5)"]);
      return {
        update: function (t) {
          var p = ease(t);
          gL.setAttribute("opacity", clamp(p * 2.5, 0, 1));
          gA.setAttribute("opacity", clamp(p * 2.5 - 0.8, 0, 1));
          gR.setAttribute("opacity", clamp(p * 2.5 - 1.4, 0, 1));
        }
      };
    });

  /* ---------- scene 3 — perspective divide loses depth ---------- */
  step("Scene 3 — points on one ray through the optical center land on one pixel: (2, 2, 4) and (4, 4, 8) both give (570, 490).",
    "The division by Z erases scale: a near small object and a far big one are identical in a single image.",
    function (g) {
      TX(g, 40, 128, "perspective divide: one ray, one pixel", { "font-size": 17, fill: C.ink, "font-weight": 700 });
      S("circle", { cx: 140, cy: 180, r: 6, fill: C.ink }, g);
      TX(g, 140, 162, "center", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      var rayA = S("line", { x1: 140, y1: 180, x2: 400, y2: 240, stroke: C.teal, "stroke-width": 2, opacity: 0 }, g);
      var rayB = S("line", { x1: 400, y1: 240, x2: 880, y2: 351, stroke: C.teal, "stroke-width": 2, opacity: 0 }, g);
      var dA = S("circle", { cx: 400, cy: 240, r: 6, fill: C.blue, opacity: 0 }, g);
      var lA = TX(g, 400, 224, "(2, 2, 4)", { "font-size": 14, fill: C.blue, "text-anchor": "middle", "font-family": MONO, opacity: 0 });
      var dB = S("circle", { cx: 700, cy: 300, r: 6, fill: C.purple, opacity: 0 }, g);
      var lB = TX(g, 700, 284, "(4, 4, 8)", { "font-size": 14, fill: C.purple, "text-anchor": "middle", "font-family": MONO, opacity: 0 });
      S("line", { x1: 880, y1: 150, x2: 880, y2: 370, stroke: C.grey, "stroke-width": 2, "stroke-dasharray": "6 6" }, g);
      var dP = S("circle", { cx: 880, cy: 351, r: 6, fill: C.orange, opacity: 0 }, g);
      var lP = TX(g, 872, 340, "(570, 490) px", { "font-size": 14, fill: C.orange, "text-anchor": "end", "font-family": MONO, opacity: 0 });
      var note = TX(g, 140, 392, "same direction from the center ⇒ same pixel: one image cannot recover Z.", { "font-size": 15, fill: C.sub, opacity: 0 });
      var cnt = makeCounters(g, [
        { x: 180, label: "point A", c: C.blue },
        { x: 480, label: "point B", c: C.purple },
        { x: 780, label: "shared pixel", c: C.orange, fs: 34 }
      ]);
      cnt.set(["(2, 2, 4)", "(4, 4, 8)", "(570, 490)"]);
      return {
        update: function (t) {
          var p = ease(t);
          rayA.setAttribute("opacity", clamp(p * 3, 0, 1));
          dA.setAttribute("opacity", clamp(p * 3 - 0.2, 0, 1));
          lA.setAttribute("opacity", clamp(p * 3 - 0.3, 0, 1));
          rayB.setAttribute("opacity", clamp(p * 3 - 0.6, 0, 1));
          dB.setAttribute("opacity", clamp(p * 3 - 0.8, 0, 1));
          lB.setAttribute("opacity", clamp(p * 3 - 0.9, 0, 1));
          dP.setAttribute("opacity", clamp(p * 3 - 1.2, 0, 1));
          lP.setAttribute("opacity", clamp(p * 3 - 1.4, 0, 1));
          note.setAttribute("opacity", clamp(p * 3 - 1.7, 0, 1));
        }
      };
    });

  /* ---------- scene 4 — two views and the epipolar line ---------- */
  step("Scene 4 — two cameras 1 m apart: the ray pair fixes an epipolar line, and the match must lie on it: x₂ᵀ E x₁ = 0.",
    "With pure sideways translation the epipolar lines are horizontal in view 2: both matches sit at v = 0.375.",
    function (g) {
      TX(g, 40, 128, "two views: baseline + epipolar line", { "font-size": 17, fill: C.ink, "font-weight": 700 });
      S("circle", { cx: 120, cy: 300, r: 7, fill: C.teal }, g);
      S("circle", { cx: 260, cy: 300, r: 7, fill: C.blue }, g);
      TX(g, 120, 326, "cam 1", { "font-size": 14, fill: C.teal, "text-anchor": "middle" });
      TX(g, 260, 326, "cam 2", { "font-size": 14, fill: C.blue, "text-anchor": "middle" });
      S("line", { x1: 120, y1: 288, x2: 260, y2: 288, stroke: C.dim, "stroke-width": 1 }, g);
      TX(g, 190, 280, "1 m", { "font-size": 14, fill: C.dim, "text-anchor": "middle", "font-family": MONO });
      S("circle", { cx: 560, cy: 220, r: 6, fill: C.ink }, g);
      TX(g, 570, 214, "P", { "font-size": 15, fill: C.ink, "font-weight": 700 });
      var r1 = S("line", { x1: 120, y1: 300, x2: 560, y2: 220, stroke: C.teal, "stroke-width": 1.5, opacity: 0 }, g);
      var r2 = S("line", { x1: 260, y1: 300, x2: 760, y2: 167, stroke: C.blue, "stroke-width": 1.5, opacity: 0 }, g);
      S("line", { x1: 400, y1: 150, x2: 400, y2: 330, stroke: C.grey, "stroke-width": 2 }, g);
      S("line", { x1: 760, y1: 140, x2: 760, y2: 330, stroke: C.grey, "stroke-width": 2 }, g);
      TX(g, 400, 348, "view 1", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      TX(g, 760, 348, "view 2", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      var x1 = S("circle", { cx: 400, cy: 249, r: 5, fill: C.teal, opacity: 0 }, g);
      var x1L = TX(g, 392, 243, "x₁ (0.625, 0.375)", { "font-size": 13, fill: C.teal, "text-anchor": "end", "font-family": MONO, opacity: 0 });
      var x2 = S("circle", { cx: 760, cy: 167, r: 5, fill: C.blue, opacity: 0 }, g);
      var x2L = TX(g, 768, 161, "x₂ (0.5, 0.375)", { "font-size": 13, fill: C.blue, "font-family": MONO, opacity: 0 });
      var epi = S("line", { x1: 600, y1: 167, x2: 880, y2: 167, stroke: C.orange, "stroke-width": 2, "stroke-dasharray": "7 6", opacity: 0 }, g);
      S("rect", { x: 594, y: 175, width: 214, height: 20, rx: 4, fill: C.bg, opacity: 0 }, g);
      var epiBg = g.childNodes[g.childNodes.length - 1];
      var epiL = TX(g, 600, 190, "epipolar line (v = 0.375)", { "font-size": 13, fill: C.orange, "font-family": MONO, opacity: 0 });
      var note = TX(g, 140, 392, "x₂ᵀ E x₁ = 0.375 − 0.375 = 0: the match lies on the line.", { "font-size": 15, fill: C.sub, opacity: 0 });
      var cnt = makeCounters(g, [
        { x: 180, label: "baseline", c: C.ink },
        { x: 480, label: "x₁ in view 1", c: C.teal, fs: 30 },
        { x: 780, label: "x₂ᵀ E x₁", c: C.orange, fs: 34 }
      ]);
      cnt.set(["1 m", "(0.625, 0.375)", "0.000"]);
      return {
        update: function (t) {
          var p = ease(t);
          r1.setAttribute("opacity", clamp(p * 2.5, 0, 1));
          x1.setAttribute("opacity", clamp(p * 2.5 - 0.3, 0, 1));
          x1L.setAttribute("opacity", clamp(p * 2.5 - 0.4, 0, 1));
          r2.setAttribute("opacity", clamp(p * 2.5 - 0.7, 0, 1));
          x2.setAttribute("opacity", clamp(p * 2.5 - 1.0, 0, 1));
          x2L.setAttribute("opacity", clamp(p * 2.5 - 1.1, 0, 1));
          var e = clamp(p * 2.5 - 1.4, 0, 1);
          epi.setAttribute("opacity", e);
          epiBg.setAttribute("opacity", e * 0.85);
          epiL.setAttribute("opacity", clamp(p * 2.5 - 1.6, 0, 1));
          note.setAttribute("opacity", clamp(p * 2.5 - 1.8, 0, 1));
        }
      };
    });

  /* ---------- timing + mount ---------- */
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Camera geometry: rays, pixels & epipolar lines", { "font-size": 30, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "One division by depth makes the pinhole; K lifts it to pixels; two views put the depth back.", { "font-size": 17, fill: C.sub });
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