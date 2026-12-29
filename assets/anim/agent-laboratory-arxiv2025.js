(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  var C = { bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0" };
  function S(tag, attrs, parent) { var e = document.createElementNS(NS, tag); if (attrs) { for (var k in attrs) e.setAttribute(k, attrs[k]); } if (parent) parent.appendChild(e); return e; }
  function TX(parent, x, y, str, attrs) { var a = attrs || {}; a.x = x; a.y = y; var t = S("text", a, parent); t.textContent = str; return t; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function BOX(g, x, y, w, h, stroke, fill) { return S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: fill || "#141b23", stroke: stroke || C.line, "stroke-width": 1.5 }, g); }
  function ARR(g, x1, y1, x2, y2, col) {
    var grp = S("g", {}, g);
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col || C.dim, "stroke-width": 2 }, grp);
    var ang = Math.atan2(y2 - y1, x2 - x1), ah = 9;
    S("polygon", { points: x2 + "," + y2 + " " + (x2 - ah * Math.cos(ang - 0.45)) + "," + (y2 - ah * Math.sin(ang - 0.45)) + " " + (x2 - ah * Math.cos(ang + 0.45)) + "," + (y2 - ah * Math.sin(ang + 0.45)), fill: col || C.dim }, grp);
    return grp;
  }
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  var DUR = 2600, HOLD = 500;

  // ---- Scene 1: idea in, paper + code out ----
  step("One research idea in. Code repo + full report out.", "Agent Laboratory turns the academic pipeline into a software pipeline.", function (g) {
    var idea = BOX(g, 40, 210, 170, 110, C.blue);
    TX(g, 125, 245, "Human input", { fill: C.blue, "font-size": 15, "font-weight": 700, "text-anchor": "middle" });
    TX(g, 125, 272, "research idea", { fill: C.ink, "font-size": 14, "text-anchor": "middle" });
    TX(g, 125, 292, "+ notes", { fill: C.sub, "font-size": 14, "text-anchor": "middle" });
    var phases = [];
    var names = ["1 · Literature review", "2 · Experimentation", "3 · Report writing"];
    var cols = [C.teal, C.orange, C.blue];
    for (var i = 0; i < 3; i++) {
      var bx = 290 + i * 190;
      var b = BOX(g, bx, 210, 160, 110, cols[i]);
      TX(g, bx + 80, 250, names[i], { fill: cols[i], "font-size": 15, "font-weight": 700, "text-anchor": "middle" });
      TX(g, bx + 80, 278, ["arXiv API", "mle-solver", "paper-solver"][i], { fill: C.sub, "font-size": 13, "text-anchor": "middle" });
      phases.push(b);
    }
    var out = BOX(g, 830, 190, 100, 70, C.teal);
    TX(g, 880, 218, "report", { fill: C.teal, "font-size": 14, "font-weight": 700, "text-anchor": "middle" });
    TX(g, 880, 240, "(LaTeX)", { fill: C.sub, "font-size": 12, "text-anchor": "middle" });
    var out2 = BOX(g, 830, 275, 100, 70, C.orange);
    TX(g, 880, 303, "code repo", { fill: C.orange, "font-size": 14, "font-weight": 700, "text-anchor": "middle" });
    TX(g, 880, 325, "(python)", { fill: C.sub, "font-size": 12, "text-anchor": "middle" });
    var arrows = [
      ARR(g, 215, 265, 285, 265, C.dim),
      ARR(g, 455, 265, 475, 265, C.dim),
      ARR(g, 645, 265, 665, 265, C.dim),
      ARR(g, 825, 240, 825, 225, C.dim),
      ARR(g, 825, 290, 825, 305, C.dim)
    ];
    var mode = BOX(g, 290, 380, 555, 56, C.line, "#10161d");
    TX(g, 567, 404, "two modes: autonomous, or co-pilot with", { fill: C.sub, "font-size": 13, "text-anchor": "middle" });
    TX(g, 567, 424, "free-form human feedback at any stage", { fill: C.ink, "font-size": 13, "text-anchor": "middle" });
    var all = [idea, mode].concat(phases, [out, out2], arrows);
    return {
      update: function (t) {
        idea.setAttribute("opacity", clamp(t * 6, 0, 1));
        for (var i = 0; i < 3; i++) {
          var o = clamp((t - 0.15 - i * 0.15) / 0.15, 0, 1);
          phases[i].setAttribute("opacity", o);
        }
        var o2 = clamp((t - 0.6) / 0.15, 0, 1);
        out.setAttribute("opacity", o2); out2.setAttribute("opacity", o2);
        for (var j = 0; j < arrows.length; j++) arrows[j].setAttribute("opacity", clamp((t - 0.3 - j * 0.06) / 0.15, 0, 1));
        mode.setAttribute("opacity", clamp((t - 0.75) / 0.15, 0, 1));
      }
    };
  });

  // ---- Scene 2: literature review ----
  step("Phase 1: a PhD-student agent searches arXiv to budget end.", "60-80% of real runs stumble here; stronger models sometimes loop on summary.", function (g) {
    BOX(g, 40, 90, 240, 340, C.teal);
    TX(g, 160, 125, "PhD student agent", { fill: C.teal, "font-size": 16, "font-weight": 700, "text-anchor": "middle" });
    TX(g, 160, 152, "drives the review", { fill: C.sub, "font-size": 13, "text-anchor": "middle" });
    var acts = [];
    var an = [["summary", "top-20 abstracts of a query"], ["full_text", "one complete paper"], ["add_paper", "add to curated list"]];
    for (var i = 0; i < 3; i++) {
      var b = BOX(g, 62, 180 + i * 80, 196, 62, C.line, "#10161d");
      TX(g, 160, 205 + i * 80, an[i][0], { fill: C.ink, "font-size": 15, "font-weight": 700, "text-anchor": "middle" });
      TX(g, 160, 227 + i * 80, an[i][1], { fill: C.sub, "font-size": 12, "text-anchor": "middle" });
      acts.push(b);
    }
    var api = BOX(g, 350, 90, 260, 90, C.blue);
    TX(g, 480, 122, "arXiv API", { fill: C.blue, "font-size": 16, "font-weight": 700, "text-anchor": "middle" });
    TX(g, 480, 148, "queries refine as the agent reads", { fill: C.sub, "font-size": 12, "text-anchor": "middle" });
    ARR(g, 285, 120, 345, 120, C.dim);
    var q = TX(g, 350, 210, "query: “llm agents for research”", { fill: C.sub, "font-size": 14 });
    var list = BOX(g, 680, 90, 240, 340, C.orange);
    TX(g, 800, 122, "reviewed paper list", { fill: C.orange, "font-size": 15, "font-weight": 700, "text-anchor": "middle" });
    ARR(g, 615, 135, 675, 135, C.dim);
    var rows = [];
    for (var r = 0; r < 6; r++) {
      var rw = TX(g, 705, 165 + r * 38, "· paper " + (r + 1), { fill: C.ink, "font-size": 14 });
      rows.push(rw);
    }
    var budget = TX(g, 350, 250, "step budget: run until done or exhausted", { fill: C.dim, "font-size": 13 });
    return {
      update: function (t) {
        for (var i = 0; i < acts.length; i++) {
          var ph = (t * 3 + i * 0.33) % 1;
          acts[i].setAttribute("stroke", ph < 0.33 ? C.teal : C.line);
        }
        q.setAttribute("opacity", clamp(t * 4, 0, 1));
        budget.setAttribute("opacity", clamp((t - 0.3) / 0.15, 0, 1));
        for (var r = 0; r < rows.length; r++) rows[r].setAttribute("opacity", clamp((t - 0.2 - r * 0.1) / 0.12, 0, 1));
      }
    };
  });
  // ---- Scene 3: mle-solver A-E loop ----
  step("Phase 2: mle-solver generates, runs, scores, reflects.", "Every program passes the Python compiler first; compile errors trigger repairs.", function (g) {
    var labels = [["A", "generate code", C.blue], ["B", "run + repair", C.teal], ["C", "score results", C.orange], ["D", "self-reflect", C.blue], ["E", "keep best pool", C.teal]];
    var nodes = [];
    for (var i = 0; i < 5; i++) {
      var ang = -Math.PI / 2 + i * (2 * Math.PI / 5);
      var cx = 480 + 210 * Math.cos(ang), cy = 280 + 160 * Math.sin(ang);
      var b = BOX(g, cx - 92, cy - 34, 184, 68, labels[i][2]);
      TX(g, cx, cy - 6, labels[i][0] + " · " + labels[i][1], { fill: labels[i][2], "font-size": 15, "font-weight": 700, "text-anchor": "middle" });
      TX(g, cx, cy + 18, ["edit a previous program", "compiler must pass", "reward function", "lessons for next try", "top-scoring programs"][i], { fill: C.sub, "font-size": 11, "text-anchor": "middle" });
      nodes.push({ b: b, cx: cx, cy: cy });
    }
    var arcs = [];
    for (var j = 0; j < 5; j++) {
      var a = nodes[j], n = nodes[(j + 1) % 5];
      var dx = n.cx - a.cx, dy = n.cy - a.cy, len = Math.sqrt(dx * dx + dy * dy);
      arcs.push(ARR(g, a.cx + dx / len * 96, a.cy + dy / len * 40, n.cx - dx / len * 96, n.cy - dy / len * 40, C.dim));
    }
    TX(g, 480, 272, "iteration loop", { fill: C.ink, "font-size": 16, "font-weight": 700, "text-anchor": "middle" });
    TX(g, 480, 296, "starts from an empty program", { fill: C.sub, "font-size": 12, "text-anchor": "middle" });
    var pool = BOX(g, 60, 448, 380, 44, C.teal, "#10161d");
    TX(g, 250, 466, "pool: best-scoring files so far", { fill: C.teal, "font-size": 13, "text-anchor": "middle" });
    TX(g, 250, 484, "search always builds on the best known code", { fill: C.sub, "font-size": 12, "text-anchor": "middle" });
    var sub = TX(g, 520, 452, "highest scorer at the end is the submission", { fill: C.orange, "font-size": 13 });
    var it = TX(g, 520, 476, "iteration 1 · 2 · 3 · … until budget ends", { fill: C.dim, "font-size": 12 });
    return {
      update: function (t) {
        var hot = Math.floor(t * 5) % 5;
        for (var i = 0; i < nodes.length; i++) {
          nodes[i].b.setAttribute("stroke", i === hot ? labels[i][2] : C.line);
          nodes[i].b.setAttribute("opacity", clamp((t - i * 0.08) / 0.15, 0, 1));
        }
        for (var j = 0; j < arcs.length; j++) arcs[j].setAttribute("opacity", clamp((t - 0.25 - j * 0.08) / 0.15, 0, 1));
        var po = clamp((t - 0.5) / 0.15, 0, 1);
        pool.setAttribute("opacity", po);
        sub.setAttribute("opacity", po); it.setAttribute("opacity", clamp((t - 0.65) / 0.15, 0, 1));
      }
    };
  });

  // ---- Scene 4: report writing + reviewers ----
  step("Phase 3: paper-solver drafts; three reviewers grade it.", "The PhD agent finalizes, or routes feedback back into earlier subtasks.", function (g) {
    var draft = BOX(g, 60, 110, 250, 120, C.blue);
    TX(g, 185, 140, "paper-solver", { fill: C.blue, "font-size": 16, "font-weight": 700, "text-anchor": "middle" });
    TX(g, 185, 164, "PhD + professor agents", { fill: C.sub, "font-size": 12, "text-anchor": "middle" });
    TX(g, 185, 190, "draft → refine LaTeX report", { fill: C.ink, "font-size": 13, "text-anchor": "middle" });
    ARR(g, 315, 170, 385, 170, C.dim);
    var revs = [];
    for (var i = 0; i < 3; i++) {
      var b = BOX(g, 390, 90 + i * 66, 240, 54, C.orange);
      TX(g, 510, 112 + i * 66, "reviewer " + (i + 1) + " · NeurIPS-style", { fill: C.orange, "font-size": 13, "font-weight": 700, "text-anchor": "middle" });
      TX(g, 510, 132 + i * 66, "originality · quality · clarity", { fill: C.sub, "font-size": 11, "text-anchor": "middle" });
      revs.push(b);
    }
    ARR(g, 635, 170, 700, 170, C.dim);
    var dec = BOX(g, 705, 110, 215, 120, C.teal);
    TX(g, 812, 140, "PhD agent decides", { fill: C.teal, "font-size": 15, "font-weight": 700, "text-anchor": "middle" });
    TX(g, 812, 166, "finalize report", { fill: C.ink, "font-size": 13, "text-anchor": "middle" });
    TX(g, 812, 190, "or route feedback back", { fill: C.ink, "font-size": 13, "text-anchor": "middle" });
    var loop = S("path", { d: "M 705 250 C 480 320 250 300 185 240", fill: "none", stroke: C.red, "stroke-width": 2, "stroke-dasharray": "6 5" }, g);
    TX(g, 440, 320, "report revisions: planning · experiments · interpretation", { fill: C.red, "font-size": 12 });
    var cp = BOX(g, 60, 370, 860, 90, C.line, "#10161d");
    TX(g, 490, 400, "co-pilot mode: free-form human feedback at each stage", { fill: C.ink, "font-size": 14, "font-weight": 700, "text-anchor": "middle" });
    TX(g, 490, 428, "the system acted on 75% of human comments · overall score 3.8/10 → 4.13/10", { fill: C.teal, "font-size": 13, "text-anchor": "middle" });
    return {
      update: function (t) {
        draft.setAttribute("opacity", clamp(t * 5, 0, 1));
        for (var i = 0; i < revs.length; i++) revs[i].setAttribute("opacity", clamp((t - 0.15 - i * 0.12) / 0.15, 0, 1));
        var d = clamp((t - 0.5) / 0.15, 0, 1);
        dec.setAttribute("opacity", d);
        loop.setAttribute("opacity", clamp((t - 0.6) / 0.2, 0, 1));
        cp.setAttribute("opacity", clamp((t - 0.7) / 0.15, 0, 1));
      }
    };
  });
  // ---- Scene 5: headline results ----
  step("Headline: a full pipeline for $2.33 per paper, 84% cheaper.", "Reviewer score 4.0/10 vs a 5.9/10 acceptance bar; co-pilot feedback lifts 3.8 to 4.13.", function (g) {
    var base = 420, scale = 15;
    var data = [["gpt-4o", 2.33, "1165 s", C.teal], ["o1-mini", 7.51, "3617 s", C.blue], ["o1-preview", 13.10, "6201 s", C.orange], ["human", 15, "baseline", C.dim]];
    var bars = [], vals = [], labs = [], times = [];
    for (var i = 0; i < 4; i++) {
      var x = 90 + i * 100, h = data[i][1] * 14;
      var b = S("rect", { x: x, y: base, width: 64, height: 0, rx: 4, fill: data[i][3] }, g);
      bars.push(b);
      vals.push(TX(g, x + 32, base - h - 10, "$" + data[i][1].toFixed(2), { fill: data[i][3], "font-size": 14, "font-weight": 700, "text-anchor": "middle", opacity: 0 }));
      labs.push(TX(g, x + 32, base + 24, data[i][0], { fill: C.ink, "font-size": 13, "text-anchor": "middle" }));
      times.push(TX(g, x + 32, base + 44, data[i][2], { fill: C.dim, "font-size": 11, "text-anchor": "middle" }));
    }
    S("line", { x1: 60, y1: base, x2: 470, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
    TX(g, 60, 90, "cost per generated paper", { fill: C.ink, "font-size": 15, "font-weight": 700 });
    TX(g, 60, 112, "and wall-clock runtime", { fill: C.dim, "font-size": 12 });
    var rows = [
      ["NeurIPS-style reviewer: 4.0 / 10", C.orange],
      ["acceptance threshold: 5.9 / 10", C.dim],
      ["co-pilot feedback: 3.8 → 4.13", C.teal],
      ["MLE-Bench medals: 2G · 1S · 1B", C.blue]
    ];
    var rws = [];
    TX(g, 540, 90, "verdicts on generated papers", { fill: C.ink, "font-size": 15, "font-weight": 700 });
    for (var r = 0; r < rows.length; r++) {
      rws.push(TX(g, 540, 140 + r * 46, rows[r][0], { fill: rows[r][1], "font-size": 15, "font-weight": 700, opacity: 0 }));
    }
    var hl = TX(g, 540, 350, "cheap, imperfect, and a starting point", { fill: C.ink, "font-size": 15, "font-weight": 800, opacity: 0 });
    var hl2 = TX(g, 540, 378, "for human researchers, not a replacement", { fill: C.sub, "font-size": 13, opacity: 0 });
    return {
      update: function (t) {
        for (var i = 0; i < bars.length; i++) {
          var p = ease(clamp((t - i * 0.12) / 0.4, 0, 1));
          var h = data[i][1] * 14 * p;
          bars[i].setAttribute("y", base - h);
          bars[i].setAttribute("height", h);
          vals[i].setAttribute("opacity", clamp((t - 0.3 - i * 0.12) / 0.15, 0, 1));
        }
        for (var r = 0; r < rws.length; r++) rws[r].setAttribute("opacity", clamp((t - 0.35 - r * 0.1) / 0.15, 0, 1));
        var o = clamp((t - 0.7) / 0.15, 0, 1);
        hl.setAttribute("opacity", o); hl2.setAttribute("opacity", o);
      }
    };
  });

  function mount(el) {
    if (el._pwaDestroy) { el._pwaDestroy(); }
    var wrap = document.createElement("div");
    wrap.style.cssText = "position:relative;width:100%;";
    var svg = S("svg", { viewBox: "0 0 960 540", style: "width:100%;display:block;background:" + C.bg + ";border-radius:12px;" });
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg, rx: 12 }, svg);
    var titleTx = TX(svg, 40, 54, "", { fill: C.ink, "font-size": 26, "font-weight": 800 });
    var sceneG = S("g", {}, svg);
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { fill: C.sub, "font-size": 14 });
    wrap.appendChild(svg);
    el.appendChild(wrap);
    var bar = document.createElement("div");
    bar.style.cssText = "display:flex;gap:8px;align-items:center;margin-top:8px;";
    function btn(label) {
      var b = document.createElement("button");
      b.textContent = label;
      b.style.cssText = "background:#141b23;color:#eef3f8;border:1px solid #27313d;border-radius:8px;padding:6px 14px;font-size:13px;cursor:pointer;";
      bar.appendChild(b);
      return b;
    }
    var prevB = btn("◀ Prev"), pauseB = btn("Pause"), nextB = btn("Next ▶");
    var cnt = document.createElement("span");
    cnt.style.cssText = "color:#9aa8b6;font-size:12px;margin-left:auto;";
    bar.appendChild(cnt);
    wrap.appendChild(bar);
    var idx = 0, playing = true, raf = 0, t0 = 0, cur = null;
    var params = new URLSearchParams(location.search);
    var q = parseInt(params.get("step"), 10);
    if (q >= 1 && q <= STEPS.length) idx = q - 1;
    function show(i) {
      idx = ((i % STEPS.length) + STEPS.length) % STEPS.length;
      if (sceneG) { while (sceneG.firstChild) sceneG.removeChild(sceneG.firstChild); }
      var s = STEPS[idx];
      titleTx.textContent = s.caption;
      footerTx.textContent = s.footer;
      cnt.textContent = (idx + 1) + " / " + STEPS.length;
      cur = s.build(sceneG);
      t0 = performance.now();
      if (!playing || window.matchMedia("(prefers-reduced-motion: reduce)").matches) { cur.update(1); }
    }
    function loop(now) {
      raf = requestAnimationFrame(loop);
      if (!cur) return;
      var t = (now - t0) / DUR;
      if (t >= 1) {
        cur.update(1);
        if (playing && now - t0 > DUR + HOLD) { show(idx + 1); }
      } else {
        cur.update(reduced ? 1 : t);
      }
    }
    prevB.onclick = function () { show(idx - 1); };
    nextB.onclick = function () { show(idx + 1); };
    pauseB.onclick = function () {
      playing = !playing;
      pauseB.textContent = playing ? "Pause" : "Play";
      if (playing) t0 = performance.now() - DUR * 0.5;
    };
    var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) { playing = false; pauseB.textContent = "Play"; }
    show(idx);
    raf = requestAnimationFrame(loop);
    el._pwaDestroy = function () { cancelAnimationFrame(raf); el.innerHTML = ""; };
  }
  window.PaperAnim = { mount: mount };
})();