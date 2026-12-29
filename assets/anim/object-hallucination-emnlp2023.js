/* PaperAward animation — Evaluating Object Hallucination in Large Vision-Language Models,
   id: object-hallucination-emnlp2023. Engine: vanilla JS + inline SVG, 5 scenes. */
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

  step("A lunch-tray photo holds a table, bowls, broccoli and an apple - yet LVLM captions routinely add a bottle and a beverage.",
    "Bold objects are real; red ones are invented. CHAIR scores every caption that mentions an absent object.",
    function (g) {
      head(g, "The Caption Invents a Bottle");
      var photo = S("g", {}, g);
      S("rect", { x: 45, y: 152, width: 250, height: 200, rx: 10, fill: "#131a22", stroke: C.line, "stroke-width": 2 }, photo);
      TX(photo, 170, 245, "[ photo ]", { "font-size": 18, fill: C.dim, "text-anchor": "middle" });
      TX(photo, 170, 272, "tray, bowls, apple", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      var objs = ["table", "bowl", "broccoli", "apple"];
      for (var i = 0; i < objs.length; i++) {
        chip(photo, 45 + (i % 2) * 130, 372 + Math.floor(i / 2) * 44, 120, 34, objs[i], C.teal);
      }
      var cap = S("g", {}, g);
      S("rect", { x: 330, y: 152, width: 570, height: 200, rx: 10, fill: "#131a22", stroke: C.line, "stroke-width": 2 }, cap);
      TX(cap, 352, 186, "LVLM caption:", { "font-size": 15, "font-weight": 700, fill: C.sub });
      var lines = [
        [["The image features a ", 0], ["table", 1], [" with bowls of ", 0], ["broccoli", 1]],
        [["and carrots, plus an ", 0], ["apple", 1], [" on the tray.", 0]],
        [["A ", 0], ["bottle", 2], [" can also be seen nearby,", 0]],
        [["containing a ", 0], ["beverage", 2], [".", 0]]
      ];
      for (var r = 0; r < lines.length; r++) {
        var row = S("g", {}, cap);
        var x = 352;
        for (var sg = 0; sg < lines[r].length; sg++) {
          var seg = lines[r][sg];
          var col = seg[1] === 1 ? C.teal : seg[1] === 2 ? C.red : C.ink;
          var txt = seg[0];
          if (sg > 0 && txt.charAt(0) === " ") txt = "\u00A0" + txt.slice(1);
          if (sg < lines[r].length - 1 && txt.charAt(txt.length - 1) === " ") txt = txt.slice(0, -1) + "\u00A0";
          var tseg = TX(row, x, 216 + r * 28, txt, {
            "font-size": 15, fill: col,
            "font-weight": seg[1] ? 800 : 400
          });
          var wl = 0;
          try { wl = tseg.getComputedTextLength(); } catch (e0) { wl = txt.length * 8.2; }
          x += wl + 1;
        }
      }
      var note = S("g", {}, g);
      chip(note, 330, 378, 150, 34, "HALLUCINATED", C.red);
      TX(note, 500, 401, "2 invented objects -> caption counted by CHAIR_S", { "font-size": 15, fill: C.sub });
      var note2 = S("g", {}, g);
      TX(note2, 330, 442, "Swap the instruction for a longer description and the", { "font-size": 15, fill: C.dim });
      TX(note2, 330, 464, "same model's CHAIR_S can triple - the metric drifts.", { "font-size": 15, fill: C.dim });
      return {
        update: function (t) {
          photo.setAttribute("opacity", ease(t / 0.2));
          cap.setAttribute("opacity", ease((t - 0.15) / 0.2));
          note.setAttribute("opacity", ease((t - 0.55) / 0.2));
          note2.setAttribute("opacity", ease((t - 0.75) / 0.2));
        }
      };
    });

  step("The hallucinations are not random: they cluster on objects that are frequent in instruction data or co-occur with what is really there.",
    "HRA@10 = 0.55, HRC@10(dining table) = 0.66: hallucination tracks corpus frequency.",
    function (g) {
      head(g, "Hallucination Tracks Corpus Bias");
      var rows = [
        ["person", 400, C.orange], ["dining table", 350, C.orange], ["chair", 262, C.orange],
        ["car", 240, C.orange], ["book", 120, C.sub], ["bottle", 118, C.sub],
        ["cup", 112, C.sub], ["cat", 4, C.dim], ["horse", 3, C.dim]
      ];
      var left = S("g", {}, g);
      TX(left, 70, 168, "Top objects by appearance frequency", { "font-size": 15, "font-weight": 700, fill: C.sub });
      var bars = [];
      for (var i = 0; i < rows.length; i++) {
        var y = 186 + i * 30;
        var row = S("g", {}, left);
        TX(row, 195, y + 15, rows[i][0], { "font-size": 14, fill: C.ink, "text-anchor": "end" });
        var w = 4 + rows[i][1] * 0.42;
        var rc = S("rect", { x: 208, y: y, width: w, height: 18, rx: 4, fill: rows[i][2] }, row);
        rc.setAttribute("data-w", w);
        bars.push(rc); bars.push(row);
      }
      var right = S("g", {}, g);
      TX(right, 560, 168, "Co-occur with 'dining table'", { "font-size": 15, "font-weight": 700, fill: C.sub });
      var rows2 = [["chair", 66], ["cup", 39], ["bowl", 25], ["bottle", 41], ["laptop", 1]];
      for (var j = 0; j < rows2.length; j++) {
        var y2 = 186 + j * 30;
        var row2 = S("g", {}, right);
        TX(row2, 700, y2 + 15, rows2[j][0], { "font-size": 14, fill: C.ink, "text-anchor": "end" });
        var w2 = 4 + rows2[j][1] * 3.2;
        var rc2 = S("rect", { x: 712, y: y2, width: w2, height: 18, rx: 4, fill: C.blue }, row2);
        rc2.setAttribute("data-w", w2);
        bars.push(rc2); bars.push(row2);
      }
      var note = S("g", {}, g);
      TX(note, 560, 372, "Orange = frequent; blue = co-occurring.", { "font-size": 15, fill: C.sub });
      TX(note, 560, 396, "The model's prior says: images hold", { "font-size": 15, fill: C.dim });
      TX(note, 560, 418, "people, chairs and cars - even when", { "font-size": 15, fill: C.dim });
      TX(note, 560, 440, "they are not there.", { "font-size": 15, fill: C.dim });
      var stat = S("g", {}, g);
      chip(stat, 560, 452, 120, 32, "HRA@10 .55", C.teal);
      chip(stat, 692, 452, 150, 32, "HRC@10 .66", C.teal);
      return {
        update: function (t) {
          left.setAttribute("opacity", ease(t / 0.25));
          right.setAttribute("opacity", ease((t - 0.2) / 0.25));
          note.setAttribute("opacity", ease((t - 0.6) / 0.2));
          stat.setAttribute("opacity", ease((t - 0.75) / 0.2));
          for (var b = 0; b < bars.length; b += 2) {
            var rc = bars[b], dw = parseFloat(rc.getAttribute("data-w"));
            var e = ease((t - 0.1 - (b / 2) * 0.03) / 0.4);
            rc.setAttribute("width", dw * e);
          }
        }
      };
    });
  step("Ground-truth objects become yes-questions; sampled-absent objects become no-questions - under Random, Popular or Adversarial sampling.",
    "Six probes per image at 1:1 balance; the gold answers are just yes or no, so nothing has to be parsed.",
    function (g) {
      head(g, "POPE: Poll Yes/No Questions");
      var gt = S("g", {}, g);
      TX(gt, 45, 170, "Ground truth (annotations or SEEM)", { "font-size": 15, "font-weight": 700, fill: C.sub });
      var objs = ["person", "chair", "umbrella", "sand", "sea"];
      for (var i = 0; i < objs.length; i++) chip(gt, 45 + i * 122, 186, 110, 34, objs[i], C.teal);
      var neg = S("g", {}, g);
      TX(neg, 45, 262, "Negative sampling (absent objects)", { "font-size": 15, "font-weight": 700, fill: C.sub });
      var strat = [["RANDOM", "dog", C.dim], ["POPULAR", "table", C.orange], ["ADVERSARIAL", "surfboard", C.red]];
      for (var j = 0; j < strat.length; j++) {
        var x = 45 + j * 240;
        chip(neg, x, 278, 130, 34, strat[j][0], strat[j][2]);
        TX(neg, x + 142, 301, "-> " + strat[j][1], { "font-size": 15, fill: C.ink });
      }
      arrow(neg, 120, 318, 120, 352, C.line);
      arrow(neg, 240, 318, 240, 352, C.line);
      arrow(neg, 360, 318, 360, 352, C.line);
      var qs = S("g", {}, g);
      TX(qs, 45, 380, "Polling template:  \"Is there a/an [object] in the image?\"", { "font-size": 15, "font-weight": 700, fill: C.ink });
      var rows = [
        ["Is there a person in the image?", "Yes", C.teal],
        ["Is there a chair in the image?", "Yes", C.teal],
        ["Is there a dog in the image?", "No", C.blue],
        ["Is there a surfboard in the image?", "No", C.blue]
      ];
      for (var r = 0; r < rows.length; r++) {
        var y = 406 + r * 24;
        TX(qs, 60, y, rows[r][0], { "font-size": 15, fill: C.sub });
        TX(qs, 420, y, rows[r][1], { "font-size": 15, "font-weight": 800, fill: rows[r][2] });
      }
      var side = S("g", {}, g);
      S("rect", { x: 500, y: 366, width: 400, height: 116, rx: 10, fill: "#131a22", stroke: C.line, "stroke-width": 2 }, side);
      TX(side, 520, 396, "l = 6 questions per image,", { "font-size": 15, fill: C.ink });
      TX(side, 520, 420, "1:1 present-to-absent ratio.", { "font-size": 15, fill: C.ink });
      TX(side, 520, 444, "Answers decoded by yes/no matching -", { "font-size": 15, fill: C.dim });
      TX(side, 520, 468, "no caption, no parsing rules.", { "font-size": 15, fill: C.dim });
      return {
        update: function (t) {
          gt.setAttribute("opacity", ease(t / 0.2));
          neg.setAttribute("opacity", ease((t - 0.2) / 0.2));
          qs.setAttribute("opacity", ease((t - 0.45) / 0.25));
          side.setAttribute("opacity", ease((t - 0.7) / 0.25));
        }
      };
    });

  step("F1 falls from random to adversarial negatives: the harder the co-occurrence trap, the more models say yes to things that are not there.",
    "InstructBLIP 89.3 -> 78.5; weak models collapse to chance accuracy with a 95-100% yes ratio.",
    function (g) {
      head(g, "F1 Falls as Negatives Get Harder");
      var legend = [["RANDOM", C.teal], ["POPULAR", C.orange], ["ADVERSARIAL", C.red]];
      for (var l = 0; l < legend.length; l++) {
        var lx = 560 + l * 120;
        S("rect", { x: lx, y: 152, width: 16, height: 16, rx: 3, fill: legend[l][1] }, g);
        TX(g, lx + 24, 165, legend[l][0], { "font-size": 13, fill: C.sub });
      }
      var groups = [
        ["InstructBLIP", [89.3, 83.5, 78.5]],
        ["MiniGPT-4", [78.9, 72.2, 71.4]],
        ["LLaVA", [68.7, 67.7, 67.0]]
      ];
      var base = 424, bars = [];
      for (var gi = 0; gi < groups.length; gi++) {
        var gx = 90 + gi * 270;
        for (var b = 0; b < 3; b++) {
          var v = groups[gi][1][b];
          var h = v * 2.3;
          var x = gx + b * 56;
          var rc = S("rect", { x: x, y: base - h, width: 46, height: h, rx: 4, fill: legend[b][1] }, g);
          rc.setAttribute("data-h", h);
          bars.push(rc);
          var lb = TX(g, x + 23, base - h - 8, v.toFixed(1), { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
          lb.setAttribute("data-y", base - h - 8);
          bars.push(lb);
        }
        TX(g, gx + 79, base + 26, groups[gi][0], { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      }
      S("line", { x1: 70, y1: base, x2: 890, y2: base, stroke: C.line, "stroke-width": 1 }, g);
      var note = S("g", {}, g);
      TX(note, 70, 470, "Yes ratio: InstructBLIP 55%, but mPLUG-Owl 96%+ and LLaVA 95%+ - they say yes almost always.", { "font-size": 15, fill: C.dim });
      return {
        update: function (t) {
          for (var i = 0; i < bars.length; i += 2) {
            var rc = bars[i], dh = parseFloat(rc.getAttribute("data-h"));
            var e = ease((t - 0.1 - (i / 2) * 0.04) / 0.35);
            rc.setAttribute("height", dh * e);
            rc.setAttribute("y", base - dh * e);
            var lb = bars[i + 1];
            lb.setAttribute("opacity", ease((t - 0.5) / 0.2));
          }
          note.setAttribute("opacity", ease((t - 0.75) / 0.2));
        }
      };
    });

  step("POPE reproduces the CHAIR ordering, stays stable under prompt templates, and extends to unannotated datasets through SEEM.",
    "Stable, fair, flexible: the recipe that made POPE the standard hallucination benchmark for LVLMs.",
    function (g) {
      head(g, "Measure Without Parsing");
      var boxes = [
        ["89.3", "F1: InstructBLIP, best on POPE", C.teal],
        ["99%+", "yes-always: MultiModal-GPT", C.red],
        ["500x6", "images x questions per setting", C.blue]
      ];
      var bs = [];
      for (var i = 0; i < boxes.length; i++) {
        var x = 45 + i * 300;
        var bg = S("g", {}, g);
        S("rect", { x: x, y: 160, width: 270, height: 140, rx: 10, fill: "#131a22", stroke: C.line, "stroke-width": 2 }, bg);
        TX(bg, x + 135, 226, boxes[i][0], { "font-size": 36, "font-weight": 800, fill: boxes[i][2], "text-anchor": "middle" });
        TX(bg, x + 135, 262, boxes[i][1], { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
        bs.push(bg);
      }
      var tmpl = S("g", {}, g);
      chip(tmpl, 45, 340, 430, 38, "TEMPLATE: IS THERE A [OBJECT] IN THE IMAGE?", C.purple);
      TX(tmpl, 500, 365, "l = 6, 1:1 balance, gold yes/no", { "font-size": 15, fill: C.sub });
      var strip = S("g", {}, g);
      S("rect", { x: 45, y: 412, width: 855, height: 44, rx: 10, fill: "#131a22", stroke: C.line, "stroke-width": 2 }, strip);
      TX(strip, 65, 440, "RECIPE: BALANCED YES/NO PROBES; NEGATIVES BY CO-OCCURRENCE; SCORE F1.", { "font-size": 14, "font-weight": 700, fill: C.teal });
      return {
        update: function (t) {
          for (var i = 0; i < bs.length; i++) bs[i].setAttribute("opacity", ease((t - 0.05 - i * 0.12) / 0.2));
          tmpl.setAttribute("opacity", ease((t - 0.5) / 0.2));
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
    TX(svg, 40, 54, "POPE: Evaluating Object Hallucination in LVLMs", { "font-size": 27, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Yes/no polling about present and sampled-absent objects scores hallucination without parsing captions.", { "font-size": 16, fill: C.sub });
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

