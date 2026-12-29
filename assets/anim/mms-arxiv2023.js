/* MMS — Scaling Speech Technology to 1,000+ Languages (arXiv 2023).
 * Animated explainer for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/mms-arxiv2023.js"></script>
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

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  /* speech-like waveform: deterministic sum of sines + envelope */
  function waveY(x) {
    var u = x / 880;
    var env = 0.35 + 0.65 * Math.pow(Math.max(0, Math.sin(Math.PI * u)), 0.7);
    var v = Math.sin(u * 47) * 0.55 + Math.sin(u * 111 + 1.3) * 0.3 +
            Math.sin(u * 233 + 4.1) * 0.25 + Math.sin(u * 29 + 0.7) * 0.35;
    return v * env;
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

  /* ============ scene 1 — the data goldmine ============ */
  step("Volunteers had already recorded scripture in 1,362 languages — audio nobody else had.",
    "MMS-lab-U: 1,626 recordings · 1,362 languages · 55K hours of chapter-length audio (up to 43 min)",
    function (g) {
      S("line", { x1: 40, y1: 240, x2: 920, y2: 240, stroke: C.line, "stroke-width": 1 }, g);
      var d = "", x, y;
      for (x = 0; x <= 880; x += 2) {
        y = 240 - waveY(x) * 95;
        d += (x === 0 ? "M" : "L") + (40 + x) + " " + y.toFixed(1);
      }
      var path = S("path", { d: d, fill: "none", stroke: C.teal, "stroke-width": 2, "stroke-linejoin": "round" }, g);
      var len = path.getTotalLength();
      path.setAttribute("stroke-dasharray", len);
      TX(g, 40, 372, "0 min", { "font-size": 15, fill: C.dim });
      TX(g, 920, 372, "one 43-minute chapter recording", { "font-size": 15, fill: C.dim, "text-anchor": "end" });
      TX(g, 480, 150, "one speaker reads a whole chapter — text known, but not where each word starts",
        { "font-size": 17, fill: C.sub, "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "recordings gathered" },
        { x: 480, c: C.teal, label: "languages covered" },
        { x: 780, c: C.blue, label: "hours of audio" }
      ]);
      return {
        update: function (t) {
          path.setAttribute("stroke-dashoffset", len * (1 - ease(t)));
          ctr.set([fmt(1626), fmt(1362), "55K h"]);
        }
      };
    });

  /* ============ scene 2 — forced alignment splits the chapter ============ */
  step("Forced alignment cuts the chapter into verse segments; a star token absorbs spoken prefaces.",
    "15-second chunks → per-frame posteriors → Viterbi (Eq. 2); ⟨∗⟩ token keeps spoken intros from breaking alignment",
    function (g) {
      var d = "", x, i;
      for (x = 0; x <= 880; x += 4) d += (x === 0 ? "M" : "L") + (40 + x) + " " + (150 - waveY(x) * 30).toFixed(1);
      S("path", { d: d, fill: "none", stroke: C.teal, "stroke-width": 1.5, opacity: 0.9 }, g);
      TX(g, 480, 108, "chapter recording (15-second chunks for the GPU)", { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
      S("path", { d: "M480 176 L480 200 M474 194 L480 202 L486 194", stroke: C.sub, fill: "none", "stroke-width": 1.5 }, g);
      var segs = [], names = ["⟨∗⟩ verse 1", "verse 2", "verse 3"], y0 = 268, w = 260, gap = 40;
      for (i = 0; i < 3; i++) {
        var x0 = 60 + i * (w + gap);
        var box = S("rect", { x: x0, y: y0, width: w, height: 96, rx: 8, fill: "#141b23", stroke: C.line, opacity: 0 }, g);
        var dd = "", xx;
        for (xx = 0; xx <= w - 24; xx += 3)
          dd += (xx === 0 ? "M" : "L") + (x0 + 12 + xx) + " " + (y0 + 48 - waveY(xx * 3.4) * 22).toFixed(1);
        var wp = S("path", { d: dd, fill: "none", stroke: C.teal, "stroke-width": 1.4, opacity: 0 }, g);
        var lb = TX(g, x0 + w / 2, y0 + 82, names[i], {
          "font-size": 16, "text-anchor": "middle", fill: i === 0 ? C.orange : C.ink,
          "font-family": "monospace", opacity: 0
        });
        segs.push([box, wp, lb]);
      }
      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "chunk length" },
        { x: 480, c: C.orange, label: "preface token" },
        { x: 780, c: C.teal, label: "alignment memory" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), k;
          for (k = 0; k < 3; k++) {
            var on = clamp(e * 3.4 - k, 0, 1);
            segs[k][0].setAttribute("opacity", on);
            segs[k][1].setAttribute("opacity", on);
            segs[k][2].setAttribute("opacity", on);
          }
          ctr.set(["15 s", "⟨∗⟩", "O(L)"]);
        }
      };
    });

  /* ============ scene 3 — score and filter with Eq. (1) ============ */
  step("Score = aligned − greedy log-prob; samples below −0.2 are thrown away.",
    "Eq. (1): keep a sample only if its forced alignment is not much worse than the model's own decoding",
    function (g) {
      var x0 = 120, x1 = 880, y = 250;
      /* axis: score from -1.0 (left) to 0 (right) */
      S("line", { x1: x0, y1: y, x2: x1, y2: y, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, x0, y + 30, "score −1", { "font-size": 15, fill: C.dim });
      TX(g, x1, y + 30, "score 0", { "font-size": 15, fill: C.dim, "text-anchor": "end" });
      var thrX = x0 + 0.8 * (x1 - x0); /* −0.2 on the −1..0 axis */
      S("line", { x1: thrX, y1: y - 90, x2: thrX, y2: y + 10, stroke: C.teal, "stroke-width": 2, "stroke-dasharray": "5 4" }, g);
      TX(g, thrX + 8, y - 96, "keep ≥ −0.2", { "font-size": 16, fill: C.teal });
      var r = mulberry32(77), dots = [], i;
      for (i = 0; i < 26; i++) {
        var sc = -1 + r(); /* uniform in [-1, 0] */
        var dx = x0 + (sc + 1) * (x1 - x0);
        var cy0 = y - 24 - r() * 60;
        dots.push({
          el: S("circle", { cx: dx, cy: cy0, r: 7, fill: sc < -0.2 ? C.red : C.teal }, g),
          bad: sc < -0.2, cy0: cy0
        });
      }
      TX(g, x0, 372, "red dots: forced alignment disagrees with the model → dropped (1.7% of samples; 1,626 − 1,239 = 387 recordings)",
        { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "keep threshold" },
        { x: 480, c: C.red, label: "samples dropped" },
        { x: 780, c: C.orange, label: "recordings dropped" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (i = 0; i < dots.length; i++) {
            var dd = dots[i];
            var fall = dd.bad ? clamp(e * 1.6 - 0.4, 0, 1) : 0;
            dd.el.setAttribute("opacity", 1 - 0.75 * fall);
            if (dd.bad) dd.el.setAttribute("cy", dd.cy0 + fall * 28);
          }
          ctr.set(["−0.2", "1.7%", "387"]);
        }
      };
    });

  /* ============ scene 4 — pre-training: six corpora, one sampler ============ */
  step("Pre-train wav2vec 2.0 on 491K unlabeled hours; β = 0.5 lifts the rare languages.",
    "sampling p(l) ∝ (n_l / N)^β with β_L = β_D = 0.5 — no transcriptions needed, so MMS-unlab joins for free",
    function (g) {
      var rows = [
        { name: "VoxPopuli (23 langs)", h: 371, c: C.blue },
        { name: "MMS-lab-U (1,362 langs)", h: 55, c: C.teal },
        { name: "MLS (8 langs)", h: 50, c: C.blue },
        { name: "CommonVoice v9 (89 langs)", h: 8.8, c: C.teal },
        { name: "VoxLingua-107", h: 5.3, c: C.blue },
        { name: "BABEL (17 langs)", h: 1, c: C.teal }
      ];
      var x0 = 330, maxW = 560, y = 130, bh = 30, pitch = 44, i;
      var bars = [];
      for (i = 0; i < rows.length; i++) {
        TX(g, x0 - 12, y + i * pitch + 20, rows[i].name, { "font-size": 15, fill: C.sub, "text-anchor": "end" });
        bars.push(S("rect", {
          x: x0, y: y + i * pitch, width: 0, height: bh, rx: 4, fill: rows[i].c
        }, g));
      }
      TX(g, x0, y + rows.length * pitch + 26, "hours per corpus (bar length ∝ hours)", { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "unlabeled hours" },
        { x: 480, c: C.orange, label: "languages in pre-training" },
        { x: 780, c: C.blue, label: "sampling exponent" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (i = 0; i < rows.length; i++) {
            var w = maxW * rows[i].h / 371 * clamp(e * 1.5 - i * 0.08, 0, 1);
            bars[i].setAttribute("width", Math.max(2, w));
          }
          ctr.set(["491K h", fmt(1406), "0.5"]);
        }
      };
    });

  /* ============ scene 5 — scaling breaks dense heads; LSAH saves them ============ */
  step("Going 61 → 1,107 languages costs a dense head +5.1 CER; LSAH adapters pay only +0.4.",
    "LSAH: per-language adapter (LayerNorm → 16-dim → ReLU → up) + own output head, 2M params ≈ 2% each",
    function (g) {
      var xs = [61, 128, 256, 512, 1107], X = [], i;
      for (i = 0; i < xs.length; i++) X.push(140 + i * 170);
      var yD = 320, yL = 320;
      var pD = "M" + X.map(function (x, k) { return x + " " + (yD - k * 35); }).join(" L");
      var pL = "M" + X.map(function (x, k) { return x + " " + (yL - k * 7); }).join(" L");
      var dPath = S("path", { d: pD, fill: "none", stroke: C.red, "stroke-width": 3 }, g);
      var lPath = S("path", { d: pL, fill: "none", stroke: C.teal, "stroke-width": 3 }, g);
      for (i = 0; i < xs.length; i++) {
        TX(g, X[i], 372, fmt(xs[i]), { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
        S("circle", { cx: X[i], cy: yD - i * 35, r: 5, fill: C.red }, g);
        S("circle", { cx: X[i], cy: yL - i * 7, r: 5, fill: C.teal }, g);
      }
      TX(g, 480, 400, "languages supported by the model", { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      var labD = TX(g, X[4] - 8, yD - 4 * 35 - 14, "dense +5.1 CER", { "font-size": 17, fill: C.red, "text-anchor": "end" });
      var labL = TX(g, X[4] - 8, yL - 4 * 7 + 26, "LSAH +0.4 CER", { "font-size": 17, fill: C.teal, "text-anchor": "end" });
      var ctr = makeCounters(g, [
        { x: 180, c: C.red, label: "dense cost at 1,107 langs" },
        { x: 480, c: C.teal, label: "LSAH cost at 1,107 langs" },
        { x: 780, c: C.orange, label: "extra params per language" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), k;
          for (k = 0; k < 2; k++) {
            var p = k === 0 ? dPath : lPath, L = p.getTotalLength();
            p.setAttribute("stroke-dasharray", L);
            p.setAttribute("stroke-dashoffset", L * (1 - e));
          }
          labD.setAttribute("opacity", clamp(e * 1.4 - 0.5, 0, 1));
          labL.setAttribute("opacity", clamp(e * 1.4 - 0.5, 0, 1));
          ctr.set(["+5.1", "+0.4", "2M"]);
        }
      };
    });

  /* ============ scene 6 — headline: half of Whisper, 15x less data ============ */
  step("FLEURS-54 test WER: MMS (LSAH) 18.7 vs Whisper large-v2 44.3 — on 15x less labeled data.",
    "44.7K labeled hours beat 680K; MMS wins on 31 of the 54 shared languages",
    function (g) {
      var base = 344, maxH = 190, bw = 150;
      var bW = S("rect", { x: 250, y: base, width: bw, height: 0, rx: 6, fill: C.red }, g);
      var bM = S("rect", { x: 560, y: base, width: bw, height: 0, rx: 6, fill: C.teal }, g);
      S("line", { x1: 140, y1: base, x2: 820, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
      var vW = TX(g, 250 + bw / 2, 0, "44.3", { "font-size": 34, "font-weight": 800, fill: C.red, "text-anchor": "middle" });
      var vM = TX(g, 560 + bw / 2, 0, "18.7", { "font-size": 34, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      TX(g, 250 + bw / 2, base + 30, "Whisper large-v2", { "font-size": 17, fill: C.ink, "text-anchor": "middle" });
      TX(g, 560 + bw / 2, base + 30, "MMS (LSAH)", { "font-size": 17, fill: C.ink, "text-anchor": "middle" });
      TX(g, 250 + bw / 2, base + 54, "99 languages · 680K h", { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      TX(g, 560 + bw / 2, base + 54, "1,107 languages · 45K h", { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "MMS WER (FLEURS-54)" },
        { x: 480, c: C.red, label: "Whisper WER" },
        { x: 780, c: C.orange, label: "languages MMS wins" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          var hW = maxH * 44.3 / 44.3 * e, hM = maxH * 18.7 / 44.3 * e;
          bW.setAttribute("height", hW); bW.setAttribute("y", base - hW);
          bM.setAttribute("height", hM); bM.setAttribute("y", base - hM);
          vW.setAttribute("y", base - hW - 12);
          vM.setAttribute("y", base - hM - 12);
          ctr.set(["18.7", "44.3", "31 / 54"]);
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
    TX(svg, 40, 54, "MMS: speech technology for 1,000+ languages", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Forced alignment makes the data; wav2vec 2.0 pre-training + per-language adapters make it scale.",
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