/* PEFT / LoRA — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/f-pruning-sparsity.js"></script>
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


  /* ============ scene 1 — frozen path + thin trainable pair ============ */
  step("The frozen 768×768 path never changes; a 2×768 by 768×2 pair carries every gradient.",
    "only the thin pair receives updates — 12,288 parameters instead of 589,824",
    function (g) {
      TX(g, 40, 120, "Two parallel paths per layer: one frozen and wide, one trainable and thin.", { "font-size": 16 });
      function box(x, y, w, h, l1, l2, col) {
        var gp = S("g", {}, g);
        S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: "#141b22", stroke: col, "stroke-width": 2 }, gp);
        TX(gp, x + w / 2, y + (l2 ? 28 : h / 2 + 6), l1, { "font-size": 15, "font-weight": 700, "text-anchor": "middle", fill: C.ink });
        if (l2) TX(gp, x + w / 2, y + 48, l2, { "font-size": 12, "text-anchor": "middle", fill: C.sub });
        return gp;
      }
      function arrow(x1, y1, x2, y2, col, dash) {
        var gp = S("g", {}, g);
        S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2, "stroke-dasharray": dash || "none" }, gp);
        var ang = Math.atan2(y2 - y1, x2 - x1);
        var hx = x2 - 10 * Math.cos(ang), hy = y2 - 10 * Math.sin(ang);
        S("polygon", { points: x2 + "," + y2 + " " + (hx - 4 * Math.sin(ang)) + "," + (hy + 4 * Math.cos(ang)) + " " + (hx + 4 * Math.sin(ang)) + "," + (hy - 4 * Math.cos(ang)), fill: col }, gp);
        return gp;
      }
      var bx = box(50, 215, 80, 54, "x", null, C.line);
      var bw = box(280, 140, 200, 64, "frozen W0", "768 × 768, no grads", C.grey);
      var ba = box(280, 300, 120, 54, "A", "2 × 768", C.teal);
      var bb = box(440, 300, 120, 54, "B", "768 × 2", C.teal);
      var bs = box(640, 215, 80, 54, "sum", null, C.line);
      var bh = box(780, 215, 120, 54, "h′", null, C.teal);
      arrow(130, 232, 276, 176, C.grey);
      arrow(480, 176, 636, 230, C.grey);
      arrow(130, 252, 276, 322, C.teal);
      arrow(400, 327, 436, 327, C.teal);
      arrow(560, 322, 636, 254, C.teal);
      arrow(720, 242, 776, 242, C.teal);
      var pulse = S("circle", { cx: 392, cy: 308, r: 6, fill: C.red, opacity: 0 }, g);
      var pulse2 = S("circle", { cx: 552, cy: 308, r: 6, fill: C.red, opacity: 0 }, g);
      var gl = TX(g, 420, 386, "gradients land here only", { "font-size": 13, fill: C.red, "text-anchor": "middle", opacity: 0 });
      var cnt = makeCounters(g, [
        { label: "frozen W0 params", c: C.sub, x: 260 },
        { label: "trainable B·A params", c: C.teal, x: 500 },
        { label: "share trained", c: C.ink, x: 740 }
      ]);
      cnt.set(["589,824", "12,288", "2.08%"]);
      return {
        update: function (t) {
          var ph = 0.5 + 0.5 * Math.sin(t * 12);
          var on = t > 0.45 ? 1 : 0;
          pulse.setAttribute("opacity", (on * ph * 0.8).toFixed(2));
          pulse2.setAttribute("opacity", (on * (1 - ph) * 0.8).toFixed(2));
          gl.setAttribute("opacity", ease(clamp((t - 0.6) * 4, 0, 1)));
        }
      };
    });

  /* ============ scene 2 — rank as the capacity dial ============ */
  step("Rank is the dial: a rank-1 update repeats one direction, rank-2 a plane, full fine-tune everything.",
    "same 768×768 slot — only the number of independent rows changes",
    function (g) {
      TX(g, 40, 120, "Three candidate updates ΔW for one 4×4 slot, ranked by independence.", { "font-size": 16 });
      var pans = [
        { x: 60, m: [[1, 0, 1, 0], [2, 0, 2, 0], [-1, 0, -1, 0], [2, 0, 2, 0]], t: "rank 1 — one direction", p: "1,536 params · 0.26%" },
        { x: 360, m: [[1, 0, -1, 0], [0, 1, 0, -1], [1, 0, -1, 0], [0, 1, 0, -1]], t: "rank 2 — a plane", p: "12,288 params · 2.08%" },
        { x: 660, m: [[1, 2, 3, 4], [0, 1, 4, 5], [2, 0, 1, 7], [8, 3, 0, 1]], t: "rank 768 — full FT", p: "589,824 params · 100%" }
      ];
      var cells = [];
      pans.forEach(function (p, pi) {
        TX(g, p.x + 80, 160, p.t, { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: pi === 2 ? C.red : C.teal });
        for (var i = 0; i < 4; i++) for (var j = 0; j < 4; j++) {
          var x = p.x + j * 40, y = 180 + i * 30;
          var rect = S("rect", { x: x, y: y, width: 38, height: 28, rx: 4, fill: "#141b22", stroke: C.line, "stroke-width": 1 }, g);
          var tx = TX(g, x + 19, y + 19, String(p.m[i][j]), { "font-size": 12, "text-anchor": "middle", fill: C.sub, opacity: 0 });
          cells.push({ rect: rect, tx: tx, pi: pi, k: i * 4 + j });
        }
        TX(g, p.x + 80, 330, p.p, { "font-size": 13, "text-anchor": "middle", fill: C.ink, opacity: 0 });
        p.pt = g.lastChild;
      });
      var cnt = makeCounters(g, [
        { label: "r = 1", c: C.sub, x: 260 },
        { label: "r = 8 (LoRA)", c: C.teal, x: 500 },
        { label: "full fine-tune", c: C.red, x: 740 }
      ]);
      cnt.set(["0.26%", "2.08%", "100%"]);
      return {
        update: function (t) {
          for (var i = 0; i < cells.length; i++) {
            var c = cells[i];
            var e = ease(clamp((t - c.pi * 0.28 - c.k * 0.008) * 5, 0, 1));
            c.tx.setAttribute("opacity", e);
          }
          for (i = 0; i < pans.length; i++) pans[i].pt.setAttribute("opacity", ease(clamp((t - i * 0.24 - 0.2) * 5, 0, 1)));
        }
      };
    });

  /* ============ scene 3 — adapters vs LoRA ============ */
  step("Two PEFT recipes, one shape: a frozen trunk plus a thin residual correction per layer.",
    "adapter compresses through a bottleneck MLP; LoRA multiplies two thin matrices",
    function (g) {
      TX(g, 40, 120, "Left: an adapter block on h = (1, 0, −1, 0). Right: the LoRA delta for one projection.", { "font-size": 16 });
      function chip(x, y, w, txt, col) {
        var gp = S("g", {}, g);
        S("rect", { x: x, y: y, width: w, height: 34, rx: 8, fill: "#141b22", stroke: col, "stroke-width": 1.5 }, gp);
        TX(gp, x + w / 2, y + 22, txt, { "font-size": 13, "font-weight": 600, "text-anchor": "middle", fill: C.ink });
        return gp;
      }
      TX(g, 250, 152, "adapter: residual bottleneck MLP", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.teal });
      TX(g, 710, 152, "LoRA: residual low-rank matrix", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.blue });
      var L = ["h = (1, 0, −1, 0)", "W_down h = (1, −1) → ReLU (1, 0)", "W_up (1, 0) = (2, 0, 1, 0)", "h′ = h + (…) = (3, 0, 0, 0)"];
      var R = ["W0 — frozen 768 × 768", "A: 2 × 768 · B: 768 × 2", "ΔW = (α / r) · B · A", "W′ = W0 + ΔW"];
      var els = [];
      for (var i = 0; i < 4; i++) {
        els.push({ tx: chip(80, 166 + i * 50, 340, L[i], C.teal), y: 166 + i * 50, side: 0, i: i });
        els.push({ tx: chip(540, 166 + i * 50, 340, R[i], C.blue), y: 166 + i * 50, side: 1, i: i });
        if (i < 3) {
          els.push({ ar: S("line", { x1: 250, y1: 202 + i * 50, x2: 250, y2: 212 + i * 50, stroke: C.dim, "stroke-width": 2, opacity: 0 }, g), side: 0, i: i });
          els.push({ ar: S("line", { x1: 710, y1: 202 + i * 50, x2: 710, y2: 212 + i * 50, stroke: C.dim, "stroke-width": 2, opacity: 0 }, g), side: 1, i: i });
        }
      }
      var cnt = makeCounters(g, [
        { label: "adapter output h′", c: C.teal, x: 260 },
        { label: "LoRA delta = B·A", c: C.blue, x: 500 },
        { label: "share of params trained", c: C.ink, x: 740 }
      ]);
      cnt.set(["(3,0,0,0)", "B·A", "2.08%"]);
      return {
        update: function (t) {
          for (var i2 = 0; i2 < els.length; i2++) {
            var e = els[i2];
            var gate = e.side === 0 ? 0.05 + e.i * 0.1 : 0.45 + e.i * 0.1;
            var o = ease(clamp((t - gate) * 5, 0, 1));
            if (e.tx) e.tx.setAttribute("opacity", o);
            if (e.ar) e.ar.setAttribute("opacity", o);
          }
        }
      };
    });

  /* ============ scene 4 — merge the adapter away ============ */
  step("At serving time the trained pair is added into the frozen matrix once — the side path disappears.",
    "merged weights mean a plain dense matmul: no adapter, no extra latency",
    function (g) {
      TX(g, 40, 120, "Training keeps two paths; deployment folds them into one matrix.", { "font-size": 16 });
      S("rect", { x: 80, y: 180, width: 240, height: 64, rx: 10, fill: "#141b22", stroke: C.grey, "stroke-width": 2 }, g);
      TX(g, 200, 218, "W0 — frozen", { "font-size": 16, "font-weight": 700, "text-anchor": "middle", fill: C.sub });
      var bag = S("g", {}, g);
      S("rect", { x: 80, y: 280, width: 240, height: 64, rx: 10, fill: "#141b22", stroke: C.teal, "stroke-width": 2 }, bag);
      TX(bag, 200, 318, "B·A — trained, rank 2", { "font-size": 16, "font-weight": 700, "text-anchor": "middle", fill: C.teal });
      var plus = TX(g, 352, 262, "+", { "font-size": 30, "font-weight": 800, "text-anchor": "middle", fill: C.sub });
      var arw = S("line", { x1: 328, y1: 216, x2: 552, y2: 226, stroke: C.teal, "stroke-width": 2, opacity: 0 }, g);
      var mg = S("g", { opacity: 0 }, g);
      S("rect", { x: 560, y: 196, width: 320, height: 72, rx: 10, fill: "#12211c", stroke: C.teal, "stroke-width": 2 }, mg);
      TX(mg, 720, 226, "W_merged = W0 + (α/r)·B·A", { "font-size": 16, "font-weight": 700, "text-anchor": "middle", fill: C.ink });
      TX(mg, 720, 250, "one dense matmul at serving", { "font-size": 12, "text-anchor": "middle", fill: C.sub });
      var note = TX(g, 480, 340, "the side path is gone: no extra ops per layer", { "font-size": 14, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      var cnt = makeCounters(g, [
        { label: "merged weight", c: C.ink, x: 260 },
        { label: "serving ops per layer", c: C.teal, x: 500 },
        { label: "added latency", c: C.sub, x: 740 }
      ]);
      cnt.set(["W0 + B·A", "1 matmul", "+0 ms"]);
      return {
        update: function (t) {
          var e = ease(clamp((t - 0.35) * 3, 0, 1));
          bag.setAttribute("transform", "translate(0," + (-26 * e).toFixed(1) + ")");
          bag.setAttribute("opacity", (1 - e).toFixed(2));
          plus.setAttribute("opacity", (1 - e).toFixed(2));
          arw.setAttribute("opacity", ease(clamp((t - 0.55) * 4, 0, 1)));
          mg.setAttribute("opacity", ease(clamp((t - 0.65) * 4, 0, 1)));
          note.setAttribute("opacity", ease(clamp((t - 0.8) * 5, 0, 1)));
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
    TX(svg, 40, 54, "PEFT: freeze the giant, train the thin pair", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "LoRA and adapters learn a low-rank or bottleneck correction and merge it away at serving time.", { "font-size": 17, fill: C.sub });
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