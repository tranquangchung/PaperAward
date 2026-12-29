/* OpenResearcher: A Fully Open Pipeline for Long-Horizon Deep Research Trajectory Synthesis (Li et al., EMNLP 2026) - animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/openresearcher-emnlp2026.js"></script>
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

  /* ---------- palette (shared with the other PaperAward anims) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#c084fc", panel: "#141b23"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function panel(g, x, y, w, h, title, tc) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 12, fill: C.panel, stroke: C.line }, g);
    TX(g, x + 20, y + 30, title, { "font-size": 19, "font-weight": 700, fill: tc || C.ink });
  }
  function arrow(g, x1, y1, x2, y2, color) {
    var grp = S("g", {}, g);
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": 2 }, grp);
    var a = Math.atan2(y2 - y1, x2 - x1);
    S("path", {
      d: "M " + x2 + " " + y2 + " L " + (x2 - 9 * Math.cos(a - 0.4)) + " " + (y2 - 9 * Math.sin(a - 0.4)) +
         " L " + (x2 - 9 * Math.cos(a + 0.4)) + " " + (y2 - 9 * Math.sin(a + 0.4)) + " Z",
      fill: color || C.dim
    }, grp);
    return grp;
  }
  function bullets(g, x, y, lines, color, fs, dy) {
    for (var i = 0; i < lines.length; i++) {
      TX(g, x, y + i * (dy || 30), lines[i], { "font-size": fs || 15, fill: color || C.sub });
    }
  }
  function xmark(g, x, y, r) {
    S("line", { x1: x - r, y1: y - r, x2: x + r, y2: y + r, stroke: C.red, "stroke-width": 3 }, g);
    S("line", { x1: x - r, y1: y + r, x2: x + r, y2: y - r, stroke: C.red, "stroke-width": 3 }, g);
  }
  function hbar(g, x, y, wMax, val, vmax, color, label) {
    var w = Math.max(4, wMax * val / vmax);
    S("rect", { x: x, y: y, width: w, height: 24, rx: 5, fill: color, opacity: 0.9 }, g);
    TX(g, x + w + 10, y + 17, val.toFixed(1), { "font-size": 15, "font-weight": 700, fill: C.ink });
    TX(g, x - 10, y + 17, label, { "font-size": 13, fill: C.sub, "text-anchor": "end" });
  }

  /* ---------- Scene 1: pipeline vs joint ---------- */
  step("Event extraction needs triggers AND argument roles. Pipelines decide one, then the other - and cannot recover.", "The 'cameraman' problem from Li et al. 2013 motivates the joint model.", function (g) {
    panel(g, 40, 110, 420, 250, "Pipelined (DMCNN, Chen et al. 2015)");
    S("rect", { x: 70, y: 180, width: 150, height: 44, rx: 8, fill: C.panel, stroke: C.line }, g);
    TX(g, 82, 207, "Trigger ID", { fill: C.ink, "font-size": 15 }, g);
    arrow(g, 225, 202, 295, 202, C.sub);
    S("rect", { x: 300, y: 180, width: 140, height: 44, rx: 8, fill: C.panel, stroke: C.line }, g);
    TX(g, 312, 207, "Argument ID", { fill: C.ink, "font-size": 15 }, g);
    xmark(g, 235, 165, 9);
    TX(g, 70, 260, "Miss 'fired' upstream and the Attack", { fill: C.sub, "font-size": 14 }, g);
    TX(g, 70, 282, "event never reaches the arguments.", { fill: C.sub, "font-size": 14 }, g);
    TX(g, 70, 312, "'cameraman' sits far from 'died':", { fill: C.dim, "font-size": 14 }, g);
    TX(g, 70, 334, "local features miss the Target role.", { fill: C.dim, "font-size": 14 }, g);
    panel(g, 500, 110, 420, 250, "Joint (this paper, JRNN)");
    S("rect", { x: 530, y: 170, width: 160, height: 44, rx: 8, fill: C.panel, stroke: C.teal }, g);
    TX(g, 542, 197, "Bi-GRU encoder", { fill: C.ink, "font-size": 15 }, g);
    arrow(g, 695, 192, 755, 192, C.teal);
    S("rect", { x: 760, y: 148, width: 140, height: 40, rx: 8, fill: C.panel, stroke: C.teal }, g);
    TX(g, 772, 173, "Trigger head", { fill: C.teal, "font-size": 14 }, g);
    S("rect", { x: 760, y: 196, width: 140, height: 40, rx: 8, fill: C.panel, stroke: C.teal }, g);
    TX(g, 772, 221, "Argument head", { fill: C.teal, "font-size": 14 }, g);
    TX(g, 530, 268, "One network, one loss, both decisions", { fill: C.sub, "font-size": 14 }, g);
    TX(g, 530, 290, "share every token's representation.", { fill: C.sub, "font-size": 14 }, g);
    TX(g, 530, 320, "Memory matrices link the two heads:", { fill: C.dim, "font-size": 14 }, g);
    TX(g, 530, 342, "each sees what the other predicted.", { fill: C.dim, "font-size": 14 }, g);
    S("rect", { x: 40, y: 386, width: 880, height: 36, rx: 8, fill: C.panel, stroke: C.line }, g);
    TX(g, 60, 409, "\"In Baghdad, a cameraman died when an American tank fired on the Palestine hotel.\" - two events, one distant victim.", { fill: C.ink, "font-size": 14 }, g);
  });

  /* ---------- Scene 2: encoding ---------- */
  step("Every token is embedded three ways, then read by two GRUs - forward and backward - so each position sees the whole sentence.", "GRUs chosen over plain RNNs to avoid vanishing gradients.", function (g) {
    var toks = ["a", "man", "died", "when", "a", "tank", "fired", "in", "Baghdad"];
    var x0 = 90, gap = 90;
    toks.forEach(function (w, i) {
      var x = x0 + i * gap;
      S("rect", { x: x - 26, y: 150, width: 52, height: 30, rx: 6, fill: C.panel, stroke: C.line }, g);
      TX(g, x, 170, w, { fill: C.ink, "font-size": 14, "text-anchor": "middle" }, g);
    });
    for (var i = 0; i < toks.length - 1; i++) arrow(g, x0 + i * gap + 30, 135, x0 + (i + 1) * gap - 30, 135, C.blue);
    TX(g, 480, 122, "forward GRU", { fill: C.blue, "font-size": 13, "text-anchor": "middle" }, g);
    for (var j = toks.length - 1; j > 0; j--) arrow(g, x0 + j * gap - 30, 200, x0 + (j - 1) * gap + 30, 200, C.purple);
    TX(g, 480, 220, "backward GRU", { fill: C.purple, "font-size": 13, "text-anchor": "middle" }, g);
    panel(g, 90, 245, 780, 120, "Each token becomes x_i = concatenation of");
    var parts = [["word embedding (300-d, pre-trained)", C.blue], ["entity type embedding (50-d, BIO tags)", C.orange], ["dependency-relation binary vector", C.teal]];
    var px = 115;
    parts.forEach(function (p) {
      S("rect", { x: px, y: 295, width: 230, height: 44, rx: 8, fill: C.panel, stroke: p[1] }, g);
      TX(g, px + 115, 313, p[0].split(" (")[0], { fill: C.ink, "font-size": 13, "text-anchor": "middle" }, g);
      TX(g, px + 115, 331, p[0].split(" (")[1] ? p[0].split(" (")[1].replace(")", "") : "", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, g);
      px += 250;
    });
    S("rect", { x: 40, y: 386, width: 880, height: 36, rx: 8, fill: C.panel, stroke: C.line }, g);
    TX(g, 60, 409, "Representation: h_i = [alpha_i, alpha'_i] - full-sentence context with a focus on position i. No position features needed.", { fill: C.ink, "font-size": 14 }, g);
  });

  /* ---------- Scene 3: three stages per token ---------- */
  step("For each token, three stages run in order: predict the trigger, label every entity's role, then update the memories.", "The loop is strictly left-to-right; token i reads memories from tokens 1..i-1.", function (g) {
    var stages = [
      ["1. Trigger prediction", ["R = [h_i, local window, G_trg]", "softmax over 33 subtypes", "argmax -> t_i (or Other)"], C.teal],
      ["2. Argument roles", ["skip all k entities if t_i = Other", "R_arg = [h_i, h_ij, windows, B_ij,", "memories of j] -> role a_ij"], C.orange],
      ["3. Memory update", ["G_trg: subtypes seen so far", "G_arg: roles each entity played", "G_arg/trg: subtypes per entity"], C.purple]
    ];
    var x = 55;
    stages.forEach(function (s) {
      panel(g, x, 130, 270, 210, s[0]);
      bullets(g, x + 22, 180, s[1], C.sub, 13, 34);
      x += 305;
    });
    arrow(g, 330, 235, 355, 235, C.sub);
    arrow(g, 635, 235, 660, 235, C.sub);
    S("rect", { x: 55, y: 360, width: 850, height: 60, rx: 10, fill: C.panel, stroke: C.line }, g);
    TX(g, 80, 385, "Why B_ij matters:", { fill: C.ink, "font-size": 14, "font-weight": "bold" }, g);
    TX(g, 80, 408, "It abstracts Li et al.'s discrete local features (dependency paths, entity types) - the only handcrafted channel that survives.", { fill: C.sub, "font-size": 13 }, g);
  });

  /* ---------- Scene 4: memory matrix ---------- */
  step("The arg/trg memory is a scoreboard: after 'died', the man's row lights up - so at 'fired' he can still be the Attack Target.", "Green = predicted at this token; the matrix persists across the whole sentence.", function (g) {
    var ents = ["man", "Baghdad", "tank"];
    var subs = ["Die", "Attack", "other"];
    var gx = 240, gy = 170, cw = 120, ch = 44;
    subs.forEach(function (s, j) { TX(g, gx + j * cw + 60, gy - 14, s, { fill: C.sub, "font-size": 14, "text-anchor": "middle" }, g); });
    ents.forEach(function (e, i) { TX(g, gx - 16, gy + i * ch + 28, e, { fill: C.sub, "font-size": 14, "text-anchor": "end" }, g); });
    ents.forEach(function (e, i) {
      subs.forEach(function (s, j) {
        var on = (i === 0 && j === 0);
        S("rect", { x: gx + j * cw, y: gy + i * ch, width: cw - 8, height: ch - 8, rx: 6, fill: on ? C.teal : C.panel, opacity: on ? 0.9 : 1, stroke: C.line }, g);
        if (on) TX(g, gx + j * cw + 52, gy + i * ch + 26, "1", { fill: "#0e1217", "font-size": 16, "font-weight": "bold", "text-anchor": "middle" }, g);
      });
    });
    TX(g, gx, gy + 3 * ch + 34, "token 'died':  G_arg/trg[man][Die] = 1", { fill: C.teal, "font-size": 14 }, g);
    panel(g, 640, 150, 280, 200, "Later, at token 'fired'");
    bullets(g, 662, 200, [
      "trigger: Attack",
      "argument head reads",
      "man's row: already Die",
      "-> labels him Target too",
      "distance no longer hurts"
    ], C.sub, 13, 30);
    arrow(g, gx + cw + 100, gy + 30, 635, 210, C.teal);
    S("rect", { x: 40, y: 386, width: 880, height: 36, rx: 8, fill: C.panel, stroke: C.line }, g);
    TX(g, 60, 409, "Ablation: arg/trg lifts dev argument F1 55.6 -> 58.1; G_arg hurts; G_trg hurts. Only arg/trg is kept.", { fill: C.ink, "font-size": 14 }, g);
  });

  /* ---------- Scene 5: embedding + memory ablations ---------- */
  step("Two dev-set studies pick the final recipe: arg/trg memory only, and C-CBOW word embeddings.", "Table 1 and Table 2 of the paper (development set, F1).", function (g) {
    panel(g, 40, 110, 430, 290, "Memory ablation (argument F1)");
    var rows = [["no memories", 55.6], ["+ G_arg/trg", 58.1], ["+ G_arg", 55.2], ["+ both", 53.1]];
    var y = 160;
    rows.forEach(function (r) {
      TX(g, 70, y + 4, r[0], { fill: C.sub, "font-size": 14 });
      var w = 170 * r[1] / 62;
      S("rect", { x: 225, y: y - 10, width: w, height: 16, rx: 4, fill: r[0] === "+ G_arg/trg" ? C.teal : C.dim }, g);
      TX(g, 225 + w + 8, y + 3, r[1].toFixed(1), { fill: C.ink, "font-size": 14 }, g);
      y += 55;
    });
    panel(g, 500, 110, 420, 290, "Embedding choice (trig/arg F1)");
    var embs = [["RANDOM", "59.9 / 50.1"], ["CBOW", "66.5 / 53.8"], ["SKIP-GRAM", "66.7 / 57.1"], ["WORD2VEC", "66.9 / 56.4"], ["C-CBOW", "68.0 / 58.1"]];
    var ey = 158;
    embs.forEach(function (e) {
      TX(g, 530, ey + 4, e[0], { fill: e[0] === "C-CBOW" ? C.teal : C.sub, "font-size": 14, "font-weight": e[0] === "C-CBOW" ? "bold" : "normal" }, g);
      TX(g, 760, ey + 4, e[1], { fill: C.ink, "font-size": 14 }, g);
      ey += 46;
    });
    S("rect", { x: 40, y: 420, width: 880, height: 30, rx: 8, fill: C.panel, stroke: C.line }, g);
    TX(g, 60, 440, "C-CBOW concatenates context vectors instead of averaging - more information, different weight per context word.", { fill: C.sub, "font-size": 14 }, g);
  });

  /* ---------- Scene 6: headline result ---------- */
  step("On the ACE 2005 blind test, JRNN posts the best argument-role F1 (55.4) - and dominates on multi-event sentences.", "Same split as DMCNN and Li et al.; gold entity mentions provided.", function (g) {
    var rows = [["Li baseline", 43.9], ["Li structure", 52.7], ["DMCNN (pipeline)", 53.5], ["JRNN (joint, this paper)", 55.4]];
    var y = 150;
    rows.forEach(function (r) {
      var best = r[0].indexOf("JRNN") === 0;
      TX(g, 70, y + 4, r[0], { fill: best ? C.teal : C.sub, "font-size": 15, "font-weight": best ? "bold" : "normal" }, g);
      var w = 230 * r[1] / 60;
      S("rect", { x: 330, y: y - 12, width: w, height: 18, rx: 4, fill: best ? C.teal : C.dim }, g);
      TX(g, 330 + w + 10, y + 2, r[1].toFixed(1), { fill: C.ink, "font-size": 15 }, g);
      y += 52;
    });
    TX(g, 330, 132, "argument role F1 (blind test)", { fill: C.dim, "font-size": 13 }, g);
    panel(g, 640, 120, 280, 250, "Where it wins");
    bullets(g, 662, 170, [
      "multi-event sentences:",
      "trigger F1 64.8 vs 50.9",
      "argument F1 55.2 vs 48.7",
      "(vs DMCNN, Table 4)",
      "single-event arg F1 dips",
      "(50.0 < 54.6) - memory idle"
    ], C.sub, 13, 30);
    S("rect", { x: 40, y: 396, width: 880, height: 36, rx: 8, fill: C.panel, stroke: C.line }, g);
    TX(g, 60, 419, "Joint neural extraction works: +1.9 argument F1 over the best pipeline, and the gap explodes with multiple events.", { fill: C.teal, "font-size": 14 }, g);
  });  function mount(el) {
    var DUR = 2600, HOLD = 500;
    el.innerHTML = "";
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;border-radius:12px" }, el);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    var headTx = TX(svg, 40, 54, "", { "font-size": 33, "font-weight": 800, fill: C.ink });
    var subTx = TX(svg, 40, 84, "", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 14, fill: C.dim });
    var sceneG = S("g", {}, svg);

    var ctrl = document.createElement("div");
    ctrl.style.cssText = "display:flex;align-items:center;gap:10px;margin-top:10px;";
    function btn(label, fn) {
      var b = document.createElement("button");
      b.textContent = label;
      b.style.cssText = "background:" + C.panel + ";color:" + C.ink + ";border:1px solid " + C.line + ";border-radius:8px;padding:6px 14px;font-size:14px;cursor:pointer;";
      b.addEventListener("click", fn);
      ctrl.appendChild(b);
      return b;
    }
    var playBtn = btn("Pause", function () { playing = !playing; playBtn.textContent = playing ? "Pause" : "Play"; });
    btn("Prev", function () { go(cur - 1); });
    btn("Next", function () { go(cur + 1); });
    var capTx = document.createElement("div");
    capTx.style.cssText = "color:" + C.sub + ";font-size:14px;margin-top:8px;line-height:1.5;";
    var indTx = document.createElement("div");
    indTx.style.cssText = "color:" + C.dim + ";font-size:13px;margin-top:4px;";
    el.appendChild(ctrl); el.appendChild(capTx); el.appendChild(indTx);

    var cur = 0, playing = true, t0 = null, cleanup = null, urlStep = false;
    var reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

    function go(i) {
      cur = clamp(i, 0, STEPS.length - 1);
      t0 = null;
      var s = STEPS[cur];
      headTx.textContent = ["Two roads, and one loses the second event", "Every token hears the whole sentence", "Three stages run per token", "The memory matrix carries the story", "Ablations: keep arg/trg, drop the rest", "Best argument F1 on ACE 2005 blind test"][cur];
      subTx.textContent = "step " + (cur + 1) + " / " + STEPS.length;
      footerTx.textContent = "step " + (cur + 1) + " / " + STEPS.length + "  -  Joint Event Extraction via Recurrent Neural Networks (Nguyen, Cho, Grishman; NAACL 2016)";
      capTx.textContent = s.caption;
      indTx.textContent = "Scene " + (cur + 1) + " of " + STEPS.length;
      return s;
    }

    function render(ts) {
      while (sceneG.firstChild) sceneG.removeChild(sceneG.firstChild);
      cleanup = STEPS[cur].build(sceneG);
      var t;
      if (reduced || urlStep) t = 1;
      else if (t0 === null) t0 = ts;
      else t = clamp((ts - t0) / DUR, 0, 1);
      if (cleanup) cleanup(t);
      if (!reduced && !urlStep && t >= 1 && playing) {
        setTimeout(function () { if (playing && !urlStep) go(cur + 1); }, HOLD);
        playing = false; playBtn.textContent = "Play";
      }
      if (!reduced && !urlStep) requestAnimationFrame(render);
    }

    go(0);
    if (reduced) { render(0); } else { requestAnimationFrame(render); }

    var q = new URLSearchParams(location.search);
    var s0 = parseInt(q.get("step"), 10);
    if (!isNaN(s0)) { cur = clamp(s0 - 1, 0, STEPS.length - 1); urlStep = true; playing = false; go(cur); render(0); }
  }

  window.PaperAnim = { mount: mount };
})();