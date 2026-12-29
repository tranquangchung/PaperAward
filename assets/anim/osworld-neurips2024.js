/* osworld-neurips2024 — animated explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/matchnet-neurips2016.js.
 * Usage: <script src="assets/anim/osworld-neurips2024.js"></script>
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

  /* ---------- palette ---------- */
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
      set: function (vals) { for (var i = 0; i < defs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  /* sequential fade-in for every opacity-0 element of a scene */
  function makeFader(a) {
    var n = a.length, stp = 0.9 / n;
    return function (t) {
      for (var i = 0; i < n; i++) a[i].setAttribute("opacity", clamp((t - i * stp) / 0.1, 0, 1));
    };
  }

  /* fade in every descendant of g that starts at opacity 0 */
  function fadeAll(g) {
    var list = [];
    (function walk(n) {
      if (n.getAttribute && n.getAttribute("opacity") === "0") list.push(n);
      var cs = n.childNodes || [];
      for (var i = 0; i < cs.length; i++) walk(cs[i]);
    })(g);
    return makeFader(list);
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function arrowFn(a) {
    return function (x1, y1, x2, y2, color, g) {
      var ang = Math.atan2(y2 - y1, x2 - x1);
      a.push(S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": 2, opacity: 0 }, g));
      a.push(S("path", {
        d: "M " + x2 + " " + y2 + " L " + (x2 - 10 * Math.cos(ang - 0.4)) + " " + (y2 - 10 * Math.sin(ang - 0.4)) +
           " L " + (x2 - 10 * Math.cos(ang + 0.4)) + " " + (y2 - 10 * Math.sin(ang + 0.4)) + " Z",
        fill: color, opacity: 0
      }, g));
    };
  }

  /* ============ scene 1 - the problem: real desktop tasks, huge human-machine gap ============ */
  step("OSWorld asks agents to finish real desktop tasks in a live Ubuntu VM; humans reach 72.36% while the best model manages 12.24%.",
        "Table 5 · human vs agent overall success", function (g) {
      S("rect", { x: 40, y: 116, width: 430, height: 176, rx: 10, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 60, 144, "TASK INSTRUCTION (one of 369)", { "font-size": 12, "font-weight": 700, fill: C.dim, opacity: 0 });
      TX(g, 60, 174, "“Update the bookkeeping sheet with my recent", { "font-size": 14, fill: C.ink, opacity: 0 });
      TX(g, 60, 196, "transactions over the past few days in the", { "font-size": 14, fill: C.ink, opacity: 0 });
      TX(g, 60, 218, "provided folder.”", { "font-size": 14, fill: C.ink, opacity: 0 });
      TX(g, 60, 248, "Read the receipt, edit LibreOffice Calc, save —", { "font-size": 12.5, fill: C.sub, opacity: 0 });
      TX(g, 60, 268, "graded by a script on the saved file.", { "font-size": 12.5, fill: C.sub, opacity: 0 });
      S("rect", { x: 500, y: 116, width: 420, height: 82, rx: 10, fill: "#151c24", stroke: C.teal, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 520, 144, "Human annotators (CS-major students)", { "font-size": 13, fill: C.sub, opacity: 0 });
      TX(g, 520, 182, "72.36%", { "font-size": 30, "font-weight": 800, fill: C.teal, opacity: 0 });
      S("rect", { x: 500, y: 210, width: 420, height: 82, rx: 10, fill: "#151c24", stroke: C.red, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 520, 238, "Best agent — GPT-4 with accessibility tree", { "font-size": 13, fill: C.sub, opacity: 0 });
      TX(g, 520, 276, "12.24%", { "font-size": 30, "font-weight": 800, fill: C.red, opacity: 0 });
      S("rect", { x: 40, y: 322, width: 880, height: 44, rx: 8, fill: C.teal, "fill-opacity": 0.15, stroke: C.teal, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 480, 350, "Real Ubuntu VM · mouse & keyboard actions · execution-based evaluation on the final state.", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      TX(g, 480, 402, "Earlier suites stopped inside one browser; OSWorld spans OS settings, Office, daily and", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 480, 422, "professional apps and multi-app workflows — plus 43 supplementary Windows tasks.", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 2 - benchmark structure ============ */
  step("The benchmark: 369 tasks across five app domains, 134 execution-based eval scripts, 302 replayable initial states.",
        "Table 3 · Figure 3", function (g) {
      var tiles = [["369", "tasks (Ubuntu)", C.teal], ["134", "eval scripts", C.blue], ["302", "initial states", C.purple], ["30", "infeasible tasks", C.orange]];
      for (var i = 0; i < 4; i++) {
        S("rect", { x: 40 + i * 220, y: 116, width: 200, height: 92, rx: 10, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
        TX(g, 140 + i * 220, 158, tiles[i][0], { "font-size": 30, "font-weight": 800, "text-anchor": "middle", fill: tiles[i][2], opacity: 0 });
        TX(g, 140 + i * 220, 188, tiles[i][1], { "font-size": 13, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      }
      var cats = [["Office", 31.7, C.blue], ["Workflow", 27.4, C.teal], ["Daily", 21.1, C.purple], ["Professional", 13.3, C.orange], ["OS", 6.5, C.red]];
      var x = 40;
      for (var j = 0; j < cats.length; j++) {
        var w = cats[j][1] * 8.8;
        S("rect", { x: x, y: 258, width: w, height: 46, fill: cats[j][2], "fill-opacity": 0.75, opacity: 0 }, g);
        if (w > 140) TX(g, x + w / 2, 286, cats[j][0] + " " + cats[j][1] + "%", { "font-size": 13, "font-weight": 700, "text-anchor": "middle", fill: "#0e1217", opacity: 0 });
        else TX(g, x + w / 2, (j % 2 === 0 ? 228 : 246), cats[j][0] + " " + cats[j][1] + "%", { "font-size": 12, "text-anchor": "middle", fill: cats[j][2], opacity: 0 });
        x += w;
      }
      TX(g, 480, 348, "Share of task instructions per app domain (Figure 3).", { "font-size": 12.5, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      TX(g, 480, 386, "101 of 369 tasks (27.4%) are multi-app workflows; 84 integrate several apps in one flow.", { "font-size": 13, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 480, 410, "Apps: LibreOffice Calc/Impress/Writer, Chrome, VLC, Thunderbird, VS Code, GIMP, OS settings.", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 480, 434, "268 tasks stay in a single app (72.6%); 30 are deliberately infeasible (8.1%).", { "font-size": 12.5, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 3 - the environment loop ============ */
  step("One task config replays the initial state, the agent loops observe→act for up to 15 steps, then eval scripts grade the final machine state.",
        "Section 2 · Figure 2", function (g) {
      var boxes = [["Task config", "JSON: instruction +", "setup + eval rules"], ["Setup Interpreter", "downloads files,", "opens apps, titles"], ["Ubuntu VM(s)", "1920×1080 screenshot", "+ a11y tree out"], ["Agent π", "≤ 15 steps · temp 1.0", "top-p 0.9"], ["Eval scripts", "134 checks on final", "state → reward 0/1"]];
      for (var i = 0; i < 5; i++) {
        S("rect", { x: 40 + i * 180, y: 140, width: 150, height: 76, rx: 9, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
        TX(g, 115 + i * 180, 166, boxes[i][0], { "font-size": 13.5, "font-weight": 700, "text-anchor": "middle", fill: C.ink, opacity: 0 });
        TX(g, 115 + i * 180, 188, boxes[i][1], { "font-size": 11, "text-anchor": "middle", fill: C.sub, opacity: 0 });
        TX(g, 115 + i * 180, 204, boxes[i][2], { "font-size": 11, "text-anchor": "middle", fill: C.sub, opacity: 0 });
        if (i < 4) {
          S("line", { x1: 192 + i * 180, y1: 178, x2: 216 + i * 180, y2: 178, stroke: C.dim, "stroke-width": 2, opacity: 0 }, g);
          S("path", { d: "M " + (216 + i * 180) + " 178 L " + (208 + i * 180) + " 174 L " + (208 + i * 180) + " 182 Z", fill: C.dim, opacity: 0 }, g);
        }
      }
      S("line", { x1: 655, y1: 132, x2: 480, y2: 132, stroke: C.teal, "stroke-width": 2, opacity: 0 }, g);
      S("path", { d: "M 480 132 L 488 128 L 488 136 Z", fill: C.teal, opacity: 0 }, g);
      TX(g, 567, 122, "act → observe loop", { "font-size": 11.5, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      S("rect", { x: 40, y: 248, width: 880, height: 40, rx: 8, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 480, 273, "Observations: a11y tree · screenshot · Set-of-Mark marks      Actions: pyautogui mouse / keyboard code", { "font-size": 13, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 480, 322, "Chat mode keeps the last three observations; the episode ends when the agent stops or hits 15 steps.", { "font-size": 13, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 480, 348, "Afterwards: Postprocess (activate window, fetch files) → Getter → Metrics interpreter → reward.", { "font-size": 13, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      S("rect", { x: 40, y: 380, width: 880, height: 44, rx: 8, fill: C.teal, "fill-opacity": 0.15, stroke: C.teal, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 480, 408, "The same config replays every start state → reproducible runs, parallel VMs, headless operation.", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 4 - observation formats ============ */
  step("Observation format decides everything: accessibility trees nearly double screenshot-only success.",
        "Table 5 · overall SR on 369 tasks", function (g) {
      var data = [["Human", 72.36, C.teal, "72.36%"], ["GPT-4", 12.24, C.blue, "a11y tree"], ["GPT-4V", 12.17, C.blue, "screenshot+a11y"], ["GPT-4V", 11.77, C.blue, "Set-of-Mark"], ["GPT-4o", 11.36, C.blue, "a11y tree"], ["GPT-4V", 5.26, C.red, "screenshot"], ["GPT-3.5", 2.69, C.red, "a11y tree"]];
      S("line", { x1: 40, y1: 420, x2: 920, y2: 420, stroke: C.line, "stroke-width": 2, opacity: 0 }, g);
      for (var i = 0; i < data.length; i++) {
        var x = 70 + i * 122, h = data[i][1] * 3.4;
        S("rect", { x: x, y: 420 - h, width: 86, height: h, fill: data[i][2], "fill-opacity": 0.85, opacity: 0 }, g);
        TX(g, x + 43, 412 - h, data[i][1] + "%", { "font-size": 13, "font-weight": 700, "text-anchor": "middle", fill: data[i][2], opacity: 0 });
        TX(g, x + 43, 440, data[i][0], { "font-size": 12.5, "text-anchor": "middle", fill: C.ink, opacity: 0 });
        TX(g, x + 43, 458, data[i][3], { "font-size": 11, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      }
      TX(g, 480, 130, "Overall success rate (%): the a11y tree is the strongest input today.", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 480, 156, "GPT-4 reads the tree: 12.24% · GPT-4V sees pixels only: 5.26% · adding marks helps a VLM refer to widgets: 11.77%.", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 480, 180, "Weaker text models collapse: GPT-3.5 at 2.69%, Mixtral-8x7B at 2.98% with a11y trees.", { "font-size": 12.5, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 5 - difficulty collapse ============ */
  step("Difficulty is the killer: success collapses on tasks humans need minutes for, and multi-app workflows halve it.",
        "Table 6 · GPT-4V (SoM) vs human", function (g) {
      var grp = [["Easy  <60 s", 84.91, 16.78], ["Medium  60–180 s", 81.08, 13.12], ["Hard  >180 s", 49.57, 4.59]];
      S("rect", { x: 620, y: 116, width: 14, height: 14, fill: C.teal, opacity: 0 }, g);
      TX(g, 642, 128, "human", { "font-size": 12.5, fill: C.sub, opacity: 0 });
      S("rect", { x: 710, y: 116, width: 14, height: 14, fill: C.red, opacity: 0 }, g);
      TX(g, 732, 128, "GPT-4V SoM", { "font-size": 12.5, fill: C.sub, opacity: 0 });
      S("line", { x1: 40, y1: 420, x2: 920, y2: 420, stroke: C.line, "stroke-width": 2, opacity: 0 }, g);
      for (var i = 0; i < 3; i++) {
        var x = 120 + i * 280, hh = grp[i][1] * 2.4, ha = grp[i][2] * 2.4;
        S("rect", { x: x, y: 420 - hh, width: 74, height: hh, fill: C.teal, "fill-opacity": 0.8, opacity: 0 }, g);
        TX(g, x + 37, 412 - hh, grp[i][1] + "%", { "font-size": 13, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
        S("rect", { x: x + 86, y: 420 - ha, width: 74, height: ha, fill: C.red, "fill-opacity": 0.85, opacity: 0 }, g);
        TX(g, x + 123, 412 - ha, grp[i][2] + "%", { "font-size": 13, "font-weight": 700, "text-anchor": "middle", fill: C.red, opacity: 0 });
        TX(g, x + 80, 444, grp[i][0], { "font-size": 13, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      }
      TX(g, 480, 168, "Success rate (%) by human completion time — the agent's curve falls while the human's barely does.", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 480, 470, "Multi-app workflows: 6.57% SR vs 13.74% single-app · infeasible tasks: agents “succeed” 16.67% of the time.", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 6 - headline numbers ============ */
  step("Headline: a 60-point gap between humans and the best agent of its time.",
        "OSWorld · NeurIPS 2024 Datasets & Benchmarks", function (g) {
      var cards = [["72.36%", "human success", C.teal], ["12.24%", "best agent (GPT-4 a11y)", C.red], ["111.94 s", "median human time / task", C.orange], ["15.04%", "SR after window resize", C.purple]];
      for (var i = 0; i < 4; i++) {
        S("rect", { x: 60 + i * 220, y: 140, width: 200, height: 118, rx: 10, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
        TX(g, 160 + i * 220, 192, cards[i][0], { "font-size": 27, "font-weight": 800, "text-anchor": "middle", fill: cards[i][2], opacity: 0 });
        TX(g, 160 + i * 220, 222, cards[i][1], { "font-size": 12, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      }
      S("rect", { x: 40, y: 296, width: 880, height: 44, rx: 8, fill: C.teal, "fill-opacity": 0.15, stroke: C.teal, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 480, 324, "OSWorld is the execution-graded yardstick for computer-use agents.", { "font-size": 15, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      TX(g, 480, 372, "369 real Ubuntu tasks · 302 reproducible initial states · 134 eval scripts · 43 Windows tasks.", { "font-size": 13, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 480, 396, "Agents fail on GUI grounding, operational knowledge and long multi-app plans.", { "font-size": 13, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 480, 420, "Perturbing windows drops a 50.79% subset to 36.5% / 15.04% / 25.39% (position / size / clutter).", { "font-size": 12.5, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      TX(g, 480, 448, "Code & leaderboard: github.com/xlang-ai/OSWorld · os-world.github.io", { "font-size": 12.5, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      return { update: fadeAll(g) };
    });  /* ============ machine ============ */
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el && el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.background = C.bg;
    root.style.borderRadius = "14px";
    root.style.overflow = "hidden";
    if (el) el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block" }, root);
    TX(svg, 40, 54, "OSWorld: Benchmarking Multimodal Agents for Open-Ended Computer Tasks", { "font-size": 18, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Tianbao Xie, Danyang Zhang, Jixuan Chen, et al. · HKU / CMU / Salesforce / Waterloo · NeurIPS 2024", { "font-size": 17, fill: C.sub });

    var scenes = STEPS.map(function (s) {
      var g = S("g", {}, svg);
      var built = s.build(g);
      g.setAttribute("opacity", 0);
      return { g: g, s: s, built: built };
    });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, STEPS[0].footer, { "font-size": 16, fill: C.dim });

    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    bar.setAttribute("style", "display:flex;align-items:center;gap:10px;padding:10px 14px;background:#0a0e12;border-top:1px solid " + C.line + ";font:14px system-ui,sans-serif;color:" + C.sub);
    function btn(txt, fn) {
      var b = document.createElement("button");
      b.textContent = txt;
      b.setAttribute("style", "background:" + C.grey + ";color:" + C.ink + ";border:0;border-radius:8px;padding:6px 14px;font:600 13px system-ui,sans-serif;cursor:pointer");
      b.onclick = fn;
      return b;
    }
    var bPlay = btn("Play", function () { playing = !playing; bPlay.textContent = playing ? "Pause" : "Play"; });
    var bPrev = btn("Prev", function () { go(idx - 1); });
    var bNext = btn("Next", function () { go(idx + 1); });
    var capTx = document.createElement("div");
    capTx.setAttribute("style", "flex:1;min-width:0;font-size:12.5px;line-height:1.35;max-height:3.9em;overflow:auto");
    var indTx = document.createElement("div");
    indTx.setAttribute("style", "font-variant-numeric:tabular-nums;white-space:nowrap");
    bar.appendChild(bPrev); bar.appendChild(bPlay); bar.appendChild(bNext); bar.appendChild(capTx); bar.appendChild(indTx);
    root.appendChild(bar);

    var idx = 0, t = 0, playing = false, last = null, raf = null;
    function go(i) {
      idx = clamp(i, 0, scenes.length - 1);
      t = 0;
      render(1);
    }
    function render(p) {
      for (var i = 0; i < scenes.length; i++) {
        var sc = scenes[i];
        var on = i === idx;
        sc.g.setAttribute("opacity", on ? 1 : 0);
        if (on) {
          if (sc.built && sc.built.update) sc.built.update(p);
          capTx.textContent = sc.s.caption;
          footerTx.textContent = sc.s.footer;
          indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
        }
      }
    }
    function tick(ts) {
      raf = null;
      if (last == null) last = ts;
      var dt = ts - last; last = ts;
      if (playing) {
        t += dt;
        if (t >= DUR + HOLD) {
          if (idx < scenes.length - 1) { idx++; t = 0; }
          else { t = DUR; playing = false; bPlay.textContent = "Play"; }
        }
      }
      render(clamp(t / DUR, 0, 1));
      if (playing) raf = requestAnimationFrame(tick);
    }
    function play() {
      if (raf == null) { last = null; raf = requestAnimationFrame(tick); }
    }
    bPlay.onclick = function () {
      playing = !playing;
      bPlay.textContent = playing ? "Pause" : "Play";
      if (playing) play();
    };

    var m = location.search.match(/[?&]step=(\d+)/);
    if (m) { idx = clamp(parseInt(m[1], 10) - 1, 0, scenes.length - 1); t = 0; }
    render(1);

    el._pwaDestroy = function () {
      if (raf != null) cancelAnimationFrame(raf);
      raf = null;
      if (el.firstChild) el.removeChild(el.firstChild);
      el._pwaDestroy = null;
    };
  }

  window.PaperAnim = { mount: mount };
})();