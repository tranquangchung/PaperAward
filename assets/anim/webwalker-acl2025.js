/* webwalker-acl2025 — animated explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/matchnet-neurips2016.js.
 * Usage: <script src="assets/anim/webwalker-acl2025.js"></script>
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

    /* ============ scene 1: horizontal vs vertical ============ */
    step("Search goes horizontal; WebWalkerQA asks for vertical digging", "WebWalker · Fig. 1 + Sec. 1", function (g) {
      TX(g, 60, 140, "Horizontal: one query, many pages", { "font-size": 16, fill: C.sub, opacity: 0 });
      S("rect", { x: 60, y: 156, width: 120, height: 34, rx: 6, fill: C.grey, opacity: 0 }, g);
      TX(g, 120, 178, "query", { "font-size": 14, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      for (var i = 0; i < 3; i++) {
        S("line", { x1: 180, y1: 173, x2: 230, y2: 150 + i * 26, stroke: C.dim, opacity: 0 }, g);
        S("rect", { x: 230, y: 140 + i * 26, width: 90, height: 22, rx: 4, fill: C.grey, opacity: 0 }, g);
        TX(g, 275, 155 + i * 26, "page " + (i + 1), { "font-size": 12, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      }
      TX(g, 60, 250, "Vertical: one site, click by click", { "font-size": 16, fill: C.sub, opacity: 0 });
      S("rect", { x: 60, y: 266, width: 110, height: 34, rx: 6, fill: C.teal, opacity: 0 }, g);
      TX(g, 115, 288, "root URL", { "font-size": 14, fill: C.bg, "text-anchor": "middle", "font-weight": 700, opacity: 0 });
      var chain = [[230, "depth 1"], [400, "depth 2"], [570, "depth 3"]];
      S("line", { x1: 170, y1: 283, x2: 230, y2: 317, stroke: C.teal, opacity: 0 }, g);
      S("line", { x1: 340, y1: 317, x2: 400, y2: 317, stroke: C.teal, opacity: 0 }, g);
      S("line", { x1: 510, y1: 317, x2: 570, y2: 317, stroke: C.teal, opacity: 0 }, g);
      S("line", { x1: 680, y1: 317, x2: 740, y2: 317, stroke: C.orange, opacity: 0 }, g);
      for (var n = 0; n < chain.length; n++) {
        S("rect", { x: chain[n][0], y: 300, width: 110, height: 34, rx: 6, fill: "none", stroke: C.teal, opacity: 0 }, g);
        TX(g, chain[n][0] + 55, 322, chain[n][1], { "font-size": 13, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      }
      S("rect", { x: 740, y: 300, width: 110, height: 34, rx: 6, fill: C.orange, opacity: 0 }, g);
      TX(g, 795, 322, "answer", { "font-size": 14, fill: C.bg, "text-anchor": "middle", "font-weight": 700, opacity: 0 });
      S("line", { x1: 140, y1: 300, x2: 230, y2: 372, stroke: C.dim, opacity: 0 }, g);
      S("rect", { x: 230, y: 363, width: 110, height: 34, rx: 6, fill: "none", stroke: C.dim, opacity: 0 }, g);
      TX(g, 285, 385, "dead end", { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      TX(g, 60, 440, "680 bilingual QAs · answers 2-8 clicks deep · only 15 clicks allowed", { "font-size": 16, fill: C.ink, opacity: 0 });
      TX(g, 60, 468, "Action space = one verb: click a button the page exposes.", { "font-size": 15, fill: C.sub, opacity: 0 });
      return { update: fadeAll(g) };
    });

    /* ============ scene 2: what the 680 questions look like ============ */
    step("680 questions, labelled by how deep the answer sits", "WebWalker · Table 2 + Sec. 3.2", function (g) {
      TX(g, 60, 140, "Difficulty tiers (questions per tier)", { "font-size": 16, fill: C.sub, opacity: 0 });
      var tiers = [["easy", 80, C.teal], ["medium", 140, C.blue], ["hard", 120, C.purple]];
      for (var i = 0; i < 3; i++) {
        var y = 160 + i * 40, w = tiers[i][1] * 1.6;
        TX(g, 60, y + 20, tiers[i][0], { "font-size": 15, fill: C.ink, opacity: 0 });
        S("rect", { x: 150, y: y, width: w, height: 26, rx: 4, fill: tiers[i][2], opacity: 0 }, g);
        TX(g, 158 + w, y + 19, String(tiers[i][1]), { "font-size": 14, fill: C.ink, opacity: 0 });
      }
      TX(g, 60, 300, "same 80/140/120 split for single-source and multi-source", { "font-size": 14, fill: C.sub, opacity: 0 });
      TX(g, 560, 140, "Domains", { "font-size": 16, fill: C.ink, "font-weight": 700, opacity: 0 });
      var dom = [["education", 46.3], ["conference", 24.0], ["game", 24.0], ["organization", 7.9]];
      for (var d = 0; d < 4; d++) {
        TX(g, 560, 172 + d * 28, dom[d][0] + "  " + dom[d][1] + "%", { "font-size": 14, fill: C.sub, opacity: 0 });
      }
      TX(g, 560, 300, "Languages", { "font-size": 16, fill: C.ink, "font-weight": 700, opacity: 0 });
      TX(g, 560, 330, "Chinese 60.5%  ·  English 39.5%", { "font-size": 14, fill: C.sub, opacity: 0 });
      TX(g, 60, 360, "Depth labels: single-source_i, i = 2..4;", { "font-size": 15, fill: C.ink, opacity: 0 });
      TX(g, 60, 386, "multi-source_i sums two pages' depths, i = 2..8.", { "font-size": 15, fill: C.ink, opacity: 0 });
      TX(g, 60, 430, "Grown by LLM, then rewritten and verified by humans;", { "font-size": 14, fill: C.sub, opacity: 0 });
      TX(g, 60, 454, "+14k unverified 'silver' pairs kept as training data.", { "font-size": 14, fill: C.sub, opacity: 0 });
      return { update: fadeAll(g) };
    });

    /* ============ scene 3: explorer + critic loop ============ */
    step("The agent: an explorer that clicks, a critic that remembers", "WebWalker · Fig. 4 + Sec. 4", function (g) {
      S("rect", { x: 70, y: 150, width: 300, height: 120, rx: 10, fill: C.blue, opacity: 0.14 }, g);
      S("rect", { x: 70, y: 150, width: 300, height: 120, rx: 10, fill: "none", stroke: C.blue, opacity: 0 }, g);
      TX(g, 220, 180, "explorer (ReAct-style)", { "font-size": 17, fill: C.ink, "text-anchor": "middle", "font-weight": 700, opacity: 0 });
      TX(g, 220, 208, "reads page: markdown + buttons", { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      TX(g, 220, 230, "thinks, then picks the next click", { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      TX(g, 220, 252, "never answers - only navigates", { "font-size": 13, fill: C.red, "text-anchor": "middle", opacity: 0 });
      S("rect", { x: 560, y: 150, width: 320, height: 120, rx: 10, fill: C.teal, opacity: 0.12 }, g);
      S("rect", { x: 560, y: 150, width: 320, height: 120, rx: 10, fill: "none", stroke: C.teal, opacity: 0 }, g);
      TX(g, 720, 180, "critic", { "font-size": 17, fill: C.ink, "text-anchor": "middle", "font-weight": 700, opacity: 0 });
      TX(g, 720, 208, "updates memory M after every step", { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      TX(g, 720, 230, "asks: is the memory enough to answer?", { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      TX(g, 720, 252, "when yes: stop and write the answer", { "font-size": 13, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      S("line", { x1: 374, y1: 190, x2: 556, y2: 190, stroke: C.orange, opacity: 0 }, g);
      TX(g, 465, 178, "step output", { "font-size": 13, fill: C.orange, "text-anchor": "middle", opacity: 0 });
      S("line", { x1: 556, y1: 240, x2: 374, y2: 240, stroke: C.dim, opacity: 0 }, g);
      TX(g, 465, 262, "keep clicking, or stop", { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      S("rect", { x: 70, y: 320, width: 810, height: 60, rx: 8, fill: C.grey, opacity: 0.25 }, g);
      TX(g, 475, 346, "observation Ot = (pt, lt): page text + the K clickable buttons on it", { "font-size": 15, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      TX(g, 475, 368, "context Ht stacks every thought, action and observation so far", { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      TX(g, 70, 430, "Loop ends when the critic is confident - or at the budget K = 15 clicks.", { "font-size": 16, fill: C.ink, opacity: 0 });
      TX(g, 70, 458, "The memory is the fix for noisy long context: the critic keeps only", { "font-size": 14, fill: C.sub, opacity: 0 });
      TX(g, 70, 480, "query-relevant fragments, so the explorer's map never drowns.", { "font-size": 14, fill: C.sub, opacity: 0 });
      return { update: fadeAll(g) };
    });

    /* ============ scene 4: main results ============ */
    step("WebWalker wins for every backbone - but nobody passes 40%", "WebWalker · Table 3", function (g) {
      TX(g, 60, 140, "Overall accuracy (%) by backbone and framework", { "font-size": 16, fill: C.sub, opacity: 0 });
      var groups = [["GPT-4o", [33.82, 35.29, 37.50]], ["Qwen2.5-72B", [30.73, 32.50, 33.26]], ["Qwen2.5-7B", [16.02, 19.11, 19.85]]];
      var cols = [C.grey, C.blue, C.teal];
      var names = ["ReAct", "Reflexion", "WebWalker"];
      for (var gi = 0; gi < 3; gi++) {
        var gx = 110 + gi * 200;
        for (var b = 0; b < 3; b++) {
          var h = groups[gi][1][b] * 6.2;
          S("rect", { x: gx + b * 52, y: 420 - h, width: 40, height: h, fill: cols[b], opacity: 0 }, g);
          TX(g, gx + b * 52 + 20, 408 - h, groups[gi][1][b].toFixed(2), { "font-size": 13, fill: C.ink, "text-anchor": "middle", opacity: 0 });
        }
        TX(g, gx + 72, 446, groups[gi][0], { "font-size": 15, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      }
      S("rect", { x: 60, y: 420, width: 620, height: 2, fill: C.line, opacity: 0 }, g);
      for (var l = 0; l < 3; l++) {
        S("rect", { x: 730, y: 160 + l * 30, width: 18, height: 14, fill: cols[l], opacity: 0 }, g);
        TX(g, 756, 172 + l * 30, names[l], { "font-size": 14, fill: C.sub, opacity: 0 });
      }
      TX(g, 730, 280, "Accuracy falls as clicks", { "font-size": 14, fill: C.sub, opacity: 0 });
      TX(g, 730, 302, "get deeper (hard tiers:", { "font-size": 14, fill: C.sub, opacity: 0 });
      TX(g, 730, 324, "5-16% multi-source hard)", { "font-size": 14, fill: C.sub, opacity: 0 });
      TX(g, 730, 360, "GPT-4o + WebWalker:", { "font-size": 15, fill: C.teal, opacity: 0 });
      TX(g, 730, 384, "37.50% - the ceiling.", { "font-size": 17, fill: C.teal, "font-weight": 700, opacity: 0 });
      return { update: fadeAll(g) };
    });

    /* ============ scene 5: RAG systems and the headline ============ */
    step("Headline: search engines and agents alike stall near 40%", "WebWalker · Tables 3-4 + Figs. 8-9", function (g) {
      var rows = [["Tongyi (RAG)", 40.73, C.teal], ["WebWalker + GPT-4o", 37.50, C.blue], ["Kimi (RAG)", 37.35, C.sub], ["ERNIE-4.0-8K", 28.97, C.sub], ["Gemini-Search", 27.94, C.sub], ["Naive RAG", 20.73, C.sub], ["MindSearch", 11.32, C.sub], ["o1-preview (no retrieval)", 9.85, C.red]];
      for (var i = 0; i < rows.length; i++) {
        var y = 130 + i * 36, w = rows[i][1] * 6.0;
        TX(g, 60, y + 18, rows[i][0], { "font-size": 14, fill: C.ink, opacity: 0 });
        S("rect", { x: 300, y: y, width: w, height: 22, rx: 4, fill: rows[i][2], opacity: 0 }, g);
        TX(g, 310 + w, y + 16, rows[i][1].toFixed(2) + "%", { "font-size": 13, fill: C.ink, opacity: 0 });
      }
      TX(g, 640, 140, "Adding the critic to RAG", { "font-size": 15, fill: C.ink, "font-weight": 700, opacity: 0 });
      TX(g, 640, 166, "helps every tier (Fig. 8);", { "font-size": 14, fill: C.sub, opacity: 0 });
      TX(g, 640, 188, "more clicks K, better answers", { "font-size": 14, fill: C.sub, opacity: 0 });
      TX(g, 640, 210, "(Fig. 9: K = 5 to 25).", { "font-size": 14, fill: C.sub, opacity: 0 });
      S("rect", { x: 60, y: 430, width: 840, height: 50, rx: 8, fill: C.red, opacity: 0.1 }, g);
      TX(g, 480, 462, "Best agent 37.5%, best search system 40.7% - vertical web reasoning is unsolved.", { "font-size": 17, fill: C.ink, "text-anchor": "middle", "font-weight": 700, opacity: 0 });
      return { update: fadeAll(g) };
    });  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el && el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.background = C.bg;
    root.style.borderRadius = "14px";
    root.style.overflow = "hidden";
    if (el) el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block" }, root);
    TX(svg, 40, 54, "WebWalker: Benchmarking LLMs in Web Traversal", { "font-size": 18, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Jialong Wu, Wenbiao Yin, Yong Jiang, et al. · Tongyi Lab, Alibaba Group · ACL 2025", { "font-size": 17, fill: C.sub });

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