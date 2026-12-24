/* Attention-Based Models for Speech Recognition (NeurIPS 2015) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/attention-speech-neurips2015.js"></script>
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

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#c084fc"
  };

  /* ---------- shared pieces ---------- */
  function frameRow(parent, y, n, size, pitch, x0, fill) {
    var out = [], i;
    for (i = 0; i < n; i++)
      out.push(S("rect", { x: x0 + i * pitch, y: y, width: size, height: size, rx: 3, fill: fill || C.teal }, parent));
    return out;
  }
  function barsChart(parent, x0, base, vals, colors, pitch, bw, hMax) {
    /* returns bar elements; heights are set by callers via setH */
    var els = [], i;
    for (i = 0; i < vals.length; i++)
      els.push(S("rect", {
        x: x0 + i * pitch, y: base, width: bw, height: 0, rx: 2,
        fill: colors[i]
      }, parent));
    return {
      els: els,
      setH: function (t) {
        for (var j = 0; j < vals.length; j++) {
          var h = Math.max(2, vals[j] * hMax * t);
          els[j].setAttribute("height", h);
          els[j].setAttribute("y", base - h);
        }
      }
    };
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
  function waveY(x) {
    var u = x / 880;
    var env = 0.35 + 0.65 * Math.pow(Math.max(0, Math.sin(Math.PI * u)), 0.7);
    var v = Math.sin(u * 47) * 0.55 + Math.sin(u * 111 + 1.3) * 0.3 +
            Math.sin(u * 233 + 4.1) * 0.25 + Math.sin(u * 29 + 0.7) * 0.35;
    return v * env;
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ============ scene 1 — audio → 123-dim feature frames ============ */
  step("Speech becomes frames: every 20 ms window → 123 numbers.",
    "40 mel filterbank features + energy + first & second differences = 123 per frame (paper Sec. 4)",
    function (g) {
      S("line", { x1: 40, y1: 190, x2: 920, y2: 190, stroke: C.line, "stroke-width": 1 }, g);
      var d = "", x;
      for (x = 0; x <= 880; x += 2)
        d += (x === 0 ? "M" : "L") + (40 + x) + " " + (150 - waveY(x) * 40).toFixed(1);
      var path = S("path", { d: d, fill: "none", stroke: C.teal, "stroke-width": 2, "stroke-linejoin": "round" }, g);
      /* highlight one 20 ms window */
      var win = S("rect", { x: 240, y: 96, width: 16, height: 108, fill: C.orange, opacity: 0.18 }, g);
      var winTx = TX(g, 248, 84, "one ≈20 ms window", { "font-size": 15, fill: C.orange, "text-anchor": "middle", opacity: 0 });
      S("path", { d: "M240 210 L240 236 L920 236", stroke: C.dim, fill: "none", "stroke-width": 1, opacity: 0.7 }, g);
      TX(g, 480, 262, "sliding window over the whole utterance (one window per frame)", { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      var rects = frameRow(g, 300, 40, 13, 22, 40);
      TX(g, 40, 348, "frames h₁ … h_L — TIMIT utterances have hundreds of them (40 shown)", { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "window length" },
        { x: 480, c: C.teal, label: "features per frame" },
        { x: 780, c: C.blue, label: "mel bands" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          path.setAttribute("opacity", 0.35 + 0.65 * e);
          win.setAttribute("opacity", 0.18 * clamp(e * 3, 0, 1));
          winTx.setAttribute("opacity", clamp(e * 3 - 1, 0, 1));
          for (var i = 0; i < rects.length; i++)
            rects[i].setAttribute("opacity", clamp(e * 44 - i, 0, 1));
          ctr.set(["≈20 ms", fmt(123), fmt(40)]);
        }
      };
    });

  /* ============ scene 2 — bidirectional encoder adds context ============ */
  step("A 3-layer BiRNN (256 GRUs each way) gives every frame its context.",
    "encoder: 3 bidirectional layers × 256 GRU units → 512-dim h_j per frame (paper Sec. 4.2)",
    function (g) {
      TX(g, 120, 130, "frames", { "font-size": 16, fill: C.dim, "text-anchor": "middle" });
      var frames = frameRow(g, 150, 10, 15, 24, 40);
      /* encoder box */
      S("rect", { x: 320, y: 108, width: 320, height: 100, rx: 10, fill: "#1a222c", stroke: C.line }, g);
      TX(g, 480, 146, "3-layer BiRNN encoder", { "font-size": 18, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 480, 174, "256 GRU units ← left  ·  right → 256 GRU", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      S("path", { d: "M356 196 L604 196", stroke: C.blue, "stroke-width": 2, "marker-end": "none", opacity: 0.8 }, g);
      S("path", { d: "M604 196 L356 196", stroke: C.blue, "stroke-width": 2, opacity: 0.8 }, g);
      S("path", { d: "M286 158 L312 158 M304 151 L314 158 L304 165", stroke: C.sub, fill: "none", "stroke-width": 1.5 }, g);
      /* output h vectors */
      TX(g, 800, 130, "context vectors h", { "font-size": 16, fill: C.dim, "text-anchor": "middle" });
      var hs = [], i;
      for (i = 0; i < 10; i++) {
        hs.push(S("rect", { x: 660 + i * 27, y: 148, width: 21, height: 21, rx: 4, fill: C.purple, opacity: 0 }, g));
        S("path", { d: "M648 158 L654 158", stroke: C.sub, "stroke-width": 1.5, opacity: 0 }, g);
      }
      S("path", { d: "M648 158 L700 158 M692 151 L702 158 L692 165", stroke: C.sub, fill: "none", "stroke-width": 1.5, opacity: 0 }, g);
      /* context explanation */
      TX(g, 480, 268, "each h_j knows its neighbours — context helps, but capacity is limited:", { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
      TX(g, 480, 296, "two identical sounds far apart still look alike to content-only attention.", { "font-size": 16, fill: C.red, "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "encoder layers" },
        { x: 480, c: C.teal, label: "GRU units / direction" },
        { x: 780, c: C.purple, label: "h dimension" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < hs.length; i++)
            hs[i].setAttribute("opacity", clamp(e * 14 - i, 0, 1));
          ctr.set([fmt(3), fmt(256), fmt(512)]);
        }
      };
    });

  /* ============ scene 3 — content-only attention gets confused ============ */
  step("The repeated sound \"k…k\": identical content → identical scores → confusion.",
    "content-only attention: 18.7% test PER, collapses on repeated utterances (Sec. 5)",
    function (g) {
      /* two identical frame regions */
      TX(g, 40, 126, "two copies of the same sound, at different positions:", { "font-size": 16, fill: C.sub });
      var rects = frameRow(g, 140, 44, 12, 20, 40, "#3d4956");
      var i;
      for (i = 6; i < 12; i++) rects[i].setAttribute("fill", C.orange);
      for (i = 30; i < 36; i++) rects[i].setAttribute("fill", C.orange);
      TX(g, 40 + 9 * 20, 186, "sound A", { "font-size": 14, fill: C.orange, "text-anchor": "middle" });
      TX(g, 40 + 33 * 20, 186, "sound A again", { "font-size": 14, fill: C.orange, "text-anchor": "middle" });
      /* score chart with two equal peaks */
      S("line", { x1: 120, y1: 380, x2: 880, y2: 380, stroke: C.line, "stroke-width": 1 }, g);
      TX(g, 60, 384, "score", { "font-size": 14, fill: C.dim, "text-anchor": "end" });
      var vals = [], colors = [], n = 44;
      for (i = 0; i < n; i++) {
        var v = 0.08 + 0.04 * Math.sin(i * 1.7);
        if (i >= 6 && i < 12) v = 0.85;
        if (i >= 30 && i < 36) v = 0.85;
        vals.push(v);
        colors.push((i >= 6 && i < 12) || (i >= 30 && i < 36) ? C.orange : "#3d4956");
      }
      var chart = barsChart(g, 120, 380, vals, colors, 17, 12, 170);
      var lab1 = TX(g, 120 + 9 * 17, 196, "0.85", { "font-size": 15, fill: C.orange, "text-anchor": "middle", opacity: 0 });
      var lab2 = TX(g, 120 + 33 * 17, 196, "0.85", { "font-size": 15, fill: C.orange, "text-anchor": "middle", opacity: 0 });
      var verdict = TX(g, 500, 232, "same score, no way to tell which copy is next → decoder drifts (Fig. 8: aligns ~50 phones, then fails)",
        { "font-size": 16, fill: C.red, "text-anchor": "middle", opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.red, label: "baseline test PER" },
        { x: 480, c: C.orange, label: "equal peaks" },
        { x: 780, c: C.blue, label: "position information used" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          chart.setH(clamp(e * 1.6, 0, 1));
          lab1.setAttribute("opacity", clamp(e * 2 - 0.8, 0, 1));
          lab2.setAttribute("opacity", clamp(e * 2 - 1, 0, 1));
          verdict.setAttribute("opacity", clamp(e * 2 - 1.2, 0, 1));
          ctr.set(["18.7%", fmt(2), "none"]);
        }
      };
    });

  /* ============ scene 4 — convolutional location features ============ */
  step("The fix: convolve the previous alignment → a smooth 'you were here' bump.",
    "f_i = F ∗ α_{i−1}: k = 10 filters, r = 201 taps (paper Eq. 8); kernel drawn here is a 3-tap toy",
    function (g) {
      var P = 34, bw = 26, x0 = 150;
      TX(g, 40, 130, "previous alignment α (one spike)", { "font-size": 15, fill: C.dim });
      var prev = barsChart(g, x0, 210, [0, 0, 1, 0, 0, 0, 0, 0, 0, 0], ["#3d4956", "#3d4956", C.teal, "#3d4956", "#3d4956", "#3d4956", "#3d4956", "#3d4956", "#3d4956", "#3d4956"], P, bw, 60);
      prev.setH(1);
      /* kernel */
      TX(g, 40, 286, "kernel (toy 3 taps)", { "font-size": 15, fill: C.dim });
      var kern = barsChart(g, x0 + 3 * P, 330, [0.25, 0.5, 0.25], [C.orange, C.orange, C.orange], P, bw, 60);
      kern.setH(1);
      /* output bump */
      TX(g, 40, 400, "location feature f: a bump around the old focus", { "font-size": 15, fill: C.dim });
      var out = barsChart(g, x0, 430, [0, 0, 0.25, 0.5, 0.25, 0, 0, 0, 0, 0], ["#3d4956", "#3d4956", C.blue, C.blue, C.blue, "#3d4956", "#3d4956", "#3d4956", "#3d4956", "#3d4956"], P, bw, 56);
      /* the kernel sliding */
      var kEl = S("rect", { x: x0, y: 262, width: 3 * P - 8, height: 74, rx: 6, fill: C.orange, opacity: 0 }, g);
      var ctr = makeCounters(g, [
        { x: 640, c: C.orange, label: "filters k" },
        { x: 790, c: C.blue, label: "taps r" },
        { x: 875, c: C.teal, label: "spike position" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          /* kernel slides from left to the spike at index 2 */
          var slide = clamp(e * 1.4, 0, 1);
          var kx = lerp(x0, x0 + 2 * P - (P - 3 * P + 8) / 2, slide);
          kEl.setAttribute("x", kx);
          kEl.setAttribute("opacity", 0.14 * (e > 0.02 ? 1 : 0));
          out.setH(clamp((e - 0.55) / 0.4, 0, 1));
          ctr.set([fmt(10), fmt(201), String(Math.round(lerp(0, 2, slide)))]);
        }
      };
    });

  /* ============ scene 5 — smooth focus: sigmoid vs softmax ============ */
  step("Smooth focus: sigmoid spreads the weight, so the glimpse reads several frames.",
    "a_ij = σ(e) / Σσ(e) (Eq. in Sec. 2.3) — toy scores e = [2.0, 1.0, 0.5, 0, …] shown; real runs score all L frames",
    function (g) {
      var vals = [2.0, 1.0, 0.5, 0.0, 0.0, 0.0];
      var sm = [0.501, 0.184, 0.112, 0.068, 0.068, 0.068];
      var sg = [0.236, 0.196, 0.167, 0.134, 0.134, 0.134];
      var P = 30, bw = 22;
      function panel(x0, title, data, color, topTxt) {
        TX(g, x0 + 3 * P, 128, title, { "font-size": 17, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
        S("line", { x1: x0 - 10, y1: 330, x2: x0 + 6 * P + 6, y2: 330, stroke: C.line, "stroke-width": 1 }, g);
        var ch = barsChart(g, x0, 330, data, data.map(function (_, i) { return i === 0 ? color : "#3d4956"; }), P, bw, 180);
        var lab = TX(g, x0 + 0.5 * bw, 330 - data[0] * 180 - 10, topTxt, { "font-size": 15, fill: color, "text-anchor": "middle", opacity: 0 });
        return { ch: ch, lab: lab };
      }
      var left = panel(90, "softmax · sharp", sm, C.red, "50%");
      var right = panel(540, "sigmoid · smooth", sg, C.teal, "24%");
      /* score labels */
      var i;
      for (i = 0; i < vals.length; i++) {
        TX(g, 90 + i * P + bw / 2, 352, String(vals[i].toFixed(1)), { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
        TX(g, 540 + i * P + bw / 2, 352, String(vals[i].toFixed(1)), { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      }
      TX(g, 305, 352, "e", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      TX(g, 755, 352, "e", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      TX(g, 480, 240, "(toy numbers)", { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      var msg = TX(g, 480, 400, "glimpse g = Σ a·h — smooth focus mixes several good frames instead of one", { "font-size": 16, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.red, label: "top-frame weight · softmax" },
        { x: 480, c: C.teal, label: "top-frame weight · smooth" },
        { x: 780, c: C.orange, label: "test PER with smoothing" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          left.ch.setH(clamp(e * 1.5, 0, 1));
          right.ch.setH(clamp(e * 1.5 - 0.2, 0, 1));
          left.lab.setAttribute("opacity", clamp(e * 2 - 1, 0, 1));
          right.lab.setAttribute("opacity", clamp(e * 2 - 1.2, 0, 1));
          msg.setAttribute("opacity", clamp(e * 2 - 1.3, 0, 1));
          ctr.set(["50%", "24%", "17.6%"]);
        }
      };
    });

  /* ============ scene 6 — headline result ============ */
  step("Result: 17.6% phoneme error on TIMIT test — competitive, with no HMM or lexicon.",
    "TIMIT test PER (39 phones): 18.7 baseline · 18.0 +conv · 17.6 +smooth · 17.7 RNN-T · 16.7 HMM",
    function (g) {
      var models = ["baseline attn", "+conv features", "+smooth focus", "RNN Transducer", "HMM hybrid"];
      var vals = [18.7, 18.0, 17.6, 17.7, 16.7];
      var colors = ["#3d4956", C.blue, C.teal, "#3d4956", "#3d4956"];
      var P = 160, bw = 84, x0 = 110, base = 370;
      S("line", { x1: 80, y1: base, x2: 900, y2: base, stroke: C.line, "stroke-width": 1 }, g);
      TX(g, 60, base + 4, "PER %", { "font-size": 14, fill: C.dim, "text-anchor": "end" });
      var els = [], i;
      for (i = 0; i < vals.length; i++)
        els.push(S("rect", { x: x0 + i * P, y: base, width: bw, height: 0, rx: 4, fill: colors[i] }, g));
      var nums = [], labs = [];
      for (i = 0; i < vals.length; i++) {
        nums.push(TX(g, x0 + i * P + bw / 2, base - vals[i] * 8 - 10, vals[i].toFixed(1) + "%", { "font-size": 19, "font-weight": 800, fill: i === 2 ? C.teal : C.sub, "text-anchor": "middle", opacity: 0 }));
        labs.push(TX(g, x0 + i * P + bw / 2, base + 30, models[i], { "font-size": 14, fill: C.dim, "text-anchor": "middle" }));
      }
      var rob = TX(g, 480, 130, "and at 10× longer utterances: location-aware stays below 20% PER", { "font-size": 17, fill: C.orange, "text-anchor": "middle", opacity: 0 });
      var rob2 = TX(g, 480, 160, "baseline collapses — memorized absolute positions do not scale (Sec. 5)", { "font-size": 15, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "best test PER here" },
        { x: 480, c: C.blue, label: "vs baseline 18.7%" },
        { x: 780, c: C.orange, label: "10× length" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (var j = 0; j < vals.length; j++) {
            var h = vals[j] * 8 * clamp(e * 1.6 - j * 0.12, 0, 1);
            els[j].setAttribute("height", h);
            els[j].setAttribute("y", base - h);
            nums[j].setAttribute("opacity", clamp(e * 1.6 - j * 0.12 - 0.5, 0, 1));
          }
          rob.setAttribute("opacity", clamp(e * 1.6 - 1, 0, 1));
          rob2.setAttribute("opacity", clamp(e * 1.6 - 1.2, 0, 1));
          ctr.set(["17.6%", "−1.1 pts", "<20%"]);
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
    TX(svg, 40, 54, "How attention learned to read speech", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Spell phonemes by looking at frames — and remember where you looked last.",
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
