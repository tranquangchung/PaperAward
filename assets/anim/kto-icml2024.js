/* Diffusion Models Beat GANs on Image Synthesis (Dhariwal & Nichol, NeurIPS 2021) - animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/guided-diffusion-neurips2021.js"></script>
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

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", violet: "#c084fc", slate: "#3a4654"
  };

  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; },
      hide: function (v) { for (var i = 0; i < bigs.length; i++) bigs[i].setAttribute("opacity", v); }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function arrow(g, x1, y1, x2, y2, col, dash) {
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2.5, "stroke-dasharray": dash || "none" }, g);
    var ang = Math.atan2(y2 - y1, x2 - x1);
    S("polygon", { points: x2 + "," + y2 + " " + (x2 - 11 * Math.cos(ang - 0.4)) + "," + (y2 - 11 * Math.sin(ang - 0.4)) + " " + (x2 - 11 * Math.cos(ang + 0.4)) + "," + (y2 - 11 * Math.sin(ang + 0.4)), fill: col }, g);
  }
  /* ---------- shared drawing helpers ---------- */
  function fade(groups, t) {
    for (var i = 0; i < groups.length; i++) {
      var a = clamp((t - i * 0.16) / 0.22, 0, 1);
      groups[i].setAttribute("opacity", ease(a));
    }
  }
/* KTO scenes 1-2 */
step("Humans value outcomes against a reference point - and lose harder than they win",
     "Prospect theory (Kahneman & Tversky 1992): value is steeper in the loss half - loss aversion",
     function (g) {
  var gAx = S("g", {}, g), gKT = S("g", {}, g), gDPO = S("g", {}, g), gLab = S("g", {}, g);
  var ox = 470, oy = 300;
  /* axes */
  S("line", { x1: ox - 220, y1: oy, x2: ox + 240, y2: oy, stroke: C.line, "stroke-width": 1.5 }, gAx);
  S("line", { x1: ox, y1: oy - 160, x2: ox, y2: oy + 165, stroke: C.line, "stroke-width": 1.5 }, gAx);
  TX(gLab, ox + 250, oy + 5, "gain", { "font-size": 14, fill: C.dim });
  TX(gLab, ox - 285, oy + 5, "loss", { "font-size": 14, fill: C.dim });
  TX(gLab, ox + 8, oy - 148, "value", { "font-size": 13, fill: C.dim });
  S("circle", { cx: ox, cy: oy, r: 5, fill: C.ink }, gAx);
  TX(gLab, ox + 12, oy - 12, "reference point", { "font-size": 14, fill: C.ink, "font-weight": 700 });
  /* Kahneman-Tversky curve: concave gains, steeper losses */
  var ktG = [[0, 0], [40, -52], [90, -82], [150, -100], [210, -108]];
  var ktL = [[0, 0], [-40, 60], [-90, 102], [-150, 132], [-210, 150]];
  var d = "M" + (ox + ktG[0][0]) + " " + (oy + ktG[0][1]);
  for (var i = 1; i < ktG.length; i++) d += " L" + (ox + ktG[i][0]) + " " + (oy + ktG[i][1]);
  S("path", { d: d, stroke: C.red, "stroke-width": 3.5, fill: "none" }, gKT);
  d = "M" + (ox + ktL[0][0]) + " " + (oy + ktL[0][1]);
  for (i = 1; i < ktL.length; i++) d += " L" + (ox + ktL[i][0]) + " " + (oy + ktL[i][1]);
  S("path", { d: d, stroke: C.red, "stroke-width": 3.5, fill: "none" }, gKT);
  TX(gLab, 70, 200, "loss side is steeper:", { "font-size": 14, fill: C.red });
  TX(gLab, 70, 222, "lambda = 2.25 (loss aversion)", { "font-size": 13, fill: C.dim });
  /* DPO implied value: concave everywhere, gentler on losses */
  var dpG = [[0, 0], [40, -40], [90, -66], [150, -84], [215, -92]];
  var dpL = [[0, 0], [-40, 44], [-90, 70], [-150, 92], [-215, 102]];
  d = "M" + (ox + dpG[0][0]) + " " + (oy + dpG[0][1]);
  for (i = 1; i < dpG.length; i++) d += " L" + (ox + dpG[i][0]) + " " + (oy + dpG[i][1]);
  S("path", { d: d, stroke: C.blue, "stroke-width": 3, "stroke-dasharray": "7 5", fill: "none" }, gDPO);
  d = "M" + (ox + dpL[0][0]) + " " + (oy + dpL[0][1]);
  for (i = 1; i < dpL.length; i++) d += " L" + (ox + dpL[i][0]) + " " + (oy + dpL[i][1]);
  S("path", { d: d, stroke: C.blue, "stroke-width": 3, "stroke-dasharray": "7 5", fill: "none" }, gDPO);
  TX(gLab, ox + 60, oy - 122, "DPO implies the same shape", { "font-size": 13, fill: C.blue });
  /* takeaway */
  TX(gLab, 60, 474, "Theorem: DPO and PPO-Clip are \"human-aware\" - their losses already value rewards like prospect theory.", { "font-size": 15, fill: C.ink });
  return { update: function (t) { fade([gAx, gKT, gDPO, gLab], clamp(t * 1.6, 0, 1)); } };
});

