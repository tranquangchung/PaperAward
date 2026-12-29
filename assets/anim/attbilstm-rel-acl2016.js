(function () {
  "use strict";
  const NS = "http://www.w3.org/2000/svg";
  function el(tag, attrs, parent) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function TX(x, y, txt, attrs, parent) {
    const t = el("text", Object.assign({ x: x, y: y }, attrs || {}), parent);
    t.textContent = txt;
    return t;
  }
  function clamp01(v) { return Math.max(0, Math.min(1, v)); }
  function ease(t) { t = clamp01(t); return t * t * (3 - 2 * t); }
  function seg(t, a, b) { return ease((t - a) / (b - a)); }
  const C = {
    bg: "#0e1420", panel: "#182234", panel2: "#1f2c44",
    ink: "#e8eefc", dim: "#93a3c0", line: "#33415e",
    blue: "#5aa2ff", green: "#4ade80", amber: "#fbbf24",
    red: "#f87171", violet: "#c084fc", teal: "#2dd4bf"
  };

  // scene 1: the task - label the relation between two marked mentions
  function scene1(root) {
    const g = el("g", {}, root);
    TX(480, 126, "Which relation links the two marked phrases?", { fill: C.ink, "font-size": 19, "font-weight": 700, "text-anchor": "middle" }, g);
    const toks = [["⟨e1⟩", 0], ["Flowers", 0], ["⟨/e1⟩", 0], ["are", 1], ["carried", 1], ["into", 1], ["the", 1], ["⟨e2⟩", 2], ["chapel", 2], ["⟨/e2⟩", 2]];
    const chipEls = [];
    let cx = 70;
    toks.forEach(function (tk, i) {
      const cg = el("g", { opacity: 0 }, g);
      const w = tk[0].length * 8 + 16;
      const col = tk[1] === 0 ? C.violet : tk[1] === 2 ? C.teal : C.dim;
      el("rect", { x: cx, y: 156, width: w, height: 30, rx: 8, fill: C.panel, stroke: tk[1] === 1 ? C.line : col }, cg);
      TX(cx + w / 2, 176, tk[0], { fill: tk[1] === 1 ? C.ink : col, "font-size": 13, "text-anchor": "middle", "font-weight": tk[1] === 1 ? 400 : 700 }, cg);
      chipEls.push(cg);
      cx += w + 6;
    });
    TX(480, 210, "entity 1 (violet) · entity 2 (teal) · plain words gray · relation label?", { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, g);
    const lp = el("g", { opacity: 0 }, g);
    el("rect", { x: 60, y: 236, width: 400, height: 140, rx: 10, fill: C.panel2, stroke: C.line }, lp);
    TX(80, 264, "the old recipe (before this paper)", { fill: C.dim, "font-size": 13, "font-weight": 700 }, lp);
    TX(80, 290, "POS tags · NER tags · WordNet senses", { fill: C.ink, "font-size": 14 }, lp);
    TX(80, 314, "parse trees · dependency features", { fill: C.ink, "font-size": 14 }, lp);
    TX(80, 338, "plus large word vectors (up to 300-dim)", { fill: C.ink, "font-size": 14 }, lp);
    TX(80, 362, "best systems: 82.2 - 84.3 macro-F1, with features", { fill: C.amber, "font-size": 13 }, lp);
    const rp = el("g", { opacity: 0 }, g);
    el("rect", { x: 500, y: 236, width: 400, height: 140, rx: 10, fill: C.panel2, stroke: C.line }, rp);
    TX(520, 264, "this paper's question", { fill: C.dim, "font-size": 13, "font-weight": 700 }, rp);
    TX(520, 290, "word vectors only (50 or 100-dim)", { fill: C.green, "font-size": 14, "font-weight": 700 }, rp);
    TX(520, 314, "plus 4 position-indicator tokens", { fill: C.ink, "font-size": 14 }, rp);
    TX(520, 338, "attention learns which cues matter", { fill: C.ink, "font-size": 14 }, rp);
    TX(520, 362, "no parse trees · no lexicons · no syntax", { fill: C.teal, "font-size": 13 }, rp);
    const st = el("g", { opacity: 0 }, g);
    el("rect", { x: 60, y: 396, width: 840, height: 82, rx: 10, fill: C.panel, stroke: C.line }, st);
    TX(80, 424, "SemEval-2010 Task 8: 9 relations × 2 directions + Other = 19 classes", { fill: C.ink, "font-size": 14, "font-weight": 700 }, st);
    TX(80, 450, "10,717 examples · 8,000 train / 2,717 test · macro-averaged F1, direction-aware", { fill: C.dim, "font-size": 13 }, st);
    return {
      update: function (t) {
        chipEls.forEach(function (c, i) { c.setAttribute("opacity", seg(t, 0.02 + i * 0.045, 0.12 + i * 0.045)); });
        lp.setAttribute("opacity", seg(t, 0.45, 0.6));
        rp.setAttribute("opacity", seg(t, 0.55, 0.7));
        st.setAttribute("opacity", seg(t, 0.78, 0.92));
      }
    };
  }

  // scene 2: five stacked components
  function scene2(root) {
    const g = el("g", {}, root);
    TX(480, 126, "Five components, no syntax in sight", { fill: C.ink, "font-size": 19, "font-weight": 700, "text-anchor": "middle" }, g);
    const boxes = [
      ["Input", "tokens x_i", "⟨e1⟩ Flowers …", C.dim],
      ["Embedding", "e = W^wrd v", "init: pretrained WV", C.blue],
      ["BLSTM", "h = [→h ⊕ ←h]", "peephole, both dirs", C.violet],
      ["Attention", "α = softmax(wᵀM)", "r = H αᵀ", C.amber],
      ["Output", "ŷ = argmax p", "19 relations", C.green]
    ];
    const bx = [];
    boxes.forEach(function (b, i) {
      const bg = el("g", { opacity: 0 }, g);
      const x = 30 + i * 190;
      el("rect", { x: x, y: 170, width: 140, height: 96, rx: 10, fill: C.panel2, stroke: b[3], "stroke-width": 1.6 }, bg);
      TX(x + 70, 196, b[0], { fill: b[3], "font-size": 15, "font-weight": 800, "text-anchor": "middle" }, bg);
      TX(x + 70, 222, b[1], { fill: C.ink, "font-size": 13, "text-anchor": "middle" }, bg);
      TX(x + 70, 244, b[2], { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, bg);
      bx.push(bg);
      if (i < 4) {
        const ar = el("g", { opacity: 0 }, g);
        el("line", { x1: x + 144, y1: 218, x2: x + 184, y2: 218, stroke: C.line, "stroke-width": 2 }, ar);
        el("path", { d: "M " + (x + 184) + " 218 l -8 -5 l 0 10 z", fill: C.line }, ar);
        bx.push(ar);
      }
    });
    const eq = el("g", { opacity: 0 }, g);
    el("rect", { x: 60, y: 300, width: 840, height: 76, rx: 10, fill: C.panel, stroke: C.line }, eq);
    TX(480, 330, "e_i = W^wrd v_i  ·  h_i = [→h_i ⊕ ←h_i]  ·  α = softmax(wᵀ tanh(H))  ·  h* = tanh(H αᵀ)", { fill: C.ink, "font-size": 15, "text-anchor": "middle" }, eq);
    TX(480, 356, "Eq. 1 · Eq. 8 · Eq. 9-10 · Eq. 11-12: the whole model in four lines", { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, eq);
    const note = el("g", { opacity: 0 }, g);
    TX(480, 412, "position indicators are the only task-specific input", { fill: C.teal, "font-size": 14, "font-weight": 700, "text-anchor": "middle" }, note);
    TX(480, 436, "everything else is learned: embeddings, gates, attention, classifier", { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, note);
    return {
      update: function (t) {
        bx.forEach(function (b, i) { b.setAttribute("opacity", seg(t, 0.05 + i * 0.09, 0.14 + i * 0.09)); });
        eq.setAttribute("opacity", seg(t, 0.62, 0.78));
        note.setAttribute("opacity", seg(t, 0.82, 0.95));
      }
    };
  }
  // scene 3: forward and backward passes fused per position
  function scene3(root) {
    const g = el("g", {}, root);
    TX(480, 126, "Two gated passes, fused word by word", { fill: C.ink, "font-size": 19, "font-weight": 700, "text-anchor": "middle" }, g);
    const toks = ["⟨e1⟩", "Flowers", "⟨/e1⟩", "are", "carried", "into", "the", "⟨e2⟩", "chapel", "⟨/e2⟩"];
    const chipX = [];
    let cx = 70;
    toks.forEach(function (tk) {
      const w = tk.length * 8 + 16;
      el("rect", { x: cx, y: 168, width: w, height: 30, rx: 8, fill: C.panel, stroke: C.line }, g);
      TX(cx + w / 2, 188, tk, { fill: C.ink, "font-size": 12, "text-anchor": "middle" }, g);
      chipX.push(cx + w / 2);
      cx += w + 6;
    });
    const fwd = [], bwd = [];
    for (let i = 0; i < chipX.length - 1; i++) {
      fwd.push(el("line", { x1: chipX[i] + 14, y1: 150, x2: chipX[i + 1] - 14, y2: 150, stroke: C.blue, "stroke-width": 2, opacity: 0 }, g));
      bwd.push(el("line", { x1: chipX[i + 1] - 14, y1: 216, x2: chipX[i] + 14, y2: 216, stroke: C.teal, "stroke-width": 2, "stroke-dasharray": "5 4", opacity: 0 }, g));
    }
    TX(480, 140, "forward pass · left to right (solid blue)", { fill: C.blue, "font-size": 12, "text-anchor": "middle" }, g);
    TX(480, 236, "backward pass · right to left (dashed teal)", { fill: C.teal, "font-size": 12, "text-anchor": "middle" }, g);
    const fus = [];
    [200, 480, 760].forEach(function (x, i) {
      const fg = el("g", { opacity: 0 }, g);
      el("circle", { cx: x, cy: 300, r: 24, fill: C.panel2, stroke: C.violet, "stroke-width": 2 }, fg);
      TX(x, 296, "h", { fill: C.violet, "font-size": 16, "font-weight": 800, "text-anchor": "middle" }, fg);
      TX(x, 312, "i", { fill: C.violet, "font-size": 10, "text-anchor": "middle" }, fg);
      el("line", { x1: x - 40, y1: 262, x2: x - 8, y2: 280, stroke: C.blue, "stroke-width": 1.6 }, fg);
      el("line", { x1: x + 40, y1: 262, x2: x + 8, y2: 280, stroke: C.teal, "stroke-width": 1.6, "stroke-dasharray": "4 3" }, fg);
      TX(x, 344, "→h ⊕ ←h", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, fg);
      fus.push(fg);
    });
    TX(480, 268, "", { fill: C.dim, "font-size": 12 }, g);
    const band = el("g", { opacity: 0 }, g);
    el("rect", { x: 60, y: 380, width: 840, height: 76, rx: 10, fill: C.panel, stroke: C.line }, band);
    TX(480, 410, "h_i = [ →h_i ⊕ ←h_i ]   (Eq. 8)", { fill: C.ink, "font-size": 16, "font-weight": 700, "text-anchor": "middle" }, band);
    TX(480, 436, "every position now carries left and right context at once", { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, band);
    return {
      update: function (t) {
        fwd.forEach(function (l, i) { l.setAttribute("opacity", seg(t, 0.05 + i * 0.05, 0.13 + i * 0.05)); });
        bwd.forEach(function (l, i) { l.setAttribute("opacity", seg(t, 0.3 + (fwd.length - 1 - i) * 0.05, 0.38 + (fwd.length - 1 - i) * 0.05)); });
        fus.forEach(function (f, i) { f.setAttribute("opacity", seg(t, 0.62 + i * 0.08, 0.74 + i * 0.08)); });
        band.setAttribute("opacity", seg(t, 0.85, 0.97));
      }
    };
  }

  // scene 4: attention pooling picks the cue words
  function scene4(root) {
    const g = el("g", {}, root);
    TX(480, 122, "Attention: sum the words that reveal the relation", { fill: C.ink, "font-size": 19, "font-weight": 700, "text-anchor": "middle" }, g);
    const toks = ["⟨e1⟩", "Flowers", "⟨/e1⟩", "are", "carried", "into", "the", "⟨e2⟩", "chapel", "⟨/e2⟩"];
    const W = [0.06, 0.08, 0.05, 0.04, 0.34, 0.28, 0.02, 0.05, 0.06, 0.02];
    let cx = 70;
    const bars = [], wtx = [];
    toks.forEach(function (tk, i) {
      const w = tk.length * 8 + 16;
      const x = cx + w / 2;
      el("rect", { x: cx, y: 316, width: w, height: 28, rx: 7, fill: C.panel, stroke: C.line }, g);
      TX(x, 335, tk, { fill: C.ink, "font-size": 11, "text-anchor": "middle" }, g);
      const hgt = W[i] * 380;
      const bar = el("rect", { x: x - 13, y: 300, width: 26, height: 0, rx: 4, fill: W[i] > 0.2 ? C.green : C.panel2, stroke: W[i] > 0.2 ? C.green : C.line }, g);
      bars.push([bar, hgt]);
      const wt = TX(x, 300 - hgt - 6, W[i].toFixed(2), { fill: W[i] > 0.2 ? C.green : C.dim, "font-size": 10, "text-anchor": "middle", opacity: 0 }, g);
      wtx.push(wt);
      cx += w + 6;
    });
    TX(480, 146, "learned weight α_i per word (schematic · the paper does not print α values)", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, g);
    const pool = el("g", { opacity: 0 }, g);
    el("line", { x1: 480, y1: 352, x2: 480, y2: 386, stroke: C.amber, "stroke-width": 2 }, pool);
    el("path", { d: "M 480 392 l -5 -8 l 10 0 z", fill: C.amber }, pool);
    el("circle", { cx: 480, cy: 420, r: 26, fill: C.panel2, stroke: C.amber, "stroke-width": 2 }, pool);
    TX(480, 426, "h*", { fill: C.amber, "font-size": 17, "font-weight": 800, "text-anchor": "middle" }, pool);
    TX(60, 420, "r = H αᵀ,  h* = tanh(r)   (Eq. 11-12)", { fill: C.ink, "font-size": 14 }, pool);
    const out = el("g", { opacity: 0 }, g);
    el("line", { x1: 508, y1: 420, x2: 596, y2: 420, stroke: C.green, "stroke-width": 2 }, out);
    el("path", { d: "M 602 420 l -8 -5 l 0 10 z", fill: C.green }, out);
    el("rect", { x: 606, y: 400, width: 200, height: 40, rx: 9, fill: "#12291c", stroke: C.green, "stroke-width": 1.6 }, out);
    TX(706, 425, "Entity-Destination", { fill: C.green, "font-size": 15, "font-weight": 800, "text-anchor": "middle" }, out);
    TX(706, 380, "softmax over 19 classes (Eq. 13)", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, out);
    return {
      update: function (t) {
        bars.forEach(function (b, i) {
          const p = seg(t, 0.05 + i * 0.05, 0.2 + i * 0.05);
          b[0].setAttribute("height", b[1] * p);
          b[0].setAttribute("y", 300 - b[1] * p);
          wtx[i].setAttribute("opacity", seg(t, 0.2 + i * 0.05, 0.3 + i * 0.05));
        });
        pool.setAttribute("opacity", seg(t, 0.68, 0.82));
        out.setAttribute("opacity", seg(t, 0.85, 0.97));
      }
    };
  }
  // scene 5: the training recipe
  function scene5(root) {
    const g = el("g", {}, root);
    TX(480, 126, "A small model, heavily regularized", { fill: C.ink, "font-size": 19, "font-weight": 700, "text-anchor": "middle" }, g);
    const b1 = el("g", { opacity: 0 }, g);
    el("rect", { x: 60, y: 150, width: 270, height: 150, rx: 10, fill: C.panel2, stroke: C.line }, b1);
    TX(80, 178, "dropout, three rates", { fill: C.dim, "font-size": 13, "font-weight": 700 }, b1);
    TX(80, 204, "embedding layer  0.3", { fill: C.ink, "font-size": 14 }, b1);
    TX(80, 228, "LSTM layer  0.3", { fill: C.ink, "font-size": 14 }, b1);
    TX(80, 252, "penultimate layer  0.5", { fill: C.ink, "font-size": 14 }, b1);
    const dots = [];
    for (let i = 0; i < 24; i++) {
      const dead = (i * 7) % 24 < 7;
      dots.push(el("circle", { cx: 200 + (i % 8) * 15, cy: 272 + Math.floor(i / 8) * 12, r: 4, fill: dead ? C.red : C.blue, opacity: dead ? 0.25 : 0.8 }, b1));
    }
    const b2 = el("g", { opacity: 0 }, g);
    el("rect", { x: 350, y: 150, width: 270, height: 150, rx: 10, fill: C.panel2, stroke: C.line }, b2);
    TX(370, 178, "optimizer", { fill: C.dim, "font-size": 13, "font-weight": 700 }, b2);
    TX(370, 204, "AdaDelta · learning rate 1.0", { fill: C.ink, "font-size": 14 }, b2);
    TX(370, 228, "minibatch size 10", { fill: C.ink, "font-size": 14 }, b2);
    TX(370, 252, "L2 weight rescaling 1e-5", { fill: C.ink, "font-size": 14 }, b2);
    TX(370, 280, "L2 penalty on all weights", { fill: C.dim, "font-size": 12 }, b2);
    const b3 = el("g", { opacity: 0 }, g);
    el("rect", { x: 640, y: 150, width: 270, height: 150, rx: 10, fill: C.panel2, stroke: C.line }, b3);
    TX(660, 178, "model selection", { fill: C.dim, "font-size": 13, "font-weight": 700 }, b3);
    TX(660, 204, "800 validation sentences", { fill: C.ink, "font-size": 14 }, b3);
    TX(660, 228, "drawn from the 8,000 train", { fill: C.ink, "font-size": 14 }, b3);
    TX(660, 252, "test = 2,717 sentences", { fill: C.ink, "font-size": 14 }, b3);
    TX(660, 280, "never touched during training", { fill: C.dim, "font-size": 12 }, b3);
    const band = el("g", { opacity: 0 }, g);
    el("rect", { x: 60, y: 330, width: 850, height: 80, rx: 10, fill: C.panel, stroke: C.line }, band);
    TX(485, 362, "J(θ) = −(1/m) Σ_i t_i log(y_i) + λ‖θ‖²_F   (Eq. 15)", { fill: C.ink, "font-size": 17, "font-weight": 700, "text-anchor": "middle" }, band);
    TX(485, 390, "negative log-likelihood + L2 · dropout zeroes red units during each training step", { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, band);
    return {
      update: function (t) {
        b1.setAttribute("opacity", seg(t, 0.05, 0.2));
        b2.setAttribute("opacity", seg(t, 0.25, 0.4));
        b3.setAttribute("opacity", seg(t, 0.45, 0.6));
        band.setAttribute("opacity", seg(t, 0.68, 0.85));
        dots.forEach(function (d, i) {
          if (i % 3 === 0) d.setAttribute("opacity", 0.25 + 0.55 * Math.abs(Math.sin(t * 6 + i)));
        });
      }
    };
  }

  // scene 6: headline - vectors alone vs feature engineering (Table 1)
  function scene6(root) {
    const g = el("g", {}, root);
    TX(480, 122, "Word vectors + PI only ≈ feature-heavy SOTA (Table 1)", { fill: C.ink, "font-size": 19, "font-weight": 700, "text-anchor": "middle" }, g);
    const rows = [
      ["CNN", "WV 50", 69.7, C.dim],
      ["RNN", "WV50+PI", 80.0, C.dim],
      ["SVM", "features", 82.2, C.dim],
      ["BLSTM", "WV 100", 82.7, C.blue],
      ["SDP-LSTM", "+feat", 83.7, C.amber],
      ["BLSTM", "+5 feat", 84.3, C.amber],
      ["Att-BLSTM", "vectors only", 84.0, C.green]
    ];
    const base = 430, maxh = 200;
    const bars = [], vals = [];
    rows.forEach(function (r, i) {
      const x = 70 + i * 122;
      const h = (r[2] - 68) / (84.3 - 68) * maxh;
      const bar = el("rect", { x: x, y: base, width: 96, height: 0, rx: 5, fill: r[3], opacity: r[3] === C.dim ? 0.55 : 0.9 }, g);
      bars.push([bar, h]);
      vals.push(TX(x + 48, base - h - 8, r[2].toFixed(1), { fill: r[3], "font-size": 14, "font-weight": 800, "text-anchor": "middle", opacity: 0 }, g));
      TX(x + 48, 450, r[0], { fill: C.ink, "font-size": 12, "font-weight": 700, "text-anchor": "middle" }, g);
      TX(x + 48, 466, r[1], { fill: C.dim, "font-size": 10, "text-anchor": "middle" }, g);
    });
    el("line", { x1: 60, y1: base, x2: 910, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
    TX(60, 152, "macro-F1 on SemEval-2010 Task 8 · higher is better", { fill: C.dim, "font-size": 12 }, g);
    const hl = el("g", { opacity: 0 }, g);
    TX(838, 152, "84.0 with word vectors only", { fill: C.green, "font-size": 13, "font-weight": 700, "text-anchor": "end" }, hl);
    TX(838, 172, "vs 84.3 with PF+POS+NER+WNSYN+DEP", { fill: C.dim, "font-size": 12, "text-anchor": "end" }, hl);
    TX(838, 192, "+1.3 over the same BLSTM", { fill: C.teal, "font-size": 12, "text-anchor": "end" }, hl);
    return {
      update: function (t) {
        bars.forEach(function (b, i) {
          const p = seg(t, 0.05 + i * 0.08, 0.2 + i * 0.08);
          b[0].setAttribute("height", b[1] * p);
          b[0].setAttribute("y", base - b[1] * p);
          vals[i].setAttribute("opacity", seg(t, 0.18 + i * 0.08, 0.3 + i * 0.08));
        });
        hl.setAttribute("opacity", seg(t, 0.75, 0.9));
      }
    };
  }

  const STEPS = [
    { build: scene1, footer: "SemEval-2010 Task 8: 19 directional classes · 10,717 examples · macro-F1.", caption: "The task: label the relation between two marked mentions." },
    { build: scene2, footer: "Five components: input, embedding, BLSTM, attention, output.", caption: "Architecture: nothing but word vectors in, relation label out." },
    { build: scene3, footer: "Forward + backward peephole-LSTM passes fused per position (Eq. 8).", caption: "Bidirectional LSTM: every word sees left and right context." },
    { build: scene4, footer: "α = softmax(wᵀ tanh(H)); h* = tanh(H αᵀ) pools the sentence (Eq. 9-12).", caption: "Attention: cue words like 'carried' dominate the sentence vector." },
    { build: scene5, footer: "Dropout 0.3/0.3/0.5 · AdaDelta lr 1.0 · minibatch 10 · L2 1e-5.", caption: "Training: a small model kept honest by dropout and L2." },
    { build: scene6, footer: "84.0 F1 with word vectors only; feature-heavy BLSTM reaches 84.3 (Table 1).", caption: "Headline: attention makes hand-crafted features optional." }
  ];

  /* ---------- mount ---------- */
  function mount(host) {
    var DUR = 2600, HOLD = 500;
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;";
    host.appendChild(root);
    var svg = el("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    el("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(40, 54, "Attention over a Bidirectional LSTM", { "font-size": 24, "font-weight": 800, fill: C.ink }, svg);
    TX(40, 84, "Zhou et al. (ACL 2016): attention-pooled bidirectional LSTM hits 84.0 F1 with word vectors only", { "font-size": 15, fill: C.dim }, svg);
    el("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(40, 522, "", { "font-size": 15, fill: C.dim }, svg);
    var scenes = STEPS.map(function (st) {
      var gr = el("g", { display: "none" }, svg);
      return { g: gr, api: st.build(gr) };
    });
    var style = document.createElement("style");
    style.textContent =
      ".pwa-ctl{display:flex;align-items:center;gap:10px;margin-top:12px;flex-wrap:wrap;}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;border:none;border-radius:10px;cursor:pointer;font-family:inherit;}" +
      ".pwa-nav{background:#3b82f6;color:#fff;}" +
      ".pwa-play{background:#2dd4bf;color:#04231c;}" +
      ".pwa-cap{flex:1 1 240px;font-size:15px;color:#c6d0da;}" +
      ".pwa-ind{font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;}";
    root.appendChild(style);
    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    root.appendChild(bar);
    function btn(txt, cls, title) {
      var b = document.createElement("button");
      b.type = "button";
      b.textContent = txt;
      b.className = cls;
      if (title) b.title = title;
      bar.appendChild(b);
      return b;
    }
    var bPrev = btn("◀ Prev", "pwa-nav", "Previous step");
    var bPlay = btn("Pause", "pwa-play", "Play / pause");
    var bNext = btn("Next ▶", "pwa-nav", "Next step");
    var capTx = document.createElement("div");
    capTx.className = "pwa-cap";
    bar.appendChild(capTx);
    var indTx = document.createElement("div");
    indTx.className = "pwa-ind";
    bar.appendChild(indTx);
    var idx = 0, t = 0, playing = true, last = null, raf = null;
    var q = new URLSearchParams(location.search).get("step");
    if (q !== null) {
      idx = Math.min(Math.max(parseInt(q, 10) - 1, 0), scenes.length - 1);
      t = 1;
      playing = false;
    }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      t = 1;
      playing = false;
    }
    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp01(t));
      footerTx.textContent = STEPS[idx].footer;
      capTx.textContent = STEPS[idx].caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      if (last === null) last = ts;
      var dt = ts - last;
      last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) {
          t = 0;
          idx = (idx + 1) % scenes.length;
        }
      }
      render();
      raf = requestAnimationFrame(tick);
    }
    bPrev.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = playing ? 0 : 1; render(); };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = playing ? 0 : 1; render(); };
    bPlay.onclick = function () { playing = !playing; last = null; render(); };
    render();
    raf = requestAnimationFrame(tick);
    host._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      root.remove();
    };
  }

  window.PaperAnim = { mount: mount };
})();