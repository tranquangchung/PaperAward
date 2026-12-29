/* electra-iclr2020 — animated paper explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js and assets/anim/albert-iclr2020.js.
 * Usage: <script src="assets/anim/electra-iclr2020.js"></script>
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
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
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

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ============ scene 1 — dynamic masking ============ */
  step("Corrupt the input: mask k = ⌈0.15n⌉ tokens, re-drawn every single step.",
    "dynamic masking picks k = ⌈0.15n⌉ holes at random each batch (25% for large models) — BERT's 15% is fixed per token",
    function (g) {
      var toks = ["The", "bank", "of", "the", "river", "was", "very", "muddy", "."];
      var masked = { 1: true, 4: true };
      var els = [], i;
      TX(g, 60, 130, "input sentence (n = 8 tokens)", { "font-size": 17, "font-weight": 700, fill: C.ink });
      for (i = 0; i < toks.length; i++) {
        var x = 50 + i * 96, m = masked[i];
        els.push(S("rect", { x: x, y: 148, width: 86, height: 44, rx: 8, fill: m ? C.orange : "#1a222c", stroke: m ? C.orange : C.line, opacity: 0 }, g));
        els.push(TX(g, x + 43, 176, m ? "[M]" : toks[i], {
          "font-size": m ? 15 : 14, "text-anchor": "middle",
          fill: m ? "#0e1217" : (toks[i] === "." ? C.dim : C.sub),
          "font-weight": m ? 700 : 400, opacity: 0
        }));
      }
      var f1 = TX(g, 60, 240, "k = ⌈0.15 × 8⌉ = 2 holes  →  sampled fresh every training step", { "font-size": 18, "font-weight": 700, fill: C.orange, opacity: 0 });
      var f2 = TX(g, 60, 272, "large ELECTRA models mask 25% instead", { "font-size": 15, fill: C.dim, opacity: 0 });

      /* comparison strip: fixed vs dynamic */
      TX(g, 60, 322, "why dynamic matters", { "font-size": 16, "font-weight": 700, fill: C.ink });
      TX(g, 60, 350, "BERT: the SAME tokens are masked in every epoch — the model can memorize the holes.", { "font-size": 15, fill: C.sub });
      var d1 = TX(g, 60, 378, "ELECTRA: new holes each step, so every token gets judged as real or fake many times.", { "font-size": 15, fill: C.teal, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "tokens masked per batch (base)" },
        { x: 480, c: C.blue, label: "large models" },
        { x: 780, c: C.teal, label: "re-drawn every" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2;
          for (i2 = 0; i2 < els.length; i2++) els[i2].setAttribute("opacity", clamp(e * 20 - i2, 0, 1));
          f1.setAttribute("opacity", clamp(e * 3 - 1, 0, 1));
          f2.setAttribute("opacity", clamp(e * 3 - 1.5, 0, 1));
          d1.setAttribute("opacity", clamp(e * 3 - 2, 0, 1));
          ctr.set(["2 / 8", "25%", "step"]);
        }
      };
    });

  /* ============ scene 2 — the generator samples fakes ============ */
  step("A SMALL generator (1/4 the size, shared embeddings) SAMPLES its guess into each hole.",
    "the generator is a plain MLM trained by maximum likelihood — L_MLM = −Σ log p_G(xᵢ | x_masked), no adversarial game",
    function (g) {
      /* left: the hole */
      TX(g, 60, 130, "one masked position", { "font-size": 17, "font-weight": 700, fill: C.ink });
      S("rect", { x: 60, y: 148, width: 200, height: 44, rx: 8, fill: C.orange, stroke: C.orange }, g);
      TX(g, 160, 176, "[M]  (truth: \u201criver\u201d)", { "font-size": 14, "text-anchor": "middle", fill: "#0e1217", "font-weight": 700 });

      /* middle: generator box */
      var gb = S("rect", { x: 320, y: 128, width: 240, height: 150, rx: 10, fill: "#16231f", stroke: C.teal, "stroke-width": 2, opacity: 0 }, g);
      var gt = TX(g, 440, 158, "generator G — an MLM", { "font-size": 17, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      var gs = TX(g, 440, 184, "¼ of the discriminator's size", { "font-size": 14, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      var ge = TX(g, 440, 208, "shares embeddings with D", { "font-size": 14, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      var gl = TX(g, 440, 240, "L_MLM = −Σ log p_G(xᵢ | x_masked)", { "font-size": 16, "font-weight": 700, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      var arrow1 = S("path", { d: "M262 170 L316 170", stroke: C.orange, "stroke-width": 2, fill: "none", opacity: 0 }, g);

      /* right: softmax sample */
      TX(g, 620, 130, "softmax over 30,000 tokens", { "font-size": 15, "font-weight": 700, fill: C.ink });
      var words = [["river", 0.32, C.teal], ["bank", 0.21, C.orange], ["board", 0.14, C.grey], ["...29,997 more", 0.06, C.grey]];
      var bars = [], labs = [], i;
      for (i = 0; i < words.length; i++) {
        bars.push(S("rect", { x: 620, y: 146 + i * 34, width: 0, height: 22, rx: 5, fill: words[i][2] }, g));
        labs.push(TX(g, 626, 162 + i * 34, words[i][0] + "  " + (words[i][1] * 100).toFixed(0) + "%", { "font-size": 13, fill: C.ink, opacity: 0 }));
      }
      var samp = TX(g, 620, 302, "SAMPLE one — e.g. \u201cbank\u201d —", { "font-size": 14, "font-weight": 700, fill: C.orange, opacity: 0 });
      var samp2 = TX(g, 620, 324, "into the hole (x̂)", { "font-size": 14, "font-weight": 700, fill: C.orange, opacity: 0 });
      var fake = S("rect", { x: 60, y: 226, width: 200, height: 44, rx: 8, fill: "#1a222c", stroke: C.orange, strokeDasharray: "5 4", opacity: 0 }, g);
      var fakeTx = TX(g, 160, 254, "x̂ = \u201cbank\u201d (a fake!)", { "font-size": 15, "text-anchor": "middle", fill: C.orange, "font-weight": 700, opacity: 0 });
      var arrow2 = S("path", { d: "M160 194 L160 222", stroke: C.orange, "stroke-width": 2, fill: "none", opacity: 0 }, g);

      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "generator size vs discriminator" },
        { x: 480, c: C.blue, label: "vocabulary sampled from" },
        { x: 780, c: C.orange, label: "training style" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2;
          gb.setAttribute("opacity", clamp(e * 4 - 1, 0, 1));
          gt.setAttribute("opacity", clamp(e * 4 - 1, 0, 1));
          gs.setAttribute("opacity", clamp(e * 4 - 1.4, 0, 1));
          ge.setAttribute("opacity", clamp(e * 4 - 1.6, 0, 1));
          gl.setAttribute("opacity", clamp(e * 4 - 2, 0, 1));
          arrow1.setAttribute("opacity", clamp(e * 4 - 1, 0, 1));
          for (i2 = 0; i2 < words.length; i2++) {
            var p = clamp(e * 3 - 1 - i2 * 0.3, 0, 1);
            bars[i2].setAttribute("width", words[i2][1] * 900 * p);
            labs[i2].setAttribute("opacity", p);
          }
          samp.setAttribute("opacity", clamp(e * 3 - 2, 0, 1));
          samp2.setAttribute("opacity", clamp(e * 3 - 2, 0, 1));
          fake.setAttribute("opacity", clamp(e * 3 - 2.2, 0, 1));
          fakeTx.setAttribute("opacity", clamp(e * 3 - 2.2, 0, 1));
          arrow2.setAttribute("opacity", clamp(e * 3 - 2.2, 0, 1));
          ctr.set(["1/4", fmt2(30000), "MLM"]);
        }
      };
    });

  function fmt2(n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ","); }

  /* ============ scene 3 — the discriminator judges EVERY position ============ */
  step("The discriminator scores REAL vs FAKE at every position — n labels, not just the 0.15n masked ones.",
    "≈6.7× more training signal per token; at 1.4e18 FLOPs: ELECTRA-Small 79.9 vs BERT-Small 75.1 on GLUE dev",
    function (g) {
      var toks = ["The", "bank", "of", "the", "river", "was", "very", "muddy"];
      var fakeAt = { 1: true, 4: true };
      var i, cells = [], verdicts = [];
      TX(g, 60, 128, "every position gets a binary label", { "font-size": 17, "font-weight": 700, fill: C.ink });
      for (i = 0; i < toks.length; i++) {
        var x = 50 + i * 106, f = fakeAt[i];
        cells.push(S("rect", { x: x, y: 146, width: 96, height: 40, rx: 7, fill: "#1a222c", stroke: C.line, opacity: 0 }, g));
        cells.push(TX(g, x + 48, 172, toks[i], { "font-size": 14, "text-anchor": "middle", fill: C.sub, opacity: 0 }));
        verdicts.push(TX(g, x + 48, 214, f ? "FAKE" : "real", {
          "font-size": 14, "font-weight": 700, "text-anchor": "middle",
          fill: f ? C.orange : C.teal, opacity: 0
        }));
      }
      var note = TX(g, 60, 252, "Dᵢ = σ(wᵀhᵢ + b) — a sigmoid on EVERY token, so every token teaches the model something.", { "font-size": 15, fill: C.dim, opacity: 0 });

      /* signal comparison bars */
      TX(g, 60, 300, "labels per batch, same 8-token sentence", { "font-size": 16, "font-weight": 700, fill: C.ink });
      var rows = [["BERT (MLM): ~0.15n labels", 0.15, C.grey, "≈ 1"], ["ELECTRA: n labels", 1, C.teal, "8  (6.7×)"]];
      var bars = [], labs = [];
      for (i = 0; i < 2; i++) {
        TX(g, 60, 336 + i * 40, rows[i][0], { "font-size": 15, fill: C.sub });
        bars.push(S("rect", { x: 330, y: 320 + i * 40, width: 0, height: 20, rx: 5, fill: rows[i][2] }, g));
        labs.push(TX(g, 338, 335 + i * 40, rows[i][3], { "font-size": 14, "font-weight": 700, fill: rows[i][2] === C.grey ? C.sub : C.teal, opacity: 0 }));
      }
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "ELECTRA-Small GLUE dev" },
        { x: 480, c: C.grey, label: "BERT-Small GLUE dev" },
        { x: 780, c: C.orange, label: "train FLOPs (both)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2;
          for (i2 = 0; i2 < cells.length; i2++) cells[i2].setAttribute("opacity", clamp(e * 16 - i2, 0, 1));
          for (i2 = 0; i2 < verdicts.length; i2++) verdicts[i2].setAttribute("opacity", clamp(e * 3 - 1 - i2 * 0.12, 0, 1));
          note.setAttribute("opacity", clamp(e * 3 - 1.6, 0, 1));
          for (i2 = 0; i2 < 2; i2++) {
            var p = clamp(e * 3 - 1.6 - i2 * 0.4, 0, 1);
            bars[i2].setAttribute("width", rows[i2][1] * 520 * p);
            labs[i2].setAttribute("x", 338 + rows[i2][1] * 520 * p);
            labs[i2].setAttribute("opacity", p);
          }
          ctr.set(["79.9", "75.1", "1.4e18"]);
        }
      };
    });

  /* ============ scene 4 — joint loss, not a GAN ============ */
  step("Train both at once: minimize L_MLM + 50·L_Disc. It LOOKS like a GAN — but it isn't one.",
    "the generator is a plain MLM; adversarial training did no better: generator MLM accuracy 58% vs 65%",
    function (g) {
      var form = TX(g, 480, 140, "min  L_MLM  +  λ · L_Disc", { "font-size": 34, "font-weight": 800, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      var lam = TX(g, 480, 176, "λ = 50 — the discriminator loss is weighted 50×", { "font-size": 17, "text-anchor": "middle", fill: C.orange, opacity: 0 });
      TX(g, 120, 216, "L_MLM: generator predicts masked tokens", { "font-size": 15, fill: C.teal });
      TX(g, 520, 216, "L_Disc: cross-entropy on every position", { "font-size": 15, fill: C.blue });

      /* two model boxes, both fed by the same gradient step */
      S("rect", { x: 120, y: 234, width: 300, height: 56, rx: 9, fill: "#16231f", stroke: C.teal }, g);
      TX(g, 270, 268, "generator G (small MLM)", { "font-size": 16, "text-anchor": "middle", fill: C.teal, "font-weight": 700 });
      S("rect", { x: 520, y: 234, width: 300, height: 56, rx: 9, fill: "#141d2b", stroke: C.blue }, g);
      TX(g, 670, 268, "discriminator D — the one we keep", { "font-size": 14, "text-anchor": "middle", fill: C.blue, "font-weight": 700 });
      var share = TX(g, 470, 306, "both share token + positional embeddings", { "font-size": 14, "text-anchor": "middle", fill: C.dim, opacity: 0 });

      /* GAN-style ablation bars */
      TX(g, 120, 344, "generator MLM accuracy: adversarial vs maximum likelihood", { "font-size": 14, "font-weight": 700, fill: C.ink });
      var gbar = S("rect", { x: 120, y: 354, width: 0, height: 20, rx: 5, fill: C.red }, g);
      var gtx = TX(g, 304, 370, "58%", { "font-size": 14, "font-weight": 700, fill: C.ink, opacity: 0 });
      var rbar = S("rect", { x: 120, y: 384, width: 0, height: 20, rx: 5, fill: C.teal }, g);
      var rtx = TX(g, 326, 400, "65%  — maximum likelihood (what ELECTRA uses)", { "font-size": 14, "font-weight": 700, fill: C.ink, opacity: 0 });

      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "λ (discriminator weight)" },
        { x: 480, c: C.red, label: "adversarial G acc." },
        { x: 780, c: C.teal, label: "MLE G acc." }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          form.setAttribute("opacity", clamp(e * 3, 0, 1));
          lam.setAttribute("opacity", clamp(e * 3 - 0.4, 0, 1));
          share.setAttribute("opacity", clamp(e * 3 - 0.8, 0, 1));
          gbar.setAttribute("width", 300 * 0.58 * clamp(e * 3 - 1.4, 0, 1));
          rbar.setAttribute("width", 300 * 0.65 * clamp(e * 3 - 1.8, 0, 1));
          gtx.setAttribute("opacity", clamp(e * 3 - 1.6, 0, 1));
          rtx.setAttribute("opacity", clamp(e * 3 - 2, 0, 1));
          ctr.set(["50", "58%", "65%"]);
        }
      };
    });

  /* ============ scene 5 — throw away the generator ============ */
  step("After pre-training, DELETE the generator and fine-tune the discriminator like BERT.",
    "inference is a standard encoder — no generator at test time; ELECTRA-Base reaches 85.1 GLUE dev",
    function (g) {
      /* generator fading out */
      var gen = S("rect", { x: 90, y: 140, width: 260, height: 90, rx: 10, fill: "#16231f", stroke: C.teal, "stroke-width": 2 }, g);
      var genTx = TX(g, 220, 178, "generator G", { "font-size": 18, "font-weight": 700, "text-anchor": "middle", fill: C.teal });
      var genTx2 = TX(g, 220, 204, "only needed to make fakes", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
      var cross = TX(g, 220, 195, "✂ discarded", { "font-size": 22, "font-weight": 800, "text-anchor": "middle", fill: C.red, opacity: 0 });
      var crossLine = S("line", { x1: 100, y1: 185, x2: 100, y2: 185, stroke: C.red, "stroke-width": 3, opacity: 0 }, g);

      /* discriminator growing */
      var dis = S("rect", { x: 420, y: 130, width: 220, height: 110, rx: 12, fill: "#141d2b", stroke: C.blue, "stroke-width": 2 }, g);
      var disTx = TX(g, 530, 176, "discriminator D", { "font-size": 18, "font-weight": 700, "text-anchor": "middle", fill: C.blue });
      var disTx2 = TX(g, 530, 202, "the full encoder — kept", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
      var disTx3 = TX(g, 530, 224, "fine-tuned on each task", { "font-size": 13, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      var arrow = S("path", { d: "M354 185 L414 185", stroke: C.orange, "stroke-width": 2, fill: "none", opacity: 0 }, g);

      var stepsTx = TX(g, 90, 290, "1. pre-train G + D jointly (replaced token detection)", { "font-size": 16, fill: C.sub, opacity: 0 });
      var stepsTx2 = TX(g, 90, 320, "2. delete G    3. fine-tune D on GLUE / SQuAD — exactly like BERT", { "font-size": 16, fill: C.sub, opacity: 0 });
      var stepsTx3 = TX(g, 90, 350, "4. inference: plain encoder, no sampling, no generator", { "font-size": 16, fill: C.teal, opacity: 0 });

      var ctr = makeCounters(g, [
        { x: 180, c: C.red, label: "models at inference time" },
        { x: 480, c: C.blue, label: "fine-tuning style" },
        { x: 780, c: C.teal, label: "ELECTRA-Base GLUE dev" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          var fade = clamp(e * 3 - 1, 0, 1);
          gen.setAttribute("opacity", 1 - fade * 0.75);
          genTx.setAttribute("opacity", 1 - fade * 0.75);
          genTx2.setAttribute("opacity", 1 - fade * 0.75);
          cross.setAttribute("opacity", fade);
          crossLine.setAttribute("opacity", fade);
          crossLine.setAttribute("x2", 100 + 240 * fade);
          crossLine.setAttribute("y1", 185 - 25 * fade);
          crossLine.setAttribute("y2", 185 + 25 * fade);
          arrow.setAttribute("opacity", clamp(e * 3 - 0.6, 0, 1));
          disTx3.setAttribute("opacity", clamp(e * 3 - 1.2, 0, 1));
          stepsTx.setAttribute("opacity", clamp(e * 3 - 0.8, 0, 1));
          stepsTx2.setAttribute("opacity", clamp(e * 3 - 1.4, 0, 1));
          stepsTx3.setAttribute("opacity", clamp(e * 3 - 2, 0, 1));
          ctr.set(["1", "BERT-style", "85.1"]);
        }
      };
    });

  /* ============ scene 6 — headline results ============ */
  step("Same or less compute, better scores: GLUE test 89.4 and SQuAD 2.0 test F1 91.4.",
    "RoBERTa-500K needed 4.5× more pre-training FLOPs (3.2e21) for 88.9 dev; ELECTRA-400K hit 89.0 dev at 7.1e20",
    function (g) {
      TX(g, 40, 120, "grey = strongest published baseline · teal = ELECTRA (Tables 2–4)", { "font-size": 14, fill: C.dim });
      var groups = [
        ["GLUE dev @ 7.1e20 FLOPs", 87.2, 89.0, "BERT (ours)", "ELECTRA-400K"],
        ["GLUE test avg", 88.1, 89.4, "RoBERTa", "ELECTRA"],
        ["SQuAD 2.0 test F1", 90.9, 91.4, "ALBERT", "ELECTRA-1.75M"]
      ];
      var base = 348, bars = [], vals = [], names = [], i;
      for (i = 0; i < 3; i++) {
        var cx = 200 + i * 280;
        var h1 = (groups[i][1] - 80) * 11, h2 = (groups[i][2] - 80) * 11;
        bars.push(S("rect", { x: cx - 70, y: base, width: 60, height: 0, rx: 4, fill: C.grey }, g));
        bars.push(S("rect", { x: cx + 10, y: base, width: 60, height: 0, rx: 4, fill: C.teal }, g));
        vals.push(TX(g, cx - 40, base - h1 - 8, groups[i][1].toFixed(1), { "font-size": 15, "font-weight": 700, "text-anchor": "middle", fill: C.sub, opacity: 0 }));
        vals.push(TX(g, cx + 40, base - h2 - 8, groups[i][2].toFixed(1), { "font-size": 16, "font-weight": 800, "text-anchor": "middle", fill: C.teal, opacity: 0 }));
        TX(g, cx - 44, 372, groups[i][3], { "font-size": 12, "text-anchor": "middle", fill: C.dim });
        TX(g, cx + 44, 372, groups[i][4], { "font-size": 12, "text-anchor": "middle", fill: C.teal, "font-weight": 700 });
        TX(g, cx, 396, groups[i][0], { "font-size": 15, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
        names.push(h1); names.push(h2);
      }
      bars[0]._h = names[0]; bars[1]._h = names[1];
      bars[2]._h = names[2]; bars[3]._h = names[3];
      bars[4]._h = names[4]; bars[5]._h = names[5];

      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "GLUE test avg" },
        { x: 480, c: C.teal, label: "SQuAD 2.0 test F1" },
        { x: 780, c: C.orange, label: "400K FLOPs vs RoBERTa" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (i = 0; i < 6; i++) {
            var p = clamp(e * 4 - Math.floor(i / 2) * 0.6, 0, 1);
            bars[i].setAttribute("height", bars[i]._h * p);
            bars[i].setAttribute("y", base - bars[i]._h * p);
            vals[i].setAttribute("opacity", clamp(p * 2 - 0.7, 0, 1));
          }
          ctr.set(["89.4", "91.4", "1/4.5×"]);
        }
      };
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
    TX(svg, 40, 54, "How ELECTRA fakes tokens to train a better BERT", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "A small generator plants fake tokens; the big discriminator learns to spot them — 45× faster pre-training.", { "font-size": 17, fill: C.sub });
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