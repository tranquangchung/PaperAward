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
  function lerp(a, b, t) { return a + (b - a) * t; }
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d",
    teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0", purple: "#a78bfa"
  };
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function arrow(g, x1, y1, x2, y2, col) {
    var ag = S("g", {}, g);
    var col2 = col || C.sub;
    var dx = x2 - x1, dy = y2 - y1, len = Math.sqrt(dx * dx + dy * dy) || 1;
    var ux = dx / len, uy = dy / len;
    var bx = x2 - 12 * ux, by = y2 - 12 * uy;
    S("line", { x1: x1, y1: y1, x2: bx, y2: by, stroke: col2, "stroke-width": 2 }, ag);
    var px = -uy, py = ux;
    S("path", { d: "M " + x2 + " " + y2 + " L " + (bx + 5 * px) + " " + (by + 5 * py) + " L " + (bx - 5 * px) + " " + (by - 5 * py) + " Z", fill: col2 }, ag);
    return ag;
  }
  function chip(g, x, y, w, h, label, col) {
    var gg = S("g", {}, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "none", stroke: col || C.line, "stroke-width": 2 }, gg);
    TX(gg, x + w / 2, y + h / 2 + 5, label, { "font-size": 14, fill: col || C.sub, "text-anchor": "middle", "font-weight": 700 });
    return gg;
  }
  function head(g, s) { TX(g, 40, 128, s, { "font-size": 22, "font-weight": 800, fill: C.ink }); }
  step("BLINK tests 14 perception tasks humans answer in a blink; frontier models lag ~45 points.", "See but not perceive.", (g) => {
    head(g, "The perception gap on BLINK (test set)");
    var bars = [["Human", 95.7, C.teal], ["GPT-4o", 59.0, C.orange], ["GPT-4V", 51.3, C.blue], ["Random", 38.1, C.dim]];
    S("line", { x1: 90, y1: 430, x2: 700, y2: 430, stroke: C.line, "stroke-width": 2 }, g);
    var rects = [], vals = [];
    for (var i = 0; i < bars.length; i++) {
      var h = bars[i][1] * 2.5, x = 130 + i * 140;
      var r = S("rect", { x: x, y: 430 - h, width: 80, height: h, fill: bars[i][2], opacity: 0.85 }, g);
      rects.push(r);
      var v = TX(g, x + 40, 430 - h - 10, bars[i][1].toFixed(1) + "%", { "font-size": 13, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      vals.push(v);
      TX(g, x + 40, 454, bars[i][0], { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
    }
    var hc = chip(g, 165, 470, 460, 40, "SEEING IS NOT PERCEIVING", C.red);
    return { update: function (tt) {
      var k = ease(clamp(tt * 1.6, 0, 1));
      for (var i = 0; i < rects.length; i++) {
        var h = bars[i][1] * 2.5 * k;
        rects[i].setAttribute("height", h);
        rects[i].setAttribute("y", 430 - h);
        vals[i].setAttribute("opacity", k);
      }
      hc.setAttribute("opacity", ease(clamp(tt * 2 - 1, 0, 1)));
    } };
  });
  step("A blind GPT-4 reading dense captions beats GPT-4V on MMBench - knowledge, not vision.", "The loophole BLINK closes.", (g) => {
    head(g, "Can a blind model pass? Sometimes.");
    S("rect", { x: 40, y: 180, width: 150, height: 70, rx: 8, fill: "none", stroke: C.line, "stroke-width": 2 }, g);
    TX(g, 115, 212, "image", { "font-size": 14, "font-weight": 700, fill: C.sub, "text-anchor": "middle" });
    TX(g, 115, 234, "(with prompt)", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
    arrow(g, 195, 215, 240, 215, C.sub);
    S("rect", { x: 245, y: 180, width: 190, height: 70, rx: 8, fill: "none", stroke: C.purple, "stroke-width": 2 }, g);
    TX(g, 340, 212, "GPT-4V", { "font-size": 14, "font-weight": 700, fill: C.purple, "text-anchor": "middle" });
    TX(g, 340, 234, "dense caption", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    arrow(g, 440, 215, 485, 215, C.sub);
    S("rect", { x: 490, y: 180, width: 190, height: 70, rx: 8, fill: "none", stroke: C.orange, "stroke-width": 2 }, g);
    TX(g, 585, 212, "GPT-4 text-only", { "font-size": 14, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
    TX(g, 585, 234, "answers blind", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    S("rect", { x: 90, y: 290, width: 320, height: 96, rx: 8, fill: "none", stroke: C.red, "stroke-width": 2 }, g);
    TX(g, 110, 320, "MMBench: blind WINS", { "font-size": 14, "font-weight": 700, fill: C.red });
    TX(g, 110, 348, "caption + LLM  80.8", { "font-size": 14, fill: C.ink });
    TX(g, 110, 372, "with images   75.1", { "font-size": 14, fill: C.dim });
    S("rect", { x: 450, y: 290, width: 320, height: 96, rx: 8, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
    TX(g, 470, 320, "BLINK: blind FAILS", { "font-size": 14, "font-weight": 700, fill: C.teal });
    TX(g, 470, 348, "caption + LLM  36.0", { "font-size": 14, fill: C.ink });
    TX(g, 470, 372, "random floor  38.1", { "font-size": 14, fill: C.dim });
    var hc = chip(g, 145, 420, 570, 40, "IF A CAPTION SUFFICES, VISION IS NEVER TESTED", C.orange);
    TX(g, 145, 486, "MMMU sits between: 47.2 blind vs 56.8 with images.", { "font-size": 13, fill: C.sub });
    return { update: function (tt) { hc.setAttribute("opacity", ease(clamp(tt * 2 - 0.9, 0, 1))); } };
  });
  step("14 tasks span pixel, mid, and image level; each is recast as multiple choice.", "Classical CV, re-examinable.", (g) => {
    head(g, "14 perception tasks, 3 tiers");
    var rows = [
      ["PIXEL", ["Visual corr.", "Reflectance", "Depth"], C.teal, 180],
      ["MID", ["Spatial", "Multi-view", "Jigsaw", "Localization", "Counting"], C.blue, 270],
      ["IMAGE", ["Art style", "Forensic", "IQ test", "Visual sim.", "Sem. corr.", "Func. corr."], C.purple, 360]
    ];
    for (var r = 0; r < rows.length; r++) {
      TX(g, 40, rows[r][3] + 20, rows[r][0], { "font-size": 13, "font-weight": 700, fill: rows[r][2] });
      var x = 150;
      for (var i = 0; i < rows[r][1].length; i++) {
        var w = rows[r][1][i].length * 7.2 + 18;
        chip(g, x, rows[r][3], w, 32, rows[r][1][i], rows[r][2]);
        x += w + 10;
      }
    }
    TX(g, 40, 430, "3.9K multiple-choice questions, 7.3K images; 1,901 validation / 1,906 test.", { "font-size": 14, fill: C.sub });
    TX(g, 40, 456, "Distractors built so option structure leaks no answer; random floor 38.09%.", { "font-size": 13, fill: C.dim });
    var hc = chip(g, 200, 472, 460, 40, "SOLVABLE 'WITHIN A BLINK' BY HUMANS", C.teal);
    return { update: function (tt) { hc.setAttribute("opacity", ease(clamp(tt * 2 - 0.9, 0, 1))); } };
  });
  step("Anatomy: circles mark regions; the model must ground the question and pick an option.", "One question, three seconds.", (g) => {
    head(g, "Anatomy of a BLINK question");
    S("rect", { x: 40, y: 175, width: 260, height: 190, rx: 8, fill: "none", stroke: C.line, "stroke-width": 2 }, g);
    S("ellipse", { cx: 115, cy: 245, rx: 14, ry: 14, fill: "none", stroke: C.red, "stroke-width": 2.5 }, g);
    S("ellipse", { cx: 225, cy: 285, rx: 14, ry: 14, fill: "none", stroke: C.red, "stroke-width": 2.5 }, g);
    TX(g, 115, 215, "mug", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    TX(g, 225, 320, "keyboard", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    TX(g, 170, 350, "relative depth task", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
    arrow(g, 305, 270, 350, 270, C.sub);
    S("rect", { x: 355, y: 175, width: 300, height: 190, rx: 8, fill: "none", stroke: C.line, "stroke-width": 2 }, g);
    TX(g, 375, 205, "Which object is closer to", { "font-size": 14, fill: C.ink });
    TX(g, 375, 227, "the camera?", { "font-size": 14, fill: C.ink });
    TX(g, 375, 262, "A) the mug", { "font-size": 14, fill: C.teal, "font-weight": 700 });
    TX(g, 375, 288, "B) the keyboard", { "font-size": 14, fill: C.sub });
    TX(g, 375, 314, "C) same distance", { "font-size": 14, fill: C.sub });
    TX(g, 375, 348, "gold = A (exact-match scoring)", { "font-size": 12, fill: C.dim });
    S("rect", { x: 675, y: 175, width: 145, height: 190, rx: 8, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
    TX(g, 747, 215, "Human", { "font-size": 14, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
    TX(g, 747, 245, "< 1 sec", { "font-size": 13, fill: C.ink, "text-anchor": "middle" });
    TX(g, 747, 275, "99.2%", { "font-size": 16, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
    TX(g, 747, 305, "on depth", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
    TX(g, 40, 400, "Visual prompts: 10px red circles win on average (size and color both matter).", { "font-size": 13, fill: C.sub });
    var hc = chip(g, 175, 430, 510, 40, "MCQ = EXACT SCORING, NO JUDGE, NO GENERATION", C.blue);
    return { update: function (tt) { hc.setAttribute("opacity", ease(clamp(tt * 2 - 0.9, 0, 1))); } };
  });
  step("Seventeen MLLMs evaluated at temperature 0; open 7B models hover at chance level.", "The leaderboard nobody wants.", (g) => {
    head(g, "Test-set accuracy, all 17 models");
    var rows = [["Human", 95.7, C.teal], ["GPT-4o", 59.0, C.orange], ["GPT-4 Turbo", 53.9, C.blue], ["GPT-4V", 51.3, C.blue], ["LLaVA-1.6-34B", 45.1, C.dim], ["Gemini Pro", 45.7, C.blue], ["Claude 3 Opus", 44.1, C.dim], ["Open 7B/13B", 38.5, C.dim], ["Random", 38.1, C.dim]];
    for (var i = 0; i < rows.length; i++) {
      var y = 168 + i * 33, w = rows[i][1] * 6.2;
      TX(g, 40, y + 14, rows[i][0], { "font-size": 13, fill: i === 0 ? C.teal : C.sub, "font-weight": i === 0 ? 700 : 400 });
      S("rect", { x: 190, y: y, width: w, height: 18, fill: rows[i][2], opacity: 0.8 }, g);
      TX(g, 198 + w, y + 14, rows[i][1].toFixed(1), { "font-size": 12, fill: C.sub });
    }
    S("line", { x1: 426, y1: 160, x2: 426, y2: 470, stroke: C.red, "stroke-width": 1.5, "stroke-dasharray": "5,5" }, g);
    TX(g, 430, 486, "random floor 38.1%", { "font-size": 12, fill: C.red });
    var hc = chip(g, 540, 300, 300, 40, "STALLS 45 PTS BELOW", C.red);
    return { update: function (tt) { hc.setAttribute("opacity", ease(clamp(tt * 2 - 0.9, 0, 1))); } };
  });
  step("Diagnosis: captions cannot substitute, specialists nearly match humans, errors are perceptual.", "Perception is the gap.", (g) => {
    head(g, "What the analyses show");
    var cols = [
      ["Caption ablation", C.orange, ["MMBench blind: 80.8 wins", "BLINK blind: 36.0", "= random guessing", "=> BLINK needs pixels"]],
      ["Specialists", C.teal, ["DepthAnything 97.6", "DIFT 96.5 (corr.)", "beat best MLLM 18-57%", "=> skills are learnable"]],
      ["GPT-4V errors", C.red, ["24.2% fine patterns", "20.0% circle locations", "8.6% style / 5.7% grounding", "=> hallucinated seeing"]]
    ];
    for (var i = 0; i < 3; i++) {
      var x = 40 + i * 275;
      S("rect", { x: x, y: 175, width: 255, height: 200, rx: 8, fill: "none", stroke: cols[i][1], "stroke-width": 2 }, g);
      TX(g, x + 16, 205, cols[i][0], { "font-size": 15, "font-weight": 700, fill: cols[i][1] });
      for (var j = 0; j < cols[i][2].length; j++) {
        TX(g, x + 16, 240 + j * 30, cols[i][2][j], { "font-size": 13, fill: j === 3 ? C.ink : C.sub, "font-weight": j === 3 ? 700 : 400 });
      }
    }
    TX(g, 40, 408, "Self-consistency does not rescue it: 48.4% over 5 sampled runs vs 51.3% greedy.", { "font-size": 13, fill: C.dim });
    var hc = chip(g, 155, 440, 550, 42, "PERCEPTION, NOT KNOWLEDGE, IS THE UNSOLVED GAP", C.teal);
    return { update: function (tt) { hc.setAttribute("opacity", ease(clamp(tt * 2 - 0.9, 0, 1))); } };
  });function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "BLINK: Multimodal Large Language Models Can See but Not Perceive", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "14 perception tasks as multiple choice; humans 95.7%, GPT-4V 51.3% - seeing is not perceiving.", { "font-size": 16, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      return { g: g, api: st.build(g) };
    });
    var stx = document.createElement("style");
    stx.textContent =
      ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-ctl button:active{transform:translateY(1px)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;color:#04231c}";
    root.appendChild(stx);
    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    root.appendChild(ctl);
    var bPrev = document.createElement("button");
    bPrev.className = "pwa-nav"; bPrev.textContent = "◀ Prev"; bPrev.setAttribute("aria-label", "Previous step");
    var bPlay = document.createElement("button");
    bPlay.className = "pwa-play"; bPlay.textContent = "Pause"; bPlay.setAttribute("aria-label", "Play / pause");
    var bNext = document.createElement("button");
    bNext.className = "pwa-nav"; bNext.textContent = "Next ▶"; bNext.setAttribute("aria-label", "Next step");
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da;min-width:0;";
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;";
    ctl.appendChild(bPrev); ctl.appendChild(bPlay); ctl.appendChild(bNext);
    ctl.appendChild(capTx); ctl.appendChild(indTx);
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var qStep = parseInt(new URLSearchParams(location.search).get("step"), 10);
    if (!isNaN(qStep)) { idx = clamp(qStep - 1, 0, scenes.length - 1); t = 1; playing = false; }
    else if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }
    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      footerTx.textContent = STEPS[idx].footer;
      capTx.textContent = STEPS[idx].caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    var DUR = 2600, HOLD = 500;
    function tick(ts) {
      raf = requestAnimationFrame(tick);
      if (last === null) { last = ts; return; }
      var dt = ts - last; last = ts;
      if (!playing) return;
      t += dt / DUR;
      if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      render();
    }
    bPrev.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = playing ? 0 : 1; render(); };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = playing ? 0 : 1; render(); };
    bPlay.onclick = function () { playing = !playing; last = null; if (playing && t >= 1) t = 0; render(); };
    render();
    raf = requestAnimationFrame(tick);
    el._pwaDestroy = function () { cancelAnimationFrame(raf); el.innerHTML = ""; el._pwaDestroy = null; };
    return { destroy: el._pwaDestroy };
  }

  window.PaperAnim = { mount: mount };
})();

