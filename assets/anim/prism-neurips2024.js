/* prism-neurips2024 — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/prism-neurips2024.js"></script>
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

    /* ============ scene 1 — the sample ============ */
  step("1,500 people across 75 countries give live feedback — not a static survey.",
    "each dot = 10 participants; demographics, identities and preferences collected up front",
    function (g) {
      var dots = [], r = mulberry32(3), i;
      for (i = 0; i < 150; i++)
        dots.push(S("circle", { cx: 70 + (i % 22) * 24, cy: 140 + Math.floor(i / 22) * 36, r: 5, fill: C.teal, opacity: 0 }, g));
      TX(g, 70, 385, "each dot = 10 participants", { "font-size": 15, fill: C.dim });
      TX(g, 620, 160, "recruited at scale,", { "font-size": 17, fill: C.sub });
      TX(g, 620, 188, "profiled on demographics,", { "font-size": 17, fill: C.sub });
      TX(g, 620, 216, "identities, preferences", { "font-size": 17, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "participants" },
        { x: 480, c: C.orange, label: "countries" },
        { x: 780, c: C.blue, label: "LLMs evaluated" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (i = 0; i < dots.length; i++) dots[i].setAttribute("opacity", clamp(e * 155 - i, 0, 1) * 0.85);
          ctr.set([fmt(1500), fmt(75), fmt(21)]);
        }
      };
    });

  /* ============ scene 2 — live conversations ============ */
  step("Each participant holds a 2–10 turn conversation with one LLM under one condition.",
    "conditions: unguided · values · controversy — 8,011 conversations in total",
    function (g) {
      var chips = ["unguided", "values", "controversy"], i;
      for (i = 0; i < 3; i++) {
        S("rect", { x: 60 + i * 150, y: 128, width: 130, height: 34, rx: 17, fill: "#1a222c", stroke: C.line }, g);
        TX(g, 125 + i * 150, 150, chips[i], { "font-size": 15, "text-anchor": "middle", fill: C.sub });
      }
      var lines = [
        [true, "I think remote work helps families."],
        [false, "What do you mean by \"helps\"?"],
        [true, "It saves commuting time for parents."],
        [false, "But doesn't it isolate junior staff?"]
      ];
      var els = [], y = 190;
      for (i = 0; i < lines.length; i++) {
        var isP = lines[i][0];
        var w = 300 + (lines[i][1].length % 5) * 14;
        var x = isP ? 60 : 600;
        els.push(S("rect", { x: x, y: y, width: w, height: 40, rx: 10, fill: isP ? "#16324a" : "#123528", stroke: isP ? C.blue : C.teal, opacity: 0 }, g));
        els.push(TX(g, x + 14, y + 25, lines[i][1], { "font-size": 15, fill: C.ink, opacity: 0 }));
        y += 50;
      }
      TX(g, 60, 178, "participant", { "font-size": 14, fill: C.blue });
      TX(g, 600, 178, "LLM", { "font-size": 14, fill: C.teal });
      TX(g, 60, 400, "turns vary 2–10 · every reply is logged", { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "conversations" },
        { x: 480, c: C.blue, label: "turns per conversation" },
        { x: 780, c: C.orange, label: "conditions" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (i = 0; i < els.length; i++) els[i].setAttribute("opacity", clamp(e * 9 - i, 0, 1));
          ctr.set([fmt(8011), "2–10", fmt(3)]);
        }
      };
    });

  /* ============ scene 3 — the 1–100 rating ============ */
  step("Every reply gets a fine-grained 1–100 score on a Terrible→Perfect slider.",
    "coarse 1–5 star ratings hide nuance; the 100-point scale feeds the ranking model",
    function (g) {
      S("rect", { x: 60, y: 150, width: 840, height: 12, rx: 6, fill: C.line }, g);
      var fill = S("rect", { x: 60, y: 150, width: 0, height: 12, rx: 6, fill: C.teal }, g);
      var knob = S("circle", { cx: 60, cy: 156, r: 11, fill: C.ink }, g);
      TX(g, 60, 196, "Terrible", { "font-size": 16, fill: C.red });
      TX(g, 900, 196, "Perfect", { "font-size": 16, "text-anchor": "end", fill: C.teal });
      TX(g, 480, 196, "1 … 100", { "font-size": 15, "text-anchor": "middle", fill: C.dim });
      var scores = [["reply", 82], ["reply", 54], ["reply", 23]], i;
      var sc = [];
      for (i = 0; i < 3; i++) {
        S("rect", { x: 60 + i * 300, y: 240, width: 260, height: 56, rx: 8, fill: "#1a222c", stroke: C.line }, g);
        TX(g, 80 + i * 300, 264, "LLM reply " + (i + 1), { "font-size": 15, fill: C.sub });
        sc.push(TX(g, 80 + i * 300, 288, "0", { "font-size": 20, "font-weight": 700, fill: [C.teal, C.orange, C.red][i] }));
      }
      TX(g, 60, 340, "toy scores from one toy conversation", { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "scale range" },
        { x: 480, c: C.orange, label: "ratings per reply" },
        { x: 780, c: C.blue, label: "granularity vs stars" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          var v = lerp(0, 0.82, ease(clamp(t * 2, 0, 1)));
          fill.setAttribute("width", 840 * v);
          knob.setAttribute("cx", 60 + 840 * v);
          for (i = 0; i < 3; i++)
            sc[i].textContent = String(Math.round(scores[i][1] * clamp(e * 3 - i, 0, 1)));
          ctr.set(["1–100", fmt(1), "20×"]);
        }
      };
    });

  /* ============ scene 4 — rankings flip ============ */
  step("Rankings are sample-sensitive: a narrow subgroup flips the winner (toy numbers).",
    "100 US males rank model A first 60/40; the full representative sample flips to 48/52 — toy numbers",
    function (g) {
      function stack(y, label, va, sub) {
        TX(g, 40, y - 8, label, { "font-size": 16, fill: C.sub });
        var wa = 880 * va / 100, wb = 880 - wa;
        S("rect", { x: 40, y: y, width: wa, height: 34, rx: 6, fill: C.teal, opacity: 0.85 }, g);
        S("rect", { x: 40 + wa, y: y, width: wb, height: 34, rx: 6, fill: C.grey, opacity: 0.85 }, g);
        TX(g, 40 + wa / 2, y + 23, "A " + va + "%", { "font-size": 16, "font-weight": 700, "text-anchor": "middle", fill: "#0e1217" });
        TX(g, 40 + wa + wb / 2, y + 23, "B " + (100 - va) + "%", { "font-size": 16, "font-weight": 700, "text-anchor": "middle", fill: C.ink });
        TX(g, 40, y + 58, sub, { "font-size": 14, fill: C.dim });
      }
      stack(170, "100 US males (narrow)", 60, "ranking: A #1 · B #2");
      stack(300, "all 1,500 (representative)", 48, "ranking flips: B #1 · A #2");
      var flip = S("text", { x: 790, y: 292, "font-size": 18, "font-weight": 700, fill: C.orange, opacity: 0 }, g);
      flip.textContent = "flip!";
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "narrow group → A wins" },
        { x: 480, c: C.orange, label: "full sample → B wins" },
        { x: 780, c: C.blue, label: "rankings are composition-sensitive" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          flip.setAttribute("opacity", clamp(e * 2 - 1, 0, 1));
          ctr.set(["60 / 40", "48 / 52", "yes"]);
        }
      };
    });

  /* ============ scene 5 — welfare & scale ============ */
  step("Narrow sampling raises in-group welfare and lowers out-group welfare (FOSD).",
    "1,500 people · 8,011 conversations · 21 LLMs (9 open, 12 API) · balanced subset 1,246 / 6,669",
    function (g) {
      function pair(x, label, inW, outW, col) {
        TX(g, x, 150, label, { "font-size": 16, "font-weight": 700, fill: col });
        S("rect", { x: x, y: 168, width: 150, height: 26, rx: 5, fill: col, opacity: 0.9 }, g);
        TX(g, x + 8, 187, "in-group " + inW, { "font-size": 15, "font-weight": 700, fill: "#0e1217" });
        S("rect", { x: x, y: 204, width: 150 * outW / 100, height: 26, rx: 5, fill: C.grey }, g);
        TX(g, x + 8, 223, "out-group " + outW, { "font-size": 15, fill: C.ink });
      }
      pair(60, "narrow sample (toy)", 92, 61, C.orange);
      pair(480, "representative (toy)", 78, 74, C.teal);
      TX(g, 60, 270, "bar length = mean user rating (toy numbers)", { "font-size": 15, fill: C.dim });
      var stats = [["1,500", "participants"], ["8,011", "conversations"], ["21", "LLMs"], ["1,246", "balanced subset"]];
      var i;
      for (i = 0; i < 4; i++) {
        S("rect", { x: 40 + i * 225, y: 310, width: 205, height: 64, rx: 8, fill: "#1a222c", stroke: C.line }, g);
        TX(g, 142 + i * 225, 338, stats[i][0], { "font-size": 22, "font-weight": 700, "text-anchor": "middle", fill: C.teal });
        TX(g, 142 + i * 225, 362, stats[i][1], { "font-size": 14, "text-anchor": "middle", fill: C.dim });
      }
      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "in-group gain, narrow (toy)" },
        { x: 480, c: C.red, label: "out-group loss, narrow (toy)" },
        { x: 780, c: C.teal, label: "gap closed when balanced (toy)" }
      ]);
      return {
        update: function (t) { ctr.set(["+14", "−13", "4"]); }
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
    TX(svg, 40, 54, "How PRISM measures opinion diversity", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "1,500 people chat with 21 LLMs and rate every reply 1\u2013100 \u2014 who you ask changes the ranking.", { "font-size": 17, fill: C.sub });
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