/* wavlm-jstsp2022 — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/wavlm-jstsp2022.js"></script>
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

  /* speech-like waveform: deterministic sum of sines + envelope (as in wav2vec2 anim) */
  function waveY(x) {
    var u = x / 880;
    var env = 0.35 + 0.65 * Math.pow(Math.max(0, Math.sin(Math.PI * u)), 0.7);
    var v = Math.sin(u * 47) * 0.55 + Math.sin(u * 111 + 1.3) * 0.3 +
            Math.sin(u * 233 + 4.1) * 0.25 + Math.sin(u * 29 + 0.7) * 0.35;
    return v * env;
  }
  /* secondary "speaker": different formant mix, own envelope */
  function wave2Y(x) {
    var u = x / 320;
    var env = 0.4 + 0.6 * Math.pow(Math.max(0, Math.sin(Math.PI * u)), 0.8);
    var v = Math.sin(u * 61 + 0.9) * 0.5 + Math.sin(u * 137 + 2.2) * 0.35 + Math.sin(u * 211 + 5.0) * 0.2;
    return v * env;
  }

  var NF = 24;                       /* toy frame count for the label rows */
  var MASKED = [10, 11, 12, 13];     /* the masked span */
  var CLUS = [C.teal, C.purple];     /* two k-means clusters */
  var ZROW = (function () {          /* run-length cluster labels */
    var r = mulberry32(90210), out = [], cur = -1, prev = -1, run = 0, i;
    for (i = 0; i < NF; i++) {
      if (run <= 0) {
        run = 2 + Math.floor(r() * 4);
        do { cur = Math.floor(r() * 2); } while (cur === prev);
        prev = cur;
      }
      out.push(cur); run--;
    }
    return out;
  })();
  function isMasked(i) { return MASKED.indexOf(i) >= 0; }

  function framesRow(parent, y, size, pitch, x0) {
    var out = [], i, x;
    for (i = 0; i < NF; i++) {
      x = x0 + i * pitch;
      out.push(S("rect", { x: x, y: y, width: size, height: size, rx: 3, fill: CLUS[ZROW[i]] }, parent));
    }
    return out;
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ============ scene 1 — the clean primary utterance ============ */
  step("Scene 1: one clean utterance — the primary speaker.",
    "Clean audiobook-style speech: the answer key for the whole game is written from this audio",
    function (g) {
      S("line", { x1: 40, y1: 240, x2: 920, y2: 240, stroke: C.line, "stroke-width": 1 }, g);
      var d = "", x;
      for (x = 0; x <= 880; x += 2) d += (x === 0 ? "M" : "L") + (40 + x) + " " + (240 - waveY(x) * 95).toFixed(1);
      var path = S("path", { d: d, fill: "none", stroke: C.teal, "stroke-width": 2, "stroke-linejoin": "round" }, g);
      var len = path.getTotalLength();
      path.setAttribute("stroke-dasharray", len);
      TX(g, 40, 130, "primary speaker (clean)", { fill: C.teal, "font-size": 17, "font-weight": 700 });
      TX(g, 40, 372, "0 s", { "font-size": 15, fill: C.dim });
      TX(g, 920, 372, "1 s", { "font-size": 15, fill: C.dim, "text-anchor": "end" });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "kHz sampling" },
        { x: 480, c: C.orange, label: "seconds drawn" },
        { x: 780, c: C.blue, label: "speakers so far" }
      ]);
      return {
        update: function (t) {
          path.setAttribute("stroke-dashoffset", len * (1 - ease(t)));
          ctr.set(["16", ease(t).toFixed(1) + " s", "1"]);
        }
      };
    });

  /* ============ scene 2 — mix interference, overlap < 50% ============ */
  step("Scene 2: mix in noise or a second speaker — overlap stays under 50%.",
    "Secondary scaled by scl = sqrt(E_pri / (10^(r/10) · E_sec)); with r = 5 dB and equal-energy parts, scl = 1.1247",
    function (g) {
      var XS = 560, XE = 880;   /* overlap region in drawing coords */
      S("rect", { x: 40 + XS, y: 120, width: XE - XS, height: 240, fill: C.orange, opacity: 0.07 }, g);
      TX(g, 40 + XS + 8, 140, "overlap 37% (< 50% cap)",
        { fill: C.orange, "font-size": 15 });
      var dp = "", d2 = "", dm = "", x;
      for (x = 0; x <= 880; x += 2) {
        var p = waveY(x);
        dp += (x === 0 ? "M" : "L") + (40 + x) + " " + (240 - p * 95).toFixed(1);
        if (x >= XS) {
          var s = 1.1247 * wave2Y(x - XS + 40);
          d2 += (d2 === "" ? "M" : "L") + (40 + x) + " " + (240 - s * 95).toFixed(1);
          dm += (dm === "" ? "M" : "L") + (40 + x) + " " + (240 - (p + s) * 95).toFixed(1);
        }
      }
      S("path", { d: dp, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
      var sec = S("path", { d: d2, fill: "none", stroke: C.orange, "stroke-width": 2, "stroke-dasharray": "5 4" }, g);
      var mix = S("path", { d: dm, fill: "none", stroke: C.red, "stroke-width": 2.5 }, g);
      legend(g, [
        { c: C.teal, label: "primary (clean)" },
        { c: C.orange, label: "secondary / noise" },
        { c: C.red, label: "mixed input" }
      ], 400);
      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "mixing ratio r (dB)" },
        { x: 480, c: C.red, label: "scale scl" },
        { x: 780, c: C.blue, label: "overlap cap" }
      ]);
      return {
        update: function (t) {
          sec.setAttribute("opacity", ease(clamp(t * 2, 0, 1)));
          mix.setAttribute("opacity", ease(clamp(t * 2 - 1, 0, 1)));
          ctr.set([(5 * ease(clamp(t * 2, 0, 1))).toFixed(1), (1.1247 * ease(clamp(t * 2 - 1, 0, 1))).toFixed(4), "50%"]);
        }
      };
    });

  /* ============ scene 3 — answer key from the CLEAN speech ============ */
  step("Scene 3: the answer key — k-means labels of the CLEAN speech.",
    "k-means on a previous HuBERT iteration's features gives pseudo-labels z; two toy clusters shown",
    function (g) {
      var d = "", x;
      for (x = 0; x <= 880; x += 4) d += (x === 0 ? "M" : "L") + (40 + x) + " " + (170 - waveY(x) * 30).toFixed(1);
      S("path", { d: d, fill: "none", stroke: C.teal, "stroke-width": 1.5, opacity: 0.8 }, g);
      TX(g, 40, 130, "clean speech → previous-iteration features → k-means", { "font-size": 16 });
      var rects = framesRow(g, 230, 26, 36, 44);
      TX(g, 44, 300, "z (pseudo-labels, one per frame)", { "font-size": 15, fill: C.dim });
      legend(g, [
        { c: C.teal, label: "cluster 1" },
        { c: C.purple, label: "cluster 2" }
      ], 350);
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "frames labelled" },
        { x: 480, c: C.purple, label: "clusters" },
        { x: 780, c: C.blue, label: "labels need no transcript" }
      ]);
      return {
        update: function (t) {
          var upto = Math.floor(ease(t) * NF);
          for (var i = 0; i < NF; i++) rects[i].setAttribute("opacity", i < upto ? 1 : 0.12);
          ctr.set([String(upto), "2", "true"]);
        }
      };
    });
  /* ============ scene 4 — mask a span of the MIXED input ============ */
  step("Scene 4: mask a span of frames in the MIXED input.",
    "The model never sees these frames; the overlap cap guarantees the primary speaker still dominates the rest",
    function (g) {
      var d = "", x;
      for (x = 0; x <= 880; x += 4) {
        var p = waveY(x);
        if (x >= 560) p += 1.1247 * wave2Y(x - 560 + 40);
        d += (x === 0 ? "M" : "L") + (40 + x) + " " + (170 - p * 30).toFixed(1);
      }
      S("path", { d: d, fill: "none", stroke: C.red, "stroke-width": 1.5, opacity: 0.7 }, g);
      TX(g, 40, 130, "mixed input → CNN features → frames", { "font-size": 16, fill: C.sub });
      var rects = framesRow(g, 230, 26, 36, 44);
      var tags = [];
      for (var i = 0; i < NF; i++) tags.push(TX(g, 44 + i * 36 + 13, 282, "", { "font-size": 13, fill: C.red, "text-anchor": "middle" }));
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "visible frames" },
        { x: 480, c: C.red, label: "masked frames [M]" },
        { x: 780, c: C.blue, label: "overlap cap" }
      ]);
      return {
        update: function (t) {
          var upto = Math.floor(ease(t) * MASKED.length);
          for (var i = 0; i < NF; i++) {
            var m = isMasked(i), k = MASKED.indexOf(i);
            var on = m && k < upto;
            rects[i].setAttribute("fill", on ? C.red : CLUS[ZROW[i]]);
            rects[i].setAttribute("opacity", m && !on ? 0.25 : 1);
            tags[i].textContent = on ? "[M]" : "";
          }
          ctr.set([String(NF - upto), String(upto), "50%"]);
        }
      };
    });

  /* ============ scene 5 — predict the clean labels through the noise ============ */
  step("Scene 5: predict the CLEAN labels at [M] from the surrounding context.",
    "Cross-entropy is scored only on masked frames; guessing 2 clusters blind would score 0.5^4 = 6.25%",
    function (g) {
      var rects = framesRow(g, 230, 26, 36, 44);
      for (var i = 0; i < NF; i++) if (isMasked(i)) { rects[i].setAttribute("fill", C.red); }
      var arrows = [];
      for (var k = 0; k < MASKED.length; k++) {
        var i = MASKED[k];
        var x1 = 44 + (i - 3) * 36 + 13, x2 = 44 + (i + 3) * 36 + 13;
        arrows.push(S("path", {
          d: "M" + x1 + " 222 Q" + (44 + i * 36 + 13) + " 180 " + (44 + i * 36 + 13) + " 224",
          fill: "none", stroke: C.blue, "stroke-width": 1.6, "stroke-dasharray": "4 3"
        }, g));
        arrows.push(S("path", {
          d: "M" + x2 + " 222 Q" + (44 + i * 36 + 13) + " 180 " + (44 + i * 36 + 13) + " 224",
          fill: "none", stroke: C.blue, "stroke-width": 1.6, "stroke-dasharray": "4 3"
        }, g));
      }
      TX(g, 40, 150, "Transformer with gated relative position bias reads left + right context",
        { "font-size": 16, fill: C.blue });
      TX(g, 40, 320, "loss = cross-entropy at masked frames only, against the CLEAN labels z",
        { "font-size": 15, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 180, c: C.red, label: "masked frames" },
        { x: 480, c: C.blue, label: "blind-guess score" },
        { x: 780, c: C.teal, label: "labels recovered" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), n = Math.floor(e * MASKED.length);
          for (var k = 0; k < MASKED.length; k++) {
            var i = MASKED[k];
            rects[i].setAttribute("fill", k < n ? CLUS[ZROW[i]] : C.red);
            rects[i].setAttribute("opacity", k < n ? 1 : 0.55);
          }
          for (var a = 0; a < arrows.length; a++) arrows[a].setAttribute("opacity", clamp(e * 2, 0, 1));
          ctr.set([String(MASKED.length), (6.25).toFixed(2) + "%", n + " / " + MASKED.length]);
        }
      };
    });

  /* ============ scene 6 — headline: one model, full stack ============ */
  step("Scene 6: one pretrained checkpoint, reused across the speech stack.",
    "SUPERB 74.6 (frozen) · Vox1-O EER 0.617% · CALLHOME DER 10.35% · 960 h WER 1.8/3.2 (fine-tuned)",
    function (g) {
      TX(g, 40, 140, "WavLM LARGE — frozen features unless noted", { "font-size": 20, "font-weight": 800, fill: C.ink });
      var cards = [
        { x: 60,  c: C.teal,   v: 74.6,  suf: "",     lab: "SUPERB Overall (vs 72.2)" },
        { x: 290, c: C.blue,   v: 0.383, suf: "%",    lab: "VoxCeleb1-O EER (lower)" },
        { x: 520, c: C.orange, v: 10.35, suf: "%",    lab: "CALLHOME DER (lower)" },
        { x: 750, c: C.purple, v: 1.8,   suf: "/3.2", lab: "LibriSpeech 960 h WER" }
      ];
      var bigs = [];
      for (var i = 0; i < cards.length; i++) {
        var cd = cards[i];
        S("rect", { x: cd.x - 40, y: 180, width: 220, height: 150, rx: 12, fill: "#141b23", stroke: C.line }, g);
        bigs.push(TX(g, cd.x + 70, 265, "", { "font-size": 44, "font-weight": 800, fill: cd.c, "text-anchor": "middle" }));
        TX(g, cd.x + 70, 300, cd.lab, { "font-size": 14, "text-anchor": "middle", fill: C.dim });
      }
      TX(g, 40, 380, "Denoising as pre-training buys speaker skills for free: ASR stays at parity while",
        { "font-size": 16, fill: C.sub });
      TX(g, 40, 404, "verification, diarization and separation all improve.",
        { "font-size": 16, fill: C.sub });
      return {
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < cards.length; i++) {
            var cd = cards[i];
            bigs[i].textContent = (cd.v * e).toFixed(cd.v < 10 ? (cd.v < 1 ? 3 : 2) : 1) + cd.suf;
          }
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
    TX(svg, 40, 54, "How WavLM learns to hear through noise", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Corrupt the input, keep the clean answer: one game that teaches content, speakers, denoising.",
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