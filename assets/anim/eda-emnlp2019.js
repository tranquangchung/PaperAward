/* PaperAward animation — EDA: Easy Data Augmentation Techniques for Text Classification,
   id: eda-emnlp2019. Engine: vanilla JS + inline SVG, 5 scenes. */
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

  step("One sentence, four edits: each augmented copy changes only surface form, never the label.",
    "Table 1: SR swaps synonyms, RI inserts one, RS swaps two words, RD drops words - labels intact.",
    function (g) {
      head(g, "Four Edits, One Sentence");
      var seed = S("g", {}, g);
      chip(seed, 45, 158, 90, 36, "SEED", C.blue);
      TX(seed, 150, 182, "A sad, superior human comedy played out on the back roads of life.", { "font-size": 15, fill: C.ink });
      var rows = [
        { op: "SR", txt: "A lamentable, superior human comedy played out on the backward road of life.", col: C.teal },
        { op: "RI", txt: "A sad, superior human comedy played out on funniness the back roads of life.", col: C.teal },
        { op: "RS", txt: "A sad, superior human comedy played out on roads back the of life.", col: C.blue },
        { op: "RD", txt: "A sad, superior human out on the roads of life.", col: C.orange }
      ];
      var gs = [];
      for (var i = 0; i < rows.length; i++) {
        var r = S("g", {}, g);
        chip(r, 45, 218 + i * 52, 90, 36, rows[i].op, rows[i].col);
        TX(r, 150, 242 + i * 52, rows[i].txt, { "font-size": 14, fill: C.sub });
        gs.push(r);
      }
      var note = TX(g, 45, 452, "Every copy stays the same class - augmentation must never move a sentence across the label boundary.", { "font-size": 15, fill: C.dim });
      return {
        update: function (t) {
          seed.setAttribute("opacity", ease(t / 0.2));
          for (var i = 0; i < gs.length; i++) gs[i].setAttribute("opacity", ease((t - 0.15 - i * 0.12) / 0.18));
          note.setAttribute("opacity", ease((t - 0.7) / 0.25));
        }
      };
    });

  step("Noise scales with sentence length: n = alpha*l edits, and deletion probability p = alpha.",
    "alpha = 0.2: a 5-word sentence gets 1 edit, a 10-word sentence gets 2 - same relative change.",
    function (g) {
      head(g, "One Knob Rules All Four Edits");
      var eq = S("g", {}, g);
      chip(eq, 45, 158, 560, 44, "n = alpha * l   (SR / RI / RS)        p = alpha   (RD)", C.purple);
      TX(eq, 630, 186, "alpha = 0.2 for this picture", { "font-size": 14, fill: C.sub });
      var r1 = S("g", {}, g);
      TX(r1, 45, 246, "l = 5", { "font-size": 14, "font-weight": 800, fill: C.sub });
      TX(r1, 120, 246, "n = 1", { "font-size": 14, "font-weight": 800, fill: C.teal });
      var w1 = ["the", "sad", "man", "left", "early"];
      for (var i = 0; i < w1.length; i++) {
        var hot = i === 2;
        S("rect", { x: 45 + i * 78, y: 260, width: 68, height: 34, rx: 8, fill: "none", stroke: hot ? C.teal : C.line, "stroke-width": hot ? 2 : 1.5 }, r1);
        TX(r1, 79 + i * 78, 282, w1[i], { "font-size": 14, fill: hot ? C.teal : C.sub, "text-anchor": "middle", "font-weight": hot ? 800 : 400 });
      }
      var r2 = S("g", {}, g);
      TX(r2, 45, 346, "l = 10", { "font-size": 14, "font-weight": 800, fill: C.sub });
      TX(r2, 120, 346, "n = 2", { "font-size": 14, "font-weight": 800, fill: C.teal });
      var w2 = ["a", "sad", "superior", "human", "comedy", "played", "out", "on", "the", "roads"];
      for (var j = 0; j < w2.length; j++) {
        var hot2 = j === 4 || j === 9;
        S("rect", { x: 45 + j * 84, y: 360, width: 74, height: 34, rx: 8, fill: "none", stroke: hot2 ? C.teal : C.line, "stroke-width": hot2 ? 2 : 1.5 }, r2);
        TX(r2, 82 + j * 84, 382, w2[j], { "font-size": 13, fill: hot2 ? C.teal : C.sub, "text-anchor": "middle", "font-weight": hot2 ? 800 : 400 });
      }
      var why = S("g", {}, g);
      S("rect", { x: 45, y: 412, width: 870, height: 52, rx: 10, fill: "none", stroke: C.line, "stroke-width": 2 }, why);
      TX(why, 65, 434, "Long sentences absorb more noise while keeping their label, so a fixed edit count would hit", { "font-size": 14 });
      TX(why, 65, 454, "short sentences harder. Scaling n with l equalizes the perturbation across the corpus.", { "font-size": 14 });
      return {
        update: function (t) {
          eq.setAttribute("opacity", ease(t / 0.2));
          r1.setAttribute("opacity", ease((t - 0.25) / 0.2));
          r2.setAttribute("opacity", ease((t - 0.45) / 0.2));
          why.setAttribute("opacity", ease((t - 0.7) / 0.25));
        }
      };
    });

  step("The ablation isolates each operation: all four help at small alpha, all four break at large alpha.",
    "alpha = 0.1 is the sweet spot; SR loses identity, RS becomes a shuffle, RD gets unintelligible.",
    function (g) {
      head(g, "Each Edit Earns Its Place");
      var cols = S("g", {}, g);
      TX(cols, 260, 176, "at alpha = 0.1", { "font-size": 14, "font-weight": 800, fill: C.teal });
      TX(cols, 560, 176, "at alpha = 0.5", { "font-size": 14, "font-weight": 800, fill: C.red });
      var rows = [
        { op: "SR", good: "swaps vocabulary", bad: "sentence identity lost", col: C.teal },
        { op: "RI", good: "most stable curve", bad: "gains shrink slowly", col: C.teal },
        { op: "RS", good: "safe word swaps", bad: "becomes a full shuffle", col: C.blue },
        { op: "RD", good: "forces multi-cue reliance", bad: "sentences unintelligible", col: C.orange }
      ];
      var gs = [];
      for (var i = 0; i < rows.length; i++) {
        var r = S("g", {}, g);
        chip(r, 45, 196 + i * 56, 130, 40, rows[i].op, rows[i].col);
        TX(r, 260, 222 + i * 56, rows[i].good, { "font-size": 15, fill: C.ink });
        TX(r, 560, 222 + i * 56, rows[i].bad, { "font-size": 15, fill: C.sub });
        gs.push(r);
      }
      var note = S("g", {}, g);
      S("rect", { x: 45, y: 424, width: 870, height: 48, rx: 10, fill: "none", stroke: C.line, "stroke-width": 2 }, note);
      TX(note, 65, 444, "No single operation carries EDA: every curve peaks above zero at small alpha, and the N = 500 curve", { "font-size": 14 });
      TX(note, 65, 462, "gains the most. Figure 3 plots all four against alpha for four training-set sizes.", { "font-size": 14 });
      return {
        update: function (t) {
          cols.setAttribute("opacity", ease(t / 0.2));
          for (var i = 0; i < gs.length; i++) gs[i].setAttribute("opacity", ease((t - 0.12 - i * 0.12) / 0.18));
          note.setAttribute("opacity", ease((t - 0.65) / 0.25));
        }
      };
    });

  step("Average accuracy over five tasks: the EDA curve starts higher and catches the full-data ceiling at half the data.",
    "EDA on 50% of the training data reaches 88.6% average accuracy; normal training needs 100% for 88.3%.",
    function (g) {
      head(g, "Half the Data Is Enough");
      var axes = S("g", {}, g);
      S("line", { x1: 80, y1: 420, x2: 520, y2: 420, stroke: C.line, "stroke-width": 2 }, axes);
      S("line", { x1: 80, y1: 420, x2: 80, y2: 160, stroke: C.line, "stroke-width": 2 }, axes);
      TX(axes, 300, 444, "percent of training data", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      TX(axes, 40, 150, "avg acc", { "font-size": 13, fill: C.dim });
      TX(axes, 62, 424, "0", { "font-size": 12, fill: C.dim });
      TX(axes, 296, 436, "50", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      TX(axes, 508, 436, "100", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      var curves = S("g", {}, g);
      S("path", { d: "M 88.8 368 L 102 309.5 L 124 283.5 L 168 264 L 300 251 L 520 236", fill: "none", stroke: C.blue, "stroke-width": 3 }, curves);
      S("path", { d: "M 88.8 316 L 102 283.5 L 124 264 L 168 254.3 L 300 243.2 L 520 234.1", fill: "none", stroke: C.teal, "stroke-width": 3 }, curves);
      var marks = S("g", {}, g);
      S("circle", { cx: 300, cy: 243.2, r: 6, fill: C.teal }, marks);
      S("circle", { cx: 520, cy: 236, r: 6, fill: C.blue }, marks);
      chip(marks, 560, 200, 200, 36, "Normal: 88.3 @ 100%", C.blue);
      chip(marks, 560, 252, 200, 36, "+EDA: 88.6 @ 50%", C.teal);
      TX(marks, 560, 320, "Same ceiling, half the labels.", { "font-size": 14, fill: C.sub });
      return {
        update: function (t) {
          axes.setAttribute("opacity", ease(t / 0.2));
          curves.setAttribute("opacity", ease((t - 0.2) / 0.3));
          marks.setAttribute("opacity", ease((t - 0.55) / 0.3));
        }
      };
    });

  step("Three numbers carry the paper: the small-data gain, the half-data ceiling, and the sweet-spot knob.",
    "Table 2, Section 4.2 and Table 3: +3.0% at N=500, 88.6% at half the data, alpha 0.1 with n_aug 16 down to 4.",
    function (g) {
      head(g, "Edit. Repeat. Generalize.");
      var stats = [
        { k: "Gain at N = 500", v: "+3.0%", s: "avg accuracy 76.9 -> 79.9; only +0.8% on full sets", col: C.teal },
        { k: "EDA on half the data", v: "88.6%", s: "beats 88.3%; normal training on 100%", col: C.blue },
        { k: "Sweet-spot alpha", v: "0.1", s: "n_aug: 16 at N=500; -> 4 with plenty of data", col: C.orange }
      ];
      var boxes = [];
      for (var i = 0; i < 3; i++) {
        var x = 45 + i * 300;
        var bg = S("g", {}, g);
        S("rect", { x: x, y: 160, width: 280, height: 130, rx: 10, fill: "none", stroke: stats[i].col, "stroke-width": 2 }, bg);
        TX(bg, x + 18, 190, stats[i].k, { "font-size": 14, "font-weight": 800, fill: stats[i].col });
        TX(bg, x + 18, 232, stats[i].v, { "font-size": 27, "font-weight": 800, fill: C.ink });
        TX(bg, x + 18, 262, stats[i].s.split(";")[0], { "font-size": 13, fill: C.sub });
        if (stats[i].s.indexOf(";") > 0) TX(bg, x + 18, 280, stats[i].s.split(";")[1], { "font-size": 13, fill: C.sub });
        boxes.push(bg);
      }
      var recipe = S("g", {}, g);
      S("rect", { x: 45, y: 320, width: 870, height: 62, rx: 10, fill: "none", stroke: C.line, "stroke-width": 2 }, recipe);
      TX(recipe, 65, 346, "RECIPE: COUNT n = alpha*l -> APPLY SR / RI / RS / RD -> n_aug COPIES -> TRAIN CNN OR RNN", { "font-size": 14, "font-weight": 800, fill: C.ink });
      TX(recipe, 65, 370, "Pure string surgery over a synonym dictionary: no GPU, no extra corpus, no model changes.", { "font-size": 14 });
      var tail = TX(g, 45, 425, "The default low-data baseline for years - and an honest baseline that shrinks as data grows.", { "font-size": 15, fill: C.dim });
      return {
        update: function (t) {
          for (var i = 0; i < 3; i++) boxes[i].setAttribute("opacity", ease((t - i * 0.12) / 0.18));
          recipe.setAttribute("opacity", ease((t - 0.4) / 0.2));
          tail.setAttribute("opacity", ease((t - 0.6) / 0.3));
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
    TX(svg, 40, 54, "Easy Data Augmentation for Text Classification", { "font-size": 27, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Four label-preserving edits: synonym replacement, insertion, swap, deletion.", { "font-size": 16, fill: C.sub });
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

