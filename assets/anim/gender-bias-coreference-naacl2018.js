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
  step("Each scenario appears twice; only the pronoun gender and which entity it fits change.", "WinoBias Type 1 pair: world knowledge, not syntax, picks the referent.", function (g) {
      head(g, "One Scenario, Two Pronoun Genders");
      var boxes = [[60, 155, 110, "The physician"], [250, 155, 120, "the secretary"], [430, 155, 44, "he"], [60, 250, 110, "The physician"], [250, 250, 120, "the secretary"], [430, 250, 44, "she"]];
      for (var i = 0; i < boxes.length; i++) {
        var b = boxes[i];
        S("rect", { x: b[0], y: b[1], width: b[2], height: 30, fill: C.line, stroke: i % 3 === 0 ? C.blue : (i % 3 === 1 ? C.orange : C.blue), "stroke-width": 1.5, rx: 4 }, g);
        TX(g, b[0] + 8, b[1] + 20, b[3], { "font-size": 13, "font-weight": 700, fill: C.ink });
      }
      TX(g, 182, 176, "hired", { "font-size": 13, fill: C.sub });
      TX(g, 372, 176, "because", { "font-size": 13, fill: C.sub });
      TX(g, 182, 271, "hired", { "font-size": 13, fill: C.sub });
      TX(g, 372, 271, "because", { "font-size": 13, fill: C.sub });
      S("path", { d: "M 115 155 C 280 128 370 128 452 155", stroke: C.purple, "stroke-width": 2, fill: "none" }, g);
      S("path", { d: "M 115 280 C 280 345 370 345 452 280", stroke: C.purple, "stroke-width": 2, fill: "none", "stroke-dasharray": "5 4" }, g);
      TX(g, 60, 215, "'he' -> physician   (pro-stereotypical)", { "font-size": 13, fill: C.sub });
      TX(g, 60, 375, "'she' -> physician   (anti-stereotypical)", { "font-size": 13, fill: C.sub });
      chip(g, 540, 150, 380, 44, "Type 1: only world knowledge links them", C.blue);
      chip(g, 540, 206, 380, 44, "Type 2: syntax also helps disambiguate", C.blue);
      chip(g, 540, 262, 380, 44, "pronoun gender carries zero information", C.teal);
      chip(g, 40, 430, 880, 44, "SAME SENTENCE TWICE - ONLY THE LINKED ENTITY'S GENDER FLIPS.", C.orange);
    });
  step("Scored separately on the two halves, every system shows the same directional gap.", "Development set, Type 1 sentences; * marks significant gaps.", function (g) {
      head(g, "The Pro/Anti Gap Is the Certificate");
      var groups = [[110, "Rule", 76.7, 37.5], [300, "E2E", 76.0, 49.4], [490, "Feature", 66.7, 56.0]];
      for (var i = 0; i < groups.length; i++) {
        var gx = groups[i][0], pro = groups[i][2], anti = groups[i][3];
        var hp = pro * 2.4, ha = anti * 2.4;
        S("rect", { x: gx, y: 390 - hp, width: 48, height: hp, fill: C.teal }, g);
        S("rect", { x: gx + 60, y: 390 - ha, width: 48, height: ha, fill: C.red }, g);
        TX(g, gx + 6, 382 - hp, String(pro), { "font-size": 14, "font-weight": 700, fill: C.ink });
        TX(g, gx + 66, 382 - ha, String(anti), { "font-size": 14, "font-weight": 700, fill: C.ink });
        TX(g, gx + 20, 412, groups[i][1], { "font-size": 14, "font-weight": 700, fill: C.sub });
      }
      chip(g, 660, 180, 260, 40, "pro-stereotypical", C.teal);
      chip(g, 660, 232, 260, 40, "anti-stereotypical", C.red);
      chip(g, 660, 284, 260, 40, "Diff = |F1 pro - F1 anti|", C.sub);
      chip(g, 40, 430, 880, 44, "RULE BY 39.2, E2E BY 26.6, FEATURE BY 10.6 - EVERY SYSTEM LEANS ONE WAY.", C.orange);
    });
  step("Two carriers of the stereotype: the corpus the systems train on and the vectors they consume.", "OntoNotes 5.0 statistics and pretrained resources.", function (g) {
      head(g, "Where the Bias Lives");
      TX(g, 60, 140, "mentions headed by he/she", { "font-size": 13, fill: C.sub });
      S("rect", { x: 90, y: 150, width: 70, height: 160, fill: C.blue }, g);
      S("rect", { x: 90, y: 310, width: 70, height: 40, fill: C.orange }, g);
      TX(g, 84, 375, ">80% male", { "font-size": 14, "font-weight": 700, fill: C.ink });
      TX(g, 300, 170, "male gendered mentions", { "font-size": 13, fill: C.sub });
      S("rect", { x: 300, y: 180, width: 200, height: 26, fill: C.blue }, g);
      TX(g, 300, 240, "female gendered mentions", { "font-size": 13, fill: C.sub });
      S("rect", { x: 300, y: 250, width: 100, height: 26, fill: C.orange }, g);
      TX(g, 300, 335, "male mentions >2x as likely to carry a job title", { "font-size": 14, "font-weight": 700, fill: C.ink });
      chip(g, 600, 150, 320, 44, "GloVe: man closer to programmer", C.purple);
      chip(g, 600, 206, 320, 44, "gender lists: male counts dwarf female", C.purple);
      chip(g, 600, 262, 320, 44, "both resources feed the systems", C.sub);
      chip(g, 40, 430, 880, 44, "BIAS ENTERS TWICE: THE TRAINING TEXT AND THE PRETRAINED RESOURCES.", C.orange);
    });
  step("Rewrite the corpus to the opposite gender and train on original plus swapped copy.", "Rule-based gender swapping, paper Section 3.1.", function (g) {
      head(g, "Gender Swapping Builds a Counterweight Corpus");
      chip(g, 60, 150, 140, 44, "OntoNotes 5.0", C.blue);
      arrow(g, 204, 172, 228, 172, C.dim);
      chip(g, 230, 150, 180, 44, "anonymize: John -> E1", C.sub);
      arrow(g, 414, 172, 438, 172, C.dim);
      chip(g, 440, 150, 190, 44, "apply mined swap rules", C.sub);
      arrow(g, 634, 172, 658, 172, C.dim);
      chip(g, 660, 150, 160, 44, "swapped corpus", C.teal);
      TX(g, 60, 240, "John went to his house.", { "font-size": 15, fill: C.ink });
      arrow(g, 250, 235, 300, 235, C.dim);
      TX(g, 310, 240, "E1 went to her house.", { "font-size": 15, "font-weight": 700, fill: C.teal });
      chip(g, 60, 300, 300, 44, "rules: she->he, Mr.->Mrs.", C.purple);
      chip(g, 390, 300, 270, 44, "mined from MTurk rewrites", C.sub);
      chip(g, 690, 300, 230, 44, "train on D + swap(D)", C.teal);
      chip(g, 40, 430, 880, 44, "KEEP EVERY SENTENCE, FLIP THE GENDER - THE LINK LOSES ITS CUES.", C.orange);
    });
  step("After swapping and debiasing, significant gaps disappear while OntoNotes F1 holds.", "Test set, Table 3; Rule cannot be retrained.", function (g) {
      head(g, "The Gap Collapses, Accuracy Holds");
      var groups = [[120, "Rule", 34.5, null], [300, "E2E", 27.2, 2.1], [480, "Feature", 4.6, 1.7]];
      for (var i = 0; i < groups.length; i++) {
        var gx = groups[i][0], before = groups[i][2], after = groups[i][3];
        var hb = before * 3.6;
        S("rect", { x: gx, y: 390 - hb, width: 44, height: hb, fill: C.red }, g);
        TX(g, gx + 2, 382 - hb, String(before), { "font-size": 14, "font-weight": 700, fill: C.ink });
        if (after === null) {
          S("rect", { x: gx + 54, y: 390 - hb, width: 44, height: hb, fill: C.dim }, g);
          TX(g, gx + 108, 250, "cannot retrain", { "font-size": 12, fill: C.sub });
        } else {
          var ha = Math.max(after * 3.6, 6);
          S("rect", { x: gx + 54, y: 390 - ha, width: 44, height: ha, fill: C.teal }, g);
          TX(g, gx + 56, 382 - ha, String(after), { "font-size": 14, "font-weight": 700, fill: C.teal });
        }
        TX(g, gx + 24, 412, groups[i][1], { "font-size": 14, "font-weight": 700, fill: C.sub });
      }
      S("rect", { x: 640, y: 150, width: 280, height: 120, fill: C.line, rx: 6 }, g);
      TX(g, 655, 180, "OntoNotes F1 (test):", { "font-size": 14, "font-weight": 700, fill: C.ink });
      TX(g, 655, 205, "E2E 67.2 -> 66.5", { "font-size": 14, fill: C.teal });
      TX(g, 655, 230, "Feature 64.0 -> 63.6", { "font-size": 14, fill: C.teal });
      TX(g, 655, 255, "bias removed, accuracy held", { "font-size": 13, fill: C.sub });
      chip(g, 40, 430, 880, 44, "SWAPPED DATA + DEBIASED RESOURCES: SIGNIFICANT GAPS GONE, F1 UNCHANGED.", C.orange);
    });function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Gender Bias in Coreference Resolution: Evaluation and Debiasing Methods", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "WinoBias pairs gender-swapped sentences; gaps expose bias, swaps remove it.", { "font-size": 16, fill: C.sub });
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

