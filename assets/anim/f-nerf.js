/* Volume rendering & NeRF basics — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/f-streaming-asr.js.
 * Usage: <script src="assets/anim/f-nerf.js"></script>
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
  /* reveal helper: element starts appearing at e = s, fully on by s + 0.25 */
  function ap(e, s) { return clamp((e - s) * 4, 0, 1); }

  /* ---------- palette (same as the paper animations) ---------- */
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
      set: function (vals) { for (var i = 0; i < defs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) {
    STEPS.push({ caption: caption, footer: footer, build: build });
  }

  /* arrow: line + triangular head; set(ox,oy,px,py) moves the tip to (px,py) */
  function makeArrow(parent, color, width) {
    var line = S("line", { stroke: color, "stroke-width": width, "stroke-linecap": "round" }, parent);
    var head = S("polygon", { fill: color }, parent);
    return {
      el: line,
      set: function (ox, oy, px, py) {
        line.setAttribute("x1", ox); line.setAttribute("y1", oy);
        line.setAttribute("x2", px); line.setAttribute("y2", py);
        var dx = px - ox, dy = py - oy, len = Math.sqrt(dx * dx + dy * dy) || 1;
        var ux = dx / len, uy = dy / len;
        var bx = px - 13 * ux, by = py - 13 * uy;
        var nx = -uy, ny = ux;
        head.setAttribute("points",
          px + "," + py + " " + (bx + 5.5 * nx) + "," + (by + 5.5 * ny) + " " +
          (bx - 5.5 * nx) + "," + (by - 5.5 * ny));
      }
    };
  }

  /* ============ scene 1 — a ray crosses three voxels ============ */
  step("One ray, three voxels: density sets how opaque each slab is, color what it shows.",
    "shading of each slab is proportional to its density sigma",
    function (g) {
      var note = TX(g, 480, 112, "toy ray left to right: step 0.5 between samples; shading proportional to density", { "font-size": 13.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var rayG = S("g", { opacity: 0 }, g);
      var ar = makeArrow(rayG, C.sub, 2);
      ar.set(120, 250, 850, 250);
      var vox = [
        { x: 180, s: "2.0", c: "0.8", op: 0.8, lab: "voxel 1", ink: C.ink },
        { x: 340, s: "1.0", c: "0.4", op: 0.4, lab: "voxel 2", ink: C.ink },
        { x: 500, s: "0.5", c: "0.1", op: 0.2, lab: "voxel 3", ink: C.sub }
      ];
      var vg = [], i;
      for (i = 0; i < 3; i++) {
        var v = vox[i];
        vg.push(S("g", { opacity: 0 }, g));
        S("rect", { x: v.x, y: 214, width: 72, height: 72, rx: 6, fill: C.blue, opacity: v.op }, vg[i]);
        TX(vg[i], v.x + 36, 242, v.lab, { "font-size": 12, fill: v.ink, "text-anchor": "middle", "font-weight": 700 });
        TX(vg[i], v.x + 36, 260, "sigma " + v.s, { "font-size": 12.5, fill: v.ink, "text-anchor": "middle" });
        TX(vg[i], v.x + 36, 278, "c " + v.c, { "font-size": 12.5, fill: v.ink, "text-anchor": "middle" });
      }
      var bgG = S("g", { opacity: 0 }, g);
      S("rect", { x: 700, y: 214, width: 72, height: 72, rx: 6, fill: C.ink }, bgG);
      TX(bgG, 736, 246, "bg", { "font-size": 12, fill: C.bg, "text-anchor": "middle", "font-weight": 700 });
      TX(bgG, 736, 266, "c 1.0", { "font-size": 12.5, fill: C.bg, "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "decay factor voxel 1" },
        { x: 480, c: C.blue, label: "decay factor voxel 2" },
        { x: 760, c: C.purple, label: "decay factor voxel 3" }
      ]);
      ctr.set(["0.3679", "0.6065", "0.7788"]);
      function update(e) {
        note.setAttribute("opacity", ap(e, 0.02));
        rayG.setAttribute("opacity", ap(e, 0.08));
        for (var i = 0; i < 3; i++) vg[i].setAttribute("opacity", ap(e, 0.14 + i * 0.14));
        bgG.setAttribute("opacity", ap(e, 0.56));
      }
      return { update: update };
    });

  /* ============ scene 2 — alpha weights stack up to the pixel ============ */
  step("Alpha weights turn densities into shares: 0.6321, 0.1447, 0.0494, and 0.1738 left for the background.",
    "weights plus leftover transmittance always sum to one",
    function (g) {
      var note = TX(g, 480, 112, "toy: w_i = T_i (1 - exp(-sigma_i delta)); segment widths proportional to weight", { "font-size": 13.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var X0 = 160, Y0 = 180, H = 56, SC = 640;
      var segs = [
        { w: 0.6321, op: 0.8, lab: "voxel 1 c 0.8", below: false },
        { w: 0.1447, op: 0.4, lab: "voxel 2 c 0.4", below: false },
        { w: 0.0494, op: 0.1, lab: "voxel 3 c 0.1", below: true },
        { w: 0.1738, op: 1.0, lab: "bg c 1.0", below: true, white: true }
      ];
      var sg = [], x = X0, i;
      for (i = 0; i < 4; i++) {
        sg.push(S("g", { opacity: 0 }, g));
        var wpx = segs[i].w * SC;
        S("rect", { x: x, y: Y0, width: wpx, height: H, fill: segs[i].white ? C.ink : C.sub, opacity: segs[i].white ? 0.9 : segs[i].op }, sg[i]);
        x += wpx;
      }
      S("rect", { x: X0, y: Y0, width: SC, height: H, fill: "none", stroke: C.line, "stroke-width": 1.5 }, sg[3]);
      var lg = S("g", { opacity: 0 }, g);
      TX(lg, 362, 168, "voxel 1 c 0.8", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      TX(lg, 610, 168, "voxel 2 c 0.4", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      TX(lg, 673, 262, "voxel 3 c 0.1", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      TX(lg, 745, 262, "bg c 1.0", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      var eq = TX(g, 480, 316, "C = 0.506 + 0.058 + 0.005 + 0.174 = 0.7423", { "font-size": 15, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var swG = S("g", { opacity: 0 }, g);
      S("circle", { cx: 480, cy: 356, r: 16, fill: C.sub, opacity: 0.74 }, swG);
      TX(swG, 506, 361, "the pixel", { "font-size": 12.5, fill: C.dim, "text-anchor": "start" });
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "alpha w1: first hit of voxel 1" },
        { x: 480, c: C.blue, label: "alpha w2: survives voxel 1" },
        { x: 760, c: C.purple, label: "alpha w3: survives voxels 1-2" }
      ]);
      ctr.set(["0.6321", "0.1447", "0.0494"]);
      function update(e) {
        note.setAttribute("opacity", ap(e, 0.02));
        for (var i = 0; i < 4; i++) sg[i].setAttribute("opacity", ap(e, 0.1 + i * 0.11));
        lg.setAttribute("opacity", ap(e, 0.56));
        eq.setAttribute("opacity", ap(e, 0.66));
        swG.setAttribute("opacity", ap(e, 0.74));
      }
      return { update: update };
    });

  /* ============ scene 3 — transmittance decays along the ray ============ */
  step("Transmittance multiplies by exp(-sigma delta) at every voxel: 1 to 0.3679 to 0.2231 to 0.1738.",
    "what survives in front decides what you see",
    function (g) {
      var note = TX(g, 480, 112, "T(t) only ever falls: each voxel multiplies it by exp(-sigma delta)", { "font-size": 13.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var axG = S("g", { opacity: 0 }, g);
      S("line", { x1: 140, y1: 360, x2: 860, y2: 360, stroke: C.line, "stroke-width": 1.5 }, axG);
      S("line", { x1: 140, y1: 120, x2: 140, y2: 360, stroke: C.line, "stroke-width": 1.5 }, axG);
      TX(axG, 118, 130, "T", { "font-size": 14, fill: C.dim });
      var pts = [
        { x: 140, T: 1.0, lab: "T=1.0" },
        { x: 320, T: 0.3679, lab: "0.3679" },
        { x: 500, T: 0.2231, lab: "0.2231" },
        { x: 680, T: 0.1738, lab: "0.1738" },
        { x: 860, T: 0.1738, lab: "" }
      ];
      function Y(T) { return 360 - 240 * T; }
      var d = "M 140 " + Y(1.0) + " H 230 V " + Y(0.3679) + " H 410 V " + Y(0.2231) + " H 590 V " + Y(0.1738) + " H 860";
      var cvG = S("g", { opacity: 0 }, g);
      S("path", { d: d, fill: "none", stroke: C.teal, "stroke-width": 2.5 }, cvG);
      for (var i = 0; i < 4; i++)
        S("circle", { cx: pts[i].x, cy: Y(pts[i].T), r: 4, fill: C.teal }, cvG);
      var plG = S("g", { opacity: 0 }, g);
      TX(plG, 150, 108, "T=1.0", { "font-size": 12.5, fill: C.teal, "text-anchor": "start" });
      TX(plG, 330, 258, "0.3679", { "font-size": 12.5, fill: C.teal, "text-anchor": "start" });
      TX(plG, 510, 292, "0.2231", { "font-size": 12.5, fill: C.teal, "text-anchor": "start" });
      TX(plG, 690, 304, "0.1738", { "font-size": 12.5, fill: C.teal, "text-anchor": "start" });
      var vlG = S("g", { opacity: 0 }, g);
      var vx = [320, 500, 680], vs = ["2.0", "1.0", "0.5"];
      for (i = 0; i < 3; i++) {
        S("line", { x1: vx[i], y1: 120, x2: vx[i], y2: 360, stroke: C.dim, "stroke-width": 1, "stroke-dasharray": "3 4", opacity: 0.6 }, vlG);
        TX(vlG, vx[i], 384, "sigma " + vs[i], { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      }
      TX(vlG, 140, 384, "ray start", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      TX(vlG, 860, 384, "bg", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "exp(-1) at voxel 1" },
        { x: 480, c: C.blue, label: "exp(-0.5) at voxel 2" },
        { x: 760, c: C.purple, label: "exp(-0.25) at voxel 3" }
      ]);
      ctr.set(["e^-1", "e^-0.5", "e^-0.25"]);
      function update(e) {
        note.setAttribute("opacity", ap(e, 0.02));
        axG.setAttribute("opacity", ap(e, 0.08));
        cvG.setAttribute("opacity", ap(e, 0.16));
        plG.setAttribute("opacity", ap(e, 0.42));
        vlG.setAttribute("opacity", ap(e, 0.58));
      }
      return { update: update };
    });

  /* ============ scene 4 — positional encoding adds frequencies ============ */
  step("Positional encoding gamma(p): the MLP never sees raw p — it sees sin and cos at doubling frequencies.",
    "NeRF uses L = 10 frequencies for position and L = 4 for ray direction",
    function (g) {
      var i, k;
      var note = TX(g, 480, 112, "encoding gamma(p): sine and cosine at doubling frequencies 2^k pi p", { "font-size": 15, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var pA = S("g", { opacity: 0 }, g);
      S("rect", { x: 140, y: 140, width: 280, height: 160, rx: 8, fill: "none", stroke: C.line, "stroke-width": 1.5 }, pA);
      S("line", { x1: 160, y1: 280, x2: 400, y2: 160, stroke: C.sub, "stroke-width": 2.5, "stroke-linecap": "round" }, pA);
      TX(pA, 280, 326, "raw p (smooth)", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      var aG = S("g", { opacity: 0 }, g);
      var arrow = makeArrow(aG, C.dim, 2);
      arrow.set(428, 220, 490, 220);
      TX(aG, 458, 204, "gamma(p)", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      var pB = S("g", { opacity: 0 }, g);
      S("rect", { x: 500, y: 140, width: 380, height: 160, rx: 8, fill: "none", stroke: C.line, "stroke-width": 1.5 }, pB);
      var cols = [C.teal, C.blue, C.purple], cG = [];
      for (k = 0; k < 3; k++) {
        var d = "", N = 120;
        for (i = 0; i <= N; i++) {
          var u = i / N, px = 500 + 380 * u, py = 220 - 60 * Math.sin(Math.pow(2, k) * Math.PI * u);
          d += (i === 0 ? "M " : " L ") + px.toFixed(1) + " " + py.toFixed(1);
        }
        var cGr = S("g", { opacity: 0 }, g);
        S("path", { d: d, fill: "none", stroke: cols[k], "stroke-width": 2, "stroke-linecap": "round" }, cGr);
        cG.push(cGr);
      }
      var lg = S("g", { opacity: 0 }, g);
      var names = ["k=0: sin(pi p)", "k=1: sin(2 pi p)", "k=2: sin(4 pi p)"];
      for (k = 0; k < 3; k++) {
        S("rect", { x: 500, y: 312 + k * 22, width: 12, height: 12, rx: 3, fill: cols[k] }, lg);
        TX(lg, 518, 322 + k * 22, names[k], { "font-size": 13, fill: C.sub });
      }
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "features for position" },
        { x: 480, c: C.blue, label: "features for direction" },
        { x: 760, c: C.purple, label: "MLP hidden units" }
      ]);
      ctr.set(["60", "24", "256"]);
      function update(e) {
        note.setAttribute("opacity", ap(e, 0.02));
        pA.setAttribute("opacity", ap(e, 0.12));
        aG.setAttribute("opacity", ap(e, 0.24));
        pB.setAttribute("opacity", ap(e, 0.24));
        for (var j = 0; j < 3; j++) cG[j].setAttribute("opacity", ap(e, 0.36 + j * 0.1));
        lg.setAttribute("opacity", ap(e, 0.66));
      }
      return { update: update };
    });

  var DUR = 2600, HOLD = 500; /* ms per step, pause between steps */

  /* ---------- mount ---------- */
  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "NeRF: one pixel from many samples", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Toy ray: sigma (2.0, 1.0, 0.5), step 0.5, grays (0.8, 0.4, 0.1), white bg; pixel 0.7423.", { "font-size": 17, fill: C.sub });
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