step("So why pay for pairs? Binary thumbs-up / thumbs-down data is everywhere",
     "DPO trains on ranked pairs of the same prompt; KTO trains on single outputs labeled good or bad",
     function (g) {
  var gL = S("g", {}, g), gR = S("g", {}, g), gN = S("g", {}, g);
  /* left: DPO pairs */
  TX(gL, 60, 140, "DPO / RLHF: need pairs", { "font-size": 17, fill: C.ink, "font-weight": 700 });
  S("rect", { x: 60, y: 160, width: 400, height: 170, fill: C.slate, "fill-opacity": 0.25, rx: 10, stroke: C.line }, gL);
  S("rect", { x: 85, y: 180, width: 350, height: 34, fill: C.slate, "fill-opacity": 0.5, rx: 6 }, gL);
  TX(gL, 100, 202, "prompt x", { "font-size": 14, fill: C.sub });
  S("rect", { x: 85, y: 226, width: 165, height: 44, fill: C.teal, "fill-opacity": 0.35, rx: 6, stroke: C.teal }, gL);
  TX(gL, 100, 246, "y1", { "font-size": 15, fill: C.teal, "font-weight": 700 });
  TX(gL, 100, 262, "preferred", { "font-size": 12, fill: C.sub });
  S("rect", { x: 270, y: 226, width: 165, height: 44, fill: C.red, "fill-opacity": 0.3, rx: 6, stroke: C.red }, gL);
  TX(gL, 285, 246, "y2", { "font-size": 15, fill: C.red, "font-weight": 700 });
  TX(gL, 285, 262, "dispreferred", { "font-size": 12, fill: C.sub });
  TX(gL, 100, 305, "a human must rank BOTH outputs of one prompt", { "font-size": 13, fill: C.dim });
  /* right: KTO labels */
  TX(gR, 520, 140, "KTO: one output, one label", { "font-size": 17, fill: C.ink, "font-weight": 700 });
  S("rect", { x: 520, y: 160, width: 380, height: 170, fill: C.slate, "fill-opacity": 0.25, rx: 10, stroke: C.line }, gR);
  S("rect", { x: 545, y: 186, width: 250, height: 44, fill: C.teal, "fill-opacity": 0.35, rx: 6, stroke: C.teal }, gR);
  TX(gR, 560, 213, "x -> y1", { "font-size": 15, fill: C.teal });
  S("circle", { cx: 830, cy: 208, r: 16, fill: C.teal, "fill-opacity": 0.4, stroke: C.teal }, gR);
  TX(gR, 823, 214, "+", { "font-size": 20, fill: C.teal, "font-weight": 800 });
  S("rect", { x: 545, y: 248, width: 250, height: 44, fill: C.red, "fill-opacity": 0.3, rx: 6, stroke: C.red }, gR);
  TX(gR, 560, 275, "x -> y2", { "font-size": 15, fill: C.red });
  S("circle", { cx: 830, cy: 270, r: 16, fill: C.red, "fill-opacity": 0.35, stroke: C.red }, gR);
  TX(gR, 824, 277, "-", { "font-size": 22, fill: C.red, "font-weight": 800 });
  TX(gR, 545, 314, "labels are independent - no comparison needed", { "font-size": 13, fill: C.dim });
  /* note */
  TX(gN, 60, 390, "Upvotes, reports, accept/reject: binary signals are abundant and cheap; preference pairs are scarce.", { "font-size": 16, fill: C.ink });
  TX(gN, 60, 422, "KTO proves the pairing is not what makes alignment work - the human-aware SHAPE of the loss is.", { "font-size": 15, fill: C.teal, "font-weight": 700 });
  return { update: function (t) { fade([gL, gR, gN], clamp(t * 1.6, 0, 1)); } };
});/* KTO scenes 3-4 */
step("One loss, two branches: desirable outputs push the reward UP, bad ones push it DOWN",
     "r = log pi_theta(y|x) - log pi_ref(y|x); the sigmoid gates set how far from z0 to push",
     function (g) {
  var gL = S("g", {}, g), gM = S("g", {}, g);
  /* left: loss formula panel */
  S("rect", { x: 55, y: 130, width: 380, height: 210, fill: C.slate, "fill-opacity": 0.25, rx: 10, stroke: C.line }, gL);
  TX(gL, 75, 165, "KTO loss", { "font-size": 16, fill: C.ink, "font-weight": 700 });
  TX(gL, 75, 200, "L = E[ lambda_y - v(x, y) ]", { "font-size": 18, fill: C.teal });
  TX(gL, 75, 240, "v = lambda_D  sigma( beta (r - z0) )   if good", { "font-size": 14, fill: C.sub });
  TX(gL, 75, 266, "v = lambda_U  sigma( beta (z0 - r) )   if bad", { "font-size": 14, fill: C.sub });
  TX(gL, 75, 306, "lambda_y: loss-aversion weight (2.25)", { "font-size": 13, fill: C.dim });
  TX(gL, 75, 328, "beta = 0.1: how strongly to pull away from z0", { "font-size": 13, fill: C.dim });
  /* middle: sigmoid picture */
  var ox = 640, oy = 270;
  S("line", { x1: ox - 130, y1: oy, x2: ox + 130, y2: oy, stroke: C.line, "stroke-width": 1.5 }, gM);
  S("line", { x1: ox, y1: oy - 110, x2: ox, y2: oy + 110, stroke: C.line, "stroke-width": 1.5 }, gM);
  var d = "";
  for (var i = -120; i <= 120; i += 6) {
    var y = -100 / (1 + Math.exp(-i / 22));
    d += (i === -120 ? "M" : " L") + (ox + i) + " " + (oy + y);
  }
  S("path", { d: d, stroke: C.teal, "stroke-width": 3, fill: "none" }, gM);
  S("line", { x1: ox, y1: oy - 100, x2: ox, y2: oy + 100, stroke: C.orange, "stroke-width": 2, "stroke-dasharray": "5 4" }, gM);
  TX(gM, ox + 8, oy - 118, "z0", { "font-size": 14, fill: C.orange, "font-weight": 700 });
  TX(gM, ox - 140, oy - 104, "value v(r)", { "font-size": 13, fill: C.dim });
  S("line", { x1: ox + 40, y1: oy - 56, x2: ox + 104, y2: oy - 56, stroke: C.teal, "stroke-width": 2.5 }, gM);
  TX(gM, ox + 112, oy - 52, "good: r up", { "font-size": 13, fill: C.teal });
  S("line", { x1: ox - 104, y1: oy + 48, x2: ox - 40, y2: oy + 48, stroke: C.red, "stroke-width": 2.5 }, gM);
  TX(gM, ox - 186, oy + 52, "bad: r down", { "font-size": 13, fill: C.red });
  /* bottom takeaways */
  TX(gL, 55, 390, "Gradient flows only when the two models disagree - an output the ref already likes costs nothing to keep.", { "font-size": 15, fill: C.ink });
  TX(gL, 55, 422, "Same reward signal as DPO, but estimated per-sample against z0 - no pairs, no value network.", { "font-size": 15, fill: C.teal, "font-weight": 700 });
  return { update: function (t) { fade([gL, gM], clamp(t * 1.6, 0, 1)); } };
});

