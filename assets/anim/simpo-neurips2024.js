/* SimPO: Simple Preference Optimization with a Reference-Free Reward (Meng, Xia & Chen — NeurIPS 2024) — 7 scenes.
   All numbers from arXiv 2405.14734 (Tables 1, 4, 5, Figures 1–5). */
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
  function lerp(a, b, t) { return t < a ? a : t > b ? b : a + (b - a) * t; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  var DUR = 2600, HOLD = 500;
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function heading(g, str) { TX(g, 480, 118, str, { fill: C.ink, "font-size": 17, "font-weight": "600", "text-anchor": "middle", "font-family": "system-ui, sans-serif" }); }

  /* horizontal bar with label above + value at end */
  function hbar(g, x, y, w, h, col, label, valueText) {
    var grp = S("g", null, g);
    TX(grp, x, y - 7, label, { "font-size": 15, fill: C.sub });
    S("rect", { x: x, y: y, width: w, height: h, rx: 5, fill: C.line }, grp);
    var fill = S("rect", { x: x, y: y, width: 0, height: h, rx: 5, fill: col }, grp);
    var val = TX(grp, x + w + 10, y + h - 6, valueText, { "font-size": 15, "font-weight": 700, fill: col });
    val.setAttribute("opacity", 0);
    return {
      set: function (frac, showVal) {
        fill.setAttribute("width", Math.max(0, w * frac));
        if (showVal) val.setAttribute("opacity", 1);
      }
    };
  }

  /* staggered bar animation: bars = [{bar, f}, ...] */
  function runBars(bars, t) {
    for (var i = 0; i < bars.length; i++) {
      var e = ease(clamp((t - i * 0.12) / 0.45, 0, 1));
      bars[i].bar.set(bars[i].f * e, e >= 0.8);
    }
  }

  /* ---------- Scene 1: one change — the implicit reward ---------- */
  step(
    "DPO and SimPO differ in exactly one ingredient: what the implicit reward is.",
    "Same Bradley–Terry loss; SimPO swaps the reference-model log-ratio for a length-normalized likelihood.",
    function (g) {
      heading(g, "One change: what the implicit reward is");
      var dpo = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 165, width: 390, height: 160, rx: 12, fill: "#131a22", stroke: C.orange, "stroke-width": 1.5 }, dpo);
      TX(dpo, 85, 200, "DPO", { fill: C.orange, "font-size": 18, "font-weight": 800 });
      var f1 = S("text", { x: 85, y: 242, fill: C.ink, "font-size": 17 }, dpo);
      f1.appendChild(document.createTextNode("r(x,y) = β log π"));
      var t1 = S("tspan", { dy: 4, "font-size": 12 }, f1); t1.textContent = "θ";
      var t2 = S("tspan", { dy: -4 }, f1); t2.textContent = "(y|x) /";
      var f2 = S("text", { x: 85, y: 272, fill: C.ink, "font-size": 17 }, dpo);
      f2.appendChild(document.createTextNode("π"));
      var t3 = S("tspan", { dy: 4, "font-size": 12, fill: C.red, "font-weight": 700 }, f2); t3.textContent = "ref";
      var t4 = S("tspan", { dy: -4 }, f2); t4.textContent = "(y|x) + β log Z(x)";
      TX(dpo, 85, 305, "keeps a frozen reference model in memory", { fill: C.sub, "font-size": 14 });
      var simpo = S("g", { opacity: 0 }, g);
      S("rect", { x: 510, y: 165, width: 390, height: 160, rx: 12, fill: "#131a22", stroke: C.teal, "stroke-width": 1.5 }, simpo);
      TX(simpo, 535, 200, "SimPO", { fill: C.teal, "font-size": 18, "font-weight": 800 });
      var f3 = S("text", { x: 535, y: 252, fill: C.ink, "font-size": 17 }, simpo);
      f3.appendChild(document.createTextNode("r(x,y) = (β / |y|) log π"));
      var t5 = S("tspan", { dy: 4, "font-size": 12 }, f3); t5.textContent = "θ";
      var t6 = S("tspan", { dy: -4 }, f3); t6.textContent = "(y|x)";
      TX(simpo, 535, 305, "policy only — no reference model", { fill: C.sub, "font-size": 14 });
      var foot = S("g", { opacity: 0 }, g);
      TX(foot, 480, 390, "The average over |y| tokens is the length normalization (Eq. 3–4).", { fill: C.sub, "font-size": 16, "text-anchor": "middle" });
      TX(foot, 480, 420, "Figure 1 — the shaded box isolates this single change.", { fill: C.dim, "font-size": 14, "text-anchor": "middle" });
      return {
        update: function (t) {
          dpo.setAttribute("opacity", ease(clamp((t - 0.05) / 0.25, 0, 1)));
          simpo.setAttribute("opacity", ease(clamp((t - 0.4) / 0.25, 0, 1)));
          foot.setAttribute("opacity", ease(clamp((t - 0.7) / 0.25, 0, 1)));
        }
      };
    }
  );

  /* ---------- Scene 2: the mismatch DPO leaves behind ---------- */
  step(
    "DPO's reward and the likelihood generation uses disagree on about half of preference triples.",
    "After DPO training, only ~50% of UltraFeedback triples rank consistently by reward and by likelihood (Fig 4b).",
    function (g) {
      heading(g, "The mismatch DPO leaves behind");
      TX(g, 480, 165, "Does the reward ranking agree with the likelihood ranking?", { fill: C.sub, "font-size": 16, "text-anchor": "middle" });
      var sqs = [], marks = [];
      for (var i = 0; i < 10; i++) {
        var col = i % 5, row = Math.floor(i / 5);
        var ok = i < 5;
        var s = S("rect", {
          x: 210 + col * 112, y: 205 + row * 72, width: 92, height: 52, rx: 8,
          fill: ok ? "rgba(45,212,167,0.16)" : "rgba(244,88,122,0.16)",
          stroke: ok ? C.teal : C.red, "stroke-width": 1.5, opacity: 0
        }, g);
        marks.push(TX(g, 256 + col * 112, 240 + row * 72, ok ? "✓" : "✗", { fill: ok ? C.teal : C.red, "font-size": 22, "font-weight": 700, "text-anchor": "middle", opacity: 0 }));
        sqs.push(s);
      }
      var big = S("g", { opacity: 0 }, g);
      TX(big, 480, 380, "~50% of triples: reward ranking ≠ likelihood ranking", { fill: C.ink, "font-size": 21, "font-weight": 700, "text-anchor": "middle" });
      TX(big, 480, 415, "Training optimizes a ratio that decoding never consults.", { fill: C.sub, "font-size": 16, "text-anchor": "middle" });
      return {
        update: function (t) {
          for (var i = 0; i < sqs.length; i++) {
            var e = ease(clamp((t - 0.05 - i * 0.05) / 0.2, 0, 1));
            sqs[i].setAttribute("opacity", e);
            marks[i].setAttribute("opacity", e);
          }
          big.setAttribute("opacity", ease(clamp((t - 0.7) / 0.25, 0, 1)));
        }
      };
    }
  );

  /* ---------- Scene 3: fix 1 — length normalization ---------- */
  step(
    "Length normalization removes the bias: reward length-correlation falls from 0.82 to 0.34.",
    "Without LN, Mistral-Base LC drops 21.5 → 11.9 and generations degenerate (Table 5, Figure 2).",
    function (g) {
      heading(g, "Fix 1: average log probability — kill the length bias");
      var bars = [
        { bar: hbar(g, 250, 185, 430, 26, C.red, "Spearman ρ(avg log p, length) — without LN", "0.82"), f: 0.82 / 0.9 },
        { bar: hbar(g, 250, 275, 430, 26, C.teal, "Spearman ρ(avg log p, length) — with LN", "0.34"), f: 0.34 / 0.9 }
      ];
      var note = S("g", { opacity: 0 }, g);
      TX(note, 250, 370, "Drop LN: Mistral-Base LC 21.5 → 11.9, and CPO-style baselines answer", { fill: C.sub, "font-size": 16 });
      TX(note, 250, 398, "~50% longer than SimPO while scoring worse (Table 5).", { fill: C.sub, "font-size": 16 });
      TX(note, 250, 436, "Averaging over tokens makes long and short responses comparable.", { fill: C.dim, "font-size": 14 });
      return {
        update: function (t) {
          runBars(bars, t);
          note.setAttribute("opacity", ease(clamp((t - 0.65) / 0.25, 0, 1)));
        }
      };
    }
  );

  /* ---------- Scene 4: fix 2 — the target margin γ ---------- */
  step(
    "A margin γ makes winners win by a real gap; LC peaks near γ = 1.6.",
    "γ tuned per setting in [0.3, 1.6]; reward accuracy keeps rising while LC falls past the peak (Fig 3a).",
    function (g) {
      heading(g, "Fix 2: the target margin γ — winners must win by a gap");
      var bars = [
        { bar: hbar(g, 250, 185, 430, 26, C.orange, "SimPO with γ = 0 (no margin)", "16.8"), f: 16.8 / 23 },
        { bar: hbar(g, 250, 275, 430, 26, C.teal, "SimPO with γ = 1.6 (Mistral-Base)", "21.5"), f: 21.5 / 23 }
      ];
      var note = S("g", { opacity: 0 }, g);
      TX(note, 250, 370, "AlpacaEval 2 LC win rate, % — both bars from Table 5.", { fill: C.sub, "font-size": 15 });
      TX(note, 250, 404, "Reward accuracy keeps rising with γ, but LC peaks near 1.6,", { fill: C.sub, "font-size": 16 });
      TX(note, 250, 430, "then falls — large γ flattens the reward distribution (Fig 3).", { fill: C.dim, "font-size": 14 });
      return {
        update: function (t) {
          runBars(bars, t);
          note.setAttribute("opacity", ease(clamp((t - 0.65) / 0.25, 0, 1)));
        }
      };
    }
  );

  /* ---------- Scene 5: main results ---------- */
  step(
    "SimPO beats DPO on AlpacaEval 2 LC in every setting: +6.4, +5.3, +3.8, +4.4 points.",
    "AlpacaEval 2 length-controlled win rate, % — DPO (orange) vs SimPO (teal), Table 4.",
    function (g) {
      heading(g, "AlpacaEval 2 LC win rate: SimPO vs DPO, all four settings");
      var settings = [
        { name: "Mistral-Base", dpo: 15.1, simpo: 21.5, vs: ["15.1", "21.5"] },
        { name: "Mistral-Instruct", dpo: 26.8, simpo: 32.1, vs: ["26.8", "32.1"] },
        { name: "Llama-3-Base", dpo: 18.2, simpo: 22.0, vs: ["18.2", "22.0"] },
        { name: "Llama-3-Instruct", dpo: 40.3, simpo: 44.7, vs: ["40.3", "44.7"] }
      ];
      var bars = [];
      for (var i = 0; i < settings.length; i++) {
        var gy = 140 + i * 85;
        TX(g, 80, gy + 14, settings[i].name, { fill: C.sub, "font-size": 15 });
        bars.push({ bar: hbar(g, 250, gy, 430, 16, C.orange, "DPO", settings[i].vs[0]), f: settings[i].dpo / 46 });
        bars.push({ bar: hbar(g, 250, gy + 40, 430, 16, C.teal, "SimPO", settings[i].vs[1]), f: settings[i].simpo / 46 });
      }
      return {
        update: function (t) {
          for (var i = 0; i < bars.length; i++) {
            var e = ease(clamp((t - i * 0.05) / 0.5, 0, 1));
            bars[i].bar.set(bars[i].f * e, e >= 0.8);
          }
        }
      };
    }
  );

  /* ---------- Scene 6: efficiency ---------- */
  step(
    "Dropping the reference model cuts run time and memory on 8×H100.",
    "Llama-3-Base setting: DPO 73 min / 77 GB vs SimPO 60 min / 69 GB (Figure 5c).",
    function (g) {
      heading(g, "No reference model: cheaper to train");
      TX(g, 80, 184, "Run time (min)", { fill: C.sub, "font-size": 15 });
      TX(g, 80, 314, "Peak memory (GB)", { fill: C.sub, "font-size": 15 });
      var bars = [
        { bar: hbar(g, 250, 170, 430, 18, C.orange, "DPO", "73"), f: 73 / 80 },
        { bar: hbar(g, 250, 216, 430, 18, C.teal, "SimPO", "60"), f: 60 / 80 },
        { bar: hbar(g, 250, 300, 430, 18, C.orange, "DPO", "77"), f: 77 / 80 },
        { bar: hbar(g, 250, 346, 430, 18, C.teal, "SimPO", "69"), f: 69 / 80 }
      ];
      var note = S("g", { opacity: 0 }, g);
      TX(note, 250, 420, "~20% less run time, ~10% less GPU memory (Figure 5c).", { fill: C.sub, "font-size": 16 });
      return {
        update: function (t) {
          runBars(bars, t);
          note.setAttribute("opacity", ease(clamp((t - 0.7) / 0.25, 0, 1)));
        }
      };
    }
  );

  /* ---------- Scene 7: headline ---------- */
  step(
    "Gemma-2-9B-it-SimPO: 72.4 LC on AlpacaEval 2 — first among open models under 10B.",
    "SimPO lifts Gemma-2-9B-it from 36th to 25th on Chatbot Arena with 59.1% Arena-Hard (Tables 1, 17).",
    function (g) {
      heading(g, "Headline: the best open model under 10B");
      var bars = [
        { bar: hbar(g, 240, 170, 430, 24, C.teal, "AlpacaEval 2 LC — Gemma-2-9B-it-SimPO", "72.4"), f: 72.4 / 75 },
        { bar: hbar(g, 240, 240, 430, 24, C.orange, "AlpacaEval 2 LC — GPT-4 Turbo (0409)", "55.0"), f: 55.0 / 75 },
        { bar: hbar(g, 240, 310, 430, 24, C.blue, "AlpacaEval 2 LC — Gemma-2-9B-it (base)", "51.1"), f: 51.1 / 75 }
      ];
      var tiles = S("g", { opacity: 0 }, g);
      var tileData = [
        { x: 65, big: "59.1%", small: "Arena-Hard win rate" },
        { x: 345, big: "#1", small: "open model under 10B" },
        { x: 625, big: "36 → 25", small: "Chatbot Arena rank" }
      ];
      for (var i = 0; i < tileData.length; i++) {
        var td = tileData[i];
        S("rect", { x: td.x, y: 385, width: 270, height: 72, rx: 10, fill: "#131a22", stroke: C.line }, tiles);
        TX(tiles, td.x + 135, 418, td.big, { fill: C.teal, "font-size": 24, "font-weight": 800, "text-anchor": "middle" });
        TX(tiles, td.x + 135, 443, td.small, { fill: C.sub, "font-size": 14, "text-anchor": "middle" });
      }
      return {
        update: function (t) {
          runBars(bars, t);
          tiles.setAttribute("opacity", ease(clamp((t - 0.6) / 0.25, 0, 1)));
        }
      };
    }
  );

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "SimPO: the reward is just likelihood", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Meng, Xia & Chen, NeurIPS 2024 — a length-normalized reward and no reference model.",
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
      footerTx.setAttribute("font-size", sc.footer.length > 100 ? 14 : 16);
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