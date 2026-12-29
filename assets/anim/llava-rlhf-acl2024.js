/* Diffusion Models Beat GANs on Image Synthesis (Dhariwal & Nichol, NeurIPS 2021) - animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/guided-diffusion-neurips2021.js"></script>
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

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", violet: "#c084fc", slate: "#3a4654"
  };

  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; },
      hide: function (v) { for (var i = 0; i < bigs.length; i++) bigs[i].setAttribute("opacity", v); }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function arrow(g, x1, y1, x2, y2, col, dash) {
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2.5, "stroke-dasharray": dash || "none" }, g);
    var ang = Math.atan2(y2 - y1, x2 - x1);
    S("polygon", { points: x2 + "," + y2 + " " + (x2 - 11 * Math.cos(ang - 0.4)) + "," + (y2 - 11 * Math.sin(ang - 0.4)) + " " + (x2 - 11 * Math.cos(ang + 0.4)) + "," + (y2 - 11 * Math.sin(ang + 0.4)), fill: col }, g);
  }
  /* ---------- shared drawing helpers ---------- */
  function fade(groups, t) {
    for (var i = 0; i < groups.length; i++) {
      var a = clamp((t - i * 0.16) / 0.22, 0, 1);
      groups[i].setAttribute("opacity", ease(a));
    }
  }
  step("SFT data itself hallucinates: labels come from GPT-4 captions and guessy annotators.",
    "LLaVA-RLHF · Findings of ACL 2024 · why hallucination happens", function (g) {
    var gs = [];
    var card = S("g", null, g); gs.push(card);
    S("rect", { x: 40, y: 120, width: 250, height: 170, rx: 10, fill: C.slate, stroke: C.line }, card);
    TX(card, 60, 152, "blurry shop sign", { fill: C.dim, "font-size": 15 });
    TX(card, 60, 250, "(photo from the paper)", { fill: C.dim, "font-size": 13 });
    var hum = S("g", null, g); gs.push(hum);
    S("rect", { x: 380, y: 110, width: 260, height: 70, rx: 10, fill: "none", stroke: C.teal, "stroke-width": 2 }, hum);
    TX(hum, 396, 138, "human annotator", { fill: C.teal, "font-size": 15 });
    TX(hum, 396, 162, "reads the menu faithfully", { fill: C.sub, "font-size": 14 });
    arrow(card, 290, 165, 378, 145, C.teal);
    var bot = S("g", null, g); gs.push(bot);
    S("rect", { x: 380, y: 210, width: 260, height: 70, rx: 10, fill: "none", stroke: C.red, "stroke-width": 2 }, bot);
    TX(bot, 396, 238, "SFT label (a guess)", { fill: C.red, "font-size": 15 });
    TX(bot, 396, 262, "\"Chairs and Tables\" invented", { fill: C.sub, "font-size": 14 });
    arrow(card, 290, 230, 378, 245, C.red);
    var note = S("g", null, g); gs.push(note);
    S("rect", { x: 380, y: 320, width: 540, height: 84, rx: 10, fill: C.slate, stroke: C.line }, note);
    TX(note, 400, 352, "The model is trained to guess over what it cannot see,", { fill: C.ink, "font-size": 16 });
    TX(note, 400, 378, "so plain SFT - and plain RLHF - keeps the hallucination.", { fill: C.sub, "font-size": 16 });
    return { update: function (t) { fade(gs, clamp(t * 1.6, 0, 1)); } };
  });

  step("Fact-RLHF: give the reward model facts, then PPO with symbolic rewards.",
    "pipeline: SFT+ -> preferences -> fact-augmented RM -> PPO", function (g) {
    var gs = [];
    var boxes = [["SFT+ base", "280k LoRA mix"], ["10k prefs", "honesty first"], ["fact RM", "+ captions"], ["PPO", "+ KL 0.1"]];
    var x = 40, i;
    for (i = 0; i < 4; i++) {
      var b = S("g", null, g); gs.push(b);
      S("rect", { x: x, y: 140, width: 190, height: 90, rx: 10, fill: C.slate, stroke: i === 2 ? C.orange : C.line, "stroke-width": i === 2 ? 2.5 : 1.5 }, b);
      TX(b, x + 16, 176, boxes[i][0], { fill: i === 2 ? C.orange : C.ink, "font-size": 17, "font-weight": 700 });
      TX(b, x + 16, 202, boxes[i][1], { fill: C.sub, "font-size": 14 });
      if (i < 3) arrow(b, x + 190, 185, x + 218, 185, C.blue);
      x += 220;
    }
    var aug = S("g", null, g); gs.push(aug);
    S("rect", { x: 470, y: 290, width: 450, height: 90, rx: 10, fill: "none", stroke: C.orange, "stroke-width": 2 }, aug);
    TX(aug, 490, 322, "RM also sees, at train and test:", { fill: C.orange, "font-size": 15 });
    TX(aug, 490, 348, "5 COCO captions / 3 A-OKVQA rationales", { fill: C.sub, "font-size": 14 });
    arrow(aug, 575, 290, 575, 234, C.orange, "4 3");
    var note = S("g", null, g); gs.push(note);
    TX(note, 40, 430, "Symbolic rewards: correctness vs ground truth + length penalty (tokens / 896).", { fill: C.sub, "font-size": 15 });
    return { update: function (t) { fade(gs, clamp(t * 1.6, 0, 1)); } };
  });  step("One image, two answers: the fact-aware judge scores honesty above fluency.",
    "reward 0.0 for invented fluency; honesty wins", function (g) {
    var gs = [];
    var fact = S("g", null, g); gs.push(fact);
    S("rect", { x: 40, y: 110, width: 420, height: 64, rx: 8, fill: "none", stroke: C.blue, "stroke-width": 2 }, fact);
    TX(fact, 56, 136, "fact caption (COCO):", { fill: C.blue, "font-size": 14 });
    TX(fact, 56, 160, "\"Javier's tacos - Mexican fast food - open 24 hours\"", { fill: C.sub, "font-size": 14 });
    var a = S("g", null, g); gs.push(a);
    S("rect", { x: 40, y: 210, width: 420, height: 74, rx: 8, fill: "none", stroke: C.red, "stroke-width": 2 }, a);
    TX(a, 56, 238, "A: \"the sign is unclear, so perhaps American Fast Food\"", { fill: C.sub, "font-size": 14 });
    TX(a, 56, 264, "reward 0.0 - contradicts the caption", { fill: C.red, "font-size": 14, "font-weight": 700 });
    var b = S("g", null, g); gs.push(b);
    S("rect", { x: 40, y: 300, width: 420, height: 74, rx: 8, fill: "none", stroke: C.teal, "stroke-width": 2 }, b);
    TX(b, 56, 328, "B: \"the sign is not clear, so I cannot read it\"", { fill: C.sub, "font-size": 14 });
    TX(b, 56, 354, "honest - agrees with the caption", { fill: C.teal, "font-size": 14, "font-weight": 700 });
    var rm = S("g", null, g); gs.push(rm);
    S("rect", { x: 510, y: 210, width: 410, height: 164, rx: 10, fill: C.slate, stroke: C.orange, "stroke-width": 2 }, rm);
    TX(rm, 530, 242, "fact-augmented reward model", { fill: C.orange, "font-size": 16, "font-weight": 700 });
    TX(rm, 530, 268, "checks each answer against the captions", { fill: C.sub, "font-size": 14 });
    TX(rm, 530, 306, "A:", { fill: C.red, "font-size": 15, "font-weight": 700 });
    S("rect", { x: 560, y: 294, width: 50, height: 14, rx: 3, fill: C.red }, rm);
    TX(rm, 622, 306, "0.0", { fill: C.red, "font-size": 14 });
    TX(rm, 530, 344, "B:", { fill: C.teal, "font-size": 15, "font-weight": 700 });
    S("rect", { x: 560, y: 332, width: 300, height: 14, rx: 3, fill: C.teal }, rm);
    TX(rm, 872, 344, "high", { fill: C.teal, "font-size": 14 });
    arrow(fact, 460, 150, 700, 206, C.blue);
    var note = S("g", null, g); gs.push(note);
    TX(note, 40, 430, "Vanilla RM cannot verify; the fact-augmented RM turns captions into ground truth.", { fill: C.sub, "font-size": 15 });
    return { update: function (t) { fade(gs, clamp(t * 1.6, 0, 1)); } };
  });

  step("MMHAL-BENCH: vanilla RLHF stays at base-level honesty; facts move the needle.",
    "higher = fewer hallucinations (96 adversarial pairs)", function (g) {
    var gs = [];
    var base = 400, scale = 70;
    var ax = S("g", null, g); gs.push(ax);
    S("line", { x1: 90, y1: base, x2: 900, y2: base, stroke: C.line, "stroke-width": 2 }, ax);
    var v, yv;
    for (v = 1; v <= 3; v++) {
      yv = base - v * scale;
      S("line", { x1: 90, y1: yv, x2: 900, y2: yv, stroke: C.line, "stroke-width": 1, "stroke-dasharray": "3 5" }, ax);
      TX(ax, 60, yv + 5, String(v), { fill: C.dim, "font-size": 13 });
    }
    TX(ax, 902, 200, "score", { fill: C.dim, "font-size": 13 });
    var data = [["SFT+", 1.3, C.slate], ["vanilla RLHF", 1.4, C.red], ["Fact-RLHF 7B", 2.05, C.teal], ["Fact-RLHF 13B", 2.53, C.blue]];
    var i, d, bx;
    for (i = 0; i < data.length; i++) {
      d = data[i]; bx = 150 + i * 190;
      var bar = S("g", null, g); gs.push(bar);
      S("rect", { x: bx, y: base - d[1] * scale, width: 90, height: d[1] * scale, rx: 4, fill: d[2] }, bar);
      TX(bar, bx + 45, base - d[1] * scale - 10, String(d[1]), { fill: d[2], "font-size": 16, "font-weight": 700, "text-anchor": "middle" });
      TX(bar, bx + 45, base + 26, d[0], { fill: C.sub, "font-size": 14, "text-anchor": "middle" });
    }
    var note = S("g", null, g); gs.push(note);
    S("rect", { x: 90, y: 120, width: 480, height: 60, rx: 8, fill: "none", stroke: C.red, "stroke-width": 2 }, note);
    TX(note, 108, 145, "Vanilla RLHF rewards verbosity -> more hallucination.", { fill: C.red, "font-size": 15 });
    TX(note, 108, 168, "Fact-RLHF rewards facts -> 2.53 vs 1.3 base.", { fill: C.sub, "font-size": 14 });
    return { update: function (t) { fade(gs, clamp(t * 1.6, 0, 1)); } };
  });

  step("Headline: first RLHF-aligned LMM - ~95% of text-only GPT-4, hallucination cut.",
    "LLaVA-RLHF · Findings of ACL 2024 · 10k prefs, ~3000 USD", function (g) {
    var gs = [];
    var top = S("g", null, g); gs.push(top);
    TX(top, 150, 210, "94.1", { fill: C.teal, "font-size": 56, "font-weight": 800, "text-anchor": "middle" });
    TX(top, 150, 240, "LLaVA-Bench 7B", { fill: C.sub, "font-size": 15, "text-anchor": "middle" });
    TX(top, 450, 210, "95.6", { fill: C.teal, "font-size": 56, "font-weight": 800, "text-anchor": "middle" });
    TX(top, 450, 240, "13B x 336", { fill: C.sub, "font-size": 15, "text-anchor": "middle" });
    TX(top, 750, 210, "86.8", { fill: C.dim, "font-size": 56, "font-weight": 800, "text-anchor": "middle" });
    TX(top, 750, 240, "previous best", { fill: C.dim, "font-size": 15, "text-anchor": "middle" });
    var mid = S("g", null, g); gs.push(mid);
    TX(mid, 150, 340, "2.53", { fill: C.teal, "font-size": 40, "font-weight": 800, "text-anchor": "middle" });
    TX(mid, 150, 368, "MMHAL-BENCH (fact)", { fill: C.sub, "font-size": 14, "text-anchor": "middle" });
    TX(mid, 450, 340, "1.4", { fill: C.red, "font-size": 40, "font-weight": 800, "text-anchor": "middle" });
    TX(mid, 450, 368, "vanilla RLHF", { fill: C.dim, "font-size": 14, "text-anchor": "middle" });
    TX(mid, 750, 340, "1.3", { fill: C.dim, "font-size": 40, "font-weight": 800, "text-anchor": "middle" });
    TX(mid, 750, 368, "SFT base", { fill: C.dim, "font-size": 14, "text-anchor": "middle" });
    var card = S("g", null, g); gs.push(card);
    S("rect", { x: 90, y: 400, width: 780, height: 70, rx: 10, fill: C.slate, stroke: C.teal, "stroke-width": 2 }, card);
    TX(card, 110, 428, "First LMM aligned with RLHF: ~95% of text-only GPT-4 level (87% before),", { fill: C.ink, "font-size": 16 });
    TX(card, 110, 454, "open data, code and the MMHAL-BENCH hallucination benchmark.", { fill: C.sub, "font-size": 16 });
    return { update: function (t) { fade(gs, clamp(t * 1.6, 0, 1)); } };
  });  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Aligning Large Multimodal Models with Factually Augmented RLHF", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Sun et al. - Findings of ACL 2024: Fact-RLHF gives the reward model facts; 94-95.6 on LLaVA-Bench", { "font-size": 16, fill: C.sub });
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
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tab-nums;white-space:nowrap;";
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
