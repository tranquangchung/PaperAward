/* RNNs & LSTMs — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/f-image-generation-metrics.js.
 * Usage: <script src="assets/anim/f-rnn-lstm.js"></script>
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

  /* ============ scene 1 — a plain RNN unrolled, signal decays ============ */
  step("A plain RNN reuses one weight block; the signal it carries shrinks each step.",
    "the same matrix multiplied again and again",
    function (g) {
      var note = TX(g, 480, 112, "one weight block unrolled; whatever step 1 wrote decays by half each step", { "font-size": 15, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var bG = S("g", { opacity: 0 }, g);
      S("line", { x1: 160, y1: 360, x2: 840, y2: 360, stroke: C.line, "stroke-width": 2 }, bG);
      var hs = [240, 120, 60, 30, 15];
      var xs = [200, 340, 480, 620, 760];
      var bars = [], i;
      for (i = 0; i < 5; i++) {
        bars.push(S("rect", { x: xs[i], y: 360, width: 60, height: 0, rx: 4, fill: C.blue, opacity: 0.9 }, bG));
      }
      var ctr = makeCounters(g, [
        { x: 240, c: C.blue, label: "multiplier kept per step" },
        { x: 500, c: C.orange, label: "trace left after 4 steps" },
        { x: 760, c: C.purple, label: "unrolled copies of one cell" }
      ]);
      ctr.set(["0.5", "0.0625", "5"]);
      function update(e) {
        note.setAttribute("opacity", ap(e, 0.02));
        var gr = ease(ap(e, 0.14));
        bG.setAttribute("opacity", gr);
        for (i = 0; i < 5; i++) {
          bars[i].setAttribute("height", hs[i] * gr);
          bars[i].setAttribute("y", 360 - hs[i] * gr);
        }
      }
      return { update: update };
    });

  /* ============ scene 2 — one LSTM cell step ============ */
  step("One LSTM cell step: gates meter the cell state, the output is gated too.",
    "toy weights of 1.0 put every gate at sigmoid(1)",
    function (g) {
      var note = TX(g, 480, 112, "one cell step: forget, write, then expose through the output gate", { "font-size": 15, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var cG = S("g", { opacity: 0 }, g);
      S("line", { x1: 140, y1: 250, x2: 676, y2: 250, stroke: C.dim, "stroke-width": 3 }, cG);
      TX(cG, 145, 226, "cell state highway", { "font-size": 13, fill: C.dim });
      var fG = S("g", { opacity: 0 }, g);
      S("circle", { cx: 300, cy: 170, r: 26, fill: "none", stroke: C.teal, "stroke-width": 2.5 }, fG);
      TX(fG, 300, 176, "f", { "font-size": 18, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      TX(fG, 336, 176, "0.731", { "font-size": 13, fill: C.teal });
      makeArrow(fG, C.teal, 2).set(300, 196, 300, 242);
      var iG = S("g", { opacity: 0 }, g);
      S("circle", { cx: 300, cy: 330, r: 26, fill: "none", stroke: C.blue, "stroke-width": 2.5 }, iG);
      TX(iG, 300, 336, "i", { "font-size": 18, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
      TX(iG, 300, 374, "0.731", { "font-size": 13, fill: C.blue, "text-anchor": "middle" });
      makeArrow(iG, C.blue, 2).set(300, 304, 300, 258);
      S("circle", { cx: 470, cy: 330, r: 26, fill: "none", stroke: C.purple, "stroke-width": 2.5 }, iG);
      TX(iG, 470, 336, "g", { "font-size": 18, "font-weight": 700, fill: C.purple, "text-anchor": "middle" });
      TX(iG, 470, 374, "0.762", { "font-size": 13, fill: C.purple, "text-anchor": "middle" });
      makeArrow(iG, C.purple, 2).set(470, 304, 470, 258);
      var oG = S("g", { opacity: 0 }, g);
      S("circle", { cx: 700, cy: 250, r: 24, fill: C.bg, stroke: C.orange, "stroke-width": 2.5 }, oG);
      TX(oG, 700, 256, "o", { "font-size": 18, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
      TX(oG, 700, 296, "0.731", { "font-size": 13, fill: C.orange, "text-anchor": "middle" });
      makeArrow(oG, C.orange, 2.5).set(724, 250, 880, 250);
      TX(oG, 900, 256, "h", { "font-size": 18, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 240, c: C.teal, label: "cell state c" },
        { x: 500, c: C.purple, label: "tanh(c)" },
        { x: 760, c: C.orange, label: "hidden h" }
      ]);
      ctr.set(["0.557", "0.506", "0.370"]);
      function update(e) {
        note.setAttribute("opacity", ap(e, 0.02));
        cG.setAttribute("opacity", ap(e, 0.12));
        fG.setAttribute("opacity", ap(e, 0.3));
        iG.setAttribute("opacity", ap(e, 0.46));
        oG.setAttribute("opacity", ap(e, 0.62));
      }
      return { update: update };
    });

  /* ============ scene 3 — forget gate over five steps ============ */
  step("The forget gate decides whether five steps of writes accumulate or wash out.",
    "same writes, different gates, very different memory",
    function (g) {
      var note = TX(g, 480, 112, "five identical writes; the forget gate decides what survives", { "font-size": 15, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var top = [50, 95, 136, 172, 205];
      var bot = [50, 75, 88, 94, 97];
      var bG = S("g", { opacity: 0 }, g);
      S("line", { x1: 160, y1: 380, x2: 900, y2: 380, stroke: C.line, "stroke-width": 2 }, bG);
      var t1 = [], t2 = [], i;
      for (i = 0; i < 5; i++) {
        var gx = 180 + i * 140;
        t1.push(S("rect", { x: gx, y: 380, width: 48, height: 0, rx: 3, fill: C.teal }, bG));
        t2.push(S("rect", { x: gx + 56, y: 380, width: 48, height: 0, rx: 3, fill: C.orange }, bG));
      }
      var lG = S("g", { opacity: 0 }, g);
      S("rect", { x: 560, y: 132, width: 14, height: 14, rx: 3, fill: C.teal }, lG);
      TX(lG, 582, 144, "forget 0.9: keeps", { "font-size": 14, fill: C.teal });
      S("rect", { x: 560, y: 160, width: 14, height: 14, rx: 3, fill: C.orange }, lG);
      TX(lG, 582, 172, "forget 0.5: washes", { "font-size": 14, fill: C.orange });
      var ctr = makeCounters(g, [
        { x: 240, c: C.teal, label: "kept memory after 5 writes" },
        { x: 500, c: C.orange, label: "washed memory after 5 writes" },
        { x: 760, c: C.purple, label: "written per step" }
      ]);
      ctr.set(["0.410", "0.194", "0.1"]);
      function update(e) {
        note.setAttribute("opacity", ap(e, 0.02));
        lG.setAttribute("opacity", ap(e, 0.1));
        var gr = ease(ap(e, 0.16));
        bG.setAttribute("opacity", gr);
        for (i = 0; i < 5; i++) {
          t1[i].setAttribute("height", top[i] * gr);
          t1[i].setAttribute("y", 380 - top[i] * gr);
          t2[i].setAttribute("height", bot[i] * gr);
          t2[i].setAttribute("y", 380 - bot[i] * gr);
        }
      }
      return { update: update };
    });

  /* ============ scene 4 — sigmoid gates: saturated valves ============ */
  step("Sigmoid gates: shut, alive, or stuck open — saturated valves kill gradients.",
    "initialize so gates start mid-range, alive",
    function (g) {
      var note = TX(g, 480, 112, "sigmoid gate: shut, alive, or stuck open — saturated valves kill gradients", { "font-size": 15, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var axG = S("g", { opacity: 0 }, g);
      S("line", { x1: 150, y1: 340, x2: 750, y2: 340, stroke: C.line, "stroke-width": 2 }, axG);
      TX(axG, 760, 346, "z", { "font-size": 15, fill: C.dim });
      TX(axG, 140, 240, "gate value", { "font-size": 13, fill: C.dim, "text-anchor": "end" });
      var cG = S("g", { opacity: 0 }, g);
      var d = [], i;
      for (i = 0; i <= 60; i++) {
        var z = -6 + 12 * i / 60;
        var sig = 1 / (1 + Math.exp(-z));
        d.push((i ? "L" : "M") + (450 + 50 * z).toFixed(1) + " " + (340 - 200 * sig).toFixed(1));
      }
      S("path", { d: d.join(" "), fill: "none", stroke: C.blue, "stroke-width": 2.5 }, cG);
      var dG = S("g", { opacity: 0 }, g);
      var dots = [[250, 336.4, C.red], [450, 240, C.teal], [650, 143.6, C.orange]];
      for (i = 0; i < 3; i++) {
        S("circle", { cx: dots[i][0], cy: dots[i][1], r: 6, fill: dots[i][2] }, dG);
      }
      TX(dG, 250, 372, "z = -4", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      TX(dG, 450, 274, "z = 0", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      TX(dG, 650, 126, "z = 4", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 240, c: C.red, label: "gate value when shut" },
        { x: 500, c: C.teal, label: "gate value in the middle" },
        { x: 760, c: C.orange, label: "gate value when stuck open" }
      ]);
      ctr.set(["0.018", "0.500", "0.982"]);
      function update(e) {
        note.setAttribute("opacity", ap(e, 0.02));
        axG.setAttribute("opacity", ap(e, 0.12));
        cG.setAttribute("opacity", ap(e, 0.28));
        dG.setAttribute("opacity", ap(e, 0.5));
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
    TX(svg, 40, 54, "RNNs & LSTMs: memory over time", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Toy step: x = 1, gates 0.731, cell 0.557, hidden 0.370; plain-RNN trace falls 0.5 per step.", { "font-size": 17, fill: C.sub });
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

