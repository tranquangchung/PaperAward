(function () {
  "use strict";
  var C = { bg:"#0e1217", panel:"#16202b", ink:"#eef3f8", sub:"#9aa8b6", dim:"#66737f", line:"#27313d", teal:"#2dd4a7", red:"#f4587a", orange:"#f5a623", blue:"#5aa7f0", purple:"#c084fc", grey:"#3d4956" };
  var DUR = 2600, HOLD = 500;
  var NS = "http://www.w3.org/2000/svg";
  function S(tag, attrs, parent) {
    var el = document.createElementNS(NS, tag);
    for (var k in attrs) el.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(el);
    return el;
  }
  function TX(g, x, y, str, size, fill, anchor, weight) {
    var t = S("text", { x: x, y: y, "font-size": size, fill: fill, "text-anchor": anchor || "middle", "font-family": "Inter,system-ui,sans-serif", "font-weight": weight || "normal" }, g);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function seg(t, a, b) { return clamp((t - a) / (b - a), 0, 1); }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  // Scene 1: the scale wall
  step("Fixing a real bug means finding 32.8 edited lines inside a 438,000-line codebase.", "Instance statistics from Table 1 (mean per instance).", function (g) {
    TX(g, 480, 130, "The input is enormous. The expected edit is tiny.", 20, C.ink, "middle", "600");
    var cards = [
      { x: 90,  label: "Issue text", val: "195 words", sub: "avg (max 4,477)", col: C.blue },
      { x: 380, label: "Codebase", val: "438K lines", sub: "3,010 non-test files (avg)", col: C.red },
      { x: 670, label: "Gold patch", val: "32.8 lines", sub: "1.7 files, 3 functions", col: C.teal }
    ];
    var els = [];
    cards.forEach(function (cd) {
      var rect = S("rect", { x: cd.x, y: 170, width: 200, height: 150, rx: 10, fill: C.panel, stroke: cd.col, "stroke-width": 1.5, opacity: 0 }, g);
      var l1 = TX(g, cd.x + 100, 210, cd.label, 15, C.sub, "middle", "600");
      var l2 = TX(g, cd.x + 100, 255, cd.val, 26, cd.col, "middle", "700");
      var l3 = TX(g, cd.x + 100, 290, cd.sub, 12, C.dim);
      l1.setAttribute("opacity", 0); l2.setAttribute("opacity", 0); l3.setAttribute("opacity", 0);
      els.push({ rect: rect, texts: [l1, l2, l3] });
    });
    var ar = S("path", { d: "M 580 370 L 480 400 L 380 370", fill: "none", stroke: C.orange, "stroke-width": 2, opacity: 0 }, g);
    var note = TX(g, 480, 430, "The model must locate the right files, then edit surgically - no breaking existing tests.", 14, C.orange, "middle", "600");
    note.setAttribute("opacity", 0);
    return { update: function (t) {
      els.forEach(function (e, i) {
        var p = ease(seg(t, 0.05 + i * 0.18, 0.3 + i * 0.18));
        e.rect.setAttribute("opacity", p);
        e.texts.forEach(function (tx) { tx.setAttribute("opacity", p); });
      });
      var q = ease(seg(t, 0.7, 0.9));
      ar.setAttribute("opacity", q); note.setAttribute("opacity", q);
    } };
  });

  // Scene 2: construction funnel
  step("93,139 mined pull requests survive two filters to become 2,294 executable tasks.", "Table 10: construction funnel across the 12 evaluation repositories.", function (g) {
    TX(g, 480, 128, "From pull requests to validated instances", 19, C.ink, "middle", "600");
    var stages = [
      { label: "Crawled PRs closing issues", val: "93,139", w: 640, col: C.blue },
      { label: "After conversion (buildable)", val: "11,407", w: 380, col: C.orange },
      { label: "After execution filter", val: "2,294", w: 180, col: C.teal }
    ];
    var baseY = 170, rowH = 84;
    var bars = [];
    stages.forEach(function (st, i) {
      var y = baseY + i * (rowH + 24);
      var rect = S("rect", { x: 160, y: y, width: 0, height: 52, rx: 8, fill: st.col, opacity: 0.85 }, g);
      var lab = TX(g, 160, y - 8, st.label, 13, C.sub, "start");
      var val = TX(g, 160 + st.w / 2, y + 33, st.val, 20, C.ink, "middle", "700");
      lab.setAttribute("opacity", 0); val.setAttribute("opacity", 0);
      bars.push({ rect: rect, lab: lab, val: val, w: st.w });
    });
    var filt = TX(g, 480, 448, "Filter: repo builds in a sandbox, gold patch passes >= 1 failing test, breaks none.", 13, C.dim);
    filt.setAttribute("opacity", 0);
    return { update: function (t) {
      bars.forEach(function (b, i) {
        var p = ease(seg(t, 0.05 + i * 0.22, 0.35 + i * 0.22));
        b.rect.setAttribute("width", b.w * p);
        b.lab.setAttribute("opacity", p); b.val.setAttribute("opacity", p);
      });
      filt.setAttribute("opacity", ease(seg(t, 0.75, 0.95)));
    } };
  });

  // Scene 3: task loop
  step("One instance: issue + retrieved code go in, a patch comes out, the test suite decides.", "FAIL_TO_PASS tests must pass; PASS_TO_PASS tests must keep passing.", function (g) {
    var boxes = [
      { x: 60,  y: 200, w: 170, h: 90, t1: "GitHub issue", t2: "avg 195 words", col: C.blue },
      { x: 290, y: 200, w: 170, h: 90, t1: "BM25 retrieval", t2: "13k / 27k / 50k files", col: C.purple },
      { x: 505, y: 200, w: 175, h: 90, t1: "Model", t2: "Claude 2, GPT-4, SWE-Llama", col: C.orange },
      { x: 730, y: 200, w: 170, h: 90, t1: "Patch", t2: "unified diff, must apply", col: C.teal }
    ];
    var els = [];
    boxes.forEach(function (b, i) {
      var grp = S("g", { opacity: 0 }, g);
      S("rect", { x: b.x, y: b.y, width: b.w, height: b.h, rx: 10, fill: C.panel, stroke: b.col, "stroke-width": 1.5 }, grp);
      TX(grp, b.x + b.w / 2, b.y + 36, b.t1, 15, C.ink, "middle", "600");
      TX(grp, b.x + b.w / 2, b.y + 62, b.t2, 11, C.sub);
      els.push(grp);
      if (i < boxes.length - 1) {
        var ax = b.x + b.w + 6;
        var arrow = S("path", { d: "M " + ax + " 245 L " + (boxes[i + 1].x - 10) + " 245", stroke: C.sub, "stroke-width": 2, fill: "none", "marker-end": "url(#arr)", opacity: 0 }, g);
        els.push(arrow);
      }
    });
    var sandbox = S("g", { opacity: 0 }, g);
    S("rect", { x: 290, y: 340, width: 380, height: 80, rx: 10, fill: "#101820", stroke: C.line, "stroke-width": 1.5 }, sandbox);
    TX(sandbox, 480, 370, "Sandboxed test run", 14, C.ink, "middle", "600");
    TX(sandbox, 480, 396, "FAIL_TO_PASS: all pass   |   PASS_TO_PASS: none broken", 12, C.sub);
    var down = S("path", { d: "M 815 296 L 815 380 L 678 380", stroke: C.sub, "stroke-width": 2, fill: "none", "marker-end": "url(#arr)", opacity: 0 }, g);
    var verdict = TX(g, 480, 452, "All required tests pass => resolved. Any failure => 0.", 13, C.teal, "middle", "600");
    verdict.setAttribute("opacity", 0);
    return { update: function (t) {
      els.forEach(function (e, i) {
        e.setAttribute("opacity", ease(seg(t, 0.03 + i * 0.07, 0.2 + i * 0.07)));
      });
      var q = ease(seg(t, 0.62, 0.8));
      sandbox.setAttribute("opacity", q); down.setAttribute("opacity", q);
      verdict.setAttribute("opacity", ease(seg(t, 0.82, 0.95)));
    } };
  });

  // Scene 4: retrieval recall
  step("Context is scarce: BM25 recovers only 29.6-51.1% of the files the gold patch touches.", "Gold-file recall, Table 3 (average over all instances). Oracle context = 100%.", function (g) {
    TX(g, 480, 128, "Does the retrieved context even contain the right files?", 19, C.ink, "middle", "600");
    var baseY = 380, maxH = 200, x0 = 200, bw = 110, gap = 60;
    var bars = [
      { lab: "13k tokens", v: 29.58, col: C.blue },
      { lab: "27k tokens", v: 44.41, col: C.purple },
      { lab: "50k tokens", v: 51.06, col: C.orange }
    ];
    var grid = S("g", {}, g);
    [0, 25, 50, 75, 100].forEach(function (p) {
      var y = baseY - (p / 100) * maxH;
      S("line", { x1: x0 - 20, y1: y, x2: x0 + 3 * (bw + gap) + 20, y2: y, stroke: C.line, "stroke-width": 1 }, grid);
      TX(grid, x0 - 30, y + 4, p + "%", 11, C.dim, "end");
    });
    var oline = S("line", { x1: x0 - 20, y1: baseY - maxH, x2: x0 + 3 * (bw + gap) + 20, y2: baseY - maxH, stroke: C.teal, "stroke-width": 2, "stroke-dasharray": "6 5", opacity: 0 }, g);
    var olab = TX(g, x0 + 3 * (bw + gap) + 26, baseY - maxH + 4, "oracle 100%", 12, C.teal, "start", "600");
    olab.setAttribute("opacity", 0);
    var rects = [];
    bars.forEach(function (b, i) {
      var x = x0 + i * (bw + gap);
      var h = (b.v / 100) * maxH;
      var r = S("rect", { x: x, y: baseY, width: bw, height: 0, rx: 4, fill: b.col, opacity: 0.85 }, g);
      var v = TX(g, x + bw / 2, baseY - h - 10, b.v.toFixed(2) + "%", 15, C.ink, "middle", "700");
      var l = TX(g, x + bw / 2, baseY + 22, b.lab, 13, C.sub);
      v.setAttribute("opacity", 0); l.setAttribute("opacity", 0);
      rects.push({ r: r, h: h, v: v, l: l });
    });
    return { update: function (t) {
      rects.forEach(function (b, i) {
        var p = ease(seg(t, 0.05 + i * 0.16, 0.35 + i * 0.16));
        b.r.setAttribute("height", b.h * p);
        b.r.setAttribute("y", baseY - b.h * p);
        b.v.setAttribute("opacity", p); b.l.setAttribute("opacity", p);
      });
      var q = ease(seg(t, 0.65, 0.85));
      oline.setAttribute("opacity", q); olab.setAttribute("opacity", q);
    } };
  });

  // Scene 5: main results
  step("Main results with BM25 context: every model resolves at most 1.96% of real issues.", "% Resolved on the 2,294-instance test set (Table 5).", function (g) {
    TX(g, 480, 128, "% Resolved - BM25 retrieval, no fine-tuning of Claude or GPT", 18, C.ink, "middle", "600");
    var rows = [
      { name: "Claude 2", v: 1.96, col: C.teal },
      { name: "SWE-Llama 13b", v: 0.70, col: C.purple },
      { name: "SWE-Llama 7b", v: 0.70, col: C.purple },
      { name: "ChatGPT-3.5", v: 0.17, col: C.blue },
      { name: "GPT-4", v: 0.00, col: C.grey }
    ];
    var x0 = 250, maxW = 560, rowH = 54, y0 = 165;
    var els = [];
    rows.forEach(function (r, i) {
      var y = y0 + i * rowH;
      var w = (r.v / 2.0) * maxW;
      var nm = TX(g, x0 - 12, y + 22, r.name, 14, C.sub, "end");
      var bar = S("rect", { x: x0, y: y, width: 0, height: 30, rx: 4, fill: r.col, opacity: 0.9 }, g);
      var vt = TX(g, x0 + 10, y + 21, r.v.toFixed(2) + "%", 14, C.ink, "start", "700");
      vt.setAttribute("opacity", 0);
      els.push({ nm: nm, bar: bar, w: w, vt: vt, vtX: x0 + w + 10 });
    });
    S("line", { x1: x0, y1: y0 - 12, x2: x0, y2: y0 + 5 * rowH - rowH + 42, stroke: C.line, "stroke-width": 1 }, g);
    return { update: function (t) {
      els.forEach(function (e, i) {
        var p = ease(seg(t, 0.05 + i * 0.12, 0.35 + i * 0.12));
        e.bar.setAttribute("width", Math.max(e.w * p, 2));
        e.vt.setAttribute("opacity", p);
        e.vt.setAttribute("x", 250 + e.w * p + 10);
      });
    } };
  });

  // Scene 6: headline
  step("The headline: Claude 2 resolves 1.96% - fewer than 2 of every 100 real GitHub issues.", "With oracle file retrieval it rises to 4.80% (5.93% with collapsed context).", function (g) {
    var big = TX(g, 480, 250, "0%", 96, C.teal, "middle", "700");
    TX(g, 480, 300, "of real GitHub issues resolved by the best model tested (Claude 2)", 16, C.sub);
    var cards = [
      { x: 240, lab: "BM25 retrieval", v: "1.96%", col: C.teal },
      { x: 480, lab: "oracle files", v: "4.80%", col: C.orange },
      { x: 720, lab: "oracle collapsed", v: "5.93%", col: C.purple }
    ];
    var els = [];
    cards.forEach(function (cd) {
      var grp = S("g", { opacity: 0 }, g);
      S("rect", { x: cd.x - 100, y: 345, width: 200, height: 78, rx: 10, fill: C.panel, stroke: cd.col, "stroke-width": 1.5 }, grp);
      TX(grp, cd.x, 375, cd.lab, 13, C.sub, "middle", "600");
      TX(grp, cd.x, 408, cd.v, 24, cd.col, "middle", "700");
      els.push(grp);
    });
    var foot = TX(g, 480, 462, "SWE-bench: execution-based evaluation on 2,294 issues from 12 Python repositories.", 13, C.dim);
    foot.setAttribute("opacity", 0);
    return { update: function (t) {
      var p = ease(seg(t, 0.0, 0.45));
      big.textContent = (1.96 * p).toFixed(2) + "%";
      els.forEach(function (e, i) {
        e.setAttribute("opacity", ease(seg(t, 0.5 + i * 0.12, 0.7 + i * 0.12)));
      });
      foot.setAttribute("opacity", ease(seg(t, 0.85, 1)));
    } };
  });

  function mount(el) {
    el.innerHTML = "";
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "background:" + C.bg + ";border-radius:12px" }, el);
    var defs = S("defs", {}, svg);
    var marker = S("marker", { id: "arr", viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse" }, defs);
    S("path", { d: "M0 0 L10 5 L0 10 z", fill: C.sub }, marker);
    var titleTx = TX(svg, 480, 50, "SWE-bench: Can Language Models Resolve Real-World GitHub Issues?", 22, C.ink, "middle", "700");
    var subTx = TX(svg, 480, 78, "Jimenez et al., ICLR 2024", 14, C.sub);
    var capTx = TX(svg, 480, 496, "", 15, C.ink);
    var footTx = TX(svg, 480, 522, "", 13, C.dim);
    var sceneG = null, ctrl = null;
    var cur = 0, t0 = 0, raf = 0, upd = null, paused = false;
    var params = new URLSearchParams(location.search);
    var wantStep = parseInt(params.get("step") || "0", 10);
    var staticMode = params.get("t") === "1" || (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    if (wantStep >= 1 && wantStep <= STEPS.length) cur = wantStep - 1;

    function showScene(i) {
      if (sceneG) sceneG.remove();
      sceneG = S("g", {}, svg);
      var st = STEPS[i];
      capTx.textContent = st.caption;
      footTx.textContent = st.footer;
      upd = st.build(sceneG);
      if (staticMode) { upd.update(1); } else { t0 = performance.now(); upd.update(0); }
    }
    function tick(now) {
      if (upd) {
        var t = (now - t0) / DUR;
        upd.update(clamp(t, 0, 1));
        if (t >= 1 + HOLD / DUR) { cur = (cur + 1) % STEPS.length; showScene(cur); }
      }
      raf = requestAnimationFrame(tick);
    }
    function buildCtl() {
      ctrl = document.createElement("div");
      ctrl.className = "pwa-ctl";
      STEPS.forEach(function (s, i) {
        var b = document.createElement("button");
        b.textContent = String(i + 1);
        b.onclick = function () { cur = i; showScene(cur); paintBtns(); };
        ctrl.appendChild(b);
      });
      el.appendChild(ctrl);
      paintBtns();
    }
    function paintBtns() {
      if (!ctrl) return;
      Array.prototype.forEach.call(ctrl.children, function (b, i) {
        b.style.opacity = i === cur ? "1" : "0.45";
      });
    }
    showScene(cur);
    if (!staticMode) { buildCtl(); raf = requestAnimationFrame(tick); }
    el._pwaDestroy = function () { cancelAnimationFrame(raf); };
  }
  window.PaperAnim = { mount: mount };
})();