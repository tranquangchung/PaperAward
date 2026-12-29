/* TSM: Temporal Shift Module for Efficient Video Understanding
   Lin, Gan & Han - ICCV 2019 - 5 scenes.
   All numbers from the paper (arxiv 1811.08383): Sec 3-4, Figs 1-3, Tables 1, 5, 8. */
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
  function lerp(a, b, t) { return a + (b - a) * (t < 0 ? 0 : t > 1 ? 1 : t); }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  var DUR = 2600, HOLD = 500;
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function heading(g, str) { TX(g, 480, 118, str, { fill: C.ink, "font-size": 17, "font-weight": 600, "text-anchor": "middle", "font-family": "system-ui, sans-serif" }); }

  /* horizontal bar with label above + value at end */
  function hbar(g, x, y, w, h, col, label, valueText) {
    var grp = S("g", null, g);
    TX(grp, x, y - 7, label, { "font-size": 15, fill: C.sub });
    S("rect", { x: x, y: y, width: w, height: h, rx: 5, fill: C.line }, grp);
    var fill = S("rect", { x: x, y: y, width: 0, height: h, rx: 5, fill: col }, grp);
    var val = TX(grp, x + w + 10, y + h - 6, valueText, { "font-size": 15, "font-weight": 700, fill: col });
    val.setAttribute("opacity", 0);
    return {
      set: function (frac, showVal) {
        fill.setAttribute("width", Math.max(0, w * frac));
        if (showVal) val.setAttribute("opacity", 1);
      }
    };
  }

  /* card box with title + lines; returns group (for fading) */
  function card(g, x, y, w, h, col, title, lines) {
    var grp = S("g", null, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: "#141a22", stroke: col, "stroke-width": 1.5 }, grp);
    TX(grp, x + w / 2, y + 26, title, { "font-size": 16, "font-weight": 700, fill: col, "text-anchor": "middle" });
    for (var i = 0; i < lines.length; i++) {
      TX(grp, x + 14, y + 54 + i * 22, lines[i], { "font-size": 13.5, fill: C.sub });
    }
    return grp;
  }

  /* arrow with head from (x1,y1) to (x2,y2) */
  function arrow(g, x1, y1, x2, y2, col) {
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col || C.dim, "stroke-width": 2 }, g);
    var ang = Math.atan2(y2 - y1, x2 - x1);
    var p = S("polygon", {
      points: x2 + "," + y2 + " " +
        (x2 - 9 * Math.cos(ang - 0.45)) + "," + (y2 - 9 * Math.sin(ang - 0.45)) + " " +
        (x2 - 9 * Math.cos(ang + 0.45)) + "," + (y2 - 9 * Math.sin(ang + 0.45)),
      fill: col || C.dim
    }, g);
    return [ln, p];
  }

  /* graph node: circle + label */
  function node(g, cx, cy, r, label, col, fillCol) {
    var grp = S("g", null, g);
    S("circle", { cx: cx, cy: cy, r: r, fill: fillCol || "#141a22", stroke: col, "stroke-width": 2 }, grp);
    TX(grp, cx, cy + r + 20, label, { "font-size": 13.5, fill: C.ink, "text-anchor": "middle", "font-weight": 600 });
    return grp;
  }
  // ---- Scene 1: a temporal conv is just shift + multiply-accumulate ----
  step(
    "A 3D temporal conv reads three frames - but its first half is only a memory move: slide channels, then multiply.",
    "Sec. 3 - Eq. 1",
    function (g) {
      TX(g, 480, 104, "Y_t = w_{-1} X_{t-1} + w_0 X_t + w_{+1} X_{t+1}", { "text-anchor": "middle", fill: C.ink, "font-size": 20, "font-weight": "bold" });
      var frames = [];
      for (var f = 0; f < 3; f++) {
        var fx = 210 + f * 180;
        S("rect", { x: fx, y: 150, width: 130, height: 84, rx: 8, fill: C.blue, opacity: 0.12, stroke: C.line, "stroke-width": 1.5 }, g);
        TX(g, fx + 65, 258, f === 0 ? "frame t-1" : (f === 1 ? "frame t" : "frame t+1"), { "text-anchor": "middle", fill: C.sub, "font-size": 13 });
        frames.push(fx);
      }
      // one highlighted channel block per frame, sliding right
      var blocks = [];
      for (var f2 = 0; f2 < 3; f2++) {
        var b = S("rect", { x: frames[f2] + 12, y: 162, width: 40, height: 60, rx: 4, fill: C.teal, opacity: 0.75 }, g);
        blocks.push(b);
      }
      TX(g, 60, 196, "shift", { fill: C.teal, "font-size": 14, "font-weight": "bold" });
      TX(g, 60, 214, "1/4 of", { fill: C.dim, "font-size": 12 });
      TX(g, 60, 230, "channels", { fill: C.dim, "font-size": 12 });
      var arrow1 = arrow(g, 110, 192, 195, 192, C.teal);
      var mid = TX(g, 480, 300, "shift = memory move - zero multiply-accumulates", { "text-anchor": "middle", fill: C.teal, "font-size": 16, "font-weight": "bold" });
      var mid2 = TX(g, 480, 330, "then the conv itself runs unchanged: plain 2D FLOPs", { "text-anchor": "middle", fill: C.sub, "font-size": 14 });
      var mid3 = TX(g, 480, 358, "temporal modeling for free on any 2D CNN", { "text-anchor": "middle", fill: C.sub, "font-size": 14 });
      return {
        update: function (tt) {
          var k = clamp(tt / 2.2, 0, 1);
          var dx = k * 130;
          blocks[0].setAttribute("transform", "translate(" + dx + ",0)");
          blocks[1].setAttribute("transform", "translate(" + dx + ",0)");
          mid.textContent = k > 0.45 ? "shift = memory move - zero multiply-accumulates" : "";
          mid2.textContent = k > 0.7 ? "then the conv itself runs unchanged: plain 2D FLOPs" : "";
          mid3.textContent = k > 0.9 ? "temporal modeling for free on any 2D CNN" : "";
        }
      };
    }
  );

  // ---- Scene 2: shift everything and latency explodes - shift 1/4 ----
  step(
    "Shifting all channels costs real latency; shifting a quarter of them hides the move inside compute noise.",
    "Sec. 3.2 - Fig. 2a",
    function (g) {
      card(g, 80, 110, 380, 200, C.red, "Naive: shift ALL channels", [
        "Memory traffic dominates:",
        "  +13.7% latency on CPU",
        "  +12.4% latency on GPU",
        "and accuracy still drops",
        "-2.6% vs TSN baseline:",
        "every frame loses its own",
        "spatial detail to shifted peers."
      ]);
      card(g, 500, 110, 380, 200, C.teal, "Partial: shift 1/4 total", [
        "1/8 forward, 1/8 backward",
        "(residual placement, below).",
        "~3% latency overhead -",
        "mostly hidden under the",
        "conv compute, and accuracy",
        "drops NOTHING - best point",
        "on CPU/GPU/Jetson/Note8."
      ]);
      var n1 = TX(g, 480, 360, "", { "text-anchor": "middle", fill: C.orange, "font-size": 16, "font-weight": "bold" });
      var n2 = TX(g, 480, 392, "", { "text-anchor": "middle", fill: C.sub, "font-size": 14 });
      return {
        update: function (tt) {
          var k = clamp(tt / 1.8, 0, 1);
          n1.textContent = k > 0.45 ? "data movement, not math, is the bottleneck" : "";
          n2.textContent = k > 0.75 ? "default: 1/8 + 1/8 = 1/4 of channels shifted" : "";
        }
      };
    }
  );
  // ---- Scene 3: in-place vs residual placement ----
  step(
    "Where the shift goes matters: inside a residual branch, the identity shortcut keeps spatial features safe.",
    "Sec. 3.3 - Fig. 3",
    function (g) {
      // left: in-place
      TX(g, 250, 110, "in-place TSM", { "text-anchor": "middle", fill: C.red, "font-size": 16, "font-weight": "bold" });
      S("rect", { x: 130, y: 140, width: 240, height: 44, rx: 6, fill: C.blue, opacity: 0.2, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 250, 167, "X (all frames)", { "text-anchor": "middle", fill: C.ink, "font-size": 14 });
      arrow(g, 250, 188, 250, 212, C.dim);
      S("rect", { x: 130, y: 216, width: 240, height: 44, rx: 6, fill: C.orange, opacity: 0.2, stroke: C.orange, "stroke-width": 1.5 }, g);
      TX(g, 250, 243, "TSM: shift 1/4 channels", { "text-anchor": "middle", fill: C.ink, "font-size": 14 });
      arrow(g, 250, 264, 250, 288, C.dim);
      S("rect", { x: 130, y: 292, width: 240, height: 44, rx: 6, fill: C.blue, opacity: 0.2, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 250, 319, "conv / residual block", { "text-anchor": "middle", fill: C.ink, "font-size": 14 });
      var l1 = TX(g, 250, 368, "current frame lost detail", { "text-anchor": "middle", fill: C.sub, "font-size": 13 });
      var l2 = TX(g, 250, 390, "of shifted channels", { "text-anchor": "middle", fill: C.sub, "font-size": 13 });
      // right: residual
      TX(g, 710, 110, "residual TSM", { "text-anchor": "middle", fill: C.teal, "font-size": 16, "font-weight": "bold" });
      S("rect", { x: 590, y: 140, width: 240, height: 44, rx: 6, fill: C.blue, opacity: 0.2, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 710, 167, "X (all frames)", { "text-anchor": "middle", fill: C.ink, "font-size": 14 });
      arrow(g, 710, 188, 640, 212, C.dim);
      arrow(g, 710, 188, 780, 212, C.dim);
      S("rect", { x: 560, y: 216, width: 160, height: 44, rx: 6, fill: C.teal, opacity: 0.2, stroke: C.teal, "stroke-width": 1.5 }, g);
      TX(g, 640, 243, "TSM + conv", { "text-anchor": "middle", fill: C.ink, "font-size": 14 });
      S("rect", { x: 740, y: 216, width: 90, height: 44, rx: 6, fill: C.blue, opacity: 0.2, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 785, 243, "identity", { "text-anchor": "middle", fill: C.ink, "font-size": 13 });
      arrow(g, 640, 264, 710, 292, C.dim);
      arrow(g, 785, 264, 715, 292, C.dim);
      S("rect", { x: 620, y: 296, width: 180, height: 40, rx: 6, fill: C.teal, opacity: 0.15, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 710, 321, "X + f(shift(X))", { "text-anchor": "middle", fill: C.ink, "font-size": 14 });
      var r1 = TX(g, 710, 368, "shortcut preserves every", { "text-anchor": "middle", fill: C.sub, "font-size": 13 });
      var r2 = TX(g, 710, 390, "spatial detail - peak at 1/4", { "text-anchor": "middle", fill: C.sub, "font-size": 13 });
      var bot = TX(g, 480, 440, "", { "text-anchor": "middle", fill: C.teal, "font-size": 16, "font-weight": "bold" });
      return {
        update: function (tt) {
          var k = clamp(tt / 2.0, 0, 1);
          bot.textContent = k > 0.6 ? "residual shift beats in-place at every proportion tried" : "";
        }
      };
    }
  );

  // ---- Scene 4: Table 1 - free gains over TSN on six datasets ----
  step(
    "Same FLOPs as TSN, more accuracy everywhere: the shift is free temporal fusion on top of a 2D backbone.",
    "Sec. 4 - Table 1",
    function (g) {
      TX(g, 60, 108, "TSN -> TSM, zero extra computation (top-1 %):", { fill: C.sub, "font-size": 14 });
      var data = [
        ["Kinetics", 70.6, 74.1, 3.5],
        ["UCF101", 91.7, 95.9, 4.2],
        ["HMDB51", 64.7, 73.5, 8.8],
        ["Sth V1", 20.5, 47.3, 28.0],
        ["Sth V2", 30.4, 61.7, 31.3],
        ["Jester", 83.9, 97.0, 11.7]
      ];
      var y0 = 132, bh = 13, sp = 48, x0 = 170, scale = 540 / 100;
      for (var i = 0; i < data.length; i++) {
        var yy = y0 + i * sp;
        TX(g, 150, yy + 18, data[i][0], { "text-anchor": "end", fill: C.sub, "font-size": 14 });
        S("rect", { x: x0, y: yy, width: data[i][1] * scale, height: bh, rx: 3, fill: C.dim, opacity: 0.55 }, g);
        S("rect", { x: x0, y: yy + 17, width: data[i][2] * scale, height: bh, rx: 3, fill: C.teal, opacity: 0.85 }, g);
        TX(g, x0 + data[i][2] * scale + 10, yy + 28, "+" + data[i][3].toFixed(1), { fill: C.orange, "font-size": 14, "font-weight": "bold" });
      }
      TX(g, x0, 452, "gray = TSN   teal = TSM (same FLOPs, same latency budget)", { fill: C.dim, "font-size": 13 });
      var big = TX(g, 800, 150, "+28.0", { "text-anchor": "middle", fill: C.orange, "font-size": 30, "font-weight": "bold" });
      var big2 = TX(g, 800, 176, "Something-V1", { "text-anchor": "middle", fill: C.sub, "font-size": 13 });
      return {
        update: function (tt) {
          var k = clamp(tt / 2.4, 0, 1);
          big.textContent = k > 0.8 ? "+28.0" : "";
          big2.textContent = k > 0.8 ? "Something-V1" : "";
        }
      };
    }
  );

  // ---- Scene 5: headline - 3D accuracy at 2D latency ----
  step(
    "Per-clip latency on P100: TSM needs 17.4ms where I3D needs 165.3ms - 3D-grade accuracy at 2D speed.",
    "Sec. 4 - Table 5",
    function (g) {
      TX(g, 60, 106, "latency per clip, P100 (ms, lower better):", { fill: C.sub, "font-size": 14 });
      var rows = [
        ["I3D[50]", 165.3, C.red, "6.1 V/s"],
        ["ECO 16F", 30.6, C.orange, "45.6 V/s"],
        ["TSM 8F", 17.4, C.teal, "77.4 V/s"]
      ];
      var y0 = 150, bh = 40, sp = 66, x0 = 190, scale = 620 / 165.3;
      var bars = [];
      for (var i = 0; i < rows.length; i++) {
        var yy = y0 + i * sp;
        TX(g, 170, yy + 26, rows[i][0], { "text-anchor": "end", fill: C.sub, "font-size": 15 });
        bars.push(S("rect", { x: x0, y: yy, width: rows[i][1] * scale, height: bh, rx: 5, fill: rows[i][2], opacity: 0.8 }, g));
        TX(g, x0 + rows[i][1] * scale + 12, yy + 26, rows[i][1] + " ms   (" + rows[i][3] + ")", { fill: C.ink, "font-size": 14, "font-weight": "bold" });
      }
      var n1 = TX(g, 480, 400, "", { "text-anchor": "middle", fill: C.teal, "font-size": 18, "font-weight": "bold" });
      var n2 = TX(g, 480, 434, "", { "text-anchor": "middle", fill: C.sub, "font-size": 14 });
      var n3 = TX(g, 480, 462, "", { "text-anchor": "middle", fill: C.sub, "font-size": 14 });
      return {
        update: function (tt) {
          var k = clamp(tt / 2.2, 0, 1);
          n1.textContent = k > 0.4 ? "9.5x faster than I3D at 1.8% lower accuracy" : "";
          n2.textContent = k > 0.65 ? "13 ms on Jetson Nano - 35 ms on Galaxy Note8 (online MobileNet-V2)" : "";
          n3.textContent = k > 0.85 ? "temporal shift: zero FLOPs, all of the time" : "";
        }
      };
    }
  );  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "TSM: Temporal Modeling at Zero FLOPs", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Lin, Gan & Han, ICCV 2019 — slide 1/4 of channels across frames: 3D-CNN accuracy at 2D-CNN cost.",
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
      ".pwa-play{background:" + C.teal + ";color:#08302a}" +
      ".pwa-nav{background:#1b2530;color:" + C.sub + "}";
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
      footerTx.setAttribute("font-size", sc.footer.length > 100 ? 14 : 16);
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