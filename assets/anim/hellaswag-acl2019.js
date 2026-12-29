// HellaSwag: Can a Machine Really Finish Your Sentence? (ACL 2019)
// 6 scenes: task format, AF loop, data sources, Goldilocks zone, Table 1, commonsense gap
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  function S(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function TX(parent, x, y, str, attrs) {
    var a = { x: x, y: y, fill: "#9aa8b6", "font-size": 16 };
    for (var k in attrs) a[k] = attrs[k];
    var t = S("text", a, parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d",
    teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0"
  };
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ---- scenes ---- */
  step("Scene 1: a problem = context + 4 endings",
    "Four-way choice · random guessing scores 25% · AF keeps only endings that fool the best model.",
    function (g) {
      TX(g, 40, 128, "Scene 1 · A sentence-completion problem", { "font-size": 20, "font-weight": 700, fill: C.ink });
      S("rect", { x: 60, y: 150, width: 840, height: 112, rx: 10, fill: "#131a22", stroke: C.line }, g);
      TX(g, 80, 176, "CONTEXT  (grounded in a real WikiHow how-to)", { "font-size": 13, fill: C.dim, "letter-spacing": "1" });
      TX(g, 80, 204, "\"To fold a paper airplane, start by placing the sheet face down. Fold it in", { "font-size": 16, fill: C.sub });
      TX(g, 80, 228, "half lengthwise, then unfold. Fold the top corners down to meet the crease.\"", { "font-size": 16, fill: C.sub });
      var ends = [
        ["A", "…then fold it in half along the crease so the wings sit flat.", true],
        ["B", "…then fold the paper in half and mail it to a friend.", false],
        ["C", "…repeat the same process for the second sheet of paper.", false],
        ["D", "…once the crease is set, store the sheet flat in a drawer.", false]
      ];
      var boxes = [];
      ends.forEach(function (e, i) {
        var col = i % 2, row = Math.floor(i / 2);
        var x = 60 + col * 430, y = 292 + row * 96;
        var grp = S("g", { opacity: 0 }, g);
        S("rect", { x: x, y: y, width: 410, height: 84, rx: 9, fill: "#131a22", stroke: e[2] ? C.teal : C.red, "stroke-width": e[2] ? 2 : 1 }, grp);
        TX(grp, x + 16, y + 26, e[0] + (e[2] ? "  ✓ true" : "  ✗ machine-written"), { "font-size": 13, fill: e[2] ? C.teal : C.red, "font-weight": 700 });
        TX(grp, x + 16, y + 52, e[1], { "font-size": 14, fill: C.ink });
        TX(grp, x + 16, y + 72, e[2] ? "the situation this describes" : "plausible words, wrong situation", { "font-size": 12, fill: C.dim });
        boxes.push(grp);
      });
      return {
        update: function (t) {
          boxes.forEach(function (b, i) {
            b.setAttribute("opacity", ease(clamp((t - 0.25 - i * 0.13) * 2.4, 0, 1)));
          });
        }
      };
    });

  step("Scene 2: Adversarial Filtering forges the wrong answers",
    "Iterate: generate → train discriminator → replace its easy wins → repeat until it converges.",
    function (g) {
      TX(g, 40, 128, "Scene 2 · Adversarial Filtering (AF)", { "font-size": 20, "font-weight": 700, fill: C.ink });
      var flow = [
        ["1 · GENERATE", "GPT samples wrong endings", null, C.blue, 60],
        ["2 · DISCRIMINATE", "BERT finds its easy wins", null, C.orange, 380],
        ["3 · REPLACE", "drop easy negatives,", "add fresh ones", C.teal, 700]
      ];
      flow.forEach(function (f) {
        var w = 220;
        S("rect", { x: f[4], y: 175, width: w, height: 92, rx: 10, fill: "#131a22", stroke: f[3], "stroke-width": 1.5 }, g);
        TX(g, f[4] + 16, 203, f[0], { "font-size": 14, "font-weight": 700, fill: f[3] });
        TX(g, f[4] + 16, 228, f[1], { "font-size": 13, fill: C.sub });
        if (f[2]) TX(g, f[4] + 16, 248, f[2], { "font-size": 13, fill: C.sub });
      });
      [[280, 380], [600, 700]].forEach(function (a) {
        S("line", { x1: a[0], y1: 221, x2: a[1] - 8, y2: 221, stroke: C.dim, "stroke-width": 1.5 }, g);
        S("polygon", { points: (a[1] - 8) + ",216 " + (a[1] - 8) + ",226 " + a[1] + ",221", fill: C.dim }, g);
      });
      S("path", { d: "M 810 175 C 810 150, 170 150, 170 168", fill: "none", stroke: C.dim, "stroke-width": 1.5, "stroke-dasharray": "5 4" }, g);
      S("polygon", { points: "165,166 175,166 170,174", fill: C.dim }, g);
      TX(g, 430, 152, "repeat rounds", { "font-size": 13, fill: C.dim });
      var base = 452, maxH = 170;
      var bars = [
        ["AF with SWAG-LM generations", 0.75, C.dim, "plateau ~75%", 240],
        ["AF with GPT generations", 0.28, C.teal, "< 30%", 620]
      ];
      var rects = [], vals = [];
      bars.forEach(function (b, i) {
        var h = b[1] * maxH * 1.18;
        rects.push(S("rect", { x: b[4], y: base, width: 130, height: 0, rx: 4, fill: b[2] }, g));
        vals.push(TX(g, b[4] + 65, base - h + 26, b[3], { "font-size": 16, "font-weight": 800, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
        TX(g, b[4] + 65, base + 24, b[0], { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      });
      TX(g, 60, 292, "Final discriminator accuracy on the filtered data:", { "font-size": 14, fill: C.sub });
      S("line", { x1: 60, y1: base, x2: 900, y2: base, stroke: C.line }, g);
      return {
        update: function (t) {
          var pp = ease(clamp(t * 2.2, 0, 1));
          rects.forEach(function (r, i) {
            var h = bars[i][1] * maxH * 1.18 * pp;
            r.setAttribute("height", h);
            r.setAttribute("y", base - h);
            vals[i].setAttribute("y", base - h + 26);
            vals[i].setAttribute("opacity", ease(clamp((t - 0.45) * 3, 0, 1)));
          });
        }
      };
    });

  step("Scene 3: from raw text to 70k problems",
    "Two grounded sources → GPT endings + AF filtering → 70k problems: 10k val, 10k test, rest train.",
    function (g) {
      TX(g, 40, 128, "Scene 3 · Where the data comes from", { "font-size": 20, "font-weight": 700, fill: C.ink });
      var srcs = [
        ["WikiHow how-tos", "80k articles scraped → best 45k kept", "by worker agreement", 175, C.blue],
        ["ActivityNet captions", "25k video-caption contexts,", "scored by a Naive Bayes judge", 305, C.orange]
      ];
      var cards = [];
      srcs.forEach(function (s) {
        var grp = S("g", { opacity: 0 }, g);
        S("rect", { x: 60, y: s[3], width: 340, height: 96, rx: 10, fill: "#131a22", stroke: s[4], "stroke-width": 1.5 }, grp);
        TX(grp, 80, s[3] + 32, s[0], { "font-size": 17, "font-weight": 700, fill: C.ink });
        TX(grp, 80, s[3] + 58, s[1], { "font-size": 13, fill: C.sub });
        TX(grp, 80, s[3] + 78, s[2], { "font-size": 13, fill: C.sub });
        cards.push(grp);
      });
      var mid = S("g", { opacity: 0 }, g);
      S("rect", { x: 470, y: 230, width: 220, height: 110, rx: 10, fill: "#131a22", stroke: C.teal, "stroke-width": 1.5 }, mid);
      TX(mid, 490, 264, "GPT + AF", { "font-size": 17, "font-weight": 700, fill: C.teal });
      TX(mid, 490, 292, "endings generated &", { "font-size": 13, fill: C.sub });
      TX(mid, 490, 312, "hardened by filtering", { "font-size": 13, fill: C.sub });
      [[400, 470, 260], [400, 470, 300]].forEach(function (a) {
        S("line", { x1: a[0], y1: a[2], x2: a[1] - 8, y2: a[2], stroke: C.dim, "stroke-width": 1.5 }, g);
        S("polygon", { points: (a[1] - 8) + "," + (a[2] - 5) + " " + (a[1] - 8) + "," + (a[2] + 5) + " " + a[1] + "," + a[2], fill: C.dim }, g);
      });
      var big = S("g", { opacity: 0 }, g);
      TX(big, 800, 268, "70,000", { "font-size": 40, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
      TX(big, 800, 296, "problems", { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
      S("line", { x1: 690, y1: 285, x2: 736, y2: 285, stroke: C.dim, "stroke-width": 1.5 }, big);
      S("polygon", { points: "736,280 736,290 744,285", fill: C.dim }, big);
      var splits = TX(g, 60, 430, "10k validation  ·  10k test  ·  remainder training  (5k in-domain + 5k zero-shot per evaluation set)", { "font-size": 14, fill: C.dim, opacity: 0 });
      return {
        update: function (t) {
          cards.forEach(function (c, i) { c.setAttribute("opacity", ease(clamp((t - 0.1 - i * 0.15) * 2.4, 0, 1))); });
          mid.setAttribute("opacity", ease(clamp((t - 0.4) * 2.6, 0, 1)));
          big.setAttribute("opacity", ease(clamp((t - 0.55) * 3, 0, 1)));
          splits.setAttribute("opacity", ease(clamp((t - 0.7) * 3, 0, 1)));
        }
      };
    });

  step("Scene 4: tuning difficulty — the Goldilocks zone",
    "Two-sentence endings: ~40% for the best discriminator, yet humans still ace the task.",
    function (g) {
      TX(g, 40, 128, "Scene 4 · The Goldilocks zone", { "font-size": 20, "font-weight": 700, fill: C.ink });
      TX(g, 60, 160, "Discriminator accuracy after AF converged (WikiHow, BERT-Large discriminator)", { "font-size": 14, fill: C.sub });
      var base = 450, maxH = 170;
      var cols = [
        ["1-sentence ending", 0.35, "~35%", C.dim],
        ["2-sentence ending", 0.40, "~40%", C.teal],
        ["3-sentence ending", 0.50, "~50%", C.dim]
      ];
      var rects = [], vals = [];
      cols.forEach(function (c, i) {
        var x = 150 + i * 260, h = c[1] / 0.5 * maxH;
        rects.push(S("rect", { x: x, y: base, width: 140, height: 0, rx: 5, fill: c[3] }, g));
        vals.push([TX(g, x + 70, base - h + 28, c[2], { "font-size": 18, "font-weight": 800, fill: C.ink, "text-anchor": "middle", opacity: 0 }), h]);
      });
      cols.forEach(function (c, i) {
        TX(g, 150 + i * 260 + 70, base + 26, c[0], { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      });
      S("line", { x1: 60, y1: base, x2: 900, y2: base, stroke: C.line }, g);
      var note = S("g", { opacity: 0 }, g);
      S("rect", { x: 640, y: 150, width: 260, height: 120, rx: 10, fill: "#131a22", stroke: C.line }, note);
      TX(note, 660, 182, "Too short → too easy", { "font-size": 14, fill: C.dim });
      TX(note, 660, 208, "Too long → unfair", { "font-size": 14, fill: C.dim });
      TX(note, 660, 238, "Two sentences = just right", { "font-size": 15, "font-weight": 700, fill: C.teal });
      TX(note, 660, 260, "— the chosen default", { "font-size": 12, fill: C.dim });
      return {
        update: function (t) {
          rects.forEach(function (r, i) {
            var h = vals[i][1] * ease(clamp(t * 2.2, 0, 1));
            r.setAttribute("height", h);
            r.setAttribute("y", base - h);
            vals[i][0].setAttribute("y", base - h + 28);
            vals[i][0].setAttribute("opacity", ease(clamp((t - 0.45) * 3, 0, 1)));
          });
          note.setAttribute("opacity", ease(clamp((t - 0.6) * 3, 0, 1)));
        }
      };
    });

  step("Scene 5: Table 1 — every model fails",
    "Overall test accuracy (Table 1) · zero-shot costs every model ~5% more · chance = 25%.",
    function (g) {
      TX(g, 40, 128, "Scene 5 · Overall test accuracy (Table 1)", { "font-size": 20, "font-weight": 700, fill: C.ink });
      var rows = [
        ["fastText", 31.6, C.dim],
        ["ESIM + ELMo", 33.3, C.dim],
        ["BERT-Base", 40.5, C.blue],
        ["OpenAI GPT", 41.7, C.blue],
        ["BERT-Large", 47.3, C.orange],
        ["Human", 95.6, C.teal]
      ];
      var x0 = 210, wMax = 640, y0 = 158, gap = 48;
      var chX = x0 + wMax * 0.25;
      S("line", { x1: chX, y1: 146, x2: chX, y2: y0 + gap * rows.length - 6, stroke: C.dim, "stroke-width": 1, "stroke-dasharray": "4 4" }, g);
      TX(g, chX, 142, "chance 25%", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      var rects = [], vals = [];
      rows.forEach(function (r, i) {
        var y = y0 + i * gap;
        TX(g, x0 - 14, y + 20, r[0], { "font-size": 15, fill: C.ink, "text-anchor": "end" });
        rects.push(S("rect", { x: x0, y: y, width: 0, height: 26, rx: 5, fill: r[2] }, g));
        vals.push(TX(g, x0 + 10, y + 19, "", { "font-size": 15, "font-weight": 700, fill: r[2], opacity: 0 }));
      });
      return {
        update: function (t) {
          rows.forEach(function (r, i) {
            var pp = ease(clamp((t - i * 0.09) * 2.2, 0, 1));
            var w = wMax * (r[1] / 100) * pp;
            rects[i].setAttribute("width", w);
            vals[i].setAttribute("x", x0 + w + 10);
            vals[i].textContent = r[1].toFixed(1);
            vals[i].setAttribute("opacity", pp > 0.15 ? 1 : 0);
          });
        }
      };
    });

  step("Scene 6: the commonsense gap",
    "Humans 95.6% vs every machine below 50% — commonsense NLI stays unsolved.",
    function (g) {
      TX(g, 40, 128, "Scene 6 · The commonsense gap", { "font-size": 20, "font-weight": 700, fill: C.ink });
      var base = 448, maxH = 180;
      var bars = [
        ["Human", 0.956, C.teal, 300],
        ["BERT-Large (best machine)", 0.473, C.red, 560]
      ];
      var rects = [], vals = [], names = [];
      bars.forEach(function (b) {
        var h = b[1] * maxH;
        rects.push([S("rect", { x: b[3], y: base, width: 150, height: 0, rx: 6, fill: b[2] }, g), h]);
        vals.push([TX(g, b[3] + 75, base - h + 34, (b[1] * 100).toFixed(1) + "%", { "font-size": 26, "font-weight": 800, fill: C.ink, "text-anchor": "middle", opacity: 0 }), b[3] + 75, base]);
        names.push(TX(g, b[3] + 75, base + 28, b[0], { "font-size": 15, fill: C.sub, "text-anchor": "middle" }));
      });
      S("line", { x1: 60, y1: base, x2: 900, y2: base, stroke: C.line }, g);
      var gap = S("g", { opacity: 0 }, g);
      S("rect", { x: 120, y: 150, width: 720, height: 110, rx: 12, fill: "#131a22", stroke: C.line }, gap);
      TX(gap, 480, 184, "−48.3 points", { "font-size": 30, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
      TX(gap, 480, 212, "Humans ace HellaSwag while every model — BERT-Large, GPT, the AF", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      TX(gap, 480, 234, "discriminator itself — stalls below 50%; zero-shot slips another ~5%", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      return {
        update: function (t) {
          rects.forEach(function (r, i) {
            var h = r[1] * ease(clamp(t * 2.2, 0, 1));
            r[0].setAttribute("height", h);
            r[0].setAttribute("y", base - h);
            vals[i][0].setAttribute("y", base - h + 34);
            vals[i][0].setAttribute("opacity", ease(clamp((t - 0.45) * 3, 0, 1)));
          });
          gap.setAttribute("opacity", ease(clamp((t - 0.6) * 3, 0, 1)));
        }
      };
    });

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.background = C.bg;
    root.style.border = "1px solid #232c37";
    root.style.borderRadius = "14px";
    root.style.padding = "14px 16px 12px";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", role: "img" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, rx: 10, fill: C.bg }, svg);
    TX(svg, 40, 54, "HellaSwag: the commonsense gap", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "HellaSwag (ACL 2019) · Zellers, Holtzman, Bisk, Farhadi, Choi", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var grp = S("g", { display: "none" }, svg);
      return { st: st, g: grp, api: st.build(grp) };
    });
    var style = document.createElement("style");
    style.textContent =
      ".pwa-ctl button{min-height:44px}" +
      ".pwa-nav{background:#3b82f6;color:#fff;border:0;border-radius:8px;padding:8px 14px;font-size:15px;cursor:pointer}" +
      ".pwa-play{background:#2dd4bf;color:#0e1217;border:0;border-radius:8px;padding:8px 14px;font-size:15px;font-weight:700;cursor:pointer}";
    document.head.appendChild(style);
    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    ctl.style.cssText = "display:flex;gap:8px;align-items:center;margin-top:10px;flex-wrap:wrap";
    var prevB = document.createElement("button"); prevB.className = "pwa-nav"; prevB.textContent = "◀ Prev";
    var playB = document.createElement("button"); playB.className = "pwa-play"; playB.textContent = "Pause";
    var nextB = document.createElement("button"); nextB.className = "pwa-nav"; nextB.textContent = "Next ▶";
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da;line-height:1.35";
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:14px;color:" + C.dim;
    ctl.appendChild(prevB); ctl.appendChild(playB); ctl.appendChild(nextB); ctl.appendChild(capTx); ctl.appendChild(indTx);
    root.appendChild(ctl);
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var DUR = 2600, HOLD = 500;
    var q = new URLSearchParams(window.location.search);
    var qStep = parseInt(q.get("step"), 10);
    if (!isNaN(qStep)) { idx = clamp(qStep - 1, 0, scenes.length - 1); t = 1; playing = false; }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }
    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      footerTx.textContent = scenes[idx].st.footer;
      capTx.textContent = scenes[idx].st.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      playB.textContent = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      if (last == null) last = ts;
      var dt = ts - last; last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) {
          t = 0;
          idx = (idx + 1) % scenes.length;
        }
      }
      render();
      raf = requestAnimationFrame(tick);
    }
    prevB.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = 0; playing = true; last = null; };
    nextB.onclick = function () { idx = (idx + 1) % scenes.length; t = 0; playing = true; last = null; };
    playB.onclick = function () { playing = !playing; last = null; };
    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      el.innerHTML = "";
      if (style.parentNode) style.parentNode.removeChild(style);
    };
    render();
    raf = requestAnimationFrame(tick);
  }
  window.PaperAnim = { mount: mount };
})();