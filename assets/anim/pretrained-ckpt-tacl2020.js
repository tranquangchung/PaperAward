(function () {
  "use strict";
  const NS = "http://www.w3.org/2000/svg";
  function el(tag, attrs, parent) {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function TX(x, y, txt, attrs, parent) {
    const n = el("text", Object.assign({ x: x, y: y }, attrs), parent);
    n.textContent = txt;
    return n;
  }
  function clamp01(v) { return Math.max(0, Math.min(1, v)); }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function seg(t, a, b) { return ease(clamp01((t - a) / (b - a))); }
  const C = {
    bg: "#0e1420", panel: "#182234", panel2: "#1f2c44", ink: "#e8eefc", dim: "#93a3c0",
    line: "#33415e", blue: "#5aa2ff", green: "#4ade80", amber: "#fbbf24",
    red: "#f87171", violet: "#c084fc", teal: "#2dd4bf"
  };
  function fade(g, t, a, b) {
    const o = seg(t, a, b);
    g.setAttribute("opacity", o);
    return o;
  }
  function arrow(x1, y1, x2, y2, col, parent) {
    el("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2 }, parent);
    const ang = Math.atan2(y2 - y1, x2 - x1);
    el("line", { x1: x2, y1: y2, x2: x2 - 8 * Math.cos(ang - 0.45), y2: y2 - 8 * Math.sin(ang - 0.45), stroke: col, "stroke-width": 2 }, parent);
    el("line", { x1: x2, y1: y2, x2: x2 - 8 * Math.cos(ang + 0.45), y2: y2 - 8 * Math.sin(ang + 0.45), stroke: col, "stroke-width": 2 }, parent);
  }
  function banner(root, txt1, txt2, col, y) {
    const yy = y === undefined ? 400 : y;
    const g = el("g", { opacity: 0 }, root);
    el("rect", { x: 60, y: yy, width: 840, height: 56, rx: 8, fill: C.panel, stroke: col, "stroke-width": 1.5 }, g);
    TX(480, yy + 24, txt1, { fill: col, "font-size": 16, "font-weight": 800, "text-anchor": "middle" }, g);
    TX(480, yy + 44, txt2, { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, g);
    return g;
  }

  // scene 1: the open question - checkpoints vs a cold seq2seq skeleton
  function scene1(root) {
    const g = el("g", {}, root);
    const ckpts = [
      ["BERT", "understanding, masked LM", C.blue],
      ["GPT-2", "decoder-only language model", C.violet],
      ["RoBERTa", "optimized BERT recipe", C.teal]
    ];
    const tileGs = ckpts.map(function (c, i) {
      const tg = el("g", { opacity: 0 }, g);
      const y = 130 + i * 92;
      el("rect", { x: 70, y: y, width: 250, height: 74, rx: 8, fill: C.panel, stroke: c[2], "stroke-width": 1.5 }, tg);
      TX(90, y + 28, c[0], { fill: c[2], "font-size": 18, "font-weight": 800 }, tg);
      TX(90, y + 52, c[1], { fill: C.dim, "font-size": 12.5 }, tg);
      return tg;
    });
    const sk = el("g", { opacity: 0 }, g);
    el("rect", { x: 430, y: 150, width: 170, height: 200, rx: 10, fill: "none", stroke: C.dim, "stroke-width": 2, "stroke-dasharray": "7 5" }, sk);
    TX(515, 240, "seq2seq", { fill: C.ink, "font-size": 17, "font-weight": 700, "text-anchor": "middle" }, sk);
    TX(515, 264, "model", { fill: C.ink, "font-size": 17, "font-weight": 700, "text-anchor": "middle" }, sk);
    TX(515, 292, "221M params", { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, sk);
    TX(515, 312, "random init", { fill: C.red, "font-size": 13, "text-anchor": "middle" }, sk);
    const arrowG = el("g", { opacity: 0 }, g);
    arrow(330, 250, 420, 250, C.amber, arrowG);
    TX(375, 232, "warm-start", { fill: C.amber, "font-size": 13, "text-anchor": "middle" }, arrowG);
    const b = banner(g, "Which parts load which checkpoint - and does it even help?", "10 initialization variants x 6 tasks, one identical training recipe", C.amber, 396);
    return {
      update: function (t) {
        tileGs.forEach(function (tg, i) { fade(tg, t, 0.05 + i * 0.1, 0.2 + i * 0.1); });
        fade(sk, t, 0.35, 0.5);
        fade(arrowG, t, 0.5, 0.65);
        fade(b, t, 0.7, 0.85);
      }
    };
  }

  // scene 2: the BERT-parts encoder-decoder skeleton
  function scene2(root) {
    const g = el("g", {}, root);
    const enc = el("g", { opacity: 0 }, g);
    el("rect", { x: 120, y: 160, width: 220, height: 170, rx: 10, fill: C.panel, stroke: C.blue, "stroke-width": 2 }, enc);
    TX(230, 195, "ENCODER", { fill: C.blue, "font-size": 17, "font-weight": 800, "text-anchor": "middle" }, enc);
    TX(230, 220, "BERT layer code", { fill: C.ink, "font-size": 13.5, "text-anchor": "middle" }, enc);
    TX(230, 242, "GELU, learned positions", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, enc);
    TX(230, 268, "base 12L / 768 / 12H", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, enc);
    TX(230, 290, "large 24L / 1024 / 16H", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, enc);
    TX(230, 360, "input tokens", { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, enc);
    arrow(230, 345, 230, 336, C.dim, enc);
    const dec = el("g", { opacity: 0 }, g);
    el("rect", { x: 620, y: 160, width: 220, height: 170, rx: 10, fill: C.panel, stroke: C.violet, "stroke-width": 2 }, dec);
    TX(730, 195, "DECODER", { fill: C.violet, "font-size": 17, "font-weight": 800, "text-anchor": "middle" }, dec);
    TX(730, 220, "BERT layer code", { fill: C.ink, "font-size": 13.5, "text-anchor": "middle" }, dec);
    TX(730, 242, "+ masked left-context", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, dec);
    TX(730, 262, "self-attention", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, dec);
    TX(730, 290, "autoregressive generation", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, dec);
    TX(730, 360, "output tokens", { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, dec);
    arrow(730, 345, 730, 336, C.dim, dec);
    const mid = el("g", { opacity: 0 }, g);
    arrow(350, 245, 610, 245, C.amber, mid);
    TX(480, 225, "encoder-decoder attention", { fill: C.amber, "font-size": 14, "font-weight": 700, "text-anchor": "middle" }, mid);
    TX(480, 272, "26M params - ALWAYS random", { fill: C.red, "font-size": 13, "text-anchor": "middle" }, mid);
    const b = banner(g, "Built from the checkpoint's own layers, so weights load unchanged", "RoBERTa weights are renamed, split and transposed into TensorFlow BERT variables", C.green, 396);
    return {
      update: function (t) {
        fade(enc, t, 0.05, 0.25);
        fade(dec, t, 0.25, 0.45);
        fade(mid, t, 0.45, 0.65);
        fade(b, t, 0.7, 0.85);
      }
    };
  }

  // scene 3: the ten initialization variants
  function scene3(root) {
    const g = el("g", {}, root);
    const variants = [
      ["RND2RND", 0, 0, "221M"], ["BERT2RND", 1, 0, "221M"], ["RND2BERT", 0, 1, "221M"],
      ["BERT2BERT", 1, 1, "221M"], ["BERTSHARE", 2, 2, "136M shared"], ["ROBERTASHARE", 2, 2, "152M shared"],
      ["GPT", 0, 1, "125M dec only"], ["RND2GPT", 0, 1, "238M"], ["BERT2GPT", 1, 1, "260M"],
      ["ROBERTA2GPT", 1, 1, "276M"]
    ];
    const cells = variants.map(function (v, i) {
      const col = i % 5, row = Math.floor(i / 5);
      const x = 40 + col * 180, y = 116 + row * 138;
      const cg = el("g", { opacity: 0 }, g);
      TX(x + 82, y + 16, v[0], { fill: C.ink, "font-size": 13.5, "font-weight": 700, "text-anchor": "middle" }, cg);
      const eCol = v[1] === 1 ? C.blue : C.red, dCol = v[2] === 1 ? C.blue : C.red;
      el("rect", { x: x + 8, y: y + 26, width: 66, height: 46, rx: 6, fill: v[1] === 2 ? C.blue : C.panel2, stroke: eCol, "stroke-width": 1.5 }, cg);
      el("rect", { x: x + 88, y: y + 26, width: 66, height: 46, rx: 6, fill: v[2] === 2 ? C.blue : C.panel2, stroke: dCol, "stroke-width": 1.5 }, cg);
      TX(x + 41, y + 46, "ENC", { fill: C.ink, "font-size": 11.5, "text-anchor": "middle" }, cg);
      TX(x + 121, y + 46, "DEC", { fill: C.ink, "font-size": 11.5, "text-anchor": "middle" }, cg);
      TX(x + 41, y + 63, v[1] === 0 ? "rand" : v[1] === 2 ? "shared" : "BERT", { fill: C.dim, "font-size": 10, "text-anchor": "middle" }, cg);
      TX(x + 121, y + 63, v[2] === 0 ? "rand" : v[2] === 2 ? "shared" : v[0].indexOf("GPT") >= 0 ? "GPT-2" : "BERT", { fill: C.dim, "font-size": 10, "text-anchor": "middle" }, cg);
      TX(x + 82, y + 92, v[3], { fill: C.amber, "font-size": 11.5, "text-anchor": "middle" }, cg);
      return cg;
    });
    const leg = el("g", { opacity: 0 }, g);
    el("rect", { x: 250, y: 404, width: 14, height: 14, rx: 3, fill: C.blue }, leg);
    TX(272, 416, "from checkpoint", { fill: C.dim, "font-size": 12.5 }, leg);
    el("rect", { x: 420, y: 404, width: 14, height: 14, rx: 3, fill: C.panel2, stroke: C.red, "stroke-width": 1.5 }, leg);
    TX(442, 416, "random", { fill: C.dim, "font-size": 12.5 }, leg);
    TX(560, 416, "shared = one copy in both stacks", { fill: C.dim, "font-size": 12.5 }, leg);
    const b = banner(g, "Every combination is a hypothesis about where transfer lives", "Encoder blue almost always wins; the 26M cross-attention is never pre-trained", C.green, 430);
    return {
      update: function (t) {
        cells.forEach(function (cg, i) { fade(cg, t, 0.03 + i * 0.05, 0.13 + i * 0.05); });
        fade(leg, t, 0.6, 0.72);
        fade(b, t, 0.75, 0.9);
      }
    };
  }

  // scene 4: the vocabulary test - BERT2GPT fails, shared tokenizer works
  function scene4(root) {
    const g = el("g", {}, root);
    const bad = el("g", { opacity: 0 }, g);
    el("rect", { x: 70, y: 116, width: 390, height: 210, rx: 10, fill: C.panel, stroke: C.red, "stroke-width": 1.5 }, bad);
    TX(265, 146, "BERT2GPT: two vocabularies", { fill: C.red, "font-size": 16, "font-weight": 800, "text-anchor": "middle" }, bad);
    el("rect", { x: 95, y: 164, width: 150, height: 52, rx: 6, fill: C.panel2, stroke: C.blue, "stroke-width": 1.5 }, bad);
    TX(170, 186, "BERT WordPiece", { fill: C.ink, "font-size": 12, "text-anchor": "middle" }, bad);
    TX(170, 204, "~30k pieces", { fill: C.dim, "font-size": 11.5, "text-anchor": "middle" }, bad);
    el("rect", { x: 285, y: 164, width: 150, height: 52, rx: 6, fill: C.panel2, stroke: C.violet, "stroke-width": 1.5 }, bad);
    TX(360, 186, "GPT-2 SentencePiece", { fill: C.ink, "font-size": 12, "text-anchor": "middle" }, bad);
    TX(360, 204, "~50k pieces", { fill: C.dim, "font-size": 11.5, "text-anchor": "middle" }, bad);
    TX(265, 248, "En-De BLEU 23.2 vs 26.0 random-random", { fill: C.ink, "font-size": 13, "text-anchor": "middle" }, bad);
    TX(265, 272, "the model must learn BOTH vocabularies", { fill: C.dim, "font-size": 12.5, "text-anchor": "middle" }, bad);
    TX(265, 300, "but De-En works: 31.4 BLEU - output is English", { fill: C.green, "font-size": 12.5, "text-anchor": "middle" }, bad);
    const good = el("g", { opacity: 0 }, g);
    el("rect", { x: 500, y: 116, width: 390, height: 210, rx: 10, fill: C.panel, stroke: C.green, "stroke-width": 1.5 }, good);
    TX(695, 146, "ROBERTA + GPT-2: one vocabulary", { fill: C.green, "font-size": 16, "font-weight": 800, "text-anchor": "middle" }, good);
    el("rect", { x: 570, y: 164, width: 250, height: 52, rx: 6, fill: C.blue, stroke: C.green, "stroke-width": 1.5 }, good);
    TX(695, 186, "RoBERTa / GPT-2 tokenizer", { fill: "#0e1420", "font-size": 12, "font-weight": 700, "text-anchor": "middle" }, good);
    TX(695, 204, "compatible SentencePiece inventory", { fill: "#0e1420", "font-size": 11, "text-anchor": "middle" }, good);
    TX(695, 248, "ROBERTA2GPT: DiscoFuse SARI 89.9", { fill: C.ink, "font-size": 13, "text-anchor": "middle" }, good);
    TX(695, 272, "strong - the weights were never the problem", { fill: C.dim, "font-size": 12.5, "text-anchor": "middle" }, good);
    TX(695, 300, "yet ROBERTASHARE (89.7-90.3) still beats it", { fill: C.dim, "font-size": 12.5, "text-anchor": "middle" }, good);
    const b = banner(g, "The failure is vocabulary mismatch, not bad GPT-2 weights", "Hyperparameter sweeps moved GPT-2 setups by ~1 point at most: 88.8 vs 88.4, 88.1 vs 88.0", C.amber, 380);
    return {
      update: function (t) {
        fade(bad, t, 0.05, 0.3);
        fade(good, t, 0.35, 0.6);
        fade(b, t, 0.7, 0.85);
      }
    };
  }

  // scene 5: DiscoFuse data efficiency - bars for 100% / 10% / 1% of training data
  function scene5(root) {
    const g = el("g", {}, root);
    function scaleY(v) { return 400 - (v - 60) * (250 / 30); }
    const axis = el("g", { opacity: 0 }, g);
    el("line", { x1: 120, y1: 400, x2: 900, y2: 400, stroke: C.line, "stroke-width": 1.5 }, axis);
    [60, 70, 80, 90].forEach(function (v) {
      el("line", { x1: 114, y1: scaleY(v), x2: 900, y2: scaleY(v), stroke: C.line, "stroke-width": 0.5, "stroke-dasharray": "3 5" }, axis);
      TX(106, scaleY(v) + 4, String(v), { fill: C.dim, "font-size": 11.5, "text-anchor": "end" }, axis);
    });
    TX(480, 116, "DiscoFuse SARI vs training-data fraction", { fill: C.ink, "font-size": 15, "font-weight": 700, "text-anchor": "middle" }, axis);
    const groups = [
      ["100% data", 86.9, 89.7, 220], ["10% data", 81.5, 86.9, 480], ["1% data", 69.3, 81.2, 740]
    ];
    const barGs = groups.map(function (gr, gi) {
      const gg = el("g", { opacity: 0 }, g);
      const x = gr[3];
      const h1 = 400 - scaleY(gr[1]), h2 = 400 - scaleY(gr[2]);
      el("rect", { x: x - 62, y: scaleY(gr[1]), width: 56, height: h1, rx: 4, fill: C.red, opacity: 0.85 }, gg);
      el("rect", { x: x + 6, y: scaleY(gr[2]), width: 56, height: h2, rx: 4, fill: C.blue, opacity: 0.9 }, gg);
      TX(x - 34, scaleY(gr[1]) - 8, gr[1].toFixed(1), { fill: C.red, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, gg);
      TX(x + 34, scaleY(gr[2]) - 8, gr[2].toFixed(1), { fill: C.blue, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, gg);
      TX(x, 422, gr[0], { fill: C.dim, "font-size": 12.5, "text-anchor": "middle" }, gg);
      return gg;
    });
    const b = banner(g, "10% of data with a pre-trained encoder ties the full-data random baseline", "Red = RND2RND random; blue = ROBERTASHARE; prior state of the art was 84.5 at full data", C.amber, 436);
    return {
      update: function (t) {
        fade(axis, t, 0.02, 0.15);
        barGs.forEach(function (gg, i) { fade(gg, t, 0.15 + i * 0.12, 0.3 + i * 0.12); });
        fade(b, t, 0.6, 0.78);
      }
    };
  }

  // scene 6: headline results - WMT14 BLEU and BBC XSum ROUGE-L
  function scene6(root) {
    const g = el("g", {}, root);
    function mkPanel(x, titleTxt, rows, unit, col, hi) {
      const pg = el("g", { opacity: 0 }, g);
      el("rect", { x: x, y: 112, width: 400, height: 268, rx: 10, fill: C.panel, stroke: C.line, "stroke-width": 1 }, pg);
      TX(x + 200, 140, titleTxt, { fill: C.ink, "font-size": 15, "font-weight": 800, "text-anchor": "middle" }, pg);
      const maxV = Math.max.apply(null, rows.map(function (r) { return r[1]; })) * 1.12;
      const baseY = 356, spanH = 180;
      rows.forEach(function (r, i) {
        const y = baseY - (i + 1) * 46;
        const w = (r[1] / maxV) * 210;
        TX(x + 14, y + 14, r[0], { fill: C.dim, "font-size": 11.5 }, pg);
        el("rect", { x: x + 14, y: y + 20, width: 210, height: 6, rx: 3, fill: C.panel2 }, pg);
        el("rect", { x: x + 14, y: y + 20, width: w, height: 6, rx: 3, fill: i === rows.length - 1 ? col : C.blue, opacity: 0.9 }, pg);
        TX(x + 234, y + 27, r[1].toFixed(2).replace(/0$/, ""), { fill: i === hi ? col : C.ink, "font-size": 12.5, "font-weight": 700 }, pg);
      });
      TX(x + 200, baseY + 22, unit, { fill: C.dim, "font-size": 11.5, "text-anchor": "middle" }, pg);
      return pg;
    }
    const p1 = mkPanel(50, "WMT14 En-De, newstest2014", [["RND2RND", 26.0], ["BERT2RND", 30.1], ["Custom 24L BERT", 31.7]], "uncased BLEU-4 (back-translation reference: 35.0)", C.amber, 2);
    const p2 = mkPanel(510, "BBC XSum abstractive summarization", [["RND2RND", 24.24], ["ROBERTASHARE base", 32.37], ["ROBERTASHARE large", 33.9]], "ROUGE-L (new state of the art)", C.green, 2);
    const b = banner(g, "Public checkpoints alone reach state-of-the-art territory", "WMT14: 30.1 BLEU from BERT2RND; BBC XSum: 33.90 ROUGE-L beats every published system", C.green, 404);
    return {
      update: function (t) {
        fade(p1, t, 0.05, 0.3);
        fade(p2, t, 0.3, 0.55);
        fade(b, t, 0.65, 0.82);
      }
    };
  }

  // scene 7: human evaluation - Best-Worst quality with the repetition caveat
  function scene7(root) {
    const g = el("g", {}, root);
    TX(480, 116, "Human quality on 40 XSum documents (Best-Worst Scaling)", { fill: C.ink, "font-size": 15, "font-weight": 700, "text-anchor": "middle" }, g);
    const zeroX = 380, scale = 900;
    el("line", { x1: zeroX, y1: 132, x2: zeroX, y2: 412, stroke: C.line, "stroke-width": 1.5 }, g);
    TX(zeroX, 428, "0", { fill: C.dim, "font-size": 11.5, "text-anchor": "middle" }, g);
    const rows = [
      ["GOLD (human)", 0.347, C.amber],
      ["ROBERTASHARE", 0.153, C.green],
      ["BERTSHARE", -0.097, C.blue],
      ["RND2RND", -0.103, C.blue],
      ["RND2GPT", -0.303, C.red]
    ];
    const rowGs = rows.map(function (r, i) {
      const rg = el("g", { opacity: 0 }, g);
      const y = 146 + i * 56;
      TX(zeroX - 260, y + 22, r[0], { fill: C.ink, "font-size": 13, "font-weight": 700 }, rg);
      const w = Math.abs(r[1]) * scale;
      const x = r[1] >= 0 ? zeroX : zeroX - w;
      el("rect", { x: x, y: y + 6, width: w, height: 26, rx: 4, fill: r[2], opacity: 0.88 }, rg);
      const lab = (r[1] > 0 ? "+" : "") + r[1].toFixed(3);
      if (r[1] >= 0 && zeroX + w + 60 > 695) {
        TX(zeroX + w - 8, y + 24, lab, { fill: "#0e1420", "font-size": 12.5, "font-weight": 700, "text-anchor": "end" }, rg);
      } else {
        TX(r[1] >= 0 ? zeroX + w + 10 : zeroX - w - 10, y + 24, lab, { fill: r[2], "font-size": 12.5, "font-weight": 700, "text-anchor": r[1] >= 0 ? "start" : "end" }, rg);
      }
      return rg;
    });
    const note = el("g", { opacity: 0 }, g);
    TX(700, 160, "The caveat: repetition", { fill: C.amber, "font-size": 13.5, "font-weight": 800 }, note);
    TX(700, 182, "GOLD repeats in 4.66% of", { fill: C.dim, "font-size": 12 }, note);
    TX(700, 200, "documents; models repeat", { fill: C.dim, "font-size": 12 }, note);
    TX(700, 218, "16-30% (Figure 1 orange).", { fill: C.dim, "font-size": 12 }, note);
    TX(700, 244, "ANOVA + Tukey HSD,", { fill: C.dim, "font-size": 12 }, note);
    TX(700, 262, "p < 0.01: ROBERTASHARE", { fill: C.dim, "font-size": 12 }, note);
    TX(700, 280, "> all other systems,", { fill: C.dim, "font-size": 12 }, note);
    TX(700, 298, "< GOLD.", { fill: C.dim, "font-size": 12 }, note);
    const b = banner(g, "Encoder pre-training wins automatically - humans still write the best summaries", "RoBERTASHARE is the strongest generator tested; abstractive repetition remains unsolved", C.green, 436);
    return {
      update: function (t) {
        rowGs.forEach(function (rg, i) { fade(rg, t, 0.08 + i * 0.1, 0.22 + i * 0.1); });
        fade(note, t, 0.6, 0.75);
        fade(b, t, 0.78, 0.92);
      }
    };
  }

  const STEPS = [
    {
      build: scene1,
      title: "One question: how to warm-start generation?",
      subtitle: "BERT, GPT-2 and RoBERTa checkpoints were built for understanding or LM - not for encoder-decoder generation",
      footer: "The study: 10 initialization variants, 6 tasks, 300+ experiments, thousands of TPU v3 hours",
      caption: "By 2019, huge public checkpoints existed, but nobody knew which parts of a seq2seq model to load from which checkpoint. This paper answers that with a controlled comparison: ten initialization variants under one identical recipe across fusion, splitting, translation and summarization."
    },
    {
      build: scene2,
      title: "A seq2seq model built from BERT's own layers",
      subtitle: "The encoder is BERT's layer code; the decoder adds masked left-context attention; cross-attention is always random",
      footer: "Base: 12 layers, hidden 768, 12 heads - large: 24 layers, hidden 1,024, 16 heads",
      caption: "Reusing the checkpoint's layer implementations (GELU, learned positions) means weights load unchanged. The decoder's only structural change is left-context masking; the 26M-parameter encoder-decoder attention block is randomly initialized in every variant, since no checkpoint contains it."
    },
    {
      build: scene3,
      title: "Ten variants: who loads what, and how big?",
      subtitle: "From RND2RND (221M, all random) to ROBERTA2GPT (276M); shared-weight setups shrink to 136M-152M",
      footer: "Blue = from checkpoint, red = random; BERTSHARE and ROBERTASHARE share one copy across both stacks",
      caption: "Table 1 is the experiment design: each variant answers where transfer lives. BERT2RND and RND2BERT test encoder-only and decoder-only initialization; BERT2BERT and the shared setups test full and tied initialization; the GPT-2 family tests decoder-only checkpoints, which need vocabulary compatibility to work at all."
    },
    {
      build: scene4,
      title: "The vocabulary test: why BERT2GPT collapses",
      subtitle: "BERT WordPiece (~30k) plus GPT-2 SentencePiece (~50k) means two vocabularies to learn - En-De BLEU drops to 23.2",
      footer: "De-En works (31.4) because an English output vocabulary is needed anyway; RoBERTa shares GPT-2's tokenizer",
      caption: "The diagnosis is precise: GPT-2 checkpoints were never the problem - hyperparameter sweeps moved results by about one point. Mixing BERT and GPT-2 fails because the model must learn both vocabularies; when only one is needed (De-En) or shared (RoBERTa+GPT-2), the same weights work well."
    },
    {
      build: scene5,
      title: "Pre-training substitutes for data",
      subtitle: "DiscoFuse SARI at 100%, 10% and 1% of training data: ROBERTASHARE vs the random-initialized baseline",
      footer: "Red = RND2RND random baseline; blue = ROBERTASHARE; prior state of the art was 84.5 at full data",
      caption: "With 10% of the 4.5M DiscoFuse examples, the pre-trained encoder setup scores 86.9 SARI - exactly matching the fully random model trained on all the data, and well past the 84.5 prior state of the art. At 1% data the advantage grows to 11.9 points."
    },
    {
      build: scene6,
      title: "Headline: state of the art from public checkpoints",
      subtitle: "WMT14 En-De BLEU-4 climbs 26.0 to 31.7 with a custom-vocabulary 24-layer BERT; BBC XSum ROUGE-L jumps to 33.90",
      footer: "Encoder-init setups add +6.85 ROUGE-L on BBC, +3.53 on CNN/DailyMail, +1.02 on one-sentence Gigaword",
      caption: "The payoff: BERT2RND reaches 30.1 BLEU on newstest2014 with public multilingual BERT, a custom En+De Wikipedia BERT with native 32k vocabulary pushes to 30.6-31.7, and large ROBERTASHARE sets a new state of the art on BBC extreme summarization at 41.45/18.79/33.90 ROUGE."
    },
    {
      build: scene7,
      title: "And yet humans still write the best summaries",
      subtitle: "Best-Worst Scaling ranks ROBERTASHARE (0.153) above all model systems but below GOLD (0.347)",
      footer: "Models repeat content in 16-30% of documents vs 4.66% for humans - Figure 1 shows the orange errors",
      caption: "The qualitative check keeps the win in perspective: ROBERTASHARE is clearly the best generator (ANOVA, Tukey HSD, p < 0.01) but still hallucinates names, dates and repeated phrases that the human reference summaries avoid."
    }
  ];

  function mount(host) {
    if (host._pwaDestroy) host._pwaDestroy();
    const W = 960, H = 540;
    const svg = el("svg", { viewBox: "0 0 " + W + " " + H, width: "100%", preserveAspectRatio: "xMidYMid meet" });
    svg.style.display = "block";
    svg.style.background = C.bg;
    svg.style.borderRadius = "12px";
    host.appendChild(svg);
    el("rect", { x: 0, y: 0, width: W, height: H, fill: C.bg }, svg);
    const titleTx = TX(40, 54, "", { fill: C.ink, "font-size": 24, "font-weight": 800 }, svg);
    const subTx = TX(40, 84, "", { fill: C.dim, "font-size": 15 }, svg);
    const sceneRoot = el("g", {}, svg);
    el("line", { x1: 40, y1: 496, x2: W - 40, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    const footTx = TX(40, 522, "", { fill: C.dim, "font-size": 15 }, svg);
    const scenes = STEPS.map(function (s) {
      const g = el("g", { display: "none" }, sceneRoot);
      const api = s.build(g);
      return { g: g, api: api, step: s };
    });
    let cur = -1, playing = true, t0 = null, raf = null;
    const DUR = 2600, HOLD = 500;
    function show(i) {
      if (i === cur) return;
      if (cur >= 0) scenes[cur].g.setAttribute("display", "none");
      cur = i;
      scenes[cur].g.setAttribute("display", null);
      scenes[cur].api.update(0);
      titleTx.textContent = scenes[cur].step.title;
      subTx.textContent = scenes[cur].step.subtitle;
      footTx.textContent = scenes[cur].step.footer;
      t0 = null;
    }
    function frame(ts) {
      if (t0 === null) t0 = ts;
      const el0 = ts - t0;
      const total = DUR + HOLD;
      const t = playing ? Math.min(el0 / DUR, 1) : 1;
      scenes[cur].api.update(t);
      if (el0 >= total && playing) { show((cur + 1) % STEPS.length); }
      raf = requestAnimationFrame(frame);
    }
    function startLoop() { if (raf === null) raf = requestAnimationFrame(frame); }
    function stopLoop() { if (raf !== null) { cancelAnimationFrame(raf); raf = null; } }
    const ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    ctl.style.cssText = "display:flex;gap:8px;align-items:center;margin-top:10px;flex-wrap:wrap;";
    const prevB = document.createElement("button");
    prevB.className = "pwa-nav"; prevB.textContent = "◀ Prev";
    const playB = document.createElement("button");
    playB.className = "pwa-play"; playB.textContent = "Pause";
    const nextB = document.createElement("button");
    nextB.className = "pwa-nav"; nextB.textContent = "Next ▶";
    const ind = document.createElement("span");
    ind.className = "pwa-ind";
    ind.style.cssText = "color:#93a3c0;font-size:13px;margin-left:4px;";
    ctl.appendChild(prevB); ctl.appendChild(playB); ctl.appendChild(nextB); ctl.appendChild(ind);
    host.appendChild(ctl);
    const cap = document.createElement("div");
    cap.className = "pwa-cap";
    cap.style.cssText = "color:#93a3c0;font-size:14px;margin-top:8px;line-height:1.5;";
    host.appendChild(cap);
    function setCaption() {
      cap.textContent = scenes[cur].step.caption;
      ind.textContent = "step " + (cur + 1) + " / " + STEPS.length;
    }
    prevB.addEventListener("click", function () { show((cur - 1 + STEPS.length) % STEPS.length); setCaption(); });
    nextB.addEventListener("click", function () { show((cur + 1) % STEPS.length); setCaption(); });
    playB.addEventListener("click", function () {
      playing = !playing;
      playB.textContent = playing ? "Pause" : "Play";
      t0 = null;
    });
    show(0);
    setCaption();
    const q = new URLSearchParams(location.search);
    const stepParam = parseInt(q.get("step"), 10);
    if (!isNaN(stepParam) && stepParam >= 1 && stepParam <= STEPS.length) {
      playing = false;
      playB.textContent = "Play";
      show(stepParam - 1);
      scenes[cur].api.update(1);
      setCaption();
    } else if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      playing = false;
      playB.textContent = "Play";
      scenes[cur].api.update(1);
    }
    startLoop();
    host._pwaDestroy = function () {
      stopLoop();
      if (svg.parentNode) svg.parentNode.removeChild(svg);
      if (ctl.parentNode) ctl.parentNode.removeChild(ctl);
      if (cap.parentNode) cap.parentNode.removeChild(cap);
      host._pwaDestroy = null;
    };
  }
  window.PaperAnim = { mount: mount };
})();