step("The reference point z0 comes free from the KL divergence between policy and reference",
     "z0 estimated from a batch of generations; needs micro-batch size >= 2 so the KL estimate has signal",
     function (g) {
  var gL = S("g", {}, g), gR = S("g", {}, g);
  /* left: how z0 is computed */
  TX(gL, 55, 140, "Estimating z0", { "font-size": 17, fill: C.ink, "font-weight": 700 });
  S("rect", { x: 55, y: 160, width: 400, height: 150, fill: C.slate, "fill-opacity": 0.25, rx: 10, stroke: C.line }, gL);
  TX(gL, 75, 195, "z0 = KL( pi_theta(y'|x) || pi_ref(y'|x) )", { "font-size": 15, fill: C.orange });
  TX(gL, 75, 228, "sample y' ~ pi_theta, score with the log-ratio", { "font-size": 13, fill: C.sub });
  TX(gL, 75, 252, "-> average KL over the batch becomes the anchor", { "font-size": 13, fill: C.sub });
  TX(gL, 75, 284, "no reward model, no value network, no pairs needed", { "font-size": 13, fill: C.dim });
  /* right: contrast with DPO */
  TX(gR, 520, 140, "vs. DPO's reference point", { "font-size": 17, fill: C.ink, "font-weight": 700 });
  S("rect", { x: 520, y: 160, width: 380, height: 150, fill: C.slate, "fill-opacity": 0.25, rx: 10, stroke: C.line }, gR);
  TX(gR, 540, 195, "DPO: z = log-ratio of the PAIRED outputs", { "font-size": 14, fill: C.blue });
  TX(gR, 540, 222, "needs the dispreferred sibling of every example", { "font-size": 13, fill: C.sub });
  TX(gR, 540, 254, "KTO: z0 = expected KL - one global anchor", { "font-size": 14, fill: C.teal });
  TX(gR, 540, 281, "works with any mix of good and bad examples", { "font-size": 13, fill: C.sub });
  /* bottom note */
  TX(gL, 55, 360, "Ablation (no z0): -3.6 BBH, -4.0 GSM8K - the anchor matters.", { "font-size": 15, fill: C.ink });
  TX(gL, 55, 392, "Practical: keep micro-batch >= 2, else the KL estimate degenerates.", { "font-size": 14, fill: C.dim });
  return { update: function (t) { fade([gL, gR], clamp(t * 1.6, 0, 1)); } };
});/* KTO scenes 5-6 */
step("On Zephyr-beta (UltraFeedback), KTO beats SFT, DPO and ORPO on every benchmark",
     "Table 2: one good/bad label per prompt is enough; the full winrate story is on the right",
     function (g) {
  var gL = S("g", {}, g), gR = S("g", {}, g);
  function bars(gP, ox, base, title, rows) {
    TX(gP, ox, base - 250, title, { "font-size": 16, fill: C.ink, "font-weight": 700 });
    for (var i = 0; i < rows.length; i++) {
      var x = ox + i * 110, h = rows[i][1] / 60 * 170;
      S("rect", { x: x, y: base - h, width: 70, height: h, fill: rows[i][2], "fill-opacity": 0.75, rx: 4 }, gP);
      TX(gP, x + 6, base - h - 10, rows[i][1].toFixed(1), { "font-size": 14, fill: C.ink, "font-weight": 700 });
      TX(gP, x + 4, base + 24, rows[i][0], { "font-size": 14, fill: C.sub });
    }
    S("line", { x1: ox - 10, y1: base, x2: ox + 320, y2: base, stroke: C.line, "stroke-width": 1.5 }, gP);
  }
  bars(gL, 70, 400, "GSM8K (math)", [["SFT", 39.0, C.slate], ["DPO", 40.0, C.blue], ["KTO", 53.5, C.teal]]);
  bars(gR, 530, 400, "BBH (reasoning)", [["SFT", 46.3, C.slate], ["DPO", 44.1, C.blue], ["KTO", 52.6, C.teal]]);
  TX(gL, 70, 455, "+13.5 GSM8K pts vs DPO - DPO barely beats SFT", { "font-size": 14, fill: C.teal });
  TX(gR, 530, 455, "MMLU 58.6 | HumanEval 30.9 | one-y-per-x still wins", { "font-size": 14, fill: C.sub });
  return { update: function (t) { fade([gL, gR], clamp(t * 1.6, 0, 1)); } };
});

