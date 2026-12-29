/* PaperAward animation — PointCNN: Convolution On X-Transformed Points,
   id: pointcnn-nips2018. Engine: vanilla JS + inline SVG, 5 scenes. */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  function S(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function TX(parent, x, y, str, attrs) {
    var a = { x: x, y: y, fill: "#9aa8b6", "font-size": 16 };
    for (var k in attrs) a[k] = attrs[k];
    var t = S("text", a, parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d",
    teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0", purple: "#a78bfa"
  };
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function arrow(g, x1, y1, x2, y2, col) {
    var ag = S("g", {}, g);
    var col2 = col || C.sub;
    var dx = x2 - x1, dy = y2 - y1, len = Math.sqrt(dx * dx + dy * dy) || 1;
    var ux = dx / len, uy = dy / len;
    var bx = x2 - 12 * ux, by = y2 - 12 * uy;
    S("line", { x1: x1, y1: y1, x2: bx, y2: by, stroke: col2, "stroke-width": 2 }, ag);
    var px = -uy, py = ux;
    S("path", { d: "M " + x2 + " " + y2 + " L " + (bx + 5 * px) + " " + (by + 5 * py) + " L " + (bx - 5 * px) + " " + (by - 5 * py) + " Z", fill: col2 }, ag);
    return ag;
  }
  function field(n, x0, x1, y0, y1, seed) {
    var pts = [];
    for (var i = 0; i < n; i++) {
      var a = Math.sin((i + 1) * seed) * 43758.5453;
      var b = Math.sin((i + 1) * seed * 1.7 + 3.1) * 24634.6345;
      pts.push([x0 + (a - Math.floor(a)) * (x1 - x0), y0 + (b - Math.floor(b)) * (y1 - y0)]);
    }
    return pts;
  }

  /* Scene 1 — grids have order, point clouds do not */
  step("A grid CNN relies on fixed cell order; a point cloud has none, so kernel weights would depend on input ordering.",
    "Fig. 1: grid cells own fixed slots; point neighborhoods carry features, order indices and coordinates.",
    function (g) {
      TX(g, 40, 128, "Grids own an order; unordered points do not", { "font-size": 22, "font-weight": 800, fill: C.ink });
      var x0 = 70, y0 = 170, cell = 44;
      for (var r = 0; r < 4; r++) for (var c = 0; c < 4; c++) {
        S("rect", { x: x0 + c * cell, y: y0 + r * cell, width: cell, height: cell, fill: "none", stroke: C.line }, g);
        S("circle", { cx: x0 + c * cell + cell / 2, cy: y0 + r * cell + cell / 2, r: 5, fill: C.dim }, g);
      }
      var hi = S("rect", { x: x0, y: y0, width: cell, height: cell, fill: C.teal, opacity: 0.25, stroke: C.teal }, g);
      TX(g, 70, 430, "Grid: slot (i, j) is fixed", { fill: C.sub });
      var pts = field(10, 600, 880, 170, 380, 7.3);
      var dots = [];
      for (var i = 0; i < pts.length; i++) dots.push(S("circle", { cx: pts[i][0], cy: pts[i][1], r: 5, fill: C.blue }, g));
      TX(g, 600, 430, "Cloud: order is arbitrary", { fill: C.sub });
      return {
        update: function (t) {
          var idx = Math.floor(clamp(t, 0, 0.999) * 16);
          hi.setAttribute("x", x0 + (idx % 4) * cell);
          hi.setAttribute("y", y0 + Math.floor(idx / 4) * cell);
          var tt = ease(clamp((t - 0.2) / 0.5, 0, 1));
          for (var i = 0; i < pts.length; i++) {
            var j = i % 2 === 0 ? i + 1 : i - 1;
            if (j >= pts.length) j = i;
            dots[i].setAttribute("cx", lerp(pts[i][0], pts[j][0], tt));
            dots[i].setAttribute("cy", lerp(pts[i][1], pts[j][1], tt));
          }
        }
      };
    });

  /* Scene 2 — the six steps of X-Conv */
  step("X-Conv turns unordered neighbors into a canonical sequence with a learned weighting and permutation.",
    "Algorithm 1: FPS kernel points -> MLP weights -> sort -> grid conv; one X-Conv per layer.",
    function (g) {
      TX(g, 40, 128, "X-Conv: learned order makes convolution legal", { "font-size": 22, "font-weight": 800, fill: C.ink });
      var labels = ["Sample K kernel pts (FPS)", "MLP: offsets -> K weights", "Sort pts by weight (X)",
                    "Grid conv on ordered pts", "Ordered features F_p", "Stack as layers"];
      var pos = [[60, 180], [350, 180], [640, 180], [640, 300], [350, 300], [60, 300]];
      var chips = [];
      for (var i = 0; i < 6; i++) {
        var cg = S("g", {}, g);
        var rc = S("rect", { x: pos[i][0], y: pos[i][1], width: 260, height: 64, rx: 10, fill: "#131a22", stroke: C.line }, cg);
        TX(cg, pos[i][0] + 16, pos[i][1] + 39, (i + 1) + ".  " + labels[i], { fill: C.sub, "font-size": 15 });
        chips.push(rc);
      }
      arrow(g, 320, 212, 350, 212, C.dim);
      arrow(g, 610, 212, 640, 212, C.dim);
      arrow(g, 770, 244, 770, 300, C.dim);
      arrow(g, 640, 332, 610, 332, C.dim);
      arrow(g, 350, 332, 320, 332, C.dim);
      TX(g, 60, 440, "Algorithm 1, lines 1-5 run inside every neighborhood", { fill: C.dim });
      return {
        update: function (t) {
          var a = Math.floor(clamp(t, 0, 0.999) * 6);
          for (var i = 0; i < 6; i++) {
            chips[i].setAttribute("stroke", i <= a ? C.teal : C.line);
            chips[i].setAttribute("fill", i === a ? "#173229" : "#131a22");
          }
        }
      };
    });

  /* Scene 3 — hierarchy 9 -> 5 -> 2 */
  step("Three X-Conv stages project 9 neighborhoods into 5 then 2 representative points with richer features.",
    "Each stage aggregates neighborhoods into fewer representative points: 9 -> 5 -> 2 (Fig. 2).",
    function (g) {
      TX(g, 40, 128, "9 -> 5 -> 2: fewer points, richer features", { "font-size": 22, "font-weight": 800, fill: C.ink });
      var p9 = field(9, 120, 250, 200, 320, 5.1);
      var p5 = field(5, 430, 540, 210, 310, 6.2);
      var p2 = field(2, 770, 840, 230, 290, 8.4);
      for (var i = 0; i < 9; i++) S("circle", { cx: p9[i][0], cy: p9[i][1], r: 4, fill: C.dim }, g);
      for (var j = 0; j < 5; j++) S("circle", { cx: p5[j][0], cy: p5[j][1], r: 5, fill: C.teal }, g);
      for (var k = 0; k < 2; k++) S("circle", { cx: p2[k][0], cy: p2[k][1], r: 8, fill: C.orange }, g);
      var r5 = S("circle", { cx: 485, cy: 260, r: 20, fill: "none", stroke: C.teal, "stroke-dasharray": "4 5", opacity: 0.7 }, g);
      var r2 = S("circle", { cx: 805, cy: 260, r: 20, fill: "none", stroke: C.orange, "stroke-dasharray": "4 5", opacity: 0.7 }, g);
      arrow(g, 270, 260, 400, 260, C.line);
      arrow(g, 560, 260, 740, 260, C.line);
      TX(g, 300, 244, "X-Conv", { fill: C.sub, "font-size": 14 });
      TX(g, 615, 244, "X-Conv", { fill: C.sub, "font-size": 14 });
      TX(g, 160, 400, "N = 9", { fill: C.dim });
      TX(g, 465, 400, "N = 5", { fill: C.dim });
      TX(g, 785, 400, "N = 2", { fill: C.dim });
      TX(g, 330, 450, "Receptive field grows K/N -> 1.0 across layers", { fill: C.dim });
      return {
        update: function (t) {
          var e = ease(clamp(t * 1.2, 0, 1));
          r5.setAttribute("r", 20 + 55 * e);
          r2.setAttribute("r", 20 + 80 * e);
        }
      };
    });

  /* Scene 4 — dilation densifies connections */
  step("Dilated receptive fields let deep layers see the whole shape while kernel size stays K.",
    "Dilation scales kernel width K by D, growing the receptive field without extra parameters (Sec. 3.3).",
    function (g) {
      TX(g, 40, 128, "Dilation: wider view, same parameters", { "font-size": 22, "font-weight": 800, fill: C.ink });
      var lx = [], rx = [];
      for (var i = 0; i < 7; i++) { lx.push(120 + i * 53); rx.push(560 + i * 53); }
      for (var j = 0; j < 7; j++) {
        S("circle", { cx: lx[j], cy: 250, r: 5, fill: C.sub }, g);
        S("circle", { cx: rx[j], cy: 250, r: 5, fill: C.sub }, g);
      }
      var arcs = [];
      for (var a = 0; a < 6; a++) {
        arcs.push(S("path", { d: "M " + lx[a] + " 250 Q " + ((lx[a] + lx[a + 1]) / 2) + " 220 " + lx[a + 1] + " 250", fill: "none", stroke: C.blue, "stroke-width": 2 }, g));
      }
      for (var b = 0; b < 5; b++) {
        arcs.push(S("path", { d: "M " + rx[b] + " 250 Q " + ((rx[b] + rx[b + 2]) / 2) + " 160 " + rx[b + 2] + " 250", fill: "none", stroke: C.purple, "stroke-width": 2 }, g));
      }
      TX(g, 120, 420, "K = 3: local connections only", { fill: C.blue });
      TX(g, 560, 420, "D = 2: span K x D = 6", { fill: C.purple });
      TX(g, 300, 455, "Same kernel size, longer reach", { fill: C.dim });
      return {
        update: function (t) {
          for (var i = 0; i < arcs.length; i++) arcs[i].setAttribute("opacity", clamp(t * 7 - i * 0.5, 0, 1));
        }
      };
    });

  /* Scene 5 — ablation bars */
  step("Ablations: full X-Conv 92.2 OA; dropping the X-transform, X-W or X-D conv each falls to ~90.7.",
    "Table 5: removing any X-transform piece costs ~1.5 OA on ModelNet40; full model 92.2.",
    function (g) {
      TX(g, 40, 128, "Ablation: every piece of the X-transform earns its keep", { "font-size": 22, "font-weight": 800, fill: C.ink });
      var vals = [92.2, 90.7, 90.8, 90.7];
      var names = ["X-Conv", "w/o X-Conv", "w/o X-W", "w/o X-D"];
      var base = 420, maxH = 250, bars = [], vts = [];
      for (var i = 0; i < 4; i++) {
        var x = 140 + i * 180;
        bars.push(S("rect", { x: x, y: base, width: 90, height: 0, fill: i === 0 ? C.teal : C.red, rx: 4 }, g));
        vts.push(TX(g, x + 45, base - 8, "", { fill: C.ink, "font-size": 16, "text-anchor": "middle" }));
        TX(g, x + 45, 448, names[i], { fill: C.sub, "font-size": 14, "text-anchor": "middle" });
      }
      S("line", { x1: 100, y1: base, x2: 880, y2: base, stroke: C.line }, g);
      return {
        update: function (t) {
          var e = ease(clamp(t * 1.3, 0, 1));
          for (var i = 0; i < 4; i++) {
            var h = (vals[i] - 90) / 2.5 * maxH * e;
            bars[i].setAttribute("height", h);
            bars[i].setAttribute("y", base - h);
            vts[i].setAttribute("y", base - h - 8);
            vts[i].textContent = e > 0.9 ? String(vals[i]) : "";
          }
        }
      };
    });

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "PointCNN: Convolution on X-Transformed Points", { "font-size": 27, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Learned reordering + grid kernels + dilation - 92.5% ModelNet40 OA with 0.6M parameters.", { "font-size": 16, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      return { g: g, api: st.build(g) };
    });
    var stx = document.createElement("style");
    stx.textContent =
      ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-ctl button:active{transform:translateY(1px)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;color:#04231c}";
    root.appendChild(stx);
    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    root.appendChild(ctl);
    var bPrev = document.createElement("button");
    bPrev.className = "pwa-nav"; bPrev.textContent = "◀ Prev"; bPrev.setAttribute("aria-label", "Previous step");
    var bPlay = document.createElement("button");
    bPlay.className = "pwa-play"; bPlay.textContent = "Pause"; bPlay.setAttribute("aria-label", "Play / pause");
    var bNext = document.createElement("button");
    bNext.className = "pwa-nav"; bNext.textContent = "Next ▶"; bNext.setAttribute("aria-label", "Next step");
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da;min-width:0;";
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;";
    ctl.appendChild(bPrev); ctl.appendChild(bPlay); ctl.appendChild(bNext);
    ctl.appendChild(capTx); ctl.appendChild(indTx);
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var qStep = parseInt(new URLSearchParams(location.search).get("step"), 10);
    if (!isNaN(qStep)) { idx = clamp(qStep - 1, 0, scenes.length - 1); t = 1; playing = false; }
    else if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }
    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      footerTx.textContent = STEPS[idx].footer;
      capTx.textContent = STEPS[idx].caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    var DUR = 2600, HOLD = 500;
    function tick(ts) {
      raf = requestAnimationFrame(tick);
      if (last === null) { last = ts; return; }
      var dt = ts - last; last = ts;
      if (!playing) return;
      t += dt / DUR;
      if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      render();
    }
    bPrev.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = playing ? 0 : 1; render(); };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = playing ? 0 : 1; render(); };
    bPlay.onclick = function () { playing = !playing; last = null; if (playing && t >= 1) t = 0; render(); };
    render();
    raf = requestAnimationFrame(tick);
    el._pwaDestroy = function () { cancelAnimationFrame(raf); el.innerHTML = ""; el._pwaDestroy = null; };
    return { destroy: el._pwaDestroy };
  }

  window.PaperAnim = { mount: mount };
})();