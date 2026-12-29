/* assets/anim/evalplus-neurips2023.js — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/evalplus-neurips2023.js"></script>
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
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette (shared dark-card theme) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", gray: "#3d4956"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function mono(s) { return { "font-family": "ui-monospace,Menlo,Consolas,monospace", "font-size": 15 }; }

  /* ============ scene 1: the problem — weak tests hide bugs ============ */
  step(
    "HumanEval gives each task ~9.6 tests on average. A buggy average that truncates passes them all.",
    "Over 10% of HumanEval's own ground-truth solutions have wrong logic — the oracle itself is broken.",
    function (g) {
      TX(g, 40, 130, "HumanEval \u201Cmean\u201D: a ChatGPT bug", { "font-size": 19, fill: C.ink, "font-weight": 700 });
      S("rect", { x: 40, y: 148, width: 440, height: 150, rx: 10, fill: "#131a22", stroke: C.line }, g);
      var lines = ["def mean(v):", "    return sum(v) // len(v)", "", "# integer division truncates!", "wrong for odd-length lists"];
      for (var i = 0; i < lines.length; i++) {
        var col = i === 1 ? C.orange : (i >= 3 ? C.dim : C.sub);
        TX(g, 60, 180 + i * 24, lines[i], { "font-size": 15, fill: col, "font-family": "ui-monospace,Menlo,Consolas,monospace" }, g);
      }
      TX(g, 520, 130, "HumanEval's few tests", { "font-size": 19, fill: C.ink, "font-weight": 700 });
      TX(g, 520, 162, "test: mean([1,2,3]) must equal 2", { "font-size": 16, fill: C.sub, "font-family": "ui-monospace,Menlo,Consolas,monospace" });
      var t1 = TX(g, 520, 196, "", { "font-size": 16, fill: C.teal, "font-weight": 700 });
      t1.textContent = "6 // 3 == 2   PASSES";
      var t2 = TX(g, 520, 226, "3 // 2 = 1   FAILS on [1, 2]", { "font-size": 16, fill: C.red, "font-weight": 700 });
      TX(g, 520, 258, "but HumanEval never tests [1, 2]", { "font-size": 16, fill: C.dim });
      var bug = S("rect", { x: 40, y: 320, width: 880, height: 120, rx: 12, fill: "#1b1216", stroke: C.red, "stroke-opacity": 0.55 }, g);
      TX(g, 60, 356, "The benchmark itself is broken:", { "font-size": 19, fill: C.ink, "font-weight": 700 });
      TX(g, 60, 386, "More than 10% of HumanEval's bundled ground-truth solutions", { "font-size": 16, fill: C.sub });
      TX(g, 60, 412, "contain incorrect logic (e.g. validate_date, problem #124).", { "font-size": 16, fill: C.sub });
      return {
        update: function (t) {
          var e = ease(t);
          t2.setAttribute("opacity", e > 0.35 ? 1 : 0);
          bug.setAttribute("opacity", 0.35 + 0.65 * e);
          t1.setAttribute("opacity", e > 0.12 ? 1 : 0.15);
        }
      };
    }
  );

  /* ============ scene 2: the pipeline ============ */
  step(
    "EvalPlus grows each task's suite automatically: ChatGPT seeds, type-aware mutation, contracts, differential testing.",
    "One hour of mutation per task yields ~1000 extra inputs; the average suite grows 80x, from 9.6 to 764.1 tests.",
    function (g) {
      var boxes = [
        { x: 40, w: 200, t1: "ChatGPT seeds", t2: "~30 inputs per task", t3: "3 prompts: corner-case,", "font-size": 16, fill: C.blue },
        { x: 280, w: 200, t1: "Type-aware mutation", t2: "1000 inputs / 1 hour", t3: "int \u00b11, list splice,", str: "str slice \u2014 type kept valid" },
        { x: 520, w: 180, t1: "Contracts + filter", t2: "83 tasks annotated", t3: "asserts drop invalid inputs" },
        { x: 740, w: 180, t1: "Differential test", t2: "f(x) == gt(x) ?", t3: "vs repaired reference" }
      ];
      var gs = [];
      for (var i = 0; i < boxes.length; i++) {
        var b = boxes[i];
        var gg = S("g", {}, g);
        S("rect", { x: b.x, y: 170, width: b.w, height: 150, rx: 12, fill: "#131a22", stroke: C.line, "stroke-width": 1.5 }, gg);
        TX(gg, b.x + b.w / 2, 204, b.t1, { "font-size": 17, fill: C.ink, "font-weight": 700, "text-anchor": "middle" });
        TX(gg, b.x + b.w / 2, 236, b.t2, { "font-size": 15, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
        var l3 = b.t3.split(",");
        TX(gg, b.x + b.w / 2, 266, l3[0] + ",", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle" });
        TX(gg, b.x + b.w / 2, 288, l3[1] || "", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle" });
        TX(gg, b.x + b.w / 2, 310, b.str || "", { "font-size": 13.5, fill: C.dim, "text-anchor": "middle" });
        gs.push(gg);
        if (i < 3) {
          var ax = b.x + b.w, bx = boxes[i + 1].x;
          S("line", { x1: ax + 4, y1: 245, x2: bx - 10, y2: 245, stroke: C.gray, "stroke-width": 2 }, g);
          S("polygon", { points: (bx - 10) + ",245 " + (bx - 18) + ",240 " + (bx - 18) + ",250", fill: C.gray }, g);
        }
      }
      var out = S("rect", { x: 230, y: 370, width: 500, height: 76, rx: 12, fill: "#12211c", stroke: C.teal, "stroke-opacity": 0.7 }, g);
      var outTx = TX(g, 480, 402, "", { "font-size": 18, fill: C.teal, "font-weight": 800, "text-anchor": "middle" });
      var outSub = TX(g, 480, 428, "", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      S("line", { x1: 830, y1: 320, x2: 830, y2: 366, stroke: C.teal, "stroke-width": 2, "stroke-dasharray": "4 4" }, g);
      return {
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < 4; i++) gs[i].setAttribute("opacity", e > 0.12 * i ? 1 : 0.15);
          var showOut = e > 0.62;
          out.setAttribute("opacity", showOut ? 1 : 0);
          outTx.textContent = showOut ? "HumanEval+: 764.1 tests / task" : "";
          outSub.textContent = showOut ? "80x more tests than HumanEval's 9.6" : "";
        }
      };
    }
  );

  /* ============ scene 3: suite scale (Table 2) ============ */
  step(
    "Test counts per task: HumanEval averages 9.6, HumanEval+ 764.1 — and the reduced MINI keeps verdicts with 16.1.",
    "HumanEval+ median 982.5 (min 12); HumanEval+-Mini median 13.0 — 47x smaller than the full suite.",
    function (g) {
      var rows = [
        { name: "HumanEval", v: 9.6, c: C.gray, note: "" },
        { name: "HumanEval+", v: 764.1, c: C.teal, note: "80x more tests" },
        { name: "HumanEval+-Mini", v: 16.1, c: C.blue, note: "47x smaller, same verdicts" }
      ];
      var max = 764.1, x0 = 250, wMax = 600;
      var bars = [];
      TX(g, 40, 136, "Average tests per task (164 tasks each)", { "font-size": 19, fill: C.ink, "font-weight": 700 });
      for (var i = 0; i < rows.length; i++) {
        var r = rows[i], y = 180 + i * 92;
        TX(g, 40, y + 26, r.name, { "font-size": 17, fill: C.sub, "font-weight": 700 });
        var w = Math.max(6, wMax * Math.sqrt(r.v / max) * ease(1)); /* static base, animated via width */
        var bar = S("rect", { x: x0, y: y, width: 0, height: 38, rx: 6, fill: r.c, opacity: 0.9 }, g);
        var val = TX(g, x0 + 12, y + 26, "", { "font-size": 17, fill: C.ink, "font-weight": 800 });
        var note = r.note ? TX(g, 40, y + 56, r.note, { "font-size": 14.5, fill: C.dim }) : null;
        bars.push({ bar: bar, val: val, w: w, note: note });
      }
      return {
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < bars.length; i++) {
            var b = bars[i];
            var wi = b.w * ease(clamp(e * 1.6 - i * 0.22, 0, 1));
            b.bar.setAttribute("width", wi);
            var inside = wi > 70;
            b.val.setAttribute("x", inside ? x0 + wi - 12 : x0 + wi + 12);
            b.val.setAttribute("text-anchor", inside ? "end" : "start");
            b.val.setAttribute("fill", inside ? "#08251d" : C.ink);
            b.val.textContent = rows[i].v.toFixed(1);
            if (b.note) b.note.setAttribute("opacity", clamp(e * 1.6 - i * 0.22 - 0.5, 0, 1));
          }
        }
      };
    }
  );

  /* ============ scene 4: Table 3 — pass@1* drops for every model ============ */
  step(
    "Greedy pass@1* on every model falls once the 80x test suite runs: GPT-4 88.4 \u2192 76.2, ChatGPT 73.2 \u2192 63.4.",
    "Selected rows of Table 3; the full study covers 26 LLMs on HumanEval and HumanEval+.",
    function (g) {
      var rows = [
        { n: "GPT-4", a: 88.4, b: 76.2 },
        { n: "WizardCoder-34B", a: 73.2, b: 64.6 },
        { n: "ChatGPT", a: 73.2, b: 63.4 },
        { n: "Phind-CodeLlama-34B", a: 71.3, b: 67.1 },
        { n: "CodeLlama-34B", a: 51.8, b: 42.7 },
        { n: "StarCoder-15B", a: 34.1, b: 29.3 },
        { n: "CodeGen-16B", a: 32.9, b: 26.8 }
      ];
      TX(g, 40, 128, "pass@1* (greedy): HumanEval vs HumanEval+", { "font-size": 19, fill: C.ink, "font-weight": 700 });
      S("rect", { x: 620, y: 112, width: 13, height: 13, rx: 3, fill: C.gray }, g);
      TX(g, 639, 124, "HumanEval", { "font-size": 15, fill: C.sub });
      S("rect", { x: 760, y: 112, width: 13, height: 13, rx: 3, fill: C.teal }, g);
      TX(g, 779, 124, "HumanEval+", { "font-size": 15, fill: C.sub });
      var x0 = 265, wMax = 560, scale = wMax / 88.4;
      var bars = [];
      for (var i = 0; i < rows.length; i++) {
        var r = rows[i], y = 150 + i * 44;
        TX(g, 40, y + 20, r.n, { "font-size": 15.5, fill: C.sub });
        var wa = S("rect", { x: x0, y: y, width: 0, height: 13, rx: 3, fill: C.gray }, g);
        var wb = S("rect", { x: x0, y: y + 17, width: 0, height: 13, rx: 3, fill: C.teal }, g);
        var va = TX(g, x0, y + 11, "", { "font-size": 13.5, fill: C.dim });
        var vb = TX(g, x0, y + 28, "", { "font-size": 13.5, fill: C.teal, "font-weight": 700 });
        bars.push({ wa: wa, wb: wb, va: va, vb: vb, r: r });
      }
      return {
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < bars.length; i++) {
            var b = bars[i], p = ease(clamp(e * 1.5 - i * 0.07, 0, 1));
            var A = b.r.a * scale * p, B = b.r.b * scale * p;
            b.wa.setAttribute("width", A);
            b.wb.setAttribute("width", B);
            b.va.setAttribute("x", x0 + A + 10);
            b.vb.setAttribute("x", x0 + B + 10);
            b.va.textContent = A > 2 ? b.r.a.toFixed(1) : "";
            b.vb.textContent = B > 2 ? b.r.b.toFixed(1) : "";
          }
        }
      };
    }
  );

  /* ============ scene 5: rankings flip ============ */
  step(
    "On HumanEval, Phind (71.3) and WizardCoder (73.2) are no better than ChatGPT (73.2).",
    "HumanEval+ separates them: Phind 67.1 and WizardCoder 64.6 overtake ChatGPT's 63.4.",
    function (g) {
      var left = [
        { n: "ChatGPT", a: 73.2, b: 63.4, star: true },
        { n: "WizardCoder-34B", a: 73.2, b: 64.6, star: false },
        { n: "Phind-CodeLlama-34B", a: 71.3, b: 67.1, star: false }
      ];
      TX(g, 60, 130, "On HumanEval (weak tests)", { "font-size": 18, fill: C.ink, "font-weight": 700 });
      TX(g, 60, 158, "nobody beats ChatGPT", { "font-size": 14.5, fill: C.dim });
      TX(g, 540, 130, "On HumanEval+ (rigorous tests)", { "font-size": 18, fill: C.ink, "font-weight": 700 });
      TX(g, 540, 158, "rankings flip", { "font-size": 14.5, fill: C.teal });
      var scale = 4.4, xL = 60, xR = 540, barsL = [], barsR = [];
      for (var i = 0; i < left.length; i++) {
        var r = left[i], y = 190 + i * 76;
        TX(g, xL, y + 14, r.n, { "font-size": 14.5, fill: C.sub });
        TX(g, xR, y + 14, r.n, { "font-size": 14.5, fill: C.sub });
        var wAl = S("rect", { x: xL, y: y + 22, width: 0, height: 12, rx: 3, fill: C.gray }, g);
        var vAl = TX(g, xL, y + 52, "", { "font-size": 14, fill: C.dim });
        var wAr = S("rect", { x: xR, y: y + 22, width: 0, height: 12, rx: 3, fill: r.star ? C.gray : C.orange }, g);
        var vAr = TX(g, xR, y + 52, "", { "font-size": 14, fill: r.star ? C.dim : C.orange, "font-weight": r.star ? 400 : 700 });
        barsL.push({ w: wAl, v: vAl, r: r });
        barsR.push({ w: wAr, v: vAr, r: r });
      }
      var flip = TX(g, 480, 462, "ChatGPT drops the most; the fine-tuned coders overtake it.", { "font-size": 16, fill: C.teal, "font-weight": 700, "text-anchor": "middle" });
      return {
        update: function (t) {
          var e = ease(t);
          var p = ease(clamp(e * 1.4 - 0.1, 0, 1));
          for (var i = 0; i < 3; i++) {
            var bl = barsL[i], br = barsR[i];
            var A = bl.r.a * scale * p, B = br.r.b * scale * p;
            bl.w.setAttribute("width", A);
            br.w.setAttribute("width", B);
            bl.v.setAttribute("x", xL + A + 10);
            br.v.setAttribute("x", xR + B + 10);
            bl.v.textContent = A > 2 ? bl.r.a.toFixed(1) : "";
            br.v.textContent = B > 2 ? br.r.b.toFixed(1) : "";
          }
          flip.setAttribute("opacity", p > 0.9 ? 1 : 0);
        }
      };
    }
  );

  /* ============ scene 6: headline result ============ */
  step(
    "Across 26 LLMs, HumanEval+ cuts measured pass rates by up to 23-29% depending on the metric — and became the standard rigorous benchmark.",
    "Max relative drops over 26 LLMs; pass@k via the unbiased estimator, 200 samples per temperature.",
    function (g) {
      var tiles = [
        { k: "pass@1*", c: C.teal },
        { k: "pass@1", c: C.blue },
        { k: "pass@10", c: C.orange },
        { k: "pass@100", c: C.red }
      ];
      TX(g, 40, 136, "Maximum relative drop on HumanEval+ (26 LLMs)", { "font-size": 20, fill: C.ink, "font-weight": 700 });
      var nums = [];
      for (var i = 0; i < 4; i++) {
        var x = 40 + i * 225, y = 170;
        S("rect", { x: x, y: y, width: 205, height: 130, rx: 12, fill: "#131a22", stroke: C.line }, g);
        TX(g, x + 102, y + 38, tiles[i].k, { "font-size": 17, fill: C.sub, "text-anchor": "middle" });
        var num = TX(g, x + 102, y + 92, "", { "font-size": 36, "font-weight": 800, fill: tiles[i].c, "text-anchor": "middle" });
        nums.push(num);
      }
      var tail = TX(g, 480, 356, "", { "font-size": 19, fill: C.ink, "font-weight": 700, "text-anchor": "middle" });
      var tail2 = TX(g, 480, 388, "", { "font-size": 15.5, fill: C.sub, "text-anchor": "middle" });
      var targets = [23.1, 19.3, 24.9, 28.9];
      return {
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < 4; i++) {
            var p = ease(clamp(e * 1.5 - i * 0.12, 0, 1));
            nums[i].textContent = "\u2212" + (targets[i] * p).toFixed(1) + "%";
          }
          var show = e > 0.75;
          tail.textContent = show ? "Benchmark scores were overstated." : "";
          tail2.textContent = show ? "HumanEval+ and EvalPlus are now standard rigor checks for code LLMs." : "";
        }
      };
    }
  );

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
    TX(svg, 40, 54, "EVALPLUS: STRONGER TESTS EXPOSE WEAKER CODE", { "font-size": 30, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "HumanEval+'s 80x bigger suite drops pass@1* up to 23.1% across 26 LLMs and flips model rankings", { "font-size": 17, fill: C.sub });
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