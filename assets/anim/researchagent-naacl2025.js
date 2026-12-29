(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  var C = {bg:"#0e1217", ink:"#eef3f8", sub:"#9aa8b6", dim:"#66737f", line:"#27313d", teal:"#2dd4a7", red:"#f4587a", orange:"#f5a623", blue:"#5aa7f0", purple:"#c084fc", pink:"#f9a8d4", panel:"#141b23"};
  function S(tag, attrs, parent) {
    var el = document.createElementNS(NS, tag);
    for (var k in attrs) el.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(el);
    return el;
  }
  function TX(parent, x, y, str, opts) {
    opts = opts || {};
    var t = S("text", {x:x, y:y, "font-size":opts.fs || 14, "font-weight":opts.w || 400, fill:opts.fill || C.ink, "text-anchor":opts.anchor || "start"}, parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); }
  function ease(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function fade(items, t) {
    for (var i = 0; i < items.length; i++) {
      var o = ease((t - items[i].at) * 4);
      var els = items[i].els;
      for (var j = 0; j < els.length; j++) els[j].setAttribute("opacity", o);
    }
  }
  function panel(g, x, y, w, h, label, color) {
    var gp = S("g", {}, g);
    S("rect", {x:x, y:y, width:w, height:h, rx:10, fill:C.panel, stroke:color || C.line, "stroke-width":1.4}, gp);
    if (label) TX(gp, x + 14, y + 24, label, {fs:14, w:700, fill:color || C.sub});
    return gp;
  }
  function chip(g, x, y, str, color, fs) {
    fs = fs || 13;
    var w = str.length * fs * 0.62 + 22;
    var gp = S("g", {}, g);
    S("rect", {x:x, y:y, width:w, height:fs + 14, rx:(fs + 14) / 2, fill:"none", stroke:color, "stroke-width":1.3}, gp);
    TX(gp, x + 11, y + fs + 3, str, {fs:fs, fill:color});
    return gp;
  }
  function arrow(g, x1, y1, x2, y2, color, markerId, dash) {
    return S("line", {x1:x1, y1:y1, x2:x2, y2:y2, stroke:color || C.sub, "stroke-width":1.6, "marker-end":"url(#" + markerId + ")", "stroke-dasharray":dash || "none"}, g);
  }
  function bar(g, x, yTop, w, yBase, color, valTx, label) {
    var h = yBase - yTop;
    var gp = S("g", {}, g);
    S("rect", {x:x, y:yTop, width:w, height:h, rx:3, fill:color}, gp);
    if (valTx) TX(gp, x + w / 2, yTop - 6, valTx, {fs:11, fill:C.ink, anchor:"middle"});
    if (label) TX(gp, x + w / 2, yBase + 16, label, {fs:10, fill:C.sub, anchor:"middle"});
    return gp;
  }

  var STEPS = [
    {
      cap: "An idea is a triple, not one blob",
      foot: "Naive prompting guesses; ResearchAgent grounds each third in literature plus retrieved entities.",
      build: function (g, t) {
        var p1 = panel(g, 40, 110, 400, 330, "Naive: single mega-prompt", C.red);
        var pr = chip(g, 62, 150, "prompt: “invent a research idea”", C.sub, 13);
        var card = S("g", {}, g);
        S("rect", {x:62, y:210, width:356, height:110, rx:8, fill:"none", stroke:C.red, "stroke-width":1.5, "stroke-dasharray":"6 4"}, card);
        TX(card, 80, 240, "“Study X more deeply…”", {fs:15, w:700, fill:C.red});
        TX(card, 80, 266, "ungrounded, repeats known work,", {fs:12, fill:C.sub});
        TX(card, 80, 284, "no literature, no outside knowledge", {fs:12, fill:C.sub});
        var x1 = chip(g, 62, 350, "fluent ≠ novel", C.red, 12);
        var p2 = panel(g, 480, 110, 440, 330, "ResearchAgent: three grounded calls", C.teal);
        var lit = S("g", {}, g);
        for (var i = 0; i < 4; i++) S("rect", {x:502 + i * 3, y:160 + i * 3, width:26, height:34, rx:3, fill:C.panel, stroke:C.blue, "stroke-width":1.2}, lit);
        TX(lit, 502, 226, "cluster L", {fs:12, fill:C.blue});
        var names = ["p = LLM(Tp(L)) · problem", "m = LLM(Tm(p, L)) · method", "d = LLM(Te(p, m, L)) · design"];
        var cards = [];
        for (var j = 0; j < 3; j++) {
          var cg = S("g", {}, g);
          S("rect", {x:580, y:140 + j * 80, width:320, height:56, rx:8, fill:"none", stroke:C.teal, "stroke-width":1.5}, cg);
          TX(cg, 596, 164 + j * 80, names[j], {fs:13, w:600, fill:C.teal});
          arrow(g, 540, 168 + j * 80, 578, 168 + j * 80, C.teal, "arrT");
          cards.push(cg);
        }
        var ent = chip(g, 580, 392, "+ entities Ret(L; K)", C.orange, 12);
        fade([
          {at:0.0, els:[p1, pr, card, x1]},
          {at:0.25, els:[p2, lit]},
          {at:0.45, els:[cards[0]]},
          {at:0.6, els:[cards[1]]},
          {at:0.75, els:[cards[2]]},
          {at:0.85, els:[ent]}
        ], t);
      }
    },
    {
      cap: "Survey: walk the citation graph",
      foot: "Core paper l0 spreads through citation links; abstract similarity prunes off-topic neighbours (≈87 refs).",
      build: function (g, t) {
        var cx = 480, cy = 270, R = 150;
        var keep = [true, true, false, true, true, false, true, true];
        var nodes = [];
        for (var i = 0; i < 8; i++) {
          var a = Math.PI * 2 * i / 8 - Math.PI / 2;
          var x = cx + R * Math.cos(a), y = cy + R * Math.sin(a);
          arrow(g, cx, cy, x, y, keep[i] ? C.blue : C.dim, keep[i] ? "arrB" : "arrS");
          var ng = S("g", {}, g);
          S("circle", {cx:x, cy:y, r:20, fill:C.panel, stroke:keep[i] ? C.blue : C.dim, "stroke-width":1.5}, ng);
          TX(ng, x, y + 4, "l" + (i + 1), {fs:11, fill:keep[i] ? C.blue : C.dim, anchor:"middle"});
          nodes.push({g:ng, keep:keep[i], x:x, y:y});
        }
        var l0 = S("g", {}, g);
        S("circle", {cx:cx, cy:cy, r:28, fill:C.panel, stroke:C.teal, "stroke-width":2}, l0);
        TX(l0, cx, cy + 5, "l0", {fs:14, w:700, fill:C.teal, anchor:"middle"});
        TX(l0, cx, cy - 38, "core paper", {fs:12, fill:C.teal, anchor:"middle"});
        var f = chip(g, 60, 120, "filter: abstract similarity", C.orange, 13);
        var xs = [];
        for (var k = 0; k < nodes.length; k++) {
          if (!nodes[k].keep) {
            var xx = S("g", {}, g);
            S("line", {x1:nodes[k].x - 12, y1:nodes[k].y - 12, x2:nodes[k].x + 12, y2:nodes[k].y + 12, stroke:C.red, "stroke-width":2.4}, xx);
            S("line", {x1:nodes[k].x - 12, y1:nodes[k].y + 12, x2:nodes[k].x + 12, y2:nodes[k].y - 12, stroke:C.red, "stroke-width":2.4}, xx);
            xs.push(xx);
          }
        }
        var ring = S("ellipse", {cx:cx, cy:cy, rx:R + 42, ry:R + 40, fill:"none", stroke:C.teal, "stroke-width":1.3, "stroke-dasharray":"7 5"}, g);
        var cnt = chip(g, 60, 400, "cluster {l0,…,ln} ≈ 87 refs", C.teal, 13);
        fade([
          {at:0.0, els:[l0, f]},
          {at:0.2, els:[nodes[0].g, nodes[1].g, nodes[2].g]},
          {at:0.35, els:[nodes[3].g, nodes[4].g, nodes[5].g]},
          {at:0.5, els:[nodes[6].g, nodes[7].g]},
          {at:0.62, els:xs},
          {at:0.78, els:[ring, cnt]}
        ], t);
      }
    },
    {
      cap: "Entity store + top-k retrieval (Eq. 2)",
      foot: "BLINK tags ≈3 entities per paper; K counts co-occurrences; retrieval keeps the top-k external entities.",
      build: function (g, t) {
        var p1 = panel(g, 40, 110, 250, 150, "50,091 papers", C.blue);
        TX(p1, 56, 152, "titles + abstracts,", {fs:12, fill:C.sub});
        TX(p1, 56, 170, "May–Dec 2023", {fs:12, fill:C.sub});
        var bl = chip(g, 60, 200, "BLINK linker", C.teal, 12);
        arrow(g, 165, 262, 165, 292, C.teal, "arrT");
        var ents = S("g", {}, g);
        chip(ents, 60, 296, "E_l ≈ 3 entities", C.blue, 12);
        var gx = 360, gy = 140, cs = 26;
        var lit = [[0,2],[1,1],[1,4],[2,0],[2,4],[3,3],[4,2],[4,5],[5,1]];
        var cells = [];
        for (var i = 0; i < 6; i++) {
          for (var j = 0; j < 6; j++) {
            var on = false;
            for (var q = 0; q < lit.length; q++) if (lit[q][0] === i && lit[q][1] === j) on = true;
            var rc = S("rect", {x:gx + j * cs, y:gy + i * cs, width:cs - 4, height:cs - 4, rx:3, fill:on ? C.teal : C.panel, stroke:C.line, "stroke-width":1}, g);
            cells.push({el:rc, on:on});
          }
        }
        TX(g, gx, gy - 10, "sparse co-occurrence K", {fs:13, w:700, fill:C.ink});
        var hot = chip(g, gx + 4 * cs, gy + 5 * cs + 8, "GPT-3×CoT 17,326", C.orange, 11);
        var eb = S("g", {}, g);
        S("rect", {x:640, y:120, width:270, height:96, rx:8, fill:C.panel, stroke:C.line, "stroke-width":1.2}, eb);
        TX(eb, 654, 144, "cluster entities E", {fs:12, fill:C.sub});
        chip(eb, 654, 156, "GPT-3", C.blue, 11);
        chip(eb, 724, 156, "CoT", C.blue, 11);
        chip(eb, 794, 156, "RLHF", C.blue, 11);
        arrow(g, gx + 6 * cs + 6, 200, 636, 170, C.sub, "arrS", "5 4");
        var tk = S("g", {}, g);
        chip(tk, 660, 260, "CRISPR", C.teal, 13);
        chip(tk, 660, 300, "Drosophila GRP", C.teal, 13);
        arrow(g, gx + 3 * cs, gy + 6 * cs + 10, 700, 256, C.teal, "arrT");
        var eq = chip(g, 360, 380, "Eq. 2: argmax top-k over normalized K", C.orange, 13);
        var onCells = cells.filter(function (c) { return c.on; }).map(function (c) { return c.el; });
        var offCells = cells.filter(function (c) { return !c.on; }).map(function (c) { return c.el; });
        fade([
          {at:0.0, els:[p1, bl, eb]},
          {at:0.15, els:offCells},
          {at:0.3, els:onCells.slice(0, 5)},
          {at:0.42, els:onCells.slice(5)},
          {at:0.55, els:[hot, ents]},
          {at:0.7, els:[tk]},
          {at:0.85, els:[eq]}
        ], t);
      }
    },
    {
      cap: "Review, refine, stop at saturation",
      foot: "15 ReviewingAgents × 5 criteria push feedback back; criterion scores flatten after ≈3 iterations.",
      build: function (g, t) {
        var gen = [];
        var nm = ["p", "m", "d"];
        for (var i = 0; i < 3; i++) {
          var gg = S("g", {}, g);
          S("rect", {x:60, y:140 + i * 84, width:150, height:56, rx:8, fill:C.panel, stroke:C.teal, "stroke-width":1.5}, gg);
          TX(gg, 76, 166 + i * 84, "draft " + nm[i], {fs:13, w:600, fill:C.teal});
          gen.push(gg);
        }
        var rp = panel(g, 300, 130, 300, 250, "ReviewingAgents (15)", C.purple);
        var dots = [];
        var cols = [C.teal, C.blue, C.purple];
        for (var r = 0; r < 3; r++) {
          for (var c = 0; c < 5; c++) {
            var dg = S("g", {}, g);
            S("circle", {cx:330 + c * 52, cy:190 + r * 56, r:14, fill:C.panel, stroke:cols[r], "stroke-width":1.6}, dg);
            TX(dg, 330 + c * 52, 195 + r * 56, String(r * 5 + c + 1), {fs:10, fill:cols[r], anchor:"middle"});
            dots.push(dg);
          }
        }
        TX(g, 316, 366, "5 criteria per part, 5-pt Likert + feedback", {fs:11, fill:C.sub});
        var fwd = [], bwd = [];
        for (var k = 0; k < 3; k++) {
          fwd.push(arrow(g, 214, 168 + k * 84, 296, 168 + k * 84, C.sub, "arrS"));
          bwd.push(arrow(g, 296, 190 + k * 84, 214, 190 + k * 84, C.red, "arrR", "5 4"));
        }
        var ch = S("g", {}, g);
        S("rect", {x:650, y:130, width:260, height:200, rx:8, fill:C.panel, stroke:C.line, "stroke-width":1.2}, ch);
        S("line", {x1:676, y1:150, x2:676, y2:300, stroke:C.dim, "stroke-width":1.2}, ch);
        S("line", {x1:676, y1:300, x2:890, y2:300, stroke:C.dim, "stroke-width":1.2}, ch);
        TX(ch, 668, 146, "score", {fs:10, fill:C.dim});
        TX(ch, 880, 316, "iteration", {fs:10, fill:C.dim});
        var pts = [[676, 262], [730, 216], [784, 196], [838, 188], [892, 187]];
        var line = S("polyline", {points:"", fill:"none", stroke:C.teal, "stroke-width":2.4}, ch);
        var mk = [];
        for (var m = 0; m < pts.length; m++) mk.push(S("circle", {cx:pts[m][0], cy:pts[m][1], r:4, fill:C.teal}, ch));
        TX(ch, 700, 170, "saturates ≈3 iters", {fs:12, w:700, fill:C.orange});
        var loop = chip(g, 650, 350, "o(t+1) = LLM(T(L, Ret, R(o(t))))", C.teal, 12);
        var nPts = Math.max(1, Math.min(5, Math.floor(t * 6)));
        var lp = [];
        for (var z = 0; z < nPts; z++) lp.push(pts[z].join(","));
        line.setAttribute("points", lp.join(" "));
        fade([
          {at:0.0, els:[rp, gen]},
          {at:0.2, els:[fwd[0], bwd[0], dots[0], dots[1], dots[2], dots[3], dots[4]]},
          {at:0.35, els:[fwd[1], bwd[1], dots[5], dots[6], dots[7], dots[8], dots[9]]},
          {at:0.5, els:[fwd[2], bwd[2], dots[10], dots[11], dots[12], dots[13], dots[14]]},
          {at:0.65, els:[mk[0], mk[1]]},
          {at:0.8, els:[mk[2], mk[3], mk[4]]},
          {at:0.9, els:[loop]}
        ], t);
      }
    },
    {
      cap: "What the knowledge buys (Table 2)",
      foot: "Full beats random substitutes, which beat nothing; dropping references hurts the most.",
      build: function (g, t) {
        var data = [
          ["full", 4.52, 4.28, 4.18], ["w/o Ent", 4.35, 4.13, 4.02], ["w/ Rnd Ent", 4.41, 4.19, 4.13],
          ["w/o Refs", 4.26, 4.08, 3.97], ["w/ Rnd Refs", 4.35, 4.16, 4.02], ["w/o both", 4.20, 4.03, 3.92]
        ];
        var cols = [C.teal, C.blue, C.purple];
        var yBase = 420;
        chip(g, 100, 116, "Problem", cols[0], 12);
        chip(g, 210, 116, "Method", cols[1], 12);
        chip(g, 320, 116, "Experiment", cols[2], 12);
        S("line", {x1:80, y1:yBase, x2:900, y2:yBase, stroke:C.dim, "stroke-width":1.3}, g);
        var hl = S("rect", {x:88, y:270, width:80, height:160, rx:6, fill:"none", stroke:C.teal, "stroke-width":1.3, "stroke-dasharray":"6 4"}, g);
        for (var i = 0; i < data.length; i++) {
          var prog = ease((t - (0.12 + i * 0.12)) * 4);
          var x0 = 100 + i * 135;
          for (var j = 0; j < 3; j++) {
            var v = data[i][j + 1];
            var hf = (v - 3.0) * 90 * prog;
            bar(g, x0 + j * 20, yBase - hf, 16, yBase, cols[j], prog > 0.9 ? String(v) : "", "");
          }
        }
        TX(g, 100 + 28, yBase + 34, "full", {fs:10, w:700, fill:C.teal, anchor:"middle"});
        for (var q = 1; q < data.length; q++) TX(g, 100 + q * 135 + 28, yBase + 34, data[q][0], {fs:10, fill:C.sub, anchor:"middle"});
        fade([{at:0.0, els:[hl]}], t);
      }
    },
    {
      cap: "Grounding amplifies, it does not replace (Table 4)",
      foot: "Mean of Problem/Method/Experiment scores: strong backbones gain ~0.3, weak ones barely move.",
      build: function (g, t) {
        var data = [
          ["GPT-4", 4.05, 4.33, "+0.28"], ["GPT-3.5", 3.58, 3.59, "+0.01"], ["Llama3-8B", 3.66, 4.05, "+0.39"],
          ["Mixtral-8x7B", 3.26, 3.31, "+0.05"], ["Qwen1.5-32B", 3.68, 3.98, "+0.30"]
        ];
        var yBase = 420;
        chip(g, 100, 116, "naive", C.dim, 12);
        chip(g, 200, 116, "full ResearchAgent", C.teal, 12);
        S("line", {x1:80, y1:yBase, x2:900, y2:yBase, stroke:C.dim, "stroke-width":1.3}, g);
        for (var i = 0; i < data.length; i++) {
          var prog = ease((t - (0.12 + i * 0.13)) * 4);
          var x0 = 110 + i * 160;
          var hn = (data[i][1] - 3.0) * 90 * prog;
          var hf = (data[i][2] - 3.0) * 90 * prog;
          bar(g, x0, yBase - hn, 30, yBase, C.dim, prog > 0.9 ? String(data[i][1]) : "", "");
          bar(g, x0 + 38, yBase - hf, 30, yBase, C.teal, prog > 0.9 ? String(data[i][2]) : "", "");
          TX(g, x0 + 34, yBase + 34, data[i][0], {fs:10, fill:C.sub, anchor:"middle"});
          if (prog > 0.9) TX(g, x0 + 34, yBase - hf - 24, data[i][3], {fs:11, w:700, fill:parseFloat(data[i][3]) > 0.2 ? C.teal : C.dim, anchor:"middle"});
        }
      }
    }
  ];

  var rootEl = null, svg = null, stage = null, subTx = null, footerTx = null;
  var idx = 0, playing = true, t0 = 0, raf = 0;
  var DUR = 2600, HOLD = 500;

  function mount(root) {
    rootEl = root;
    var wrap = document.createElement("div");
    wrap.style.cssText = "position:relative;width:100%;height:100%;background:" + C.bg + ";border-radius:12px;overflow:hidden;";
    svg = S("svg", {viewBox:"0 0 960 540", width:"100%", height:"100%"}, wrap);
    var defs = S("defs", {}, svg);
    var mk = [["arrS", C.sub], ["arrT", C.teal], ["arrR", C.red], ["arrP", C.purple], ["arrB", C.blue]];
    for (var i = 0; i < mk.length; i++) {
      var mkr = S("marker", {id:mk[i][0], viewBox:"0 0 10 10", refX:9, refY:5, markerWidth:7, markerHeight:7, orient:"auto-start-reverse"}, defs);
      S("path", {d:"M0 0 L10 5 L0 10 z", fill:mk[i][1]}, mkr);
    }
    S("rect", {x:0, y:0, width:960, height:540, fill:C.bg}, svg);
    TX(svg, 40, 54, "ResearchAgent", {fs:33, w:800, fill:C.ink});
    subTx = TX(svg, 40, 84, "", {fs:17, fill:C.sub});
    S("line", {x1:40, y1:496, x2:920, y2:496, stroke:C.line, "stroke-width":1}, svg);
    footerTx = TX(svg, 40, 522, "", {fs:15, fill:C.dim});
    stage = S("g", {}, svg);
    var loc = window.location || (typeof location !== "undefined" ? location : {search: ""});
    var qs = new URLSearchParams(loc.search || "");
    var q = parseInt(qs.get("step"), 10);
    if (!isNaN(q)) idx = clamp(q - 1, 0, STEPS.length - 1);
    root.appendChild(wrap);
    btn("◀ Prev", "#3b82f6", 600, function () { goto(idx - 1); });
    var pauseTx = btn(playing ? "Pause" : "Play", "#2dd4bf", 720, function () {
      playing = !playing;
      t0 = 0;
      pauseTx.textContent = playing ? "Pause" : "Play";
    });
    btn("Next ▶", "#3b82f6", 840, function () { goto(idx + 1); });
    root._pwaDestroy = function () { cancelAnimationFrame(raf); };
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) playing = false;
    t0 = 0;
    raf = requestAnimationFrame(frame);
  }
  function btn(label, color, x, fn) {
    var b = S("g", {cursor: "pointer"}, svg);
    S("rect", {x: x, y: 452, width: 110, height: 32, rx: 8, fill: "none", stroke: color, "stroke-width": 1.5}, b);
    var tx = TX(b, x + 55, 473, label, {fs: 14.5, w: 600, fill: color, anchor: "middle"});
    b.onclick = fn;
    return tx;
  }
  function goto(i) {
    idx = clamp(i, 0, STEPS.length - 1);
    t0 = 0;
    if (!playing) draw(idx, 1);
  }
  function draw(i, t) {
    while (stage.lastChild) stage.removeChild(stage.lastChild);
    var st = STEPS[i];
    st.build(stage, clamp(t, 0, 1));
    subTx.textContent = "Scene " + (i + 1) + " / " + STEPS.length + " — " + st.cap;
    footerTx.textContent = st.foot;
  }
  function frame(ts) {
    raf = requestAnimationFrame(frame);
    if (!t0) t0 = ts;
    var el = ts - t0;
    if (el > DUR + HOLD) { t0 = ts; if (playing) idx = (idx + 1) % STEPS.length; }
    var t = playing ? clamp(el / DUR, 0, 1) : 1;
    draw(idx, t);
  }

  window.PaperAnim = {mount: mount};
})();