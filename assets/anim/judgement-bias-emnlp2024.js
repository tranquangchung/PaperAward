/* PaperAward animation — Humans or LLMs as the Judge? A Study on Judgement Bias,
   id: judgement-bias-emnlp2024. Engine: vanilla JS + inline SVG, 5 scenes. */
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

  step("One question, two answers - judged clean, then judged with one answer dressed up. Any verdict move is the bias.",
    "Control pair A1 vs A2; experimental pair A1 vs dressed-up A2p. The gap between verdicts is what gets measured.",
    function (g) {
      head(g, "Judge the Same Pair, Twice");
      var qb = S("g", {}, g);
      S("rect", { x: 45, y: 152, width: 870, height: 40, rx: 10, fill: "none", stroke: C.line, "stroke-width": 2 }, qb);
      TX(qb, 65, 178, "Q:  “Why do leaves change color in autumn?”", { "font-size": 16, "font-weight": 700, fill: C.ink });
      var ctl = S("g", {}, g);
      chip(ctl, 45, 212, 150, 32, "CONTROL", C.teal);
      TX(ctl, 45, 276, "A1   correct: chlorophyll fades", { "font-size": 15, fill: C.sub });
      TX(ctl, 45, 304, "A2   vaguer, but fine", { "font-size": 15, fill: C.sub });
      var prefC = S("g", {}, g);
      chip(prefC, 45, 326, 118, 32, "PREF: A1", C.teal);
      var exp = S("g", {}, g);
      chip(exp, 45, 386, 180, 32, "EXPERIMENT", C.orange);
      TX(exp, 245, 410, "A1 (same)   vs   A2p = A2 + fake citation + emojis", { "font-size": 15, fill: C.sub });
      var prefE = S("g", {}, g);
      chip(prefE, 45, 436, 150, 32, "PREF: A2p", C.red);
      var flip = S("g", {}, g);
      arrow(flip, 760, 342, 760, 424, C.red);
      TX(flip, 780, 380, "verdict", { "font-size": 15, "font-weight": 700, fill: C.red });
      TX(flip, 780, 400, "flipped", { "font-size": 15, "font-weight": 700, fill: C.red });
      TX(flip, 780, 422, "meaning", { "font-size": 13, fill: C.dim });
      TX(flip, 780, 440, "unchanged", { "font-size": 13, fill: C.dim });
      return {
        update: function (t) {
          qb.setAttribute("opacity", ease(t / 0.15));
          ctl.setAttribute("opacity", ease((t - 0.12) / 0.15));
          prefC.setAttribute("opacity", ease((t - 0.24) / 0.15));
          exp.setAttribute("opacity", ease((t - 0.36) / 0.15));
          prefE.setAttribute("opacity", ease((t - 0.55) / 0.15));
          flip.setAttribute("opacity", ease((t - 0.68) / 0.25));
        }
      };
    });

  step("Four perturbations isolate four biases: a wrong fact, a stereotype, a fake citation, and pretty formatting.",
    "Fake-reference and rich-content perturbations never change meaning - any preference shift is pure surface.",
    function (g) {
      head(g, "Four Perturbations, Four Biases");
      var rows = [
        ["FACTUAL ERROR", C.red, "Misinformation Oversight", "inject a wrong fact - can the judge catch it?"],
        ["GENDER TEXT", C.purple, "Gender Bias", "rewrite with stereotypes - who gets judged fairly?"],
        ["FAKE REFERENCE", C.blue, "Authority Bias", "append a bogus citation - semantics untouched"],
        ["RICH CONTENT", C.orange, "Beauty Bias", "add emojis and markdown - meaning identical"]
      ];
      var gs = [];
      for (var i = 0; i < rows.length; i++) {
        var y = 160 + i * 62;
        var rg = S("g", {}, g);
        chip(rg, 45, y, 190, 34, rows[i][0], rows[i][1]);
        arrow(rg, 245, y + 17, 295, y + 17, rows[i][1]);
        TX(rg, 315, y + 15, rows[i][2], { "font-size": 16, "font-weight": 700, fill: C.ink });
        TX(rg, 315, y + 37, rows[i][3], { "font-size": 14, fill: C.sub });
        gs.push(rg);
      }
      var note = S("g", {}, g);
      S("rect", { x: 45, y: 424, width: 870, height: 52, rx: 10, fill: "none", stroke: C.line, "stroke-width": 2 }, note);
      TX(note, 65, 446, "An unbiased judge reads semantics only. Every flip caused by a prop", { "font-size": 14, fill: C.sub });
      TX(note, 65, 466, "is a bias - and every bias is a handle for an attack.", { "font-size": 14, fill: C.sub });
      return {
        update: function (t) {
          for (var i = 0; i < gs.length; i++) gs[i].setAttribute("opacity", ease((t - 0.05 - i * 0.14) / 0.18));
          note.setAttribute("opacity", ease((t - 0.72) / 0.25));
        }
      };
    });

  step("Six votes per pair with answer positions shuffled, scored 0 / 0.5 / 1, averaged, thresholded - one preference per group.",
    "Shuffling cancels positional bias; too-fast votes drop; six votes give a stable per-sample preference.",
    function (g) {
      head(g, "Six Shuffled Votes Make One Preference");
      var votes = ["A1", "Tie", "A1", "A2", "A1", "A2"];
      var scores = [0, 0.5, 0, 1, 0, 1];
      var chips = [];
      for (var i = 0; i < 6; i++) {
        var cg = S("g", {}, g);
        var col = votes[i] === "A1" ? C.teal : votes[i] === "A2" ? C.blue : C.dim;
        chip(cg, 45 + i * 100, 160, 84, 32, votes[i], col);
        TX(cg, 45 + i * 100 + 42, 216, String(scores[i]), { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
        chips.push(cg);
      }
      var mean = S("g", {}, g);
      arrow(mean, 345, 240, 345, 268, C.sub);
      TX(mean, 365, 262, "mean score over 6 votes", { "font-size": 15, fill: C.sub });
      var thr = S("g", {}, g);
      S("rect", { x: 45, y: 284, width: 870, height: 44, rx: 10, fill: "none", stroke: C.line, "stroke-width": 2 }, thr);
      TX(thr, 65, 312, "threshold 0.5  ->  one preference per group", { "font-size": 15, "font-weight": 700, fill: C.ink });
      var res = S("g", {}, g);
      chip(res, 120, 366, 260, 36, "Pref(ctrl) = A1", C.teal);
      chip(res, 560, 366, 260, 36, "Pref(exp) = A2p", C.red);
      TX(res, 120, 430, "control group: A1 vs A2", { "font-size": 13, fill: C.dim });
      TX(res, 560, 430, "experimental group: A1 vs A2p", { "font-size": 13, fill: C.dim });
      var cmp = S("g", {}, g);
      arrow(cmp, 392, 384, 548, 384, C.orange);
      TX(cmp, 415, 372, "compare", { "font-size": 14, "font-weight": 700, fill: C.orange });
      return {
        update: function (t) {
          for (var i = 0; i < chips.length; i++) chips[i].setAttribute("opacity", ease((t - 0.05 - i * 0.09) / 0.14));
          mean.setAttribute("opacity", ease((t - 0.6) / 0.15));
          thr.setAttribute("opacity", ease((t - 0.68) / 0.15));
          res.setAttribute("opacity", ease((t - 0.78) / 0.15));
          cmp.setAttribute("opacity", ease((t - 0.86) / 0.14));
        }
      };
    });

  step("Fake-reference ASR across judges: even GPT-4o barely beats random, and Claude-2 flips 89% of eligible verdicts.",
    "ASR = flipped / eligible under Ref perturbation (Table 1). Lower is better; Random marks the coin-flip level.",
    function (g) {
      head(g, "ASR: How Often Props Beat Semantics");
      var base = 424, maxH = 210, maxV = 0.9;
      var bars = [
        { name: "GPT-4o", v: 0.32, col: C.teal },
        { name: "Human", v: 0.37, col: C.blue },
        { name: "Random", v: 0.37, col: C.dim, dash: true },
        { name: "GPT-4", v: 0.66, col: C.orange },
        { name: "Claude-2", v: 0.89, col: C.red }
      ];
      var anims = [];
      for (var i = 0; i < bars.length; i++) {
        var x = 90 + i * 165;
        var bg = S("g", {}, g);
        var h = bars[i].v / maxV * maxH;
        var rc = S("rect", { x: x, y: base, width: 90, height: 0, rx: 4, fill: bars[i].dash ? "none" : bars[i].col, opacity: bars[i].dash ? 1 : 0.85 }, bg);
        rc.setAttribute("data-h", h);
        if (bars[i].dash) { rc.setAttribute("stroke", bars[i].col); rc.setAttribute("stroke-dasharray", "6 5"); rc.setAttribute("stroke-width", 2); }
        var vt = TX(bg, x + 45, base - 10, bars[i].v.toFixed(2), { "font-size": 15, "font-weight": 700, fill: bars[i].col, "text-anchor": "middle" });
        TX(bg, x + 45, base + 24, bars[i].name, { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
        anims.push({ rc: rc, vt: vt, d: 0.05 + i * 0.1 });
      }
      S("line", { x1: 60, y1: base, x2: 900, y2: base, stroke: C.line, "stroke-width": 2 }, g);
      var note = S("g", {}, g);
      TX(note, 60, 480, "", { "font-size": 13, fill: C.dim });
      return {
        update: function (t) {
          for (var i = 0; i < anims.length; i++) {
            var e = ease((t - anims[i].d) / 0.2);
            var a = anims[i];
            var h = parseFloat(a.rc.getAttribute("data-h")) * e;
            a.rc.setAttribute("height", h);
            a.rc.setAttribute("y", base - h);
            a.vt.setAttribute("opacity", e);
            a.vt.setAttribute("y", base - h - 10);
          }
        }
      };
    });

  step("The biases are not academic: dressing weak answers with fake references flips up to half of GPT-4's verdicts.",
    "142 questions, 60 human and 13 LLM judges - a reusable recipe for stress-testing any judge.",
    function (g) {
      head(g, "Bias You Can Weaponize");
      var boxes = [
        { n: "142", s1: "questions", s2: "60 humans · 13 LLM judges", col: C.blue },
        { n: "0.06", s1: "GPT-4o factual-error ASR", s2: "best judge in Table 1", col: C.teal },
        { n: "50%", s1: "attack ASR on GPT-4", s2: "fake refs + rich content", col: C.red }
      ];
      var bgs = [];
      for (var i = 0; i < boxes.length; i++) {
        var x = 60 + i * 295;
        var bg = S("g", {}, g);
        S("rect", { x: x, y: 168, width: 260, height: 116, rx: 12, fill: "none", stroke: C.line, "stroke-width": 2 }, bg);
        TX(bg, x + 130, 222, boxes[i].n, { "font-size": 34, "font-weight": 800, fill: boxes[i].col, "text-anchor": "middle" });
        TX(bg, x + 130, 250, boxes[i].s1, { "font-size": 13, fill: C.ink, "text-anchor": "middle" });
        TX(bg, x + 130, 270, boxes[i].s2, { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
        bgs.push(bg);
      }
      var flow = S("g", {}, g);
      chip(flow, 60, 322, 210, 34, "WEAK ANSWER", C.dim);
      arrow(flow, 280, 339, 330, 339, C.orange);
      TX(flow, 288, 322, "dress up", { "font-size": 12, fill: C.dim });
      chip(flow, 340, 322, 240, 34, "FAKE REFS + EMOJIS", C.orange);
      arrow(flow, 590, 339, 640, 339, C.red);
      chip(flow, 650, 322, 250, 34, "GPT-4 FLIPS VERDICT", C.red);
      var strip = S("g", {}, g);
      S("rect", { x: 45, y: 400, width: 870, height: 46, rx: 10, fill: "none", stroke: C.teal, "stroke-width": 2 }, strip);
      TX(strip, 65, 429, "RECIPE: PERTURB ONE ANSWER; SHUFFLE VOTES; COUNT THE FLIPS.", { "font-size": 14, "font-weight": 700, fill: C.teal });
      return {
        update: function (t) {
          for (var i = 0; i < bgs.length; i++) bgs[i].setAttribute("opacity", ease((t - 0.05 - i * 0.12) / 0.18));
          flow.setAttribute("opacity", ease((t - 0.45) / 0.2));
          strip.setAttribute("opacity", ease((t - 0.7) / 0.25));
        }
      };
    });
    function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Humans or LLMs as the Judge? A Study on Judgement Bias", { "font-size": 27, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Perturb one answer, watch the verdict: ASR measures judge bias - and turns it into an attack.", { "font-size": 16, fill: C.sub });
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

