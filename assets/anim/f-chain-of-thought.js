/* Chain-of-Thought — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/f-chain-of-thought.js"></script>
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


  /* ============ scene 1 — direct jump vs written steps ============ */
  step("Same question, two routes: a direct jump, or three written steps that condition each other.",
    "the chain turns one hard prediction into three easy ones",
    function (g) {
      TX(g, 40, 118, "The same question answered two ways — only one of them writes anything down.", { "font-size": 16 });
      function box(x, y, w, h, l1, l2, col, fill) {
        var gp = S("g", {}, g);
        S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: fill || "#141b22", stroke: col, "stroke-width": 2 }, gp);
        TX(gp, x + w / 2, y + (l2 ? 26 : h / 2 + 6), l1, { "font-size": 15, "font-weight": 700, "text-anchor": "middle", fill: C.ink });
        if (l2) TX(gp, x + w / 2, y + 46, l2, { "font-size": 12, "text-anchor": "middle", fill: C.sub });
        return gp;
      }
      function arrow(x1, y1, x2, y2, col, dash) {
        var gp = S("g", {}, g);
        S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2, "stroke-dasharray": dash || "none" }, gp);
        var ang = Math.atan2(y2 - y1, x2 - x1);
        var hx = x2 - 10 * Math.cos(ang), hy = y2 - 10 * Math.sin(ang);
        S("polygon", { points: x2 + "," + y2 + " " + (hx - 4 * Math.sin(ang)) + "," + (hy + 4 * Math.cos(ang)) + " " + (hx + 4 * Math.sin(ang)) + "," + (hy - 4 * Math.cos(ang)), fill: col }, gp);
        return gp;
      }
      var q = box(330, 128, 300, 58, "3 boxes × 12 pencils", "sell 5 — how many left?", C.line);
      var direct = box(110, 248, 230, 92, "direct: p(y | x)", "one jump, no scratchpad", C.grey);
      var note = TX(g, 225, 368, "risky once the steps grow", { "font-size": 13, fill: C.red, "text-anchor": "middle", opacity: 0 });
      arrow(395, 188, 270, 244, C.red, "6 5");
      arrow(575, 188, 655, 208, C.teal);
      var c1 = box(560, 212, 320, 40, "12 + 12 + 12 = 36", null, C.line);
      var a2 = arrow(720, 254, 720, 268, C.teal);
      var c2 = box(560, 272, 320, 40, "36 − 5 = 31", null, C.line);
      var a3 = arrow(720, 314, 720, 328, C.teal);
      var c3 = box(560, 332, 320, 40, "answer: 31", null, C.teal, "#12241f");
      var gates = [[direct, 0.05], [c1, 0.2], [a2, 0.35], [c2, 0.4], [a3, 0.5], [c3, 0.6]];
      var cnt = makeCounters(g, [
        { label: "direct path", c: C.sub, x: 260 },
        { label: "chain steps", c: C.teal, x: 500 },
        { label: "final answer", c: C.ink, x: 740 }
      ]);
      cnt.set(["1 hop", "3 steps", "31"]);
      return {
        update: function (t) {
          for (var i = 0; i < gates.length; i++) gates[i][0].setAttribute("opacity", ease(clamp((t - gates[i][1]) * 5, 0, 1)).toFixed(2));
          note.setAttribute("opacity", ease(clamp((t - 0.72) * 4, 0, 1)).toFixed(2));
          var ph = 0.5 + 0.5 * Math.sin(t * 12);
          c3.firstChild.setAttribute("stroke-width", t > 0.7 ? (2 + 1.5 * ph).toFixed(1) : "2");
        }
      };
    });

  /* ============ scene 2 — few-shot demos vs zero-shot trigger ============ */
  step("Few-shot CoT shows worked traces; zero-shot CoT just asks the model to think step by step.",
    "both buy the same thing: intermediate tokens before the answer",
    function (g) {
      TX(g, 40, 118, "Two ways to ask for a chain — one pays in demos, the other in a single sentence.", { "font-size": 16 });
      /* left card: few-shot */
      var lf = S("g", {}, g);
      S("rect", { x: 50, y: 140, width: 410, height: 240, rx: 12, fill: "#141b22", stroke: C.grey, "stroke-width": 2 }, lf);
      TX(lf, 255, 170, "Few-shot CoT", { "font-size": 16, "font-weight": 800, "text-anchor": "middle", fill: C.ink });
      TX(lf, 255, 192, "Wei et al., 2022 — worked demos inside the prompt", { "font-size": 12, "text-anchor": "middle", fill: C.sub });
      var rows = ["demo 1    Q  →  chain  →  31", "demo 2    Q  →  chain  →  17", "test       Q  →  chain  →  ?"];
      for (var i = 0; i < 3; i++) {
        TX(lf, 72, 226 + i * 30, rows[i], { "font-size": 13.5, fill: i === 2 ? C.teal : C.sub, "font-weight": i === 2 ? 700 : 400 });
      }
      TX(lf, 255, 336, "needs a few hand-written traces", { "font-size": 12, "text-anchor": "middle", fill: C.dim });
      /* right card: zero-shot */
      var rz = S("g", {}, g);
      S("rect", { x: 500, y: 140, width: 410, height: 240, rx: 12, fill: "#141b22", stroke: C.teal, "stroke-width": 2 }, rz);
      TX(rz, 705, 170, "Zero-shot CoT", { "font-size": 16, "font-weight": 800, "text-anchor": "middle", fill: C.ink });
      TX(rz, 705, 192, "Kojima et al., 2022 — one trigger sentence", { "font-size": 12, "text-anchor": "middle", fill: C.sub });
      TX(rz, 705, 228, "Q: 3 boxes × 12 pencils, sell 5 → ?", { "font-size": 14, "text-anchor": "middle", fill: C.ink });
      var trig = S("g", {}, rz);
      S("rect", { x: 545, y: 246, width: 320, height: 44, rx: 10, fill: "#12241f", stroke: C.teal, "stroke-width": 2 }, trig);
      TX(trig, 705, 274, "Let's think step by step.", { "font-size": 15, "font-weight": 700, "text-anchor": "middle", fill: C.teal });
      var after = TX(rz, 705, 322, "→ chain appears, then the answer", { "font-size": 13, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(rz, 705, 352, "no demos, no labels", { "font-size": 12, "text-anchor": "middle", fill: C.dim });
      var cnt = makeCounters(g, [
        { label: "demo traces needed", c: C.sub, x: 260 },
        { label: "trigger words", c: C.teal, x: 500 },
        { label: "new labels", c: C.ink, x: 740 }
      ]);
      cnt.set(["several", "5", "0"]);
      return {
        update: function (t) {
          lf.setAttribute("opacity", ease(clamp(t * 5, 0, 1)).toFixed(2));
          rz.setAttribute("opacity", ease(clamp((t - 0.25) * 4, 0, 1)).toFixed(2));
          after.setAttribute("opacity", ease(clamp((t - 0.55) * 4, 0, 1)).toFixed(2));
          var ph = 0.5 + 0.5 * Math.sin(t * 10);
          trig.firstChild.setAttribute("stroke-width", t > 0.4 ? (2 + 1.5 * ph).toFixed(1) : "2");
        }
      };
    });

  /* ============ scene 3 — self-consistency: sample chains, take the vote ============ */
  step("Five chains disagree on the margins; the vote smooths out the two wrong ones.",
    "self-consistency trades compute for accuracy — no training required",
    function (g) {
      TX(g, 40, 118, "Sample five chains; the most common final answer wins the vote.", { "font-size": 16 });
      var chains = [
        { txt: "12+12+12 = 36,  36 − 5 = 31", a: "31" },
        { txt: "3 × 12 = 36,  36 − 5 = 31", a: "31" },
        { txt: "12+12+12 = 34,  34 − 4 = 30", a: "30" },
        { txt: "3 × 12 = 36  →  31", a: "31" },
        { txt: "3 × 12 = 36,  36 − 5 = 32", a: "32" }
      ];
      var rowGs = [];
      chains.forEach(function (c, i) {
        var y = 150 + i * 34;
        var rg = S("g", { opacity: 0 }, g);
        TX(rg, 60, y, "chain " + (i + 1), { "font-size": 13, fill: C.dim });
        TX(rg, 140, y, c.txt, { "font-size": 12.5, fill: C.sub });
        var win = c.a === "31";
        S("rect", { x: 470, y: y - 15, width: 110, height: 26, rx: 8, fill: win ? "#12241f" : "#141b22", stroke: win ? C.teal : C.grey, "stroke-width": 2 }, rg);
        TX(rg, 525, y + 4, c.a, { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: win ? C.teal : C.dim });
        rowGs.push(rg);
      });
      /* tally panel */
      var pan = S("g", {}, g);
      S("rect", { x: 620, y: 130, width: 300, height: 250, rx: 12, fill: "#141b22", stroke: C.line, "stroke-width": 2 }, pan);
      TX(pan, 770, 162, "tally by answer", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.ink });
      var votes = [{ a: "31", n: 3, col: C.teal }, { a: "30", n: 1, col: C.grey }, { a: "32", n: 1, col: C.grey }];
      var bars = [], counts = [];
      votes.forEach(function (v, i) {
        var y = 200 + i * 40;
        TX(pan, 644, y + 5, v.a, { "font-size": 14, "font-weight": 700, fill: v.n === 3 ? C.teal : C.sub });
        var b = S("rect", { x: 692, y: y - 9, width: 0, height: 18, rx: 4, fill: v.col }, pan);
        var ct = TX(pan, 692 + v.n * 34 + 10, y + 5, String(v.n), { "font-size": 13, fill: C.sub, opacity: 0 });
        bars.push({ el: b, w: v.n * 34 });
        counts.push(ct);
      });
      var maj = TX(pan, 770, 326, "majority: 31", { "font-size": 17, "font-weight": 800, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      var frac = TX(pan, 770, 352, "3 / 5 votes", { "font-size": 12, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      var cnt = makeCounters(g, [
        { label: "chains sampled", c: C.sub, x: 260 },
        { label: "votes for 31", c: C.teal, x: 500 },
        { label: "majority answer", c: C.ink, x: 740 }
      ]);
      cnt.set(["5 chains", "3 / 5", "31"]);
      return {
        update: function (t) {
          for (var i = 0; i < rowGs.length; i++) rowGs[i].setAttribute("opacity", ease(clamp((t - i * 0.09) * 6, 0, 1)).toFixed(2));
          var gr = ease(clamp((t - 0.5) * 2.5, 0, 1));
          for (var j = 0; j < bars.length; j++) bars[j].el.setAttribute("width", (bars[j].w * gr).toFixed(1));
          for (var k = 0; k < counts.length; k++) counts[k].setAttribute("opacity", ease(clamp((t - 0.62) * 4, 0, 1)).toFixed(2));
          maj.setAttribute("opacity", ease(clamp((t - 0.72) * 4, 0, 1)).toFixed(2));
          frac.setAttribute("opacity", ease(clamp((t - 0.78) * 4, 0, 1)).toFixed(2));
        }
      };
    });

  /* ============ scene 4 — error compounding: accuracy ≈ q^n ============ */
  step("Per-step reliability decides chain reliability: 95% per step leaves 81% over four steps.",
    "keep steps short, or verify each one before moving on",
    function (g) {
      TX(g, 40, 118, "Every extra step multiplies risk — chain accuracy falls like q^n.", { "font-size": 16 });
      var X = function (n) { return 140 + n * 120; };
      var Y = function (a) { return 350 - a * 200; };
      /* grid + axes */
      for (var a = 0; a <= 4; a++) {
        var gy = Y(a * 0.25);
        if (a > 0) S("line", { x1: 140, y1: gy, x2: 880, y2: gy, stroke: C.line, "stroke-width": 1, opacity: 0.5 }, g);
        S("line", { x1: 134, y1: gy, x2: 140, y2: gy, stroke: C.line, "stroke-width": 1 }, g);
        TX(g, 128, gy + 4, ["0", "0.25", "0.5", "0.75", "1"][a], { "font-size": 12, "text-anchor": "end", fill: C.dim });
      }
      S("line", { x1: 140, y1: 350, x2: 880, y2: 350, stroke: C.line, "stroke-width": 2 }, g);
      S("line", { x1: 140, y1: 150, x2: 140, y2: 350, stroke: C.line, "stroke-width": 2 }, g);
      TX(g, 40, 144, "accuracy", { "font-size": 12, fill: C.dim });
      for (var n = 0; n <= 6; n++) {
        TX(g, X(n), 372, String(n), { "font-size": 12, "text-anchor": "middle", fill: C.dim });
      }
      TX(g, 510, 394, "n = reasoning steps", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
      /* legend */
      S("line", { x1: 400, y1: 134, x2: 430, y2: 134, stroke: C.blue, "stroke-width": 3 }, g);
      TX(g, 438, 138, "q = 0.98", { "font-size": 13, fill: C.blue });
      S("line", { x1: 540, y1: 134, x2: 570, y2: 134, stroke: C.red, "stroke-width": 3 }, g);
      TX(g, 578, 138, "q = 0.95", { "font-size": 13, fill: C.red });
      /* curves */
      function curve(q, col) {
        var pts = [];
        for (var i = 0; i <= 6; i++) pts.push(X(i) + "," + Y(Math.pow(q, i)).toFixed(1));
        var pl = S("polyline", { points: pts.join(" "), fill: "none", stroke: col, "stroke-width": 3, "stroke-linecap": "round" }, g);
        var L = pl.getTotalLength();
        pl.setAttribute("stroke-dasharray", L);
        pl.setAttribute("stroke-dashoffset", L);
        return pl;
      }
      var pb = curve(0.98, C.blue);
      var pr = curve(0.95, C.red);
      var Lb = parseFloat(pb.getAttribute("stroke-dasharray"));
      var Lr = parseFloat(pr.getAttribute("stroke-dasharray"));
      /* n = 4 markers */
      var yb = Y(Math.pow(0.98, 4)), yr = Y(Math.pow(0.95, 4));
      var db = S("circle", { cx: X(4), cy: yb, r: 5, fill: C.blue, opacity: 0 }, g);
      var dr = S("circle", { cx: X(4), cy: yr, r: 5, fill: C.red, opacity: 0 }, g);
      var lb = TX(g, X(4) + 14, yb - 4, "0.92", { "font-size": 14, "font-weight": 700, fill: C.blue, opacity: 0 });
      var lr = TX(g, X(4) + 14, yr + 18, "0.81", { "font-size": 14, "font-weight": 700, fill: C.red, opacity: 0 });
      var cnt = makeCounters(g, [
        { label: "q = 0.98 after 4 steps", c: C.blue, x: 260 },
        { label: "q = 0.95 after 4 steps", c: C.red, x: 500 },
        { label: "steps plotted", c: C.sub, x: 740 }
      ]);
      cnt.set(["0.92", "0.81", "6"]);
      return {
        update: function (t) {
          pb.setAttribute("stroke-dashoffset", (Lb * (1 - ease(clamp((t - 0.05) * 2.6, 0, 1)))).toFixed(1));
          pr.setAttribute("stroke-dashoffset", (Lr * (1 - ease(clamp((t - 0.25) * 2.6, 0, 1)))).toFixed(1));
          var on = ease(clamp((t - 0.66) * 4, 0, 1));
          db.setAttribute("opacity", on.toFixed(2));
          dr.setAttribute("opacity", on.toFixed(2));
          lb.setAttribute("opacity", ease(clamp((t - 0.72) * 4, 0, 1)).toFixed(2));
          lr.setAttribute("opacity", ease(clamp((t - 0.78) * 4, 0, 1)).toFixed(2));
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
    TX(svg, 40, 54, "Chain-of-thought: think in tokens first", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Write the reasoning steps before the answer — then let a majority vote over sampled chains decide.", { "font-size": 17, fill: C.sub });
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