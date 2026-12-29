/* Wang et al. (NeurIPS 2020, arXiv 2002.10957) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/minilm-neurips2020.js"></script>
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
  function grid(g, x, y, n, cell, color) {
    var cells = [], i, j;
    for (i = 0; i < n; i++) {
      cells.push([]);
      for (j = 0; j < n; j++) {
        var r = S("rect", {x: x + j * cell, y: y + i * cell, width: cell - 2, height: cell - 2,
          fill: color, opacity: 0.25 + 0.65 * (((i * 7 + j * 3) % 5) / 4)}, g);
        cells[i].push(r);
      }
    }
    return cells;
  }

  step("Teacher and student: same knowledge, different budget", "BERT-base -> any-size MiniLM student", function (g) {
    box(g, 60, 140, 260, 150, C.blue, "Teacher");
    TX(g, 80, 320, "12 layers · 768 hidden · 109M", { fill: C.sub, "font-size": 16 });
    box(g, 640, 140, 260, 150, C.teal, "Student");
    TX(g, 660, 320, "3-6 layers · 384-768 hidden · 17-66M", { fill: C.sub, "font-size": 16 });
    arrow(g, 330, 215, 630, 215, C.orange);
    TX(g, 480, 190, "deep self-attention distillation", { fill: C.orange, "font-size": 16, "text-anchor": "middle" });
    var notes = [
      TX(g, 80, 380, "· copy last-layer attention maps (eq 6)", { fill: C.ink, "font-size": 16 }),
      TX(g, 80, 408, "· copy value-relation matrices (eq 9)", { fill: C.ink, "font-size": 16 }),
      TX(g, 80, 436, "· optional teacher assistant for tiny students", { fill: C.ink, "font-size": 16 })
    ];
    return {
      update: function (t) {
        var e = ease(t);
        notes.forEach(function (n, i) { n.setAttribute("opacity", clamp(e * 4 - i - 0.5, 0, 1)); });
      }
    };
  });

  step("Attention transfer: copy the last-layer maps", "Equation (6): KL between teacher and student attention rows", function (g) {
    box(g, 50, 160, 172, 110, C.blue, "Teacher last layer");
    box(g, 733, 160, 172, 110, C.teal, "Student last layer");
    var gt = grid(g, 290, 130, 6, 18, C.blue);
    var gs = grid(g, 560, 130, 6, 18, C.teal);
    TX(g, 290, 250, "A^T  (teacher)", { fill: C.sub, "font-size": 15 });
    TX(g, 560, 250, "A^S  (student)", { fill: C.sub, "font-size": 15 });
    arrow(g, 225, 200, 282, 180, C.sub);
    arrow(g, 728, 200, 678, 180, C.sub);
    box(g, 430, 150, 100, 70, C.violet, "KL");
    TX(g, 480, 250, "L_AT", { fill: C.violet, "font-size": 17, "text-anchor": "middle" });
    arrow(g, 402, 170, 424, 180, C.violet);
    arrow(g, 556, 170, 536, 180, C.violet);
    TX(g, 70, 330, "Only the LAST layer: no layer mapping, any student depth works.", { fill: C.ink, "font-size": 16 });
    TX(g, 70, 358, "Rows are probabilities over tokens: where each head looks.", { fill: C.sub, "font-size": 15 });
    return {
      update: function (t) {
        var e = ease(t), i, j;
        gt.forEach(function (row, ri) { row.forEach(function (c, ci) { c.setAttribute("opacity", clamp(e * 6 - ri * 0.4 - ci * 0.2, 0, 1) * 0.9); }); });
        gs.forEach(function (row, ri) { row.forEach(function (c, ci) { c.setAttribute("opacity", clamp(e * 6 - 3 - ri * 0.4 - ci * 0.2, 0, 1) * 0.9); }); });
      }
    };
  });

  step("Value-relation transfer: copy what tokens see", "Equations (7)-(9): softmax of value dot-products, then KL", function (g) {
    box(g, 80, 110, 160, 60, C.blue, "V^T  teacher");
    box(g, 80, 230, 160, 60, C.teal, "V^S  student (d'_k)");
    var vt = grid(g, 300, 100, 6, 18, C.orange);
    var vs = grid(g, 300, 220, 6, 18, C.orange);
    TX(g, 420, 140, "VR^T = softmax(V^T V^T^T / sqrt(d_k))", { fill: C.sub, "font-size": 15 });
    TX(g, 420, 300, "VR^S = softmax(V^S V^S^T / sqrt(d'_k))", { fill: C.sub, "font-size": 15 });
    arrow(g, 245, 140, 292, 130, C.sub);
    arrow(g, 245, 260, 292, 250, C.sub);
    box(g, 640, 160, 110, 80, C.violet, "KL");
    TX(g, 695, 270, "L_VR", { fill: C.violet, "font-size": 17, "text-anchor": "middle" });
    arrow(g, 412, 150, 634, 190, C.violet);
    arrow(g, 412, 260, 634, 215, C.violet);
    TX(g, 80, 350, "Relation matrices are |x| x |x| for ANY hidden size:", { fill: C.ink, "font-size": 16 });
    TX(g, 80, 378, "a 384-wide student matches a 768-wide teacher with zero extra parameters.", { fill: C.sub, "font-size": 15 });
    return {
      update: function (t) {
        var e = ease(t);
        vt.forEach(function (row, ri) { row.forEach(function (c, ci) { c.setAttribute("opacity", clamp(e * 5 - ri * 0.3 - ci * 0.2, 0, 1) * 0.9); }); });
        vs.forEach(function (row, ri) { row.forEach(function (c, ci) { c.setAttribute("opacity", clamp(e * 5 - 2.5 - ri * 0.3 - ci * 0.2, 0, 1) * 0.9); }); });
      }
    };
  });
  step("One plain sum of two KL losses", "Equation (10): L = L_AT + L_VR", function (g) {
    box(g, 100, 130, 220, 80, C.teal, "L_AT  attention");
    box(g, 100, 250, 220, 80, C.orange, "L_VR  value-rel");
    TX(g, 360, 215, "+", { fill: C.ink, "font-size": 44, "text-anchor": "middle" });
    arrow(g, 330, 170, 450, 190, C.sub);
    arrow(g, 330, 290, 450, 220, C.sub);
    box(g, 460, 160, 240, 90, C.violet, "L = L_AT + L_VR");
    arrow(g, 705, 205, 770, 205, C.sub);
    box(g, 780, 160, 130, 90, C.blue, "student");
    TX(g, 100, 380, "No soft labels, no hidden-state regression, no projection matrices.", { fill: C.sub, "font-size": 16 });
    var n1 = TX(g, 100, 408, "Adam, 400k steps, Wikipedia + BookCorpus, 8 V100 GPUs.", { fill: C.sub, "font-size": 15 });
    return {
      update: function (t) {
        var e = ease(t);
        n1.setAttribute("opacity", clamp(e * 2 - 1, 0, 1));
      }
    };
  });

  step("Any depth, any width; a teacher assistant for the tiny ones", "Section 3.3: TA bridges teacher and small student", function (g) {
    box(g, 80, 110, 180, 70, C.blue, "Teacher 12x768");
    var kids = [
      { x: 60, lab: "6x384  22M" },
      { x: 250, lab: "4x384  19M" },
      { x: 440, lab: "3x384  17M" },
      { x: 630, lab: "6x768  66M" }
    ];
    var bs = [];
    kids.forEach(function (k) {
      var b = box(g, k.x, 260, 160, 70, C.teal, k.lab);
      bs.push(b);
      arrow(g, 170, 185, k.x + 80, 255, C.sub);
    });
    box(g, 800, 110, 130, 70, C.orange, "TA 12x d'_h");
    arrow(g, 265, 130, 795, 130, C.orange);
    arrow(g, 865, 185, 545, 255, C.orange);
    TX(g, 60, 380, "If M <= L/2 and d'_h <= d_h/2: teacher -> assistant -> student.", { fill: C.ink, "font-size": 16 });
    TX(g, 60, 408, "Table 3: the assistant adds up to 0.5 average points on 3x384.", { fill: C.sub, "font-size": 15 });
    return {
      update: function (t) {
        var e = ease(t);
        bs.forEach(function (b, i) { b.setAttribute("opacity", clamp(e * 5 - i, 0, 1)); });
      }
    };
  });

  step("Headline: 2x faster, over 99% of BERT kept", "Tables 2 and 4", function (g) {
    var cnt = makeCounters(g, [
      { x: 120, c: C.teal, label: "SQuAD 2.0 F1 (6x768)" },
      { x: 340, c: C.blue, label: "GLUE average (6x768)" },
      { x: 560, c: C.orange, label: "inference speedup" },
      { x: 780, c: C.violet, label: "performance kept" }
    ]);
    cnt.set(["76.4", "80.4", "2.0x", ">99%"]);
    TX(g, 60, 110, "QNLI inference time per 100 batches (seconds, lower better)", { fill: C.sub, "font-size": 16 });
    var bars = [
      { y: 140, w: 300, fill: C.red, lab: "12x768  93.1s" },
      { y: 185, w: 151, fill: C.orange, lab: "6x768  46.9s" },
      { y: 230, w: 112, fill: C.blue, lab: "12x384  34.8s" },
      { y: 275, w: 57, fill: C.teal, lab: "6x384  17.7s" },
      { y: 320, w: 30, fill: C.violet, lab: "3x384  9.2s (10.1x)" }
    ];
    var rects = [], labs = [];
    bars.forEach(function (b) {
      var r = S("rect", { x: 300, y: b.y, width: 0, height: 26, fill: b.fill }, g);
      rects.push(r);
      labs.push(TX(g, 60, b.y + 19, b.lab, { fill: C.sub, "font-size": 15 }));
    });
    TX(g, 60, 372, "TinyBERT 79.1 and DistillBERT 75.2 average at the same 66M size.", { fill: C.ink, "font-size": 16 });
    TX(g, 60, 396, "MiniLM 80.4: +1.3 over TinyBERT with a third of the teacher layers.", { fill: C.sub, "font-size": 15 });
    return {
      update: function (t) {
        var e = ease(t);
        rects.forEach(function (r, i) {
          var frac = clamp(e * 1.8 - i * 0.15, 0, 1);
          r.setAttribute("width", bars[i].w * frac);
          labs[i].setAttribute("opacity", clamp(frac * 2, 0, 1));
        });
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
    TX(svg, 40, 54, "MiniLM: copy BERT's last-layer attention", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Copy the teacher's last-layer attention distributions and value relations into a flexible student.",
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