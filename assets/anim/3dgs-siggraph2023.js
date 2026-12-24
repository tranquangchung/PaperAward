/* 3DGS: real-time radiance fields in 41 minutes — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/3dgs-siggraph2023.js"></script>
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
  /* arrow: horizontal line with head at right end; .grow(e) animates it 0→1 */
  function arrow(g, x, y, len, color, w) {
    var grp = S("g", {}, g);
    var ln = S("line", { x1: x, y1: y, x2: x + 2, y2: y, stroke: color, "stroke-width": w || 3 }, grp);
    var hd = S("path", { d: "M" + (x + len) + " " + y + " l-9 -5 v10 z", fill: color, opacity: 0 }, grp);
    return {
      g: grp,
      grow: function (e) {
        ln.setAttribute("x2", x + Math.max(2, len * e - 9));
        hd.setAttribute("transform", "translate(" + (-(1 - e) * len) + ",0)");
        hd.setAttribute("opacity", e > 0.03 ? 1 : 0);
      }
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
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  step("The scene is no longer a network — it is 1 to 5 million ellipses.",
    "each Gaussian carries position, scale, rotation, opacity, and learned color",
    function (g) {
      var rnd = mulberry32(11);
      var cols = [C.teal, C.blue, C.orange, C.red, C.sub];
      var i, gs = [], ops = [];
      for (i = 0; i < 42; i++) {
        var x = 100 + rnd() * 760, y = 150 + rnd() * 200;
        var rx2 = 10 + rnd() * 26, ry2 = 5 + rnd() * 12;
        var rot = rnd() * 180;
        var col = cols[Math.floor(rnd() * 5)];
        var el = S("ellipse", { cx: x, cy: y, rx: rx2, ry: ry2, fill: col, opacity: 0, transform: "rotate(" + rot.toFixed(1) + " " + x.toFixed(1) + " " + y.toFixed(1) + ")" }, g);
        gs.push(el);
        ops.push(0.35 + rnd() * 0.25);
      }
      var n1 = TX(g, 150, 386, "initialized from the sparse SfM point cloud —", { "font-size": 14, fill: C.dim, opacity: 0 });
      var n2 = TX(g, 150, 406, "random init loses 5.6 PSNR", { "font-size": 14, fill: C.dim, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "Gaussians (1-5 million)" },
        { x: 480, c: C.ink, label: "optimization steps" },
        { x: 780, c: C.orange, label: "training time (NeRF: 48h)" }
      ]);
      return {
        update: function (t) {
          var i2;
          for (i2 = 0; i2 < gs.length; i2++) {
            gs[i2].setAttribute("opacity", ops[i2] * ease(clamp((t * 1.4 - (i2 % 42) * 0.012) / 0.25, 0, 1)));
          }
          var ne = ease(clamp((t - 0.7) / 0.2, 0, 1));
          n1.setAttribute("opacity", ne);
          n2.setAttribute("opacity", ne);
          ctr.set([
            String(Math.round(5 * ease(clamp(t / 0.6, 0, 1)))) + "M",
            String(Math.round(30000 * ease(clamp((t - 0.2) / 0.5, 0, 1)))).replace(/\B(?=(\d{3})+(?!\d))/g, ","),
            "41m33s"
          ]);
        }
      };
    });

  step("Render by sorted splatting: tiles, one depth sort, blend front-to-back.",
    "16x16 tiles, one GPU radix sort per image — that shortcut is what makes it real-time",
    function (g) {
      TX(g, 380, 148, "one pixel's ray: three overlapping splats (toy numbers)", { "text-anchor": "middle", "font-size": 15, "font-weight": 700, fill: C.ink });
      var splats = [
        { x: 200, c: 0.8, a: 0.5, fill: "#cccccc" },
        { x: 320, c: 0.4, a: 0.5, fill: "#666666" },
        { x: 440, c: 0.2, a: 1.0, fill: "#333333" }
      ];
      var i, els = [];
      for (i = 0; i < 3; i++) {
        var el = S("ellipse", { cx: splats[i].x, cy: 240, rx: 72, ry: 46, fill: splats[i].fill, opacity: 0, stroke: C.line, "stroke-width": 1 }, g);
        els.push(el);
        TX(g, splats[i].x, 316, "c = " + splats[i].c.toFixed(1), { "text-anchor": "middle", "font-size": 14, fill: C.sub, opacity: 0 });
        TX(g, splats[i].x, 336, "alpha = " + splats[i].a.toFixed(1), { "text-anchor": "middle", "font-size": 14, fill: C.dim, opacity: 0 });
      }
      var ar = arrow(g, 520, 240, 60, C.teal, 2.5);
      var pix = S("rect", { x: 610, y: 195, width: 90, height: 90, rx: 4, fill: "#8c8c8c", opacity: 0, stroke: C.line, "stroke-width": 1.5 }, g);
      var pv = TX(g, 655, 316, "C = 0.55", { "text-anchor": "middle", "font-size": 17, "font-weight": 800, fill: C.teal, opacity: 0 });
      var tileG = S("g", { opacity: 0 }, g);
      var tx2, ty2;
      for (tx2 = 0; tx2 < 8; tx2++) {
        for (ty2 = 0; ty2 < 8; ty2++) {
          S("rect", { x: 770 + tx2 * 11, y: 180 + ty2 * 11, width: 10, height: 10, fill: (tx2 + ty2) % 2 ? "#1a232e" : "#223040", stroke: C.line, "stroke-width": 0.5 }, tileG);
        }
      }
      TX(g, 814, 296, "16x16 tiles", { "text-anchor": "middle", "font-size": 14, fill: C.sub });
      TX(g, 814, 316, "one sort / image", { "text-anchor": "middle", "font-size": 14, fill: C.dim });
      var f1 = TX(g, 380, 392, "C = 0.8·0.5 + 0.4·0.5·0.5 + 0.2·1.0·0.5·0.5 = 0.40 + 0.10 + 0.05 = 0.55", { "text-anchor": "middle", "font-size": 14, fill: C.teal, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "pixel color C (toy)" },
        { x: 480, c: C.ink, label: "tiles per frame" },
        { x: 780, c: C.orange, label: "depth sorts per frame" }
      ]);
      return {
        update: function (t) {
          var i2;
          for (i2 = 0; i2 < 3; i2++) {
            els[i2].setAttribute("opacity", ease(clamp((t * 1.5 - i2 * 0.15) / 0.2, 0, 1)));
          }
          ar.grow(ease(clamp((t - 0.5) / 0.15, 0, 1)));
          pix.setAttribute("opacity", ease(clamp((t - 0.6) / 0.2, 0, 1)));
          pv.setAttribute("opacity", ease(clamp((t - 0.72) / 0.15, 0, 1)));
          tileG.setAttribute("opacity", ease(clamp((t - 0.3) / 0.2, 0, 1)));
          f1.setAttribute("opacity", ease(clamp((t - 0.78) / 0.18, 0, 1)));
          ctr.set([
            (0.55 * ease(clamp((t - 0.6) / 0.25, 0, 1))).toFixed(2),
            "256",
            "1"
          ]);
        }
      };
    });
  step("Optimize every parameter directly — the loss touches geometry, no network in between.",
    "loss = 0.8 L1 + 0.2 D-SSIM · Adam · 30,000 iterations · SH color bands introduced progressively",
    function (g) {
      var fm = TX(g, 480, 168, "loss = 0.8 · L1 + 0.2 · D-SSIM", { "text-anchor": "middle", "font-size": 22, "font-weight": 800, fill: C.ink });
      var lb = S("g", { opacity: 0 }, g);
      S("rect", { x: 360, y: 196, width: 240, height: 54, rx: 10, fill: "rgba(244,88,122,0.1)", stroke: C.red, "stroke-width": 1.5 }, lb);
      TX(lb, 480, 220, "rendered image vs photo", { "text-anchor": "middle", "font-size": 14, fill: C.sub });
      TX(lb, 480, 240, "gradients flow straight down", { "text-anchor": "middle", "font-size": 14, "font-weight": 700, fill: C.red });
      var chips = ["position", "scale", "rotation q", "opacity", "SH color"];
      var i, ars = [], cg = [];
      for (i = 0; i < 5; i++) {
        var cx = 105 + i * 190;
        var c = S("g", { opacity: 0 }, g);
        S("rect", { x: cx - 82, y: 320, width: 164, height: 48, rx: 8, fill: "#131a22", stroke: C.teal, "stroke-width": 1.5 }, c);
        TX(c, cx, 350, chips[i], { "text-anchor": "middle", "font-size": 15, "font-weight": 700, fill: C.teal });
        cg.push(c);
        var a = arrow(g, cx, 262, 44, C.orange, 2);
        a.g.setAttribute("transform", "rotate(90 " + cx + " 262)");
        ars.push(a);
      }
      var ctr = makeCounters(g, [
        { x: 180, c: C.ink, label: "weight on L1" },
        { x: 480, c: C.ink, label: "weight on D-SSIM" },
        { x: 780, c: C.teal, label: "iterations (low-res warm-up first)" }
      ]);
      return {
        update: function (t) {
          var i2;
          lb.setAttribute("opacity", ease(clamp((t - 0.15) / 0.2, 0, 1)));
          for (i2 = 0; i2 < 5; i2++) {
            ars[i2].grow(ease(clamp((t - 0.3 - i2 * 0.07) / 0.15, 0, 1)));
            cg[i2].setAttribute("opacity", ease(clamp((t - 0.4 - i2 * 0.07) / 0.15, 0, 1)));
          }
          ctr.set([
            "0.8",
            "0.2",
            String(Math.round(30000 * ease(clamp((t - 0.5) / 0.4, 0, 1)))).replace(/\B(?=(\d{3})+(?!\d))/g, ",")
          ]);
        }
      };
    });

  step("Densify adaptively: splats multiply where the reconstruction is worst.",
    "every 100 iterations: gradient > 0.0002 triggers cloning (small) or splitting (large)",
    function (g) {
      TX(g, 230, 156, "one large splat smears an edge", { "text-anchor": "middle", "font-size": 15, "font-weight": 700, fill: C.sub });
      S("rect", { x: 100, y: 176, width: 260, height: 140, rx: 8, fill: "#10161d", stroke: C.line, "stroke-width": 1.5 }, g);
      var big = S("ellipse", { cx: 230, cy: 246, rx: 104, ry: 34, fill: C.blue, opacity: 0.5 }, g);
      var ar = arrow(g, 390, 246, 150, C.orange, 3);
      var at = TX(g, 465, 224, "split", { "text-anchor": "middle", "font-size": 15, "font-weight": 800, fill: C.orange, opacity: 0 });
      var asub = TX(g, 465, 300, "scale / 1.6", { "text-anchor": "middle", "font-size": 14, fill: C.dim, opacity: 0 });
      TX(g, 730, 156, "two splats re-sample the edge", { "text-anchor": "middle", "font-size": 15, "font-weight": 700, fill: C.sub });
      S("rect", { x: 600, y: 176, width: 260, height: 140, rx: 8, fill: "#10161d", stroke: C.line, "stroke-width": 1.5 }, g);
      var s1 = S("ellipse", { cx: 730, cy: 216, rx: 56, ry: 16, fill: C.teal, opacity: 0 }, g);
      var s2 = S("ellipse", { cx: 730, cy: 276, rx: 56, ry: 16, fill: C.teal, opacity: 0 }, g);
      var rule = TX(g, 480, 356, "clone small splats, split large ones, prune floaters — every 3000 steps opacity resets", { "text-anchor": "middle", "font-size": 14, fill: C.dim, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.ink, label: "iterations between densify" },
        { x: 480, c: C.orange, label: "view-space gradient threshold" },
        { x: 780, c: C.teal, label: "split factor phi" }
      ]);
      return {
        update: function (t) {
          ar.grow(ease(clamp((t - 0.1) / 0.2, 0, 1)));
          at.setAttribute("opacity", ease(clamp((t - 0.25) / 0.15, 0, 1)));
          asub.setAttribute("opacity", ease(clamp((t - 0.3) / 0.15, 0, 1)));
          var e = ease(clamp((t - 0.35) / 0.25, 0, 1));
          big.setAttribute("opacity", 0.5 - 0.35 * e);
          big.setAttribute("rx", 104 - 48 * e);
          big.setAttribute("ry", 34 - 18 * e);
          s1.setAttribute("opacity", e);
          s2.setAttribute("opacity", e);
          rule.setAttribute("opacity", ease(clamp((t - 0.65) / 0.2, 0, 1)));
          ctr.set([
            "100",
            "0.0002",
            "1.6"
          ]);
        }
      };
    });
  step("Result: NeRF-level quality in 41 minutes — rendered 2,233x faster.",
    "real numbers (Table): Mip-NeRF360 average over the nine test scenes",
    function (g) {
      var rows = [
        { lab: "Plenoxels", v: 23.08, c: C.dim },
        { lab: "InstantNGP-Base", v: 25.30, c: C.dim },
        { lab: "InstantNGP-Big", v: 25.59, c: C.dim },
        { lab: "Mip-NeRF360", v: 27.69, c: C.red },
        { lab: "Ours-7K", v: 25.60, c: C.blue },
        { lab: "Ours-30K", v: 27.21, c: C.teal, hot: true }
      ];
      var i;
      for (i = 0; i < 6; i++) {
        var y = 148 + i * 42;
        TX(g, 240, y + 19, rows[i].lab, { "text-anchor": "end", "font-size": 14, "font-weight": rows[i].hot ? 800 : 400, fill: rows[i].hot ? C.ink : C.sub });
        var w = (rows[i].v - 20) / 8 * 330;
        var bar = S("rect", { x: 256, y: y, width: 0, height: rows[i].hot ? 28 : 24, rx: 4, fill: rows[i].c, opacity: rows[i].hot ? 0.9 : 0.5 }, g);
        var vl = TX(g, 256 + w + 10, y + 19, rows[i].v.toFixed(2), { "font-size": 15, "font-weight": 700, fill: rows[i].hot ? C.teal : (rows[i].c === C.dim ? C.sub : rows[i].c), opacity: 0 });
        rows[i].bar = bar; rows[i].w = w; rows[i].vl = vl;
      }
      var rnote = TX(g, 420, 402, "PSNR, higher is better (Ours-30K: 27.21 vs Mip-NeRF360 27.69 — and SSIM wins 0.815 vs 0.792)", { "text-anchor": "middle", "font-size": 14, fill: C.dim, opacity: 0 });
      var bd = S("g", { opacity: 0 }, g);
      S("rect", { x: 700, y: 156, width: 190, height: 104, rx: 8, fill: "rgba(45,212,167,0.1)", stroke: C.teal, "stroke-width": 1.5 }, bd);
      TX(bd, 795, 192, "134 fps", { "text-anchor": "middle", "font-size": 24, "font-weight": 800, fill: C.teal });
      TX(bd, 795, 218, "vs 0.06 fps (2,233x)", { "text-anchor": "middle", "font-size": 14, fill: C.sub });
      TX(bd, 795, 240, "48h training -> 41m33s", { "text-anchor": "middle", "font-size": 14, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "Ours-30K PSNR" },
        { x: 480, c: C.teal, label: "fps at 1080p" },
        { x: 780, c: C.orange, label: "training (Mip-NeRF360: 48h)" }
      ]);
      return {
        update: function (t) {
          var i2;
          for (i2 = 0; i2 < 6; i2++) {
            var e = ease(clamp((t * 1.3 - i2 * 0.09) / 0.25, 0, 1));
            rows[i2].bar.setAttribute("width", rows[i2].w * e);
            rows[i2].vl.setAttribute("opacity", e > 0.95 ? 1 : 0);
          }
          var ne = ease(clamp((t - 0.75) / 0.2, 0, 1));
          rnote.setAttribute("opacity", ne);
          ctr.set([
            (27.21 * ease(clamp(t / 0.6, 0, 1))).toFixed(2),
            String(Math.round(134 * ease(clamp((t - 0.3) / 0.4, 0, 1)))),
            "41m33s"
          ]);
          bd.setAttribute("opacity", ne);
        }
      };
    });

  /* ============ mount ============ */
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
    TX(svg, 40, 54, "3DGS: real-time radiance fields in 41 minutes", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Trade the neural network for millions of ellipses and one sorted splatting pass.", { "font-size": 17, fill: C.sub });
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