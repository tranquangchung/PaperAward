/* PaperAward animation — Improving Factuality and Reasoning through Multiagent Debate,
   id: mad-arxiv2023.  Engine: vanilla JS + inline SVG, 6 scenes. */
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

  /* Scene 1 — independent first drafts */
  step("Step 1: N copies of the same chat model answer the question independently, zero-shot. Because sampling is stochastic, drafts disagree even where the model is unsure.",
    "Same model, three copies: zero-shot drafts first — all three wrong here, as in Figure 4.",
    function (g) {
      TX(g, 40, 128, "Every agent drafts alone first", { "font-size": 20, "font-weight": 700, fill: C.ink });
      S("rect", { x: 40, y: 150, width: 880, height: 44, rx: 8, fill: "none", stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 60, 178, "Question:  10 + 20*23 + 3 - 11*18 = ?", { "font-size": 16, "font-weight": 700, fill: C.ink });
      var names = ["Agent 1", "Agent 2", "Agent 3"];
      var cols = [C.blue, C.purple, C.orange];
      var drafts = ["269", "369", "402"];
      var cards = [], marks = [];
      for (var i = 0; i < 3; i++) {
        var x = 80 + i * 300;
        var cg = S("g", { opacity: 0 }, g);
        S("rect", { x: x, y: 230, width: 220, height: 96, rx: 10, fill: "#131a22", stroke: C.line, "stroke-width": 1.5 }, cg);
        TX(cg, x + 16, 262, names[i], { "font-size": 15, "font-weight": 700, fill: cols[i] });
        TX(cg, x + 16, 296, "draft: " + drafts[i], { "font-size": 17, "font-weight": 700, fill: C.ink });
        marks.push(TX(cg, x + 170, 296, "✗", { "font-size": 20, "font-weight": 700, fill: C.red, opacity: 0 }));
        cards.push(cg);
      }
      var note = TX(g, 40, 392, "Same weights, three samples: disagreement appears exactly where the model is unsure.", { "font-size": 15, fill: C.sub, opacity: 0 });
      return {
        update: function (t) {
          for (var i = 0; i < 3; i++) {
            cards[i].setAttribute("opacity", clamp(t * 3 - i * 0.5, 0, 1));
            marks[i].setAttribute("opacity", clamp(t * 3 - 1.2 - i * 0.3, 0, 1));
          }
          note.setAttribute("opacity", clamp(t * 2 - 1, 0, 1));
        }
      };
    });

  /* Scene 2 — consensus round: read the others, revise */
  step("Step 2-3: each agent receives the other agents' latest answers in a consensus prompt and rewrites its own response — verifier of others, editor of self.",
    "Consensus prompt = the other agents' latest answers; each agent critiques and rewrites its own.",
    function (g) {
      TX(g, 40, 128, "Read the others, rewrite yourself", { "font-size": 20, "font-weight": 700, fill: C.ink });
      var lc = S("g", {}, g);
      S("rect", { x: 60, y: 170, width: 300, height: 120, rx: 10, fill: "#131a22", stroke: C.line, "stroke-width": 1.5 }, lc);
      TX(lc, 80, 202, "Agent 1", { "font-size": 15, "font-weight": 700, fill: C.blue });
      var l1 = TX(lc, 80, 236, "round 1:  269  ✗", { "font-size": 16, fill: C.red });
      var l2 = TX(lc, 80, 268, "round 2:  275  ✓", { "font-size": 16, "font-weight": 700, fill: C.teal, opacity: 0 });
      var rc = S("g", {}, g);
      S("rect", { x: 600, y: 170, width: 300, height: 120, rx: 10, fill: "#131a22", stroke: C.line, "stroke-width": 1.5 }, rc);
      TX(rc, 620, 202, "Agent 2", { "font-size": 15, "font-weight": 700, fill: C.purple });
      var r1 = TX(rc, 620, 236, "round 1:  369  ✗", { "font-size": 16, fill: C.red });
      var r2 = TX(rc, 620, 268, "round 2:  275  ✓", { "font-size": 16, "font-weight": 700, fill: C.teal, opacity: 0 });
      var a1 = arrow(g, 360, 205, 600, 205, C.orange);
      var t1 = TX(g, 480, 192, "others' answers", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      var a2 = arrow(g, 600, 250, 360, 250, C.orange);
      var pc = S("g", { opacity: 0 }, g);
      S("rect", { x: 250, y: 340, width: 460, height: 64, rx: 10, fill: "none", stroke: C.line, "stroke-width": 1.5 }, pc);
      TX(pc, 270, 366, "consensus prompt:", { "font-size": 14, "font-weight": 700, fill: C.ink });
      TX(pc, 270, 390, "solutions from other agents: [other answers] — update yours", { "font-size": 13, fill: C.sub });
      return {
        update: function (t) {
          var o = clamp(t * 2, 0, 1);
          l1.setAttribute("opacity", o); r1.setAttribute("opacity", o);
          var o2 = clamp(t * 2 - 0.8, 0, 1);
          l2.setAttribute("opacity", o2); r2.setAttribute("opacity", o2);
          var oa = clamp(t * 2 - 0.4, 0, 1);
          a1.setAttribute("opacity", oa); a2.setAttribute("opacity", oa); t1.setAttribute("opacity", oa);
          pc.setAttribute("opacity", clamp(t * 2 - 0.6, 0, 1));
        }
      };
    });

  /* Scene 3 — all-wrong starts converge to a correct consensus */
  step("Round 1 all wrong, round 2 all right: debate is not majority amplification; cross-examination of reasoning exposes the bad step.",
    "Even when every first draft is wrong, cross-examination can land on the correct answer.",
    function (g) {
      TX(g, 40, 128, "From all-wrong to all-right", { "font-size": 20, "font-weight": 700, fill: C.ink });
      TX(g, 120, 180, "Round 1", { "font-size": 15, "font-weight": 700, fill: C.sub });
      var d1 = [], d2 = [], t1 = [], t2 = [];
      var vals = ["269  ✗", "369  ✗", "402  ✗"];
      for (var i = 0; i < 3; i++) {
        d1.push(S("circle", { cx: 140, cy: 220 + i * 44, r: 8, fill: C.red, opacity: 0 }, g));
        t1.push(TX(g, 162, 226 + i * 44, "Agent " + (i + 1) + ":  " + vals[i], { "font-size": 15, fill: C.sub, opacity: 0 }));
        d2.push(S("circle", { cx: 660, cy: 220 + i * 44, r: 8, fill: C.teal, opacity: 0 }, g));
        t2.push(TX(g, 682, 226 + i * 44, "Agent " + (i + 1) + ":  275  ✓", { "font-size": 15, "font-weight": 700, fill: C.ink, opacity: 0 }));
      }
      var mid = arrow(g, 260, 262, 610, 262, C.purple);
      var m1 = TX(g, 435, 210, "critique + revise", { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var m2 = TX(g, 435, 330, "consensus:  275  ✓", { "font-size": 18, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          for (var i = 0; i < 3; i++) {
            d1[i].setAttribute("opacity", clamp(t * 3 - i * 0.4, 0, 1));
            t1[i].setAttribute("opacity", clamp(t * 3 - i * 0.4, 0, 1));
            d2[i].setAttribute("opacity", clamp(t * 2 - 0.9 - i * 0.2, 0, 1));
            t2[i].setAttribute("opacity", clamp(t * 2 - 0.9 - i * 0.2, 0, 1));
          }
          mid.setAttribute("opacity", clamp(t * 2 - 0.5, 0, 1));
          m1.setAttribute("opacity", clamp(t * 2 - 0.5, 0, 1));
          m2.setAttribute("opacity", clamp(t * 2 - 1.2, 0, 1));
        }
      };
    });

  /* Scene 4 — uncertain facts corrected or dropped */
  step("On facts the model does not know, copies diverge; after debate the unstable bullets are corrected or dropped from the consensus.",
    "Facts agents disagree on get corrected or omitted; the consensus keeps only stable facts.",
    function (g) {
      TX(g, 40, 128, "Uncertain facts drop out", { "font-size": 20, "font-weight": 700, fill: C.ink });
      TX(g, 60, 170, "Round 1 draft", { "font-size": 14, "font-weight": 700, fill: C.sub });
      TX(g, 560, 170, "After debate", { "font-size": 14, "font-weight": 700, fill: C.sub });
      var rows = [
        { l: "— bachelor's degree in 1967", lm: "✓", lmC: C.teal, r: "— bachelor's degree in 1967", rm: "✓", rmC: C.teal },
        { l: "— degree from Dartmouth College", lm: "✗", lmC: C.red, r: "— degree from MIT", rm: "✓", rmC: C.teal },
        { l: "— ACM Turing Award in 2013", lm: "✓", lmC: C.teal, r: "— ACM Turing Award in 2013", rm: "✓", rmC: C.teal }
      ];
      var lg = [], rg = [];
      for (var i = 0; i < 3; i++) {
        var y = 214 + i * 52;
        var a = S("g", { opacity: 0 }, g);
        TX(a, 60, y, rows[i].l, { "font-size": 15, fill: C.sub });
        TX(a, 470, y, rows[i].lm, { "font-size": 17, "font-weight": 700, fill: rows[i].lmC });
        lg.push(a);
        var b = S("g", { opacity: 0 }, g);
        TX(b, 560, y, rows[i].r, { "font-size": 15, fill: C.ink });
        TX(b, 880, y, rows[i].rm, { "font-size": 17, "font-weight": 700, fill: rows[i].rmC });
        rg.push(b);
      }
      var ar = arrow(g, 505, 266, 545, 266, C.dim);
      var note = TX(g, 60, 400, "Stated confidence stays high; divergence between agents is the honest uncertainty signal.", { "font-size": 15, fill: C.sub, opacity: 0 });
      return {
        update: function (t) {
          for (var i = 0; i < 3; i++) {
            lg[i].setAttribute("opacity", clamp(t * 3 - i * 0.4, 0, 1));
            rg[i].setAttribute("opacity", clamp(t * 2 - 0.7 - i * 0.3, 0, 1));
          }
          ar.setAttribute("opacity", clamp(t * 2 - 0.5, 0, 1));
          note.setAttribute("opacity", clamp(t * 2 - 1.2, 0, 1));
        }
      };
    });

  /* Scene 5 — ablations: agents and rounds */
  step("Ablations: fixing 2 rounds, accuracy climbs with agent count; fixing 3 agents, it climbs with rounds, then plateaus past 4.",
    "Arithmetic accuracy rises with agents 1→7 and rounds 1→4, then plateaus (Figure 10).",
    function (g) {
      TX(g, 40, 128, "More agents, more rounds: monotone gains", { "font-size": 20, "font-weight": 700, fill: C.ink });
      TX(g, 90, 164, "accuracy vs agents (2 rounds)", { "font-size": 14, "font-weight": 700, fill: C.ink });
      TX(g, 560, 164, "accuracy vs rounds (3 agents)", { "font-size": 14, "font-weight": 700, fill: C.ink });
      function mkChart(ox, xs, vs) {
        S("line", { x1: ox, y1: 380, x2: ox + 340, y2: 380, stroke: C.line, "stroke-width": 1.5 }, g);
        S("line", { x1: ox, y1: 380, x2: ox, y2: 180, stroke: C.line, "stroke-width": 1.5 }, g);
        var segs = [], dots = [];
        for (var i = 0; i < xs.length; i++) {
          var y = 380 - (vs[i] - 65) * 5.714;
          dots.push(S("circle", { cx: ox + xs[i], cy: y, r: 5, fill: C.teal, opacity: 0 }, g));
          if (i > 0) {
            var py = 380 - (vs[i - 1] - 65) * 5.714;
            segs.push(S("line", { x1: ox + xs[i - 1], y1: py, x2: ox + xs[i], y2: y, stroke: C.teal, "stroke-width": 2, opacity: 0 }, g));
          }
        }
        return { segs: segs, dots: dots };
      }
      var ax = [0, 56.7, 113.3, 170, 226.7, 283.3, 340];
      var ch1 = mkChart(90, ax, [68, 76, 82, 85.5, 92, 94, 95]);
      var ch2 = mkChart(560, [0, 106.7, 213.3, 320], [68, 82, 93, 94]);
      TX(g, 90, 404, "1", { "font-size": 12, fill: C.dim });
      TX(g, 424, 404, "7", { "font-size": 12, fill: C.dim });
      TX(g, 560, 404, "1", { "font-size": 12, fill: C.dim });
      TX(g, 874, 404, "4", { "font-size": 12, fill: C.dim });
      TX(g, 52, 384, "65", { "font-size": 11, fill: C.dim });
      TX(g, 52, 210, "95", { "font-size": 11, fill: C.dim });
      return {
        update: function (t) {
          var p1 = clamp(t * 1.6, 0, 1), p2 = clamp(t * 1.6 - 0.3, 0, 1);
          for (var i = 0; i < ch1.segs.length; i++) ch1.segs[i].setAttribute("opacity", clamp(p1 * (ch1.segs.length + 1) - i, 0, 1));
          for (var j = 0; j < ch2.segs.length; j++) ch2.segs[j].setAttribute("opacity", clamp(p2 * (ch2.segs.length + 1) - j, 0, 1));
          for (var k = 0; k < ch1.dots.length; k++) ch1.dots[k].setAttribute("opacity", clamp(p1 * (ch1.dots.length + 0.5) - k, 0, 1));
          for (var m = 0; m < ch2.dots.length; m++) ch2.dots[m].setAttribute("opacity", clamp(p2 * (ch2.dots.length + 0.5) - m, 0, 1));
        }
      };
    });

  /* Scene 6 — headline bars */
  step("Headline numbers: debate beats single-agent, reflection and majority voting on reasoning and factuality alike.",
    "Single vs debate: 66→74, 64→71, 67→82, 77→85 — and 74→100 on chess optimality.",
    function (g) {
      TX(g, 40, 128, "Debate beats every baseline", { "font-size": 20, "font-weight": 700, fill: C.ink });
      S("rect", { x: 560, y: 150, width: 14, height: 14, rx: 3, fill: C.blue }, g);
      TX(g, 582, 162, "single agent", { "font-size": 13, fill: C.sub });
      S("rect", { x: 700, y: 150, width: 14, height: 14, rx: 3, fill: C.red }, g);
      TX(g, 722, 162, "multi-agent debate", { "font-size": 13, fill: C.sub });
      var labels = ["Biographies", "MMLU", "Arithmetic", "GSM8K"];
      var single = [66, 64, 67, 77], debate = [74, 71, 82, 85];
      var bars = [], vls = [];
      for (var i = 0; i < 4; i++) {
        var gx = 120 + i * 200;
        TX(g, gx - 4, 444, labels[i], { "font-size": 13, fill: C.sub });
        var b1 = S("rect", { x: gx, y: 420, width: 56, height: 0, rx: 3, fill: C.blue }, g);
        var b2 = S("rect", { x: gx + 64, y: 420, width: 56, height: 0, rx: 3, fill: C.red }, g);
        bars.push([b1, b2]);
        vls.push([
          TX(g, gx + 10, 412, String(single[i]), { "font-size": 13, "font-weight": 700, fill: C.blue, opacity: 0 }),
          TX(g, gx + 74, 412, String(debate[i]), { "font-size": 13, "font-weight": 700, fill: C.red, opacity: 0 })
        ]);
      }
      return {
        update: function (t) {
          for (var i = 0; i < 4; i++) {
            var e = ease(clamp(t * 1.6 - i * 0.15, 0, 1));
            for (var j = 0; j < 2; j++) {
              var v = (j === 0 ? single[i] : debate[i]) * 2.6 * e;
              bars[i][j].setAttribute("height", v);
              bars[i][j].setAttribute("y", 420 - v);
              vls[i][j].setAttribute("opacity", clamp(t * 1.6 - i * 0.15 - 0.6, 0, 1));
              vls[i][j].setAttribute("y", 420 - v - 8);
            }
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
    TX(svg, 40, 54, "Multiagent Debate for Factuality and Reasoning", { "font-size": 27, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Copies of one LLM debate their answers in rounds until they converge.", { "font-size": 16, fill: C.sub });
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