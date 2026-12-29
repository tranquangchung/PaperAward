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

    /* ============ scene 1: what is in the box ============ */
    step("8,476 contest problems, all with expert solutions", "OlympiadBench · Table 2", function (g) {
      TX(g, 60, 140, "Math vs Physics (all 8,476 problems)", { "font-size": 17, fill: C.sub, opacity: 0 });
      var cats = [["Math", 6142, C.teal], ["Physics", 2334, C.purple]];
      for (var i = 0; i < 2; i++) {
        var y = 180 + i * 64, w = cats[i][1] * 0.055;
        TX(g, 60, y + 24, cats[i][0], { "font-size": 16, fill: C.ink, opacity: 0 });
        S("rect", { x: 150, y: y, width: w, height: 34, rx: 5, fill: cats[i][2], opacity: 0 }, g);
        TX(g, 160 + w, y + 24, cats[i][1].toLocaleString("en-US"), { "font-size": 16, fill: C.ink, opacity: 0 });
      }
      S("rect", { x: 60, y: 320, width: 400, height: 2, fill: C.line, opacity: 0 }, g);
      TX(g, 60, 356, "and each problem carries:", { "font-size": 16, fill: C.sub, opacity: 0 });
      var chips = ["57% come with a figure (4,869)", "EN 2,125  ·  ZH 6,351", "79% open-ended proofs", "66% contest · 34% textbook"];
      for (var j = 0; j < chips.length; j++) {
        var cy = 380 + j * 26;
        TX(g, 76, cy + 16, "•", { "font-size": 15, fill: C.orange, opacity: 0 });
        TX(g, 94, cy + 16, chips[j], { "font-size": 15, fill: C.ink, opacity: 0 });
      }
      TX(g, 560, 190, "Every problem ships with a", { "font-size": 17, fill: C.ink, opacity: 0 });
      TX(g, 560, 218, "manually verified solution.", { "font-size": 17, fill: C.teal, opacity: 0 });
      TX(g, 560, 262, "Sources: math contests +", { "font-size": 16, fill: C.sub, opacity: 0 });
      TX(g, 560, 288, "Gaokao/physics olympiads,", { "font-size": 16, fill: C.sub, opacity: 0 });
      TX(g, 560, 314, "EN and ZH, 2009-2023.", { "font-size": 16, fill: C.sub, opacity: 0 });
      return { update: fadeAll(g) };
    });

    /* ============ scene 2: one problem looks like this ============ */
    step("One example: an olympiad number-theory proof", "OlympiadBench · Fig. 1", function (g) {
      S("rect", { x: 110, y: 140, width: 740, height: 160, rx: 10, fill: C.teal, opacity: 0.07 }, g);
      S("rect", { x: 110, y: 140, width: 740, height: 160, rx: 10, fill: "none", stroke: C.teal, opacity: 0 }, g);
      TX(g, 480, 176, "Find all triples (x, y, z):", { "font-size": 19, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      TX(g, 480, 226, "x³ (y³ + z³) = 2012 (xyz + 2)", { "font-size": 26, fill: C.ink, "text-anchor": "middle", "font-weight": 700, opacity: 0 });
      TX(g, 480, 268, "expert answer: (2, 251, 252)", { "font-size": 16, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      var tags = ["number theory", "open-ended", "answer = a triple", "bilingual EN/ZH"];
      for (var i = 0; i < tags.length; i++) {
        var tx = 130 + i * 190;
        S("rect", { x: tx, y: 340, width: 172, height: 34, rx: 17, fill: "none", stroke: C.blue, opacity: 0 }, g);
        TX(g, tx + 86, 362, tags[i], { "font-size": 14, fill: C.blue, "text-anchor": "middle", opacity: 0 });
      }
      TX(g, 480, 430, "No options to guess from — the model must write the whole proof,", { "font-size": 16, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      TX(g, 480, 456, "then a scorer must judge it against the reference solution.", { "font-size": 16, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      return { update: fadeAll(g) };
    });

    /* ============ scene 3: prompt once, score automatically ============ */
    step("One prompt template, then auto-scoring", "OlympiadBench · Fig. 3 + scoring rules", function (g) {
      var boxes = [[60, "Zero-shot prompt", "EN + ZH · answer in a box"], [360, "7 models", "GPT-4V · Gemini · Qwen-VL …"], [660, "Auto-scorer", "no human for 79% of items"]];
      for (var i = 0; i < 3; i++) {
        var x = boxes[i][0];
        S("rect", { x: x, y: 150, width: 240, height: 86, rx: 8, fill: C.blue, opacity: 0.14 }, g);
        S("rect", { x: x, y: 150, width: 240, height: 86, rx: 8, fill: "none", stroke: C.blue, opacity: 0 }, g);
        TX(g, x + 120, 184, boxes[i][1], { "font-size": 17, fill: C.ink, "text-anchor": "middle", "font-weight": 700, opacity: 0 });
        TX(g, x + 120, 212, boxes[i][2], { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 });
        if (i < 2) S("line", { x1: x + 244, y1: 193, x2: x + 296, y2: 193, stroke: C.teal, opacity: 0 }, g);
      }
      var rules = ["numeric: |â − a| ≤ 1e-8 (loosened for physics)", "symbolic: SymPy difference reduces to 0", "tuples / intervals: check element-wise", "micro-average over all 8,476 items"];
      for (var j = 0; j < rules.length; j++) {
        var ry = 290 + j * 34;
        TX(g, 90, ry + 16, "•", { "font-size": 16, fill: C.orange, opacity: 0 });
        TX(g, 112, ry + 16, rules[j], { "font-size": 16, fill: C.ink, opacity: 0 });
      }
      TX(g, 90, 450, "The 21% theorem-proving items stay manual:", { "font-size": 15, fill: C.sub, opacity: 0 });
      TX(g, 90, 476, "models ran out of tokens before finishing a proof.", { "font-size": 15, fill: C.red, opacity: 0 });
      return { update: fadeAll(g) };
    });

    /* ============ scene 4: where the proofs break ============ */
    step("Sampled 164 wrong proofs: reasoning fails first", "OlympiadBench · Fig. 4", function (g) {
      TX(g, 60, 140, "GPT-4V open-ended error types (% of its wrong answers)", { "font-size": 17, fill: C.sub, opacity: 0 });
      var rows = [["Math", [["logical / induction", 45, C.teal], ["bad classification", 25, C.orange], ["expression calc", 10, C.blue]]],
                  ["Physics", [["logical / conceptual", 42, C.purple], ["expression calc", 27, C.blue], ["unnecessary variables", 12, C.grey]]]];
      for (var r = 0; r < 2; r++) {
        var y0 = 190 + r * 130;
        TX(g, 60, y0 + 14, rows[r][0], { "font-size": 16, fill: C.ink, "font-weight": 700, opacity: 0 });
        for (var i = 0; i < rows[r][1].length; i++) {
          var it = rows[r][1][i], y = y0 + 24 + i * 32, w = it[1] * 5.2;
          TX(g, 150, y + 16, it[0], { "font-size": 14, fill: C.sub, opacity: 0 });
          S("rect", { x: 360, y: y, width: w, height: 20, rx: 4, fill: it[2], opacity: 0 }, g);
          TX(g, 368 + w, y + 15, it[1] + "%", { "font-size": 14, fill: C.ink, opacity: 0 });
        }
      }
      TX(g, 60, 452, "Math: 45% of misses are logical / induction steps.", { "font-size": 16, fill: C.teal, opacity: 0 });
      TX(g, 60, 478, "Physics: 42% logical-conceptual — physics hurts more than math.", { "font-size": 16, fill: C.purple, opacity: 0 });
      return { update: fadeAll(g) };
    });

    /* ============ scene 5: the headline ceiling ============ */
    step("Headline: even GPT-4V tops out at 17.97%", "OlympiadBench · Tables 4 & 7 (open-ended)", function (g) {
      var models = [["GPT-4V", 17.97, C.teal], ["Qwen-VL-Max", 10.09, C.blue], ["Gemini-Pro-Vision", 4.22, C.sub], ["LLaVA-NeXT-34B", 3.65, C.sub], ["Yi-VL-34B", 3.42, C.sub]];
      for (var i = 0; i < models.length; i++) {
        var y = 150 + i * 52, m = models[i], w = m[1] * 16;
        TX(g, 60, y + 24, m[0], { "font-size": 16, fill: C.ink, opacity: 0 });
        S("rect", { x: 260, y: y, width: w, height: 32, rx: 5, fill: m[2], opacity: 0 }, g);
        TX(g, 272 + w, y + 23, m[1].toFixed(2) + "%", { "font-size": 16, fill: m[2] === C.sub ? C.sub : C.ink, "font-weight": 700, opacity: 0 });
      }
      TX(g, 620, 160, "GPT-4V, split by subject:", { "font-size": 16, fill: C.sub, opacity: 0 });
      TX(g, 620, 196, "math 21.70%", { "font-size": 20, fill: C.teal, "font-weight": 700, opacity: 0 });
      TX(g, 620, 228, "physics 10.74%", { "font-size": 20, fill: C.purple, "font-weight": 700, opacity: 0 });
      TX(g, 620, 280, "Text-only GPT-4 does better:", { "font-size": 15, fill: C.sub, opacity: 0 });
      TX(g, 620, 308, "29.93% overall", { "font-size": 18, fill: C.orange, "font-weight": 700, opacity: 0 });
      TX(g, 620, 336, "(but sees no figures at all)", { "font-size": 14, fill: C.dim, opacity: 0 });
      S("rect", { x: 60, y: 424, width: 840, height: 52, rx: 8, fill: C.red, opacity: 0.1 }, g);
      TX(g, 480, 458, "Fewer than 1 in 5 solved — multimodal olympiad reasoning is wide open.", { "font-size": 18, fill: C.ink, "text-anchor": "middle", "font-weight": 700, opacity: 0 });
      return { update: fadeAll(g) };
    });
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el && el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.background = C.bg;
    root.style.borderRadius = "14px";
    root.style.overflow = "hidden";
    if (el) el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block" }, root);
    TX(svg, 40, 54, "OlympiadBench: Benchmarking MLLMs on Olympiad-Level Scientific Problems", { "font-size": 18, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Chaoqun He, Renjie Luo, Yuzhuo Bai, et al. · Tsinghua / Beihang / Wisdom Way AI · ACL 2024", { "font-size": 17, fill: C.sub });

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