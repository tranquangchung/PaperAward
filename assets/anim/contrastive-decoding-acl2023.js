/* Contrastive Decoding: Open-ended Text Generation as Optimization (ACL 2023)
 * - animated explainer.

 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/contrastive-decoding-acl2023.js"></script>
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
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  /* deterministic PRNG so every visitor sees the same clip */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  /* ---------- shared pieces ---------- */
  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }
  function legend(parent, items, y, x0) {
    var x = x0 || 40, i, it;
    for (i = 0; i < items.length; i++) {
      it = items[i];
      S("rect", { x: x, y: y - 11, width: 13, height: 13, rx: 3, fill: it.c }, parent);
      var t = TX(parent, x + 19, y, it.label, { "font-size": 15 });
      x += 19 + it.label.length * 7.6 + 26;
    }
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  /* ---------- scene 1: two failure modes ---------- */
  step("Open-ended generation fails two ways - greedy repeats, sampling drifts",
    "Same frozen model, same prompt - the decode-time objective picks the failure",
    function (g) {
      S("rect", { x: 60, y: 118, width: 400, height: 56, rx: 8, fill: "#182029", stroke: C.sub, "stroke-width": 1.2 }, g);
      TX(g, 78, 142, "prompt: 'Hawaii became a state in'", { "font-size": 15, fill: C.ink });
      TX(g, 78, 163, "...continue for 256 tokens", { "font-size": 12, fill: C.dim });
      S("line", { x1: 260, y1: 174, x2: 260, y2: 198, stroke: C.sub, "stroke-width": 1.4 }, g);

      S("rect", { x: 60, y: 202, width: 400, height: 158, rx: 10, fill: "#141b23", stroke: C.red, "stroke-width": 1.2 }, g);
      TX(g, 78, 230, "max-prob / greedy / beam", { "font-size": 14, fill: C.red, "font-weight": 700 });
      var rep = TX(g, 78, 262, "Hawaii Honolulu Hawaii Honolulu", { "font-size": 14, fill: C.ink, opacity: 0 });
      var rep2 = TX(g, 78, 284, "Hawaii Honolulu Hawaii Honolulu ...", { "font-size": 13, fill: C.sub, opacity: 0 });
      var repTag = TX(g, 78, 320, "repetition", { "font-size": 16, fill: C.red, "font-weight": 700, opacity: 0 });
      var repDiv = TX(g, 78, 344, "diversity  div = 0.02 - 0.08", { "font-size": 13, fill: C.dim, opacity: 0 });

      S("rect", { x: 500, y: 202, width: 400, height: 158, rx: 10, fill: "#141b23", stroke: C.orange, "stroke-width": 1.2 }, g);
      TX(g, 518, 230, "nucleus / top-k sampling", { "font-size": 14, fill: C.orange, "font-weight": 700 });
      var dr = TX(g, 518, 262, "...and the weather was nice so we", { "font-size": 14, fill: C.ink, opacity: 0 });
      var dr2 = TX(g, 518, 284, "went to the store near the lake ...", { "font-size": 13, fill: C.sub, opacity: 0 });
      var drTag = TX(g, 518, 320, "drift", { "font-size": 16, fill: C.orange, "font-weight": 700, opacity: 0 });
      var drNote = TX(g, 518, 344, "coherence breaks; tail tokens derail", { "font-size": 13, fill: C.dim, opacity: 0 });

      var big = TX(g, 480, 402, "two failures, opposite cures - each cure causes the other", { "font-size": 16, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var big2 = TX(g, 480, 430, "can one objective avoid both?", { "font-size": 14, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      return { update: function (t) {
        [rep, rep2].forEach(function (n) { n.setAttribute("opacity", clamp(t * 3, 0, 1)); });
        repTag.setAttribute("opacity", clamp((t - 0.2) * 3, 0, 1));
        repDiv.setAttribute("opacity", clamp((t - 0.3) * 3, 0, 1));
        [dr, dr2].forEach(function (n) { n.setAttribute("opacity", clamp((t - 0.4) * 3, 0, 1)); });
        drTag.setAttribute("opacity", clamp((t - 0.6) * 3, 0, 1));
        drNote.setAttribute("opacity", clamp((t - 0.7) * 3, 0, 1));
        big.setAttribute("opacity", clamp((t - 0.8) * 3, 0, 1));
        big2.setAttribute("opacity", clamp((t - 0.9) * 3, 0, 1));
      } };
    });

  /* ---------- scene 2: two frozen models, subtract ---------- */
  step("Contrastive Decoding: a big expert and a small amateur, then subtract",
    "Shared patterns cancel; what survives is the behavior only the expert has",
    function (g) {
      S("rect", { x: 380, y: 112, width: 200, height: 40, rx: 8, fill: "#182029", stroke: C.sub, "stroke-width": 1.2 }, g);
      TX(g, 480, 137, "same prefix  x_<i", { "font-size": 14, fill: C.ink, "text-anchor": "middle" });

      S("line", { x1: 430, y1: 152, x2: 250, y2: 186, stroke: C.teal, "stroke-width": 1.6 }, g);
      S("line", { x1: 530, y1: 152, x2: 710, y2: 186, stroke: C.orange, "stroke-width": 1.6 }, g);

      S("rect", { x: 70, y: 186, width: 360, height: 120, rx: 10, fill: "#141b23", stroke: C.teal, "stroke-width": 1.4 }, g);
      TX(g, 90, 214, "EXPERT   OPT-13B / GPT-2 XL", { "font-size": 15, fill: C.teal, "font-weight": 700 });
      TX(g, 90, 238, "well-fit; knows rare, good continuations", { "font-size": 12, fill: C.dim });
      var eb = [22, 40, 29, 14, 46];
      for (var i = 0; i < 5; i++) {
        S("rect", { x: 100 + i * 34, y: 296 - eb[i], width: 20, height: eb[i], rx: 3, fill: C.teal, "fill-opacity": 0.8 }, g);
      }
      S("line", { x1: 92, y1: 296, x2: 274, y2: 296, stroke: C.line, "stroke-width": 1 }, g);

      S("rect", { x: 530, y: 186, width: 360, height: 120, rx: 10, fill: "#141b23", stroke: C.orange, "stroke-width": 1.4 }, g);
      TX(g, 550, 214, "AMATEUR   OPT-125M / GPT-2 small", { "font-size": 15, fill: C.orange, "font-weight": 700 });
      TX(g, 550, 238, "repeats, drifts, falls for cliches", { "font-size": 12, fill: C.dim });
      var ab = [14, 44, 16, 40, 13];
      for (var j = 0; j < 5; j++) {
        S("rect", { x: 560 + j * 34, y: 296 - ab[j], width: 20, height: ab[j], rx: 3, fill: C.orange, "fill-opacity": 0.8 }, g);
      }
      S("line", { x1: 552, y1: 296, x2: 734, y2: 296, stroke: C.line, "stroke-width": 1 }, g);

      S("circle", { cx: 480, cy: 246, r: 22, fill: "#182029", stroke: C.ink, "stroke-width": 1.6 }, g);
      TX(g, 480, 254, "-", { "font-size": 28, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });

      var eq = TX(g, 480, 356, "L_CD  =  log p_exp(x_cont | x_pre)  -  log p_ama(x_cont | x_pre)", { "font-size": 16, fill: C.teal, "text-anchor": "middle", "font-weight": 700, opacity: 0 });
      var res = TX(g, 480, 392, "patterns both models like cancel  ->  the expert's edge survives", { "font-size": 14, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var note = TX(g, 480, 424, "no training: two frozen models, two forward passes per token", { "font-size": 12, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      return { update: function (t) {
        eq.setAttribute("opacity", clamp((t - 0.35) * 3, 0, 1));
        res.setAttribute("opacity", clamp((t - 0.6) * 3, 0, 1));
        note.setAttribute("opacity", clamp((t - 0.8) * 3, 0, 1));
      } };
    });

  /* ---------- scene 3: two pathologies ---------- */
  step("Why subtraction alone breaks: garbage can win, and trivial tokens vanish",
    "Two real decode steps from the paper - expert vs amateur probabilities",
    function (g) {
      S("rect", { x: 60, y: 118, width: 400, height: 254, rx: 12, fill: "#141b23", stroke: C.red, "stroke-width": 1.4 }, g);
      TX(g, 80, 148, "FALSE POSITIVE", { "font-size": 13, fill: C.red, "font-weight": 700 });
      var fpTok = TX(g, 80, 184, "token: 'NetMessage'", { "font-size": 20, fill: C.ink, "font-weight": 700, opacity: 0 });
      var fp1 = TX(g, 80, 220, "p_exp = 3 x 10^-9", { "font-size": 16, fill: C.sub, opacity: 0 });
      var fp2 = TX(g, 80, 246, "p_ama = 8 x 10^-14", { "font-size": 16, fill: C.sub, opacity: 0 });
      var fp3 = TX(g, 80, 284, "contrast = 10.6", { "font-size": 21, fill: C.red, "font-weight": 700, opacity: 0 });
      var fpN = TX(g, 80, 320, "beats '1961' (p_exp 0.1) and 'Hawaii'", { "font-size": 13, fill: C.dim, opacity: 0 });
      var fpN2 = TX(g, 80, 342, "unconstrained CD would emit garbage", { "font-size": 13, fill: C.dim, opacity: 0 });

      S("rect", { x: 500, y: 118, width: 400, height: 254, rx: 12, fill: "#141b23", stroke: C.orange, "stroke-width": 1.4 }, g);
      TX(g, 520, 148, "FALSE NEGATIVE", { "font-size": 13, fill: C.orange, "font-weight": 700 });
      var fnTok = TX(g, 520, 184, "after 'unic'  ->  '#orn'", { "font-size": 20, fill: C.ink, "font-weight": 700, opacity: 0 });
      var fn1 = TX(g, 520, 220, "p_exp ~ 0.99", { "font-size": 16, fill: C.sub, opacity: 0 });
      var fn2 = TX(g, 520, 246, "p_ama ~ 0.99", { "font-size": 16, fill: C.sub, opacity: 0 });
      var fn3 = TX(g, 520, 284, "contrast = 6 x 10^-4", { "font-size": 21, fill: C.orange, "font-weight": 700, opacity: 0 });
      var fnN = TX(g, 520, 320, "trivially correct, but contrast ~ 0", { "font-size": 13, fill: C.dim, opacity: 0 });
      var fnN2 = TX(g, 520, 342, "loses to every interesting token", { "font-size": 13, fill: C.dim, opacity: 0 });

      var big = TX(g, 480, 410, "the contrast is the only signal - and it is wrong at both ends", { "font-size": 16, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      return { update: function (t) {
        fpTok.setAttribute("opacity", clamp(t * 3, 0, 1));
        fp1.setAttribute("opacity", clamp((t - 0.12) * 3, 0, 1));
        fp2.setAttribute("opacity", clamp((t - 0.22) * 3, 0, 1));
        fp3.setAttribute("opacity", clamp((t - 0.36) * 3, 0, 1));
        [fpN, fpN2].forEach(function (n) { n.setAttribute("opacity", clamp((t - 0.46) * 3, 0, 1)); });
        fnTok.setAttribute("opacity", clamp((t - 0.4) * 3, 0, 1));
        fn1.setAttribute("opacity", clamp((t - 0.52) * 3, 0, 1));
        fn2.setAttribute("opacity", clamp((t - 0.62) * 3, 0, 1));
        fn3.setAttribute("opacity", clamp((t - 0.72) * 3, 0, 1));
        [fnN, fnN2].forEach(function (n) { n.setAttribute("opacity", clamp((t - 0.8) * 3, 0, 1)); });
        big.setAttribute("opacity", clamp((t - 0.9) * 3, 0, 1));
      } };
    });  /* ---------- scene 4: plausibility constraint ---------- */
  step("The fix: keep only the expert's 'head' - tokens near its own maximum",
    "V_head = { p_exp >= alpha * max p_exp },  alpha = 0.1;  the rest score -infinity",
    function (g) {
      TX(g, 60, 126, "V_head = { t :  p_exp(t) >= 0.1 * max_w p_exp(w) }", { "font-size": 16, fill: C.teal, "font-weight": 700 });

      S("rect", { x: 60, y: 146, width: 400, height: 236, rx: 12, fill: "#141b23", stroke: C.teal, "stroke-width": 1.2 }, g);
      TX(g, 80, 174, "expert confident", { "font-size": 15, fill: C.teal, "font-weight": 700 });
      TX(g, 80, 198, "after 'unic': one token rules", { "font-size": 13, fill: C.dim });
      TX(g, 80, 240, "head = { '#orn' }", { "font-size": 14, fill: C.ink });
      TX(g, 80, 292, "contrast ~ 0, but the head has", { "font-size": 13, fill: C.sub });
      TX(g, 80, 314, "only one token -> trivial", { "font-size": 13, fill: C.sub });
      TX(g, 80, 336, "answer is protected", { "font-size": 13, fill: C.sub });
      var ob = [110, 12, 8, 6, 5];
      for (var i = 0; i < 5; i++) {
        S("rect", { x: 320 + i * 26, y: 350 - ob[i], width: 16, height: ob[i], rx: 3, fill: C.teal, "fill-opacity": i === 0 ? 0.9 : 0.45 }, g);
      }
      S("line", { x1: 314, y1: 350, x2: 446, y2: 350, stroke: C.line, "stroke-width": 1 }, g);
      var ornLab = TX(g, 328, 230, "'#orn'  0.99", { "font-size": 12, fill: C.ink, opacity: 0 });

      S("rect", { x: 500, y: 146, width: 400, height: 236, rx: 12, fill: "#141b23", stroke: C.orange, "stroke-width": 1.2 }, g);
      TX(g, 520, 174, "expert spread", { "font-size": 15, fill: C.orange, "font-weight": 700 });
      TX(g, 520, 198, "many plausible tokens; garbage lurks", { "font-size": 13, fill: C.dim });
      var nmLab = TX(g, 520, 240, "'NetMessage'   p_exp 3 x 10^-9", { "font-size": 14, fill: C.red, opacity: 0 });
      var nmStrike = S("line", { x1: 520, y1: 235, x2: 730, y2: 235, stroke: C.red, "stroke-width": 2, opacity: 0 }, g);
      var nmRes = TX(g, 744, 240, "-> -inf", { "font-size": 14, fill: C.red, "font-weight": 700, opacity: 0 });
      var okLab = TX(g, 520, 278, "'1961'   p_exp 0.1", { "font-size": 14, fill: C.teal, opacity: 0 });
      var okRes = TX(g, 744, 278, "-> keeps", { "font-size": 14, fill: C.teal, "font-weight": 700, opacity: 0 });
      TX(g, 520, 320, "threshold = alpha * max, so only", { "font-size": 13, fill: C.sub });
      TX(g, 520, 342, "expert-plausible tokens compete", { "font-size": 13, fill: C.sub });

      var big = TX(g, 480, 418, "the head self-scales:  confident expert -> narrow,  spread expert -> wide", { "font-size": 15, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      return { update: function (t) {
        ornLab.setAttribute("opacity", clamp((t - 0.1) * 3, 0, 1));
        nmLab.setAttribute("opacity", clamp((t - 0.4) * 3, 0, 1));
        nmStrike.setAttribute("opacity", clamp((t - 0.5) * 3, 0, 1));
        nmRes.setAttribute("opacity", clamp((t - 0.56) * 3, 0, 1));
        okLab.setAttribute("opacity", clamp((t - 0.66) * 3, 0, 1));
        okRes.setAttribute("opacity", clamp((t - 0.72) * 3, 0, 1));
        big.setAttribute("opacity", clamp((t - 0.88) * 3, 0, 1));
      } };
    });

  /* ---------- scene 5: beam search + amateur design ---------- */
  step("Beam-search the CD-score; shape the amateur for a clean contrast",
    "CD-score = log p_exp - log p_ama inside the head, -inf outside;  beam width 5",
    function (g) {
      TX(g, 60, 128, "beam search over CD-scores  (width 5)", { "font-size": 15, fill: C.ink, "font-weight": 700 });
      var bw = [1.0, 0.82, 0.7, 0.56, 0.46];
      var bars = [];
      for (var i = 0; i < 5; i++) {
        var y = 152 + i * 44;
        TX(g, 66, y + 16, "beam " + (i + 1), { "font-size": 13, fill: i === 0 ? C.teal : C.dim });
        bars.push(S("rect", { x: 150, y: y, width: 0, height: 24, rx: 4, fill: i === 0 ? C.teal : C.line, "fill-opacity": i === 0 ? 0.85 : 0.65 }, g));
      }
      var win = TX(g, 150, 396, "keep the 5 best by accumulated CD-score", { "font-size": 13, fill: C.sub, opacity: 0 });

      S("rect", { x: 500, y: 128, width: 400, height: 84, rx: 10, fill: "#141b23", stroke: C.line, "stroke-width": 1.2 }, g);
      TX(g, 518, 154, "SCALE - bigger expert-amateur gap wins", { "font-size": 14, fill: C.teal, "font-weight": 700 });
      TX(g, 518, 178, "same model for both -> repetitive", { "font-size": 12, fill: C.dim });
      TX(g, 518, 198, "trigram amateur caps MAUVE at 0.73", { "font-size": 12, fill: C.dim });

      S("rect", { x: 500, y: 224, width: 400, height: 84, rx: 10, fill: "#141b23", stroke: C.line, "stroke-width": 1.2 }, g);
      TX(g, 518, 250, "TEMPERATURE - tau = 0.5 (GPT-2), 1.0 (OPT)", { "font-size": 14, fill: C.teal, "font-weight": 700 });
      TX(g, 518, 274, "robust across tau in [0.5, 1.5]", { "font-size": 12, fill: C.dim });
      TX(g, 518, 294, "flatten the amateur a little", { "font-size": 12, fill: C.dim });

      S("rect", { x: 500, y: 320, width: 400, height: 84, rx: 10, fill: "#141b23", stroke: C.line, "stroke-width": 1.2 }, g);
      TX(g, 518, 346, "CONTEXT - amateur sees only the last token", { "font-size": 14, fill: C.teal, "font-weight": 700 });
      TX(g, 518, 370, "it cannot track the topic ->", { "font-size": 12, fill: C.dim });
      TX(g, 518, 390, "coherence must come from the expert", { "font-size": 12, fill: C.dim });

      var big = TX(g, 260, 424, "two forward passes per token", { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      return { update: function (t) {
        var p = clamp(t * 2, 0, 1);
        for (var i = 0; i < 5; i++) {
          bars[i].setAttribute("width", bw[i] * 260 * p);
        }
        win.setAttribute("opacity", clamp((t - 0.4) * 3, 0, 1));
        big.setAttribute("opacity", clamp((t - 0.7) * 3, 0, 1));
      } };
    });

  /* ---------- scene 6: headline results ---------- */
  step("Result: CD wins coherence and MAUVE everywhere - and humans agree",
    "Zero training; two forward passes per token",
    function (g) {
      TX(g, 60, 128, "CD (teal) vs best baseline (dim) - Table 1", { "font-size": 13, fill: C.sub });
      var pairs = [
        ["OPT-13B   wikitext   coh", 0.69, 0.64],
        ["OPT-13B   story   MAUVE", 0.94, 0.91],
        ["GPT-2XL   story   MAUVE", 0.94, 0.91],
        ["GPT-2XL   wikitext   coh", 0.69, 0.62]
      ];
      var pn = [];
      for (var i = 0; i < 4; i++) {
        var y = 148 + i * 66;
        TX(g, 60, y + 15, pairs[i][0], { "font-size": 13, fill: C.ink });
        var b1 = S("rect", { x: 250, y: y, width: 0, height: 18, rx: 3, fill: C.teal, "fill-opacity": 0.9 }, g);
        var b2 = S("rect", { x: 250, y: y + 22, width: 0, height: 18, rx: 3, fill: C.dim, "fill-opacity": 0.7 }, g);
        var v1 = TX(g, 250, y + 14, pairs[i][1].toFixed(2), { "font-size": 12, fill: C.teal });
        var v2 = TX(g, 250, y + 36, pairs[i][2].toFixed(2), { "font-size": 12, fill: C.sub });
        pn.push([b1, b2, v1, v2, pairs[i]]);
      }

      S("rect", { x: 600, y: 148, width: 320, height: 158, rx: 10, fill: C.line, "fill-opacity": 0.45 }, g);
      var gt = TX(g, 620, 178, "Human preference (coherence)", { "font-size": 14, fill: C.teal, opacity: 0 });
      var g1 = TX(g, 620, 208, "CD preferred 2.6x nucleus", { "font-size": 14, fill: C.ink, opacity: 0 });
      var g2 = TX(g, 620, 232, "CD preferred 6.4x typical", { "font-size": 14, fill: C.ink, opacity: 0 });
      var g3 = TX(g, 620, 264, "Table 2: 88.7% vs 6.7% (wikitext,", { "font-size": 12, fill: C.dim, opacity: 0 });
      var g4 = TX(g, 620, 284, "GPT-2 XL vs typical, coherence)", { "font-size": 12, fill: C.dim, opacity: 0 });
      var big = TX(g, 480, 436, "subtract the amateur, filter the head - better text without retraining", { "font-size": 15, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      return { update: function (t) {
        var s = 330;
        for (var i = 0; i < 4; i++) {
          var r = pn[i];
          var p = clamp((t - i * 0.12) * 2.4, 0, 1);
          r[0].setAttribute("width", r[4][1] * s * p);
          r[1].setAttribute("width", r[4][2] * s * p);
          r[2].setAttribute("x", 250 + r[4][1] * s * p + 8);
          r[3].setAttribute("x", 250 + r[4][2] * s * p + 8);
        }
        [gt, g1, g2, g3, g4].forEach(function (n) { n.setAttribute("opacity", clamp((t - 0.5) * 3, 0, 1)); });
        big.setAttribute("opacity", clamp((t - 0.8) * 3, 0, 1));
      } };
    });

  /* ============ mount ============ */
  var DUR = 2600, HOLD = 500; /* ms per step, pause between steps */

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
TX(svg, 40, 54, "Contrastive Decoding", { "font-size": 30, fill: C.ink });
    TX(svg, 40, 84, "Li et al. - ACL 2023 - open-ended generation as expert-minus-amateur optimization", { "font-size": 16, fill: C.sub });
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