step("KTO matches or beats DPO from 1B to 30B - no SFT stage needed on large models",
     "Figure 3: GPT-4-judged winrate of aligned model vs. SFT outputs; error bars = 90% binomial CI",
     function (g) {
  var gN = S("g", {}, g), gB = S("g", {}, g);
  /* three number cards */
  var cards = [["1B - 30B", "KTO >= DPO at every scale", C.teal],
               ["+13.5", "GSM8K points gained over DPO", C.orange],
               ["90%", "of DESIRABLE data can be discarded\nand KTO still beats DPO", C.blue]];
  for (var i = 0; i < 3; i++) {
    var x = 55 + i * 300;
    S("rect", { x: x, y: 130, width: 270, height: 165, fill: cards[i][2], "fill-opacity": 0.12, rx: 12, stroke: cards[i][2] }, gN);
    TX(gN, x + 20, 185, cards[i][0], { "font-size": 34, fill: cards[i][2], "font-weight": 800 });
    var lines = cards[i][1].split("\n");
    for (var j = 0; j < lines.length; j++)
      TX(gN, x + 20, 225 + j * 24, lines[j], { "font-size": 14, fill: C.sub });
  }
  /* bottom bullets */
  S("line", { x1: 55, y1: 330, x2: 905, y2: 330, stroke: C.line, "stroke-width": 1 }, gB);
  TX(gB, 55, 365, "Llama 7B/30B: KTO alone ~= SFT+DPO, and significantly better than DPO alone (p < 0.01, Holm).", { "font-size": 15, fill: C.ink });
  TX(gB, 55, 395, "13B+: DPO without SFT rambles and hallucinates; KTO does not - alignment without an SFT stage.", { "font-size": 15, fill: C.ink });
  TX(gB, 55, 425, "Mistral-7B winrate vs SFT target: KTO 0.652 > DPO 0.600 > unaligned 0.525.", { "font-size": 15, fill: C.teal, "font-weight": 700 });
  TX(gB, 55, 462, "Binary labels + a human-aware loss = DPO-level alignment, cheaper data.", { "font-size": 16, fill: C.ink, "font-weight": 700 });
  return { update: function (t) { fade([gN, gB], clamp(t * 1.6, 0, 1)); } };
});  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "KTO: Model Alignment as Prospect Theoretic Optimization", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Ethayarajh et al. - ICML 2024: align LLMs with binary good/bad labels via a prospect-theory value function", { "font-size": 16, fill: C.sub });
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
      ".pwa-ctl button:active{transform:translateY(1px)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;color:#04231c}";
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
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tab-nums;white-space:nowrap;";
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
