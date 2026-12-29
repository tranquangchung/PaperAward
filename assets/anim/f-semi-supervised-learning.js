/* Semi-supervised learning — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/f-attention.js.
 * Usage: <script src="assets/anim/f-semi-supervised-learning.js"></script>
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
        "font-size": 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ---------- scene 1 — few labels, many unlabeled images ---------- */
  step("Labels are expensive; unlabeled images are free. Semi-supervised learning trains on both.",
    "3 labeled images cost hours · 3,000 unlabeled cost nothing · the model bridges the gap",
    function (g) {
      TX(g, 130, 132, "labeled (3)", { "font-size": 18, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      var labs = [["cat", 160], ["dog", 240], ["cat", 320]];
      labs.forEach(function (L, i) {
        var grp = S("g", { opacity: 0 }, g);
        S("rect", { x: 70, y: L[1], width: 120, height: 64, rx: 10, fill: "#12241e", stroke: C.teal, "stroke-width": 2 }, grp);
        TX(grp, 130, L[1] + 28, "▣", { "font-size": 20, "text-anchor": "middle" });
        TX(grp, 130, L[1] + 52, L[0], { "font-size": 16, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      });
      TX(g, 620, 132, "unlabeled (3,000 — 24 shown)", { "font-size": 18, "font-weight": 800, fill: C.sub, "text-anchor": "middle" });
      var sq = S("g", { opacity: 0 }, g);
      for (var r = 0; r < 3; r++) for (var c = 0; c < 8; c++) {
        var x = 330 + c * 74, y = 156 + r * 74;
        S("rect", { x: x, y: y, width: 62, height: 62, rx: 8, fill: "#151b22", stroke: C.grey, "stroke-width": 2 }, sq);
        TX(sq, x + 31, y + 40, "?", { "font-size": 22, fill: C.dim, "text-anchor": "middle" });
      }
      var note = TX(g, 480, 400, "the model predicts on the ? images, keeps its confident answers, and trains on them", { "font-size": 16, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "labeled images" },
        { x: 480, c: C.ink, label: "unlabeled images" },
        { x: 780, c: C.orange, label: "labelling cost" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          var kids = g.childNodes;
          /* labeled chips are childNodes 1..3 (after the title TX) */
          for (var i = 0; i < 3; i++) {
            kids[1 + i].setAttribute("opacity", clamp(e * 4 - i * 0.7, 0, 1));
          }
          sq.setAttribute("opacity", clamp(e * 2 - 0.4, 0, 1));
          note.setAttribute("opacity", clamp(e * 2 - 1.3, 0, 1));
          ctr.set([e > 0.5 ? "3" : "…", e > 0.7 ? "3,000" : "…", e > 0.9 ? "≈ $0" : "…"]);
        }
      };
    });

  /* ---------- scene 2 — entropy + confidence gate ---------- */
  step("Pseudo-labeling: keep predictions the model is sure about, drop the ones it hedges on.",
    "τ = 0.9 · x1: max p = 0.92 ✓ keep · x2: 0.55 ✗ · x3: 0.50 ✗ · only sure votes train the model",
    function (g) {
      TX(g, 80, 128, "image", { "font-size": 15, fill: C.dim });
      TX(g, 150, 128, "prediction p̂   (cat | dog)", { "font-size": 15, fill: C.dim });
      TX(g, 620, 128, "entropy H", { "font-size": 15, fill: C.dim });
      TX(g, 745, 128, "gate: max p ≥ 0.9", { "font-size": 15, fill: C.dim });
      var rows = [
        { y: 152, id: "x1", pc: 0.92, pd: 0.08, H: "0.28", keep: true },
        { y: 226, id: "x2", pc: 0.55, pd: 0.45, H: "0.69", keep: false },
        { y: 300, id: "x3", pc: 0.50, pd: 0.50, H: "0.69", keep: false }
      ];
      var chips = [];
      rows.forEach(function (r) {
        var grp = S("g", { opacity: 0 }, g);
        TX(grp, 80, r.y + 26, r.id, { "font-size": 17, "font-weight": 700, fill: C.ink });
        /* stacked probability bar, total width 300 */
        S("rect", { x: 150, y: r.y + 6, width: 300, height: 26, rx: 6, fill: "#151b22", stroke: C.grey }, grp);
        S("rect", { x: 150, y: r.y + 6, width: 300 * r.pc, height: 26, rx: 6, fill: C.teal, opacity: 0.85 }, grp);
        if (r.pd > 0.12) {
          S("rect", { x: 150 + 300 * r.pc, y: r.y + 6, width: 300 * r.pd, height: 26, rx: 6, fill: C.orange, opacity: 0.85 }, grp);
          TX(grp, 150 + 300 * r.pc + (300 * r.pd) / 2, r.y + 24, "dog", { "font-size": 13, fill: "#0e1217", "text-anchor": "middle", "font-weight": 700 });
        }
        TX(grp, 150 + 150 * r.pc, r.y + 24, "cat", { "font-size": 13, fill: "#0e1217", "text-anchor": "middle", "font-weight": 700 });
        TX(grp, 470, r.y + 25, r.pc.toFixed(2) + " | " + r.pd.toFixed(2), { "font-size": 15, fill: C.sub });
        TX(grp, 620, r.y + 25, "H = " + r.H, { "font-size": 15, fill: r.keep ? C.teal : C.sub });
        var chip = S("g", { opacity: 0 }, grp);
        S("rect", { x: 745, y: r.y + 2, width: 170, height: 32, rx: 16, fill: r.keep ? "#12241e" : "#2a1520", stroke: r.keep ? C.teal : C.red, "stroke-width": 2 }, chip);
        TX(chip, 830, r.y + 24, r.keep ? "✓ cat — train on it" : "✗ dropped", { "font-size": 15, "font-weight": 700, fill: r.keep ? C.teal : C.red, "text-anchor": "middle" });
        chips.push(chip);
      });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "x1 confidence" },
        { x: 480, c: C.ink, label: "samples kept" },
        { x: 780, c: C.red, label: "samples dropped" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          var kids = g.childNodes;
          for (var i = 0; i < 3; i++) {
            kids[4 + i].setAttribute("opacity", clamp(e * 3 - i * 0.5, 0, 1)); /* row groups follow the 4 header texts */
            chips[i].setAttribute("opacity", clamp(e * 3 - i * 0.5 - 0.6, 0, 1));
          }
          ctr.set([e > 0.4 ? "0.92" : "…", e > 0.7 ? "1 / 3" : "…", e > 0.85 ? "2 / 3" : "…"]);
        }
      };
    });

  /* ---------- scene 3 — the FixMatch loop ---------- */
  step("FixMatch: a weakly augmented view votes; only confident votes gate a strongly augmented view's loss.",
    "weak aug decides WHAT the label is · strong aug decides WHERE the learning happens · τ = 0.95 in the paper",
    function (g) {
      function box(x, y, w, h, title, sub, col) {
        var grp = S("g", { opacity: 0 }, g);
        S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: "#151b22", stroke: col, "stroke-width": 2 }, grp);
        TX(grp, x + w / 2, y + 26, title, { "font-size": 17, "font-weight": 800, fill: col, "text-anchor": "middle" });
        if (sub) TX(grp, x + w / 2, y + 48, sub, { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
        return grp;
      }
      function arrow(x1, y1, x2, y2, col, dash) {
        return S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 3, "stroke-dasharray": dash || "none", opacity: 0 }, g);
      }
      var A = box(50, 200, 150, 64, "u", "unlabeled image", C.ink);
      var B = box(270, 130, 200, 64, "weak aug", "small flip / crop → p̂w", C.blue);
      var D = box(540, 130, 190, 64, "vote: cat", "max p̂w = 0.92 ≥ 0.9 ✓", C.teal);
      var Cc = box(270, 280, 200, 64, "strong aug", "blur + crop + flip → x̃s", C.purple);
      var E = box(540, 280, 230, 64, "CE(p̂s, cat)", "−ln 0.88 = 0.13", C.orange);
      var a1 = arrow(200, 220, 268, 165, C.blue);
      var a2 = arrow(200, 245, 268, 305, C.purple);
      var a3 = arrow(470, 162, 538, 162, C.teal);
      var a4 = arrow(635, 194, 635, 278, C.orange, "6 5");
      var gate = TX(g, 400, 244, "only if the vote is confident", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var loop = TX(g, 380, 392, "loss trains the model → next round it votes better → labels improve", { "font-size": 16, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "weak view votes" },
        { x: 480, c: C.teal, label: "gate passes?" },
        { x: 780, c: C.orange, label: "loss on strong view" }
      ]);
      var seq = [A, B, D, Cc, E];
      return {
        update: function (t) {
          var e = ease(t);
          seq.forEach(function (b, i) { b.setAttribute("opacity", clamp(e * 5 - i * 0.7, 0, 1)); });
          [a1, a3].forEach(function (a) { a.setAttribute("opacity", clamp(e * 4 - 0.8, 0, 1)); });
          [a2, a4].forEach(function (a) { a.setAttribute("opacity", clamp(e * 4 - 1.6, 0, 1)); });
          gate.setAttribute("opacity", clamp(e * 3 - 1.8, 0, 1));
          loop.setAttribute("opacity", clamp(e * 2 - 1.6, 0, 1));
          ctr.set([e > 0.4 ? "cat (0.92)" : "…", e > 0.7 ? "✓ yes" : "…", e > 0.9 ? "0.13" : "…"]);
        }
      };
    });

  /* ---------- scene 4 — the combined loss ---------- */
  step("One objective: supervised cross-entropy on labeled data plus the unsupervised term on pseudo-labels.",
    "L = Lsup + λu·Lunsup = 0.30 + 1.0 × 0.13 = 0.43 · λu is often ramped from 0 to 1",
    function (g) {
      TX(g, 480, 152, "L  =  Lsup  +  λu · Lunsup", { "font-size": 27, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
      var sub = TX(g, 480, 196, "L  =  0.30  +  1.0 × 0.13  =  0.43", { "font-size": 21, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      /* stacked bar: track 600px = 1.0 loss */
      S("rect", { x: 180, y: 240, width: 600, height: 46, rx: 10, fill: "#151b22", stroke: C.grey, "stroke-width": 2 }, g);
      var seg1 = S("rect", { x: 180, y: 240, width: 180, height: 46, rx: 10, fill: C.teal, opacity: 0.85 }, g);
      var seg2 = S("rect", { x: 360, y: 240, width: 78, height: 46, rx: 10, fill: C.purple, opacity: 0 }, g);
      var l1 = TX(g, 270, 269, "Lsup = 0.30", { "font-size": 16, "font-weight": 700, fill: "#0e1217", "text-anchor": "middle" });
      var l2 = TX(g, 399, 269, "0.13", { "font-size": 14, "font-weight": 700, fill: "#0e1217", "text-anchor": "middle", opacity: 0 });
      var tot = S("line", { x1: 438, y1: 232, x2: 438, y2: 294, stroke: C.ink, "stroke-width": 3, opacity: 0 }, g);
      var totTx = TX(g, 438, 322, "L = 0.43", { "font-size": 17, "font-weight": 800, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var note = TX(g, 480, 372, "the unsupervised term is small at first and grows as the model gets confident", { "font-size": 16, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "Lsup (labeled)" },
        { x: 480, c: C.purple, label: "Lunsup (pseudo-labels)" },
        { x: 780, c: C.ink, label: "total L" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          sub.setAttribute("opacity", clamp(e * 3 - 0.6, 0, 1));
          seg2.setAttribute("opacity", clamp(e * 2.5 - 0.8, 0, 0.85));
          seg2.setAttribute("width", 78 * clamp(e * 2.5 - 0.8, 0, 1));
          l2.setAttribute("opacity", clamp(e * 3 - 1.6, 0, 1));
          tot.setAttribute("opacity", clamp(e * 3 - 1.8, 0, 1));
          totTx.setAttribute("opacity", clamp(e * 3 - 1.8, 0, 1));
          note.setAttribute("opacity", clamp(e * 2 - 1.5, 0, 1));
          ctr.set([e > 0.3 ? "0.30" : "…", e > 0.65 ? "0.13" : "…", e > 0.9 ? "0.43" : "…"]);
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
    TX(svg, 40, 54, "Semi-supervised learning: few labels go far", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "A few labels, thousands of unlabeled images — and a confidence gate that keeps the model honest.", { "font-size": 17, fill: C.sub });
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