/* PaperAward animation — A Watermark for Large Language Models (ICML 2023), id: llm-watermark-icml2023
   Engine: vanilla JS + inline SVG, no libraries. 6 scenes. */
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
  function makeCounters(parent, defs) {
    var out = [];
    for (var i = 0; i < defs.length; i++) {
      var d = defs[i];
      var vy = d.y !== undefined ? d.y : 442;
      var ly = d.ly !== undefined ? d.ly : 468;
      var v = TX(parent, d.x, vy, d.v0 || "", { "font-size": 38, "font-weight": 800, fill: d.c || C.ink, "text-anchor": "middle" });
      var l = TX(parent, d.x, ly, d.label, { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      out.push({ v: v, def: d });
    }
    return out;
  }
  function updateCounters(cs, t) {
    for (var i = 0; i < cs.length; i++) {
      var d = cs[i].def;
      if (d.to !== undefined) {
        var p = d.delay ? clamp((t - d.delay) / (1 - d.delay), 0, 1) : ease(t);
        cs[i].v.textContent = d.fmt(d.from + (d.to - d.from) * ease(p));
      }
    }
  }

  /* ---- Scene 1: the green-list trick ---- */
  step("Hard watermark: sample only from the green list. The split rotates every step, so no fixed word list works.",
    "Sec. 3: the hash of the previous token seeds a PRNG that colors half the vocabulary green.",
    function (g) {
      TX(g, 40, 128, "Scene 1 · the green-list trick", { "font-size": 20, "font-weight": 700, fill: C.ink });
      var pipes = [];
      function box(x, w, txt, col) {
        var r = S("rect", { x: x, y: 150, width: w, height: 40, rx: 8, fill: "#182029", stroke: col, "stroke-width": 1.5, opacity: 0 }, g);
        var t = TX(g, x + w / 2, 175, txt, { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700, opacity: 0 });
        pipes.push(r); pipes.push(t);
      }
      box(60, 170, "last token: 'the'", C.line);
      box(270, 90, "hash", C.blue);
      box(400, 130, "seeded RNG", C.orange);
      var arrows = [
        S("line", { x1: 232, y1: 170, x2: 266, y2: 170, stroke: C.dim, "stroke-width": 1.5, opacity: 0 }, g),
        S("line", { x1: 362, y1: 170, x2: 396, y2: 170, stroke: C.dim, "stroke-width": 1.5, opacity: 0 }, g),
        S("line", { x1: 440, y1: 192, x2: 300, y2: 252, stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g),
        S("line", { x1: 490, y1: 192, x2: 650, y2: 252, stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g)
      ];
      TX(g, 60, 250, "GREEN list (gamma = 0.5)", { "font-size": 16, "font-weight": 700, fill: C.teal });
      TX(g, 510, 250, "RED list", { "font-size": 16, "font-weight": 700, fill: C.red });
      var gl = ["a", "c", "e", "f", "g", "i", "k", "m"];
      var rl = ["b", "d", "h", "j", "l", "n", "o", "p"];
      var cells = [];
      for (var i = 0; i < 8; i++) {
        var col = i % 4, row = Math.floor(i / 4);
        var lx = 60 + col * 98, ly = 266 + row * 46;
        cells.push(S("rect", { x: lx, y: ly, width: 88, height: 36, rx: 6, fill: "#12312a", stroke: C.teal, "stroke-width": 1.5, opacity: 0 }, g));
        cells.push(TX(g, lx + 44, ly + 24, gl[i], { "font-size": 15, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
        var rx2 = 510 + col * 98;
        cells.push(S("rect", { x: rx2, y: ly, width: 88, height: 36, rx: 6, fill: "#331823", stroke: C.red, "stroke-width": 1.5, opacity: 0 }, g));
        cells.push(TX(g, rx2 + 44, ly + 24, rl[i], { "font-size": 15, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
      }
      var note1 = TX(g, 480, 420, "Hard rule: sample ONLY from the green list.", { "font-size": 15, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var note2 = TX(g, 480, 446, "The split rotates each step: the next token hashes to a new list.", { "font-size": 15, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          for (var j = 0; j < pipes.length; j++) pipes[j].setAttribute("opacity", clamp(t * 4 - j * 0.3, 0, 1));
          for (var k = 0; k < arrows.length; k++) arrows[k].setAttribute("opacity", clamp(t * 4 - 1.2, 0, 1));
          for (var m = 0; m < cells.length; m++) {
            var idx = Math.floor(m / 2);
            cells[m].setAttribute("opacity", clamp((t - 0.25 - idx * 0.025) * 4, 0, 1));
          }
          note1.setAttribute("opacity", clamp((t - 0.8) * 4, 0, 1));
          note2.setAttribute("opacity", clamp((t - 0.85) * 4, 0, 1));
        }
      };
    });

  /* ---- Scene 2: the soft rule ---- */
  step("Instead of banning red tokens, the soft rule nudges green logits up by delta; sampling stays natural.",
    "Eq. 4: add delta to green logits. Confident tokens barely move: their margin beats delta.",
    function (g) {
      TX(g, 40, 128, "Scene 2 · the soft rule: green logits get +delta", { "font-size": 20, "font-weight": 700, fill: C.ink });
      TX(g, 60, 166, "Toy step: last token 'the', green = {a, c, e}, delta = 2", { "font-size": 15, fill: C.sub });
      var base = 420, scale = 480;
      S("line", { x1: 80, y1: base, x2: 540, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
      var toks = ["a", "b", "c", "d", "e"];
      var p0 = [0.30, 0.30, 0.20, 0.10, 0.10];
      var p1 = [0.46, 0.06, 0.31, 0.02, 0.15];
      var green = [true, false, true, false, true];
      var bars = [], vals = [];
      for (var i = 0; i < 5; i++) {
        var x = 100 + i * 90;
        bars.push(S("rect", { x: x, y: base, width: 56, height: 0, rx: 4, fill: green[i] ? C.teal : "#33414f" }, g));
        vals.push(TX(g, x + 28, base - 10, "0.00", { "font-size": 14, fill: C.ink, "text-anchor": "middle", "font-weight": 700 }));
        TX(g, x + 28, 444, toks[i], { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
        if (green[i]) TX(g, x + 28, 464, "+delta", { "font-size": 12, fill: C.teal, "text-anchor": "middle" });
      }
      TX(g, 640, 210, "Raw probability of 'a':", { "font-size": 15, fill: C.sub });
      var pa = TX(g, 760, 262, "0.30", { "font-size": 40, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      TX(g, 760, 288, "after adding +delta", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      TX(g, 640, 340, "Green probabilities scale by e^2 = 7.4;", { "font-size": 14, fill: C.sub });
      TX(g, 640, 362, "red tokens still win when", { "font-size": 14, fill: C.sub });
      TX(g, 640, 384, "the model is sure.", { "font-size": 14, fill: C.sub });
      return {
        update: function (t) {
          var g1 = ease(clamp(t * 2.2, 0, 1));
          var g2 = ease(clamp((t - 0.55) * 2.2, 0, 1));
          for (var i = 0; i < 5; i++) {
            var p = p0[i] + (p1[i] - p0[i]) * g2;
            var h = p * scale * g1;
            bars[i].setAttribute("y", base - h);
            bars[i].setAttribute("height", h);
            vals[i].setAttribute("y", base - h - 8);
            vals[i].textContent = (p * g1).toFixed(2);
          }
          pa.textContent = (0.30 + 0.16 * g2).toFixed(2);
        }
      };
    });

  /* ---- Scene 3: detection is counting ---- */
  step("The detector needs no model: rebuild the green list from the hash and count. Excess greens mean machine.",
    "Fig. 1: OPT-6.7B, gamma = 0.25 - 28 green tokens where 9 were expected, p ~ 6e-14.",
    function (g) {
      TX(g, 40, 128, "Scene 3 · detection is just counting", { "font-size": 20, "font-weight": 700, fill: C.ink });
      TX(g, 60, 162, "One watermarked passage (Fig. 1): OPT-6.7B, gamma = 0.25, delta = 2", { "font-size": 15, fill: C.sub });
      var chips = [];
      var dark = { 2: 1, 7: 1, 11: 1, 15: 1, 19: 1, 24: 1, 29: 1, 33: 1 };
      for (var i = 0; i < 36; i++) {
        var x = 60 + (i % 18) * 34, y = 186 + Math.floor(i / 18) * 36;
        chips.push(S("rect", { x: x, y: y, width: 26, height: 26, rx: 5, fill: dark[i] ? "#2a3542" : C.teal, opacity: 0 }, g));
      }
      var cs = makeCounters(g, [
        { x: 300, y: 330, ly: 356, v0: "0", to: 28, from: 0, delay: 0.15, c: C.teal, fmt: function (v) { return String(Math.round(v)); }, label: "green tokens observed" },
        { x: 660, y: 330, ly: 356, v0: "0", to: 9, from: 0, delay: 0.3, c: C.dim, fmt: function (v) { return String(Math.round(v)); }, label: "greens expected by chance" }
      ]);
      var verdict = TX(g, 480, 432, "p ~ 6e-14  ->  machine-generated", { "font-size": 22, "font-weight": 800, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          for (var i = 0; i < 36; i++) chips[i].setAttribute("opacity", clamp((t - i * 0.018) * 4, 0, 1));
          updateCounters(cs, t);
          verdict.setAttribute("opacity", clamp((t - 0.8) * 4, 0, 1));
        }
      };
    });

  /* ---- Scene 4: edits chase a moving target ---- */
  step("Every edit re-hashes the previous token, so the attacker never knows which words are green.",
    "Sec. 4: T = 1000, 200 token edits leave ~600 green - z ~ 6.3, p ~ 1e-10, still flagged.",
    function (g) {
      TX(g, 40, 128, "Scene 4 · edits chase a moving target", { "font-size": 20, "font-weight": 700, fill: C.ink });
      TX(g, 60, 166, "T = 1000 watermarked tokens (gamma = 0.5): the attacker edits 200 of them", { "font-size": 15, fill: C.sub });
      var ticks = [];
      for (var i = 0; i < 100; i++) {
        var edited = i % 5 === 4;
        ticks.push(S("rect", { x: 80 + i * 8, y: 200, width: 6, height: 26, rx: 2, fill: edited ? C.orange : C.teal, opacity: 0 }, g));
      }
      TX(g, 80, 256, "each tick = 10 tokens; orange = edited (200 of 1000)", { "font-size": 13, fill: C.dim });
      var cs = makeCounters(g, [
        { x: 300, y: 330, ly: 356, v0: "0", to: 200, from: 0, delay: 0.2, c: C.orange, fmt: function (v) { return String(Math.round(v)); }, label: "tokens edited" },
        { x: 660, y: 330, ly: 356, v0: "0.0", to: 6.3, from: 0, delay: 0.35, c: C.teal, fmt: function (v) { return v.toFixed(1); }, label: "z-score left (threshold 4)" }
      ]);
      var n1 = TX(g, 480, 420, "An edit changes the hash, so the green list is rebuilt at every step.", { "font-size": 15, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var n2 = TX(g, 480, 446, "600+ green tokens survive 200 edits: z = 6.3, p ~ 1e-10.", { "font-size": 15, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          for (var i = 0; i < 100; i++) ticks[i].setAttribute("opacity", clamp((t - i * 0.006) * 4, 0, 1));
          updateCounters(cs, t);
          n1.setAttribute("opacity", clamp((t - 0.75) * 4, 0, 1));
          n2.setAttribute("opacity", clamp((t - 0.82) * 4, 0, 1));
        }
      };
    });

  step("Rewriting attacks need a huge budget to hide the mark - and the attacker's own text gets worse.",
    "Table 8: TPR @ z>4 after T5 span-replacement attack; clean TPR = 0.984 sampling, 0.998 beam.",
    function (g) {
      TX(g, 40, 128, "Scene 5 · attacks blur the signal", { "font-size": 20, "font-weight": 700, fill: C.ink });
      TX(g, 60, 162, "T5 rewrite attack, delta = 2, gamma = 0.5: TPR @ z > 4 after the attack", { "font-size": 15, fill: C.sub });
      S("line", { x1: 90, y1: 400, x2: 790, y2: 400, stroke: C.line, "stroke-width": 1 }, g);
      var eps = ["0.1", "0.3", "0.5", "0.7"];
      var samp = [0.819, 0.353, 0.094, 0.039];
      var beam = [0.834, 0.652, 0.464, 0.299];
      var base = 400, scale = 230;
      var bars = [], labs = [];
      for (var i = 0; i < 4; i++) {
        var cx = 170 + i * 180;
        var b1 = S("rect", { x: cx - 56, y: base, width: 52, height: 0, rx: 4, fill: C.blue }, g);
        var b2 = S("rect", { x: cx + 4, y: base, width: 52, height: 0, rx: 4, fill: C.teal }, g);
        bars.push([b1, b2]);
        var l1 = TX(g, cx - 30, base - 8, samp[i].toFixed(3), { "font-size": 13, fill: C.blue, "text-anchor": "middle" });
        var l2 = TX(g, cx + 30, base - 8, beam[i].toFixed(3), { "font-size": 13, fill: C.teal, "text-anchor": "middle" });
        labs.push([l1, l2]);
        TX(g, cx, 424, "epsilon = " + eps[i], { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      }
      S("rect", { x: 790, y: 140, width: 14, height: 14, rx: 3, fill: C.blue }, g);
      TX(g, 810, 152, "sampling", { "font-size": 13, fill: C.sub });
      S("rect", { x: 790, y: 162, width: 14, height: 14, rx: 3, fill: C.teal }, g);
      TX(g, 810, 174, "8-beams", { "font-size": 13, fill: C.sub });
      var note = TX(g, 60, 452, "Beam text stays detectable much longer: 0.299 vs 0.039 at epsilon = 0.7.", { "font-size": 14, fill: C.sub });
      return {
        update: function (t) {
          note.setAttribute("opacity", clamp((t - 0.7) * 3, 0, 1));
          for (var i = 0; i < 4; i++) {
            var pi = ease(clamp((t - 0.1 - i * 0.12) * 2.2, 0, 1));
            bars[i][0].setAttribute("height", samp[i] * scale * pi);
            bars[i][0].setAttribute("y", base - samp[i] * scale * pi);
            bars[i][1].setAttribute("height", beam[i] * scale * pi);
            bars[i][1].setAttribute("y", base - beam[i] * scale * pi);
            labs[i][0].setAttribute("y", base - samp[i] * scale * pi - 8);
            labs[i][1].setAttribute("y", base - beam[i] * scale * pi - 8);
          }
        }
      };
    });

  step("Strong watermarking with almost no quality cost: detection near-perfect, false alarms zero.",
    "Table 2: FPR = 0.0 in every row; ~500 sequences per row, T = 200. Table 9: quality kept.",
    function (g) {
      TX(g, 40, 128, "Scene 6 · the headline result", { "font-size": 20, "font-weight": 700, fill: C.ink });
      TX(g, 60, 162, "TPR at z > 4 by watermark strength (Table 2)", { "font-size": 15, fill: C.sub });
      S("line", { x1: 80, y1: 400, x2: 620, y2: 400, stroke: C.line, "stroke-width": 1 }, g);
      var dlt = ["1", "2", "5"];
      var samp = [0.767, 0.984, 0.996];
      var beam = [0.873, 0.992, 1.0];
      var base = 400, scale = 200;
      var bars = [], labs = [];
      for (var i = 0; i < 3; i++) {
        var cx = 170 + i * 180;
        var b1 = S("rect", { x: cx - 62, y: base, width: 58, height: 0, rx: 4, fill: C.blue }, g);
        var b2 = S("rect", { x: cx + 4, y: base, width: 58, height: 0, rx: 4, fill: C.teal }, g);
        bars.push([b1, b2]);
        var l1 = TX(g, cx - 33, base - 8, samp[i].toFixed(3), { "font-size": 14, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
        var l2 = TX(g, cx + 33, base - 8, beam[i].toFixed(3), { "font-size": 14, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
        labs.push([l1, l2]);
        TX(g, cx, 424, "delta = " + dlt[i], { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      }
      S("rect", { x: 660, y: 190, width: 14, height: 14, rx: 3, fill: C.blue }, g);
      TX(g, 680, 202, "sampling", { "font-size": 14, fill: C.sub });
      S("rect", { x: 660, y: 214, width: 14, height: 14, rx: 3, fill: C.teal }, g);
      TX(g, 680, 226, "8-beams", { "font-size": 14, fill: C.sub });
      TX(g, 660, 270, "False positives at z > 4:", { "font-size": 15, fill: C.dim });
      var fp = TX(g, 660, 306, "0.000", { "font-size": 34, "font-weight": 800, fill: C.teal });
      TX(g, 660, 330, "in every row of Table 2", { "font-size": 13, fill: C.dim });
      TX(g, 660, 366, "TriviaQA EM: 0.374 -> 0.336", { "font-size": 15, fill: C.sub });
      TX(g, 660, 388, "task quality barely moves", { "font-size": 13, fill: C.dim });
      return {
        update: function (t) {
          fp.setAttribute("opacity", clamp((t - 0.6) * 3, 0, 1));
          for (var i = 0; i < 3; i++) {
            var pi = ease(clamp((t - 0.1 - i * 0.15) * 2.2, 0, 1));
            bars[i][0].setAttribute("height", samp[i] * scale * pi);
            bars[i][0].setAttribute("y", base - samp[i] * scale * pi);
            bars[i][1].setAttribute("height", beam[i] * scale * pi);
            bars[i][1].setAttribute("y", base - beam[i] * scale * pi);
            labs[i][0].setAttribute("y", base - samp[i] * scale * pi - 8);
            labs[i][1].setAttribute("y", base - beam[i] * scale * pi - 8);
          }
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
    TX(svg, 40, 54, "Watermark LLMs by counting green tokens", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "A Watermark for Large Language Models · ICML 2023 · Kirchenbauer et al.", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      return { g: g, api: st.build(g) };
    });
    var st = document.createElement("style");
    st.textContent =
      ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-ctl button:active{transform:translateY(1px)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;color:#04231c}";
    root.appendChild(st);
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