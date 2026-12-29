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

  // scene 1: the shortlist problem - rare words become [UNK]
  function scene1(root) {
    const g = el("g", {}, root);
    TX(480, 126, "The decoder may only choose from a small shortlist", { fill: C.ink, "font-size": 19, "font-weight": 700, "text-anchor": "middle" }, g);
    const lp = el("g", { opacity: 0 }, g);
    el("rect", { x: 60, y: 150, width: 400, height: 170, rx: 10, fill: C.panel2, stroke: C.line }, lp);
    TX(80, 180, "output softmax at every step", { fill: C.dim, "font-size": 13, "font-weight": 700 }, lp);
    ["le", "la", "de", "et", "à"].forEach(function (w, i) {
      el("rect", { x: 80 + i * 62, y: 196, width: 54, height: 30, rx: 8, fill: C.panel, stroke: C.blue }, lp);
      TX(107 + i * 62, 216, w, { fill: C.ink, "font-size": 14, "text-anchor": "middle" }, lp);
    });
    TX(80, 254, "+ 29,995 more shortlisted words", { fill: C.dim, "font-size": 14 }, lp);
    TX(80, 278, "shortlist = 30k most frequent target words", { fill: C.ink, "font-size": 14 }, lp);
    TX(80, 302, "everything else cannot be emitted at all", { fill: C.red, "font-size": 14, "font-weight": 700 }, lp);
    const rp = el("g", { opacity: 0 }, g);
    el("rect", { x: 500, y: 150, width: 400, height: 170, rx: 10, fill: C.panel2, stroke: C.line }, rp);
    TX(520, 180, "a sentence that needs off-shortlist words", { fill: C.dim, "font-size": 13, "font-weight": 700 }, rp);
    const chips = [["Il", 0], ["a", 0], ["travaillé", 0], ["[UNK]", 1], ["chez", 0], ["[UNK]", 1]];
    const chipEls = [];
    let cx = 520;
    chips.forEach(function (c, i) {
      const cg = el("g", { opacity: 0 }, rp);
      const w = c[0].length * 9 + 20;
      const isRed = c[1] === 1;
      el("rect", { x: cx, y: 200, width: w, height: 32, rx: 8, fill: isRed ? "#3a1d24" : C.panel, stroke: isRed ? C.red : C.line }, cg);
      TX(cx + w / 2, 221, c[0], { fill: isRed ? C.red : C.ink, "font-size": 14, "text-anchor": "middle", "font-weight": isRed ? 800 : 400 }, cg);
      chipEls.push(cg);
      cx += w + 8;
    });
    TX(520, 268, "rare word · not on the shortlist · becomes [UNK]", { fill: C.dim, "font-size": 13 }, rp);
    TX(520, 292, "inflected languages need far more word forms", { fill: C.amber, "font-size": 13 }, rp);
    const st = el("g", { opacity: 0 }, g);
    el("rect", { x: 60, y: 350, width: 840, height: 118, rx: 10, fill: C.panel, stroke: C.line }, st);
    TX(80, 378, "target-word coverage of the shortlist, En-Fr (Table 1)", { fill: C.dim, "font-size": 13, "font-weight": 700 }, st);
    TX(80, 404, "15k words: 93.5% train · 90.8% test · 30k: 96.0 / 94.6 · 50k: 97.3 / 96.3", { fill: C.ink, "font-size": 14 }, st);
    TX(80, 428, "full 500k vocabulary: 99.5 / 99.3 · test coverage is all the decoder can ever emit", { fill: C.ink, "font-size": 14 }, st);
    TX(80, 452, "every percent of coverage lost is a word the model can never say", { fill: C.amber, "font-size": 13 }, st);
    return {
      update: function (t) {
        lp.setAttribute("opacity", seg(t, 0.02, 0.18));
        rp.setAttribute("opacity", seg(t, 0.1, 0.25));
        chipEls.forEach(function (c, i) { c.setAttribute("opacity", seg(t, 0.2 + i * 0.07, 0.32 + i * 0.07)); });
        st.setAttribute("opacity", seg(t, 0.7, 0.9));
      }
    };
  }

  // scene 2: the vocabulary-wide softmax bottleneck
  function scene2(root) {
    const g = el("g", {}, root);
    TX(480, 126, "One softmax = one dot product per word in the vocabulary", { fill: C.ink, "font-size": 19, "font-weight": 700, "text-anchor": "middle" }, g);
    const phi = el("g", { opacity: 0 }, g);
    el("circle", { cx: 130, cy: 260, r: 46, fill: C.panel2, stroke: C.violet, "stroke-width": 2 }, phi);
    TX(130, 256, "h(t)", { fill: C.violet, "font-size": 20, "font-weight": 800, "text-anchor": "middle" }, phi);
    TX(130, 278, "decoder state", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, phi);
    TX(130, 332, "attention feature", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, phi);
    const comb = [];
    const N = 14;
    for (let i = 0; i < N; i++) {
      const y = 150 + i * 14;
      const r = el("rect", { x: 330, y: y, width: 190, height: 7, rx: 3, fill: i === 5 ? C.green : C.panel2, opacity: 0 }, g);
      comb.push(r);
    }
    el("path", { d: "M 322 148 L 312 148 L 312 336 L 322 336", stroke: C.line, fill: "none" }, g);
    TX(330, 360, "embedding table: one row per word · V = 500,000 target words", { fill: C.dim, "font-size": 13 }, g);
    el("rect", { x: 330, y: 370, width: 14, height: 7, rx: 3, fill: C.green }, g);
    TX(352, 378, "the target word row takes the full gradient", { fill: C.green, "font-size": 12 }, g);
    const lines = [];
    for (let i = 0; i < N; i += 2) {
      const ln = el("line", { x1: 178, y1: 260, x2: 328, y2: 153 + i * 14, stroke: C.blue, "stroke-width": 1.2, opacity: 0 }, g);
      lines.push(ln);
    }
    const cnt = TX(700, 196, "30,000", { fill: C.ink, "font-size": 34, "font-weight": 800, "text-anchor": "middle" }, g);
    TX(700, 222, "dot products per decoding step", { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, g);
    const warn = el("g", { opacity: 0 }, g);
    el("rect", { x: 560, y: 246, width: 320, height: 96, rx: 10, fill: "#3a1d24", stroke: C.red }, warn);
    TX(720, 274, "30k shortlist: affordable", { fill: C.green, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, warn);
    TX(720, 298, "500k vocabulary: 16x the cost", { fill: C.red, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, warn);
    TX(720, 322, "embeddings dominate memory", { fill: C.red, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, warn);
    const eq = el("g", { opacity: 0 }, g);
    el("rect", { x: 60, y: 386, width: 840, height: 84, rx: 10, fill: C.panel, stroke: C.line }, eq);
    TX(480, 418, "Z = sum over all v in V of exp(psi(v, h)) · the gradient adds an expectation over v ~ D", { fill: C.ink, "font-size": 14, "text-anchor": "middle" }, eq);
    TX(480, 446, "the expensive term is an expectation over the whole vocabulary - that is what we approximate", { fill: C.amber, "font-size": 13, "text-anchor": "middle" }, eq);
    return {
      update: function (t) {
        phi.setAttribute("opacity", seg(t, 0.02, 0.15));
        comb.forEach(function (r, i) { r.setAttribute("opacity", seg(t, 0.08 + i * 0.015, 0.16 + i * 0.015)); });
        lines.forEach(function (ln, i) { ln.setAttribute("opacity", seg(t, 0.25 + i * 0.03, 0.35 + i * 0.03) * 0.9); });
        var v = 30000 + 470000 * seg(t, 0.3, 0.7);
        cnt.textContent = Math.round(v).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
        warn.setAttribute("opacity", seg(t, 0.62, 0.78));
        eq.setAttribute("opacity", seg(t, 0.8, 0.95));
      }
    };
  }

  // scene 3: corpus partitions each yield a tau-word subset
  function scene3(root) {
    const g = el("g", {}, root);
    TX(480, 126, "Partition the corpus: each partition defines its own word subset", { fill: C.ink, "font-size": 19, "font-weight": 700, "text-anchor": "middle" }, g);
    const strip = el("g", { opacity: 0 }, g);
    el("rect", { x: 60, y: 148, width: 840, height: 30, rx: 8, fill: C.panel2, stroke: C.line }, strip);
    TX(480, 168, "training corpus: millions of sentence pairs (En-Fr, En-De)", { fill: C.ink, "font-size": 13, "text-anchor": "middle" }, strip);
    const parts = [];
    for (let i = 0; i < 5; i++) {
      const y = 192 + i * 44;
      const pg = el("g", { opacity: 0 }, g);
      TX(70, y + 24, "P" + (i + 1), { fill: C.dim, "font-size": 13, "font-weight": 700 }, pg);
      el("rect", { x: 100, y: y + 6, width: 280, height: 28, rx: 6, fill: C.panel2, stroke: C.line }, pg);
      TX(112, y + 25, "sentence slice " + (i + 1) + " of 5", { fill: C.dim, "font-size": 12 }, pg);
      el("path", { d: "M 382 " + (y + 20) + " L 418 " + (y + 20), stroke: C.blue, "stroke-width": 1.4, fill: "none" }, pg);
      el("rect", { x: 420, y: y, width: 300, height: 40, rx: 8, fill: "#16301f", stroke: C.green }, pg);
      TX(434, y + 25, "V'(" + (i + 1) + "):  subset of " + "τ"[0] + " words", { fill: C.green, "font-size": 13, "font-weight": 700 }, pg);
      parts.push(pg);
    }
    TX(740, 232, "different slices", { fill: C.dim, "font-size": 13 }, g);
    TX(740, 252, "-> different words", { fill: C.dim, "font-size": 13 }, g);
    TX(740, 272, "seen as frequent", { fill: C.dim, "font-size": 13 }, g);
    const notes = el("g", { opacity: 0 }, g);
    el("rect", { x: 60, y: 424, width: 840, height: 58, rx: 10, fill: C.panel, stroke: C.line }, notes);
    TX(480, 448, "τ = 15k · 30k · 50k words per subset (tested) · proposal Q = uniform over V' → the correction cancels", { fill: C.ink, "font-size": 14, "text-anchor": "middle" }, notes);
    TX(480, 470, "every word is frequent in some partition → the subsets together cover the full 500k vocabulary", { fill: C.amber, "font-size": 13, "text-anchor": "middle" }, notes);
    return {
      update: function (t) {
        strip.setAttribute("opacity", seg(t, 0.02, 0.14));
        parts.forEach(function (p, i) { p.setAttribute("opacity", seg(t, 0.12 + i * 0.09, 0.24 + i * 0.09)); });
        notes.setAttribute("opacity", seg(t, 0.72, 0.9));
      }
    };
  }

  // scene 4: the subset-softmax update moves word vectors
  function scene4(root) {
    const g = el("g", {}, root);
    TX(480, 126, "One biased softmax per subset: cheap, parallel, slightly biased", { fill: C.ink, "font-size": 19, "font-weight": 700, "text-anchor": "middle" }, g);
    const phi = el("g", { opacity: 0 }, g);
    el("circle", { cx: 140, cy: 270, r: 44, fill: C.panel2, stroke: C.violet, "stroke-width": 2 }, phi);
    TX(140, 266, "h(t)", { fill: C.violet, "font-size": 20, "font-weight": 800, "text-anchor": "middle" }, phi);
    TX(140, 288, "decoder state", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, phi);
    const pts = [
      { x: 400, y: 215, kind: "gold" },
      { x: 520, y: 195, kind: "sub" }, { x: 640, y: 225, kind: "sub" }, { x: 760, y: 200, kind: "sub" }, { x: 580, y: 265, kind: "sub" }, { x: 700, y: 280, kind: "sub" },
      { x: 380, y: 320, kind: "gray" }, { x: 470, y: 370, kind: "gray" }, { x: 560, y: 320, kind: "gray" }, { x: 650, y: 370, kind: "gray" },
      { x: 740, y: 320, kind: "gray" }, { x: 830, y: 365, kind: "gray" }, { x: 380, y: 420, kind: "gray" }, { x: 520, y: 428, kind: "gray" }, { x: 660, y: 425, kind: "gray" }, { x: 800, y: 420, kind: "gray" }
    ];
    const arrows = [], circles = [], xs = [];
    pts.forEach(function (p) {
      if (p.kind !== "gray") {
        const ln = el("line", { x1: p.x, y1: p.y, x2: 186, y2: 270, stroke: p.kind === "gold" ? C.green : C.amber, "stroke-width": p.kind === "gold" ? 2.2 : 1.3, opacity: 0 }, g);
        arrows.push(ln);
      }
      const col = p.kind === "gold" ? C.green : p.kind === "sub" ? C.amber : C.line;
      const cg = el("g", { opacity: 0 }, g);
      el("circle", { cx: p.x, cy: p.y, r: 12, fill: p.kind === "gray" ? C.panel2 : C.panel, stroke: col, "stroke-width": 2 }, cg);
      TX(p.x, p.y + 4, "w", { fill: col, "font-size": 12, "text-anchor": "middle" }, cg);
      if (p.kind === "gray") TX(p.x + 13, p.y - 9, "×", { fill: C.red, "font-size": 13, "font-weight": 800 }, cg);
      circles.push(cg);
    });
    const leg = el("g", { opacity: 0 }, g);
    el("circle", { cx: 380, cy: 150, r: 8, fill: C.panel, stroke: C.green, "stroke-width": 2 }, leg);
    TX(396, 155, "sampled target: pulled in", { fill: C.green, "font-size": 12 }, leg);
    el("circle", { cx: 580, cy: 150, r: 8, fill: C.panel, stroke: C.amber, "stroke-width": 2 }, leg);
    TX(596, 155, "subset words: updated", { fill: C.amber, "font-size": 12 }, leg);
    el("circle", { cx: 760, cy: 150, r: 8, fill: C.panel2, stroke: C.line, "stroke-width": 2 }, leg);
    TX(776, 155, "outside subset: frozen", { fill: C.dim, "font-size": 12 }, leg);
    const eq = el("g", { opacity: 0 }, g);
    el("rect", { x: 60, y: 452, width: 840, height: 34, rx: 8, fill: C.panel, stroke: C.line }, eq);
    TX(480, 474, "uniform proposal → correction cancels → softmax restricted to V' (biased but fast) · partitions in parallel", { fill: C.ink, "font-size": 13, "text-anchor": "middle" }, eq);
    return {
      update: function (t) {
        phi.setAttribute("opacity", seg(t, 0.02, 0.15));
        circles.forEach(function (c, i) { c.setAttribute("opacity", seg(t, 0.1 + i * 0.03, 0.2 + i * 0.03)); });
        arrows.forEach(function (a, i) { a.setAttribute("opacity", seg(t, 0.35 + i * 0.05, 0.5 + i * 0.05) * 0.95); });
        leg.setAttribute("opacity", seg(t, 0.55, 0.7));
        eq.setAttribute("opacity", seg(t, 0.78, 0.95));
      }
    };
  }

  // scene 5: decoding over a candidate list with UNK replacement
  function scene5(root) {
    const g = el("g", {}, root);
    TX(480, 126, "Decoding scores a candidate list, not the full vocabulary", { fill: C.ink, "font-size": 19, "font-weight": 700, "text-anchor": "middle" }, g);
    const src = el("g", { opacity: 0 }, g);
    TX(70, 160, "source words", { fill: C.dim, "font-size": 13, "font-weight": 700 }, src);
    ["I", "go", "to", "the", "cinema"].forEach(function (w, i) {
      el("rect", { x: 70, y: 174 + i * 34, width: 96, height: 26, rx: 6, fill: C.panel2, stroke: C.line }, src);
      TX(118, 192 + i * 34, w, { fill: C.ink, "font-size": 13, "text-anchor": "middle" }, src);
    });
    const dic = el("g", { opacity: 0 }, g);
    el("rect", { x: 250, y: 174, width: 210, height: 150, rx: 10, fill: C.panel2, stroke: C.blue, "stroke-width": 1.5 }, dic);
    TX(355, 200, "fast_align dictionary", { fill: C.blue, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, dic);
    TX(355, 224, "K' = 10 translations", { fill: C.ink, "font-size": 13, "text-anchor": "middle" }, dic);
    TX(355, 244, "per source word", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, dic);
    TX(355, 274, "used only for words", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, dic);
    TX(355, 292, "starting lowercase", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, dic);
    const freq = el("g", { opacity: 0 }, g);
    el("rect", { x: 250, y: 348, width: 420, height: 40, rx: 8, fill: C.panel2, stroke: C.line }, freq);
    TX(460, 373, "K = 30k most frequent target words (the old shortlist)", { fill: C.ink, "font-size": 13, "text-anchor": "middle" }, freq);
    const uni = el("g", { opacity: 0 }, g);
    el("rect", { x: 560, y: 174, width: 340, height: 150, rx: 10, fill: "#16301f", stroke: C.green, "stroke-width": 1.5 }, uni);
    TX(730, 200, "candidate list", { fill: C.green, "font-size": 14, "font-weight": 800, "text-anchor": "middle" }, uni);
    TX(730, 224, "shortlist  ∪  dictionary entries", { fill: C.ink, "font-size": 13, "text-anchor": "middle" }, uni);
    TX(730, 248, "[UNK] → dictionary translation", { fill: C.amber, "font-size": 13, "text-anchor": "middle" }, uni);
    TX(730, 268, "of the aligned source word", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, uni);
    TX(730, 296, "beam = 12 · length-normalized", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, uni);
    const ar1 = el("g", { opacity: 0 }, g);
    el("path", { d: "M 168 240 L 246 240", stroke: C.blue, "stroke-width": 1.6, fill: "none" }, ar1);
    el("path", { d: "M 462 240 L 556 240", stroke: C.blue, "stroke-width": 1.6, fill: "none" }, ar1);
    el("path", { d: "M 460 346 L 460 330 L 700 330 L 700 328", stroke: C.line, "stroke-width": 1.4, fill: "none" }, ar1);
    const tim = el("g", { opacity: 0 }, g);
    el("rect", { x: 60, y: 424, width: 840, height: 58, rx: 10, fill: C.panel, stroke: C.line }, tim);
    TX(480, 448, "decode speed per word, GPU (Table 3): basic 0.02 s · large vocab full softmax 0.25 s · + candidate list 0.05 s", { fill: C.ink, "font-size": 14, "text-anchor": "middle" }, tim);
    TX(480, 470, "CPU: 0.09 s · 0.80 s · 0.12 s · candidate lists make large-vocabulary decoding practical", { fill: C.amber, "font-size": 13, "text-anchor": "middle" }, tim);
    return {
      update: function (t) {
        src.setAttribute("opacity", seg(t, 0.02, 0.15));
        dic.setAttribute("opacity", seg(t, 0.15, 0.3));
        freq.setAttribute("opacity", seg(t, 0.3, 0.45));
        ar1.setAttribute("opacity", seg(t, 0.4, 0.55));
        uni.setAttribute("opacity", seg(t, 0.5, 0.68));
        tim.setAttribute("opacity", seg(t, 0.75, 0.92));
      }
    };
  }

  // scene 6: headline BLEU ladder from Table 2(a)
  function scene6(root) {
    const g = el("g", {}, root);
    TX(480, 126, "Headline: large vocabulary climbs to WMT-style state of the art", { fill: C.ink, "font-size": 19, "font-weight": 700, "text-anchor": "middle" }, g);
    const base = 430, scale = 30;
    [28, 30, 32, 34, 36].forEach(function (v) {
      const y = base - (v - 28) * scale;
      el("line", { x1: 100, y1: y, x2: 880, y2: y, stroke: C.line, "stroke-width": 0.6, opacity: 0.5 }, g);
      TX(92, y + 4, String(v), { fill: C.dim, "font-size": 11, "text-anchor": "end" }, g);
    });
    const bars = [
      { v: 29.97, col: C.dim, lab: "Basic 30k" },
      { v: 32.68, col: C.blue, lab: "+LV 500k" },
      { v: 33.36, col: C.blue, lab: "+cand. list" },
      { v: 34.11, col: C.teal, lab: "+UNK repl." },
      { v: 34.60, col: C.teal, lab: "+reshuffle" },
      { v: 37.19, col: C.green, lab: "Ensemble ×8" }
    ];
    const rects = [], vals = [], labs = [];
    bars.forEach(function (b, i) {
      const x = 130 + i * 125, w = 80;
      const h = (b.v - 28) * scale;
      const r = el("rect", { x: x, y: base, width: w, height: 0, rx: 4, fill: b.col }, g);
      const vt = TX(x + w / 2, base - h - 8, b.v.toFixed(2), { fill: C.ink, "font-size": 14, "font-weight": 800, "text-anchor": "middle", opacity: 0 }, g);
      const lt = TX(x + w / 2, base + 20, b.lab, { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, g);
      rects.push({ r: r, h: h });
      vals.push(vt);
      labs.push(lt);
    });
    el("line", { x1: 100, y1: base, x2: 880, y2: base, stroke: C.dim, "stroke-width": 1.4 }, g);
    const note = el("g", { opacity: 0 }, g);
    TX(480, 472, "En→Fr BLEU · news-test 2014 · ensemble = 4 models × 2 checkpoints (Table 2a) · PB-SMT was 33.3", { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, note);
    return {
      update: function (t) {
        bars.forEach(function (b, i) {
          var p = seg(t, 0.08 + i * 0.11, 0.22 + i * 0.11);
          rects[i].r.setAttribute("height", rects[i].h * p);
          rects[i].r.setAttribute("y", base - rects[i].h * p);
          vals[i].setAttribute("opacity", seg(t, 0.2 + i * 0.11, 0.3 + i * 0.11));
          labs[i].setAttribute("opacity", seg(t, 0.12 + i * 0.11, 0.24 + i * 0.11));
        });
        note.setAttribute("opacity", seg(t, 0.8, 0.95));
      }
    };
  }

  const STEPS = [
    { build: scene1, footer: "A 30k shortlist covers 93.5% of En-Fr training words; every rare word becomes [UNK].", caption: "The problem: big-vocabulary NMT collides with the output softmax." },
    { build: scene2, footer: "The normalizer Z sums over all V words, and the gradient adds an expectation over V.", caption: "The bottleneck: one dot product per vocabulary word, every step." },
    { build: scene3, footer: "Corpus partitions each yield a different τ-word subset - the proposal support.", caption: "Partitioning: a 500k vocabulary as a union of shortlists." },
    { build: scene4, footer: "Uniform proposal cancels the importance correction: a biased softmax over the subset.", caption: "The estimator: subset softmax, run in parallel over partitions." },
    { build: scene5, footer: "Candidate list = K frequent words + K' dictionary entries per source word; 0.05 s/word on GPU.", caption: "Decoding: score the union, replace [UNK] from the dictionary." },
    { build: scene6, footer: "En→Fr 37.19 (vs 29.97 basic, 33.3 PB-SMT); En→De 21.59 beats 20.67 SOTA.", caption: "Headline results (Table 2)." }
  ];

  /* ---------- mount ---------- */
  function mount(host) {
    var DUR = 2600, HOLD = 500;
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;";
    host.appendChild(root);
    var svg = el("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    el("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(40, 54, "Very Large Target Vocabulary for Neural MT", { "font-size": 24, "font-weight": 800, fill: C.ink }, svg);
    TX(40, 84, "Jean · Cho · Memisevic · Bengio (ACL 2015): partitioned importance sampling trains 500k-word vocabularies", { "font-size": 15, fill: C.dim }, svg);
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