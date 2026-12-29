/* Speculative decoding — animated foundations explainer.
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


  /* ============ scene 1 — the cycle: baseline vs speculative ============ */
  step("Plain decoding: 5 tokens, 5 full passes of the big model. Speculative: 1 draft burst + 1 parallel verify.",
    "verification is parallel — scoring 4 guesses costs about as much as scoring 1 token",
    function (g) {
      TX(g, 40, 118, "γ = 4 drafted, p = 0.8 acceptance: first two pass, the third is rejected.", { "font-size": 16 });
      /* baseline lane */
      TX(g, 60, 178, "plain", { "font-size": 15, "font-weight": 700, fill: C.sub });
      var baseBoxes = [];
      for (var b = 0; b < 5; b++) {
        var bp = S("g", { opacity: 0 }, g);
        S("rect", { x: 150 + b * 96, y: 150, width: 84, height: 46, rx: 8, fill: "#141b22", stroke: C.blue, "stroke-width": 2 }, bp);
        TX(bp, 192 + b * 96, 178, "pass " + (b + 1), { "font-size": 13, "font-weight": 700, "text-anchor": "middle", fill: C.blue });
        baseBoxes.push(bp);
      }
      TX(g, 660, 178, "5 passes", { "font-size": 13, fill: C.dim });
      /* speculative lane */
      TX(g, 60, 290, "spec", { "font-size": 15, "font-weight": 700, fill: C.teal });
      var draft = [
        { x: 150, st: "keep" },
        { x: 250, st: "keep" },
        { x: 350, st: "reject" },
        { x: 450, st: "drop" }
      ];
      var dboxes = [];
      draft.forEach(function (d) {
        var gp = S("g", { opacity: 0 }, g);
        var col = d.st === "keep" ? C.teal : d.st === "reject" ? C.red : C.dim;
        S("rect", { x: d.x, y: 262, width: 88, height: 42, rx: 8, fill: "#141b22", stroke: col, "stroke-width": 2 }, gp);
        var lab = d.st === "keep" ? "t✓" : d.st === "reject" ? "t✗" : "t?";
        TX(gp, d.x + 44, 289, lab, { "font-size": 15, "font-weight": 800, "text-anchor": "middle", fill: col });
        dboxes.push(gp);
      });
      var span = S("rect", { x: 140, y: 252, width: 408, height: 62, rx: 12, fill: "none", stroke: C.purple, "stroke-width": 2, "stroke-dasharray": "6 5", opacity: 0 }, g);
      var spanLab = TX(g, 344, 338, "1 verify pass scores all 4 at once", { "font-size": 12.5, "text-anchor": "middle", fill: C.purple, opacity: 0 });
      /* repair + bonus */
      var fix = S("g", { opacity: 0 }, g);
      S("rect", { x: 590, y: 262, width: 190, height: 42, rx: 8, fill: "#141b22", stroke: C.orange, "stroke-width": 2 }, fix);
      TX(fix, 685, 289, "x′ ~ leftover p−q", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.orange });
      var arrow = S("line", { x1: 554, y1: 283, x2: 580, y2: 283, stroke: C.orange, "stroke-width": 2, opacity: 0 }, g);
      var ahead = S("path", { d: "M 580 278 L 588 283 L 580 288 Z", fill: C.orange, opacity: 0 }, g);
      var cost = TX(g, 60, 384, "Cost of this cycle: 4 cheap draft steps + 1 verify pass = 1.4 target-passes, for 3 tokens emitted.", { "font-size": 14, fill: C.ink, opacity: 0 });
      var cnt = makeCounters(g, [
        { label: "verify passes", c: C.purple, x: 260 },
        { label: "tokens this cycle", c: C.teal, x: 500 },
        { label: "E[tokens / cycle]", c: C.orange, x: 740 }
      ]);
      cnt.set(["1", "3", "3.36"]);
      return {
        update: function (t) {
          baseBoxes.forEach(function (bp, i) {
            bp.setAttribute("opacity", ease(clamp((t * 2 - i * 0.1) * 3, 0, 1)).toFixed(2));
          });
          dboxes.forEach(function (gp, i) {
            gp.setAttribute("opacity", ease(clamp((t - 0.3 - i * 0.08) * 4, 0, 1)).toFixed(2));
          });
          span.setAttribute("opacity", (ease(clamp((t - 0.55) * 4, 0, 1)) * 0.95).toFixed(2));
          spanLab.setAttribute("opacity", ease(clamp((t - 0.62) * 4, 0, 1)).toFixed(2));
          fix.setAttribute("opacity", ease(clamp((t - 0.72) * 4, 0, 1)).toFixed(2));
          arrow.setAttribute("opacity", ease(clamp((t - 0.76) * 4, 0, 1)).toFixed(2));
          ahead.setAttribute("opacity", ease(clamp((t - 0.76) * 4, 0, 1)).toFixed(2));
          cost.setAttribute("opacity", ease(clamp((t - 0.84) * 5, 0, 1)).toFixed(2));
        }
      };
    });

  /* ============ scene 2 — the acceptance rule ============ */
  step("The accept test is a ratio: min(1, p/q). Draft tokens the target also likes always pass.",
    "over-guessed tokens get rejected; under-guessed tokens sail through",
    function (g) {
      TX(g, 40, 118, "Prompt: 'the capital of France is …' — three candidate tokens with both probabilities.", { "font-size": 16 });
      var rows = [
        { y: 160, tok: "'Paris'", q: 0.50, p: 0.40, r: 0.8, verdict: "accept w.p. 0.80", col: C.teal },
        { y: 240, tok: "'Rome'", q: 0.10, p: 0.30, r: 3.0, verdict: "ratio 3 — ALWAYS accept", col: C.teal },
        { y: 320, tok: "'Mars'", q: 0.30, p: 0.05, r: 0.167, verdict: "accept w.p. 0.17", col: C.red }
      ];
      var hdr = S("g", {}, g);
      TX(hdr, 250, 152, "q (draft)", { "font-size": 12.5, "text-anchor": "middle", fill: C.dim });
      TX(hdr, 390, 152, "p (target)", { "font-size": 12.5, "text-anchor": "middle", fill: C.dim });
      TX(hdr, 530, 152, "min(1, p/q)", { "font-size": 12.5, "text-anchor": "middle", fill: C.dim });
      var rrows = rows.map(function (rw) {
        var gp = S("g", { opacity: 0 }, g);
        S("rect", { x: 60, y: rw.y, width: 800, height: 58, rx: 10, fill: "#141b22", stroke: C.line, "stroke-width": 1.5 }, gp);
        TX(gp, 84, rw.y + 36, rw.tok, { "font-size": 16, "font-weight": 700, fill: C.ink });
        TX(gp, 250, rw.y + 36, rw.q.toFixed(2), { "font-size": 15, "text-anchor": "middle", fill: C.sub });
        TX(gp, 390, rw.y + 36, rw.p.toFixed(2), { "font-size": 15, "text-anchor": "middle", fill: C.sub });
        /* ratio bar: capped visual, max width 170 for ratio 1 */
        var bw = Math.min(rw.r, 1) * 170;
        S("rect", { x: 445, y: rw.y + 22, width: bw, height: 16, rx: 4, fill: rw.col }, gp);
        if (rw.r > 1) {
          TX(gp, 628, rw.y + 22, "→1", { "font-size": 12, "font-weight": 700, fill: C.dim });
        }
        TX(gp, 660, rw.y + 36, rw.verdict, { "font-size": 13.5, "font-weight": 700, fill: rw.col });
        return gp;
      });
      var note = TX(g, 480, 404, "'Rome' — the draft under-guesses what the target loves — is accepted with certainty. 'Mars' — over-guessed — almost always dies.", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      var cnt = makeCounters(g, [
        { label: "P(accept 'Paris')", c: C.teal, x: 260 },
        { label: "P(accept 'Rome')", c: C.teal, x: 500 },
        { label: "P(accept 'Mars')", c: C.red, x: 740 }
      ]);
      cnt.set(["0.80", "1.00", "0.17"]);
      return {
        update: function (t) {
          rrows.forEach(function (gp, i) {
            gp.setAttribute("opacity", ease(clamp((t - 0.08 - i * 0.14) * 4, 0, 1)).toFixed(2));
          });
          note.setAttribute("opacity", ease(clamp((t - 0.6) * 4, 0, 1)).toFixed(2));
        }
      };
    });

  /* ============ scene 3 — E[L](gamma): more guesses, smaller gains ============ */
  step("More draft tokens raise the expected tokens per cycle — with sharply diminishing returns.",
    "at p = 0.8, guessing 4 already captures most of the win",
    function (g) {
      TX(g, 40, 118, "E[L] = (1 − p^(γ+1)) / (1 − p)  with p = 0.8 — tokens delivered per verify cycle.", { "font-size": 15.5 });
      /* axes */
      S("line", { x1: 120, y1: 150, x2: 120, y2: 360, stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: 120, y1: 360, x2: 820, y2: 360, stroke: C.line, "stroke-width": 1.5 }, g);
      [1, 2, 3, 4].forEach(function (ev) {
        TX(g, 110, 360 - ev * 50 + 4, String(ev), { "font-size": 12, "text-anchor": "end", fill: C.dim });
      });
      var pts = [[140, 310], [220, 270], [300, 238], [380, 212.4], [460, 191.9], [540, 175.5], [620, 162.4], [700, 151.9], [780, 143.6]];
      for (var gi = 0; gi <= 8; gi++) {
        TX(g, 140 + gi * 80, 382, String(gi), { "font-size": 12, "text-anchor": "middle", fill: C.dim });
      }
      TX(g, 838, 364, "γ", { "font-size": 14, "font-style": "italic", fill: C.sub });
      TX(g, 96, 146, "E[L]", { "font-size": 13, "font-style": "italic", fill: C.sub });
      var curve = S("polyline", {
        points: pts.map(function (pt) { return pt[0] + "," + pt[1]; }).join(" "),
        fill: "none", stroke: C.teal, "stroke-width": 3.5, "stroke-linecap": "round", "stroke-linejoin": "round",
        "stroke-dasharray": 700, "stroke-dashoffset": 700
      }, g);
      var guide = S("line", { x1: 460, y1: 198, x2: 460, y2: 356, stroke: C.dim, "stroke-width": 1, "stroke-dasharray": "4 4", opacity: 0 }, g);
      var dot = S("circle", { cx: 460, cy: 191.9, r: 6, fill: C.teal, opacity: 0 }, g);
      var dl = TX(g, 476, 226, "γ = 4  →  E = 3.36", { "font-size": 14.5, "font-weight": 700, fill: C.teal, opacity: 0 });
      var note = TX(g, 480, 396, "0 → 4 guesses buys +2.36 tokens per cycle; 4 → 8 buys only +0.97. Cheap guesses first, then stop.", { "font-size": 13, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      var cnt = makeCounters(g, [
        { label: "speculative length γ", c: C.teal, x: 260 },
        { label: "E[tokens / cycle]", c: C.teal, x: 500 },
        { label: "P(all 4 accepted)", c: C.orange, x: 740 }
      ]);
      cnt.set(["4", "3.36", "0.41"]);
      return {
        update: function (t) {
          var d = ease(clamp((t - 0.05) / 0.6, 0, 1));
          curve.setAttribute("stroke-dashoffset", (700 * (1 - d)).toFixed(0));
          var late = ease(clamp((t - 0.68) * 4, 0, 1)).toFixed(2);
          guide.setAttribute("opacity", late);
          dot.setAttribute("opacity", late);
          dl.setAttribute("opacity", late);
          note.setAttribute("opacity", ease(clamp((t - 0.8) * 4, 0, 1)).toFixed(2));
        }
      };
    });

  /* ============ scene 4 — the bill: speedup vs draft cost c ============ */
  step("Speedup = E[L] / (1 + c·γ). The win survives only while the draft model stays cheap.",
    "a draft that costs as much as the target erases the speedup",
    function (g) {
      TX(g, 40, 118, "γ = 4, E[L] = 3.36 fixed.  c = extra cost of one draft token, relative to a target token.", { "font-size": 15.5 });
      TX(g, 480, 146, "speedup = 3.36 / (1 + 4c)", { "font-size": 14, "text-anchor": "middle", fill: C.sub, "font-style": "italic" });
      var BASE = 350, SC = 65;
      var bars = [
        { cx: 180, c: "0.05", sp: 2.80, col: C.teal },
        { cx: 380, c: "0.10", sp: 2.40, col: C.teal },
        { cx: 580, c: "0.30", sp: 1.53, col: C.orange },
        { cx: 780, c: "0.50", sp: 1.12, col: C.red }
      ];
      S("line", { x1: 90, y1: BASE, x2: 880, y2: BASE, stroke: C.line, "stroke-width": 1.5 }, g);
      var rects = [], vals = [];
      bars.forEach(function (b) {
        var h = b.sp * SC;
        rects.push(S("rect", { x: b.cx - 45, y: BASE, width: 90, height: 0, rx: 6, fill: b.col }, g));
        vals.push(TX(g, b.cx, BASE - h - 12, b.sp.toFixed(2) + "×", { "font-size": 17, "font-weight": 800, "text-anchor": "middle", fill: b.col, opacity: 0 }));
        TX(g, b.cx, 376, "c = " + b.c, { "font-size": 13.5, "text-anchor": "middle", fill: C.sub });
      });
      var note = TX(g, 480, 400, "The draft must be cheap: at c = 0.5 every token costs 1.5× and the cycle wins just 12%.", { "font-size": 13, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      var cnt = makeCounters(g, [
        { label: "speedup at c = 0.10", c: C.teal, x: 260 },
        { label: "γ (fixed)", c: C.blue, x: 500 },
        { label: "speedup at c = 0.50", c: C.red, x: 740 }
      ]);
      cnt.set(["2.4×", "4", "1.12×"]);
      return {
        update: function (t) {
          bars.forEach(function (b, i) {
            var e = ease(clamp((t - 0.08 - i * 0.12) * 3, 0, 1));
            var h = b.sp * SC * e;
            rects[i].setAttribute("y", (BASE - h).toFixed(1));
            rects[i].setAttribute("height", h.toFixed(1));
            vals[i].setAttribute("opacity", ease(clamp((t - 0.28 - i * 0.12) * 4, 0, 1)).toFixed(2));
          });
          note.setAttribute("opacity", ease(clamp((t - 0.72) * 4, 0, 1)).toFixed(2));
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
    TX(svg, 40, 54, "Speculative decoding: guess, then verify", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "A cheap draft model writes tokens; the big model checks them in one pass — output stays exact.", { "font-size": 17, fill: C.sub });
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
