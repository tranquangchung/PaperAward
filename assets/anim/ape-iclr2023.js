/* assets/anim/ape-iclr2023.js - animated explainer for
   APE: Large Language Models Are Human-Level Prompt Engineers (ICLR 2023, Zhou et al.)
   Shared engine lineage.
 * Usage: <script src="assets/anim/ape-iclr2023.js"></script>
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

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#a78bfa", gray: "#3d4956"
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
      set: function (vals) { for (var i = 0; i < defs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function arrow(g, x1, y1, x2, y2, col, dash) {
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2 }, g);
    if (dash) ln.setAttribute("stroke-dasharray", dash);
    var ang = Math.atan2(y2 - y1, x2 - x1), L = 9;
    var p = S("polygon", {
      points: x2 + "," + y2 + " " +
        (x2 - L * Math.cos(ang - 0.45)) + "," + (y2 - L * Math.sin(ang - 0.45)) + " " +
        (x2 - L * Math.cos(ang + 0.45)) + "," + (y2 - L * Math.sin(ang + 0.45)),
      fill: col
    }, g);
    return [ln, p];
  }
  function dot(g, x, y, r, col) { return S("circle", { cx: x, cy: y, r: r, fill: col }, g); }

  /* ---------- local helpers ---------- */
  function chip(g, x, y, w, txt, col, size) {
    S("rect", { x: x, y: y, width: w, height: 30, rx: 8, fill: "rgba(61,73,86,0.25)", stroke: col, "stroke-width": 1.4 }, g);
    TX(g, x + 12, y + 21, txt, { "font-size": size || 13.5, fill: col });
  }
  function card(g, x, y, w, h, col) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: "rgba(61,73,86,0.18)", stroke: col, "stroke-width": 1.5 }, g);
  }

  /* ================= scene 1 - two loops ================= */
  step(
    "Prompts decide what a frozen LLM can do, but good ones are handcrafted by trial and error. APE turns the same guess-run-fix loop into automated search: the LLM writes the candidates and execution scores pick the winner.",
    "Same search problem - only the writer and the judge change",
    function (g) {
      function loop(cx, header, items, col, speed) {
        TX(g, cx, 134, header, { "font-size": 16, "font-weight": 700, fill: col, "text-anchor": "middle" });
        S("circle", { cx: cx, cy: 252, r: 84, fill: "none", stroke: C.line, "stroke-width": 1, "stroke-dasharray": "4 6" }, g);
        for (var i = 0; i < 3; i++) {
          var a = -Math.PI / 2 + i * 2 * Math.PI / 3;
          var px = cx + 84 * Math.cos(a), py = 252 + 84 * Math.sin(a);
          var w = 132;
          chip(g, px - w / 2, py - 15, w, items[i], col, 13);
        }
        var d = dot(g, cx, 252 - 84, 5, col);
        return {
          update: function (t) {
            var a = -Math.PI / 2 + 2 * Math.PI * speed * t;
            d.setAttribute("cx", cx + 84 * Math.cos(a));
            d.setAttribute("cy", 252 + 84 * Math.sin(a));
          }
        };
      }
      var left = loop(250, "HUMAN LOOP - hours of guessing", ["write prompt", "run on demos", "edit by hand"], C.orange, 0.5);
      var right = loop(710, "APE LOOP - minutes, no gradients", ["LLM proposes", "execute + score", "keep top-k%"], C.teal, 2);
      TX(g, 480, 402, "Both search for the instruction maximizing task performance; APE just automates it.", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      return {
        update: function (t) { left.update(t); right.update(t); }
      };
    }
  );

  /* ================= scene 2 - proposals ================= */
  step(
    "The task is only specified by a few input-output demos. A proposal LLM is asked for instructions that 'would work well' given these demos - forward mode completes a story template, reverse mode infills a slot anywhere in it.",
    "Forward: any left-to-right LLM  |  Reverse: infilling models (T5, GLM)",
    function (g) {
      var ctr = makeCounters(g, [{ x: 700, c: C.teal, label: "candidates sampled" }]);
      TX(g, 40, 126, "Demo pairs define the task (5 per task):", { "font-size": 15, fill: C.sub });
      TX(g, 40, 154, "'how are you'  ->  'you are how'", { "font-size": 14, fill: C.ink });
      TX(g, 40, 180, "'book flies optimistically'  ->  'optimistically flies book'", { "font-size": 14, fill: C.ink });
      card(g, 40, 205, 430, 72, C.blue);
      TX(g, 56, 231, "Forward mode", { "font-size": 14, "font-weight": 700, fill: C.blue });
      TX(g, 56, 255, "story template: LLM completes the missing instruction", { "font-size": 13, fill: C.ink });
      card(g, 40, 292, 430, 72, C.purple);
      TX(g, 56, 318, "Reverse mode", { "font-size": 14, "font-weight": 700, fill: C.purple });
      TX(g, 56, 342, "'I instructed my friend to <INSERT>...' - infilling model", { "font-size": 13, fill: C.ink });
      S("path", { d: "M 476 290 L 528 290", stroke: C.dim, "stroke-width": 2, fill: "none", "marker-end": "" }, g);
      TX(g, 560, 126, "Candidate pool from the proposal LLM:", { "font-size": 15, fill: C.sub });
      var pool = ["Reverse the words.", "Answer carefully.", "Say the phrase again.", "Translate to French.", "Count the words.", "Reverse the order."];
      var chips = [];
      for (var i = 0; i < 6; i++) {
        var cx = 560 + (i % 2) * 190, cy = 142 + Math.floor(i / 2) * 42;
        chips.push(chip(g, cx, cy, 178, pool[i], i === 5 ? C.teal : C.dim, 12.5));
      }
      card(g, 540, 288, 380, 76, C.teal);
      TX(g, 554, 314, "Selected (highest exec score):", { "font-size": 12.5, fill: C.dim });
      TX(g, 554, 338, "'Reverse the order of the words in the phrase.'", { "font-size": 13.5, "font-weight": 700, fill: C.teal });
      TX(g, 540, 392, "Sampling approximates P(instruction | demos, high score).", { "font-size": 13, fill: C.sub });
      ctr.set(["0"]);
      return {
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < 6; i++) chips[i].setAttribute("opacity", clamp(e * 6 - i, 0, 1) * (i === 5 ? 1 : 0.75));
          ctr.set([String(Math.round(80 * e))]);
        }
      };
    }
  );

  /* ================= scene 3 - score and filter ================= */
  step(
    "Every candidate is scored by actually running it: paste instruction plus input, count exact answer matches. Multi-stage filtering scores everyone on a small demo subset first, so only finalists ever see the full training set.",
    "Execution accuracy  f(rho, Q, A) = 1[ M([rho; Q]) = A ]",
    function (g) {
      var ctr = makeCounters(g, [
        { x: 640, c: C.blue, label: "candidates left" },
        { x: 860, c: C.teal, label: "full-dataset scorings" }
      ]);
      var rows = [
        ["Reverse the order of the words.", 0.98],
        ["Say the phrase backwards.", 0.93],
        ["Invert the word sequence exactly.", 0.71],
        ["Answer carefully, step by step.", 0.22],
        ["Repeat what the user said.", 0.15],
        ["Translate to French first.", 0.04],
        ["Count how many words there are.", 0.02],
        ["You are a helpful assistant.", 0.00]
      ];
      var bars = [], txts = [];
      for (var i = 0; i < 8; i++) {
        var y = 168 + i * 27;
        txts.push(TX(g, 40, y + 14, rows[i][0], { "font-size": 13, fill: C.ink }));
        bars.push(S("rect", { x: 400, y: y + 2, width: 0, height: 14, rx: 3, fill: rows[i][1] > 0.5 ? C.teal : C.red }, g));
      }
      TX(g, 40, 400, "Stage 1: small subset  ->  Stage 2: fresh non-overlapping subsets  ->  Stage 3: finalists on all of D_train", { "font-size": 13, fill: C.sub });
      ctr.set(["80", "80"]);
      return {
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < 8; i++) {
            var win = rows[i][1] > 0.5;
            bars[i].setAttribute("width", 240 * rows[i][1] * clamp(e * 2.2 - i * 0.08, 0, 1));
            var o = win ? 1 : clamp(1 - (e - 0.45) * 2.4, 0.12, 1);
            bars[i].setAttribute("opacity", o);
            txts[i].setAttribute("opacity", o);
          }
          var k = clamp((e - 0.5) * 2.4, 0, 1);
          ctr.set([String(Math.round(80 - 72 * k)), String(Math.round(80 - 78 * k))]);
        }
      };
    }
  );

  /* ================= scene 4 - optional iteration ================= */
  step(
    "If the pool is weak, APE can ask the LLM to paraphrase the top candidates, rescore the children, and filter again. Quality improves for a few rounds and then plateaus - the winner rarely changes - so plain one-shot APE is the default.",
    "Paraphrase -> rescore -> filter, repeated a few rounds",
    function (g) {
      var ctr = makeCounters(g, [{ x: 800, c: C.orange, label: "refinement round" }]);
      var X0 = 60, Y0 = 380, W = 380, H = 210;
      S("path", { d: "M " + X0 + " " + (Y0 - H) + " L " + X0 + " " + Y0 + " L " + (X0 + W) + " " + Y0, stroke: C.dim, "stroke-width": 1.6, fill: "none" }, g);
      TX(g, X0 - 6, Y0 - H - 10, "score", { "font-size": 13, fill: C.dim, "text-anchor": "end" });
      TX(g, X0 + W, Y0 + 20, "round ->", { "font-size": 13, fill: C.dim, "text-anchor": "end" });
      var pts = [0.30, 0.50, 0.60, 0.65, 0.66, 0.66];
      var path = "M ";
      for (var i = 0; i < 6; i++) {
        var px = X0 + 20 + i * (W - 50) / 5, py = Y0 - pts[i] * H;
        path += (i ? " L " : "") + px + " " + py;
      }
      S("path", { d: path, stroke: C.teal, "stroke-width": 2.5, fill: "none" }, g);
      var dots = [];
      for (var j = 0; j < 6; j++) {
        dots.push(dot(g, X0 + 20 + j * (W - 50) / 5, Y0 - pts[j] * H, 4, j >= 3 ? C.orange : C.teal));
      }
      TX(g, X0 + 210, Y0 - 0.66 * H - 14, "plateau after ~3 rounds", { "font-size": 13, fill: C.orange });
      card(g, 500, 150, 420, 118, C.purple);
      TX(g, 516, 176, "The resampling prompt:", { "font-size": 13, fill: C.dim });
      TX(g, 516, 202, '"Generate a variation of the following instruction', { "font-size": 13.5, fill: C.ink });
      TX(g, 516, 224, 'while keeping the semantic meaning."', { "font-size": 13.5, fill: C.ink });
      TX(g, 516, 250, "Children are scored and filtered like parents.", { "font-size": 13, fill: C.sub });
      TX(g, 500, 306, "Marginal gains -> iteration off by default.", { "font-size": 14, fill: C.sub });
      TX(g, 500, 332, "One-shot APE: propose, score, filter, select.", { "font-size": 14, fill: C.sub });
      ctr.set(["0"]);
      return {
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < 6; i++) dots[i].setAttribute("opacity", clamp(e * 6 - i, 0, 1));
          ctr.set([String(Math.min(4, Math.floor(e * 5.2)))]);
        }
      };
    }
  );

  /* ================= scene 5 - headline results ================= */
  step(
    "The searched instructions match or beat human engineers: IQM about 0.81 vs about 0.75 (Figure 1b, 175B models) across 24 instruction-induction tasks, and the discovered chain-of-thought prefix lifts MultiArith from 78.7 to 82.0 - beating the famous hand-written one.",
    "Human-level prompt engineering, found automatically",
    function (g) {
      var ctr = makeCounters(g, [
        { x: 640, c: C.teal, label: "APE IQM (24 tasks)" },
        { x: 850, c: C.blue, label: "MultiArith (APE)" }
      ]);
      card(g, 40, 108, 430, 292, C.teal);
      TX(g, 255, 136, "Instruction induction - IQM", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      chip(g, 130, 148, 250, ">= human on 24 / 24 tasks", C.teal, 12.5);
      var YB = 356, barsA = [];
      var dataA = [["human", 0.75, C.blue], ["APE (GPT-3, 175B)", 0.71, C.gray], ["APE (InstructGPT, 175B)", 0.81, C.teal]];
      for (var i = 0; i < 3; i++) {
        var bx = 88 + i * 118, h = dataA[i][1] * 186;
        barsA.push(S("rect", { x: bx, y: YB, width: 84, height: 0, rx: 4, fill: dataA[i][2] }, g));
        TX(g, bx + 42, YB + 20, dataA[i][0], { "font-size": 10.5, fill: C.sub, "text-anchor": "middle" });
      }
      var labA = [];
      for (var k = 0; k < 3; k++) labA.push(TX(g, 88 + k * 118 + 42, YB - dataA[k][1] * 186 - 8, dataA[k][1].toFixed(3), { "font-size": 15, "font-weight": 700, fill: dataA[k][2], "text-anchor": "middle", opacity: 0 }));
      card(g, 500, 108, 420, 292, C.blue);
      TX(g, 710, 136, "Zero-shot CoT answer prefixes", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      var YB2 = 356, barsB = [];
      var dataB = [[17.7, 10.4], [78.7, 40.7], [82.0, 43.0]];
      var colsB = [C.gray, C.blue, C.teal];
      for (var j = 0; j < 3; j++) {
        var gx = 560 + j * 120;
        barsB.push(S("rect", { x: gx, y: YB2, width: 44, height: 0, rx: 3, fill: colsB[j] }, g));
        barsB.push(S("rect", { x: gx + 50, y: YB2, width: 44, height: 0, rx: 3, fill: colsB[j], opacity: 0.55 }, g));
        TX(g, gx + 47, YB2 + 20, j === 0 ? "none" : (j === 1 ? "human CoT" : "APE prefix"), { "font-size": 10.5, fill: C.sub, "text-anchor": "middle" });
      }
      var labB = [];
      for (var m = 0; m < 3; m++) {
        labB.push(TX(g, 560 + m * 120 + 22, YB2 - dataB[m][0] * 2.05 - 6, String(dataB[m][0]), { "font-size": 11.5, "font-weight": 700, fill: colsB[m], "text-anchor": "middle", opacity: 0 }));
        labB.push(TX(g, 560 + m * 120 + 72, YB2 - dataB[m][1] * 2.05 - 6, String(dataB[m][1]), { "font-size": 11.5, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      }
      TX(g, 710, 156, "MultiArith (solid) and GSM8K (faint)", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      ctr.set(["0.000", "0"]);
      return {
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < 3; i++) {
            var h = dataA[i][1] * 186 * e;
            barsA[i].setAttribute("height", h);
            barsA[i].setAttribute("y", YB - h);
            labA[i].setAttribute("opacity", clamp(e * 1.6 - 0.5, 0, 1));
          }
          for (var j = 0; j < 3; j++) {
            var h1 = dataB[j][0] * 2.05 * e, h2 = dataB[j][1] * 2.05 * e;
            barsB[2 * j].setAttribute("height", h1); barsB[2 * j].setAttribute("y", YB2 - h1);
            barsB[2 * j + 1].setAttribute("height", h2); barsB[2 * j + 1].setAttribute("y", YB2 - h2);
          }
          for (var q = 0; q < labB.length; q++) labB[q].setAttribute("opacity", clamp(e * 1.6 - 0.6, 0, 1));
          ctr.set([(0.81 * e).toFixed(3), String(Math.round(82 * e))]);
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
    TX(svg, 40, 54, "APE: PROMPT ENGINEERING AS BLACK-BOX SEARCH", { "font-size": 23, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "The LLM writes candidate instructions; execution scores pick the winner - at human level", { "font-size": 16, fill: C.sub });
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
    bNext.onclick = function () { idx = (idx + scenes.length - 1) % scenes.length; t = playing ? 0 : 1; render(); };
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