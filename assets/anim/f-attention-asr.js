/* Attention-based encoder-decoder ASR — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/f-in-context-learning.js.
 * Usage: <script src="assets/anim/f-attention-asr.js"></script>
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

  /* ============ scene 1 — the loop: hear, attend, spell ============ */
  step("Encoder hears frames, decoder reads them through attention; every character feeds the next step.",
    "attention is the only link; no forced alignment, no CTC",
    function (g) {
      var note = TX(g, 480, 122, "toy: 4 encoder frames, 3 characters; attention is the only link between the two nets", { "font-size": 13.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var boxes = [
        { x: 60, y: 210, w: 170, h: 70, name: "audio", sub: "16 kHz", col: C.blue },
        { x: 280, y: 210, w: 190, h: 70, name: "encoder", sub: "T frames h_i", col: C.purple },
        { x: 520, y: 210, w: 190, h: 70, name: "decoder cell", sub: "state s_t", col: C.orange },
        { x: 760, y: 210, w: 160, h: 70, name: "character", sub: "y_t", col: C.teal }
      ];
      var groups = [], i;
      for (i = 0; i < 4; i++) {
        var b = boxes[i];
        var bg = S("g", { opacity: 0 }, g);
        S("rect", { x: b.x, y: b.y, width: b.w, height: b.h, rx: 10, fill: b.col, opacity: 0.13, stroke: b.col, "stroke-width": 1.5 }, bg);
        TX(bg, b.x + b.w / 2, b.y + 32, b.name, { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
        TX(bg, b.x + b.w / 2, b.y + 54, b.sub, { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" });
        groups.push(bg);
      }
      var fg = S("g", { opacity: 0 }, g);
      makeArrow(fg, C.sub, 2).set(232, 245, 274, 245);
      makeArrow(fg, C.sub, 2).set(472, 245, 514, 245);
      makeArrow(fg, C.sub, 2).set(712, 245, 754, 245);
      var ag = S("g", { opacity: 0 }, g);
      makeArrow(ag, C.teal, 2.5).set(375, 202, 611, 202);
      TX(ag, 493, 190, "cross-attention reads frames", { "font-size": 12.5, fill: C.teal, "text-anchor": "middle" });
      var bg2 = S("g", { opacity: 0 }, g);
      S("line", { x1: 615, y1: 284, x2: 615, y2: 332, stroke: C.orange, "stroke-width": 2, "stroke-linecap": "round" }, bg2);
      makeArrow(bg2, C.orange, 2).set(615, 332, 549, 332);
      TX(bg2, 615, 356, "s_t re-enters the decoder", { "font-size": 12.5, fill: C.orange, "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 200, c: C.blue, label: "nets in the loop" },
        { x: 480, c: C.purple, label: "encoder frames (toy)" },
        { x: 780, c: C.teal, label: "characters decoded" }
      ]);
      return {
        update: function (e) {
          note.setAttribute("opacity", ap(e, 0.04));
          for (i = 0; i < 4; i++) groups[i].setAttribute("opacity", ap(e, 0.08 + i * 0.1));
          fg.setAttribute("opacity", ap(e, 0.45));
          ag.setAttribute("opacity", ap(e, 0.6));
          bg2.setAttribute("opacity", ap(e, 0.72));
          ctr.set(["2", "4", "3"]);
        }
      };
    });

  /* ============ scene 2 — the alignment matrix ============ */
  step("Weights form a soft diagonal: each character peaks on one frame region, learned by softmax.",
    "row sums stay 1.00 — softmax over frames at every step",
    function (g) {
      var note = TX(g, 480, 122, "toy alignment: each character peaks on one frame — a soft diagonal, learned not declared", { "font-size": 13.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var W = [
        [0.83, 0.11, 0.04, 0.02],
        [0.04, 0.81, 0.11, 0.04],
        [0.04, 0.04, 0.81, 0.11]
      ];
      var rows = ["y1", "y2", "y3"], cols = ["f1", "f2", "f3", "f4"];
      var cells = [], r, c;
      for (r = 0; r < 3; r++) {
        TX(g, 210, 170 + r * 60 + 34, rows[r], { "font-size": 14, fill: C.sub, "text-anchor": "end", "font-weight": 700 });
      }
      for (c = 0; c < 4; c++) {
        TX(g, 250 + c * 120 + 56, 372, cols[c], { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      }
      for (r = 0; r < 3; r++) {
        for (c = 0; c < 4; c++) {
          var w = W[r][c];
          var cg = S("g", { opacity: 0 }, g);
          S("rect", { x: 250 + c * 120, y: 170 + r * 60, width: 112, height: 52, rx: 6, fill: C.teal, "fill-opacity": Math.max(w, 0.04), stroke: (r === c) ? C.teal : C.line, "stroke-width": (r === c) ? 2 : 1 }, cg);
          if (w >= 0.10) {
            TX(cg, 250 + c * 120 + 56, 170 + r * 60 + 33, w.toFixed(2), { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
          }
          cells.push({ el: cg, i: r * 4 + c });
        }
      }
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "row sum (softmax)" },
        { x: 480, c: C.orange, label: "decoder steps" },
        { x: 780, c: C.red, label: "weight updates" }
      ]);
      return {
        update: function (e) {
          note.setAttribute("opacity", ap(e, 0.04));
          for (var i = 0; i < cells.length; i++) cells[i].el.setAttribute("opacity", ap(e, 0.08 + cells[i].i * 0.05));
          ctr.set(["1.00", "3", "0"]);
        }
      };
    });

  /* ============ scene 3 — one step's softmax ============ */
  step("One step scores all frames; softmax turns scores [3, 1, 0, -1] into weights summing to 1.",
    "tiny scores still give 83% of the read to one frame",
    function (g) {
      var note = TX(g, 480, 122, "toy: one decoder step scores all four frames; softmax turns scores into weights", { "font-size": 13.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      TX(g, 480, 152, "scores e = [3.0, 1.0, 0.0, -1.0]  →  softmax", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      var w = [0.83, 0.11, 0.04, 0.02];
      var cols = ["f1", "f2", "f3", "f4"];
      var bars = [], i;
      for (i = 0; i < 4; i++) {
        var h = Math.max(w[i] * 220, 3);
        var bg = S("g", { opacity: 0 }, g);
        S("rect", { x: 240 + i * 160, y: 360 - h, width: 110, height: h, rx: 4, fill: (i === 0) ? C.teal : C.grey }, bg);
        TX(bg, 240 + i * 160 + 55, 360 - h - 8, w[i].toFixed(2), { "font-size": 14, fill: (i === 0) ? C.teal : C.sub, "text-anchor": "middle", "font-weight": 700 });
        TX(g, 240 + i * 160 + 55, 384, cols[i], { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
        bars.push(bg);
      }
      var ctr = makeCounters(g, [
        { x: 200, c: C.blue, label: "frames scored" },
        { x: 480, c: C.teal, label: "softmax passes" },
        { x: 780, c: C.red, label: "weight updates" }
      ]);
      return {
        update: function (e) {
          note.setAttribute("opacity", ap(e, 0.04));
          for (i = 0; i < 4; i++) bars[i].setAttribute("opacity", ap(e, 0.1 + i * 0.12));
          ctr.set(["4", "1", "0"]);
        }
      };
    });

  /* ============ scene 4 — the context vector ============ */
  step("Context vector = weighted average of frames: 12.41 here, the only thing the decoder reads.",
    "weighted sum of [10, 20, 30, 40]; next step attends elsewhere",
    function (g) {
      var note = TX(g, 480, 122, "toy: the context vector is the weighted sum of frame values [10, 20, 30, 40]", { "font-size": 13.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var tot = TX(g, 480, 156, "c1 = 8.31 + 2.25 + 1.24 + 0.61 = 12.41", { "font-size": 17, fill: C.teal, "text-anchor": "middle", "font-weight": 700, opacity: 0 });
      var contrib = [8.31, 2.25, 1.24, 0.61];
      var wts = ["0.83", "0.11", "0.04", "0.02"];
      var cols = ["f1", "f2", "f3", "f4"];
      var bars = [], i;
      for (i = 0; i < 4; i++) {
        var h = Math.max(contrib[i] * 22, 3);
        var bg = S("g", { opacity: 0 }, g);
        S("rect", { x: 240 + i * 160, y: 360 - h, width: 110, height: h, rx: 4, fill: C.purple }, bg);
        TX(bg, 240 + i * 160 + 55, 360 - h - 8, contrib[i].toFixed(2), { "font-size": 14, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
        TX(g, 240 + i * 160 + 55, 384, cols[i] + " ×" + wts[i], { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
        bars.push(bg);
      }
      var ctr = makeCounters(g, [
        { x: 200, c: C.purple, label: "terms in the sum" },
        { x: 480, c: C.teal, label: "context vector built" },
        { x: 780, c: C.red, label: "weight updates" }
      ]);
      return {
        update: function (e) {
          note.setAttribute("opacity", ap(e, 0.04));
          tot.setAttribute("opacity", ap(e, 0.16));
          for (i = 0; i < 4; i++) bars[i].setAttribute("opacity", ap(e, 0.24 + i * 0.12));
          ctr.set(["4", "1", "0"]);
        }
      };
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
    TX(svg, 40, 54, "Attention ASR: alignment learns itself", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Toy: 3 characters over 4 frames; weights peak 0.83 / 0.81 / 0.81 on the diagonal.", { "font-size": 17, fill: C.sub });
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