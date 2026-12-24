/* Positional encoding — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/f-positional-encoding.js"></script>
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

  /* ============ scene 1 — sinusoidal waves ============ */
  step("Sinusoidal PE: every position gets a fingerprint of fast and slow waves.",
    "toy d_model = 4 → pair 0 wavelength 2π ≈ 6.28, pair 1 wavelength ≈ 628",
    function (g) {
      var x0 = 100, x1 = 900, base = 272, amp = 70, posMax = 16, i, j;
      S("line", { x1: x0, y1: base + amp + 26, x2: x1, y2: base + amp + 26, stroke: C.line, "stroke-width": 1 }, g);
      for (i = 0; i <= 4; i++) {
        var pv = i * 4, px = x0 + (pv / posMax) * (x1 - x0);
        S("line", { x1: px, y1: base + amp + 22, x2: px, y2: base + amp + 28, stroke: C.dim, "stroke-width": 1 }, g);
        TX(g, px, base + amp + 50, String(pv), { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      }
      TX(g, (x0 + x1) / 2, base + amp + 50, "position in the sequence", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0.0 });
      function wavePath(w, n) {
        var d = "";
        for (j = 0; j <= n; j++) {
          var p = (j / 200) * posMax;
          var px = x0 + (j / 200) * (x1 - x0);
          var py = base - amp * Math.sin(p * w);
          d += (j === 0 ? "M" : "L") + px.toFixed(1) + " " + py.toFixed(1);
        }
        return d;
      }
      var fast = S("path", { d: "", stroke: C.teal, "stroke-width": 3, fill: "none" }, g);
      var slow = S("path", { d: "", stroke: C.orange, "stroke-width": 3, fill: "none" }, g);
      legend(g, [{ c: C.teal, label: "pair 0: sin(pos)" }, { c: C.orange, label: "pair 1: sin(pos/100)" }], 130);
      TX(g, 40, 170, "fast pair flips every few tokens — great for local order;", { "font-size": 16, fill: C.sub });
      TX(g, 40, 194, "slow pair barely moves — a long-range clock. No two positions collide.", { "font-size": 16, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 240, c: C.teal, label: "wavelength, pair 0" },
        { x: 520, c: C.orange, label: "wavelength, pair 1" },
        { x: 780, c: C.blue, label: "slower by" }
      ]);
      return {
        update: function (t) {
          var n = Math.max(2, Math.round(200 * ease(t)));
          fast.setAttribute("d", wavePath(1.0, n));
          slow.setAttribute("d", wavePath(0.01, n));
          ctr.set(["6.28", "628", "100×"]);
        }
      };
    });

  /* ============ scene 2 — RoPE rotation ============ */
  step("RoPE: rotate query and key by their positions — the angle between them is the distance.",
    "toy: q = k = [1, 0], step θ = 0.5 rad; key stays at position 0, query slides away",
    function (g) {
      var ox = 320, oy = 280, sc = 120, i;
      S("line", { x1: ox - 170, y1: oy, x2: ox + 190, y2: oy, stroke: C.line, "stroke-width": 1 }, g);
      S("line", { x1: ox, y1: oy - 170, x2: ox, y2: oy + 150, stroke: C.line, "stroke-width": 1 }, g);
      function arrow(ang, color, w) {
        var grp = S("g", {}, g);
        var x2 = ox + sc * Math.cos(ang), y2 = oy - sc * Math.sin(ang);
        S("path", { d: "M" + ox + " " + oy + " L" + x2.toFixed(1) + " " + y2.toFixed(1),
          stroke: color, "stroke-width": w, "stroke-linecap": "round", fill: "none" }, grp);
        var a2 = Math.atan2(y2 - oy, x2 - ox);
        S("path", { d: "M" + x2.toFixed(1) + " " + y2.toFixed(1) +
          " l" + (14 * Math.cos(a2 + 2.6)).toFixed(1) + " " + (14 * Math.sin(a2 + 2.6)).toFixed(1) +
          " M" + x2.toFixed(1) + " " + y2.toFixed(1) +
          " l" + (14 * Math.cos(a2 - 2.6)).toFixed(1) + " " + (14 * Math.sin(a2 - 2.6)).toFixed(1),
          fill: "none", stroke: color, "stroke-width": w - 1, "stroke-linecap": "round" }, grp);
        return grp;
      }
      arrow(0, C.blue, 5); /* key at position 0 */
      var qA = arrow(0, C.teal, 4);
      var arc = S("path", { d: "", stroke: C.purple, "stroke-width": 2.5, fill: "none" }, g);
      var distTx = TX(g, ox + 62, oy - 52, "", { "font-size": 16, "font-weight": 700, fill: C.purple });
      TX(g, 560, 150, "The dot product only sees the angle", { "font-size": 18, "font-weight": 700, fill: C.ink });
      TX(g, 560, 178, "between q and k — not where they sat.", { "font-size": 16, fill: C.sub });
      TX(g, 560, 210, "q̃·k̃ = cos((n − m)·θ)", { "font-size": 20, fill: C.teal, "font-weight": 700 });
      TX(g, 560, 244, "Same tokens, farther apart → smaller score.", { "font-size": 16, fill: C.sub });
      TX(g, 560, 268, "Closer → bigger. Distance becomes a dial.", { "font-size": 16, fill: C.sub });
      TX(g, ox - 160, oy + 30, "key (pos 0)", { "font-size": 15, fill: C.blue });
      var qTx = TX(g, ox + 60, oy - 150, "query", { "font-size": 15, fill: C.teal });
      var ctr = makeCounters(g, [
        { x: 240, c: C.purple, label: "distance (steps)" },
        { x: 520, c: C.teal, label: "angle (rad)" },
        { x: 780, c: C.blue, label: "dot = cos(angle)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), ang = 1.5 * e;
          qA.setAttribute("transform", "rotate(" + (-ang * 180 / Math.PI).toFixed(2) + " " + ox + " " + oy + ")");
          qTx.setAttribute("x", (ox + 130 * Math.cos(ang) - 10).toFixed(1));
          qTx.setAttribute("y", (oy - 130 * Math.sin(ang) - 8).toFixed(1));
          var r = 52, a0 = 0, a1 = ang;
          var d = "M" + (ox + r) + " " + oy + " A" + r + " " + r + " 0 0 0 " +
            (ox + r * Math.cos(ang)).toFixed(1) + " " + (oy - r * Math.sin(ang)).toFixed(1);
          arc.setAttribute("d", ang < 0.05 ? "" : d);
          distTx.textContent = "Δ = " + ang.toFixed(2) + " rad";
          ctr.set([String(Math.round(3 * e)), ang.toFixed(2), Math.cos(ang).toFixed(3)]);
        }
      };
    });

  /* ============ scene 3 — ALiBi heat grid ============ */
  step("ALiBi: subtract slope × distance from every logit. Steep heads see near, flat heads see far.",
    "toy H = 4 heads, slopes 0.25 / 0.0625 / 0.0156 / 0.0039; cell = penalty −m·(i−j)",
    function (g) {
      var slopes = [0.25, 0.0625, 0.0156, 0.0039];
      var x0 = 250, y0 = 140, cw = 74, ch = 52, d, h;
      for (d = 0; d <= 8; d++) {
        TX(g, x0 + d * cw + cw / 2, y0 - 14, String(d), { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      }
      TX(g, x0 + 4 * cw, y0 - 40, "distance from the query", { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      var cells = [];
      for (h = 0; h < 4; h++) {
        TX(g, 60, y0 + h * ch + 32, "head " + h, { "font-size": 16, "font-weight": 700, fill: C.ink });
        TX(g, 60, y0 + h * ch + 50, "m = " + slopes[h], { "font-size": 13, fill: C.dim });
        for (d = 0; d <= 8; d++) {
          var pen = slopes[h] * d;
          var op = clamp(pen / 2, 0.03, 0.92);
          var rect = S("rect", { x: x0 + d * cw + 2, y: y0 + h * ch + 2, width: cw - 4, height: ch - 4,
            rx: 6, fill: C.red, opacity: 0 }, g);
          var tx = TX(g, x0 + d * cw + cw / 2, y0 + h * ch + 32, "−" + pen.toFixed(2),
            { "font-size": 14, fill: C.ink, "text-anchor": "middle", opacity: 0 });
          cells.push({ r: rect, t: tx, d: d, h: h, op: op });
        }
      }
      TX(g, 40, 390, "Head 0 goes dark after ~8 steps (local). Head 3 barely darkens — it reads the whole prompt (global).",
        { "font-size": 16, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 240, c: C.red, label: "head 0 penalty @ d=3" },
        { x: 520, c: C.orange, label: "head 3 penalty @ d=3" },
        { x: 780, c: C.teal, label: "reach ratio" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), col = Math.floor(e * 9.99);
          for (var i = 0; i < cells.length; i++) {
            var c = cells[i], on = c.d <= col ? 1 : 0;
            c.r.setAttribute("opacity", on * c.op);
            c.t.setAttribute("opacity", on);
          }
          ctr.set(["−0.75", "−0.012", "64×"]);
        }
      };
    });

  /* ============ scene 4 — locality curves ============ */
  step("One rule, different reach: attention weight left after the distance penalty.",
    "weight ≈ exp(−m·d): head 0 (m=0.25) collapses locally, head 3 (m=0.0039) stays global",
    function (g) {
      var x0 = 120, x1 = 880, base = 350, top = 150, dMax = 16, i;
      S("line", { x1: x0, y1: base, x2: x1, y2: base, stroke: C.line, "stroke-width": 1 }, g);
      S("line", { x1: x0, y1: top - 10, x2: x0, y2: base, stroke: C.line, "stroke-width": 1 }, g);
      TX(g, x0 - 30, base + 5, "0", { "font-size": 14, fill: C.dim });
      TX(g, x0 - 30, top + 5, "1", { "font-size": 14, fill: C.dim });
      for (i = 0; i <= 4; i++) {
        var dv = i * 4, px = x0 + (dv / dMax) * (x1 - x0);
        TX(g, px, base + 24, String(dv), { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      }
      TX(g, (x0 + x1) / 2, base + 48, "distance (tokens)", { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      function curve(m, color) {
        var dd = "";
        for (i = 0; i <= 160; i++) {
          var dv2 = (i / 160) * dMax;
          var w = Math.exp(-m * dv2);
          dd += (i === 0 ? "M" : "L") + (x0 + (dv2 / dMax) * (x1 - x0)).toFixed(1) + " " +
            (base - w * (base - top)).toFixed(1);
        }
        return S("path", { d: dd, stroke: color, "stroke-width": 3.5, fill: "none" }, g);
      }
      var p0 = curve(0.25, C.teal), p3 = curve(0.0039, C.orange);
      legend(g, [{ c: C.teal, label: "head 0 — local" }, { c: C.orange, label: "head 3 — global" }], 126);
      TX(g, 560, 190, "0.25 × 8 = 2 →", { "font-size": 16, fill: C.teal, "font-weight": 700 });
      TX(g, 560, 212, "weight e⁻² ≈ 0.14:", { "font-size": 15, fill: C.sub });
      TX(g, 560, 234, "head 0 stops looking past ~8 tokens.", { "font-size": 15, fill: C.sub });
      TX(g, 560, 268, "0.0039 × 16 ≈ 0.06 →", { "font-size": 16, fill: C.orange, "font-weight": 700 });
      TX(g, 560, 290, "weight ≈ 0.94: head 3 still reads", { "font-size": 15, fill: C.sub });
      TX(g, 560, 312, "the very first token from the last one.", { "font-size": 15, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 240, c: C.teal, label: "head 0 weight @ d=8" },
        { x: 520, c: C.orange, label: "head 3 weight @ d=16" },
        { x: 780, c: C.blue, label: "heads, one rule" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          p0.setAttribute("opacity", clamp(e * 2, 0, 1));
          p3.setAttribute("opacity", clamp(e * 2 - 0.6, 0, 1));
          ctr.set([Math.exp(-2).toFixed(2), Math.exp(-0.0625).toFixed(2), "4"]);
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
    TX(svg, 40, 54, "Positional encoding: teaching attention order", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Attention is order-blind — waves, rotations and distance penalties give it a sense of position.", { "font-size": 17, fill: C.sub });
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