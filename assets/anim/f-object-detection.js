/* Object detection — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/f-speculative-decoding.js"></script>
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

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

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



  /* ============ scene 1 — a box is four numbers ============ */
  step("Every detection is just four numbers: a center (cx, cy) and a size (w, h).",
    "corners are recoverable: x1 = cx − w/2, x2 = cx + w/2, same for y",
    function (g) {
      TX(g, 40, 118, "The image hides two cats. A detector draws a box around each — and scores it.", { "font-size": 16 });
      S("rect", { x: 70, y: 150, width: 240, height: 240, rx: 6, fill: "#141b22", stroke: C.line, "stroke-width": 2 }, g);
      S("ellipse", { cx: 142, cy: 212, rx: 30, ry: 22, fill: C.grey }, g);
      S("ellipse", { cx: 255, cy: 325, rx: 26, ry: 20, fill: C.grey }, g);
      TX(g, 142, 217, "cat", { "font-size": 12, "text-anchor": "middle", fill: C.sub });
      TX(g, 255, 330, "cat", { "font-size": 12, "text-anchor": "middle", fill: C.sub });
      var gt = S("g", { opacity: 0 }, g);
      S("rect", { x: 94, y: 164, width: 96, height: 96, fill: "none", stroke: C.orange, "stroke-width": 2, "stroke-dasharray": "6 4" }, gt);
      TX(gt, 142, 146, "ground truth", { "font-size": 12, "text-anchor": "middle", fill: C.orange });
      var pred = S("g", { opacity: 0 }, g);
      S("rect", { x: 99, y: 168, width: 87, height: 91, fill: "none", stroke: C.teal, "stroke-width": 3 }, pred);
      TX(pred, 142, 276, "cx=32, cy=31  w=38, h=38", { "font-size": 12, "text-anchor": "middle", fill: C.teal });
      S("rect", { x: 227, y: 303, width: 56, height: 44, fill: "none", stroke: C.teal, "stroke-width": 3 }, pred);
      TX(pred, 255, 362, "score 0.88", { "font-size": 12, "text-anchor": "middle", fill: C.teal });
      var rows = [
        "b = (cx, cy, w, h)  —  center plus size",
        "here:  b = (30, 30, 40, 40)   area = w·h",
        "corners:  x1 = cx − w/2,  x2 = cx + w/2",
        "same four numbers work at any image size"
      ];
      var rrows = rows.map(function (s, i) {
        return TX(g, 380, 180 + i * 40, s, { "font-size": 15, fill: i === 0 ? C.ink : C.sub, "font-weight": i === 0 ? 700 : 400, opacity: 0 });
      });
      var note = TX(g, 380, 348, "The head corrects anchors — it never draws corners.", { "font-size": 14, fill: C.dim, opacity: 0 });
      var cnt = makeCounters(g, [
        { label: "numbers per box", c: C.teal, x: 260 },
        { label: "cats in image", c: C.grey, x: 500 },
        { label: "boxes drawn", c: C.orange, x: 740 }
      ]);
      cnt.set(["4", "2", "2"]);
      return {
        update: function (t) {
          gt.setAttribute("opacity", ease(clamp((t - 0.2) * 4, 0, 1)).toFixed(2));
          pred.setAttribute("opacity", ease(clamp((t - 0.45) * 4, 0, 1)).toFixed(2));
          rrows.forEach(function (tx, i) {
            tx.setAttribute("opacity", ease(clamp((t * 1.6 - 0.15 - i * 0.12) * 3, 0, 1)).toFixed(2));
          });
          note.setAttribute("opacity", ease(clamp((t - 0.85) * 5, 0, 1)).toFixed(2));
        }
      };
    });

  /* ============ scene 2 — anchors and offsets ============ */
  step("Anchors are default boxes tiled over the feature map. The head predicts offsets t that nudge one into a real box.",
    "exponential size decode keeps every predicted box positive",
    function (g) {
      TX(g, 40, 118, "One feature cell, its anchor (dashed), and the box the offsets decode it into.", { "font-size": 16 });
      S("rect", { x: 60, y: 150, width: 128, height: 128, rx: 6, fill: "#141b22", stroke: C.line, "stroke-width": 2 }, g);
      for (var i = 1; i < 4; i++) {
        S("line", { x1: 60 + i * 32, y1: 150, x2: 60 + i * 32, y2: 278, stroke: C.line, "stroke-width": 1 }, g);
        S("line", { x1: 60, y1: 150 + i * 32, x2: 188, y2: 150 + i * 32, stroke: C.line, "stroke-width": 1 }, g);
      }
      TX(g, 60, 296, "feature map (toy 64×64 coords)", { "font-size": 12, fill: C.dim });
      var anch = S("g", { opacity: 0 }, g);
      S("rect", { x: 104, y: 174, width: 40, height: 80, fill: "none", stroke: C.purple, "stroke-width": 2, "stroke-dasharray": "5 4" }, anch);
      TX(anch, 124, 168, "anchor 20×40", { "font-size": 11, "text-anchor": "middle", fill: C.purple });
      var dec = S("g", { opacity: 0 }, g);
      S("rect", { x: 105, y: 189, width: 54, height: 65, fill: "rgba(45,212,167,0.12)", stroke: C.teal, "stroke-width": 3 }, dec);
      TX(dec, 132, 268, "decoded box", { "font-size": 11, "text-anchor": "middle", fill: C.teal });
      var rows = [
        "t = (0.2, 0.1, 0.3, −0.2)   predicted offsets",
        "cx = 0.2·20 + 32 = 36.0      (cy = 36.0)",
        "w = 20·e^{0.3} = 27.0        (h = 40·e^{−0.2} = 32.7)"
      ];
      var rrows = rows.map(function (s, i) {
        return TX(g, 250, 180 + i * 40, s, { "font-size": 15, fill: i === 0 ? C.sub : C.ink, opacity: 0 });
      });
      var note = TX(g, 250, 340, "Every cell fires every anchor aspect — nudges at all", { "font-size": 14, fill: C.dim, opacity: 0 });
      var note2 = TX(g, 250, 362, "scales become thousands of candidate boxes.", { "font-size": 14, fill: C.dim, opacity: 0 });
      var cnt = makeCounters(g, [
        { label: "anchor size", c: C.purple, x: 260 },
        { label: "scale factor e^0.3", c: C.orange, x: 500 },
        { label: "decoded w × h", c: C.teal, x: 740 }
      ]);
      cnt.set(["20×40", "1.35", "27×33"]);
      return {
        update: function (t) {
          anch.setAttribute("opacity", ease(clamp((t - 0.15) * 4, 0, 1)).toFixed(2));
          dec.setAttribute("opacity", ease(clamp((t - 0.45) * 3.5, 0, 1)).toFixed(2));
          rrows.forEach(function (tx, i) {
            tx.setAttribute("opacity", ease(clamp((t * 1.6 - 0.2 - i * 0.14) * 3, 0, 1)).toFixed(2));
          });
          note.setAttribute("opacity", ease(clamp((t - 0.8) * 5, 0, 1)).toFixed(2));
          note2.setAttribute("opacity", ease(clamp((t - 0.85) * 5, 0, 1)).toFixed(2));
        }
      };
    });

  /* ============ scene 3 — IoU: the referee ============ */
  step("How much do two boxes overlap? Intersection divided by union — one number in [0, 1].",
    "IoU drives training positives AND decides which boxes NMS deletes",
    function (g) {
      TX(g, 40, 118, "Boxes A and B from our toy: A = (10,10,50,50), B = (12,12,52,52).", { "font-size": 16 });
      var ga = S("g", { opacity: 0 }, g);
      S("rect", { x: 90, y: 180, width: 100, height: 100, fill: "none", stroke: C.teal, "stroke-width": 3 }, ga);
      TX(ga, 90, 302, "A", { "font-size": 15, "font-weight": 700, fill: C.teal });
      var gb = S("g", { opacity: 0 }, g);
      S("rect", { x: 94, y: 184, width: 100, height: 100, fill: "none", stroke: C.blue, "stroke-width": 3, "stroke-dasharray": "7 4" }, gb);
      TX(gb, 190, 178, "B", { "font-size": 15, "font-weight": 700, fill: C.blue });
      var gi = S("g", { opacity: 0 }, g);
      S("rect", { x: 94, y: 184, width: 96, height: 96, fill: "rgba(45,212,167,0.35)", stroke: "none" }, gi);
      TX(gi, 142, 236, "∩", { "font-size": 18, "text-anchor": "middle", fill: C.ink });
      var rows = [
        { s: "intersection  =  38 × 38  =  1444", c: C.teal },
        { s: "union  =  1600 + 1600 − 1444  =  1756", c: C.sub },
        { s: "IoU  =  1444 / 1756  =  0.82", c: C.ink }
      ];
      var rrows = rows.map(function (r, i) {
        return TX(g, 300, 190 + i * 42, r.s, { "font-size": i === 2 ? 19 : 15, "font-weight": i === 2 ? 800 : 400, fill: r.c, opacity: 0 });
      });
      var verdict = TX(g, 300, 330, "0.82 > 0.5  →  “same object, keep one”", { "font-size": 15, "font-weight": 700, fill: C.orange, opacity: 0 });
      var note = TX(g, 300, 372, "Below 0.5 they are different objects — both survive NMS.", { "font-size": 14, fill: C.dim, opacity: 0 });
      var cnt = makeCounters(g, [
        { label: "intersection", c: C.teal, x: 260 },
        { label: "union", c: C.sub, x: 500 },
        { label: "IoU(A, B)", c: C.orange, x: 740 }
      ]);
      cnt.set(["1444", "1756", "0.82"]);
      return {
        update: function (t) {
          ga.setAttribute("opacity", ease(clamp((t - 0.1) * 4, 0, 1)).toFixed(2));
          gb.setAttribute("opacity", ease(clamp((t - 0.3) * 4, 0, 1)).toFixed(2));
          gi.setAttribute("opacity", ease(clamp((t - 0.45) * 3.5, 0, 1)).toFixed(2));
          rrows.forEach(function (tx, i) {
            tx.setAttribute("opacity", ease(clamp((t * 1.5 - 0.15 - i * 0.14) * 3, 0, 1)).toFixed(2));
          });
          verdict.setAttribute("opacity", ease(clamp((t - 0.7) * 4, 0, 1)).toFixed(2));
          note.setAttribute("opacity", ease(clamp((t - 0.85) * 5, 0, 1)).toFixed(2));
        }
      };
    });

  /* ============ scene 4 — NMS: sort, keep, suppress ============ */
  step("Test time: sort every raw box by score, keep the best, delete everything overlapping it by more than τ = 0.5.",
    "3 raw guesses → 2 final detections for the 2 cats",
    function (g) {
      TX(g, 40, 118, "The same image again — but now three raw boxes compete and NMS cleans up.", { "font-size": 16 });
      S("rect", { x: 60, y: 150, width: 240, height: 240, rx: 6, fill: "#141b22", stroke: C.line, "stroke-width": 2 }, g);
      S("ellipse", { cx: 132, cy: 212, rx: 30, ry: 22, fill: C.grey }, g);
      S("ellipse", { cx: 245, cy: 325, rx: 26, ry: 20, fill: C.grey }, g);
      var bA = S("g", { opacity: 0 }, g);
      S("rect", { x: 84, y: 174, width: 96, height: 96, fill: "none", stroke: C.teal, "stroke-width": 3 }, bA);
      TX(bA, 132, 168, "A · 0.90", { "font-size": 13, "font-weight": 700, "text-anchor": "middle", fill: C.teal });
      var bB = S("g", { opacity: 0 }, g);
      S("rect", { x: 89, y: 179, width: 96, height: 96, fill: "none", stroke: C.red, "stroke-width": 2, "stroke-dasharray": "6 4" }, bB);
      var xmark = S("g", { opacity: 0 }, g);
      S("line", { x1: 105, y1: 195, x2: 175, y2: 265, stroke: C.red, "stroke-width": 3 }, xmark);
      S("line", { x1: 175, y1: 195, x2: 105, y2: 265, stroke: C.red, "stroke-width": 3 }, xmark);
      TX(xmark, 220, 230, "B · 0.85  dropped", { "font-size": 13, "font-weight": 700, fill: C.red });
      var bC = S("g", { opacity: 0 }, g);
      S("rect", { x: 204, y: 294, width: 84, height: 84, fill: "none", stroke: C.blue, "stroke-width": 3 }, bC);
      TX(bC, 246, 288, "C · 0.80", { "font-size": 13, "font-weight": 700, "text-anchor": "middle", fill: C.blue });
      var rows = [
        { s: "1. sort:  A 0.90,  B 0.85,  C 0.80", c: C.sub },
        { s: "2. keep A — top score", c: C.teal },
        { s: "3. IoU(B, A) = 0.82 > 0.5  →  drop B", c: C.red },
        { s: "4. IoU(C, A) = 0  →  keep C", c: C.blue }
      ];
      var rrows = rows.map(function (r, i) {
        return TX(g, 380, 180 + i * 42, r.s, { "font-size": 15, fill: r.c, opacity: 0 });
      });
      var note = TX(g, 380, 372, "Per class, per image, τ = 0.5 — and the list is done.", { "font-size": 14, fill: C.dim, opacity: 0 });
      var cnt = makeCounters(g, [
        { label: "raw boxes", c: C.sub, x: 260 },
        { label: "suppressed", c: C.red, x: 500 },
        { label: "final detections", c: C.teal, x: 740 }
      ]);
      cnt.set(["3", "1", "2"]);
      return {
        update: function (t) {
          bA.setAttribute("opacity", ease(clamp((t - 0.1) * 4, 0, 1)).toFixed(2));
          bB.setAttribute("opacity", ease(clamp((t - 0.25) * 4, 0, 1)).toFixed(2));
          bC.setAttribute("opacity", ease(clamp((t - 0.4) * 4, 0, 1)).toFixed(2));
          rrows.forEach(function (tx, i) {
            tx.setAttribute("opacity", ease(clamp((t * 1.6 - 0.12 - i * 0.13) * 3, 0, 1)).toFixed(2));
          });
          xmark.setAttribute("opacity", ease(clamp((t - 0.65) * 4, 0, 1)).toFixed(2));
          note.setAttribute("opacity", ease(clamp((t - 0.88) * 5, 0, 1)).toFixed(2));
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
    TX(svg, 40, 54, "Object detection: anchors, boxes, NMS", { "font-size": 21, fill: C.ink, "font-weight": 700 });
    TX(svg, 40, 84, "Propose boxes with scores, then keep the best of each overlap cluster.", { "font-size": 14, fill: C.sub });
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
