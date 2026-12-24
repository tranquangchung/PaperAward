/* KL divergence — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/f-attention.js.
 * Usage: <script src="assets/anim/f-kl-divergence.js"></script>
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
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ============ scene 1 — two distributions over 4 outcomes ============ */
  step("Two distributions over four outcomes: KL charges Q for every mismatch with P.",
    "toy: P = [0.5, 0.25, 0.125, 0.125], Q = [0.4, 0.3, 0.2, 0.1] — bar heights are probabilities",
    function (g) {
      var P = [0.5, 0.25, 0.125, 0.125], Q = [0.4, 0.3, 0.2, 0.1], i;
      var base = 380, bars = [];
      for (i = 0; i < 4; i++) {
        var gx = 150 + i * 210;
        bars.push(S("rect", { x: gx, y: base, width: 44, height: 0, rx: 4, fill: C.teal }, g));
        bars.push(S("rect", { x: gx + 52, y: base, width: 44, height: 0, rx: 4, fill: C.orange }, g));
        TX(g, gx + 22, base + 24, "o" + (i + 1), { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
        TX(g, gx + 74, base + 24, "", { "font-size": 1, fill: C.dim });
        TX(g, gx + 22, base - P[i] * 440 - 8, String(P[i]), { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        TX(g, gx + 74, base - Q[i] * 440 - 8, String(Q[i]), { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      }
      S("line", { x1: 120, y1: base, x2: 900, y2: base, stroke: C.line, "stroke-width": 1 }, g);
      S("rect", { x: 640, y: 118, width: 18, height: 18, rx: 4, fill: C.teal }, g);
      TX(g, 666, 133, "P (true)", { "font-size": 15, fill: C.sub });
      S("rect", { x: 640, y: 146, width: 18, height: 18, rx: 4, fill: C.orange }, g);
      TX(g, 666, 161, "Q (model)", { "font-size": 15, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 180, c: C.ink, label: "outcomes compared" },
        { x: 480, c: C.orange, label: "KL(P||Q)" },
        { x: 780, c: C.teal, label: "H(P)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2;
          for (i2 = 0; i2 < 4; i2++) {
            var hp = P[i2] * 440 * clamp(e * 2.2 - i2 * 0.25, 0, 1);
            var hq = Q[i2] * 440 * clamp(e * 2.2 - i2 * 0.25 - 0.1, 0, 1);
            bars[i2 * 2].setAttribute("height", hp);
            bars[i2 * 2].setAttribute("y", base - hp);
            bars[i2 * 2 + 1].setAttribute("height", hq);
            bars[i2 * 2 + 1].setAttribute("y", base - hq);
          }
          ctr.set([e > 0.2 ? "4" : "…", e > 0.7 ? "0.051 bits" : "…", e > 0.9 ? "1.75 bits" : "…"]);
        }
      };
    });

  /* ============ scene 2 — the per-term computation ============ */
  step("Every outcome contributes p·log2(p/q); the sum is the divergence, in bits.",
    "toy terms: +0.161, −0.066, −0.085, +0.040 — negatives where Q over-covers P",
    function (g) {
      var hdr = ["outcome", "p", "q", "log2(p/q)", "p·log2(p/q)"], hx = [120, 300, 420, 580, 790], i;
      for (i = 0; i < 5; i++) TX(g, hx[i], 140, hdr[i], { "font-size": 15, "font-weight": 700, fill: C.dim });
      var rows = [
        ["o1", "0.5", "0.4", "+0.322", "+0.161"],
        ["o2", "0.25", "0.3", "−0.263", "−0.066"],
        ["o3", "0.125", "0.2", "−0.678", "−0.085"],
        ["o4", "0.125", "0.1", "+0.322", "+0.040"]
      ];
      var els = [];
      for (i = 0; i < 4; i++) {
        var y = 182 + i * 34, r = [];
        for (var j = 0; j < 5; j++) {
          r.push(TX(g, hx[j], y, rows[i][j], {
            "font-size": 16, "font-family": "monospace",
            fill: j === 4 ? (rows[i][4][0] === "−" ? C.red : C.teal) : C.sub, opacity: 0
          }));
        }
        els.push(r);
      }
      S("line", { x1: 120, y1: 322, x2: 900, y2: 322, stroke: C.line, "stroke-width": 1 }, g);
      var sum = TX(g, 120, 350, "KL(P||Q) = 0.0507 bits", { "font-size": 19, "font-weight": 800, fill: C.orange, opacity: 0 });
      TX(g, 120, 382, "H(P) = 1.75 bits  →  H(P,Q) = 1.75 + 0.051 = 1.80 bits", { "font-size": 16, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "KL(P||Q)" },
        { x: 480, c: C.blue, label: "cross-entropy H(P,Q)" },
        { x: 780, c: C.teal, label: "H(P)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2, j2;
          for (i2 = 0; i2 < 4; i2++) {
            for (j2 = 0; j2 < 5; j2++) els[i2][j2].setAttribute("opacity", clamp(e * 3 - i2 * 0.5, 0, 1));
          }
          sum.setAttribute("opacity", clamp(e * 2 - 1.4, 0, 1));
          ctr.set([e > 0.8 ? "0.051" : "…", e > 0.9 ? "1.80" : "…", "1.75"]);
        }
      };
    });

  /* ============ scene 3 — asymmetry ============ */
  step("Swap P and Q and the number changes: KL is not a distance.",
    "toy: P = [0.9, 0.1], Q = [0.5, 0.5] — 0.53 vs 0.74 bits for the same pair",
    function (g) {
      var P = [0.9, 0.1], Q = [0.5, 0.5], base = 380, bars = [], i;
      for (i = 0; i < 2; i++) {
        var gx = 200 + i * 170;
        bars.push(S("rect", { x: gx, y: base, width: 44, height: 0, rx: 4, fill: C.teal }, g));
        bars.push(S("rect", { x: gx + 52, y: base, width: 44, height: 0, rx: 4, fill: C.orange }, g));
        TX(g, gx + 48, base + 24, "o" + (i + 1), { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
        TX(g, gx + 22, base - P[i] * 240 - 8, String(P[i]), { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        TX(g, gx + 74, base - Q[i] * 240 - 8, String(Q[i]), { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      }
      S("line", { x1: 160, y1: base, x2: 560, y2: base, stroke: C.line, "stroke-width": 1 }, g);
      var a1 = TX(g, 620, 170, "KL(P||Q) = 0.53 bits", { "font-size": 21, "font-weight": 800, fill: C.orange, opacity: 0 });
      var a2 = TX(g, 620, 210, "KL(Q||P) = 0.74 bits", { "font-size": 21, "font-weight": 800, fill: C.red, opacity: 0 });
      TX(g, 620, 244, "same pair, different answers", { "font-size": 15, fill: C.dim });
      TX(g, 620, 270, "Q says 50/50; P says 90/10", { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "KL(P||Q)" },
        { x: 480, c: C.red, label: "KL(Q||P)" },
        { x: 780, c: C.ink, label: "gap between them" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2;
          for (i2 = 0; i2 < 2; i2++) {
            var hp = P[i2] * 240 * clamp(e * 2.4 - i2 * 0.4, 0, 1);
            var hq = Q[i2] * 240 * clamp(e * 2.4 - i2 * 0.4 - 0.15, 0, 1);
            bars[i2 * 2].setAttribute("height", hp);
            bars[i2 * 2].setAttribute("y", base - hp);
            bars[i2 * 2 + 1].setAttribute("height", hq);
            bars[i2 * 2 + 1].setAttribute("y", base - hq);
          }
          a1.setAttribute("opacity", clamp(e * 2 - 0.8, 0, 1));
          a2.setAttribute("opacity", clamp(e * 2 - 1.3, 0, 1));
          ctr.set([e > 0.5 ? "0.53" : "…", e > 0.8 ? "0.74" : "…", e > 0.9 ? "0.21" : "…"]);
        }
      };
    });

  /* ============ scene 4 — mode-covering vs mode-seeking ============ */
  step("Forward KL makes Q cover every mode of P; reverse KL lets Q pick one and ignore the rest.",
    "same bimodal P in both panels — only the direction of the KL changes Q's shape",
    function (g) {
      var B = 24, P = [], Ql = [], Qr = [], b, m = 0;
      for (b = 0; b < B; b++) {
        var pv = Math.exp(-Math.pow(b - 6, 2) / 5) + Math.exp(-Math.pow(b - 16, 2) / 5);
        P.push(pv);
        Ql.push(Math.exp(-Math.pow(b - 11, 2) / 18));
        Qr.push(Math.exp(-Math.pow(b - 6, 2) / 2.6));
        if (pv > m) m = pv;
      }
      function poly(px0, arr, color, wdt) {
        var d = "", i2;
        for (i2 = 0; i2 < B; i2++) d += (i2 ? " L" : "M") + (px0 + i2 * 15) + " " + (380 - arr[i2] / m * 170);
        return S("path", { d: d, fill: "none", stroke: color, "stroke-width": wdt, "stroke-linecap": "round" }, g);
      }
      S("line", { x1: 100, y1: 380, x2: 460, y2: 380, stroke: C.line, "stroke-width": 1 }, g);
      S("line", { x1: 520, y1: 380, x2: 880, y2: 380, stroke: C.line, "stroke-width": 1 }, g);
      var pL = poly(100, P, C.teal, 3), qL = poly(100, Ql, C.orange, 3);
      var pR = poly(520, P, C.teal, 3), qR = poly(520, Qr, C.orange, 3);
      TX(g, 280, 150, "forward KL(P||Q)", { "font-size": 18, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
      TX(g, 700, 150, "reverse KL(Q||P)", { "font-size": 18, "font-weight": 700, fill: C.red, "text-anchor": "middle" });
      TX(g, 280, 176, "Q spreads to cover both modes", { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      TX(g, 700, 176, "Q hugs one mode, ignores the rest", { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      S("line", { x1: 100, y1: 122, x2: 124, y2: 122, stroke: C.teal, "stroke-width": 3 }, g);
      TX(g, 132, 127, "P (two modes)", { "font-size": 15, fill: C.sub });
      S("line", { x1: 520, y1: 122, x2: 544, y2: 122, stroke: C.orange, "stroke-width": 3 }, g);
      TX(g, 552, 127, "Q (model)", { "font-size": 15, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "forward KL(P||Q)" },
        { x: 480, c: C.red, label: "reverse KL(Q||P)" },
        { x: 780, c: C.teal, label: "modes in P" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), paths = [pL, qL, pR, qR], i2;
          for (i2 = 0; i2 < 4; i2++) {
            var on = clamp(e * 2.2 - i2 * 0.3, 0, 1);
            paths[i2].setAttribute("opacity", on);
            paths[i2].setAttribute("stroke-dasharray", "900");
            paths[i2].setAttribute("stroke-dashoffset", String(900 * (1 - on)));
          }
          ctr.set([e > 0.6 ? "cover both" : "…", e > 0.8 ? "hug one" : "…", "2"]);
        }
      };
    });

  /* ============ MOUNT ============ */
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
    TX(svg, 40, 54, "KL divergence: the bits a wrong code wastes", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Extra bits of coding P with Q's code. Direction matters: KL(P||Q) ≠ KL(Q||P).", { "font-size": 17, fill: C.sub });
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