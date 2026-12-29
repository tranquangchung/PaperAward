/* Text-to-speech pipeline — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/f-attention.js.
 * Usage: <script src="assets/anim/f-tts-pipeline.js"></script>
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
        "font-size": defs[i].fs || 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  var MONO = "ui-monospace,SFMono-Regular,Menlo,monospace";

  /* ---------- scene 1 — the frontend reads the text ---------- */
  step("Scene 1 — the frontend: normalize, then G2P turns letters into phones.",
    "Errors here mispronounce words — no downstream model can fix a wrong phone.",
    function (g) {
      var panelL = S("rect", { x: 70, y: 150, width: 250, height: 110, rx: 12, fill: "none", stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g);
      var labT = TX(g, 195, 180, "TEXT", { "font-size": 14, "font-family": MONO, fill: C.dim, "text-anchor": "middle", "letter-spacing": 3, opacity: 0 });
      var txt = TX(g, 195, 238, "Hi!", { "font-size": 40, "font-family": MONO, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var arw = S("line", { x1: 335, y1: 205, x2: 402, y2: 205, stroke: C.teal, "stroke-width": 3, opacity: 0 }, g);
      var arh = S("polygon", { points: "402,198 416,205 402,212", fill: C.teal, opacity: 0 }, g);
      var panelR = S("rect", { x: 420, y: 140, width: 470, height: 130, rx: 12, fill: "none", stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g);
      var frT = TX(g, 655, 172, "FRONTEND: normalize + G2P", { "font-size": 15, "font-family": MONO, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      var c1r = S("rect", { x: 470, y: 192, width: 90, height: 52, rx: 10, fill: "none", stroke: C.blue, "stroke-width": 2, opacity: 0 }, g);
      var c1t = TX(g, 515, 226, "/h/", { "font-size": 22, "font-family": MONO, "font-weight": 700, fill: C.blue, "text-anchor": "middle", opacity: 0 });
      var c2r = S("rect", { x: 580, y: 192, width: 90, height: 52, rx: 10, fill: "none", stroke: C.orange, "stroke-width": 2, opacity: 0 }, g);
      var c2t = TX(g, 625, 226, "/aɪ/", { "font-size": 22, "font-family": MONO, "font-weight": 700, fill: C.orange, "text-anchor": "middle", opacity: 0 });
      var pro = TX(g, 655, 300, "1 syllable · stress on /aɪ/ · pitch rises", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var els = [panelL, labT, txt, arw, arh, panelR, frT, c1r, c1t, c2r, c2t, pro];
      var counters = makeCounters(g, [
        { x: 180, c: C.blue, label: "phones after G2P", fs: 30 },
        { x: 480, c: C.teal, label: "syllables", fs: 30 },
        { x: 780, c: C.orange, label: "mel hop (ms)", fs: 30 }
      ]);
      return {
        update: function (t) {
          for (var i = 0; i < els.length; i++) {
            els[i].setAttribute("opacity", clamp((t - i * 0.05) * 6, 0, 1));
          }
          counters.set(["2", "1", "12.5"]);
        }
      };
    });

  /* ---------- scene 2 — the length regulator stretches phones ---------- */
  step("Scene 2 — the length regulator stretches each phone to its predicted duration.",
    "d = round(seconds × 80 fps): 0.12 s → 10 frames, 0.18 s → 14 frames.",
    function (g) {
      var chipH = TX(g, 260, 175, "/h/ · 0.12 s", { "font-size": 18, "font-family": MONO, "font-weight": 700, fill: C.blue, "text-anchor": "middle", opacity: 0 });
      var chipA = TX(g, 596, 175, "/aɪ/ · 0.18 s", { "font-size": 18, "font-family": MONO, "font-weight": 700, fill: C.orange, "text-anchor": "middle", opacity: 0 });
      var cells = [], i;
      for (i = 0; i < 24; i++) {
        cells.push(S("rect", {
          x: 120 + i * 28, y: 208, width: 24, height: 42, rx: 4,
          fill: i < 10 ? C.blue : C.orange, opacity: 0
        }, g));
      }
      var tick = S("line", { x1: 400, y1: 198, x2: 400, y2: 262, stroke: C.ink, "stroke-width": 1.5, "stroke-dasharray": "4 3", opacity: 0 }, g);
      var tickL = TX(g, 400, 288, "frame 10: /aɪ/ starts", { "font-size": 13, "font-family": MONO, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var formula = TX(g, 480, 336, "mel[t] = z[i] for the phone i whose cumulative duration covers t", { "font-size": 15, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var els = [chipH, chipA, tick, tickL, formula];
      var counters = makeCounters(g, [
        { x: 180, c: C.blue, label: "frames for /h/", fs: 30 },
        { x: 480, c: C.orange, label: "frames for /aɪ/", fs: 30 },
        { x: 780, c: C.teal, label: "mel frames total", fs: 30 }
      ]);
      return {
        update: function (t) {
          for (var i = 0; i < cells.length; i++) {
            cells[i].setAttribute("opacity", clamp((t - i * 0.028) * 6, 0, 0.85));
          }
          for (var j = 0; j < els.length; j++) {
            els[j].setAttribute("opacity", clamp((t - 0.08 - j * 0.09) * 6, 0, 1));
          }
          counters.set(["10", "14", "24"]);
        }
      };
    });

  /* ---------- scene 3 — the acoustic model paints the mel ---------- */
  step("Scene 3 — the acoustic model paints the log-mel spectrogram, 24 frames × 3 toy bands.",
    "Frame 0 belongs to /h/: loud low band (−0.97 dB), quiet highs (−13.01 dB).",
    function (g) {
      var hE = [0.80, 0.20, 0.05], aE = [0.10, 0.55, 0.70];
      var rowY = [150, 195, 240], rowH = 34, names = ["low", "mid", "high"];
      var labs = [], i, b, t2;
      for (b = 0; b < 3; b++) {
        labs.push(TX(g, 108, rowY[b] + 24, names[b], { "font-size": 14, "font-family": MONO, fill: C.dim, "text-anchor": "end", opacity: 0 }));
      }
      var cells = [], alphas = [];
      for (t2 = 0; t2 < 24; t2++) {
        for (b = 0; b < 3; b++) {
          var E = t2 < 10 ? hE[b] : aE[b];
          var db = 10 * Math.log10(E);
          var al = clamp((db + 14) / 14, 0.06, 1);
          alphas.push(al);
          cells.push(S("rect", {
            x: 120 + t2 * 28, y: rowY[b], width: 24, height: rowH, rx: 3,
            fill: C.teal, opacity: 0
          }, g));
        }
      }
      var hi = S("rect", { x: 117, y: 146, width: 30, height: 132, rx: 4, fill: "none", stroke: C.red, "stroke-width": 2, "stroke-dasharray": "5 4", opacity: 0 }, g);
      var f0 = TX(g, 120, 318, "frame 0 (from /h/):  (−0.97, −6.99, −13.01) dB", { "font-size": 14, "font-family": MONO, fill: C.red, opacity: 0 });
      var els = [labs[0], labs[1], labs[2], hi, f0];
      var counters = makeCounters(g, [
        { x: 180, c: C.teal, label: "mel frames", fs: 30 },
        { x: 480, c: C.blue, label: "bands (toy)", fs: 30 },
        { x: 780, c: C.orange, label: "seconds", fs: 30 }
      ]);
      return {
        update: function (t) {
          for (var i = 0; i < cells.length; i++) {
            var col = Math.floor(i / 3);
            cells[i].setAttribute("opacity", alphas[i] * clamp((t - 0.1 - col * 0.03) * 6, 0, 1));
          }
          for (var j = 0; j < els.length; j++) {
            els[j].setAttribute("opacity", clamp((t - 0.06 - j * 0.07) * 6, 0, 1));
          }
          counters.set(["24", "3", "0.30 s"]);
        }
      };
    });

  /* ---------- scene 4 — the vocoder inverts mel to waveform ---------- */
  step("Scene 4 — the vocoder inverts the spectrogram back to a waveform.",
    "24 frames × 12.5 ms = 0.30 s = 4800 samples at 16 kHz.",
    function (g) {
      var hE = [0.80, 0.20, 0.05], aE = [0.10, 0.55, 0.70];
      var mini = [], i, b, c;
      for (c = 0; c < 6; c++) {
        for (b = 0; b < 3; b++) {
          var E = c < 3 ? hE[b] : aE[b];
          var al = clamp((10 * Math.log10(E) + 14) / 14, 0.06, 1);
          mini.push(S("rect", {
            x: 80 + c * 18, y: 170 + b * 26, width: 14, height: 20, rx: 2,
            fill: C.teal, opacity: 0, "data-a": al
          }, g));
        }
      }
      var melLab = TX(g, 134, 272, "mel (24×3)", { "font-size": 13, "font-family": MONO, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var arw = S("line", { x1: 210, y1: 212, x2: 290, y2: 212, stroke: C.teal, "stroke-width": 3, opacity: 0 }, g);
      var arh = S("polygon", { points: "290,205 304,212 290,219", fill: C.teal, opacity: 0 }, g);
      var vocLab = TX(g, 257, 190, "vocoder", { "font-size": 14, "font-family": MONO, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      var ptsH = [], ptsA = [], x;
      for (x = 320; x <= 900; x += 4) {
        var y;
        if (x < 562) y = 250 + 12 * Math.sin(x * 0.9) * (0.6 + 0.4 * Math.sin(x * 0.53 + 1));
        else y = 250 + 26 * Math.sin(x * 0.22) * (0.75 + 0.25 * Math.sin(x * 0.11));
        (x < 562 ? ptsH : ptsA).push(x + "," + y.toFixed(1));
      }
      var wavH = S("polyline", { points: ptsH.join(" "), fill: "none", stroke: C.blue, "stroke-width": 2, opacity: 0 }, g);
      var wavA = S("polyline", { points: ptsA.join(" "), fill: "none", stroke: C.orange, "stroke-width": 2, opacity: 0 }, g);
      var rH = TX(g, 440, 192, "/h/", { "font-size": 16, "font-family": MONO, "font-weight": 700, fill: C.blue, "text-anchor": "middle", opacity: 0 });
      var rA = TX(g, 730, 192, "/aɪ/", { "font-size": 16, "font-family": MONO, "font-weight": 700, fill: C.orange, "text-anchor": "middle", opacity: 0 });
      var wavLab = TX(g, 610, 330, "waveform: 4800 samples @ 16 kHz = 0.30 s", { "font-size": 15, "font-family": MONO, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var els = mini.concat([melLab, arw, arh, vocLab, wavH, wavA, rH, rA, wavLab]);
      var counters = makeCounters(g, [
        { x: 180, c: C.teal, label: "samples", fs: 28 },
        { x: 480, c: C.blue, label: "sample rate", fs: 28 },
        { x: 780, c: C.orange, label: "duration", fs: 28 }
      ]);
      return {
        update: function (t) {
          for (var i = 0; i < els.length; i++) {
            var target = els[i].getAttribute("data-a") ? parseFloat(els[i].getAttribute("data-a")) : 1;
            els[i].setAttribute("opacity", target * clamp((t - i * 0.03) * 6, 0, 1));
          }
          counters.set(["4800", "16 kHz", "0.30 s"]);
        }
      };
    });

  /* ---------- timing + mount ---------- */
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "TTS pipeline: text → phones → mel → waveform", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "A frontend reads letters, durations stretch phones into mel frames, a vocoder inverts them into samples.", { "font-size": 17, fill: C.sub });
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