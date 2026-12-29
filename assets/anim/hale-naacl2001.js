/* Hale: A Probabilistic Earley Parser as a Psycholinguistic Model (NAACL 2001) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/ollda-nips2010.js"></script>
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
  /* deterministic PRNG so every visitor sees the same clip */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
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
  function legend(parent, items, y, x0) {
    var x = x0 || 40, i, it;
    for (i = 0; i < items.length; i++) {
      it = items[i];
      S("rect", { x: x, y: y - 11, width: 13, height: 13, rx: 3, fill: it.c }, parent);
      var t = TX(parent, x + 19, y, it.label, { "font-size": 15 });
      x += 19 + it.label.length * 7.6 + 26;
    }
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  /* ============ scene 1 — the chart carries alpha and gamma ============ */
  step("Earley chart states carry two probabilities: prefix mass α and inside mass γ.",
    "grammar (1): S → NP VP 1.0 · NP → DT NN 0.8764 · DT → the 1.0 · NN → horse 0.5",
    function (g) {
      TX(g, 40, 122, "Grammar (1), from the Treebank", { "font-size": 15, fill: C.ink, "font-weight": 700 });
      var gr = [["S → NP VP", "1.0"], ["NP → DT NN", "0.8764"], ["NP → NP VP", "0.1236"],
                ["DT → the", "1.0"], ["NN → horse", "0.5"]];
      var grTx = [];
      for (var i = 0; i < gr.length; i++) {
        grTx.push(TX(g, 40, 154 + i * 26, gr[i][0] + "   " + gr[i][1],
          { "font-size": 14, fill: C.sub, "font-family": "monospace", opacity: 0 }));
      }
      S("line", { x1: 430, y1: 110, x2: 430, y2: 402, stroke: C.line, "stroke-width": 1 }, g);
      TX(g, 470, 122, "Building 'the horse' — predict multiplies, scan does not",
        { "font-size": 15, fill: C.ink, "font-weight": 700 });
      var ev = [
        ["seed      S → •NP VP      α = 1.0", C.sub],
        ["predict   NP → •DT NN     α = 1 × 0.8764 = 0.8764", C.orange],
        ["predict   DT → •the       α = 0.8764 × 1.0", C.orange],
        ["scan 'the'    — α unchanged: 0.8764", C.teal],
        ["predict   NN → •horse     α = 0.8764 × 0.5 = 0.4382", C.orange],
        ["scan 'horse'  — α unchanged: 0.4382", C.teal],
        ["complete  NP → DT NN•     α = 0.4382", C.sub]
      ];
      var evTx = [];
      for (var j = 0; j < ev.length; j++) {
        evTx.push(TX(g, 470, 154 + j * 27, ev[j][0],
          { "font-size": 13, fill: ev[j][1], "font-family": "monospace", opacity: 0 }));
      }
      var ctr = makeCounters(g, [
        { x: 170, c: C.teal, label: "α at seed" },
        { x: 480, c: C.orange, label: "after NP → DT NN" },
        { x: 790, c: C.blue, label: "after NN → horse" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < grTx.length; i++) grTx[i].setAttribute("opacity", clamp(e * 10 - i, 0, 1));
          for (var j = 0; j < evTx.length; j++) evTx[j].setAttribute("opacity", clamp(e * 9 - j - 1, 0, 1));
          ctr.set([e > 0.3 ? "1.0" : "—", e > 0.55 ? "0.8764" : "—", e > 0.85 ? "0.4382" : "—"]);
        }
      };
    });

  /* ============ scene 2 — the garden path ============ */
  step("Garden path: at 'fell', the main-verb reading loses almost all of its mass.",
    "'the horse raced past the barn fell' (Bever 1970) — prefix probability drops more than 10×",
    function (g) {
      var words = ["the", "horse", "raced", "past", "the", "barn", "fell"];
      for (var i = 0; i < words.length; i++) {
        TX(g, 40 + i * 78, 150, words[i], {
          "font-size": 18, "font-family": "monospace",
          fill: i === 6 ? C.red : C.ink, "font-weight": i === 6 ? 800 : 400
        });
      }
      var fellBox = S("rect", { x: 502, y: 128, width: 56, height: 30, rx: 6, fill: "none", stroke: C.red, "stroke-width": 2, opacity: 0 }, g);
      TX(g, 40, 216, "main-verb reading", { "font-size": 15, fill: C.sub });
      TX(g, 40, 276, "reduced-relative reading", { "font-size": 15, fill: C.sub });
      var mvBar = S("rect", { x: 260, y: 202, width: 0, height: 22, rx: 4, fill: C.teal }, g);
      var rcBar = S("rect", { x: 260, y: 262, width: 0, height: 22, rx: 4, fill: C.blue }, g);
      var mvTxt = TX(g, 268, 218, "", { "font-size": 14, fill: C.bg, "font-weight": 700 });
      var rcTxt = TX(g, 268, 278, "", { "font-size": 14, fill: C.bg, "font-weight": 700 });
      var note = TX(g, 260, 330, "both readings alive at 'barn' — the race reading is the likely one",
        { "font-size": 15, fill: C.sub, opacity: 0 });
      var spike = TX(g, 260, 362, "surprisal('fell') = 5.90627  —  10× more than any earlier word",
        { "font-size": 17, fill: C.red, "font-weight": 700, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 640, c: C.orange, label: "prefix-probability drop" },
        { x: 860, c: C.red, label: "surprisal at 'fell'" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          var split = clamp(e * 2.2, 0, 1);
          var crash = ease(clamp((e - 0.62) * 3.4, 0, 1));
          var mv = lerp(0.5, 0.8764, split) * (1 - crash * 0.97);
          var rc = lerp(0.12, 0.1236, split) + crash * (1 - 0.1236);
          mvBar.setAttribute("width", 560 * mv);
          rcBar.setAttribute("width", 560 * rc);
          mvTxt.textContent = mv > 0.18 ? (100 * mv).toFixed(1) + "%" : "";
          rcTxt.textContent = rc > 0.18 ? (100 * rc).toFixed(1) + "%" : "";
          note.setAttribute("opacity", clamp(e * 4 - 0.6, 0, 1) * (1 - crash));
          spike.setAttribute("opacity", clamp(crash * 2 - 0.4, 0, 1));
          fellBox.setAttribute("opacity", crash);
          ctr.set([crash > 0.5 ? "> 10×" : "—", crash > 0.8 ? "5.90627" : "—"]);
        }
      };
    });

  /* ============ scene 3 — Figure 3, per-word surprisal ============ */
  step("Per-word surprisal: flat and small until 'fell' spikes to 5.90627 (Figure 3).",
    "grammar (1) run on the garden-path sentence — values read from the paper's Figure 3",
    function (g) {
      var data = [["the", 0], ["horse", 1.0], ["raced", 0.190684], ["past", 0.0641303],
                  ["the", 0], ["barn", 1.0], ["fell", 5.90627]];
      var base = 372, bars = [], labs = [];
      for (var i = 0; i < data.length; i++) {
        var x = 84 + i * 118, hot = i === 6;
        bars.push(S("rect", { x: x, y: base, width: 62, height: 0, rx: 3, fill: hot ? C.red : C.teal }, g));
        labs.push(TX(g, x + 31, base - 8, data[i][1].toFixed(5).replace(/0+$/, "").replace(/\.$/, ".0"),
          { "font-size": 13, fill: hot ? C.red : C.sub, "text-anchor": "middle", "font-weight": hot ? 800 : 400, opacity: 0 }));
        TX(g, x + 31, base + 24, data[i][0], { "font-size": 15, fill: hot ? C.red : C.ink, "text-anchor": "middle", "font-weight": hot ? 800 : 400 });
      }
      S("line", { x1: 60, y1: base, x2: 920, y2: base, stroke: C.line, "stroke-width": 1 }, g);
      TX(g, 60, 128, "surprisal = log(α before word / α after word)", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      return {
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < bars.length; i++) {
            var h = 252 * data[i][1] / 6;
            var g2 = clamp(e * 9 - i, 0, 1);
            bars[i].setAttribute("height", Math.max(h * g2, data[i][1] > 0 ? 3 * g2 : 0));
            bars[i].setAttribute("y", base - Math.max(h * g2, data[i][1] > 0 ? 3 * g2 : 0));
            labs[i].setAttribute("opacity", g2);
            labs[i].setAttribute("y", base - Math.max(h * g2, 3) - 8);
          }
        }
      };
    });

  /* ============ scene 4 — Figures 4 and 5: means ============ */
  step("Cancel the main-verb reading early and the difficulty asymmetry shrinks (Figures 4–5).",
    "mean surprisal 10.5 (subject relative) vs 16.44 (reduced relative) — same parser, same sentence",
    function (g) {
      var base = 372;
      var defs = [
        [150, 10.5, C.teal, "subject relative", "Figure 4 mean"],
        [300, 16.44, C.orange, "reduced relative", "Figure 5 mean"],
        [600, 5.87759, C.teal, "Fig 4 final verb", "MV condition"],
        [750, 6.67629, C.orange, "Fig 5 final verb", "RC condition"]
      ];
      TX(g, 60, 128, "mean surprisal over the sentence", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      TX(g, 560, 128, "the disambiguating final verb alone", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      S("line", { x1: 500, y1: 112, x2: 500, y2: 402, stroke: C.line, "stroke-width": 1 }, g);
      var bars = [], labs = [];
      for (var i = 0; i < defs.length; i++) {
        var d = defs[i];
        bars.push(S("rect", { x: d[0], y: base, width: 84, height: 0, rx: 4, fill: d[2] }, g));
        labs.push(TX(g, d[0] + 42, base - 8, String(d[1]),
          { "font-size": 16, fill: d[2], "text-anchor": "middle", "font-weight": 800, opacity: 0 }));
        TX(g, d[0] + 42, base + 24, d[3], { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
        TX(g, d[0] + 42, base + 44, d[4], { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      }
      S("line", { x1: 60, y1: base, x2: 920, y2: base, stroke: C.line, "stroke-width": 1 }, g);
      return {
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < bars.length; i++) {
            var h = 192 * defs[i][1] / 16.44 * clamp(e * 5 - i, 0, 1);
            bars[i].setAttribute("height", h);
            bars[i].setAttribute("y", base - h);
            labs[i].setAttribute("opacity", clamp(e * 5 - i, 0, 1));
            labs[i].setAttribute("y", base - h - 8);
          }
        }
      };
    });

  /* ============ scene 5 — Figures 7 and 8: subject vs object relatives ============ */
  step("Object relatives cost more than subject relatives under the same parser (Figures 7–8).",
    "object-relative rule p = 721/5489 = 0.13135362 — a real frequency asymmetry the parser propagates",
    function (g) {
      var w1 = ["the", "man", "who", "saw", "you", "saw", "me"], v1 = [1.59946, 0, 1.0, 0.203159, 1.59946, 1.0, 1.59946];
      var w2 = ["the", "man", "who", "you", "saw", "saw", "me"], v2 = [1.59946, 0, 1.0, 4.52793, 0, 1.0, 1.59946];
      TX(g, 40, 148, "subject relative (Fig 7):  the man who saw you", { "font-size": 15, fill: C.ink, "font-weight": 700 });
      TX(g, 40, 268, "object relative (Fig 8):  the man who you saw", { "font-size": 15, fill: C.ink, "font-weight": 700 });
      function row(words, vals, base, sc, hot) {
        var bars = [], labs = [];
        for (var i = 0; i < words.length; i++) {
          var x = 40 + i * 54;
          bars.push(S("rect", { x: x, y: base, width: 36, height: 0, rx: 3, fill: i === hot ? C.red : C.teal }, g));
          if (i === hot) labs.push(TX(g, x + 18, base - 8, String(vals[i]),
            { "font-size": 14, fill: C.red, "text-anchor": "middle", "font-weight": 800, opacity: 0 }));
          TX(g, x + 18, base + 20, words[i], { "font-size": 13, fill: i === hot ? C.red : C.sub, "text-anchor": "middle" });
        }
        S("line", { x1: 36, y1: base, x2: 424, y2: base, stroke: C.line, "stroke-width": 1 }, g);
        return { bars: bars, labs: labs, vals: vals, sc: sc, hot: hot };
      }
      var r1 = row(w1, v1, 228, 22, -1);
      var r2 = row(w2, v2, 398, 21, 3);
      S("line", { x1: 452, y1: 112, x2: 452, y2: 402, stroke: C.line, "stroke-width": 1 }, g);
      TX(g, 480, 140, "Same grammar, same parser:", { "font-size": 15, fill: C.sub });
      TX(g, 480, 176, "subject rule  p = 0.86864638", { "font-size": 15, fill: C.teal, "font-family": "monospace" });
      TX(g, 480, 202, "object  rule  p = 0.13135362", { "font-size": 15, fill: C.orange, "font-family": "monospace" });
      TX(g, 480, 252, "mean surprisal (Section 7):", { "font-size": 15, fill: C.sub });
      TX(g, 480, 290, "≈ 2.1   subject", { "font-size": 22, fill: C.teal, "font-weight": 800 });
      TX(g, 480, 326, "≈ 5.0   object", { "font-size": 22, fill: C.orange, "font-weight": 800 });
      TX(g, 480, 366, "the filler 'you' forces an analysis", { "font-size": 14, fill: C.dim });
      TX(g, 480, 386, "the object reading already had", { "font-size": 14, fill: C.dim });
      return {
        update: function (t) {
          var e = ease(t), rows = [r1, r2];
          for (var r = 0; r < 2; r++) {
            var R = rows[r];
            for (var i = 0; i < R.bars.length; i++) {
              var g2 = clamp(e * 6 - i - r * 2, 0, 1);
              var h = R.vals[i] * R.sc * g2;
              R.bars[i].setAttribute("height", h);
              R.bars[i].setAttribute("y", (r === 0 ? 228 : 398) - h);
              if (i === R.hot && R.labs.length) R.labs[0].setAttribute("y", (r === 0 ? 228 : 398) - h - 8);
            }
            for (var k = 0; k < R.labs.length; k++) R.labs[k].setAttribute("opacity", clamp(e * 4 - 3, 0, 1));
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
    TX(svg, 40, 54, "Earley parsing as psycholinguistics", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "John Hale, NAACL 2001 · ACL 2026 Test-of-Time — garden paths as drops in prefix probability",
      { "font-size": 16, fill: C.sub });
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