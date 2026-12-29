/* ORPO: Monolithic Preference Optimization without Reference Model (Hong et al., EMNLP 2024) - animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/orpo-emnlp2024.js"></script>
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

  /* ---------- Scene 1: pipelines ---------- */
  step("RLHF juggles three models over two phases; DPO still freezes a reference policy.", "", function (g) {
    function prow(y, badge, color, boxes) {
      TX(g, 50, y + 17, badge, { "font-size": 13, "font-weight": 700, fill: color });
      for (var i = 0; i < boxes.length; i++) {
        var x = 170 + i * 195;
        S("rect", { x: x, y: y, width: 165, height: 36, rx: 8, fill: C.panel, stroke: i === boxes.length - 1 ? color : C.line }, g);
        TX(g, x + 82, y + 23, boxes[i], { "font-size": 13, fill: C.ink, "text-anchor": "middle" });
        if (i < boxes.length - 1) arrow(g, x + 168, y + 18, x + 191, y + 18, C.dim);
      }
    }
    prow(130, "3 models", C.dim, ["SFT", "Reward model", "PPO training", "Ref. frozen"]);
    prow(220, "2 phases", C.blue, ["SFT", "DPO phase", "Ref. frozen", "Aligned model"]);
    prow(310, "1 model", C.teal, ["Pretrained LLM", "L_SFT + lambda L_OR", "Aligned model"]);
    TX(g, 760, 333, "no ref, no RM", { "font-size": 12, fill: C.teal });
    S("rect", { x: 40, y: 396, width: 880, height: 78, rx: 10, fill: C.panel, stroke: C.line }, g);
    TX(g, 480, 426, "RLHF trains a reward model then runs PPO against a frozen policy.", { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    TX(g, 480, 452, "DPO keeps the reference model and a second phase. ORPO drops both: one loss, one run.", { "font-size": 14, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
    return null;
  });

  /* ---------- Scene 2: SFT lifts everything ---------- */
  step("Fine-tune on chosen responses only, and rejected-response likelihood climbs too.", "", function (g) {
    panel(g, 40, 110, 540, 300, "OPT-350M on HH-RLHF (chosen-only SFT)");
    S("line", { x1: 90, y1: 360, x2: 550, y2: 360, stroke: C.line }, g);
    S("line", { x1: 90, y1: 360, x2: 90, y2: 150, stroke: C.line }, g);
    TX(g, 550, 384, "training steps", { "font-size": 12, fill: C.dim, "text-anchor": "end" });
    TX(g, 66, 160, "log P", { "font-size": 12, fill: C.dim });
    S("path", { d: "M 90 340 C 250 320, 400 260, 550 210", stroke: C.teal, "stroke-width": 3, fill: "none" }, g);
    S("path", { d: "M 90 350 C 250 335, 400 280, 550 195", stroke: C.red, "stroke-width": 3, fill: "none" }, g);
    TX(g, 555, 214, "chosen", { "font-size": 13, fill: C.teal });
    TX(g, 555, 190, "rejected", { "font-size": 13, fill: C.red });
    bullets(g, 620, 170, [
      "Supervision uses chosen",
      "responses only - yet the",
      "rejected likelihood rises",
      "in lockstep, sometimes",
      "above the chosen one."
    ], C.sub, 14, 24);
    S("rect", { x: 40, y: 428, width: 880, height: 50, rx: 10, fill: C.panel, stroke: C.line }, g);
    TX(g, 480, 459, "Cross-entropy never penalizes rejected tokens - SFT teaches style, not taste. A minor penalty is missing.", { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    return null;
  });

  /* ---------- Scene 3: one loss ---------- */
  step("The fix folds a small odds-ratio penalty into the SFT loss.", "", function (g) {
    S("rect", { x: 70, y: 130, width: 250, height: 64, rx: 10, fill: C.panel, stroke: C.teal }, g);
    TX(g, 195, 158, "L_SFT", { "font-size": 17, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
    TX(g, 195, 180, "NLL on chosen tokens", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    S("rect", { x: 390, y: 130, width: 250, height: 64, rx: 10, fill: C.panel, stroke: C.orange }, g);
    TX(g, 515, 158, "lambda - L_OR", { "font-size": 17, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
    TX(g, 515, 180, "odds-ratio penalty on rejected", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    arrow(g, 195, 200, 420, 250, C.dim);
    arrow(g, 515, 200, 545, 250, C.dim);
    S("rect", { x: 270, y: 256, width: 420, height: 60, rx: 10, fill: C.panel, stroke: C.teal }, g);
    TX(g, 480, 293, "L_ORPO  =  L_SFT  +  lambda . L_OR", { "font-size": 18, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
    TX(g, 480, 310, "lambda: 0.25 Phi-2 / 0.2 Llama-2 / 0.1 Mistral", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    bullets(g, 90, 360, [
      "L_OR = -log sigmoid( log odds(y_w) / odds(y_l) )",
      "Gradient splits: magnitude delta(d) times contrast h(d).",
      "h(d) pushes chosen likelihood up and rejected down."
    ], C.sub, 14, 24);
    S("rect", { x: 40, y: 434, width: 880, height: 46, rx: 10, fill: C.panel, stroke: C.line }, g);
    TX(g, 480, 463, "One forward pass computes both terms - no reference model, no reward model, no second phase.", { "font-size": 14, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
    return null;
  });  /* ---------- Scene 4: odds keep the contrast ---------- */
  step("Probability ratios saturate near zero; odds stay sensitive at the extremes.", "", function (g) {
    panel(g, 40, 110, 420, 250, "log prob ratio (DPO-style)");
    S("line", { x1: 80, y1: 320, x2: 430, y2: 320, stroke: C.line }, g);
    var hts = [14, 30, 62, 130, 62, 30, 14];
    for (var i = 0; i < hts.length; i++) {
      S("rect", { x: 105 + i * 44, y: 320 - hts[i], width: 32, height: hts[i], fill: C.blue, opacity: 0.85 }, g);
    }
    TX(g, 255, 344, "mass piles up near 0 - little signal", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
    panel(g, 500, 110, 420, 250, "log odds ratio (ORPO)");
    S("line", { x1: 540, y1: 320, x2: 890, y2: 320, stroke: C.line }, g);
    var hts2 = [26, 60, 95, 118, 95, 60, 26];
    for (var j = 0; j < hts2.length; j++) {
      S("rect", { x: 565 + j * 44, y: 320 - hts2[j], width: 32, height: hts2[j], fill: C.orange, opacity: 0.85 }, g);
    }
    TX(g, 715, 344, "spread keeps discriminating at P near 0 or 1", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
    bullets(g, 90, 400, [
      "Very likely or very unlikely responses flatten the probability ratio.",
      "Odds divide by the failure probability, so the contrast stays alive there."
    ], C.sub, 14, 24);
    S("rect", { x: 40, y: 448, width: 880, height: 34, rx: 10, fill: C.panel, stroke: C.line }, g);
    TX(g, 480, 470, "That sensitivity is why ORPO penalizes disfavored styles where DPO's ratio goes flat.", { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    return null;
  });

  /* ---------- Scene 5: AlpacaEval ---------- */
  step("On AlpacaEval 2.0, a single-stage 7B ORPO beats official two-stage chat models.", "", function (g) {
    panel(g, 40, 110, 880, 290, "AlpacaEval 2.0 win rate (%) - all 7B models");
    hbar(g, 560, 160, 300, 0.78, 14, C.dim, "Phi-2 + SFT + DPO");
    hbar(g, 560, 204, 300, 4.96, 14, C.blue, "Llama-2 Chat");
    hbar(g, 560, 248, 300, 7.70, 14, C.blue, "Llama-2 Chat 13B");
    hbar(g, 560, 292, 300, 10.99, 14, C.purple, "Zephyr (two-stage)");
    hbar(g, 560, 336, 300, 12.20, 14, C.teal, "Mistral-ORPO");
    bullets(g, 90, 190, [
      "ORPO trained on UltraFeedback alone -",
      "no UltraChat SFT stage, no reference model.",
      "Zephyr used 20K UltraChat + DPO.",
      "Llama-2+ORPO (7B) also beats the",
      "official Llama-2 Chat 13B chat model."
    ], C.sub, 14, 24);
    S("rect", { x: 40, y: 428, width: 880, height: 50, rx: 10, fill: C.panel, stroke: C.line }, g);
    TX(g, 480, 459, "Mistral-ORPO: 91.41% AlpacaEval 1.0 and 12.20% AlpacaEval 2.0 - best among these 7B models.", { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    return null;
  });

  /* ---------- Scene 6: headline ---------- */
  step("One stage, one 7B model: preference, instruction-following, and multi-turn quality all lift.", "", function (g) {
    panel(g, 40, 110, 430, 260, "Beating larger RLHF models");
    bullets(g, 90, 160, [
      "MT-Bench 7.32 / 10 with no",
      "multi-turn training data -",
      "comparable to Llama-2-Chat 70B.",
      "IFEval 66.19% (loose, strict prompt).",
      "RM win rate up to 85.8% over PPO;",
      "reward shifts furthest right at",
      "every OPT scale."
    ], C.sub, 14, 26);
    panel(g, 500, 110, 420, 260, "Weak spots, honestly");
    bullets(g, 550, 160, [
      "Coding and math trails on MT-Bench:",
      "61k single-turn UltraFeedback",
      "instances lack that data.",
      "Edge over DPO is modest at small",
      "scales (41.7% at OPT-125M) and",
      "grows with model size."
    ], C.sub, 14, 26);
    S("rect", { x: 40, y: 404, width: 880, height: 70, rx: 10, fill: C.panel, stroke: C.teal }, g);
    TX(g, 480, 432, "Preference alignment does not need three models and two phases.", { "font-size": 15, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
    TX(g, 480, 458, "SFT plus a small log-odds penalty in a single run gets there - and generalizes.", { "font-size": 15, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
    return null;
  });

  function mount(el) {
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
      headTx.textContent = ["Alignment is heavy", "SFT lifts everything", "One loss, one stage", "Odds keep the contrast", "Beating official chat models", "7B punches above its weight"][cur];
      subTx.textContent = "step " + (cur + 1) + " / " + STEPS.length;
      footerTx.textContent = "step " + (cur + 1) + " / " + STEPS.length + "  -  ORPO: Monolithic Preference Optimization without Reference Model (Hong et al., EMNLP 2024)";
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