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

  // scene 1: the probing idea - freeze BERT, train tiny readouts
  function scene1(root) {
    const g = el("g", {}, root);
    TX(480, 126, "One frozen model · three cheap probes", { fill: C.ink, "font-size": 19, "font-weight": 700, "text-anchor": "middle" }, g);
    // BERT stack
    const stack = el("g", { opacity: 0 }, g);
    for (let i = 0; i < 12; i++) {
      el("rect", { x: 90, y: 150 + i * 19, width: 150, height: 15, rx: 4, fill: C.panel2, stroke: C.line }, stack);
      TX(165, 161 + i * 19, "layer " + (12 - i), { fill: C.dim, "font-size": 10, "text-anchor": "middle" }, stack);
    }
    TX(165, 408, "BERT-base · frozen", { fill: C.amber, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, stack);
    TX(165, 426, "12 layers · 768-dim · 110M", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, stack);
    // arrow
    const arrow = el("g", { opacity: 0 }, g);
    el("line", { x1: 255, y1: 268, x2: 330, y2: 268, stroke: C.teal, "stroke-width": 3 }, arrow);
    el("polygon", { points: "330,261 346,268 330,275", fill: C.teal }, arrow);
    TX(293, 252, "cached", { fill: C.teal, "font-size": 11, "text-anchor": "middle" }, arrow);
    TX(293, 292, "activations", { fill: C.teal, "font-size": 11, "text-anchor": "middle" }, arrow);
    // classifier panel
    const cp = el("g", { opacity: 0 }, g);
    el("rect", { x: 360, y: 210, width: 230, height: 116, rx: 10, fill: C.panel2, stroke: C.line }, cp);
    TX(475, 238, "tiny readout", { fill: C.ink, "font-size": 15, "font-weight": 700, "text-anchor": "middle" }, cp);
    TX(475, 262, "1-2 layer classifier", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, cp);
    TX(475, 282, "trained per (layer, task)", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, cp);
    TX(475, 306, "it cannot touch BERT", { fill: C.green, "font-size": 12, "font-weight": 700, "text-anchor": "middle" }, cp);
    // three probe families
    const probes = el("g", { opacity: 0 }, g);
    const fams = [
      ["span clustering", "chunks vs k-means, NMI", C.blue],
      ["ten-task battery", "surface · syntax · meaning", C.violet],
      ["agreement + TPDN", "masked verb · role vectors", C.teal]
    ];
    fams.forEach(function (f, i) {
      const x = 620 + 0, y = 170 + i * 66;
      el("rect", { x: x, y: y, width: 290, height: 54, rx: 10, fill: C.panel, stroke: f[2] }, probes);
      TX(x + 14, y + 22, f[0], { fill: f[2], "font-size": 14, "font-weight": 700 }, probes);
      TX(x + 14, y + 42, f[1], { fill: C.dim, "font-size": 12 }, probes);
    });
    // bottom band
    const band = el("g", { opacity: 0 }, g);
    el("rect", { x: 60, y: 440, width: 840, height: 42, rx: 10, fill: C.panel, stroke: C.line }, band);
    TX(480, 466, "if a layer solves a task, that structure already lives inside it", { fill: C.ink, "font-size": 15, "font-weight": 700, "text-anchor": "middle" }, band);
    return {
      update: function (t) {
        stack.setAttribute("opacity", seg(t, 0.02, 0.16));
        arrow.setAttribute("opacity", seg(t, 0.2, 0.32));
        cp.setAttribute("opacity", seg(t, 0.3, 0.44));
        probes.setAttribute("opacity", seg(t, 0.45, 0.62));
        band.setAttribute("opacity", seg(t, 0.75, 0.9));
      }
    };
  }

  // scene 2: span experiment - representation formula + NMI decay
  function scene2(root) {
    const g = el("g", {}, root);
    TX(480, 126, "Probe 1: do chunks form geometric clusters?", { fill: C.ink, "font-size": 19, "font-weight": 700, "text-anchor": "middle" }, g);
    // sentence chips
    const toks = ["The", "keys", "to", "the", "cabinet", "are", "on", "the", "table"];
    const chipEls = [];
    let cx = 90;
    toks.forEach(function (w, i) {
      const cg = el("g", { opacity: 0 }, g);
      const wpx = w.length * 8 + 16;
      const inChunk = i <= 1;
      el("rect", { x: cx, y: 148, width: wpx, height: 28, rx: 7, fill: C.panel, stroke: inChunk ? C.blue : C.line }, cg);
      TX(cx + wpx / 2, 167, w, { fill: inChunk ? C.blue : C.dim, "font-size": 13, "text-anchor": "middle", "font-weight": inChunk ? 700 : 400 }, cg);
      chipEls.push(cg);
      cx += wpx + 6;
    });
    TX(155, 198, "chunk: \"the keys\"", { fill: C.blue, "font-size": 12, "font-weight": 700, "text-anchor": "middle" }, chipEls[0]);
    // formula panel
    const fp = el("g", { opacity: 0 }, g);
    el("rect", { x: 60, y: 216, width: 400, height: 120, rx: 10, fill: C.panel2, stroke: C.line }, fp);
    TX(80, 244, "span representation (per layer)", { fill: C.dim, "font-size": 13, "font-weight": 700 }, fp);
    TX(80, 274, "s = [ h_first ; h_last ;", { fill: C.ink, "font-size": 17, "font-weight": 700 }, fp);
    TX(80, 300, "h_first ⊙ h_last ; h_first − h_last ]", { fill: C.ink, "font-size": 17, "font-weight": 700 }, fp);
    TX(80, 324, "boundary vectors + product + difference", { fill: C.dim, "font-size": 12 }, fp);
    // NMI mini-chart (Table 1)
    const ch = el("g", { opacity: 0 }, g);
    el("rect", { x: 500, y: 216, width: 400, height: 120, rx: 10, fill: C.panel, stroke: C.line }, ch);
    TX(520, 240, "NMI of 10-way chunk clustering (Table 1)", { fill: C.dim, "font-size": 13, "font-weight": 700 }, ch);
    const nmi = [0.38, 0.37, 0.35, 0.3, 0.24, 0.2, 0.19, 0.16, 0.17, 0.18, 0.16, 0.19];
    const bx = 522, bw = 26, gap = 5, base = 322, k = 170;
    nmi.forEach(function (v, i) {
      const h = (v - 0.14) * k;
      el("rect", { x: bx + i * (bw + gap), y: base - h, width: bw, height: h, fill: i < 4 ? C.blue : i > 8 ? C.red : C.dim }, ch);
      TX(bx + i * (bw + gap) + bw / 2, base + 12, String(i + 1), { fill: C.dim, "font-size": 9, "text-anchor": "middle" }, ch);
    });
    TX(760, 268, "0.38 → 0.19", { fill: C.amber, "font-size": 14, "font-weight": 700 }, ch);
    TX(760, 288, "bars from 0.14,", { fill: C.dim, "font-size": 10 }, ch);
    TX(760, 302, "not 0", { fill: C.dim, "font-size": 10 }, ch);
    // t-SNE note
    const note = el("g", { opacity: 0 }, g);
    el("rect", { x: 60, y: 356, width: 840, height: 76, rx: 10, fill: C.panel, stroke: C.line }, note);
    TX(480, 384, "t-SNE (Figure 1): phrase types sit in separate clusters at layers 1-2,", { fill: C.ink, "font-size": 14, "text-anchor": "middle" }, note);
    TX(480, 408, "then merge into one blob by layers 11-12 - chunk geometry decays with depth.", { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, note);
    return {
      update: function (t) {
        chipEls.forEach(function (c, i) { c.setAttribute("opacity", seg(t, 0.02 + i * 0.03, 0.1 + i * 0.03)); });
        fp.setAttribute("opacity", seg(t, 0.3, 0.45));
        ch.setAttribute("opacity", seg(t, 0.45, 0.65));
        note.setAttribute("opacity", seg(t, 0.78, 0.92));
      }
    };
  }
  // scene 3: hierarchy - where each task band peaks
  function scene3(root) {
    const g = el("g", {}, root);
    TX(480, 126, "Probe 2: each level of language has a home layer", { fill: C.ink, "font-size": 19, "font-weight": 700, "text-anchor": "middle" }, g);
    // layer axis 1..12
    const ax = el("g", { opacity: 0 }, g);
    el("line", { x1: 80, y1: 300, x2: 900, y2: 300, stroke: C.line, "stroke-width": 2 }, ax);
    for (let i = 0; i < 12; i++) {
      const x = 115 + i * 67;
      el("line", { x1: x, y1: 294, x2: x, y2: 306, stroke: C.line }, ax);
      TX(x, 322, "L" + (i + 1), { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, ax);
    }
    TX(860, 282, "layer →", { fill: C.dim, "font-size": 11, "text-anchor": "end" }, ax);
    // task markers: [label, layer(1-based), color, labelOffset]
    const marks = [
      ["SentLen 93.9", 1, C.blue, -34],
      ["WC 69.8", 4, C.blue, 44],
      ["SubjNum 88.1", 6, C.violet, -34],
      ["TopConst 84.1", 7, C.violet, 44],
      ["BShift 87.0", 9, C.violet, -34],
      ["Tense 90.0", 9, C.amber, 44],
      ["CoordInv 78.7", 9, C.amber, -60]
    ];
    const mkEls = [];
    marks.forEach(function (m, i) {
      const x = 115 + (m[1] - 1) * 67;
      const mg = el("g", { opacity: 0 }, g);
      const dy = m[3];
      const sign = dy < 0 ? -1 : 1;
      el("circle", { cx: x, cy: 300, r: 6, fill: m[2] }, mg);
      el("line", { x1: x, y1: 300 + sign * 10, x2: x, y2: 300 + dy - sign * 12, stroke: m[2] }, mg);
      TX(x, 300 + dy, m[0], { fill: m[2], "font-size": 11, "text-anchor": "middle", "font-weight": 700 }, mg);
      mkEls.push(mg);
    });
    // three band labels above
    const bands = el("g", { opacity: 0 }, g);
    const bl = [
      ["Surface", "SentLen · WC", C.blue, 160],
      ["Syntactic", "TreeDepth · TopConst · BShift", C.violet, 480],
      ["Semantic", "Tense · SubjNum · ObjNum · SOMO · CoordInv", C.amber, 800]
    ];
    bl.forEach(function (b) {
      el("rect", { x: b[3] - 130, y: 150, width: 260, height: 56, rx: 10, fill: C.panel, stroke: b[2] }, bands);
      TX(b[3], 172, b[0], { fill: b[2], "font-size": 14, "font-weight": 700, "text-anchor": "middle" }, bands);
      TX(b[3], 194, b[1], { fill: C.dim, "font-size": 10.5, "text-anchor": "middle" }, bands);
    });
    // takeaway band
    const band = el("g", { opacity: 0 }, g);
    el("rect", { x: 60, y: 380, width: 840, height: 76, rx: 10, fill: C.panel2, stroke: C.line }, band);
    TX(480, 408, "SentLen peaks at layer 1 and drops 21.4 points by layer 12.", { fill: C.ink, "font-size": 14, "font-weight": 700, "text-anchor": "middle" }, band);
    TX(480, 432, "Syntax peaks mid-network (L6-L9) · semantic probes strong up top · all beat both baselines (Table 2).", { fill: C.dim, "font-size": 12.5, "text-anchor": "middle" }, band);
    return {
      update: function (t) {
        ax.setAttribute("opacity", seg(t, 0.02, 0.18));
        mkEls.forEach(function (m, i) { m.setAttribute("opacity", seg(t, 0.18 + i * 0.06, 0.3 + i * 0.06)); });
        bands.setAttribute("opacity", seg(t, 0.62, 0.78));
        band.setAttribute("opacity", seg(t, 0.82, 0.95));
      }
    };
  }

  // scene 4: subject-verb agreement - attractor distance, layer 7 vs 8
  function scene4(root) {
    const g = el("g", {}, root);
    TX(480, 126, "Probe 3: tracking the subject past distractors", { fill: C.ink, "font-size": 19, "font-weight": 700, "text-anchor": "middle" }, g);
    // sentence with masked verb
    const toks = ["The", "keys", "to", "the", "cabinet", "[MASK]", "on", "the", "table"];
    const chipEls = [];
    let cx = 130;
    toks.forEach(function (w, i) {
      const cg = el("g", { opacity: 0 }, g);
      const wpx = w.length * 8 + 16;
      const isSubj = i === 1, isAttn = i === 4, isMask = i === 5;
      const col = isSubj ? C.blue : isAttn ? C.red : isMask ? C.amber : C.dim;
      el("rect", { x: cx, y: 150, width: wpx, height: 28, rx: 7, fill: C.panel, stroke: isMask ? C.amber : C.line }, cg);
      TX(cx + wpx / 2, 169, w, { fill: col, "font-size": 13, "text-anchor": "middle", "font-weight": (isSubj || isAttn || isMask) ? 700 : 400 }, cg);
      chipEls.push(cg);
      cx += wpx + 6;
    });
    TX(480, 202, "subject \"keys\" (blue) · attractor \"cabinet\" (red) · masked verb (amber) → predict \"are\"", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, chipEls[0]);
    // grouped bars: distance 0..4, layer 7 vs layer 8
    const data = [[95.52, 95.68], [72.44, 75.66], [53.03, 58.74], [43.5, 48.88], [41.06, 45.49]];
    const ch = el("g", { opacity: 0 }, g);
    el("rect", { x: 90, y: 224, width: 780, height: 208, rx: 10, fill: C.panel, stroke: C.line }, ch);
    TX(110, 248, "agreement accuracy (%) vs attractor distance (Table 3)", { fill: C.dim, "font-size": 13, "font-weight": 700 }, ch);
    const base = 404, k = 1.32, gx0 = 130, gw = 140;
    el("line", { x1: 110, y1: base, x2: 850, y2: base, stroke: C.line }, ch);
    data.forEach(function (d, i) {
      const gx = gx0 + i * gw;
      [0, 1].forEach(function (j) {
        const v = d[j];
        const h = v * k;
        const x = gx + j * 52;
        el("rect", { x: x, y: base - h, width: 44, height: h, fill: j === 0 ? C.dim : C.green }, ch);
        TX(x + 22, base - h - 6, String(v), { fill: j === 0 ? C.dim : C.green, "font-size": 10.5, "text-anchor": "middle", "font-weight": 700 }, ch);
      });
      TX(gx + 48, base + 16, "distance " + i, { fill: C.dim, "font-size": 10.5, "text-anchor": "middle" }, ch);
    });
    TX(700, 262, "■ layer 7   ■ layer 8", { fill: C.dim, "font-size": 11 }, ch);
    const band = el("g", { opacity: 0 }, g);
    el("rect", { x: 60, y: 442, width: 840, height: 40, rx: 10, fill: C.panel2, stroke: C.line }, band);
    TX(480, 467, "layer 8 beats layer 7 at every distance ≥ 1: 48.88 vs 43.5 at distance 3 - middle layers win.", { fill: C.ink, "font-size": 13.5, "font-weight": 700, "text-anchor": "middle" }, band);
    return {
      update: function (t) {
        chipEls.forEach(function (c, i) { c.setAttribute("opacity", seg(t, 0.02 + i * 0.035, 0.1 + i * 0.035)); });
        ch.setAttribute("opacity", seg(t, 0.35, 0.6));
        band.setAttribute("opacity", seg(t, 0.78, 0.92));
      }
    };
  }
  // scene 5: TPDN - role-scheme MSE at layer 7
  function scene5(root) {
    const g = el("g", {}, root);
    TX(480, 126, "Probe 4 (TPDN): which role geometry fits each layer?", { fill: C.ink, "font-size": 18, "font-weight": 700, "text-anchor": "middle" }, g);
    TX(480, 152, "train a linear map from frozen token vectors to hand-designed role vectors · MSE, lower is better", { fill: C.dim, "font-size": 12.5, "text-anchor": "middle" }, g);
    const schemes = [
      ["Left→right", 0.0201, C.dim],
      ["Right→left", 0.0233, C.dim],
      ["Bag-of-words", 0.0251, C.red],
      ["Bidirect.", 0.0226, C.dim],
      ["Tree", 0.0179, C.green],
      ["Tree(rand)", 0.0237, C.dim]
    ];
    const ch = el("g", { opacity: 0 }, g);
    el("rect", { x: 90, y: 172, width: 780, height: 232, rx: 10, fill: C.panel, stroke: C.line }, ch);
    TX(110, 198, "MSE per scheme at layer 7 (Table 4)", { fill: C.dim, "font-size": 13, "font-weight": 700 }, ch);
    const base = 372, k = 12500, y0 = 0.015;
    el("line", { x1: 110, y1: base, x2: 850, y2: base, stroke: C.line }, ch);
    schemes.forEach(function (s, i) {
      const x = 140 + i * 118;
      const h = (s[1] - y0) * k;
      el("rect", { x: x, y: base - h, width: 62, height: h, fill: s[2] }, ch);
      TX(x + 31, base - h - 8, s[1].toFixed(4), { fill: s[2], "font-size": 11.5, "text-anchor": "middle", "font-weight": 700 }, ch);
      TX(x + 31, base + 16, s[0], { fill: C.dim, "font-size": 10.5, "text-anchor": "middle" }, ch);
    });
    TX(620, 220, "bars measured from", { fill: C.dim, "font-size": 10.5 }, ch);
    TX(620, 234, "0.015, not 0", { fill: C.dim, "font-size": 10.5 }, ch);
    const band = el("g", { opacity: 0 }, g);
    el("rect", { x: 60, y: 416, width: 840, height: 62, rx: 10, fill: C.panel2, stroke: C.line }, band);
    TX(480, 440, "Tree roles win at most layers: 0.0179 vs 0.0251 for bag-of-words at layer 7.", { fill: C.ink, "font-size": 14, "font-weight": 700, "text-anchor": "middle" }, band);
    TX(480, 462, "BERT's mid-layer spaces are organized along tree-like relations, not just sequences.", { fill: C.dim, "font-size": 12.5, "text-anchor": "middle" }, band);
    return {
      update: function (t) {
        ch.setAttribute("opacity", seg(t, 0.05, 0.3));
        band.setAttribute("opacity", seg(t, 0.75, 0.9));
      }
    };
  }

  // scene 6: headline - attention tree case study + hierarchy summary
  function scene6(root) {
    const g = el("g", {}, root);
    TX(480, 126, "Case study: a dependency tree falls out of attention", { fill: C.ink, "font-size": 19, "font-weight": 700, "text-anchor": "middle" }, g);
    // sentence tokens
    const toks = ["The", "keys", "to", "the", "cabinet", "are", "on", "the", "table"];
    const chipEls = [];
    const xs = [];
    let cx = 120;
    toks.forEach(function (w, i) {
      const cg = el("g", { opacity: 0 }, g);
      const wpx = w.length * 8 + 14;
      const isRoot = i === 5;
      el("rect", { x: cx, y: 170, width: wpx, height: 28, rx: 7, fill: C.panel, stroke: isRoot ? C.amber : C.line }, cg);
      TX(cx + wpx / 2, 189, w, { fill: isRoot ? C.amber : C.ink, "font-size": 13, "text-anchor": "middle", "font-weight": isRoot ? 700 : 400 }, cg);
      chipEls.push(cg);
      xs.push(cx + wpx / 2);
      cx += wpx + 14;
    });
    // arcs from root "are" (index 5) and a few others
    const arcs = [
      [5, 1, C.amber], [5, 4, C.amber], [5, 8, C.amber],
      [1, 0, C.teal], [4, 3, C.teal], [8, 7, C.teal], [5, 2, C.dim]
    ];
    const arcEls = [];
    arcs.forEach(function (a, i) {
      const x1 = xs[a[0]], x2 = xs[a[1]];
      const mid = (x1 + x2) / 2;
      const span = Math.abs(x1 - x2);
      const apex = Math.max(170 - span * 0.3, 136);
      const ag = el("g", { opacity: 0 }, g);
      el("path", {
        d: "M" + x1 + " 170 Q" + mid + " " + apex + " " + x2 + " 170",
        fill: "none", stroke: a[2], "stroke-width": a[0] === 5 ? 2.5 : 1.5
      }, ag);
      el("polygon", { points: (x2 - 4) + ",164 " + (x2 + 4) + ",164 " + x2 + ",171", fill: a[2] }, ag);
      arcEls.push(ag);
    });
    TX(480, 236, "head 11 · layer 2 · Chu-Liu-Edmonds max spanning tree · gold root \"are\" (amber arcs)", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, chipEls[0]);
    // hierarchy summary strip
    const band = el("g", { opacity: 0 }, g);
    el("rect", { x: 60, y: 280, width: 840, height: 176, rx: 10, fill: C.panel2, stroke: C.line }, band);
    TX(480, 310, "The hierarchy, in one picture", { fill: C.ink, "font-size": 16, "font-weight": 800, "text-anchor": "middle" }, band);
    const rows = [
      ["L1", "surface: word counts, sentence length (SentLen 93.9)", C.blue],
      ["L6-L9", "syntax: tree depth, shift bonds, agreement (BShift 87.0)", C.violet],
      ["top", "meaning: tense, number, semantics (Tense 90.0)", C.amber]
    ];
    rows.forEach(function (r, i) {
      const y = 340 + i * 34;
      el("rect", { x: 90, y: y - 18, width: 70, height: 26, rx: 6, fill: C.panel, stroke: r[2] }, band);
      TX(125, y, r[0], { fill: r[2], "font-size": 12, "font-weight": 700, "text-anchor": "middle" }, band);
      TX(175, y, r[1], { fill: C.ink, "font-size": 13 }, band);
    });
    TX(480, 440, "three probes · one frozen BERT · structure sorted by depth", { fill: C.teal, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, band);
    return {
      update: function (t) {
        chipEls.forEach(function (c, i) { c.setAttribute("opacity", seg(t, 0.02 + i * 0.03, 0.1 + i * 0.03)); });
        arcEls.forEach(function (a, i) { a.setAttribute("opacity", seg(t, 0.25 + i * 0.05, 0.35 + i * 0.05)); });
        band.setAttribute("opacity", seg(t, 0.7, 0.88));
      }
    };
  }

  const STEPS = [
    { build: scene1, footer: "Freeze BERT, train tiny readouts: accuracy measures what layers already contain.", caption: "Setup: nothing is trained inside BERT; probes only read cached activations." },
    { build: scene2, footer: "Span rep from boundary tokens · NMI 0.38 (L1) → 0.19 (L12).", caption: "Probe 1: chunk clusters are sharp early and dissolve with depth (Table 1)." },
    { build: scene3, footer: "Surface peaks early · syntax at L6-L9 · semantic strong up top (Table 2).", caption: "Probe 2: ten tasks reveal the hierarchy - each band has a home layer." },
    { build: scene4, footer: "Layer 8 wins at distance ≥ 1: 48.88 vs 43.5 at distance 3 (Table 3).", caption: "Probe 3: masked-verb agreement degrades with attractor distance, mid layers cope best." },
    { build: scene5, footer: "TPDN at layer 7: tree roles 0.0179 beat bag-of-words 0.0251 (Table 4).", caption: "Probe 4: role-vector regression favors tree geometry in middle layers." },
    { build: scene6, footer: "Headline: attention → spanning tree from gold root \"are\"; hierarchy holds across probes.", caption: "Headline: surface early, syntax in the middle, meaning near the top." }
  ];

  /* ---------- mount ---------- */
  function mount(host) {
    var DUR = 2600, HOLD = 500;
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;";
    host.appendChild(root);
    var svg = el("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    el("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(40, 54, "What Does BERT Learn about Structure?", { "font-size": 24, "font-weight": 800, fill: C.ink }, svg);
    TX(40, 84, "Jawahar, Sagot & Seddah (ACL 2019): three probes over frozen BERT map language levels onto layers", { "font-size": 15, fill: C.dim }, svg);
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