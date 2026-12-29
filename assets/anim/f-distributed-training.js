/* Distributed training — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/f-transfer-learning.js.
 * Usage: <script src="assets/anim/f-distributed-training.js"></script>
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

  /* ============ scene 1 — data parallelism + ring all-reduce ============ */
  step("Data parallelism: every GPU holds the full model and trains on its own 256-example slice; one all-reduce averages the four gradients.",
    "the synchronized step equals one step on the full 1024 batch",
    function (g) {
      var chips = [], ags = [], glabs = [], i;
      for (i = 0; i < 4; i++) {
        var cx = 80 + i * 210;
        var cg = S("g", {}, g);
        S("rect", { x: cx, y: 130, width: 170, height: 56, rx: 10, fill: "#141b23", stroke: C.purple, "stroke-width": 1.5 }, cg);
        TX(cg, cx + 85, 154, "GPU " + i, { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        TX(cg, cx + 85, 174, "batch 256 of 1024", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
        chips.push(cg);
        var ag = S("g", { opacity: 0 }, g);
        var a = makeArrow(ag, C.blue, 2);
        a.set(cx + 85, 190, cx + 85, 246);
        ags.push(ag);
        glabs.push(TX(g, cx + 71, 226, "g" + "₁₂₃₄".charAt(i), { "font-size": 15, fill: C.sub, "text-anchor": "end", opacity: 0 }));
      }
      var bus = S("g", { opacity: 0 }, g);
      S("line", { x1: 100, y1: 260, x2: 860, y2: 260, stroke: C.blue, "stroke-width": 2.5, "stroke-linecap": "round" }, bus);
      TX(bus, 240, 288, "ring all-reduce", { "font-size": 15, fill: C.blue, "text-anchor": "middle" });
      var cag = S("g", { opacity: 0 }, g);
      var ca = makeArrow(cag, C.teal, 3);
      ca.set(480, 264, 480, 304);
      var box = S("g", { opacity: 0 }, g);
      S("rect", { x: 320, y: 308, width: 320, height: 52, rx: 10, fill: C.teal, opacity: 0.1, stroke: C.teal, "stroke-width": 1.5 }, box);
      TX(box, 480, 340, "ḡ = (g₁ + g₂ + g₃ + g₄) / 4", { "font-size": 16, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      var note = TX(g, 480, 390, "every rank gets the same ḡ and applies the same update", { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 200, c: C.purple, label: "GPUs, one model copy each" },
        { x: 480, c: C.blue, label: "examples per GPU per step" },
        { x: 780, c: C.orange, label: "sync bytes per GPU (ring)" }
      ]);
      return {
        update: function (e) {
          for (i = 0; i < 4; i++) {
            chips[i].setAttribute("opacity", ap(e, 0.04 + i * 0.05));
            ags[i].setAttribute("opacity", ap(e, 0.24 + i * 0.04));
            glabs[i].setAttribute("opacity", ap(e, 0.3 + i * 0.04));
          }
          bus.setAttribute("opacity", ap(e, 0.45));
          cag.setAttribute("opacity", ap(e, 0.55));
          box.setAttribute("opacity", ap(e, 0.62));
          note.setAttribute("opacity", ap(e, 0.78));
          ctr.set([e > 0.1 ? "4" : "…", e > 0.2 ? "256" : "…", e > 0.6 ? "900 MB" : "…"]);
        }
      };
    });

  /* ============ scene 2 — tensor parallel: split the matrix ============ */
  step("Tensor parallelism: one 4096×4096 weight is cut into four column slices; each GPU multiplies its slice and a single all-reduce sums the partial products.",
    "row-parallel layer: Y is the sum of the four partial products",
    function (g) {
      var fml = TX(g, 480, 116, "Y = Σᵢ Xᵢ · Wᵢ", { "font-size": 21, fill: C.ink, "text-anchor": "middle", "font-weight": 700, opacity: 0 });
      var slices = [], sag = [], chipG = [], i, cx;
      for (i = 0; i < 4; i++) {
        cx = 150 + i * 130;
        var sg = S("g", { opacity: 0 }, g);
        S("rect", { x: cx, y: 135, width: 120, height: 115, rx: 6, fill: C.blue, opacity: 0.13, stroke: C.blue, "stroke-width": 1.5 }, sg);
        TX(sg, cx + 60, 198, "W" + "₁₂₃₄".charAt(i), { "font-size": 17, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
        slices.push(sg);
        var ag = S("g", { opacity: 0 }, g);
        var a = makeArrow(ag, C.blue, 2);
        a.set(cx + 60, 253, cx + 60, 282);
        sag.push(ag);
        var cg = S("g", { opacity: 0 }, g);
        S("rect", { x: cx + 5, y: 286, width: 110, height: 38, rx: 8, fill: "#141b23", stroke: C.purple, "stroke-width": 1.5 }, cg);
        TX(cg, cx + 60, 311, "GPU " + i, { "font-size": 13.5, fill: C.ink, "text-anchor": "middle" });
        chipG.push(cg);
      }
      var sx = 480, sy = 372, r = 20;
      var sumG = S("g", { opacity: 0 }, g);
      S("circle", { cx: sx, cy: sy, r: r, fill: C.purple, opacity: 0.16, stroke: C.purple, "stroke-width": 1.5 }, sumG);
      TX(sumG, sx, sy + 7, "Σ", { "font-size": 20, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      var yag = S("g", { opacity: 0 }, g);
      var ya = makeArrow(yag, C.teal, 3);
      ya.set(sx + r + 2, sy, sx + r + 56, sy);
      var yTx = TX(g, sx + r + 68, sy + 7, "Y", { "font-size": 18, fill: C.ink, "font-weight": 700, opacity: 0 });
      var yNote = TX(g, sx + r + 96, sy + 5, "— every GPU ends with the same Y", { "font-size": 13, fill: C.sub, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 200, c: C.blue, label: "matrix width kept" },
        { x: 480, c: C.teal, label: "columns per GPU" },
        { x: 780, c: C.orange, label: "all-reduce per layer" }
      ]);
      /* arrows from each GPU chip to the Σ circle, computed on the edge */
      var cags = [];
      for (i = 0; i < 4; i++) {
        cx = 150 + i * 130 + 60;
        var dx = cx - sx, dy = 328 - sy;
        var len = Math.sqrt(dx * dx + dy * dy) || 1;
        var ag2 = S("g", { opacity: 0 }, g);
        var a2 = makeArrow(ag2, C.purple, 2);
        a2.set(cx, 328, sx + r * dx / len, sy + r * dy / len);
        cags.push(ag2);
      }
      return {
        update: function (e) {
          fml.setAttribute("opacity", ap(e, 0.04));
          for (i = 0; i < 4; i++) {
            slices[i].setAttribute("opacity", ap(e, 0.12 + i * 0.07));
            sag[i].setAttribute("opacity", ap(e, 0.42 + i * 0.03));
            chipG[i].setAttribute("opacity", ap(e, 0.46 + i * 0.03));
            cags[i].setAttribute("opacity", ap(e, 0.6 + i * 0.03));
          }
          sumG.setAttribute("opacity", ap(e, 0.74));
          yag.setAttribute("opacity", ap(e, 0.82));
          yTx.setAttribute("opacity", ap(e, 0.86));
          yNote.setAttribute("opacity", ap(e, 0.9));
          ctr.set([e > 0.15 ? "4096" : "…", e > 0.3 ? "1024" : "…", e > 0.75 ? "2" : "…"]);
        }
      };
    });

  /* ============ scene 3 — pipeline parallel: 4 stages, 8 micro-batches ============ */
  step("Pipeline parallelism: layers 1–4 live on four stages; eight micro-batches flow through, but warm-up and drain leave idle slots — the bubble.",
    "bubble fraction b = (p−1)/(m+p−1) = 3/11 ≈ 27% of the schedule",
    function (g) {
      var x0 = 130, uw = 70, k, j;
      var fml = TX(g, 900, 126, "b = (p−1)/(m+p−1)", { "font-size": 15, fill: C.sub, "text-anchor": "end", opacity: 0 });
      for (k = 0; k < 4; k++) {
        TX(g, 118, 140 + k * 46 + 23, "stage " + (k + 1), { "font-size": 13.5, fill: C.sub, "text-anchor": "end" });
      }
      var cells = [], cellAt = {};
      for (k = 0; k < 4; k++) {
        for (j = 0; j < 8; j++) {
          var c = k + j;
          var rc = S("rect", {
            x: x0 + c * uw + 2, y: 140 + k * 46, width: uw - 4, height: 36, rx: 4,
            fill: C.teal, opacity: 0
          }, g);
          cells.push(rc);
          cellAt[k + "," + j] = { el: rc, col: c };
        }
      }
      var bub = S("g", { opacity: 0 }, g);
      S("rect", { x: 132, y: 278, width: 206, height: 36, rx: 4, fill: C.grey, opacity: 0.45, stroke: C.sub, "stroke-width": 1, "stroke-dasharray": "5 4" }, bub);
      TX(bub, 235, 301, "bubble", { "font-size": 13, fill: C.ink, "text-anchor": "middle" });
      S("rect", { x: 692, y: 140, width: 206, height: 36, rx: 4, fill: C.grey, opacity: 0.45, stroke: C.sub, "stroke-width": 1, "stroke-dasharray": "5 4" }, bub);
      TX(bub, 795, 163, "bubble", { "font-size": 13, fill: C.ink, "text-anchor": "middle" });
      var n1 = TX(g, 130, 356, "warm-up: stage 4 idle for the first 3 slots", { "font-size": 14, fill: C.sub, opacity: 0 });
      var n2 = TX(g, 130, 380, "drain: stage 1 idle for the last 3 slots", { "font-size": 14, fill: C.sub, opacity: 0 });
      var n3 = TX(g, 130, 404, "each row is one stage; grey slots are its idle time", { "font-size": 13, fill: C.dim, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "pipeline stages p" },
        { x: 480, c: C.blue, label: "micro-batches m" },
        { x: 780, c: C.red, label: "time lost to bubble" }
      ]);
      return {
        update: function (e) {
          fml.setAttribute("opacity", ap(e, 0.04));
          for (var key in cellAt) {
            var it = cellAt[key];
            it.el.setAttribute("opacity", 0.8 * ap(e, 0.08 + it.col * 0.05));
          }
          bub.setAttribute("opacity", ap(e, 0.66));
          n1.setAttribute("opacity", ap(e, 0.74));
          n2.setAttribute("opacity", ap(e, 0.8));
          n3.setAttribute("opacity", ap(e, 0.86));
          ctr.set([e > 0.1 ? "4" : "…", e > 0.2 ? "8" : "…", e > 0.7 ? "27%" : "…"]);
        }
      };
    });

  /* ============ scene 4 — ZeRO-1: shard the optimizer states ============ */
  step("Memory view: plain data parallelism replicates 16 bytes per parameter; ZeRO-1 shards the 12 optimizer bytes over 4 GPUs, cutting 16 GB to 7 GB.",
    "replicated part stays; the optimizer part is divided by N",
    function (g) {
      var fml = TX(g, 480, 118, "M = 4P + 12P / N", { "font-size": 21, fill: C.ink, "text-anchor": "middle", "font-weight": 700, opacity: 0 });
      var sc = 30; /* px per GB */
      function bar(y, labelTxt, segs, valTxt, startAt) {
        var grp = S("g", {}, g);
        TX(grp, 205, y + 26, labelTxt, { "font-size": 15, fill: C.sub, "text-anchor": "end" });
        var rects = [], labs = [];
        for (var i = 0; i < segs.length; i++) {
          rects.push(S("rect", { x: 0, y: y, width: 0, height: 40, fill: segs[i].c, opacity: 0.8, rx: i === 0 ? 4 : 0 }, grp));
          labs.push(TX(grp, 0, y + 26, segs[i].t, { "font-size": 13.5, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
        }
        var val = TX(grp, 0, y + 26, valTxt, { "font-size": 17, fill: C.ink, "font-weight": 700, opacity: 0 });
        return { grp: grp, rects: rects, labs: labs, val: val, segs: segs, y: y, startAt: startAt };
      }
      var b1 = bar(160, "plain DDP", [
        { w: 4 * sc, c: C.teal, t: "4P" },
        { w: 12 * sc, c: C.orange, t: "12P" }
      ], "16 GB", 0.12);
      var b2 = bar(244, "ZeRO-1 · 4 GPUs", [
        { w: 4 * sc, c: C.teal, t: "4P" },
        { w: 3 * sc, c: C.purple, t: "3P" }
      ], "7 GB", 0.46);
      var bars = [b1, b2];
      var n1 = TX(g, 220, 340, "teal: fp16 weights + fp16 grads = 4 B/param — replicated", { "font-size": 14, fill: C.sub, opacity: 0 });
      var n2 = TX(g, 220, 364, "orange → purple: Adam master + m + v = 12 B/param — sharded over N", { "font-size": 14, fill: C.sub, opacity: 0 });
      var n3 = TX(g, 220, 388, "1B params: 16 GB → 7 GB per GPU with ZeRO-1 on 4 GPUs", { "font-size": 13, fill: C.dim, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 200, c: C.orange, label: "GB per GPU, plain DDP" },
        { x: 480, c: C.purple, label: "GB per GPU, ZeRO-1" },
        { x: 780, c: C.teal, label: "memory cut factor" }
      ]);
      return {
        update: function (e) {
          fml.setAttribute("opacity", ap(e, 0.04));
          for (var bi = 0; bi < 2; bi++) {
            var b = bars[bi];
            var q = ease(clamp((e - b.startAt) * 3.2, 0, 1));
            var x = 220;
            for (var i = 0; i < b.rects.length; i++) {
              var w = b.segs[i].w * q;
              b.rects[i].setAttribute("x", x);
              b.rects[i].setAttribute("width", w);
              b.labs[i].setAttribute("x", x + w / 2);
              b.labs[i].setAttribute("opacity", q > 0.9 ? ap(e, b.startAt + 0.2) : 0);
              x += w;
            }
            b.val.setAttribute("x", x + 12);
            b.val.setAttribute("opacity", ap(e, b.startAt + 0.3));
          }
          n1.setAttribute("opacity", ap(e, 0.6));
          n2.setAttribute("opacity", ap(e, 0.68));
          n3.setAttribute("opacity", ap(e, 0.76));
          ctr.set([e > 0.35 ? "16" : "…", e > 0.7 ? "7" : "…", e > 0.8 ? "2.3×" : "…"]);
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
    TX(svg, 40, 54, "Distributed training: data, tensor, pipeline", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Three ways to split one run across GPUs — toy numbers: 4 GPUs, 300M params fp16, batch 1024.", { "font-size": 17, fill: C.sub });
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