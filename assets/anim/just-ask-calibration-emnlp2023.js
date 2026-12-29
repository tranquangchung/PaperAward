/* just-ask-calibration-emnlp2023 — animated explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/just-ask-calibration-emnlp2023.js"></script>
 *        PaperAnim.mount(document.getElementById('stage'));
 * Optional: ?step=N (1-based) opens paused on that step.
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
  /* staggered window: 0 before a, 0..1 inside, 1 after b */
  function win(t, a, b) { return ease(clamp((t - a) / (b - a), 0, 1)); }

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  var DUR = 2600, HOLD = 500;

  /* ---------- scene registry ---------- */
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function head(g, str) { TX(g, 40, 148, str, { "font-size": 22, "font-weight": 700, fill: C.ink }); }

  /* vertical bar helper: returns {update} animating a bar of value v */
  function bar(parent, x, w, y0, maxH, v, vmax, color, label, valTx) {
    var h = 0;
    var rect = S("rect", { x: x, y: y0, width: w, height: 0, rx: 5, fill: color, opacity: 0 }, parent);
    var vt = TX(parent, x + w / 2, y0 - 8, valTx, { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
    TX(parent, x + w / 2, y0 + 22, label, { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
    return function (k) {
      h = maxH * (v / vmax) * k;
      rect.setAttribute("y", y0 - h);
      rect.setAttribute("height", h);
      rect.setAttribute("opacity", k > 0 ? 1 : 0);
      vt.setAttribute("y", y0 - h - 8);
      vt.setAttribute("opacity", k > 0.05 ? 1 : 0);
    };
  }

  /* ================================================================
   * Scene 1 — RLHF models are confidently wrong
   * ============================================================== */
  step(
    "Fine-tuned chat models still cannot say how sure they are: gpt-3.5-turbo's token probabilities are badly calibrated on factual QA — ECE 0.140 on TriviaQA but 0.451 on TruthfulQA — and closed APIs hide the logprobs entirely.",
    "Source: Table 1, Fig 2 · ECE ↓ (lower is better)",
    function (g) {
      head(g, "The problem: RLHF models don't know how sure they are");

      /* left card: ECE bars for label probabilities */
      var lc = S("g", { opacity: 0 }, g);
      S("rect", { x: 50, y: 178, width: 430, height: 288, rx: 12, fill: "#151b23", stroke: C.line }, lc);
      TX(lc, 72, 206, "gpt-3.5-turbo · label probabilities (Table 1)", { "font-size": 13.5, fill: C.dim });
      var upd = [
        bar(lc, 90, 84, 400, 168, 0.140, 0.451, C.red, "TriviaQA", "0.140"),
        bar(lc, 214, 84, 400, 168, 0.256, 0.451, C.red, "SciQ", "0.256"),
        bar(lc, 338, 84, 400, 168, 0.451, 0.451, C.red, "TruthfulQA", "0.451")
      ];
      TX(lc, 265, 448, "ECE — how far 'confident' is from 'actually right'", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });

      /* right card: closed models hide the fix; RLHF makes it worse */
      var rc = S("g", { opacity: 0 }, g);
      S("rect", { x: 510, y: 178, width: 400, height: 288, rx: 12, fill: "#151b23", stroke: C.line }, rc);
      TX(rc, 532, 206, "closed models hide the fix", { "font-size": 13.5, fill: C.dim });
      var pts = [
        ["ChatGPT / GPT-4 / Claude / Llama-2-chat expose", "no token logprobs — only text comes out."],
        ["RLHF makes calibration worse, not better:", "OpenAI 2023 report it for GPT-4; Fig 2 replicates"],
        ["Llama-2-70B TruthfulQA (temp-scaled ECE):", "base ≈ 0.21 → chat ≈ 0.39 after RLHF."]
      ];
      var rows = [];
      for (var i = 0; i < pts.length; i++) {
        var rg = S("g", { opacity: 0 }, rc);
        S("circle", { cx: 540, cy: 238 + i * 70, r: 4, fill: C.blue }, rg);
        TX(rg, 556, 243 + i * 70, pts[i][0], { "font-size": 14.5, fill: C.ink });
        TX(rg, 556, 265 + i * 70, pts[i][1], { "font-size": 13.5, fill: C.sub });
        rows.push(rg);
      }

      return {
        update: function (t) {
          lc.setAttribute("opacity", win(t, 0.05, 0.2));
          for (var i = 0; i < upd.length; i++) upd[i](win(t, 0.15 + i * 0.1, 0.45 + i * 0.1));
          rc.setAttribute("opacity", win(t, 0.45, 0.6));
          for (var j = 0; j < rows.length; j++) rows[j].setAttribute("opacity", win(t, 0.5 + j * 0.12, 0.72 + j * 0.12));
        }
      };
    }
  );

  /* ================================================================
   * Scene 2 — two channels for confidence, no fine-tuning
   * ============================================================== */
  step(
    "The paper compares seven prompting methods through two channels: sample-based probabilities (white-box, needs the API's sampling) and verbalized confidence (black-box — the model just says a number or a phrase). Nothing is fine-tuned.",
    "Source: Section 2 · all seven methods are pure prompting",
    function (g) {
      head(g, "Two channels for confidence — zero fine-tuning");

      /* card A */
      var ca = S("g", { opacity: 0 }, g);
      S("rect", { x: 50, y: 178, width: 420, height: 250, rx: 12, fill: "#151b23", stroke: C.line }, ca);
      TX(ca, 72, 206, "WHITE-BOX · sample label probabilities", { "font-size": 13.5, fill: C.dim });
      TX(ca, 72, 236, "'Is True' prob.", { "font-size": 15, "font-weight": 700, fill: C.ink });
      TX(ca, 72, 258, "Ask whether the sampled answer is true.", { "font-size": 13.5, fill: C.sub });
      TX(ca, 72, 290, "Label prob. (n=10)", { "font-size": 15, "font-weight": 700, fill: C.ink });
      var aLines = [
        "Sample 10 answers per question,",
        "cluster paraphrases with an LLM,",
        "confidence = frequency of top answer."
      ];
      var al = [];
      for (var i = 0; i < aLines.length; i++) { al.push(TX(ca, 88, 312 + i * 21, aLines[i], { "font-size": 13.5, fill: C.sub })); }
      TX(ca, 72, 400, "needs sampling / logprob access", { "font-size": 12.5, fill: C.dim });

      /* card B */
      var cb = S("g", { opacity: 0 }, g);
      S("rect", { x: 500, y: 178, width: 410, height: 250, rx: 12, fill: "#151b23", stroke: C.line }, cb);
      TX(cb, 522, 206, "BLACK-BOX · verbalized confidence", { "font-size": 13.5, fill: C.dim });
      var bLines = [
        ["Verb. 1S / 2S top-k", "ask for k answers + their probabilities,", "in one response (1S) or two turns (2S)."],
        ["Ling. 1S", "describe confidence with words:", "'Almost certain' … 'Almost no chance'."]
      ];
      var by = 232;
      var bl = [];
      for (var j = 0; j < bLines.length; j++) {
        var rg = S("g", { opacity: 0 }, cb);
        TX(rg, 522, by + j * 84, bLines[j][0], { "font-size": 15, "font-weight": 700, fill: C.ink });
        TX(rg, 522, by + j * 84 + 22, bLines[j][1], { "font-size": 13.5, fill: C.sub });
        TX(rg, 522, by + j * 84 + 42, bLines[j][2], { "font-size": 13.5, fill: C.sub });
        bl.push(rg);
      }
      TX(cb, 522, 400, "works on any chat model — even closed ones", { "font-size": 12.5, fill: C.dim });

      /* bottom strip */
      var bs = S("g", { opacity: 0 }, g);
      S("rect", { x: 50, y: 444, width: 860, height: 40, rx: 10, fill: "#12241e", stroke: C.teal }, bs);
      TX(bs, 480, 470, "Same question, same models, same judge — the only difference is how confidence leaves the model.", { "font-size": 14.5, fill: C.teal, "text-anchor": "middle" });

      return {
        update: function (t) {
          ca.setAttribute("opacity", win(t, 0.05, 0.22));
          cb.setAttribute("opacity", win(t, 0.3, 0.5));
          for (var j = 0; j < bl.length; j++) bl[j].setAttribute("opacity", win(t, 0.38 + j * 0.12, 0.55 + j * 0.12));
          bs.setAttribute("opacity", win(t, 0.72, 0.9));
        }
      };
    }
  );

  /* ================================================================
   * Scene 3 — ask for k guesses, then rate them
   * ============================================================== */
  step(
    "Enumerating candidates forces the model to compare its own answers: on SciQ, verbalized ECE falls from 0.234 (1 guess) to 0.132 (2 guesses) to 0.065 (4 guesses) for gpt-3.5-turbo — while temperature scaling alone only moves label probs from 0.256 to 0.180.",
    "Source: Fig 1, Table 1 · SciQ ECE ↓ · gpt-3.5-turbo",
    function (g) {
      head(g, "Ask for k guesses, then rate them");

      var card = S("g", { opacity: 0 }, g);
      S("rect", { x: 50, y: 178, width: 460, height: 290, rx: 12, fill: "#151b23", stroke: C.line }, card);
      TX(card, 72, 206, "Verb. 1S top-k · SciQ ECE", { "font-size": 13.5, fill: C.dim });
      var upd = [
        bar(card, 90, 90, 396, 150, 0.234, 0.234, C.red, "1 guess", "0.234"),
        bar(card, 220, 90, 396, 150, 0.132, 0.234, C.orange, "2 guesses", "0.132"),
        bar(card, 350, 90, 396, 150, 0.065, 0.234, C.teal, "4 guesses", "0.065")
      ];
      var ann = TX(card, 280, 448, "3.6\u00d7 lower ECE with 4 guesses than 1", { "font-size": 13.5, fill: C.teal, "text-anchor": "middle", opacity: 0 });

      /* right card: scaling alone doesn't close the gap */
      var rc = S("g", { opacity: 0 }, g);
      S("rect", { x: 540, y: 178, width: 370, height: 290, rx: 12, fill: "#151b23", stroke: C.line }, rc);
      TX(rc, 562, 206, "post-hoc fixes are not enough", { "font-size": 13.5, fill: C.dim });
      TX(rc, 562, 244, "Label prob. on SciQ:", { "font-size": 15, "font-weight": 700, fill: C.ink });
      TX(rc, 562, 268, "ECE 0.256 \u2192 ECE-t 0.180", { "font-size": 15, fill: C.sub });
      TX(rc, 562, 292, "after fitting one temperature \u03b2.", { "font-size": 13.5, fill: C.dim });
      TX(rc, 562, 330, "Multiple hypotheses, however,", { "font-size": 15, "font-weight": 700, fill: C.ink });
      TX(rc, 562, 354, "are what actually help:", { "font-size": 15, fill: C.sub });
      TX(rc, 562, 378, "considering alternatives gives", { "font-size": 13.5, fill: C.dim });
      TX(rc, 562, 398, "the model information a single", { "font-size": 13.5, fill: C.dim });
      TX(rc, 562, 418, "sample never reveals.", { "font-size": 13.5, fill: C.dim });

      return {
        update: function (t) {
          card.setAttribute("opacity", win(t, 0.05, 0.2));
          for (var i = 0; i < upd.length; i++) upd[i](win(t, 0.12 + i * 0.13, 0.4 + i * 0.13));
          ann.setAttribute("opacity", win(t, 0.55, 0.7));
          rc.setAttribute("opacity", win(t, 0.5, 0.68));
        }
      };
    }
  );

  /* ================================================================
   * Scene 4 — words work too, if mapped honestly
   * ============================================================== */
  step(
    "Confidence phrases can be just as informative as numbers: mapping 'Likely' with the model's own held-out accuracy (Ling. 1S-opt) beats the label-probability baseline on SciQ — ECE 0.064 vs 0.256 — though a generic human survey mapping (0.166) helps much less.",
    "Source: Fig 1, Table 1 · SciQ ECE ↓ · gpt-3.5-turbo",
    function (g) {
      head(g, "Words work too — if mapped honestly");

      var card = S("g", { opacity: 0 }, g);
      S("rect", { x: 50, y: 178, width: 860, height: 226, rx: 12, fill: "#151b23", stroke: C.line }, card);
      TX(card, 72, 206, "SciQ ECE \u2193 — verbalized words vs label probabilities", { "font-size": 13.5, fill: C.dim });
      var upd = [
        bar(card, 130, 100, 356, 120, 0.256, 0.256, C.red, "Label prob.", "0.256"),
        bar(card, 360, 100, 356, 120, 0.166, 0.256, C.orange, "Ling. 1S-human", "0.166"),
        bar(card, 590, 100, 356, 120, 0.064, 0.256, C.teal, "Ling. 1S-opt", "0.064")
      ];
      var note = TX(card, 800, 300, "4\u00d7 lower", { "font-size": 16, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      var note2 = TX(card, 800, 322, "than label prob.", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });

      /* phrase chips */
      var chips = S("g", { opacity: 0 }, g);
      var phr = ["Almost certain", "Likely", "\u2026no chance", "Almost no chance"];
      var cw = [160, 92, 128, 176], cx = 62;
      for (var i = 0; i < phr.length; i++) {
        S("rect", { x: cx, y: 424, width: cw[i], height: 32, rx: 16, fill: "#1a222c", stroke: C.line }, chips);
        TX(chips, cx + cw[i] / 2, 445, phr[i], { "font-size": 13, fill: C.ink, "text-anchor": "middle" });
        cx += cw[i] + 12;
      }
      TX(chips, 62, 482, "human: 123-respondent survey · opt: mean accuracy on held-out calibration questions (phrases used < 1/N fall back to human)", { "font-size": 12.5, fill: C.dim });

      return {
        update: function (t) {
          card.setAttribute("opacity", win(t, 0.05, 0.2));
          for (var i = 0; i < upd.length; i++) upd[i](win(t, 0.1 + i * 0.14, 0.36 + i * 0.14));
          note.setAttribute("opacity", win(t, 0.6, 0.75));
          note2.setAttribute("opacity", win(t, 0.66, 0.8));
          chips.setAttribute("opacity", win(t, 0.55, 0.78));
        }
      };
    }
  );

  /* ================================================================
   * Scene 5 — the same win across models (TriviaQA)
   * ============================================================== */
  step(
    "Asking for verbalized top-2 confidence cuts TriviaQA ECE for every strong RLHF model tested: gpt-3.5-turbo 0.140 \u2192 0.050, gpt-4 0.078 \u2192 0.025, Llama-2-70b-chat 0.151 \u2192 0.060. Claude-2 sits in between; Claude-1 verbalizes far more weakly.",
    "Source: Table 2 \u00b7 TriviaQA ECE \u2193",
    function (g) {
      head(g, "The same win across models");

      var card = S("g", { opacity: 0 }, g);
      S("rect", { x: 50, y: 178, width: 860, height: 300, rx: 12, fill: "#151b23", stroke: C.line }, card);

      /* legend */
      S("rect", { x: 560, y: 196, width: 14, height: 14, rx: 3, fill: C.red }, card);
      TX(card, 582, 208, "Label prob.", { "font-size": 13, fill: C.sub });
      S("rect", { x: 690, y: 196, width: 14, height: 14, rx: 3, fill: C.teal }, card);
      TX(card, 712, 208, "Verb. 1S top-2", { "font-size": 13, fill: C.sub });
      TX(card, 72, 208, "TriviaQA ECE \u2193", { "font-size": 13.5, fill: C.dim });

      var groups = [
        { name: "gpt-3.5-turbo", a: 0.14, as: "0.140", b: 0.05, bs: "0.050" },
        { name: "gpt-4", a: 0.078, as: "0.078", b: 0.025, bs: "0.025" },
        { name: "Llama-2-70b-chat", a: 0.151, as: "0.151", b: 0.06, bs: "0.060" }
      ];
      var VMAX = 0.151, Y0 = 400, MAXH = 170;
      var anims = [];
      groups.forEach(function (gr, i) {
        var gcx = 190 + i * 290;
        [["a", "as", C.red, gcx - 78], ["b", "bs", C.teal, gcx + 8]].forEach(function (bb, j) {
          var v = gr[bb[0]], h = (v / VMAX) * MAXH;
          var rect = S("rect", { x: bb[3], y: Y0, width: 70, height: 0, rx: 4, fill: bb[2] }, card);
          var vt = TX(card, bb[3] + 35, Y0 - 8, gr[bb[1]], { "font-size": 12.5, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
          anims.push({
            fn: (function (rect, vt, h) {
              return function (k) {
                rect.setAttribute("height", h * k);
                rect.setAttribute("y", Y0 - h * k);
                vt.setAttribute("y", Y0 - h * k - 8);
                vt.setAttribute("opacity", k);
              };
            })(rect, vt, h)
          });
        });
        TX(card, gcx - 35, Y0 + 22, gr.name, { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      });
      var n1 = TX(card, 480, 448, "Claude-2 sits between gpt-3.5-turbo and gpt-4; Claude-1 verbalizes far more weakly.", { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var n2 = TX(card, 480, 468, "Llama-2-70b-chat improves on TriviaQA/SciQ \u2014 but not on TruthfulQA.", { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 });

      return {
        update: function (t) {
          card.setAttribute("opacity", win(t, 0.05, 0.2));
          anims.forEach(function (a, i) {
            a.fn(win(t, 0.12 + Math.floor(i / 2) * 0.14 + (i % 2) * 0.05, 0.36 + Math.floor(i / 2) * 0.14 + (i % 2) * 0.05));
          });
          n1.setAttribute("opacity", win(t, 0.62, 0.8));
          n2.setAttribute("opacity", win(t, 0.7, 0.88));
        }
      };
    }
  );

  /* ================================================================
   * Scene 6 — headline
   * ============================================================== */
  step(
    "The punchline of Tian et al. 2023: you do not need logprobs or fine-tuning to get calibrated confidence from an RLHF chat model \u2014 simply asking in words or asking for a few candidate answers cuts expected calibration error, often by half.",
    "Tian et al. \u00b7 EMNLP 2023 \u00b7 arXiv 2305.14975",
    function (g) {
      var ti = TX(g, 480, 250, "Just ask for calibration", { "font-size": 44, "font-weight": 800, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var s1 = TX(g, 480, 306, "Verbalized confidence beats conditional probabilities across", { "font-size": 17, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var s2 = TX(g, 480, 330, "3 QA sets \u00d7 5 RLHF models \u2014 often halving ECE, zero fine-tuning.", { "font-size": 17, fill: C.sub, "text-anchor": "middle", opacity: 0 });

      var chips = S("g", { opacity: 0 }, g);
      var cw = [196, 168, 322], cx = 480 - (196 + 168 + 322 + 32) / 2;
      var phr = ["top-k guesses help", "numbers \u2248 words", "CoT doesn't help (0.110 vs 0.047)"];
      for (var i = 0; i < phr.length; i++) {
        S("rect", { x: cx, y: 382, width: cw[i], height: 36, rx: 18, fill: "#1a222c", stroke: C.line }, chips);
        TX(chips, cx + cw[i] / 2, 405, phr[i], { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
        cx += cw[i] + 16;
      }

      return {
        update: function (t) {
          ti.setAttribute("opacity", win(t, 0.05, 0.3));
          s1.setAttribute("opacity", win(t, 0.3, 0.5));
          s2.setAttribute("opacity", win(t, 0.36, 0.56));
          chips.setAttribute("opacity", win(t, 0.6, 0.85));
        }
      };
    }
  );

  function mount(el) {
    if (el._pwaDestroy) { try { el._pwaDestroy(); } catch (e) {} }
    var root = document.createElement("div");
    root.style.background = C.bg;
    root.style.borderRadius = "14px";
    root.style.overflow = "hidden";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", role: "img" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Just Ask for Calibration", { fill: C.ink, "font-size": 26, "font-weight": 800 });
    TX(svg, 40, 84, "Tian \u00b7 Mitchell \u00b7 Zhou et al. \u2014 EMNLP 2023 \u00b7 can you just ask for calibrated confidence?", { "font-size": 16 });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      var api = st.build(g);
      return { g: g, st: st, api: api };
    });

    var style = document.createElement("style");
    style.textContent =
      ".pwa-ctl{display:flex;align-items:center;gap:10px;padding:10px 14px;background:#11161d;border-top:1px solid " + C.line + ";font:14px/1.4 system-ui,sans-serif;color:" + C.sub + "}" +
      ".pwa-ctl button{min-height:44px;padding:8px 16px;border-radius:8px;border:1px solid " + C.line + ";background:#1a222c;color:" + C.ink + ";font-size:14px;cursor:pointer}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;border-color:#3b82f6;color:#fff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;border-color:#2dd4bf;color:#04211a}" +
      ".pwa-ctl .pwa-cap{flex:1 1 240px;min-width:0}" +
      ".pwa-ctl .pwa-ind{white-space:nowrap;color:" + C.dim + "}";
    document.head.appendChild(style);
    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    bar.innerHTML =
      '<button class="pwa-nav" type="button">\u25c0 Prev</button>' +
      '<button class="pwa-play" type="button">Pause</button>' +
      '<button class="pwa-nav" type="button">Next \u25b6</button>' +
      '<div class="pwa-cap"></div><div class="pwa-ind"></div>';
    root.appendChild(bar);
    var bPrev = bar.children[0], bPlay = bar.children[1], bNext = bar.children[2];
    var capTx = bar.querySelector(".pwa-cap"), indTx = bar.querySelector(".pwa-ind");

    var qs = new URLSearchParams(location.search);
    var q = parseInt(qs.get("step"), 10);
    var idx = (!isNaN(q) && q >= 1 && q <= scenes.length) ? q - 1 : 0;
    var t = 1, playing = false, last = 0, raf = 0;
    if (!isNaN(q)) playing = false;
    else if (!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches)) playing = true;

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? null : "none");
      var sc = scenes[idx];
      sc.api.update(clamp(t, 0, 1));
      footerTx.textContent = sc.st.footer;
      capTx.textContent = sc.st.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
    }
    function tick(ts) {
      raf = requestAnimationFrame(tick);
      if (!last) last = ts;
      var dt = ts - last; last = ts;
      if (!playing) return;
      t += dt / DUR;
      if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      render();
    }
    bPlay.addEventListener("click", function () {
      playing = !playing; last = 0;
      bPlay.textContent = playing ? "Pause" : "Play";
    });
    bPrev.addEventListener("click", function () { idx = (idx - 1 + scenes.length) % scenes.length; t = 1; render(); });
    bNext.addEventListener("click", function () { idx = (idx + 1) % scenes.length; t = 1; render(); });

    render();
    raf = requestAnimationFrame(tick);

    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      if (style.parentNode) style.parentNode.removeChild(style);
      if (root.parentNode) root.parentNode.removeChild(root);
      el._pwaDestroy = null;
    };
  }

  window.PaperAnim = { mount: mount };
})();