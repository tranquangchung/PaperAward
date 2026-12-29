/* CommonsenseQA (Talmor et al. - NAACL 2019) - 5 scenes.
   All numbers from the paper (N19-1421): Tables 1, 5, 6; Figures 1-2. */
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
  function lerp(a, b, t) { return a + (b - a) * (t < 0 ? 0 : t > 1 ? 1 : t); }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  var DUR = 2600, HOLD = 500;
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function heading(g, str) { TX(g, 480, 118, str, { fill: C.ink, "font-size": 17, "font-weight": 600, "text-anchor": "middle", "font-family": "system-ui, sans-serif" }); }

  /* horizontal bar with label above + value at end */
  function hbar(g, x, y, w, h, col, label, valueText) {
    var grp = S("g", null, g);
    TX(grp, x, y - 7, label, { "font-size": 15, fill: C.sub });
    S("rect", { x: x, y: y, width: w, height: h, rx: 5, fill: C.line }, grp);
    var fill = S("rect", { x: x, y: y, width: 0, height: h, rx: 5, fill: col }, grp);
    var val = TX(grp, x + w + 10, y + h - 6, valueText, { "font-size": 15, "font-weight": 700, fill: col });
    val.setAttribute("opacity", 0);
    return {
      set: function (frac, showVal) {
        fill.setAttribute("width", Math.max(0, w * frac));
        if (showVal) val.setAttribute("opacity", 1);
      }
    };
  }

  /* card box with title + lines; returns group (for fading) */
  function card(g, x, y, w, h, col, title, lines) {
    var grp = S("g", null, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: "#141a22", stroke: col, "stroke-width": 1.5 }, grp);
    TX(grp, x + w / 2, y + 26, title, { "font-size": 16, "font-weight": 700, fill: col, "text-anchor": "middle" });
    for (var i = 0; i < lines.length; i++) {
      TX(grp, x + 14, y + 54 + i * 22, lines[i], { "font-size": 13.5, fill: C.sub });
    }
    return grp;
  }

  /* arrow with head from (x1,y1) to (x2,y2) */
  function arrow(g, x1, y1, x2, y2, col) {
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col || C.dim, "stroke-width": 2 }, g);
    var ang = Math.atan2(y2 - y1, x2 - x1);
    var p = S("polygon", {
      points: x2 + "," + y2 + " " +
        (x2 - 9 * Math.cos(ang - 0.45)) + "," + (y2 - 9 * Math.sin(ang - 0.45)) + " " +
        (x2 - 9 * Math.cos(ang + 0.45)) + "," + (y2 - 9 * Math.sin(ang + 0.45)),
      fill: col || C.dim
    }, g);
    return [ln, p];
  }

  /* graph node: circle + label */
  function node(g, cx, cy, r, label, col, fillCol) {
    var grp = S("g", null, g);
    S("circle", { cx: cx, cy: cy, r: r, fill: fillCol || "#141a22", stroke: col, "stroke-width": 2 }, grp);
    TX(grp, cx, cy + r + 20, label, { "font-size": 13.5, fill: C.ink, "text-anchor": "middle", "font-weight": 600 });
    return grp;
  }
  /* ---- scene 1: from ConceptNet to a question ---- */
  step("Sample a concept and its neighbours from ConceptNet, then write a question around it.", "Talmor et al., NAACL 2019 — every question is grounded in a typed relation.", function (g, t) {
    heading(g, "CommonsenseQA starts from ConceptNet");
    var river = S("rect", {x: 400, y: 250, width: 110, height: 44, rx: 8, fill: "none", stroke: C.teal, "stroke-width": 2}, g);
    TX(g, 455, 278, "river", {"text-anchor": "middle", fill: C.teal, "font-size": 17, "font-weight": 600});
    var targets = [["waterfall", 120, 150], ["bridge", 120, 260], ["valley", 120, 370]];
    var tboxes = [];
    for (var i = 0; i < 3; i++) {
      var b = S("rect", {x: targets[i][1], y: targets[i][2], width: 120, height: 40, rx: 8, fill: "none", stroke: C.blue, "stroke-width": 1.5, "stroke-dasharray": "5 4"}, g);
      TX(g, targets[i][1] + 60, targets[i][2] + 26, targets[i][0], {"text-anchor": "middle", fill: C.blue, "font-size": 15});
      arrow(g, targets[i][1] + 120, targets[i][2] + 20, 400, 268, C.dim);
      tboxes.push(b);
    }
    var rel = TX(g, 290, 230, "AtLocation", {"text-anchor": "middle", fill: C.sub, "font-size": 14, "font-style": "italic"});
    var q = card(g, 580, 180, 340, 150, C.orange, "Workers then write a question", ["\"Where on a river can you hold a cup upright", "to catch water on a sunny day?\"  — answer:", "waterfall, one of the sampled targets"]);
    arrow(g, 510, 272, 580, 255, C.sub);
    var note = TX(g, 480, 470, "1 source concept + 3 targets on one relation = one question seed (Figure 1).", {"text-anchor": "middle", fill: C.ink, "font-size": 15});
    return { update: function (tt) {
      river.setAttribute("opacity", clamp(tt * 3));
      rel.setAttribute("opacity", clamp(tt * 3 - 0.3));
      for (var i = 0; i < tboxes.length; i++) tboxes[i].setAttribute("opacity", clamp(tt * 3 - 0.4 - i * 0.2));
      q.setAttribute("opacity", clamp(tt * 2 - 1.0));
      note.setAttribute("opacity", clamp(tt * 2 - 1.4));
    } };
  });

  /* ---- scene 2: hard distractors ---- */
  step("Five options, and every wrong one shares a ConceptNet relation with the question.", "Figure 1b — distractors are sampled from the same relation family as the answer.", function (g, t) {
    heading(g, "Why the distractors are hard");
    var q1 = TX(g, 480, 150, "\"Where on a river can you hold a cup upright to catch water", {"text-anchor": "middle", fill: C.ink, "font-size": 16});
    var q2 = TX(g, 480, 174, "on a sunny day?\"", {"text-anchor": "middle", fill: C.ink, "font-size": 16});
    var opts = [["waterfall", true], ["bridge", false], ["valley", false], ["pebble", false], ["mountain", false]];
    var chips = [];
    for (var i = 0; i < 5; i++) {
      var x = 60 + i * 175;
      var col = opts[i][1] ? C.teal : C.red;
      var box = S("rect", {x: x, y: 230, width: 155, height: 46, rx: 8, fill: "none", stroke: col, "stroke-width": opts[i][1] ? 2.5 : 1.5}, g);
      var mark = opts[i][1] ? "✓ " : "✗ ";
      TX(g, x + 77, 259, mark + opts[i][0], {"text-anchor": "middle", fill: col, "font-size": 15, "font-weight": opts[i][1] ? 700 : 400});
      chips.push(box);
    }
    var ex = card(g, 120, 320, 720, 100, C.blue, "Each distractor is another AtLocation neighbour of 'river'", ["waterfall / bridge / valley from ConceptNet; pebble, mountain worker-written", "surface plausibility cannot pick the answer — you need to know rivers hold water"]);
    var note = TX(g, 480, 470, "Chance is 1/5 = 20%; VecSim+GloVe only reached 22.3% on the random split.", {"text-anchor": "middle", fill: C.orange, "font-size": 15});
    return { update: function (tt) {
      q1.setAttribute("opacity", clamp(tt * 3));
      q2.setAttribute("opacity", clamp(tt * 3));
      for (var i = 0; i < chips.length; i++) chips[i].setAttribute("opacity", clamp(tt * 3 - 0.3 - i * 0.12));
      ex.setAttribute("opacity", clamp(tt * 2 - 0.9));
      note.setAttribute("opacity", clamp(tt * 2 - 1.4));
    } };
  });

  /* ---- scene 3: the construction pipeline ---- */
  step("Sample, write, verify, attach snippets — 15% of formulations get filtered out.", "Figure 2 — the four-stage crowd-sourcing pipeline.", function (g, t) {
    heading(g, "From 16,242 formulations to 12,247 questions");
    var stages = [
      [C.blue, "1. Sample", ["rule-filter ConceptNet edges,", "take source + 3 targets"]],
      [C.teal, "2. Write", ["question + 4 distractors", "(2 ConceptNet, 1 written)"]],
      [C.orange, "3. Verify", ["disjoint workers check;", "15% filtered out"]],
      [C.red, "4. Snippets", ["search-engine context", "for retrieval models"]]
    ];
    var boxes = [];
    for (var i = 0; i < 4; i++) {
      var x = 40 + i * 235;
      boxes.push(card(g, x, 160, 215, 130, stages[i][0], stages[i][1], stages[i][2]));
      if (i < 3) arrow(g, x + 215, 225, x + 235, 225, C.sub);
    }
    var stats = TX(g, 480, 350, "12,247 final questions  •  $0.33 per question  •  122 formulators (10 wrote >85%)", {"text-anchor": "middle", fill: C.ink, "font-size": 15});
    var stats2 = TX(g, 480, 380, "2,254 question concepts  •  12,094 answer nodes  •  22 relation labels  •  13.41 avg tokens", {"text-anchor": "middle", fill: C.sub, "font-size": 14});
    var splits = TX(g, 480, 440, "80 / 10 / 10 split — random split is primary: on average 5 points harder than the concept split.", {"text-anchor": "middle", fill: C.orange, "font-size": 15});
    return { update: function (tt) {
      for (var i = 0; i < boxes.length; i++) boxes[i].setAttribute("opacity", clamp(tt * 3 - i * 0.25));
      stats.setAttribute("opacity", clamp(tt * 2 - 0.9));
      stats2.setAttribute("opacity", clamp(tt * 2 - 1.1));
      splits.setAttribute("opacity", clamp(tt * 2 - 1.3));
    } };
  });

  /* ---- scene 4: main results ---- */
  step("Test accuracy on the random split: pretrained models lead, humans stay far above.", "Table 5 — random split; human accuracy is majority vote.", function (g, t) {
    heading(g, "Where 2018 models land");
    var rows = [["VecSim+GloVe", 22.3, C.dim], ["BiDAF++ (snippets)", 32.0, C.dim], ["ESIM+ELMo", 34.1, C.dim], ["GPT", 45.5, C.blue], ["BERT-LARGE", 55.9, C.teal], ["Human", 88.9, C.orange]];
    var bars = [];
    for (var r = 0; r < rows.length; r++) {
      var y0 = 150 + r * 52;
      TX(g, 210, y0 + 15, rows[r][0], {"text-anchor": "end", fill: C.sub, "font-size": 14});
      S("rect", {x: 225, y: y0, width: 500, height: 20, rx: 4, fill: C.line}, g);
      var f = S("rect", {x: 225, y: y0, width: 0, height: 20, rx: 4, fill: rows[r][2]}, g);
      TX(g, 737, y0 + 15, rows[r][1].toFixed(1), {fill: C.ink, "font-size": 14});
      bars.push({f: f, frac: rows[r][1] / 100});
    }
    var note = TX(g, 480, 480, "33 points separate BERT-LARGE from humans — commonsense knowledge is the bottleneck.", {"text-anchor": "middle", fill: C.orange, "font-size": 15});
    return { update: function (tt) {
      for (var i = 0; i < bars.length; i++) {
        bars[i].f.setAttribute("width", Math.max(0, 500 * bars[i].frac * ease(clamp((tt - 0.1 - i * 0.1) / 0.35, 0, 1))));
      }
      note.setAttribute("opacity", clamp(tt * 2 - 1.3));
    } };
  });

  /* ---- scene 5: the SANITY check (headline) ---- */
  step("Replace hard distractors with random ConceptNet nodes: BERT-LARGE jumps to 92.3%.", "Table 5 SANITY columns — the difficulty lives in the curated distractors.", function (g, t) {
    heading(g, "The SANITY check");
    var pairs = [["Random split", 55.9, 92.3], ["Concept split", 63.6, 93.2]];
    var bars = [];
    for (var r = 0; r < 2; r++) {
      var y0 = 170 + r * 100;
      TX(g, 210, y0 + 15, pairs[r][0], {"text-anchor": "end", fill: C.sub, "font-size": 15});
      for (var k = 0; k < 2; k++) {
        var v = pairs[r][k + 1];
        var yy = y0 + (k === 0 ? 0 : 32);
        S("rect", {x: 225, y: yy, width: 500, height: 22, rx: 4, fill: C.line}, g);
        var f = S("rect", {x: 225, y: yy, width: 0, height: 22, rx: 4, fill: k === 0 ? C.teal : C.red}, g);
        TX(g, 737, yy + 16, (k === 0 ? "real  " : "SANITY ") + v.toFixed(1), {fill: k === 0 ? C.ink : C.red, "font-size": 14});
        bars.push({f: f, frac: v / 100, k: r * 2 + k});
      }
    }
    var d = TX(g, 480, 400, "Δ = Acc_SANITY − Acc = 92.3 − 55.9 = 36.4 points for BERT-LARGE", {"text-anchor": "middle", fill: C.ink, "font-size": 16});
    var note = TX(g, 480, 445, "Every trained model soars with random distractors — the hard ones carry the challenge.", {"text-anchor": "middle", fill: C.orange, "font-size": 15});
    return { update: function (tt) {
      for (var i = 0; i < bars.length; i++) {
        bars[i].f.setAttribute("width", Math.max(0, 500 * bars[i].frac * ease(clamp((tt - 0.1 - i * 0.12) / 0.35, 0, 1))));
      }
      d.setAttribute("opacity", clamp(tt * 2 - 1.0));
      note.setAttribute("opacity", clamp(tt * 2 - 1.3));
    } };
  }
  );  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "CommonsenseQA", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Talmor et al., NAACL 2019 — ConceptNet concepts become five-choice questions; hard distractors carry the difficulty.",
      { "font-size": 17, fill: C.sub });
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
      ".pwa-play{background:" + C.teal + ";color:#08302a}" +
      ".pwa-nav{background:#1b2530;color:" + C.sub + "}";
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
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;";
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
      footerTx.setAttribute("font-size", sc.footer.length > 100 ? 14 : 16);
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