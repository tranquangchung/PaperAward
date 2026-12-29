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
  step("Tulu 3 post-trains Llama 3.1 bases through four open stages: data curation, SFT, preference tuning, then RLVR.", "All data, code and checkpoints released; 8B, 70B and 405B follow the identical recipe.", function (g) {
    head(g, "One Recipe, Four Stages");
    var names = ["Llama 3.1 base", "1  Curate data", "2  SFT on mixtures", "3  Length-norm DPO", "4  RLVR (PPO)"];
    var cols = [C.dim, C.blue, C.teal, C.purple, C.orange];
    var boxes = [], arrows = [];
    for (var i = 0; i < 5; i++) {
      var x = 40 + i * 182;
      boxes.push(S("rect", { x: x, y: 170, width: 162, height: 76, rx: 10, fill: C.bg, stroke: cols[i], "stroke-width": 2 }, g));
      boxes.push(TX(g, x + 81, 202, names[i], { "font-size": 13, "font-weight": 700, fill: cols[i], "text-anchor": "middle" }));
      boxes.push(TX(g, x + 81, 226, i === 0 ? "pretrained weights" : ["", "8-gram rules", "ablated proportions", "354k judged pairs", "verifiable rewards"][i], { "font-size": 11, fill: C.sub, "text-anchor": "middle" }));
      if (i < 4) arrows.push(arrow(g, x + 164, 208, x + 180, 208, C.line));
    }
    var loop = arrow(g, 310, 260, 490, 260, C.teal);
    var loopTx = TX(g, 400, 282, "on-policy SFT outputs reused as preference candidates", { "font-size": 12, fill: C.teal, "text-anchor": "middle" });
    S("line", { x1: 40, y1: 316, x2: 920, y2: 316, stroke: C.line, "stroke-width": 1 }, g);
    var res = [
      ["Tulu 3 8B", "65.1 avg", C.teal],
      ["Tulu 3 70B", "76.2 avg", C.purple],
      ["Tulu 3 405B", "rivals GPT-4o", C.orange]
    ];
    var resTx = [];
    for (var j = 0; j < 3; j++) {
      resTx.push(TX(g, 120 + j * 300, 352, res[j][0], { "font-size": 15, "font-weight": 800, fill: C.ink }));
      resTx.push(TX(g, 120 + j * 300, 376, res[j][1], { "font-size": 14, "font-weight": 700, fill: res[j][2] }));
    }
    chip(g, 40, 430, 880, 44, "A FULLY OPEN POST-TRAINING RECIPE AT EVERY SCALE", C.orange);
    return {
      update: function (tt) {
        for (var i = 0; i < boxes.length; i++) boxes[i].setAttribute("opacity", clamp((tt - ((i / 3) | 0) * 0.08) / 0.25, 0, 1));
        for (var a = 0; a < arrows.length; a++) arrows[a].setAttribute("opacity", clamp((tt - 0.3 - a * 0.08) / 0.2, 0, 1));
        loop.setAttribute("opacity", clamp((tt - 0.6) / 0.2, 0, 1));
        loopTx.setAttribute("opacity", clamp((tt - 0.65) / 0.2, 0, 1));
        for (var r = 0; r < resTx.length; r++) resTx[r].setAttribute("opacity", clamp((tt - 0.75) / 0.2, 0, 1));
      }
    };
  });
  step("Stage 1 decontaminates every source with 8-gram rules; stage 2 fine-tunes on a mixture whose proportions were ablated.", "Any set overlapping >50% of a test example, or >2% of eval instances, is dropped before training.", function (g) {
    head(g, "Curate, Decontaminate, Then Mix");
    S("rect", { x: 40, y: 130, width: 400, height: 250, rx: 10, fill: C.bg, stroke: C.red, "stroke-width": 2 }, g);
    TX(g, 60, 160, "DECONTAMINATION RULES", { "font-size": 14, "font-weight": 800, fill: C.red });
    TX(g, 60, 196, "1.  match 8-grams against each eval set", { "font-size": 13, fill: C.ink });
    TX(g, 60, 220, "     drop if > 50% of a test example matches", { "font-size": 12, fill: C.sub });
    TX(g, 60, 252, "2.  dataset-level overlap check", { "font-size": 13, fill: C.ink });
    TX(g, 60, 276, "     drop any source covering > 2% of", { "font-size": 12, fill: C.sub });
    TX(g, 60, 296, "     evaluation instances", { "font-size": 12, fill: C.sub });
    TX(g, 60, 336, "leakage would inflate every score downstream", { "font-size": 12, "font-style": "italic", fill: C.dim });
    S("rect", { x: 470, y: 130, width: 450, height: 250, rx: 10, fill: C.bg, stroke: C.teal, "stroke-width": 2 }, g);
    TX(g, 490, 160, "SFT MIXTURE (WEIGHTS ABLATED)", { "font-size": 14, "font-weight": 800, fill: C.teal });
    var mix = [
      ["persona math (MATH/GSM)", 0.9, C.orange],
      ["code (Evol, NuminaMath)", 0.75, C.blue],
      ["instruction following", 0.7, C.teal],
      ["WildChat", 0.6, C.purple],
      ["FLAN v2", 0.55, C.blue],
      ["Aya multilingual", 0.45, C.teal],
      ["safety (WildGuard/JB)", 0.35, C.red]
    ];
    var bars = [];
    for (var i = 0; i < mix.length; i++) {
      var y = 182 + i * 26;
      TX(g, 490, y + 12, mix[i][0], { "font-size": 12, fill: C.ink });
      bars.push(S("rect", { x: 680, y: y, width: 0, height: 14, rx: 4, fill: mix[i][2] }, g));
    }
    chip(g, 40, 430, 880, 44, "CLEAN DATA FIRST, AN ABLATED MIXTURE SECOND", C.teal);
    return {
      update: function (tt) {
        for (var i = 0; i < bars.length; i++) bars[i].setAttribute("width", 210 * mix[i][1] * ease(clamp((tt - 0.15 - i * 0.07) / 0.3, 0, 1)));
      }
    };
  });
  step("Stage 3 samples four responses per prompt from a model pool that includes the SFT model's own outputs, then GPT-4o judges each.", "354,192 preference instances: >270k for 8B, >330k for 70B, rated 1-5 on four criteria.", function (g) {
    head(g, "The Model Grades Its Own Homework");
    var flow = [
      ["prompts", "selected for diversity", C.blue],
      ["4 responses / prompt", "pool models + on-policy SFT", C.purple],
      ["GPT-4o judge", "2024-08-06, scores 1-5", C.orange],
      ["chosen / rejected", "ranked into pairs", C.teal]
    ];
    var boxes = [], arrows = [];
    for (var i = 0; i < 4; i++) {
      var x = 40 + i * 232;
      boxes.push(S("rect", { x: x, y: 140, width: 200, height: 66, rx: 10, fill: C.bg, stroke: flow[i][2], "stroke-width": 2 }, g));
      boxes.push(TX(g, x + 100, 168, flow[i][0], { "font-size": 14, "font-weight": 800, fill: flow[i][2], "text-anchor": "middle" }));
      boxes.push(TX(g, x + 100, 190, flow[i][1], { "font-size": 11, fill: C.sub, "text-anchor": "middle" }));
      if (i < 3) arrows.push(arrow(g, x + 202, 173, x + 230, 173, C.line));
    }
    TX(g, 60, 246, "JUDGE CRITERIA", { "font-size": 13, "font-weight": 800, fill: C.ink });
    var crit = ["helpfulness", "instruction-following", "honesty", "truthfulness"];
    var chipsTx = [];
    for (var j = 0; j < 4; j++) {
      chipsTx.push(S("rect", { x: 60 + j * 218, y: 260, width: 200, height: 34, rx: 17, fill: C.bg, stroke: C.line, "stroke-width": 1 }, g));
      chipsTx.push(TX(g, 160 + j * 218, 282, crit[j], { "font-size": 13, fill: C.sub, "text-anchor": "middle" }));
    }
    var cnt = TX(g, 480, 348, "354,192 preference instances", { "font-size": 20, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
    var cnt2 = TX(g, 480, 376, ">270k mixed for 8B   |   >330k for 70B", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
    chip(g, 40, 430, 880, 44, "ON-POLICY CANDIDATES EXPOSE THE MODEL'S OWN FAILURES", C.purple);
    return {
      update: function (tt) {
        for (var i = 0; i < boxes.length; i++) boxes[i].setAttribute("opacity", clamp((tt - ((i / 3) | 0) * 0.12) / 0.25, 0, 1));
        for (var a = 0; a < arrows.length; a++) arrows[a].setAttribute("opacity", clamp((tt - 0.15 - a * 0.1) / 0.2, 0, 1));
        for (var c = 0; c < chipsTx.length; c++) chipsTx[c].setAttribute("opacity", clamp((tt - 0.45) / 0.25, 0, 1));
        cnt.setAttribute("opacity", clamp((tt - 0.65) / 0.2, 0, 1));
        cnt2.setAttribute("opacity", clamp((tt - 0.72) / 0.2, 0, 1));
      }
    };
  });
  step("Length-normalized DPO divides each log-ratio by the response's token count, so verbosity wins nothing.", "It beat SimPO, vanilla DPO and PPO-with-reward-model in the paper's sweep; lr 2.0e-7, linear schedule.", function (g) {
    head(g, "Divide by Length, Kill Verbosity Bias");
    TX(g, 60, 152, "plain DPO:      beta x log-ratio", { "font-size": 15, fill: C.sub });
    TX(g, 60, 184, "normalized:   (beta / |y|) x log-ratio", { "font-size": 15, "font-weight": 700, fill: C.teal });
    S("line", { x1: 430, y1: 132, x2: 430, y2: 200, stroke: C.line, "stroke-width": 1 }, g);
    TX(g, 460, 152, "short, correct answer", { "font-size": 13, fill: C.ink });
    TX(g, 460, 184, "long, padded answer", { "font-size": 13, fill: C.ink });
    var b1 = S("rect", { x: 640, y: 138, width: 0, height: 18, rx: 4, fill: C.teal }, g);
    var b2 = S("rect", { x: 640, y: 170, width: 0, height: 18, rx: 4, fill: C.red }, g);
    TX(g, 60, 236, "plain DPO rewards length; per-token scoring makes it neutral", { "font-size": 12, "font-style": "italic", fill: C.dim });
    S("line", { x1: 60, y1: 258, x2: 900, y2: 258, stroke: C.line, "stroke-width": 1 }, g);
    TX(g, 60, 286, "SWEEP ON ULTRAFEEDBACK (EARLY CHECKPOINT)", { "font-size": 13, "font-weight": 800, fill: C.ink });
    var sweep = [["DPO-norm", 0.95, C.teal], ["SimPO", 0.62, C.purple], ["DPO", 0.5, C.blue], ["PPO + RM", 0.42, C.red]];
    var bars = [];
    for (var i = 0; i < 4; i++) {
      var y = 302 + i * 27;
      TX(g, 60, y + 13, sweep[i][0], { "font-size": 13, "font-weight": 700, fill: sweep[i][2] });
      bars.push(S("rect", { x: 200, y: y, width: 0, height: 16, rx: 4, fill: sweep[i][2] }, g));
    }
    TX(g, 210, 412, "length-normalized DPO performed best overall", { "font-size": 12, fill: C.dim });
    chip(g, 40, 430, 880, 44, "SIMPLER THAN PPO, STRONGER THAN EVERY VARIANT TESTED", C.teal);
    return {
      update: function (tt) {
        b1.setAttribute("width", 240 * ease(clamp(tt / 0.3, 0, 1)));
        b2.setAttribute("width", 240 * ease(clamp((tt - 0.15) / 0.3, 0, 1)));
        for (var i = 0; i < bars.length; i++) bars[i].setAttribute("width", 620 * sweep[i][1] * ease(clamp((tt - 0.4 - i * 0.08) / 0.3, 0, 1)));
      }
    };
  });
  step("Stage 4 runs PPO against deterministic verifiers on ~30k prompts: alpha = 10 for a correct answer, 0 otherwise.", "GSM8K number extraction, MATH flexible matching, IFEval constraint templates; KL keeps other skills.", function (g) {
    head(g, "A Checker, Not a Reward Model");
    var flow = [
      ["~30k verifiable prompts", "GSM8K / MATH / IFEval", C.blue],
      ["policy samples", "async vLLM rollouts", C.purple],
      ["verifier", "deterministic check", C.orange],
      ["PPO update", "KL-anchored to reference", C.teal]
    ];
    var boxes = [], arrows = [];
    for (var i = 0; i < 4; i++) {
      var x = 40 + i * 232;
      boxes.push(S("rect", { x: x, y: 136, width: 200, height: 62, rx: 10, fill: C.bg, stroke: flow[i][2], "stroke-width": 2 }, g));
      boxes.push(TX(g, x + 100, 162, flow[i][0], { "font-size": 13, "font-weight": 800, fill: flow[i][2], "text-anchor": "middle" }));
      boxes.push(TX(g, x + 100, 184, flow[i][1], { "font-size": 11, fill: C.sub, "text-anchor": "middle" }));
      if (i < 3) arrows.push(arrow(g, x + 202, 167, x + 230, 167, C.line));
    }
    var checks = [
      ["GSM8K", "extract final number, compare", C.blue],
      ["MATH", "flexible answer matching", C.purple],
      ["IFEval", "constraint-template verdicts", C.teal]
    ];
    var cboxes = [];
    for (var j = 0; j < 3; j++) {
      var y = 232 + j * 44;
      cboxes.push(S("rect", { x: 60, y: y, width: 430, height: 36, rx: 8, fill: C.bg, stroke: checks[j][2], "stroke-width": 1 }, g));
      cboxes.push(TX(g, 76, y + 23, checks[j][0], { "font-size": 13, "font-weight": 800, fill: checks[j][2] }));
      cboxes.push(TX(g, 160, y + 23, checks[j][1], { "font-size": 12, fill: C.sub }));
    }
    var rw = TX(g, 560, 256, "correct  ->  reward alpha = 10", { "font-size": 15, "font-weight": 700, fill: C.teal });
    var rw2 = TX(g, 560, 288, "wrong    ->  reward 0", { "font-size": 15, "font-weight": 700, fill: C.red });
    var note = TX(g, 560, 330, "value init: general RM beat anchored DPO", { "font-size": 12, "font-style": "italic", fill: C.dim });
    var note2 = TX(g, 560, 352, "low beta over-optimizes: more KL, lower averages", { "font-size": 12, "font-style": "italic", fill: C.dim });
    TX(g, 60, 396, "target skills rise; the rest of the suite holds steady", { "font-size": 13, fill: C.ink });
    chip(g, 40, 430, 880, 44, "VERIFIABLE DOMAINS GET A CLEANER SIGNAL THAN ANY RM", C.orange);
    return {
      update: function (tt) {
        for (var i = 0; i < boxes.length; i++) boxes[i].setAttribute("opacity", clamp((tt - ((i / 3) | 0) * 0.1) / 0.25, 0, 1));
        for (var a = 0; a < arrows.length; a++) arrows[a].setAttribute("opacity", clamp((tt - 0.12 - a * 0.08) / 0.2, 0, 1));
        for (var c = 0; c < cboxes.length; c++) cboxes[c].setAttribute("opacity", clamp((tt - 0.35 - c * 0.05) / 0.2, 0, 1));
        rw.setAttribute("opacity", clamp((tt - 0.55) / 0.2, 0, 1));
        rw2.setAttribute("opacity", clamp((tt - 0.62) / 0.2, 0, 1));
        note.setAttribute("opacity", clamp((tt - 0.72) / 0.2, 0, 1));
        note2.setAttribute("opacity", clamp((tt - 0.78) / 0.2, 0, 1));
      }
    };
  });function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Tulu 3: Pushing Frontiers in Open Language Model Post-Training", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Curated SFT, GPT-4o-judged preference pairs, length-normalized DPO, and verifier-driven RLVR.", { "font-size": 16, fill: C.sub });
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

