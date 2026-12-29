(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  var C = { bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0" };

  function S(tag, attrs, parent) {
    var el = document.createElementNS(NS, tag);
    for (var k in attrs) el.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(el);
    return el;
  }
  function TX(parent, x, y, str, attrs) {
    var a = attrs || {};
    a.x = x; a.y = y;
    a.fill = a.fill || C.ink;
    a["font-size"] = a["font-size"] || 14;
    a["font-family"] = a["font-family"] || "system-ui, sans-serif";
    var el = S("text", a, parent);
    el.textContent = str;
    return el;
  }
  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function BOX(g, x, y, w, h, stroke, fill) {
    return S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: fill || "#141b23", stroke: stroke || C.line, "stroke-width": 1.5 }, g);
  }
  function ARR(g, x1, y1, x2, y2, col) {
    return S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col || C.dim, "stroke-width": 1.5, "marker-end": "url(#pwaArrow)" }, g);
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ---- Step 1: the eight-model family, total vs activated params ---- */
  step(
    "The family: six dense models and two MoE models",
    "Dense bars show full size; MoE models show a dim total bar with the activated slice in teal (30B-A3B: 3B of 30B; 235B-A22B: 22B of 235B).",
    function (g) {
      var models = [
        { n: "0.6B", tot: 0.6, act: 0.6 }, { n: "1.7B", tot: 1.7, act: 1.7 },
        { n: "4B", tot: 4, act: 4 }, { n: "8B", tot: 8, act: 8 },
        { n: "14B", tot: 14, act: 14 }, { n: "32B", tot: 32, act: 32 },
        { n: "30B-A3B", tot: 30, act: 3 }, { n: "235B-A22B", tot: 235, act: 22 }
      ];
      var x0 = 90, yBase = 430, maxH = 300, bw = 62, gap = 26;
      TX(g, x0, 92, "Parameters per model (B)", { fill: C.sub, "font-size": 15 });
      var bars = [];
      models.forEach(function (m, i) {
        var x = x0 + i * (bw + gap);
        var hTot = Math.max(4, (m.tot / 235) * maxH);
        var bTot = S("rect", { x: x, y: yBase, width: bw, height: 0, rx: 4, fill: m.act === m.tot ? "#1d4a3d" : "#232c38", stroke: m.act === m.tot ? C.teal : C.line, "stroke-width": 1.5 }, g);
        var hAct = Math.max(2, (m.act / 235) * maxH);
        var bAct = S("rect", { x: x + bw * 0.25, y: yBase, width: bw * 0.5, height: 0, rx: 3, fill: m.act === m.tot ? "transparent" : C.teal, opacity: m.act === m.tot ? 0 : 0.9 }, g);
        var lab = TX(g, x + bw / 2, yBase + 22, m.n, { "text-anchor": "middle", fill: C.sub, "font-size": 12 });
        var val = TX(g, x + bw / 2, yBase - hTot - 8, String(m.tot) + "B", { "text-anchor": "middle", fill: C.dim, "font-size": 11 });
        bars.push({ bTot: bTot, bAct: bAct, hTot: hTot, hAct: hAct, yBase: yBase, m: m });
      });
      return {
        update: function (t) {
          var te = ease(t);
          bars.forEach(function (b, i) {
            var st = clamp((te - i * 0.07) / 0.5, 0, 1);
            b.bTot.setAttribute("height", b.hTot * st);
            b.bTot.setAttribute("y", b.yBase - b.hTot * st);
            b.bAct.setAttribute("height", b.hAct * st);
            b.bAct.setAttribute("y", b.yBase - b.hAct * st);
          });
        }
      };
    }
  );

  /* ---- Step 2: MoE routing, 128 experts -> 8 activated ---- */
  step(
    "MoE routing: 8 of 128 experts per token, no shared experts",
    "The flagship activates 22B of 235B parameters; the load-balancing loss spreads tokens across experts at the global-batch level.",
    function (g) {
      var cols = 16, rows = 8, ex = 22, ey = 22, r = 5.5;
      var x0 = 70, y0 = 110;
      var experts = [];
      for (var i = 0; i < cols * rows; i++) {
        var cx = x0 + (i % cols) * ex, cy = y0 + Math.floor(i / cols) * ey;
        var dot = S("circle", { cx: cx, cy: cy, r: r, fill: "#232c38", stroke: C.line, "stroke-width": 1 }, g);
        experts.push({ dot: dot, cx: cx, cy: cy, hot: i % 16 === 3 || i % 29 === 7 });
      }
      TX(g, x0, 96, "128 experts (235B-A22B)", { fill: C.sub, "font-size": 14 });
      var tok = BOX(g, 640, 150, 130, 60, C.blue, "#122236");
      TX(g, 705, 176, "token", { "text-anchor": "middle", fill: C.blue, "font-size": 14 });
      TX(g, 705, 196, "router top-8", { "text-anchor": "middle", fill: C.sub, "font-size": 11 });
      var out = BOX(g, 640, 320, 130, 60, C.teal, "#0f2a22");
      TX(g, 705, 346, "output y", { "text-anchor": "middle", fill: C.teal, "font-size": 14 });
      TX(g, 705, 366, "= sum of 8 experts", { "text-anchor": "middle", fill: C.sub, "font-size": 11 });
      ARR(g, 705, 210, 705, 320, C.dim);
      var lines = [];
      experts.forEach(function (e) {
        if (e.hot) lines.push(S("line", { x1: e.cx, y1: e.cy, x2: 640, y2: 180, stroke: C.teal, "stroke-width": 1.2, opacity: 0 }, g));
      });
      var note = TX(g, 70, 340, "", { fill: C.orange, "font-size": 12 });
      return {
        update: function (t) {
          var te = ease(t);
          var lit = clamp(te / 0.6, 0, 1);
          experts.forEach(function (e, i) {
            if (e.hot && lit > (i / 128) * 0.5 + 0.2) {
              e.dot.setAttribute("fill", C.teal);
              e.dot.setAttribute("stroke", C.teal);
            }
          });
          lines.forEach(function (ln, i) {
            ln.setAttribute("opacity", String(clamp((te - 0.5 - i * 0.02) / 0.2, 0, 0.8)));
          });
          note.textContent = te > 0.75 ? "teal = activated for this token (illustrative subset)" : "";
        }
      };
    }
  );

  /* ---- Step 3: three pretraining stages ---- */
  step(
    "Pretraining: knowledge, then reasoning, then long context",
    "Stage 1: 30T+ general tokens at 4,096 context. Stage 2: ~5T reasoning-heavy tokens. Stage 3: hundreds of billions at 32,768, RoPE base 10,000 → 1,000,000 (ABF).",
    function (g) {
      var stages = [
        { n: "Stage 1", d: "General >30T tokens\nseq len 4,096", col: C.blue, w: 220 },
        { n: "Stage 2", d: "Reasoning ~5T tokens\nseq len 4,096\naccelerated LR decay", col: C.orange, w: 220 },
        { n: "Stage 3", d: "Long context 100s of B\nseq len 32,768\nABF: RoPE 10k → 1M\nYARN + DCA: 4x infer", col: C.teal, w: 260 }
      ];
      var x = 60, y = 150;
      var boxes = [];
      stages.forEach(function (s, i) {
        var bx = BOX(g, x, y, s.w, 170, s.col, "#141b23");
        TX(g, x + 16, y + 32, s.n, { fill: s.col, "font-size": 17 });
        s.d.split("\n").forEach(function (ln, j) {
          TX(g, x + 16, y + 62 + j * 22, ln, { fill: C.sub, "font-size": 13 });
        });
        boxes.push({ bx: bx, x: x, s: s });
        if (i < 2) ARR(g, x + s.w, y + 85, x + s.w + 46, y + 85, C.dim);
        x += s.w + 46;
      });
      var mix = TX(g, 60, 380, "Stage 3 mix: 75% of sequences 16K–32K, 25% of 4K–16K", { fill: C.dim, "font-size": 13 });
      var abf = TX(g, 60, 410, "RoPE base frequency raised 10,000 → 1,000,000 for long-context training (ABF)", { fill: C.orange, "font-size": 13 });
      return {
        update: function (t) {
          var te = ease(t);
          boxes.forEach(function (b, i) {
            var st = clamp((te - i * 0.22) / 0.35, 0, 1);
            b.bx.setAttribute("opacity", String(0.15 + 0.85 * st));
          });
          mix.setAttribute("opacity", String(clamp((te - 0.7) / 0.3, 0, 1)));
          abf.setAttribute("opacity", String(clamp((te - 0.8) / 0.3, 0, 1)));
        }
      };
    }
  );

  /* ---- Step 4: four-stage flagship pipeline + distillation shortcut ---- */
  step(
    "Post-training: four stages for flagships, distillation for the rest",
    "Flagships (235B-A22B, 32B): cold start → reasoning RL → mode fusion → general RL. Lightweight models skip RL: strong-to-weak distillation at ~1/10 the GPU hours.",
    function (g) {
      var flag = ["Cold start\nSFT verified CoT", "Reasoning RL\nrule rewards", "Mode fusion\n/think /no_think", "General RL\n3 reward types"];
      var x = 50, y = 120, w = 180, h = 90, gap = 34;
      var boxes = [];
      TX(g, x, y - 14, "Flagship pipeline", { fill: C.blue, "font-size": 15 });
      flag.forEach(function (d, i) {
        var bx = BOX(g, x, y, w, h, i === 3 ? C.teal : C.blue, "#141b23");
        d.split("\n").forEach(function (ln, j) {
          TX(g, x + w / 2, y + 36 + j * 20, ln, { "text-anchor": "middle", fill: j === 0 ? C.ink : C.sub, "font-size": j === 0 ? 14 : 12 });
        });
        boxes.push({ bx: bx, d: d });
        if (i < 3) ARR(g, x + w, y + h / 2, x + w + gap - 4, y + h / 2, C.dim);
        x += w + gap;
      });
      var end = BOX(g, 50, 260, 220, 56, C.red, "#2a1520");
      TX(g, 160, 284, "Qwen3-235B-A22B", { "text-anchor": "middle", fill: C.red, "font-size": 14 });
      TX(g, 160, 304, "Qwen3-32B", { "text-anchor": "middle", fill: C.red, "font-size": 14 });
      ARR(g, 50 + 3 * (w + gap) - gap + w / 2, y + h, 170, 260, C.dim);
      TX(g, 340, 282, "Base models also feed distillation:", { fill: C.sub, "font-size": 14 });
      var dist = BOX(g, 340, 300, 300, 76, C.orange, "#241c10");
      TX(g, 490, 328, "Strong-to-Weak Distillation", { "text-anchor": "middle", fill: C.orange, "font-size": 15 });
      TX(g, 490, 352, "off-policy SFT → on-policy KL", { "text-anchor": "middle", fill: C.sub, "font-size": 12 });
      var end2 = BOX(g, 690, 300, 220, 76, C.teal, "#0f2a22");
      TX(g, 800, 328, "30B-A3B, 14B, 8B,", { "text-anchor": "middle", fill: C.teal, "font-size": 14 });
      TX(g, 800, 348, "4B, 1.7B, 0.6B", { "text-anchor": "middle", fill: C.teal, "font-size": 14 });
      TX(g, 800, 368, "~1/10 GPU hours", { "text-anchor": "middle", fill: C.dim, "font-size": 11 });
      ARR(g, 640, 338, 690, 338, C.dim);
      var trade = TX(g, 50, 410, "", { fill: C.orange, "font-size": 12.5 });
      return {
        update: function (t) {
          var te = ease(t);
          boxes.forEach(function (b, i) {
            b.bx.setAttribute("opacity", String(clamp((te - i * 0.12) / 0.25, 0, 1) * 0.85 + 0.15));
          });
          trade.textContent = te > 0.7 ? "Trade-off (Table 22): fusion + general RL trade a little thinking-mode AIME/code score for versatility" : "";
        }
      };
    }
  );

  /* ---- Step 5: thinking budget + Table 21 ---- */
  step(
    "Thinking budget knob, and the distillation cost argument",
    "Figure 2: Pass@1 rises smoothly as the thinking budget grows 1K → 32K; non-thinking stays flat. Table 21 (Qwen3-8B, AIME'24): on-policy distillation 74.4 beats distillation+RL 67.6 at 1,800 vs 17,920 GPU hours.",
    function (g) {
      var x0 = 70, y0 = 380, plotW = 340, plotH = 200;
      S("line", { x1: x0, y1: y0, x2: x0 + plotW, y2: y0, stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: x0, y1: y0, x2: x0, y2: y0 - plotH, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, x0 + plotW / 2, y0 + 34, "Thinking budget (K tokens)", { "text-anchor": "middle", fill: C.sub, "font-size": 13 });
      TX(g, x0 - 40, y0 - plotH / 2, "Pass@1", { fill: C.sub, "font-size": 13, transform: "rotate(-90 " + (x0 - 40) + " " + (y0 - plotH / 2) + ")" });
      var budgets = [1, 2, 4, 8, 16, 32];
      budgets.forEach(function (b, i) {
        var x = x0 + 20 + i * ((plotW - 40) / 5);
        TX(g, x, y0 + 18, String(b), { "text-anchor": "middle", fill: C.dim, "font-size": 11 });
      });
      var thinkPath = S("path", { d: "", fill: "none", stroke: C.blue, "stroke-width": 2.5 }, g);
      var nonPath = S("path", { d: "", fill: "none", stroke: C.red, "stroke-width": 2, "stroke-dasharray": "5 4" }, g);
      TX(g, x0 + 30, 130, "Thinking mode", { fill: C.blue, "font-size": 12 });
      TX(g, x0 + 30, 150, "Non-thinking mode", { fill: C.red, "font-size": 12 });
      var budgetNote = TX(g, x0, 180, "", { fill: C.orange, "font-size": 11.5 });
      var t21 = [
        { n: "Off-policy", v: 55.0, d: "55.0", col: C.dim },
        { n: "+ RL", v: 67.6, col: C.orange },
        { n: "+ On-policy dist.", v: 74.4, col: C.teal }
      ];
      var tx0 = 560, tyBase = 300, maxV = 80;
      TX(g, tx0, 110, "Table 21 (AIME'24, Qwen3-8B)", { fill: C.sub, "font-size": 14 });
      var bars = [];
      t21.forEach(function (m, i) {
        var x = tx0 + i * 120, h = (m.v / maxV) * 150;
        var b = S("rect", { x: x, y: tyBase, width: 74, height: 0, rx: 4, fill: m.col, opacity: 0.85 }, g);
        var val = TX(g, x + 37, tyBase - h - 8, String(m.d || m.v), { "text-anchor": "middle", fill: C.ink, "font-size": 13, opacity: 0 });
        TX(g, x + 37, tyBase + 20, m.n, { "text-anchor": "middle", fill: C.sub, "font-size": 11.5 });
        bars.push({ b: b, h: h, val: val });
      });
      var gpu = TX(g, tx0, tyBase + 52, "GPU hours: 1,800 (distill) vs 17,920 (distill+RL)", { fill: C.dim, "font-size": 12, opacity: 0 });
      return {
        update: function (t) {
          var te = ease(t);
          var prog = clamp(te / 0.6, 0, 1);
          var dT = "", dN = "";
          var nPts = Math.max(2, Math.floor(prog * 30));
          for (var i = 0; i <= nPts; i++) {
            var f = i / 30;
            var x = x0 + 20 + f * (plotW - 40);
            var yT = y0 - (0.25 + 0.6 * f) * plotH;
            var yN = y0 - 0.3 * plotH;
            dT += (i === 0 ? "M" : "L") + x.toFixed(1) + " " + yT.toFixed(1);
            dN += (i === 0 ? "M" : "L") + x.toFixed(1) + " " + yN.toFixed(1);
          }
          thinkPath.setAttribute("d", dT);
          nonPath.setAttribute("d", dN);
          budgetNote.textContent = prog > 0.9 ? "cutoff sentence inserted when budget runs out" : "";
          bars.forEach(function (b, i) {
            var st = clamp((te - 0.4 - i * 0.12) / 0.25, 0, 1);
            b.b.setAttribute("height", b.h * st);
            b.b.setAttribute("y", tyBase - b.h * st);
            b.val.setAttribute("opacity", String(st));
          });
          gpu.setAttribute("opacity", String(clamp((te - 0.85) / 0.15, 0, 1)));
        }
      };
    }
  );

  /* ---- mount / UI / loop ---- */
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    var wrap = document.createElement("div");
    wrap.style.position = "relative";
    wrap.style.width = "100%";
    var svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", "0 0 960 540");
    svg.style.width = "100%";
    svg.style.background = C.bg;
    svg.style.borderRadius = "12px";
    wrap.appendChild(svg);
    var defs = S("defs", {}, svg);
    var mk = S("marker", { id: "pwaArrow", viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse" }, defs);
    S("path", { d: "M 0 0 L 10 5 L 0 10 z", fill: C.sub }, mk);
    S("rect", { x: 0, y: 0, width: 960, height: 540, rx: 12, fill: C.bg }, svg);
    var titleTx = TX(svg, 40, 54, "", { fill: C.ink, "font-size": 26, "font-weight": 800 });
    var sceneG = S("g", {}, svg);
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1.5 }, svg);
    var footerG = S("g", {}, svg);
    function setFooter(str) {
      while (footerG.firstChild) footerG.removeChild(footerG.firstChild);
      var words = str.split(" "), lines = [], cur = "";
      words.forEach(function (w) {
        if ((cur + " " + w).trim().length > 110) { lines.push(cur.trim()); cur = w; }
        else cur += " " + w;
      });
      if (cur.trim()) lines.push(cur.trim());
      lines.slice(0, 2).forEach(function (ln, j) {
        TX(footerG, 40, 514 + j * 17, ln, { fill: C.sub, "font-size": 13 });
      });
    }
    var bar = document.createElement("div");
    bar.style.display = "flex";
    bar.style.gap = "8px";
    bar.style.alignItems = "center";
    bar.style.marginTop = "10px";
    function btn(label) {
      var b = document.createElement("button");
      b.textContent = label;
      b.style.background = "#141b23";
      b.style.color = "#eef3f8";
      b.style.border = "1px solid #27313d";
      b.style.borderRadius = "8px";
      b.style.padding = "6px 14px";
      b.style.fontSize = "13px";
      b.style.cursor = "pointer";
      bar.appendChild(b);
      return b;
    }
    var prevB = btn("◀ Prev");
    var pauseB = btn("Pause");
    var nextB = btn("Next ▶");
    var cnt = document.createElement("span");
    cnt.style.color = "#9aa8b6";
    cnt.style.fontSize = "12px";
    cnt.style.marginLeft = "auto";
    bar.appendChild(cnt);
    wrap.appendChild(bar);
    el.appendChild(wrap);

    var idx = 0, playing = true, raf = 0, t0 = 0, cur = null;
    var q = /(?:\?|&)step=(\d+)/.exec(location.search);
    if (q) { idx = parseInt(q[1], 10) - 1; if (idx < 0) idx = 0; playing = false; pauseB.textContent = "Play"; }
    var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function show(i) {
      idx = ((i % STEPS.length) + STEPS.length) % STEPS.length;
      while (sceneG.firstChild) sceneG.removeChild(sceneG.firstChild);
      var s = STEPS[idx];
      titleTx.textContent = s.caption;
      setFooter(s.footer);
      cnt.textContent = (idx + 1) + " / " + STEPS.length;
      cur = s.build(sceneG);
      t0 = performance.now();
      if (!playing || reduced) cur.update(1);
    }
    function loop(now) {
      raf = requestAnimationFrame(loop);
      if (!cur) return;
      if (!playing || reduced) { cur.update(1); return; }
      var t = (now - t0) / DUR;
      if (t >= 1) {
        cur.update(1);
        if (now - t0 > DUR + HOLD) show(idx + 1);
      } else {
        cur.update(t);
      }
    }
    prevB.onclick = function () { show(idx - 1); };
    nextB.onclick = function () { show(idx + 1); };
    pauseB.onclick = function () {
      playing = !playing;
      pauseB.textContent = playing ? "Pause" : "Play";
      if (playing) t0 = performance.now() - DUR * 0.5;
    };
    show(idx);
    raf = requestAnimationFrame(loop);
    el._pwaDestroy = function () { cancelAnimationFrame(raf); el.innerHTML = ""; };
  }
  window.PaperAnim = { mount: mount };
})();