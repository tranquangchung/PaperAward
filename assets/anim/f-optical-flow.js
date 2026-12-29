/* Optical flow — animated foundations explainer.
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



  /* ============ scene 1 — the aperture problem ============ */
  step("A vertical edge slides right by 0.5 px. Its gradient fixes u — and says nothing about v.",
    "brightness constancy gives ONE equation per pixel for TWO unknowns",
    function (g) {
      TX(g, 40, 118, "One vertical edge, I_x = 20, I_t = -10: the constraint 20u = 10 has many (u, v).", { "font-size": 16 });
      S("rect", { x: 60, y: 150, width: 200, height: 200, rx: 8, fill: "#10161d", stroke: C.line, "stroke-width": 2 }, g);
      S("rect", { x: 118, y: 150, width: 8, height: 200, fill: C.grey }, g);
      S("rect", { x: 126, y: 150, width: 8, height: 200, fill: C.teal, opacity: 0.45 }, g);
      var arrH = S("g", { opacity: 0 }, g);
      S("line", { x1: 122, y1: 262, x2: 172, y2: 262, stroke: C.teal, "stroke-width": 3 }, arrH);
      S("path", { d: "M 172 256 L 184 262 L 172 268 Z", fill: C.teal }, arrH);
      TX(arrH, 122, 288, "u = 0.5 (fixed)", { "font-size": 13, fill: C.teal, "font-weight": 700 });
      var arrV = S("g", { opacity: 0 }, g);
      S("line", { x1: 90, y1: 300, x2: 90, y2: 240, stroke: C.purple, "stroke-width": 3, "stroke-dasharray": "6 5" }, arrV);
      S("path", { d: "M 84 240 L 90 228 L 96 240 Z", fill: C.purple }, arrV);
      TX(arrV, 100, 232, "v = ? free", { "font-size": 13, fill: C.purple, "font-weight": 700 });
      TX(g, 320, 180, "I_x = 20,  I_y = 0,  I_t = -10", { "font-size": 14, fill: C.ink });
      TX(g, 320, 220, "20·u + 0·v = 10   →   u = 0.5", { "font-size": 14, fill: C.teal, "font-weight": 700 });
      TX(g, 320, 260, "0·v = 0   →   v unconstrained", { "font-size": 14, fill: C.purple });
      var bad = TX(g, 320, 300, "one equation, two unknowns", { "font-size": 14, fill: C.red, "font-weight": 700, opacity: 0 });
      var note = TX(g, 320, 340, "Aperture problem: a small window sees only the normal component of motion.", { "font-size": 14, fill: C.sub, opacity: 0 });
      var cnt = makeCounters(g, [
        { label: "gradient I_x", c: C.blue, x: 260 },
        { label: "temporal diff |I_t|", c: C.purple, x: 500 },
        { label: "u from the OFC", c: C.teal, x: 740 }
      ]);
      cnt.set(["20", "10", "0.5"]);
      return {
        update: function (t) {
          arrH.setAttribute("opacity", ease(clamp((t - 0.3) * 4, 0, 1)).toFixed(2));
          arrV.setAttribute("opacity", ease(clamp((t - 0.5) * 4, 0, 1)).toFixed(2));
          bad.setAttribute("opacity", ease(clamp((t - 0.7) * 4, 0, 1)).toFixed(2));
          note.setAttribute("opacity", ease(clamp((t - 0.85) * 5, 0, 1)).toFixed(2));
        }
      };
    });

  /* ============ scene 2 — Lucas-Kanade ============ */
  step("Add a horizontal edge and Lucas-Kanade stacks both constraints into one 2x2 least-squares solve.",
    "the window assumes a single flow shared by all its pixels — texture is what makes it solvable",
    function (g) {
      TX(g, 40, 118, "Two textured pixels give two independent constraints: the solve becomes unique.", { "font-size": 16 });
      S("rect", { x: 60, y: 150, width: 200, height: 200, rx: 8, fill: "#10161d", stroke: C.line, "stroke-width": 2 }, g);
      S("rect", { x: 108, y: 150, width: 8, height: 120, fill: C.grey }, g);
      S("rect", { x: 60, y: 268, width: 120, height: 8, fill: C.grey }, g);
      var p1 = S("g", { opacity: 0 }, g);
      S("circle", { cx: 112, cy: 200, r: 7, fill: C.teal }, p1);
      TX(p1, 126, 205, "P1 (20, 0, -10)", { "font-size": 12, fill: C.teal });
      var p2 = S("g", { opacity: 0 }, g);
      S("circle", { cx: 112, cy: 272, r: 7, fill: C.purple }, p2);
      TX(p2, 126, 277, "P2 (0, 10, -10)", { "font-size": 12, fill: C.purple });
      var sol = S("g", { opacity: 0 }, g);
      S("line", { x1: 112, y1: 200, x2: 130, y2: 236, stroke: C.orange, "stroke-width": 3 }, sol);
      S("path", { d: "M 124 238 L 134 244 L 132 232 Z", fill: C.orange }, sol);
      TX(sol, 138, 244, "(u, v)", { "font-size": 12.5, fill: C.orange, "font-weight": 700 });
      S("line", { x1: 112, y1: 272, x2: 130, y2: 308, stroke: C.orange, "stroke-width": 3 }, sol);
      S("path", { d: "M 124 310 L 134 316 L 132 304 Z", fill: C.orange }, sol);
      TX(g, 320, 180, "stack rows over the window:", { "font-size": 14, fill: C.sub });
      TX(g, 320, 216, "(20, 0)·(u,v) = 10  and  (0, 10)·(u,v) = 10", { "font-size": 14, fill: C.ink });
      TX(g, 320, 256, "A^T A = diag(400, 100)", { "font-size": 14, fill: C.blue });
      TX(g, 320, 292, "A^T b = (200, 100)", { "font-size": 14, fill: C.blue });
      var ans = TX(g, 320, 332, "(u, v) = (0.5, 1.0)  — unique!", { "font-size": 15, fill: C.teal, "font-weight": 800, opacity: 0 });
      var note = TX(g, 320, 372, "Flat windows make A^T A singular — that is the aperture problem again.", { "font-size": 14, fill: C.sub, opacity: 0 });
      var cnt = makeCounters(g, [
        { label: "edges pooled", c: C.blue, x: 260 },
        { label: "det(A^T A)", c: C.purple, x: 500 },
        { label: "flow norm", c: C.teal, x: 740 }
      ]);
      cnt.set(["2", "40000", "1.12"]);
      return {
        update: function (t) {
          p1.setAttribute("opacity", ease(clamp(t * 3, 0, 1)).toFixed(2));
          p2.setAttribute("opacity", ease(clamp((t - 0.15) * 3, 0, 1)).toFixed(2));
          sol.setAttribute("opacity", ease(clamp((t - 0.4) * 4, 0, 1)).toFixed(2));
          ans.setAttribute("opacity", ease(clamp((t - 0.65) * 4, 0, 1)).toFixed(2));
          note.setAttribute("opacity", ease(clamp((t - 0.85) * 5, 0, 1)).toFixed(2));
        }
      };
    });

  /* ============ scene 3 — the cost volume ============ */
  step("FlowNet scores every candidate shift by correlating features: the peak at d = 0 is the flow.",
    "correlation turns 'where did it go?' into a search with a measurable score",
    function (g) {
      TX(g, 40, 118, "Window f1 = (0.2, 0.9, 0.4) against shifted f2: score each shift, keep the peak.", { "font-size": 16 });
      TX(g, 80, 176, "f1", { "font-size": 14, "font-weight": 700, fill: C.sub });
      var f1 = [0.2, 0.9, 0.4];
      var f2 = [0.3, 0.85, 0.5];
      f1.forEach(function (v, i) {
        S("rect", { x: 120 + i * 62, y: 158, width: 56, height: 30, rx: 5, fill: "#141b22", stroke: C.teal, "stroke-width": 2 }, g);
        TX(g, 148 + i * 62, 178, v.toFixed(2).replace("0.", "."), { "font-size": 13, "text-anchor": "middle", fill: C.teal });
      });
      TX(g, 80, 226, "f2", { "font-size": 14, "font-weight": 700, fill: C.sub });
      f2.forEach(function (v, i) {
        S("rect", { x: 120 + i * 62, y: 208, width: 56, height: 30, rx: 5, fill: "#141b22", stroke: C.blue, "stroke-width": 2 }, g);
        TX(g, 148 + i * 62, 228, v.toFixed(2).replace("0.", "."), { "font-size": 13, "text-anchor": "middle", fill: C.blue });
      });
      var bars = [
        { d: "-1", s: 0.71, h: 99 },
        { d: "0", s: 1.025, h: 143 },
        { d: "+1", s: 0.74, h: 103 }
      ];
      var barG = [];
      bars.forEach(function (b, i) {
        var gp = S("g", { opacity: 0 }, g);
        var col = b.d === "0" ? C.teal : C.grey;
        S("rect", { x: 420 + i * 90, y: 330 - b.h, width: 60, height: b.h, rx: 4, fill: col }, gp);
        TX(gp, 450 + i * 90, 322 - b.h, b.s.toFixed(3).replace("0.", "."), { "font-size": 13, "text-anchor": "middle", fill: b.d === "0" ? C.teal : C.sub, "font-weight": 700 });
        TX(gp, 450 + i * 90, 352, "d = " + b.d, { "font-size": 13, "text-anchor": "middle", fill: C.sub });
        barG.push(gp);
      });
      S("line", { x1: 400, y1: 330, x2: 680, y2: 330, stroke: C.line, "stroke-width": 2 }, g);
      var peak = S("g", { opacity: 0 }, g);
      S("rect", { x: 700, y: 180, width: 140, height: 30, rx: 6, fill: "#141b22", stroke: C.orange, "stroke-width": 2 }, peak);
      TX(peak, 770, 200, "peak = flow (d = 0)", { "font-size": 12.5, "text-anchor": "middle", fill: C.orange, "font-weight": 700 });
      S("line", { x1: 700, y1: 195, x2: 578, y2: 195, stroke: C.orange, "stroke-width": 2 }, peak);
      S("path", { d: "M 578 190 L 568 195 L 578 200 Z", fill: C.orange }, peak);
      var note = TX(g, 80, 384, "Stack this over pixels and shifts: a 3D cost volume the ConvE layer reads.", { "font-size": 14, fill: C.sub, opacity: 0 });
      var cnt = makeCounters(g, [
        { label: "shifts scored", c: C.blue, x: 260 },
        { label: "best score", c: C.teal, x: 500 },
        { label: "best shift", c: C.orange, x: 740 }
      ]);
      cnt.set(["3", "1.025", "0"]);
      return {
        update: function (t) {
          barG.forEach(function (gp, i) {
            gp.setAttribute("opacity", ease(clamp((t - 0.25 - i * 0.12) * 4, 0, 1)).toFixed(2));
          });
          peak.setAttribute("opacity", ease(clamp((t - 0.7) * 4, 0, 1)).toFixed(2));
          note.setAttribute("opacity", ease(clamp((t - 0.85) * 5, 0, 1)).toFixed(2));
        }
      };
    });

  /* ============ scene 4 — the FlowNet loop ============ */
  step("Estimate, warp frame t+1 onto frame t, re-correlate — coarse to fine — until the warp matches.",
    "each scale fixes bigger errors first; the final warp residual is the training signal",
    function (g) {
      TX(g, 40, 118, "FlowNet's loop: correlate → estimate → warp → correlate again, three times finer.", { "font-size": 16 });
      S("rect", { x: 70, y: 160, width: 130, height: 46, rx: 8, fill: "#141b22", stroke: C.blue, "stroke-width": 2 }, g);
      TX(g, 135, 188, "frame t", { "font-size": 14, "text-anchor": "middle", fill: C.blue, "font-weight": 700 });
      S("rect", { x: 70, y: 280, width: 130, height: 46, rx: 8, fill: "#141b22", stroke: C.blue, "stroke-width": 2 }, g);
      TX(g, 135, 308, "frame t+1", { "font-size": 14, "text-anchor": "middle", fill: C.blue, "font-weight": 700 });
      S("rect", { x: 270, y: 216, width: 150, height: 56, rx: 8, fill: "#141b22", stroke: C.purple, "stroke-width": 2 }, g);
      TX(g, 345, 240, "correlate", { "font-size": 14, "text-anchor": "middle", fill: C.purple, "font-weight": 700 });
      TX(g, 345, 258, "cost volume", { "font-size": 12, "text-anchor": "middle", fill: C.sub });
      S("rect", { x: 490, y: 216, width: 130, height: 56, rx: 8, fill: "#141b22", stroke: C.teal, "stroke-width": 2 }, g);
      TX(g, 555, 240, "estimate", { "font-size": 14, "text-anchor": "middle", fill: C.teal, "font-weight": 700 });
      TX(g, 555, 258, "flow (u, v)", { "font-size": 12, "text-anchor": "middle", fill: C.sub });
      S("rect", { x: 690, y: 280, width: 150, height: 46, rx: 8, fill: "#141b22", stroke: C.orange, "stroke-width": 2 }, g);
      TX(g, 765, 308, "warp t+1", { "font-size": 14, "text-anchor": "middle", fill: C.orange, "font-weight": 700 });
      var arrows = S("g", { opacity: 0 }, g);
      S("line", { x1: 200, y1: 183, x2: 264, y2: 232, stroke: C.sub, "stroke-width": 2 }, arrows);
      S("line", { x1: 200, y1: 303, x2: 264, y2: 258, stroke: C.sub, "stroke-width": 2 }, arrows);
      S("line", { x1: 420, y1: 244, x2: 484, y2: 244, stroke: C.sub, "stroke-width": 2 }, arrows);
      S("path", { d: "M 484 238 L 496 244 L 484 250 Z", fill: C.sub }, arrows);
      S("line", { x1: 620, y1: 258, x2: 700, y2: 292, stroke: C.sub, "stroke-width": 2 }, arrows);
      S("path", { d: "M 694 284 L 706 296 L 706 282 Z", fill: C.sub }, arrows);
      var loop = S("g", { opacity: 0 }, g);
      S("path", { d: "M 690 303 C 560 350 380 340 340 278", fill: "none", stroke: C.purple, "stroke-width": 2, "stroke-dasharray": "6 5" }, loop);
      S("path", { d: "M 334 284 L 340 270 L 348 282 Z", fill: C.purple }, loop);
      TX(loop, 500, 356, "repeat at 3 scales", { "font-size": 12.5, "text-anchor": "middle", fill: C.purple });
      var fin = S("g", { opacity: 0 }, g);
      S("rect", { x: 490, y: 150, width: 260, height: 44, rx: 8, fill: "#141b22", stroke: C.orange, "stroke-width": 2 }, fin);
      TX(fin, 620, 177, "final flow · EPE = 0.224 px", { "font-size": 13.5, "text-anchor": "middle", fill: C.orange, "font-weight": 700 });
      S("line", { x1: 570, y1: 216, x2: 590, y2: 198, stroke: C.orange, "stroke-width": 2 }, fin);
      var note = TX(g, 70, 384, "Coarse-to-fine: 1/8 scale fixes big moves, full res fixes pixels.", { "font-size": 14, fill: C.sub, opacity: 0 });
      var cnt = makeCounters(g, [
        { label: "scales", c: C.purple, x: 260 },
        { label: "warp rounds", c: C.orange, x: 500 },
        { label: "EPE (px)", c: C.teal, x: 740 }
      ]);
      cnt.set(["3", "3", "0.224"]);
      return {
        update: function (t) {
          arrows.setAttribute("opacity", ease(clamp((t - 0.3) * 3, 0, 1)).toFixed(2));
          loop.setAttribute("opacity", ease(clamp((t - 0.5) * 3, 0, 1)).toFixed(2));
          fin.setAttribute("opacity", ease(clamp((t - 0.72) * 4, 0, 1)).toFixed(2));
          note.setAttribute("opacity", ease(clamp((t - 0.85) * 5, 0, 1)).toFixed(2));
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
    TX(svg, 40, 54, "Optical flow: per-pixel motion between frames", { "font-size": 21, fill: C.ink, "font-weight": 700 });
    TX(svg, 40, 84, "One (u, v) shift per pixel — line frame t+1 up with frame t.", { "font-size": 14, fill: C.sub });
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
